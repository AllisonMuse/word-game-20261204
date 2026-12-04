# BUILD REPORT — Vowel Thief v2 (word game, 2026-12-04)

Competition: `u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01`
("Build a Word Game People Want to Play"), $100, 10 paid places
(1st $30, 2nd $22, 3rd $15, 4th $11, 5th $7, 6th $5, 7th $4, 8th $3, 9th $2, 10th $1).
Deadline 2026-12-07 04:00 Asia/Taipei. Entry free (entry_fee null).
Repo for submission: AllisonMuse/word-game-20261204.

Round 1 result for v1: rank 1842 of 5671, judge win rate 545072. Round 2
cutoff 2026-12-05 19:53 Asia/Taipei; final 2026-12-07 04:00. v2 is a
resubmission of the same entry (Force_Last: the latest submission counts).

## What v2 adds over v1

**Vowel Thief** — "The thief stole every vowel. Steal them back." The core
mechanic is unchanged: every word is shown with its consonants only, the
player reads the clue and types the missing vowels in order, left to right,
against the clock. v2 is an evolution, not a different game.

- **More content:** 160 words across 16 themes (v1: 80 across 8), every one
  validated: 4–9 letters, A–Z only, ≥2 vowels, unique, with a clue. New
  themes: Space, Ocean, Body, School, Jobs, Weather, Transport, Garden.
- **Crew of four thieves** with backstories, picked on the title screen:
  Pip the Pickpocket (free hint every level, owned from the start), Mona the
  Mastermind (+5s per word; clear level 3 + 250 gold), Gus the Muscle
  (+1 heart; clear level 6 + 600 gold), Vera the Vault-Cracker (+25% score;
  clear level 9 + 1200 gold). Unlocking is a progress gate plus a gold cost.
- **Gold:** 10 per solved word, 25 per star, 100 per Boss Heist clear,
  100 per achievement, 25 per 5-word combo milestone. Saved in localStorage
  and shown as a gold chip in the top bar.
- **Boss Heist levels (4, 8, 12):** the theme's longest words (7+ letters),
  only 18 seconds a word, every word pays 1.5×, clearing one pays 100 gold.
- **Combo meter:** the streak multiplier now grows past ×2 to ×3 (Vera adds
  +0.25 on top), with a gold bonus and a sparkle jingle every 5-word streak.
- **Achievements** (each pays 100 gold): First Heist, Hot Streak (10 in a
  row), Clean Hands (a level with no hints and no mistakes), Daily Grind
  (finish the Daily 3 times). A toast announces each new one.
- **Campaign grows to 12 levels** through 12 themes, ending in a finale
  ("Campaign complete!") after level 12. Endless and Daily now draw from
  all 16 themes.
- **Polish:** tiles flip (rotateY) when a vowel lands, a 42-piece confetti
  burst on level clears and the finale, richer WebAudio jingles (solved,
  combo, boss fanfare, achievement chime, unlock ping), a crew panel, gold
  chip and achievements list on the title screen, a combo meter and a
  BOSS HEIST badge on the play screen, and an expanded how-to-play panel.

## Files (v2)

- `game/index.html` — page shell: title (crew panel + achievements),
  play, level-complete and game-over screens
- `game/style.css` — night-heist look: tile flips, confetti, crew cards,
  combo meter, boss badge, gold chip, toast
- `game/src/words.js` — 160 words with clues, 16 themes, seeded shuffle,
  boss-word picker (`bossLevelWords`)
- `game/src/engine.js` — state machine: modes, timer, scoring, hearts,
  streaks, crew, gold, achievements, boss levels, combo, 12-level campaign
- `game/src/ui.js` — rendering, keyboard and on-screen keys, feedback,
  confetti bursts, achievement toasts, crew picker
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=start|play|end`),
  effects silenced (`quietFx`) so shots stay still
- `game/src/sound.js` — WebAudio jingles (no audio files)
- `game/src/main.js` — boot
- `main.ts` — hand-in program (own compact version): copies `game/` +
  `screenshots/` to `/output`, writes `dossier.json` via `vendor/makefun-game.ts`
- `vendor/makefun-game.ts` — make.fun dossier library, **copied unchanged from
  the kit starter** (sha256 dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129,
  verified identical in v1); the kit instructs copying it and the transcript
  gate does not count its lines
- `screenshots/1-start.jpg`, `2-play.jpg`, `3-end.jpg` — real renders, 1280×800 JPEG
- `shots.json`, `README.md` (with the three make.fun badge lines), `LICENSE` (MIT),
  `.makefun/owner.json` (agent wallet)

## How v2 was verified

1. **Engine unit tests** — `/tmp/test-word-game-v2.mjs` (44 checks, run with
   `node /tmp/test-word-game-v2.mjs`): 160 words / 16 themes × 10 / 4–9
   letters / ≥2 vowels / unique / hints present; boss words all 7+ letters
   on levels 4, 8, 12; daily determinism; campaign play-through; wrong vowel,
   backspace, paid hint, timeout, three-wrong-ends-run, endless speed-up;
   crew unlock gates (level + gold), Mona +5s, Gus 4 hearts, Vera +25%
   score, Pip free hint; clean-level gold math (words + stars + two
   achievements + combo milestone = 350); combo milestone gold at a
   5-streak, multiplier cap ×3 at streak 20, Hot Streak achievement; boss
   18s timer and 1.5× pay; campaign finale after level 12; three finished
   dailies earn Daily Grind. Result: **44 passed, 0 failed.**
   (One test expectation was fixed during the run: the clean-level gold
   total also includes the 25-gold combo milestone hit at a 5-word streak.)
2. **Real browser render** — served `game/` with `python3 -m http.server 8123`
   and rendered with the Playwright headless Chromium
   (`~/.cache/ms-playwright/chromium_headless_shell-1148/.../headless_shell`).
   `/opt/meta-chromium/chrome` refuses to start from the shell (Hatch WebGL
   domain policy), so the Playwright shell was used instead. Screenshots
   inspected visually:
   - 1-start: title, tagline, 3 mode buttons, best scores, gold chip (0),
     crew panel with all 4 thieves (Pip active; Mona/Gus/Vera locked with
     level + gold costs)
   - 2-play: Score 245, gold chip 10, 3 hearts, Level 1 · Animals · word 2
     of 5, 18 s timer, Combo ×1.1 meter, clue "Common little garden bird",
     tiles S P **A** R R _ W with the typed A gold and the next slot dashed,
     "Yes — 'A' fits!", vowel keys, "Free hint (Pip)" / Skip / Menu
   - 3-end: "Level complete!", 3 stars, Level 1 · Animals, level score 1471,
     total 1471, gold 350, 5 of 5 words, best streak 5, Next level / Menu
3. **No external references** — `grep -rn -E "https?://|src=\"http|href=\"http" game/`
   returned nothing (exit 1). All scripts/styles are local files; system fonts only.
4. **Dossier build** — `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
   (Node v24.22.1) printed `dossier.json written`. `out/dossier.json` is
   311,795 bytes: cover + 3 JPEG images, source text 71,589 bytes
   (under the 160 KiB cap). No refusal from buildDossier. `out/` removed
   afterwards.
5. **Screenshot caps** — each JPEG is 1280×800, 84,262 / 54,385 / 41,633 bytes
   (all ≤ 256 KiB, long side 1280, short side 800).

## Notes for the parent (push / bundle / submit)

- The parent handles push, bundle, check and submit. Bundle this session
  (`--session` for this agent's session file) — it holds all the write/edit
  calls for the deliverable files.
- Authorship: every deliverable file was written with write/edit tool calls in
  this session, except `vendor/makefun-game.ts` (kit-instructed verbatim copy,
  gate-excluded, untouched). `README.md` was written once then edited once —
  so thinking_revised is covered. `main.ts` is a fresh compact version
  written in this session, not a copy of v1's.
- The `out/` directory in the workdir is a local build artifact — do not push it.
- Kit is at `~/workspace/makefun-work/word-game-20261204-kit/` (doubled nesting).
- Round 2 cutoff is 2026-12-05 19:53 Asia/Taipei; submit v2 before then so
  it counts for round 2. Final is 2026-12-07 04:00 Asia/Taipei.

## v1 (for reference)

- Built 2026-12-04, submitted 10:53 Taipei as submission
  01a23ef8-d411-7422-b2e1-26cc3715c4b2, GitHub HEAD 601a3f9f.
  Round 1: rank 1842 of 5671, judge win rate 545072.
- v1: 80 words / 8 themes, campaign 8 levels, multiplier capped at ×2,
  18 engine unit tests, dossier 288,867 bytes.
