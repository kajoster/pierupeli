// Everything that is easy to tune lives here: prices, damage, looks and the level itself.
export const GAME_URL = 'https://kajoster.github.io/pierupeli/';
export const MAX_PLAYERS = 10;
export const NET_VERSION = 2; // raise this when multiplayer messages change, so old and new games don't mix

export const WEAPONS = [
  {id: 'wood', name: 'Wooden Sword', price: 0, dmg: 1, reach: 62, wait: .32, info: 'A classic. Bonk!'},
  {id: 'plunger', name: 'Royal Plunger', price: 30, dmg: 2, reach: 78, wait: .36, info: 'Long reach, goes PLOP'},
  {id: 'blaster', name: 'Stink Blaster', price: 80, dmg: 2, shot: 620, wait: .34, info: 'Shoots stink balls'},
  {id: 'gold', name: 'Golden Sword', price: 160, dmg: 4, reach: 84, wait: .28, info: 'Fast, shiny and strong'},
  {id: 'bazooka', name: 'Fart Bazooka', price: 300, dmg: 7, shot: 520, blast: 95, wait: .8, info: 'Giant exploding farts'}
];
export const PETS = [
  {id: 'none', name: 'No pet', price: 0, info: 'Just you'},
  {id: 'bug', name: 'Coin Bug', price: 40, info: 'Pulls coins to you'},
  {id: 'cloud', name: 'Tiny Toot', price: 70, info: '2 extra farts in the air'},
  {id: 'skunk', name: 'Stinky Skunk', price: 120, info: 'Stinks at close baddies'},
  {id: 'dragon', name: 'Fart Dragon', price: 220, info: 'Spits green fire'}
];
export const HEART = {start: 5, max: 10, price: 50};
export const SKINS = ['#ffd23c', '#ff8a3d', '#ff5d73', '#ff8fd8', '#a77bff', '#4db4ff', '#4fd0a5', '#f4f1ea'];
export const HATS = ['none', 'cap', 'party', 'propeller', 'viking', 'crown'];
export const HAT_NAMES = {none: 'No hat', cap: 'Cap', party: 'Party', propeller: 'Propeller', viking: 'Viking', crown: 'Crown'};
export const GASES = ['#6cc24a', '#c9b929', '#e070d0', '#53b7f0', '#ff9a3c'];

// x = left edge, y = top (up is negative), w = width
const g = (x, y, w, h = 900) => ({x, y, w, h, solid: true});
const p = (x, y, w, h = 34) => ({x, y, w, h});
export const PLATFORMS = [
  g(-500, -900, 300, 1800), g(-200, 0, 1020),
  g(910, 0, 590), p(1080, -110, 150), p(1290, -210, 150), g(1500, -60, 300),
  g(1920, 0, 780), p(2080, -110, 130), p(2260, -205, 130), p(2440, -110, 130),
  g(2800, 0, 110), g(3005, 0, 110), g(3210, 0, 130),
  g(3420, 0, 580), p(3970, -340, 190), p(4240, -330, 150),
  g(4110, 0, 450), p(4300, -120, 140), g(4680, 0, 320),
  // Drawing 4: stones, bugs, zigzag climb, and the King's platform on top
  g(5100, 0, 110), g(5300, 0, 110), g(5490, 0, 130), g(5700, 0, 800),
  p(6270, -120, 210), p(6010, -230, 170), p(6225, -340, 220),
  {...p(5250, -450, 900, 70), arena: true}, g(6500, -1100, 500, 2000)
];
export const ARENA = {x0: 5250, x1: 6150, y: -450};
export const VENTS = [{x: 3890, y: 0}, {x: 4500, y: 0}];
export const FLAGS = [{x: 40, y: 0}, {x: 960, y: 0}, {x: 1970, y: 0}, {x: 3470, y: 0}, {x: 4730, y: 0}, {x: 5750, y: 0}, {x: 6105, y: -450}];
export const CHESTS = [{x: 4090, y: -340, n: 25}, {x: 1375, y: -210, n: 10}, {x: 5325, y: -450, n: 100, king: true}];
export const SIGNS = [
  {x: 180, y: 0, t: 'RUN AND JUMP!'}, {x: 720, y: 0, t: 'FART IN THE AIR\nTO FLY HIGHER!'},
  {x: 1040, y: 0, t: 'BONK THE\nBADDIES!'}, {x: 3790, y: 0, t: 'STAND ON\nTHE STEAM!'}, {x: 5850, y: 0, t: 'KING THIS WAY!\nCLIMB UP'}
];
export const SPAWNS = [
  ['bug', 560, 0], ['cat', 1180, 0], ['pahis', 1390, 0], ['bug', 1650, -60], ['pahis', 2200, 0], ['bug', 2325, -205], ['bug', 2560, 0], ['plant', 2640, 0],
  ['plant', 3275, 0], ['cat', 3580, 0], ['thrower', 3720, 0], ['bug', 4310, -330], ['plant', 4230, 0], ['thrower', 4400, 0], ['pahis', 4870, 0],
  ['bug', 5555, 0], ['bug', 6050, 0], ['bug', 6190, 0], ['bug', 6330, 0], ['cat', 6400, 0]
];
export const KINDS = {
  bug: {w: 34, h: 40, hp: 1, coins: 2, v: 55}, cat: {w: 78, h: 34, hp: 2, coins: 3, v: 35},
  pahis: {w: 92, h: 96, hp: 5, coins: 6, v: 50}, plant: {w: 58, h: 62, hp: 3, coins: 4, v: 0},
  thrower: {w: 62, h: 118, hp: 6, coins: 8, v: 28}
};
export const COINS = [];
const row = (x, y, n, dx = 38, arc = 0) => {
  for (let i = 0; i < n; i++) COINS.push({x: x + i * dx, y: y - Math.sin(i / Math.max(1, n - 1) * Math.PI) * arc});
};
row(330, -34, 4); row(815, -70, 4, 34, 60); row(1105, -150, 4); row(1540, -96, 4); row(1810, -90, 4, 34, 60);
row(2105, -150, 3); row(2285, -245, 3); row(2465, -150, 3); row(2835, -36, 2); row(3040, -36, 2); row(2925, -110, 2);
row(3500, -36, 4); row(3890, -150, 1); row(3890, -220, 1); row(3890, -290, 1); row(4270, -370, 3); row(4330, -160, 3); row(4585, -80, 3, 34, 30);
row(5135, -36, 2); row(5335, -36, 2); row(5535, -40, 1); row(5225, -110, 2); row(6320, -160, 3); row(6060, -270, 3); row(6290, -380, 3);
