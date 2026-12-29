// The felt-tip look: wobbly outlines, loose hatching and flat marker colours, like the original drawings.
export const INK = '#20306b', BLUE = '#1b8fe0', PINK = '#c935b5', GREEN = '#3f9b3a';
import {otherKing} from './bossart.js';
const TAU = Math.PI * 2;
let seed = 1; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const wob = n => (rnd() - .5) * n;

export function sketchRect(s, x, y, w, h, gap = 13) {
  seed = s * 7919 + 11;
  const line = new Path2D(), hatch = new Path2D(), body = new Path2D(), n = Math.max(2, Math.ceil(w / 90));
  const top = Array.from({length: n + 1}, (_, i) => [x + w * i / n, y + (i && i < n ? wob(4) : 0)]);
  line.moveTo(x + wob(4), y + h); line.lineTo(...top[0]); top.forEach(q => line.lineTo(...q)); line.lineTo(x + w + wob(4), y + h);
  if (h < 200) line.closePath();
  body.addPath(line); if (h >= 200) body.closePath();
  const depth = Math.min(h, 230);
  for (let i = -depth; i < w; i += gap + wob(5)) {
    const a = Math.max(0, i), b = Math.min(w, i + depth);
    if (b - a < 6) continue;
    hatch.moveTo(x + a + 3, y + depth - (a - i) - 4 + wob(4)); hatch.lineTo(x + b - 3, y + depth - (b - i) + 5 + wob(4));
  }
  return {line, hatch, body, depth};
}
const path = (c, pts, close) => { c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (close) c.closePath(); };
export const poly = (c, pts, fill, stroke = INK, lw = 4) => { path(c, pts, true); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } };
export const oval = (c, x, y, rx, ry, fill, stroke = INK, lw = 4) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } };
export const line = (c, pts, stroke = INK, lw = 4) => { path(c, pts); c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); };
const box = (c, x, y, w, h, fill, stroke, lw) => poly(c, [[x, y], [x + w, y + 1], [x + w - 1, y + h], [x + 1, y + h - 1]], fill, stroke, lw);
export function label(c, t, x, y, size, fill = INK, edge = '#fff', align = 'center') {
  c.font = `${size}px "Permanent Marker", "Comic Sans MS", cursive`; c.textAlign = align; c.lineJoin = 'round';
  if (edge) { c.strokeStyle = edge; c.lineWidth = size / 4; c.strokeText(t, x, y); }
  c.fillStyle = fill; c.fillText(t, x, y);
}
export function heart(c, x, y, s, full = 1) {
  const p = new Path2D(`M0 ${s * .9}C${-s * 1.5} ${-s * .1} ${-s * .7} ${-s * 1.1} 0 ${-s * .3}C${s * .7} ${-s * 1.1} ${s * 1.5} ${-s * .1} 0 ${s * .9}Z`);
  c.save(); c.translate(x, y); c.fillStyle = '#fff'; c.fill(p);
  if (full > 0) { c.save(); c.beginPath(); c.rect(-s * 1.3, -s * 1.3, s * 2.6 * full, s * 3); c.clip(); c.fillStyle = '#f0304e'; c.fill(p); c.restore(); }
  c.strokeStyle = INK; c.lineWidth = Math.max(2, s * .22); c.stroke(p); c.restore();
}
export function cloud(c, x, y, r, col, a = 1) {
  c.globalAlpha = a; c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 2.5;
  c.beginPath(); c.arc(x - r * .5, y + r * .1, r * .55, TAU * .25, TAU * .72); c.arc(x, y - r * .35, r * .55, TAU * .55, TAU * .98); c.arc(x + r * .5, y + r * .1, r * .55, TAU * .8, TAU * .28); c.closePath();
  c.fill(); c.stroke(); c.globalAlpha = 1;
}
export function coin(c, x, y, t) {
  const k = Math.cos(t * 3 + x * .02);
  oval(c, x, y, 3 + 9 * Math.abs(k), 15, '#58c13f', '#256b22', 3.5);
  if (Math.abs(k) > .35) { c.beginPath(); c.ellipse(x - 3 * k, y - 3, 2.5, 5, 0, 0, TAU); c.fillStyle = '#d6f7b8'; c.fill(); }
}

function hat(c, id, t) { // origin: top middle of the head
  if (id === 'cap') { poly(c, [[-17, 2], [-14, -13], [12, -14], [17, 2]], '#f0304e', INK, 3.5); poly(c, [[12, -3], [32, -1], [31, 4], [12, 3]], '#f0304e', INK, 3); }
  if (id === 'party') { poly(c, [[-14, 2], [0, -34], [14, 2]], '#ff8fd8', INK, 3.5); line(c, [[-9, -8], [9, -13]], '#ffd23c', 4); oval(c, 0, -36, 5, 5, '#ffd23c', INK, 3); }
  if (id === 'propeller') { poly(c, [[-16, 2], [-10, -11], [10, -11], [16, 2]], '#4db4ff', INK, 3.5); line(c, [[0, -11], [0, -20]]); const w = 22 * Math.cos(t * 16); line(c, [[-w, -21], [w, -21]], '#f0304e', 6); }
  if (id === 'viking') { poly(c, [[-18, 3], [-13, -14], [13, -14], [18, 3]], '#b9bfcc', INK, 3.5); poly(c, [[-16, -4], [-31, -10], [-30, -26], [-22, -14]], '#fff6dd', INK, 3); poly(c, [[16, -4], [31, -10], [30, -26], [22, -14]], '#fff6dd', INK, 3); }
  if (id === 'crown') poly(c, [[-17, 3], [-19, -20], [-8, -8], [0, -24], [8, -8], [19, -20], [17, 3]], '#ffd23c', INK, 3.5);
}
const RAINBOW = ['#f0304e', '#ff9a3c', '#ffd23c', '#6cc24a', '#4db4ff', '#a77bff'];
const banana = (c, s) => { c.save(); c.scale(s, s); c.beginPath(); c.moveTo(-17, -9); c.quadraticCurveTo(0, 16, 19, -8); c.quadraticCurveTo(2, 1, -17, -9); c.closePath(); c.fillStyle = '#ffd23c'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3.5; c.lineJoin = 'round'; c.stroke(); c.restore(); };
const mine = (c, x, y, t) => { for (let i = 0; i < 6; i++) { const a = i * TAU / 6; line(c, [[x + Math.cos(a) * 11, y + Math.sin(a) * 11], [x + Math.cos(a) * 19, y + Math.sin(a) * 19]], INK, 5); } oval(c, x, y, 13, 13, '#3f9b3a', INK, 4); oval(c, x, y, 5, 5, Math.sin(t * 9) > 0 ? '#f0304e' : '#ffd23c', INK, 2.5); };
// Ruusa is happy to help: a cheering girl who whirls around. Feet at the hand.
function ruusa(c) {
  c.save(); c.translate(4, 0); c.rotate(Math.PI / 2); c.scale(.92, .92); // standing up means pointing right
  for (const k of [-1, 1]) { line(c, [[k * 6, -26], [k * 7, -4]], INK, 12); line(c, [[k * 6, -26], [k * 7, -4]], '#4a63c9', 6); oval(c, k * 8, -1, 7, 5, '#fff', INK, 3); }
  for (const k of [-1, 1]) { line(c, [[k * 11, -48], [k * 27, -66]], INK, 11); line(c, [[k * 11, -48], [k * 27, -66]], '#ffc9a8', 5); }
  poly(c, [[-14, -54], [14, -54], [16, -24], [-16, -24]], '#ff8fd8', INK, 4); poly(c, [[0, -34], [-7, -43], [0, -40], [7, -43]], '#fff', null);
  poly(c, [[-17, -84], [17, -84], [23, -58], [13, -54], [-13, -54], [-23, -58]], '#8a4a24', INK, 4); poly(c, [[-13, -78], [13, -78], [12, -54], [-12, -54]], '#ffc9a8', INK, 3.5); poly(c, [[-16, -72], [-16, -88], [16, -88], [16, -72], [4, -80]], '#8a4a24', INK, 3);
  c.fillStyle = INK; c.fillRect(-7, -69, 4, 6); c.fillRect(4, -69, 4, 6); c.beginPath(); c.arc(0, -62, 5, .1, Math.PI - .1); c.closePath(); c.fillStyle = '#f0304e'; c.fill(); poly(c, [[10, -90], [20, -97], [20, -83]], '#f0304e', INK, 2.5); poly(c, [[10, -90], [0, -97], [0, -83]], '#f0304e', INK, 2.5);
  c.restore();
}
const duck = (c, t) => { const h = Math.abs(Math.sin(t * 14)) * 3; line(c, [[-3, 9], [-5, 15]], '#ff9a3c', 4); line(c, [[4, 9], [6, 15]], '#ff9a3c', 4); oval(c, -3, 2 - h, 14, 10, '#ffe04a', INK, 3.5); oval(c, 9, -10 - h, 8, 8, '#ffe04a', INK, 3.5); poly(c, [[15, -14 - h], [27, -12 - h], [15, -6 - h]], '#ff9a3c', INK, 2.5); line(c, [[6, -17 - h], [13, -13 - h]], INK, 3); oval(c, 11, -10 - h, 1.5, 2, INK, null); };
const star = (c, r, fill) => poly(c, Array.from({length: 10}, (_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .45 : r; return [Math.cos(a) * q, Math.sin(a) * q]; }), fill, INK, 3);
export function pods(c, s) { c.save(); c.scale(s, s); for (const k of [-1, 1]) { line(c, [[k * 11, -6], [k * 11, 13]], INK, 11); line(c, [[k * 11, -6], [k * 11, 13]], '#fff', 5.5); oval(c, k * 9, -8, 8, 8, '#fff', INK, 3); oval(c, k * 6, -8, 2.5, 4, '#59627f', null); } c.restore(); }
export function claw(c, q) { c.globalAlpha = Math.min(1, q.life * 6); if (q.bite) for (const k of [-1, 1]) for (let i = -2; i < 3; i++) poly(c, [[q.x + i * 13 - 6, q.y + k * 24], [q.x + i * 13, q.y + k * 5], [q.x + i * 13 + 6, q.y + k * 24]], '#fff', INK, 3); else for (let i = -1; i < 2; i++) { const p = [[q.x + i * 15 + 13, q.y - 27], [q.x + i * 15 + 3, q.y], [q.x + i * 15 - 12, q.y + 25]]; line(c, p, INK, 9); line(c, p, '#ff5d73', 4.5); } c.globalAlpha = 1; }
export function bubble(c, t, x, y) { // what the bosses say
  c.font = '25px "Permanent Marker", "Comic Sans MS", cursive'; const w = c.measureText(t).width / 2 + 16; poly(c, [[x - w, y - 32], [x + w, y - 34], [x + w - 4, y + 10], [x + 14, y + 10], [x, y + 25], [x - 6, y + 10], [x - w + 3, y + 9]], '#fff', INK, 4); label(c, t, x, y - 3, 25, INK, null);
}
export function ability(c, id, r) { // icons for the shop and the POWER button
  c.save(); c.scale(r / 25, r / 25);
  if (id === 'rocket') { poly(c, [[0, -27], [12, -8], [12, 11], [-12, 11], [-12, -8]], '#f4f1ea', INK, 4); poly(c, [[-12, 0], [-22, 14], [-12, 11]], '#f0304e', INK, 3); poly(c, [[12, 0], [22, 14], [12, 11]], '#f0304e', INK, 3); oval(c, 0, -7, 5, 5, '#4db4ff', INK, 3); poly(c, [[-8, 13], [0, 29], [8, 13]], '#ff9a3c', '#c2410c', 3); }
  if (id === 'bubble') { oval(c, 0, 0, 25, 25, '#a9e07e99', GREEN, 4); c.beginPath(); c.arc(0, 0, 17, 3.4, 4.6); c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke(); }
  if (id === 'tornado') for (let i = 0; i < 5; i++) oval(c, i % 2 * 5 - 2, -20 + i * 10, 25 - i * 5, 6, '#c5e85a', INK, 3);
  if (id === 'freeze') { oval(c, 0, 0, 25, 25, '#dff6ff', '#2f8fb8', 4); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; line(c, [[-Math.cos(a) * 17, -Math.sin(a) * 17], [Math.cos(a) * 17, Math.sin(a) * 17]], '#2f8fb8', 5); } }
  if (id === 'blast') { poly(c, Array.from({length: 16}, (_, i) => { const a = i * Math.PI / 8, q = i % 2 ? 16 : 28; return [Math.cos(a) * q, Math.sin(a) * q]; }), '#ffd23c', '#c2410c', 4); cloud(c, 0, 2, 13, '#6cc24a'); }
  if (id === 'giant') { poly(c, [[-12, -6], [12, -6], [12, 24], [-12, 24]], '#ffd23c', INK, 4); poly(c, [[-10, -26], [10, -26], [10, -7], [-10, -7]], '#ffd23c', INK, 4); c.fillStyle = INK; c.fillRect(-5, -20, 4, 6); c.fillRect(3, -20, 4, 6); for (const k of [-1, 1]) line(c, [[k * 14, 0], [k * 23, -14]], INK, 6); }
  c.restore();
}
const poop = c => { oval(c, 0, 7, 17, 8, '#8a5a2b', INK, 3.5); oval(c, 0, -2, 12, 7, '#8a5a2b', INK, 3.5); oval(c, 1, -11, 6, 6, '#8a5a2b', INK, 3.5); };
const yoyo = (c, x, y, a) => { oval(c, x, y, 13, 13, '#c935b5', INK, 3.5); line(c, [[x - Math.cos(a) * 8, y - Math.sin(a) * 8], [x + Math.cos(a) * 8, y + Math.sin(a) * 8]], '#ffd23c', 5); oval(c, x, y, 3.5, 3.5, '#fff', INK, 2.5); };
export function weapon(c, id) { // origin: the hand, pointing right
  if (id === 'brush') { line(c, [[0, 0], [48, 0]], INK, 8); line(c, [[0, 0], [48, 0]], '#fff', 3.5); for (let i = 0; i < 6; i++) line(c, [[44 + i * 4, -13], [46 + i * 4, 13]], i % 2 ? '#4db4ff' : '#1b8fe0', 4); oval(c, 55, 0, 14, 14, null, INK, 3.5); }
  if (id === 'fan') { for (const k of [-1, 0, 1]) { c.save(); c.rotate(k * .24); poly(c, [[8, -5], [44, -6], [44, 6], [8, 5]], ['#ff8fd8', '#ffd23c', '#4db4ff'][k + 1], INK, 3.5); c.restore(); } poly(c, [[-4, -10], [16, -10], [16, 8], [6, 8], [4, 17], [-5, 17]], '#a77bff', INK, 3.5); }
  if (id === 'hammer') { line(c, [[0, 0], [66, 0]], INK, 10); line(c, [[0, 0], [66, 0]], '#e0a35c', 5); poly(c, [[52, -28], [86, -28], [86, 28], [52, 28]], '#b9bfcc', INK, 4.5); poly(c, [[72, -18], [62, 2], [70, 2], [65, 19], [79, -4], [71, -4], [78, -18]], '#ffd23c', INK, 2.5); }
  if (id === 'laser') { poly(c, [[-14, -13], [28, -13], [34, -7], [62, -7], [62, 1], [34, 1], [28, 6], [8, 6], [5, 16], [-5, 16], [-6, 6], [-14, 6]], '#f4f1ea', INK, 4); line(c, [[2, -4], [26, -4]], '#f0304e', 5); oval(c, 64, -3, 5, 7, '#f0304e', INK, 3); }
  if (id === 'rainbow') { poly(c, [[6, -9], [82, -11], [100, 0], [82, 11], [6, 9]], '#fff', INK, 4); RAINBOW.forEach((q, i) => line(c, [[14, -6 + i * 2.5], [82 - Math.abs(i - 2.5) * 2, -6 + i * 2.5]], q, 3)); line(c, [[8, -17], [8, 17]], '#a77bff', 7); }
  if (id === 'ruusa') ruusa(c);
  if (id === 'yoyo') { line(c, [[2, 0], [30, 4]], INK, 3); yoyo(c, 38, 5, 0); }
  if (id === 'gloves') { for (const [x, y] of [[8, 9], [22, -3]]) { oval(c, x + 12, y, 16, 14, '#f0304e', INK, 4); oval(c, x + 8, y - 11, 8, 6, '#f0304e', INK, 3); poly(c, [[x - 7, y - 8], [x, y - 9], [x, y + 9], [x - 7, y + 8]], '#fff', INK, 3); } }
  if (id === 'sisu') { poly(c, [[-14, -15], [30, -15], [46, -22], [46, 12], [30, 5], [-14, 5]], '#2b3042', INK, 4); poly(c, [[-6, -12], [24, -12], [24, 2], [-6, 2]], '#fff3c4', INK, 2.5); c.save(); c.translate(9, -4); c.scale(.42, .42); poop(c); c.restore(); oval(c, 46, -5, 5, 15, '#8a5a2b', INK, 3.5); line(c, [[0, 5], [0, 16]], INK, 7); }
  if (id === 'hockey') { line(c, [[-6, 0], [56, 0]], INK, 10); line(c, [[-6, 0], [56, 0]], '#e0a35c', 5); poly(c, [[52, -5], [60, -5], [78, 17], [72, 24], [52, 6]], '#e0a35c', INK, 3.5); line(c, [[63, 6], [73, 18]], '#2b3042', 6); }
  if (id === 'duck') { poly(c, [[-14, -12], [34, -15], [40, 8], [-14, 6]], '#e0a35c', INK, 4); line(c, [[-10, -3], [36, -4]], INK, 3); c.save(); c.translate(16, -17); c.scale(.9, .9); duck(c, 0); c.restore(); line(c, [[0, 6], [0, 16]], INK, 7); }
  if (id === 'storm') { line(c, [[0, 0], [44, -8]], INK, 9); line(c, [[0, 0], [44, -8]], '#e0a35c', 4); cloud(c, 58, -14, 25, '#8b93a8'); poly(c, [[56, -4], [66, -4], [60, 7], [68, 7], [53, 24], [57, 10], [50, 10]], '#ffe04a', INK, 2.5); }
  if (id === 'split') { poly(c, [[-22, -18], [34, -18], [48, -25], [48, 13], [34, 6], [-22, 6]], '#c2410c', INK, 4.5); c.save(); c.translate(44, -6); c.scale(1.1, 1.1); poly(c, [[-14, -9], [14, -9], [18, 0], [14, 9], [-14, 9]], '#ffe0a8', INK, 3.5); line(c, [[4, -8], [8, 8]], '#6cc24a', 4); c.restore(); line(c, [[0, 6], [0, 17]], INK, 7); }
  if (id === 'breath') { c.beginPath(); c.moveTo(-6, -9); c.quadraticCurveTo(30, -26, 62, 6); c.quadraticCurveTo(24, 16, -6, 9); c.closePath(); c.fillStyle = '#f0304e'; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); line(c, [[2, -5], [28, -9]], '#ff9db0', 4); line(c, [[-6, 0], [-16, -8]], GREEN, 7); }
  if (id === 'galaxy') { poly(c, [[8, -10], [94, -14], [122, 0], [94, 14], [8, 10]], '#4b3796', INK, 4.5); line(c, [[18, 0], [104, 0]], '#ff8fd8', 5); for (const [x, y, r] of [[34, -4, 7], [62, 4, 6], [88, -3, 8]]) { c.save(); c.translate(x, y); star(c, r, '#ffe04a'); c.restore(); } line(c, [[8, -20], [8, 20]], '#ffd23c', 8); }
  if (id === 'boom') { c.save(); c.translate(22, -2); c.rotate(-.5); banana(c, 1.25); c.restore(); }
  if (id === 'spray') { poly(c, [[-6, -12], [18, -12], [18, 18], [-6, 18]], '#c5e85a', INK, 4); poly(c, [[-1, -12], [1, -21], [22, -21], [22, -15], [13, -12]], '#59627f', INK, 3.5); line(c, [[0, 0], [12, 6]], '#2b3042', 4); for (let i = 0; i < 3; i++) oval(c, 32 + i * 9, -18 + (i % 2) * 5, 4, 4, '#c5e85a', INK, 2.5); }
  if (id === 'ice') { poly(c, [[-8, -10], [30, -10], [50, -17], [50, 11], [30, 4], [10, 4], [7, 15], [-3, 15]], '#8fe3ff', INK, 4); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; line(c, [[14 - Math.cos(a) * 8, -3 - Math.sin(a) * 8], [14 + Math.cos(a) * 8, -3 + Math.sin(a) * 8]], '#fff', 3); } }
  if (id === 'mine') mine(c, 26, 2, 0);
  if (id === 'chain') { line(c, [[0, 0], [58, 0]], INK, 9); line(c, [[0, 0], [58, 0]], '#a77bff', 4.5); poly(c, [[56, -20], [80, -4], [70, -1], [86, 18], [58, 6], [68, 2]], '#ffd23c', INK, 3.5); }
  if (id === 'bees') { oval(c, 20, -4, 24, 17, '#ffd23c', INK, 4); for (let i = 0; i < 3; i++) line(c, [[8 + i * 12, -18], [8 + i * 12, 10]], INK, 4); oval(c, 42, -4, 8, 10, INK, INK, 2); line(c, [[2, 8], [0, 18]], INK, 7); }
  if (id === 'vamp') { poly(c, [[6, -8], [64, -13], [98, 2], [64, 12], [6, 8]], '#c1121f', INK, 4); line(c, [[14, -1], [80, 1]], '#ff9db0', 4); heart(c, 8, 0, 11); }
  if (id === 'hole') { poly(c, [[-22, -18], [30, -18], [44, -26], [44, 14], [30, 6], [-22, 6]], '#2b3042', INK, 5); oval(c, 50, -6, 12, 20, '#6a4bd0', INK, 4.5); oval(c, 50, -6, 5, 11, '#000', null); oval(c, 4, -6, 9, 8, '#ff8fd8', INK, 3.5); line(c, [[2, 6], [0, 17]], INK, 7); }
  if (id === 'mega') { poly(c, [[-30, -22], [44, -22], [62, -34], [62, 20], [44, 9], [-30, 9]], PINK, INK, 5); poly(c, [[-14, -22], [-17, -38], [-6, -30], [2, -41], [10, -30], [21, -38], [18, -22]], '#ffd23c', INK, 3.5); oval(c, 8, -7, 10, 9, '#6cc24a', INK, 3.5); line(c, [[0, 9], [0, 18]], INK, 7); }
  if (id === 'wood') { poly(c, [[6, -5], [46, -7], [55, 0], [46, 6], [6, 5]], '#e0a35c', INK, 3.5); line(c, [[8, -11], [8, 11]], INK, 5); }
  if (id === 'gold') { poly(c, [[6, -7], [58, -8], [74, 0], [58, 8], [6, 7]], '#ffd23c', INK, 3.5); line(c, [[14, 0], [56, 0]], '#fff6b8', 3); line(c, [[8, -14], [8, 14]], '#f0304e', 6); }
  if (id === 'plunger') { line(c, [[0, 0], [50, 0]], INK, 9); line(c, [[0, 0], [50, 0]], '#e0a35c', 4); poly(c, [[48, -6], [62, -17], [68, -17], [68, 17], [62, 17], [48, 6]], '#f0304e', INK, 3.5); }
  if (id === 'blaster') { poly(c, [[-2, -9], [36, -9], [36, 4], [10, 4], [7, 14], [-3, 14]], '#a77bff', INK, 3.5); oval(c, 14, -14, 9, 7, '#6cc24a', INK, 3); line(c, [[41, -12], [41, 7]], INK, 5); }
  if (id === 'bazooka') { poly(c, [[-26, -16], [46, -16], [58, -24], [58, 12], [46, 4], [-26, 4]], '#3f9b3a', INK, 4); oval(c, 14, -6, 9, 8, '#ffd23c', INK, 3); line(c, [[0, 4], [0, 14]], INK, 6); }
}
// o: {x, y (feet), face, walk, air, swing 0..1, skin, hat, weapon, hurt}
const GUNS = ['blaster', 'bazooka', 'fan', 'laser', 'mega', 'spray', 'ice', 'bees', 'hole', 'mine', 'duck', 'storm', 'split', 'breath', 'sisu', 'gloves'];
function behind(c, id, t, moving) { // capes and tanks
  if (id === 'hero' || id === 'golden') { const f = Math.sin(t * 9) * 5 * (moving ? 1 : .3), b = moving ? 20 : 4; poly(c, [[-8, -48], [-16 - b, -14 + f], [-28 - b, -20 - f], [-14, -48]], id === 'hero' ? '#f0304e' : PINK, INK, 3.5); }
  if (id === 'astro') box(c, -24, -47, 12, 24, '#b9bfcc', INK, 3.5);
}
function outfit(c, id) { // drawn on the body, which is 28 wide from (-14, -48) to (14, -21)
  if (id === 'pirate') { for (let i = 0; i < 3; i++) line(c, [[-12, -43 + i * 8], [12, -43 + i * 8]], '#f0304e', 4); line(c, [[-13, -25], [13, -25]], INK, 5); }
  if (id === 'card') { box(c, -17, -50, 34, 29, '#d9a866', INK, 4); line(c, [[0, -49], [0, -22]], '#fff3c4', 5); line(c, [[-12, -44], [-6, -44]], INK, 2.5); line(c, [[6, -29], [12, -29]], INK, 2.5); }
  if (id === 'rain') { poly(c, [[-14, -49], [14, -49], [20, -17], [-20, -17]], '#ffe04a', INK, 4); line(c, [[0, -47], [0, -19]], INK, 2.5); for (let i = 0; i < 3; i++) oval(c, 5, -42 + i * 9, 2, 2, INK, null); }
  if (id === 'goalie') { box(c, -18, -50, 36, 30, '#1b5fa0', INK, 4); line(c, [[-16, -34], [16, -34]], '#fff', 6); line(c, [[-16, -27], [16, -27]], '#f0304e', 4); for (const k of [-1, 1]) oval(c, k * 16, -47, 8, 7, '#fff', INK, 3.5); }
  if (id === 'ninja') { box(c, -14, -48, 28, 27, '#2b3042', INK, 4); line(c, [[-13, -28], [13, -28]], '#f0304e', 5); line(c, [[-10, -45], [5, -31]], '#59627f', 3); }
  if (id === 'hero') { box(c, -14, -48, 28, 27, '#1b8fe0', INK, 4); poly(c, [[-7, -43], [9, -43], [1, -29]], '#ffd23c', INK, 2.5); line(c, [[-13, -24], [13, -24]], '#f0304e', 5); }
  if (id === 'astro') { box(c, -14, -48, 28, 27, '#f4f1ea', INK, 4); box(c, -6, -42, 14, 10, '#4db4ff', INK, 2.5); }
  if (id === 'knight') { box(c, -14, -48, 28, 27, '#b9bfcc', INK, 4); line(c, [[0, -46], [0, -23]], INK, 2.5); line(c, [[-11, -35], [11, -35]], '#fff', 3); }
  if (id === 'golden') { box(c, -14, -48, 28, 27, '#ffd23c', INK, 4); line(c, [[-9, -44], [-9, -25]], '#fff6b8', 4); poly(c, [[1, -44], [8, -36], [1, -28], [-5, -36]], '#f0304e', INK, 2.5); }
}
function mask(c, id) { // drawn on the head, from (-13, -25) to (14, 0)
  if (id === 'pirate') oval(c, 10, -13, 4.5, 5, INK, INK, 2);
  if (id === 'card') { box(c, -16, -30, 33, 13, '#d9a866', INK, 3.5); line(c, [[1, -29], [1, -19]], '#fff3c4', 4); }
  if (id === 'rain') { poly(c, [[-17, 0], [-18, -22], [-6, -32], [10, -31], [17, -22], [12, -21], [-7, -21], [-8, 0]], '#ffe04a', INK, 3.5); }
  if (id === 'goalie') { poly(c, [[-15, -14], [-15, -28], [-6, -32], [10, -32], [16, -26], [16, -19], [-7, -19], [-8, -14]], '#fff', INK, 3.5); for (let i = 0; i < 3; i++) line(c, [[-1 + i * 7, -19], [-1 + i * 7, -2]], INK, 1.8); line(c, [[-8, -9], [14, -9]], INK, 1.8); }
  if (id === 'ninja') { c.fillStyle = '#2b3042'; c.fillRect(-12, -24, 25, 6); c.fillRect(-12, -9, 25, 8); line(c, [[-13, -18], [-22, -14]], '#f0304e', 4); }
  if (id === 'hero') { c.fillStyle = '#f0304e'; c.fillRect(-11, -19, 24, 10); c.fillStyle = '#fff'; c.fillRect(0, -17, 5, 6); c.fillRect(8, -17, 5, 6); c.fillStyle = INK; c.fillRect(2, -16, 3, 4); c.fillRect(10, -16, 3, 4); }
  if (id === 'astro') { oval(c, 1, -12, 20, 20, '#bfe4ff55', INK, 3.5); line(c, [[-10, -21], [-4, -26]], '#fff', 4); }
  if (id === 'knight') { box(c, -14, -26, 28, 9, '#b9bfcc', INK, 3.5); line(c, [[0, -9], [13, -9]], '#8b93a8', 4); }
}
export function player(c, o, t) {
  c.save(); c.translate(o.x, o.y); if (o.giant > 0) c.scale(1.75, 1.75); if (o.bubble > 0) oval(c, 0, -38, 48, 52, '#a9e07e55', GREEN, 4); c.scale(o.face * (o.spin > 0 ? Math.cos((1 - o.spin) * TAU) || 1 : 1), 1); if (o.hurt && !(o.giant > 0 || o.bubble > 0) && Math.floor(t * 14) % 2) c.globalAlpha = .35;
  const s = o.air ? .9 : Math.sin(o.walk) * o.stride, bob = o.air ? 0 : Math.abs(Math.cos(o.walk)) * 2 * o.stride;
  c.translate(0, -bob);
  behind(c, o.outfit, t, o.air || o.stride > .4);
  for (const k of [-1, 1]) { c.save(); c.translate(k * 6, -24); c.rotate(k * s * .65); box(c, -5, 0, 11, 22 + bob, '#4a63c9', INK, 3.5); c.restore(); }
  c.save(); c.translate(-13, -44); c.rotate(.45 + s * .6 + (o.air ? .9 : 0)); box(c, -5, 0, 9, 20, o.skin, INK, 3.5); c.restore();
  box(c, -14, -48, 28, 27, o.skin, INK, 4); line(c, [[-13, -27], [13, -27]], INK, 3); outfit(c, o.outfit);
  c.save(); c.translate(0, -49); box(c, -13, -25, 27, 25, o.skin, INK, 4);
  c.fillStyle = INK; c.fillRect(1, -17, 4, 7); c.fillRect(8, -17, 4, 7);
  line(c, o.air ? [[2, -5], [6, -7], [10, -5]] : [[1, -7], [6, -4], [11, -7]], INK, 2.5);
  if (o.pods) { oval(c, -6, -12, 3.5, 3.5, '#fff', INK, 2); line(c, [[-6, -10], [-6, -3]], INK, 5); line(c, [[-6, -10], [-6, -3.5]], '#fff', 2.5); }
  mask(c, o.outfit); c.translate(0, -26); hat(c, o.hat, t); c.restore();
  c.save(); c.translate(12, -42);
  const gun = GUNS.includes(o.weapon);
  c.rotate(gun ? (o.swing ? -.35 * o.swing : 0) : o.swing ? 1.1 - o.swing * 2.9 : -.35 - s * .2);
  c.translate(16, 0); weapon(c, o.weapon); c.translate(-16, 0); box(c, 0, -5, 19, 10, o.skin, INK, 3.5); c.restore();
  c.restore();
}
export function pet(c, id, x, y, face, t, gas) {
  if (id === 'none') return;
  c.save(); c.translate(x, y + Math.sin(t * 4) * 4); c.scale(face, 1);
  if (id === 'cloud') { cloud(c, 0, 0, 17, gas); c.fillStyle = INK; c.fillRect(1, -7, 3, 5); c.fillRect(8, -7, 3, 5); }
  if (id === 'bug') { line(c, [[3, -8], [6, -21]], INK, 3); line(c, [[8, -7], [15, -19]], INK, 3); oval(c, -7, 0, 11, 10, '#ffd23c', INK, 3.5); oval(c, 7, -2, 8, 8, '#ffd23c', INK, 3.5); c.fillStyle = INK; c.fillRect(8, -5, 3, 4); }
  if (id === 'skunk') { poly(c, [[-9, 4], [-26, -4], [-24, -25], [-10, -20], [-13, -6]], '#2b3042', INK, 3); line(c, [[-21, -5], [-19, -19]], '#fff', 5); oval(c, 0, 3, 13, 9, '#2b3042', INK, 3); line(c, [[-9, -2], [6, -3]], '#fff', 4); oval(c, 12, -4, 8, 7, '#2b3042', INK, 3); c.fillStyle = '#fff'; c.fillRect(13, -7, 3, 4); }
  if (id === 'unicorn') { for (const k of [-8, 6]) line(c, [[k, 8], [k + Math.sin(t * 8 + k) * 3, 19]], INK, 5); poly(c, [[-12, -4], [-26, -8], [-28, 9], [-19, 3]], '#ff8fd8', INK, 3); oval(c, 0, 2, 15, 9, '#fff', INK, 3.5); oval(c, 14, -10, 9, 8, '#fff', INK, 3.5); poly(c, [[12, -17], [20, -35], [19, -16]], '#ffd23c', INK, 3); RAINBOW.slice(0, 4).forEach((q, i) => line(c, [[6 - i * 3, -18 + i * 4], [2 - i * 3, -8 + i * 3]], q, 4)); c.fillStyle = INK; c.fillRect(16, -13, 3, 4); }
  if (id === 'minik') { c.translate(0, 24); c.scale(.24, .24); king(c, {x: 0, y: 0, hp: 1, max: 1, face: 1, a: 0, flash: 0}, t); }
  if (id === 'turtle') { for (const k of [-9, 7]) line(c, [[k, 6], [k, 14]], '#6cc24a', 7); oval(c, 16, 1, 8, 7, '#a9e07e', INK, 3); c.beginPath(); c.arc(0, 6, 17, Math.PI, TAU); c.closePath(); c.fillStyle = '#3f9b3a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3.5; c.stroke(); line(c, [[-7, 4], [-4, -8], [5, -8], [8, 4]], '#a9e07e', 3); c.fillStyle = INK; c.fillRect(17, -2, 3, 4); }
  if (id === 'ghost') { c.beginPath(); c.moveTo(-13, 14); c.bezierCurveTo(-17, -26, 17, -26, 13, 14); c.lineTo(6, 8); c.lineTo(0, 14); c.lineTo(-6, 8); c.closePath(); c.fillStyle = '#ffffffe0'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3.5; c.stroke(); oval(c, -2, -5, 2.5, 4, INK, null); oval(c, 7, -5, 2.5, 4, INK, null); line(c, [[0, 3], [5, 3]], INK, 2.5); }
  if (id === 'fiinu') { const w = Math.sin(t * 7) * 6; c.beginPath(); c.moveTo(-13, 3); c.quadraticCurveTo(-31, 4, -27, -17 + w); c.strokeStyle = INK; c.lineWidth = 9; c.stroke(); c.strokeStyle = '#8b8f9e'; c.lineWidth = 4; c.stroke(); for (const k of [-9, -3, 5, 10]) line(c, [[k, 8], [k + Math.sin(t * 9 + k) * 2, 18]], INK, 5); oval(c, -1, 3, 15, 10, '#8b8f9e', INK, 3.5); for (let i = 0; i < 3; i++) line(c, [[-9 + i * 6, -5], [-10 + i * 6, 3]], '#59627f', 3); for (const k of [-1, 1]) poly(c, [[13 + k * 8 - 4, -16], [13 + k * 9, -28], [13 + k * 8 + 4, -15]], '#8b8f9e', INK, 3); oval(c, 13, -10, 12, 10, '#8b8f9e', INK, 3.5); oval(c, 10, -12, 2.5, 3.5, '#c5e85a', INK, 2); oval(c, 18, -12, 2.5, 3.5, '#c5e85a', INK, 2); poly(c, [[12, -7], [17, -7], [14.5, -4]], '#ff8fd8', null); for (const k of [-1, 1]) line(c, [[14 + k * 8, -5], [14 + k * 17, -7]], INK, 2); }
  if (id === 'edwin') { c.translate(0, 30); c.scale(.3, .3); king(c, {boss: {id: 'edwin'}, x: 0, y: 0, hp: 1, max: 1, face: 1, a: 0, flash: 0, pal: true}, t); }
  if (id === 'hamster') { oval(c, 0, 4, 16, 13, '#f0b36a', INK, 3.5); oval(c, 5, 8, 9, 8, '#fff3dc', null); for (const k of [-1, 1]) oval(c, 5 + k * 9, -9, 5, 5, '#ff9db0', INK, 3); oval(c, 14, 4, 5, 4, '#fff3dc', INK, 2); c.fillStyle = INK; c.fillRect(3, -4, 3, 5); c.fillRect(11, -4, 3, 5); for (const k of [-7, 7]) line(c, [[k, 15], [k + Math.sin(t * 14 + k) * 3, 18]], INK, 5); }
  if (id === 'puppy') { line(c, [[-13, 0], [-22, -11 + Math.sin(t * 22) * 6]], INK, 6); for (const k of [-9, -3, 6, 11]) line(c, [[k, 7], [k + Math.sin(t * 11 + k) * 3, 18]], INK, 5); oval(c, -1, 3, 15, 9, '#fff', INK, 3.5); oval(c, -5, 0, 6, 5, '#b07a3f', null); oval(c, 13, -9, 11, 10, '#fff', INK, 3.5); poly(c, [[3, -16], [9, -18], [8, -2], [2, -4]], '#8a5a2b', INK, 3); oval(c, 22, -7, 4, 3, INK, null); c.fillStyle = INK; c.fillRect(14, -13, 3, 5); line(c, [[17, -1], [19, 4]], '#ff5d73', 4); }
  if (id === 'penguin') { oval(c, 0, 0, 14, 17, '#2b3042', INK, 3); oval(c, 3, 3, 9, 12, '#fff', null); poly(c, [[9, -7], [21, -4], [9, -1]], '#ff9a3c', INK, 2.5); oval(c, 6, -9, 2, 3, '#fff', null); line(c, [[-12, -2], [-19, 7 + Math.sin(t * 9) * 4]], '#2b3042', 6); line(c, [[-5, 17], [1, 17]], '#ff9a3c', 5); line(c, [[5, 17], [11, 17]], '#ff9a3c', 5); }
  if (id === 'phoenix') { const f = Math.sin(t * 11) * 12; poly(c, [[-4, -3], [-20, -20 - f], [-26, -6 - f], [-14, 6]], '#ffd23c', INK, 3); for (let i = 0; i < 3; i++) line(c, [[-10, 4 + i * 2], [-30, 8 + i * 8 + f * .3]], ['#f0304e', '#ff9a3c', '#ffd23c'][i], 5); oval(c, 0, 2, 14, 10, '#f0304e', INK, 3.5); oval(c, 13, -8, 9, 8, '#ff9a3c', INK, 3.5); poly(c, [[20, -9], [29, -5], [20, -3]], '#ffd23c', INK, 2.5); poly(c, [[8, -14], [6, -28], [13, -19], [18, -28], [18, -14]], '#ffd23c', INK, 2.5); c.fillStyle = INK; c.fillRect(14, -11, 3, 4); }
  if (id === 'dragon') { const f = Math.sin(t * 13) * 11; poly(c, [[-3, -4], [-17, -17 - f], [-15, 0]], '#ffd23c', INK, 3); oval(c, 0, 2, 14, 10, '#6cc24a', INK, 3.5); poly(c, [[-12, 2], [-27, 9], [-9, 9]], '#6cc24a', INK, 3); oval(c, 13, -8, 9, 8, '#6cc24a', INK, 3.5); poly(c, [[8, -14], [9, -23], [14, -16]], '#ffd23c', INK, 3); c.fillStyle = INK; c.fillRect(14, -12, 3, 4); }
  c.restore();
}
const stink = (c, x, y, t, col = GREEN) => { c.beginPath(); for (let i = 0; i < 7; i++) c.lineTo(x + Math.sin(i * 1.5 + t * 4) * 5, y - i * 6); c.strokeStyle = col; c.lineWidth = 3.5; c.stroke(); };

export function enemy(c, e, t) {
  c.save(); c.translate(e.x, e.y); if (e.elite) { c.scale(1.3, 1.3); oval(c, 0, -2, 34, 7, '#ffd23c88', null); } if (e.flash > 0) c.translate(Math.sin(t * 70) * 4, 0);
  const w = t * 9 + e.x * .05, wind = e.a === 1;
  c.save(); c.scale(e.face, 1);
  if (e.kind === 'bug') { // Drawing 4: little round bugs with long feelers
    const h = Math.abs(Math.sin(w * .6)) * 5; c.translate(0, -h);
    for (const k of [-1, 1]) { line(c, [[k * 4, -30], [k * 12, -48 + Math.sin(w + k) * 3]], PINK, 3.5); oval(c, k * 12, -49, 3, 3, PINK, PINK, 2); line(c, [[k * 11, -13], [k * 21, -17]], PINK, 3.5); line(c, [[k * 6, -5], [k * 10, 0]], PINK, 3.5); }
    oval(c, 0, -14, 13, 12, '#ffc4f1', PINK, 4); oval(c, 0, -29, 8, 7, '#ffc4f1', PINK, 4); c.fillStyle = INK; c.fillRect(0, -32, 3, 4); c.fillRect(5, -32, 3, 4);
  } else if (e.kind === 'cat') { // Drawing 3: striped caterpillar
    for (let i = 4; i >= 0; i--) { const x = -34 + i * 13, y = -12 - Math.sin(w * .7 + i) * 4; oval(c, x, y, 11, 11, i % 2 ? '#8fd0ff' : '#fff', BLUE, 4); line(c, [[x, y + 9], [x, 0]], BLUE, 4); }
    line(c, [[28, -30], [25, -46]], BLUE, 4); line(c, [[35, -30], [40, -45]], BLUE, 4); oval(c, 31, -20, 14, 14, BLUE, INK, 4); c.fillStyle = '#fff'; c.fillRect(30, -26, 5, 7); c.fillRect(38, -26, 4, 7); c.fillStyle = INK; c.fillRect(32, -23, 3, 4); c.fillRect(39, -23, 3, 4);
  } else if (e.kind === 'pahis') { // Drawing 2: the hunched blue baddie
    const lean = wind ? -6 : 0;
    for (let i = 0; i < 4; i++) { const x = -30 + i * 16; line(c, [[x, -26], [x + Math.sin(w + i * 2) * 7, 0]], INK, 8); }
    poly(c, [[-42, -70], [-10, -64], [12, -88 + lean], [30, -80 + lean], [26, -40], [14, -22], [-38, -24]], BLUE, INK, 4.5);
    c.strokeStyle = '#0d62a8'; c.lineWidth = 4; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-34, -60 + i * 9); c.lineTo(16, -66 + i * 11); c.stroke(); }
    oval(c, 36 + (wind ? -5 : 0), -78 + lean, 18, 18, '#e9f6ff', INK, 4.5); line(c, [[27, -86], [36, -81]], INK, 4); line(c, [[47, -86], [40, -81]], INK, 4); c.fillStyle = wind ? '#f0304e' : INK; c.fillRect(31, -80, 5, 6); c.fillRect(41, -80, 5, 6); line(c, [[30, -67], [37, -71], [45, -67]], INK, 3.5);
  } else if (e.kind === 'plant') { // Drawing 2: spiky stink plant
    const s = wind ? 1.12 : 1; c.scale(s, s);
    for (let i = 0; i < 9; i++) { const a = Math.PI * (1 + i / 8), r = i % 2 ? 34 : 46; poly(c, [[Math.cos(a - .2) * 16, -22 + Math.sin(a - .2) * 14], [Math.cos(a) * r, -22 + Math.sin(a) * r], [Math.cos(a + .2) * 16, -22 + Math.sin(a + .2) * 14]], '#7ccb52', '#256b22', 3.5); }
    oval(c, 0, -21, 21, 20, GREEN, '#184f17', 4); c.fillStyle = '#fff'; c.fillRect(-9, -30, 7, 9); c.fillRect(4, -30, 7, 9); c.fillStyle = INK; c.fillRect(-6, -27, 4, 5); c.fillRect(7, -27, 4, 5); oval(c, 1, -11, 7, wind ? 7 : 3, '#184f17', null);
    stink(c, 32, -38, t); stink(c, -30, -42, t + 1);
  } else if (e.kind === 'fly') { // flying stinker
    const f = Math.sin(t * 34) * 9; for (const k of [-1, 1]) { c.save(); c.translate(-4 + k * 5, -26); c.rotate(k * .5); oval(c, 0, -10, 7, 13 + f * .5, '#ffffffcc', INK, 3); c.restore(); }
    oval(c, 0, -15, 18, 13, '#6b4fa0', INK, 4); line(c, [[-8, -26], [-10, -5]], '#ffd23c', 4); line(c, [[-1, -27], [-2, -3]], '#ffd23c', 4); oval(c, 13, -18, 9, 9, '#f0304e', INK, 3); oval(c, 15, -18, 3, 3, INK, null); stink(c, -22, -10, t);
  } else if (e.kind === 'frog') { // hops high
    const up = e.a === 3; for (const k of [-1, 1]) line(c, up ? [[k * 14, -12], [k * 20, 8]] : [[k * 12, -10], [k * 25, -13], [k * 18, 0]], INK, 8); oval(c, 0, -18, 22, wind ? 13 : 16, '#8fd06a', INK, 4); oval(c, 0, -12, 13, 9, '#e2f5d3', null); for (const k of [-1, 1]) { oval(c, k * 10, -34, 8, 8, '#8fd06a', INK, 3.5); oval(c, k * 10 + 2, -34, 3, 4, INK, null); } line(c, [[-10, -17], [0, -13], [12, -17]], INK, 3);
  } else if (e.kind === 'hedge') { // too prickly to jump on
    const spin = Math.sin(w) * 2; for (let i = 0; i < 9; i++) { const a = Math.PI * (1 + i / 8.6); poly(c, [[Math.cos(a - .2) * 18 - 4, -15 + Math.sin(a - .2) * 15], [Math.cos(a) * 36 - 4, -15 + Math.sin(a) * 33 + spin], [Math.cos(a + .2) * 18 - 4, -15 + Math.sin(a + .2) * 15]], '#ff9a3c', INK, 3); } oval(c, -4, -14, 22, 14, '#8a5a2b', INK, 4); poly(c, [[12, -24], [36, -12], [12, -4]], '#ffc9a8', INK, 3.5); oval(c, 35, -12, 4, 4, INK, null); c.fillStyle = INK; c.fillRect(18, -18, 4, 5); for (const k of [-14, 6]) line(c, [[k, -3], [k + Math.sin(w * 1.4 + k) * 4, 1]], INK, 6);
  } else if (e.kind === 'boomer') { // walks up and explodes
    const p = wind ? 1 + Math.sin(t * 40) * .1 : 1; for (const k of [-1, 1]) line(c, [[k * 9, -10], [k * 10 + Math.sin(w * 1.3) * 5 * k, 0]], INK, 7); c.save(); c.translate(0, -28); c.scale(p, p); oval(c, 0, 0, 22, 21, wind ? '#f0304e' : '#2b3042', INK, 4); oval(c, -8, -9, 5, 4, '#ffffff99', null); line(c, [[6, -20], [12, -32], [20, -30]], '#e0a35c', 4); const f = 4 + Math.sin(t * 25) * 3; oval(c, 21, -31, f, f, '#ffd23c', '#ff9a3c', 3); c.fillStyle = '#fff'; c.fillRect(1, -7, 6, 8); c.fillRect(12, -7, 6, 8); c.fillStyle = INK; c.fillRect(4, -4, 3, 4); c.fillRect(15, -4, 3, 4); c.restore();
  } else if (e.kind === 'cannon') { // plunger cannon
    const k = wind ? 5 : 0; c.save(); c.translate(-k, 0); poly(c, [[-22, -50], [30, -52], [36, -56], [36, -20], [30, -24], [-22, -22]], '#59627f', INK, 4.5); poly(c, [[36, -46], [46, -54], [46, -22], [36, -30]], '#f0304e', INK, 3.5); line(c, [[-20, -50], [-26, -60]], INK, 4); if (wind) oval(c, -27, -62, 5, 5, '#ffd23c', '#ff9a3c', 3); c.fillStyle = '#fff'; c.fillRect(2, -46, 7, 8); c.fillRect(14, -46, 7, 8); c.fillStyle = INK; c.fillRect(5, -43, 4, 5); c.fillRect(17, -43, 4, 5); c.restore(); oval(c, -8, -11, 13, 12, '#8a5a2b', INK, 4.5); oval(c, 16, -9, 10, 10, '#8a5a2b', INK, 4.5);
  } else if (e.kind === 'mini') { // the King's little brother
    c.scale(.46, .46); king(c, {boss: {id: e.boss.id}, x: 0, y: 0, hp: e.hp, max: e.max || 1, face: 1, a: e.a === 1 ? 1 : e.a === 2 ? 4 : 0, flash: 0}, t);
  } else { // Drawing 3: tall blue fart thrower
    for (const k of [-1, 1]) { const m = Math.sin(w * .7) * k * 5; poly(c, [[k * 12 - 10, -48], [k * 12 + 10, -48], [k * 14 + 13 + m, 0], [k * 14 - 13 + m, 0]], '#1478c4', INK, 4); }
    poly(c, [[-27, -94], [27, -98], [25, -44], [-24, -42]], BLUE, INK, 4.5); c.strokeStyle = '#0d62a8'; c.lineWidth = 4; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-20, -84 + i * 11); c.lineTo(19, -87 + i * 11); c.stroke(); }
    oval(c, 6, -110, 19, 17, BLUE, INK, 4.5); c.fillStyle = '#fff'; c.fillRect(5, -118, 6, 9); c.fillRect(15, -118, 6, 9); c.fillStyle = INK; c.fillRect(8, -115, 3, 5); c.fillRect(18, -115, 3, 5); line(c, [[2, -122], [23, -119]], INK, 4);
    line(c, [[-25, -86], [-42, -62]], INK, 9);
    if (wind) { line(c, [[25, -88], [18, -138]], INK, 9); oval(c, 17, -148, 12, 12, '#6cc24a', '#256b22', 4); stink(c, 17, -160, t); } else { line(c, [[25, -88], [46, -68]], INK, 9); oval(c, 52, -62, 9, 9, '#6cc24a', '#256b22', 4); }
  }
  c.restore();
  if (e.a === 6) { const K = {w: 74, h: 80}; c.globalAlpha = .55; poly(c, [[-K.w / 2, 2], [-K.w / 2 + 5, -K.h], [K.w / 2 - 7, -K.h - 6], [K.w / 2, 2]], '#8fe3ff', '#2f8fb8', 4); line(c, [[-20, -62], [-8, -40]], '#fff', 6); c.globalAlpha = 1; }
  if (e.kind === 'pahis') label(c, 'PAHIS', 0, -112, 17, BLUE);
  c.restore();
}

// Drawings 4 and 5: blocky King with crown, wild hair, bent arms and fart bombs
export function king(c, b, t) {
  if (otherKing(c, b.boss?.id, b, t)) return;
  c.save(); c.translate(b.x, b.y); if (b.flash > 0) c.translate(Math.sin(t * 70) * 5, 0);
  const mad = b.hp < b.max / 2, up = b.a === 1, squat = b.a === 2 ? 16 : 0, air = b.a === 3, back = b.a === 5, skin = mad ? '#ff9db0' : '#ffc9f3', fur = '#2f9bea';
  c.scale(b.face * 1.12, 1.12); if (b.a === 4) c.rotate(.12);
  const st = b.a === 4 ? Math.sin(t * 26) * 10 : 0;
  for (const k of [-1, 1]) { const m = st * k; line(c, [[k * 16, -64 + squat], [k * 42, -36 + squat / 2], [k * 26 + m, -13]], INK, 25); line(c, [[k * 16, -64 + squat], [k * 42, -36 + squat / 2], [k * 26 + m, -13]], fur, 16); poly(c, [[k * 14 + m, -10], [k * 42 + m, -10], [k * 46 + m, 0], [k * 12 + m, 0]], PINK, INK, 4); }
  c.translate(0, squat + Math.sin(t * 3) * 2);
  for (const k of [-1, 1]) {
    const pts = up || air ? [[k * 36, -128], [k * 66, -150], [k * 58, -198]] : [[k * 36, -128], [k * 72, -104], [k * 54, -72]];
    line(c, pts, INK, 23); line(c, pts, fur, 14); const [hx, hy] = pts[2];
    oval(c, hx, hy, 18, 18, '#6cc24a', '#256b22', 4.5); c.beginPath(); c.arc(hx, hy, 9, t * 3, t * 3 + 4.6); c.strokeStyle = '#256b22'; c.lineWidth = 3.5; c.stroke(); stink(c, hx, hy - 20, t + k);
  }
  poly(c, [[-42, -142], [42, -142], [32, -58], [-32, -58]], fur, INK, 5.5);
  c.strokeStyle = '#1268ab'; c.lineWidth = 5; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-33 + (i % 2) * 5, -131 + i * 10); c.lineTo(30 - (i % 3) * 5, -136 + i * 11); c.stroke(); }
  if (back) { oval(c, -13, -68, 19, 18, skin, INK, 4.5); oval(c, 13, -68, 19, 18, skin, INK, 4.5); }
  for (const k of [-1, 1]) { for (let i = 0; i < 5; i++) line(c, [[k * 36, -186 + i * 6], [k * (62 + (i % 2) * 9), -204 + i * 11 + Math.sin(t * 6 + i) * 2]], PINK, 6); oval(c, k * 42, -172, 12, 14, skin, INK, 4.5); }
  poly(c, [[-38, -202], [38, -202], [36, -144], [-36, -144]], skin, INK, 5.5);
  if (!back) {
    line(c, [[-27, -192], [-6, -181]], INK, 7); line(c, [[27, -192], [6, -181]], INK, 7);
    c.fillStyle = '#fff'; c.fillRect(-25, -181, 18, 13); c.fillRect(7, -181, 18, 13); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-25, -181, 18, 13); c.strokeRect(7, -181, 18, 13); c.fillStyle = mad ? '#f0304e' : INK; c.fillRect(-15, -179, 8, 9); c.fillRect(16, -179, 8, 9);
    c.beginPath(); c.arc(0, -146, 16, Math.PI * 1.15, Math.PI * 1.85); c.lineWidth = 7; c.strokeStyle = INK; c.stroke();
  }
  poly(c, [[-32, -202], [-37, -236], [-17, -219], [0, -243], [17, -219], [37, -236], [32, -202]], '#ffd23c', INK, 5); oval(c, 0, -213, 5, 5, '#f0304e', INK, 2.5);
  c.restore();
}
export function chest(c, x, y, open, big, t) {
  c.save(); c.translate(x, y); const s = big ? 1.25 : .8; c.scale(s, s);
  if (open) { poly(c, [[-38, -32], [-42, -58], [-24, -72], [22, -70], [34, -60], [32, -34]], '#a3288f', INK, 4); for (let i = 0; i < 7; i++) oval(c, -24 + i * 8, -38 - (i * 5 % 9), 5, 8, '#58c13f', '#256b22', 2.5); }
  else poly(c, [[-38, -32], [-34, -52], [-16, -60], [16, -60], [34, -52], [38, -32]], PINK, INK, 4);
  poly(c, [[-38, -34], [38, -34], [36, 0], [-36, 0]], PINK, INK, 4); for (let i = 0; i < 6; i++) line(c, [[-30 + i * 11, -5], [-22 + i * 11, -28]], '#8d1f7b', 3);
  box(c, -7, -42, 14, 17, '#ffd23c', INK, 3.5); c.restore();
}
export function door(c, x, y, text, t) { // the way to the next level
  c.save(); c.translate(x, y); RAINBOW.forEach((q, i) => { c.beginPath(); c.ellipse(0, -52, 40 - i * 5, 54 - i * 7, 0, Math.PI, TAU); c.lineTo(40 - i * 5, 0); c.lineTo(-40 + i * 5, 0); c.closePath(); c.fillStyle = q; c.fill(); if (!i) { c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); } });
  oval(c, 0, -44, 9 + Math.sin(t * 5) * 2, 24, '#fff', null); label(c, text, 0, -122 + Math.sin(t * 4) * 4, 21, PINK); c.restore();
}
export function shot(c, q, t) {
  const f = Math.sign(q.vx) || 1;
  if (q.bad && q.look && q.look !== 'bomb') { // what the Kings throw
    c.save(); c.translate(q.x, q.y); const r = q.r / 14; c.scale(r, r);
    if (q.look === 'poop') { oval(c, 0, 7, 16, 8, '#8a5a2b', INK, 3.5); oval(c, 0, -2, 11, 7, '#8a5a2b', INK, 3.5); oval(c, 1, -10, 6, 5, '#8a5a2b', INK, 3.5); }
    if (q.look === 'ice') { c.rotate(Math.atan2(q.vy, q.vx)); poly(c, [[20, 0], [-6, -9], [-14, 0], [-6, 9]], '#c9f1ff', '#2f8fb8', 4); }
    if (q.look === 'fire') { c.rotate(Math.atan2(q.vy, q.vx)); const w = Math.sin(t * 30) * 4; poly(c, [[14, 0], [2, -12], [-24 - w, -5], [-14, 0], [-26 + w, 6], [2, 12]], '#ff9a3c', '#c2410c', 4); oval(c, 2, 0, 6, 6, '#ffe04a', null); }
    if (q.look === 'ghost') { oval(c, 0, 0, 14, 14, '#d9b8ff', '#4b3796', 4); oval(c, -4, -2, 3, 5, '#4b3796', null); oval(c, 5, -2, 3, 5, '#4b3796', null); oval(c, 0, 7, 3, 3, '#4b3796', null); }
    if (q.look === 'missile') { c.rotate(Math.atan2(q.vy, q.vx)); poly(c, [[-14, -9], [6, -9], [20, 0], [6, 9], [-14, 9]], '#dfe4f0', INK, 4); poly(c, [[-14, -14], [-6, -9], [-6, 9], [-14, 14]], '#f0304e', INK, 3); poly(c, [[-15, -5], [-28 + Math.sin(t * 40) * 5, 0], [-15, 5]], '#ff9a3c', null); }
    if (q.look === 'rock') { c.rotate(t * 5); poly(c, [[-14, -4], [-7, -13], [6, -13], [14, -3], [10, 11], [-6, 13]], '#a9a39a', INK, 2.5); line(c, [[-5, -6], [2, -1], [0, 6]], '#6f6a62', 2); }
    if (q.look === 'puck') { oval(c, 0, 4, 15, 7, INK, INK, 3); oval(c, 0, -1, 15, 7, '#59627f', INK, 3); }
    if (q.look === 'reel') { c.rotate(Math.sin(t * 5 + q.x * .01) * .25); poly(c, [[-11, -17], [11, -17], [11, 17], [-11, 17]], ['#ff5d73', '#4db4ff', '#ffd23c', '#a77bff'][Math.abs(Math.round(q.vx + q.r)) % 4], INK, 4); poly(c, [[-4, -7], [8, 0], [-4, 7]], '#fff', null); }
    if (q.look === 'plunger') { c.scale(f, 1); line(c, [[-20, 0], [4, 0]], '#e0a35c', 6); poly(c, [[2, -5], [12, -13], [18, -13], [18, 13], [12, 13], [2, 5]], '#f0304e', INK, 3.5); }
    c.restore(); return;
  }
  if (q.look === 'duck') { c.save(); c.translate(q.x, q.y); c.scale(f * 1.35, 1.35); duck(c, t); c.restore(); }
  else if (q.look === 'tornado') for (let i = 0; i < 7; i++) oval(c, q.x + Math.sin(t * 13 + i * .8) * 9, q.y + 32 - i * 17, 13 + i * 6, 9, '#c5e85acc', INK, 3);
  else if (q.look === 'breath') { const r = 13 + (.5 - q.life) * 34; oval(c, q.x, q.y, r, r * .8, '#ff9a3cdd', '#c2410c', 4); oval(c, q.x, q.y, r * .5, r * .4, '#ffe04a', null); }
  else if (q.look === 'ruusa') for (let i = 0; i < 6; i++) { c.save(); c.translate(q.x + Math.sin(i * 2.4 + t * 6) * 17 - f * i * 5, q.y + Math.cos(i * 3.1 + t * 7) * 15); c.rotate(t * 5 + i); const r = 5 + 4 * Math.abs(Math.sin(t * 12 + i)); poly(c, [[0, -r], [r * .3, -r * .3], [r, 0], [r * .3, r * .3], [0, r], [-r * .3, r * .3], [-r, 0], [-r * .3, -r * .3]], ['#ff5db1', '#ffe04a', '#8fe3ff', '#d9b8ff'][i % 4], INK, 1.5); c.restore(); }
  else if (q.look === 'galaxy') { c.save(); c.translate(q.x, q.y); c.rotate(t * 9); star(c, 16, '#ffe04a'); c.restore(); }
  else if (q.look === 'split' || q.look === 'bean') { c.save(); c.translate(q.x, q.y); c.rotate(t * 10); const k = q.look === 'bean' ? .55 : 1.15; c.scale(k, k); poly(c, [[-16, -10], [14, -10], [19, 0], [14, 10], [-16, 10]], q.look === 'bean' ? '#8a5a2b' : '#ffe0a8', INK, 4); line(c, [[5, -9], [9, 9]], '#6cc24a', 5); c.restore(); }
  else if (q.look === 'yoyo') yoyo(c, q.x, q.y, t * 26);
  else if (q.look === 'hockey') { oval(c, q.x, q.y + 8, 15, 6, INK, INK, 3); oval(c, q.x, q.y + 4, 15, 6, '#59627f', INK, 3); for (let i = 1; i < 4; i++) line(c, [[q.x - f * (12 + i * 9), q.y + 6], [q.x - f * (17 + i * 9), q.y + 6]], '#fff', 4); }
  else if (q.look === 'sisu') { c.save(); c.translate(q.x, q.y - (q.set ? 3 : 0)); if (!q.set) c.rotate(t * 12); else c.globalAlpha = Math.min(1, q.life * 2.5); poop(c); c.restore(); if (q.set) { stink(c, q.x - 9, q.y - 18, t, '#6f8f12'); stink(c, q.x + 9, q.y - 20, t + 1, '#6f8f12'); } }
  else if (q.look === 'laser') { line(c, [[q.x - f * 34, q.y], [q.x, q.y]], '#f0304e', 9); line(c, [[q.x - f * 30, q.y], [q.x, q.y]], '#fff', 3); }
  else if (q.look === 'rainbow') RAINBOW.forEach((k, i) => { c.beginPath(); const a = q.vx < 0 ? Math.PI : 0; c.arc(q.x - f * i * 5, q.y, 32 - i * 3, a - 1.1, a + 1.1); c.strokeStyle = k; c.lineWidth = 6; c.stroke(); });
  else if (q.look === 'boom') { c.save(); c.translate(q.x, q.y); c.rotate(t * 22); banana(c, 1.4); c.restore(); }
  else if (q.look === 'spray') cloud(c, q.x, q.y, 17, '#c5e85a', .8);
  else if (q.look === 'ice') { c.save(); c.translate(q.x, q.y); c.rotate(t * 6); for (let i = 0; i < 3; i++) { c.rotate(Math.PI / 3); line(c, [[-13, 0], [13, 0]], '#2f8fb8', 7); line(c, [[-12, 0], [12, 0]], '#dff6ff', 3.5); } c.restore(); }
  else if (q.look === 'mine') mine(c, q.x, q.y, t);
  else if (q.look === 'bees') { c.save(); c.translate(q.x, q.y); c.scale(f, 1); oval(c, -2, -9, 6, 8 + Math.sin(t * 60) * 3, '#ffffffcc', INK, 2); oval(c, 0, 0, 11, 8, '#ffd23c', INK, 3); line(c, [[-3, -6], [-3, 6]], INK, 3); line(c, [[3, -6], [3, 6]], INK, 3); c.restore(); }
  else if (q.look === 'hole') { for (let i = 0; i < 4; i++) { const r = 74 - i * 17 + Math.sin(t * 6 + i) * 4; c.beginPath(); c.ellipse(q.x, q.y, r, r * .8, t * (2 + i), 0, TAU * .72); c.strokeStyle = ['#a77bff', '#ff8fd8', '#6a4bd0', '#4db4ff'][i]; c.lineWidth = 7; c.stroke(); } oval(c, q.x, q.y, 20, 20, '#0c0820', INK, 4); }
  else { oval(c, q.x, q.y, q.r, q.r, q.bad ? '#6cc24a' : q.col, q.bad ? '#256b22' : INK, 4); if (q.look === 'mega') label(c, '♛', q.x, q.y + 10, 26, '#ffd23c', INK); }
}
const GLOW = {ice: ['#8fe3ff', '#2f8fb8'], fire: ['#ff9a3c', '#c2410c'], ghost: ['#b58cff', '#4b3796'], missile: ['#ff6b81', '#c1121f'], poop: ['#b07a3f', '#5e3a17'], bomb: ['#a9e07e', '#3f9b3a'], fart: ['#c5e85a', '#6f8f12'], rock: ['#c9c2b6', '#6f6a62'], puck: ['#8fd0ff', '#1b5fa0'], reel: ['#ff8fd8', '#7a35c9']};
export function pillar(c, q, t) { // a warning on the ground, then the real thing
  const [a, b] = GLOW[q.look] || GLOW.bomb;
  if (q.warn > 0) { c.globalAlpha = .35 + Math.sin(t * 25) * .2; c.fillStyle = a; c.fillRect(q.x - 24, q.y - 420, 48, 420); c.globalAlpha = 1; poly(c, [[q.x - 24, q.y - 3], [q.x + 24, q.y - 3], [q.x + 18, q.y + 5], [q.x - 18, q.y + 5]], '#f0304e', INK, 3); label(c, '!', q.x, q.y - 60, 40, '#f0304e'); return; }
  if (q.look === 'ice' || q.look === 'poop') { const h = q.look === 'ice' ? 190 : 120; poly(c, [[q.x - 25, q.y - h], [q.x - 8, q.y - h - 14], [q.x + 25, q.y - h], [q.x + 9, q.y - 40], [q.x, q.y], [q.x - 10, q.y - 40]], a, b, 5); line(c, [[q.x - 10, q.y - h + 12], [q.x - 3, q.y - 60]], '#fff', 5); return; }
  const w = Math.sin(t * 40) * 5; poly(c, [[q.x - 22 + w, q.y], [q.x - 27 - w, q.y - 160], [q.x - 14, q.y - 420], [q.x + 14, q.y - 420], [q.x + 27 + w, q.y - 200], [q.x + 22 - w, q.y]], a, b, 5); c.fillStyle = '#fff'; c.globalAlpha = .75; c.fillRect(q.x - 7, q.y - 420, 14, 420); c.globalAlpha = 1;
}
export function beam(c, q, x1, t) {
  const [a, b] = GLOW[q.look] || GLOW.missile, h = q.warn > 0 ? 3 : 15 + Math.sin(t * 50) * 3;
  if (q.warn > 0) { c.save(); c.setLineDash([18, 12]); c.lineDashOffset = -t * 90; line(c, [[q.x, q.y], [x1, q.y]], '#f0304e', 5); c.restore(); label(c, q.high ? 'STAY DOWN!' : 'JUMP!', (q.x + x1) / 2, q.y - 26, 30, '#f0304e'); }
  else { line(c, [[q.x, q.y], [x1, q.y]], b, h * 2 + 8); line(c, [[q.x, q.y], [x1, q.y]], a, h * 2); line(c, [[q.x, q.y], [x1, q.y]], '#fff', h * .8); }
}
export function bolt(c, pts, life) { const z = []; pts.forEach((p, i) => { if (i) { const a = pts[i - 1]; for (let k = 1; k < 5; k++) z.push([a[0] + (p[0] - a[0]) * k / 5 + (Math.random() - .5) * 26, a[1] + (p[1] - a[1]) * k / 5 + (Math.random() - .5) * 26]); } z.push(p); }); c.globalAlpha = Math.min(1, life * 5); line(c, z, '#6a4bd0', 11); line(c, z, '#ffe04a', 6); line(c, z, '#fff', 2.5); c.globalAlpha = 1; }
export function spikes(c, s) { const n = Math.max(2, Math.round(s.w / 18)), w = s.w / n; for (let i = 0; i < n; i++) poly(c, [[s.x + i * w, s.y + 2], [s.x + (i + .5) * w, s.y - 27], [s.x + (i + 1) * w, s.y + 2]], '#dfe4f0', INK, 3.5); }
export function pad(c, q, t) { const k = Math.max(0, 1 - (t - (q.hit || -9)) * 4), h = 20 + k * 26; for (let i = 0; i < 3; i++) line(c, [[q.x - 16, q.y - h * i / 3], [q.x + 16, q.y - h * (i + .5) / 3], [q.x - 16, q.y - h * (i + 1) / 3]], INK, 4); poly(c, [[q.x - 30, q.y - h - 9], [q.x + 30, q.y - h - 9], [q.x + 26, q.y - h], [q.x - 26, q.y - h]], '#ff8fd8', INK, 4); }
export function flag(c, x, y, on, t) {
  line(c, [[x, y], [x, y - 84]], INK, 6); const f = Math.sin(t * 5) * 4;
  poly(c, [[x + 2, y - 84], [x + 46, y - 72 + f], [x + 2, y - 54]], on ? '#6cc24a' : '#fff', INK, 4);
}
export function vent(c, x, y, t) { // Drawing 3: green bottle with rising steam
  poly(c, [[x - 24, y], [x - 20, y - 14], [x - 9, y - 24], [x + 9, y - 24], [x + 20, y - 14], [x + 24, y]], GREEN, '#184f17', 4);
  for (let i = 0; i < 5; i++) { const k = (t * .7 + i / 5) % 1; cloud(c, x + Math.sin(k * 8 + i) * 12, y - 34 - k * 290, 10 + k * 16, '#a9e07e', (1 - k) * .75); }
}
export function sign(c, s) {
  const rows = s.t.split('\n'); c.font = '17px "Permanent Marker", "Comic Sans MS", cursive';
  const w = Math.max(...rows.map(r => c.measureText(r).width)) + 24, h = rows.length * 22 + 14, y = s.y - 78 - h;
  line(c, [[s.x, s.y], [s.x, y + h]], INK, 7); poly(c, [[s.x - w / 2, y + 3], [s.x + w / 2, y], [s.x + w / 2 - 3, y + h], [s.x - w / 2 + 2, y + h - 2]], '#fff3c4', INK, 4);
  rows.forEach((r, i) => label(c, r, s.x, y + 24 + i * 22, 17, INK, null));
}
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
const clamp01 = v => Math.max(0, Math.min(1, v));
const SKY = [[[122, 205, 250], [235, 249, 255]], [[190, 226, 120], [246, 251, 214]], [[226, 150, 226], [255, 236, 250]]];
export function backdrop(c, w, h, cx, horizon, s, t, L) {
  const T = L.theme, E = L.boss.sky, z = T.sky ? clamp01((cx - L.castle + 200) / 500) : cx < 2500 ? 0 : cx < 2900 ? (cx - 2500) / 400 : cx < 4900 ? 1 : cx < 5400 ? 1 + (cx - 4900) / 500 : 2, i = Math.min(1, Math.floor(z)), k = z - i, from = T.sky || SKY[i], to = T.sky ? E : SKY[i + 1], night = T.night && k < .5 || L.boss.night && k >= .5;
  const top = mix(from[0], to[0], k), low = mix(from[1], to[1], k), sky = c.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, `rgb(${top})`); sky.addColorStop(1, `rgb(${low})`); c.fillStyle = sky; c.fillRect(0, 0, w, h);
  const sx = w * .78, sy = Math.max(64, Math.min(h * .2, 170)), r = 38 * Math.min(1.2, s + .2); // Drawing 1: the sun
  c.lineCap = 'round'; oval(c, sx, sy, r, r * .96, '#ffe04a', '#f0a11e', 5);
  if (night) { oval(c, sx + r * .45, sy - r * .15, r * .8, r * .8, `rgb(${top})`, null); for (let q = 0; q < 26; q++) { c.fillStyle = `rgba(255,255,255,${(.5 + Math.sin(t * 2 + q) * .4)})`; c.fillRect(q * 137 % w, q * 71 % (h * .5), 4, 4); } }
  else for (let q = 0; q < 10; q++) { const a = q / 10 * TAU + t * .12; line(c, [[sx + Math.cos(a) * r * 1.4, sy + Math.sin(a) * r * 1.4], [sx + Math.cos(a) * r * 1.85, sy + Math.sin(a) * r * 1.85]], '#f0a11e', 5); }
  for (let q = 0; q < 5; q++) { const x = ((q * 330 + t * 9 - cx * .06 * s) % (w + 300) + w + 300) % (w + 300) - 150; c.save(); c.translate(x, 60 + q * 53 % 190); c.scale(1.7, 1); cloud(c, 0, 0, 24 + q % 3 * 8, '#fff', .75); c.restore(); }
  for (const [par, amp, col, base, f] of [[.12, 70, .16, 120, .006], [.28, 46, .3, 50, .009]]) {
    c.beginPath(); c.moveTo(-10, h + 10);
    for (let x = -10; x <= w + 20; x += 14) { const u = x / s + cx * par; c.lineTo(x, horizon - (base + Math.sin(u * f) * amp + Math.sin(u * f * 2.3) * amp * .4) * s); }
    c.lineTo(w + 10, h + 10); c.fillStyle = `rgba(${mix(top, [40, 80, 150], .45)},${col + .15})`; c.fill();
  }
}
