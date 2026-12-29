// Everything that is easy to tune lives here: prices, damage, looks and the level itself.
export const GAME_URL = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : 'https://kajoster.github.io/pierupeli/';
export const MAX_PLAYERS = 10;
export const NET_VERSION = 6; // raise this when multiplayer messages change, so old and new games don't mix

// The more it costs, the better it is. dmg = harm per hit, wait = seconds between hits.
// level = the shop sells it only after you have reached that level. round = hits on both sides.
// dps = measured harm per second, used for the power bars and for balance() in main.js.
// reach = sword length. shot = bullet speed, n = bullets at once, blast = explosion size, pierce = flies through baddies.
export const WEAPONS = [
  {id: 'wood', name: 'Wooden Sword', price: 0, dps: 3, dmg: 1, reach: 62, wait: .32, info: 'A classic. Bonk!'},
  {id: 'plunger', name: 'Royal Plunger', price: 30, dps: 5.3, dmg: 2, reach: 78, wait: .36, info: 'Long reach, goes PLOP'},
  {id: 'yoyo', name: "Juuli's Yo-Yo", price: 45, dps: 7, dmg: 2, shot: 540, back: true, turn: .24, pierce: true, life: 1.6, wait: .55, info: 'Hits on the way out AND on the way back'},
  {id: 'brush', name: 'Toilet Brush', price: 60, dps: 8, dmg: 3, reach: 76, wait: .36, info: 'Scrubs baddies away'},
  {id: 'gloves', name: "Edvin's Boxing Gloves", price: 80, dps: 9, dmg: 2, reach: 58, wait: .22, fx: 'push', info: 'Super quick punches, push baddies away'},
  {id: 'blaster', name: 'Stink Blaster', price: 100, dps: 10, dmg: 3, shot: 620, wait: .3, info: 'Shoots stink balls'},
  {id: 'hockey', name: "Lenni's Hockey Stick", price: 130, dps: 14, dmg: 3, reach: 76, wait: .36, shot: 520, sdmg: 2, slide: true, pierce: true, life: .9, info: 'Hits AND shoots a puck along the ground'},
  {id: 'sisu', name: 'Sisublaster', price: 155, dps: 15, dmg: 2, shot: 330, poop: 3, wait: .8, info: 'Shoots stinky POOPS that stay on the ground and hurt for 3 seconds'},
  {id: 'gold', name: 'Golden Sword', price: 180, dps: 16, dmg: 5, reach: 84, wait: .3, info: 'Fast, shiny and strong'},
  {id: 'boom', name: 'Boomerang Banana', price: 220, dps: 17, dmg: 5, shot: 560, back: true, pierce: true, life: 2.4, wait: .55, info: 'Flies out, comes back and hits twice'},
  {id: 'fan', name: 'Triple Tooter', price: 260, dps: 21, dmg: 3, shot: 600, n: 3, wait: .42, info: '3 stink balls at once'},
  {id: 'bazooka', name: 'Fart Bazooka', price: 350, dps: 25, dmg: 17, shot: 520, blast: 95, wait: .7, info: 'Giant exploding farts'},
  {id: 'spray', name: 'Skunk Spray', price: 420, dps: 28, dmg: 3, shot: 430, n: 3, life: .42, fx: 'poison', wait: .4, info: 'POISON: baddies keep losing health'},
  {id: 'ice', name: 'Ice Blower', price: 480, dps: 22, dmg: 7, shot: 640, fx: 'ice', wait: .32, info: 'FREEZES baddies, slows Kings'},
  {id: 'hammer', name: 'Thunder Hammer', price: 550, dps: 31, dmg: 14, reach: 104, wait: .45, info: 'One huge BONK'},
  {id: 'mine', name: 'Stink Mines', price: 650, dps: 46, dmg: 32, shot: 210, mine: true, blast: 110, life: 14, wait: .7, info: 'TRAPS: drop them and lure baddies in'},
  {id: 'laser', name: 'Toot Laser', price: 800, dps: 49, dmg: 10, shot: 1150, pierce: true, wait: .2, info: 'Super fast, goes through baddies'},
  {id: 'chain', name: 'Lightning Rod', price: 1000, dps: 54, dmg: 22, chain: 4, wait: .4, info: 'LIGHTNING jumps to 4 baddies'},
  {id: 'rainbow', name: 'Rainbow Sword', price: 1200, dps: 61, dmg: 12, reach: 108, wait: .28, shot: 640, sdmg: 5, pierce: true, life: .55, info: 'Slashes AND shoots rainbows'},
  {id: 'bees', name: 'Bee Launcher', price: 1500, dps: 78, dmg: 14, shot: 460, n: 2, seek: true, life: 2.2, wait: .36, info: 'HOMING bees find baddies by themselves'},
  {id: 'vamp', name: 'Heart Blade', price: 1700, dps: 84, dmg: 26, reach: 112, wait: .3, vamp: 9, info: 'HEALS you: 1 heart for every 9 hits'},
  {id: 'mega', name: "King's Mega Cannon", price: 2000, dps: 93, dmg: 56, shot: 600, blast: 165, wait: .6, info: 'The biggest boom of all'},
  {id: 'duck', name: 'Angry Ducks', price: 2200, dps: 113, level: 5, dmg: 30, shot: 330, n: 2, bounce: true, pierce: true, life: 3.2, wait: .55, info: 'BOUNCE along the ground and bite everyone'},
  {id: 'storm', name: 'Storm Cloud', price: 3000, dps: 130, level: 7, dmg: 78, storm: 3, wait: .6, info: 'Lightning from the SKY hits the 3 closest baddies'},
  {id: 'hole', name: 'Black Hole Gun', price: 4000, dps: 160, dmg: 36, shot: 420, hole: true, life: 2.8, wait: 1, info: 'SUCKS baddies in and crushes them'},
  {id: 'split', name: 'Burrito Bomb', price: 5000, dps: 196, level: 10, dmg: 42, shot: 520, blast: 130, split: 5, wait: .65, info: 'Explodes, then 5 small ones EXPLODE too'},
  {id: 'breath', name: 'Chili Breath', price: 6500, dps: 239, level: 13, dmg: 12, shot: 520, n: 3, life: .5, pierce: true, fx: 'poison', wait: .16, info: 'A wall of FIRE. They keep burning'},
  {id: 'galaxy', name: 'Galaxy Sword', price: 9000, dps: 372, level: 17, dmg: 70, reach: 135, wait: .32, round: true, shot: 480, sdmg: 18, n: 3, seek: true, life: 1.8, info: 'Hits both sides and shoots HOMING stars'},
  {id: 'ruusa', name: 'Ruusa', price: 12000, dps: 480, dmg: 95, reach: 130, wait: .3, round: true, fx: 'push', shot: 560, sdmg: 12, n: 5, pierce: true, life: .75, info: 'THE BEST: whirls around, sends baddies flying and shoots GLITTER'}
];
// speed and jump multiply, dry = small stink clouds do nothing, farts = extra air farts, armor = part of hits that do nothing, coins = extra coins per baddie
export const OUTFITS = [
  {id: 'none', name: 'Plain', price: 0, info: 'Just you'},
  {id: 'card', name: "Edvin's Box Armor", price: 50, armor: .15, info: 'Cardboard! Stops 15% of hits'},
  {id: 'pirate', name: 'Pirate', price: 90, coins: 1, info: '+1 coin from every baddie'},
  {id: 'rain', name: "Juuli's Raincoat", price: 130, dry: true, info: 'Small stink clouds cannot hurt you'},
  {id: 'ninja', name: 'Ninja', price: 180, speed: 1.2, info: 'Runs 20% faster'},
  {id: 'goalie', name: "Lenni's Goalie Armor", price: 260, armor: .3, info: 'Stops 30% of hits'},
  {id: 'hero', name: 'Superhero', price: 320, jump: 1.13, speed: 1.08, info: 'Jumps higher, runs faster'},
  {id: 'astro', name: 'Astronaut', price: 480, farts: 2, jump: 1.08, info: '2 extra air farts, higher jumps'},
  {id: 'knight', name: 'Knight', price: 750, armor: .5, info: 'Armor stops half of all hits'},
  {id: 'golden', name: 'Golden Legend', price: 1800, speed: 1.2, jump: 1.13, farts: 1, armor: .5, coins: 3, info: 'Everything at once!'}
];
export const PETS = [
  {id: 'none', name: 'No pet', price: 0, info: 'Just you'},
  {id: 'bug', name: 'Coin Bug', price: 40, info: 'Pulls coins to you'},
  {id: 'hamster', name: "Juuli's Hamster", price: 55, info: 'Digs up a coin every now and then when you run'},
  {id: 'cloud', name: 'Tiny Toot', price: 70, info: '2 extra farts in the air'},
  {id: 'puppy', name: "Edvin's Puppy", price: 95, dps: 2, info: 'Runs at baddies and nips them'},
  {id: 'skunk', name: 'Stinky Skunk', price: 120, dps: 1, info: 'Stinks at close baddies'},
  {id: 'turtle', name: 'Shield Turtle', price: 200, info: 'Blocks 1 hit every 12 seconds'},
  {id: 'dragon', name: 'Fart Dragon', price: 220, dps: 3, info: 'Spits green fire'},
  {id: 'ghost', name: 'Ghost Buddy', price: 350, info: 'Falling never costs a heart'},
  {id: 'unicorn', name: 'Unicorn', price: 600, info: 'Heals 1 heart every 10 seconds'},
  {id: 'penguin', name: 'Ice Penguin', price: 900, dps: 1, info: 'Freezes close baddies again and again'},
  {id: 'minik', name: 'Baby King', price: 1400, dps: 6, info: 'Throws strong exploding bombs'},
  {id: 'phoenix', name: 'Phoenix', price: 2500, info: 'Brings you back to life once per level'},
  {id: 'fiinu', name: 'Fiinu the Cat', price: 4000, dps: 27, info: 'THE BEST: scratches, bites, brings coins and purrs you healthy'},
  {id: 'edwin', name: 'Edwin', price: 1, dps: 17, gift: true, info: 'Small but super strong friend. Give AirPods to Edwin King!'}
];
export const PODS = {price: 900, boost: 1.25}; // stronger hits while you have them, or a present for Edwin King
// One at a time, used with the POWER button. wait = seconds before it works again.
export const ABILITIES = [
  {id: 'rocket', name: 'Rocket Butt', price: 250, wait: 8, info: 'FLY up fast. Great for hard jumps'},
  {id: 'bubble', name: 'Fart Bubble', price: 500, wait: 16, time: 4, info: 'Nothing can hurt you for 4 seconds'},
  {id: 'tornado', name: 'Fart Tornado', price: 850, wait: 9, info: 'A spinning storm carries baddies away'},
  {id: 'freeze', name: 'Brain Freeze', price: 1300, level: 3, wait: 16, info: 'FREEZES everyone close to you, slows Kings'},
  {id: 'blast', name: 'Mega Fart', price: 2000, level: 4, wait: 14, dmg: 60, info: 'One giant fart blows up everything near you'},
  {id: 'giant', name: 'Giant Mode', price: 3500, level: 6, wait: 24, time: 8, info: 'You are HUGE: double damage, no hits for 8 seconds'}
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
// size = how big (1 is normal), quick = pauses, might = how far his hits throw you, sits = never walks, lines = what the boss says.
// look = what he throws, sky/line/body/hatch = the colours of his castle.
export const KINGS = [
  {id: 'ape', name: 'KING', moves: ['throw', 'throw', 'jump', 'charge'], mad: ['fart', 'fart'], look: 'bomb', color: '#1b8fe0', sky: [[226, 150, 226], [255, 236, 250]], line: '#c935b5', body: '#ffe3fa', hatch: '#dd6fcd'},
  {id: 'edwin', name: 'EDWIN KING', size: .62, quick: .9, might: 1.3, tough: .75, moves: ['hops', 'charge', 'rock', 'jump'], mad: ['charge', 'rock', 'fart'], look: 'rock', color: '#2f8a2f', lines: ['SMALL BUT STRONG!', 'I LIFT ROCKS!', 'LOUDER MUSIC!', 'TOO SLOW!'], sky: [[128, 206, 250], [255, 246, 200]], line: '#2f8a2f', body: '#e6f8d8', hatch: '#93d077'},
  {id: 'toilet', name: 'TOILET KING', moves: ['throw', 'hops', 'pull', 'hops'], mad: ['fart', 'rain'], look: 'poop', color: '#1478c4', sky: [[120, 206, 214], [228, 250, 246]], line: '#1f8f96', body: '#e0f8f6', hatch: '#7fcdd0'},
  {id: 'anni', name: 'ANNI QUEEN', queen: true, moves: ['blast', 'toot', 'cloud', 'blast'], mad: ['blast', 'cloud', 'toot'], look: 'fart', color: '#c9358a', lines: ['OOPS!', 'THAT WAS NOT ME!', 'SMELL THIS!', 'HERE COMES A BIG ONE!'], sky: [[255, 170, 200], [255, 244, 214]], line: '#c9358a', body: '#ffe6f1', hatch: '#f29cc4'},
  {id: 'ice', name: 'ICE KING', moves: ['fan', 'rain', 'charge', 'fan'], mad: ['home', 'hops'], look: 'ice', color: '#2f8fb8', sky: [[120, 176, 236], [236, 246, 255]], line: '#3b6fd1', body: '#e6f0ff', hatch: '#9bbcf0'},
  {id: 'lenny', name: 'LENNY KING', sits: true, moves: ['fan', 'blast', 'slide', 'goal'], mad: ['slide', 'goal', 'blast'], look: 'puck', color: '#a8431f', lines: ['ONE MORE GAME!', 'DO NOT BLOCK THE TV!', 'WHAT A SHOT!', 'PRRRT! NICE.'], sky: [[92, 96, 160], [232, 214, 240]], line: '#7a4a2b', body: '#fbeedd', hatch: '#d9ab82'},
  {id: 'ghost', name: 'GHOST KING', moves: ['port', 'home', 'fan', 'port'], mad: ['rain', 'charge'], look: 'ghost', color: '#6a4bd0', sky: [[70, 50, 120], [170, 140, 210]], line: '#4b3796', body: '#e2d8ff', hatch: '#a48fe0', night: true},
  {id: 'hessu', name: 'HESSU KING', moves: ['fan', 'laugh', 'home', 'rain'], mad: ['beam', 'laugh', 'rain'], look: 'reel', color: '#7a35c9', lines: ['JUST ONE MORE REEL!', 'WAIT, THIS IS FUNNY!', 'SWIPE!', 'LIKE!'], sky: [[178, 120, 240], [255, 214, 236]], line: '#7a35c9', body: '#f3e6ff', hatch: '#c79bf0'},
  {id: 'dragon', name: 'DRAGON KING', fly: true, moves: ['fan', 'jump', 'rain', 'fan'], mad: ['beam', 'home'], look: 'fire', color: '#c2410c', sky: [[250, 130, 80], [255, 226, 180]], line: '#a8321e', body: '#ffe2d0', hatch: '#ee9a72'},
  {id: 'robo', name: 'ROBO KING', moves: ['beam', 'home', 'charge', 'beam'], mad: ['rain', 'jump'], look: 'missile', color: '#59627f', sky: [[150, 160, 190], [236, 240, 250]], line: '#59627f', body: '#e8ebf5', hatch: '#a3abc4'}
];

// How hard is level n? The words change along the way and the numbers never stop growing.
const TIERS = [[1, 'EASY'], [2, 'MEDIUM'], [4, 'HARD'], [6, 'HARDER'], [8, 'SUPER HARD'], [11, 'CRAZY'], [15, 'INSANE'], [20, 'NIGHTMARE'], [30, 'IMPOSSIBLE']];
export function difficulty(n) {
  const i = TIERS.findLastIndex(t => n >= t[0]), m = n - 1;
  return {name: TIERS[i][1], tier: i,
    dps: Math.min(420, 4 + 4.6 * m + .22 * m * m), // the weapon strength players usually have here, see balance() in main.js
    // tier 0 is easy
    foeHp: 1 + .4 * m + .03 * m * m, foeSpeed: Math.min(1.8, 1 + .07 * m), foeWait: Math.max(.5, 1 - .05 * m),
    kingHp: 150 * (1 + 1.1 * m + .17 * m * m), kingQuick: Math.max(.45, 1 - .06 * m), more: Math.min(5, Math.floor(m / 3)), kingBite: n >= 12 ? 2 : 1, combo: Math.min(.6, Math.max(0, (n - 5) * .07))};
}
