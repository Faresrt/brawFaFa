// Décors. Chaque arène a : sky (peint une fois), back (géants animés), mid (peint une fois), live (éléments dans l'arène) et plat (les blocs).
{
const { sin, cos, min, max, PI } = Math, W = 1600, H = 1100, TAU = PI * 2;
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
const grad = (c, y0, y1, ...s) => { const g = c.createLinearGradient(0, y0, 0, y1); s.forEach((v, i) => g.addColorStop(i / (s.length - 1), v)); return g; };
const glow = (c, x, y, r, col, a = 1) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, col.slice(0, 7) + '00'); c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; };
const blob = (c, x, y, r, ry, a = 0) => { c.beginPath(); c.ellipse(x, y, r, ry ?? r, a, 0, TAU); c.fill(); };
const poly = (c, p) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); };
const q = (c, p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) c.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); c.closePath(); c.fill(); };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * min(1, max(0, t))).toString(16).padStart(2, '0')).join(''); };
function cloud(c, x, y, s, a, b) { for (const [col, d] of [[b, 11], [a, 0]]) { c.fillStyle = col; for (const [u, v, r] of [[-78, 8, 32], [-34, -14, 48], [22, -26, 58], [76, 0, 40]]) blob(c, x + u * s, y + (v + d) * s, r * s); c.beginPath(); c.roundRect(x - 118 * s, y + (4 + d) * s, 242 * s, 34 * s, 17 * s); c.fill(); } }
// Mer de nuages : rangées de volutes, de plus en plus claires vers l'avant.
function sea(c, y, a, b, n = 3, seed = 3) { const r = rnd(seed); for (let k = 0; k < n; k++) { const col = mix(a, b, n > 1 ? k / (n - 1) : 1); for (const [cl, d] of [[mix(col, '#ffffff', .35), 0], [col, 14]]) { const z = rnd(seed + k * 9); c.fillStyle = cl; for (let x = -60; x < W + 90; x += 74) blob(c, x + z() * 40, y + k * 74 + d + z() * 34, 62 + z() * 40, 50 + z() * 30); c.fillRect(0, y + k * 74 + 30, W, H); } } }
// Roche à facettes éclairée par la gauche. prof(u) donne la profondeur de 0 à 1.
function rock(c, x, y, w, h, [li, mi, da], seed, o = {}) {
  const r = rnd(seed), n = max(4, Math.round(w / (o.f || 52))), m = 4, V = [], prof = o.prof || (u => .24 + .76 * sin(PI * min(.97, max(.03, u))) ** .75);
  for (let i = 0; i <= n; i++) { const u = i / n, d = h * prof(u) * (.78 + r() * .36), col = []; for (let j = 0; j <= m; j++) col.push([x - w / 2 + u * w + (j && i && i < n ? (r() - .5) * w / n * .8 : 0) + (u < .5 ? 1 : -1) * j * (i === 0 || i === n ? w * .012 : 0), y + d * (j / m) ** .85]); V.push(col); }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) for (const T of [[V[i][j], V[i + 1][j], V[i][j + 1]], [V[i + 1][j], V[i + 1][j + 1], V[i][j + 1]]]) { const s = i / n * .75 + j / m * .5 + (r() - .5) * .5; c.fillStyle = c.strokeStyle = s < .5 ? mix(li, mi, s * 2) : mix(mi, da, (s - .5) * 1.7); c.lineWidth = 1.2; c.beginPath(); T.forEach(p => c.lineTo(...p)); c.closePath(); c.fill(); c.stroke(); }
  return V;
}
function lawn(c, x, y, w, a, b, hi) { c.fillStyle = b; c.beginPath(); c.moveTo(x - w / 2 - 8, y + 12); const r = rnd(w | 0); for (let u = -w / 2 - 8; u < w / 2; u += 26) c.quadraticCurveTo(x + u + 13, y + 30 + r() * 26, x + u + 26, y + 12); c.lineTo(x + w / 2 + 8, y); c.lineTo(x - w / 2 - 8, y); c.fill(); c.fillStyle = a; c.beginPath(); c.roundRect(x - w / 2 - 14, y - 2, w + 28, 22, 11); c.fill(); c.fillStyle = hi; c.beginPath(); c.roundRect(x - w / 2 - 6, y, w + 12, 6, 3); c.fill(); }
const fall = (c, x, y, w, h, a = '#e9fffb') => { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, a); g.addColorStop(.7, a + 'aa'); g.addColorStop(1, a + '00'); c.fillStyle = g; c.fillRect(x, y, w, h); c.fillStyle = 'rgba(90,200,210,.5)'; c.fillRect(x + w * .3, y + 6, w * .14, h * .6); c.fillRect(x + w * .65, y + 2, w * .1, h * .45); };
const star = (c, x, y, r) => { c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, z = i % 2 ? r * .26 : r; c.lineTo(x + cos(a) * z, y + sin(a) * z); } c.fill(); };

const TH = {
  // ---------------------------------------------------------------- Cerfs-volants
  kites: {
    bu: { r: ['#ffa07a', '#e8604c', '#8f3348'], l: ['#ffd23f', '#e08f1c', '#fff3ad'], deco: (g, at) => { mill(g, ...at(.62), .95); mill(g, ...at(.8), .7); } },
    soft: ['#fff1d6', '#e0a25a'],
    sky(c) {
      c.fillStyle = grad(c, 0, H, '#0b8fa6', '#3fc6c6', '#bdf0dc', '#fff3cf'); c.fillRect(0, 0, W, H);
      c.save(); c.translate(1000, 380); c.fillStyle = 'rgba(255,250,214,.16)'; for (let i = 0; i < 18; i++) { c.rotate(TAU / 18); poly(c, [0, 0, 1500, -130, 1500, 130]); } c.restore();
      glow(c, 1000, 380, 460, '#fff6c8', .9); c.fillStyle = '#fffbe4'; blob(c, 1000, 380, 128);
      cloud(c, 250, 250, 1.6, '#a9e9dd', '#7fd6cf'); cloud(c, 1420, 180, 1.9, '#a9e9dd', '#7fd6cf');
      for (const [x, y, w] of [[330, 470, 210], [690, 560, 150], [1330, 500, 260]]) { rock(c, x, y, w, w * .75, ['#8fd8c8', '#58b9b6', '#3b9aa3'], w); lawn(c, x, y, w, '#c9efc0', '#8fd6b4', '#f2ffe0'); fall(c, x + w * .16, y + 6, 14, 330); }
    },
    back(c, t) { dragon(c, i => { const u = (t + 1050) * 1.5 - i * 40, X = (u % 3000 + 3000) % 3000 - 700; return [X, 330 + sin(u * .0052) * 150 + sin(u * .013 + t * .01) * 34]; }, 30, t); },
    mid(c) {
      for (const [x, y, w, s] of [[150, 660, 420, 4], [1470, 600, 430, 8]]) { rock(c, x, y, w, 330, ['#ff9a72', '#e2594f', '#8f3348'], s); lawn(c, x, y, w, '#ffd23f', '#e08f1c', '#fff0a0'); fall(c, x + (x < 800 ? 120 : -150), y + 8, 30, 420); }
      for (const [x, y, s] of [[60, 662, 1.2], [210, 662, .9], [1400, 602, 1.3], [1540, 602, .9]]) mill(c, x, y, s); sea(c, 880, '#bfeee4', '#ffffff', 3);
    },
    live(c, t) { for (let i = 0; i < 4; i++) kite(c, -640 + i * 430 + sin(t * .008 + i) * 40, -400 + (i % 2) * 130 + sin(t * .017 + i * 2) * 22, ['#ff5a4e', '#ffd23f', '#fff', '#ff8fb0'][i], t + i * 40); for (let i = 0; i < 14; i++) { const x = (i * 211 + t * (1.4 + i % 3 * .5)) % 2000 - 1000, y = -500 + (i * 97 + t * .5) % 760 + sin(t * .04 + i) * 20; c.fillStyle = i % 2 ? '#fff' : '#ffb3a0'; blob(c, x, y, 7, 3.4, sin(t * .05 + i)); } },
    plat(g, w, h) { rock(g, w / 2, 6, w, h * 2.1, ['#ffa07a', '#e8604c', '#8f3348'], 21); fall(g, 54, 8, 34, h * 2.2); fall(g, w - 120, 8, 24, h * 1.8); lawn(g, w / 2, 0, w, '#ffd23f', '#e08f1c', '#fff3ad'); },
  },
  // ---------------------------------------------------------------- Baleine volante
  baleine: {
    bu: { r: ['#ffd9a8', '#d98f80', '#7d4668'], l: ['#8edb9a', '#3f9f86', '#dcffd0'], deco: (g, at) => { for (const [u, s] of [[.3, .8], [.42, 1.15], [.6, 1], [.72, .7]]) { const [x, y] = at(u); g.fillStyle = '#7d4668'; g.fillRect(x - 4 * s, y - 26 * s, 8 * s, 30 * s); g.fillStyle = '#2f8a78'; blob(g, x, y - 44 * s, 25 * s, 27 * s); g.fillStyle = '#6fcf97'; blob(g, x - 6 * s, y - 50 * s, 16 * s, 17 * s); } } },
    soft: ['#fff7ea', '#d98aa0'], m: 330, up: 90,
    sky(c) {
      c.fillStyle = grad(c, 0, H, '#2f5f9e', '#7f8fc4', '#f7a8a4', '#ffd9a0', '#fff1c9'); c.fillRect(0, 0, W, H); glow(c, 520, 620, 620, '#fff0b8', .95); c.fillStyle = '#fffbe0'; blob(c, 520, 620, 104);
      const r = rnd(4); c.fillStyle = '#ffffff'; for (let i = 0; i < 40; i++) star(c, r() * W, r() * 260, 2 + r() * 5);
      c.strokeStyle = 'rgba(255,240,220,.5)'; c.lineCap = 'round'; for (let i = 0; i < 9; i++) { c.lineWidth = 5 + i % 3 * 5; const y = 230 + i * 38, x = r() * 1100; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 240, y - 22, x + 440 + r() * 200, y + 6); c.stroke(); }
      cloud(c, 1240, 520, 2.6, '#ffc4b4', '#e893a4'); cloud(c, 1400, 610, 2.4, '#ffd9c0', '#f0a4a6'); cloud(c, 160, 730, 2.3, '#ffe0c4', '#f3b0a4');
    },
    back(c, t) { for (const [x0, y, s, v] of [[300, 330, .62, .5], [900, 240, .4, .36], [1500, 420, .86, .7]]) { const x = ((x0 + t * v) % 2200) - 300; c.save(); c.translate(x, y + sin(t * .015 + x0) * 18); c.scale(s, s); whale(c, t + x0, ['#5b6fae', '#7f93cb', '#dfe0f2']); c.restore(); } },
    mid(c) { cloud(c, 60, 700, 3.4, '#ffe6d2', '#f0a9ac'); cloud(c, 1560, 760, 3.6, '#ffe6d2', '#f0a9ac'); sea(c, 850, '#f9b8ae', '#fff3e2', 4, 7); },
    live(c, t) { for (let i = 0; i < 9; i++) { const x = (i * 247 + t * 2.2) % 2300 - 1150, y = -470 + (i * 131) % 420 + sin(t * .02 + i) * 24, k = sin(t * .22 + i) * 11; c.strokeStyle = '#fff'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 17, y - k); c.quadraticCurveTo(x - 6, y - 7, x, y); c.quadraticCurveTo(x + 6, y - 7, x + 17, y - k); c.stroke(); } const j = t % 260; if (j < 90) { c.globalAlpha = 1 - j / 90; c.fillStyle = '#f1fdff'; for (let i = 0; i < 9; i++) blob(c, 392 + (i - 4) * j * .5, -30 - Math.sin(min(1, j / 60) * 2.2) * 130 + Math.abs(i - 4) * 14, 15 - j * .1); c.globalAlpha = 1; } },
    fond(g, w, h) { // le corps de la baleine, derrière les dalles
      g.save(); g.translate(w / 2, 150); g.scale(1.12, 1.12); g.strokeStyle = '#1c1430'; g.lineJoin = 'round'; const L = w / 2;
      g.fillStyle = grad(g, -110, 240, '#4f83c4', '#2d5796', '#1d3a70'); const body = () => { g.beginPath(); g.moveTo(-L - 90, -34); g.quadraticCurveTo(-L - 20, -104, -L + 60, -104); g.lineTo(L - 40, -104); g.quadraticCurveTo(L + 200, -100, L + 246, 24); g.quadraticCurveTo(L + 250, 108, L + 80, 130); g.quadraticCurveTo(40, 236, -L + 40, 104); g.quadraticCurveTo(-L - 60, 50, -L - 90, -34); g.closePath(); };
      g.fillStyle = '#2d5796'; q(g, [-L - 60, -20, -L - 150, -30, -L - 190, -90, -L - 230, -140, -L - 310, -150, -L - 280, -92, -L - 236, -70, -L - 290, -40, -L - 300, 16, -L - 220, 10, -L - 186, -32, -L - 130, 40, -L - 40, 60]);
      g.fillStyle = grad(g, -110, 240, '#5f97d6', '#2d5796', '#1d3a70'); body(); g.fill(); g.save(); body(); g.clip(); g.fillStyle = '#dce8f7'; q(g, [L + 270, 20, L + 160, 74, L + 20, 66, -40, 128, -L + 30, 70, 0, 280, L + 270, 230, L + 300, 90, L + 270, 20]); g.strokeStyle = '#9db9dc'; g.lineWidth = 5; for (let i = 0; i < 10; i++) { g.beginPath(); g.moveTo(L + 240 - i * 12, 34 + i * 13); g.quadraticCurveTo(L - 60, 90 + i * 12, -200, 118 + i * 11); g.stroke(); } g.fillStyle = 'rgba(255,255,255,.16)'; const r = rnd(8); for (let i = 0; i < 34; i++) blob(g, -L + r() * w * 1.1, -70 + r() * 100, 4 + r() * 13); g.restore();
      g.fillStyle = '#1c1430'; blob(g, L + 128, -6, 17, 20); g.fillStyle = '#fff'; blob(g, L + 133, -14, 6); g.strokeStyle = '#1c1430'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(L + 236, 44); g.quadraticCurveTo(L + 170, 66, L + 96, 40); g.stroke();
      g.fillStyle = '#24498a'; q(g, [L - 40, 76, L - 50, 190, L - 190, 236, L - 150, 150, L - 130, 84]); g.restore();
    },
    plat(g, w, h) {
      rock(g, w / 2, 6, w, h * 1.1, ['#ffd9a8', '#d98f80', '#7d4668'], 27, { prof: u => .5 + .5 * sin(PI * u) });
      for (const [x, s, col] of [[34, 1, '#ff7a5e'], [84, .75, '#ffd23f'], [w - 70, .9, '#3fc6c6']]) { g.save(); g.translate(x, 0); g.scale(s, s); g.fillStyle = '#fff1d6'; g.fillRect(-17, -44, 34, 46); g.fillStyle = '#dcb99a'; g.fillRect(5, -44, 12, 46); g.fillStyle = col; poly(g, [-25, -42, 0, -76, 25, -42]); g.fillStyle = '#2d5796'; g.fillRect(-9, -30, 10, 13); g.restore(); }
      lawn(g, w / 2, 0, w, '#8edb9a', '#3f9f86', '#dcffd0');
    },
  },
  // ---------------------------------------------------------------- Titan de lave
  forge: {
    bu: { r: ['#8f5560', '#4f2540', '#210c1e'], l: ['#c98a7a', '#6d3b52', '#ffd9b0'], deco: (g, at) => { g.lineCap = g.lineJoin = 'round'; for (const u of [.28, .5, .72]) { const [x, y] = at(u); for (const [w, col] of [[10, '#e5341a'], [4, '#ffd257']]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.moveTo(x, y + 14); g.lineTo(x - 12, y + 36); g.lineTo(x + 8, y + 58); g.stroke(); } } } },
    soft: ['#a56a62', '#5b2c40'],
    sky(c) { c.fillStyle = grad(c, 0, H, '#2a0a1e', '#7a1430', '#d63a24', '#ff9a2e'); c.fillRect(0, 0, W, H); glow(c, 800, 760, 800, '#ffb03a', .8); for (const [x, y, s, a] of [[180, 160, 2.8, 0], [620, 90, 3.2, 1], [1120, 130, 3.4, 0], [1500, 230, 2.6, 1]]) cloud(c, x, y, s, a ? '#5a1430' : '#6d1a34', '#3a0c24'); c.fillStyle = '#5e1530'; for (const [x, w, h] of [[80, 420, 430], [420, 320, 290], [1230, 360, 330], [1560, 460, 480]]) poly(c, [x - w / 2, 900, x - 40, 900 - h, x + 44, 900 - h + 14, x + w / 2, 900]); c.fillStyle = '#ffb03a'; for (const [x, h] of [[80, 430], [1560, 480]]) blob(c, x + 2, 903 - h, 42, 8); },
    back(c, t) { // le titan émerge et respire
      const b = sin(t * .018) * 14, p = .7 + sin(t * .05) * .3; c.save(); c.translate(800, 330 + b);
      c.fillStyle = '#2b0d20'; q(c, [-560, 700, -640, 330, -430, 210, -250, 130, -130, 150, -110, 60, -130, -40, -90, -190, 0, -196, 96, -190, 130, -40, 116, 60, 130, 150, 260, 130, 430, 210, 640, 330, 560, 700]); c.fillStyle = '#451527'; q(c, [-560, 700, -600, 340, -420, 226, -260, 150, -130, 176, -60, 330, -120, 700]); q(c, [-118, -30, -84, -178, 0, -184, -40, -90, -34, 40, -90, 60, -118, -30]);
      c.fillStyle = '#2b0d20'; poly(c, [-100, -130, -206, -250, -150, -60]); poly(c, [100, -130, 206, -250, 150, -60]); poly(c, [-40, -186, -20, -270, 6, -190]); poly(c, [14, -186, 50, -252, 60, -176]);
      c.globalCompositeOperation = 'lighter'; glow(c, -48, -58, 90, '#ff7a1f', p); glow(c, 48, -58, 90, '#ff7a1f', p); glow(c, 0, 330, 330, '#ff5a14', p * .7); c.globalCompositeOperation = 'source-over';
      c.fillStyle = '#ffe9a0'; poly(c, [-84, -78, -20, -50, -30, -38, -74, -48]); poly(c, [84, -78, 20, -50, 30, -38, 74, -48]); c.fillStyle = '#ff9a2e'; poly(c, [-62, 24, -40, 10, -24, 26, 0, 10, 24, 26, 40, 10, 62, 24, 40, 60, 0, 48, -40, 60]);
      c.lineCap = c.lineJoin = 'round'; for (const [w, col] of [[15, '#e5341a'], [6, '#ffd257']]) { c.lineWidth = w; c.strokeStyle = col; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, 230); c.lineTo(s * 70, 280); c.lineTo(s * 100, 370); c.lineTo(s * 210, 420); c.lineTo(s * 240, 540); c.moveTo(s * 210, 420); c.lineTo(s * 340, 330); c.lineTo(s * 430, 350); c.moveTo(s * 100, 370); c.lineTo(s * 40, 470); c.lineTo(s * 70, 600); c.stroke(); } } c.fillStyle = '#fff0b0'; blob(c, 0, 230, 34 * (.85 + p * .2)); c.restore();
    },
    mid(c) { const r = rnd(5); c.fillStyle = grad(c, 860, H, '#ffcf52', '#ff7a1f', '#c21f14'); c.fillRect(0, 880, W, 300); for (let i = 0; i < 40; i++) { c.fillStyle = i % 3 ? 'rgba(255,240,170,.7)' : 'rgba(120,16,20,.55)'; blob(c, r() * W, 890 + r() * 200, 40 + r() * 90, 4 + r() * 6); } for (const [x0, d] of [[-10, 1], [W + 10, -1]]) for (let i = 5; i >= 0; i--) { const x = x0 + d * i * 74, h = 640 - i * 96 + r() * 60; for (const [z, col] of [[0, '#5a2038'], [.55, '#3a1228']]) { c.fillStyle = col; poly(c, [x - 46 + z * 92, H, x - 46 + z * 92, H - h + z * 24, x - 20 + z * 50, H - h - 18 + z * 30, x + 46, H - h + 18, x + 46, H]); } if (i % 2) { c.fillStyle = '#ff7a1f'; c.fillRect(x - 8, H - h + 90, 7, h); } } },
    live(c, t) { for (let i = 0; i < 30; i++) { const x = -900 + (i * 397 % 1800) + sin(t * .02 + i) * 30, y = 560 - (t * (1 + i % 3 * .6) + i * 151) % 1250; c.fillStyle = i % 3 ? '#ffc04a' : '#fff0b0'; blob(c, x, y, 2.5 + i % 3 * 1.5); } },
    plat(g, w, h) { rock(g, w / 2, 4, w, h * 1.9, ['#8f5560', '#4f2540', '#210c1e'], 33, { f: 46, prof: u => .55 + .45 * sin(PI * u) }); const r = rnd(12); g.lineCap = g.lineJoin = 'round'; for (let i = 0; i < 9; i++) { let x = 60 + i * (w - 120) / 8, y = 22; const P = [[x, y]]; while (y < h * (.6 + r() * .7)) { x += (r() - .5) * 60; y += 24 + r() * 30; P.push([x, y]); } for (const [lw, col] of [[11, '#e5341a'], [5, '#ffd257']]) { g.beginPath(); P.forEach(p => g.lineTo(...p)); g.lineWidth = lw; g.strokeStyle = col; g.stroke(); } } g.fillStyle = '#c98a7a'; g.beginPath(); g.roundRect(-12, -2, w + 24, 20, 6); g.fill(); g.fillStyle = '#6d3b52'; for (let x = -12; x < w; x += 64) g.fillRect(x + 58, -2, 5, 20); g.fillStyle = '#ffd9b0'; g.fillRect(-8, -1, w + 16, 5); },
  },
  // ---------------------------------------------------------------- Abysses
  abysses: {
    bu: { r: ['#5fd0c4', '#1c7f93', '#0b3a5c'], l: ['#ff8fa8', '#c23f78', '#ffe0dc'], deco: (g, at) => { coral(g, ...at(.36), .4, '#5ff0d0', '#159a94'); coral(g, ...at(.62), .55, '#ffd23f', '#d9803a'); } },
    soft: ['#ffd0c4', '#d0507c'],
    sky(c) { c.fillStyle = grad(c, 0, H, '#1fb0b4', '#0c6f8c', '#073a5e', '#04182f'); c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(220,255,240,.09)'; for (const [x, w, d] of [[240, 90, 260], [470, 60, 200], [760, 150, 60], [1040, 70, -90], [1260, 130, -240]]) poly(c, [x - w * .3, 0, x + w * .3, 0, x + w - d, H, x - w - d, H]); c.fillStyle = '#0a5a76'; for (const [x, h, w] of [[250, 460, 90], [400, 620, 110], [540, 400, 80], [1080, 520, 100], [1230, 690, 120], [1390, 470, 90]]) { c.fillRect(x - w / 2, H - h, w, h); poly(c, [x - w * .7, H - h, x, H - h - w, x + w * .7, H - h]); } const r = rnd(9); c.fillStyle = '#7ff5dc'; for (let i = 0; i < 46; i++) c.fillRect([250, 400, 540, 1080, 1230, 1390][i % 6] - 30 + r() * 52, H - 80 - r() * 420, 8, 13); },
    back(c, t) { // méduse géante
      const s = 1 + sin(t * .035) * .05, x = 800 + sin(t * .006) * 120, y = 330 + sin(t * .012) * 34; c.save(); c.translate(x, y); glow(c, 0, 0, 430, '#ff7ac0', .5); c.lineCap = 'round'; for (let i = 0; i < 11; i++) { const a = (i - 5) * 38; c.strokeStyle = i % 2 ? 'rgba(255,170,214,.75)' : 'rgba(150,250,235,.7)'; c.lineWidth = i % 2 ? 13 : 6; c.beginPath(); c.moveTo(a, 40); for (let k = 1; k < 7; k++) c.lineTo(a + sin(t * .03 + i + k * .8) * (10 + k * 6), 40 + k * (i % 2 ? 74 : 104)); c.stroke(); }
      c.scale(2 - s, s); c.fillStyle = grad(c, -210, 70, '#ffd6ec', '#f06aa8', '#8a2a86'); c.beginPath(); c.arc(0, 30, 236, PI, 0); for (let i = 0; i < 8; i++) c.quadraticCurveTo(236 - i * 59 - 29, 88, 236 - (i + 1) * 59, 30); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; q(c, [-180, -10, -160, -150, -20, -176, -110, -120, -140, -10, -160, 10, -180, -10]); c.fillStyle = '#9ffbe8'; for (const [a, b, r] of [[-60, -90, 20], [40, -130, 14], [90, -60, 24], [-10, -30, 16], [150, -20, 12]]) blob(c, a, b, r, r * .8); c.restore();
    },
    mid(c) { const r = rnd(17); c.fillStyle = '#052440'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, 860); for (let x = 0; x <= W; x += 80) c.quadraticCurveTo(x + 40, 850 + r() * 90, x + 80, 900 + r() * 50); c.lineTo(W, H); c.fill(); for (const [x, y, s, a, b] of [[120, 960, 1.5, '#ff6f91', '#b5306a'], [340, 1010, 1, '#ffb45a', '#d9603a'], [1290, 1010, 1.1, '#5ff0d0', '#159a94'], [1490, 960, 1.6, '#ff6f91', '#b5306a']]) coral(c, x, y, s, a, b); },
    live(c, t) { for (let i = 0; i < 18; i++) { const u = t * 2 + i * 34, x = u % 2600 - 1300, y = -330 + sin(u * .006) * 90 + (i * 53 % 110); c.fillStyle = i % 3 ? '#ffd23f' : '#fff'; c.save(); c.translate(x, y); q(c, [14, 0, 0, -9, -12, 0, 0, 9, 14, 0]); poly(c, [-9, 0, -21, -8 + sin(t * .4 + i) * 3, -21, 8]); c.restore(); } for (let i = 0; i < 20; i++) { c.strokeStyle = 'rgba(200,255,245,.7)'; c.lineWidth = 2.5; c.beginPath(); c.arc(-900 + (i * 331 % 1800) + sin(t * .03 + i) * 14, 560 - (t * (1 + i % 4 * .4) + i * 97) % 1200, 4 + i % 4 * 3, 0, 7); c.stroke(); } },
    plat(g, w, h, i) { rock(g, w / 2, 6, w, h * 2, ['#5fd0c4', '#1c7f93', '#0b3a5c'], 41 + i * 5); const r = rnd(6 + i); for (let k = 0; k < 6; k++) { const x = 40 + r() * (w - 80), y = 40 + r() * h * .7; g.fillStyle = k % 2 ? '#ff7ac0' : '#9ffbe8'; for (let j = 0; j < 4; j++) blob(g, x + r() * 40, y + r() * 30, 4 + r() * 7); } lawn(g, w / 2, 0, w, '#ff8fa8', '#c23f78', '#ffe0dc'); coral(g, i ? w - 26 : 30, 0, .42, '#ffd23f', '#d9803a'); },
  },
  // ---------------------------------------------------------------- Nuit des lanternes
  toits: {
    bu: { r: ['#e8604a', '#a8323e', '#5c1a30'], l: ['#ffd23f', '#5c1a30', '#fff1c0'], deco: (g, at) => { for (const u of [.12, .88]) { const [x, y] = at(u); g.fillStyle = '#1c1430'; g.fillRect(x - 3, y - 54, 6, 58); glow(g, x, y - 62, 40, '#ffa85a', .6); g.fillStyle = '#ff8a5b'; g.beginPath(); g.roundRect(x - 11, y - 78, 22, 30, 8); g.fill(); g.fillStyle = '#ffe9a0'; blob(g, x, y - 62, 6, 9); } } },
    soft: ['#e8604a', '#8a2b3c'],
    sky(c) { c.fillStyle = grad(c, 0, H, '#04222e', '#0b4a58', '#2b8a84', '#ffc58a'); c.fillRect(0, 0, W, H); const r = rnd(11); c.fillStyle = '#e4fff4'; for (let i = 0; i < 110; i++) i % 9 ? blob(c, r() * W, r() * 620, .8 + r() * 2) : star(c, r() * W, r() * 520, 5 + r() * 8); glow(c, 860, 360, 560, '#eaffd6', .5); c.fillStyle = '#fbffe6'; blob(c, 860, 360, 250); c.fillStyle = '#dcebc6'; for (const [x, y, a, b] of [[780, 280, 46, 38], [940, 440, 66, 50], [910, 230, 26, 20], [740, 430, 30, 24], [1010, 320, 20, 18]]) blob(c, x, y, a, b); c.fillStyle = '#0a4350'; let x = 0; while (x < W) { const w = 60 + r() * 80, h = 330 + r() * 190; c.fillRect(x, H - h, w, h); poly(c, [x - 14, H - h, x + w / 2, H - h - 46 - r() * 60, x + w + 14, H - h]); x += w; } },
    back(c, t) { // train céleste et feux d'artifice
      const X = t * 3.4 % 3400 - 900; for (let i = 0; i < 9; i++) { const x = X - i * 142, y = 470 + sin(x * .004) * 90, y2 = 470 + sin((x + 8) * .004) * 90; if (x > -200 && x < W + 200) { c.save(); c.translate(x, y); c.rotate(Math.atan2(y2 - y, 8)); wagon(c, i); c.restore(); } }
      for (let i = 0; i < 4; i++) { const T = (t + i * 47) % 190, x = [240, 1380, 520, 1180][i], y = [260, 220, 150, 380][i], u = T / 60; if (T > 60) continue; const r = 170 * (1 - (1 - u) ** 3); c.globalAlpha = 1 - u * u; c.lineCap = 'round'; for (let k = 0; k < 18; k++) { const a = k * TAU / 18; c.strokeStyle = [['#ff6f91', '#fff'], ['#ffd23f', '#ff8a5b'], ['#5ff0d0', '#fff'], ['#ff8a5b', '#ffd23f']][i][k % 2]; c.lineWidth = 6 * (1 - u) + 1; c.beginPath(); c.moveTo(x + cos(a) * r * .66, y + sin(a) * r * .66 + u * 20); c.lineTo(x + cos(a) * r, y + sin(a) * r + u * 30); c.stroke(); } c.globalAlpha = 1; }
    },
    mid(c) { const r = rnd(23); for (const x of [150, 1450]) { for (let k = 0; k < 4; k++) { const w = 250 - k * 44, y = 860 - k * 116; c.fillStyle = '#0a2c38'; c.fillRect(x - w * .34, y - 60, w * .68, 100); c.fillStyle = '#ffce72'; for (let j = -1; j < 2; j++) { c.beginPath(); c.roundRect(x + j * w * .2 - 9, y - 34, 18, 32, [9, 9, 0, 0]); c.fill(); } c.fillStyle = '#8f2f3e'; q(c, [x - w * .64, y - 48, x - w * .36, y - 66, x - w * .3, y - 100, x, y - 108, x + w * .3, y - 100, x + w * .36, y - 66, x + w * .64, y - 48, x, y - 64, x - w * .64, y - 48]); } c.fillStyle = '#ffd23f'; c.fillRect(x - 4, 380, 8, 50); } let x = -20; while (x < W) { const w = 110 + r() * 110, h = 110 + r() * 150, y = H - 60 - h; c.fillStyle = '#06242e'; c.fillRect(x, y, w, H); q(c, [x - 24, y + 6, x + 6, y - 10, x + 14, y - 52, x + w / 2, y - 60, x + w - 14, y - 52, x + w - 6, y - 10, x + w + 24, y + 6]); for (let a = x + 18; a < x + w - 24; a += 34) for (let b = y + 24; b < H; b += 46) if (r() < .5) { c.fillStyle = r() < .3 ? '#ff9a6b' : '#ffe08a'; c.beginPath(); c.roundRect(a, b, 15, 23, [7, 7, 0, 0]); c.fill(); } x += w + 8; } },
    live(c, t) { for (let i = 0; i < 9; i++) { const y = -60 - ((t * (.35 + i % 3 * .1) + i * 137) % 860), x = -720 + i * 180 + sin(t * .01 + i) * 34; glow(c, x, y, 62, '#ffa85a', .5); c.fillStyle = '#ff8a5b'; c.beginPath(); c.roundRect(x - 14, y - 20, 28, 38, 9); c.fill(); c.fillStyle = '#ffe9a0'; blob(c, x, y + 4, 8, 11); c.fillStyle = '#8f2f3e'; c.fillRect(x - 10, y - 22, 20, 4); c.fillRect(x - 10, y + 16, 20, 4); } },
    plat(g, w, h) {
      g.fillStyle = grad(g, 40, h * 2.1, '#f4e4bd', '#b58a78', '#3a4a55'); g.fillRect(18, 0, w - 36, h * 2.1); g.fillStyle = 'rgba(60,30,50,.28)'; g.fillRect(w * .72, 0, w * .28 - 18, h * 2.1); g.fillStyle = '#8f2f3e'; for (let x = 26; x < w - 20; x += 96) g.fillRect(x - 6, 40, 13, h * 2.1);
      for (let x = 56; x < w - 60; x += 96) { const on = (x / 96 | 0) % 3; g.fillStyle = '#1c1430'; g.beginPath(); g.roundRect(x - 5, 66, 50, 82, [25, 25, 4, 4]); g.fill(); g.fillStyle = on ? '#ffd873' : '#0f5f66'; g.beginPath(); g.roundRect(x, 71, 40, 72, [20, 20, 2, 2]); g.fill(); g.fillStyle = '#1c1430'; g.fillRect(x + 18, 71, 4, 72); g.fillRect(x, 104, 40, 4); }
      g.fillStyle = '#5c1a30'; q(g, [-44, 6, -10, 44, 24, 48, w / 2, 58, w - 24, 48, w + 10, 44, w + 44, 6, w / 2, 0, -44, 6]); for (let r = 0; r < 2; r++) for (let x = -14; x < w - 6; x += 30) { g.fillStyle = (x / 30 + r) & 1 ? '#e8604a' : '#c23b44'; g.beginPath(); g.roundRect(x + r * 14 - 4, r * 17, 30, 26, [0, 0, 14, 14]); g.fill(); g.strokeStyle = '#1c1430'; g.lineWidth = 3; g.stroke(); } g.fillStyle = '#ffd23f'; g.fillRect(-16, -2, w + 32, 7);
    },
  },
  // ---------------------------------------------------------------- Orbite
  orbite: {
    bu: { r: ['#8fc0d0', '#3f6b88', '#142643'], l: ['#d8f4ff', '#1c1430', '#ffffff'], deco: (g, at) => { gem(g, ...at(.22), .7, -.2); gem(g, ...at(.44), .9, .12); gem(g, ...at(.8), .6, .25); } },
    soft: ['#d8f4ff', '#4a7fa0'],
    sky(c) {
      c.fillStyle = grad(c, 0, H, '#070b1c', '#0d2036', '#123c4c'); c.fillRect(0, 0, W, H); const r = rnd(31); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const u = i / 25, x = 60 + u * 1480, y = 860 - u * 640 + sin(u * 9) * 60; glow(c, x, y, 170 + r() * 150, i % 3 === 0 ? '#ff6a5a' : i % 3 === 1 ? '#1fa8a0' : '#ffb06a', .2); } c.globalCompositeOperation = 'source-over'; c.fillStyle = '#fff'; for (let i = 0; i < 260; i++) i % 22 ? blob(c, r() * W, r() * H, .6 + r() * 1.7) : star(c, r() * W, r() * H, 6 + r() * 12);
      // géante annelée
      c.save(); c.translate(1090, 370); c.rotate(-.3); const ring = (a, b) => { for (const [k, w, col] of [[1.95, 26, '#ffd9a8'], [1.72, 34, '#e8916a'], [1.5, 14, '#fff1d6']]) { c.beginPath(); c.ellipse(0, 0, 250 * k, 250 * k * .24, 0, a, b); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } }; ring(PI, TAU); c.save(); c.beginPath(); c.arc(0, 0, 250, 0, 7); c.clip(); c.fillStyle = grad(c, -250, 250, '#ffe3b8', '#ff9a72', '#d9526a', '#ff9a72', '#ffcf9a'); c.fillRect(-250, -250, 500, 500); for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? 'rgba(255,241,214,.35)' : 'rgba(150,40,80,.28)'; blob(c, sin(i) * 60, -220 + i * 40, 290, 8 + r() * 14); } c.fillStyle = '#c23b5a'; blob(c, -70, 60, 56, 26); c.fillStyle = 'rgba(7,11,28,.62)'; c.beginPath(); c.arc(0, 0, 420, 0, 7); c.arc(-96, -60, 292, 0, 7, true); c.fill(); c.restore(); ring(0, PI); c.restore();
    },
    back(c, t) { // lune éclatée et comète
      c.save(); c.translate(360, 330); glow(c, 0, 0, 230, '#7ff5ff', .5 + sin(t * .04) * .15); for (let i = 0; i < 9; i++) { const a = i * .7 + t * .0012, d = 74 + (i % 3) * 36 + sin(t * .015 + i) * 7, s = 1 - (i % 4) * .18; c.save(); c.translate(cos(a) * d, sin(a) * d); c.rotate(a + t * .002 * (i % 2 ? 1 : -1)); c.scale(s, s); c.fillStyle = '#8fb6c4'; poly(c, [-46, -20, -8, -48, 42, -26, 50, 20, 6, 46, -40, 26]); c.fillStyle = '#4d7388'; poly(c, [42, -26, 50, 20, 6, 46, 10, 0]); c.fillStyle = '#d6edf2'; poly(c, [-46, -20, -8, -48, 10, 0, -24, -2]); c.restore(); } c.fillStyle = '#d9feff'; blob(c, 0, 0, 34); c.restore();
      const k = t % 420, x = 1700 - k * 9, y = 60 + k * 3.4; if (x > -500) { c.fillStyle = 'rgba(159,251,232,.5)'; poly(c, [x, y - 14, x + 460, y - 176, x, y + 14]); c.fillStyle = '#fff'; blob(c, x, y, 16); }
    },
    mid(c) { for (const [x, y, w, s] of [[80, 800, 360, 3], [1520, 860, 420, 6], [420, 1010, 200, 9], [1180, 1040, 240, 12]]) { rock(c, x, y, w, w * .7, ['#5a86a0', '#2b4a68', '#101f38'], s, { f: 44 }); rock(c, x, y + 4, w, -w * .32, ['#7fb0c4', '#3a6480', '#1a2f4c'], s + 1, { f: 44 }); for (let i = 0; i < 3; i++) gem(c, x - w * .25 + i * w * .22, y - w * .2, .8 + i % 2 * .5, (i - 1) * .3); } },
    live(c, t) { for (let i = 0; i < 12; i++) { const x = (i * 263 + t * (.5 + i % 3 * .3)) % 2200 - 1100, y = -480 + (i * 149) % 900 + sin(t * .01 + i) * 20; c.save(); c.translate(x, y); c.rotate(t * .01 * (i % 2 ? 1 : -1) + i); const s = 5 + i % 4 * 5; c.fillStyle = '#6d98ae'; poly(c, [-s, -s * .4, 0, -s, s, -s * .2, s * .6, s, -s * .7, s * .7]); c.restore(); } },
    plat(g, w, h) { for (let i = 0; i < 8; i++) gem(g, 60 + i * (w - 120) / 7, h * (.75 + sin(i / 7 * PI) * .75), 1 + i % 3 * .4, PI + (i - 3.5) * -.1); rock(g, w / 2, 6, w, h * 1.8, ['#8fc0d0', '#3f6b88', '#142643'], 55); g.fillStyle = '#1c1430'; g.beginPath(); g.roundRect(-14, -4, w + 28, 28, 9); g.fill(); g.fillStyle = '#d8f4ff'; g.beginPath(); g.roundRect(-10, -1, w + 20, 20, 6); g.fill(); g.fillStyle = '#7fb4c8'; g.fillRect(-8, 12, w + 16, 7); g.fillStyle = '#5ff0e0'; for (let x = 20; x < w - 20; x += 70) g.fillRect(x, 4, 34, 5); },
  },
};
function dragon(c, P, N, t) {
  for (let i = N; i > 0; i--) { const [x, y] = P(i), [a, b] = P(i - 1); if (Math.abs(a - x) > 300) continue; const r = 46 * (1 - i / N * .72), an = Math.atan2(b - y, a - x); c.save(); c.translate(x, y); c.rotate(an); c.fillStyle = '#1c1430'; blob(c, 0, 0, r + 5); c.fillStyle = i % 2 ? '#ff5a4e' : '#ff7a5e'; blob(c, 0, 0, r); c.fillStyle = '#ffd23f'; poly(c, [-r * .5, -r * .8, 0, -r * 1.7, r * .5, -r * .8]); c.fillStyle = '#fff1d6'; blob(c, 0, r * .5, r * .74, r * .36); if (i % 6 === 3) { c.fillStyle = '#ffd23f'; const k = sin(t * .09 + i) * 18; q(c, [-10, r * .6, -50, r * 1.5 + k, -76, r * 2.2 + k, -20, r * 1.9, 16, r * .7]); } c.restore(); }
  const [x, y] = P(0), [a, b] = P(1); if (Math.abs(a - x) > 300) return; c.save(); c.translate(x, y); c.rotate(Math.atan2(y - b, x - a)); c.fillStyle = '#ffd23f'; for (let i = 0; i < 6; i++) { c.save(); c.rotate(2.2 + i * .36); q(c, [0, -14, 60, -30 + sin(t * .1 + i) * 9, 104, sin(t * .1 + i) * 14, 56, 16, 0, 14]); c.restore(); }
  c.fillStyle = '#1c1430'; blob(c, 14, 0, 64, 55); c.fillStyle = '#ff5a4e'; blob(c, 14, 0, 58, 49); blob(c, 66, 14, 38, 27); c.fillStyle = '#fff1d6'; blob(c, 60, 27, 34, 13); c.fillStyle = '#fff'; blob(c, 34, -18, 16, 18); c.fillStyle = '#1c1430'; blob(c, 40, -16, 7, 10); blob(c, 92, 4, 4); c.fillStyle = '#ffd23f'; poly(c, [4, -44, -34, -108, 26, -48]); poly(c, [30, -44, 14, -104, 48, -40]); c.strokeStyle = '#ffd23f'; c.lineWidth = 6; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(84, 16); c.quadraticCurveTo(120, 30 + s * 30, 70 + sin(t * .07) * 18, 70 + s * 34); c.stroke(); } c.restore();
}
function wagon(c, i) { c.fillStyle = '#1c1430'; c.beginPath(); c.roundRect(-68, -36, 136, 58, i ? 9 : [9, 42, 12, 9]); c.fill(); c.fillStyle = '#c23b44'; c.beginPath(); c.roundRect(-64, -32, 128, 24, 6); c.fill(); c.fillStyle = '#ffe08a'; for (let k = 0; k < 4; k++) c.fillRect(-54 + k * 28, -4, 19, 15); c.fillStyle = '#ffd23f'; c.fillRect(-68, 16, 136, 4); if (!i) glow(c, 80, 4, 150, '#fff3b0', .8); }
G.dragonMonde = (c, x, y, d, t) => { c.save(); c.translate(x, y); c.scale(d * 1.7, 1.7); dragon(c, i => [-i * 42, sin(i * .5 - t * .22) * (6 + i * 1.6)], 24, t); c.restore(); };
G.trainMonde = (c, x, y, d) => { c.save(); c.translate(x, y); c.scale(d * 1.55, 1.55); for (let i = 7; i >= 0; i--) { c.save(); c.translate(-i * 142, 0); wagon(c, i); c.restore(); } c.restore(); };
function gem(c, x, y, s, a) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.fillStyle = '#5ff0e0'; poly(c, [-15, 0, -12, -56, 0, -82, 13, -54, 15, 0]); c.fillStyle = '#d9fffa'; poly(c, [-15, 0, -12, -56, 0, -82, -2, 0]); c.fillStyle = '#1b9aa4'; poly(c, [5, 0, 5, -58, 0, -82, 13, -54, 15, 0]); c.restore(); }
function coral(c, x, y, s, a, b) { c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = c.lineJoin = 'round'; for (const [w, col, d] of [[30, b, 5], [21, a, 0]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (const p of [[0, 60, 0, -120], [0, -10, -56, -60, -60, -140], [0, -30, 52, -76, 60, -170], [-50, -66, -96, -90, -100, -130], [44, -84, 96, -96, 108, -140]]) { c.moveTo(p[0] + d, p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i] + d, p[i + 1]); } c.stroke(); } c.restore(); }
function whale(c, t, [a, b, w]) { const k = sin(t * .04) * 22; c.fillStyle = a; q(c, [-150, 0, -230, -14, -260, k - 20, -300, k - 70, -350, k - 70, -310, k - 10, -300, k, -330, k + 34, -340, k + 60, -270, k + 44, -240, k + 12, -190, 30, -130, 26]); c.fillStyle = b; q(c, [-190, 4, -110, -84, 30, -86, 170, -82, 190, 4, 190, 50, 90, 62, -70, 76, -190, 4]); c.fillStyle = w; q(c, [190, 8, 188, 50, 90, 62, -40, 74, -130, 34, 40, 40, 190, 8]); c.fillStyle = a; q(c, [40, 36, 30, 90, -50, 104 - k, -20, 66, -20, 38]); c.fillStyle = '#1c1430'; blob(c, 134, -6, 7); }
function mill(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#fff1d6'; poly(c, [-18, 0, -10, -78, 10, -78, 18, 0]); c.fillStyle = '#d9b08a'; poly(c, [4, 0, 3, -78, 10, -78, 18, 0]); c.fillStyle = '#ff5a4e'; poly(c, [-16, -76, 0, -100, 16, -76]); c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { c.save(); c.translate(0, -76); c.rotate(i * PI / 2 + x); c.fillRect(-2, -56, 4, 56); c.fillStyle = '#ffd23f'; c.fillRect(2, -54, 13, 40); c.fillStyle = '#fff'; c.restore(); } c.restore(); }
function kite(c, x, y, col, t) { c.save(); c.translate(x, y); c.rotate(sin(t * .02) * .3); c.beginPath(); c.moveTo(0, 44); for (let i = 1; i < 7; i++) c.lineTo(sin(t * .06 + i) * 9, 44 + i * 13); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); c.fillStyle = col; poly(c, [0, -40, 28, -6, 0, 46, -28, -6]); c.fillStyle = 'rgba(28,20,48,.16)'; poly(c, [0, -40, 28, -6, 0, 46]); c.restore(); }

const Q = 1.5;
// Une butte : la roche à facettes sous une ligne de relief, puis l'herbe (ou les tuiles, la croûte…) le long de la pente.
function butte(b, T, k) {
  const M = 40, UP = 120, hx = b.x - b.w / 2, H0 = b.base - b.y, c = cv((b.w + M * 2) * Q, (H0 + UP + 20) * Q), g = c.getContext('2d'), P = b.pts.map(([x, y]) => [x - hx, y - b.y]), r = rnd(71 + k * 13), [li, mi, da] = T.bu.r, [a, d, hi] = T.bu.l;
  g.scale(Q, Q); g.translate(M, UP); const at = u => [u * b.w, G.solY(b, hx + u * b.w) - b.y], trace = (dy = 0) => { g.beginPath(); P.forEach(([x, y]) => g.lineTo(x, y + dy)); };
  T.bu.deco(g, at, 1); g.save(); trace(); g.lineTo(b.w, H0 + 8); g.lineTo(0, H0 + 8); g.closePath(); g.clip(); g.fillStyle = mi; g.fillRect(0, 0, b.w, H0 + 10);
  const n = max(4, Math.round(b.w / 46)), V = Array.from({ length: n + 1 }, (_, i) => { const [x, y] = at(i / n); return [0, .45, 1.05].map((q, j) => [x + (j ? (r() - .5) * 26 : 0), y + (H0 - y + 8) * q]); });
  for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) for (const t of [[V[i][j], V[i + 1][j], V[i][j + 1]], [V[i + 1][j], V[i + 1][j + 1], V[i][j + 1]]]) { const s = i / n * .6 + j * .3 + (r() - .5) * .4; g.fillStyle = g.strokeStyle = s < .5 ? mix(li, mi, s * 2) : mix(mi, da, s * 1.1 - .55); g.lineWidth = 1; poly(g, t.flat()); g.stroke(); }
  g.restore(); g.lineJoin = g.lineCap = 'round'; for (const [w, dy, col] of [[22, 9, d], [14, 5, a], [4, 0, hi]]) { trace(dy); g.lineWidth = w; g.strokeStyle = col; g.stroke(); }
  if (T === TH.forge) T.bu.deco(g, at);
  return { c, x: hx - M, y: b.y - UP };
}
function plat(p, T, i, o, pose) {
  const m = o ? 380 : p.s ? 60 : 24, up = o ? 20 : p.s ? T.up || 60 : 12, w = p.w, c = cv((w + m * 2) * Q, ((o ? 440 : p.s ? p.h * 2.35 : 60) + up) * Q), g = c.getContext('2d'); g.scale(Q, Q); g.translate(m, up);
  if (p.s && pose && !o) { // bloc posé sur un autre : une falaise droite, coupée au niveau du sol
    g.save(); g.beginPath(); g.rect(-m, -up, w + m * 2, up + p.h + 5); g.clip(); rock(g, w / 2, 4, w, p.h * 1.75, T.bu.r, 61 + i, { prof: () => 1 }); g.restore();
    lawn(g, w / 2, 0, w, ...T.bu.l);
  } else if (p.s) (o || T.plat)(g, w, p.h, i);
  else { g.fillStyle = '#1c1430'; g.beginPath(); g.roundRect(-5, -4, w + 10, 29, 11); g.fill(); g.fillStyle = T.soft[0]; g.beginPath(); g.roundRect(-1, 0, w + 2, 21, 8); g.fill(); g.fillStyle = T.soft[1]; g.beginPath(); g.roundRect(-1, 11, w + 2, 10, [0, 0, 8, 8]); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(8, 2, w - 16, 3); for (const x of [w * .2, w * .8]) { g.fillStyle = '#1c1430'; poly(g, [x - 20, 24, x + 20, 24, x, 48]); g.fillStyle = T.soft[1]; poly(g, [x - 13, 24, x + 13, 24, x, 41]); } }
  return { c, m, up };
}
const cache = {}; let order = [];
G.scenery = st => {
  if (cache[st.id]) return cache[st.id];
  // Deux décors en mémoire au plus : les téléphones limitent la place des canevas.
  if (order.length > 1) delete cache[order.shift()]; order.push(st.id);
  const T = TH[st.id], sky = cv(W, H), mid = cv(W, H); T.sky(sky.getContext('2d')); T.mid(mid.getContext('2d'));
  return cache[st.id] = { T, sky, mid, pl: st.pl.map((p, i) => plat(p, T, i, null, p.s && st.pl.some(q => q.s && q !== p && Math.abs(q.y - p.y - p.h) < 4 && Math.abs(q.x - p.x) < q.w / 2))), bu: G.buttes(st).map((b, k) => butte(b, T, k)), casse: [], fond: T.fond && plat(st.pl[0], T, 0, T.fond) };
};
// cam : {x, y, z} ; z = pixels par unité. vw, vh en pixels.
G.backdrop = (c, st, cam, vw, vh, t = 0) => {
  const S = G.scenery(st), k = max(vw / W, vh / H) * 1.1;
  const at = f => { const w = W * k * (1 + f), h = H * k * (1 + f), sx = (w - vw) / 2, sy = (h - vh) / 2; return [-sx - G.clamp(cam.x * f * cam.z, -sx, sx), -sy - G.clamp((cam.y + 100) * f * cam.z, -sy, sy) , w, h]; };
  c.drawImage(S.sky, ...at(.05)); const [x, y, w] = at(.09); c.save(); c.translate(x, y); c.scale(w / W, w / W); S.T.back(c, t); c.restore(); c.drawImage(S.mid, ...at(.16));
};
const pose = (c, im, p, dx = 0, dy = 0) => c.drawImage(im.c, p.x - p.w / 2 - im.m + dx, p.y - im.up + dy, im.c.width / Q, im.c.height / Q);
const dent = (c, x, y0, y1, s) => { const n = 9; for (let i = 0; i <= n; i++) c.lineTo(x + (i % 2 ? 9 : -5) * s * (.6 + (i * 37 % 10) / 14), y0 + (y1 - y0) * i / n); };
const colline = (c, im) => c.drawImage(im.c, im.x, im.y, im.c.width / Q, im.c.height / Q);
// Bloc abîmé : ses morceaux intacts, aux bords cassés, et ses fissures. L'image n'est refaite que quand une dalle change.
function abime(S, i, s) {
  const im = S.pl[i], cle = s.c.map(q => q.hp).join(''), v = S.casse[i] ||= { cle: '', c: cv(im.c.width, im.c.height) }; if (v.cle === cle) return v; v.cle = cle;
  const c = v.c.getContext('2d'), p = s.p, top = p.y - im.up, bas = top + im.c.height / Q, n = s.c.length;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, v.c.width, v.c.height); c.setTransform(Q, 0, 0, Q, (im.m + p.w / 2 - p.x) * Q, -top * Q);
  for (let a = 0; a < n; a++) if (s.c[a].hp > 0) {
    let b = a; while (s.c[b + 1]?.hp > 0) b++; const x0 = s.c[a].x - s.l / 2, x1 = s.c[b].x + s.l / 2; c.save(); c.beginPath();
    if (a) dent(c, x0, top, bas, 1); else { c.lineTo(x0 - im.m, top); c.lineTo(x0 - im.m, bas); }
    if (b < n - 1) { const A = []; dent({ lineTo: (x, y) => A.push([x, y]) }, x1, top, bas, 1); A.reverse().forEach(q => c.lineTo(...q)); } else { c.lineTo(x1 + im.m, bas); c.lineTo(x1 + im.m, top); }
    c.closePath(); c.clip(); pose(c, im, p); c.fillStyle = 'rgba(28,20,48,.4)'; if (a) c.fillRect(x0 - 12, p.y + 2, 20, p.h * 1.2); if (b < n - 1) c.fillRect(x1 - 8, p.y + 2, 20, p.h * 1.2); c.restore(); a = b;
  }
  c.lineCap = c.lineJoin = 'round';
  for (const q of s.c) if (q.hp === 1 || q.hp === 2) for (const [lw, col] of [[8, '#1c1430'], [3, q.hp === 1 ? '#ff3d5a' : '#fff1d6']]) { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); c.moveTo(q.x - 6, p.y); c.lineTo(q.x + 7, p.y + 22); c.lineTo(q.x - 8, p.y + 44); c.lineTo(q.x + 5, p.y + 70); if (q.hp === 1) { c.moveTo(q.x + 7, p.y + 22); c.lineTo(q.x + 28, p.y + 40); c.lineTo(q.x + 24, p.y + 60); c.moveTo(q.x - 8, p.y + 44); c.lineTo(q.x - 30, p.y + 58); c.moveTo(q.x - 26, p.y); c.lineTo(q.x - 18, p.y + 20); c.lineTo(q.x - 30, p.y + 34); } c.stroke(); }
  return v;
}
G.platforms = (c, w) => {
  const S = G.scenery(w.stage); if (S.fond) pose(c, S.fond, w.stage.pl[0]);
  let k = 0, m = 0; const mobiles = [];
  w.stage.pl.forEach((p0, i) => {
    if (!p0.s) return mobiles.push([S.pl[i], w.mob ? w.mob[m++] : p0]);
    if (!w.sol) return pose(c, S.pl[i], p0);
    const s = w.sol[k++], im = S.pl[i], p = s.p, top = p.y - im.up;
    if (s.c.every(q => q.hp === 3)) pose(c, im, p); else pose(c, { ...im, c: abime(S, i, s).c }, p);
    for (const q of s.c) if (q.hp <= 0 && q.t < 90) { const u = q.t / 90; c.save(); c.globalAlpha = .75 * (1 - u); c.beginPath(); c.rect(q.x - s.l / 2, top, s.l, im.c.height / Q); c.clip(); pose(c, im, p, 0, u * 70); c.restore(); }
  });
  for (const b of S.bu) colline(c, b); for (const [im, p] of mobiles) pose(c, im, p);
};
// Le bout de décor sous les pieds des combattants de l'accueil
let titre = null; G.socle = c => { titre ||= plat({ w: 420, h: 70, s: 1 }, { plat(g, w, h) { rock(g, w / 2, 6, w, h * 2, ['#c46bb0', '#7a3490', '#2a1150'], 21); lawn(g, w / 2, 0, w, '#ff9a5c', '#c2405f', '#ffe0a8'); } }, 0); c.drawImage(titre.c, -210 - titre.m, -titre.up, titre.c.width / Q, titre.c.height / Q); };
// Une dalle qui tombe
G.dalle = (c, st, s, x, dx, dy, a) => { const i = st.pl.findIndex(p => p.x === s.p.x && p.y === s.p.y && p.s), im = G.scenery(st).pl[i], p = s.p; c.save(); c.translate(x + dx, p.y + 40 + dy); c.rotate(a); c.translate(-x, -p.y - 40); c.beginPath(); dent(c, x - s.l / 2, p.y - 6, p.y + p.h, 1); const A = []; dent({ lineTo: (u, v) => A.push([u, v]) }, x + s.l / 2, p.y - 6, p.y + p.h, 1); A.reverse().forEach(q => c.lineTo(...q)); c.closePath(); c.lineWidth = 6; c.strokeStyle = '#1c1430'; c.stroke(); c.clip(); pose(c, im, p); c.restore(); };
G.ambient = (c, st, t) => G.scenery(st).T.live(c, t);
G.thumb = (cv2, st) => { const c = cv2.getContext('2d'), w = cv2.width, h = cv2.height, z = w / 2050; G.backdrop(c, st, { x: 0, y: -100, z }, w, h, st.id === 'kites' ? 130 : 520); c.save(); c.translate(w / 2, h * .7); c.scale(z, z); G.ambient(c, st, 60); G.platforms(c, { stage: st, pl: st.pl }); c.restore(); };

// --- Accueil : une éclipse au-dessus d'une mer de nuages en feu, où se croisent les géants des six arènes.
const AW = 1600, AH = 900; let acc = null;
const montagnes = (c, y, h, col, s, n = 9) => { const r = rnd(s); c.fillStyle = col; c.beginPath(); c.moveTo(-20, AH); for (let i = 0; i <= n; i++) { const x = i / n * (AW + 40) - 20; c.lineTo(x - AW / n * .3, y - r() * h * .35); c.lineTo(x, y - h * (.35 + r() * .65)); } c.lineTo(AW + 20, AH); c.fill(); };
function peindreAccueil() {
  const ciel = cv(AW, AH), av = cv(AW * 2, 330), loin = cv(AW * 2, 260), c = ciel.getContext('2d'), r = rnd(77);
  c.fillStyle = grad(c, 0, AH, '#0a0726', '#2a0f5c', '#7a1c78', '#e0405f', '#ff8f45', '#ffd98a'); c.fillRect(0, 0, AW, AH);
  c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 22; i++) { const u = i / 21; glow(c, u * AW, 90 + sin(u * 7) * 70 + r() * 130, 150 + r() * 170, ['#3a2bff', '#ff3d9a', '#1fb8d9'][i % 3], .16); } glow(c, 1090, 350, 760, '#ff5a3c', .55); glow(c, 1090, 350, 420, '#ffd27a', .75); c.globalCompositeOperation = 'source-over';
  c.fillStyle = '#fff'; for (let i = 0; i < 190; i++) i % 19 ? blob(c, r() * AW, r() * 430, .6 + r() * 1.6) : star(c, r() * AW, r() * 330, 6 + r() * 10);
  montagnes(c, 690, 250, '#8f2a6d', 5); montagnes(c, 740, 190, '#5c1a5e', 12, 12);
  for (const [k, y, a, b, n, s] of [[loin, 90, '#c23a72', '#ff9a6b', 2, 4], [av, 110, '#ff7a5c', '#ffe3b0', 3, 9]]) { const g = k.getContext('2d'); for (const x of [0, AW]) { g.save(); g.translate(x, 0); g.beginPath(); g.rect(0, 0, AW, 340); g.clip(); sea(g, y, a, b, n, s); g.restore(); } }
  return acc = { ciel, av, loin };
}
G.accueil = (c, vw, vh, t, fx = .7) => {
  const A = acc || peindreAccueil(), z = max(vw / AW, vh / AH), ox = (vw - AW * z) * fx, oy = (vh - AH * z) * .55; c.save(); c.setTransform(z, 0, 0, z, ox, oy);
  c.drawImage(A.ciel, 0, 0); const X = 1090, Y = 350, p = sin(t * .03);
  // Rayons, couronne et éclipse
  c.save(); c.translate(X, Y); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,170,90,.13)'; for (let i = 0; i < 14; i++) { c.save(); c.rotate(i * TAU / 14 + t * .0012 * (i % 2 ? 1 : -1)); poly(c, [0, -8, 1300, -60 - i % 3 * 40, 1300, 60 + i % 3 * 40, 0, 8]); c.restore(); } c.globalCompositeOperation = 'source-over';
  c.fillStyle = '#ffb84d'; c.beginPath(); for (let i = 0; i <= 72; i++) { const a = i * TAU / 72, d = 212 + (i % 2 ? 26 + sin(t * .07 + i * 1.7) * 16 : 0); c.lineTo(cos(a) * d, sin(a) * d); } c.fill(); c.fillStyle = '#fff3c4'; blob(c, 0, 0, 210 + p * 3); c.fillStyle = '#1a0b33'; blob(c, 0, 0, 192); c.fillStyle = '#2c1450'; blob(c, 26, 22, 158); c.fillStyle = '#fffbe4'; blob(c, -134, -136, 13 + p * 4); star(c, -134, -136, 74 + p * 20); c.restore();
  // Le train céleste au loin, puis la baleine
  { const x0 = t * 2.6 % 3000 - 500; for (let i = 6; i >= 0; i--) { const x = x0 - i * 74, y = 150 + sin(x * .004) * 60, y2 = 150 + sin((x + 8) * .004) * 60; if (x < -90 || x > AW + 90) continue; c.save(); c.translate(x, y); c.rotate(Math.atan2(y2 - y, 8)); c.scale(.52, .52); wagon(c, i); c.restore(); } }
  c.save(); c.translate(420 + sin(t * .004) * 60, 300 + sin(t * .012) * 22); c.rotate(-.1 + sin(t * .008) * .05); c.scale(.95, .95); whale(c, t, ['#3a2f8f', '#5a4cc4', '#ffc4b0']); c.restore();
  // Le titan sort des nuages
  c.save(); c.translate(1190, 300); c.scale(.7, .7); c.translate(-460, 60); TH.forge.back(c, t); c.restore();
  c.drawImage(A.loin, -(t * .5 % AW), 590);
  // Le dragon s'enroule autour de l'éclipse
  dragon(c, i => { const u = t * .011 - i * .085, q = 330 + sin(u * 2.3) * 46; return [X + cos(u) * q * 1.22, Y + 20 + sin(u) * q * .66 + sin(u * 3) * 24]; }, 34, t);
  // Éclair, comètes et rochers à la dérive
  const e = t % 260; if (e < 16) { const r = rnd(1 + (t / 260 | 0) * 97), x = r() < .5 ? 180 + r() * 420 : 1380 + r() * 180, P = [[x, 0]]; let y = 0; while (y < 560) { y += 40 + r() * 60; P.push([P.at(-1)[0] + (r() - .5) * 110, y]); } c.lineJoin = 'round'; c.globalAlpha = 1 - e / 16; for (const [w, col] of [[16, '#b06bff'], [6, '#fff']]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); P.forEach(q => c.lineTo(...q)); c.stroke(); } if (e < 5) { c.globalAlpha = .16; c.fillStyle = '#d9b8ff'; c.fillRect(0, 0, AW, AH); } c.globalAlpha = 1; }
  for (let i = 0; i < 3; i++) { const k = (t * 1.2 + i * 173) % 520, x = 1700 - k * 7 - i * 130, y = -60 + k * 2.6 + i * 40; if (k > 230) continue; c.fillStyle = 'rgba(255,220,160,.55)'; poly(c, [x, y - 7, x + 230, y - 90, x, y + 7]); c.fillStyle = '#fff'; blob(c, x, y, 8); }
  for (let i = 0; i < 7; i++) { const x = [90, 330, 640, 800, 1420, 1540, 1000][i], y = [560, 640, 520, 670, 560, 420, 640][i] + sin(t * .017 + i * 1.9) * 14, s = [1, .7, .55, .8, .9, .6, .5][i]; c.save(); c.translate(x, y); c.rotate(sin(t * .006 + i) * .12); c.scale(s, s); c.fillStyle = '#2a1150'; poly(c, [-70, -12, 64, -18, 40, 34, 6, 78, -34, 40]); c.fillStyle = '#4b1f7a'; poly(c, [-70, -12, 0, -14, -8, 40, -34, 40]); c.fillStyle = '#ff9a5c'; poly(c, [-74, -14, -40, -30, 40, -32, 68, -20, 0, -10]); c.restore(); }
  c.drawImage(A.av, -(t * 1.1 % AW), 660);
  // Voile sombre à gauche, sous le menu
  c.setTransform(1, 0, 0, 1, 0, 0); const g = c.createLinearGradient(0, 0, vw * .6, 0); g.addColorStop(0, 'rgba(14,6,40,.72)'); g.addColorStop(1, 'rgba(14,6,40,0)'); c.fillStyle = g; c.fillRect(0, 0, vw * .6, vh); c.restore();
};
// Petits rochers flottants sous les combattants du fond
const rocs = []; G.rocher = (c, x, y, i) => { const im = rocs[i] ||= (() => { const k = cv(130 * Q, 110 * Q), g = k.getContext('2d'); g.scale(Q, Q); g.translate(0, 14); rock(g, 65, 4, 104, 66, ['#a05cc4', '#5c2f8f', '#2a1150'], 31 + i * 7); lawn(g, 65, 0, 100, '#ff9a5c', '#c2405f', '#ffe0a8'); return k; })(); c.drawImage(im, x - 65, y - 14, 130, 110); };
// Braises devant tout le monde
G.braises = (c, w, h, t, d) => { for (let i = 0; i < 34; i++) { const v = 1 + i % 4 * .5, y = h + 20 - (t * v * d * .9 + i * 97 * d) % (h + 40), x = (i * 173 * d + t * d * .5 + sin(t * .02 + i) * 26 * d) % (w + 40) - 20; c.globalAlpha = .35 + (i % 5) * .13; c.fillStyle = i % 3 ? '#ffb347' : '#fff0b8'; blob(c, x, y, (1.3 + i % 4) * d * .8); } c.globalAlpha = 1; };
}
