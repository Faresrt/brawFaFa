// Moteur de combat, sans aucun affichage : G.world() crée une partie, G.step() avance d'une image.
{
const GR = .74, HW = 18, HH = 82;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
// Calculs identiques sur tous les navigateurs : indispensable pour que deux joueurs en ligne voient le même combat.
const TAU = Math.PI * 2, hyp = (x, y) => Math.sqrt(x * x + y * y);
const sin = x => { x -= TAU * Math.round(x / TAU); if (x > Math.PI / 2) x = Math.PI - x; else if (x < -Math.PI / 2) x = -Math.PI - x; const q = x * x; return x * (1 - q / 6 * (1 - q / 20 * (1 - q / 42 * (1 - q / 72 * (1 - q / 110 * (1 - q / 156 * (1 - q / 210))))))); };
const cos = x => sin(x + Math.PI / 2);
// Hasard tiré d'une graine rangée dans le combat.
const alea = w => { let t = w.rs = w.rs + 0x6D2B79F5 | 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
G.clamp = clamp; G.alea = alea;
G.noInput = () => ({ x: 0, y: 0, jump: 0, light: 0, heavy: 0, dodge: 0, ult: 0, swap: 0 });

function fighter(ch, i, o) {
  const wi = o.wi || 0;
  return { ch, i, ...o, wi, k: ch.armes[wi], scd: 0, relais: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, gr: null, jumps: 2, rec: 1, gel: 0, wall: 0, walls: 3, dmg: 0, st: 'free', t: 0, a: null, hit: [],
    stun: 0, inv: 0, dcd: 0, drop: 0, charge: 0, combo: 0, comboT: 0, by: -1, byT: 0, ult: 0, seq: [], hist: [], buf: { jump: 0, light: 0, heavy: 0, dodge: 0, ult: 0, swap: 0 }, old: G.noInput(), inp: G.noInput(),
    S: { deg: 0, ko: 0, combo: 0, chutes: 0, blocs: 0, geants: 0, noms: 0 } };
}
// joueurs : [{ch, team, ai, stocks, scale}]
// Hauteur de la surface d'un bloc ou d'une butte à la position x.
const solY = G.solY = (p, x) => { if (!p.r) return p.y; const P = p.pts; if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const [a, b] = P[i - 1], [c, d] = P[i]; return b + (d - b) * (x - a) / (c - a); } return P[P.length - 1][1]; };
const buttes = G.buttes = st => (st.bu || []).map(pts => { const a = pts[0][0], b = pts[pts.length - 1][0], Y = pts.map(p => p[1]); return { r: 1, pts, x: (a + b) / 2, w: b - a, y: Math.min(...Y), base: Math.max(...Y), h: 0, dx: 0, dy: 0 }; });
// Places de départ. En équipes, chacune a son côté.
function depart(stage, J, w) {
  const eq = J.some((j, i) => J.some((q, k) => k !== i && (q.team ?? k) === (j.team ?? i))) && J.length > 3; if (!eq) return J.map((_, i) => stage.sp[i]);
  const n = [0, 0], cote = [-1, 1].map(s => { const p = stage.sp.filter(x => x * s > 0).sort((a, b) => Math.abs(a) - Math.abs(b)); return [p[0], p[1], (p[0] + p[1]) / 2]; });
  return J.map(j => { let x = cote[j.team][n[j.team]++ % 3]; for (let d = 0; !sol(w, x) && d < 40; d++) x += (d % 2 ? 1 : -1) * d * 12; return x; });
}
G.world = (stage, joueurs, o = {}) => {
  const w = { colere: 0, stage, B: stage.B, bu: buttes(stage), pl: stage.pl.map(p => ({ ...p, x0: p.x, y0: p.y, dx: 0, dy: 0 })), F: [], P: [], ev: [], t: 0, stop: 0, slow: 0, over: 0, limit: 60 * 60 * 5, rs: Math.random() * 2147483647 | 0, ...o };
  w.sol = w.pl.filter(p => p.s).map(p => { const n = Math.round(p.w / 75), l = p.w / n; 
    // Les dalles sous une butte ou sous un autre bloc ne se cassent pas.
    const couvert = x => [...w.bu.map(b => [b.x, b.w, b.base]), ...w.pl.filter(q => q.s && q !== p).map(q => [q.x, q.w, q.y + q.h])].some(([a, b, y]) => Math.abs(y - p.y) < 6 && Math.abs(x - a) < (b + l) / 2 - 4);
    const c = Array.from({ length: n }, (_, i) => { const x = p.x - p.w / 2 + l * (i + .5); return { x, hp: 3, t: 0, dur: couvert(x) ? 1 : 0 }; });
    return { p, l, max: Math.max(1, Math.floor(c.filter(c => !c.dur).length * .4)), c };
  });
  w.mob = w.pl.filter(p => !p.s); refaire(w);
    const places = depart(stage, joueurs, w);
  joueurs.forEach((j, i) => {
    const f = fighter(j.ch, i, { team: i, stocks: 3, ai: null, ...j });
    f.x = places[i]; f.face = f.x < 0 ? 1 : -1; f.gr = sol(w, f.x); f.y = solY(f.gr, f.x);
    w.F.push(f);
  });
  return w;
};
// Le sol ferme le plus haut à cet endroit.
const sol = (w, x) => { let b = null; for (const p of w.pl) if ((p.s || p.r) && Math.abs(x - p.x) <= p.w / 2 && (!b || solY(p, x) < solY(b, x))) b = p; return b; };
// --- Sol destructible : chaque bloc plein est découpé en dalles de 3 points de vie, qui repoussent après un moment.
function refaire(w) {
  const segs = [];
  for (const s of w.sol) for (let i = 0; i < s.c.length; i++) if (s.c[i].hp > 0) { let j = i; while (s.c[j + 1]?.hp > 0) j++; const a = s.c[i].x - s.l / 2, b = s.c[j].x + s.l / 2; segs.push({ ...s.p, x: (a + b) / 2, w: b - a, dx: 0, dy: 0 }); i = j; }
  w.pl = [...w.bu, ...segs, ...w.mob];
  for (const f of w.F) if (f.gr && f.gr.s) f.gr = segs.find(p => p.y === f.gr.y && Math.abs(f.x - p.x) < p.w / 2 + 8) || null;
}
function casser(w, x, y, n, by) {
  for (const s of w.sol) if (Math.abs(x - s.p.x) < s.p.w / 2 && Math.abs(y - s.p.y) < 70) {
    const i = Math.min(s.c.length - 1, Math.floor((x - s.p.x + s.p.w / 2) / s.l)), c = s.c[i]; if (c.hp <= 0 || c.dur) return 0;
    c.hp -= n; if (c.hp <= 0 && s.c.filter(q => q !== c && q.hp <= 0).length >= s.max) c.hp = 1;
    if (c.hp > 0) { w.ev.push({ k: 'fissure', x: c.x, y: s.p.y }); return 0; }
    c.hp = 0; c.t = 620; refaire(w); w.ev.push({ k: 'casse', x: c.x, y: s.p.y, l: s.l, s, by });
    if (by) { by.S.blocs++; by.ult = Math.min(100, by.ult + 5); }
    if (!w.G && !w.over) { w.colere = Math.min(100, w.colere + 28); if (w.colere >= 100 && by) reveil(w, by); }
    return 1;
  }
  return 0;
}
function repousse(w) {
  let ch = 0;
  for (const s of w.sol) for (const c of s.c) if (c.hp <= 0 && --c.t <= 0) {
    if (w.F.some(f => f.st !== 'ko' && Math.abs(f.x - c.x) < s.l / 2 + 26 && f.y > s.p.y - 2 && f.y - 90 < s.p.y + s.p.h)) c.t = 12; else { c.hp = 3; ch = 1; }
  }
  if (ch) refaire(w);
}
// --- Le géant de l'arène. Deux familles : il traverse l'écran (dragon, train), ou il frappe des colonnes annoncées au sol.
const GEANT = { kites: { sweep: 1, v: 25, r: 78 }, toits: { sweep: 1, v: 31, r: 52, sol: 1 }, baleine: { n: 5, pas: 22, r: 62, warn: 40 }, abysses: { n: 5, pas: 20, r: 56, warn: 38 }, forge: { n: 3, pas: 40, r: 104, warn: 46, casse: 3 }, orbite: { n: 7, pas: 15, r: 76, warn: 40, casse: 1 }, neige: { n: 6, pas: 20, r: 68, warn: 40, casse: 1 }, canyon: { sweep: 1, v: 28, r: 74, sol: 1 }, neon: { n: 6, pas: 18, r: 62, warn: 38, casse: 1 } };
G.GEANT = GEANT;
function reveil(w, f) { w.colere = 0; f.S.geants++; w.G = { id: w.stage.id, own: f, team: f.team, t: 0, S: [], hit: [], dir: alea(w) < .5 ? 1 : -1, y: -60 }; w.ev.push({ k: 'geant', f, id: w.stage.id }); }
G.reveil = reveil;
function geant(w) {
  const g = w.G, d = GEANT[g.id], t = ++g.t, foes = w.F.filter(o => o.team !== g.team && o.st !== 'ko'), ok = o => !(o.inv > 0) && !(o.st === 'dodge' && o.t > 1 && o.t < 16);
  const coup = (o, dir, ang, dmg = 17) => { hurt(w, g.own, o, { dmg, kb: 12, ks: 12, ang, sig: 1, ult: 1 }, dir, 1, 1); };
  if (d.sweep) {
    if (t < 70) { const o = foes[0]; if (o) g.y = d.sol ? clamp(o.y - 34, -400, 40) : clamp(o.y - 42, -430, -46); }
    g.x = -g.dir * (w.B.x + 380) + g.dir * Math.max(0, t - 88) * d.v;
    if (t > 88) for (const o of foes) if (!g.hit.includes(o.i) && ok(o) && Math.abs(o.x - g.x) < 110 && Math.abs(o.y - 42 - g.y) < d.r + 30) { g.hit.push(o.i); coup(o, g.dir, 48); }
    if (t > 88 + (w.B.x + 380) * 2 / d.v) w.G = null;
  } else {
    const i = (t - 60) / d.pas; if (i >= 0 && i < d.n && Number.isInteger(i)) { const o = foes[i % Math.max(1, foes.length)]; g.S.push({ x: clamp((o ? o.x + o.vx * 10 : 0) + (i % 2 ? (alea(w) - .5) * 220 : 0), 640 - w.B.x, w.B.x - 640), t0: t }); }
    for (const s of g.S) if (t - s.t0 === d.warn) { w.ev.push({ k: 'frappe', x: s.x, id: g.id, r: d.r }); for (const o of foes) if (ok(o) && Math.abs(o.x - s.x) < d.r + 14 && o.y > -760 && o.y < 260) coup(o, Math.sign(o.x - s.x) || 1, 76, g.id === 'forge' ? 22 : 14); if (d.casse) { casser(w, s.x, 0, d.casse); if (d.casse > 2) casser(w, s.x + 75, 0, 2); } }
    if (t > 60 + d.n * d.pas + d.warn + 30) w.G = null;
  }
}
function changer(w, f) {
  f.buf.swap = 0; if (f.scd > 0) return 0;
  f.wi = (f.wi + 1) % f.ch.armes.length; f.k = f.ch.armes[f.wi]; f.scd = 40; f.seq = []; w.ev.push({ k: 'arme', f });
  // Relais : changer d'arme sur un coup réussi relance une nouvelle suite.
  if (f.st === 'attack') { end(f); f.relais = 24; f.S.relais = (f.S.relais || 0) + 1; f.ult = Math.min(100, f.ult + 4); w.ev.push({ k: 'relais', f }); }
  return 1;
}
const floorAt = G.floorAt = (w, x, y) => { let b = null; for (const p of w.pl) if (Math.abs(x - p.x) < p.w / 2 + 6) { const h = solY(p, x); if (h >= y - 4 && (!b || h < solY(b, x))) b = p; } return b; };

function start(w, f, k, suite) {
  const a = f.k.m[k];
  f.seq = suite ? [...f.seq, k] : [k]; f.mag = (suite || f.relais > 0) && !a.proj ? f.last : null; f.relais = 0; f.id = (f.id || 0) + 1;
  f.st = 'attack'; f.a = a; f.t = 0; f.hit = []; f.charge = 0; f.hits = 0; f.fin = 0; f.want = 0;
  if (a.rec) f.rec = 0;
  w.ev.push({ k: 'swing', f, a });
}
// Suites : après un coup qui touche, on peut enchaîner sur un coup léger d'une autre direction, ou finir par Spé.
function chain(f) {
  const a = f.a, d = Math.abs(f.inp.x) > .4 ? 's' : f.inp.y > .5 ? 'd' : 'n', ok = k => k && !f.seq.includes(k) ? k : null;
  if (a.sig || a.fort || f.seq.length > 5) return null;
  if (f.gr) {
    if (f.want === 'light') {
      if (a.next && d === 'n') return a.next;
      if (!f.hits) return null;
      return a.k === 'sL' && d === 's' ? ok('sL2') : ok({ n: 'n1', s: 'sL', d: 'dL' }[d]);
    }
    return f.hits ? a.k === 'dL' ? 'dH' : 'nH' : null;
  }
  if (!f.hits) return null;
  return f.want === 'light' ? ok({ n: 'nA', s: 'sA', d: 'dA' }[d]) : d === 'd' ? 'gp' : f.rec ? 'rec' : null;
}
function pick(f, heavy, air) {
  const { x, y } = f.inp, sx = Math.abs(x) > .4, up = y < -.5, dn = y > .5;
  if (sx && !(up && heavy && air)) f.face = Math.sign(x);
  if (heavy) return air ? (dn ? 'gp' : f.rec ? 'rec' : null) : dn ? 'dS' : sx ? 'sS' : 'nS';
  return air ? (dn ? 'dA' : sx ? 'sA' : 'nA') : dn ? 'dL' : sx ? 'sL' : 'n1';
}
function spawn(w, f, d, side) {
  const face = f.face * side, s = f.ch.taille;
  w.P.push({ ...d, d, own: f, team: f.team, x: f.x + d.x * face, y: f.y + d.y * s, vx: d.vx * face, vy: d.vy || 0, face, t: 0, hit: [], mul: 1 + f.charge / 90 });
}
function hurt(w, by, f, s, dir, mul, src) {
  const chained = f.stun > 0 || f.comboT > 0;
  f.combo = chained && f.by === by.i ? f.combo + 1 : 1;
  const d = Math.round(s.dmg * mul * 10) / 10;
  f.dmg = Math.min(300, f.dmg + d); by.S.deg += d; by.S.combo = Math.max(by.S.combo, f.combo);
  f.by = by.i; f.byT = 300;
  if (!s.ult) by.ult = Math.min(100, by.ult + d * .7); f.ult = Math.min(100, f.ult + d * .35);
  // Reconnaissance des combos nommés du combattant.
  if (s.k) {
    if (f.combo === 1 || by.histOn !== f.i) { by.hist = []; by.histId = 0; by.histOn = f.i; }
    if (by.histId !== by.id) { by.histId = by.id; by.hist.push(s.k); const H = by.hist.join() + ',', c = by.k.combos.find(c => (',' + H).endsWith(',' + c.seq.join() + ',')); if (c) { f.dmg += 5; by.S.deg += 5; by.S.noms = (by.S.noms || 0) + 1; by.ult = Math.min(100, by.ult + 14); w.ev.push({ k: 'nom', by, f, c }); } }
  }
  let v = (s.kb + s.ks * f.dmg / 80) * (s.ks ? mul : 1) / f.ch.poids;
  const armored = f.st === 'attack' && f.a.armor && f.t < f.a.su + f.a.ac;
  if (armored && v < 16) v = 0;
  let ang = s.ang * Math.PI / 180;
  if (f.gr && ang < 0) ang = 1.25;
  if (v) {
    // L'orientation tenue par la victime dévie légèrement la trajectoire.
    f.vx = cos(ang) * v * dir + f.inp.x * Math.min(1.6, v * .06); f.vy = -sin(ang) * v;
    f.st = 'stun'; f.t = 0; f.a = null; f.stun = s.stun || clamp(Math.round(v * 1.45 + 5), 12, 60); f.stun0 = f.stun; f.comboT = 0;
    if (f.vy < 0) f.gr = null;
    f.face = -dir; f.rec = 1; f.jumps = Math.max(f.jumps, 1); f.tumble = v > 13;
  }
  // Arrêt sur impact : seuls les deux combattants du coup se figent, les autres continuent.
  // Les petits coups répétés d'un ultime ou d'une tornade emportent la victime sans la figer.
  const gel = src && (s.ks === 0 || s.multi) ? 0 : clamp(Math.round(2 + v * .32 + (s.sig ? 2 : 0)), 3, 13); f.gel = Math.max(f.gel, gel); if (!src) by.gel = Math.max(by.gel, gel);
  w.ev.push({ k: 'hit', x: f.x - dir * 8, y: f.y - 46, v, dir, ang, f, by, dmg: d, sig: s.sig || src, combo: f.combo });
}
const touch = (f, x, y, r) => { const s = f.ch.taille, dx = Math.max(Math.abs(x - f.x) - 21 * s, 0), dy = y - clamp(y, f.y - HH * s, f.y - 6); return dx * dx + dy * dy < r * r; };
const foe = (w, f, o) => o !== f && o.team !== f.team && o.st !== 'ko' && o.inv <= 0 && !(o.st === 'dodge' && o.t > 1 && o.t < 16);

function attack(w, f) {
  const a = f.a, s = f.ch.taille;
  if (a.sig && f.t === a.su - 1 && f.inp.heavy && f.charge < 36) { f.charge++; if (f.charge % 6 === 1) w.ev.push({ k: 'charge', f }); return; }
  f.t++;
  const k = f.t - a.su;
  if (f.t < a.su) { if (!f.gr && a.sig) { f.vy = Math.min(f.vy, .6); } if (f.gr) f.vx *= .8;
    // Aimantation légère pendant une suite, pour que le coup suivant reste à portée.
    const m = f.mag; if (m && m.stun > 0 && hyp(m.x - f.x, m.y - f.y) < 230) { f.vx = clamp((m.x - f.face * 42 - f.x) * .3, -13, 13); if (!f.gr) f.vy = clamp((m.y - f.y) * .3, -13, 13); } }
  if (k === 0) {
    w.ev.push({ k: 'strike', f, a });
    if (f.gr && f.gr.s && a.sig && !a.hold && !a.tp) casser(w, f.x + f.face * 52 * s, f.gr.y, (a.casse || 1) + f.k.casse + (f.charge > 24 ? 1 : 0), f);
    if (a.vx) f.vx = a.vx * f.face;
    if (a.vy) { f.vy = a.vy; f.gr = null; if (a.rec) f.vx = f.inp.x * f.ch.vit; }
    if (a.back) { f.vx = a.back * f.face; if (a.backy) { f.vy = a.backy; f.gr = null; } }
    if (a.tp) {
      let t = null; for (const o of w.F) if (foe(w, f, o) && (o.x - f.x) * f.face > 0 && Math.abs(o.x - f.x) < a.tp + 40 && Math.abs(o.y - f.y) < 120) if (!t || Math.abs(o.x - f.x) < Math.abs(t.x - f.x)) t = o;
      w.ev.push({ k: 'poof', x: f.x, y: f.y - 40, f });
      if (t) { const nx = t.x + f.face * 48; f.x = floorAt(w, nx, t.y) ? nx : t.x - f.face * 48; f.y = Math.min(t.y, f.y + 200); f.gr = null; f.vy = 0; f.face = Math.sign(t.x - f.x) || f.face; }
      else { let nx = f.x + a.tp * f.face; if (f.gr && !floorAt(w, nx, f.y - 90)) nx = clamp(nx, f.gr.x - f.gr.w / 2 + 20, f.gr.x + f.gr.w / 2 - 20); f.x = nx; }
      w.ev.push({ k: 'poof', x: f.x, y: f.y - 40, f });
    }
    if (a.proj) {
      if (a.max) { const mine = w.P.filter(p => p.own === f && p.kind === a.proj[0].kind); if (mine.length >= a.max) mine[0].t = mine[0].life; }
      for (const d of a.proj) { spawn(w, f, d, 1); if (d.both) spawn(w, f, d, -1); }
    }
  }
  if (k >= 0 && k < a.ac) {
    if (a.hold) { f.vx = a.hold * f.face; if (!f.gr) f.vy = 0; }
    if (a.multi && !f.gr && !a.vy) f.vy = Math.min(f.vy, .5);
    if (a.fall) {
      f.vy = a.fall; f.vx *= .8;
      if (f.gr) { f.t = a.su + a.ac; w.ev.push({ k: 'quake', x: f.x, y: f.y }); if (f.gr.s && casser(w, f.x, f.y, 2 + f.k.casse, f)) { f.gr = null; f.vy = -10; end(f); return; } }
    }
    const last = !a.multi || k >= a.ac - 5;
    if (a.multi) { if (last && !f.fin) { f.fin = 1; f.hit = []; } else if (!last && k % a.multi === 0) f.hit = []; }
    for (const h of a.hb) for (const o of w.F) if (foe(w, f, o) && !f.hit.includes(o.i) && touch(o, f.x + h[0] * f.face * s, f.y + h[1] * s, h[2] * s)) {
      f.hit.push(o.i); f.hits++; f.last = o;
      const dir = a.hb.length && Math.abs(o.x - f.x) > 30 && (a.eff === 'orb' || a.eff === 'boom') ? Math.sign(o.x - f.x) : f.face;
      if (last) hurt(w, f, o, a, dir, 1 + f.charge / 90);
      else { hurt(w, f, o, { dmg: a.md, kb: 2.4, ks: 0, ang: 65, stun: a.multi + 9 }, dir, 1); o.vx = f.vx + (f.x + f.face * 34 - o.x) * .1; }
    }
  }
  if (a.hold && k === a.ac) f.vx *= .3;
  if (k >= 1 && !a.sig && !a.fall) for (const b of ['light', 'heavy']) if (f.buf[b]) { f.want = b; f.buf[b] = 0; }
  if (f.buf.swap && f.hits && !a.sig && k >= a.ac + 1 && changer(w, f)) return;
  if (f.buf.ult && f.hits && k >= a.ac && ultime(w, f)) return;
  if (f.want && k >= a.ac + 2) {
    const q = chain(f);
    if (q) { if (Math.abs(f.inp.x) > .4) f.face = Math.sign(f.inp.x); return start(w, f, q, 1); }
  }
  // Un coup léger qui touche peut être annulé par un saut ou une esquive : c'est la base des combos.
  if (f.hits && !a.sig && k >= a.ac + 3) { if (f.buf.jump && jump(w, f)) { if (f.last && f.last.stun > 0) f.vx = clamp((f.last.x - f.x) * .06 + f.last.vx, -9, 9); return end(f); } if (f.buf.dodge && f.dcd <= 0) { end(f); return dodge(w, f); } }
  if (k >= a.ac + a.re - (f.hits ? 4 : 0)) end(f);
}
function end(f) { f.st = 'free'; f.a = null; f.t = 0; }
function jump(w, f) {
  if (f.gr) { f.buf.jump = 0; f.gr = null; f.vy = -f.ch.saut; w.ev.push({ k: 'jump', f }); return 1; }
  if (f.wall && f.walls > 0) { f.buf.jump = 0; f.walls--; f.vy = -f.ch.saut * .95; f.vx = f.wall * -9; f.face = -f.wall; w.ev.push({ k: 'jump', f, air: 1 }); return 1; }
  if (f.jumps > 0) { f.buf.jump = 0; f.jumps--; f.vy = -f.ch.saut * .92; if (Math.abs(f.inp.x) > .4) f.vx = f.inp.x * f.ch.vit; w.ev.push({ k: 'jump', f, air: 1 }); return 1; }
  return 0;
}
function dodge(w, f) {
  f.buf.dodge = 0; f.st = 'dodge'; f.t = 0;
  const l = hyp(f.inp.x, f.inp.y); f.spot = l < .4;
  f.vx = f.spot ? 0 : f.inp.x / l * 14; f.vy = f.spot || f.gr ? 0 : f.inp.y / l * 13;
  f.dcd = f.gr ? 42 : 80; w.ev.push({ k: 'dodge', f });
}
// Attaque ultime : courte mise en scène (w.cine), puis une zone de dégâts propre à chacun (w.U).
const LIFE = { nara: 120, bram: 118, ziko: 78, isae: 96, vesper: 84, tok: 112 };
const near = (w, f, max = 1e9) => { let b = null; for (const o of w.F) if (o.team !== f.team && o.st !== 'ko' && Math.abs(o.x - f.x) < max && (!b || hyp(o.x - f.x, o.y - f.y) < hyp(b.x - f.x, b.y - f.y))) b = o; return b; };
function ultime(w, f) {
  f.buf.ult = 0; if (f.ult < 100 || w.U || w.over) return 0;
  const o = near(w, f), fl = floorAt(w, f.x, f.y); if (o && Math.abs(o.x - f.x) > 10) f.face = Math.sign(o.x - f.x);
  f.ult = 0; f.st = 'ult'; f.t = 0; f.a = null; f.vx = f.vy = 0; f.stun = 0;
  const c0 = w.F.length > 2 ? 40 : 62; // à quatre, la mise en scène est plus courte
  w.cine = c0; w.U = { kind: f.ch.id, own: f, c0, t: 0, life: LIFE[f.ch.id], x: f.x, y: fl ? solY(fl, f.x) : f.y, x0: f.x, y0: f.y, face: f.face, n: {}, cd: {}, met: [], cible: near(w, f, 620) };
  w.ev.push({ k: 'ult', f }); return 1;
}
function ulti(w) {
  const U = w.U, f = U.own, t = ++U.t, dir = o => Math.sign(o.x - U.x) || U.face;
  const all = test => w.F.filter(o => o !== f && o.team !== f.team && o.st !== 'ko' && !(o.inv > 0) && (U.n[o.i] || o.st !== 'dodge') && test(o));
  const mini = (o, d = 3) => { hurt(w, f, o, { dmg: d, kb: 2, ks: 0, ang: 85, stun: 22, sig: 1, ult: 1 }, dir(o), 1, 1); };
  const fin = (o, dmg, ang, dr) => { hurt(w, f, o, { dmg, kb: 13, ks: 15, ang, sig: 1, ult: 1 }, dr || dir(o), 1, 1); U.n[o.i] = 99; w.stop = w.F.length > 2 ? 3 : 8; };
  if (U.kind === 'nara') {
    U.x += U.face * 8.5 * Math.min(1, t / 20);
    for (const o of all(o => Math.abs(o.x - U.x) < 135 && o.y > U.y - 620 && (U.n[o.i] || 0) < 9)) { o.vx = 0; o.x += clamp(U.x + sin(t * .3 + o.i) * 70 - o.x, -16, 16); if (t % 8 === 0) { U.n[o.i] = (U.n[o.i] || 0) + 1; if (U.n[o.i] >= 8 || t > U.life - 9) fin(o, 12, 74, U.face); else { mini(o); o.vy = -3.6; } } }
  } else if (U.kind === 'bram') {
    for (let i = 0; i < 7; i++) if (t >= 12 + i * 6 && t < 24 + i * 6) for (const o of all(o => !U.n[o.i] && Math.abs(Math.abs(o.x - U.x0) - i * 105) < 64 && o.y > U.y - 330 && o.y < U.y + 40)) fin(o, 30, 78);
    if (t >= 12 && t < 54 && (t - 12) % 6 === 0) for (const s of [-1, 1]) if ((t - 12) % 12 === 0) casser(w, U.x0 + s * (t - 12) / 6 * 105, U.y, 2, f);
    if (t >= 44 && t % 9 === 0 && t < 90) { const c = near(w, f); U.met.push({ x: (t % 18 && c ? c.x : U.x0) + (alea(w) - .5) * 420, t0: t }); }
    for (const m of U.met) if (t === m.t0 + 22) { const fl = floorAt(w, m.x, -900); m.y = fl ? solY(fl, m.x) : 300; for (const o of all(o => hyp(o.x - m.x, o.y - 40 - m.y + 30) < 105)) { hurt(w, f, o, { dmg: 9, kb: 9, ks: 7, ang: 70, sig: 1, ult: 1 }, Math.sign(o.x - m.x) || 1, 1, 1); } w.ev.push({ k: 'boom', x: m.x, y: m.y - 10, r: 85, f }); }
  } else if (U.kind === 'ziko') {
    const c = U.cible; if (c && c.st !== 'ko' && !U.rate) U.x = c.x; else if (t < 52) U.x += U.face * 6;
    if (t % 7 === 0 && t < 52) {
      const q = t * 2.4; f.x = U.x + cos(q) * 95; f.y = (c && !U.rate ? c.y : U.y0) + sin(q) * 46 - 10; f.face = Math.sign(U.x - f.x) || 1; U.zig = [...(U.zig || [[U.x0, U.y0 - 40]]), [f.x, f.y - 40]].slice(-4); w.ev.push({ k: 'zap', x: f.x, y: f.y - 40, f });
      const h = all(o => hyp(o.x - U.x, o.y - f.y) < 170); if (c && !h.includes(c) && !U.n[c.i]) U.rate = 1;
      for (const o of h) { U.n[o.i] = 1; mini(o); o.vx = 0; o.vy = -2.5; }
    }
    if (t === 58) { w.ev.push({ k: 'foudre', x: U.x, y: U.y, f }); casser(w, U.x, U.y, 3, f); f.x = U.x - f.face * 60; f.y = Math.min(U.y0, U.y); for (const o of all(o => Math.abs(o.x - U.x) < 130)) fin(o, 16, 66, f.face); }
  } else if (U.kind === 'isae') {
    U.x = U.x0 + U.face * (-620 + t * 17); U.by = U.y + 60 - sin(Math.min(1, t / 88) * Math.PI) * 330;
    for (const o of all(o => !U.n[o.i] && (hyp((o.x - U.x) * .62, o.y - 40 - U.by) < 135 || Math.abs(o.x - U.x) < 120 && o.y > U.y - 125 && o.y < U.y + 60))) fin(o, 34, 52, U.face);
  } else if (U.kind === 'vesper') {
    U.x = U.x0 + U.face * 170;
    if (t % 7 === 0 && t < 50) { U.cut = [...(U.cut || []), { t, a: alea(w) * 3.1, y: U.y0 - 60 + (alea(w) - .5) * 150, x: U.x + (alea(w) - .5) * 260 }]; for (const o of all(o => Math.abs(o.x - U.x) < 330 && Math.abs(o.y - 40 - U.y0 + 60) < 230)) { U.n[o.i] = 1; mini(o); o.vx = clamp((U.x - o.x) * .08, -9, 9); } w.ev.push({ k: 'taille', f }); }
    if (t === 62) { w.ev.push({ k: 'croc', x: U.x, y: U.y0 - 60, f }); for (const o of all(o => Math.abs(o.x - U.x) < 290 && Math.abs(o.y - 40 - U.y0 + 60) < 230)) fin(o, 17, 58, U.face); }
  } else if (U.kind === 'tok') {
    U.x = U.x0 + U.face * (110 + Math.max(0, t - 24) * 6.4);
    if (t > 24) for (const o of all(o => Math.abs(o.x - U.x) < 84 && (U.n[o.i] || 0) < 9)) { o.vx = U.face * 6; if (t % 6 === 0) { U.n[o.i] = (U.n[o.i] || 0) + 1; if (U.n[o.i] >= 8 || t > U.life - 7) fin(o, 13, 60, U.face); else { mini(o); o.vx = U.face * 6.4; o.vy = -2; } } }
  }
  if (t === { nara: 34, bram: 70, ziko: 66, isae: 62, vesper: 72, tok: 92 }[U.kind]) { f.st = 'free'; f.t = 0; f.inv = 14; }
  if (t >= U.life) w.U = null;
}
function free(w, f) {
  const { x, y } = f.inp;
  if (Math.abs(x) > .25) {
    const acc = f.gr ? 1.3 : .62, v = x * f.ch.vit;
    f.vx += clamp(v - f.vx, -acc, acc); if (f.gr) f.face = Math.sign(x);
  } else f.vx *= f.gr ? .72 : .95;
  if (f.gr && !f.gr.s && y > .6 && f.old.y <= .6) { f.drop = 12; f.gr = null; f.vy = 3; }
  if (!f.gr && y > .6 && f.vy > -3) f.vy = Math.max(f.vy, 11);
  if (f.buf.swap) changer(w, f);
  if (f.buf.ult && ultime(w, f)) return;
  if (f.buf.dodge && f.dcd <= 0) return dodge(w, f);
  if (f.buf.heavy) { const k = pick(f, 1, !f.gr); f.buf.heavy = 0; if (k) return start(w, f, k); }
  if (f.buf.light) { f.buf.light = 0; return start(w, f, pick(f, 0, !f.gr)); }
  if (f.buf.jump) jump(w, f);
}
// La surface sur laquelle on marche : la plus haute parmi celles qui passent à portée de pied.
const pied = (w, x, y, tol) => { let b = null, h = 0; for (const p of w.pl) if ((p.s || p.r) && Math.abs(x - p.x) <= p.w / 2 + (p.s ? 8 : 0)) { const q = solY(p, x); if (Math.abs(q - y) <= tol && (!b || q < h)) { b = p; h = q; } } return b; };
// Arrivée sur une surface : on rebondit si on est projeté, sinon on se pose.
function touche(w, f, p, y, was) {
  f.y = y;
  if (f.st === 'stun' && f.vy > 8 && f.stun > 6) { if (p.s) casser(w, f.x, p.y, f.vy > 17 ? 2 : 1, f.byT > 0 ? w.F[f.by] : null); f.vy *= -.55; f.vx *= .8; w.ev.push({ k: 'land', f, hard: 1 }); return 1; }
  f.gr = p; f.jumps = 2; f.rec = 1; f.walls = 3;
  if (!was) w.ev.push({ k: 'land', f, hard: f.vy > 13 });
  f.vy = 0;
  if (f.st === 'attack' && !f.a.sig && !f.a.fall && !['n1', 'n2', 'n3', 'sL', 'dL', 'sL2', 'dash', 'nH', 'dH'].includes(f.a.k)) { f.st = 'lag'; f.t = 0; f.a = null; }
  return 1;
}
function move(w, f) {
  const px = f.x, py = f.y, was = f.gr;
  const noG = f.st === 'ult' || f.st === 'dodge' && f.t < 14 || f.st === 'attack' && f.a.hold && f.t >= f.a.su && f.t < f.a.su + f.a.ac;
  if (f.gr) { f.x += f.gr.dx; f.y = solY(f.gr, f.x); f.vy = 0; }
  else if (!noG) { f.vy += f.st === 'stun' ? GR * .72 : GR; if (f.st !== 'stun' && !(f.a && f.a.fall)) f.vy = Math.min(f.vy, 14); }
  if (f.st === 'stun') { f.vx *= .977; if (f.vy < 0) f.vy *= .985; } else if (f.st === 'attack' && !f.a.hold) f.vx *= f.gr ? .86 : .975;
  if (f.st === 'attack' && !f.gr && !f.a.hold && !f.a.fall && Math.abs(f.inp.x) > .3) f.vx += clamp(f.inp.x * f.ch.vit * .8 - f.vx, -.4, .4);
  f.x += f.vx; if (!f.gr) f.y += f.vy;
  f.wall = 0;
  if (f.gr) {
    // Au sol, un bloc plus haut arrête la marche.
    for (const p of w.pl) if (p.s && p !== f.gr && f.y > p.y + 20 && f.y - HH < p.y + p.h - 2 && Math.abs(f.x - p.x) < p.w / 2 + HW) { const sd = Math.sign(px - p.x) || 1; f.x = p.x + sd * (p.w / 2 + HW); f.vx = 0; f.wall = -sd; }
    if (f.gr.s || f.gr.r) {
      // Les pieds suivent le relief, d'une butte au sol et du sol à une butte.
      const q = pied(w, f.x, f.y, 8 + Math.abs(f.vx) * 1.1);
      // Une charge lancée au sol s'arrête au bord au lieu de tomber dans le vide.
      if (!q && f.st === 'attack' && (f.a.hold || f.a.vx || f.a.back)) { const e = f.gr.w / 2 - 4; f.x = clamp(f.x, Math.min(px, f.gr.x - e), Math.max(px, f.gr.x + e)); f.y = solY(f.gr, f.x); }
      else { f.gr = q; if (q) f.y = solY(q, f.x); }
    } else {
      const e = f.gr.w / 2; if (f.st === 'attack' && (f.a.hold || f.a.vx || f.a.back)) f.x = clamp(f.x, Math.min(px, f.gr.x - e + 4), Math.max(px, f.gr.x + e - 4));
      if (Math.abs(f.x - f.gr.x) > e + 8) f.gr = null;
    }
  }
  if (!f.gr) for (const p of w.pl) {
    const e = p.w / 2;
    if (p.r) {
      if (Math.abs(f.x - p.x) >= e) continue; const y = solY(p, f.x), d = f.y - y; if (d < 0 || f.y > p.base + 4 && py > p.base) continue;
      if (d > 44 + Math.abs(f.vx) + Math.abs(f.vy)) { const sd = Math.sign(px - p.x) || 1; f.x = p.x + sd * (e + 2); f.vx = 0; continue; }
      f.y = y; if (f.vy < 0) continue;
      if (touche(w, f, p, y, was)) break; continue;
    }
    if (f.vy >= 0 && py <= p.y - Math.min(0, p.dy) + 2 + Math.max(0, -p.dy) && f.y >= p.y && Math.abs(f.x - p.x) < e + 8 && (p.s || f.drop <= 0)) {
      touche(w, f, p, p.y, was); break;
    }
    if (p.s && f.y > p.y + 3 && f.y - HH < p.y + p.h && Math.abs(f.x - p.x) < e + HW) {
      if (Math.abs(px - p.x) >= e + HW - 9 || f.y - HH < p.y + p.h - 34) {
        const sd = Math.sign(px - p.x) || 1; f.x = p.x + sd * (e + HW);
        if (f.st === 'stun' && Math.abs(f.vx) > 9) f.vx *= -.6; else { f.vx = 0; f.wall = -sd; if (f.st === 'free' && f.vy > 2.5 && f.inp.x * -sd > .3) f.vy = 2.5; }
      } else { f.y = p.y + p.h + HH; f.vy = Math.max(f.vy, 2); }
    }
  }
}
// Départage au temps écoulé ou quand les derniers tombent ensemble : les vies de tout le camp, puis ses dégâts.
function premier(w) {
  const T = {}; for (const f of w.F) { const t = T[f.team] ||= { t: f.team, v: 0, d: 0 }; t.v += f.stocks; t.d += f.dmg; }
  return Object.values(T).sort((a, b) => b.v - a.v || a.d - b.d || a.t - b.t)[0].t;
}
function ko(w, f) {
  const by = f.byT > 0 ? w.F[f.by] : null;
  // Une chute après la fin du combat ne compte plus.
  if (!w.over) { if (by) by.S.ko++; f.S.chutes++; if (!w.train) f.stocks--; }
  w.ev.push({ k: 'ko', fin: w.over ? 1 : 0, x: clamp(f.x, -w.B.x, w.B.x), y: clamp(f.y, w.B.up, w.B.dn), f, by });
  f.st = 'ko'; f.t = 0; f.a = null; f.stun = 0; f.vx = f.vy = 0; f.gr = null;
}
function respawn(w, f) {
  const x0 = (f.i % 2 ? 1 : -1) * 120, P = w.pl.filter(p => p.s).map(p => clamp(x0, p.x - p.w / 2 + 30, p.x + p.w / 2 - 30)).sort((a, b) => Math.abs(a - x0) - Math.abs(b - x0));
  Object.assign(f, { x: P[0], y: -520, vx: 0, vy: 0, gel: 0, dmg: 0, st: 'free', t: 0, inv: 130, jumps: 2, rec: 1, walls: 3, by: -1, byT: 0, combo: 0, gr: null, dcd: 0 });
  w.ev.push({ k: 'spawn', f });
}
function shots(w) {
  for (const p of w.P) {
    p.t++; p.vy += p.g || 0; if (p.ret) { const o = Math.sign(p.vx); p.vx -= p.face * p.ret; if (Math.sign(p.vx) !== o) p.hit = []; if (p.vx * p.face < 0) { p.y += (p.own.y - 48 - p.y) * .12; if (Math.abs(p.x - p.own.x) < 40) p.t = p.life; } }
    if (p.multi && p.t % p.multi === 0) p.hit = []; p.x += p.vx; p.y += p.vy;
    let boom = 0;
    const live = !p.arm || p.t >= p.arm;
    if (p.sit || p.land) { const fl = w.pl.find(q => Math.abs(p.x - q.x) < q.w / 2 && p.y + p.r > solY(q, p.x) && p.y + p.r - p.vy <= solY(q, p.x) + 8 + (q.r ? Math.abs(p.vx) + 4 : 0) && p.vy >= 0); if (fl) { if (p.land) boom = 1; else { p.y = solY(fl, p.x) - p.r; p.vy = 0; p.x += fl.dx; } } }
    if (p.floor) { const q = pied(w, p.x, p.y + 18, 12 + Math.abs(p.vx) * .9); if (q) p.y = solY(q, p.x) - 18; else p.t = p.life; }
    // Le relief arrête les tirs, sauf ceux qui reviennent, qui percent ou qui sortent du sol.
    else if (!p.arm && !p.sit && !p.land && !p.ret && !p.pierce && !p.multi && w.pl.some(q => (q.s || q.r) && Math.abs(p.x - q.x) < q.w / 2 && p.y > solY(q, p.x) + 4 && p.y < (q.r ? q.base : q.y + q.h))) { if (p.boom) boom = 1; else { p.t = p.life; w.ev.push({ k: 'mur', x: p.x, y: p.y }); } }
    if (live && !boom) for (const o of w.F) if (foe(w, p.own, o) && !p.hit.includes(o.i) && touch(o, p.x, p.y, p.r)) {
      if (p.boom) { boom = 1; break; }
      p.hit.push(o.i); hurt(w, p.own, o, p, p.vx ? Math.sign(p.vx) : Math.sign(o.x - p.x) || p.face, p.mul, 1);
      if (p.multi) { o.vx = p.vx + (p.x - o.x) * .12; o.vy = -2.6; o.stun = Math.max(o.stun, p.multi + 9); }
      else if (!p.pierce && !p.arm) p.t = p.life;
    }
    if (boom) { casser(w, p.x, p.y + p.r, 1, p.own); for (const o of w.F) if (foe(w, p.own, o) && touch(o, p.x, p.y, p.boom)) hurt(w, p.own, o, p, Math.sign(o.x - p.x) || p.face, p.mul, 1); w.ev.push({ k: 'boom', x: p.x, y: p.y, r: p.boom, f: p.own }); p.t = p.life; }
    if (p.arm && p.t === p.arm && !p.boom) w.ev.push({ k: p.kind === 'geyser' ? 'geyser' : 'boom', x: p.x, y: p.y, r: p.r, f: p.own });
    if (p.y > w.B.dn) p.t = p.life;
  }
  w.P = w.P.filter(p => p.t < p.life);
}
G.step = (w, inputs) => {
  w.F.forEach((f, i) => {
    f.old = f.inp; f.inp = inputs[i] || G.noInput();
    for (const b in f.buf) f.buf[b] = f.inp[b] && !f.old[b] ? 8 : Math.max(0, f.buf[b] - (w.stop || f.gel ? 0 : 1));
  });
  if (w.cine > 0) { w.cine--; return; }
  if (w.stop > 0) { w.stop--; return; }
  w.t++; const fige = w.F.map(f => f.gel > 0 && f.gel--);
  for (const p of w.mob) { const ox = p.x, oy = p.y; if (p.mx) p.x = p.x0 + sin(w.t * p.sp) * p.mx; if (p.my) p.y = p.y0 + sin(w.t * p.sp) * p.my; p.dx = p.x - ox; p.dy = p.y - oy; }
  for (const f of w.F) {
    if (f.st === 'ko') { if (f.stocks > 0 && ++f.t > 70) respawn(w, f); continue; }
    if (fige[f.i]) continue;
    if (f.inv > 0) f.inv--; if (f.dcd > 0) f.dcd--; if (f.scd > 0) f.scd--; if (f.relais > 0) f.relais--; if (f.drop > 0) f.drop--; if (f.byT > 0) f.byT--; if (f.comboT > 0) f.comboT--;
    if (f.st === 'attack') attack(w, f);
    else if (f.st === 'ult') { f.t++; f.vx = f.vy = 0; f.inv = 2; if (!w.U || w.U.own !== f) end(f); }
    else if (f.st === 'stun') { if (--f.stun <= 0) { f.st = 'free'; f.t = 0; f.comboT = 5; } }
    else if (f.st === 'dodge') {
      f.t++; f.vx *= .92; f.vy *= .9;
      // Esquive sur place en l'air puis spéciale : l'attaque au sol sort en plein vol.
      if (f.spot && f.t > 4 && f.buf.heavy) { f.buf.heavy = 0; start(w, f, pick(f, 1, 0)); }
      else if (f.gr && !f.spot && f.t > 3 && f.buf.light) { f.buf.light = 0; if (Math.abs(f.inp.x) > .4) f.face = Math.sign(f.inp.x); start(w, f, 'dash'); }
      else if (f.t > 20) end(f);
    } else if (f.st === 'lag') { f.vx *= .8; if (++f.t > 6) end(f); }
    else { f.t++; free(w, f); }
    move(w, f);
    if (Math.abs(f.x) > w.B.x || f.y > w.B.dn || f.y < w.B.up && f.st === 'stun') ko(w, f);
  }
  // Les combattants au sol ne se superposent pas.
  for (const a of w.F) for (const b of w.F) if (a.i < b.i && a.gr && b.gr && a.st !== 'ko' && b.st !== 'ko' && a.st !== 'dodge' && b.st !== 'dodge' && Math.abs(a.x - b.x) < 30 && Math.abs(a.y - b.y) < 20) { const d = a.x < b.x ? -1 : 1; a.x += d; b.x -= d; }
  shots(w); if (w.U) ulti(w); if (w.G) geant(w); repousse(w);
  if (!w.over && !w.train) {
    const teams = [...new Set(w.F.filter(f => f.stocks > 0).map(f => f.team))];
    if (teams.length <= 1) { w.over = 1; w.win = teams[0] ?? premier(w); }
    else if (w.t >= w.limit) { w.over = 1; w.time = 1; w.win = premier(w); }
  } else if (w.over) w.over++;
};
}
