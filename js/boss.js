// How the Kings think. Only the device that runs the world uses this. Everything a King does is announced
// with a pose (k.a) before it hurts, and is sent to all players as an event through ctx.emit.
// Poses: 0 walking, 1 arms up, 2 crouching, 3 in the air, 4 charging, 5 turned around, 7 about to charge, 8 vanished, 9 aiming,
// 10 laughing (takes double damage).
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rand = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], R = Math.round;
const G = 1900;

const tall = k => k.boss.size || 1;
const toot = (k, c) => { if (k.boss.queen || k.boss.sits) c.emit({t: 'bigfart', x: R(k.x), y: R(k.y)}); };

const MOVES = {
  throw: {pose: 1, wind: .75, go(k, c) {
    const aim = c.p ? c.p.x : k.x + k.face * 200, n = 2 + c.more + (c.mad ? 1 : 0);
    for (let i = 0; i < n; i++) c.emit({t: 'bomb', ...c.lob(k.x + k.face * 60, k.y - 220 * tall(k), aim + (i - (n - 1) / 2) * 130, c.floor, 1 + i * .08), r: 20, look: k.boss.look});
    return 1.5;
  }},
  fan: {pose: 9, wind: .7, go(k, c) {
    const n = Math.min(9, 4 + c.more + (c.mad ? 1 : 0)), x = k.x + k.face * 45, y = k.y - 115, p = c.p || {x: x + k.face * 300, y: c.floor}, mid = Math.atan2(p.y - 35 - y, p.x - x), v = 260 + 14 * Math.min(12, c.n);
    c.emit({t: 'orbs', x: R(x), y: R(y), look: k.boss.look, r: 13, v: Array.from({length: n}, (_, i) => { const a = mid + (i - (n - 1) / 2) * .24; return [R(Math.cos(a) * v), R(Math.sin(a) * v)]; })});
    return 1.4;
  }},
  home: {pose: 1, wind: .7, go(k, c) {
    const n = 1 + Math.ceil(c.more / 2) + (c.mad ? 1 : 0);
    c.emit({t: 'orbs', x: R(k.x), y: R(k.y - 200), look: k.boss.look, r: 15, who: c.p?.id ?? 0, v: Array.from({length: n}, (_, i) => [R((i - (n - 1) / 2) * 190), -190])});
    return 1.9;
  }},
  rain: {pose: 1, wind: .6, go(k, c) {
    const n = 3 + c.more, x = c.p ? c.p.x : k.x;
    c.emit({t: 'pillars', y: c.floor, look: k.boss.look, x: [R(x), ...Array.from({length: n - 1}, () => R(rand(c.arena.x0 + 40, c.arena.x1 - 40)))]});
    return 1.7;
  }},
  jump: {pose: 2, wind: .6, go(k) { k.hops = 1; k.power = 900; return 0; }, then: 'air'},
  hops: {pose: 2, wind: .5, go(k, c) { k.hops = 3 + Math.min(2, c.more); k.power = 640; return 0; }, then: 'air'},
  charge: {pose: 7, wind: .55, go(k) { k.t = .95; k.a = 4; return 0; }, then: 'run'},
  fart: {pose: 5, wind: .85, go(k) { k.n = 0; return 0; }, then: 'farts'},
  beam: {pose: 9, wind: .35, go(k, c) {
    // The low one must be jumped over. The high one hits only those who jump.
    const high = Math.random() < .35; c.emit({t: 'beam', x: R(k.x + k.face * 40), d: k.face, y: c.floor - (high ? 100 : 20), look: k.boss.look, high});
    k.t = 1.7; k.a = 9; return 0;
  }, then: 'wait'},
  port: {pose: 8, wind: .5, go(k, c) {
    const side = Math.random() < .5 ? -1 : 1, x = (c.p ? c.p.x : k.x) + side * 190; k.x = x < c.arena.lo || x > c.arena.hi ? clamp((c.p ? c.p.x : k.x) - side * 190, c.arena.lo, c.arena.hi) : x;
    c.emit({t: 'poof', x: R(k.x), y: R(k.y - 100)}); return .45;
  }},
  rock: {pose: 1, wind: .8, go(k, c) { // one enormous rock
    const n = c.mad ? 2 : 1; for (let i = 0; i < n; i++) c.emit({t: 'bomb', ...c.lob(k.x, k.y - 190, (c.p ? c.p.x : k.x + k.face * 200) + i * k.face * 170, c.floor, .95 + i * .2), r: 34, look: 'rock'});
    return 1.2;
  }},
  blast: {pose: 5, wind: .9, go(k) { k.n = 0; return 0; }, then: 'blasts'},
  toot: {pose: 2, wind: .55, go(k, c) { k.hops = 2 + (c.mad ? 1 : 0); k.power = 820; return 0; }, then: 'air'},
  cloud: {pose: 1, wind: .6, go(k, c) { // stink from above, with room to stand between
    const x = c.p ? c.p.x : k.x, n = 2 + Math.ceil(c.more / 2); toot(k, c);
    c.emit({t: 'pillars', y: c.floor, look: 'fart', x: Array.from({length: n * 2 + 1}, (_, i) => R(x + (i - n) * 150)).filter(q => q > c.arena.x0 && q < c.arena.x1)}); return 1.7;
  }},
  slide: {pose: 7, wind: .7, go(k, c) { toot(k, c); k.t = 1.1; k.a = 4; return 0; }, then: 'run'}, // a fart-powered armchair
  goal: {pose: 1, wind: .7, go(k, c) { c.emit({t: 'say', i: 9, x: R(k.x), y: R(k.y)}); return MOVES.rain.go(k, c); }},
  laugh: {pose: 10, wind: 2.2, go() { return .5; }},
  pull: {pose: 9, wind: .4, go(k, c) { c.emit({t: 'pull', x: R(k.x), s: 1.7}); k.t = 1.7; k.a = 9; return 0; }, then: 'wait', follow: 'jump'}
};

function rest(k, c, s) {
  const combo = Math.random() < c.combo; // from level 6 on he sometimes attacks again right away
  k.a = 0; k.move = null; k.stage = ''; k.t = combo ? .2 : s * c.quick * (k.boss.quick || 1); k.low = k.t + .4;
}
function begin(k, name, c) {
  if (k.boss.lines && (name === 'laugh' || Math.random() < .4)) c.emit({t: 'say', i: name === 'laugh' ? 8 : Math.random() * k.boss.lines.length | 0, x: R(k.x), y: R(k.y)});
  k.move = name; k.stage = 'wind'; k.last = name; k.a = MOVES[name].pose; k.t = MOVES[name].wind;
}
function leap(k, c) {
  toot(k, c); k.a = 3; k.stage = 'air'; k.vy = -k.power; const T = 2 * k.power / G; k.vx = c.p ? clamp((c.p.x - k.x) / T, -460, 460) : 0;
}

export function think(k, c, dt) {
  const M = MOVES[k.move]; k.t -= dt; k.low = (k.low || 0) - dt;
  if (!M) {
    if (!c.p) return;
    k.face = Math.sign(c.p.x - k.x) || 1;
    if (!k.boss.sits && Math.abs(c.p.x - k.x) > 130) k.x += k.face * (60 + 4 * Math.min(12, c.n)) * dt;
    if (k.boss.fly) k.y += clamp((k.low > 0 ? c.floor : c.floor - 95) - k.y, -190 * dt, 190 * dt); // lands to rest, then takes off
    if (k.t <= 0) begin(k, pick([...k.boss.moves, ...(c.mad ? k.boss.mad : [])].filter(m => m !== k.last)), c);
  } else if (k.stage === 'wind') {
    if (k.t > 0) return;
    const s = M.go(k, c); if (!M.then) { rest(k, c, s); return; }
    k.stage = M.then; if (M.then === 'air') leap(k, c);
  } else if (k.stage === 'air') {
    k.x += k.vx * dt; k.y += k.vy * dt + G * dt * dt / 2; k.vy += G * dt;
    if (k.y >= c.floor && k.vy > 0) { k.y = c.floor; c.emit({t: 'slam', x: R(k.x), y: k.y}); if (--k.hops > 0) { if (c.p) k.face = Math.sign(c.p.x - k.x) || 1; leap(k, c); } else rest(k, c, 1.4); }
  } else if (k.stage === 'run') {
    k.x += k.face * (400 + (c.mad ? 60 : 0) + 8 * Math.min(12, c.n)) * dt;
    if (k.t <= 0 || k.x < c.arena.lo || k.x > c.arena.hi) rest(k, c, 1.3);
  } else if (k.stage === 'farts') { // turned around, lets the big ones go: jump over, duck under
    if (k.t > 0) return;
    if (!k.n) c.emit({t: 'bigfart', x: R(k.x), y: R(k.y)});
    const d = c.p ? Math.sign(c.p.x - k.x) || 1 : 1; c.emit({t: 'gas', x: R(k.x + d * 40), y: c.floor - (k.n % 2 ? 135 : 35), vx: d * 235, vy: 0});
    k.t = .75; if (++k.n >= 3 + Math.min(2, c.more)) rest(k, c, 1.3);
  } else if (k.stage === 'blasts') { // enormous rolling clouds: jump and fart over them
    if (k.t > 0) return;
    const d = c.p ? Math.sign(c.p.x - k.x) || 1 : 1; c.emit({t: 'bigfart', x: R(k.x), y: R(k.y)});
    for (const s of c.mad ? [d, -d] : [d]) c.emit({t: 'gas', x: R(k.x + s * 60), y: c.floor - 48, vx: s * (250 + 8 * Math.min(12, c.n)), vy: 0, r: 52});
    k.t = 1.15; if (++k.n >= 2 + Math.min(2, c.more)) rest(k, c, 1.4);
  } else if (k.stage === 'wait' && k.t <= 0) { if (M.follow) begin(k, M.follow, c); else rest(k, c, .9); }
  k.x = clamp(k.x, c.arena.lo, c.arena.hi);
}
