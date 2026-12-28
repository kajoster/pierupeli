// Everything that is easy to tune lives here: prices, damage, looks and the level itself.
export const GAME_URL = 'https://kajoster.github.io/pierupeli/';
export const MAX_PLAYERS = 10;
export const NET_VERSION = 4; // raise this when multiplayer messages change, so old and new games don't mix

// The more it costs, the better it is. dmg = harm per hit, wait = seconds between hits.
// reach = sword length. shot = bullet speed, n = bullets at once, blast = explosion size, pierce = flies through baddies.
export const WEAPONS = [
  {id: 'wood', name: 'Wooden Sword', price: 0, dmg: 1, reach: 62, wait: .32, info: 'A classic. Bonk!'},
  {id: 'plunger', name: 'Royal Plunger', price: 30, dmg: 2, reach: 78, wait: .36, info: 'Long reach, goes PLOP'},
  {id: 'brush', name: 'Toilet Brush', price: 60, dmg: 3, reach: 76, wait: .36, info: 'Scrubs baddies away'},
  {id: 'blaster', name: 'Stink Blaster', price: 100, dmg: 3, shot: 620, wait: .34, info: 'Shoots stink balls'},
  {id: 'gold', name: 'Golden Sword', price: 180, dmg: 5, reach: 84, wait: .3, info: 'Fast, shiny and strong'},
  {id: 'boom', name: 'Boomerang Banana', price: 220, dmg: 5, shot: 560, back: true, pierce: true, life: 2.4, wait: .55, info: 'Flies out, comes back and hits twice', power: .45},
  {id: 'fan', name: 'Triple Tooter', price: 260, dmg: 3, shot: 600, n: 3, wait: .42, info: '3 stink balls at once'},
  {id: 'bazooka', name: 'Fart Bazooka', price: 350, dmg: 17, shot: 520, blast: 95, wait: .7, info: 'Giant exploding farts'},
  {id: 'spray', name: 'Skunk Spray', price: 420, dmg: 3, shot: 430, n: 3, life: .42, fx: 'poison', wait: .4, info: 'POISON: baddies keep losing health', power: .6},
  {id: 'ice', name: 'Ice Blower', price: 480, dmg: 7, shot: 640, fx: 'ice', wait: .32, info: 'FREEZES baddies, slows Kings', power: .62},
  {id: 'hammer', name: 'Thunder Hammer', price: 550, dmg: 14, reach: 104, wait: .45, info: 'One huge BONK'},
  {id: 'mine', name: 'Stink Mines', price: 650, dmg: 32, shot: 210, mine: true, blast: 110, life: 14, wait: .7, info: 'TRAPS: drop them and lure baddies in', power: .7},
  {id: 'laser', name: 'Toot Laser', price: 800, dmg: 8, shot: 1150, pierce: true, wait: .2, info: 'Super fast, goes through baddies'},
  {id: 'chain', name: 'Lightning Rod', price: 1000, dmg: 15, chain: 4, wait: .4, info: 'LIGHTNING jumps to 4 baddies', power: .78},
  {id: 'rainbow', name: 'Rainbow Sword', price: 1200, dmg: 16, reach: 108, wait: .28, shot: 640, sdmg: 10, pierce: true, life: .55, info: 'Slashes AND shoots rainbows'},
  {id: 'bees', name: 'Bee Launcher', price: 1500, dmg: 13, shot: 460, n: 2, seek: true, life: 2.2, wait: .36, info: 'HOMING bees find baddies by themselves', power: .88},
  {id: 'vamp', name: 'Heart Blade', price: 1700, dmg: 24, reach: 112, wait: .3, vamp: 9, info: 'HEALS you: 1 heart for every 9 hits', power: .92},
  {id: 'mega', name: "King's Mega Cannon", price: 2000, dmg: 45, shot: 600, blast: 165, wait: .6, info: 'The biggest boom of all', power: .95},
  {id: 'hole', name: 'Black Hole Gun', price: 4000, dmg: 28, shot: 420, hole: true, life: 2.8, wait: 1, info: 'SUCKS baddies in and crushes them', power: 1}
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
  {id: 'turtle', name: 'Shield Turtle', price: 200, info: 'Blocks 1 hit every 12 seconds'},
  {id: 'dragon', name: 'Fart Dragon', price: 220, info: 'Spits green fire'},
  {id: 'ghost', name: 'Ghost Buddy', price: 350, info: 'Falling never costs a heart'},
  {id: 'unicorn', name: 'Unicorn', price: 600, info: 'Heals 1 heart every 10 seconds'},
  {id: 'penguin', name: 'Ice Penguin', price: 900, info: 'Freezes close baddies again and again'},
  {id: 'minik', name: 'Baby King', price: 1400, info: 'Throws strong exploding bombs'},
  {id: 'phoenix', name: 'Phoenix', price: 2500, info: 'Brings you back to life once per level'}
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
  frog: {w: 50, h: 46, hp: 3, coins: 4, v: 0}, hedge: {w: 58, h: 42, hp: 4, coins: 5, v: 75, spiky: true},
  boomer: {w: 48, h: 56, hp: 2, coins: 5, v: 40}, cannon: {w: 64, h: 56, hp: 6, coins: 7, v: 0, spiky: true},
  thrower: {w: 62, h: 118, hp: 6, coins: 8, v: 28}
};

// Every King fights in his own way. moves = what he can do, mad = extra moves when he has lost half his health.
// look = what he throws, sky/line/body/hatch = the colours of his castle.
export const KINGS = [
  {id: 'ape', name: 'KING', moves: ['throw', 'throw', 'jump', 'charge'], mad: ['fart', 'fart'], look: 'bomb', color: '#1b8fe0', sky: [[226, 150, 226], [255, 236, 250]], line: '#c935b5', body: '#ffe3fa', hatch: '#dd6fcd'},
  {id: 'toilet', name: 'TOILET KING', moves: ['throw', 'hops', 'pull', 'hops'], mad: ['fart', 'rain'], look: 'poop', color: '#1478c4', sky: [[120, 206, 214], [228, 250, 246]], line: '#1f8f96', body: '#e0f8f6', hatch: '#7fcdd0'},
  {id: 'ice', name: 'ICE KING', moves: ['fan', 'rain', 'charge', 'fan'], mad: ['home', 'hops'], look: 'ice', color: '#2f8fb8', sky: [[120, 176, 236], [236, 246, 255]], line: '#3b6fd1', body: '#e6f0ff', hatch: '#9bbcf0'},
  {id: 'ghost', name: 'GHOST KING', moves: ['port', 'home', 'fan', 'port'], mad: ['rain', 'charge'], look: 'ghost', color: '#6a4bd0', sky: [[70, 50, 120], [170, 140, 210]], line: '#4b3796', body: '#e2d8ff', hatch: '#a48fe0', night: true},
  {id: 'dragon', name: 'DRAGON KING', fly: true, moves: ['fan', 'jump', 'rain', 'fan'], mad: ['beam', 'home'], look: 'fire', color: '#c2410c', sky: [[250, 130, 80], [255, 226, 180]], line: '#a8321e', body: '#ffe2d0', hatch: '#ee9a72'},
  {id: 'robo', name: 'ROBO KING', moves: ['beam', 'home', 'charge', 'beam'], mad: ['rain', 'jump'], look: 'missile', color: '#59627f', sky: [[150, 160, 190], [236, 240, 250]], line: '#59627f', body: '#e8ebf5', hatch: '#a3abc4'}
];

// How hard is level n? The words change along the way and the numbers never stop growing.
const TIERS = [[1, 'EASY'], [2, 'MEDIUM'], [4, 'HARD'], [6, 'HARDER'], [8, 'SUPER HARD'], [11, 'CRAZY'], [15, 'INSANE'], [20, 'NIGHTMARE'], [30, 'IMPOSSIBLE']];
export function difficulty(n) {
  const i = TIERS.findLastIndex(t => n >= t[0]), m = n - 1;
  return {name: TIERS[i][1], tier: i, // tier 0 is easy
    foeHp: 1 + .4 * m + .03 * m * m, foeSpeed: Math.min(1.8, 1 + .07 * m), foeWait: Math.max(.5, 1 - .05 * m),
    kingHp: 150 * (1 + 1.1 * m + .2 * m * m), kingQuick: Math.max(.45, 1 - .06 * m), more: Math.min(5, Math.floor(m / 3)), kingBite: n >= 8 ? 2 : 1, combo: Math.min(.6, Math.max(0, (n - 5) * .07))};
}
