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
  const isRunnerUp = (s) => !isChamp(s) && (s.honors || []).some((h) => /runner|silver|finalist/i.test(h));
  const honorTag = (h) => /champ/i.test(h)
    ? `<span class="tag champ">🏆 ${esc(h)}</span>`
    : `<span class="tag silver">🥈 ${esc(h)}</span>`;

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
    const season = seasonById[l.season];
    l.points = points(l.goals, l.assists);
    l.teamName = season.team.name;
    l.seasonLabel = season.label;
    l.type = season.team.type;
  });

  // Pass seasonIds to also count seasons where a player is on the roster
  // but has no goals or assists (the same players a team page lists).
  function leaderboard(lines, seasonIds) {
    const map = new Map();
    lines.forEach((l) => {
      if (!map.has(l.name)) map.set(l.name, { name: l.name, goals: 0, assists: 0, teams: new Set(), seasonIds: new Set() });
      const player = map.get(l.name);
      player.goals += l.goals; player.assists += l.assists; player.seasonIds.add(l.season); player.teams.add(l.teamName);
    });
    (seasonIds || []).forEach((id) => {
      const season = seasonById[id];
      (season.roster || []).forEach((r) => {
        const player = map.get(String(r.name).trim());
        if (player) { player.seasonIds.add(id); player.teams.add(season.team.name); }
      });
    });
    return [...map.values()]
      .map(({ seasonIds: ids, ...p }) => ({ ...p, seasons: ids.size, points: points(p.goals, p.assists), teams: [...p.teams].join(", ") }))
      .sort((a, b) => b.points - a.points || b.goals - a.goals || a.name.localeCompare(b.name));
  }
  const seasonGoalsTotal = (id) => LINES.filter((l) => l.season === id).reduce((n, l) => n + l.goals, 0);

  // ---------- game-by-game records ----------
  // Reads scorers out of each result's note. Two note styles are understood:
  //   "Liam Gibney 4G 1A, Caleb Madden 2A"         (goals and assists)
  //   "Goals: Nate Kirby (3), Moses Pine"          (goals only)
  // Other " · "-separated parts (League, Final, tournament names) are ignored,
  // and guest players are left out.
  function parseNote(note) {
    const players = [];
    let guestGoals = 0, withAssists = false;
    String(note || "").split(" · ").forEach((seg) => {
      const list = seg.match(/^Goals?:\s*(.*)$/);
      if (list) {
        list[1].split(/,\s*(?![^()]*\))/).forEach((part) => {
          const parsed = part.trim().match(/^(.*?)\s*(?:\((guest)?,?\s*(\d+)?\))?$/);
          const name = parsed[1].trim(), count = +(parsed[3] || 1);
          if (parsed[2] || /^guest player$/i.test(name)) guestGoals += count;
          else if (name) players.push({ name, g: count, a: 0 });
        });
        return;
      }
      const items = seg.split(", ").map((x) => x.trim().match(/^(.+?) (?:(\d+)G)? ?(?:(\d+)A)?$/));
      if (items.every((x) => x && (x[2] || x[3]))) {
        withAssists = true;
        items.forEach((x) => players.push({ name: x[1], g: +(x[2] || 0), a: +(x[3] || 0) }));
      }
    });
    return { players, guestGoals, withAssists };
  }

  // Best single-game and streak marks for one type (outdoor/futsal).
  // A season counts only if every game's listed goals add up to its score
  // (forfeits excluded). Assist and point marks also need assists listed
  // game by game. Streaks are consecutive games within one season.
  function gameRecords(type) {
    const best = {};
    const add = (key, val, name, where) => {
      if (!(val > 0)) return;
      const mark = best[key] || (best[key] = { val: 0, who: [] });
      if (val > mark.val) { mark.val = val; mark.who = []; }
      if (val === mark.val) mark.who.push({ name, where });
    };
    SEASONS.filter((s) => s.team.type === type && (s.results || []).length).forEach((s) => {
      const games = s.results.map((r) => ({ r, ...parseNote(r.note), forfeit: /forfeit/i.test(r.note || "") }));
      const complete = games.every((g) => g.players.reduce((n, p) => n + p.g, 0) + g.guestGoals === (g.forfeit ? 0 : +g.r.gf));
      if (!complete) return;
      const played = games.filter((g) => !g.forfeit);
      const assistsTracked = played.every((g) => g.withAssists || !+g.r.gf) && played.some((g) => g.players.some((p) => p.a));
      const season = `${s.team.name} · ${s.label}`;
      played.forEach((g) => g.players.forEach((p) => {
        const where = `${g.r.opponent}${g.r.date ? `, ${g.r.date}` : ""} · ${season}`;
        add("goalsGame", p.g, p.name, where);
        if (assistsTracked) { add("assistsGame", p.a, p.name, where); add("pointsGame", points(p.g, p.a), p.name, where); }
      }));
      const names = new Set(played.flatMap((g) => g.players.map((p) => p.name)));
      [["goalStreak", (p) => p.g > 0, false], ["assistStreak", (p) => p.a > 0, true], ["pointStreak", (p) => p.g + p.a > 0, true]]
        .forEach(([key, hit, needsAssists]) => {
          if (needsAssists && !assistsTracked) return;
          names.forEach((name) => {
            let run = 0, top = 0;
            played.forEach((g) => { const player = g.players.find((x) => x.name === name); run = player && hit(player) ? run + 1 : 0; top = Math.max(top, run); });
            add(key, top, name, season);
          });
        });
    });
    return best;
  }

  // W / L / T for one game. A game level after regular time can carry pks: [ours, theirs].
  function outcome(m) {
    const gf = +m.gf || 0, ga = +m.ga || 0;
    if (gf !== ga) return gf > ga ? "W" : "L";
    if (m.pks && m.pks[0] !== m.pks[1]) return m.pks[0] > m.pks[1] ? "W" : "L";
    return "T";
  }

  function seasonRecord(s, results) {
    const games = results || s.results || [];
    if (games.length) {
      const out = { w: 0, d: 0, l: 0, gf: 0, ga: 0, gp: games.length };
      games.forEach((m) => {
        out.gf += +m.gf || 0; out.ga += +m.ga || 0;
        const result = outcome(m);
        if (result === "W") out.w++; else if (result === "L") out.l++; else out.d++;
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
          const aVal = a[key], bVal = b[key];
          return (typeof aVal === "number" ? aVal - bVal : String(aVal).localeCompare(String(bVal))) * dir;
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
    const seasonLink = (s, label) =>
      `<a href="${seasonUrl(s.id)}"${s.id === currentSeason ? ' class="active" aria-current="page"' : ""}>${esc(label)}${
        isChamp(s) ? '<span class="trophy" aria-label="Champions" role="img">🏆</span>'
          : isRunnerUp(s) ? '<span class="trophy" aria-label="Runners-up" role="img">🥈</span>' : ""
      }</a>`;
    // Sort key for labels like "Fall 2024", "Winter 2025" or "2026".
    const TERM = { winter: 0, spring: 1, summer: 2, fall: 3 };
    const seasonKey = (label) => {
      const year = Number((label.match(/\d{4}/) || [0])[0]);
      const term = TERM[(label.match(/[a-z]+/i) || [""])[0].toLowerCase()] ?? 0;
      return year * 10 + term;
    };
    const details = (title, items) => {
      const open = items.some((i) => i.s.id === currentSeason);
      return `<details${open ? " open" : ""}><summary>${esc(title)}</summary>${items.map((i) => seasonLink(i.s, i.label)).join("")}</details>`;
    };
    const group = (type) => {
      const seen = new Set();
      return TEAMS.filter((t) => t.type === type)
        .map((t) => {
          if (!t.navGroup) return details(t.name, (t.seasons || []).map((s) => ({ s, label: s.label })));
          if (seen.has(t.navGroup)) return "";
          seen.add(t.navGroup);
          const items = TEAMS.filter((o) => o.type === type && o.navGroup === t.navGroup)
            .flatMap((o) => {
              const short = o.club && o.name.startsWith(o.club + " ") ? o.name.slice(o.club.length + 1) : o.name;
              return (o.seasons || []).map((s) => ({ s, label: `${short} ${s.label}` }));
            })
            .sort((a, b) => seasonKey(b.s.label) - seasonKey(a.s.label)); // newest first
          return details(t.navGroup, items);
        })
        .join("");
    };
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
      const trigger = e.target.closest("[data-full]");
      if (!trigger) return;
      opener = trigger;
      img.src = trigger.dataset.full;
      img.alt = trigger.querySelector("img")?.alt || "";
      lb.classList.add("open");
      closeBtn.focus();
    });
  }

  // A photo's optional `focus` ("50% 30%") is the point kept in view when it's cropped.
  const focusStyle = (p) => (p && p.focus ? ` style="object-position: ${esc(p.focus)}"` : "");
  const photoButton = (p) =>
    `<button type="button" data-full="${IMG}${esc(p.src)}" aria-label="View larger: ${esc(p.alt)}"><img src="${IMG}${esc(p.src)}" alt="${esc(p.alt)}" loading="lazy"${focusStyle(p)}></button>`;

  // ---------- HOME ----------
  function renderHome() {
    const champs = SEASONS.filter(isChamp).length;
    $("#hero-email").href = `mailto:${SITE.email}`;
    document.querySelectorAll("[data-youtube]").forEach((a) => {
      if (SITE.youtube) a.href = SITE.youtube; else a.hidden = true;
    });
    $("#bio").innerHTML = (SITE.bio || []).map((p) => `<p>${text(p)}</p>`).join("");
    const trophies = SITE.trophies || [];
    $("#trophies").innerHTML = trophies
      .map((t) => {
        const champ = t.place === "champion";
        return `<li><span class="medal" role="img" aria-label="${champ ? "Champions" : "Runners-up"}">${champ ? "🏆" : "🥈"}</span><div><strong>${esc(t.title)}${champ ? " champions" : " runners-up"}</strong><span>${esc(t.detail)}</span></div></li>`;
      })
      .join("");
    $("#trophy-card").hidden = !trophies.length;
    $("#licenses").innerHTML = (SITE.licenses || []).map((l) => `<li>${esc(l)}</li>`).join("");
    $("#license-card").hidden = !(SITE.licenses || []).length;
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
    const rank = (s) => { const position = order.indexOf(s.id); return position < 0 ? order.length + SEASONS.indexOf(s) : position; };
    $("#team-grid").innerHTML = SEASONS.slice().sort((a, b) => rank(a) - rank(b)).map((s) => {
      const photo = (s.photos || [])[0];
      return `<a class="card team-card" href="${seasonUrl(s.id)}">
        <div class="thumb">${photo ? `<img src="${IMG}${esc(photo.src)}" alt="" loading="lazy"${focusStyle(photo)}>` : ""}</div>
        <div class="body">
          <span class="tag ${s.team.type === "futsal" ? "futsal" : ""}">${s.team.type}</span>
          ${isChamp(s) ? '<span class="tag champ">🏆 Champions</span>' : isRunnerUp(s) ? '<span class="tag silver">🥈 Runners-up</span>' : ""}
          <h3 style="margin-top:.5rem">${esc(s.team.name)}</h3>
          <small>${esc(s.label)} · ${esc(s.team.club)}</small>
        </div></a>`;
    }).join("");
  }

  // ---------- SEASON ----------
  function renderSeason() {
    const season = seasonById[params.get("id")] || SEASONS[0];
    if (!season) return;
    const team = season.team;
    document.title = `${team.name} — ${season.label} | ${SITE.name}`;
    const hero = (season.photos || [])[0];
    const rec = seasonRecord(season);
    const seasonGoals = GOALS.filter((g) => g.season === season.id);
    const board = leaderboard(LINES.filter((l) => l.season === season.id));

    const siblingTabs = (team.seasons || []).length > 1
      ? `<nav class="season-tabs" aria-label="${esc(team.name)} seasons">${team.seasons.map((o) =>
          `<a href="${seasonUrl(o.id)}"${o.id === season.id ? ' class="active" aria-current="page"' : ""}>${esc(o.label)}</a>`).join("")}</nav>`
      : "";

    // Roster with goals/assists merged in from goals.js and extras from playerStats
    const byName = Object.fromEntries(board.map((p) => [p.name, p]));
    const showNum = (season.roster || []).some((r) => r.number !== undefined && r.number !== "");
    const showPos = (season.roster || []).some((r) => r.position);
    const rosterNames = new Set((season.roster || []).map((r) => r.name));
    const rosterRows = [
      ...(season.roster || []),
      ...board.filter((p) => !rosterNames.has(p.name)).map((p) => ({ name: p.name, number: "", position: "" }))
    ].map((r) => ({
      number: r.number === "" || r.number == null ? 999 : +r.number,
      numberLabel: r.number ?? "",
      name: r.name,
      captain: !!r.captain,
      position: r.position || "",
      goals: byName[r.name]?.goals || 0,
      assists: byName[r.name]?.assists || 0,
      points: byName[r.name]?.points || 0
    }));

    const capBadge = '<span class="cap-badge" aria-hidden="true">C</span><span class="sr-only"> (captain)</span>';

    const hasDates = (season.results || []).some((m) => m.date);
    const rowsFor = (list) => list.map((m, i) => {
      const res = outcome(m);
      return `<tr><td>${esc(m.date || (hasDates ? "" : i + 1))}</td><td>${esc(m.opponent)}</td><td class="num"><span class="res-${res.toLowerCase()}">${res}</span> ${esc(m.gf)}–${esc(m.ga)}${m.pks ? ` <small>(${esc(m.pks[0])}–${esc(m.pks[1])} PKs)</small>` : ""}</td><td>${esc(m.note || "")}</td></tr>`;
    }).join("");
    const resultRows = rowsFor(season.results || []);

    // Seasons that cover more than one squad (e.g. Varsity and JV) tag each result with squad: "...".
    // Each squad then gets its own record row and results table.
    const squadNames = [...new Set((season.results || []).map((m) => m.squad).filter(Boolean))];
    const squads = squadNames.map((name, i) => {
      const list = (season.results || []).filter((m) => m.squad === name);
      return { name, slug: "squad-" + i, list, rec: seasonRecord(season, list) };
    });
    const untagged = (season.results || []).filter((m) => !m.squad);
    if (squads.length && untagged.length) squads.push({ name: "Other games", slug: "squad-other", list: untagged, rec: seasonRecord(season, untagged) });
    const recordRow = (r, label) => `<div class="record-row" aria-label="${esc(label)}">
          <div class="stat"><b>${r.w}-${r.l}-${r.d}</b><span>W-L-T</span></div>
          <div class="stat"><b>${r.gp || "—"}</b><span>Games</span></div>
          <div class="stat"><b>${r.gf ?? "—"}</b><span>Goals for</span></div>
          <div class="stat"><b>${r.ga ?? "—"}</b><span>Goals against</span></div>
        </div>`;
    const resultsTable = (list, caption) => `<div class="table-wrap"><table><caption class="sr-only">${esc(caption)}</caption>
          <thead><tr><th scope="col">${hasDates ? "Date" : "Game"}</th><th scope="col">Opponent</th><th scope="col" class="num">Result</th><th scope="col">Notes</th></tr></thead>
          <tbody>${rowsFor(list)}</tbody></table></div>`;

    const goalRows = seasonGoals.slice().sort((a, b) => String(a.date).localeCompare(String(b.date))).map((g) =>
      `<tr><td>${esc(g.date)}</td><td>${esc(g.opponent)}</td><td>${esc(g.scorer)}</td><td>${esc(g.assist || "—")}</td><td>${esc([g.type, g.note].filter(Boolean).join(" · "))}</td></tr>`
    ).join("");

    $("#main-content").innerHTML = `
      <header class="season-hero">
        ${hero ? `<img src="${IMG}${esc(hero.src)}" alt=""${focusStyle(hero)}>` : ""}
        <div class="container">
          <div class="crumbs"><a href="index.html#teams">Teams</a> › ${esc(team.club)} › ${team.type === "futsal" ? "Futsal" : "Outdoor"}</div>
          <h1>${esc(team.name)}</h1>
          <div>
            <span class="tag ${team.type === "futsal" ? "futsal" : ""}">${esc(season.label)}</span>
            ${(season.honors || []).map(honorTag).join(" ")}
          </div>
          ${season.youtube || SITE.youtube ? `<div class="hero-actions" style="margin-top:1rem"><a class="btn btn-primary" href="${esc(season.youtube || SITE.youtube)}" target="_blank" rel="noopener">▶ Watch ${season.youtube ? "this season's" : "team"} film<span class="sr-only"> on YouTube (opens in a new tab)</span></a></div>` : ""}
          ${siblingTabs}
        </div>
      </header>

      <div class="container">
        ${squads.length
          ? squads.map((q) => `<h2 class="squad-h">${esc(q.name)} record</h2>${recordRow(q.rec, q.name + " record")}`).join("")
          : recordRow(rec, "Season record")}

        <section class="section" aria-labelledby="recap-h">
          <div class="card recap">
            <div class="eyebrow">Season recap</div>
            <h2 id="recap-h">How the season went</h2>
            ${(season.summary || []).map((p) => `<p>${text(p)}</p>`).join("") || '<p class="placeholder">[Add a summary in data/site-data.js]</p>'}
          </div>
        </section>

        ${season.video ? `<section class="section" aria-labelledby="video-h">
          <h2 id="video-h">Video</h2>
          <div class="video-wrap"><video controls preload="metadata" playsinline ${hero ? `poster="${IMG}${esc(hero.src)}"` : ""}>
            <source src="${VIDEO}${esc(season.video)}" type="video/mp4">
            Your browser can't play this video. <a href="${VIDEO}${esc(season.video)}">Download it</a>.
          </video></div>
        </section>` : ""}

        <section class="section" aria-labelledby="roster-h">
          <div class="subhead"><h2 id="roster-h">Roster &amp; player stats</h2><small>Select a column header to sort</small></div>
          ${rosterRows.length ? `<div class="table-wrap"><table id="roster-table">
            <caption class="sr-only">${esc(team.name)} ${esc(season.label)} roster and stats. Select a column header to sort.</caption>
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
          ${squads.length
            ? squads.map((q) => `<h3 id="${q.slug}-h" class="squad-results-h">${esc(q.name)} <small>${q.rec.w}-${q.rec.l}-${q.rec.d}</small></h3>${resultsTable(q.list, q.name + " results")}`).join("")
            : resultsTable(season.results || [], "Match results")}
          </section>` : ""}

        ${goalRows ? `<section class="section" aria-labelledby="goals-h">
          <h2 id="goals-h">Every goal this season</h2>
          <div class="table-wrap"><table><caption class="sr-only">Goals scored this season</caption>
          <thead><tr><th scope="col">Date</th><th scope="col">Opponent</th><th scope="col">Scorer</th><th scope="col">Assist</th><th scope="col">Notes</th></tr></thead>
          <tbody>${goalRows}</tbody></table></div></section>` : ""}

        ${(season.photos || []).length ? `<section class="section" aria-labelledby="photos-h">
          <h2 id="photos-h">Photos</h2>
          <div class="gallery">${season.photos.map(photoButton).join("")}</div>
        </section>` : ""}
      </div>`;

    const table = $("#roster-table");
    if (table) {
      rosterRows.sort((a, b) => b.points - a.points || b.goals - a.goals || (+a.number || 0) - (+b.number || 0) || a.name.localeCompare(b.name));
      const draw = (rows) => {
        $("tbody", table).innerHTML = rows.map((r) =>
          `<tr>${showNum ? `<td>${esc(r.numberLabel)}</td>` : ""}<td>${esc(r.name)}${r.captain ? capBadge : ""}</td>${showPos ? `<td>${esc(r.position)}</td>` : ""}<td class="num">${r.goals}</td><td class="num">${r.assists}</td><td class="num">${r.points}</td></tr>`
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
    const typeSeasonIds = SEASONS.filter((s) => s.team.type === type).map((s) => s.id);
    const career = leaderboard(typeLines, typeSeasonIds);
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

    // Single-game records and streaks, from the scorers listed in game results
    const gr = gameRecords(type);
    const gameRec = (title, b, unit) => {
      if (!b) return "";
      const count = b.who.length;
      const people = new Set(b.who.map((w) => w.name)).size;
      const holder = count === 1
        ? `<strong>${esc(b.who[0].name)}</strong><small>${esc(b.who[0].where)}</small>`
        : `<strong>${people === 1 ? esc(b.who[0].name) : `${people} players tied`}</strong>${count > people ? `<small>Done ${count} times</small>` : ""}` +
          `<details><summary>Show ${people === 1 ? "when" : "who"}</summary><ul>${b.who.map((w) =>
            `<li>${esc(w.name)} <small>${esc(w.where)}</small></li>`).join("")}</ul></details>`;
      return `<div class="card record"><div class="eyebrow">${title}</div><b>${b.val}<span class="unit">${unit}</span></b>${holder}</div>`;
    };
    const gameCards = [
      gameRec("Goals in a game", gr.goalsGame, ""),
      gameRec("Assists in a game", gr.assistsGame, ""),
      gameRec("Points in a game", gr.pointsGame, ""),
      gameRec("Longest goal streak", gr.goalStreak, " games"),
      gameRec("Longest assist streak", gr.assistStreak, " games"),
      gameRec("Longest point streak", gr.pointStreak, " games")
    ].join("");
    $("#game-records").innerHTML = gameCards;
    $("#game-records-section").hidden = !gameCards;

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
      const query = $("#f-player").value.trim().toLowerCase();
      const lines = typeLines.filter((l) => !sid || l.season === sid);
      const ranked = leaderboard(lines, sid ? [sid] : typeSeasonIds).map((p, i) => ({ ...p, rank: i + 1 }));
      boardRows = ranked.filter((p) => !query || p.name.toLowerCase().includes(query));
      seasonRows = lines.filter((l) => !query || l.name.toLowerCase().includes(query))
        .sort((a, b) => b.points - a.points || b.goals - a.goals);
      logRows = typeGoals.filter((g) => (!sid || g.season === sid) &&
          (!query || (g.scorer || "").toLowerCase().includes(query) || (g.assist || "").toLowerCase().includes(query)))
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
    const yearEl = $("#year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  });
})();
