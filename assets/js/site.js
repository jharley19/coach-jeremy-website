/* Coach Jeremy Harley — site rendering. Content lives in data/*.js. */
(function () {
  "use strict";

  const SITE = window.SITE || {};
  const TEAMS = window.TEAMS || [];
  const GOALS = window.GOALS || [];
  const SEASON_STATS = window.SEASON_STATS || {};
  const IMG = "assets/img/";
  const VIDEO = "assets/video/";

  // ---------- helpers ----------
  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (v) =>
    String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // Highlight [placeholder] text so it's obvious what still needs writing.
  const text = (v) => esc(v).replace(/\[([^\]]+)\]/g, '<span class="placeholder">[$1]</span>');
  const params = new URLSearchParams(location.search);

  // Flatten seasons with their team attached, newest first within each team.
  const SEASONS = [];
  TEAMS.forEach((team) => (team.seasons || []).forEach((s) => SEASONS.push({ ...s, team })));
  const seasonById = Object.fromEntries(SEASONS.map((s) => [s.id, s]));
  const seasonUrl = (id) => `season.html?id=${encodeURIComponent(id)}`;
  const isChamp = (s) => (s.honors || []).some((h) => /champ/i.test(h));

  function bookingHref(kind) {
    const url = SITE.booking && SITE.booking[kind];
    if (url) return url;
    const label = kind === "filmSession" ? "Film Session" : "Private Training";
    const subject = `${label} request`;
    const body =
      kind === "filmSession"
        ? "Hi Coach Jeremy,\n\nI'd like to schedule a film session.\n\nPlayer name:\nAge / team:\nGame footage link (if available):\nWhat would you like to focus on:\nPreferred days/times:\n\nThanks!"
        : "Hi Coach Jeremy,\n\nI'd like to schedule a private training session.\n\nPlayer name:\nAge / team / position:\nGoals for training:\nPreferred days/times and location:\n\nThanks!";
    return `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  // ---------- stats engine ----------
  // Points = 2 per goal + 1 per assist (same as the Soccer Stats sheet).
  const points = (g, a) => g * 2 + a;

  // One line per player per season. Season totals come from data/stats.js;
  // a season with no entry there falls back to counting data/goals.js.
  const LINES = [];
  SEASONS.forEach((s) => {
    if (SEASON_STATS[s.id]) {
      SEASON_STATS[s.id].forEach(([name, goals, assists]) =>
        LINES.push({ season: s.id, name: String(name).trim(), goals: +goals || 0, assists: +assists || 0 }));
      return;
    }
    const map = new Map();
    const get = (n) => { n = n.trim(); if (!map.has(n)) map.set(n, { season: s.id, name: n, goals: 0, assists: 0 }); return map.get(n); };
    GOALS.filter((g) => g.season === s.id).forEach((g) => {
      if (g.scorer && !/own goal/i.test(g.scorer)) get(g.scorer).goals++;
      if (g.assist) get(g.assist).assists++;
    });
    LINES.push(...map.values());
  });
  LINES.forEach((l) => {
    const s = seasonById[l.season];
    l.points = points(l.goals, l.assists);
    l.teamName = s.team.name;
    l.seasonLabel = s.label;
    l.type = s.team.type;
  });

  function leaderboard(lines) {
    const map = new Map();
    lines.forEach((l) => {
      if (!map.has(l.name)) map.set(l.name, { name: l.name, goals: 0, assists: 0, teams: new Set(), seasons: 0 });
      const p = map.get(l.name);
      p.goals += l.goals; p.assists += l.assists; p.seasons++; p.teams.add(l.teamName);
    });
    return [...map.values()]
      .map((p) => ({ ...p, points: points(p.goals, p.assists), teams: [...p.teams].join(", ") }))
      .sort((a, b) => b.points - a.points || b.goals - a.goals || a.name.localeCompare(b.name));
  }
  const seasonGoalsTotal = (id) => LINES.filter((l) => l.season === id).reduce((n, l) => n + l.goals, 0);

  // W / L / T for one game. A game level after regular time can carry pks: [ours, theirs].
  function outcome(m) {
    const gf = +m.gf || 0, ga = +m.ga || 0;
    if (gf !== ga) return gf > ga ? "W" : "L";
    if (m.pks && m.pks[0] !== m.pks[1]) return m.pks[0] > m.pks[1] ? "W" : "L";
    return "T";
  }

  function seasonRecord(s) {
    const r = s.results || [];
    if (r.length) {
      const out = { w: 0, d: 0, l: 0, gf: 0, ga: 0, gp: r.length };
      r.forEach((m) => {
        out.gf += +m.gf || 0; out.ga += +m.ga || 0;
        const o = outcome(m);
        if (o === "W") out.w++; else if (o === "L") out.l++; else out.d++;
      });
      return out;
    }
    const rec = s.record || {};
    const gp = (rec.w || 0) + (rec.d || 0) + (rec.l || 0);
    return { w: rec.w || 0, d: rec.d || 0, l: rec.l || 0, gf: seasonGoalsTotal(s.id) || null, ga: null, gp };
  }

  // Sortable tables: <th data-sort="key" data-type="num|text"><button>Label</button></th>
  function makeSortable(table, rows, renderRows) {
    const ths = table.querySelectorAll("th[data-sort]");
    ths.forEach((th) => {
      th.querySelector("button").addEventListener("click", () => {
        const key = th.dataset.sort;
        const asc = th.getAttribute("aria-sort") !== "ascending" && !(th.getAttribute("aria-sort") == null && th.dataset.type === "num");
        ths.forEach((o) => o.removeAttribute("aria-sort"));
        th.setAttribute("aria-sort", asc ? "ascending" : "descending");
        const dir = asc ? 1 : -1;
        (typeof rows === "function" ? rows() : rows).sort((a, b) => {
          const x = a[key], y = b[key];
          return (typeof x === "number" ? x - y : String(x).localeCompare(String(y))) * dir;
        });
        renderRows(typeof rows === "function" ? rows() : rows);
      });
    });
  }

  // ---------- layout: sidebar, topbar, lightbox ----------
  function renderSidebar() {
    const page = document.body.dataset.page;
    const currentSeason = params.get("id");
    const currentType = params.get("type") || "outdoor";
    const group = (type) =>
      TEAMS.filter((t) => t.type === type)
        .map((t) => {
          const open = (t.seasons || []).some((s) => s.id === currentSeason);
          const links = (t.seasons || [])
            .map(
              (s) =>
                `<a href="${seasonUrl(s.id)}"${s.id === currentSeason ? ' class="active" aria-current="page"' : ""}>${esc(s.label)}${
                  isChamp(s) ? '<span class="trophy" aria-label="Champions" role="img">🏆</span>' : ""
                }</a>`
            )
            .join("");
          return `<details${open ? " open" : ""}><summary>${esc(t.name)}</summary>${links}</details>`;
        })
        .join("");
    const link = (href, label, ico, active) =>
      `<a href="${href}"${active ? ' class="active" aria-current="page"' : ""}><span class="ico" aria-hidden="true">${ico}</span>${label}</a>`;

    $("#sidebar").innerHTML = `
      <a class="brand" href="index.html">
        <img src="${IMG}coach-jeremy-headshot.jpg" alt="">
        <div><strong>${esc(SITE.name)}</strong><span>Soccer &amp; futsal coach</span></div>
      </a>
      <nav class="nav" aria-label="Main">
        ${link("index.html", "Home", "🏠", page === "home")}
        ${link("index.html#book", "Book a session", "📅", false)}
        ${SITE.youtube ? `<a href="${esc(SITE.youtube)}" target="_blank" rel="noopener"><span class="ico" aria-hidden="true">▶️</span>Game film on YouTube<span class="sr-only"> (opens in a new tab)</span></a>` : ""}
        <div class="nav-label" id="nav-outdoor">Outdoor teams</div>
        <div role="group" aria-labelledby="nav-outdoor">${group("outdoor")}</div>
        <div class="nav-label" id="nav-futsal">Futsal teams</div>
        <div role="group" aria-labelledby="nav-futsal">${group("futsal")}</div>
        <div class="nav-label" id="nav-stats">Stats &amp; records</div>
        <div role="group" aria-labelledby="nav-stats">
          ${link("stats.html?type=outdoor", "Outdoor goals &amp; assists", "📊", page === "stats" && currentType === "outdoor")}
          ${link("stats.html?type=futsal", "Futsal goals &amp; assists", "📈", page === "stats" && currentType === "futsal")}
        </div>
      </nav>
      <div class="sidebar-cta"><a href="mailto:${esc(SITE.email)}">✉️ ${esc(SITE.email)}</a></div>`;

    const btn = $("#menu-btn");
    const close = () => { document.body.classList.remove("nav-open"); btn.setAttribute("aria-expanded", "false"); };
    btn.addEventListener("click", () => {
      const open = document.body.classList.toggle("nav-open");
      btn.setAttribute("aria-expanded", String(open));
      if (open) $("#sidebar a").focus();
    });
    $(".scrim").addEventListener("click", close);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && document.body.classList.contains("nav-open")) { close(); btn.focus(); } });
    $("#sidebar").addEventListener("click", (e) => { if (e.target.closest("a")) close(); });
  }

  function setupLightbox() {
    const lb = document.createElement("div");
    lb.className = "lightbox";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", "Photo viewer");
    lb.innerHTML = '<button class="lightbox-close" type="button">Close ✕</button><img alt="">';
    document.body.appendChild(lb);
    const img = $("img", lb), closeBtn = $(".lightbox-close", lb);
    let opener = null;
    const close = () => { lb.classList.remove("open"); if (opener) opener.focus(); };
    lb.addEventListener("click", (e) => { if (e.target !== img) close(); });
    lb.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab") { e.preventDefault(); closeBtn.focus(); } // only one focusable element
    });
    document.addEventListener("click", (e) => {
      const b = e.target.closest("[data-full]");
      if (!b) return;
      opener = b;
      img.src = b.dataset.full;
      img.alt = b.querySelector("img")?.alt || "";
      lb.classList.add("open");
      closeBtn.focus();
    });
  }

  const photoButton = (p) =>
    `<button type="button" data-full="${IMG}${esc(p.src)}" aria-label="View larger: ${esc(p.alt)}"><img src="${IMG}${esc(p.src)}" alt="${esc(p.alt)}" loading="lazy"></button>`;

  // ---------- HOME ----------
  function renderHome() {
    const champs = SEASONS.filter(isChamp).length;
    $("#hero-email").href = `mailto:${SITE.email}`;
    document.querySelectorAll("[data-youtube]").forEach((a) => {
      if (SITE.youtube) a.href = SITE.youtube; else a.hidden = true;
    });
    $("#bio").innerHTML = (SITE.bio || []).map((p) => `<p>${text(p)}</p>`).join("");
    $("#chips").innerHTML = (SITE.highlights || []).map((h) => `<span class="chip">${esc(h)}</span>`).join("");
    $("#home-stats").innerHTML = [
      [TEAMS.length, "Teams coached"],
      [SEASONS.length, "Seasons"],
      [champs, "Championships"],
      [LINES.reduce((n, l) => n + l.goals, 0), "Goals scored"]
    ].map(([n, l]) => `<div class="stat"><b>${n}</b><span>${l}</span></div>`).join("");
    $("#book-training").href = bookingHref("privateTraining");
    $("#book-film").href = bookingHref("filmSession");
    $("#contact-email").href = `mailto:${SITE.email}`;
    $("#contact-email").textContent = SITE.email;
    $("#gallery").innerHTML = (SITE.gallery || []).map(photoButton).join("");

    const order = SITE.homeOrder || [];
    const rank = (s) => { const i = order.indexOf(s.id); return i < 0 ? order.length + SEASONS.indexOf(s) : i; };
    $("#team-grid").innerHTML = SEASONS.slice().sort((a, b) => rank(a) - rank(b)).map((s) => {
      const p = (s.photos || [])[0];
      return `<a class="card team-card" href="${seasonUrl(s.id)}">
        <div class="thumb">${p ? `<img src="${IMG}${esc(p.src)}" alt="" loading="lazy">` : ""}</div>
        <div class="body">
          <span class="tag ${s.team.type === "futsal" ? "futsal" : ""}">${s.team.type}</span>
          ${isChamp(s) ? '<span class="tag champ">🏆 Champions</span>' : ""}
          <h3 style="margin-top:.5rem">${esc(s.team.name)}</h3>
          <small>${esc(s.label)} · ${esc(s.team.club)}</small>
        </div></a>`;
    }).join("");
  }

  // ---------- SEASON ----------
  function renderSeason() {
    const s = seasonById[params.get("id")] || SEASONS[0];
    if (!s) return;
    const t = s.team;
    document.title = `${t.name} — ${s.label} | ${SITE.name}`;
    const hero = (s.photos || [])[0];
    const rec = seasonRecord(s);
    const seasonGoals = GOALS.filter((g) => g.season === s.id);
    const board = leaderboard(LINES.filter((l) => l.season === s.id));

    const siblingTabs = (t.seasons || []).length > 1
      ? `<nav class="season-tabs" aria-label="${esc(t.name)} seasons">${t.seasons.map((o) =>
          `<a href="${seasonUrl(o.id)}"${o.id === s.id ? ' class="active" aria-current="page"' : ""}>${esc(o.label)}</a>`).join("")}</nav>`
      : "";

    // Roster with goals/assists merged in from goals.js and extras from playerStats
    const byName = Object.fromEntries(board.map((p) => [p.name, p]));
    const showNum = (s.roster || []).some((r) => r.number !== undefined && r.number !== "");
    const showPos = (s.roster || []).some((r) => r.position);
    const rosterNames = new Set((s.roster || []).map((r) => r.name));
    const rosterRows = [
      ...(s.roster || []),
      ...board.filter((p) => !rosterNames.has(p.name)).map((p) => ({ name: p.name, number: "", position: "" }))
    ].map((r) => ({
      number: r.number === "" || r.number == null ? 999 : +r.number,
      numberLabel: r.number ?? "",
      name: r.name,
      position: r.position || "",
      goals: byName[r.name]?.goals || 0,
      assists: byName[r.name]?.assists || 0,
      points: byName[r.name]?.points || 0
    }));

    const hasDates = (s.results || []).some((m) => m.date);
    const resultRows = (s.results || []).map((m, i) => {
      const res = outcome(m);
      return `<tr><td>${esc(m.date || (hasDates ? "" : i + 1))}</td><td>${esc(m.opponent)}</td><td class="num"><span class="res-${res.toLowerCase()}">${res}</span> ${esc(m.gf)}–${esc(m.ga)}${m.pks ? ` <small>(${esc(m.pks[0])}–${esc(m.pks[1])} PKs)</small>` : ""}</td><td>${esc(m.note || "")}</td></tr>`;
    }).join("");

    const goalRows = seasonGoals.slice().sort((a, b) => String(a.date).localeCompare(String(b.date))).map((g) =>
      `<tr><td>${esc(g.date)}</td><td>${esc(g.opponent)}</td><td>${esc(g.scorer)}</td><td>${esc(g.assist || "—")}</td><td>${esc([g.type, g.note].filter(Boolean).join(" · "))}</td></tr>`
    ).join("");

    $("#main-content").innerHTML = `
      <header class="season-hero">
        ${hero ? `<img src="${IMG}${esc(hero.src)}" alt="">` : ""}
        <div class="container">
          <div class="crumbs"><a href="index.html#teams">Teams</a> › ${esc(t.club)} › ${t.type === "futsal" ? "Futsal" : "Outdoor"}</div>
          <h1>${esc(t.name)}</h1>
          <div>
            <span class="tag ${t.type === "futsal" ? "futsal" : ""}">${esc(s.label)}</span>
            ${(s.honors || []).map((h) => `<span class="tag champ">🏆 ${esc(h)}</span>`).join(" ")}
          </div>
          ${s.youtube || SITE.youtube ? `<div class="hero-actions" style="margin-top:1rem"><a class="btn btn-primary" href="${esc(s.youtube || SITE.youtube)}" target="_blank" rel="noopener">▶ Watch ${s.youtube ? "this season's" : "team"} film<span class="sr-only"> on YouTube (opens in a new tab)</span></a></div>` : ""}
          ${siblingTabs}
        </div>
      </header>

      <div class="container">
        <div class="record-row" aria-label="Season record">
          <div class="stat"><b>${rec.w}-${rec.l}-${rec.d}</b><span>W-L-T</span></div>
          <div class="stat"><b>${rec.gp || "—"}</b><span>Games</span></div>
          <div class="stat"><b>${rec.gf ?? "—"}</b><span>Goals for</span></div>
          <div class="stat"><b>${rec.ga ?? "—"}</b><span>Goals against</span></div>
        </div>

        <section class="section two-col" aria-labelledby="recap-h">
          <div class="card">
            <div class="eyebrow">Season recap</div>
            <h2 id="recap-h">How the season went</h2>
            ${(s.summary || []).map((p) => `<p>${text(p)}</p>`).join("") || '<p class="placeholder">[Add a summary in data/site-data.js]</p>'}
          </div>
          <div class="card">
            <div class="eyebrow">Highlights</div>
            <h2>Memorable moments</h2>
            <ul class="moments">${(s.moments || []).map((m) => `<li>${text(m)}</li>`).join("")}</ul>
          </div>
        </section>

        ${s.video ? `<section class="section" aria-labelledby="video-h">
          <h2 id="video-h">Video</h2>
          <div class="video-wrap"><video controls preload="metadata" playsinline ${hero ? `poster="${IMG}${esc(hero.src)}"` : ""}>
            <source src="${VIDEO}${esc(s.video)}" type="video/mp4">
            Your browser can't play this video. <a href="${VIDEO}${esc(s.video)}">Download it</a>.
          </video></div>
        </section>` : ""}

        <section class="section" aria-labelledby="roster-h">
          <div class="subhead"><h2 id="roster-h">Roster &amp; player stats</h2><small>Select a column header to sort</small></div>
          ${rosterRows.length ? `<div class="table-wrap"><table id="roster-table">
            <caption class="sr-only">${esc(t.name)} ${esc(s.label)} roster and stats. Select a column header to sort.</caption>
            <thead><tr>
              ${showNum ? '<th scope="col" data-sort="number" data-type="num"><button type="button">#</button></th>' : ""}
              <th scope="col" data-sort="name"><button type="button">Player</button></th>
              ${showPos ? '<th scope="col" data-sort="position"><button type="button">Pos</button></th>' : ""}
              <th scope="col" class="num" data-sort="goals" data-type="num" ><button type="button">Goals</button></th>
              <th scope="col" class="num" data-sort="assists" data-type="num"><button type="button">Assists</button></th>
              <th scope="col" class="num" data-sort="points" data-type="num" aria-sort="descending"><button type="button">Points</button></th>
            </tr></thead><tbody></tbody></table></div><p class="footnote">Points = 2 per goal + 1 per assist.</p>`
            : `<div class="empty">No stats for this season yet. Add a column for it in your Soccer Stats sheet and re-run the import (see README), or add players to this season's <code>roster</code> in <code>data/site-data.js</code>.</div>`}
        </section>

        ${resultRows ? `<section class="section" aria-labelledby="results-h">
          <h2 id="results-h">Results</h2>
          <div class="table-wrap"><table><caption class="sr-only">Match results</caption>
          <thead><tr><th scope="col">${hasDates ? "Date" : "Game"}</th><th scope="col">Opponent</th><th scope="col" class="num">Result</th><th scope="col">Notes</th></tr></thead>
          <tbody>${resultRows}</tbody></table></div></section>` : ""}

        ${goalRows ? `<section class="section" aria-labelledby="goals-h">
          <h2 id="goals-h">Every goal this season</h2>
          <div class="table-wrap"><table><caption class="sr-only">Goals scored this season</caption>
          <thead><tr><th scope="col">Date</th><th scope="col">Opponent</th><th scope="col">Scorer</th><th scope="col">Assist</th><th scope="col">Notes</th></tr></thead>
          <tbody>${goalRows}</tbody></table></div></section>` : ""}

        ${(s.photos || []).length ? `<section class="section" aria-labelledby="photos-h">
          <h2 id="photos-h">Photos</h2>
          <div class="gallery">${s.photos.map(photoButton).join("")}</div>
        </section>` : ""}
      </div>`;

    const table = $("#roster-table");
    if (table) {
      rosterRows.sort((a, b) => b.points - a.points || b.goals - a.goals || (+a.number || 0) - (+b.number || 0) || a.name.localeCompare(b.name));
      const draw = (rows) => {
        $("tbody", table).innerHTML = rows.map((r) =>
          `<tr>${showNum ? `<td>${esc(r.numberLabel)}</td>` : ""}<td>${esc(r.name)}</td>${showPos ? `<td>${esc(r.position)}</td>` : ""}<td class="num">${r.goals}</td><td class="num">${r.assists}</td><td class="num">${r.points}</td></tr>`
        ).join("");
      };
      draw(rosterRows);
      makeSortable(table, rosterRows, draw);
    }
  }

  // ---------- STATS ----------
  function renderStats() {
    const type = params.get("type") === "futsal" ? "futsal" : "outdoor";
    const label = type === "futsal" ? "Futsal" : "Outdoor";
    document.title = `${label} Stats & Records | ${SITE.name}`;
    $("#stats-title").textContent = `${label} stats & records`;
    const cur = $(type === "futsal" ? "#switch-futsal" : "#switch-outdoor");
    cur.classList.add("active");
    cur.setAttribute("aria-current", "page");

    const typeLines = LINES.filter((l) => l.type === type);
    const typeGoals = GOALS.filter((g) => seasonById[g.season] && seasonById[g.season].team.type === type);
    const sel = $("#f-season");
    sel.innerHTML = `<option value="">All ${label.toLowerCase()} teams &amp; seasons</option>` +
      TEAMS.filter((t) => t.type === type).map((t) =>
        `<optgroup label="${esc(t.name)}">${t.seasons.map((s) => `<option value="${esc(s.id)}">${esc(t.name)} — ${esc(s.label)}</option>`).join("")}</optgroup>`
      ).join("");

    // Records (always across all seasons of this type)
    const career = leaderboard(typeLines);
    const top = (rows, key) => rows.slice().sort((a, b) => b[key] - a[key] || b.points - a.points)[0];
    const rec = (title, row, key, sub) => row && row[key] > 0
      ? `<div class="card record"><div class="eyebrow">${title}</div><b>${row[key]}</b><strong>${esc(row.name)}</strong><small>${esc(sub(row))}</small></div>` : "";
    $("#records").innerHTML = typeLines.length ? [
      rec("Career goals", top(career, "goals"), "goals", (r) => r.teams),
      rec("Career assists", top(career, "assists"), "assists", (r) => r.teams),
      rec("Career points", top(career, "points"), "points", (r) => r.teams),
      rec("Goals in a season", top(typeLines, "goals"), "goals", (r) => `${r.teamName} · ${r.seasonLabel}`),
      rec("Assists in a season", top(typeLines, "assists"), "assists", (r) => `${r.teamName} · ${r.seasonLabel}`),
      rec("Points in a season", top(typeLines, "points"), "points", (r) => `${r.teamName} · ${r.seasonLabel}`)
    ].join("") : "";
    $("#records-section").hidden = !typeLines.length;

    const boardTable = $("#board-table"), seasonTable = $("#season-table"), logTable = $("#log-table");
    let boardRows = [], seasonRows = [], logRows = [];
    const drawBoard = (rows) => {
      $("tbody", boardTable).innerHTML = rows.map((p) =>
        `<tr class="rank-${p.rank}"><td class="rank">${p.rank}</td><td>${esc(p.name)}</td><td>${esc(p.teams)}</td><td class="num">${p.seasons}</td><td class="num">${p.goals}</td><td class="num">${p.assists}</td><td class="num"><b>${p.points}</b></td></tr>`
      ).join("");
    };
    const drawSeason = (rows) => {
      $("tbody", seasonTable).innerHTML = rows.map((l) =>
        `<tr><td>${esc(l.name)}</td><td><a href="${seasonUrl(l.season)}">${esc(l.teamName)}</a></td><td>${esc(l.seasonLabel)}</td><td class="num">${l.goals}</td><td class="num">${l.assists}</td><td class="num">${l.points}</td></tr>`
      ).join("");
    };
    const drawLog = (rows) => {
      $("tbody", logTable).innerHTML = rows.map((g) =>
        `<tr><td>${esc(g.date)}</td><td>${esc(g.teamName)}</td><td>${esc(g.seasonLabel)}</td><td>${esc(g.opponent)}</td><td>${esc(g.scorer)}</td><td>${esc(g.assist || "—")}</td><td>${esc(g.notes)}</td></tr>`
      ).join("");
    };
    makeSortable(boardTable, () => boardRows, () => drawBoard(boardRows));
    makeSortable(seasonTable, () => seasonRows, () => drawSeason(seasonRows));
    makeSortable(logTable, () => logRows, () => drawLog(logRows));

    function update() {
      const sid = sel.value;
      const q = $("#f-player").value.trim().toLowerCase();
      const lines = typeLines.filter((l) => !sid || l.season === sid);
      const ranked = leaderboard(lines).map((p, i) => ({ ...p, rank: i + 1 }));
      boardRows = ranked.filter((p) => !q || p.name.toLowerCase().includes(q));
      seasonRows = lines.filter((l) => !q || l.name.toLowerCase().includes(q))
        .sort((a, b) => b.points - a.points || b.goals - a.goals);
      logRows = typeGoals.filter((g) => (!sid || g.season === sid) &&
          (!q || (g.scorer || "").toLowerCase().includes(q) || (g.assist || "").toLowerCase().includes(q)))
        .map((g) => ({ ...g, teamName: seasonById[g.season].team.name, seasonLabel: seasonById[g.season].label,
          assist: g.assist || "", notes: [g.type, g.note].filter(Boolean).join(" · ") }))
        .sort((a, b) => String(b.date).localeCompare(String(a.date)));

      const shown = boardRows.length === ranked.length ? lines : lines.filter((l) => boardRows.some((p) => p.name === l.name));
      const goals = shown.reduce((n, l) => n + l.goals, 0);
      const assists = shown.reduce((n, l) => n + l.assists, 0);
      const seasonsWithStats = new Set(lines.map((l) => l.season)).size;
      $("#stats-cards").innerHTML = [
        [goals, "Goals"],
        [assists, "Assists"],
        [boardRows.length, boardRows.length === 1 ? "Player" : "Players"],
        [seasonsWithStats, seasonsWithStats === 1 ? "Season" : "Seasons"]
      ].map(([n, l]) => `<div class="stat"><b>${n}</b><span>${l}</span></div>`).join("");
      $("#results-status").textContent = `${boardRows.length} player${boardRows.length === 1 ? "" : "s"} shown`;

      const hasData = boardRows.length > 0;
      $("#stats-empty").hidden = hasData;
      $("#board-section").hidden = !hasData;
      $("#season-section").hidden = !hasData;
      $("#log-section").hidden = !logRows.length;
      $("#stats-empty").innerHTML = typeLines.length
        ? (sid && !lines.length ? "No stats recorded for this season yet." : "No players match that search.")
        : `No ${label.toLowerCase()} stats yet.`;
      [boardTable, seasonTable, logTable].forEach((t) => t.querySelectorAll("th[data-sort]").forEach((th) => th.removeAttribute("aria-sort")));
      boardTable.querySelector('th[data-sort="points"]').setAttribute("aria-sort", "descending");
      seasonTable.querySelector('th[data-sort="points"]').setAttribute("aria-sort", "descending");
      drawBoard(boardRows);
      drawSeason(seasonRows);
      drawLog(logRows);
    }
    sel.addEventListener("change", update);
    $("#f-player").addEventListener("input", update);
    update();
  }

  // ---------- boot ----------
  document.addEventListener("DOMContentLoaded", () => {
    renderSidebar();
    setupLightbox();
    const page = document.body.dataset.page;
    if (page === "home") renderHome();
    if (page === "season") renderSeason();
    if (page === "stats") renderStats();
    const y = $("#year");
    if (y) y.textContent = new Date().getFullYear();
  });
})();
