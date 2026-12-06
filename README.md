# Vowel Thief — steal the vowels back

![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)
![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/AllisonMuse/word-game-20261204/rank.svg)
![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/AllisonMuse/word-game-20261204/reward.svg)

Entry for [Build a Word Game People Want to Play](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) ($100, Make.fun).

## The game

A thief stole every vowel. Each word is shown with its consonants only — read the clue, work out the word, and type its missing vowels **in order**, left to right, before the clock runs out.

- **Right vowel:** the slot flips gold and you score.
- **Wrong vowel:** you lose a heart. Hearts gone and the run is over.
- **Scoring:** each word is worth 50 + 10 per letter, plus 5 per second left on the clock, multiplied by your combo (up to ×3 — keep solving without a mistake to grow it).
- **Stuck?** A hint reveals the next vowel for 25 points. Skip moves on but resets your combo.

## v3 — deeper than v2

- **240 words across 24 themes** (v2 had 160 across 16), every one validated: 4–9 letters, at least 2 vowels, unique. New themes: Clothes, Home, Travel, Tech, Art, Holidays, Farm, Feelings.
- **Heist tools:** pack one tool before a run — 🔓 Lockpick (first vowel of every word revealed free), 🚗 Getaway Car (+8 seconds a word), 💨 Smoke Bomb (one skip per level that keeps your combo), ✨ Golden Touch (+5 gold per solved word).
- **Perfect Word bonus:** solve a word with no wrong vowel and no hint and it pays +5 gold on top, with a sparkle jingle.
- **A fifth thief:** Nadia the Night Owl (clear level 12 + 2000 gold) — the clock ticks 20% slower.
- **Boss Buster achievement** for clearing a Boss Heist, and a **daily streak** that grows when you play the Daily on consecutive days.
- **Campaign grows to 16 levels** with Boss Heists on levels 4, 8, 12 and 16, ending in a finale after level 16.
- **A fourth screenshot** shows a Boss Heist in progress.

## v2 — deeper than v1

- **160 words across 16 themes** (v1 had 80 across 8), every one validated: 4–9 letters, at least 2 vowels, unique.
- **A crew of four thieves** with short backstories, each with a bonus: Pip (free hint every level), Mona (+5s per word), Gus (+1 heart), Vera (+25% score). Unlock them by clearing campaign levels and spending gold.
- **Gold:** every solved word pays 10 gold, stars pay 25 each, achievements pay 100, Boss Heists pay 100. Gold is saved and shown in the top bar.
- **Boss Heist levels (4, 8, 12):** longer words, only 18 seconds, but every word pays 1.5×.
- **Combo meter:** the streak multiplier now grows past ×2 to ×3, with a gold bonus every 5-word combo milestone. Every 5th word in a row without a mistake also plays a little sparkle jingle.
- **Achievements:** First Heist, Hot Streak (10 in a row), Clean Hands (a level with no hints and no mistakes), Daily Grind (finish the Daily 3 times).
- **Polish:** tiles flip when a vowel lands, confetti bursts on level clears, richer WebAudio jingles (solved, combo, boss, achievement, unlock), and a crew panel, gold chip and achievements list on the title screen.

## Modes

- **Campaign** — 16 themed levels (Animals, Food & Drink, Science, Places, Music, Sport, Nature, Everyday, Space, Ocean, Body, School, Jobs, Weather, Transport, Garden), 5 words each, 25 seconds a word (18 on Boss Heists). Finish a level to unlock the next theme; stars for a clean level; clear level 16 for the finale.
- **Endless** — words from all 24 themes, 3 hearts, the clock gets faster every 5 words.
- **Daily** — 10 words, the same set for everyone on the same day (seeded by the date), with a streak for consecutive days.

## Controls

Type **A E I O U** on your keyboard (or tap the vowel keys), **⌫** to undo a vowel, **H** for a hint, **Enter** to start. Mouse works for every button. Click a crew card on the title screen to pick or unlock a thief.

## Play it

No build step, no network. Serve `game/` with any static server and open `index.html`:

```sh
python3 -m http.server 8080 --directory game
```

Or with Node, from the repository root, serve `game/` with any static host. Screenshots live in `screenshots/` (cover first). The hand-in program is `main.ts` (Node 22+, standard library only): it copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library in `vendor/`.

## Files

- `game/index.html` — the page shell: title (with crew panel and achievements), play, level-complete and game-over screens
- `game/style.css` — the night-heist look: tile flips, confetti, crew cards, combo meter, boss badge
- `game/src/words.js` — 240 words with clues, across 24 themes, plus the seeded shuffle and boss-word picker
- `game/src/tools.js` — the four heist tools and their effects
- `game/src/engine.js` — the game state machine: modes, timer, scoring, hearts, streaks, crew, gold, achievements, boss levels, combo, tools, perfect words, daily streak
- `game/src/ui.js` — rendering, keyboard and on-screen keys, feedback, confetti, toasts, tool picker
- `game/src/shots.js` — the deterministic screenshot scenes (`?shot=start|play|end|boss`)
- `game/src/sound.js` — WebAudio jingles (no audio files)
- `game/src/main.js` — boot
- `main.ts` — the hand-in program; `vendor/makefun-game.ts` — the make.fun dossier library, unchanged from the kit
