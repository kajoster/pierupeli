// All sounds are made in code, so there are no audio files to load.
let ac, out, music, noise;
export const sound = {on: true, music: true};
export function unlock() {
  if (!ac) {
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return;
    ac = new A(); out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ac.state !== 'running' && !document.hidden) ac.resume().catch(() => {});
}
export function sleep(yes) { if (ac) (yes ? ac.suspend() : ac.resume()).catch(() => {}); }
const ready = () => sound.on && ac && ac.state === 'running';

export function fart(size = .5, vol = 1) {
  if (!ready()) return;
  const t = ac.currentTime, d = .18 + size * .7, o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter();
  const base = 190 - size * 125 + Math.random() * 30;
  o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 1100 - size * 450; f.Q.value = 5;
  o.frequency.setValueAtTime(base * 1.3, t); g.gain.setValueAtTime(0, t);
  for (let x = .02; x < d; x += .026) {
    const k = 1 - x / d;
    o.frequency.linearRampToValueAtTime(base * (.75 + Math.random() * .5) * (.7 + k * .4), t + x);
    g.gain.linearRampToValueAtTime((.15 + Math.random() * .45) * Math.sqrt(k) * vol, t + x);
  }
  g.gain.linearRampToValueAtTime(0, t + d);
  o.connect(f).connect(g).connect(out); o.start(t); o.stop(t + d + .05);
}
function tone(f0, f1, d, type = 'square', vol = .18, at = 0) {
  if (!ready()) return;
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
  o.connect(g).connect(out); o.start(t); o.stop(t + d + .02);
}
function hiss(d, freq, vol) {
  if (!ready()) return;
  const t = ac.currentTime, s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter();
  s.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
  s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + d);
}
export const sfx = {
  coin() { tone(880, 890, .07, 'square', .1); tone(1320, 1330, .14, 'square', .1, .06); },
  jump() { tone(240, 520, .14, 'triangle', .25); },
  swing() { hiss(.12, 1800, .35); },
  hit() { tone(200, 70, .12, 'square', .22); hiss(.08, 700, .4); },
  hurt() { tone(420, 110, .3, 'sawtooth', .2); },
  boom() { hiss(.45, 180, 1.2); tone(110, 35, .45, 'sine', .6); },
  buy() { [523, 659, 784, 1046].forEach((f, i) => tone(f, f * 1.01, .14, 'square', .12, i * .07)); },
  no() { tone(160, 120, .2, 'square', .15); },
  flag() { tone(520, 530, .1, 'triangle', .25); tone(780, 790, .2, 'triangle', .25, .1); },
  win() { [523, 523, 523, 659, 784, 659, 784, 1046].forEach((f, i) => tone(f, f * 1.01, .22, 'square', .14, i * .13)); },
  zap() { tone(1400, 180, .16, 'sawtooth', .16); hiss(.12, 3200, .4); },
  boing() { tone(180, 720, .25, 'triangle', .35); },
  roar() { tone(130, 45, .8, 'sawtooth', .4); hiss(.6, 260, .5); }
};
// A tiny looping tune: a tuba-like bass and a plucky melody. The boss has its own faster one.
const TUNES = {
  walk: {bpm: 128, bass: [48, 0, 55, 0, 53, 0, 55, 0, 45, 0, 52, 0, 53, 0, 55, 55], lead: [72, 0, 76, 79, 0, 76, 0, 72, 69, 0, 72, 76, 0, 74, 71, 0]},
  boss: {bpm: 164, bass: [45, 45, 0, 45, 48, 48, 0, 45, 43, 43, 0, 43, 41, 41, 44, 44], lead: [69, 0, 72, 0, 71, 0, 68, 0, 69, 72, 76, 0, 75, 0, 71, 0]}
};
let step = 0, next = 0; const hz = n => 440 * 2 ** ((n - 69) / 12);
export function setTune(name) { if (music !== name) { music = name; step = 0; } }
setInterval(() => {
  if (!ready() || !sound.music || !music) { next = 0; return; }
  if (next < ac.currentTime) next = ac.currentTime + .05;
  const T = TUNES[music], d = 60 / T.bpm / 2;
  while (next < ac.currentTime + .25) {
    const at = next - ac.currentTime, b = T.bass[step % 16], l = T.lead[step % 16];
    if (b) tone(hz(b), hz(b) * .97, d * .9, 'triangle', .2, at);
    if (l && step % 64 >= 16) tone(hz(l), hz(l), d * .7, 'square', .035, at);
    step++; next += d;
  }
}, 80);
