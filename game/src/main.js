// Vowel Thief v3 — boot.
// Builds the engine and the interface, wires the engine's events to the UI,
// and stages a screenshot scene when the page opens with ?shot=start|play|end|boss
// (with ?seed= for a repeatable frame). Otherwise the title screen shows.

import { VowelThiefGame } from './engine.js';
import { stageShot } from './shots.js';
import { SoundBox } from './sound.js';
import { GameUI } from './ui.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = params.get('seed');

const sound = new SoundBox();
const game = new VowelThiefGame();
const ui = new GameUI(game, sound);
game.onEvent = (event) => ui.handleEvent(event);

if (shot) {
  const screen = stageShot(shot, game);
  game.paused = true;
  ui.render(game.state);
  document.body.dataset.shot = screen;
} else {
  ui.render(game.state);
}
