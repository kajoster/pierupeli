// Levels. Level 1 follows the original drawings. Every later level is built from small pieces with a fixed seed,
// so level 7 is always the same level 7 on every phone. x = left edge, y = top (up is negative), w = width.
import {KINGS, difficulty} from './data.js';
export const THEMES = [
  {name: 'FART MEADOWS'},
  {name: 'TOILET DESERT', sky: [[255, 190, 105], [255, 244, 214]], line: '#d9761a', body: '#ffeccc', hatch: '#f0b56a'},
  {name: 'FROZEN FARTLAND', sky: [[140, 196, 236], [241, 251, 255]], line: '#2f8fb8', body: '#e4fbff', hatch: '#8fd0e8'},
  {name: 'MIDNIGHT STINK', sky: [[44, 48, 104], [132, 122, 196]], line: '#6a4bd0', body: '#ddd6ff', hatch: '#a996ec', night: true},
  {name: 'LAVA BOTTOM', sky: [[238, 106, 84], [255, 216, 172]], line: '#c22f2f', body: '#ffdcd6', hatch: '#ee8a80'},
  {name: 'ROBOT CITY', sky: [[120, 140, 178], [232, 236, 246]], line: '#4a5573', body: '#e6eaf5', hatch: '#a3abc4'},
  {name: 'CANDY CLOUDS', sky: [[255, 170, 205], [255, 243, 226]], line: '#d6457f', body: '#ffe6f0', hatch: '#f5a3c4'}
];
const g = (x, y, w, h = 900) => ({x, y, w, h, solid: true});
const p = (x, y, w, h = 34) => ({x, y, w, h});
// Special platforms: they move, crumble under your feet, or blink on and off.
const mover = (x, y, w, mx, my, per, ph = 0) => ({...p(x, y, w, 28), mx, my, per, ph});
const crumbly = (x, y, w) => ({...p(x, y, w, 28), crumble: true});
const blinker = (x, y, w, ph) => ({...p(x, y, w, 28), blink: 3.6, ph});
const row = (L, x, y, n, dx = 38, arc = 0) => {
  for (let i = 0; i < n; i++) L.coins.push({x: x + i * dx, y: y - Math.sin(i / Math.max(1, n - 1) * Math.PI) * arc});
};
// road() adds platforms that belong to the main way through. The tests check that every step of it can be jumped.
const road = (L, ...ps) => { L.platforms.push(...ps); L.road.push(...ps); };
const prize = L => 100 + 40 * (L.n - 1);
const foesAt = (L, list) => { for (const s of list) L.spawns.push(s); };
const guards = (L, x, y, w) => { // a crowd in front of the castle, bigger on every level
  const n = Math.min(7, 1 + Math.floor(L.n / 2)), kinds = ['bug', 'hedge', 'frog', 'pahis', 'boomer', 'thrower', 'cannon'];
  for (let i = 0; i < n; i++) L.spawns.push([kinds[(i + L.n) % kinds.length], Math.round(x + w * (i + .5) / n), y]);
};

/* ---------- five different ends for a level ---------- */
const endings = {
  zigzag(L, x) { // Drawing 4: stones, bugs, a zigzag climb, and the King's platform on top
    L.castle = x - 50;
    road(L, g(x, 0, 110), g(x + 200, 0, 110), g(x + 390, 0, 130), g(x + 600, 0, 800), p(x + 1170, -120, 210), p(x + 910, -230, 170), p(x + 1125, -340, 220), p(x + 150, -450, 900, 70));
    L.platforms.push(g(x + 1400, -1100, 500, 2000));
    L.arena = {x0: x + 150, x1: x + 1050, y: -450, lo: x + 280, hi: x + 820}; L.door = {x: x + 205, y: -450};
    L.flags.push({x: x + 650, y: 0}, {x: x + 1005, y: -450, arena: true}); L.chests.push({x: x + 345, y: -450, n: prize(L), king: true});
    L.signs.push({x: x + 750, y: 0, t: 'KING THIS WAY!\nCLIMB UP'});
    foesAt(L, [['bug', x + 455, 0], ['bug', x + 950, 0], ['bug', x + 1090, 0], ['bug', x + 1230, 0], ['cat', x + 1300, 0]]); if (L.n > 1) guards(L, x + 850, 0, 480);
    row(L, x + 35, -36, 2); row(L, x + 235, -36, 2); row(L, x + 435, -40, 1); row(L, x + 125, -110, 2); row(L, x + 1220, -160, 3); row(L, x + 960, -270, 3); row(L, x + 1190, -380, 3);
    L.end = x + 1900;
  },
  gate(L, x) { // spikes, then a wide arena on the ground with two ledges
    L.castle = x - 50; road(L, g(x, 0, 2100));
    for (const dx of [260, 440, 620]) L.spikes.push({x: x + dx, y: 0, w: 60});
    L.platforms.push(p(x + 1060, -120, 150), p(x + 1500, -120, 150), g(x + 2100, -900, 400, 1800));
    L.arena = {x0: x + 820, x1: x + 1990, y: 0, lo: x + 960, hi: x + 1830}; L.door = {x: x + 2040, y: 0};
    L.flags.push({x: x + 120, y: 0}, {x: x + 850, y: 0, arena: true}); L.chests.push({x: x + 1910, y: 0, n: prize(L), king: true});
    L.signs.push({x: x + 190, y: 0, t: 'WATCH YOUR\nBOTTOM!'}); foesAt(L, [['fly', x + 420, -150], ['fly', x + 620, -170]]); row(L, x + 275, -110, 1); row(L, x + 455, -110, 1); row(L, x + 635, -110, 1); row(L, x + 1090, -160, 3); row(L, x + 1530, -160, 3);
    L.end = x + 2500;
  },
  island(L, x) { // crumbling stairs up to a floating island
    L.castle = x - 50;
    road(L, g(x, 0, 520), crumbly(x + 590, -70, 110), crumbly(x + 780, -150, 110), crumbly(x + 970, -230, 110), p(x + 1160, -300, 1050, 70));
    L.platforms.push(g(x + 2330, -1000, 400, 1900)); L.arena = {x0: x + 1160, x1: x + 2210, y: -300, lo: x + 1380, hi: x + 2010}; L.door = {x: x + 2165, y: -300};
    L.flags.push({x: x + 60, y: 0}, {x: x + 1195, y: -300, arena: true}); L.chests.push({x: x + 2065, y: -300, n: prize(L), king: true});
    L.signs.push({x: x + 400, y: 0, t: 'THE STAIRS\nCRUMBLE! RUN!'}); guards(L, x + 200, 0, 300); row(L, x + 625, -110, 2); row(L, x + 815, -190, 2); row(L, x + 1005, -270, 2);
    L.end = x + 2700;
  },
  pit(L, x) { // over the wall and down into the fighting pit
    L.castle = x - 50;
    road(L, g(x, 0, 520), g(x + 520, -60, 160), g(x + 680, -120, 160), g(x + 840, -180, 160), g(x + 1000, 0, 1240));
    L.platforms.push(p(x + 1500, -125, 180), g(x + 2240, -900, 400, 1800)); L.arena = {x0: x + 1000, x1: x + 2130, y: 0, lo: x + 1210, hi: x + 1960}; L.door = {x: x + 2185, y: 0};
    L.flags.push({x: x + 60, y: 0}, {x: x + 1040, y: 0, arena: true}); L.chests.push({x: x + 2040, y: 0, n: prize(L), king: true});
    L.signs.push({x: x + 900, y: -180, t: 'NO WAY BACK!'}); guards(L, x + 180, 0, 330); foesAt(L, [['bug', x + 600, -60], ['hedge', x + 765, -120]]); row(L, x + 560, -100, 3); row(L, x + 720, -160, 3); row(L, x + 1530, -165, 4);
    L.end = x + 2640;
  },
  lifts(L, x) { // two lifts up to the King
    L.castle = x - 50;
    road(L, g(x, 0, 1400), mover(x + 1080, -130, 140, 0, 95, 4.2), p(x + 1270, -240, 130), mover(x + 1080, -345, 140, 0, 90, 4.2, 2), p(x + 130, -450, 900, 70));
    L.platforms.push(g(x + 1400, -1100, 500, 2000)); L.arena = {x0: x + 130, x1: x + 1030, y: -450, lo: x + 260, hi: x + 800}; L.door = {x: x + 185, y: -450};
    L.flags.push({x: x + 80, y: 0}, {x: x + 985, y: -450, arena: true}); L.chests.push({x: x + 325, y: -450, n: prize(L), king: true});
    L.signs.push({x: x + 960, y: 0, t: 'TAKE THE LIFT!'}); guards(L, x + 250, 0, 650); row(L, x + 1300, -280, 2); row(L, x + 1110, -290, 2);
    L.end = x + 1900;
  }
};
const ENDS = ['zigzag', 'gate', 'island', 'pit', 'lifts'];

function firstLevel(L) {
  L.platforms = [
    g(-500, -900, 300, 1800), g(-200, 0, 1020),
    g(910, 0, 590), p(1080, -110, 150), p(1290, -210, 150), g(1500, -60, 300),
    g(1920, 0, 780), p(2080, -110, 130), p(2260, -205, 130), p(2440, -110, 130),
    g(2800, 0, 110), g(3005, 0, 110), g(3210, 0, 130),
    g(3420, 0, 580), p(3970, -340, 190), p(4240, -330, 150),
    g(4110, 0, 450), p(4300, -120, 140), g(4680, 0, 320)
  ];
  L.vents = [{x: 3890, y: 0}, {x: 4500, y: 0}];
  L.flags = [{x: 40, y: 0}, {x: 960, y: 0}, {x: 1970, y: 0}, {x: 3470, y: 0}, {x: 4730, y: 0}];
  L.chests = [{x: 4090, y: -340, n: 25}, {x: 1375, y: -210, n: 10}];
  L.signs = [
    {x: 180, y: 0, t: 'RUN AND JUMP!'}, {x: 720, y: 0, t: 'FART IN THE AIR\nTO FLY HIGHER!'},
    {x: 1040, y: 0, t: 'BONK THE\nBADDIES!'}, {x: 3790, y: 0, t: 'STAND ON\nTHE STEAM!'}
  ];
  L.spawns = [
    ['bug', 560, 0], ['cat', 1180, 0], ['pahis', 1390, 0], ['bug', 1650, -60], ['pahis', 2200, 0], ['bug', 2325, -205], ['bug', 2560, 0], ['plant', 2640, 0],
    ['plant', 3275, 0], ['cat', 3580, 0], ['thrower', 3720, 0], ['bug', 4310, -330], ['plant', 4230, 0], ['thrower', 4400, 0], ['pahis', 4870, 0]
  ];
  row(L, 330, -34, 4); row(L, 815, -70, 4, 34, 60); row(L, 1105, -150, 4); row(L, 1540, -96, 4); row(L, 1810, -90, 4, 34, 60);
  row(L, 2105, -150, 3); row(L, 2285, -245, 3); row(L, 2465, -150, 3); row(L, 2835, -36, 2); row(L, 3040, -36, 2); row(L, 2925, -110, 2);
  row(L, 3500, -36, 4); row(L, 3890, -150, 1); row(L, 3890, -220, 1); row(L, 3890, -290, 1); row(L, 4270, -370, 3); row(L, 4330, -160, 3); row(L, 4585, -80, 3, 34, 30);
  endings.zigzag(L, 5100);
}

function laterLevel(L) {
  const n = L.n, hard = Math.min(1, (n - 2) / 14); let seed = n * 7919 + 13;
  const rnd = () => (seed = seed * 48271 % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)], int = (a, b) => Math.floor(a + rnd() * (b - a + 1));
  const foes = ['bug', 'cat', 'pahis', 'plant', 'fly', 'frog', ...(n > 2 ? ['hedge', 'thrower', 'boomer', 'pahis'] : []), ...(n > 3 ? ['cannon', 'mini', 'hedge'] : []), ...(n > 6 ? ['mini', 'cannon', 'boomer', 'thrower'] : [])];
  const crowd = Math.min(8, 3 + Math.floor(n / 2)), room = Math.min(320, n * 25), gap = Math.round(95 + 45 * hard), wide = Math.round(125 - 40 * hard), swing = 3.6 - 1.2 * hard;
  const big = new Set(['mini', 'thrower', 'cannon']);
  // Spread baddies over a stretch of ground, leaving room to land at its start.
  const fill = (x, y, w, m, list = foes) => { let b = 0; for (let i = 0; i < m; i++) { let k = pick(list); if (big.has(k) && ++b > 1 + hard) k = pick(['bug', 'hedge', 'frog']); L.spawns.push([k, Math.round(x + 170 + (w - 230) * (i + .5) / m), k === 'fly' ? y - 130 : y]); } };
  road(L, g(-200, 0, 1000)); L.platforms.push(g(-500, -900, 300, 1800)); L.flags.push({x: 40, y: 0});
  L.signs.push({x: 190, y: 0, t: `LEVEL ${n}: ${L.hard.name}\n${L.theme.name}`}); row(L, 420, -36, 5); fill(300, 0, 480, 3, ['bug', 'cat', 'fly', 'frog']);
  let x = 800;
  const fights = {
    field() { const w = int(560, 700) + room; road(L, g(x, 0, w)); L.platforms.push(p(x + 200, -110, 140), p(x + 400, -200, 130)); row(L, x + 225, -150, 3); row(L, x + 425, -240, 3); fill(x, 0, w, crowd); return w; },
    tower() { const w = 680 + room; road(L, g(x, 0, w)); L.platforms.push(p(x + 160, -110, 140), p(x + 330, -210, 140), p(x + 160, -310, 140), p(x + 340, -410, 150)); row(L, x + 195, -150, 3); row(L, x + 365, -250, 3); row(L, x + 195, -350, 3); L.chests.push({x: x + 415, y: -410, n: 25 + n * 5}); L.spawns.push(['bug', x + 400, -210], ['fly', x + 300, -330]); fill(x, 0, w, crowd); return w; },
    steam() { const w = 640 + room; road(L, g(x, 0, w)); L.platforms.push(p(x + 330, -330, 190), p(x + 580, -300, 130)); L.vents.push({x: x + 250, y: 0}); for (const y of [-150, -220, -290]) row(L, x + 250, y, 1); row(L, x + 360, -370, 4); L.chests.push({x: x + 650, y: -300, n: 20 + n * 4}); fill(x + 160, 0, w - 160, crowd - 1); return w; },
    steps() { let at = x; [[0, 230], [-60, 240], [-120, 260], [-60, 220]].forEach(([y, w], i) => { road(L, g(at, y, w)); row(L, at + 80, y - 36, 3); if (i) { const k = pick(foes); L.spawns.push([k, at + w / 2 + 20, k === 'fly' ? y - 120 : y]); } at += w; }); return at - x; }
  };
  const jumps = {
    stones() { let at = x; for (let i = 0; i < 4; i++) { const w = i === 2 ? 200 : wide; road(L, g(at, 0, w)); row(L, at + 34, -36, 2); if (i === 2) L.spawns.push([pick(['bug', 'plant', 'hedge']), at + 130, 0]); if (i === 1) L.spawns.push(['fly', at + 60, -140]); at += w + (i < 3 ? gap : 0); } return at - x; },
    bridge() { let at = x, y = 0; for (let i = 0; i < 6; i++) { road(L, p(at, y, wide)); row(L, at + 34, y - 38, 2); if (i % 2) L.spawns.push(['fly', at + 60, y - 120]); at += wide + (i < 5 ? gap - 6 : 0); y = i === 4 ? 0 : -pick([0, 45, 80]); } return at - x; },
    spikes() { const w = 760; road(L, g(x, 0, w)); for (let i = 0; i < 3; i++) { L.spikes.push({x: x + 170 + i * 180, y: 0, w: Math.round(50 + 40 * hard)}); row(L, x + 182 + i * 180, -120, 2); } fill(x + 60, 0, w - 60, 2 + Math.floor(n / 4), ['bug', 'fly', 'hedge', 'frog']); return w; },
    movers() { let at = x; road(L, g(at, 0, 130)); at += 130; for (let i = 0; i < 3; i++) { const side = i % 2 === 0, m = 60; at += gap + (side ? m : 0); road(L, side ? mover(at, -20, wide, m, 0, swing, i * 2) : mover(at, -50, wide, 0, 70, swing, i)); row(L, at + 30, side ? -80 : -150, 2); at += wide + (side ? m : 0); } at += gap; road(L, g(at, 0, 180)); L.spawns.push([pick(['cannon', 'plant', 'hedge']), at + 130, 0]); return at + 180 - x; },
    ...(n > 2 && {
      crumble() { let at = x, y = 0; road(L, g(at, 0, 130)); at += 130; for (let i = 0; i < 5; i++) { at += gap - 8; y = -pick([20, 60, 90]); road(L, crumbly(at, y, wide)); row(L, at + 30, y - 40, 2); at += wide; } at += gap - 8; road(L, g(at, 0, 170)); return at + 170 - x; },
      bounce() { road(L, g(x, 0, 330), g(x + 330, -235, 260), g(x + 590, 0, 160)); L.pads.push({x: x + 250, y: 0}); row(L, x + 250, -130, 1); row(L, x + 250, -200, 1); row(L, x + 380, -275, 4); L.spawns.push([pick(foes.filter(k => k !== 'fly')), x + 500, -235]); return 750; }
    }),
    ...(n > 3 && {
      blink() { let at = x; road(L, g(at, 0, 130)); at += 130; for (let i = 0; i < 4; i++) { at += gap - 6; road(L, blinker(at, -30 * (i % 3), wide + 20, i % 2 * 1.8)); row(L, at + 34, -30 * (i % 3) - 40, 2); at += wide + 20; } at += gap - 6; road(L, g(at, 0, 170)); return at + 170 - x; },
      tall() { let y = 0; road(L, g(x, 0, 300)); for (let i = 0; i < 4; i++) { y -= 105; road(L, (i === 1 ? crumbly : p)(x + (i % 2 ? 235 : 60), y, i % 2 ? 120 : 130)); } road(L, g(x + 430, -430, 220)); row(L, x + 480, -470, 4); L.spawns.push([pick(['cannon', 'hedge', 'mini']), x + 570, -430]); road(L, g(x + 650, 0, 220)); return 870; }
    }),
    ...(n > 5 && { // too wide for a jump: here you must fart in the air
      leap() { road(L, g(x, 0, 200)); L.signs.push({x: x + 100, y: 0, t: 'JUMP AND\nFART!'}); const far = Math.round(230 + 40 * hard); road(L, p(x + 200 + far, -20, 130), g(x + 330 + far * 2, 0, 200)); row(L, x + 250, -150, 4, 40, 40); row(L, x + 380 + far, -150, 4, 40, 40); L.spawns.push(['fly', x + 300 + far, -170]); return 530 + far * 2; }
    })
  };
  // Take turns between fighting and jumping. New kinds of jumps come first so that every level shows its own tricks.
  const count = Math.min(16, 7 + Math.floor(n * .6)), bag = {}; let last = '';
  const draw = (name, set) => { if (!bag[name]?.length) bag[name] = Object.keys(set); const free = bag[name].filter(k => k !== last), k = pick(free.length ? free : bag[name]); bag[name].splice(bag[name].indexOf(k), 1); last = k; return set[k]; };
  for (let i = 0; i < count; i++) {
    const jump = i % 2 === 1 || (n > 5 && rnd() < .25); x += Math.min(120, gap);
    const at = x, made = L.road.length; x += jump ? draw('jumps', jumps)() : draw('fights', fights)();
    if (i % 2 === 0 && L.road[made].solid) L.flags.push({x: at + 45, y: 0});
  }
  endings[ENDS[(n - 1) % ENDS.length]](L, Math.round(x + 100));
}

export function makeLevel(n) {
  const turn = n - 1 + Math.floor((n - 1) / KINGS.length); // later rounds mix Kings, worlds and castles in new ways
  const L = {n, theme: THEMES[n === 1 ? 0 : 1 + (n - 2) % (THEMES.length - 1)], boss: KINGS[turn % KINGS.length], hard: difficulty(n), road: [], platforms: [], vents: [], pads: [], spikes: [], flags: [], chests: [], signs: [], spawns: [], coins: []};
  (n === 1 ? firstLevel : laterLevel)(L); return L;
}
