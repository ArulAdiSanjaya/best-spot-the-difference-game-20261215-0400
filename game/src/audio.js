// Twinlight — WebAudio synth sounds. No audio files, no network.
// The context is created on the first user gesture (browser policy).

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16, slideTo = null) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  unlock() { ensure(); },
  click() { tone(660, 0, 0.07, 'triangle', 0.08); },
  start() { [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.22, 'triangle', 0.13)); },
  // Found chime climbs with the streak, so a hot run literally sounds higher.
  found(streak) {
    const base = 587 * Math.pow(2, Math.min(streak, 10) / 12);
    tone(base, 0, 0.16, 'sine', 0.18);
    tone(base * 1.5, 0.07, 0.24, 'sine', 0.16);
    tone(base * 2, 0.14, 0.3, 'triangle', 0.1);
  },
  miss() { tone(196, 0, 0.22, 'sawtooth', 0.07, 147); },
  hint() { [880, 1175, 1568].forEach((f, i) => tone(f, i * 0.08, 0.3, 'sine', 0.09)); },
  tick() { tone(1046, 0, 0.05, 'square', 0.045); },
  levelClear() {
    [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.34, 'triangle', 0.14));
  },
  gameOver() { [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.4, 'triangle', 0.13)); },
  win() {
    [523, 659, 784, 1046, 1318, 1568, 2093].forEach((f, i) => tone(f, i * 0.13, 0.5, 'triangle', 0.14));
    tone(262, 0, 1.2, 'sine', 0.08);
    tone(392, 0.13, 1.1, 'sine', 0.07);
  },
};
