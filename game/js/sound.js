// Lapangan Senja — synthesised sounds only: no audio files, no network.
// The context is created on the first user gesture, so autoplay rules stay
// out of the way.
let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

function thump() {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(160, t0);
  o.frequency.exponentialRampToValueAtTime(55, t0 + 0.12);
  g.gain.setValueAtTime(0.25, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
  o.connect(g).connect(ctx.destination);
  o.start(t0);
  o.stop(t0 + 0.16);
}

function whistle(times) {
  for (let i = 0; i < times; i++) {
    tone(2350, 0.22, 'square', 0.045, i * 0.3);
    tone(2350, 0.22, 'square', 0.045, i * 0.3 + 0.05);
  }
}

export function playEvent(name) {
  if (!ctx || muted) return;
  switch (name) {
    case 'kick': thump(); break;
    case 'bounce': tone(320, 0.05, 'triangle', 0.06); break;
    case 'whistle': whistle(2); break;
    case 'goal':
      whistle(1);
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.1, 0.15 + i * 0.09));
      break;
    default: break;
  }
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
