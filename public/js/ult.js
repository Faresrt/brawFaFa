// Attaques ultimes : la mise en scène plein écran, puis l'effet dans l'arène.
{
const { sin, cos, max, min, abs, PI } = Math, INK = G.INK;
let c;
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, out = t => 1 - (1 - t) ** 3;
const q = p => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) c.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); c.closePath(); };
const disc = (x, y, r, s = r, a = 0) => { c.beginPath(); c.ellipse(x, y, r, s, a, 0, 7); c.fill(); };
const zig = (x, y, X, Y, n, w) => { const p = [[x, y]]; for (let i = 1; i < n; i++) p.push([x + (X - x) * i / n + (Math.random() - .5) * w, y + (Y - y) * i / n + (Math.random() - .5) * w * .4]); p.push([X, Y]); return p; };
const trace = (p, L) => { c.lineCap = c.lineJoin = 'round'; for (const [w, col] of L) { c.beginPath(); p.forEach(a => c.lineTo(...a)); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } };
const TINT = { nara: 'rgba(8,60,72,.45)', bram: 'rgba(60,8,14,.55)', ziko: 'rgba(16,14,40,.68)', isae: 'rgba(4,44,84,.5)', vesper: 'rgba(24,4,30,.86)', tok: 'rgba(6,30,34,.6)' };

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
};
const FRONT = {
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
const POSE = { lance: 'slam', marteau: 'slam', hache: 'slam', faux: 'slash', gants: 'uppercut', arc: 'shoot', dagues: 'spin', eventails: 'spin', canon: 'cannon', chaine: 'thrust', orbe: 'cannon', bouclier: 'thrust' };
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
