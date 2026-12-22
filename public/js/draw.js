// Dessin des combattants : squelette simple (hanche, épaule, mains, pieds) animé par poses, puis habillé.
{
let INK = '#1c1430'; const PI = Math.PI, { sin, cos, max, min, abs } = Math;
const lerp = (a, b, t) => a + (b - a) * t, ease = t => 1 - (1 - t) ** 3;
G.INK = INK; G.lerp = lerp;
const BASE = { hx: 0, hy: -34, ln: .12, ax: 20, ay: 12, bx: 8, by: 15, fx: 13, fy: 0, gx: -13, gy: 0, wa: .95, hd: 0 };
const P = o => ({ ...BASE, ...o });
const mix = (a, b, t) => { const r = {}; for (const k in BASE) r[k] = lerp(a[k], b[k], t); return r; };
// Chaque animation : pose d'élan, pose de frappe, traînée éventuelle [angle de départ, angle d'arrivée].
const AN = {
  slash: [P({ ln: -.2, ax: -8, ay: -26, wa: 2.3, fx: 8, gx: -18 }), P({ ln: .42, ax: 30, ay: 14, bx: -12, by: 8, wa: -.45, fx: 26, gx: -20, hx: 6 }), [2, -.7]],
  upper: [P({ ln: .5, hy: -26, ax: 4, ay: 24, wa: -1.1, fx: 18 }), P({ ln: -.18, ax: 16, ay: -30, bx: -14, by: 12, wa: 1.7, fx: 18, hy: -38 }), [-1.1, 1.9]],
  slam: [P({ ln: -.42, ax: -12, ay: -34, bx: -8, by: -28, wa: 2.5, fx: 14, gx: -20, hy: -36 }), P({ ln: .62, ax: 30, ay: 18, bx: 24, by: 18, wa: -.38, fx: 30, gx: -24, hx: 8, hy: -28 }), [2.4, -.8]],
  thrust: [P({ ln: -.25, ax: -14, ay: 4, bx: 14, by: 4, wa: .02, gx: -20 }), P({ ln: .5, ax: 38, ay: 2, bx: -16, by: 6, wa: 0, fx: 34, gx: -28, hx: 8, hy: -29 }), 'line'],
  low: [P({ ln: .3, hy: -24, ax: -10, ay: 18, wa: -.6, fx: 18, gx: -20 }), P({ ln: .7, hy: -21, ax: 32, ay: 20, wa: -.12, fx: 26, gx: -26 }), 'low'],
  spin: [P({ ln: -.15, ax: 26, ay: 4, bx: -22, by: 6, wa: .3 }), P({ ln: .1, ax: 30, ay: -2, bx: -26, by: -2, wa: .1, fx: 14, gx: -10, fy: -6, gy: -12, hy: -38 }), 'spin'],
  stab: [P({ ln: .2, ax: 10, ay: -26, wa: -1.2, fx: 6, fy: -14, gx: -8, gy: -18 }), P({ ln: .5, ax: 14, ay: 30, wa: -1.45, fx: -8, fy: -12, gx: -18, gy: -20 }), 'down'],
  rise: [P({ ln: .4, hy: -26, ax: 6, ay: 20, wa: -.4 }), P({ ln: .02, ax: 10, ay: -34, bx: -10, by: 18, wa: 1.5, fx: 2, fy: 2, gx: -8, gy: 8, hy: -38 }), 'up'],
  dive: [P({ ln: -.1, ax: 8, ay: -32, bx: -8, by: -28, wa: 1.6, fx: 12, fy: -18, gx: -8, gy: -20 }), P({ ln: .35, ax: 12, ay: 30, bx: 2, by: 28, wa: -1.5, fx: -4, fy: -14, gx: -16, gy: -22 }), 'down'],
  jab: [P({ ln: 0, ax: 4, ay: 4, bx: 14, by: 4, wa: .3 }), P({ ln: .3, ax: 38, ay: -2, bx: 2, by: 6, wa: .05, fx: 22, gx: -18, hx: 4 }), 'jab'],
  cross: [P({ ln: .05, ax: 16, ay: 4, bx: -14, by: 4, wa: .8 }), P({ ln: .45, ax: 2, ay: 8, bx: 42, by: -2, wa: 1, fx: 24, gx: -22, hx: 6 }), 'jab'],
  uppercut: [P({ ln: .45, hy: -24, ax: 6, ay: 24, bx: 14, by: 4, wa: -.8 }), P({ ln: -.18, hy: -39, ax: 18, ay: -34, bx: -10, by: 12, wa: 1.5, fx: 16, gx: -8, gy: -8 }), [-1, 1.7]],
  kick: [P({ ln: -.1, ax: 10, ay: 8, bx: -10, by: 8, fx: 4, fy: -20 }), P({ ln: -.6, ax: -4, ay: 14, bx: -20, by: 10, fx: 46, fy: -42, gx: -4, gy: 0, hy: -36 }), [-.9, .5]],
  sweep: [P({ ln: .3, hy: -24, ax: 4, ay: 18, fx: 0 }), P({ ln: -.45, hy: -19, ax: -10, ay: 18, bx: -22, by: 20, fx: 48, fy: -4, gx: -8, gy: 0 }), 'low'],
  stomp: [P({ ln: -.1, ax: 16, ay: -10, bx: -18, by: -10, fx: 8, fy: -24, gx: -4, gy: -20 }), P({ ln: .1, ax: 20, ay: -22, bx: -22, by: -20, fx: 8, fy: 16, gx: -10, gy: -14 }), 'down'],
  flurry: [P({ ln: .1, ax: 4, ay: 4, bx: -10, by: 4 }), P({ ln: .4, ax: 38, ay: 0, bx: 36, by: 4, wa: .1, fx: 26, gx: -24, hx: 6, hy: -30 }), 'jab'],
  burst: [P({ ln: .4, hy: -24, ax: 6, ay: 10, bx: 2, by: 10, wa: 1 }), P({ ln: -.1, ax: 28, ay: -14, bx: -28, by: -14, wa: .8, fx: 20, gx: -20, hy: -34 })],
  flip: [P({ ln: .5, hy: -24, ax: 8, ay: 20, bx: 4, by: 20, wa: -.4 }), P({ ln: -.25, hy: -40, ax: -10, ay: 14, bx: -20, by: 4, fx: 34, fy: -30, gx: 8, gy: -10, wa: 1.9 }), [1.9, -.9]],
  shoot: [P({ ln: -.1, ax: 32, ay: -2, bx: -8, by: -2, wa: 0, fx: 20, gx: -18 }), P({ ln: .08, ax: 34, ay: -2, bx: -26, by: 0, wa: 0, fx: 22, gx: -20 })],
  shootup: [P({ ln: -.25, ax: 14, ay: -26, bx: -2, by: 4, wa: 1.25, fx: 18, gx: -14 }), P({ ln: -.3, ax: 14, ay: -30, bx: -14, by: 14, wa: 1.25, fx: 20, gx: -16, hy: -31 })],
  cannon: [P({ ln: -.05, ax: 14, ay: 2, bx: 16, by: 8, wa: 0, fx: 20, gx: -18 }), P({ ln: -.22, ax: 30, ay: 0, bx: 22, by: 8, wa: 0, fx: 24, gx: -24, hy: -30 })],
};
G.AN = AN;
function target(f, t) {
  const v = abs(f.vx);
  if (f.st === 'attack') {
    const a = f.a, [w, s] = AN[a.an], idle = P({});
    if (f.t < a.su) return mix(idle, w, ease(min(1, (f.t + 1) / (a.su * .7))));
    const k = f.t - a.su;
    if (a.an === 'flurry' && k < a.ac) { const z = k % 6 < 3; return P({ ...s, ax: z ? 42 : 8, bx: z ? 4 : 40, ay: z ? -6 : 4 }); }
    if (k < a.ac + a.re * .35) return mix(w, s, ease(min(1, (k + 1) / min(5, a.ac))));
    return mix(s, idle, min(1, (k - a.ac - a.re * .35) / (a.re * .65)));
  }
  if (f.st === 'stun') { const z = sin(t * .5) * 6; return P({ ln: -.6, hd: -.3, ax: -16, ay: -10 + z, bx: 18, by: -16 - z, fx: 22, fy: -10 + z, gx: 6, gy: -4 - z, wa: 2.2, hy: -32 }); }
  if (f.st === 'ult') return f.ch.id === 'bram' || f.ch.id === 'nara' ? P({ ln: -.1, ax: 12, ay: -34, bx: -16, by: -26, fx: 18, gx: -18, wa: 1.5, hy: -36 }) : f.ch.id === 'tok' ? P({ ln: -.2, ax: 10, ay: -34, bx: -16, by: 6, wa: 1.4 }) : f.ch.id === 'isae' ? P({ ...AN.shoot[1], hy: -34 }) : P({ ln: .3, ax: 34, ay: -4 + sin(t) * 8, bx: -24, by: -14, fx: 22, gx: -22, wa: .1, hy: -30 });
  if (f.st === 'dodge') return P({ ln: f.gr ? .7 : .4, hy: -26, ax: 6, ay: 14, bx: -4, by: 14, fx: 14, gx: -18, gy: f.gr ? 0 : -10 });
  if (f.win) { const b = abs(sin(t * .09)) * 5; return P({ ln: -.12, ax: 16, ay: -36 - b, bx: -14, by: 12, wa: 1.4, fx: 14, gx: -14, hy: -34 - b * .5 }); }
  if (f.gr) {
    if (v > 1.2) {
      const p = f.x * .062 * f.face, k = min(1, v / 5);
      return P({ ln: .16 + .24 * k, hy: -33 - abs(cos(p)) * 4, fx: sin(p) * 25 * k, fy: -max(0, cos(p)) * 15 * k, gx: -sin(p) * 25 * k, gy: -max(0, -cos(p)) * 15 * k, ax: 10 - sin(p) * 15, ay: 10, bx: 2 + sin(p) * 20, by: 10, wa: 1.05 });
    }
    const b = sin(t * .07 + f.i) * 1.6;
    return P({ hy: -33 + b, ay: 12 + b, by: 14 + b * .7, hd: sin(t * .035) * .04 });
  }
  if (f.wall) return P({ ln: -.1, ax: 18, ay: -20, bx: 12, by: 6, fx: 16, fy: -14, gx: 14, gy: 4, wa: 1.8 });
  return f.vy < 0 ? P({ ln: .18, ax: 16, ay: -6, bx: -14, by: 6, fx: 12, fy: -16, gx: -8, gy: 0, wa: 1.2 }) : P({ ln: .02, ax: 22, ay: -14, bx: -20, by: -12, fx: 10, fy: -6, gx: -14, gy: -12, wa: 1.5 });
}

// --- Outils de tracé
let c;
const fill = (col, w = 4) => { if (w) { c.lineWidth = w; c.strokeStyle = INK; c.lineJoin = c.lineCap = 'round'; c.stroke(); } c.fillStyle = col; c.fill(); };
const path = pts => { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += pts.n || 4) c.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]); c.closePath(); };
const poly = pts => { c.beginPath(); for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); };
const circ = (x, y, r, ry = r, a = 0) => { c.beginPath(); c.ellipse(x, y, r, ry, a, 0, 7); };
const box = (x, y, w, h, r = 3) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const line = (pts, w, col) => { c.beginPath(); for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.lineWidth = w; c.strokeStyle = col; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
function limb(x, y, X, Y, l, bend, w, c1, c2, cuff) {
  let dx = X - x, dy = Y - y, d = Math.hypot(dx, dy) || .01; const m = l * 2 - .5;
  if (d > m) { dx *= m / d; dy *= m / d; X = x + dx; Y = y + dy; d = m; }
  const h = Math.sqrt(max(0, l * l - d * d / 4)) * bend, ex = x + dx / 2 - dy / d * h, ey = y + dy / 2 + dx / d * h;
  line([x, y, ex, ey, X, Y], w + 5, INK); line([ex, ey, X, Y], w, c2); line([x, y, ex, ey], w, c1);
  if (cuff) { const u = .72; line([lerp(ex, X, u), lerp(ey, Y, u), X, Y], w + 1, cuff); }
  return [X, Y];
}

// --- Costumes. back = couleur des membres arrière (dans l'ombre).
const C = {
  nara: { l: 9, sk: '#8d5637', skd: '#6d3f29', top: '#ff5a4e', topd: '#c93b45', leg: '#fff1d6', legd: '#d9bd9c', boot: '#0f8f94', cloth: [15, 4.6, '#ffd23f', '#e9a51f', 9],
    torso() { path([-10, -30, 0, -34, 11, -29, 13, -12, 14, 5, 0, 10, -14, 5, -12, -12, -10, -30]); fill('#ff5a4e'); poly([-13, -3, 14, -3, 14, 3, -14, 3]); fill('#0f8f94', 0); poly([1, -31, 11, -28, 13, -4, 6, -4]); fill('#ff8a78', 0); circ(0, 0, 4); fill('#ffd23f', 2.5); },
    head(m) { circ(-9, -20, 11); fill('#fbf6ec'); circ(-5, -4, 20, 19); fill('#fbf6ec'); circ(2, 1, 17, 16); fill('#8d5637'); path([-18, -4, -10, -22, 6, -18, 19, -14, 18, -3, 8, -9, -4, -8, -10, -6, -18, -4]); fill('#fbf6ec', 0); poly([-17, -8, 18, -11, 19, -5, -16, -1]); fill('#ff5a4e', 2.5); circ(-10, 9, 3.4); fill('#ffd23f', 2); face(m, '#8d5637'); } },
  bram: { l: 12, sk: '#e0a07a', skd: '#b87a5c', top: '#e0a07a', topd: '#b87a5c', leg: '#4b3a5e', legd: '#352845', boot: '#6e3524', cuff: '#6e3524',
    torso() { path([-17, -28, 0, -36, 18, -28, 22, -12, 18, 7, 0, 13, -18, 7, -22, -12, -17, -28]); fill('#e0a07a'); path([-9, -24, 4, -22, 15, -25, 20, -10, 17, 9, 0, 16, -14, 9, -13, -10, -9, -24]); fill('#8a4a2c', 3); poly([-19, -2, 20, -2, 19, 4, -18, 4]); fill('#4a2418', 0); box(-3, -5, 12, 11, 2); fill('#ffd23f', 2.5); line([-9, -24, -13, -31], 4, '#4a2418'); },
    head(m) { circ(0, -2, 18, 17); fill('#e0a07a'); path([-17, -14, 0, -24, 14, -15, 0, -12, -17, -14]); fill('#f0bb98', 0); path([-18, 0, -14, 4, 0, 6, 12, 2, 20, 5, 24, 22, 8, 34, -10, 32, -18, 18, -20, 8, -18, 0]); fill('#e5461f'); path([-8, 14, 0, 28, 10, 14, 4, 30, -8, 14]); fill('#ff7a2e', 0); circ(15, 3, 5.5, 5); fill('#d88b66', 2.5); line([1, -8, 9, -6], 4.5, '#b52f12'); line([13, -6, 19, -8], 4.5, '#b52f12'); eyes(m, 6, 15, -2); circ(-15, 1, 4, 5); fill('#e0a07a', 2.5); } },
  ziko: { l: 9.5, sk: '#c98a5b', skd: '#a06a42', top: '#ffd21f', topd: '#d99c0a', leg: '#ffd21f', legd: '#d99c0a', boot: '#fff', cloth: [8, 4, '#ff3d5a', '#c4203f', 5],
    torso() { path([-12, -30, 0, -34, 13, -29, 14, -12, 12, 6, 0, 10, -13, 6, -13, -12, -12, -30]); fill('#ffd21f'); poly([-1, -32, 5, -32, 5, 8, -1, 8]); fill('#1c1430', 0); poly([-12, 0, 13, 0, 12, 6, -13, 6]); fill('#1c1430', 0); poly([8, -24, 4, -15, 8, -15, 5, -7, 12, -17, 8, -17, 11, -24]); fill('#fff', 0); },
    head(m) { poly([-16, 6, -26, -4, -18, -7, -26, -20, -13, -17, -13, -32, -1, -21, 6, -33, 11, -19, 21, -24, 18, -8, 16, 4]); fill('#2b2140'); circ(1, 2, 17, 15.5); fill('#c98a5b'); poly([-15, -3, -10, -14, 2, -9, 9, -15, 17, -5, 8, -5, 0, -4]); fill('#2b2140', 0); line([-16, -9, 17, -12], 6, INK); line([-15, -9, 16, -12], 3.4, '#ff3d5a'); face(m, '#c98a5b'); line([14, 6, 18, 4], 2.4, '#fff'); } },
  isae: { l: 8.6, sk: '#f0c3a0', skd: '#cf9b7c', top: '#1f9fd6', topd: '#1577a8', leg: '#0e4a7a', legd: '#0a3358', boot: '#f6e7c8', cloth: [12, 4.8, '#0fb7a8', '#0b8c86', 10], hairTail: 1,
    torso() { path([-9, -30, 0, -34, 10, -29, 12, -14, 17, 9, 0, 14, -18, 9, -11, -14, -9, -30]); fill('#1f9fd6'); path([-18, 8, -8, 2, 0, 8, 8, 2, 17, 8, 8, 14, 0, 13, -10, 14, -18, 8]); fill('#fff', 0); poly([-9, -28, -4, -32, 13, -8, 11, -2]); fill('#f6e7c8', 0); },
    head(m) { path([-19, 12, -26, -20, 0, -23, 24, -20, 18, 8, 10, 10, -19, 12]); fill('#0fb7a8'); circ(3, 2, 15.5, 15); fill('#f0c3a0'); path([-14, 6, -16, -18, 4, -17, 20, -14, 18, 0, 10, -8, 2, -9, -6, -4, -14, 6]); fill('#0fb7a8', 0); path([-12, -14, 0, -22, 12, -13, 0, -16, -12, -14]); fill('#6be0cf', 0); path([-16, -6, -20, -16, -10, -17, -4, -14, -8, -4, -12, 0, -16, -6]); fill('#ff8f7a', 2.5); face(m); } },
  vesper: { l: 9, sk: '#e9783a', skd: '#b9552a', top: '#5b1f4b', topd: '#3f1236', leg: '#3a1634', legd: '#290d25', boot: '#e8447f', cloth: [22, 6, '#e9783a', '#b9552a', 20, '#fff4e4'],
    torso() { path([-10, -30, 0, -33, 10, -29, 12, -12, 11, 6, 0, 10, -12, 6, -11, -12, -10, -30]); fill('#5b1f4b'); poly([-9, -28, 10, -28, 2, -10]); fill('#fff4e4', 0); poly([-12, -2, 12, -2, 12, 4, -12, 4]); fill('#e8447f', 0); path([-13, -29, 0, -21, 13, -29, 12, -20, 0, -17, -13, -20, -13, -29]); fill('#e8447f', 2.5); },
    head(m) { poly([-15, -8, -17, -35, -1, -18]); fill('#b9552a'); poly([0, -16, 9, -35, 15, -10]); fill('#e9783a'); poly([4, -17, 9, -28, 12, -13]); fill('#5b1f4b', 0); path([-18, -2, -16, -19, 1, -18, 14, -18, 17, -4, 28, 4, 29, 8, 16, 16, 0, 15, -20, 14, -18, -2]); fill('#e9783a'); path([-14, 10, 2, 6, 14, 5, 28, 5, 28, 8, 16, 15, 0, 15, -10, 15, -14, 10]); fill('#fff4e4', 0); path([-5, -9, 8, -13, 19, -4, 14, 5, 4, 4, -3, 2, -5, -9]); fill('#5b1f4b', 0); circ(28, 5, 3.4); fill(INK, 0); eyes(m, 4, 13, -3, '#ffe36b'); } },
  tok: { l: 10, sk: '#d98b4a', skd: '#a9622f', top: '#23b39b', topd: '#168072', leg: '#d98b4a', legd: '#a9622f', boot: '#3b3350',
    torso() { box(-6, -40, 9, 12, 2); fill('#a9622f'); path([-17, -26, -14, -34, 0, -33, 16, -33, 18, -20, 20, 2, 10, 8, 0, 11, -12, 8, -20, 4, -17, -26]); fill('#23b39b'); path([4, -32, 16, -30, 17, -18, 18, 2, 8, 8, 10, -14, 4, -32]); fill('#5bd8bd', 0); circ(3, -13, 8.5); fill('#fff1d0', 3); line([3, -13, 3 + 5 * cos(G.now * .06), -13 + 5 * sin(G.now * .06)], 2.4, '#ff3d5a'); },
    head(m) { box(-15, -31, 9, 17, 2); fill('#a9622f'); box(-17, -34, 13, 6, 2); fill('#d98b4a', 3); path([-18, 12, -22, -20, 1, -20, 22, -19, 19, 12, 0, 16, -18, 12]); fill('#d98b4a'); path([-15, -2, -14, -16, 0, -16, -8, -10, -15, -2]); fill('#f3b67c', 0); circ(8, -1, 11); fill('#3b3350', 3); circ(8, -1, 7.5); fill(m === 'ko' ? '#ff5a4e' : '#ffe36b', 0); if (m === 'ko') { line([4, -5, 12, 3], 3, INK); line([12, -5, 4, 3], 3, INK); } else { circ(m === 'at' ? 11 : 10, -1, 3.4); fill(INK, 0); } box(-6, 11, 20, 5, 2); fill('#a9622f', 2.5); } },
};
function eyes(m, a, b, y, col) {
  if (m === 'ko') { for (const x of [a, b]) { line([x - 3, y - 3, x + 3, y + 3], 2.4, col || INK); line([x + 3, y - 3, x - 3, y + 3], 2.4, col || INK); } return; }
  for (const x of [a, b]) { circ(x, y, col ? 3 : 2.5, m === 'at' ? 2.2 : 4.2); fill(col || INK, 0); if (!col) { circ(x + .8, y - 1.6, 1); fill('#fff', 0); } }
  if (m === 'at') { line([a - 4, y - 7, a + 3, y - 4.5], 2.6, INK); line([b - 2, y - 4.5, b + 4, y - 7], 2.6, INK); }
}
function face(m) {
  eyes(m, 6, 14, 1);
  c.beginPath();
  if (m === 'at') { c.ellipse(11, 10, 4, 3, 0, 0, PI); c.closePath(); c.fillStyle = INK; c.fill(); }
  else if (m === 'ko') { c.ellipse(11, 11, 3, 3.6, 0, 0, 7); c.fillStyle = INK; c.fill(); }
  else { c.arc(10, 7, 4.5, .3, 2.4); c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke(); }
}
let who = null, reach = 0, end = [0, 0];
const W = {
  lance() { line([-36, 0, 66, 0], 8, INK); line([-36, 0, 66, 0], 4, '#b06a3a'); if (who.id === 'isae') { for (const y of [-14, 14]) line([54, 0, 60, y, 82, y], 9, INK); for (const y of [-14, 14]) line([54, 0, 60, y, 82, y], 4.5, '#ffd23f'); path([54, 0, 62, -8, 98, 0, 62, 8, 54, 0]); fill('#ffd23f'); return; } path([56, 0, 62, -12, 94, 0, 62, 12, 56, 0]); fill('#eafcff'); path([60, 0, 64, -8, 90, 0, 74, 0, 60, 0]); fill('#9fdce0', 0); const s = sin(G.now * .16) * 5; path([56, 2, 46, 8 + s, 40, 20, 50, 16 - s, 56, 2]); fill('#ff5a4e', 2.5); },
  marteau() { if (who.id === 'tok') { line([-18, 0, 40, 0], 13, INK); line([-18, 0, 40, 0], 8, '#8fa3ad'); path([34, -13, 46, -26, 72, -24, 62, -8, 52, 0, 62, 8, 72, 24, 46, 26, 34, 13]); fill('#c4d3d8'); path([38, -12, 48, -22, 62, -21, 50, -10, 38, -12]); fill('#fff', 0); circ(40, 0, 6); fill('#ff8a1f', 3); return; } line([-16, 0, 44, 0], 10, INK); line([-16, 0, 44, 0], 5.5, '#8a4a2c'); box(34, -26, 32, 52, 5); fill('#4b4460'); box(36, -24, 11, 48, 3); fill('#6d6488', 0); box(33, -29, 34, 11, 3); fill('#ff8a1f', 3); box(33, 18, 34, 11, 3); fill('#ffd23f', 3); },
  arc() { c.beginPath(); c.moveTo(-10, -38); c.quadraticCurveTo(20, -22, 6, 0); c.quadraticCurveTo(20, 22, -10, 38); c.lineCap = 'round'; c.lineWidth = 10; c.strokeStyle = INK; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#f6e7c8'; c.stroke(); line([-10, -38, -10, 38], 1.8, '#d5fbff'); circ(6, 0, 5); fill('#ff8f7a', 3); },
  dague() { path([4, -4, 24, -12, 40, 4, 22, 6, 4, 5, 2, 0, 4, -4]); fill('#fff0f6'); path([8, 2, 24, 3, 38, 4, 20, 6, 8, 5, 6, 3, 8, 2]); fill('#ff9cc3', 0); line([-7, 0, 4, 0], 8, INK); line([-7, 0, 4, 0], 4, '#5b1f4b'); },
  eventail() { const a = who.id === 'vesper' ? ['#5b1f4b', '#e8447f'] : ['#ffd23f', '#ff5a4e']; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 40, -.95, .95); c.closePath(); fill(a[0]); c.beginPath(); c.arc(0, 0, 38, -.93, .93); c.arc(0, 0, 25, .93, -.93, true); c.closePath(); fill(a[1], 0); for (let i = -2; i < 3; i++) line([0, 0, cos(i * .4) * 38, sin(i * .4) * 38], 2, INK); circ(1, 0, 4); fill('#fff', 2.5); },
  hache() { line([-24, 0, 56, 0], 9, INK); line([-24, 0, 56, 0], 5, '#8a4a2c'); path([34, -5, 28, -30, 44, -42, 74, -20, 68, 6, 56, 2, 34, 5]); fill('#c9c4d8'); path([46, -34, 70, -18, 64, 2, 60, -18, 46, -34]); fill('#fff', 0); path([34, 5, 30, 20, 40, 26, 52, 18, 54, 4]); fill('#6d6488'); circ(44, 0, 5); fill('#ff8a1f', 3); },
  faux() { line([-40, 6, 10, -2, 66, 0], 8, INK); line([-40, 6, 10, -2, 66, 0], 4, '#5b1f4b'); path([60, -6, 92, -8, 96, 40, 92, 62, 82, 34, 74, 14, 58, 8]); fill('#fff0f6'); path([84, 6, 94, 20, 91, 54, 88, 26, 84, 6]); fill('#e8447f', 0); circ(62, 0, 6); fill('#e8447f', 3); },
  orbe() { const y = sin(G.now * .1) * 3, k = who.fx, r = 16 + sin(G.now * .16) * 1.5; c.globalAlpha *= .4; circ(24, y, r + 9); fill(k, 0); c.globalAlpha /= .4; circ(24, y, r); fill(who.col); circ(20, y - 5, r * .5); fill('#fff', 0); c.beginPath(); c.ellipse(24, y, r + 10, 6, G.now * .06, 0, 7); c.lineWidth = 2.6; c.strokeStyle = k; c.stroke(); },
  chaine() { const L = min(8, 4 + reach * 5 | 0); for (let i = 0; i < L; i++) { const u = i / L, x = 8 + i * (9 + reach * 9), y = (1 - reach) * (u * u * 34) + sin(G.now * .2 + i) * 3 * (1 - reach); circ(x, y, 6, 4, i % 2 ? .6 : -.3); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2.8; c.strokeStyle = '#ffe27a'; c.stroke(); end = [x + 10, y]; } line([-9, 0, 7, 0], 10, INK); line([-9, 0, 7, 0], 5.5, '#ff3d5a'); circ(...end, 10); fill('#8a8fb8'); circ(end[0] - 3, end[1] - 3, 3.5); fill('#fff', 0); },
  bouclier() { path([4, -34, 26, -30, 30, 0, 26, 30, 4, 34, -4, 18, -5, 0, -4, -18, 4, -34]); fill('#d98b4a'); path([6, -26, 20, -23, 23, 0, 20, 23, 6, 26, 1, 0, 6, -26]); fill('#23b39b', 3); circ(12, 0, 8); fill('#ffe36b', 3); path([4, -30, 14, -30, 22, -27, 14, -26, 4, -30]); fill('#fff', 0); },
  canon() { box(-10, -10, 20, 20, 6); fill('#a9622f'); box(4, -13, 30, 26, 4); fill('#d98b4a'); box(6, -11, 26, 7, 3); fill('#f3b67c', 0); box(30, -16, 9, 32, 3); fill('#3b3350'); },
  gant() { path([-8, -9, 4, -14, 12, -8, 16, 2, 9, 10, -2, 13, -9, 8, -12, 0, -8, -9]); fill(who.id === 'bram' ? '#4b3a4e' : '#ff3d5a'); if (who.id === 'bram') { line([-2, -8, 4, -1, 0, 7], 3.4, '#ff8a1f'); line([7, -8, 9, 3], 3.4, '#ffd23f'); return; } path([-4, -8, 4, -11, 9, -6, 2, -6, -4, -8]); fill('#ff9aa8', 0); line([-9, -6, -9, 7], 4, '#fff'); },
};

// Tissu, tresse ou queue : une petite chaîne qui suit le mouvement, en coordonnées du monde.
function cloth(f, x, y, s, k) {
  const [n, sg, c1, c2, w, tip] = k, N = 7;
  const seg = sg * n / 9 * s * .75;
  if (!f.rb || Math.hypot(f.rb[0].x - x, f.rb[0].y - y) > 200) f.rb = Array.from({ length: N }, (_, i) => ({ x: x - f.face * i * seg, y: y + i * 2 }));
  const r = f.rb; r[0].x = x; r[0].y = y;
  for (let i = 1; i < N; i++) {
    const q = r[i], p = r[i - 1]; q.x -= f.face * 1.1; q.y += (tip ? -.5 : .7) + sin(G.now * .11 + i * .9) * .8;
    const d = Math.hypot(q.x - p.x, q.y - p.y) || 1; q.x = p.x + (q.x - p.x) / d * seg; q.y = p.y + (q.y - p.y) / d * seg;
  }
  const strip = (e, a, b, col) => {
    c.beginPath(); const L = [], R = [];
    for (let i = a; i < b; i++) { const p = r[max(0, i - 1)], q = r[min(N - 1, i + 1)], d = Math.hypot(q.x - p.x, q.y - p.y) || 1, t = i / (N - 1); const ww = (tip ? sin(PI * min(1, t * .85 + .12)) * w : w * (1 - t * .45)) * .55 * s + e; L.push([r[i].x - (q.y - p.y) / d * ww, r[i].y + (q.x - p.x) / d * ww]); R.unshift([r[i].x + (q.y - p.y) / d * ww, r[i].y - (q.x - p.x) / d * ww]); }
    [...L, ...R].forEach(p => c.lineTo(...p)); c.closePath(); c.lineJoin = 'round'; if (e) { c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); } c.fillStyle = col; c.fill();
  };
  strip(2, 0, N, INK); strip(0, 0, N, c1); if (tip) strip(0, 4, N, tip); else strip(0, 3, N, c2);
}

G.fighter = (ctx, f, o = {}) => {
  c = ctx; const t = G.now, k = f.dup ? bis(f.ch.id) : C[f.ch.id], s = f.ch.taille * (o.s || 1), fa = f.face;
  const tg = target(f, t), sp = f.st === 'attack' ? .8 : f.st === 'free' && f.gr && abs(f.vx) > 1.2 ? .6 : .34;
  f.ps = f.ps ? mix(f.ps, tg, o.snap ? 1 : sp) : tg;
  const p = f.ps, kit = f.k || f.ch.armes[0], arme = kit.type; who = f.ch; INK = f.dup ? '#0d4f9e' : '#1c1430';
  let rot = 0;
  if (f.st === 'stun' && f.tumble) rot = -(f.stun0 - f.stun) * .2 * min(1, f.stun / 14);
  if (f.st === 'dodge' && !f.gr && !f.spot) rot = f.t * .3;
  if (f.st === 'attack' && f.a.an === 'flip' && f.t >= f.a.su - 2) rot = Math.min(1, (f.t - f.a.su + 3) / (f.a.ac + 3)) * PI * 2 % (PI * 2);
  const flip = f.st === 'attack' && f.a.an === 'spin' && f.t >= f.a.su && f.t < f.a.su + f.a.ac ? (((f.t - f.a.su) >> 2) % 2 ? -1 : 1) : 1;
  const sq = f.land > 0 ? 1 - f.land * .022 : 1; if (f.land > 0) f.land--;
  const hx = p.hx, hy = p.hy, shx = hx + sin(p.ln) * 26, shy = hy - cos(p.ln) * 26;
  const loc = (x, y) => { const X = x * fa * flip * s, Y = y * s * sq; if (!rot) return [f.x + X, f.y + Y]; const a = rot * fa, cy = -42 * s; return [f.x + X * cos(a) - (Y - cy) * sin(a), f.y + cy + X * sin(a) + (Y - cy) * cos(a)]; };
  c.save();
  if (f.st === 'dodge') c.globalAlpha = f.t < 16 ? .45 : .8; else if (f.inv > 0 && f.st !== 'ko') c.globalAlpha = .65 + sin(t * .4) * .25;
  if (k.cloth) { const q = k.hairTail ? loc(shx - 12, shy - 18) : f.ch.id === 'vesper' ? loc(hx - 8, hy) : f.ch.id === 'ziko' ? loc(shx - 15, shy - 26) : loc(shx - 5, shy - 4); cloth(f, q[0], q[1], s, k.cloth); }
  c.translate(f.x, f.y); c.scale(fa * flip * s, s * sq);
  if (rot) { c.translate(0, -42); c.rotate(rot); c.translate(0, 42); }
  if (f.st === 'stun' && f.t < 5 || o.shake) c.translate(sin(t * 2.6) * 2.5, 0);
  // membres arrière
  const bh = limb(shx - 3, shy + 2, shx + p.bx, shy + p.by, 15, 1, k.l, k.topd, k.skd, k.cuff);
  if (f.loin) { circ(...bh, 6); fill(k.skd, 3); } else if (arme === 'gants') hold('gant', bh, .1); else if (arme === 'eventails') hold('eventail', bh, PI - p.wa * .5); else if (arme === 'dagues') { hold('dague', bh, p.wa * .6 - .3); circ(...bh, 6); fill(k.skd, 3); } else { circ(...bh, 6); fill(k.skd, 3); }
  leg(p.gx, p.gy, k.legd, 1);
  leg(p.fx, p.fy, k.leg, 0);
  c.save(); c.translate(hx, hy); c.rotate(p.ln); k.torso(); c.restore();
  const mood = f.st === 'stun' || f.st === 'ko' ? 'ko' : f.st === 'attack' || f.st === 'ult' ? 'at' : '';
  c.save(); c.translate(shx + 3 + p.ln * 6, shy - 16); c.rotate(p.ln * .45 + p.hd); k.head(mood); c.restore();
  // bras avant et arme
  const fh = [shx + p.ax, shy + p.ay], d = Math.hypot(p.ax, p.ay); if (d > 29.5) { fh[0] = shx + p.ax * 29.5 / d; fh[1] = shy + p.ay * 29.5 / d; }
  reach = f.st === 'attack' && f.t >= f.a.su - 1 && f.t < f.a.su + f.a.ac + 5 ? 1 : 0;
  if (f.loin) { limb(shx + 2, shy + 2, ...fh, 15, 1, k.l, k.top, k.sk, k.cuff); circ(...fh, 6.4); fill(k.sk, 3); }
  else if (arme === 'bouclier') { limb(shx + 2, shy + 2, ...fh, 15, 1, k.l, k.top, k.sk); hold('bouclier', fh, p.wa * .35); }
  else if (arme === 'canon') { limb(shx + 2, shy + 2, ...fh, 15, 1, k.l, k.top, k.sk); hold('canon', fh, p.wa); }
  else if (arme === 'gants') { limb(shx + 2, shy + 2, ...fh, 15, 1, k.l, k.top, k.top); hold('gant', fh, p.wa * .7); }
  else { hold(arme === 'dagues' ? 'dague' : arme === 'eventails' ? 'eventail' : arme, fh, p.wa); limb(shx + 2, shy + 2, ...fh, 15, 1, k.l, k.top, k.sk, k.cuff); circ(...fh, 6.4); fill(k.sk, 3); }
  if (f.charge > 0 && f.st === 'attack' && f.t < f.a.su) { c.globalAlpha = .7; c.beginPath(); c.arc(shx, shy + 10, 52 - (t * 2 % 26), 0, 7); c.lineWidth = 3; c.strokeStyle = f.ch.fx; c.stroke(); }
  c.restore();
  function hold(w, h, a) { c.save(); c.translate(...h); c.rotate(-a); W[w](); c.restore(); }
  function leg(x, y, col, b) { const [X, Y] = limb(hx + (b ? -5 : 5), hy + 2, x, y - 7, 17, -1, k.l + 2, col, col); path([X - 8, Y - 3, X, Y - 8, X + 7, Y - 3, X + 16, Y, X + 14, Y + 7, X, Y + 8, X - 9, Y + 7, X - 10, Y, X - 8, Y - 3]); fill(b ? shadeOf(k.boot) : k.boot, 3.5); }
};
// Deuxième tenue, quand un combattant est présent deux fois.
const alt = {}, tour = v => typeof v === 'string' && v.length === 7 ? '#' + v.slice(5) + v.slice(1, 5) : v;
function bis(id) { if (!alt[id]) { const k = C[id], n = alt[id] = { ...k }; for (const q of ['top', 'topd', 'leg', 'legd', 'boot', 'cuff']) if (k[q] && k[q] !== k.sk && k[q] !== k.skd) n[q] = tour(k[q]); if (k.cloth && id !== 'vesper') n.cloth = k.cloth.map(tour); } return alt[id]; }
G.iconeArme = (ctx, ch, type, s = 1) => { c = ctx; who = ch; INK = '#1c1430'; reach = 0; c.save(); c.rotate(-.7); c.scale(s, s); c.translate({ gants: 0, orbe: -24, bouclier: -12, canon: -14, dagues: -16, eventails: -20, arc: -4, chaine: -24 }[type] ?? -26, 0); W[{ gants: 'gant', dagues: 'dague', eventails: 'eventail' }[type] || type](); c.restore(); };
const cache = {}, shadeOf = h => cache[h] ||= '#' + (h.length < 5 ? 'ffffff' : h.slice(1)).match(/../g).map(v => (parseInt(v, 16) * .74 | 0).toString(16).padStart(2, '0')).join('');
G.shade = shadeOf;

// --- Traînées et effets des attaques, au-dessus du combattant
G.swoosh = (ctx, f) => {
  if (f.a && !AN[f.a.an][2] && !f.a.eff) return;
  if (f.st !== 'attack') return; c = ctx;
  const a = f.a, k = f.t - a.su, s = f.ch.taille, col = f.ch.fx, sw = AN[a.an][2], n = min(a.ac, 9);
  if (k < 0 || k > a.ac + 4) return;
  const reach = a.hb.length ? max(...a.hb.slice(0, 2).map(h => abs(h[0]) + h[2])) : 0, u = min(1, (k + 1) / n), fade = k < a.ac ? 1 : 1 - (k - a.ac) / 5;
  c.save(); c.translate(f.x, f.y); c.scale(f.face * s, s); c.globalAlpha = .92 * fade; c.fillStyle = col;
  if (Array.isArray(sw) && reach) {
    const e = lerp(sw[0], sw[1], ease(u)), b = lerp(e, sw[0], min(1, 1.2 - u * .35)), R = reach + 4; c.translate(4, -50);
    c.beginPath(); c.arc(0, 0, R, -b, -e, e > b); c.quadraticCurveTo(cos((b + e) / 2) * R * .72, -sin((b + e) / 2) * R * .72, cos(b) * R, -sin(b) * R); c.fill(); c.fillStyle = '#fff'; c.beginPath(); const m = lerp(b, e, .35); c.arc(0, 0, R, -m, -e, e > b); c.quadraticCurveTo(cos((m + e) / 2) * R * .88, -sin((m + e) / 2) * R * .88, cos(m) * R, -sin(m) * R); c.fill();
  } else if (sw === 'line' || sw === 'jab') { const R = reach + 16, h = sw === 'line' ? 15 : 12, y = -46; for (const [q, cl] of [[1, col], [.5, '#fff']]) { c.fillStyle = cl; path([R * .3 - 20 * (1 - q), y, R * .75, y - h * q * 2, R, y, R * .75, y + h * q * 2, R * .3, y]); c.fill(); } }
  else if (sw === 'low' && reach) { path([0, -4, reach * .7, -34, reach + 8, -8, reach * .6, -2, 0, -4]); c.fill(); }
  else if (sw === 'down') { for (const x of [-12, 8, 26]) { path([x, 26, x - 7, -20, x, -70 - (x === 8 ? 24 : 0), x + 7, -20, x, 26]); c.fill(); } }
  else if (sw === 'up') { for (const x of [-16, 6, 28]) { path([x, -110, x - 8, -50, x, 26, x + 8, -50, x, -110]); c.globalAlpha = .6 * fade; c.fill(); } }
  else if (sw === 'spin' && a.eff !== 'tornado' && a.eff !== 'moons') { c.translate(0, -48); c.scale(1, .5); const q = f.t * .9; for (const z of [0, PI]) { c.beginPath(); c.arc(0, 0, reach * .8 + 20, q + z, q + z + 2.1); c.lineWidth = 15; c.strokeStyle = z ? '#fff' : col; c.lineCap = 'round'; c.stroke(); } }
  if (a.eff && EF[a.eff] && k < a.ac + 2) EF[a.eff](k, a, f);
  c.restore();
};
const zig = (x, y, X, Y, n, w) => { const p = [x, y]; for (let i = 1; i < n; i++) p.push(lerp(x, X, i / n) + (Math.random() - .5) * w, lerp(y, Y, i / n) + (Math.random() - .5) * w); p.push(X, Y); return p; };
const EF = {
  splash(k, a, f) { for (let i = 0; i < 9; i++) { const q = -.5 + i * .26, r = 40 + k * 11; c.globalAlpha = max(0, 1 - k / 10); circ(30 + cos(q) * r, -52 - sin(q) * r, 11 - k * .7); c.fillStyle = i % 2 ? '#1f9fd6' : f.ch.fx; c.fill(); } },
  blast(k) { const g = 1 - k / 9; c.globalAlpha = max(0, g); for (const [q, cl] of [[1, '#ff7a1f'], [.7, '#ffd23f'], [.4, '#fff']]) { c.fillStyle = cl; path([52, -46, 80, -46 - 52 * q, 60 + 110 * q, -46 - 30 * q, 190 * q + 40, -46, 60 + 110 * q, -46 + 30 * q, 80, -46 + 52 * q, 52, -46]); c.fill(); } },
  blastup(k) { const g = 1 - k / 11; c.globalAlpha = max(0, g); for (const [q, cl] of [[1, '#ff7a1f'], [.7, '#ffd23f'], [.4, '#fff']]) { c.fillStyle = cl; path([26, -84, 26 - 46 * q, -120, 26 - 26 * q, -110 - 70 * q, 26, -120 - 110 * q, 26 + 26 * q, -110 - 70 * q, 26 + 46 * q, -120, 26, -84]); c.fill(); } },
  tornado(k, a, f) { c.globalAlpha = .85; for (let i = 0; i < 6; i++) { const y = -10 - i * 32, r = 26 + i * 10, q = f.t * .45 + i; c.beginPath(); c.ellipse(sin(q) * 8, y, r, r * .3, 0, q, q + 4.4); c.lineWidth = 13 - i; c.lineCap = 'round'; c.strokeStyle = i % 2 ? '#fff' : f.ch.fx; c.stroke(); } },
  dash(k, a, f) { c.globalAlpha = .8; for (let i = 0; i < 5; i++) { const y = -74 + i * 15; path([-150 + (i * 37 + k * 9) % 60, y, -40, y - 5, 40, y, -40, y + 5, -150, y]); c.fillStyle = i % 2 ? '#fff' : f.ch.fx; c.fill(); } },
  lava(k) { const h = 210 * ease(min(1, (k + 1) / 5)), w = 38 * (1 - max(0, k - 8) / 9); for (const [q, cl] of [[1, '#e5341a'], [.68, '#ff8a1f'], [.36, '#fff0a0']]) { c.fillStyle = cl; path([52 - w * q * 1.3, 0, 52 - w * q * .5, -h * .5, 52 - w * q * .8, -h * q, 52, -h * 1.12 * q - 14, 52 + w * q * .8, -h * q, 52 + w * q * .5, -h * .5, 52 + w * q * 1.3, 0]); c.fill(); } },
  boom(k) { c.globalAlpha = max(0, 1 - k / 9); c.beginPath(); c.arc(72, -14, 24 + k * 11, 0, 7); c.lineWidth = 16 - k * 1.4; c.strokeStyle = '#ffd23f'; c.stroke(); },
  bolt(k) { c.globalAlpha = k > 7 ? .5 : 1; const p = zig(56, -420, 56, 0, 9, 52); line(p, 22, '#ffb800'); line(p, 11, '#fff27a'); line(p, 4, '#fff'); circ(56, -4, 30 + k * 4, 9); c.fillStyle = '#fff27a'; c.fill(); },
  sparks() { line(zig(30, -60, 96, -30, 4, 40), 4, '#fff27a'); line(zig(30, -30, 90, -62, 4, 40), 3, '#fff'); const q = Math.random() * 30; for (const y of [-58, -36]) { circ(58 + q, y + q * .4, 15, 11); fill('#ff3d5a', 3); } },
  halo(k, a, f) { const r = 26 + k * 7; c.globalAlpha = max(0, 1 - k / 10); circ(56, -50, r); c.fillStyle = f.ch.col; c.fill(); circ(56, -50, r * .62); c.fillStyle = f.ch.fx; c.fill(); circ(56, -50, r * .3); c.fillStyle = '#fff'; c.fill(); },
  nova(k, a, f) { const y = a.hb[0][1], R = a.hb[0][2], r = R * ease(min(1, (k + 1) / 5)), g = max(0, 1 - k / 15); c.globalAlpha = g; circ(0, y, r); c.fillStyle = f.ch.col; c.fill(); circ(0, y, r * .72); c.fillStyle = f.ch.fx; c.fill(); circ(0, y, r * .4); c.fillStyle = '#fff'; c.fill(); for (let i = 0; i < 10; i++) { const q = i * .63 + k * .05; path([cos(q) * r * .9, y + sin(q) * r * .9, cos(q + .08) * r * 1.1, y + sin(q + .08) * r * 1.1, cos(q) * r * 1.4, y + sin(q) * r * 1.4, cos(q - .08) * r * 1.1, y + sin(q - .08) * r * 1.1, cos(q) * r * .9, y + sin(q) * r * .9]); c.fillStyle = i % 2 ? f.ch.fx : '#fff'; c.fill(); } },
  jet(k, a, f) { const h = 250 * ease(min(1, (k + 1) / 5)), w = 40 * (1 - max(0, k - 7) / 8); for (const [q, cl] of [[1, f.ch.col], [.66, f.ch.fx], [.3, '#fff']]) { c.fillStyle = cl; path([16 - w * q * .5, -50, 16 - w * q * .4, -h * .6, 16 - w * q * 1.2, -h * q, 16, -h * 1.1 * q - 10, 16 + w * q * 1.2, -h * q, 16 + w * q * .4, -h * .6, 16 + w * q * .5, -50]); c.fill(); } },
  balai(k, a, f) { const L = max(...a.hb.map(h => abs(h[0]) + h[2])) * ease(min(1, (k + 1) / 4)); c.globalAlpha = max(0, 1 - k / 11); for (const s of [-1, 1]) for (const [q, cl] of [[1, f.ch.fx], [.5, '#fff']]) { c.fillStyle = cl; path([0, 0, s * L * .5, -44 * q, s * L, -14, s * L * .5, -4, 0, 0]); c.fill(); } },
  lasso(k, a, f) { const L = a.hb[a.hb.length - 1][0] + 20, u = k < 4 ? (k + 1) / 4 : max(.12, 1 - (k - 4) / 6), X = 30 + (L - 30) * u, n = 16, p = []; for (let i = 0; i <= n; i++) p.push(30 + (X - 30) * i / n, -46 + sin(i * 1.1 + k) * 9 * (1 - u * .6)); line(p, 11, INK); line(p, 5, f.ch.fx); c.beginPath(); c.ellipse(X + 14, -46, 20, 15, 0, 0, 7); c.lineWidth = 11; c.strokeStyle = INK; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#fff'; c.stroke(); },
  orb(k) { const r = 88 * ease(min(1, (k + 1) / 4)); c.globalAlpha = .4; circ(0, -42, r); c.fillStyle = '#ffd21f'; c.fill(); c.globalAlpha = 1; for (let i = 0; i < 6; i++) { const q = i * 1.05 + k * .3; line(zig(0, -42, cos(q) * r, -42 + sin(q) * r, 4, 26), 4, i % 2 ? '#fff' : '#fff27a'); } c.beginPath(); c.arc(0, -42, r, 0, 7); c.lineWidth = 5; c.strokeStyle = '#fff'; c.stroke(); },
  moons(k, a, f) { for (const z of [0, PI]) { c.save(); c.translate(0, -88); c.rotate(f.t * .55 + z); c.beginPath(); c.arc(0, 0, 66, -1.1, 1.1); c.quadraticCurveTo(48, 0, cos(1.1) * 66, -sin(1.1) * 66); fill(z ? f.ch.fx : '#fff', 3); c.restore(); } },
  cut(k, a, f) { c.globalAlpha = max(0, 1 - k / 8); for (const q of [-.5, .45]) { c.save(); c.translate(30, -44); c.rotate(q); path([-90, 0, 0, -12, 90, 0, 0, 12, -90, 0]); c.fillStyle = q > 0 ? '#fff' : f.ch.col; c.fill(); c.restore(); } },
  beam(k, a) { const g = min(1, (k + 1) / 4) * (k > a.ac - 4 ? .5 : 1), j = sin(k * 1.7) * 4; for (const [q, cl] of [[1, '#ffb45a'], [.7, '#fff1d0'], [.36, '#fff']]) { c.fillStyle = cl; path([62, -46 - 13 * q * g, 180, -46 - (36 + j) * q * g, 322, -46 - 30 * q * g, 350 * (.92 + q * .08), -46, 322, -46 + 30 * q * g, 180, -46 + (36 - j) * q * g, 62, -46 + 13 * q * g]); c.fill(); } },
};
G.shot = (ctx, p) => {
  c = ctx; const t = G.now, fx = p.own.ch.fx; c.save(); c.translate(p.x, p.y);
  if (p.kind === 'gust') { c.scale(p.face, 1); for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(-i * 14, 8 - i * 14, 30 - i * 5, 11, 0, t * .5 + i, t * .5 + i + 4.6); c.lineWidth = 9 - i; c.lineCap = 'round'; c.strokeStyle = i % 2 ? '#fff' : fx; c.stroke(); } }
  else if (p.kind === 'quake') { c.scale(p.face, 1); for (const [x, h] of [[-22, 26], [0, 50], [20, 34]]) { poly([x - 14, 20, x + 2, 20 - h, x + 15, 20]); fill(x ? '#e5341a' : '#ff8a1f', 3.5); } }
  else if (p.kind === 'arrow' || p.kind === 'torrent') { c.rotate(Math.atan2(p.vy, p.vx)); const b = p.kind === 'torrent' ? 2.1 : 1; c.scale(b, b); path([-52, 0, -10, -9, 14, 0, -10, 9, -52, 0]); c.fillStyle = b > 1 ? p.own.ch.col : fx; c.fill(); path([-8, 0, 0, -11, 22, 0, 0, 11, -8, 0]); fill('#eafcff', 3 / b); }
  else if (p.kind === 'geyser') { if (p.t < p.arm) { c.globalAlpha = .8; circ(0, 46, 18 + p.t * 1.6, 7); c.fillStyle = fx; c.fill(); for (let i = 0; i < 3; i++) { circ(-20 + i * 20, 40 - (t * 2 + i * 9) % 24, 4); c.fillStyle = '#fff'; c.fill(); } } else { const k = p.t - p.arm, h = 150 * ease(min(1, (k + 1) / 5)), w = 44 * (1 - k / 34); for (const [q, cl] of [[1, p.own.ch.col], [.7, fx], [.35, '#fff']]) { c.fillStyle = cl; path([-w * q, 50, -w * q * .6, 50 - h * .5, -w * q * 1.2, 50 - h * q, 0, 26 - h * q * 1.1, w * q * 1.2, 50 - h * q, w * q * .6, 50 - h * .5, w * q, 50]); c.fill(); } } }
  else if (p.kind === 'croissant') { c.scale(p.face, 1); const s = 1 + sin(t * .5) * .06; c.scale(s, s); for (const [q, cl] of [[1.25, p.own.ch.col], [1, fx], [.6, '#fff']]) { path([-16, -40 * q, 34 * q, 0, -16, 40 * q, 4, 0, -16, -40 * q]); c.fillStyle = cl; c.fill(); } for (const y of [-22, 0, 22]) line([-24, y, -58, y], 4, fx); }
  else if (p.kind === 'disque') { c.globalAlpha = .5; circ(0, 0, 40); c.fillStyle = fx; c.fill(); c.globalAlpha = 1; c.rotate(t * .55 * p.face); who = p.own.ch; const T = p.own.k.type; c.translate(T === 'hache' ? -26 : -10, 0); W[T === 'bouclier' ? 'bouclier' : T === 'hache' ? 'hache' : 'eventail'](); if (T === 'eventails') { c.translate(20, 0); c.rotate(PI); W.eventail(); } }
  else if (p.kind === 'boule') { const r = p.r * (p.arm && p.t < p.arm ? .4 + p.t / p.arm * .6 : 1) * (1 + sin(t * .3) * .05); c.globalAlpha = .4; circ(0, 0, r * 1.35); c.fillStyle = fx; c.fill(); c.globalAlpha = 1; circ(0, 0, r); fill(p.own.ch.col, 3.5); circ(0, 0, r * .66); fill(fx, 0); circ(-r * .22, -r * .26, r * .28); fill('#fff', 0); for (const z of [0, 2]) { c.beginPath(); c.arc(0, 0, r * .84, t * .2 + z, t * .2 + z + 1.2); c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke(); } }
  else if (p.kind === 'shell') { c.rotate(t * .25); circ(0, 0, 16); fill('#3b3350'); circ(-5, -5, 5); fill('#8a7fb0', 0); poly([-16, -4, 16, -4, 16, 3, -16, 3]); fill('#ffd23f', 0); }
  else if (p.kind === 'mine') { const on = p.t > p.arm && (t >> 3) % 2; path([-20, 19, -20, 0, 0, -2, 20, 0, 20, 19, 0, 20, -20, 19]); fill('#d98b4a'); circ(0, -1, 7); fill(on ? '#ff3d5a' : '#6a2230', 3); }
  else if (p.kind === 'decoy') { if (p.t < p.arm) { const g = { ...p.own, x: 0, y: 42, st: 'free', a: null, gr: 1, vx: 0, vy: 0, ps: null, rb: null, inv: 0, charge: 0, land: 0 }; c.globalAlpha = .75; G.fighter(c, g, { shake: p.t > 14 }); c = ctx; } }
  c.restore();
};
}
