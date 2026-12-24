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
  // Gestes ajoutés avec la version 3
  revers: [P({ ln: .35, hy: -29, ax: -6, ay: 16, wa: -.5, fx: 16, gx: -16 }), P({ ln: -.1, ax: 28, ay: -18, bx: -18, by: 8, wa: 1.2, fx: 22, gx: -20, hx: 4 }), [-.6, 1.6]],
  fauche: [P({ ln: -.3, ax: -20, ay: -8, bx: 6, by: 0, wa: 2.8, fx: 12, gx: -22 }), P({ ln: .5, ax: 32, ay: 10, bx: 20, by: 14, wa: -.2, fx: 30, gx: -22, hx: 6, hy: -28 }), [2.7, -.5]],
  deuxmains: [P({ ln: -.5, ax: -6, ay: -34, bx: -10, by: -32, wa: 2.2, fx: 10, gx: -18, hy: -38 }), P({ ln: .8, ax: 28, ay: 24, bx: 24, by: 26, wa: -.55, fx: 28, gx: -26, hx: 8, hy: -25 }), [2.5, -1]],
  crochet: [P({ ln: -.05, ax: 10, ay: 4, bx: -24, by: -4, wa: .6, gx: -16 }), P({ ln: .35, hd: .15, ax: -4, ay: 8, bx: 34, by: -14, wa: 1, fx: 24, gx: -20, hx: 7 }), [-.5, .9]],
  corps: [P({ ln: .35, hy: -24, ax: -4, ay: 14, bx: 14, by: 2, wa: .4 }), P({ ln: .7, hy: -22, ax: 36, ay: 14, bx: 6, by: 4, wa: 0, fx: 28, gx: -22, hx: 8 }), 'low'],
  tete: [P({ ln: -.45, hd: -.5, ax: -14, ay: 12, bx: -18, by: 8, wa: 1.8, fx: 10, gx: -18 }), P({ ln: .75, hd: .45, ax: -10, ay: 18, bx: -22, by: 10, wa: 2.1, fx: 28, gx: -26, hx: 12, hy: -29 }), 'jab'],
  epaule: [P({ ln: .1, ax: 2, ay: 12, bx: -14, by: 12, wa: 1.7, fx: 8, gx: -20, hy: -30 }), P({ ln: .85, ax: 12, ay: 6, bx: -20, by: 8, wa: 1.9, fx: 32, gx: -32, hx: 12, hy: -27 }), 'line'],
  claque: [P({ ln: -.15, ax: 6, ay: -26, bx: -28, by: -10, wa: 1.6, fx: 16, gx: -16 }), P({ ln: .45, ax: 32, ay: 0, bx: 32, by: 4, wa: .1, fx: 26, gx: -22, hx: 6, hy: -30 }), 'jab'],
  croise: [P({ ln: -.05, ax: -18, ay: -18, bx: 22, by: -22, wa: 2.3 }), P({ ln: .45, ax: 30, ay: 16, bx: -4, by: 22, wa: -.5, fx: 28, gx: -22, hx: 6 }), [1.7, -.9]],
  lancer: [P({ ln: -.4, ax: -24, ay: -18, bx: 18, by: -2, wa: 2.5, fx: 18, gx: -20 }), P({ ln: .5, ax: 34, ay: -4, bx: -20, by: 8, wa: .1, fx: 30, gx: -24, hx: 8 }), [1.9, 0]],
  leve: [P({ ln: .35, hy: -25, ax: 10, ay: 24, bx: 2, by: 24, wa: 0 }), P({ ln: -.12, ax: 16, ay: -34, bx: -8, by: -34, wa: 1.4, fx: 14, gx: -14, hy: -38 }), [-.9, 1.7]],
  pousse: [P({ ln: -.15, ax: -8, ay: 8, bx: -14, by: 8, wa: .3, fx: 14, gx: -18 }), P({ ln: .3, ax: 36, ay: -4, bx: 34, by: 4, wa: .05, fx: 28, gx: -26, hx: 6, hy: -29 }), 'jab'],
  pirouette: [P({ ln: 0, ax: 20, ay: -12, bx: -18, by: -8, wa: .8, fx: 4, gx: -6 }), P({ ln: .05, ax: 28, ay: -16, bx: -26, by: -12, wa: .6, fx: 30, fy: -34, gx: -2, gy: 0, hy: -39 }), 'spin'],
  fouet: [P({ ln: -.35, ax: -22, ay: -20, bx: 14, by: 6, wa: 2.6, fx: 14, gx: -20 }), P({ ln: .35, ax: 34, ay: 0, bx: -16, by: 10, wa: -.05, fx: 28, gx: -24, hx: 6 }), 'line'],
  plonge: [P({ ln: .3, ax: 14, ay: -16, bx: 10, by: -16, wa: .4, fy: -16, gy: -12 }), P({ ln: 1.25, hd: -.3, ax: 34, ay: 6, bx: 30, by: 10, wa: -.1, fx: -26, fy: -22, gx: -36, gy: -14, hx: 4, hy: -36 }), 'line'],
  tirbas: [P({ ln: .1, ax: 14, ay: -8, bx: -8, by: -10, wa: -1, fx: 10, fy: -18, gx: -10, gy: -16 }), P({ ln: .25, ax: 10, ay: 28, bx: 0, by: 4, wa: -1.4, fx: 12, fy: -20, gx: -14, gy: -18 }), 'down'],
  toupie: [P({ ln: .5, hy: -22, ax: 8, ay: 16, bx: -6, by: 16 }), P({ ln: .9, hy: -20, ax: 8, ay: 8, bx: -4, by: 8, fx: 6, fy: -8, gx: -6, gy: -8 }), 'spin'],
  attrape: [P({ ln: -.1, ax: 6, ay: 6, bx: -14, by: 2, wa: 1.8, fx: 14, gx: -18 }), P({ ln: .4, ax: 36, ay: -4, bx: 34, by: 6, wa: 1.9, fx: 28, gx: -24, hx: 8, hy: -30 })],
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
  if (f.st === 'tient') { const k = f.lance, u = k ? min(1, f.lt / 11) : 0; return k === 'tu' ? P({ ln: -.1, ax: 26 - u * 10, ay: -10 - u * 26, bx: 14 - u * 14, by: -10 - u * 26, wa: 1.9, fx: 18, gx: -18 }) : k === 'tb' ? P({ ln: .3 - u * .9, ax: 32 - u * 54, ay: -4 - sin(u * PI) * 30, bx: 28 - u * 50, by: -sin(u * PI) * 26, wa: 1.9, fx: 20, gx: -22 }) : k === 'td' ? P({ ln: u < .6 ? -.2 : .7, ax: 30, ay: u < .6 ? -30 : 20, bx: 24, by: u < .6 ? -30 : 22, wa: 1.9, fx: 24, gx: -24, hy: u < .6 ? -36 : -26 }) : P({ ln: .15 + u * .35, ax: 34, ay: -2 + sin(t * .4), bx: 30, by: 6, wa: 1.9, fx: 24 + u * 8, gx: -24, hx: u * 8, hy: -31 }); }
  if (f.st === 'pris') { const z = sin(t * .7) * 5; return P({ ln: -.25, hd: -.2, ax: -8, ay: 6 + z, bx: 10, by: 6 - z, fx: 8, fy: -4 + z, gx: -8, gy: -4 - z, wa: 2.4, hy: -34 }); }
  if (f.st === 'stun') { const z = sin(t * .5) * 6; return P({ ln: -.6, hd: -.3, ax: -16, ay: -10 + z, bx: 18, by: -16 - z, fx: 22, fy: -10 + z, gx: 6, gy: -4 - z, wa: 2.2, hy: -32 }); }
  if (f.st === 'ult') return ['bram', 'nara', 'barrik', 'nilo', 'fetu', 'rivette', 'pavo'].includes(f.ch.id) ? P({ ln: -.1, ax: 12, ay: -34, bx: -16, by: -26, fx: 18, gx: -18, wa: 1.5, hy: -36 }) : ['tok', 'oumi', 'corsa', 'lilou', 'nox'].includes(f.ch.id) ? P({ ln: -.2, ax: 10, ay: -34, bx: -16, by: 6, wa: 1.4 }) : f.ch.id === 'isae' ? P({ ...AN.shoot[1], hy: -34 }) : P({ ln: .3, ax: 34, ay: -4 + sin(t) * 8, bx: -24, by: -14, fx: 22, gx: -22, wa: .1, hy: -30 });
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
  // dos() : ce qui se dessine derrière le corps (queue, ailes, carapace). att : point d'attache du tissu.
  pavo: { l: 8.6, sk: '#1577c8', skd: '#0e5596', top: '#ffd23f', topd: '#d99c0a', leg: '#0b3f73', legd: '#082f57', boot: '#ffd23f',
    dos(f) { for (const i of [-3, 3, -2, 2, -1, 1, 0]) { c.save(); c.translate(-6, 2); c.rotate(-1.05 + i * .3 + sin(G.now * .05 + i) * .04 + min(.4, abs(f.vx) * .03)); c.scale(.84, .84); path([0, 6, -13, -40, -11, -72, 0, -92, 11, -72, 13, -40, 0, 6]); fill(i % 2 ? '#16a38a' : '#0f8f7a', 3); circ(0, -72, 10, 13); fill('#ffd23f', 0); circ(0, -70, 7, 9); fill('#1577c8', 0); circ(0, -68, 3.4, 4.6); fill('#1c1430', 0); c.restore(); } },
    torso() { path([-10, -30, 0, -35, 11, -29, 14, -14, 11, 6, 0, 11, -12, 6, -13, -14, -10, -30]); fill('#1577c8'); path([-9, -28, -2, -14, -10, 5, -13, -10, -9, -28]); fill('#ffd23f', 0); path([10, -28, 5, -14, 10, 5, 14, -10, 10, -28]); fill('#ffd23f', 0); path([-4, -32, 4, -18, 10, -30, 12, -20, 4, -13, -4, -20, -4, -32]); fill('#fff', 2.5); },
    head(m) { for (const a of [-.55, -.2, .15]) { line([-2, -12, -2 + sin(a) * 30, -12 - cos(a) * 26], 3, INK); circ(-2 + sin(a) * 30, -14 - cos(a) * 26, 5); fill('#7df5c8', 2.5); } circ(1, 0, 16, 16.5); fill('#1577c8'); path([-13, -4, -8, -16, 4, -15, -4, -8, -13, -4]); fill('#4aa8ee', 0); path([13, -1, 24, 0, 33, 7, 22, 11, 12, 9]); fill('#ffb52e', 3); circ(8, -2, 7.5, 8.5); fill('#fff', 0); if (m === 'ko') eyes(m, 8, 8, -2); else { circ(m === 'at' ? 10 : 9, -1, 3.6, m === 'at' ? 3 : 4.6); fill(INK, 0); if (m === 'at') line([1, -12, 14, -7], 3.4, INK); } } },
  lilou: { l: 8.2, sk: '#f3c9a5', skd: '#d1a07e', top: '#ff9f2e', topd: '#cf7413', leg: '#2f6f8f', legd: '#22546d', boot: '#7a4a2c', cloth: [13, 4.6, '#e23b5a', '#a92742', 9],
    dos() { c.save(); c.translate(-12, -20); c.rotate(-.5 + sin(G.now * .08) * .08); poly([0, -34, 20, 0, 0, 30, -20, 0]); fill('#8fe9ff', 3.5); poly([0, -34, 20, 0, 0, 0]); fill('#fff6e3', 0); poly([0, 0, 0, 30, -20, 0]); fill('#e23b5a', 0); line([0, -32, 0, 28], 2, INK); line([-18, 0, 18, 0], 2, INK); c.restore(); },
    torso() { path([-9, -30, 0, -34, 10, -29, 12, -12, 12, 6, 0, 10, -13, 6, -11, -12, -9, -30]); fill('#ff9f2e'); line([-7, -28, 6, 2], 4, '#7a4a2c'); poly([-12, -1, 12, -1, 12, 5, -12, 5]); fill('#7a4a2c', 0); circ(2, 2, 3.6); fill('#ffd23f', 2); },
    head(m) { path([-17, 10, -26, 0, -20, -12, -14, -24, 4, -24, 20, -20, 19, -2, 14, 6, -17, 10]); fill('#5a3a2e'); circ(-20, -14, 9); fill('#5a3a2e', 3.4); circ(3, 2, 15.5, 15); fill('#f3c9a5'); path([-13, 0, -12, -16, 6, -17, 19, -12, 16, -3, 6, -8, -4, -6, -8, -2, -13, 0]); fill('#5a3a2e', 0); line([-17, -12, 18, -15], 6, INK); circ(1, -15, 7); fill('#8fe9ff', 3); circ(15, -15, 6); fill('#8fe9ff', 3); circ(-1, -17, 2.2); fill('#fff', 0); face(m); circ(3, 8, 2.6, 1.8); fill('#ff9c8a', 0); } },
  barrik: { l: 13, sk: '#7a4a2c', skd: '#5b351f', top: '#c7472f', topd: '#963220', leg: '#34507a', legd: '#263c5e', boot: '#4a2d1b',
    torso() { path([-18, -28, 0, -37, 19, -28, 24, -10, 20, 9, 0, 16, -20, 9, -24, -10, -18, -28]); fill('#c7472f'); for (const x of [-12, 0, 12]) line([x, -30, x * 1.1, 6], 2.6, '#8a2f1d'); for (const y of [-22, -12]) line([-20, y, 21, y], 2.6, '#8a2f1d'); path([-19, 0, 0, 3, 21, 0, 19, 9, 0, 16, -19, 9, -19, 0]); fill('#34507a', 0); line([-11, -32, -9, 4], 5, '#26304a'); line([12, -31, 13, 4], 5, '#26304a'); },
    head(m) { for (const x of [-13, 13]) { circ(x, -13, 7); fill('#7a4a2c'); circ(x, -13, 3.4); fill('#c98a5b', 0); } circ(1, 0, 19, 17.5); fill('#7a4a2c'); path([-16, -7, -14, -24, 1, -25, 18, -23, 18, -8, 2, -12, -16, -7]); fill('#3f7d4e'); line([-15, -8, 18, -9], 6, '#2c5c39'); circ(-1, -26, 5); fill('#fff6e3', 3); circ(13, 7, 11, 8.5); fill('#d9a577', 3); circ(19, 2, 4.6, 3.4); fill(INK, 0); eyes(m, 3, 13, -3); if (m === 'at') { poly([9, 9, 20, 9, 15, 14]); fill('#fff', 2); } else line([12, 11, 18, 11], 2.4, INK); } },
  basalte: { l: 14.5, sk: '#6a4a78', skd: '#4c3459', top: '#6a4a78', topd: '#4c3459', leg: '#55396a', legd: '#3c284c', boot: '#3a2748',
    torso() { poly([-22, -24, -12, -38, 8, -39, 23, -28, 25, -8, 17, 12, -4, 16, -20, 9, -25, -8]); fill('#6a4a78'); poly([-22, -24, -12, -38, 8, -39, 2, -28, -12, -22]); fill('#8d6a9c', 0); const g = .6 + sin(G.now * .1) * .4; line([-10, -24, 0, -14, -6, -2, 6, 8], 6, '#e5341a'); line([0, -14, 14, -18], 5, '#e5341a'); line([-10, -24, 0, -14, -6, -2, 6, 8], 2.6, g > .6 ? '#ffe07a' : '#ff9a3c'); line([0, -14, 14, -18], 2.4, '#ffd23f'); poly([-26, -30, -17, -44, -10, -30]); fill('#4c3459', 3); poly([12, -32, 22, -44, 28, -26]); fill('#4c3459', 3); },
    head(m) { poly([-14, 10, -18, -6, -8, -19, 8, -20, 19, -8, 17, 10, 4, 15]); fill('#6a4a78'); poly([-18, -6, -8, -19, 8, -20, 2, -10]); fill('#8d6a9c', 0); poly([-4, -8, 20, -11, 20, -5, -2, 0]); fill('#3a2748', 0); if (m === 'ko') eyes(m, 5, 14, -1, '#ffd23f'); else for (const x of [5, 14]) { circ(x, 0, 3.6, m === 'at' ? 2.6 : 3.8); fill('#ffd23f', 0); circ(x, 0, 1.6); fill('#fff', 0); } line([4, 9, 9, 7, 13, 9], 3, m === 'at' ? '#ff9a3c' : '#3a2748'); } },
  corsa: { l: 9.6, sk: '#6f4430', skd: '#523020', top: '#3d5a80', topd: '#2b4160', leg: '#f1e4cf', legd: '#cbb99b', boot: '#2a2036', cuff: '#ffd23f', cloth: [16, 4.8, '#d1432f', '#99301f', 9], att: 'nuque',
    dos() { const v = sin(G.now * .08) * 5; path([-12, -26, -26, 0, -30 + v, 34, -16, 26, -4 + v * .5, 32, 4, 10, 6, -10]); fill('#2b4160', 3.6); },
    torso() { path([-12, -30, 0, -34, 13, -29, 16, -12, 14, 8, 0, 12, -14, 8, -15, -12, -12, -30]); fill('#3d5a80'); poly([0, -32, 9, -30, 9, 6, 0, 8]); fill('#f1e4cf', 0); line([-1, -31, -1, 8], 3.4, '#ffd23f'); line([10, -29, 10, 6], 3.4, '#ffd23f'); poly([-14, -2, 14, -2, 14, 4, -14, 4]); fill('#2a2036', 0); box(1, -4, 9, 9, 2); fill('#ffd23f', 2.4); },
    head(m) { path([-15, 14, -20, -4, -10, -16, 4, -14, -4, 4, -15, 14]); fill('#d1432f'); circ(3, 2, 15.5, 15); fill('#6f4430'); face(m); line([-8, -8, 18, -2], 2.6, INK); circ(6, 0, 5.4); fill(INK, 0); path([-26, -8, -20, -22, -4, -20, 4, -32, 16, -20, 28, -18, 30, -8, 4, -14, -26, -8]); fill('#2b4160'); line([-23, -10, 4, -15, 28, -10], 3, '#ffd23f'); path([-10, -20, -24, -40, -34, -30, -24, -20, -10, -16]); fill('#fff', 2.6); circ(-11, 9, 3.4); fill('#ffd23f', 2); } },
  nilo: { l: 8, sk: '#b79cf5', skd: '#8d73cf', top: '#f4f1ff', topd: '#c3bde0', leg: '#f4f1ff', legd: '#c3bde0', boot: '#7a4fe0', cuff: '#7a4fe0',
    torso() { path([-10, -29, 0, -33, 11, -28, 13, -10, 11, 6, 0, 10, -12, 6, -12, -10, -10, -29]); fill('#f4f1ff'); poly([-12, -2, 12, -2, 11, 5, -11, 5]); fill('#7a4fe0', 0); circ(2, -15, 6.5); fill('#9ffcff', 3); circ(0, -17, 2); fill('#fff', 0); },
    head(m) { for (const [a, b] of [[-9, -22], [9, 14]]) { const z = sin(G.now * .1 + a) * 2; line([a, -16, b + z, -36], 6, INK); line([a, -16, b + z, -36], 2.8, '#b79cf5'); circ(b + z, -37, 5.6); fill('#9ffcff', 3); } path([-24, -4, -22, -24, 1, -24, 25, -23, 25, -3, 20, 16, 2, 17, -18, 16, -24, -4]); fill('#b79cf5'); path([-18, -10, -14, -20, 0, -20, -8, -12, -18, -10]); fill('#dccbff', 0); if (m === 'ko') eyes(m, 4, 17, 0); else for (const x of [3, 17]) { circ(x, 1, 6, m === 'at' ? 5 : 8, .15); fill('#1c1430', 0); circ(x + 1.6, -2, 2.2); fill('#fff', 0); circ(x - 1.4, 4, 1.4); fill('#9ffcff', 0); } circ(11, 12, 3, m === 'at' ? 2.6 : 1.3); fill('#5a3a9e', 0); } },
  oumi: { l: 8.2, sk: '#f0d3ee', skd: '#c9a5c8', top: '#e0569b', topd: '#ab3a74', leg: '#6b2a78', legd: '#4e1c59', boot: '#ffe3f4',
    dos() { const v = sin(G.now * .07) * 4; path([-8, -24, -22, 0, -24 + v, 26, -12, 18, -2 + v, 28, 8, 18, 16 + v, 24, 20, 0, 9, -20]); fill('#ab3a74', 3.4); },
    torso() { path([-9, -30, 0, -34, 10, -29, 11, -14, 16, 9, 0, 14, -17, 9, -11, -14, -9, -30]); fill('#e0569b'); path([-16, 8, -8, 2, 0, 8, 8, 2, 16, 8, 8, 14, 0, 13, -9, 14, -16, 8]); fill('#ffe3f4', 0); circ(2, -22, 4.4); fill('#fff', 2.6); },
    head(m) { for (let i = 0; i < 6; i++) { const x = -22 + i * 8.5, z = sin(G.now * .08 + i) * 4; if (x > 0 && x < 16) continue; path([x, -8, x - 4 + z, 10, x + z, 26, x + 5 + z, 10, x + 5, -8]); fill(i % 2 ? '#ff9ccb' : '#ffe3f4', 2.6); } circ(3, 2, 15, 14.5); fill('#f0d3ee'); face(m); path([-29, -5, -28, -34, 2, -35, 32, -34, 32, -5, 25, -11, 18, -6, 10, -12, 2, -6, -6, -12, -14, -6, -21, -11, -29, -5]); fill('#e0569b'); path([-20, -16, -17, -28, -2, -30, -10, -22, -20, -16]); fill('#ffc4e2', 0); for (const [x, y, r] of [[8, -24, 4], [20, -18, 3], [-2, -16, 2.6]]) { circ(x, y, r); fill('#ffe3f4', 0); } } },
  selak: { l: 11.5, sk: '#5f9fb5', skd: '#437a8e', top: '#5f9fb5', topd: '#437a8e', leg: '#8a4a2c', legd: '#65351f', boot: '#c98a2e', cuff: '#c98a2e', cloth: [15, 5.6, '#437a8e', '#5f9fb5', 14], att: 'bas',
    dos() { path([-10, -30, -34, -36, -40, -16, -28, -20, -14, -8]); fill('#437a8e', 3.6); },
    torso() { path([-16, -28, 0, -36, 17, -28, 21, -12, 16, 7, 0, 12, -16, 7, -21, -12, -16, -28]); fill('#5f9fb5'); path([4, -31, 17, -26, 19, -10, 12, 6, 2, 8, -2, -8, 4, -31]); fill('#e6fbff', 0); line([-15, -27, 14, 2], 7, INK); line([-15, -27, 14, 2], 4, '#c98a2e'); circ(0, -13, 6.4); fill('#ffd23f', 3); poly([-17, 0, 17, 0, 15, 8, -15, 8]); fill('#8a4a2c', 0); },
    head(m) { path([-19, 6, -20, -18, 2, -20, 24, -18, 38, -3, 30, 6, 20, 8, 8, 18, -19, 6]); fill('#5f9fb5'); path([-12, 10, 6, 6, 34, 1, 26, 12, 10, 16, -4, 17, -12, 10]); fill('#e6fbff', 0); if (m === 'at' || m === 'ko') { path([10, 6, 22, 4, 32, 3, 28, 16, 12, 17]); fill('#7a1f33', 2.6); for (let i = 0; i < 4; i++) { poly([12 + i * 5, 5, 17 + i * 5, 4, 14.5 + i * 5, 10]); fill('#fff', 0); } } else for (let i = 0; i < 4; i++) { poly([10 + i * 5, 8, 15 + i * 5, 7, 12.5 + i * 5, 12]); fill('#fff', 1.2); } for (const x of [-12, -7, -2]) line([x, -2, x - 2, 6], 2.4, '#437a8e'); if (m === 'ko') eyes(m, 12, 12, -6); else { circ(12, -6, 3.6, m === 'at' ? 2.6 : 3.8); fill(INK, 0); circ(13, -7.4, 1.2); fill('#fff', 0); line([5, -13, 17, -9], 3.4, INK); } } },
  fetu: { l: 8.4, sk: '#d9b36a', skd: '#b08c4a', top: '#6a4fb0', topd: '#4c3785', leg: '#4a5a3a', legd: '#36432a', boot: '#5a3a24', cuff: '#ffe07a',
    torso() { for (const x of [-14, -7, 0, 7, 13]) line([x * .8, 6, x * 1.2, 18], 3.4, '#ffe07a'); path([-11, -30, 0, -34, 12, -29, 13, -12, 14, 8, 0, 12, -15, 8, -13, -12, -11, -30]); fill('#6a4fb0'); box(-9, -14, 11, 11, 1); fill('#e2703a', 2.4); line([-9, -11, -12, -11], 2, INK); line([-13, -1, 14, -1], 4.4, '#d9b36a'); for (const x of [-10, -3, 4, 10]) line([x, -31, x * 1.3, -23], 3, '#ffe07a'); },
    head(m) { for (const y of [-2, 5, 11]) line([-14, y, -25, y + 4], 3, '#ffe07a'); path([-17, 2, -17, -17, 2, -17, 19, -16, 18, 3, 14, 17, 1, 16, -14, 17, -17, 2]); fill('#d9b36a'); if (m === 'ko') eyes(m, 5, 14, 0); else { circ(5, 0, 4.4, m === 'at' ? 3 : 4.8); fill(INK, 0); circ(14, 0, 3.8, m === 'at' ? 2.6 : 4.4); fill(INK, 0); circ(6, -1, 1.5); fill('#ffe07a', 0); circ(15, -1, 1.4); fill('#ffe07a', 0); } line([0, 10, 9, 12, 17, 9], 2.4, INK); for (const x of [3, 8, 13]) line([x, 8, x, 14], 2, INK); path([-28, -8, -14, -14, -10, -18, -8, -42, -22, -56, 2, -52, 12, -18, 22, -14, 30, -9, 2, -3, -28, -8]); fill('#4c3785'); poly([-11, -20, 12, -20, 13, -14, -12, -14]); fill('#e2703a', 0); } },
  nox: { l: 8.4, sk: '#cdb8ea', skd: '#a08cc0', top: '#3a2f86', topd: '#292063', leg: '#1f1a4a', legd: '#151133', boot: '#ff8ad8',
    dos(f) { const b = f.gr ? 0 : sin(G.now * .25) * .35; for (const z of [1, 0]) { c.save(); c.translate(-6 + z * 6, -24); c.rotate((z ? .3 : -.12) - b); path([0, 0, -20, -26, -50, -22, -44, -6, -52, 10, -36, 6, -32, 24, -20, 12, -6, 24]); fill(z ? '#292063' : '#4b3fa8', 3.4); line([-2, 0, -46, -20], 2.2, INK); line([-2, 2, -34, 16], 2.2, INK); c.restore(); } },
    torso() { path([-9, -30, 0, -34, 10, -29, 11, -12, 11, 6, 0, 10, -12, 6, -10, -12, -9, -30]); fill('#3a2f86'); poly([-10, -2, 11, -2, 11, 3, -11, 3]); fill('#ff8ad8', 0); path([2, -24, 10, -20, 4, -12, 6, -18, 2, -24]); fill('#ffe07a', 0); },
    head(m) { path([-16, -6, -30, -40, -8, -30, -2, -14]); fill('#292063'); path([-12, -14, -23, -32, -10, -24, -7, -14]); fill('#ff8ad8', 0); path([4, -14, 14, -46, 22, -30, 18, -6]); fill('#3a2f86'); path([9, -16, 15, -34, 17, -22, 15, -10]); fill('#ff8ad8', 0); path([-19, 10, -20, -17, 1, -19, 22, -18, 19, 6, 8, 14, -19, 10]); fill('#3a2f86'); path([-6, 12, -8, -6, 7, -7, 20, -8, 18, 4, 14, 16, 4, 16, -6, 12]); fill('#cdb8ea', 0); eyes(m, 5, 14, 1, '#ff3da8'); line([6, 10, 14, 10], 2.2, INK); poly([11, 10, 14, 10, 12.5, 14]); fill('#fff', 0); } },
  rivette: { l: 8.4, sk: '#a86b45', skd: '#7f4d30', top: '#fff1d6', topd: '#d3bf98', leg: '#2f6fb0', legd: '#235386', boot: '#3b2a24', cuff: '#e2572b',
    torso() { path([-10, -30, 0, -34, 11, -29, 13, -12, 13, 7, 0, 11, -13, 7, -12, -12, -10, -30]); fill('#fff1d6'); path([-8, -20, 2, -21, 10, -20, 13, -8, 13, 7, 0, 11, -13, 7, -12, -8, -8, -20]); fill('#2f6fb0', 2.6); line([-8, -29, -6, -18], 4.4, '#235386'); line([9, -28, 8, -18], 4.4, '#235386'); box(-3, -14, 9, 8, 2); fill('#235386', 2); poly([-13, 0, 13, 0, 13, 6, -13, 6]); fill('#7a4a2c', 0); line([-9, 1, -9, 12], 4, '#c4d3d8'); },
    head(m) { for (const [x, y, r] of [[-16, -8, 11], [-20, 4, 9], [-6, -20, 11], [9, -21, 10], [-14, 13, 7]]) { circ(x, y, r); fill('#e2572b', 3.6); } for (const [x, y, r] of [[-16, -8, 10], [-6, -19, 10], [8, -19, 9]]) { circ(x, y, r); fill('#e2572b', 0); } circ(3, 2, 15, 14.5); fill('#a86b45'); path([-10, 0, -10, -14, 5, -14, 18, -12, 16, -3, 6, -8, -10, 0]); fill('#e2572b', 0); line([-15, -8, 18, -13], 6.5, INK); box(-3, -21, 23, 12, 4); fill('#3b3350', 3); box(1, -18, 15, 6, 2); fill('#7df0d0', 0); face(m); for (const [x, y] of [[2, 7], [5, 9], [17, 7]]) { circ(x, y, 1.2); fill('#6e3f26', 0); } } },
  gaspard: { l: 11, sk: '#7fbf5a', skd: '#5b9440', top: '#7fbf5a', topd: '#5b9440', leg: '#7fbf5a', legd: '#5b9440', boot: '#a7b4c0', cuff: '#a7b4c0',
    dos() { circ(-13, -13, 24, 29, .15); fill('#8a5a2c'); circ(-15, -14, 18, 23, .15); fill('#b57a3c', 0); for (const [x, y] of [[-16, -28], [-24, -14], [-10, -14], [-18, 0]]) { poly([x - 6, y - 4, x, y - 8, x + 6, y - 4, x + 6, y + 4, x, y + 8, x - 6, y + 4]); fill('#8a5a2c', 0); } },
    torso() { path([-12, -28, 0, -34, 14, -28, 19, -12, 15, 7, 0, 12, -13, 7, -15, -12, -12, -28]); fill('#fff0b0'); line([-10, -18, 16, -18], 2.4, '#cbb36a'); line([-13, -7, 17, -7], 2.4, '#cbb36a'); line([4, -31, 4, 10], 2.4, '#cbb36a'); poly([-15, 0, 17, 0, 16, 7, -14, 7]); fill('#5b6b80', 0); },
    head(m) { circ(6, 5, 16, 13); fill('#7fbf5a'); circ(14, 8, 9, 7); fill('#a6da82', 0); path([-18, 8, -20, -20, 2, -22, 22, -20, 21, -4, 6, -6, -2, 0, -2, 14, -18, 8]); fill('#a7b4c0'); path([-14, -6, -12, -17, 2, -18, -6, -12, -14, -6]); fill('#e2eaf0', 0); line([-2, -4, 21, -6], 3, INK); path([-4, -20, -12, -44, -34, -34, -24, -24, -12, -14]); fill('#d13b4a', 3.4); eyes(m, 8, 17, 1); if (m === 'at') { circ(15, 12, 4, 2.4); fill(INK, 0); } else line([10, 12, 19, 11], 2.4, INK); } },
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
// Armes tenues à deux mains séparées : le nom du dessin d'une seule
const MAIN = { gants: 'gant', poings: 'gant', dagues: 'dague', eventails: 'eventail', lames: 'lame' };
// Au repos, ces armes se tiennent plus bas pour ne pas cacher le visage.
const BAS = { eventails: 1.1, lames: .7, perle: 1.15, dagues: .3 };
let who = null, reach = 0, end = [0, 0];
const W = {
  lance() { line([-36, 0, 66, 0], 8, INK); line([-36, 0, 66, 0], 4, '#b06a3a'); path([56, 0, 62, -12, 94, 0, 62, 12, 56, 0]); fill('#eafcff'); path([60, 0, 64, -8, 90, 0, 74, 0, 60, 0]); fill('#9fdce0', 0); const s = sin(G.now * .16) * 5; path([56, 2, 46, 8 + s, 40, 20, 50, 16 - s, 56, 2]); fill('#ff5a4e', 2.5); },
  trident() { line([-38, 0, 60, 0], 9, INK); line([-38, 0, 60, 0], 4.6, '#8a4a2c'); for (const y of [-15, 15]) line([54, 0, 60, y, 86, y], 10, INK); for (const y of [-15, 15]) line([54, 0, 60, y, 86, y], 5, '#ffd23f'); path([54, 0, 62, -9, 102, 0, 62, 9, 54, 0]); fill('#ffd23f'); circ(54, 0, 6); fill('#3f8fa8', 3); },
  cle() { line([-20, 0, 42, 0], 14, INK); line([-20, 0, 42, 0], 8.6, '#8fa3ad'); path([34, -14, 46, -28, 76, -26, 64, -8, 52, 0, 64, 8, 76, 26, 46, 28, 34, 14]); fill('#c4d3d8'); path([38, -13, 48, -24, 66, -23, 50, -11, 38, -13]); fill('#fff', 0); circ(40, 0, 6.5); fill('#e2572b', 3); box(-24, -8, 14, 16, 4); fill('#e2572b', 3); },
  lame() { path([-2, -6, 26, -26, 50, 6, 30, -8, 6, 8, -2, 6]); fill('#d9d0ff'); path([4, -5, 26, -21, 45, 1, 28, -14, 4, -5]); fill('#fff', 0); line([-8, 0, 5, 0], 9, INK); line([-8, 0, 5, 0], 4.6, '#ff8ad8'); },
  arcvol() { c.beginPath(); c.moveTo(-8, -40); c.quadraticCurveTo(24, -20, 8, 0); c.quadraticCurveTo(24, 20, -8, 40); c.lineCap = 'round'; c.lineWidth = 10; c.strokeStyle = INK; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#ff9f2e'; c.stroke(); poly([-8, -40, 14, -18, 8, 0]); fill('#8fe9ff', 2.4); poly([-8, 40, 14, 18, 8, 0]); fill('#e23b5a', 2.4); line([-8, -40, -8, 40], 1.8, '#fff'); circ(8, 0, 5); fill('#ffd23f', 3); },
  plasma() { for (let i = 0; i < 3; i++) { const a = G.now * .09 + i * 2.1, x = 18 + cos(a) * 15, y = sin(a) * 13; c.globalAlpha *= .4; circ(x, y, 11); fill('#9ffcff', 0); c.globalAlpha /= .4; circ(x, y, 7); fill('#7a4fe0', 2.6); circ(x - 1.6, y - 1.8, 3.2); fill('#fff', 0); } },
  perle() { const y = sin(G.now * .08) * 3, r = 19; c.globalAlpha *= .35; circ(28, y, r + 8); fill('#ffe3f4', 0); c.globalAlpha /= .35; circ(28, y, r); fill('#ff9ccb'); circ(26, y - 2, r * .78); fill('#ffe3f4', 0); circ(21, y - 7, r * .34); fill('#fff', 0); },
  marteau() { line([-16, 0, 44, 0], 10, INK); line([-16, 0, 44, 0], 5.5, '#8a4a2c'); box(34, -26, 32, 52, 5); fill('#4b4460'); box(36, -24, 11, 48, 3); fill('#6d6488', 0); box(33, -29, 34, 11, 3); fill('#ff8a1f', 3); box(33, 18, 34, 11, 3); fill('#ffd23f', 3); },
  arc() { c.beginPath(); c.moveTo(-10, -38); c.quadraticCurveTo(20, -22, 6, 0); c.quadraticCurveTo(20, 22, -10, 38); c.lineCap = 'round'; c.lineWidth = 10; c.strokeStyle = INK; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#f6e7c8'; c.stroke(); line([-10, -38, -10, 38], 1.8, '#d5fbff'); circ(6, 0, 5); fill('#ff8f7a', 3); },
  dague() { path([4, -4, 24, -12, 40, 4, 22, 6, 4, 5, 2, 0, 4, -4]); fill('#fff0f6'); path([8, 2, 24, 3, 38, 4, 20, 6, 8, 5, 6, 3, 8, 2]); fill('#ff9cc3', 0); line([-7, 0, 4, 0], 8, INK); line([-7, 0, 4, 0], 4, '#5b1f4b'); },
  eventail() { const a = ['#ffd23f', '#16a38a']; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 40, -.95, .95); c.closePath(); fill(a[0]); c.beginPath(); c.arc(0, 0, 38, -.93, .93); c.arc(0, 0, 25, .93, -.93, true); c.closePath(); fill(a[1], 0); for (let i = -2; i < 3; i++) line([0, 0, cos(i * .4) * 38, sin(i * .4) * 38], 2, INK); circ(1, 0, 4); fill('#fff', 2.5); },
  hache() { line([-24, 0, 56, 0], 9, INK); line([-24, 0, 56, 0], 5, '#8a4a2c'); path([34, -5, 28, -30, 44, -42, 74, -20, 68, 6, 56, 2, 34, 5]); fill('#c9c4d8'); path([46, -34, 70, -18, 64, 2, 60, -18, 46, -34]); fill('#fff', 0); path([34, 5, 30, 20, 40, 26, 52, 18, 54, 4]); fill('#6d6488'); circ(44, 0, 5); fill('#ff8a1f', 3); },
  faux() { line([-40, 6, 10, -2, 66, 0], 8, INK); line([-40, 6, 10, -2, 66, 0], 4, '#7a5230'); path([60, -6, 92, -8, 96, 40, 92, 62, 82, 34, 74, 14, 58, 8]); fill('#f0f4ff'); path([84, 6, 94, 20, 91, 54, 88, 26, 84, 6]); fill('#8a6bd1', 0); circ(62, 0, 6); fill('#ffe07a', 3); },
  chaine() { const L = min(8, 4 + reach * 5 | 0); for (let i = 0; i < L; i++) { const u = i / L, x = 8 + i * (9 + reach * 9), y = (1 - reach) * (u * u * 34) + sin(G.now * .2 + i) * 3 * (1 - reach); circ(x, y, 6, 4, i % 2 ? .6 : -.3); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2.8; c.strokeStyle = '#c4d3d8'; c.stroke(); end = [x + 10, y]; } line([-9, 0, 7, 0], 10, INK); line([-9, 0, 7, 0], 5.5, '#d1432f'); c.save(); c.translate(...end); c.rotate(reach ? 0 : 1.2); line([-4, 0, 20, 0], 10, INK); line([12, -17, 22, -9, 24, 0, 22, 9, 12, 17], 10, INK); line([-4, 0, 20, 0], 5, '#c4d3d8'); line([12, -17, 22, -9, 24, 0, 22, 9, 12, 17], 5, '#c4d3d8'); line([3, -8, 3, 8], 4, '#8fa3ad'); c.restore(); },
  bouclier() { path([4, -34, 26, -30, 30, 0, 26, 30, 4, 34, -4, 18, -5, 0, -4, -18, 4, -34]); fill('#d98b4a'); path([6, -26, 20, -23, 23, 0, 20, 23, 6, 26, 1, 0, 6, -26]); fill('#23b39b', 3); circ(12, 0, 8); fill('#ffe36b', 3); path([4, -30, 14, -30, 22, -27, 14, -26, 4, -30]); fill('#fff', 0); },
  canon() { box(-10, -10, 20, 20, 6); fill('#a9622f'); box(4, -13, 30, 26, 4); fill('#d98b4a'); box(6, -11, 26, 7, 3); fill('#f3b67c', 0); box(30, -16, 9, 32, 3); fill('#3b3350'); },
  gant() { if (who.id === 'basalte') c.scale(1.45, 1.45); path([-8, -9, 4, -14, 12, -8, 16, 2, 9, 10, -2, 13, -9, 8, -12, 0, -8, -9]); fill(who.id === 'basalte' ? '#3a2748' : '#ff3d5a'); if (who.id === 'basalte') { line([-2, -8, 4, -1, 0, 7], 3.4, '#ff8a1f'); line([7, -8, 9, 3], 3.4, '#ffd23f'); return; } path([-4, -8, 4, -11, 9, -6, 2, -6, -4, -8]); fill('#ff9aa8', 0); line([-9, -6, -9, 7], 4, '#fff'); },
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
  const p = f.ps, arme = f.ch.arme.type; who = f.ch; INK = f.dup ? '#0d4f9e' : '#1c1430';
  let rot = 0;
  if (f.st === 'stun' && f.tumble) rot = -(f.stun0 - f.stun) * .2 * min(1, f.stun / 14);
  if (f.st === 'dodge' && !f.gr && !f.spot) rot = f.t * .3;
  if (f.st === 'attack' && f.a.an === 'flip' && f.t >= f.a.su - 2) rot = Math.min(1, (f.t - f.a.su + 3) / (f.a.ac + 3)) * PI * 2 % (PI * 2);
  const flip = f.st === 'attack' && ['spin', 'pirouette', 'toupie'].includes(f.a.an) && f.t >= f.a.su && f.t < f.a.su + f.a.ac ? (((f.t - f.a.su) >> 2) % 2 ? -1 : 1) : 1;
  const sq = f.land > 0 ? 1 - f.land * .022 : 1; if (f.land > 0) f.land--;
  const hx = p.hx, hy = p.hy, shx = hx + sin(p.ln) * 26, shy = hy - cos(p.ln) * 26;
  const loc = (x, y) => { const X = x * fa * flip * s, Y = y * s * sq; if (!rot) return [f.x + X, f.y + Y]; const a = rot * fa, cy = -42 * s; return [f.x + X * cos(a) - (Y - cy) * sin(a), f.y + cy + X * sin(a) + (Y - cy) * cos(a)]; };
  c.save();
  if (f.st === 'dodge') c.globalAlpha = f.t < 16 ? .45 : .8; else if (f.inv > 0 && f.st !== 'ko') c.globalAlpha = .65 + sin(t * .4) * .25;
  if (k.cloth) { const q = k.hairTail || k.att === 'nuque' ? loc(shx - 12, shy - 18) : f.ch.id === 'vesper' || k.att === 'bas' ? loc(hx - 8, hy) : f.ch.id === 'ziko' ? loc(shx - 15, shy - 26) : loc(shx - 5, shy - 4); cloth(f, q[0], q[1], s, k.cloth); }
  c.translate(f.x, f.y); c.scale(fa * flip * s, s * sq);
  if (rot) { c.translate(0, -42); c.rotate(rot); c.translate(0, 42); }
  if (f.st === 'stun' && f.t < 5 || o.shake) c.translate(sin(t * 2.6) * 2.5, 0);
  if (k.dos) { c.save(); c.translate(hx, hy); c.rotate(p.ln); k.dos(f); c.restore(); }
  // membres arrière
  const bh = limb(shx - 3, shy + 2, shx + p.bx, shy + p.by, 15, 1, k.l, k.topd, k.skd, k.cuff);
  if (f.loin) { circ(...bh, 6); fill(k.skd, 3); } else if (arme === 'gants' || arme === 'poings') hold('gant', bh, .1); else if (arme === 'eventails') hold('eventail', bh, PI - p.wa * .5); else if (arme === 'dagues' || arme === 'lames') { hold(MAIN[arme], bh, p.wa * .6 - .3); circ(...bh, 6); fill(k.skd, 3); } else { circ(...bh, 6); fill(k.skd, 3); }
  leg(p.gx, p.gy, k.legd, 1);
  leg(p.fx, p.fy, k.leg, 0);
  c.save(); c.translate(hx, hy); c.rotate(p.ln); k.torso(); c.restore();
  const mood = f.st === 'stun' || f.st === 'ko' || f.st === 'pris' ? 'ko' : f.st === 'attack' || f.st === 'ult' || f.st === 'tient' ? 'at' : '';
  c.save(); c.translate(shx + 3 + p.ln * 6, shy - 16); c.rotate(p.ln * .45 + p.hd); k.head(mood); c.restore();
  // bras avant et arme
  const fh = [shx + p.ax, shy + p.ay], d = Math.hypot(p.ax, p.ay); if (d > 29.5) { fh[0] = shx + p.ax * 29.5 / d; fh[1] = shy + p.ay * 29.5 / d; }
  reach = f.st === 'attack' && f.t >= f.a.su - 1 && f.t < f.a.su + f.a.ac + 5 ? 1 : 0;
  if (f.loin) { limb(shx + 2, shy + 2, ...fh, 15, 1, k.l, k.top, k.sk, k.cuff); circ(...fh, 6.4); fill(k.sk, 3); }
  else if (arme === 'bouclier') { limb(shx + 2, shy + 2, ...fh, 15, 1, k.l, k.top, k.sk); hold('bouclier', fh, p.wa * .35); }
  else if (arme === 'canon') { limb(shx + 2, shy + 2, ...fh, 15, 1, k.l, k.top, k.sk); hold('canon', fh, p.wa); }
  else if (arme === 'gants' || arme === 'poings') { limb(shx + 2, shy + 2, ...fh, 15, 1, k.l, k.top, k.top); hold('gant', fh, p.wa * .7); }
  else { hold(MAIN[arme] || arme, fh, f.st === 'attack' ? p.wa : p.wa - (BAS[arme] || 0)); limb(shx + 2, shy + 2, ...fh, 15, 1, k.l, k.top, k.sk, k.cuff); circ(...fh, 6.4); fill(k.sk, 3); }
  if (f.charge > 0 && f.st === 'attack' && f.t < f.a.su) { c.globalAlpha = .7; c.beginPath(); c.arc(shx, shy + 10, 52 - (t * 2 % 26), 0, 7); c.lineWidth = 3; c.strokeStyle = f.ch.fx; c.stroke(); }
  if (f.bulle > 0) { const r = 58 + sin(t * .15) * 3; c.globalAlpha = .35; circ(0, -42, r); c.fillStyle = '#ffe3f4'; c.fill(); c.globalAlpha = .9; c.lineWidth = 4; c.strokeStyle = '#fff'; c.beginPath(); c.arc(0, -42, r, 0, 7); c.stroke(); circ(-22, -66, 10, 6, -.7); c.fillStyle = '#fff'; c.fill(); }
  c.restore();
  function hold(w, h, a) { c.save(); c.translate(...h); c.rotate(-a); W[w](); c.restore(); }
  function leg(x, y, col, b) { const [X, Y] = limb(hx + (b ? -5 : 5), hy + 2, x, y - 7, 17, -1, k.l + 2, col, col); path([X - 8, Y - 3, X, Y - 8, X + 7, Y - 3, X + 16, Y, X + 14, Y + 7, X, Y + 8, X - 9, Y + 7, X - 10, Y, X - 8, Y - 3]); fill(b ? shadeOf(k.boot) : k.boot, 3.5); }
};
// Deuxième tenue, quand un combattant est présent deux fois.
const alt = {}, tour = v => typeof v === 'string' && v.length === 7 ? '#' + v.slice(5) + v.slice(1, 5) : v;
function bis(id) { if (!alt[id]) { const k = C[id], n = alt[id] = { ...k }; for (const q of ['top', 'topd', 'leg', 'legd', 'boot', 'cuff']) if (k[q] && k[q] !== k.sk && k[q] !== k.skd) n[q] = tour(k[q]); if (k.top === k.sk) for (const q of ['top', 'topd', 'sk', 'skd']) n[q] = tour(k[q]); if (k.cloth && id !== 'vesper' && id !== 'selak') n.cloth = k.cloth.map(tour); } return alt[id]; }
G.iconeArme = (ctx, ch, s = 1) => { const type = ch.arme.type; c = ctx; who = ch; INK = '#1c1430'; reach = 0; c.save(); c.rotate(-.7); c.scale(s, s); c.translate({ gants: 0, poings: 0, perle: -28, plasma: -18, bouclier: -12, canon: -14, dagues: -16, lames: -20, eventails: -20, arc: -4, arcvol: -4, chaine: -34 }[type] ?? -26, 0); W[MAIN[type] || type](); c.restore(); };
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
  else if (sw === 'spin' && a.eff !== 'tornado' && a.eff !== 'moons' && a.eff !== 'toupie') { c.save(); c.translate(0, -48); c.scale(1, .5); const q = f.t * .9; for (const z of [0, PI]) { c.beginPath(); c.arc(0, 0, reach * .8 + 20, q + z, q + z + 2.1); c.lineWidth = 15; c.strokeStyle = z ? '#fff' : col; c.lineCap = 'round'; c.stroke(); } c.restore(); }
  if (a.eff && EF[a.eff] && k < a.ac + 2) EF[a.eff](k, a, f);
  c.restore();
};
const chauve = (x, y, s, t, col) => { const b = sin(t * .7) * 12; c.save(); c.translate(x, y); c.scale(s, s); path([0, -4, -12, -16 - b, -30, -6 - b, -22, 0, -20, 8 - b * .3, -10, 2, 0, 10, 10, 2, 20, 8 - b * .3, 22, 0, 30, -6 - b, 12, -16 - b, 0, -4]); fill(col, 3); poly([-5, -4, -5, -12, 0, -7, 5, -12, 5, -4, 0, 6]); fill(col, 0); c.restore(); };
G.chauve = (x, a, b, s, t, col) => { c = x; chauve(a, b, s, t, col); };
const zig = (x, y, X, Y, n, w) => { const p = [x, y]; for (let i = 1; i < n; i++) p.push(lerp(x, X, i / n) + (Math.random() - .5) * w, lerp(y, Y, i / n) + (Math.random() - .5) * w); p.push(X, Y); return p; };
const EF = {
  plumes(k, a, f) { c.globalAlpha = max(0, 1 - k / (a.ac + 3)); const R = 40 + k * 7; for (let i = 0; i < 9; i++) { const q = i * .7 + k * .12; c.save(); c.translate(cos(q) * R * .8, -62 + sin(q) * R * .8); c.rotate(q + PI / 2); path([0, 20, -9, 0, 0, -22, 9, 0, 0, 20]); fill(i % 2 ? '#16a38a' : '#1577c8', 2.5); circ(0, -8, 5); fill('#ffd23f', 0); circ(0, -8, 2.4); fill(INK, 0); c.restore(); } },
  croc(k) { const o = k < 3 ? 1 - k / 3 : 0; c.globalAlpha = max(0, 1 - max(0, k - 4) / 6); for (const s of [-1, 1]) { c.save(); c.translate(62, -56); c.scale(1, s); c.translate(0, -8 - o * 26); path([-34, -6, 0, -40, 36, -4, 30, 4, -30, 4]); fill('#e6fbff', 3); for (let i = 0; i < 5; i++) { poly([-28 + i * 12, 3, -17 + i * 12, 3, -22 + i * 12, 17]); fill('#fff', 2.4); } c.restore(); } },
  roche(k, a, f) { for (let i = 0; i < 8; i++) { const q = i * .8, r = 24 + k * (5 + i % 3 * 2), x = 40 + cos(q) * r, y = -30 - abs(sin(q)) * r * .9 + k * k * .3, z = (13 - i) * max(0, 1 - k / 20); c.save(); c.translate(x, y); c.rotate(q + k * .2); poly([-z, -z * .6, 0, -z, z, -z * .3, z * .7, z, -z * .6, z * .8]); fill(i % 2 ? '#6a4a78' : '#ff8a1f', 3); c.restore(); } },
  ancre(k, a) { const L = a.hb[3][0], u = k < 4 ? (k + 1) / 4 : max(.15, 1 - (k - 5) / 7), X = 30 + (L - 30) * u; for (let i = 0; i < 14; i++) { circ(30 + (X - 30) * i / 14, -46 + sin(i + k) * 3, 8, 5); c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3.6; c.strokeStyle = '#c4d3d8'; c.stroke(); } c.save(); c.translate(X, -46); for (const [w, cl] of [[19, INK], [11, '#c4d3d8']]) { line([-6, 0, 40, 0], w, cl); line([18, -38, 38, -24, 44, 0, 38, 24, 18, 38], w, cl); line([2, -14, 2, 14], w * .8, cl); } c.restore(); },
  chauves(k, a, f) { for (let i = 0; i < 8; i++) { const q = i * .8 + f.t * .3, r = 62, x = cos(q) * r, y = -30 - i * 15 + sin(q) * 12; chauve(x, y, 1, f.t + i * 3, i % 2 ? '#4b3fa8' : '#ff8ad8'); } },
  orb2(k, a, f) { const r = 62 * ease(min(1, (k + 1) / 5)), g = max(0, 1 - k / 14); for (const [q, cl] of [[1, f.ch.col], [.7, f.ch.fx], [.36, '#fff']]) { c.globalAlpha = g * .8; circ(0, -50, r * q); c.fillStyle = cl; c.fill(); } },
  halobas(k, a, f) { c.globalAlpha = max(0, 1 - k / 10); for (const [q, cl] of [[1, f.ch.col], [.66, f.ch.fx], [.34, '#fff']]) { circ(12, 14, (24 + k * 5) * q); c.fillStyle = cl; c.fill(); } },
  blastbas(k) { c.globalAlpha = max(0, 1 - k / 11); for (const [q, cl] of [[1, '#ff7a1f'], [.7, '#ffd23f'], [.4, '#fff']]) { c.fillStyle = cl; path([12, -14, 12 - 40 * q, 20, 12 - 20 * q, 40 + 50 * q, 12, 40 + 80 * q, 12 + 20 * q, 40 + 50 * q, 12 + 40 * q, 20, 12, -14]); c.fill(); } },
  toupie(k, a, f) { c.save(); c.translate(0, -34); c.rotate(f.t * .6); circ(0, 0, 44, 40); fill('#8a5a2c'); for (let i = 0; i < 6; i++) { const q = i * PI / 3; circ(cos(q) * 25, sin(q) * 23, 10); fill('#b57a3c', 2.6); } circ(0, 0, 11); fill('#b57a3c', 2.6); c.restore(); c.globalAlpha = .8; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(0, -34, 60 + i * 9, 20, 0, f.t * .7 + i * 2, f.t * .7 + i * 2 + 2); c.lineWidth = 7 - i; c.strokeStyle = i % 2 ? '#fff0b0' : '#fff'; c.stroke(); } },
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
const clampA = v => max(-1.1, min(1.1, v));
G.shot = (ctx, p) => {
  c = ctx; const t = G.now, fx = p.own.ch.fx; c.save(); c.translate(p.x, p.y);
  if (p.kind === 'gust') { c.scale(p.face, 1); for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(-i * 14, 8 - i * 14, 30 - i * 5, 11, 0, t * .5 + i, t * .5 + i + 4.6); c.lineWidth = 9 - i; c.lineCap = 'round'; c.strokeStyle = i % 2 ? '#fff' : fx; c.stroke(); } }
  else if (p.kind === 'quake') { c.scale(p.face, 1); for (const [x, h] of [[-22, 26], [0, 50], [20, 34]]) { poly([x - 14, 20, x + 2, 20 - h, x + 15, 20]); fill(x ? '#e5341a' : '#ff8a1f', 3.5); } }
  else if (p.kind === 'arrow' || p.kind === 'torrent') { c.rotate(Math.atan2(p.vy, p.vx)); const b = p.kind === 'torrent' ? 2.1 : 1; c.scale(b, b); path([-52, 0, -10, -9, 14, 0, -10, 9, -52, 0]); c.fillStyle = b > 1 ? p.own.ch.col : fx; c.fill(); path([-8, 0, 0, -11, 22, 0, 0, 11, -8, 0]); fill('#eafcff', 3 / b); }
  else if (p.kind === 'geyser') { if (p.t < p.arm) { c.globalAlpha = .8; circ(0, 46, 18 + p.t * 1.6, 7); c.fillStyle = fx; c.fill(); for (let i = 0; i < 3; i++) { circ(-20 + i * 20, 40 - (t * 2 + i * 9) % 24, 4); c.fillStyle = '#fff'; c.fill(); } } else { const k = p.t - p.arm, h = 150 * ease(min(1, (k + 1) / 5)), w = 44 * (1 - k / 34); for (const [q, cl] of [[1, p.own.ch.col], [.7, fx], [.35, '#fff']]) { c.fillStyle = cl; path([-w * q, 50, -w * q * .6, 50 - h * .5, -w * q * 1.2, 50 - h * q, 0, 26 - h * q * 1.1, w * q * 1.2, 50 - h * q, w * q * .6, 50 - h * .5, w * q, 50]); c.fill(); } } }
  else if (p.kind === 'croissant') { c.scale(p.face, 1); const s = 1 + sin(t * .5) * .06; c.scale(s, s); for (const [q, cl] of [[1.25, p.own.ch.col], [1, fx], [.6, '#fff']]) { path([-16, -40 * q, 34 * q, 0, -16, 40 * q, 4, 0, -16, -40 * q]); c.fillStyle = cl; c.fill(); } for (const y of [-22, 0, 22]) line([-24, y, -58, y], 4, fx); }
  else if (p.kind === 'disque') { const z = p.r / 30; c.globalAlpha = .5; circ(0, 0, 40 * z); c.fillStyle = fx; c.fill(); c.globalAlpha = 1; c.rotate(t * .55 * p.face); who = p.own.ch; const T = who.arme.type; c.scale(max(.8, z), max(.8, z)); c.translate(T === 'hache' ? -26 : -10, 0); W[MAIN[T] || T](); if (T === 'lames') { c.translate(20, 0); c.rotate(PI); W.lame(); } }
  else if (p.kind === 'plume') { c.rotate(Math.atan2(p.vy, p.vx)); path([-26, 0, -4, -11, 22, 0, -4, 11, -26, 0]); fill('#16a38a', 3); circ(6, 0, 5); fill('#ffd23f', 0); circ(6, 0, 2.4); fill(INK, 0); }
  else if (p.kind === 'cerf') { const o = p.own; c.save(); c.translate(-p.x, -p.y); c.beginPath(); c.moveTo(o.x + o.face * 20, o.y - 46); c.quadraticCurveTo((o.x + p.x) / 2, max(o.y - 46, p.y) + 34, p.x, p.y); c.lineWidth = 2.4; c.strokeStyle = '#fff'; c.stroke(); c.restore(); c.rotate(sin(t * .3) * .25 + p.face * .4); poly([0, -44, 28, 0, 0, 40, -28, 0]); fill('#8fe9ff', 4); poly([0, -44, 28, 0, 0, 0]); fill('#ff9f2e', 0); poly([0, 0, 0, 40, -28, 0]); fill('#e23b5a', 0); for (let i = 1; i < 4; i++) { circ(sin(t * .4 + i) * 8, 40 + i * 13, 6, 4); fill(i % 2 ? '#ffd23f' : '#e23b5a', 2.4); } }
  else if (p.kind === 'lave') { const g = min(1, (p.life - p.t) / 20, p.t / 6); c.translate(0, p.r - 4); for (const [q, cl] of [[1.15, INK], [1, '#e5341a'], [.7, '#ff8a1f'], [.38, '#ffe07a']]) { circ(0, 0, 44 * q * g, 11 * q * g); c.fillStyle = cl; c.fill(); } for (let i = 0; i < 3; i++) { const k = (t * 1.4 + i * 17) % 46; c.globalAlpha = g * (1 - k / 46); circ(-24 + i * 24, -k, 6 - k * .08); c.fillStyle = '#ff8a1f'; c.fill(); } }
  else if (p.kind === 'bulle') { const r = p.r * (1 + sin(t * .2) * .05); c.globalAlpha = .4; circ(0, 0, r); c.fillStyle = '#ff9ccb'; c.fill(); c.globalAlpha = 1; c.beginPath(); c.arc(0, 0, r, 0, 7); c.lineWidth = 4.5; c.strokeStyle = '#fff'; c.stroke(); circ(-r * .35, -r * .4, r * .22, r * .14, -.7); c.fillStyle = '#fff'; c.fill(); }
  else if (p.kind === 'aileron') { c.scale(p.face, 1); path([-34, 20, -22, -18, 16, -34, 6, -8, 22, 20]); fill('#5f9fb5'); path([-16, 14, -10, -10, 8, -24, 0, -4, 4, 14]); fill('#8fc6d8', 0); for (let i = 0; i < 4; i++) { circ(-30 - i * 13, 14 - abs(sin(t * .5 + i)) * 10, 7 - i); c.fillStyle = '#e6fbff'; c.fill(); } }
  else if (p.kind === 'corbeau') { c.scale(p.vx < 0 ? -1 : 1, 1); c.rotate(clampA(Math.atan2(p.vy, abs(p.vx)))); const b = sin(t * .7) * 14; path([-22, 0, -4, -12, 18, -4, 22, 2, 0, 10, -22, 0]); fill('#2a2036', 3); path([-6, -4, -20, -20 - b, -30, -12 - b, -14, 2, 4, 2]); fill('#4c3785', 3); poly([18, -4, 31, 1, 19, 4]); fill('#ffe07a', 2.4); circ(13, -3, 2.4); fill('#ffe07a', 0); }
  else if (p.kind === 'rouage') { c.rotate(p.t * .16 * p.face); c.beginPath(); for (let i = 0; i < 20; i++) { const q = i * PI / 10, r = i % 2 ? 26 : 36; c.lineTo(cos(q - .1) * r, sin(q - .1) * r); c.lineTo(cos(q + .1) * r, sin(q + .1) * r); } c.closePath(); fill('#c4d3d8'); circ(0, 0, 17); fill('#8fa3ad', 0); circ(0, 0, 8); fill('#e2572b', 3); }
  else if (p.kind === 'boulon') { c.rotate(p.t * .5); poly([-14, 0, -7, -12, 7, -12, 14, 0, 7, 12, -7, 12]); fill('#ffe45c', 3.4); circ(0, 0, 5); fill('#8a6a1f', 0); }
  else if (p.kind === 'boule') { const r = p.r * (p.arm && p.t < p.arm ? .4 + p.t / p.arm * .6 : 1) * (1 + sin(t * .3) * .05); c.globalAlpha = .4; circ(0, 0, r * 1.35); c.fillStyle = fx; c.fill(); c.globalAlpha = 1; circ(0, 0, r); fill(p.own.ch.col, 3.5); circ(0, 0, r * .66); fill(fx, 0); circ(-r * .22, -r * .26, r * .28); fill('#fff', 0); for (const z of [0, 2]) { c.beginPath(); c.arc(0, 0, r * .84, t * .2 + z, t * .2 + z + 1.2); c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke(); } }
  else if (p.kind === 'shell') { c.rotate(t * .25); circ(0, 0, 16); fill('#3b3350'); circ(-5, -5, 5); fill('#8a7fb0', 0); poly([-16, -4, 16, -4, 16, 3, -16, 3]); fill('#ffd23f', 0); }
  else if (p.kind === 'mine') { const on = p.t > p.arm && (t >> 3) % 2; path([-20, 19, -20, 0, 0, -2, 20, 0, 20, 19, 0, 20, -20, 19]); fill('#d98b4a'); circ(0, -1, 7); fill(on ? '#ff3d5a' : '#6a2230', 3); }
  else if (p.kind === 'decoy') { if (p.t < p.arm) { const g = { ...p.own, x: 0, y: 42, st: 'free', a: null, gr: 1, vx: 0, vy: 0, ps: null, rb: null, inv: 0, charge: 0, land: 0 }; c.globalAlpha = .75; G.fighter(c, g, { shake: p.t > 14 }); c = ctx; } }
  c.restore();
};
}
