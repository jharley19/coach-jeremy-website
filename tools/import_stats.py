#!/usr/bin/env python3
"""
Rebuild data/stats.js from the "Soccer Stats" Google Sheet.

  1. In Google Sheets: File > Download > Comma-separated values (.csv)
  2. python3 tools/import_stats.py ~/Downloads/"Soccer Stats - Sheet1.csv"

Several sheet columns can map to the same season id; their numbers are added together.

Sheet layout it expects: column A = player name, then pairs of columns
"Goals <season name>" / "Assists". Total columns (Goals Futsal / Outdoor / TOTAL)
are ignored — the website adds things up itself.

When you add a new season column to the sheet, add it to SEASON_COLUMNS below
(and add the season to data/site-data.js) before running this.
"""
import csv, json, sys, pathlib

# Sheet column heading (after "Goals ")  ->  season id in data/site-data.js
SEASON_COLUMNS = {
    "SMYO Knights 2023": "smyo-knights-2023",
    "SMYO Kings Futsal 2024": "smyo-kings-futsal-2024",
    "SMYO Legacy Spring 2024": "smyo-legacy-spring-2024",
    "SMYO Legacy Fall 2024": "smyo-legacy-fall-2024",
    "SMYO Legacy Fall 2025": "smyo-legacy-fall-2024",  # sheet heading says Fall 2025; it's the Fall 2024 season
    # Panthers + Kings share one column; PLAYER_SPLITS below sends the Kings players to their season
    "SMYO Panthers + SMYO Kings Futsal 2025": "smyo-panthers-futsal-2025",
    "SMYO Legacy Spring 2025": "smyo-legacy-spring-2025",
    # Fall 2025 + Spring 2026 are one combined page on the site (stats are added together)
    "ASA 08/09 Girls Red Fall 2025": "asa-0809-girls-2025-26",
    "SMYO Legacy Futsal 2026": "smyo-legacy-futsal-2026",
    "ASA 08/09 Girls Red Spring 2026": "asa-0809-girls-2025-26",
    "ASA 09/10 Boys White Fall 2026": "asa-0910-white-fall-2026",
    "ASA 09/10 Boys Red Futsal 2027": "asa-0910-red-futsal-2027",
}
IGNORE = {"Futsal", "Outdoor", "TOTAL"}

# A sheet column that holds two teams: players listed here go to the other season id.
PLAYER_SPLITS = {
    "SMYO Panthers + SMYO Kings Futsal 2025": {
        "smyo-kings-futsal-2025": [
            "Anthoney Galdamez", "Nana Boateng", "Jquorie Robinson",
            "Zackary Mayo", "Edwin Dubon Leiva", "Khloe Cooke",
        ],
    },
}

# Sheet spelling  ->  correct spelling used on the site
NAME_FIXES = {
    # "Sheet Name": "Correct Name",
}


def num(v):
    v = (v or "").strip()
    return int(float(v)) if v else 0


def main(path):
    rows = list(csv.reader(open(path, newline="", encoding="utf-8-sig")))
    header = [h.strip() for h in rows[0]]
    cols, unknown = [], []
    for i, h in enumerate(header):
        if h.startswith("Goals "):
            name = h[len("Goals "):].strip()
            if name in IGNORE:
                continue
            if name in SEASON_COLUMNS:
                cols.append((i, SEASON_COLUMNS[name], PLAYER_SPLITS.get(name, {})))
            else:
                unknown.append(name)
    if unknown:
        sys.exit("Unknown season column(s) — add them to SEASON_COLUMNS: " + ", ".join(unknown))

    totals = {}  # season id -> player -> [goals, assists]
    for _, sid, splits in cols:
        for x in [sid, *splits]:
            totals.setdefault(x, {})  # season id -> player -> [goals, assists]
    for r in rows[1:]:
        name = (r[0] if r else "").strip()
        if not name:
            continue
        name = NAME_FIXES.get(name, name)
        for i, sid, splits in cols:
            g, a = num(r[i] if i < len(r) else ""), num(r[i + 1] if i + 1 < len(r) else "")
            if g or a:
                target = next((other for other, names in splits.items() if name in names), sid)
                t = totals.setdefault(target, {}).setdefault(name, [0, 0])
                t[0] += g
                t[1] += a
    stats = {
        sid: sorted(([n, g, a] for n, (g, a) in players.items()), key=lambda p: (-p[1], -p[2], p[0]))
        for sid, players in totals.items()
    }

    out = pathlib.Path(__file__).resolve().parent.parent / "data" / "stats.js"
    body = ",\n".join(
        f'  {json.dumps(sid)}: [\n' + ",\n".join("    " + json.dumps(p, ensure_ascii=False) for p in players) + "\n  ]"
        for sid, players in stats.items()
    )
    out.write_text(
        "/*\n * SEASON STATS — goals & assists per player per season.\n"
        " * Generated from the Soccer Stats Google Sheet by tools/import_stats.py.\n"
        " * Format: \"season-id\": [ [\"Player Name\", goals, assists], ... ]\n"
        " * You can edit by hand, but re-running the import will overwrite this file.\n */\n"
        "window.SEASON_STATS = {\n" + body + "\n};\n",
        encoding="utf-8",
    )
    total_g = sum(p[1] for v in stats.values() for p in v)
    total_a = sum(p[2] for v in stats.values() for p in v)
    print(f"Wrote {out} — {len(stats)} seasons, {total_g} goals, {total_a} assists")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
