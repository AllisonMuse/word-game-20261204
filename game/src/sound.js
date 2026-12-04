// Vowel Thief — tiny sounds, made with WebAudio so the game needs no audio files.
// A short blip for a right vowel, a low buzz for a wrong one, a little run of
// notes when a word is solved, and a fanfare for a finished level.

const MUTE_KEY = 'vowel-thief.muted-v1';

function loadMuted() {
  try {
    if (typeof localStorage === 'undefined') return false;
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export class SoundBox {
  constructor() {
    this.muted = loadMuted();
    this.ctx = null;
  }

  get enabled() {
    return !this.muted;
  }

  toggleMuted() {
    this.muted = !this.muted;
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0');
      }
    } catch {
      // Mute preference is a nicety.
    }
    return this.muted;
  }

  /** One oscillator blip: frequency in Hz, seconds, wave shape, gain. */
  blip(freq, seconds = 0.09, type = 'sine', gain = 0.12) {
    if (this.muted) return;
    try {
      this.ctx ??= new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      const osc = this.ctx.createOscillator();
      const amp = this.ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      amp.gain.setValueAtTime(gain, this.ctx.currentTime);
      amp.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + seconds);
      osc.connect(amp);
      amp.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + seconds);
    } catch {
      // No audio device, or the browser refused: the game plays on silently.
    }
  }

  /** A few blips in a row, each `step` seconds after the last. */
  run(notes, step = 0.09) {
    notes.forEach((freq, i) => {
      window.setTimeout(() => this.blip(freq, 0.12, 'triangle', 0.12), i * step * 1000);
    });
  }

  click() { this.blip(660, 0.05, 'sine', 0.06); }
  correct() { this.blip(880, 0.08, 'sine', 0.1); }
  wrong() { this.blip(160, 0.18, 'sawtooth', 0.08); }
  solved() { this.run([523, 659, 784]); }
  levelDone() { this.run([523, 659, 784, 1047], 0.11); }
  gameOver() { this.run([392, 330, 262], 0.14); }
}
