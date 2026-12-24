#!/usr/bin/env python3
"""
Local preview server with live reload.

    python3 tools/dev_server.py          # http://localhost:8765
    python3 tools/dev_server.py 9000     # another port

Same as `python3 -m http.server`, plus:
  - every response is sent with "no-store", so the browser never shows an old
    copy of a page, script, stylesheet or data file
  - open pages reload themselves within about a second of you saving a file
    (HTML, CSS, JS, data or images)

For local use only; the published site doesn't need it.
"""
import http.server
import os
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
WATCH = [ROOT / "index.html", ROOT / "season.html", ROOT / "stats.html", ROOT / "assets", ROOT / "data"]

ASSET_REF = re.compile(rb'((?:src|href)="(?:assets|data)/[^"?]+\.(?:js|css))"')

RELOAD_SNIPPET = b"""<script>
(function () {
  var last = null;
  function check() {
    fetch("/__changes", { cache: "no-store" }).then(function (r) { return r.text(); }).then(function (v) {
      if (last !== null && v !== last) location.reload();
      last = v;
    }).catch(function () {}).finally(function () { setTimeout(check, 1000); });
  }
  check();
})();
</script>
"""


def latest_change():
    newest = 0.0
    for path in WATCH:
        if path.is_file():
            newest = max(newest, path.stat().st_mtime)
        elif path.is_dir():
            for dirpath, _, files in os.walk(path):
                for f in files:
                    try:
                        newest = max(newest, os.stat(os.path.join(dirpath, f)).st_mtime)
                    except OSError:
                        pass
    return newest


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self):
        if self.path.split("?")[0] == "/__changes":
            body = repr(latest_change()).encode()
            self.send_response(200)
            self.send_header("Content-Type", "text/plain")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        path = pathlib.Path(self.translate_path(self.path))
        if path.is_dir():
            path = path / "index.html"
        if path.suffix == ".html" and path.is_file():
            html = path.read_bytes()
            # Version-stamp local scripts and stylesheets so Chrome can never
            # reuse a copy it cached earlier (e.g. from plain http.server).
            stamp = repr(latest_change()).encode()
            html = ASSET_REF.sub(lambda m: m.group(1) + b"?v=" + stamp + b'"', html)
            html = html.replace(b"</body>", RELOAD_SNIPPET + b"</body>", 1) if b"</body>" in html else html + RELOAD_SNIPPET
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(html)))
            self.end_headers()
            self.wfile.write(html)
            return
        super().do_GET()

    def log_message(self, fmt, *args):
        if "/__changes" not in str(args[0] if args else ""):
            super().log_message(fmt, *args)


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    server = http.server.ThreadingHTTPServer(("127.0.0.1", port), Handler)
    print(f"Serving {ROOT} at http://localhost:{port} (live reload on)", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
