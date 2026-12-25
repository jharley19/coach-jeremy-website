# Coach Jeremy Harley — coaching website

The website for Coach Jeremy Harley's soccer and futsal coaching career. It brings together:

- **About:** a coaching bio, trophy case, coaching licenses, contact email, and buttons to book a private training or film session. The bio, `trophies` and `licenses` are set in `SITE` in `data/site-data.js`.
- **Team history:** one page per team per season, with the record, results, roster, player stats, a season recap and photos.
- **Stats & records:** every goal and assist recorded, with separate outdoor and futsal pages.
- **Game film:** links to the [YouTube channel](https://www.youtube.com/@CoachJeremyHarley).

## Teams on the site

| Team | Type | Seasons |
| --- | --- | --- |
| ASA 2009/10 Boys Red | Futsal | 2027 |
| ASA 2009/10 Boys White | Outdoor | Fall 2026 🏆 |
| ASA 2008/09 Girls Red | Outdoor | Spring 2026, Fall 2025 |
| SMYO Legacy | Futsal | 2026 |
| SMYO Legacy | Outdoor | Spring 2025, Fall 2024, Spring 2024 |
| SMYO Panthers | Futsal | Winter 2025 🏆 |
| McDonough Boys (Varsity & JV) | Outdoor | Fall 2024 |
| SMYO Kings | Futsal | Winter 2025, Winter 2024 |
| SMYO Knights | Outdoor | Fall 2023 |

🏆 = championship season

## Quick start

There is no build step: it's plain HTML, CSS and JavaScript. To preview it:

```bash
python3 tools/dev_server.py
```

Then open http://localhost:8765. Pages reload by themselves when you save a change to the HTML, CSS, JS, data files or photos, and the browser never shows a stale copy. (`python3 -m http.server 8765` or opening `index.html` directly also work, but you may need a hard refresh to see changes.)

## Project layout

```
index.html            Homepage
season.html           Season page (season.html?id=<season-id>)
stats.html            Stats & records (stats.html?type=outdoor | futsal)
assets/css/style.css  Styles
assets/js/site.js     Builds every page from the data files
assets/img/           Web-sized photos used by the site
assets/video/         Web-sized video
data/site-data.js     Bio, contact, booking, gallery, teams, seasons, results, rosters
data/stats.js         Goals & assists per player per season (generated, see below)
data/goals.js         Optional game-by-game goal log
tools/import_stats.py Rebuilds data/stats.js from the Soccer Stats Google Sheet
tools/dev_server.py   Local preview server with live reload
images/               Original photos, one folder per team (not used by the site directly)
```

## Editing guide

All content lives in the `data/` folder:

| What you want to change | File |
| --- | --- |
| Bio, email, booking links, homepage gallery, homepage tile order | `data/site-data.js` (top section) |
| Teams, seasons, roster, recap, results, photos | `data/site-data.js` (`TEAMS`) |
| Goals & assists per player per season | `data/stats.js`, imported from the Soccer Stats Google Sheet |
| Optional game-by-game goal log (date, opponent, scorer, assist) | `data/goals.js` |

Text in `[square brackets]` is a placeholder and shows highlighted in yellow on the site until you replace it.

## Pages

- `index.html` — homepage: bio, trophy case, licenses, booking (private training / film session), email, all teams, gallery
- `season.html?id=<season-id>` — one page per team season: record, recap, video, roster & player stats, results, photos
- `stats.html?type=outdoor` / `stats.html?type=futsal` — records, career leaderboard and season-by-season table, filterable by team/season and player. Points = 2 per goal + 1 per assist, same as the sheet.

The side nav is built automatically from `TEAMS`, so adding a team or season there adds its page and nav link. The homepage season tiles follow `homeOrder` (newest first) at the top of `data/site-data.js`; add a new season's id there to place its tile.

## Updating stats from the Google Sheet

1. Open the Soccer Stats sheet → **File → Download → Comma-separated values (.csv)**
2. Run:

```bash
python3 tools/import_stats.py ~/Downloads/"Soccer Stats - Sheet1.csv"
```

That rewrites `data/stats.js`. The site adds up all totals itself, so it ignores the sheet's Futsal/Outdoor/TOTAL columns.

**New season column in the sheet?** Add the season to `data/site-data.js`, then add one line to `SEASON_COLUMNS` at the top of `tools/import_stats.py` mapping the sheet heading (the text after "Goals ") to the new season id. The script stops and tells you if it finds a heading it doesn't know.

**One sheet column holding two teams?** List the players who belong to the other team under `PLAYER_SPLITS` in the same file (the "SMYO Panthers + SMYO Kings Futsal 2025" column is split this way, sending the Kings players to Kings Winter 2025). Sheet spellings can be corrected under `NAME_FIXES`.

## Adding things

**A game-by-game goal (optional)** — add one line to `data/goals.js`. This only adds a "goal log" with dates and opponents; it doesn't change the totals for a season that already has stats in `data/stats.js`:

```js
{ season: "smyo-panthers-futsal-2025", date: "2025-01-18", opponent: "Opponent FC", scorer: "Player Name", assist: "Other Player", type: "", note: "" },
```

The `season` id decides whether it counts as outdoor or futsal.

**A roster** — in the season inside `data/site-data.js`:

```js
roster: [
  { number: 10, name: "Player Name", position: "MF" },
],
```

Spell names exactly as they are in the sheet so stats line up with roster entries. Add `captain: true` to a player to mark them with a **C** in the roster table.

**Results** (optional — the W-L-T record and goals for/against are worked out from these):

```js
results: [
  { date: "2025-01-18", opponent: "Opponent FC", gf: 3, ga: 1, note: "Semifinal" },
],
```

A game that was level and went to penalties gets `pks: [4, 3]` (ours, theirs), which decides the W or L.

If one season page covers more than one squad (McDonough Varsity and JV), give each game `squad: "Varsity"` or `squad: "JV"`. The page then shows a separate record and results table for each squad.

To list several teams under one sidebar heading, give each team the same `navGroup` (the SMYO teams use `navGroup: "SMYO U19 Coed"`). Their seasons are then listed newest first as "Legacy Spring 2025", "Legacy Fall 2024" and so on, with outdoor and futsal kept apart.

The **Game records & streaks** on the stats pages are read from each game's `note`. Parts are separated by ` · `, and the scorers part is either `Liam Gibney 4G 1A, Caleb Madden 2A` (goals and assists) or `Goals: Nate Kirby (3), Moses Pine` (goals only). Mark guests with `(guest)` or `guest player (2)`, and forfeits with "Forfeit" in the note. A season only counts if every game's listed goals add up to its score. Assist and point records also need assists listed in the first style.

If you don't want to enter every game, leave `results` empty and fill in `record: { w: 8, l: 2, d: 1 }` instead (`d` is ties).

**A new season or team** — copy an existing season block, give it a new unique `id`, and update the label, photos and text.

**Photos** — put the web-sized image in `assets/img/` and reference it by file name. Keep the original in that team's folder in `images/` (for example `images/smyo-legacy/`; coach photos go in `images/coach-jeremy/`). The originals aren't used by the site; to make a web-sized copy on a Mac:

```bash
sips -s format jpeg -s formatOptions 78 -Z 1600 "images/smyo-legacy/my-photo.JPG" --out assets/img/my-photo.jpg
```

`-Z 1600` shrinks large photos to 1600px on the longest side. It also enlarges smaller images, so for anything already under 1600px leave it out:

```bash
sips -s format jpeg -s formatOptions 85 "images/smyo-kings/small-logo.png" --out assets/img/small-logo.jpg
```

## YouTube

The channel link is `youtube` at the top of `data/site-data.js`. Each season also has a `youtube: ""` field — paste a playlist or game link there and that season's "Watch film" button goes straight to it.

## Booking

The booking buttons open a pre-filled email to coachjeremyharley@gmail.com. To use an online scheduler instead (Calendly, Google Calendar appointment page, etc.), paste its link into `booking.privateTraining` / `booking.filmSession` in `data/site-data.js`.

## Publishing

Any static host works. With GitHub Pages: merge into `main`, then in the repo go to **Settings → Pages** and deploy from the `main` branch, root folder.
