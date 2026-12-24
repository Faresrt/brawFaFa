// Attaques ultimes : la mise en scène plein écran, puis l'effet dans l'arène.
{
const { sin, cos, max, min, abs, PI } = Math, INK = G.INK;
let c;
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, out = t => 1 - (1 - t) ** 3;
const q = p => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) c.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); c.closePath(); };
const disc = (x, y, r, s = r, a = 0) => { c.beginPath(); c.ellipse(x, y, r, s, a, 0, 7); c.fill(); };
const zig = (x, y, X, Y, n, w) => { const p = [[x, y]]; for (let i = 1; i < n; i++) p.push([x + (X - x) * i / n + (Math.random() - .5) * w, y + (Y - y) * i / n + (Math.random() - .5) * w * .4]); p.push([X, Y]); return p; };
const trace = (p, L) => { c.lineCap = c.lineJoin = 'round'; for (const [w, col] of L) { c.beginPath(); p.forEach(a => c.lineTo(...a)); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } };
const TINT = { nara: 'rgba(8,60,72,.45)', bram: 'rgba(60,8,14,.55)', ziko: 'rgba(16,14,40,.68)', isae: 'rgba(4,44,84,.5)', vesper: 'rgba(24,4,30,.86)', tok: 'rgba(6,30,34,.6)',
  pavo: 'rgba(6,24,60,.62)', lilou: 'rgba(20,90,130,.35)', barrik: 'rgba(16,40,24,.55)', basalte: 'rgba(40,10,30,.62)', corsa: 'rgba(10,30,44,.72)', nilo: 'rgba(14,6,44,.8)', oumi: 'rgba(50,8,56,.62)', selak: 'rgba(4,40,60,.62)', fetu: 'rgba(40,20,60,.62)', nox: 'rgba(8,4,26,.86)', rivette: 'rgba(44,24,16,.55)', gaspard: 'rgba(18,34,20,.5)' };
const poly = p => { c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); };
const plein = (col, w = 6) => { if (w) { c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); } c.fillStyle = col; c.fill(); };
const rond = (x, y, r, s = r, a = 0) => { c.beginPath(); c.ellipse(x, y, r, s, a, 0, 7); };
// Éclat : étoile de lumière qui s'ouvre au coup final d'une zone
const eclat = (x, y, R, k, cols) => { if (k < 0 || k > 16) return; const u = 1 - k / 16; for (const [z, col] of [[1, cols[0]], [.7, cols[1]], [.4, '#fff']]) { c.globalAlpha = u; c.fillStyle = col; c.beginPath(); for (let i = 0; i < 28; i++) { const a = i * PI / 14 + .1, r = R * z * out(cl((k + 2) / 7)) * (i % 2 ? .62 : 1.12); c.lineTo(x + cos(a) * r, y + sin(a) * r); } c.fill(); } c.globalAlpha = 1; };

const BACK = {
  bram(U, t) {
    c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,90,20,.35)'; disc(U.x0, U.y, 90 + t * 9, 40); c.globalCompositeOperation = 'source-over';
    for (const s of [-1, 1]) trace(Array.from({ length: 12 }, (_, i) => [U.x0 + s * i * 62 * cl(t / 30), U.y + 8 + sin(i * 2.3) * 9]), [[13, '#e5341a'], [6, '#ffd23f']]);
  },
  vesper(U, t) {
    const a = cl(t / 14) * cl((84 - t) / 16), y = U.y0 - 90; c.globalAlpha = a; c.save(); c.translate(U.x0 - U.face * 40, y + 60); c.scale(U.face, 1);
    for (let i = 0; i < 9; i++) { const g = -PI * .98 + i * .235, L = 330 + sin(t * .13 + i) * 24, w = sin(t * .09 + i * 1.3) * .16; for (const [z, col] of [[1, '#8d1d5c'], [.62, '#e8447f'], [.26, '#ffe0ec']]) { c.save(); c.rotate(g + w); c.fillStyle = col; q([0, 0, L * .4, -58 * z, L * .8, -46 * z, L * 1.02, -16 * z, L, 6, L * .86, 34 * z, L * .7, 34 * z, L * .3, 26 * z, 0, 0]); c.fill(); c.restore(); } }
    c.restore();
  },
  pavo(U, t) { // la roue géante, derrière tout le monde
    const a = out(cl(t / 18)) * cl((96 - t) / 12); c.translate(U.x0, U.y - 20); c.globalAlpha = cl(a * 1.5);
    for (const [n, L, z] of [[13, 470, 0], [11, 350, 1]]) for (let i = 0; i < n; i++) { const q = (-1.5 + i * 3 / (n - 1)) * a; c.save(); c.rotate(q + sin(t * .06 + i) * .015); c.scale(1, a); q0([0, 0, -34, -L * .5, -40, -L * .8, 0, -L, 40, -L * .8, 34, -L * .5, 0, 0]); plein((i + z) % 2 ? '#0f8f7a' : '#16a38a', 5); rond(0, -L * .8, 30, 38); plein('#ffd23f', 0); rond(0, -L * .79, 21, 27); plein('#1577c8', 0); rond(0, -L * .77, 11, 14); plein(t % 8 < 4 ? '#fff' : '#7df5c8', 0); c.restore(); }
  },
  nox(U, t) { // la lune noire
    const a = out(cl(t / 16)) * cl((94 - t) / 12), x = U.x0, y = U.y - 420; c.globalAlpha = a; for (const [r, col] of [[210, 'rgba(255,138,216,.16)'], [170, 'rgba(255,138,216,.3)'], [140, '#ffb7ea']]) { rond(x, y, r + sin(t * .2) * 5); plein(col, 0); } rond(x + 60 * (1 - a), y, 130); plein('#0d0724', 0);
  },
  oumi(U, t) { const a = cl(t / 20) * cl((118 - t) / 14); c.globalAlpha = a * .5; c.fillStyle = '#ff9ccb'; disc(U.x, U.y + 4, 230, 30); },
};
const q0 = q;
const FRONT = {
  pavo(U, t) {
    for (let i = 0; i < 11; i++) { const k = (t + i * 7) % 26; if (t < 20 || t > 82) break; const a = i * .571 + (t / 26 | 0), r = 60 + k * 13; c.globalAlpha = 1 - k / 26; trace([[U.x + cos(a) * (r - 70), U.y - 90 + sin(a) * (r - 70) * .7], [U.x + cos(a) * r, U.y - 90 + sin(a) * r * .7]], [[17, '#16a38a'], [8, '#ffd23f'], [3, '#fff']]); }
    c.globalAlpha = 1; eclat(U.x, U.y - 90, 400, t - 82, ['#16a38a', '#ffd23f']);
  },
  lilou(U, t) {
    const D = U.dir || U.face; if (t < 8) return;
    for (let i = 8; i >= 0; i--) { const x = U.x - D * (i % 3 * 105 + (i / 3 | 0) * 34 - 60), y = U.y - 60 - (i / 3 | 0) * 135 + sin(t * .25 + i) * 14, s = 1.25 - (i % 3) * .16; c.save(); c.translate(x, y); c.scale(D * s, s); c.rotate(.5 + sin(t * .3 + i) * .12);
      for (let j = 1; j < 7; j++) { rond(-30 - j * 17, 14 + sin(t * .5 + j + i) * 10, 9, 6); plein(['#ffd23f', '#e23b5a', '#8fe9ff'][(i + j) % 3], 2.6); }
      poly([66, 0, 0, -48, -50, 0, 0, 48]); plein(['#ff9f2e', '#8fe9ff', '#e23b5a'][i % 3], 6); poly([66, 0, 0, -48, 0, 0]); plein(['#ffd23f', '#fff6e3', '#ff8a78'][i % 3], 0); poly([-50, 0, 0, 48, 0, 0]); plein('rgba(28,20,48,.22)', 0); trace([[-48, 0], [64, 0]], [[3, INK]]); trace([[0, -46], [0, 46]], [[3, INK]]); c.restore(); }
    c.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 9; i++) q([U.x - D * (260 + i * 31 % 200), U.y - 40 - i * 44, U.x - D * 80, U.y - 46 - i * 44, U.x + D * 40, U.y - 40 - i * 44, U.x - D * 80, U.y - 34 - i * 44, U.x - D * (260 + i * 31 % 200), U.y - 40 - i * 44]), c.fill();
  },
  barrik(U, t) {
    for (let i = 4; i >= 0; i--) for (const s of [-1, 1]) {
      const k = t - 16 - i * 10 + 13; if (k < 0) continue; const x = U.x0 + s * (80 + i * 135), fade = cl((104 - t) / 14), u = k < 13 ? (k / 13) ** 2 : 1; c.globalAlpha = fade * cl(k / 4);
      // Le tronc bascule depuis le ciel et se plante
      c.save(); c.translate(x, U.y + 16 - (1 - u) * 620); c.rotate(s * (.5 * (1 - u) + .07 * (i % 2 ? 1 : -1)));
      poly([-34, 0, -30, -330, 30, -330, 34, 0, 0, 34]); plein('#8a5a34', 7); poly([-34, 0, -30, -330, -12, -330, -14, 12]); plein('#a8754a', 0); for (let j = 0; j < 4; j++) trace([[-20 + j * 12, -40 - j * 62], [-14 + j * 10, -84 - j * 60]], [[4, '#5b351f']]);
      for (const [y, w, col] of [[-250, 118, '#2c6b3c'], [-320, 98, '#38834b'], [-390, 72, '#4c9e5e']]) { poly([-w, y, 0, y - 150, w, y, w * .4, y - 14, 0, y + 10, -w * .4, y - 14]); plein(col, 7); } c.restore();
      if (k >= 13 && k < 28) { const z = k - 13; c.globalAlpha = 1 - z / 15; c.fillStyle = '#fff1d6'; for (let j = 0; j < 7; j++) disc(x + (j - 3) * (16 + z * 5), U.y - abs(3 - j) * -4 - z * 3, 17 - z * .9); }
    }
  },
  basalte(U, t) {
    const g = cl(t / 12) * cl((92 - t) / 12), u = t < 66 ? cl((t - 8) / 58) : 1, coup = t >= 66 ? t - 66 : -1, e = t < 60 ? 330 - sin(u * PI * .5) * 70 : max(52, 260 - (t - 60) * 38); c.globalAlpha = g;
    for (const s of [-1, 1]) { c.save(); c.translate(U.x + s * e, U.y - 120 + sin(t * .3) * 4); c.scale(-s, 1);
      poly([-250, 180, -170, 20, -90, -40, -60, 90, -120, 190]); plein('#3c284c', 8); poly([-104, 96, -112, -96, -54, -168, 14, -150, 46, -78, 40, 60, -8, 128]); plein('#6a4a78', 8); poly([-112, -96, -54, -168, 14, -150, -30, -100, -90, -60]); plein('#8d6a9c', 0);
      for (let i = 0; i < 4; i++) { c.beginPath(); c.roundRect(-4, -146 + i * 58, 92 - abs(1.5 - i) * 12, 50, 14); plein(i % 2 ? '#55396a' : '#6a4a78', 7); }
      for (const [w, col] of [[13, '#e5341a'], [5, '#ffe07a']]) trace([[-80, -80], [-50, -30], [-74, 10], [-36, 70]], [[w, col]]); for (const [w, col] of [[11, '#e5341a'], [4, '#ffe07a']]) trace([[-50, -30], [-10, -46]], [[w, col]]); c.restore(); }
    if (t > 16 && t < 66) for (let i = 0; i < 10; i++) { const k = (t * 3 + i * 41) % 300; for (const s of [-1, 1]) { c.globalAlpha = .8 * k / 300; poly([U.x + s * (320 - k) - 9, U.y - 30 - i * 24, U.x + s * (320 - k), U.y - 42 - i * 24, U.x + s * (320 - k) + 10, U.y - 28 - i * 24]); plein('#ff8a1f', 3); } }
    c.globalAlpha = 1; eclat(U.x, U.y - 110, 420, coup, ['#e5341a', '#ffb02e']);
  },
  corsa(U, t) {
    const D = U.dir || U.face, a = cl(t / 10) * cl((104 - t) / 12); c.globalAlpha = a; c.save(); c.translate(U.x, U.y + 10 + sin(t * .14) * 8); c.scale(D, 1); c.rotate(sin(t * .1) * .04 - .04);
    // voiles, mât, coque
    for (const x of [-120, 30]) { trace([[x, -60], [x, -430]], [[17, INK], [9, '#6e8fa8']]); for (const [y, w] of [[-410, 66], [-270, 92]]) { q0([x - w, y, x + 40, y + 20, x + w, y, x + w + 46, y + 60, x + w - 4, y + 116, x + 30, y + 96, x - w, y + 116, x - w + 40, y + 60, x - w, y]); plein('#d5f1ff', 7); } }
    rond(66, -214, 21, 20); plein('#2b4160', 0); for (const x of [58, 75]) { rond(x, -217, 5); plein('#d5f1ff', 0); } trace([[52, -188], [80, -174]], [[5, '#2b4160']]); trace([[80, -188], [52, -174]], [[5, '#2b4160']]);
    q0([-270, -100, -160, -56, 120, -62, 210, -66, 290, -120, 262, -20, 190, 46, 0, 60, -190, 46, -250, 0, -270, -100]); plein('#3d5a80', 8); q0([-262, -84, -150, -40, 120, -46, 210, -50, 280, -104, 210, -24, 120, -22, -150, -16, -262, -84]); plein('#7fb4d6', 0);
    for (let i = 0; i < 5; i++) { rond(-160 + i * 76, 8, 17); plein('#14233a', 5); const k = (t + i * 5) % 20; if (k < 9) { c.globalAlpha = a * (1 - k / 9); rond(-160 + i * 76 + 10, 34 + k * 5, 14 + k * 3); plein('#bfe8ff', 0); c.globalAlpha = a; } }
    trace([[282, -112], [380, -160]], [[15, INK], [8, '#6e8fa8']]); c.restore();
    c.fillStyle = 'rgba(200,235,250,.55)'; for (let i = 0; i < 13; i++) disc(U.x - D * (i * 52 - 280), U.y + 40 + sin(t * .12 + i) * 12, 74, 30);
  },
  nilo(U, t) {
    c.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { c.globalAlpha = .4 + .6 * abs(sin(t * .1 + i)); disc(U.x0 + (i * 137 % 1500) - 750, U.y - 180 - i * 53 % 520, 2 + i % 3); } c.globalAlpha = 1;
    for (const m of U.met) { const k = t - m.t0; if (k < 0 || k > 38) continue; if (k <= 24) { const u = k / 24, x = m.x - 220 * (1 - u), y = m.y - 24 - 760 * (1 - u), col = ['#7a4fe0', '#ff8ad8', '#3fc8ff'][m.i % 3]; trace([[x - 90, y - 310], [x, y]], [[40, 'rgba(159,252,255,.25)'], [20, col], [8, '#fff']]); c.save(); c.translate(x, y); c.rotate(t * .3); c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * PI / 5, r = i % 2 ? 19 : 42; c.lineTo(cos(a) * r, sin(a) * r); } c.closePath(); plein('#ffe07a', 6); rond(0, 0, 13); plein('#fff', 0); c.restore(); if (u > .3) { c.globalAlpha = .7; c.beginPath(); c.ellipse(m.x, m.y, 100 * (1.4 - u * .5), 13, 0, 0, 7); c.lineWidth = 4; c.strokeStyle = '#9ffcff'; c.stroke(); c.globalAlpha = 1; } } else eclat(m.x, m.y - 40, 125, k - 24, ['#7a4fe0', '#9ffcff']); }
  },
  oumi(U, t) {
    const a = cl((118 - t) / 14), y = U.y - 470 + (1 - out(cl(t / 24))) * -500 + sin(t * .11) * 14, X = U.x; c.globalAlpha = a;
    for (let i = 0; i < 9; i++) { const x = X - 150 + i * 38, P = []; for (let j = 0; j < 9; j++) P.push([x + sin(t * .16 + j * .7 + i) * (6 + j * 4), y + 40 + j * (i % 2 ? 50 : 42)]); trace(P, [[i % 2 ? 24 : 16, INK], [i % 2 ? 15 : 8, i % 2 ? '#ff9ccb' : '#ffe3f4']]); if (t > 24 && t < 104 && (t + i * 3) % 9 < 4) trace(zig(P[3][0], P[3][1], P[8][0] + (Math.random() - .5) * 90, U.y - 10, 6, 44), [[11, '#ff8ad8'], [4, '#fff']]); }
    q([X - 210, y + 40, X - 230, y - 170, X, y - 190, X + 230, y - 170, X + 210, y + 40, X + 160, y + 6, X + 105, y + 46, X + 52, y + 10, X, y + 48, X - 52, y + 10, X - 105, y + 46, X - 160, y + 6, X - 210, y + 40]); plein('#e0569b', 9); q([X - 160, y - 40, X - 150, y - 130, X - 20, y - 150, X - 90, y - 100, X - 160, y - 40]); plein('#ffc4e2', 0); for (const [x, z, r] of [[60, -110, 24], [130, -60, 18], [20, -50, 15], [-60, -40, 12]]) { rond(X + x, y + z, r); plein('#ffe3f4', 0); }
    for (const s of [-1, 1]) { rond(X + s * 46 + U.face * 20, y - 6, 12, t % 40 < 4 ? 2 : 17); plein(INK, 0); } c.globalAlpha = 1; eclat(X, U.y - 120, 260, t - 104, ['#e0569b', '#ffe3f4']);
  },
  selak(U, t) {
    const m = U.met[0]; if (!m) return; const k = t - m.t0, X = m.x, Y = m.y;
    if (k < 34) { c.globalAlpha = cl(k / 8); c.fillStyle = 'rgba(4,30,48,.75)'; disc(X, Y + 4, 70 + k * 4, 14 + k * .6); c.strokeStyle = '#e6fbff'; c.lineWidth = 5; for (let i = 0; i < 3; i++) { c.globalAlpha = 1 - ((k * 3 + i * 30) % 90) / 90; c.beginPath(); c.ellipse(X, Y, 40 + (k * 3 + i * 30) % 90 * 1.9, 9 + (k * 3 + i * 30) % 90 * .22, 0, 0, 7); c.stroke(); } c.globalAlpha = 1; const x = X + cos(k * .28) * 150; q([x - 34, Y + 6, x - 12, Y - 50, x + 24, Y - 62, x + 14, Y - 26, x + 32, Y + 6]); plein('#437a8e', 6); }
    if (k >= 31) { const u = k - 31, h = u < 12 ? out(cl(u / 9)) : 1 - cl((u - 26) / 18), open = u < 9 ? 1 : max(0, 1 - (u - 9) / 3); c.save(); c.beginPath(); c.rect(X - 700, Y - 1200, 1400, 1210); c.clip(); c.translate(X, Y + 520 - h * 560);
      q([-190, 620, -230, 200, -170, 0, 0, 40, 170, 0, 230, 200, 190, 620]); plein('#5f9fb5', 10); q([-110, 620, -130, 240, -90, 60, 0, 80, 90, 60, 130, 240, 110, 620]); plein('#e6fbff', 0);
      for (const s of [-1, 1]) { c.save(); c.translate(s * 40, 30); c.rotate(s * open * .62); c.scale(s, 1); q([-46, 30, -50, -200, -20, -330, 60, -260, 150, -100, 134, 40, 60, 60, 0, 60, -46, 30]); plein('#5f9fb5', 10); q([-44, 20, -46, -190, -20, -310, -4, -200, 0, 10]); plein('#a3304a', 0); for (let i = 0; i < 6; i++) { poly([-34 + i * 4, -286 + i * 50, -66, -262 + i * 50, -40 + i * 2, -238 + i * 50]); plein('#fff', 5); } rond(78, -128, 14, 12); plein(INK, 0); rond(82, -132, 5); plein('#fff', 0); c.restore(); } c.restore();
      c.fillStyle = '#e6fbff'; for (let i = 0; i < 18; i++) { c.globalAlpha = cl(1 - u / 34); disc(X + (i - 8.5) * (14 + u * 1.5), Y - sin(cl(u / 32) * PI) * (100 + i * 47 % 150), 17 - i % 5 * 2.4); } }
  },
  fetu(U, t) {
    const D = U.dir || U.face, a = cl(t / 8) * cl((84 - t) / 8); c.globalAlpha = a;
    // la faux immense, au ras du sol, et sa traînée
    q([U.x - D * 620, U.y - 6, U.x - D * 200, U.y - 150, U.x + D * 60, U.y - 90, U.x - D * 200, U.y - 60, U.x - D * 620, U.y - 6]); plein('rgba(255,224,122,.7)', 0);
    c.save(); c.translate(U.x, U.y - 20); c.scale(D, 1); c.rotate(-.12 + sin(t * .2) * .03); trace([[-330, -560], [-110, -210], [-30, -96]], [[34, INK], [22, '#7a5230']]); q([-70, -130, 60, -150, 150, -40, 180, 10, 150, 34, 60, -30, -10, -60, -60, -70, -70, -130]); plein('#f0f4ff', 9); q([10, -110, 110, -70, 150, 12, 90, -30, 10, -110]); plein('#8a6bd1', 0); rond(-52, -104, 22); plein('#ffe07a', 7); c.restore();
    for (let i = 0; i < 14; i++) { const x = U.x - D * (i * 67 - 160 + (t * 5) % 60), y = U.y - 170 - i * 53 % 260 + sin(t * .3 + i) * 16; G.chauve(c, x, y, .9, t + i * 5, i % 3 ? '#2a2036' : '#4c3785'); }
    c.strokeStyle = '#ffe07a'; c.lineWidth = 5; c.lineCap = 'round'; for (let i = 0; i < 16; i++) { const k = (t * 4 + i * 29) % 120, x = U.x - D * (40 + i * 30), y = U.y - k * 1.3; c.globalAlpha = a * (1 - k / 120); c.beginPath(); c.moveTo(x, y); c.lineTo(x + cos(i + t * .2) * 22, y + sin(i + t * .2) * 22); c.stroke(); }
  },
  nox(U, t) {
    const a = cl(t / 14) * cl((94 - t) / 10), R = t < 70 ? 360 - t * 1.6 : max(30, 250 - (t - 70) * 34); c.globalAlpha = a;
    for (let i = 0; i < 34; i++) { const q = i * 2.4 + t * (.07 + i % 3 * .02), r = R * (.35 + (i * 37 % 100) / 140); G.chauve(c, U.x + cos(q) * r, U.y - 120 + sin(q) * r * .72, .8 + i % 4 * .28, t * 1.3 + i * 4, ['#4b3fa8', '#292063', '#ff8ad8'][i % 3]); }
    c.globalAlpha = 1; eclat(U.x, U.y - 110, 400, t - 76, ['#4b3fa8', '#ff8ad8']);
  },
  rivette(U, t) {
    for (const m of U.met) { const k = t - m.t0; if (k < 0 || k > 52) continue; const y = k < 22 ? -640 + k * 3 : k < 30 ? -574 + ((k - 22) / 8) ** 2 * 574 : k < 38 ? 0 : -(k - 38) * 58;
      if (k < 30) { c.globalAlpha = .75; c.fillStyle = 'rgba(28,20,48,.55)'; disc(m.x, m.y + 4, 60 + k * 3, 13); c.globalAlpha = 1; }
      c.save(); c.translate(m.x, m.y + y); c.beginPath(); c.rect(-34, -900, 68, 700); plein('#8fa3ad', 8); c.fillStyle = '#c4d3d8'; c.fillRect(-26, -900, 16, 690); for (let i = 0; i < 6; i++) { c.fillStyle = '#6d7f8a'; c.fillRect(-34, -860 + i * 110, 68, 14); }
      c.beginPath(); c.roundRect(-150, -210, 300, 210, 18); plein('#e2572b', 9); c.save(); c.beginPath(); c.roundRect(-150, -62, 300, 62, 10); c.clip(); c.fillStyle = '#ffe45c'; c.fillRect(-150, -62, 300, 62); c.fillStyle = INK; for (let i = -1; i < 8; i++) { poly([-150 + i * 50, 0, -120 + i * 50, -62, -95 + i * 50, -62, -125 + i * 50, 0]); c.fill(); } c.restore(); for (const x of [-120, 120]) { rond(x, -178, 11); plein('#ffe45c', 4); } rond(0, -136, 42); plein('#fff1d6', 7); trace([[0, -136], [cos(t * .3) * 30, -136 + sin(t * .3) * 30]], [[6, '#e2572b']]); c.restore();
      if (k >= 30 && k < 46) { const z = k - 30; c.globalAlpha = 1 - z / 16; c.fillStyle = '#fff'; for (let i = 0; i < 10; i++) disc(m.x + (i < 5 ? -1 : 1) * (120 + z * 11 + i % 5 * 20), m.y - 10 - i % 5 * 9, 26 - z); c.globalAlpha = 1; } }
  },
  gaspard(U, t) {
    const a = cl(t / 6) * cl((90 - t) / 10), up = out(cl((t - 2) / 12)), e = t < 50 ? 390 - cl((t - 14) / 36) * 60 : max(66, 330 - ((t - 50) / 8) ** 2 * 264); c.globalAlpha = a;
    for (const s of [-1, 1]) { c.save(); c.translate(U.x + s * e, U.y + 20 + (1 - up) * 460); c.scale(-s, 1); c.beginPath(); c.rect(-150, -390, 200, 400); plein('#a7b4c0', 9); c.fillStyle = '#c9d4dd'; c.fillRect(-146, -386, 50, 392); for (let i = 0; i < 4; i++) { c.beginPath(); c.rect(-160 + i * 58, -436, 40, 56); plein('#a7b4c0', 8); }
      c.strokeStyle = '#7f8d9a'; c.lineWidth = 5; for (let j = 0; j < 7; j++) { c.beginPath(); c.moveTo(-150, -330 + j * 52); c.lineTo(50, -330 + j * 52); c.stroke(); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-120 + i * 66 + j % 2 * 30, -330 + j * 52); c.lineTo(-120 + i * 66 + j % 2 * 30, -278 + j * 52); c.stroke(); } }
      c.beginPath(); c.roundRect(-70, -290, 60, 96, [30, 30, 0, 0]); plein('#2a2036', 7); for (let i = 0; i < 5; i++) { poly([50, -350 + i * 72, 104, -326 + i * 72, 50, -302 + i * 72]); plein('#e2eaf0', 7); }
      trace([[-60, -436], [-60, -560]], [[11, INK], [5, '#8a5a2c']]); q([-60, -556, -10, -580 + sin(t * .3) * 9, 40, -546, -10, -530, -60, -500]); plein('#5b9b3f', 6); c.restore(); }
    c.globalAlpha = 1; eclat(U.x, U.y - 110, 330, t - 58, ['#ffd23f', '#fff0b0']);
  },
  nara(U, t) {
    const g = cl(t / 16) * cl((120 - t) / 14); c.translate(U.x, U.y); c.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 8; i++) disc(cos(t * .3 + i) * 120 * g, -6, 44 - i * 2, 15);
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 17; i++) {
      const u = i / 16, r = (34 + u * u * 190 + u * 46) * g, x = sin(t * .13 + u * 5) * (14 + u * 40), y = -u * 660, a = t * (.42 - u * .14) + i * 1.1;
      c.beginPath(); c.ellipse(x, y, r, r * .27, 0, a, a + (pass ? 2 : 3.6)); c.lineWidth = pass ? 8 : 27; c.lineCap = 'round'; c.globalAlpha = pass ? .95 : .62; c.strokeStyle = pass ? '#fff' : i % 3 ? '#9af0e2' : '#2fb9bb'; c.stroke();
    }
    c.globalAlpha = 1; for (let i = 0; i < 9; i++) { const a = t * .24 + i * 2.1, u = (i * .13 + t * .006) % 1, r = (60 + u * 210) * g, x = cos(a) * r, y = -u * 620 + sin(a) * r * .27; c.save(); c.translate(x, y); c.rotate(a * 1.4); c.fillStyle = ['#ff5a4e', '#ffd23f', '#fff', '#ff8fb0'][i % 4]; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -24); c.lineTo(17, 0); c.lineTo(0, 27); c.lineTo(-17, 0); c.closePath(); c.stroke(); c.fill(); c.restore(); }
  },
  bram(U, t) {
    for (let i = 6; i >= 0; i--) for (const s of i ? [-1, 1] : [1]) {
      const k = t - 10 - i * 6; if (k < 0 || k > 24) continue;
      const h = (410 - i * 18) * out(cl(k / 6)), w = 66 * (1 - cl((k - 9) / 15)), x = U.x0 + s * i * 105;
      for (const [z, col] of [[1, '#c21f14'], [.76, '#ff6a1a'], [.48, '#ffc23a'], [.2, '#fffbe0']]) { c.fillStyle = col; q([x - w * z * 1.5, U.y + 6, x - w * z * .5, U.y - h * .45, x - w * z * (.8 + sin(k + i) * .14), U.y - h * z ** .3, x, U.y - h * 1.16 * z ** .3, x + w * z * (.8 + cos(k + i) * .14), U.y - h * z ** .3, x + w * z * .5, U.y - h * .45, x + w * z * 1.5, U.y + 6]); c.fill(); }
      c.fillStyle = '#3d2138'; for (let j = 0; j < 4; j++) { const a = j * 1.7 + i; c.save(); c.translate(x + cos(a) * k * 6, U.y - 40 - k * 16 + k * k * .55 - j * 14); c.rotate(a + k * .2); c.fillRect(-10, -8, 20, 16); c.restore(); }
    }
    for (const m of U.met) { const k = t - m.t0; if (k < 0 || k > 21) continue; const fy = (m.y ?? U.y) - 10, u = k / 22, x = m.x - 330 * (1 - u), y = fy - 760 * (1 - u); c.fillStyle = '#ff6a1a'; q([x + 34, y + 24, x - 60, y - 60, x - 190, y - 400, x + 20, y - 110, x + 40, y - 20]); c.fill(); c.fillStyle = '#ffd23f'; q([x + 24, y + 18, x - 30, y - 50, x - 110, y - 250, x + 16, y - 80, x + 28, y - 12]); c.fill(); c.fillStyle = INK; disc(x, y, 42); c.fillStyle = '#5a2b3c'; disc(x, y, 37); c.fillStyle = '#ff8a1f'; disc(x + 12, y + 12, 17); }
  },
  ziko(U, t) {
    c.fillStyle = '#1a1838'; for (let i = 0; i < 9; i++) disc(U.x + (i - 4) * 120 + sin(t * .05 + i) * 20, U.y - 570 + (i % 3) * 26, 120, 62); c.fillStyle = '#35306a'; for (let i = 0; i < 8; i++) disc(U.x + (i - 3.5) * 124, U.y - 596 + (i % 2) * 20, 92, 40);
    if (U.zig && t < 58) { const Z = U.zig; for (let i = 1; i < Z.length; i++) trace(zig(...Z[i - 1], ...Z[i], 6, 44), [[20, 'rgba(255,184,0,.75)'], [9, '#fff27a'], [3.5, '#fff']]); }
    if (t % 5 < 2 && t < 56) trace(zig(U.x + sin(t * 9) * 260, U.y - 560, U.x + sin(t * 5) * 240, U.y, 9, 90), [[9, '#ffb800'], [3.5, '#fff']]);
    if (t >= 57) {
      const k = t - 57, w = 1 - cl(k / 20); c.fillStyle = 'rgba(255,242,122,.3)'; c.fillRect(U.x - 190 * w, U.y - 900, 380 * w, 900);
      const P = zig(U.x, U.y - 900, U.x, U.y, 11, 110); trace(P, [[120 * w, '#ffb800'], [76 * w, '#fff27a'], [40 * w, '#fff']]);
      for (let i = 2; i < 10; i += 2) trace(zig(...P[i], P[i][0] + (i % 4 ? 1 : -1) * (150 + k * 9), P[i][1] + 130, 4, 50), [[15 * w, '#ffb800'], [6 * w, '#fff']]);
      for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(U.x, U.y, (90 + k * 24) * (1 - i * .24), (22 + k * 4) * (1 - i * .24), 0, 0, 7); c.lineWidth = 13 * w; c.strokeStyle = i ? '#fff' : '#ffd23f'; c.stroke(); }
    }
  },
  isae(U, t) {
    const X = U.x, Y = U.by ?? U.y; c.globalAlpha = cl((96 - t) / 12);
    // La vague
    for (const [d, h, col] of [[60, 200, '#0d5f9e'], [0, 160, '#1f9fd6'], [-70, 104, '#7fe0f5']]) { c.save(); c.translate(X - U.face * (90 + d * .4), U.y + 30); c.scale(U.face, 1); c.fillStyle = col; q([-760, 30, -520, -h * .25, -300, -h * .5, -60, -h * 1.1, 110, -h, 200, -h * .82, 190, -h * .42, 130, -h * .66, 96, -h * .3, 120, 0, 250, 30]); c.fill(); if (d < 60) { c.fillStyle = '#fff'; for (let i = 0; i < 6; i++) disc(196 - i * 27, -h * (.6 + i * .085) + sin(t * .4 + i) * 5, 17 - i); } c.restore(); }
    // La baleine d'écume
    const a = cos(min(1, t / 88) * PI) * -.62; c.save(); c.translate(X, Y); c.scale(U.face, 1); c.rotate(a); c.strokeStyle = INK; c.lineWidth = 7; c.lineJoin = 'round';
    const tail = sin(t * .22) * 24; c.fillStyle = '#1577b8'; q([-200, 0, -290, -20, -330, tail, -350, tail - 60, -440, tail - 76, -400, tail - 10, -372, tail + 8, -400, tail + 40, -430, tail + 88, -340, tail + 66, -316, tail + 30, -260, 50, -180, 40]); c.stroke(); c.fill();
    q([-260, 10, -150, -112, 30, -118, 190, -116, 232, -10, 236, 66, 130, 84, -90, 112, -260, 10]); c.stroke(); c.fillStyle = '#1f9fd6'; c.fill();
    c.fillStyle = '#d9fbff'; q([232, 4, 236, 66, 130, 84, -40, 106, -170, 52, 40, 60, 232, 4]); c.fill(); c.strokeStyle = '#8fdcf0'; c.lineWidth = 4; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(212 - i * 34, 20 + i * 7); c.quadraticCurveTo(120 - i * 34, 74, 30 - i * 26, 66 + i * 3); c.stroke(); }
    c.fillStyle = '#6fd2f0'; q([-150, -66, 0, -106, 150, -84, 20, -92, -150, -66]); c.fill(); c.fillStyle = INK; disc(168, -16, 11, 13); c.fillStyle = '#fff'; disc(171, -21, 4);
    c.fillStyle = '#1577b8'; c.strokeStyle = INK; c.lineWidth = 6; q([50, 50, 40, 120, -50, 150 + sin(t * .2) * 16, -30, 90, -20, 52]); c.stroke(); c.fill(); c.restore();
    c.fillStyle = '#e8fdff'; for (let i = 0; i < 16; i++) { const k = (t * 3 + i * 23) % 130; c.globalAlpha = 1 - k / 130; disc(X - U.face * (i * 26 - 60), Y - 110 - k + (i % 4) * 30, 4 + i % 5 * 2.4); }
  },
  vesper(U, t) {
    const X = U.x, Y = U.y0 - 64;
    for (const k of U.cut || []) { const u = (t - k.t) / 16; if (u > 1) continue; c.save(); c.translate(k.x, k.y); c.rotate(k.a); const L = 560 * out(cl(u * 3)), h = 24 * (1 - u); for (const [z, col] of [[1.7, '#e8447f'], [1, '#fff']]) { c.fillStyle = col; q([-L, 0, 0, -h * z, L, 0, 0, h * z, -L, 0]); c.fill(); } c.restore(); }
    const k = t - 44; if (k < 0) return;
    const open = k < 16 ? out(cl(k / 9)) : 1 - cl((k - 16) / 3), fade = cl((84 - t) / 12), s = 1.55; c.globalAlpha = fade * cl(k / 5); c.save(); c.translate(X - U.face * 120, Y); c.scale(U.face * s, s);
    c.strokeStyle = '#ffe0ec'; c.lineWidth = 5; c.lineJoin = 'round';
    // mâchoire du bas, puis tête
    c.save(); c.rotate(open * .62); c.fillStyle = '#b52a68'; q([-70, 16, 20, 74, 190, 44, 200, 26, 176, 20, 40, 26, -70, 16]); c.stroke(); c.fill(); c.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(46 + i * 22, 25); c.lineTo(56 + i * 22, -4 - (i > 3 ? 12 : 0)); c.lineTo(66 + i * 22, 23); c.fill(); } c.restore();
    c.save(); c.rotate(-open * .42); c.fillStyle = '#e8447f'; q([-100, 30, -150, -50, -110, -110, -130, -190, -84, -226, -50, -170, -26, -132, 0, -170, 10, -220, 44, -170, 40, -104, 130, -70, 208, -24, 218, 6, 190, 14, 60, 22, -100, 30]); c.stroke(); c.fill(); c.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(56 + i * 24, 15); c.lineTo(67 + i * 24, 46 + (i > 3 ? 16 : 0)); c.lineTo(78 + i * 24, 13); c.fill(); }
    c.fillStyle = '#5b1040'; q([-30, -64, 20, -104, 84, -66, 40, -40, -30, -64]); c.fill(); c.fillStyle = '#ffe36b'; q([-8, -66, 26, -92, 66, -64, 30, -56, -8, -66]); c.fill(); c.fillStyle = INK; disc(32, -70, 5, 11); c.fillStyle = '#ffb7d5'; q([-90, -10, -40, -20, 10, 6, -40, 4, -90, -10]); c.fill(); c.restore(); c.restore();
  },
  tok(U, t) {
    const X = U.x, Y = U.y, top = Y - 1100;
    if (t <= 24) { const r = 150 - t * 3; c.strokeStyle = '#ff3d5a'; c.lineWidth = 7; c.save(); c.translate(X, Y - 40); c.rotate(t * .06); for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(0, 0, r, i * PI / 2 + .25, i * PI / 2 + 1.3); c.stroke(); c.beginPath(); c.moveTo(cos(i * PI / 2) * (r - 26), sin(i * PI / 2) * (r - 26)); c.lineTo(cos(i * PI / 2) * (r + 22), sin(i * PI / 2) * (r + 22)); c.stroke(); } c.restore(); c.fillStyle = 'rgba(255,61,90,.5)'; c.fillRect(X - 3, top, 6, 1100); }
    else {
      const w = 88 * out(cl((t - 24) / 6)) * cl((112 - t) / 8) + sin(t * 1.9) * 5;
      for (const [z, col] of [[1.45, 'rgba(255,170,70,.35)'], [1, '#ff8a2a'], [.74, '#ffe08a'], [.42, '#fff']]) { c.fillStyle = col; c.beginPath(); c.moveTo(X - w * z, top); c.lineTo(X + w * z, top); c.lineTo(X + w * z, Y - 20); c.quadraticCurveTo(X, Y + 34 * z, X - w * z, Y - 20); c.fill(); }
      for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(X, top + ((t * 34 + i * 160) % 1100), w * 1.2, 18, 0, 0, PI); c.lineWidth = 7; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke(); }
      for (let i = 0; i < 12; i++) { const a = i * 2.4 + t, k = (t * 7 + i * 31) % 120; c.fillStyle = i % 2 ? '#ffd23f' : '#fff'; disc(X + cos(a) * (w + k), Y - k * .8, 9 - k * .07); }
      c.fillStyle = 'rgba(255,240,200,.8)'; disc(X, Y, w * 2, 20);
    }
    // Le satellite
    c.save(); c.translate(X, Y - 610); c.strokeStyle = INK; c.lineWidth = 6; c.lineJoin = 'round'; for (const s of [-1, 1]) { c.fillStyle = '#1f7fae'; c.beginPath(); c.roundRect(s > 0 ? 62 : -202, -34, 140, 50, 5); c.stroke(); c.fill(); c.fillStyle = '#7fd0ee'; for (let i = 0; i < 4; i++) c.fillRect((s > 0 ? 68 : -196) + i * 33, -28, 27, 16); } c.fillStyle = '#d98b4a'; c.beginPath(); c.roundRect(-64, -62, 128, 92, 16); c.stroke(); c.fill(); c.fillStyle = '#f3b67c'; c.fillRect(-50, -54, 100, 15); c.fillStyle = '#23b39b'; c.beginPath(); c.moveTo(-40, 30); c.lineTo(40, 30); c.lineTo(56, 64); c.lineTo(-56, 64); c.closePath(); c.stroke(); c.fill(); c.fillStyle = t % 8 < 4 ? '#ff3d5a' : '#fff'; disc(0, -8, 15); c.restore();
  },
};
G.ultTint = (ctx, w, W, H) => { if (!w.U) return; const U = w.U, a = w.cine ? 1 : cl((U.life - U.t) / 14); ctx.globalAlpha = a; ctx.fillStyle = TINT[U.kind]; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; };
G.ultBack = (ctx, w) => { if (!w.U || w.cine) return; c = ctx; c.save(); BACK[w.U.kind]?.(w.U, w.U.t); c.restore(); };
G.ultFront = (ctx, w) => { if (!w.U || w.cine) return; c = ctx; c.save(); FRONT[w.U.kind](w.U, w.U.t); c.restore(); };

// --- Le géant de l'arène attaque
const DANGER = 'rgba(255,40,70,';
G.geantDessin = (ctx, w) => {
  const g = w.G; if (!g || w.cine) return; c = ctx; c.save(); const t = g.t, d = G.GEANT[g.id], p = .3 + abs(sin(t * .25)) * .35;
  if (d.sweep) {
    if (t < 100) { c.fillStyle = DANGER + p * cl(t / 20) * .7 + ')'; c.fillRect(-2000, g.y - d.r, 4000, d.r * 2); c.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { const x = ((i * 380 + t * 14) % 3400 - 1700) * g.dir; c.beginPath(); c.moveTo(x, g.y - 22); c.lineTo(x + 30 * g.dir, g.y); c.lineTo(x, g.y + 22); c.lineTo(x + 12 * g.dir, g.y); c.fill(); } }
    if (t > 80) G[{ kites: 'dragonMonde', canyon: 'bisonMonde' }[g.id] || 'trainMonde'](c, g.x, g.y, g.dir, t);
  } else for (const s of g.S) {
    const k = t - s.t0 - d.warn, r = d.r;
    if (k < 0) { const u = 1 + k / d.warn; c.fillStyle = DANGER + p + ')'; c.fillRect(s.x - r * u, -900, r * 2 * u, 1500); c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.ellipse(s.x, 0, r * (1.6 - u * .6), 16, 0, 0, 7); c.stroke(); }
    if (k > 26) continue; const f = cl((26 - k) / 9);
    if (g.id === 'forge' && k > -14) { // poing du titan
      const y = k < 0 ? -40 + k * 62 : -40 - max(0, k - 14) * 50; c.save(); c.translate(s.x, y); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 8; c.fillStyle = '#451527'; q([-62, -120, -80, -500, -70, -1300, 0, -1310, 70, -1300, 80, -500, 62, -120]); c.stroke(); c.fill(); c.fillStyle = '#5e2035'; q([-104, 20, -124, -80, -70, -140, 0, -160, 80, -136, 122, -80, 104, 24, 0, 52, -104, 20]); c.stroke(); c.fill(); for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#6d2a40' : '#7a3148'; c.beginPath(); c.roundRect(-98 + i * 50, -18, 46, 58, 16); c.stroke(); c.fill(); } for (const [lw, col] of [[13, '#e5341a'], [5, '#ffd257']]) { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); c.moveTo(-50, -120); c.lineTo(-20, -80); c.lineTo(-40, -36); c.moveTo(-20, -80); c.lineTo(40, -60); c.lineTo(62, -104); c.moveTo(10, -200); c.lineTo(-20, -330); c.lineTo(24, -460); c.lineTo(-10, -640); c.stroke(); } c.restore();
    } else if (g.id === 'baleine' && k >= 0) { const h = 760 * out(cl((k + 1) / 7)), W = r * f; for (const [z, col] of [[1, '#1f7fc4'], [.68, '#7fd8f5'], [.34, '#fff']]) { c.fillStyle = col; q([s.x - W * z, 10, s.x - W * z * .7, -h * .5, s.x - W * z * 1.6, -h * (.8 + z * .2), s.x, -h * 1.1 - 20 * z, s.x + W * z * 1.6, -h * (.8 + z * .2), s.x + W * z * .7, -h * .5, s.x + W * z, 10]); c.fill(); } c.fillStyle = '#eafcff'; for (let i = 0; i < 9; i++) disc(s.x + (i - 4) * (12 + k * 3), -h + abs(i - 4) * 26 + k * 5, 15 - i % 3 * 3);
    } else if (g.id === 'abysses' && k >= -4) { const h = 520 * out(cl((k + 5) / 8)) * (.3 + f * .7), sw = sin(t * .3) * 26; c.lineCap = 'round'; c.lineJoin = 'round'; for (const [lw, col] of [[1.25, INK], [1, '#b5306a'], [.55, '#ff7ac0']]) for (let i = 0; i < 9; i++) { const u = i / 9, v = (i + 1) / 9; c.beginPath(); c.moveTo(s.x + sin(u * 5 + t * .2) * u * 34, 260 - u * (h + 260)); c.lineTo(s.x + sin(v * 5 + t * .2) * v * 34 + (i === 8 ? sw : 0), 260 - v * (h + 260)); c.lineWidth = 92 * (1 - u * .72) * lw; c.strokeStyle = col; c.stroke(); } c.fillStyle = '#9ffbe8'; for (let i = 1; i < 8; i++) disc(s.x + sin(i / 9 * 5 + t * .2) * i / 9 * 34 + 14, 260 - i / 9 * (h + 260), 9 - i * .7);
    } else if (g.id === 'orbite' && k > -16) { if (k < 1) { const u = -k, x = s.x + u * 24, y = -30 - u * 52; c.fillStyle = 'rgba(127,245,255,.6)'; q([x - 40, y + 20, x + 120, y - 160, x + 330, y - 660, x + 60, y - 120, x + 40, y - 30]); c.fill(); c.fillStyle = INK; disc(x, y, 56); c.fillStyle = '#8fb6c4'; disc(x, y, 50); c.fillStyle = '#4d7388'; disc(x + 14, y + 12, 34); c.fillStyle = '#d9feff'; disc(x - 14, y - 16, 14); } else { c.globalAlpha = f; c.strokeStyle = '#7ff5ff'; c.lineWidth = 14 * f; c.beginPath(); c.ellipse(s.x, -10, r + k * 9, 40 + k * 3, 0, 0, 7); c.stroke(); c.globalAlpha = 1; } }
    else if (g.id === 'neige' && k >= -3) { // pics de glace
      const h = out(cl((k + 4) / 6)) * (.25 + f * .75); for (const [dx, H, L, a] of [[-62, 250, 30, -.3], [58, 280, 32, .28], [-28, 430, 38, -.1], [30, 400, 36, .1], [0, 560, 46, 0]]) { c.save(); c.translate(s.x + dx * .8, 40); c.rotate(a); c.fillStyle = INK; q([-L - 6, 0, -L * .8, -H * h * .5, 0, -H * h - 16, L * .8, -H * h * .5, L + 6, 0]); c.fill(); for (const [col, P] of [['#bff0ff', [-L, 0, -L * .62, -H * h * .6, 0, -H * h, 0, 0]], ['#4aa3e0', [0, 0, 0, -H * h, L * .62, -H * h * .6, L, 0]], ['#fff', [-L * .7, 0, -L * .4, -H * h * .55, 0, -H * h, -L * .3, 0]]]) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < P.length; i += 2) c.lineTo(P[i], P[i + 1]); c.fill(); } c.restore(); }
      c.fillStyle = '#fff'; for (let i = 0; i < 10; i++) disc(s.x + (i - 4.5) * (18 + k * 2.4), -20 - sin(cl(k / 26) * PI) * (70 + i % 3 * 50), (12 - i % 4 * 2) * f);
    } else if (g.id === 'neon' && k >= -8) { // rayon du mécha
      const L = r * (k < 0 ? .12 : f * (1 + sin(t * 1.7) * .08)); c.globalCompositeOperation = 'lighter'; for (const [z, col] of [[1.7, 'rgba(255,40,140,.28)'], [1.15, 'rgba(40,220,255,.6)']]) { c.fillStyle = col; c.fillRect(s.x - L * z, -1300, L * 2 * z, 1700); } c.globalCompositeOperation = 'source-over'; c.fillStyle = '#eafffb'; c.fillRect(s.x - L * .62, -1300, L * 1.24, 1700);
      if (k >= 0) { c.strokeStyle = '#ff3d9a'; c.lineWidth = 10 * f; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(s.x, -8 - i * 150 - k * 8, r * (1.3 + k * .05), 24 + k, 0, 0, 7); c.stroke(); } c.fillStyle = '#5ff0ff'; for (let i = 0; i < 10; i++) c.fillRect(s.x + (i - 4.5) * (14 + k * 4), -30 - (i * 53 % 90) - k * 6, 12 * f, 12 * f); }
    }
  }
  c.restore();
};

// Bandeau plein écran au déclenchement : k va de 0 à 62.
const POSE = { trident: 'thrust', faux: 'fauche', poings: 'claque', arcvol: 'shootup', plasma: 'leve', perle: 'leve', lames: 'croise', cle: 'deuxmains', lance: 'slam', marteau: 'slam', hache: 'slam', gants: 'uppercut', arc: 'shoot', dagues: 'spin', eventails: 'spin', canon: 'cannon', chaine: 'thrust', orbe: 'cannon', bouclier: 'thrust' };
let big = null;
G.cutin = (ctx, w, W, H, d) => {
  if (!w.cine || !w.U) { big = null; return; }
  c = ctx; const f = w.U.own, ch = f.ch, k = 62 * (1 - w.cine / w.U.c0), inn = out(cl(k / 9)), go = cl((k - 52) / 10), s = Math.min(W, H * 1.5), h = Math.min(H * .5, W * .62) * inn * (1 - go), y = H * .47;
  if (!big || big.ch !== ch) big = { ch, k: f.k, i: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, gr: 1, st: 'attack', t: 0, inv: 0, charge: 0, stun: 0, a: { an: POSE[f.k.type], su: 26, ac: 60, re: 9, hb: [] } };
  c.save(); c.fillStyle = `rgba(12,8,24,${.62 * inn * (1 - go)})`; c.fillRect(0, 0, W, H); c.translate(W / 2, y); c.rotate(-.07);
  c.fillStyle = INK; c.fillRect(-W, -h / 2 - 9 * d, W * 2, h + 18 * d); c.beginPath(); c.rect(-W, -h / 2, W * 2, h); c.clip(); c.fillStyle = ch.col; c.fillRect(-W, -h / 2, W * 2, h);
  c.fillStyle = G.shade(ch.col); for (let i = 0; i < 16; i++) { const yy = -h / 2 + (i * 73 % 100) / 100 * h, L = W * (.3 + (i * 37 % 50) / 100), x = W - ((k * W * .055 + i * W * .23) % (W * 2.4)); c.fillRect(x, yy, L, h * (.012 + (i % 4) * .012)); }
  c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 7; i++) { const x = W - ((k * W * .09 + i * W * .37) % (W * 2.6)); c.fillRect(x, -h / 2 + (i * 41 % 100) / 100 * h, W * .3, h * .012); }
  const z = Math.min(H * .5, W * .62) / 92, X = -W * .27 + (1 - inn) * -W * .6 + k * W * .0008; c.save(); c.translate(X, z * 66); c.scale(z, z); big.t = Math.min(k, 34); G.fighter(c, big, { s: 1.12 / ch.taille }); c = ctx; c.restore();
  const tx = W * .47 - (1 - out(cl((k - 6) / 10))) * -W * .9, max = W * .56; c.textAlign = 'right'; c.lineJoin = 'round'; let fs = Math.min(s * .1, h * .3); c.font = `400 ${fs}px "Bowlby One",Impact,sans-serif`; const m = c.measureText(ch.ult.nom).width; if (m > max) { fs *= max / m; c.font = `400 ${fs}px "Bowlby One",Impact,sans-serif`; }
  c.lineWidth = fs * .3; c.strokeStyle = INK; c.strokeText(ch.ult.nom, tx, fs * .3); c.fillStyle = '#fff6e3'; c.fillText(ch.ult.nom, tx, fs * .3); c.font = `800 ${Math.max(fs * .4, 13 * d)}px Rubik,sans-serif`; c.lineWidth = fs * .16; c.strokeText(ch.nom, tx, -fs * .85); c.fillStyle = '#ffd23f'; c.fillText(ch.nom, tx, -fs * .85);
  c.restore();
};
}
