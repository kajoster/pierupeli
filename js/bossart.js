// The other Kings. The first one, straight from the drawings, is king() in art.js. All are about 250 tall.
import {INK, PINK, poly, oval, line, heart} from './art.js';
const crown = (c, y, s = 1) => { c.save(); c.translate(0, y); c.scale(s, s); poly(c, [[-32, 0], [-37, -34], [-17, -17], [0, -41], [17, -17], [37, -34], [32, 0]], '#ffd23c', INK, 5); oval(c, 0, -11, 5, 5, '#f0304e', INK, 2.5); c.restore(); };
const eyes = (c, y, gap, mad, w = 18, h = 13) => { // angry eyes and brows
  for (const k of [-1, 1]) { const x = k * gap; c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 3; c.fillRect(x - w / 2, y, w, h); c.strokeRect(x - w / 2, y, w, h); c.fillStyle = mad ? '#f0304e' : INK; c.fillRect(x - 1, y + 2, w * .4, h * .7); line(c, [[k * (gap + w * .6), y - 11], [k * (gap - w * .5), y - 1]], INK, 7); }
};
const frown = (c, y, r = 16) => { c.beginPath(); c.arc(0, y + r, r, Math.PI * 1.15, Math.PI * 1.85); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); };
const limb = (c, pts, col, w = 14) => { line(c, pts, INK, w + 9); line(c, pts, col, w); };

const LOOKS = {
  toilet(c, b, t, q) {
    const lid = q.up ? -26 : q.air ? -16 : -4;
    for (const k of [-1, 1]) { limb(c, [[k * 20, -40 + q.squat], [k * 34, -4]], '#dfe6f5', 13); poly(c, [[k * 22, -10], [k * 52, -10], [k * 54, 0], [k * 20, 0]], '#1478c4', INK, 4); }
    c.translate(0, q.squat);
    poly(c, [[-46, -232], [46, -232], [44, -128], [-44, -128]], '#f7f9ff', INK, 5.5); line(c, [[30, -218], [46, -218]], '#ffd23c', 8); // water tank
    poly(c, [[-62, -122], [62, -122], [44, -58], [26, -34], [-26, -34], [-44, -58]], '#f7f9ff', INK, 5.5); line(c, [[-40, -100], [-30, -66]], '#cfd9ee', 8);
    c.save(); c.translate(0, -124); oval(c, 0, 0, 64, 13, '#53b7f0', INK, 5); if (q.aim) { c.beginPath(); for (let i = 0; i < 40; i++) { const a = i * .5 - t * 12; c.lineTo(Math.cos(a) * (54 - i * 1.3), Math.sin(a) * (10 - i * .24)); } c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(); } c.restore();
    for (const k of [-1, 1]) { const h = q.up || q.air ? [k * 86, -214] : [k * 88, -92]; limb(c, [[k * 44, -170], [k * 80, -150], h], '#dfe6f5', 12); oval(c, h[0], h[1], 15, 14, '#8a5a2b', INK, 4.5); oval(c, h[0], h[1] - 12, 8, 7, '#8a5a2b', INK, 4); }
    eyes(c, -196, 20, q.mad); frown(c, -158); c.save(); c.translate(0, lid); poly(c, [[-50, -232], [50, -232], [47, -246], [-47, -246]], '#dfe6f5', INK, 5); crown(c, -246); c.restore();
  },
  ice(c, b, t, q) {
    const ice = q.mad ? '#a5d8ff' : '#dff4ff';
    for (const k of [-1, 1]) { const m = q.run * k; poly(c, [[k * 10, -60 + q.squat], [k * 44, -58 + q.squat], [k * 46 + m, 0], [k * 12 + m, 0]], '#8fd0f5', INK, 5); }
    c.translate(0, q.squat);
    poly(c, [[-60, -146], [-30, -160], [30, -160], [60, -146], [46, -92], [40, -50], [-40, -50], [-46, -92]], ice, INK, 5.5); line(c, [[-34, -138], [-14, -96], [-26, -66]], '#7cc3ee', 5); line(c, [[24, -142], [34, -104]], '#fff', 7); line(c, [[6, -120], [14, -76]], '#7cc3ee', 4);
    for (const k of [-1, 1]) { const h = q.up || q.air ? [k * 78, -206] : q.aim ? [k * 88, -130] : [k * 78, -78]; limb(c, [[k * 54, -138], [k * 76, -124], h], '#8fd0f5', 15); for (let i = -1; i < 2; i++) { const d = q.up || q.air ? -1 : q.aim ? 0 : 1; poly(c, d ? [[h[0] + i * 11 - 5, h[1]], [h[0] + i * 11, h[1] + d * 30], [h[0] + i * 11 + 5, h[1]]] : [[h[0], h[1] + i * 10 - 5], [h[0] + k * 28, h[1] + i * 10], [h[0], h[1] + i * 10 + 5]], '#fff', INK, 3); } }
    poly(c, [[-38, -214], [38, -214], [44, -178], [30, -152], [-30, -152], [-44, -178]], ice, INK, 5.5); eyes(c, -194, 18, q.mad); for (let i = 0; i < 5; i++) poly(c, [[-30 + i * 13, -162], [-24 + i * 13, -128 - (i % 2) * 10], [-17 + i * 13, -162]], '#fff', INK, 3.5); // icicle beard
    for (let i = 0; i < 5; i++) { const x = -34 + i * 17; poly(c, [[x - 9, -212], [x, -262 + Math.abs(i - 2) * 12], [x + 9, -212]], '#8fe3ff', INK, 4.5); }
  },
  ghost(c, b, t, q) {
    c.globalAlpha *= .9; c.translate(0, -14 + Math.sin(t * 3) * 8 + q.squat); const body = q.mad ? '#d9b8ff' : '#f1ebff';
    c.beginPath(); c.moveTo(-62, -20); c.bezierCurveTo(-74, -150, -56, -218, 0, -218); c.bezierCurveTo(56, -218, 74, -150, 62, -20);
    for (let i = 0; i < 5; i++) { const x = 62 - (i + 1) * 24.8; c.quadraticCurveTo(x + 18, -34 + (i % 2) * 40 + Math.sin(t * 6 + i) * 7, x, -20); } c.closePath(); c.fillStyle = body; c.fill(); c.strokeStyle = INK; c.lineWidth = 5.5; c.stroke();
    for (const k of [-1, 1]) { const h = q.up || q.air ? [k * 92, -196] : q.aim ? [k * 96, -120] : [k * 88, -84]; limb(c, [[k * 56, -128], [k * 78, -118], h], body, 14); oval(c, h[0], h[1], 15, 15, '#8f6ce0', INK, 4.5); }
    for (const k of [-1, 1]) { oval(c, k * 22, -158, 14, 20, INK, null); oval(c, k * 22 + 3, -154, 5, 7, q.mad ? '#f0304e' : '#8fffd2', null); line(c, [[k * 40, -190], [k * 12, -178]], INK, 7); } oval(c, 0, -112, 13, q.up || q.aim ? 22 : 12, INK, null); crown(c, -210);
  },
  dragon(c, b, t, q) {
    const f = Math.sin(t * (q.air ? 16 : 7)) * 26, col = q.mad ? '#ff6b4a' : '#4fae4a';
    for (const k of [-1, 1]) poly(c, [[k * 34, -140], [k * 92, -206 - f], [k * 128, -160 - f * .7], [k * 98, -150 - f * .3], [k * 92, -112], [k * 66, -122], [k * 40, -88]], '#ff9a3c', INK, 5); // wings
    poly(c, [[-30, -52], [-78, -34], [-112, -50], [-104, -30], [-76, -12], [-24, -22]], col, INK, 5);
    for (const k of [-1, 1]) { const m = q.run * k; poly(c, [[k * 8, -56], [k * 42, -56], [k * 44 + m, 0], [k * 10 + m, 0]], col, INK, 5); }
    c.translate(0, q.squat); oval(c, 0, -96, 47, 54, col, INK, 5.5); oval(c, 4, -88, 28, 40, '#ffe9a8', INK, 4); for (let i = 0; i < 4; i++) line(c, [[-18, -112 + i * 16], [26, -112 + i * 16]], '#e0b84c', 4);
    for (const k of [-1, 1]) { const h = q.up || q.air ? [k * 66, -168] : [k * 64, -92]; limb(c, [[k * 40, -124], h], col, 12); }
    poly(c, [[-36, -206], [30, -210], [70, -186], [72, -164], [30, -148], [-32, -152]], col, INK, 5.5); if (q.aim) poly(c, [[34, -166], [72, -166], [70, -146], [36, -150]], '#f0304e', INK, 4); oval(c, 60, -186, 4, 4, INK, null);
    for (let i = 0; i < 3; i++) poly(c, [[38 + i * 11, -166], [43 + i * 11, -154], [48 + i * 11, -166]], '#fff', INK, 2.5); eyes(c, -194, 14, q.mad, 16, 13); for (const k of [-1, 1]) poly(c, [[k * 26 - 8, -204], [k * 40 - 4, -240], [k * 26 + 8, -204]], '#ffe9a8', INK, 4); c.translate(-2, 0); crown(c, -206, .8);
  },
  edwin(c, b, t, q) { // small, blond, green shorts, AirPods, very strong
    const skin = '#ffd0ae', hair = '#ffe27a';
    for (const k of [-1, 1]) { const m = q.run * k; limb(c, [[k * 20, -62 + q.squat], [k * 28 + m, -14]], skin, 17); poly(c, [[k * 12 + m, -14], [k * 50 + m, -14], [k * 52 + m, 0], [k * 12 + m, 0]], '#f0304e', INK, 5); }
    c.translate(0, q.squat); poly(c, [[-44, -146], [44, -146], [36, -84], [-36, -84]], skin, INK, 5.5);
    poly(c, [[-40, -96], [40, -96], [48, -46], [6, -46], [0, -62], [-6, -46], [-48, -46]], '#3fae46', INK, 5.5); line(c, [[-37, -88], [37, -88]], '#256b22', 5); line(c, [[-6, -84], [-9, -70]], '#fff', 4); line(c, [[6, -84], [9, -70]], '#fff', 4);
    for (const k of [-1, 1]) { const up = q.up || q.air || b.pal, h = up ? [k * 80, -212] : q.aim ? [k * 92, -120] : [k * 78, -84], e = up ? [k * 82, -152] : [k * 76, -128]; limb(c, [[k * 44, -134], e, h], skin, 18); oval(c, e[0] - k * 10, e[1] - 6, 15, 12, skin, INK, 4.5); oval(c, h[0], h[1], 15, 15, skin, INK, 4.5); } // muscles
    if (b.a === 1) { poly(c, [[-62, -240], [-34, -292], [30, -296], [64, -250], [44, -216], [-46, -214]], '#a9a39a', INK, 6); line(c, [[-20, -272], [4, -250], [-4, -232]], '#6f6a62', 5); }
    poly(c, [[-42, -214], [42, -214], [40, -148], [-40, -148]], skin, INK, 5.5);
    if (!q.back) { eyes(c, -192, 19, q.mad, 17, 14); if (b.pal) { c.beginPath(); c.arc(0, -172, 14, .1, Math.PI - .1); c.closePath(); c.fillStyle = '#f0304e'; c.fill(); c.lineWidth = 4; c.stroke(); } else { frown(c, -164, 13); } for (const k of [-1, 1]) oval(c, k * 29, -172, 6, 4, '#ff9db0', null); }
    poly(c, [[-46, -190], [-50, -222], [-34, -214], [-24, -234], [-10, -218], [4, -238], [16, -218], [34, -234], [36, -214], [52, -220], [46, -190], [30, -204], [12, -198], [-8, -206], [-28, -198]], hair, INK, 5);
    for (const k of [-1, 1]) { line(c, [[k * 43, -184], [k * 43, -160]], INK, 13); line(c, [[k * 43, -184], [k * 43, -161]], '#fff', 7); oval(c, k * 43, -186, 9, 9, '#fff', INK, 4); } if (b.a !== 1) crown(c, -226, .75);
  },
  anni(c, b, t, q) { // the Queen of enormous farts
    const skin = '#ffd0ae', hair = '#a8602c', sway = Math.sin(t * 4) * 5;
    poly(c, [[-46, -208], [46, -208], [62 + sway, -110], [40, -96], [-40, -96], [-62 + sway, -110]], hair, INK, 5.5);
    for (const k of [-1, 1]) poly(c, [[k * 8 + q.run * k, -14], [k * 36 + q.run * k, -14], [k * 40 + q.run * k, 0], [k * 8 + q.run * k, 0]], '#f0304e', INK, 4.5);
    c.translate(0, q.squat); poly(c, [[-34, -146], [34, -146], [30, -104], [74, -14], [44, -20], [22, -12], [0, -20], [-22, -12], [-44, -20], [-74, -14], [-30, -104]], '#e0489b', INK, 5.5); line(c, [[-30, -104], [30, -104]], '#ffd23c', 8);
    for (const [x, y] of [[-34, -48], [0, -60], [34, -48], [-14, -34], [18, -32]]) oval(c, x, y, 5, 5, '#ffd9ec', null);
    for (const k of [-1, 1]) { const h = q.up || q.air ? [k * 78, -206] : q.back ? [k * 58, -76] : [k * 74, -88]; limb(c, [[k * 34, -134], [k * 66, -122], h], skin, 12); oval(c, h[0], h[1], 12, 12, skin, INK, 4); }
    if (q.back) { const p = 1 + Math.sin(t * 30) * .06; c.save(); c.translate(0, -66); c.scale(p, p); poly(c, [[-26, -16], [26, -16], [18, 0], [26, 16], [0, 8], [-26, 16], [-18, 0]], '#ffd23c', INK, 5); c.restore(); } // the bow shakes when it is coming
    poly(c, [[-37, -212], [37, -212], [34, -150], [-34, -150]], q.back ? hair : skin, INK, 5.5);
    if (!q.back) { eyes(c, -190, 17, q.mad, 16, 13); for (const k of [-1, 1]) { line(c, [[k * 26, -192], [k * 34, -198]], INK, 4); oval(c, k * 26, -168, 6, 4, '#ff9db0', null); } c.beginPath(); c.arc(4, -172, 13, .15, Math.PI - .4); c.lineWidth = 6; c.strokeStyle = '#c1121f'; c.stroke(); poly(c, [[-42, -186], [-44, -216], [0, -224], [44, -216], [42, -186], [26, -204], [-8, -202]], hair, INK, 5); } crown(c, -216);
  },
  lenny(c, b, t, q) { // an armchair, a television and a very long hockey game
    const skin = '#ffd0ae', hum = q.run ? Math.sin(t * 40) * (b.a === 4 ? 3 : 0) : 0; c.translate(0, hum);
    if (b.a === 4) for (let i = 0; i < 4; i++) oval(c, -92 - i * 22, -34 + Math.sin(t * 20 + i) * 9, 20 - i * 3, 16 - i * 3, '#c5e85a', '#6f8f12', 4);
    poly(c, [[-72, -168], [-30, -172], [-24, -60], [-70, -56]], '#a8431f', INK, 5.5); poly(c, [[-72, -72], [46, -72], [46, -18], [-72, -18]], '#c65a2e', INK, 5.5); for (const x of [-62, 36]) line(c, [[x, -16], [x, -2]], INK, 11); line(c, [[-60, -152], [-58, -80]], '#e88a5c', 6);
    c.save(); c.translate(0, q.up || q.air ? -26 : q.squat); poly(c, [[-36, -146], [18, -146], [22, -66], [-38, -66]], '#1b5fa0', INK, 5.5); line(c, [[-34, -108], [20, -108]], '#fff', 10); line(c, [[-34, -98], [20, -98]], '#f0304e', 6);
    limb(c, [[8, -76], [54, -76], [58, -22]], '#59627f', 18); poly(c, [[48, -20], [84, -20], [84, -4], [46, -4]], '#fff', INK, 4.5);
    const h = q.up ? [58, -212] : [44, -108]; limb(c, [[4, -132], [28, -112], h], skin, 13); if (q.up) limb(c, [[-22, -132], [-46, -160], [-40, -212]], skin, 13); else { poly(c, [[34, -122], [66, -122], [70, -102], [58, -106], [42, -106], [30, -102]], '#2b3042', INK, 4); oval(c, 42, -114, 3, 3, '#f0304e', null); oval(c, 58, -114, 3, 3, '#6cc24a', null); }
    poly(c, [[-40, -212], [28, -212], [26, -150], [-38, -150]], skin, INK, 5.5); c.save(); c.translate(-2, 0); eyes(c, -192, 15, q.mad, 15, 13); if (q.up) { oval(c, 4, -164, 10, 9, '#c1121f', INK, 4); } else frown(c, -166, 11); poly(c, [[-42, -192], [-42, -224], [-4, -230], [34, -222], [30, -196], [12, -208], [-18, -204]], '#6b4423', INK, 5); c.beginPath(); c.arc(-4, -194, 39, Math.PI * 1.05, Math.PI * 1.95); c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); oval(c, -28, -180, 9, 13, '#f0304e', INK, 4); c.translate(-4, 0); crown(c, -228, .85); c.restore(); c.restore();
    line(c, [[128, -56], [128, -4]], INK, 9); line(c, [[104, -3], [152, -3]], INK, 8); poly(c, [[92, -136], [164, -142], [164, -52], [92, -58]], '#2b3042', INK, 5.5); poly(c, [[100, -127], [156, -132], [156, -63], [100, -68]], '#e6f7ff', null); line(c, [[128, -129], [128, -66]], '#f0304e', 3); oval(c, 128, -98, 11, 12, null, '#4db4ff', 3);
    for (let i = 0; i < 3; i++) { const x = 128 + Math.sin(t * (2 + i) + i * 2) * 21, y = -84 - i * 14; line(c, [[x, y], [x, y - 9]], i % 2 ? '#f0304e' : '#1b5fa0', 6); } oval(c, 128 + Math.sin(t * 5) * 22, -76, 2.5, 2, INK, null);
  },
  hessu(c, b, t, q) { // never looks up from the reels
    const skin = '#ffd0ae', shake = q.fun ? Math.sin(t * 26) * 5 : 0;
    for (const k of [-1, 1]) { const m = q.run * k; poly(c, [[k * 8, -62 + q.squat], [k * 38, -62 + q.squat], [k * 38 + m, -12], [k * 10 + m, -12]], '#4a63c9', INK, 5); poly(c, [[k * 6 + m, -14], [k * 48 + m, -14], [k * 52 + m, 0], [k * 6 + m, 0]], '#fff', INK, 5); }
    c.translate(shake, q.squat); poly(c, [[-46, -148], [46, -148], [42, -54], [-42, -54]], '#ff9a3c', INK, 5.5); poly(c, [[-22, -80], [22, -80], [28, -60], [-28, -60]], '#e07b1c', INK, 3.5); line(c, [[-10, -146], [-12, -124]], '#fff', 4); line(c, [[10, -146], [12, -124]], '#fff', 4);
    poly(c, [[-38, -216], [38, -216], [36, -148], [-36, -148]], skin, INK, 5.5); poly(c, [[-44, -186], [-40, -226], [-18, -218], [2, -232], [22, -218], [42, -224], [44, -188], [28, -204], [-6, -200], [-28, -206]], '#59351c', INK, 5);
    if (q.fun) { for (const k of [-1, 1]) line(c, [[k * 26, -188], [k * 16, -194], [k * 7, -188]], INK, 5); oval(c, 2, -166, 16, 12, '#c1121f', INK, 4.5); for (const k of [-1, 1]) oval(c, k * 34, -178 + (t * 40 + k * 9) % 22, 4, 6, '#8fe3ff', INK, 2.5); }
    else { for (const k of [-1, 1]) { const x = k * 17 + 3; oval(c, x, -186, 11, 9, '#fff', INK, 3.5); oval(c, x + 4, -181, 4, 4, q.mad ? '#f0304e' : INK, null); poly(c, [[x - 12, -186], [x - 11, -197], [x + 11, -197], [x + 12, -186]], skin, INK, 3); } line(c, [[-6, -161], [14, -161]], INK, 5); }
    const hand = q.up || q.air ? [40, -226] : q.aim ? [86, -128] : [50, -122 + Math.sin(t * 5) * 3]; limb(c, [[-40, -134], [-34, -108], [hand[0] - 26, hand[1] + 14]], '#ff9a3c', 13); limb(c, [[42, -134], [66, -112], hand], '#ff9a3c', 13);
    c.save(); c.translate(hand[0], hand[1]); c.rotate(-.12); poly(c, [[-19, -36], [19, -36], [19, 30], [-19, 30]], '#2b3042', INK, 5); c.beginPath(); c.rect(-14, -30, 28, 54); c.clip(); const roll = t * 1.2 % 1; for (let i = -1; i < 2; i++) { c.fillStyle = ['#ff5d73', '#4db4ff', '#ffd23c'][(i + 9 - Math.floor(t * 1.2) % 3) % 3]; c.fillRect(-14, -30 + (i + roll) * 54, 28, 54); poly(c, [[-5, -10 + (i + roll) * 54], [8, -3 + (i + roll) * 54], [-5, 5 + (i + roll) * 54]], '#fff', null); } c.restore();
    for (let i = 0; i < 3; i++) { const k = (t * .6 + i / 3) % 1; c.globalAlpha = 1 - k; heart(c, hand[0] + 24 + Math.sin(k * 7 + i) * 9, hand[1] - 26 - k * 70, 8); } c.globalAlpha = 1; crown(c, -222);
  },
  robo(c, b, t, q) {
    for (const k of [-1, 1]) { const m = q.run * k; poly(c, [[k * 14, -58 + q.squat], [k * 36, -58 + q.squat], [k * 36 + m, -12], [k * 14 + m, -12]], '#8b93a8', INK, 5); poly(c, [[k * 6 + m, -16], [k * 54 + m, -16], [k * 58 + m, 0], [k * 4 + m, 0]], '#59627f', INK, 5); }
    c.translate(0, q.squat); poly(c, [[-56, -152], [56, -152], [50, -52], [-50, -52]], '#b9c2d6', INK, 5.5); poly(c, [[-32, -138], [32, -138], [32, -92], [-32, -92]], '#20306b', INK, 4);
    for (let i = 0; i < 5; i++) { c.fillStyle = q.mad ? '#f0304e' : '#6cc24a'; const h = 8 + Math.abs(Math.sin(t * 7 + i)) * 28; c.fillRect(-26 + i * 11, -96 - h, 8, h); } for (let i = 0; i < 4; i++) oval(c, -30 + i * 20, -72, 5, 5, ['#f0304e', '#ffd23c', '#6cc24a', '#4db4ff'][i], INK, 3);
    for (const k of [-1, 1]) { const h = q.up || q.air ? [k * 84, -212] : q.aim ? [k * 100, -126] : [k * 84, -80]; limb(c, [[k * 56, -138], [k * 82, -130], h], '#8b93a8', 13); poly(c, [[h[0] - 17, h[1] - 14], [h[0] + 17, h[1] - 14], [h[0] + 17, h[1] + 14], [h[0] - 17, h[1] + 14]], PINK, INK, 4.5); oval(c, h[0], h[1], 7, 7, '#ffd23c', INK, 3.5); }
    poly(c, [[-42, -218], [42, -218], [40, -158], [-40, -158]], '#dfe4f0', INK, 5.5); const eye = q.aim ? '#fff' : '#f0304e'; poly(c, [[-31, -204], [31, -204], [31, -184], [-31, -184]], INK, INK, 3); const ex = q.aim ? 16 : Math.sin(t * 3) * 18; oval(c, ex, -194, 9, 7, eye, '#ff9db0', 3);
    for (let i = 0; i < 5; i++) line(c, [[-24 + i * 12, -174], [-24 + i * 12, -164]], INK, 4); line(c, [[-42, -190], [-56, -190]], INK, 6); line(c, [[42, -190], [56, -190]], INK, 6); crown(c, -218);
  }
};

export function otherKing(c, id, b, t) {
  const draw = LOOKS[id]; if (!draw) return false;
  c.save(); c.translate(b.x, b.y); if (b.flash > 0) c.translate(Math.sin(t * 70) * 5, 0);
  if (b.a === 8) c.globalAlpha *= .18;
  const big = 1.08 * (b.boss.size || 1); c.scale(b.face * big, big); if (b.a === 4) c.rotate(.12); if (b.a === 5) c.scale(-1, 1);
  draw(c, b, t, {back: b.a === 5, fun: b.a === 10, mad: b.hp < b.max / 2, up: b.a === 1 || b.a === 7, squat: b.a === 2 ? 14 : 0, air: b.a === 3, aim: b.a === 9, run: b.a === 4 ? Math.sin(t * 26) * 10 : Math.sin(t * 6) * 3});
  c.restore(); return true;
}
