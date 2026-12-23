// Adversaire contrôlé par l'ordinateur. Niveau 0 = facile, 1 = normal, 2 = difficile.
{
const LV = [{ re: 30, ag: .3, dg: .06, sig: .25, err: 60 }, { re: 15, ag: .6, dg: .28, sig: .45, err: 24 }, { re: 7, ag: .9, dg: .6, sig: .55, err: 4 }];
// Le hasard des bots vient du combat lui-même : en ligne, chaque appareil calcule ainsi les mêmes bots.
let W = null; const R = () => G.alea(W), hyp = (x, y) => Math.sqrt(x * x + y * y);
// L'attaque k toucherait-elle la cible si elle partait maintenant ?
function reaches(f, o, k, dir) {
  const a = f.k.m[k], s = f.ch.taille, n = a.su, ox = o.x + o.vx * n * .7, oy = o.y + (o.gr ? 0 : o.vy * n * .6) - 42, fy = f.y + (f.gr ? 0 : f.vy * n * .5);
  const test = (x, y, r) => Math.abs(f.x + x * dir * s - ox) < r + 20 && Math.abs(fy + y * s - oy) < r + 34;
  if (a.tp) return (ox - f.x) * dir > 40 && Math.abs(ox - f.x) < a.tp && Math.abs(o.y - f.y) < 80;
  if (a.proj) return a.proj.some(p => p.vx ? (ox - f.x) * dir > 30 && Math.abs(ox - f.x) < Math.abs(p.vx) * p.life * .8 && (p.vy < 0 || Math.abs(fy + p.y - oy) < 50) : test(p.x, p.y, p.r));
  if (a.hold) return a.hb.some(h => test(h[0] + a.hold * a.ac * .5, h[1], h[2] + a.hold * a.ac * .45));
  if (k === 'gp') return Math.abs(ox - f.x) < 34 && o.y > f.y + 60;
  return a.hb.some(h => test(h[0] + (a.vx || 0) * 3, h[1], h[2]));
}
const DIR = { n1: [0, 0], sL: [1, 0], dL: [0, 1], nA: [0, 0], sA: [1, 0], dA: [0, 1], rec: [0, -1], gp: [0, 1], nS: [0, 0], sS: [1, 0], dS: [0, 1] };
G.think = (w, f) => {
  W = w; const L = LV[f.ai.lv], m = f.ai, inp = G.noInput();
  if (f.st === 'ko' || w.over) return inp;
  m.n = (m.n || 0) + 1;
  if (m.press) { const p = m.press; m.press = p.n-- > 1 ? p : null; return { ...inp, ...p.i }; }
  let o = null; for (const q of w.F) if (q.team !== f.team && q.st !== 'ko' && (!o || hyp(q.x - f.x, q.y - f.y) < hyp(o.x - f.x, o.y - f.y))) o = q;
  const under = G.floorAt(w, f.x, f.y);
  // Retour vers l'arène
  if (!f.gr && !under) {
    let b = null; for (const p of w.pl) if (p.s && (!b || Math.abs(p.x - f.x) - p.w / 2 < Math.abs(b.x - f.x) - b.w / 2)) b = p;
    const d = Math.sign(b.x - f.x); inp.x = d;
    if (f.st === 'free' && m.n % (f.ai.lv ? 3 : 7) === 0) {
      if (f.wall && f.walls) inp.jump = 1;
      else if (f.vy > 1 && f.y > b.y - 70) {
        if (f.jumps > 0) inp.jump = 1;
        else if (f.rec && f.y > b.y + 10) { inp.y = -1; inp.heavy = 1; }
        else if (f.dcd <= 0 && f.y > b.y + 20) { inp.y = -.6; inp.dodge = 1; }
      }
    }
    return inp;
  }
  if (!o) return inp;
  const dx = o.x - f.x, dy = o.y - f.y, dir = Math.sign(dx) || 1, ad = Math.abs(dx);
  // Esquive d'une attaque en préparation, ou d'un projectile
  if (f.st === 'free' && f.dcd <= 0) {
    const thr = o.st === 'attack' && o.t === Math.max(1, Math.round(o.a.su * .5)) && ad < 170 && Math.abs(dy) < 130 || w.P.some(p => p.team !== f.team && Math.abs(p.x + p.vx * 8 - f.x) < 50 && Math.abs(p.y - f.y + 40) < 60 && p.t % 6 === 0);
    if (thr && R() < L.dg) { m.press = { n: 1, i: { x: R() < .5 ? 0 : R() < .5 ? dir : -dir, dodge: 1 } }; return inp; }
  }
  // Le géant arrive : s'écarter de la zone annoncée.
  if (w.G && w.G.team !== f.team && f.st === 'free' && R() < [.3, .7, .95][f.ai.lv]) {
    const g = w.G, d = G.GEANT[g.id];
    if (d.sweep) { if (g.t > 86 && (f.x - g.x) * g.dir > 0 && Math.abs(f.x - g.x) < 260 && Math.abs(f.y - 42 - g.y) < 120) { if (f.gr || f.jumps) return { ...inp, jump: m.n % 2 }; if (f.dcd <= 0) return { ...inp, dodge: 1 }; } }
    else { const s = g.S.find(s => g.t - s.t0 < d.warn && Math.abs(f.x - s.x) < d.r + 40); if (s) { const e = Math.sign(f.x - s.x) || 1, l = G.floorAt(w, f.x + e * 90, f.y - 5) ? e : -e; if (g.t - s.t0 > d.warn - 8 && f.dcd <= 0) return { ...inp, x: l, dodge: 1 }; return { ...inp, x: l }; } }
  }
  // Changement d'arme : selon la distance, ou en relais pendant un combo.
  if (f.scd <= 0 && (f.st === 'free' && m.n % 90 === 0 && R() < .1 || f.st === 'attack' && f.hits && f.seq.length > 1 && o.stun > 8 && R() < L.ag * .05)) return { ...inp, swap: 1 };
  // Suites : l'ordinateur suit un des combos de son combattant, plus ou moins fidèlement selon le niveau.
  if (f.st === 'attack' && f.hits && !f.a.sig && o.stun > 3) {
    if (m.vu !== f.id) { m.vu = f.id; m.go = R() < L.ag; const c = f.k.combos.filter(c => c.seq.slice(0, f.seq.length).join() === f.seq.join()); m.nx = c.length ? c[R() * c.length | 0].seq[f.seq.length] : ['n1', 'dL', 'sL', 'nH'][R() * 4 | 0]; }
    if (m.go && f.t >= f.a.su + 2) {
      const k = m.nx, d = { n1: [0, 0], n2: [0, 0], n3: [0, 0], sL2: [1, 0], nH: [0, 0], dH: [0, 0], ...DIR }[k];
      if (!d) return inp;
      if (f.gr && ['nA', 'sA', 'dA', 'rec', 'gp'].includes(k)) { m.press = { n: 1, i: { x: d[0] * dir, y: d[1], light: 1 } }; m.next = m.n + 6; return { ...inp, x: dir, jump: m.n % 2 }; }
      return { ...inp, x: d[0] * dir, y: d[1], [['nH', 'dH', 'rec', 'gp'].includes(k) ? 'heavy' : 'light']: m.n % 2 };
    }
    return inp;
  }
  if (f.st === 'free' && f.ult >= 100 && !w.U && ad < 330 && Math.abs(dy) < 150 && o.inv <= 0 && R() < [.015, .05, .12][f.ai.lv]) return { ...inp, ult: 1 };
  // Choix d'une attaque
  if (f.st === 'free' && m.n >= (m.next || 0) && o.inv < 10) {
    const frag = f.gr && w.sol.some(s => Math.abs(s.p.y - f.y) < 8 && s.c.some(c => c.hp === 1 && Math.abs(c.x - f.x) < s.l * .5 + 10)) && R() < .8; // dalle prête à céder sous ses pieds
    const ks = f.gr ? ['n1', 'sL', 'dL', 'nS', 'sS', 'dS'] : ['nA', 'sA', 'dA', 'gp', 'rec'];
    const ok = ks.filter(k => reaches(f, o, k, dir) && (k !== 'rec' || dy < -70 && under) && (k !== 'gp' || G.floorAt(w, f.x + f.vx * 12, f.y) && G.floorAt(w, f.x, f.y)) && !(f.gr && f.k.m[k].sig && f.gr.s && f.ai.lv && frag) && !(f.k.m[k].sig && R() > L.sig * (o.dmg > 80 ? 1.7 : 1)));
    m.next = m.n + (o.stun ? 2 : L.re * (.6 + R() * .8));
    if (ok.length && R() < (o.stun ? Math.min(1, L.ag + .2) : L.ag)) {
      const k = ok[R() * ok.length | 0], d = DIR[k], a = f.k.m[k], h = a.sig ? 1 : 0;
      const i = { x: d[0] * dir, y: d[1], [k === 'rec' || k === 'gp' || h ? 'heavy' : 'light']: 1 };
      m.press = { n: h && o.stun && R() < .4 ? 14 : 1, i };
      if (f.face !== dir && !d[0]) return { ...inp, x: dir };
      return inp;
    }
  }
  // Déplacement
  if (m.n % 40 === 0) m.off = (R() - .5) * L.err * 3;
  const want = f.k.pref + (m.off || 0) + (o.inv > 0 ? 160 : 0);
  if (ad > want + 12) inp.x = dir; else if (ad < want * .55 && f.k.pref > 100) inp.x = -dir;
  if (f.ai.lv === 0 && m.n % 150 < 55) inp.x = 0;
  const nx = f.x + (inp.x || 0) * 58;
  if (f.gr && inp.x && !G.floorAt(w, nx, f.y - 5)) {
    if (G.floorAt(w, f.x + inp.x * 300, f.y - 200) && Math.sign(dx) === inp.x) inp.jump = m.n % 2; else inp.x = 0;
  }
  // Un bloc barre le passage : on saute, et on resaute en l'air pour passer par-dessus.
  if (inp.x && f.wall === inp.x && f.st === 'free' && (f.gr || f.vy > 0 && f.jumps > 0)) inp.jump = m.n % 2;
  if (f.gr && !f.gr.s && !f.gr.r && dy > 60 && m.n % 20 === 0) inp.y = 1;
  if (dy < -85 && ad < 230 && f.st === 'free' && (f.gr || f.vy > 0) && m.n % (f.gr ? 12 : 18) === 0) inp.jump = 1;
  else if (f.gr && m.n % 50 === 0 && R() < .25) inp.jump = 1;
  return inp;
};
}
