// Everything that is easy to tune lives here: prices, damage, looks and the level itself.
export const GAME_URL = 'https://kajoster.github.io/pierupeli/';
export const MAX_PLAYERS = 10;
export const NET_VERSION = 3; // raise this when multiplayer messages change, so old and new games don't mix

// The more it costs, the better it is. dmg = harm per hit, wait = seconds between hits.
// reach = sword length. shot = bullet speed, n = bullets at once, blast = explosion size, pierce = flies through baddies.
export const WEAPONS = [
  {id: 'wood', name: 'Wooden Sword', price: 0, dmg: 1, reach: 62, wait: .32, info: 'A classic. Bonk!'},
  {id: 'plunger', name: 'Royal Plunger', price: 30, dmg: 2, reach: 78, wait: .36, info: 'Long reach, goes PLOP'},
  {id: 'brush', name: 'Toilet Brush', price: 60, dmg: 3, reach: 76, wait: .36, info: 'Scrubs baddies away'},
  {id: 'blaster', name: 'Stink Blaster', price: 100, dmg: 3, shot: 620, wait: .34, info: 'Shoots stink balls'},
  {id: 'gold', name: 'Golden Sword', price: 180, dmg: 5, reach: 84, wait: .3, info: 'Fast, shiny and strong'},
  {id: 'fan', name: 'Triple Tooter', price: 260, dmg: 3, shot: 600, n: 3, wait: .42, info: '3 stink balls at once'},
  {id: 'bazooka', name: 'Fart Bazooka', price: 350, dmg: 17, shot: 520, blast: 95, wait: .7, info: 'Giant exploding farts'},
  {id: 'hammer', name: 'Thunder Hammer', price: 550, dmg: 14, reach: 104, wait: .45, info: 'One huge BONK'},
  {id: 'laser', name: 'Toot Laser', price: 800, dmg: 8, shot: 1150, pierce: true, wait: .2, info: 'Super fast, goes through baddies'},
  {id: 'rainbow', name: 'Rainbow Sword', price: 1200, dmg: 16, reach: 108, wait: .28, shot: 640, sdmg: 10, pierce: true, life: .55, info: 'Slashes AND shoots rainbows'},
  {id: 'mega', name: "King's Mega Cannon", price: 2000, dmg: 45, shot: 600, blast: 165, wait: .6, info: 'The biggest boom of all'}
];
// speed and jump multiply, farts = extra air farts, armor = part of hits that do nothing, coins = extra coins per baddie
export const OUTFITS = [
  {id: 'none', name: 'Plain', price: 0, info: 'Just you'},
  {id: 'pirate', name: 'Pirate', price: 90, coins: 1, info: '+1 coin from every baddie'},
  {id: 'ninja', name: 'Ninja', price: 180, speed: 1.2, info: 'Runs 20% faster'},
  {id: 'hero', name: 'Superhero', price: 320, jump: 1.13, speed: 1.08, info: 'Jumps higher, runs faster'},
  {id: 'astro', name: 'Astronaut', price: 480, farts: 2, jump: 1.08, info: '2 extra air farts, higher jumps'},
  {id: 'knight', name: 'Knight', price: 750, armor: .5, info: 'Armor stops half of all hits'},
  {id: 'golden', name: 'Golden Legend', price: 1800, speed: 1.2, jump: 1.13, farts: 1, armor: .5, coins: 3, info: 'Everything at once!'}
];
export const PETS = [
  {id: 'none', name: 'No pet', price: 0, info: 'Just you'},
  {id: 'bug', name: 'Coin Bug', price: 40, info: 'Pulls coins to you'},
  {id: 'cloud', name: 'Tiny Toot', price: 70, info: '2 extra farts in the air'},
  {id: 'skunk', name: 'Stinky Skunk', price: 120, info: 'Stinks at close baddies'},
  {id: 'dragon', name: 'Fart Dragon', price: 220, info: 'Spits green fire'},
  {id: 'unicorn', name: 'Unicorn', price: 600, info: 'Heals 1 heart every 10 seconds'},
  {id: 'minik', name: 'Baby King', price: 1400, info: 'Throws strong exploding bombs'}
];
export const TANK = {max: 3, prices: [150, 350, 700]}; // extra air farts forever
export const HEART = {start: 5, max: 10, price: 50};
export const SKINS = ['#ffd23c', '#ff8a3d', '#ff5d73', '#ff8fd8', '#a77bff', '#4db4ff', '#4fd0a5', '#f4f1ea'];
export const HATS = ['none', 'cap', 'party', 'propeller', 'viking', 'crown'];
export const HAT_NAMES = {none: 'No hat', cap: 'Cap', party: 'Party', propeller: 'Propeller', viking: 'Viking', crown: 'Crown'};
export const GASES = ['#6cc24a', '#c9b929', '#e070d0', '#53b7f0', '#ff9a3c'];

export const KINDS = {
  bug: {w: 34, h: 40, hp: 1, coins: 2, v: 55}, cat: {w: 78, h: 34, hp: 2, coins: 3, v: 35},
  pahis: {w: 92, h: 96, hp: 5, coins: 6, v: 50}, plant: {w: 58, h: 62, hp: 3, coins: 4, v: 0},
  fly: {w: 40, h: 36, hp: 1, coins: 3, v: 80}, mini: {w: 72, h: 112, hp: 14, coins: 18, v: 45},
  thrower: {w: 62, h: 118, hp: 6, coins: 8, v: 28}
};
export const THEMES = [
  {name: 'FART MEADOWS'},
  {name: 'TOILET DESERT', sky: [[255, 190, 105], [255, 244, 214]], line: '#d9761a', body: '#ffeccc', hatch: '#f0b56a'},
  {name: 'FROZEN FARTLAND', sky: [[140, 196, 236], [241, 251, 255]], line: '#2f8fb8', body: '#e4fbff', hatch: '#8fd0e8'},
  {name: 'MIDNIGHT STINK', sky: [[44, 48, 104], [132, 122, 196]], line: '#6a4bd0', body: '#ddd6ff', hatch: '#a996ec', night: true},
  {name: 'LAVA BOTTOM', sky: [[238, 106, 84], [255, 216, 172]], line: '#c22f2f', body: '#ffdcd6', hatch: '#ee8a80'}
];

/* ---------- levels ----------
   Level 1 follows the original drawings. Every later level is built from small pieces with a fixed seed, so
   level 7 is always the same level 7 on every phone. x = left edge, y = top (up is negative), w = width. */
const g = (x, y, w, h = 900) => ({x, y, w, h, solid: true});
const p = (x, y, w, h = 34) => ({x, y, w, h});
const row = (L, x, y, n, dx = 38, arc = 0) => {
  for (let i = 0; i < n; i++) L.coins.push({x: x + i * dx, y: y - Math.sin(i / Math.max(1, n - 1) * Math.PI) * arc});
};

// Drawing 4: stones, bugs, zigzag climb, and the King's platform on top. Every level ends here.
function castle(L, x) {
  const row2 = (dx, y, n) => row(L, x + dx, y, n);
  L.castle = x - 50;
  L.platforms.push(g(x, 0, 110), g(x + 200, 0, 110), g(x + 390, 0, 130), g(x + 600, 0, 800), p(x + 1170, -120, 210), p(x + 910, -230, 170), p(x + 1125, -340, 220), p(x + 150, -450, 900, 70), g(x + 1400, -1100, 500, 2000));
  L.arena = {x0: x + 150, x1: x + 1050, y: -450}; L.door = {x: x + 205, y: -450};
  L.flags.push({x: x + 650, y: 0}, {x: x + 1005, y: -450, arena: true});
  L.chests.push({x: x + 345, y: -450, n: 100 + 25 * (L.n - 1), king: true});
  L.signs.push({x: x + 750, y: 0, t: 'KING THIS WAY!\nCLIMB UP'});
  L.spawns.push(['bug', x + 455, 0], ['bug', x + 950, 0], ['bug', x + 1090, 0], ['bug', x + 1230, 0], ['cat', x + 1300, 0]);
  if (L.n > 1) L.spawns.push(['thrower', x + 850, 0], ['fly', x + 1000, -300]);
  if (L.n > 3) L.spawns.push(['mini', x + 1150, 0]);
  row2(35, -36, 2); row2(235, -36, 2); row2(435, -40, 1); row2(125, -110, 2); row2(1220, -160, 3); row2(960, -270, 3); row2(1190, -380, 3);
  L.end = x + 1900;
}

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
  castle(L, 5100);
}

function laterLevel(L) {
  const n = L.n; let seed = n * 7919 + 13;
  const rnd = () => (seed = seed * 48271 % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)], int = (a, b) => Math.floor(a + rnd() * (b - a + 1));
  const foes = ['bug', 'cat', 'pahis', 'pahis', 'plant', 'thrower', 'fly', ...(n > 2 ? ['mini', 'pahis'] : []), ...(n > 4 ? ['mini', 'thrower'] : [])];
  const crowd = Math.min(5, 2 + Math.floor(n / 2)), gap = Math.min(125, 92 + n * 4);
  // Spread baddies over a stretch of ground, leaving room to land at its start.
  const fill = (x, y, w, m, list = foes) => { let big = 0; for (let i = 0; i < m; i++) { let k = pick(list); if ((k === 'mini' || k === 'thrower') && ++big > 1) k = 'bug'; const at = Math.round(x + 170 + (w - 230) * (i + .5) / m); L.spawns.push([k, at, k === 'fly' ? y - 130 : y]); } };
  L.platforms.push(g(-500, -900, 300, 1800), g(-200, 0, 1000)); L.flags.push({x: 40, y: 0});
  L.signs.push({x: 190, y: 0, t: `LEVEL ${n}\n${L.theme.name}`}); row(L, 420, -36, 5); fill(300, 0, 480, 2, ['bug', 'cat', 'fly']);
  let x = 800;
  const pieces = {
    field() { const w = int(560, 700); L.platforms.push(g(x, 0, w), p(x + 200, -110, 140), p(x + 400, -200, 130)); row(L, x + 225, -150, 3); row(L, x + 425, -240, 3); fill(x, 0, w, crowd); return w; },
    stones() { let at = x; for (let i = 0; i < 4; i++) { const w = i === 2 ? 210 : 115; L.platforms.push(g(at, 0, w)); row(L, at + 38, -36, 2); if (i === 2) L.spawns.push([pick(['bug', 'plant']), at + 140, 0]); if (i === 1) L.spawns.push(['fly', at + 60, -140]); at += w + (i < 3 ? gap : 0); } return at - x; },
    tower() { const w = 680; L.platforms.push(g(x, 0, w), p(x + 160, -110, 140), p(x + 330, -210, 140), p(x + 160, -310, 140), p(x + 340, -410, 150)); row(L, x + 195, -150, 3); row(L, x + 365, -250, 3); row(L, x + 195, -350, 3); L.chests.push({x: x + 415, y: -410, n: 20 + n * 3}); L.spawns.push(['bug', x + 400, -210], ['fly', x + 300, -330]); fill(x, 0, w, crowd); return w; },
    steam() { const w = 640; L.platforms.push(g(x, 0, w), p(x + 330, -330, 190), p(x + 580, -300, 130)); L.vents.push({x: x + 250, y: 0}); for (const y of [-150, -220, -290]) row(L, x + 250, y, 1); row(L, x + 360, -370, 4); L.chests.push({x: x + 650, y: -300, n: 15 + n * 2}); fill(x + 160, 0, w - 160, crowd - 1); return w; },
    steps() { let at = x; [[0, 230], [-60, 240], [-120, 260], [-60, 220]].forEach(([y, w], i) => { L.platforms.push(g(at, y, w)); row(L, at + 80, y - 36, 3); if (i) L.spawns.push([pick(i === 2 ? ['pahis', 'thrower', 'plant'] : ['bug', 'cat', 'pahis']), at + w / 2 + 20, y]); at += w; }); return at - x; },
    bridge() { let at = x, y = 0; for (let i = 0; i < 6; i++) { L.platforms.push(p(at, y, 130)); row(L, at + 45, y - 38, 2); if (i % 2) L.spawns.push(['fly', at + 60, y - 120]); at += 130 + (i < 5 ? 88 : 0); y = i === 4 ? 0 : -pick([0, 45, 80]); } return at - x; }
  };
  const count = Math.min(11, 6 + n); let bag = [], last = '';
  for (let i = 0; i < count; i++) {
    if (!bag.length) bag = Object.keys(pieces);
    const free = bag.filter(k => k !== last), k = free.length ? pick(free) : bag[0]; bag.splice(bag.indexOf(k), 1); last = k;
    x += gap; if (i % 2 === 0 && k !== 'bridge') L.flags.push({x: x + 50, y: 0}); x += pieces[k]();
  }
  castle(L, Math.round(x + 100));
}

export function makeLevel(n) {
  const L = {n, theme: THEMES[(n - 1) % THEMES.length], platforms: [], vents: [], flags: [], chests: [], signs: [], spawns: [], coins: []};
  (n === 1 ? firstLevel : laterLevel)(L); return L;
}
