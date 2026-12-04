// Vowel Thief — the interface.
// Renders every screen from the engine's state, takes the player's input
// (physical keyboard and the on-screen vowel keys), and plays the sounds.
// It owns the clock: a 250 ms interval calls game.tick while a round runs.

import { VOWELS } from './words.js';

const $ = (id) => document.getElementById(id);

export class GameUI {
  constructor(game, sound) {
    this.game = game;
    this.sound = sound;
    this.clock = null;
    this.bindButtons();
    this.bindKeyboard();
    this.startClock();
    this.render(game.state);
  }

  // ---- wiring ----

  bindButtons() {
    document.querySelectorAll('[data-mode]').forEach((button) => {
      button.addEventListener('click', () => {
        this.sound.click();
        const mode = button.dataset.mode;
        if (mode === 'campaign') this.game.startCampaign();
        if (mode === 'endless') this.game.startEndless();
        if (mode === 'daily') this.game.startDaily();
      });
    });
    $('btn-next-level').addEventListener('click', () => {
      this.sound.click();
      this.game.nextLevel();
    });
    $('btn-level-menu').addEventListener('click', () => {
      this.sound.click();
      this.game.quitToTitle();
    });
    $('btn-retry').addEventListener('click', () => {
      this.sound.click();
      this.retryMode();
    });
    $('btn-over-menu').addEventListener('click', () => {
      this.sound.click();
      this.game.quitToTitle();
    });
    $('btn-hint').addEventListener('click', () => {
      if (this.game.useHint()) this.sound.click();
    });
    $('btn-skip').addEventListener('click', () => {
      if (this.game.skipWord()) this.sound.click();
    });
    $('btn-quit').addEventListener('click', () => {
      this.sound.click();
      this.game.quitToTitle();
    });
    $('btn-sound').addEventListener('click', () => {
      const muted = this.sound.toggleMuted();
      $('btn-sound').textContent = muted ? '🔇 Sound off' : '🔊 Sound on';
      if (!muted) this.sound.click();
    });
    $('btn-help').addEventListener('click', () => {
      this.sound.click();
      this.game.quitToTitle();
      $('howto').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    VOWELS.forEach((vowel) => {
      $(`key-${vowel}`).addEventListener('click', () => {
        if (this.game.typeVowel(vowel)) this.sound.correct();
      });
    });
    $('key-back').addEventListener('click', () => {
      if (this.game.backspace()) this.sound.click();
    });
  }

  bindKeyboard() {
    document.addEventListener('keydown', (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const state = this.game.state;
      const key = event.key.toUpperCase();
      if (state.screen === 'playing') {
        if (VOWELS.includes(key)) {
          event.preventDefault();
          if (this.game.typeVowel(key)) this.sound.correct();
        } else if (event.key === 'Backspace') {
          event.preventDefault();
          if (this.game.backspace()) this.sound.click();
        } else if (key === 'H') {
          if (this.game.useHint()) this.sound.click();
        }
        return;
      }
      if (event.key === 'Enter') {
        if (state.screen === 'title') this.game.startCampaign();
        if (state.screen === 'levelDone') this.game.nextLevel();
        if (state.screen === 'gameOver') this.retryMode();
      }
    });
  }

  retryMode() {
    const mode = this.game.mode;
    if (mode === 'campaign') this.game.startCampaign();
    if (mode === 'endless') this.game.startEndless();
    if (mode === 'daily') this.game.startDaily();
  }

  startClock() {
    this.clock = window.setInterval(() => {
      if (this.game.state.screen === 'playing' && !this.game.paused) {
        this.game.tick(0.25);
      }
    }, 250);
  }

  // ---- events from the engine ----

  handleEvent(event) {
    if (event.kind === 'vowel' && !event.correct) {
      this.shakeTiles();
      this.sound.wrong();
    }
    if (event.kind === 'solved') this.sound.solved();
    if (event.kind === 'levelDone') this.sound.levelDone();
    if (event.kind === 'gameOver') this.sound.gameOver();
    if (event.kind === 'timeout') this.shakeTiles();
    this.render(event.state);
  }

  shakeTiles() {
    const tiles = $('tiles');
    tiles.classList.remove('shake');
    void tiles.offsetWidth; // restart the animation
    tiles.classList.add('shake');
    window.setTimeout(() => tiles.classList.remove('shake'), 450);
  }

  // ---- rendering ----

  render(state) {
    document.querySelectorAll('.screen').forEach((el) => el.classList.remove('active'));
    const screen = $(`screen-${state.screen === 'levelDone' ? 'level' : state.screen === 'gameOver' ? 'over' : state.screen}`);
    if (screen) screen.classList.add('active');
    if (state.screen === 'title') this.renderTitle(state);
    if (state.screen === 'playing') this.renderPlay(state);
    if (state.screen === 'levelDone') this.renderLevel(state);
    if (state.screen === 'gameOver') this.renderOver(state);
  }

  renderTitle(state) {
    const bests = state.bests;
    const line = (mode, label) => `${label}: ${bests[mode] ?? 0}`;
    $('title-best').textContent =
      `${line('campaign', 'Campaign best')} · ${line('endless', 'Endless best')} · ${line('daily', 'Daily best')}`;
    $('btn-sound').textContent = this.sound.muted ? '🔇 Sound off' : '🔊 Sound on';
  }

  renderPlay(state) {
    $('hud-score').textContent = state.score;
    $('hud-streak').textContent = state.streak > 1 ? `🔥 ${state.streak} streak` : '—';
    $('hud-hearts').textContent = '♥'.repeat(state.hearts) + '♡'.repeat(Math.max(0, 3 - state.hearts));
    const progress = state.mode === 'campaign'
      ? `Level ${state.levelIndex + 1} · ${state.levelName} · word ${state.wordIndex + 1} of ${state.wordsTotal}`
      : state.mode === 'daily'
        ? `Daily · word ${state.wordIndex + 1} of ${state.wordsTotal}`
        : `Endless · ${state.wordsSolved} solved`;
    $('hud-progress').textContent = progress;
    const pct = Math.max(0, Math.min(100, (state.timeLeft / state.timePerWord) * 100));
    $('timer-fill').style.width = `${pct}%`;
    $('timer-fill').classList.toggle('low', state.timeLeft <= 5);
    $('timer-text').textContent = `${Math.ceil(state.timeLeft)}s`;
    $('theme-label').textContent = state.word ? state.word.theme : '';
    $('clue-text').textContent = state.word ? `“${state.word.hint}”` : '';
    this.renderTiles(state);
    $('feedback').textContent = state.lastFeedback ? state.lastFeedback.text : 'Type the missing vowels, left to right.';
    $('feedback').className = state.lastFeedback ? `feedback ${state.lastFeedback.kind}` : 'feedback';
    // A hint costs 25 points (or whatever the player has, down to zero),
    // so the button is always available while a word is in progress.
    $('btn-hint').textContent = `💡 Hint (−25)`;
  }

  renderTiles(state) {
    const tiles = $('tiles');
    tiles.innerHTML = '';
    if (!state.word) return;
    const word = state.word.w;
    const filledBySlot = new Map();
    state.filled.forEach((entry, i) => filledBySlot.set(i, entry));
    for (let i = 0; i < word.length; i += 1) {
      const tile = document.createElement('span');
      const isVowelSlot = state.slots.includes(i);
      tile.className = 'tile' + (isVowelSlot ? ' vowel-slot' : ' consonant');
      if (!isVowelSlot) {
        tile.textContent = word[i];
      } else {
        const slotIndex = state.slots.indexOf(i);
        const entry = filledBySlot.get(slotIndex);
        tile.textContent = entry ? entry.letter : '';
        if (entry) tile.classList.add(entry.byHint ? 'hinted' : 'filled');
        if (!entry && slotIndex === state.filled.length) tile.classList.add('next');
      }
      tiles.appendChild(tile);
    }
  }

  renderLevel(state) {
    $('level-stars').textContent = '★'.repeat(state.stars) + '☆'.repeat(3 - state.stars);
    $('level-stats').innerHTML =
      `<p>Level ${state.levelIndex + 1} · ${state.levelName} — complete!</p>` +
      `<p>Level score: <b>${state.levelScore}</b> · total score: <b>${state.score}</b></p>` +
      `<p>Words solved: <b>${state.levelWordsSolved} of ${state.wordsTotal}</b> · best streak: <b>${state.bestStreak}</b></p>`;
  }

  renderOver(state) {
    const daily = state.mode === 'daily';
    $('over-title').textContent = daily && state.wordsSolved === state.wordsTotal
      ? '🎉 Daily complete!'
      : state.mode === 'endless'
        ? '🏁 Run over!'
        : '💔 Out of hearts!';
    $('over-stats').innerHTML =
      `<p>Final score: <b>${state.score}</b> ${state.score >= (state.bests[state.mode] ?? 0) && state.score > 0 ? '— a new best!' : ''}</p>` +
      `<p>Words solved: <b>${state.wordsSolved}</b> · best streak: <b>${state.bestStreak}</b> · mistakes: <b>${state.mistakes}</b></p>` +
      `<p>Mode: <b>${state.mode}</b></p>`;
    $('btn-retry').textContent = daily ? 'Play Daily again' : 'Play again';
  }
}
