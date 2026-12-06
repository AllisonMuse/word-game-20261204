// Vowel Thief v2 — the interface.
// Renders every screen from the engine's state, takes the player's input
// (physical keyboard and the on-screen vowel keys), and plays the sounds.
// It owns the clock: a 250 ms interval calls game.tick while a round runs.
// It also renders the crew picker, the gold chip, the achievements list,
// the combo meter, the boss badge, confetti bursts and achievement toasts.

import { VOWELS } from './words.js';

const $ = (id) => document.getElementById(id);
const CONFETTI_COLORS = ['#f5c542', '#58c98a', '#e4574c', '#f4ead2', '#7fb2ff'];

export class GameUI {
  constructor(game, sound) {
    this.game = game;
    this.sound = sound;
    this.clock = null;
    this.toastTimer = null;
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
    if (event.kind === 'solved') {
      this.sound.solved();
      if (event.perfect) this.sound.perfect();
      if (event.comboHit) this.sound.combo();
    }
    if (event.kind === 'levelDone') {
      this.sound.levelDone();
      if (event.state.isBoss) this.sound.boss();
      this.confettiBurst();
    }
    if (event.kind === 'gameOver') {
      this.sound.gameOver();
      if (event.state.campaignWon) this.confettiBurst();
    }
    if (event.kind === 'timeout') this.shakeTiles();
    if (event.kind === 'achievement') {
      this.sound.achievement();
      this.showToast(`🏆 ${event.achievement.name} — +${event.achievement.gold} gold!`);
    }
    if (event.kind === 'crew') {
      if (event.unlocked) this.sound.unlock();
      this.showToast(event.unlocked ? '🎩 New crew member unlocked!' : 'Crew picked.');
    }
    if (event.kind === 'tool') {
      this.showToast('🧰 Tool picked for the next run.');
    }
    this.render(event.state);
  }

  shakeTiles() {
    const tiles = $('tiles');
    tiles.classList.remove('shake');
    void tiles.offsetWidth; // restart the animation
    tiles.classList.add('shake');
    window.setTimeout(() => tiles.classList.remove('shake'), 450);
  }

  /** A burst of falling gold, green and red paper on a level clear. */
  confettiBurst() {
    if (this.game.quietFx) return;
    const layer = $('confetti');
    for (let i = 0; i < 42; i += 1) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.style.left = `${Math.random() * 100}vw`;
      piece.style.background = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
      piece.style.animationDelay = `${Math.random() * 0.35}s`;
      layer.appendChild(piece);
      window.setTimeout(() => piece.remove(), 2200);
    }
  }

  showToast(text) {
    if (this.game.quietFx) return;
    const toast = $('toast');
    toast.textContent = text;
    toast.classList.add('show');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      toast.classList.remove('show');
      this.game.clearNewAchievement();
    }, 2600);
  }

  // ---- rendering ----

  render(state) {
    document.querySelectorAll('.screen').forEach((el) => el.classList.remove('active'));
    const screen = $(`screen-${state.screen === 'levelDone' ? 'level' : state.screen === 'gameOver' ? 'over' : state.screen}`);
    if (screen) screen.classList.add('active');
    $('gold-amount').textContent = state.gold;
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
    $('title-streak').textContent = state.dailyStreak > 0
      ? `🔥 Daily streak: ${state.dailyStreak} day${state.dailyStreak === 1 ? '' : 's'} — come back tomorrow to keep it going!`
      : '📅 Play the Daily to start a streak — one fresh set of 10 words every day.';
    $('btn-sound').textContent = this.sound.muted ? '🔇 Sound off' : '🔊 Sound on';
    const tools = $('tool-cards');
    tools.innerHTML = '';
    state.tools.forEach((tool) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'tool-card' + (tool.active ? ' active' : '');
      card.innerHTML =
        `<div class="tool-icon">${tool.icon}</div>` +
        `<div class="tool-name">${tool.name}</div>` +
        `<p class="tool-desc">${tool.desc}</p>` +
        `<div class="tool-effect">${tool.effect}</div>` +
        `<div class="tool-state">${tool.active ? '✓ Packed for the job' : 'Tap to pack it'}</div>`;
      card.addEventListener('click', () => {
        if (this.game.selectTool(tool.id)) this.sound.click();
      });
      tools.appendChild(card);
    });
    const cards = $('crew-cards');
    cards.innerHTML = '';
    state.crew.forEach((member) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'crew-card' + (member.active ? ' active' : '') + (member.owned ? '' : ' locked');
      const stateText = member.owned
        ? (member.active ? '✓ In the crew — active' : 'Owned — tap to pick')
        : member.canUnlock
          ? `Unlock for 🪙 ${member.cost}`
          : `🔒 Clear level ${member.needLevel} · 🪙 ${member.cost} gold`;
      card.innerHTML =
        `<div class="crew-icon">${member.icon}</div>` +
        `<div class="crew-name">${member.name}</div>` +
        `<p class="crew-story">${member.story}</p>` +
        `<div class="crew-bonus">${member.bonus}</div>` +
        `<div class="crew-state">${stateText}</div>`;
      card.addEventListener('click', () => {
        if (member.owned) {
          if (this.game.selectCrew(member.id)) this.sound.click();
        } else if (this.game.unlockCrew(member.id)) {
          this.sound.unlock();
        } else {
          this.showToast(`🔒 Clear level ${member.needLevel} and earn ${member.cost} gold first.`);
        }
      });
      cards.appendChild(card);
    });
    const list = $('achievements-list');
    list.innerHTML = '';
    state.achievements.forEach((a) => {
      const item = document.createElement('li');
      item.className = a.earned ? 'earned' : '';
      item.textContent = `${a.earned ? '🏆' : '🔲'} ${a.name} — ${a.desc} (+100 gold)`;
      list.appendChild(item);
    });
  }

  renderPlay(state) {
    $('hud-score').textContent = state.score;
    $('hud-streak').textContent = state.streak > 1 ? `🔥 ${state.streak} streak` : '—';
    $('hud-hearts').textContent = '♥'.repeat(state.hearts) + '♡'.repeat(Math.max(0, state.maxHearts - state.hearts));
    const progress = state.mode === 'campaign'
      ? `Level ${state.levelIndex + 1} · ${state.levelName} · word ${state.wordIndex + 1} of ${state.wordsTotal}`
      : state.mode === 'daily'
        ? `Daily · word ${state.wordIndex + 1} of ${state.wordsTotal}`
        : `Endless · ${state.wordsSolved} solved`;
    $('hud-progress').textContent = progress;
    $('boss-badge').hidden = !state.isBoss;
    $('tool-chip').textContent = state.activeTool
      ? `${state.activeTool.icon} ${state.activeTool.name} — ${state.activeTool.effect}` + (state.activeTool.id === 'smokebomb' ? ` (${state.smokeBombUses} left)` : '')
      : '';
    const pct = Math.max(0, Math.min(100, (state.timeLeft / state.timePerWord) * 100));
    $('timer-fill').style.width = `${pct}%`;
    $('timer-fill').classList.toggle('low', state.timeLeft <= 5);
    $('timer-text').textContent = `${Math.ceil(state.timeLeft)}s`;
    $('combo-label').textContent = `Combo ×${state.combo.multiplier.toFixed(1)}`;
    $('combo-fill').style.width = `${state.combo.pct}%`;
    $('theme-label').textContent = state.word ? state.word.theme : '';
    $('clue-text').textContent = state.word ? `“${state.word.hint}”` : '';
    this.renderTiles(state);
    $('feedback').textContent = state.lastFeedback ? state.lastFeedback.text : 'Type the missing vowels, left to right.';
    $('feedback').className = state.lastFeedback ? `feedback ${state.lastFeedback.kind}` : 'feedback';
    $('btn-hint').textContent = state.freeHints > 0 ? '💡 Free hint (Pip)' : '💡 Hint (−25)';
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
    const bossLine = state.isBoss ? '<p>👑 Boss Heist cleared — +100 gold!</p>' : '';
    $('level-stats').innerHTML =
      `<p>Level ${state.levelIndex + 1} · ${state.levelName} — complete!</p>` +
      `<p>Level score: <b>${state.levelScore}</b> · total score: <b>${state.score}</b> · gold: <b>🪙 ${state.gold}</b></p>` +
      `<p>Words solved: <b>${state.levelWordsSolved} of ${state.wordsTotal}</b> · best streak: <b>${state.bestStreak}</b></p>` +
      bossLine;
    if (state.newAchievement) {
      this.showToast(`🏆 ${state.newAchievement.name} — +${state.newAchievement.gold} gold!`);
    }
  }

  renderOver(state) {
    const daily = state.mode === 'daily';
    $('over-title').textContent = state.campaignWon
      ? '🏆 Campaign complete!'
      : daily && state.wordsSolved === state.wordsTotal
        ? '🎉 Daily complete!'
        : state.mode === 'endless'
          ? '🏁 Run over!'
          : '💔 Out of hearts!';
    $('over-stats').innerHTML =
      `<p>Final score: <b>${state.score}</b> ${state.score >= (state.bests[state.mode] ?? 0) && state.score > 0 ? '— a new best!' : ''}</p>` +
      `<p>Words solved: <b>${state.wordsSolved}</b> · perfect words: <b>${state.perfectWords}</b> · best streak: <b>${state.bestStreak}</b> · mistakes: <b>${state.mistakes}</b></p>` +
      `<p>Gold banked: <b>🪙 ${state.gold}</b> · mode: <b>${state.mode}</b>${state.dailyStreak > 0 ? ` · daily streak: <b>🔥 ${state.dailyStreak}</b>` : ''}</p>`;
    $('btn-retry').textContent = daily ? 'Play Daily again' : 'Play again';
    if (state.newAchievement) {
      this.showToast(`🏆 ${state.newAchievement.name} — +${state.newAchievement.gold} gold!`);
    }
  }
}
