// Lantern Row — tiny WebAudio chimes, synthesized live (no audio files).
// A soft pentatonic pluck for a find, a low buzz for a wrong click, a
// sparkle arpeggio for hints and a little fanfare when a picture is solved.

let context = null;
let muted = false;

function ensureContext() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function tone(freq, start, duration, type = 'sine', gainPeak = 0.16) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t0 = ctx.currentTime + start;
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(gainPeak, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];

export const sfx = {
  found(combo = 1) {
    const base = PENTATONIC[Math.min(PENTATONIC.length - 1, combo - 1)];
    tone(base, 0, 0.34, 'triangle', 0.2);
    tone(base * 1.5, 0.07, 0.4, 'sine', 0.14);
  },
  wrong() {
    tone(146.83, 0, 0.24, 'sawtooth', 0.07);
    tone(138.59, 0.05, 0.28, 'sawtooth', 0.06);
  },
  hint() {
    tone(1567.98, 0, 0.3, 'sine', 0.12);
    tone(2093, 0.09, 0.42, 'sine', 0.1);
  },
  levelComplete() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.11, 0.5, 'triangle', 0.18));
  },
  win() {
    [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1318.51].forEach((f, i) =>
      tone(f, i * 0.13, 0.65, 'triangle', 0.18));
    tone(261.63, 0, 1.1, 'sine', 0.1);
  },
  timeUp() {
    tone(392, 0, 0.4, 'triangle', 0.14);
    tone(311.13, 0.22, 0.55, 'triangle', 0.14);
  },
  click() {
    tone(880, 0, 0.09, 'sine', 0.07);
  },
  toggleMute() {
    muted = !muted;
    return muted;
  },
  get muted() {
    return muted;
  },
};
