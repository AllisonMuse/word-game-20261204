// Vowel Thief v3 — the game engine.
// DOM-free: it keeps the whole game state and calls `onEvent` after every
// change, so the UI (or a test) can render from `game.state`.
// A word is solved by typing its missing vowels, left to right, into the
// skeleton's blank slots. A wrong vowel costs a heart; a right one scores.
//
// v3 adds: a heist tool picked before every run (Lockpick, Getaway Car,
// Smoke Bomb, Golden Touch), a Perfect Word bonus (+5 gold for a word solved
// with no wrong vowel and no hint), a fifth crew member (Nadia, the clock
// ticks 20% slower), a Boss Buster achievement, a daily streak, and a
// 16-level campaign with Boss Heists on levels 4, 8, 12 and 16.

import { VOWELS, bossLevelWords, dailySeed, dailyWords, endlessWords, levelWords, mulberry32, vowelSlots } from './words.js';
import { TOOLS, toolById } from './tools.js';

export const WORDS_PER_LEVEL = 5;
export const CAMPAIGN_LEVELS = 16;
export const BOSS_LEVEL_INDICES = [3, 7, 11, 15];
export const CAMPAIGN_SECONDS_PER_WORD = 25;
export const BOSS_SECONDS_PER_WORD = 18;
export const ENDLESS_START_SECONDS = 20;
export const ENDLESS_MIN_SECONDS = 10;
export const DAILY_SECONDS_PER_WORD = 25;
export const HINT_COST = 25;
export const MAX_HEARTS = 3;
export const GOLD_PER_WORD = 10;
export const GOLD_PER_STAR = 25;
export const GOLD_BOSS_CLEAR = 100;
export const GOLD_ACHIEVEMENT = 100;
export const GOLD_COMBO_MILESTONE = 25;
export const GOLD_PERFECT_WORD = 5;
export const GOLD_TOOL_BONUS = 5;
export const TOOL_TIME_BONUS = 8;
export const COMBO_MILESTONE_EVERY = 5;
export const MAX_MULTIPLIER = 3;

const BEST_KEY = 'vowel-thief.best-v1';
const SAVE_KEY = 'vowel-thief.save-v2';

/** The crew: four thieves, each with a story and a small bonus. */
export const CREW = [
  {
    id: 'pip',
    name: 'Pip the Pickpocket',
    icon: '🎩',
    story: 'Small hands, quick fingers — he lifted his first vowel at six.',
    bonus: 'One free hint every level',
    cost: 0,
    needLevel: 0,
  },
  {
    id: 'mona',
    name: 'Mona the Mastermind',
    icon: '🧠',
    story: 'She plans every heist to the second. Nothing rattles her.',
    bonus: '+5 seconds on every word',
    cost: 250,
    needLevel: 3,
  },
  {
    id: 'gus',
    name: 'Gus the Muscle',
    icon: '💪',
    story: 'He carries the loot, the ladder, and the whole crew if needed.',
    bonus: '+1 heart on every run',
    cost: 600,
    needLevel: 6,
  },
  {
    id: 'vera',
    name: 'Vera the Vault-Cracker',
    icon: '💎',
    story: 'Safes open for her like doors. She never leaves a vowel behind.',
    bonus: '+25% score on every word',
    cost: 1200,
    needLevel: 9,
  },
  {
    id: 'nadia',
    name: 'Nadia the Night Owl',
    icon: '🦉',
    story: 'She works while the city sleeps — and the clock slows down for her.',
    bonus: 'The clock ticks 20% slower',
    cost: 2000,
    needLevel: 12,
  },
];

/** Achievements: each one pays 100 gold the first time it is earned. */
export const ACHIEVEMENTS = [
  { id: 'firstHeist', name: 'First Heist', desc: 'Clear your first level' },
  { id: 'hotStreak', name: 'Hot Streak', desc: 'Reach a 10-word streak' },
  { id: 'cleanHands', name: 'Clean Hands', desc: 'Clear a level with no hints and no mistakes' },
  { id: 'dailyGrind', name: 'Daily Grind', desc: 'Finish the Daily 3 times' },
  { id: 'bossBuster', name: 'Boss Buster', desc: 'Clear a Boss Heist level' },
];

function todayKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function yesterdayKey(date = new Date()) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
  return todayKey(d);
}

function defaultSave() {
  return {
    gold: 0,
    ownedCrew: ['pip'],
    activeCrew: 'pip',
    activeTool: 'lockpick',
    highestLevel: 0,
    achievements: {},
    dailyCompletions: 0,
    dailyStreak: 0,
    lastDailyDate: null,
  };
}

/** Read the saved progress (safe where localStorage does not exist). */
export function loadSave() {
  try {
    if (typeof localStorage === 'undefined') return defaultSave();
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY) ?? 'null');
    if (!raw || typeof raw !== 'object') return defaultSave();
    return { ...defaultSave(), ...raw, achievements: { ...defaultSave().achievements, ...(raw.achievements ?? {}) } };
  } catch {
    return defaultSave();
  }
}

function persistSave(save) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    // Progress is a nicety, not the game.
  }
}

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
    this.save = loadSave();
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
    this.quietFx = false; // screenshots: no confetti or fanfare bursts
    this.rand = Math.random;
    this.levelWordsSolved = 0;
    this.levelMistakes = 0;
    this.levelHintsUsed = 0;
    this.freeHints = 0;
    this.comboMilestones = new Set();
    this.newAchievement = null;
    this.campaignWon = false;
    this.wordMistakes = 0; // wrong vowels typed on the current word
    this.wordHints = 0; // hint-button uses on the current word
    this.perfectWords = 0; // words solved with no wrong vowel and no hint
    this.smokeBombUses = 0; // combo-safe skips left this level
    this.dailyDate = null; // the date of the Daily being played, if any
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
      maxHearts: this.maxHearts(),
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
      isBoss: this.isBossLevel(),
      isBossLevel: this.isBossLevel(),
      freeHints: this.freeHints,
      gold: this.save.gold,
      combo: {
        multiplier: this.multiplier(),
        pct: Math.min(100, (this.streak / 20) * 100),
      },
      crew: CREW.map((member) => ({
        ...member,
        owned: this.save.ownedCrew.includes(member.id),
        active: this.save.activeCrew === member.id,
        canUnlock: this.canUnlockCrew(member.id),
      })),
      activeCrew: this.activeCrew(),
      tools: TOOLS.map((tool) => ({ ...tool, active: this.save.activeTool === tool.id })),
      activeTool: toolById(this.save.activeTool),
      smokeBombUses: this.smokeBombUses,
      perfectWords: this.perfectWords,
      achievements: ACHIEVEMENTS.map((a) => ({ ...a, earned: Boolean(this.save.achievements[a.id]) })),
      newAchievement: this.newAchievement,
      highestLevel: this.save.highestLevel,
      dailyCompletions: this.save.dailyCompletions,
      dailyStreak: this.save.dailyStreak,
      campaignWon: this.campaignWon,
    };
  }

  emit(kind, detail = {}) {
    this.onEvent({ kind, ...detail, state: this.state });
  }

  // ---- crew, gold, achievements ----

  activeCrew() {
    return CREW.find((member) => member.id === this.save.activeCrew) ?? CREW[0];
  }

  maxHearts() {
    return MAX_HEARTS + (this.save.activeCrew === 'gus' ? 1 : 0);
  }

  timeBonusSeconds() {
    return this.save.activeCrew === 'mona' ? 5 : 0;
  }

  /** The score multiplier right now: streak × up to 3, plus Vera's +25%. */
  multiplier() {
    const streakPart = Math.min(MAX_MULTIPLIER, 1 + this.streak * 0.1);
    return streakPart + (this.save.activeCrew === 'vera' ? 0.25 : 0);
  }

  isBossLevel() {
    return this.mode === 'campaign' && BOSS_LEVEL_INDICES.includes(this.levelIndex);
  }

  canUnlockCrew(id) {
    const member = CREW.find((m) => m.id === id);
    if (!member) return false;
    if (this.save.ownedCrew.includes(id)) return false;
    return this.save.highestLevel >= member.needLevel && this.save.gold >= member.cost;
  }

  /** Buy a crew member with gold (progress gate + gold cost). */
  unlockCrew(id) {
    if (!this.canUnlockCrew(id)) return false;
    const member = CREW.find((m) => m.id === id);
    this.save.gold -= member.cost;
    this.save.ownedCrew = [...this.save.ownedCrew, id];
    persistSave(this.save);
    this.emit('crew', { unlocked: id });
    return true;
  }

  /** Pick the active crew member for the next run. */
  selectCrew(id) {
    if (!this.save.ownedCrew.includes(id)) return false;
    this.save.activeCrew = id;
    persistSave(this.save);
    this.emit('crew', { selected: id });
    return true;
  }

  earnGold(amount) {
    if (amount <= 0) return;
    this.save.gold += amount;
    persistSave(this.save);
  }

  /** Award an achievement once: 100 gold and a toast for the UI. */
  awardAchievement(id) {
    if (this.save.achievements[id]) return false;
    const found = ACHIEVEMENTS.find((a) => a.id === id);
    if (!found) return false;
    this.save.achievements[id] = true;
    this.earnGold(GOLD_ACHIEVEMENT);
    this.newAchievement = { ...found, gold: GOLD_ACHIEVEMENT };
    persistSave(this.save);
    this.emit('achievement', { achievement: this.newAchievement });
    return true;
  }

  clearNewAchievement() {
    this.newAchievement = null;
  }

  /** Pick the active heist tool for the next run. Tools are free picks. */
  selectTool(id) {
    if (!TOOLS.some((tool) => tool.id === id)) return false;
    this.save.activeTool = id;
    persistSave(this.save);
    this.emit('tool', { selected: id });
    return true;
  }

  /** Extra seconds per word from the Getaway Car tool. */
  toolTimeBonus() {
    return this.save.activeTool === 'getaway' ? TOOL_TIME_BONUS : 0;
  }

  /** Nadia slows the clock: the tick loses 20% of its time. */
  tickScale() {
    return this.save.activeCrew === 'nadia' ? 0.8 : 1;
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
    this.timePerWord = ENDLESS_START_SECONDS + this.timeBonusSeconds() + this.toolTimeBonus();
    this.hearts = this.maxHearts();
    this.freeHints = this.save.activeCrew === 'pip' ? 1 : 0;
    this.beginWord(0);
    this.screen = 'playing';
    this.emit('start');
  }

  startDaily(date = new Date()) {
    this.reset();
    this.mode = 'daily';
    this.dailyDate = date;
    this.rand = mulberry32(dailySeed(date));
    this.words = dailyWords(date);
    this.timePerWord = DAILY_SECONDS_PER_WORD + this.timeBonusSeconds() + this.toolTimeBonus();
    this.hearts = this.maxHearts();
    this.freeHints = this.save.activeCrew === 'pip' ? 1 : 0;
    this.beginWord(0);
    this.screen = 'playing';
    this.emit('start');
  }

  beginLevel(levelIndex) {
    this.levelIndex = levelIndex;
    const boss = this.isBossLevel();
    this.words = boss
      ? bossLevelWords(levelIndex, WORDS_PER_LEVEL, this.rand)
      : levelWords(levelIndex, WORDS_PER_LEVEL, this.rand);
    this.timePerWord = (boss ? BOSS_SECONDS_PER_WORD : CAMPAIGN_SECONDS_PER_WORD) + this.timeBonusSeconds() + this.toolTimeBonus();
    this.levelScore = 0;
    this.levelWordsSolved = 0;
    this.levelMistakes = 0;
    this.levelHintsUsed = 0;
    this.freeHints = this.save.activeCrew === 'pip' ? 1 : 0;
    this.smokeBombUses = this.save.activeTool === 'smokebomb' ? 1 : 0;
    this.hearts = this.maxHearts();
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
    this.wordMistakes = 0;
    this.wordHints = 0;
    // Lockpick: the first vowel of every word is already picked open.
    // A tool reveal is not a hint, so it never counts against Clean Hands.
    if (this.save.activeTool === 'lockpick' && this.slots.length > 0) {
      this.filled.push({ letter: this.word.w[this.slots[0]], byHint: true });
    }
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
    this.wordMistakes += 1;
    this.streak = 0;
    this.comboMilestones.clear();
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

  /** Reveal the next vowel: free once per level with Pip, else HINT_COST points. */
  useHint() {
    if (this.screen !== 'playing' || this.paused) return false;
    const slot = this.nextSlot();
    if (slot === -1) return false;
    const free = this.freeHints > 0;
    if (free) {
      this.freeHints -= 1;
    } else {
      this.score = Math.max(0, this.score - HINT_COST);
      this.levelScore = Math.max(0, this.levelScore - HINT_COST);
    }
    this.filled.push({ letter: this.word.w[this.slots[slot]], byHint: true });
    this.hintsUsed += 1;
    this.levelHintsUsed += 1;
    this.wordHints += 1;
    this.lastFeedback = free
      ? { kind: 'hint', text: 'Free hint — Pip’s treat!' }
      : { kind: 'hint', text: `Hint revealed — ${HINT_COST} points.` };
    this.emit('hint', { free });
    if (this.nextSlot() === -1) this.solveWord();
    return true;
  }

  /** Give up on this word: no heart lost, move on. A Smoke Bomb skip keeps
   * the combo; a plain skip resets it. */
  skipWord() {
    if (this.screen !== 'playing' || this.paused) return false;
    const smoky = this.smokeBombUses > 0;
    if (smoky) {
      this.smokeBombUses -= 1;
    } else {
      this.streak = 0;
      this.comboMilestones.clear();
    }
    this.lastFeedback = smoky
      ? { kind: 'skip', text: `💨 Smoke bomb — skipped “${this.word.w}”, combo kept!` }
      : { kind: 'skip', text: `Skipped — the word was “${this.word.w}”.` };
    this.emit('skip', { smoky });
    this.advanceWord();
    return true;
  }

  /** Called every `dt` seconds by the UI while playing. */
  tick(dt) {
    if (this.screen !== 'playing' || this.paused) return;
    this.timeLeft = Math.max(0, this.timeLeft - dt * this.tickScale());
    if (this.timeLeft <= 0) {
      this.hearts -= 1;
      this.mistakes += 1;
      this.levelMistakes += 1;
      this.streak = 0;
      this.comboMilestones.clear();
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
    const bossBonus = this.isBossLevel() ? 1.5 : 1;
    const multiplier = this.multiplier();
    const gained = Math.round((base + timeBonus) * multiplier * bossBonus);
    this.score += gained;
    this.levelScore += gained;
    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    this.wordsSolved += 1;
    this.levelWordsSolved += 1;
    this.earnGold(GOLD_PER_WORD);
    // Perfect Word: no wrong vowel and no hint on this word pays +5 gold.
    const perfect = this.wordMistakes === 0 && this.wordHints === 0;
    if (perfect) {
      this.perfectWords += 1;
      this.earnGold(GOLD_PERFECT_WORD);
    }
    // Golden Touch: +5 gold on every solved word.
    if (this.save.activeTool === 'goldentouch') this.earnGold(GOLD_TOOL_BONUS);
    this.lastFeedback = perfect
      ? { kind: 'solved', text: `“${this.word.w}” — +${gained} points! Perfect — +${GOLD_PERFECT_WORD} gold!` }
      : {
        kind: 'solved',
        text: `“${this.word.w}” — +${gained} points!`,
      };
    if (this.streak >= 10) this.awardAchievement('hotStreak');
    let comboHit = false;
    if (this.streak > 0 && this.streak % COMBO_MILESTONE_EVERY === 0 && !this.comboMilestones.has(this.streak)) {
      this.comboMilestones.add(this.streak);
      this.earnGold(GOLD_COMBO_MILESTONE);
      comboHit = true;
    }
    this.emit('solved', { gained, comboHit, perfect });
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
    const starCount = this.starsForFinish();
    this.earnGold(starCount * GOLD_PER_STAR);
    if (this.isBossLevel()) {
      this.earnGold(GOLD_BOSS_CLEAR);
      this.awardAchievement('bossBuster');
    }
    if (this.mode === 'campaign') {
      this.save.highestLevel = Math.max(this.save.highestLevel, this.levelIndex + 1);
      persistSave(this.save);
    }
    this.awardAchievement('firstHeist');
    if (this.levelMistakes === 0 && this.levelHintsUsed === 0) this.awardAchievement('cleanHands');
    if (this.mode === 'daily') {
      this.endRun(true);
      return;
    }
    if (this.mode === 'campaign' && this.levelIndex >= CAMPAIGN_LEVELS - 1) {
      this.campaignWon = true;
      this.endRun(true);
      return;
    }
    this.screen = 'levelDone';
    this.recordBest();
    this.emit('levelDone', { stars: starCount });
  }

  nextLevel() {
    if (this.screen !== 'levelDone') return false;
    if (this.levelIndex + 1 >= CAMPAIGN_LEVELS) return false;
    this.beginLevel(this.levelIndex + 1);
    this.emit('start');
    return true;
  }

  endRun(won) {
    if (this.mode === 'daily' && won) {
      this.save.dailyCompletions += 1;
      // Daily streak: played yesterday too, or the streak restarts today.
      // Measured against the Daily's own date, not the wall clock.
      const ref = this.dailyDate ?? new Date();
      const today = todayKey(ref);
      if (this.save.lastDailyDate === yesterdayKey(ref)) {
        this.save.dailyStreak += 1;
      } else if (this.save.lastDailyDate !== today) {
        this.save.dailyStreak = 1;
      }
      this.save.lastDailyDate = today;
      persistSave(this.save);
      if (this.save.dailyCompletions >= 3) this.awardAchievement('dailyGrind');
    }
    this.screen = 'gameOver';
    this.recordBest();
    this.emit('gameOver', { won });
  }

  quitToTitle() {
    const bests = this.bests;
    const save = this.save;
    this.reset();
    this.bests = bests;
    this.save = save;
    this.emit('title');
  }

  /** Stars for the finished level: 3 for a clean level, 2 for most words, else 1. */
  stars() {
    if (this.screen !== 'levelDone') return 0;
    return this.starsForFinish();
  }

  starsForFinish() {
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
