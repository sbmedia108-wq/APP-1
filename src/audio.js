// All sound is synthesised, so there are no audio files to ship.
let ac, out, musicOn = false, step = 0, nextAt = 0, tense = false, muted = false;
export function unlock() {
  if (!ac) {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A(); out = ac.createGain(); out.gain.value = muted ? 0 : 0.5; out.connect(ac.destination);
  }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
}
export function setMuted(m) { muted = m; if (out) out.gain.value = m ? 0 : 0.5; }
export function suspend() { ac?.suspend().catch(() => {}); }
function tone(f0, f1, dur, type = 'sine', vol = 0.3, at = 0) {
  if (!ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.02);
}
let nb;
function noise(dur, freq, vol = 0.3, at = 0, type = 'lowpass') {
  if (!ac) return;
  if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = nb; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + dur);
}
export const sfx = {
  pickup: () => { tone(620, 640, 0.09, 'triangle', 0.3); tone(930, 940, 0.14, 'triangle', 0.3, 0.07); },
  place: () => { tone(220, 130, 0.12, 'square', 0.12); noise(0.08, 900, 0.25); },
  slip: () => { tone(400, 1500, 0.28, 'sine', 0.28); tone(1500, 180, 0.4, 'sine', 0.25, 0.28); noise(0.25, 260, 0.9, 0.62); },
  bonk: () => { tone(900, 380, 0.5, 'triangle', 0.4); tone(1380, 700, 0.35, 'sine', 0.2); noise(0.12, 700, 0.6); },
  splat: () => { noise(0.35, 1100, 0.6); tone(180, 60, 0.3, 'sawtooth', 0.12); },
  twang: () => { tone(330, 290, 0.35, 'sawtooth', 0.14); noise(0.25, 250, 0.8, 0.3); },
  crash: () => { noise(0.7, 500, 1); noise(0.4, 2600, 0.4, 0.05); tone(90, 40, 0.5, 'square', 0.25); },
  crunch: () => { noise(0.1, 1800, 1); noise(0.16, 700, 1, 0.07); tone(160, 50, 0.3, 'sawtooth', 0.2, 0.05); },
  zap: () => { for (let i = 0; i < 7; i++) tone(90 + (i % 2) * 70, 1400, 0.07, 'sawtooth', 0.16, i * 0.075); noise(0.5, 4000, 0.3, 0, 'highpass'); },
  quack: () => { tone(620, 380, 0.11, 'sawtooth', 0.2); tone(560, 330, 0.14, 'sawtooth', 0.2, 0.15); },
  level: () => [440, 554, 659, 880].forEach((f, i) => tone(f, f, 0.2, 'square', 0.09, i * 0.09)),
  creak: () => tone(70, 130, 0.9, 'sawtooth', 0.07),
  throw: () => tone(300, 760, 0.16, 'sine', 0.2),
  spotted: () => { tone(440, 440, 0.1, 'square', 0.13); tone(660, 660, 0.2, 'square', 0.13, 0.11); },
  pick: () => noise(0.03, 3500, 0.25, 0, 'highpass'),
  door: () => { tone(140, 260, 0.45, 'sawtooth', 0.1); noise(0.15, 300, 0.7, 0.4); },
  caught: () => { tone(500, 120, 0.5, 'square', 0.18); },
  steal: () => { tone(700, 520, 0.12, 'triangle', 0.25); tone(520, 330, 0.25, 'triangle', 0.25, 0.12); },
  hide: () => noise(0.18, 600, 0.35),
  ko: () => [0, 1, 2, 3].forEach((i) => tone(520 - i * 90, 500 - i * 90, 0.18, 'triangle', 0.3, i * 0.14)),
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, f, 0.22, 'triangle', 0.3, i * 0.12)),
  lose: () => [392, 370, 349, 330].forEach((f, i) => tone(f, f * 0.97, 0.34, 'triangle', 0.3, i * 0.26)),
  tick: () => tone(1100, 1000, 0.05, 'square', 0.07),
};
// Original tiptoe tune: plucked bass with a small bell answer.
const BASS = [98, 0, 147, 0, 117, 0, 147, 0, 87, 0, 131, 0, 110, 0, 147, 0];
const BELL = [0, 0, 0, 784, 0, 0, 932, 0, 0, 0, 0, 698, 0, 880, 0, 0];
export function music(on, isTense = false) { if (on && !musicOn && ac) nextAt = ac.currentTime + 0.05; musicOn = on; tense = isTense; }
export function tickMusic() {
  if (!musicOn || !ac || ac.state !== 'running') return;
  if (nextAt < ac.currentTime - 0.5) nextAt = ac.currentTime;
  while (nextAt < ac.currentTime + 0.15) {
    const i = step++ % 16, at = nextAt - ac.currentTime;
    if (BASS[i]) tone(BASS[i], BASS[i] * 0.99, 0.2, 'triangle', 0.22, Math.max(0, at));
    if (BELL[i] && (!tense || i % 2)) tone(BELL[i], BELL[i], 0.3, 'sine', 0.05, Math.max(0, at));
    if (tense && i % 2 === 0) noise(0.03, 5000, 0.06, Math.max(0, at), 'highpass');
    nextAt += tense ? 0.135 : 0.19;
  }
}
