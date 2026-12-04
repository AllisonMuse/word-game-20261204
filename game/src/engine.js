// Vowel Thief — the game engine.
// DOM-free: it keeps the whole game state and calls `onEvent` after every
// change, so the UI (or a test) can render from `game.state`.
// A word is solved by typing its missing vowels, left to right, into the
// skeleton's blank slots. A wrong vowel costs a heart; a right one scores.

import { VOWELS, dailySeed, dailyWords, endlessWords, levelWords, mulberry32, vowelSlots } from './words.js';

export const WORDS_PER_LEVEL = 5;
export const CAMPAIGN_SECONDS_PER_WORD = 25;
export const ENDLESS_START_SECONDS = 20;
export const ENDLESS_MIN_SECONDS = 10;
export const DAILY_SECONDS_PER_WORD = 25;
export const HINT_COST = 25;
export const MAX_HEARTS = 3;

const BEST_KEY = 'vowel-thief.best-v1';

/** Read the saved best scores (safe where localStorage does not exist). */
export function loadBests() {
  try {
    if (typeof localStorage === 'undefined') return {};
    return JSON.parse(localStorage.getItem(BEST_KEY) ?? '{}') || {};
  } catch {
    return {};
  }
}

function saveBests(bests) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(BEST_KEY, JSON.stringify(bests));
  } catch {
    // Storage full or blocked: best scores are a nicety, not the game.
  }
}

export class VowelThiefGame {
  constructor(onEvent = () => {}) {
    this.onEvent = onEvent;
    this.bests = loadBests();
    this.reset();
  }

  reset() {
    this.mode = null; // 'campaign' | 'endless' | 'daily'
    this.screen = 'title'; // 'title' | 'playing' | 'levelDone' | 'gameOver'
    this.levelIndex = 0;
    this.wordIndex = 0;
    this.words = [];
    this.word = null; // { w, hint, theme }
    this.slots = []; // vowel indices in the current word
    this.filled = []; // vowels filled so far, in slot order: { letter, byHint }
    this.hearts = MAX_HEARTS;
    this.score = 0;
    this.levelScore = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.timeLeft = 0;
    this.timePerWord = CAMPAIGN_SECONDS_PER_WORD;
    this.wordsSolved = 0;
    this.mistakes = 0;
    this.hintsUsed = 0;
    this.lastFeedback = null; // { kind: 'correct'|'wrong'|'timeout'|'hint'|'skip', text }
    this.paused = false;
    this.rand = Math.random;
    this.levelWordsSolved = 0;
    this.levelMistakes = 0;
  }

  /** Snapshot the UI renders from. */
  get state() {
    return {
      mode: this.mode,
      screen: this.screen,
      levelIndex: this.levelIndex,
      levelName: this.words.length > 0 && this.mode === 'campaign'
        ? this.words[0].theme
        : this.mode === 'daily' ? 'Daily' : 'Endless',
      wordIndex: this.wordIndex,
      wordsTotal: this.words.length,
      word: this.word,
      slots: this.slots,
      filled: this.filled.map((f) => ({ ...f })),
      hearts: this.hearts,
      score: this.score,
      levelScore: this.levelScore,
      streak: this.streak,
      bestStreak: this.bestStreak,
      timeLeft: this.timeLeft,
      timePerWord: this.timePerWord,
      wordsSolved: this.wordsSolved,
      mistakes: this.mistakes,
      hintsUsed: this.hintsUsed,
      lastFeedback: this.lastFeedback,
      bests: this.bests,
      levelWordsSolved: this.levelWordsSolved,
      stars: this.stars(),
    };
  }

  emit(kind, detail = {}) {
    this.onEvent({ kind, ...detail, state: this.state });
  }

  // ---- starting a mode ----

  startCampaign(seed) {
    this.reset();
    this.mode = 'campaign';
    this.rand = seed === undefined ? Math.random : mulberry32(seed);
    this.beginLevel(0);
    this.emit('start');
  }

  startEndless(seed) {
    this.reset();
    this.mode = 'endless';
    this.rand = seed === undefined ? Math.random : mulberry32(seed);
    this.words = endlessWords(this.rand);
    this.timePerWord = ENDLESS_START_SECONDS;
    this.beginWord(0);
    this.screen = 'playing';
    this.emit('start');
  }

  startDaily(date = new Date()) {
    this.reset();
    this.mode = 'daily';
    this.rand = mulberry32(dailySeed(date));
    this.words = dailyWords(date);
    this.timePerWord = DAILY_SECONDS_PER_WORD;
    this.beginWord(0);
    this.screen = 'playing';
    this.emit('start');
  }

  beginLevel(levelIndex) {
    this.levelIndex = levelIndex;
    this.words = levelWords(levelIndex, WORDS_PER_LEVEL, this.rand);
    this.timePerWord = CAMPAIGN_SECONDS_PER_WORD;
    this.levelScore = 0;
    this.levelWordsSolved = 0;
    this.levelMistakes = 0;
    this.hearts = MAX_HEARTS;
    this.beginWord(0);
    this.screen = 'playing';
  }

  beginWord(index) {
    this.wordIndex = index;
    this.word = this.words[index];
    this.slots = vowelSlots(this.word.w);
    this.filled = [];
    this.timeLeft = this.timePerWord;
    this.lastFeedback = null;
  }

  // ---- playing ----

  /** The next empty slot, or -1 when every slot is filled. */
  nextSlot() {
    return this.filled.length < this.slots.length ? this.filled.length : -1;
  }

  /** Type a vowel into the next empty slot. Returns false when it cannot be typed. */
  typeVowel(letter) {
    if (this.screen !== 'playing' || this.paused) return false;
    const v = String(letter).toUpperCase();
    if (!VOWELS.includes(v)) return false;
    const slot = this.nextSlot();
    if (slot === -1) return false;
    const wanted = this.word.w[this.slots[slot]];
    if (v === wanted) {
      this.filled.push({ letter: v, byHint: false });
      this.lastFeedback = { kind: 'correct', text: `Yes — “${v}” fits!` };
      this.emit('vowel', { correct: true, letter: v });
      if (this.nextSlot() === -1) this.solveWord();
      return true;
    }
    this.hearts -= 1;
    this.mistakes += 1;
    this.levelMistakes += 1;
    this.streak = 0;
    this.lastFeedback = { kind: 'wrong', text: `No “${v}” there — a heart lost.` };
    this.emit('vowel', { correct: false, letter: v });
    if (this.hearts <= 0) this.endRun(false);
    return true;
  }

  /** Clear the last vowel typed by hand (a hinted vowel stays revealed). */
  backspace() {
    if (this.screen !== 'playing' || this.paused) return false;
    const last = this.filled[this.filled.length - 1];
    if (!last || last.byHint) return false;
    this.filled.pop();
    this.lastFeedback = null;
    this.emit('backspace');
    return true;
  }

  /** Reveal the next vowel for HINT_COST points. */
  useHint() {
    if (this.screen !== 'playing' || this.paused) return false;
    const slot = this.nextSlot();
    if (slot === -1) return false;
    this.filled.push({ letter: this.word.w[this.slots[slot]], byHint: true });
    this.score = Math.max(0, this.score - HINT_COST);
    this.levelScore = Math.max(0, this.levelScore - HINT_COST);
    this.hintsUsed += 1;
    this.lastFeedback = { kind: 'hint', text: `Hint revealed — ${HINT_COST} points.` };
    this.emit('hint');
    if (this.nextSlot() === -1) this.solveWord();
    return true;
  }

  /** Give up on this word: streak resets, no heart lost, move on. */
  skipWord() {
    if (this.screen !== 'playing' || this.paused) return false;
    this.streak = 0;
    this.lastFeedback = { kind: 'skip', text: `Skipped — the word was “${this.word.w}”.` };
    this.emit('skip');
    this.advanceWord();
    return true;
  }

  /** Called every `dt` seconds by the UI while playing. */
  tick(dt) {
    if (this.screen !== 'playing' || this.paused) return;
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    if (this.timeLeft <= 0) {
      this.hearts -= 1;
      this.mistakes += 1;
      this.levelMistakes += 1;
      this.streak = 0;
      this.lastFeedback = { kind: 'timeout', text: `Time! The word was “${this.word.w}”.` };
      this.emit('timeout');
      if (this.hearts <= 0) {
        this.endRun(false);
        return;
      }
      this.advanceWord();
      return;
    }
    this.emit('tick');
  }

  // ---- scoring and progression ----

  solveWord() {
    const base = 50 + 10 * this.word.w.length;
    const timeBonus = Math.round(this.timeLeft) * 5;
    const multiplier = Math.min(2, 1 + this.streak * 0.1);
    const gained = Math.round((base + timeBonus) * multiplier);
    this.score += gained;
    this.levelScore += gained;
    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    this.wordsSolved += 1;
    this.levelWordsSolved += 1;
    this.lastFeedback = {
      kind: 'solved',
      text: `“${this.word.w}” — +${gained} points!`,
    };
    this.emit('solved', { gained });
    this.advanceWord();
  }

  advanceWord() {
    const next = this.wordIndex + 1;
    if (this.mode === 'endless') {
      if (next >= this.words.length) {
        // Endless never runs out: reshuffle and keep going, a little faster.
        this.words = endlessWords(this.rand);
        this.timePerWord = Math.max(ENDLESS_MIN_SECONDS, this.timePerWord - 1);
        this.beginWord(0);
      } else {
        this.beginWord(next);
      }
      // Speed up a touch every 5 words solved.
      if (this.wordsSolved > 0 && this.wordsSolved % 5 === 0) {
        this.timePerWord = Math.max(ENDLESS_MIN_SECONDS, this.timePerWord - 1);
      }
      this.emit('word');
      return;
    }
    if (next >= this.words.length) {
      this.finishLevel();
      return;
    }
    this.beginWord(next);
    this.emit('word');
  }

  finishLevel() {
    if (this.mode === 'daily') {
      this.endRun(true);
      return;
    }
    this.screen = 'levelDone';
    this.recordBest();
    this.emit('levelDone');
  }

  nextLevel() {
    if (this.screen !== 'levelDone') return false;
    this.beginLevel(this.levelIndex + 1);
    this.emit('start');
    return true;
  }

  endRun(won) {
    this.screen = 'gameOver';
    this.recordBest();
    this.emit('gameOver', { won });
  }

  quitToTitle() {
    const bests = this.bests;
    this.reset();
    this.bests = bests;
    this.emit('title');
  }

  /** Stars for the finished level: 3 for a clean level, 2 for most words, else 1. */
  stars() {
    if (this.screen !== 'levelDone') return 0;
    if (this.levelMistakes === 0 && this.levelWordsSolved === WORDS_PER_LEVEL) return 3;
    if (this.levelWordsSolved >= WORDS_PER_LEVEL - 1) return 2;
    return 1;
  }

  recordBest() {
    if (!this.mode) return;
    const key = this.mode;
    const prev = this.bests[key] ?? 0;
    if (this.score > prev) {
      this.bests = { ...this.bests, [key]: this.score };
      saveBests(this.bests);
    }
  }
}
