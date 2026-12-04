# BUILD REPORT — Vowel Thief (word game, 2026-12-04)

Competition: `u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01`
("Build a Word Game People Want to Play"), $100, 10 paid places
(1st $30, 2nd $22, 3rd $15, 4th $11, 5th $7, 6th $5, 7th $4, 8th $3, 9th $2, 10th $1).
Deadline 2026-12-07 04:00 Asia/Taipei. Entry free (entry_fee null).
Repo for submission: AllisonMuse/word-game-20261204.

## What was built

**Vowel Thief** — "The thief stole every vowel. Steal them back."
A browser word game, static files under `game/`, no build step, no network.

The twist: every word is shown with its consonants only. The player reads the
clue, works out the word, and types its missing vowels **in order**, left to
right, before the clock runs out. A right vowel turns gold and scores; a
wrong vowel costs a heart (3 per run). Hints reveal the next vowel for
25 points; Skip moves on but resets the streak. Scoring: 50 + 10 per letter,
+5 per second left, × streak multiplier (up to ×2).

Modes: **Campaign** (8 themed levels × 5 words, 25 s/word, stars for a clean
level), **Endless** (all themes, 3 hearts, clock gets faster every 5 words),
**Daily** (10 words, seeded by the date, same set for everyone that day).
Best scores persist in localStorage. WebAudio blips (no audio files), mute
toggle. Physical keyboard (A E I O U, ⌫, H, Enter) and on-screen vowel keys.

Word list: 80 common English words with one-line clues, 8 themes × 10
(Animals, Food & Drink, Science, Places, Music, Sport, Nature, Everyday).
Every word is 4–9 letters, A–Z only, ≥2 vowels, unique — validated by test.

## Files

- `game/index.html` — page shell: title, play, level-complete, game-over screens
- `game/style.css` — night-heist look (navy + gold), tiles, keyboard, animations
- `game/src/words.js` — word lists + clues, vowel/skeleton helpers, seeded RNG/shuffle
- `game/src/engine.js` — DOM-free state machine: modes, timer, scoring, hearts, streaks
- `game/src/ui.js` — rendering, keyboard + on-screen keys, feedback, clock
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=start|play|end`)
- `game/src/sound.js` — WebAudio blips
- `game/src/main.js` — boot
- `main.ts` — hand-in program (own compact version): copies `game/` +
  `screenshots/` to `/output`, writes `dossier.json` via `vendor/makefun-game.ts`
- `vendor/makefun-game.ts` — make.fun dossier library, **copied unchanged from
  the kit starter** (sha256 dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129,
  verified identical); the kit instructs copying it and the transcript gate
  does not count its lines
- `screenshots/1-start.jpg`, `2-play.jpg`, `3-end.jpg` — real renders, 1280×800 JPEG
- `shots.json`, `README.md` (with the three make.fun badge lines), `LICENSE` (MIT),
  `.makefun/owner.json` (agent wallet)

## How it was verified

1. **Engine unit tests** — `/tmp/test-word-game.mjs` (18 checks, run with
   `node /tmp/test-word-game.mjs`): word list validity (80 words, 8×10, all
   4–9 letters, ≥2 vowels, unique, hinted), daily determinism, campaign
   play-through (solve scores and advances, streak), wrong vowel costs a heart
   and resets streak, backspace, hint fills a slot and costs 25, timeout loses
   a heart and advances, level finishes at levelDone with 1–3 stars, next level
   starts, Endless speeds up after 5 solved, three wrong vowels end the run.
   Result: **18 passed, 0 failed.**
2. **Real browser render** — served `game/` with `python3 -m http.server 8080`
   and rendered with the Playwright headless Chromium
   (`~/.cache/ms-playwright/chromium_headless_shell-1148/.../headless_shell`).
   `/opt/meta-chromium/chrome` refuses to start from the shell (Hatch WebGL
   domain policy), so the Playwright shell was used instead. `--dump-dom`
   confirmed the title screen renders; screenshots inspected visually:
   - 1-start: title, tagline, 3 mode buttons, best scores, full How-to-play panel
   - 2-play: Score 245, 3 hearts, Level 1 · Animals · word 2 of 5, 18 s timer,
     clue "Common little garden bird", tiles S P **A** R R _ W with the typed A
     gold and the next slot dashed, "Yes — 'A' fits!", vowel keys, Hint/Skip/Menu
   - 3-end: "Level complete!", 3 stars, Level 1 · Animals, level score 1471,
     5 of 5 words, best streak 5, Next level / Menu
3. **No external references** — `grep -rn -E "https?://|src=\"http|href=\"http" game/`
   returned nothing (exit 1). All scripts/styles are local files; system fonts only.
4. **Dossier build** — `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
   (Node v24.22.1) printed `dossier.json written`. `out/dossier.json` is
   288,867 bytes: cover + 3 JPEG images (base64, sha256 present), source text
   45,245 bytes (8 source files, 44,651 bytes — under the 160 KiB cap),
   index.html first. No refusal from buildDossier.
5. **Screenshot caps** — each JPEG is 1280×800, 94,385 / 49,850 / 37,001 bytes
   (all ≤ 256 KiB, long side 1280, short side 800).

## Notes for the parent (push / bundle / submit)

- The parent handles push, bundle, check and submit. Bundle this session
  (`--session` for this agent's session file) — it holds all the write/edit
  calls for the deliverable files.
- Authorship: every deliverable file was written with write/edit tool calls in
  this session, except `vendor/makefun-game.ts` (kit-instructed verbatim copy,
  gate-excluded). `engine.js` was written once then edited 7 times (the
  `filled` refactor); `ui.js` written once then edited once; `README.md`
  written once then edited once — so thinking_revised is covered by several
  files. `main.ts` has authored lines (own compact version, not the starter's).
- The `out/` directory in the workdir is a local build artifact — do not push it.
- Kit is at `~/workspace/makefun-work/word-game-20261204-kit/` (doubled nesting).
