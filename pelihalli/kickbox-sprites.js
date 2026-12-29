// Hahmot piirretään pikseli kerrallaan pieneen puskuriin, joka sitten käännetään, pyöritetään ja hajotetaan palasiksi.
const CELL = 72, FEET_X = 36, FEET_Y = 62, INK = '#080818';
const u32 = {};
const rgba = c => u32[c] ??= (() => { const n = parseInt(c.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; })();

// Kauppa: hinta 0 = ilmainen
const WARES = {
  skin: { name: 'Iho', items: [
    { id: 'peach', name: 'Vaalea', c: '#fcbc94', d: '#e08858' }, { id: 'tan', name: 'Ruskea', c: '#c87840', d: '#984c18' },
    { id: 'dark', name: 'Tumma', c: '#885020', d: '#5c3008' }, { id: 'green', name: 'Örkki', c: '#78d048', d: '#389810', price: 40 },
    { id: 'blue', name: 'Alien', c: '#68b8fc', d: '#2878e0', price: 60 }, { id: 'metal', name: 'Robotti', c: '#c0c8d8', d: '#7c88a0', price: 150 }] },
  hair: { name: 'Hiukset', items: [
    { id: 'short', name: 'Lyhyt' }, { id: 'none', name: 'Kalju' }, { id: 'long', name: 'Pitkä' },
    { id: 'spiky', name: 'Piikit', price: 20 }, { id: 'mohawk', name: 'Irokeesi', price: 40 }, { id: 'afro', name: 'Afro', price: 50 }] },
  dye: { name: 'Hiusväri', items: [
    { id: 'brown', name: 'Ruskea', c: '#703800' }, { id: 'black', name: 'Musta', c: '#282838' }, { id: 'blond', name: 'Vaalea', c: '#f8d848' },
    { id: 'red', name: 'Punainen', c: '#e84018' }, { id: 'pink', name: 'Pinkki', c: '#fc68c0', price: 15 }, { id: 'lime', name: 'Vihreä', c: '#38d838', price: 15 }] },
  hat: { name: 'Hattu', items: [
    { id: 'none', name: 'Ei hattua' }, { id: 'band', name: 'Huivi', price: 15 }, { id: 'cap', name: 'Lippis', price: 30 },
    { id: 'guard', name: 'Kypärä', price: 60 }, { id: 'horns', name: 'Sarvet', price: 90 }, { id: 'wizard', name: 'Velho', price: 140 }, { id: 'crown', name: 'Kruunu', price: 300 }] },
  shirt: { name: 'Paita', items: [
    { id: 'red', name: 'Punainen', c: '#e40028', d: '#a00018' }, { id: 'blue', name: 'Sininen', c: '#0070ec', d: '#0040a8' }, { id: 'none', name: 'Ei paitaa' },
    { id: 'stripe', name: 'Raidat', c: '#fcfcfc', d: '#e40028', price: 25 }, { id: 'star', name: 'Tähti', c: '#2038ec', d: '#101c98', price: 50 },
    { id: 'gi', name: 'Karate', c: '#fcfcfc', d: '#b8c0d0', price: 80 }, { id: 'suit', name: 'Puku', c: '#383850', d: '#202030', price: 120 }, { id: 'gold', name: 'Kulta', c: '#f8b800', d: '#b87000', price: 250 }] },
  pants: { name: 'Housut', items: [
    { id: 'blue', name: 'Siniset', c: '#0058f8', d: '#fcfcfc' }, { id: 'black', name: 'Mustat', c: '#303048', d: '#e40028' }, { id: 'white', name: 'Valkoiset', c: '#e8e8f0', d: '#0058f8' },
    { id: 'green', name: 'Vihreät', c: '#00a800', d: '#f8d848', price: 15 }, { id: 'pink', name: 'Pinkit', c: '#f858a8', d: '#fcfcfc', price: 20 }, { id: 'gold', name: 'Kultaiset', c: '#f8b800', d: '#e40028', price: 180 }] },
  glove: { name: 'Hanskat', items: [
    { id: 'red', name: 'Punaiset', c: '#e40028', d: '#fc7888' }, { id: 'green', name: 'Vihreät', c: '#00a800', d: '#88f888' }, { id: 'blue', name: 'Siniset', c: '#0070ec', d: '#88c8fc', price: 15 },
    { id: 'black', name: 'Mustat', c: '#383850', d: '#8888a8', price: 30 }, { id: 'purple', name: 'Violetit', c: '#9020d8', d: '#d898fc', price: 45 }, { id: 'gold', name: 'Kultaiset', c: '#f8b800', d: '#fcf0a0', price: 200 }] },
};
const ware = (k, id) => WARES[k].items.find(i => i.id === id) || WARES[k].items[0];
const DEFAULT_LOOK = { skin: 'peach', hair: 'short', dye: 'brown', hat: 'none', shirt: 'red', pants: 'blue', glove: 'red' };
const L = (skin, hair, dye, hat, shirt, pants, glove) => ({ skin, hair, dye, hat, shirt, pants, glove });
const BOTS = [
  { name: 'NALLE', look: L('peach', 'none', 'brown', 'none', 'stripe', 'white', 'blue') },
  { name: 'VIHERI', look: L('tan', 'short', 'lime', 'none', 'blue', 'green', 'green') },
  { name: 'LETTI', look: L('peach', 'long', 'blond', 'band', 'blue', 'pink', 'red') },
  { name: 'PIIKKI', look: L('dark', 'spiky', 'pink', 'none', 'none', 'black', 'purple') },
  { name: 'MESTARI', look: L('tan', 'none', 'black', 'band', 'gi', 'white', 'black') },
  { name: 'PUNKKARI', look: L('peach', 'mohawk', 'lime', 'none', 'suit', 'black', 'green') },
  { name: 'ALIEN', look: L('blue', 'none', 'black', 'guard', 'star', 'blue', 'purple') },
  { name: 'PEIKKO', look: L('green', 'long', 'red', 'horns', 'none', 'black', 'red') },
  { name: 'ROBO', look: L('metal', 'none', 'black', 'wizard', 'star', 'pink', 'blue') },
  { name: 'KUNINGAS', look: L('dark', 'afro', 'black', 'crown', 'gold', 'gold', 'gold') },
];

const raw = new Uint32Array(CELL * CELL), out = new Uint32Array(CELL * CELL);
function rect(x, y, w, h, c) {
  const v = rgba(c); x = Math.round(x) + FEET_X; y = Math.round(y) + FEET_Y;
  for (let j = Math.max(0, y); j < Math.min(CELL, y + h); j++) for (let i = Math.max(0, x); i < Math.min(CELL, x + w); i++) raw[j * CELL + i] = v;
}
function limb(x0, y0, x1, y1, s, c) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / 2));
  for (let i = 0; i <= n; i++) rect(x0 + (x1 - x0) * i / n - s / 2, y0 + (y1 - y0) * i / n - s / 2, s, s, c);
}
function glove(x, y, g) { rect(x - 4, y - 4, 8, 8, g.c); rect(x - 5, y - 3, 10, 6, g.c); rect(x - 1, y - 3, 4, 2, g.d); rect(x - 5, y - 2, 2, 4, '#fcfcfc'); }

const POSES = {
  // b = vartalon siirto, h = pään siirto, f/k = etu- ja takajalka, a/z = etu- ja takakäsi
  idle: { b: [0, 0], h: [0, 0], f: [6, 0], k: [-6, 0], a: [13, -22], z: [9, -19] },
  punch: { b: [3, 0], h: [1, 0], f: [9, 0], k: [-8, 0], a: [24, -23], z: [4, -18] },
  wind: { b: [-3, 1], h: [-1, 0], f: [6, 0], k: [-8, 0], a: [-10, -20], z: [10, -22] },
  kick: { b: [-4, 0], h: [-2, 0], f: [23, -18], k: [-3, 0], a: [4, -25], z: [-12, -20] },
  lift: { b: [-1, 1], h: [0, 0], f: [9, -9], k: [-3, 0], a: [9, -23], z: [-6, -20] },
  reach: { b: [4, 1], h: [1, 0], f: [11, 0], k: [-10, 0], a: [14, -22], z: [-9, -18] },
  tackle: { b: [8, 6], h: [7, 5], f: [2, 0], k: [-15, -2], a: [22, -15], z: [21, -10] },
  hurt: { b: [-3, 0], h: [-4, 1], f: [7, 0], k: [-6, 0], a: [6, -13], z: [-11, -17] },
  air: { b: [0, 0], h: [-1, 0], f: [9, -4], k: [2, -1], a: [13, -29], z: [-12, -28] },
  win: { b: [0, 0], h: [0, 0], f: [5, 0], k: [-5, 0], a: [12, -42], z: [-12, -42] },
  crouch: { b: [0, 6], h: [1, 7], f: [7, 0], k: [-7, 0], a: [11, -14], z: [8, -11] },
};

function paintFighter(look, pose, o = {}) {
  raw.fill(0);
  const p = POSES[pose] || POSES.idle, bob = o.bob || 0, st = o.stride || 0;
  const skin = ware('skin', look.skin), sh = ware('shirt', look.shirt), pa = ware('pants', look.pants), gl = ware('glove', look.glove);
  const bare = look.shirt === 'none', T = bare ? skin : sh;
  const bx = p.b[0], by = p.b[1] + bob, hx = bx + p.h[0], hy = p.b[1] + p.h[1] + bob;
  const f = [p.f[0] + st, p.f[1] - Math.max(0, st > 0 ? 2 : 0) * (st ? 1 : 0)], k = [p.k[0] - st, p.k[1] - (st < 0 ? 2 : 0)];
  const sleeve = bare ? skin.d : sh.d;
  // takakäsi ja jalat
  limb(bx - 4, by - 21, p.z[0], p.z[1] + bob, 4, sleeve); glove(p.z[0], p.z[1] + bob, gl);
  for (const [hip, q] of [[-3, k], [3, f]]) {
    limb(bx + hip, by - 11, q[0], q[1] - 4, 5, skin.d);
    limb(bx + hip, by - 11, (bx + hip + q[0]) / 2, (by - 11 + q[1] - 4) / 2, 6, pa.c);
    rect(q[0] - 3, q[1] - 4, 8, 4, '#fcfcfc'); rect(q[0] - 3, q[1] - 1, 8, 1, gl.c);
  }
  // vartalo
  rect(bx - 7, by - 25, 14, 15, T.c); rect(bx - 7, by - 25, 3, 15, T.d);
  if (bare) { rect(bx - 1, by - 20, 6, 1, skin.d); rect(bx + 1, by - 17, 1, 4, skin.d); }
  if (look.shirt === 'stripe') for (const y of [-23, -19, -15]) rect(bx - 7, by + y, 14, 2, sh.d);
  if (look.shirt === 'star') { rect(bx - 1, by - 22, 3, 8, '#fcfcfc'); rect(bx - 3, by - 20, 7, 3, '#fcfcfc'); }
  if (look.shirt === 'gi') { limb(bx - 2, by - 24, bx + 3, by - 14, 2, '#a8b0c0'); limb(bx + 5, by - 24, bx, by - 14, 2, '#a8b0c0'); }
  if (look.shirt === 'suit') { rect(bx, by - 25, 5, 10, '#fcfcfc'); rect(bx + 2, by - 24, 2, 8, '#e40028'); }
  if (look.shirt === 'gold') { rect(bx - 2, by - 23, 7, 3, '#fcf0a0'); rect(bx - 2, by - 17, 7, 2, sh.d); }
  rect(bx - 7, by - 13, 14, 5, pa.c); rect(bx - 7, by - 14, 14, 2, look.shirt === 'gi' ? '#282838' : pa.d);
  // pää
  const X = hx - 6, Y = hy - 39, H = ware('dye', look.dye).c;
  if (look.hair === 'long') rect(X - 4, Y + 2, 6, 18, H);
  if (look.hair === 'afro') { rect(X - 5, Y - 5, 20, 13, H); rect(X - 3, Y - 7, 16, 3, H); }
  rect(X, Y, 14, 14, skin.c); rect(X, Y + 1, 3, 13, skin.d); rect(X + 14, Y + 7, 2, 3, skin.c); rect(X + 3, Y + 6, 2, 4, skin.d);
  if (pose === 'hurt' || pose === 'air' || o.ko) { for (const e of [7, 11]) { rect(X + e, Y + 5, 1, 1, INK); rect(X + e + 2, Y + 5, 1, 1, INK); rect(X + e + 1, Y + 6, 1, 1, INK); rect(X + e, Y + 7, 1, 1, INK); rect(X + e + 2, Y + 7, 1, 1, INK); } rect(X + 9, Y + 10, 4, 2, INK); }
  else { rect(X + 7, Y + 5, 3, 4, '#fcfcfc'); rect(X + 11, Y + 5, 3, 4, '#fcfcfc'); rect(X + 8, Y + 6, 2, 3, INK); rect(X + 12, Y + 6, 2, 3, INK); rect(X + 7, Y + 3, 3, 1, INK); rect(X + 11, Y + 3, 3, 1, INK); rect(X + 9, Y + 11, 4, pose === 'win' ? 2 : 1, INK); }
  if (look.hair === 'short' || look.hair === 'long') { rect(X - 1, Y - 2, 15, 4, H); rect(X - 1, Y, 4, 7, H); }
  if (look.hair === 'afro') rect(X, Y - 2, 14, 4, H);
  if (look.hair === 'spiky') { rect(X - 1, Y - 1, 15, 3, H); rect(X - 1, Y, 4, 6, H); for (let i = 0; i < 4; i++) { rect(X - 1 + i * 4, Y - 4, 3, 4, H); rect(X - 1 + i * 4, Y - 6, 1, 2, H); } }
  if (look.hair === 'mohawk') { rect(X + 2, Y - 7, 9, 8, H); rect(X, Y - 5, 4, 9, H); rect(X + 11, Y - 5, 2, 5, H); }
  const h = look.hat;
  if (h === 'band') { rect(X - 1, Y + 1, 15, 3, '#e40028'); rect(X - 6, Y + 2, 6, 2, '#e40028'); rect(X - 5, Y + 4, 3, 4, '#e40028'); }
  if (h === 'cap') { rect(X - 1, Y - 4, 14, 6, '#0058f8'); rect(X + 9, Y, 11, 2, '#0040a8'); rect(X + 5, Y - 3, 4, 3, '#fcfcfc'); }
  if (h === 'guard') { rect(X - 2, Y - 3, 17, 6, '#e40028'); rect(X - 2, Y, 6, 14, '#e40028'); rect(X + 2, Y - 2, 8, 1, '#fc7888'); rect(X + 4, Y + 11, 4, 3, '#a00018'); }
  if (h === 'horns') { rect(X - 1, Y - 2, 15, 4, '#7c88a0'); rect(X - 4, Y - 7, 4, 7, '#fcf0c0'); rect(X + 13, Y - 7, 4, 7, '#fcf0c0'); rect(X - 5, Y - 9, 2, 4, '#fcf0c0'); rect(X + 16, Y - 9, 2, 4, '#fcf0c0'); }
  if (h === 'wizard') { rect(X - 4, Y - 1, 21, 3, '#6018b8'); for (let i = 0; i < 6; i++) rect(X + i, Y - 4 - i * 2, 13 - i * 2, 3, '#8038e0'); rect(X + 5, Y - 6, 3, 3, '#f8d848'); }
  if (h === 'crown') { rect(X - 1, Y - 3, 15, 5, '#f8b800'); for (const i of [-1, 5, 11]) rect(X + i, Y - 7, 3, 5, '#f8b800'); rect(X + 5, Y - 2, 3, 3, '#e40028'); rect(X + 11, Y - 2, 2, 2, '#0070ec'); }
  // etukäsi
  if (!o.noArm) { limb(bx + 3, by - 21, p.a[0], p.a[1] + bob, 4, bare ? skin.c : sh.c); limb((bx + 3 + p.a[0]) / 2, (by - 21 + p.a[1] + bob) / 2, p.a[0], p.a[1] + bob, 4, skin.c); glove(p.a[0], p.a[1] + bob, gl); }
  // musta ääriviiva
  const ink = rgba(INK), copy = out; copy.set(raw);
  for (let y = 1; y < CELL - 1; y++) for (let x = 1; x < CELL - 1; x++) { const i = y * CELL + x; if (!copy[i] && (copy[i - 1] || copy[i + 1] || copy[i - CELL] || copy[i + CELL])) raw[i] = ink; }
  if (o.white) for (let i = 0; i < raw.length; i++) if (raw[i]) raw[i] = 0xffffffff;
  // pyöritys neljänneskierroksin (0-3) vartalon keskikohdan ympäri, sitten peilaus
  const r = o.rot || 0, cy = FEET_Y - 20, cx = FEET_X;
  out.fill(0);
  for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) {
    let dx = x - cx, dy = y - cy; if (o.flip) dx = -dx;
    let sx = dx, sy = dy; if (r === 1) { sx = -dy; sy = dx; } else if (r === 2) { sx = -dx; sy = -dy; } else if (r === 3) { sx = dy; sy = -dx; }
    if (r === 1) { sx = -dy; sy = dx; }
    sx += cx; sy += cy; if (sx >= 0 && sy >= 0 && sx < CELL && sy < CELL) out[y * CELL + x] = raw[sy * CELL + sx];
  }
  return out;
}
const cell = document.createElement('canvas'); cell.width = cell.height = CELL;
const cellCtx = cell.getContext('2d'), cellImg = cellCtx.createImageData(CELL, CELL), cellBuf = new Uint32Array(cellImg.data.buffer);

// Piirtää hahmon; split > 0 hajottaa sen pikselipalikoiksi.
function drawFighter(ctx, x, y, look, pose, o = {}) {
  cellBuf.set(paintFighter(look, pose, o)); cellCtx.putImageData(cellImg, 0, 0);
  x = Math.round(x) - FEET_X; y = Math.round(y) - FEET_Y;
  if (!o.split) return void ctx.drawImage(cell, x, y);
  const B = 6;
  for (let j = 0; j < CELL; j += B) for (let i = 0; i < CELL; i += B) {
    const n = (i * 7 + j * 13) % 11 / 11, k = o.split * (.5 + n);
    ctx.drawImage(cell, i, j, B, B, x + i + Math.round((i - FEET_X) * k / 2) * 2, y + j + Math.round((j - FEET_Y + 20) * k / 2) * 2, B, B);
  }
}

// Teksti ilman pehmennystä
const textCache = new Map();
function glyphs(str, color) {
  const key = color + str; let c = textCache.get(key); if (c) return c;
  if (textCache.size > 300) textCache.clear();
  c = document.createElement('canvas'); c.width = Math.max(1, str.length * 8); c.height = 11;
  const g = c.getContext('2d', { willReadFrequently: true }); g.font = '8px "Press Start 2P",monospace'; g.textBaseline = 'alphabetic'; g.fillStyle = color; g.fillText(str, 0, 11);
  const im = g.getImageData(0, 0, c.width, 11), a = new Uint32Array(im.data.buffer), v = rgba(color);
  for (let i = 0; i < a.length; i++) a[i] = im.data[i * 4 + 3] > 110 ? v : 0;
  g.putImageData(im, 0, 0); textCache.set(key, c); return c;
}
function text(ctx, str, x, y, color = '#fcfcfc', scale = 1, align = 0, edge = INK) {
  str = String(str); const w = str.length * 8 * scale; x = Math.round(x - w * align); y = Math.round(y) - 3 * scale;
  const put = (c, dx, dy) => { const g = glyphs(str, c); ctx.drawImage(g, x + dx, y + dy, g.width * scale, g.height * scale); };
  if (edge) { const e = Math.max(1, scale / 2 | 0); for (const [a, b] of [[-e, 0], [e, 0], [0, -e], [0, e], [e, e * 2], [-e, e], [e, -e], [-e, -e]]) put(edge, a, b); }
  put(color, 0, 0);
}
