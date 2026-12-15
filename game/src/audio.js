// audio.js — tiny WebAudio chimes, synthesized live so the game ships
// no sound files and stays fully offline.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.16) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

/** A bright two-note chime; pitch climbs with the find streak. */
export function playFound(streak = 1) {
  const base = 660 + Math.min(streak, 8) * 45;
  tone(base, 0, 0.22, 'sine', 0.18);
  tone(base * 1.5, 0.09, 0.3, 'sine', 0.16);
}

/** A low, soft thud for a wrong click. */
export function playWrong() {
  tone(150, 0, 0.22, 'triangle', 0.2);
  tone(112, 0.05, 0.26, 'triangle', 0.16);
}

/** A gentle shimmer when a hint is spent. */
export function playHint() {
  tone(880, 0, 0.35, 'sine', 0.1);
  tone(1174, 0.12, 0.4, 'sine', 0.09);
}

/** A little fanfare for finishing a picture pair. */
export function playWin() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.42, 'sine', 0.17));
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
export function isMuted() { return muted; }
