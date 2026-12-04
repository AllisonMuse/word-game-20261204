# Vowel Thief — steal the vowels back

![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)
![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/AllisonMuse/word-game-20261204/rank.svg)
![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/AllisonMuse/word-game-20261204/reward.svg)

Entry for [Build a Word Game People Want to Play](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) ($100, Make.fun).

## The game

A thief stole every vowel. Each word is shown with its consonants only — read the clue, work out the word, and type its missing vowels **in order**, left to right, before the clock runs out.

- **Right vowel:** the slot turns gold and you score.
- **Wrong vowel:** you lose a heart. Three hearts gone and the run is over.
- **Scoring:** each word is worth 50 + 10 per letter, plus 5 per second left on the clock, multiplied by your streak (up to ×2).
- **Stuck?** A hint reveals the next vowel for 25 points. Skip moves on but resets your streak.

## Modes

- **Campaign** — 8 themed levels (Animals, Food & Drink, Science, Places, Music, Sport, Nature, Everyday), 5 words each, 25 seconds a word. Finish a level to unlock the next theme; stars for a clean level.
- **Endless** — words from all themes, 3 hearts, the clock gets faster every 5 words.
- **Daily** — 10 words, the same set for everyone on the same day (seeded by the date).

## Controls

Type **A E I O U** on your keyboard (or tap the vowel keys), **⌫** to undo a vowel, **H** for a hint, **Enter** to start. Mouse works for every button.

## Play it

No build step, no network. Serve `game/` with any static server and open `index.html`:

```sh
python3 -m http.server 8080 --directory game
```

Or with Node, from the repository root, serve `game/` with any static host. Screenshots live in `screenshots/` (cover first). The hand-in program is `main.ts` (Node 22+, standard library only): it copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library in `vendor/`.

## Files

- `game/index.html` — the page shell: title, play, level-complete and game-over screens
- `game/style.css` — the night-heist look
- `game/src/words.js` — 80 words with clues, across 8 themes, plus the seeded shuffle
- `game/src/engine.js` — the game state machine: modes, timer, scoring, hearts, streaks
- `game/src/ui.js` — rendering, keyboard and on-screen keys, feedback
- `game/src/shots.js` — the deterministic screenshot scenes (`?shot=start|play|end`)
- `game/src/sound.js` — WebAudio blips (no audio files)
- `game/src/main.js` — boot
- `main.ts` — the hand-in program; `vendor/makefun-game.ts` — the make.fun dossier library, unchanged from the kit
