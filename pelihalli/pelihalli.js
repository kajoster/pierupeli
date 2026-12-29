// Lattian hahmot. Koneiden ruuduissa pyörivät videot on kuvattu oikeista peleistä. Pierupelin grafiikka tulee suoraan pelistä (../js/art.js),
// nyrkkeilijät Kick Boxing Pixelin sprites.js:stä (kopio: kickbox-sprites.js).
import * as A from '../js/art.js';
/* global drawFighter, DEFAULT_LOOK */
const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const smooth = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const hero = o => ({face: 1, walk: 0, stride: 0, air: false, swing: 0, skin: '#ffd23c', hat: 'none', outfit: 'none', weapon: '', ...o});
const puffs = (c, x, y, t, n, col, dx, dy, r = 13) => { for (let i = 0; i < n; i++) { const k = (t * 1.3 + i / n) % 1; A.cloud(c, x + dx * k + Math.sin(i * 5) * 7, y + dy * k, r * (.5 + k), col, .9 * (1 - k)); } };

// --- Peli koko ruudulle ---
// Selain poistuu koko ruudusta, kun sivu vaihtuu. Siksi kosketusnäytöllä peli avataan hallin päälle kehykseen.
// Pelit ovat samassa osoitteessa (kajoster.github.io), joten tallennukset ovat samat kuin suoraan avattuna.
let frame = null; const box = $('game'), videos = [...document.querySelectorAll('.cab video')];
const goFull = () => box.requestFullscreen({navigationUI: 'hide'}).catch(() => box.classList.add('bar'));
function openGame(url, name) {
  frame = document.createElement('iframe'); frame.src = url; frame.title = name; frame.allow = 'fullscreen; autoplay; web-share; clipboard-write; screen-wake-lock';
  frame.onload = () => { // pelin oma Pelihalliin-linkki sulkee pelin eikä avaa toista hallia sen sisään
    const w = frame?.contentWindow; if (!w) return;
    if (w.location.pathname === location.pathname) return leave();
    w.focus(); w.document.addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (a && a.origin === location.origin && a.pathname === location.pathname) { e.preventDefault(); leave(); } }, true);
  };
  box.classList.remove('bar'); box.append(frame); box.hidden = false; document.documentElement.classList.add('playing'); videos.forEach(v => v.pause());
  history.pushState({game: true}, ''); goFull();
}
function shut() {
  if (!frame) return;
  frame.remove(); frame = null; box.hidden = true; document.documentElement.classList.remove('playing');
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  if (!calm) videos.forEach(v => v.play().catch(() => {}));
}
const leave = () => { shut(); if (history.state?.game) history.back(); };
if (history.state?.game) history.replaceState(null, '');
addEventListener('popstate', shut); // puhelimen takaisin-nappi
document.addEventListener('fullscreenchange', () => box.classList.toggle('bar', !document.fullscreenElement));
$('leave').onclick = leave; $('full').onclick = () => { goFull(); frame?.contentWindow.focus(); };
for (const a of document.querySelectorAll('.cab')) a.addEventListener('click', e => {
  if (!document.fullscreenEnabled || !matchMedia('(pointer: coarse)').matches || a.origin !== location.origin || e.ctrlKey || e.metaKey || e.shiftKey) return; // tavallinen linkki
  e.preventDefault(); openGame(a.href, a.querySelector('.top').getAttribute('aria-label') || a.querySelector('.top').textContent);
});

// --- Lattialla: nyrkkeilijä lähestyy, pieru puhaltaa sen takaisin ---
const bc = $('boys').getContext('2d'), small = document.createElement('canvas'); small.width = 90; small.height = 72;
const sc = small.getContext('2d');
function boys(t) {
  const c = bc; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 720, 300); c.lineCap = c.lineJoin = 'round'; c.imageSmoothingEnabled = false;
  const u = t % 6, near = smooth(.3, 2, u), blown = smooth(2.6, 3.3, u), back = smooth(4.6, 5.6, u), fart = u > 2.4 && u < 3.6;
  const x = 545 - near * 110 + blown * 175 - back * 65;
  c.fillStyle = '#20306b40'; c.beginPath(); c.ellipse(190, 268, 62, 11, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(x, 268, 62, 11, 0, 0, 7); c.fill();
  sc.clearRect(0, 0, 90, 72);
  const pose = blown > 0 && u < 4.2 ? 'hurt' : u > 1.8 && u < 2.6 ? (Math.floor(u * 6) % 2 ? 'punch' : 'wind') : 'idle', walking = (near > 0 && near < 1) || (back > 0 && back < 1);
  drawFighter(sc, 45, 62, DEFAULT_LOOK, pose, {flip: true, bob: Math.floor(t * 2) % 2, stride: walking ? [0, 4, 0, -4][Math.floor(t * 8) % 4] : 0});
  c.drawImage(small, Math.round(x - 45 * 4), 268 - 62 * 4, 360, 288);
  c.save(); c.translate(190, 268); c.scale(2.3, 2.3); // selkä nyrkkeilijään päin
  A.player(c, hero({x: 0, y: 0, face: -1, air: fart, walk: 0, hat: 'cap'}), t); c.restore();
  if (fart) puffs(c, 225, 205, t, 9, '#a9e07e', 230, -30, 34);
}

for (const v of document.querySelectorAll('video')) if (calm) { v.autoplay = false; v.pause(); }
if (calm) boys(2.7);
else { const loop = ms => { if (!frame) boys(ms / 1000); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }

// --- Asennus sovellukseksi: nappi näkyy vain, kun selain tarjoaa asennusta ---
let offer = null; const install = $('install');
addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; install.hidden = false; });
addEventListener('appinstalled', () => { install.hidden = true; });
install.onclick = () => { install.hidden = true; offer?.prompt(); offer = null; };
