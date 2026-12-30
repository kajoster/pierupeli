import * as D from './data.js';
import * as A from './art.js';
import {makeLevel} from './levels.js';
import {think} from './boss.js';
import {fart, sfx, sound, unlock, sleep, setTune} from './sound.js';
import {net, host, join, leave, broadcast, toHost, toPlayer, toHostFast, toPlayerFast, silence, cleanCode} from './net.js';

const $ = id => document.getElementById(id), rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = a => a[Math.random() * a.length | 0], byId = (list, id) => list.find(q => q.id === id) || list[0];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- saved progress ---------- */
const KEY = 'fart-game-save';
const save = {coins: 0, weapons: ['wood'], pets: ['none'], weapon: 'wood', pet: 'none', skin: 0, hat: 'none', gas: 0, hearts: D.HEART.start, outfits: ['none'], outfit: 'none', tank: 0, abilities: [], ability: '', pods: 0, best: 1, level: 1, wins: 0, sound: true, music: true,
  name: pick(['Toot', 'Stinky', 'Puff', 'Bubble', 'Windy', 'Gassy']) + pick(['Fox', 'Bear', 'Frog', 'Cat', 'Duck', 'Bean'])};
try {
  const o = JSON.parse(localStorage.getItem(KEY)) || {};
  const owned = (list, a) => list.filter(q => q.price === 0 || (Array.isArray(a) && a.includes(q.id))).map(q => q.id);
  save.weapons = owned(D.WEAPONS, o.weapons); save.pets = owned(D.PETS, o.pets); save.outfits = owned(D.OUTFITS, o.outfits);
  if (save.outfits.includes(o.outfit)) save.outfit = o.outfit;
  if (Array.isArray(o.abilities)) save.abilities = D.ABILITIES.filter(q => o.abilities.includes(q.id)).map(q => q.id);
  if (save.abilities.includes(o.ability)) save.ability = o.ability;
  if (o.pods > 0) save.pods = 1;
  if (o.tank > 0) save.tank = Math.min(D.TANK.max, Math.floor(o.tank));
  if (o.level > 1) save.level = Math.min(999, Math.floor(o.level));
  save.best = Math.max(save.level, Math.min(999, Math.floor(o.best) || 1));
  if (save.weapons.includes(o.weapon)) save.weapon = o.weapon;
  if (save.pets.includes(o.pet)) save.pet = o.pet;
  if (D.HATS.includes(o.hat)) save.hat = o.hat;
  if (D.SKINS[o.skin]) save.skin = o.skin;
  if (D.GASES[o.gas]) save.gas = o.gas;
  for (const k of ['coins', 'wins']) if (o[k] >= 0) save[k] = Math.floor(o[k]);
  if (o.hearts >= D.HEART.start && o.hearts <= D.HEART.max) save.hearts = Math.floor(o.hearts);
  if (typeof o.name === 'string' && o.name.trim()) save.name = o.name.slice(0, 12);
  save.sound = o.sound !== false; save.music = o.music !== false;
} catch { /* a fresh start is fine */ }
sound.on = save.sound; sound.music = save.music;
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private mode */ } };

/* ---------- state ---------- */
const G = 1900, JUMP = 725, RUN = 265;
const me = {x: 40, y: 0, vx: 0, vy: 0, face: 1, hp: save.hearts, inv: 0, farts: 2, wait: 0, swing: 0, walk: 0, stride: 0, ground: null, coyote: 0, buffer: 0, dash: 0, flag: 0, safe: {x: 40, y: 0}, pet: {x: 0, y: 0, t: 0}, kills: 0, cool: 0, bubble: 0, giant: 0, rocket: 0};
const players = new Map(); // the other people in this world
let enemies = [], king, shots = [], puffs = [], shocks = [], gases = [], texts = [], pillars = [], beams = [], bolts = [], pull = null, said = null;
let clock = 0; // the world's own time: moving platforms follow it, so they are in the same place for everyone
let lv, coins, chests, terrain, leaving = 0, gear = 1;
const keys = {left: false, right: false, up: false, fart: false, hit: false, power: false};
let playing = false, panel = null, time = 0, zoom = 1, shake = 0, runTime = 0, netClock = 0;
const cam = {x: 420, y: -60};
const isBoss = () => net.mode !== 'guest'; // this device runs the baddies
const profile = () => ({n: save.name, s: save.skin, h: save.hat, w: save.weapon, p: save.pet, g: save.gas, o: save.outfit, a: save.pods});
const suit = () => byId(D.OUTFITS, save.outfit);

function floorUnder(x, y) { return terrain.filter(p => x >= p.x && x <= p.x + p.w && p.y >= y - 8 && !p.per && !p.crumble && !p.blink).sort((a, b) => a.y - b.y)[0]; }
function loadLevel(n) {
  lv = makeLevel(n); leaving = 0; me.reborn = false;
  coins = lv.coins.map(c => ({...c, off: 0})); chests = lv.chests.map(c => ({...c, off: 0, ready: !c.king}));
  terrain = lv.platforms.map((p, i) => ({...p, x0: p.x, y0: p.y, dx: 0, dy: 0, off: 0, shake: 0, art: A.sketchRect(i + 1, p.x, p.y, p.w, p.h, p.solid ? 17 : 12)}));
  enemies = lv.spawns.map(([kind, x, y], i) => {
    const K = D.KINDS[kind], f = floorUnder(x, y), elite = n > 3 && (i * 7 + n * 3) % 9 < Math.min(3, (n - 2) / 3), base = K.hp * lv.hard.foeHp * (elite ? 2 : 1), max = Math.round(base), free = kind === 'fly';
    return {i, kind, x, y, x0: x, y0: y, lo: free ? x - 170 : Math.max(f.x + K.w / 2, x - 170), hi: free ? x + 170 : Math.min(f.x + f.w - K.w / 2, x + 170), face: -1, hp: max, max, base, elite, boss: lv.boss, a: 0, t: rand(.5, 2), flash: 0, dead: 0};
  });
  const max = Math.round(lv.hard.kingHp * (lv.boss.tough || 1));
  king = {boss: lv.boss, x: (lv.arena.lo + lv.arena.hi) / 2, y: lv.arena.y, vx: 0, vy: 0, hp: max, max, lvl: n, face: 1, a: 0, t: 1.5, flash: 0, awake: false, away: 0, last: ''};
  shots = []; shocks = []; gases = []; puffs = []; texts = []; pillars = []; beams = []; bolts = []; pull = said = null;
  for (const p of players.values()) { p.buf = null; p.seen = false; } // nobody has arrived yet
  gear = 1; balance();
}
/* ---------- the game follows the players' weapons ----------
   Stronger weapons than usual on this level: baddies get more health and pay more. Weaker ones: the game goes easier.
   Health grows less than the weapon does, so a better weapon always feels better. */
const strength = p => byId(D.WEAPONS, p.w).dps * (p.a ? D.PODS.boost : 1) + (byId(D.PETS, p.p).dps || 0) * (1 + .15 * (lv.n - 1));
const bonus = () => Math.max(1, gear), prize = q => Math.round(q.n * bonus());
function balance() {
  if (!isBoss()) return;
  const all = [profile(), ...[...players.values()].map(p => p.p)], mean = Math.exp(all.reduce((s, p) => s + Math.log(strength(p)), 0) / all.length); // one very strong friend does not ruin it for the others
  toughen(Math.round(clamp((mean / lv.hard.dps) ** .6, .25, 2.5) * 20) / 20);
  const max = Math.round(lv.hard.kingHp * (lv.boss.tough || 1) * gear * (1 + .4 * (all.length - 1))); if (king.hp > 0) king.hp = Math.max(1, Math.round(king.hp / king.max * max)); king.max = max;
}
function toughen(g) {
  if (g === gear) return; gear = g;
  for (const e of enemies) { const max = Math.max(1, Math.round(e.base * g)); if (e.hp > 0) e.hp = Math.max(1, Math.round(e.hp / e.max * max)); e.max = max; }
}
const doorOpen = () => king.hp <= 0;
function toStart() { Object.assign(me, {x: 40, y: 0, vx: 0, vy: 0, hp: save.hearts, inv: 1, flag: 0, dash: 0, bubble: 0, giant: 0, rocket: 0, safe: {x: 40, y: 0}}); cam.x = 40; cam.y = -60; }

/* ---------- small helpers ---------- */
let toastTimer;
function toast(t, ms = 2200) { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('on'), ms); }
const near = (x, y, r = 750) => Math.abs(x - cam.x) < r && Math.abs(y - cam.y) < r;
function puff(x, y, n, col, size = 14, spread = 90) {
  if (!near(x, y, 900)) return;
  for (let i = 0; i < n && puffs.length < 160; i++) puffs.push({x, y, vx: rand(-spread, spread), vy: rand(-spread, spread * .5), r: size * rand(.6, 1.3), col, t: 0, life: rand(.45, .95)});
}
const title = () => `LEVEL ${lv.n} · ${lv.hard.name}`, big = () => lv.boss.size || 1, bossName = () => lv.boss.name + (lv.n > D.KINGS.length ? ` ${lv.n}` : '');
const pop = (t, x, y, col = '#c935b5') => { if (texts.length < 40) texts.push({t, x: x + rand(-12, 12), y, col, life: .9}); };
function addCoins(n, x, y) { if (n <= 0) return; save.coins += n; pop('+' + n, x, y, '#3f9b3a'); sfx.coin(); store(); }
const overlap = (x, y, w, h, X, Y, W, H) => Math.abs(x - X) < (w + W) / 2 && y > Y - H && y - h < Y;

/* ---------- events shared by everyone in the world ---------- */
function emit(m) { play(m); if (net.mode === 'host') broadcast(m); }
function play(m) {
  if (m.t === 'kill') {
    const e = enemies[m.i]; if (!e) return;
    puff(e.x, e.y - 30, 9, '#a9e07e', 18, 150); if (near(e.x, e.y)) { sfx.hit(); fart(.25, .5); }
    if (playing && Math.hypot(me.x - e.x, me.y - e.y) < 700) {
      addCoins(Math.round((D.KINDS[e.kind].coins * (e.elite ? 2 : 1) + Math.floor((lv.n - 1) / 3)) * bonus()) + (suit().coins || 0), e.x, e.y - 60);
      if (++me.kills % 4 === 0 && me.hp < save.hearts) { me.hp++; pop('+1 heart', me.x, me.y - 90, '#f0304e'); }
    }
  }
  if (m.t === 'bomb') shots.push({x: m.x, y: m.y, vx: m.vx, vy: m.vy, g: 1100, r: m.r || 15, bad: true, life: 4, kind: 'bomb', look: m.look, bite: m.look ? lv.hard.kingBite : 1});
  if (m.t === 'gas') { shots.push({x: m.x, y: m.y, vx: m.vx, vy: m.vy, g: 0, r: m.r === 52 ? 52 : 30, bad: true, life: 3.2, kind: 'gas'}); }
  if (m.t === 'orbs' && Array.isArray(m.v)) { for (const v of m.v.slice(0, 12)) shots.push({x: m.x, y: m.y, vx: v[0], vy: v[1], g: 0, r: m.r, bad: true, kind: 'orb', look: m.look, seek: m.who !== undefined, who: m.who, life: m.who === undefined ? 3.4 : 4.2, bite: m.weak ? 1 : lv.hard.kingBite}); if (near(m.x, m.y)) fart(.15, .8); }
  if (m.t === 'pillars' && Array.isArray(m.x)) { for (const x of m.x.slice(0, 12)) pillars.push({x, y: m.y, look: m.look, warn: .85, life: .55}); }
  if (m.t === 'beam') { beams.push({x: m.x, y: m.y, d: m.d, look: m.look, high: m.high, warn: .95, life: .6}); }
  if (m.t === 'pull') { pull = {x: m.x, life: m.s}; if (near(m.x, lv.arena.y)) toast('FLUSH! Run away!', 1400); sfx.roar(); }
  if (m.t === 'poof') { puff(m.x, m.y, 14, '#d9b8ff', 22, 170); }
  if (m.t === 'boom') { puff(m.x, m.y - 20, 16, '#ff9a3c', 26, 220); if (near(m.x, m.y, 700)) sfx.boom(); if (playing && Math.hypot(me.x - m.x, me.y - 30 - m.y) < 100) hurt(1, m.x); }
  if (m.t === 'stink') { gases.push({x: m.x, y: m.y, r: m.r, life: 1.5, max: 1.5}); if (near(m.x, m.y, 500)) fart(.3, .5); }
  if (m.t === 'slam') { for (const d of [-1, 1]) shocks.push({x: m.x, y: m.y, d}); shake = .4; if (near(m.x, m.y)) sfx.boom(); puff(m.x, m.y, 12, '#f7a8ea', 20, 260); }
  if (m.t === 'bigfart') { if (near(m.x, m.y)) fart(1, 1.4, 'any'); shake = .3; puff(m.x, m.y - 50, 12, '#b6d63f', 30, 260); }
  if (m.t === 'say') { said = {t: m.i === 8 ? 'HA HA HA!' : m.i === 9 ? 'GOAL!' : lv.boss.lines?.[m.i], life: 1.8}; if (near(m.x, m.y)) { if (m.i === 8) sfx.laugh(); if (m.i === 9) sfx.horn(); } }
  if (m.t === 'friend') befriend(m);
  if (m.t === 'wake') { if (inArena(me)) toast(`FINAL BOSS: ${bossName()}!`); sfx.roar(); }
  if (m.t === 'kingdead') {
    king.hp = 0; const c = chests.find(q => q.king); c.ready = true; shake = .8; sfx.boom(); fart(1, 1.5);
    puff(m.x, m.y - 120, 40, '#6cc24a', 30, 420); puff(m.x, m.y - 120, 20, '#ffd23c', 18, 420); shots = shots.filter(s => !s.bad); shocks = []; pillars = []; beams = []; pull = null;
    if (playing && inArena(me)) { toast(m.pal ? 'Edwin is your friend now! Open the chest!' : `YOU BEAT ${bossTitle()}! Open the chest!`, 4000); setTimeout(sfx.win, 500); } else if (playing) toast('The boss is beaten! The chest and the door to the next level are open.', 4000);
  }
  if (m.t === 'soon') toast(`Next level in ${m.s} seconds!`, 3500);
  if (m.t === 'level') goLevel(m.n);
}
function goLevel(n) {
  if (playing) window.tilasto?.(`taso ${n - 1} läpi`);
  const c = chests.find(q => q.king); if (playing && c.ready && !c.off) { save.coins += prize(c); save.wins++; }
  if (net.mode !== 'guest') save.level = n; save.best = Math.max(save.best, n); store();
  loadLevel(n); toStart(); runTime = 0; if (panel === 'win') close();
  if (playing) { toast(`${title()}\n${lv.theme.name}`, 3500); sfx.win(); }
}
const bossTitle = () => lv.boss.id === 'ape' ? 'THE KING' : lv.boss.lines ? lv.boss.name : `THE ${lv.boss.name}`;
// Edwin King can also be won over with a present: new AirPods.
const canGive = () => playing && save.pods && lv.boss.id === 'edwin' && king.hp > 0 && king.awake && Math.abs(me.x - king.x) < 260 && Math.abs(me.y - king.y) < 260;
function give() {
  if (!canGive()) return;
  if (net.mode === 'guest') { if (time > asked) { asked = time + 1; toHost({t: 'gift', l: lv.n}); } } else accept(0);
}
function accept(id) { // only the device that runs the world
  if (lv.boss.id !== 'edwin' || king.hp <= 0) return;
  king.hp = 0; king.a = 0; emit({t: 'friend', id});
}
function befriend(m) {
  if (m.id === net.id || (m.id === 0 && net.mode !== 'guest')) { save.pods = 0; if (!save.pets.includes('edwin')) save.pets.push('edwin'); save.pet = 'edwin'; Object.assign(me.pet, {x: king.x, y: king.y - 60, t: 1}); changed(); }
  for (let i = 0; i < 9; i++) pop('♥', king.x + rand(-70, 70), king.y - rand(40, 190), '#f0304e');
  king.pal = true; play({t: 'kingdead', x: king.x, y: king.y, pal: true});
}
let asked = 0;
function useDoor() {
  if (net.mode === 'guest') { if (time > asked) { asked = time + 2; toHost({t: 'door'}); } }
  else if (leaving <= 0) { if (!players.size) emit({t: 'level', n: lv.n + 1}); else { leaving = 8; emit({t: 'soon', s: 8}); } }
}
const inArena = p => p.y <= lv.arena.y + 20 && p.x > lv.arena.x0 - 30 && p.x < lv.arena.x1 + 30;

const alive = e => e.hp > 0 && !(e.ko > time); // ko: a guest's own knockout, shown before the host confirms it
const EFFECTS = ['ice', 'poison', 'pull', 'push'];
function strike(i, d, fx, at) { // i = -1 is the King
  const o = i < 0 ? king : enemies[i];
  if (!o || !alive(o)) return;
  if (save.pods) d = Math.ceil(d * D.PODS.boost); if (me.giant > 0) d *= 2;
  if (fx === 'push') at = Math.round(me.x);
  pop(String(d), o.x, o.y - (i < 0 ? 170 * big() : 60), fx === 'ice' ? '#2f8fb8' : fx === 'poison' ? '#6f8f12' : undefined); o.flash = .2; sfx.hit();
  if (save.weapon === 'vamp' && fx === 'vamp') { me.sips = (me.sips || 0) + 1; if (me.sips >= 9) { me.sips = 0; if (me.hp < save.hearts) { me.hp++; pop('+1 heart', me.x, me.y - 90, '#f0304e'); } } }
  if (isBoss()) wound(i, d, fx, at); else { toHost({t: 'hit', l: lv.n, i, d, f: fx, x: at}); if (i >= 0 && d >= o.hp) { o.ko = time + .8; puff(o.x, o.y - 30, 5, '#a9e07e', 14); } }
}
function wound(i, d, fx, at) {
  const o = i < 0 ? king : enemies[i]; if (!o || o.hp <= 0) return;
  if (i < 0 && o.a === 10) d *= 2; // laughing at a video: a good moment to hit
  o.hp = Math.max(0, o.hp - d); o.flash = .2;
  if (fx === 'ice') o.ice = i < 0 ? 1.2 : 2; if (fx === 'poison') { o.sick = 3; o.dose = Math.max(o.dose || 0, d); }
  if (fx === 'pull' && i >= 0) o.x += clamp((at - o.x) * .3, -45, 45), o.x = clamp(o.x, o.lo, o.hi);
  if (fx === 'push' && i >= 0) o.x = clamp(o.x + (Math.sign(o.x - at) || 1) * 80, o.lo, o.hi);
  if (i < 0) { if (!o.awake) wakeKing(); if (!o.hp) { o.a = 0; emit({t: 'kingdead', x: Math.round(o.x), y: Math.round(o.y)}); } }
  else if (!o.hp) { o.dead = 22; o.ice = o.sick = 0; emit({t: 'kill', i}); }
}
function ail(o, i, dt) { // poison ticks twice a second, ice melts
  if (o.sick > 0) { o.sick -= dt; o.tick = (o.tick || 0) + dt; if (o.tick > .5) { o.tick = 0; wound(i, o.dose); } }
  if (o.ice > 0) o.ice -= dt;
}
function wakeKing() { king.awake = true; king.t = 1.4; emit({t: 'wake'}); }

/* ---------- baddies, run by the host only ---------- */
function everyone() { const a = playing ? [me] : []; for (const p of players.values()) if (p.seen) a.push(p); return a; }
const lob = (x, y, tx, ty, T) => ({x: Math.round(x), y: Math.round(y), vx: Math.round((tx - x) / T), vy: Math.round((ty - y) / T - 1100 * T / 2)});
function runBaddies(dt) {
  const all = everyone().filter(p => !p.menu);
  for (const e of enemies) {
    if (e.hp <= 0) { if ((e.dead -= dt) <= 0) Object.assign(e, {hp: e.max, x: e.x0, y: e.y0, a: 0, t: 1}); continue; }
    const K = D.KINDS[e.kind]; let p = null, d = 1e9;
    for (const q of all) { const r = Math.abs(q.x - e.x) + Math.abs(q.y - e.y) * 1.5; if (r < d) { d = r; p = q; } }
    ail(e, e.i, dt); if (e.hp <= 0) continue;
    if (d > 1100) continue;
    if (e.ice > 0) { e.a = 6; continue; } if (e.a === 6) { e.a = 0; e.t = .3; }
    const fast = lv.hard.foeSpeed, calmer = lv.hard.foeWait; e.t -= dt; let v = K.v * e.face * fast;
    if (e.kind === 'pahis' || e.kind === 'mini') {
      if (e.a === 0 && d < 260 && e.t <= 0) { e.a = 1; e.t = .55 * calmer; e.face = Math.sign(p.x - e.x) || 1; }
      else if (e.a === 1) { v = 0; if (e.t <= 0) { e.a = 2; e.t = .8; if (e.kind === 'mini') emit({t: 'bomb', ...lob(e.x, e.y - 100, p ? p.x : e.x, p ? p.y - 20 : e.y, .9)}); } }
      else if (e.a === 2) { v = e.face * 290 * Math.min(1.35, fast); if (e.t <= 0) { e.a = 0; e.t = 1.6 * calmer; } }
    } else if (e.kind === 'fly') { // swoops at whoever comes close
      if (d < 420) { e.face = Math.sign(p.x - e.x) || 1; v = Math.abs(p.x - e.x) > 12 ? 115 * fast * e.face : 0; }
      const aim = d < 300 ? clamp(p.y - 20, e.y0 - 90, e.y0 + 105) : e.y0; e.y += clamp(aim - e.y, -75 * dt, 75 * dt) + Math.cos(time * 4 + e.i) * 30 * dt;
    } else if (e.kind === 'plant') {
      if (d < 330 && e.t <= 0) { if (e.a === 0) { e.a = 1; e.t = .6; } else { e.a = 0; e.t = 2.4 * calmer; emit({t: 'stink', x: Math.round(e.x), y: e.y - 26, r: 92}); } }
    } else if (e.kind === 'thrower') {
      if (p && d < 520) e.face = Math.sign(p.x - e.x) || 1;
      if (e.a === 1) v = 0;
      if (d < 520 && e.t <= 0) { if (e.a === 0) { e.a = 1; e.t = .7; } else { e.a = 0; e.t = 1.9 * calmer; emit({t: 'bomb', ...lob(e.x + e.face * 17, e.y - 148, p.x, p.y - 20, .95)}); } }
    }
    else if (e.kind === 'frog') {
      if (e.a === 0 && e.t <= 0 && d < 600) { e.a = 1; e.t = .35; e.face = Math.sign(p.x - e.x) || 1; }
      else if (e.a === 1 && e.t <= 0) { e.a = 3; e.vy = -rand(560, 720); }
      else if (e.a === 3) { v = e.face * 170 * fast; e.y += e.vy * dt; e.vy += G * dt; if (e.y >= e.y0) { e.y = e.y0; e.a = 0; e.t = rand(.5, 1.1) * calmer; } }
    } else if (e.kind === 'hedge') { if (d < 330 && Math.abs(p.y - e.y) < 60) { e.face = Math.sign(p.x - e.x) || 1; v = e.face * 135 * fast; } }
    else if (e.kind === 'boomer') {
      if (e.a === 1) { v = 0; if (e.t <= 0) { emit({t: 'boom', x: Math.round(e.x), y: Math.round(e.y - 25)}); e.hp = 0; e.dead = 14; e.a = 0; continue; } }
      else if (d < 420) { e.face = Math.sign(p.x - e.x) || 1; v = e.face * 150 * fast; if (d < 75) { e.a = 1; e.t = .65; } }
    } else if (e.kind === 'cannon') {
      if (d < 700) e.face = Math.sign(p.x - e.x) || 1; v = 0;
      if (e.a === 0 && d < 620 && e.t <= 0) { e.a = 1; e.t = .6; } else if (e.a === 1 && e.t <= 0) { e.a = 0; e.t = 2 * calmer; emit({t: 'orbs', x: Math.round(e.x + e.face * 46), y: Math.round(e.y - 38), look: 'plunger', r: 14, weak: 1, v: [[Math.round(e.face * 290 * Math.min(1.5, fast)), 0]]}); }
    }
    const nx = clamp(e.x + v * dt, e.lo, e.hi);
    if (nx !== e.x + v * dt && e.a !== 1 && e.kind !== 'fly' || (e.kind === 'fly' && d >= 420 && (nx === e.lo || nx === e.hi))) { e.face = -e.face; if (e.a === 2) { e.a = 0; e.t = 1.2; } }
    e.x = nx;
  }
  runKing(dt, all);
}
function runKing(dt, all) {
  const k = king, fighters = all.filter(inArena), mad = k.hp < k.max / 2;
  if (leaving > 0 && (leaving -= dt) <= 0) { emit({t: 'level', n: lv.n + 1}); return; }
  if (k.hp <= 0) return;
  if (!k.awake) { if (fighters.length) wakeKing(); return; }
  if (fighters.length) k.away = 0; else if ((k.away += dt) > 20) { Object.assign(k, {hp: k.max, awake: false, a: 0, move: null, y: lv.arena.y}); return; }
  ail(k, -1, dt); if (k.hp <= 0) return;
  const p = fighters.sort((a, b) => Math.abs(a.x - k.x) - Math.abs(b.x - k.x))[0];
  think(k, {p, mad, n: lv.n, more: lv.hard.more, combo: lv.hard.combo, quick: lv.hard.kingQuick * (mad ? .75 : 1), arena: lv.arena, floor: lv.arena.y, emit, lob}, k.ice > 0 ? dt * .5 : dt);
}

/* ---------- me ---------- */
const maxFarts = () => 2 + (save.pet === 'cloud' ? 2 : 0) + (suit().farts || 0) + save.tank;
function hurt(n, from) {
  if (me.inv > 0 || panel || !playing || ((me.bubble > 0 || me.giant > 0) && me.y < 480)) return;
  if (save.pet === 'turtle' && me.y < 480 && me.pet.t <= 0) { me.pet.t = 12; me.inv = 1; pop('SHIELD!', me.x, me.y - 90, '#3f9b3a'); sfx.swing(); return; }
  if (me.y < 480 && Math.random() < (suit().armor || 0)) { me.inv = .8; pop('BLOCKED!', me.x, me.y - 90, '#59627f'); sfx.swing(); return; }
  me.hp -= n; me.inv = 1.3; shake = .2; sfx.hurt(); puff(me.x, me.y - 35, 5, '#ff9db0', 10);
  if (from !== undefined) { me.vx = (Math.sign(me.x - from) || 1) * 330 * (inArena(me) && lv.boss.might || 1); me.vy = -330; me.ground = null; me.dash = 0; }
  if (me.hp <= 0 && save.pet === 'phoenix' && !me.reborn) { me.reborn = true; Object.assign(me, {hp: save.hearts, inv: 3}); toast('The Phoenix brought you back!', 2500); puff(me.x, me.y - 30, 22, '#ff9a3c', 20, 230); sfx.win(); if (me.y < 480) return; }
  if (me.hp <= 0) { const f = lv.flags[me.flag]; toast('Out of hearts! Back to the flag.'); Object.assign(me, {x: f.x + (f.arena ? 0 : 20), y: f.y, vx: 0, vy: 0, hp: save.hearts, inv: 2.5, safe: {x: f.x, y: f.y}}); }
}
function doFart() {
  if (me.farts <= 0) { return; }
  me.farts--; const size = rand(.2, .75), x = me.x - me.face * 12, y = me.y - 22;
  if (me.ground) { me.dash = .28; me.vx = me.face * 560; } else { me.vy = -650; }
  showFart(x, y, D.GASES[save.gas], size); tell({k: 'fart', x: Math.round(x), y: Math.round(y)});
  for (const e of enemies) if (alive(e) && Math.hypot(e.x - x, e.y - 25 - y) < 85) strike(e.i, 1);
  if (king.hp > 0 && overlap(x, y + 50, 90, 110, king.x, king.y, 110 * big(), 230 * big())) strike(-1, 1);
}
function showFart(x, y, col, size = .4) { puff(x, y, 7, col, 17, 95); if (near(x, y, 700)) fart(size); }
function fire(w, x, y, face, col, mine, by) { // the same bullets for me and for the players I see
  if (w.id === 'tornado') { shots.push({x, y, vx: face * 250, vy: 0, g: 0, r: 46, dmg: w.dmg, blast: 0, pierce: true, fx: 'push', again: .4, look: 'tornado', hit: new Set(), life: 2.6, mine, col}); return; }
  if (w.poop) { shots.push({x, y, vx: face * w.shot, vy: -170, g: 1100, r: 15, dmg: w.dmg, blast: 0, pierce: true, trap: true, stay: w.poop, again: .5, look: 'sisu', hit: new Set(), life: 4, mine, by, col: '#b07a3f'}); return; }
  if (w.mine && mine) { const old = shots.filter(s => s.mine && s.look === 'mine'); if (old.length > 5) old[0].life = 0; }
  for (let i = 0; i < (w.n || 1); i++) shots.push({x, y, vx: face * w.shot, vy: w.slide ? 0 : w.bounce ? -200 - i * 160 : w.mine ? -260 : w.blast ? -90 : (i - ((w.n || 1) - 1) / 2) * 130, g: w.mine || w.bounce || w.slide ? 1100 : w.blast ? 330 : 0, r: w.id === 'duck' ? 18 : w.id === 'breath' ? 20 : w.id === 'galaxy' || w.id === 'ruusa' ? 14 : ['ice', 'mine', 'boom'].includes(w.id) ? 15 : w.id === 'spray' ? 17 : w.id === 'hole' ? 22 : w.id === 'mega' ? 27 : w.id === 'rainbow' ? 26 : w.blast ? 17 : 9, dmg: w.sdmg || w.dmg, blast: w.blast || 0,
    pierce: w.pierce || w.hole, fx: w.fx, seek: w.seek, bounce: w.bounce || w.slide, slide: w.slide, turn: w.turn, split: w.split, back: w.back, hole: w.hole, trap: w.mine, age: 0, by, look: w.id, hit: new Set(), life: w.life || 1.3, mine, col});
}
function attack() {
  const w = byId(D.WEAPONS, save.weapon); me.wait = w.wait; me.swing = 1;
  if (w.chain) { lightning(w); return; }
  if (w.storm) { storm(w); return; }
  if (w.shot) {
    const x = Math.round(me.x + me.face * 48), y = Math.round(me.y - 44);
    fire(w, x, y, me.face, D.GASES[save.gas], true); if (w.id === 'duck') sfx.quack(); else if (w.id === 'ruusa') sfx.glitter(); else fart(w.blast ? .7 : .08, w.wait < .2 ? .35 : .8, w.blast ? 'any' : 'short'); if (w.blast) me.vx -= me.face * (w.mine ? 0 : 160);
    tell({k: 'shot', x, y, f: me.face}); if (!w.reach) return;
  }
  sfx.swing(); tell({k: 'sw'});
  if (w.round) me.spin = 1;
  const x = w.round ? me.x : me.x + me.face * w.reach / 2, y = me.y + 12, W = w.round ? w.reach * 2 : w.reach + 14, H = 100;
  for (const e of enemies) { const K = D.KINDS[e.kind]; if (alive(e) && overlap(x, y, W, H, e.x, e.y, K.w, K.h)) strike(e.i, w.dmg, w.vamp ? 'vamp' : w.fx); }
  if (king.hp > 0 && king.a !== 8 && overlap(x, y, W, H, king.x, king.y, 110 * big(), 230 * big())) strike(-1, w.dmg, w.vamp ? 'vamp' : w.fx);
  for (const s of shots) if (s.bad && s.kind !== 'gas' && overlap(x, y, W + 20, H + 20, s.x, s.y + s.r, s.r * 2, s.r * 2)) { s.life = 0; puff(s.x, s.y, 5, '#6cc24a'); pop('BONK!', s.x, s.y); }
}
// Everything that can be hit, nearest first
function targets(x, y) {
  const a = enemies.filter(alive).map(e => ({i: e.i, x: e.x, y: e.y - D.KINDS[e.kind].h / 2})); if (king.hp > 0 && king.a !== 8) a.push({i: -1, x: king.x, y: king.y - 100 * big()});
  for (const q of a) q.d = Math.max(0, Math.hypot(q.x - x, q.y - y) - (q.i < 0 ? 60 : 0)); return a.sort((p, q) => p.d - q.d);
}
function lightning(w) {
  const pts = [[Math.round(me.x + me.face * 70), Math.round(me.y - 50)]], used = new Set(); let reach = 340;
  for (let i = 0; i < w.chain; i++) {
    const [x, y] = pts[pts.length - 1], f = targets(x, y).find(q => q.d < reach && !used.has(q.i) && (i || (q.x - me.x) * me.face > -30)); if (!f) break;
    used.add(f.i); pts.push([Math.round(f.x), Math.round(f.y)]); strike(f.i, w.dmg); reach = 230;
  }
  if (pts.length === 1) pts.push([pts[0][0] + me.face * 120, pts[0][1] + 10]);
  bolts.push({pts, life: .22}); sfx.zap(); tell({k: 'bolt', p: pts});
}
function storm(w) { // out of the sky, onto the closest ones
  const hit = targets(me.x, me.y - 40).filter(q => q.d < 420 && (q.i >= 0 || king.awake || q.d < 200)).slice(0, w.storm); let n = 0;
  for (const f of hit) { const pts = [[Math.round(f.x), Math.round(f.y - 330)], [Math.round(f.x), Math.round(f.y)]]; strike(f.i, w.dmg); bolts.push({pts, life: .25, cloud: true}); if (n++ < 3) tell({k: 'bolt', p: pts}); }
  if (!hit.length) { const x = Math.round(me.x + me.face * 110), pts = [[x, Math.round(me.y - 330)], [x, Math.round(me.y)]]; bolts.push({pts, life: .25, cloud: true}); tell({k: 'bolt', p: pts}); }
  sfx.zap();
}
/* ---------- abilities: the POWER button ---------- */
function usePower() {
  if (canGive()) { give(); return; }
  const q = D.ABILITIES.find(z => z.id === save.ability); if (!q) { toast('Buy a POWER from the shop!'); return; }
  if (me.cool > 0) { sfx.no(); return; }
  me.cool = q.wait; const x = Math.round(me.x), y = Math.round(me.y - 35);
  if (q.id === 'rocket') { me.rocket = .75; me.ground = null; me.farts = maxFarts(); }
  if (q.id === 'bubble') me.bubble = q.time;
  if (q.id === 'giant') me.giant = q.time;
  if (q.id === 'freeze') for (const f of targets(x, y)) if (f.d < 420) strike(f.i, 5, 'ice');
  if (q.id === 'blast') { for (const f of targets(x, y)) if (f.d < 300) strike(f.i, Math.round(q.dmg + byId(D.WEAPONS, save.weapon).dps * 2.5), 'push'); for (const s of shots) if (s.bad && Math.hypot(s.x - x, s.y - y) < 320) s.life = 0; }
  showPower(q.id, x, y, me.face, D.GASES[save.gas], true); tell({k: 'pow', a: q.id, x, y, f: me.face});
}
function showPower(id, x, y, face, col, mine, who = me) {
  if (id === 'tornado') fire({id, dmg: Math.round(8 + byId(D.WEAPONS, save.weapon).dps * .35)}, x + face * 50, y, face, col, mine);
  if (id === 'freeze') { puff(x, y, 30, '#c9f1ff', 30, 420); if (near(x, y)) sfx.freeze(); return; }
  if (id === 'blast') { puff(x, y, 40, col, 44, 480); shake = .5; if (near(x, y)) sfx.boom(); }
  if (id === 'bubble' || id === 'giant') who[id] = D.ABILITIES.find(q => q.id === id).time;
  if (near(x, y)) fart(id === 'blast' ? 1 : .6, id === 'blast' ? 1.5 : 1, 'any');
}
const tell = m => { m.t = 'fx'; if (net.mode === 'host') broadcast({...m, id: 0}); else if (net.mode === 'guest') toHost(m); };

function runMe(dt) {
  const go = panel ? 0 : (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  me.inv -= dt; me.wait -= dt; me.swing = Math.max(0, me.swing - dt * 4.5); me.buffer -= dt; me.coyote -= dt; me.dash -= dt; me.cool -= dt; me.bubble -= dt; me.giant -= dt; me.spin = Math.max(0, (me.spin || 0) - dt * 3.2);
  if (go) me.face = go;
  if (go && go * me.vx < 0) me.dash = 0; // turning always wins over a fart dash
  if (me.dash <= 0) { const grip = me.ground ? 14 : 7; me.vx += (go * RUN * (suit().speed || 1) - me.vx) * Math.min(1, grip * dt); }
  if (me.buffer > 0 && me.coyote > 0) { me.vy = -JUMP * (suit().jump || 1); me.buffer = me.coyote = 0; me.ground = null; sfx.jump(); }
  if (keys.hit && me.wait <= 0 && !panel) attack();
  for (const v of lv.vents) if (Math.abs(me.x - v.x) < 36 && me.y <= v.y + 2 && me.y > v.y - 330) { me.vy = Math.max(-540, me.vy - 4600 * dt); me.ground = null; }

  if (me.rocket > 0) { me.rocket -= dt; me.vy = -760; me.ground = null; if (Math.random() < dt * 40) puff(me.x, me.y - 12, 2, D.GASES[save.gas], 15, 60); }
  // sideways, with solid walls
  const HW = 15, H = 72, on = me.ground; if (on?.per) me.y += on.dy;
  let nx = me.x + me.vx * dt + (on?.per ? on.dx : 0);
  if (pull && inArena(me)) nx += Math.sign(pull.x - me.x) * 165 * dt;
  for (const p of terrain) if (p.solid && me.y > p.y + 6 && me.y - H < p.y + p.h) {
    if (me.x + HW <= p.x + 1 && nx + HW > p.x) { nx = p.x - HW; me.vx = 0; }
    if (me.x - HW >= p.x + p.w - 1 && nx - HW < p.x + p.w) { nx = p.x + p.w + HW; me.vx = 0; }
  }
  me.x = nx;
  const oy = me.y; me.y += me.vy * dt + G * dt * dt / 2; me.vy = Math.min(1000, me.vy + G * dt); me.ground = null;
  if (me.vy >= 0) for (const p of terrain) if (!p.off && oy <= p.y + 6 + Math.abs(p.dy) && me.y >= p.y && me.x > p.x - HW + 3 && me.x < p.x + p.w + HW - 3) {
    me.y = p.y; me.vy = 0; me.ground = p; me.coyote = .1; me.farts = maxFarts();
    if (p.crumble && !p.shake) p.shake = .001;
    if (!p.per && !p.crumble && !p.blink && me.x > p.x + 14 && me.x < p.x + p.w - 14 && !lv.spikes.some(q => q.y === p.y && me.x > q.x - 30 && me.x < q.x + q.w + 30)) me.safe = {x: me.x, y: p.y};
    break;
  }
  for (const q of lv.pads) if (me.vy >= 0 && Math.abs(me.x - q.x) < 32 && me.y > q.y - 32 && me.y <= q.y + 2) { me.vy = -1060; me.ground = null; me.coyote = 0; me.farts = maxFarts(); q.hit = time; sfx.boing(); }
  for (const q of lv.spikes) if (me.x > q.x - 6 && me.x < q.x + q.w + 6 && me.y > q.y - 20 && me.y < q.y + 8) hurt(1, q.x + q.w / 2);
  if (me.y > 480) { const s = me.safe; me.inv = 0; if (save.pet === 'ghost') pop('Saved!', s.x, s.y - 90, '#6a4bd0'); else hurt(1); if (me.hp > 0 && me.y > 480) Object.assign(me, {x: s.x, y: s.y, vx: 0, vy: 0, inv: 1.6}); }
  me.stride += ((me.ground ? Math.min(1, Math.abs(me.vx) / RUN) : 0) - me.stride) * Math.min(1, dt * 12); me.walk += dt * 13;

  for (const e of enemies) {
    if (!alive(e) || e.a === 6) continue; const K = D.KINDS[e.kind];
    if (!overlap(me.x, me.y, 24, 66, e.x, e.y, K.w * .8, K.h * .9)) continue;
    if (me.vy > 60 && oy < e.y - K.h * .55 && e.kind !== 'plant' && !K.spiky) { me.vy = -520; strike(e.i, Math.max(1, Math.round(byId(D.WEAPONS, save.weapon).dmg / 2))); me.inv = Math.max(me.inv, .25); me.farts = maxFarts(); } else hurt(1, e.x);
  }
  if (king.hp > 0 && king.awake && ![0, 8, 9].includes(king.a) && overlap(me.x, me.y, 24, 66, king.x, king.y, 84 * big(), 215 * big())) hurt(lv.hard.kingBite, king.x);
  for (const c of coins) {
    if (c.off > time) continue;
    const d = Math.hypot(c.x - me.x, c.y - (me.y - 32));
    if (d < 40 || (['bug', 'fiinu'].includes(save.pet) && d < 190)) { c.off = time + 60; addCoins(1, c.x, c.y - 12); }
  }
  for (const c of chests) if (c.ready && c.off <= time && Math.hypot(c.x - me.x, c.y - me.y) < 58) {
    if (c.king && c.off) continue; c.off = c.king ? 1e9 : time + 180; puff(c.x, c.y - 45, 14, '#58c13f', 11, 200); addCoins(prize(c), c.x, c.y - 80);
    if (c.king) { save.wins++; store(); if (net.mode === 'solo') { const n = lv.n; setTimeout(() => { if (lv.n === n) showWin(prize(c)); }, 1300); } else toast(`${prize(c)} Fart Coins and the crown are yours!`, 4000); } else toast(`${prize(c)} Fart Coins!`);
  }
  lv.flags.forEach((f, i) => { if (i > me.flag && Math.abs(f.x - me.x) < 34 && Math.abs(f.y - me.y) < 70) { me.flag = i; me.hp = save.hearts; sfx.flag(); toast('Flag reached! Hearts full.', 1500); } });
  if (doorOpen() && Math.abs(me.x - lv.door.x) < 24 && Math.abs(me.y - lv.door.y) < 40 && !panel) useDoor();
  runPet(dt); runTime += dt;
}
let claws = [];
const grown = d => Math.round(d * (1 + .15 * (lv.n - 1))); // pets grow stronger with the levels
function runPet(dt) {
  const q = me.pet, to = q.goal?.life > 0 ? q.goal : {x: me.x - me.face * 42, y: me.y - 62}, k = Math.min(1, dt * (to.life ? 16 : 6));
  q.x += (to.x - q.x) * k; q.y += (to.y - q.y) * k; q.t -= dt; if (q.goal) q.goal.life -= dt;
  if (save.pet === 'hamster' && !panel && me.ground) { // only when you really go somewhere new
    const far = Math.max(q.far ?? me.x, me.x); q.dug = (q.dug || 0) + Math.min(20, far - (q.far ?? me.x)); q.far = far; if (q.lv !== lv.n) { q.lv = lv.n; q.far = me.x; }
    if (q.dug > 420) { q.dug = 0; addCoins(1 + Math.floor(lv.n / 3), q.x, q.y - 20); }
  }
  if (q.t > 0 || panel) return;
  if (save.pet === 'unicorn') { q.t = 10; if (me.hp < save.hearts) { me.hp++; pop('+1 heart', me.x, me.y - 90, '#f0304e'); sfx.flag(); } return; }
  if (save.pet === 'fiinu' && time > (q.purr || 0)) { q.purr = time + 9; if (me.hp < save.hearts) { me.hp++; pop('PURR +1', me.x, me.y - 90, '#f0304e'); sfx.flag(); } }
  const foes = targets(q.x, q.y).filter(z => z.i >= 0 || king.awake), f = foes[0]; if (!f) return;
  if (save.pet === 'fiinu' && f.d < 340) { // jumps on the closest baddie: scratch, scratch, bite
    q.n = (q.n || 0) + 1; const bite = q.n % 3 === 0; q.t = bite ? 1.1 : .55; q.goal = {x: f.x, y: f.y, life: .4}; strike(f.i, grown(bite ? 55 : 22));
    pop(bite ? 'CHOMP!' : 'SCRATCH!', f.x, f.y - 50, '#a8431f'); claws.push({x: f.x, y: f.y, bite, life: .3}); sfx.meow(bite);
  }
  if (save.pet === 'edwin' && f.d < 260) { q.t = .9; q.goal = {x: f.x - Math.sign(f.x - q.x) * 30, y: f.y, life: .35}; strike(f.i, grown(26), 'push'); pop('POW!', f.x, f.y - 50, '#2f8a2f'); shake = Math.max(shake, .12); sfx.hit(); }
  if (save.pet === 'puppy' && f.d < 240) { q.t = 1.5; q.goal = {x: f.x, y: f.y, life: .35}; strike(f.i, grown(3)); pop('NIP!', f.x, f.y - 50, '#8a5a2b'); sfx.woof(); }
  if (save.pet === 'penguin' && f.d < 260) { q.t = 3.5; puff(q.x, q.y, 14, '#c9f1ff', 16, 260); sfx.swing(); foes.filter(z => z.d < 280).slice(0, 6).forEach(z => strike(z.i, grown(6), 'ice')); }
  if (save.pet === 'skunk' && f.d < 130) { q.t = 1.6; showFart(q.x, q.y, '#c9b929', .2); tell({k: 'fart', x: Math.round(q.x), y: Math.round(q.y)}); foes.filter(z => z.d < 150).forEach(z => strike(z.i, grown(2))); }
  if (save.pet === 'minik' && f.d < 430) { q.t = 1.5; const T = clamp(f.d / 480, .3, .9); shots.push({x: q.x, y: q.y - 10, vx: (f.x - q.x) / T, vy: (f.y - q.y + 10) / T - 450 * T, g: 900, r: 13, dmg: grown(12), blast: 85, life: 1.6, mine: true, hit: new Set(), col: '#c935b5'}); fart(.3, .5); }
  if (save.pet === 'dragon' && f.d < 400) { q.t = 1.1; const k = 480 / Math.max(1, Math.hypot(f.x - q.x, f.y - q.y)); shots.push({x: q.x, y: q.y, vx: (f.x - q.x) * k, vy: (f.y - q.y) * k, g: 0, r: 8, dmg: grown(5), blast: 0, life: 1, mine: true, hit: new Set(), col: '#6cc24a'}); fart(.05, .4); }
}

/* ---------- moving, crumbling and blinking platforms ---------- */
const blinkPhase = p => ((clock + p.ph) % p.blink + p.blink) % p.blink; // solid for the first 2.4 seconds
function runTerrain(dt) {
  clock += dt;
  for (const p of terrain) {
    if (p.per) { const a = clock * Math.PI * 2 / p.per + p.ph, x = p.x0 + Math.sin(a) * p.mx, y = p.y0 + Math.sin(a) * p.my; p.dx = x - p.x; p.dy = y - p.y; p.x = x; p.y = y; }
    if (p.blink) p.off = blinkPhase(p) > 2.4 ? 1 : 0;
    if (p.crumble && p.shake) { p.shake += dt; p.off = p.shake > .75 ? 1 : 0; if (p.shake > 3.2) p.shake = p.off = 0; }
  }
}

/* ---------- things that fly ---------- */
function steer(s, dt) { // homing bullets, boomerangs and black holes
  s.age = (s.age || 0) + dt;
  if (s.bad) { // follows one player, but slowly enough to dodge
    const p = s.who === net.id ? me : players.get(s.who); if (!p) return; const v = Math.min(300, 190 + lv.n * 6), a = Math.atan2(p.y - 35 - s.y, p.x - s.x), k = Math.min(1, dt * 1.7);
    s.vx += (Math.cos(a) * v - s.vx) * k; s.vy += (Math.sin(a) * v - s.vy) * k;
  } else if (s.back) {
    if (s.age > (s.turn || .5) && !s.home) { s.home = true; s.hit.clear(); }
    if (s.home) { const p = s.by === undefined ? me : players.get(s.by); if (!p) { s.life = 0; return; } const d = Math.hypot(p.x - s.x, p.y - 40 - s.y); if (d < 32) { s.life = 0; return; } s.vx = (p.x - s.x) / d * 620; s.vy = (p.y - 40 - s.y) / d * 620; }
  } else if (s.hole) {
    if (s.age > .55) { s.vx = 0; s.vy = 0; } s.tick = (s.tick || 0) + dt;
    if (s.mine && s.tick > .25) { s.tick = 0; for (const f of targets(s.x, s.y)) if (f.d < 170) strike(f.i, Math.round(s.dmg / 2), 'pull', Math.round(s.x)); }
  } else { const f = targets(s.x, s.y)[0]; if (f && f.d < 480) { const a = Math.atan2(f.y - s.y, f.x - s.x), k = Math.min(1, dt * 7); s.vx += (Math.cos(a) * 500 - s.vx) * k; s.vy += (Math.sin(a) * 500 - s.vy) * k; } }
}
function runThings(dt) {
  const born = []; for (const q of claws) q.life -= dt; claws = claws.filter(q => q.life > 0); if (said && (said.life -= dt) <= 0) said = null;
  for (const s of shots) {
    const oy = s.y; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += s.g * dt; s.life -= dt; if (s.seek || s.back || s.hole) steer(s, dt);
    if (s.bad) {
      if (s.life > 0 && playing && Math.hypot(s.x - me.x, s.y - clamp(s.y, me.y - 62, me.y - 6)) < s.r + 13 && me.inv <= 0 && !panel) { hurt(s.bite || 1, s.x); if (s.kind !== 'gas') s.life = 0; }
      if (s.kind === 'orb' && terrain.some(p => p.solid && s.x > p.x && s.x < p.x + p.w && s.y > p.y + 4 && s.y < p.y + p.h)) { s.life = 0; puff(s.x, s.y, 3, '#dfe4f0', 9); }
      if (s.kind === 'bomb' && s.vy > 0) for (const p of terrain) if (!p.off && s.x > p.x && s.x < p.x + p.w && oy + s.r <= p.y + 8 && s.y + s.r >= p.y) { s.life = 0; gases.push({x: s.x, y: p.y - 16, r: s.r * 2.6, life: 1, max: 1}); if (near(s.x, p.y, 500)) fart(.25, .6); break; }
    } else {
      let bang = s.life <= 0; if (s.again && (s.tick = (s.tick || 0) + dt) > s.again) { s.tick = 0; s.hit.clear(); }
      if (s.bounce && s.vy > 0) for (const p of terrain) if (!p.off && s.x > p.x && s.x < p.x + p.w && oy + 14 <= p.y + 8 && s.y + 14 >= p.y) { s.y = p.y - 14; if (s.slide) s.vy = 0; else { s.vy = -430; s.hit.clear(); } break; }
      if (s.trap) { if (s.vy > 0 && !s.set) for (const p of terrain) if (s.x > p.x && s.x < p.x + p.w && oy + 12 <= p.y + 8 && s.y + 12 >= p.y) { s.y = p.y - 12; s.vx = s.vy = s.g = 0; s.set = true; if (s.stay) { s.life = s.stay; if (near(s.x, s.y, 500)) fart(.1, .5, 'wet'); } break; } }
      else if (!s.back && !s.hole && terrain.some(p => p.solid && s.x > p.x && s.x < p.x + p.w && s.y > p.y && s.y < p.y + p.h)) bang = true;
      if (s.mine && s.life > 0 && !s.hole) {
        const e = enemies.find(q => { const K = D.KINDS[q.kind]; return alive(q) && !s.hit.has(q.i) && overlap(s.x, s.y + s.r, s.r * 2, s.r * 2, q.x, q.y, K.w, K.h); });
        const k = king.hp > 0 && king.a !== 8 && !s.hit.has(-1) && overlap(s.x, s.y + s.r, s.r * 2, s.r * 2, king.x, king.y, 110 * big(), 235 * big());
        if (e || k) { const i = e ? e.i : -1; if (!s.pierce) bang = true; s.hit.add(i); if (s.stay) s.vx = 0; // drops right at the baddie's feet
          if (!s.blast) strike(i, s.dmg, s.fx); }
      }
      if (bang) {
        s.life = 0; puff(s.x, s.y, s.blast ? 16 : 4, s.col, s.blast ? 28 * s.blast / 95 : 10, s.blast ? 210 * s.blast / 95 : 80);
        if (s.split) for (let i = 0; i < s.split; i++) born.push({x: s.x, y: s.y - 12, vx: (i - (s.split - 1) / 2) * 130, vy: -420, g: 1100, r: 10, dmg: Math.round(s.dmg / 2), blast: 70, hit: new Set(), life: .75, mine: s.mine, col: s.col, look: 'bean'});
        if (s.blast) { if (near(s.x, s.y, 600)) sfx.boom(); shake = Math.max(shake, .15); if (s.mine) { for (const q of enemies) if (alive(q) && Math.hypot(q.x - s.x, q.y - 30 - s.y) < s.blast + 20) strike(q.i, s.dmg); if (king.hp > 0 && overlap(s.x, s.y + 60, s.blast * 1.5, 120, king.x, king.y, 110 * big(), 235 * big())) strike(-1, s.dmg); } }
      }
    }
  }
  shots.push(...born); shots = shots.filter(s => s.life > 0);
  for (const q of pillars) { if (q.warn > 0) { q.warn -= dt; if (q.warn <= 0 && near(q.x, q.y)) sfx.boom(); } else { q.life -= dt; if (playing && Math.abs(q.x - me.x) < 34 && me.y > q.y - 400 && me.y < q.y + 20) hurt(lv.hard.kingBite, q.x); } }
  pillars = pillars.filter(q => q.life > 0);
  for (const q of beams) { if (q.warn > 0) { q.warn -= dt; if (q.warn <= 0 && near(q.x, q.y)) sfx.zap(); } else { q.life -= dt; if (playing && (me.x - q.x) * q.d > 0 && me.y > q.y - 14 && me.y - 62 < q.y + 14 && inArena(me)) hurt(lv.hard.kingBite, me.x - q.d); } }
  beams = beams.filter(q => q.life > 0);
  for (const q of bolts) q.life -= dt; bolts = bolts.filter(q => q.life > 0);
  if (pull && (pull.life -= dt) <= 0) pull = null;
  for (const g of gases) { g.life -= dt; if (playing && g.life > .25 && !(suit().dry && g.r < 45) && Math.hypot(g.x - me.x, g.y - me.y + 30) < g.r * .8 + 10) hurt(1, g.x); }
  gases = gases.filter(g => g.life > 0);
  for (const s of shocks) { s.x += s.d * (370 + 8 * Math.min(12, lv.n)) * dt; if (playing && Math.abs(s.x - me.x) < 26 && me.y > s.y - 34 && me.y < s.y + 20) hurt(lv.hard.kingBite, s.x); }
  shocks = shocks.filter(s => s.x > lv.arena.x0 && s.x < lv.arena.x1);
  for (const p of puffs) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 2; p.vy = p.vy * (1 - dt * 2) - 22 * dt; }
  puffs = puffs.filter(p => p.t < p.life);
  for (const t of texts) { t.life -= dt; t.y -= 55 * dt; } texts = texts.filter(t => t.life > 0);
  for (const e of enemies) e.flash -= dt; king.flash -= dt;
  for (const p of players.values()) {
    p.bubble -= dt; p.giant -= dt; p.spin = Math.max(0, p.spin - dt * 3.2);
    p.swing = Math.max(0, p.swing - dt * 4.5); p.hurt = Math.max(0, p.hurt - dt); const k = Math.min(1, dt * 14), was = p.x; glide(p, isBoss() ? p.clock : hostClock);
    p.stride += ((p.air ? 0 : Math.min(1, Math.abs(p.x - was) / dt / RUN)) - p.stride) * k; p.walk += dt * 13;
    p.px += (p.x - p.face * 42 - p.px) * Math.min(1, dt * 6); p.py += (p.y - 62 - p.py) * Math.min(1, dt * 6);
  }
  if (!isBoss()) { for (const e of enemies) glide(e, hostClock); glide(king, hostClock); }
}

/* ---------- smooth movement for everything that comes over the net ----------
   Packets arrive unevenly. Each one carries the sender's time, and we show the others a fraction of a second
   in the past, sliding between known positions. The delay grows only when the connection is shaky.
   Your own character never waits for the net. */
const newClock = () => ({off: null, jitter: 10, delay: 100});
let hostClock = newClock();
function hear(clock, t) {
  const d = performance.now() - t;
  if (clock.off === null || Math.abs(d - clock.off) > 3000) clock.off = d; else clock.off += d < clock.off ? d - clock.off : (d - clock.off) * .01;
  clock.jitter += (d - clock.off - clock.jitter) * .08;
  clock.delay += (clamp(65 + clock.jitter * 1.8, 80, 320) - clock.delay) * .06;
}
function track(o, t, x, y) {
  const b = o.buf || (o.buf = []), z = b[b.length - 1];
  if (z && t <= z.t) return false; // late or doubled packet
  if (z && (t - z.t > 600 || Math.abs(x - z.x) + Math.abs(y - z.y) > 420)) b.length = 0; // respawned or long gone: jump there
  b.push({t, x, y}); if (b.length > 14) b.shift(); return true;
}
function glide(o, clock) {
  const b = o.buf; if (!b?.length || clock.off === null) return;
  const t = performance.now() - clock.off - clock.delay, z = b[b.length - 1]; let i = b.length - 1;
  if (t >= z.t) { // nothing newer yet: carry on the same way for a moment
    const a = b[b.length - 2], k = a ? Math.min(t - z.t, 120) / (z.t - a.t) : 0;
    o.x = z.x + (a ? (z.x - a.x) * k : 0); o.y = z.y + (a ? clamp((z.y - a.y) * k, -40, 40) : 0); return;
  }
  while (i > 0 && b[i - 1].t > t) i--;
  if (!i) { o.x = b[0].x; o.y = b[0].y; return; }
  const a = b[i - 1], c = b[i], k = (t - a.t) / (c.t - a.t); o.x = a.x + (c.x - a.x) * k; o.y = a.y + (c.y - a.y) * k;
}

/* ---------- multiplayer messages ---------- */
const num = (v, a, b, d = 0) => typeof v === 'number' && isFinite(v) ? clamp(v, a, b) : d;
function tidyProfile(p) {
  p = p && typeof p === 'object' ? p : {};
  return {n: String(p.n || 'Player').replace(/[^\p{L}\p{N} _.!-]/gu, '').slice(0, 12) || 'Player', s: num(p.s, 0, D.SKINS.length - 1) | 0, g: num(p.g, 0, D.GASES.length - 1) | 0,
    h: D.HATS.includes(p.h) ? p.h : 'none', w: byId(D.WEAPONS, p.w).id, p: byId(D.PETS, p.p).id, o: byId(D.OUTFITS, p.o).id, a: p.a ? 1 : 0};
}
function addPlayer(id, p) { players.set(id, {id, p: tidyProfile(p), x: 40, y: 0, clock: newClock(), full: 0, face: 1, air: false, menu: false, hurt: 0, hp: 5, swing: 0, walk: 0, stride: 0, px: 40, py: -60, seen: false, hits: 12, bubble: 0, giant: 0, spin: 0}); }
function setPlayer(p, a, t) {
  if (!p || !Array.isArray(a) || !track(p, t, num(a[0], -400, 30000), num(a[1], -3000, 900))) return;
  p.face = a[2] < 0 ? -1 : 1; const f = num(a[3], 0, 7) | 0; p.air = !!(f & 1); if (f & 2) p.hurt = .15; p.menu = !!(f & 4); p.hp = num(a[4], 0, 10);
  if (!p.seen) { p.x = p.buf[0].x; p.y = p.buf[0].y; p.seen = true; }
}
const mine = () => [Math.round(me.x), Math.round(me.y), me.face, (me.ground ? 0 : 1) | (me.inv > 0 ? 2 : 0) | (panel ? 4 : 0), me.hp];
function showFx(id, m) {
  const p = players.get(id); if (!p) return; const x = num(m.x, -400, 30000), y = num(m.y, -3000, 900), col = D.GASES[p.p.g];
  if (m.k === 'fart') showFart(x, y, col);
  if (m.k === 'sw') { p.swing = 1; if (byId(D.WEAPONS, p.p.w).round) p.spin = 1; }
  if (m.k === 'pow' && D.ABILITIES.some(q => q.id === m.a)) showPower(m.a, x, y, m.f < 0 ? -1 : 1, col, false, p);
  if (m.k === 'shot') { p.swing = 1; const w = byId(D.WEAPONS, p.p.w); if (w.shot) fire(w, x, y, m.f < 0 ? -1 : 1, col, false, id); }
  if (m.k === 'bolt' && Array.isArray(m.p)) { p.swing = 1; bolts.push({pts: m.p.slice(0, 6).map(q => [num(q?.[0], -400, 30000), num(q?.[1], -3000, 900)]), life: .22, cloud: p.p.w === 'storm'}); }
}
net.on.joined = (id, m) => {
  addPlayer(id, m.p); const me0 = players.get(id).p;
  toPlayer(id, {t: 'welcome', v: D.NET_VERSION, id, p: [[0, profile()], ...[...players.values()].filter(q => q.id !== id).map(q => [q.id, q.p])], l: lv.n});
  broadcast({t: 'in', id, p: me0}, id); toast(`${me0.n} joined!`); world();
};
net.on.left = id => { const p = players.get(id); players.delete(id); broadcast({t: 'out', id}); if (p) toast(`${p.p.n} left`); world(); };
net.on.fromPlayer = (id, m) => {
  const p = players.get(id); if (!p) return;
  if (m.t === 's' && m.l === lv.n && isFinite(m.c)) { hear(p.clock, m.c); setPlayer(p, m.s, m.c); }
  if (m.t === 'door' && doorOpen()) useDoor();
  if (m.t === 'hit' && m.l === lv.n && p.hits >= 1) { p.hits--; wound(num(m.i, -1, enemies.length - 1, 0) | 0, Math.round(num(m.d, 1, 900, 1)), EFFECTS.includes(m.f) ? m.f : undefined, num(m.x, -400, 30000)); }
  if (m.t === 'gift' && m.l === lv.n && p.p.a && Math.abs(p.x - king.x) < 500) accept(id);
  if (m.t === 'fx' && ['fart', 'sw', 'shot', 'bolt', 'pow'].includes(m.k)) { showFx(id, m); broadcast({t: 'fx', k: m.k, a: m.k === 'pow' ? String(m.a).slice(0, 10) : undefined, x: num(m.x, -400, 30000), y: num(m.y, -3000, 900), f: m.f < 0 ? -1 : 1, p: Array.isArray(m.p) ? m.p.slice(0, 6) : undefined, id}, id); }
  if (m.t === 'look') { p.p = tidyProfile(m.p); broadcast({t: 'look', id, p: p.p}, id); balance(); }
};
net.on.fromHost = m => {
  if (m.t === 'w') {
    if (m.l !== lv.n || !isFinite(m.c)) return; hear(hostClock, m.c); toughen(num(m.g, .25, 2.5, 1)); if (isFinite(m.k)) clock = Math.abs(m.k - clock) > .4 ? m.k : clock + (m.k - clock) * .04;
    for (const a of m.p || []) if (a[0] !== net.id) setPlayer(players.get(a[0]), a.slice(1), m.c);
    for (const a of m.e || []) {
      const e = enemies[a[0]]; if (!e) continue; const back = e.hp <= 0 && a[2] > 0; if (back) { if (m.c <= (e.buf?.at(-1)?.t ?? 0)) continue; e.buf = []; e.ko = 0; }
      if (track(e, m.c, a[1], a[5] ?? e.y0)) { e.hp = a[2]; e.face = a[3]; e.a = a[4]; if (back) { e.x = a[1]; e.y = a[5] ?? e.y0; } }
    }
    const b = m.b; if (b && track(king, m.c, b[0], b[1])) { king.hp = b[2]; king.max = b[3]; king.lvl = b[4]; king.face = b[5]; king.a = b[6]; king.awake = !!b[7]; if (king.hp <= 0) chests.find(q => q.king).ready = true; }
  } else if (m.t === 'in') { players.delete(m.id); addPlayer(m.id, m.p); toast(`${players.get(m.id).p.n} joined!`); world(); }
  else if (m.t === 'out') { players.delete(m.id); world(); }
  else if (m.t === 'look') { const p = players.get(m.id); if (p) p.p = tidyProfile(m.p); }
  else if (m.t === 'fx') showFx(m.id, m);
  else if (['kill', 'bomb', 'gas', 'stink', 'slam', 'bigfart', 'wake', 'kingdead', 'soon', 'level', 'orbs', 'pillars', 'beam', 'pull', 'poof', 'boom', 'say', 'friend'].includes(m.t)) play(m);
};
net.on.lost = (code, closed) => { // you stay exactly where you are and keep control
  players.clear(); Object.assign(king, {a: 0, move: null, t: 1.5, y: lv.arena.y, away: 0, buf: null}); for (const e of enemies) Object.assign(e, {a: 0, t: 1, dead: 22, buf: null, ko: 0, x: clamp(e.x, e.lo, e.hi)});
  world(); if (closed) toast('The world closed. You can keep playing alone.', 4000); else { toast('Connection lost. Trying to get back…', 4000); comeBack(code, 5); }
};
async function comeBack(code, tries) {
  await new Promise(r => setTimeout(r, 2500));
  if (!playing || net.mode !== 'solo' || panel === 'friends') return;
  try { const m = await join(code, profile()); if (!playing) { leave(); return; } enter(m); toast('You are back in the world!'); }
  catch { if (tries > 1) comeBack(code, tries - 1); else if (playing && net.mode === 'solo') toast('The world is gone. You can keep playing alone.', 4000); }
}
function enter(m) {
  players.clear(); if (m.l !== lv.n) { loadLevel(Math.max(1, Math.min(9999, m.l | 0))); toStart(); } hostClock = newClock(); king.buf = null; for (const e of enemies) { e.buf = null; e.ko = 0; }
  for (const [id, p] of m.p) addPlayer(id, p); world();
}
let waiting = false;
function sync(dt) {
  if (net.mode === 'solo' || (netClock += dt) < .05) return;
  const n = netClock, now = Math.round(performance.now()); netClock = 0;
  if (net.mode === 'guest') {
    toHostFast({t: 's', l: lv.n, c: now, s: mine()});
    const quiet = silence() > 2500; if (quiet && !waiting) toast('Waiting for the world…', 3000); waiting = quiet; return;
  }
  const all = [[0, ...mine()], ...[...players.values()].filter(p => p.seen).map(p => [p.id, Math.round(p.x), Math.round(p.y), p.face, (p.air ? 1 : 0) | (p.hurt > 0 ? 2 : 0) | (p.menu ? 4 : 0), p.hp])];
  const foe = e => [e.i, Math.round(e.x), e.hp, e.face, e.a, Math.round(e.y)], boss = [Math.round(king.x), Math.round(king.y), king.hp, king.max, king.lvl, king.face, king.a, king.awake ? 1 : 0];
  for (const p of players.values()) { // everyone gets only what is close to them, and the whole world twice a second
    p.hits = Math.min(14, p.hits + n * 14); const whole = (p.full -= n) <= 0; if (whole) p.full = .5;
    const m = {t: 'w', l: lv.n, c: now, k: Math.round(clock * 1000) / 1000, g: gear, p: all.filter(a => a[0] !== p.id), e: enemies.filter(e => whole || Math.abs(e.x - p.x) < 900).map(foe)};
    if (whole || p.x > lv.castle) m.b = boss; toPlayerFast(p.id, m);
  }
}

/* ---------- the loop ---------- */
function step(dt) {
  const paused = !playing || (panel && net.mode === 'solo');
  if (!calm || !paused) time += dt;
  if (paused) return;
  runTerrain(dt); if (isBoss()) runBaddies(dt);
  runMe(dt); runThings(dt); sync(dt);
}
let last = performance.now();
function frame(now) {
  let dt = Math.min(.1, Math.max(0, (now - last) / 1000)); last = now;
  while (dt > 0) { const d = Math.min(dt, 1 / 50); step(d); dt -= d; }
  shake = Math.max(0, shake - 1 / 60); draw(); hud(); requestAnimationFrame(frame);
}
// Keep a hosted world alive while the host looks at another tab.
setInterval(() => { if (document.hidden && net.mode === 'host') { const now = performance.now(); let dt = Math.min(1.2, (now - last) / 1000); last = now; while (dt > 0) { step(Math.min(dt, .03)); dt -= .03; } } }, 200);

/* ---------- drawing ---------- */
const cv = $('view'), c = cv.getContext('2d'); let W = 0, H = 0;
function size() { const r = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * r; cv.height = H * r; c.setTransform(r, 0, 0, r, 0, 0); }
addEventListener('resize', size); size();
const MEADOW = {line: '#1b8fe0', body: '#ddf1ff', hatch: '#79c1f2'}, SWAMP = {line: '#3f9b3a', body: '#e2f5d3', hatch: '#8cca74'};
function draw() {
  const boss = playing && inArena(me) && king.hp > 0, want = boss ? Math.min(W / 700, H / 560) : Math.min(W / 560, H / 430);
  zoom += (clamp(want, .3, 1.7) - zoom) * .06; if (!playing) zoom = clamp(want, .3, 1.7);
  const s = zoom, foot = H > W ? .56 : boss ? .8 : .66, k = .12;
  cam.x += ((playing ? boss && king.hp > 0 ? me.x + clamp((king.x - me.x) / 2, -W * .32 / s, W * .32 / s) : me.x + me.face * 50 : 420) - cam.x) * (boss ? .06 : k); cam.y += (me.y - cam.y) * (me.ground ? .1 : .06);
  cam.y = clamp(cam.y, me.y - H * .3 / s, me.y + H * .2 / s);
  const jx = calm ? 0 : Math.sin(time * 90) * shake * 14, ox = W / 2 - cam.x * s + jx, oy = H * foot - cam.y * s;
  A.backdrop(c, W, H, cam.x, oy + 40 * s, s, time, lv);
  c.save(); c.translate(ox, oy); c.scale(s, s); c.lineCap = c.lineJoin = 'round';
  const L = -ox / s - 60, R = (W - ox) / s + 60, seen = (x, m = 80) => x > L - m && x < R + m;
  for (const v of lv.vents) if (seen(v.x)) A.vent(c, v.x, v.y, time);
  for (const q of lv.spikes) if (seen(q.x, 120)) A.spikes(c, q);
  for (const p of terrain) if (p.x < R && p.x + p.w > L) {
    const q = p.x0 >= lv.castle ? lv.boss : lv.theme.line ? lv.theme : p.x < 2750 ? MEADOW : SWAMP;
    const special = p.per || p.crumble || p.blink; if (p.off && p.crumble) continue;
    if (special) { c.save(); c.translate(p.x - p.x0 + (p.shake ? Math.sin(time * 70) * 3 : 0), p.y - p.y0); if (p.off) c.globalAlpha = .16; else if (p.blink && blinkPhase(p) > 1.7) c.globalAlpha = .55 + Math.sin(time * 30) * .3; }
    c.fillStyle = p.crumble ? '#f3d9a8' : p.blink ? '#e2d8ff' : p.per ? '#fff3b0' : q.body; c.fill(p.art.body); c.strokeStyle = q.hatch; c.lineWidth = 5; c.stroke(p.art.hatch); c.strokeStyle = q.line; c.lineWidth = 6; c.stroke(p.art.line);
    if (p.crumble) A.line(c, [[p.x0 + p.w * .3, p.y0], [p.x0 + p.w * .4, p.y0 + 11], [p.x0 + p.w * .36, p.y0 + 26]], '#8a5a2b', 4); if (p.per) A.label(c, p.mx ? '↔' : '↕', p.x0 + p.w / 2, p.y0 + 22, 22, q.line, null);
    if (special) c.restore();
  }
  for (const q of lv.pads) if (seen(q.x)) A.pad(c, q, time);
  if (playing) for (const g of lv.signs) if (seen(g.x, 120)) A.sign(c, g);
  lv.flags.forEach((f, i) => { if (i && seen(f.x)) A.flag(c, f.x, f.y, me.flag >= i, time); });
  for (const q of chests) if (seen(q.x)) { A.chest(c, q.x, q.y, q.ready && q.off <= time, q.king, time); if (q.king) A.label(c, `${prize(q)} FART COINS`, q.x + 22, q.y - 100, 17, '#c935b5'); }
  if (doorOpen() && seen(lv.door.x)) A.door(c, lv.door.x, lv.door.y, `LEVEL ${lv.n + 1}`, time);
  if (playing) for (const q of coins) if (q.off <= time && seen(q.x)) A.coin(c, q.x, q.y + Math.sin(time * 3 + q.x) * 3, time);
  for (const e of enemies) if (alive(e) && seen(e.x)) { A.enemy(c, e, time); const m = e.max, top = e.y - D.KINDS[e.kind].h * (e.elite ? 1.3 : 1) - 38; if (e.hp < m && m > 8) { c.fillStyle = '#fff'; c.fillRect(e.x - 40, top - 6, 80, 11); c.fillStyle = '#f0304e'; c.fillRect(e.x - 40, top - 6, 80 * e.hp / m, 11); c.strokeStyle = A.INK; c.lineWidth = 3; c.strokeRect(e.x - 40, top - 6, 80, 11); } else if (e.hp < m) for (let i = 0; i < m; i++) A.heart(c, e.x + (i - (m - 1) / 2) * 15, e.y - D.KINDS[e.kind].h - 38, 5, i < e.hp ? 1 : 0); }
  if (king.hp > 0 && seen(king.x, 200)) { A.king(c, king, time); kingLabel(); if (said?.t) A.bubble(c, said.t, king.x - king.face * 185, king.y - 190 * big()); }
  for (const p of players.values()) if (p.seen && seen(p.x)) {
    const q = p.p; A.pet(c, q.p, p.px, p.py, p.face, time, D.GASES[q.g]);
    A.player(c, {x: p.x, y: p.y, pods: q.a, bubble: p.bubble, giant: p.giant, spin: p.spin, face: p.face, walk: p.walk, stride: p.stride, air: p.air, swing: p.swing, skin: D.SKINS[q.s], hat: q.h, outfit: q.o, weapon: q.w, hurt: p.hurt > 0}, time); A.label(c, q.n, p.x, p.y - 112, 15, '#0d62a8');
  }
  if (playing) {
    A.pet(c, save.pet, me.pet.x, me.pet.y, me.face, time, D.GASES[save.gas]);
    A.player(c, {x: me.x, y: me.y, pods: save.pods, bubble: me.bubble, giant: me.giant, spin: me.spin, face: me.face, walk: me.walk, stride: me.stride, air: !me.ground, swing: me.swing, skin: D.SKINS[save.skin], hat: save.hat, outfit: save.outfit, weapon: save.weapon, hurt: me.inv > 0}, time);
    if (net.mode !== 'solo') A.label(c, save.name, me.x, me.y - 112, 15, '#c935b5');
  }
  for (const g of gases) A.cloud(c, g.x, g.y, g.r * (1.15 - g.life / g.max * .3), '#b6d63f', Math.min(.8, g.life * 1.6));
  for (const q of pillars) if (seen(q.x)) A.pillar(c, q, time);
  for (const q of beams) A.beam(c, q, q.d > 0 ? lv.arena.x1 + 40 : lv.arena.x0 - 40, time);
  if (pull) for (let i = 0; i < 6; i++) { const k = (time * 1.4 + i / 6) % 1; for (const d of [-1, 1]) A.line(c, [[pull.x + d * (420 * (1 - k) + 50), lv.arena.y - 30 - i * 14], [pull.x + d * (420 * (1 - k) + 90), lv.arena.y - 30 - i * 14]], '#53b7f0', 6); }
  for (const q of bolts) { A.bolt(c, q.pts, q.life); if (q.cloud) A.cloud(c, q.pts[0][0], q.pts[0][1], 42, '#8b93a8', Math.min(1, q.life * 6)); }
  for (const q of claws) A.claw(c, q);
  for (const q of shocks) { const a = Math.sin(time * 40) * 4; A.poly(c, [[q.x - 22, q.y], [q.x - 10, q.y - 24 + a], [q.x, q.y - 12], [q.x + 9, q.y - 34 - a], [q.x + 22, q.y]], '#ff9a3c', '#c2410c', 4); }
  for (const q of shots) { if (q.kind === 'gas') A.cloud(c, q.x, q.y, q.r * 1.3, '#a9d13a', .9); else { if (q.look === 'yoyo') { const p = q.by === undefined ? me : players.get(q.by); if (p) A.line(c, [[p.x + p.face * 26, p.y - 38], [q.x, q.y]], A.INK, 2.5); } A.shot(c, q, time); } }
  for (const p of puffs) { const a = p.t / p.life; A.cloud(c, p.x, p.y, p.r * (.6 + a), p.col, (1 - a) * .85); }
  for (const t of texts) { c.globalAlpha = Math.min(1, t.life * 2); A.label(c, t.t, t.x, t.y, 21, t.col); } c.globalAlpha = 1;
  c.restore();
}
function kingLabel() { // name, hearts and health right above his head
  const x = king.x, y = king.y - (king.a === 1 || king.a === 3 ? 292 : 284) * big(), k = king.hp / king.max;
  A.label(c, bossName(), x, y - 52, lv.boss.name.length > 5 ? 32 : 40, lv.boss.color);
  for (let i = 0; i < 10; i++) A.heart(c, x + (i - 4.5) * 21, y - 33, 7, clamp(k * 10 - i, 0, 1));
  c.fillStyle = '#fff'; c.fillRect(x - 105, y - 17, 210, 19); c.fillStyle = k < .5 ? '#f0304e' : '#6cc24a'; c.fillRect(x - 105, y - 17, 210 * k, 19); c.strokeStyle = A.INK; c.lineWidth = 3.5; c.strokeRect(x - 105, y - 17, 210, 19);
  A.label(c, `HEALTH ${Math.ceil(king.hp)}/${king.max}`, x, y - 2, 14, A.INK, null);
}
let hudKey = '';
function hud() {
  const b = $('bPower'), gift = canGive(), q = D.ABILITIES.find(z => z.id === save.ability), left = Math.ceil(me.cool), word = gift ? 'GIVE' : !q ? '' : left > 0 ? String(left) : 'POWER';
  if (b.dataset.s !== word + save.ability) { b.dataset.s = word + save.ability; b.hidden = !word; $('powerN').textContent = word; b.classList.toggle('wait', !gift && left > 0); b.classList.toggle('gift', gift); const x = $('powerArt').getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, 40, 40); x.lineCap = x.lineJoin = 'round'; x.translate(20, 20); if (gift) A.pods(x, .9); else if (q) A.ability(x, q.id, 13); }
  const k = `${me.hp}/${save.hearts}/${save.coins}`; if (k === hudKey) return; hudKey = k;
  const h = $('hearts'); h.textContent = '\u2665\uFE0E'.repeat(Math.max(0, me.hp)); const s = document.createElement('s'); s.textContent = '\u2665\uFE0E'.repeat(Math.max(0, save.hearts - me.hp)); h.append(s); h.setAttribute('aria-label', `${me.hp} of ${save.hearts} hearts`);
  $('coinN').textContent = save.coins;
}
function badge() { $('bWorld').textContent = `${net.code} ${players.size + 1}/${D.MAX_PLAYERS}${net.ping ? ` · ${net.ping} ms` : ''}`; const p = $('ping'); if (p) p.textContent = pingText(); }
const pingText = () => net.ping ? `Delay to the host: ${net.ping} ms, ${{direct: 'straight between the devices', relay: 'through a relay server (slower)'}[net.route] || 'finding the route…'}.` : '';
setInterval(() => { if (net.mode === 'guest') badge(); }, 1000);
function world() { balance(); $('bWorld').hidden = net.mode === 'solo'; badge(); if (panel === 'world') openWorld(); }

/* ---------- controls ---------- */
function press(k, on) {
  if (keys[k] === on) return; keys[k] = on; if (!on || panel || !playing) return;
  if (k === 'up') me.buffer = .13;
  if (k === 'fart') doFart();
  if (k === 'power') usePower();
}
const letGo = () => { for (const k in keys) keys[k] = false; document.querySelectorAll('#pad .on').forEach(b => b.classList.remove('on')); };
const MAP = {ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', Space: 'up', KeyF: 'fart', ArrowDown: 'fart', KeyS: 'fart', KeyX: 'hit', KeyJ: 'hit', KeyK: 'hit', Enter: 'hit', KeyC: 'power', KeyL: 'power', KeyE: 'power'};
addEventListener('keydown', e => {
  unlock(); if (e.key === 'Escape' && playing) { panel ? close() : openMenu(); return; }
  if (!playing || panel || !MAP[e.code]) return; e.preventDefault(); if (document.activeElement !== document.body) document.activeElement?.blur(); press(MAP[e.code], true);
});
addEventListener('keyup', e => { if (MAP[e.code]) press(MAP[e.code], false); });
addEventListener('blur', letGo);
document.addEventListener('visibilitychange', () => { letGo(); sleep(document.hidden); });
for (const t of ['pointerdown', 'pointerup', 'touchend']) addEventListener(t, unlock, {passive: true});
cv.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') press('hit', true); }); addEventListener('pointerup', e => { if (e.pointerType === 'mouse') press('hit', false); });
// Fingers are followed one by one. Each presses the closest button, so a thumb that lands a bit
// off, or slides, still works. A thumb that began on an arrow only steers and never farts by accident.
const pad = $('pad'), pads = [...pad.querySelectorAll('button')], fingers = new Map();
function closest(t, f) {
  let best = null, d = f.pad ? 95 : 42;
  for (const b of pads) {
    if (f.steer && (b.dataset.k === 'fart' || !b.parentElement.matches('.dpad'))) continue;
    const r = b.getBoundingClientRect(), q = Math.hypot(Math.max(r.left - t.clientX, 0, t.clientX - r.right), Math.max(r.top - t.clientY, 0, t.clientY - r.bottom));
    if (q < d) { d = q; best = b; }
  }
  return best;
}
function touch(e) {
  if (pad.hidden) return;
  if (e.type === 'touchstart') for (const t of e.changedTouches) if (!panel && !t.target.closest?.('#hud button, #shade')) {
    const f = {pad: false, steer: false}, b = closest(t, f); fingers.set(t.identifier, f);
    if (b) { f.pad = true; f.steer = b.parentElement.matches('.dpad') && b.dataset.k !== 'fart'; }
  }
  const live = new Set([...e.touches].map(t => t.identifier)); for (const id of fingers.keys()) if (!live.has(id)) fingers.delete(id);
  const down = new Set(); let ours = false;
  for (const t of e.touches) { const f = fingers.get(t.identifier); if (!f) continue; ours = true; const b = closest(t, f); if (!b) continue; down.add(b);
    if (f.steer && b.dataset.k === 'up') { if (f.dir) down.add(f.dir); } else if (f.steer) f.dir = b; } // sliding up jumps without stopping the run
  if (e.cancelable && !panel && (ours || !e.target.closest?.('#hud button, #shade'))) e.preventDefault(); // also stops iPhone zooming
  for (const b of pads) b.classList.toggle('on', down.has(b));
  const on = new Set([...down].map(b => b.dataset.k)); for (const k in keys) press(k, on.has(k));
}
for (const t of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) addEventListener(t, touch, {passive: false});
document.addEventListener('contextmenu', e => { if (!e.target.closest('input,a,.code')) e.preventDefault(); });
for (const t of ['gesturestart', 'dblclick']) document.addEventListener(t, e => e.preventDefault());
// An installed game can stay open for days. Fetch the newest version when someone returns to the start screen.
const born = Date.now(); document.addEventListener('visibilitychange', () => { if (!document.hidden && !playing && !panel && Date.now() - born > 6e5 && navigator.onLine) location.reload(); });

/* ---------- panels ---------- */
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const wallet = () => el('div', {className: 'wallet'}, el('i', {className: 'fc'}), `${save.coins} Fart Coins`);
function open(name, title, ...kids) { const top = panel === name ? $('pBody').scrollTop : 0; if (panel !== name) $('toast').classList.remove('on'); panel = name; letGo(); $('pTitle').textContent = title; $('pBody').replaceChildren(...kids); $('shade').hidden = false; $('pBody').scrollTop = top; }
function close() { panel = null; $('shade').hidden = true; me.inv = Math.max(me.inv, playing ? 1 : 0); last = performance.now(); }
$('pClose').onclick = close; $('shade').onclick = e => { if (e.target === $('shade')) close(); };
function art(w, h, fn) { const q = el('canvas', {width: w * 2, height: h * 2}), x = q.getContext('2d'); x.scale(2, 2); x.lineCap = x.lineJoin = 'round'; fn(x); return q; }
const changed = () => { store(); const was = gear; balance(); if (playing && gear > was && gear > 1) toast(`The baddies noticed!\nThey are tougher and pay x${bonus().toFixed(1)} coins.`, 2600); const p = profile(); if (net.mode === 'guest') toHost({t: 'look', p}); else if (net.mode === 'host') broadcast({t: 'look', id: 0, p}); };
function item(name, info, picture, on, owned, price, act, power, lock) {
  const b = el('button', {className: owned ? '' : 'buy', disabled: on || !!lock, onclick: act});
  if (lock) b.textContent = lock; else
  if (owned) b.textContent = on ? 'USING' : 'USE'; else b.append(el('i', {className: 'fc'}), String(price)); b.setAttribute('aria-label', `${owned ? (on ? 'Using' : 'Use') : 'Buy'} ${name}`);
  return el('div', {className: 'item' + (on ? ' on' : '')}, picture, el('b', {textContent: name}), el('span', {textContent: info}), ...(power ? [meter(power)] : []), b);
}
function meter(k) { const i = el('i'); i.style.width = `${Math.round(k * 100)}%`; const m = el('div', {className: 'power'}, i); m.setAttribute('role', 'img'); m.setAttribute('aria-label', `Power ${Math.round(k * 100)} of 100`); return m; }
function pay(price) { if (save.coins < price) { sfx.no(); toast(`You need ${price - save.coins} more Fart Coins!`); return false; } save.coins -= price; sfx.buy(); return true; }
let tab = 'weapons';
function openShop(show) {
  if (typeof show === 'string') tab = show;
  const locked = q => q.level > save.best ? `LEVEL ${q.level}` : '';
  const shelf = (list, own, cur, pic, power) => el('div', {className: 'items'}, ...list.map(q => item(q.name, q.info, pic(q), save[cur] === q.id, save[own].includes(q.id), q.price, () => {
    if (!save[own].includes(q.id)) { if (!pay(q.price)) return; save[own].push(q.id); toast(`${q.name} is yours!`); }
    save[cur] = q.id; changed(); openShop();
  }, power?.(q), save[own].includes(q.id) ? '' : q.gift ? 'A GIFT FRIEND' : locked(q))));
  const pages = {
    weapons: () => shelf(D.WEAPONS, 'weapons', 'weapon', q => art(130, 70, x => { x.translate(['bazooka', 'mega', 'hole'].includes(q.id) ? 48 : 24, 38); x.scale(.92, .92); A.weapon(x, q.id); }), q => (q.dps / 480) ** .42),
    outfits: () => shelf(D.OUTFITS, 'outfits', 'outfit', q => art(130, 70, x => { x.translate(65, 66); x.scale(.72, .72); A.player(x, {x: 0, y: 0, face: 1, walk: 0, stride: 0, air: false, swing: 0, skin: D.SKINS[save.skin], hat: 'none', outfit: q.id, weapon: ''}, 0); })),
    pets: () => shelf(D.PETS, 'pets', 'pet', q => art(130, 70, x => { x.translate(66, 40); const k = q.id === 'edwin' ? .8 : 1.2; x.scale(k, k); A.pet(x, q.id, 0, 0, 1, 0, D.GASES[save.gas]); })),
    abilities: () => el('div', {}, el('p', {textContent: 'Pick one and use it with the POWER button (C on a keyboard).'}), shelf(D.ABILITIES, 'abilities', 'ability', q => art(130, 70, x => { x.translate(65, 36); A.ability(x, q.id, 25); }))),
    powers: () => {
      const more = save.hearts < D.HEART.max, bigger = save.tank < D.TANK.max, cost = D.TANK.prices[save.tank];
      return el('div', {className: 'items'},
        item('Extra Heart', more ? `You have ${save.hearts} of ${D.HEART.max}` : 'You have them all!', art(130, 70, x => A.heart(x, 65, 34, 21)), !more, !more, D.HEART.price, () => { if (pay(D.HEART.price)) { save.hearts++; me.hp = Math.min(save.hearts, me.hp + 1); store(); openShop(); } }),
        item('Bigger Belly', bigger ? `+1 air fart forever (${save.tank} of ${D.TANK.max})` : 'Your belly is full!', art(130, 70, x => A.cloud(x, 65, 38, 27, D.GASES[save.gas])), !bigger, !bigger, cost, () => { if (pay(cost)) { save.tank++; store(); openShop(); } }),
        item('AirPods', save.pods ? 'You hit 25% harder. Or give them to Edwin King!' : 'Loud music: you hit 25% harder. Edwin King would love them…', art(130, 70, x => { x.translate(65, 36); A.pods(x, 1.5); }), !!save.pods, !!save.pods, D.PODS.price, () => { if (pay(D.PODS.price)) { save.pods = 1; changed(); openShop(); toast('AirPods are yours!'); } }));
    }
  };
  const tabs = el('div', {className: 'tabs'}, ...[['weapons', 'WEAPONS'], ['outfits', 'OUTFITS'], ['pets', 'PETS'], ['abilities', 'ABILITIES'], ['powers', 'POWER-UPS']].map(([k, t]) => { const b = el('button', {textContent: t, className: tab === k ? 'on' : '', onclick() { openShop(k); $('pBody').scrollTop = 0; }}); b.setAttribute('aria-pressed', tab === k); return b; }));
  open('shop', 'SHOP', wallet(), tabs, pages[tab]());
}
function openLook() {
  const picture = art(130, 130, x => { x.translate(56, 118); x.scale(1.12, 1.12); A.player(x, {x: 0, y: 0, face: 1, walk: 0, stride: 0, air: false, swing: 0, skin: D.SKINS[save.skin], hat: save.hat, outfit: save.outfit, weapon: save.weapon}, 0); }); picture.id = 'me';
  const dots = (list, key, label) => el('div', {className: 'row'}, ...list.map((q, i) => { const b = el('button', {className: 'dot pick' + (save[key] === i ? ' on' : ''), onclick() { save[key] = i; changed(); openLook(); if (key === 'gas') fart(.3); }}); b.style.background = q; b.setAttribute('aria-label', `${label} ${i + 1}`); b.setAttribute('aria-pressed', save[key] === i); return b; }));
  const hats = el('div', {className: 'row'}, ...D.HATS.map(h => { const locked = h === 'crown' && !save.wins, b = el('button', {className: 'pick' + (save.hat === h ? ' on' : ''), textContent: locked ? 'Crown: beat the King' : D.HAT_NAMES[h], disabled: locked, onclick() { save.hat = h; changed(); openLook(); }}); b.setAttribute('aria-pressed', save.hat === h); return b; }));
  open('look', 'CUSTOMIZE', picture, nameField(), el('h3', {textContent: 'Color'}), dots(D.SKINS, 'skin', 'Color'), el('h3', {textContent: 'Hat'}), hats, el('h3', {textContent: 'Fart color'}), dots(D.GASES, 'gas', 'Fart color'));
}
function nameField() { return el('label', {}, 'Player name (use a made-up name)', el('input', {id: 'name', maxLength: 12, value: save.name, autocomplete: 'off', oninput() { save.name = this.value.trim() || 'Player'; store(); }, onchange: changed})); }
function openMenu() {
  const flip = (k, on, off) => el('button', {textContent: save[k] ? on : off, onclick() { save[k] = !save[k]; sound.on = save.sound; sound.music = save.music; store(); openMenu(); }});
  const full = document.fullscreenEnabled ? [el('button', {textContent: document.fullscreenElement ? 'SMALL SCREEN' : 'FULL SCREEN', onclick() { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}); close(); }})] : [];
  open('menu', 'MENU', el('button', {className: 'big', textContent: 'KEEP PLAYING', onclick: close}), el('div', {className: 'row'}, flip('sound', 'SOUND: ON', 'SOUND: OFF'), flip('music', 'MUSIC: ON', 'MUSIC: OFF'), ...full),
    el('div', {className: 'row'}, el('button', {textContent: net.mode === 'solo' ? 'PLAY WITH FRIENDS' : 'INVITE FRIENDS', onclick: () => net.mode === 'solo' ? openFriends() : openWorld()}), el('button', {textContent: 'BACK TO START FLAG', onclick() { toStart(); close(); }}), el('button', {textContent: 'QUIT', onclick: goHome})),
    el('p', {textContent: 'Keyboard: arrows move and jump, F farts, X bonks, C uses your power. Bonk green bombs to pop them. Jump on baddies!'}));
}
function openFriends(code = '') {
  const err = el('p', {className: 'err'}), box = el('input', {id: 'code', placeholder: 'CODE', maxLength: 5, value: code, autocomplete: 'off', autocapitalize: 'characters', spellcheck: false}); err.setAttribute('role', 'alert'); box.setAttribute('aria-label', 'World code');
  const work = async (b, words, fn, then) => { err.textContent = ''; const t = b.textContent, all = [make, go]; all.forEach(q => q.disabled = true); b.textContent = words; try { await fn(); if (panel !== 'friends') { leave(); world(); return; } then(); } catch (e) { err.textContent = e.message; } all.forEach(q => q.disabled = false); b.textContent = t; };
  const make = el('button', {className: 'big', textContent: 'MAKE A WORLD', onclick() { work(make, 'MAKING…', () => host(), () => { players.clear(); begin(); world(); openWorld(); }); }});
  let welcome; const knock = async () => { welcome = await join(box.value, profile()); };
  const go = el('button', {className: 'big pink', textContent: 'JOIN', onclick() { work(go, 'JOINING…', knock, () => { begin(); enter(welcome); close(); toast(`You are in world ${net.code}!`); }); }});
  box.onkeydown = e => { if (e.key === 'Enter') go.click(); };
  open('friends', 'PLAY WITH FRIENDS', el('p', {textContent: `Up to ${D.MAX_PLAYERS} players in the same world. Only people who get your code can join. Your world starts from level ${save.level}.`}), nameField(), make, el('h3', {textContent: 'Got a code?'}), box, go, err);
}
function qr(text) { const q = window.qrcode(0, 'M'); q.addData(text); q.make(); const d = el('div'); d.innerHTML = q.createSvgTag({cellSize: 4, margin: 16, scalable: true}); d.setAttribute('role', 'img'); d.setAttribute('aria-label', 'QR code'); return d; }
function openWorld() {
  const link = `${D.GAME_URL}#w=${net.code}`, code = qr(link); code.className = 'bigqr';
  const copy = el('button', {textContent: 'COPY LINK', onclick() { navigator.clipboard?.writeText(link).then(() => { copy.textContent = 'COPIED!'; }, () => { copy.textContent = link; }); }});
  open('world', 'YOUR WORLD', el('p', {textContent: 'Friends join with this code or by scanning:'}), el('div', {className: 'code', textContent: net.code}), code, copy,
    el('p', {textContent: `Players ${players.size + 1}/${D.MAX_PLAYERS}: ${[save.name, ...[...players.values()].map(p => p.p.n)].join(', ')}`}), el('p', {textContent: net.mode === 'host' ? 'You run this world. Keep the game open, or it closes for everyone.' : ''}), el('p', {id: 'ping', textContent: pingText()}), el('button', {className: 'big', textContent: 'PLAY', onclick: close}));
}
function showWin(prize) {
  if (!playing) return; const m = Math.floor(runTime / 60), s = Math.floor(runTime % 60); fart(1);
  open('win', king.pal ? 'EDWIN IS YOUR FRIEND!' : `YOU BEAT ${bossTitle()}!`, art(300, 150, x => { x.translate(150, 140); x.scale(1.3, 1.3); A.player(x, {x: 0, y: 0, face: 1, walk: 0, stride: 0, air: true, swing: .7, skin: D.SKINS[save.skin], hat: 'crown', outfit: save.outfit, weapon: save.weapon}, 0); }),
    el('p', {textContent: `Level ${lv.n} done! You won ${prize} Fart Coins and the King's crown. Time: ${m} min ${s} s. Wins: ${save.wins}.`}), el('p', {textContent: `Next: ${makeLevel(lv.n + 1).theme.name}, ${makeLevel(lv.n + 1).hard.name}. ${makeLevel(lv.n + 1).boss.name} is waiting at the end…`}), wallet(),
    el('button', {className: 'big', textContent: `GO TO LEVEL ${lv.n + 1}`, onclick() { close(); useDoor(); }}), el('button', {textContent: 'GO SHOPPING FIRST', onclick: () => openShop()}), el('button', {textContent: 'WEAR THE CROWN', disabled: save.hat === 'crown', onclick() { save.hat = 'crown'; changed(); showWin(prize); }}));
}

/* ---------- start and stop ---------- */
let awake; // a sleeping screen would freeze the world for everyone, so keep it on
async function stayAwake() { try { if (playing && !document.hidden && (!awake || awake.released)) awake = await navigator.wakeLock?.request('screen'); } catch { /* not allowed, fine */ } }
document.addEventListener('visibilitychange', stayAwake);
function begin() { loadLevel(save.level); toStart(); setTimeout(() => toast(`${title()}\n${lv.theme.name}`, 3000), 50); me.pet.x = 0; me.pet.y = -60; me.kills = 0; runTime = 0; playing = true; window.tilasto?.(net.mode === 'solo' ? 'yksin' : 'kavereiden kanssa'); $('home').hidden = true; $('hud').hidden = false; $('pad').hidden = !(matchMedia('(any-pointer:coarse)').matches || 'ontouchstart' in window); close(); tune(); stayAwake(); }
function goHome() { awake?.release?.().catch(() => {}); awake = null; leave(); players.clear(); playing = false; close(); loadLevel(save.level); toStart(); home(); world(); $('home').hidden = false; $('hud').hidden = $('pad').hidden = true; tune(); }
const tune = () => setTune(!playing ? '' : king.awake && king.hp > 0 && inArena(me) ? 'boss' : 'walk'); setInterval(tune, 500);
function home() { $('bPlay').textContent = save.level > 1 ? `PLAY LEVEL ${save.level} · ${D.difficulty(save.level).name}` : 'PLAY'; $('bFirst').hidden = save.level < 2; }
$('bFirst').onclick = () => { unlock(); save.level = 1; store(); begin(); };
$('bPlay').onclick = () => { unlock(); begin(); }; $('bFriends').onclick = () => openFriends();
$('hShop').onclick = $('bShop').onclick = () => openShop(); $('hLook').onclick = $('bLook').onclick = openLook; $('bMenu').onclick = openMenu; $('bWorld').onclick = openWorld;
$('link').href = D.GAME_URL; $('link').textContent = D.GAME_URL.replace('https://', ''); $('homeQr').append(qr(D.GAME_URL));

// Drawing 1: the famous butt. Tap it.
const NS = 'http://www.w3.org/2000/svg';
function buttFart(loud) {
  for (let i = 0; i < 5; i++) {
    const q = document.createElementNS(NS, 'path'); q.setAttribute('d', 'M-20 6a13 13 0 0 1 8-22 15 15 0 0 1 27 1 12 12 0 0 1 5 22 14 14 0 0 1-20 5 13 13 0 0 1-20-6Z'); q.setAttribute('fill', pick(['#a9e07e', '#c5e85a', '#8fd06a'])); q.setAttribute('stroke', '#3f9b3a'); q.setAttribute('stroke-width', 4); $('gas').append(q);
    const x = 150 + (i - 2) * 48 + rand(-12, 12), y = 235 + rand(-8, 22);
    q.animate([{transform: 'translate(150px,140px) scale(.3)', opacity: 1}, {transform: `translate(${x}px,${y}px) scale(1.25)`, opacity: .95, offset: .55}, {transform: `translate(${x + (x - 150) * .3}px,${y + 14}px) scale(1.6)`, opacity: 0}], {duration: calm ? 700 : 1500, delay: i * 70, easing: 'ease-out', fill: 'both'}).onfinish = () => q.remove();
  }
  if (loud) { unlock(); fart(rand(.3, .9)); }
}
$('butt').onclick = () => buttFart(true); buttFart(); setInterval(() => { if (!playing && !document.hidden) buttFart(); }, 2300);

// Installing: Chrome tells us when it is possible. The button does the same as Chrome's own menu.
let installer; const gone = () => { installer = null; $('bInstall').hidden = true; };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installer = e; $('bInstall').hidden = false; });
addEventListener('appinstalled', gone);
$('bInstall').onclick = async () => { const i = installer; gone(); if (i) await i.prompt(); };
if ('serviceWorker' in navigator && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => {});

loadLevel(save.level); home();
const invited = () => { const m = /^#w=([A-Za-z0-9]{5})$/.exec(location.hash); if (m && !playing) { history.replaceState(null, '', location.pathname); openFriends(cleanCode(m[1])); } };
invited(); addEventListener('hashchange', invited);
globalThis.fartGame = {get clock() { return hostClock; }, me, save, keys, net, players, press, get king() { return king; }, get level() { return lv; }, get gear() { return gear; }, get shots() { return shots; }, get shocks() { return shocks; }, get pillars() { return pillars; }, get beams() { return beams; }, get terrain() { return terrain; }, goLevel, get enemies() { return enemies; }, get panel() { return panel; }};
requestAnimationFrame(frame);
