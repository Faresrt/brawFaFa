// Adversaire contrôlé par l'ordinateur. Niveaux : 0 facile, 1 normal, 2 difficile, 3 extrême, 4 hardcore.
// Aucun niveau ne triche sur les dégâts ou la vitesse : seuls les réflexes et la précision changent.
{
// re = pause entre deux attaques, ag = envie d'attaquer et de finir ses combos, dg = esquives, sig = coups spéciaux, err = imprécision,
// pa = parades, ch = prises, di = se défend pendant qu'il vole ou qu'il est tenu
const LV = [{ re: 30, ag: .3, dg: .06, sig: .2, err: 60, pa: 0, ch: .03, di: 0 }, { re: 15, ag: .6, dg: .28, sig: .4, err: 24, pa: .05, ch: .08, di: .3 }, { re: 7, ag: .88, dg: .55, sig: .5, err: 4, pa: .2, ch: .12, di: .7 },
  { re: 5, ag: .92, dg: .68, sig: .5, err: 0, pa: .35, ch: .14, di: .9 }, { re: 0, ag: 1, dg: .97, sig: .45, err: 0, pa: .92, ch: .2, di: 1 }];
// Le hasard des bots vient du combat lui-même : en ligne, chaque appareil calcule ainsi les mêmes bots.
let W = null; const R = () => G.alea(W), hyp = (x, y) => Math.sqrt(x * x + y * y);
// L'attaque k toucherait-elle la cible si elle partait maintenant ?
function reaches(f, o, k, dir) {
  const a = f.k.m[k], s = f.ch.taille, n = a.su, ox = o.x + o.vx * n * .7, oy = o.y + (o.gr ? 0 : o.vy * n * .6) - 42, fy = f.y + (f.gr ? 0 : f.vy * n * .5);
  const test = (x, y, r) => Math.abs(f.x + x * dir * s - ox) < r + 20 && Math.abs(fy + y * s - oy) < r + 34;
  if (a.tp) return (ox - f.x) * dir > 40 && Math.abs(ox - f.x) < a.tp && Math.abs(o.y - f.y) < 80;
  if (a.proj) return a.proj.some(p => p.vx ? (ox - f.x) * dir > 30 && Math.abs(ox - f.x) < Math.abs(p.vx) * p.life * .8 && (p.vy < 0 || p.guide || Math.abs(fy + p.y + p.vy * Math.abs(ox - f.x) / Math.abs(p.vx) - oy) < 50) : test(p.x, p.y, p.r));
  if (a.hold) return a.hb.some(h => test(h[0] + a.hold * a.ac * .5, h[1], h[2] + a.hold * a.ac * .45));
  if (k === 'gp') return Math.abs(ox - f.x) < 34 && o.y > f.y + 60;
  return a.hb.some(h => test(h[0] + (a.vx || 0) * 3, h[1], h[2]));
}
const DIR = {}; for (const k of ['n1', 'n2', 'n3', 'n4', 'nH', 'dH', 'nA', 'nA2', 'nS']) DIR[k] = [0, 0]; for (const k of ['sL', 'sL2', 'sS', 'sA']) DIR[k] = [1, 0]; for (const k of ['dL', 'dS', 'dA', 'gp']) DIR[k] = [0, 1]; DIR.rec = [0, -1];
const AIR = ['nA', 'nA2', 'sA', 'dA', 'gp', 'rec'];
// Aux deux derniers niveaux : le coup le plus sûr, ou celui qui éjecte quand l'autre a beaucoup de dégâts.
function meilleur(f, o, ok, lv) {
  const a = o.a, libre = o.st === 'stun' ? o.stun : o.st === 'attack' && o.t >= a.su + a.ac ? a.su + a.ac + a.re - o.t : o.st === 'lag' ? 4 : 0; let b = ok[0], n = -1e9;
  for (const k of ok) {
    const m = f.k.m[k], q = m.proj?.[0] || m, su = m.sig ? m.su + 12 : m.su, v = (q.kb + q.ks * (o.dmg + 12) / 80) / o.ch.poids;
    const p = (su <= libre ? 3 : 0) - su * .07 + (v > 19 ? 3 : 0) + (o.dmg < 90 && f.k.combos.some(c => c.seq[0] === k) ? 1.4 : 0) + q.dmg * .04 + R() * (lv > 3 ? .5 : 2);
    if (p > n) { n = p; b = k; }
  }
  return b;
}
G.LV = LV;
G.think = (w, f) => {
  W = w; const L = LV[f.ai.lv] || LV[1], m = f.ai, inp = G.noInput();
  if (f.st === 'ko' || w.over) return inp;
  m.n = (m.n || 0) + 1;
  if (m.press) { const p = m.press; m.press = p.n-- > 1 ? p : null; return { ...inp, ...p.i }; }
  // Coup spécial : on garde le bouton appuyé jusqu'à ce qu'il parte, puis un peu plus pour le charger.
  if (m.tenir?.i.y > 0 && !f.gr && !G.floorAt(w, f.x + f.vx * 14, f.y)) m.tenir = null;
  if (m.tenir) { const q = m.tenir; if (--q.n > 0 && (q.n > 42 || f.st === 'attack' && !(f.a.sig && f.t >= f.a.su))) { if (f.st === 'attack' && f.a.sig && f.charge >= q.ch) { m.tenir = null; return inp; } return { ...inp, ...q.i }; } m.tenir = null; }
  let o = null; for (const q of w.F) if (q.team !== f.team && q.st !== 'ko' && (!o || hyp(q.x - f.x, q.y - f.y) < hyp(o.x - f.x, o.y - f.y))) o = q;
  const under = G.floorAt(w, f.x, f.y);
  if (f.st === 'pris') { if (R() < [.03, .08, .16, .24, .3][m.lv]) inp.light = m.n % 2; return inp; }
  if (f.st === 'stun') { if (L.di && Math.abs(f.x) > 200) inp.x = -Math.sign(f.x) * L.di; return inp; }
  if (f.st === 'tient') {
    const v = w.F[f.prise]; if (!m.jet || m.jt !== f.S.prises) { m.jt = f.S.prises; const bord = Math.abs(f.x) > w.B.x * .32, dehors = Math.sign(f.x) || 1, C = f.k.combos.filter(c => c.seq[0][0] === 't'); m.jet = v && v.dmg > 70 && bord ? [dehors, 0] : m.lv && C.length && R() < L.ag ? [0, C[0].seq[0] === 'td' ? 1 : -1] : R() < .4 ? [0, -1] : [R() < .5 ? 1 : -1, 0]; m.plan = null; if (m.jet[1] > 0 && C.length) m.plan = { S: C[0].seq, i: 1, id: 0 }; }
    if (f.t > [20, 14, 10, 8, 7][m.lv]) { inp.x = m.jet[0]; inp.y = m.jet[1]; } return inp;
  }
  // Retour vers l'arène
  if (!f.gr && !under) {
    let b = null; for (const p of w.pl) if (p.s && (!b || Math.abs(p.x - f.x) - p.w / 2 < Math.abs(b.x - f.x) - b.w / 2)) b = p;
    // Coincé sous un bloc : on ressort par le bord le plus proche avant de remonter.
    const e = b.w / 2 + 24, sous = f.y - 60 > b.y && Math.abs(f.x - b.x) < e, d = sous ? Math.sign(f.x - b.x) || 1 : Math.sign(b.x - f.x); inp.x = f.y > b.y + 30 && !sous && Math.abs(f.x - b.x) < e + 14 ? 0 : d; if (f.wall && f.y > b.y) inp.x = f.walls ? f.wall : 0;
    if (f.st === 'free' && m.n % (m.lv ? 3 : 7) === 0) {
      if (f.wall && f.walls && f.vy > -4) inp.jump = 1;
      else if (f.vy > 1 && f.y > b.y - 70) {
        if (f.jumps > 0) inp.jump = 1;
        else if (f.rec && f.y > b.y + 10) { inp.x *= .5; inp.y = -1; inp.light = 1; }
        else if (f.dcd <= 0 && f.y > b.y + 20) { inp.y = -.6; inp.dodge = 1; }
      }
    }
    return inp;
  }
  if (!o) return inp;
  const dx = o.x - f.x, dy = o.y - f.y, dir = Math.sign(dx) || 1, ad = Math.abs(dx);
  // Parade : esquive sur place juste avant l'impact.
  if (f.st === 'free' && f.gr && f.dcd <= 0 && o.st === 'attack' && !o.a.prise && !o.a.proj && (o.a.sig && m.lv > 2 ? o.t === o.a.su - 1 && (!o.inp.light || o.charge > 34) : o.a.su - o.t === 3) && ad < 150 && Math.abs(dy) < 110 && R() < L.pa) return { ...inp, dodge: 1 };
  // Esquive d'une attaque en préparation, ou d'un projectile
  if (f.st === 'free' && f.dcd <= 0) {
    const thr = o.st === 'attack' && o.t === Math.max(1, Math.round(o.a.su * .5)) && ad < 170 && Math.abs(dy) < 130 || w.P.some(p => p.team !== f.team && Math.abs(p.x + p.vx * 8 - f.x) < 50 && Math.abs(p.y - f.y + 40) < 60 && p.t % 6 === 0);
    if (thr && R() < L.dg) { m.press = { n: 1, i: { x: R() < .5 ? 0 : R() < .5 ? dir : -dir, dodge: 1 } }; return inp; }
  }
  // Le géant arrive : s'écarter de la zone annoncée.
  if (w.G && w.G.team !== f.team && f.st === 'free' && R() < [.3, .7, .95, 1, 1][m.lv]) {
    const g = w.G, d = G.GEANT[g.id];
    if (d.sweep) { if (g.t > 86 && (f.x - g.x) * g.dir > 0 && Math.abs(f.x - g.x) < 260 && Math.abs(f.y - 42 - g.y) < 120) { if (f.gr || f.jumps) return { ...inp, jump: m.n % 2 }; if (f.dcd <= 0) return { ...inp, dodge: 1 }; } }
    else { const s = g.S.find(s => g.t - s.t0 < d.warn && Math.abs(f.x - s.x) < d.r + 40); if (s) { const e = Math.sign(f.x - s.x) || 1, l = G.floorAt(w, f.x + e * 90, f.y - 5) ? e : -e; if (g.t - s.t0 > d.warn - 8 && f.dcd <= 0) return { ...inp, x: l, dodge: 1 }; return { ...inp, x: l }; } }
  }
  // Suites : l'ordinateur suit un des combos de son combattant, plus ou moins fidèlement selon le niveau.
  const P = m.plan;
  if (f.st === 'attack' && f.hits && !f.a.sig && !f.a.prise && o.stun > 2) {
    if (m.vu !== f.id) {
      m.vu = f.id; m.go = R() < L.ag;
      if (P && P.S[P.i] === f.a.k) P.i++; else { const c = f.k.combos.filter(c => c.seq[0] === f.a.k); m.plan = c.length ? { S: c[R() * c.length | 0].seq, i: 1 } : null; }
      if (m.plan && m.plan.i >= m.plan.S.length) m.plan = null; if (!m.plan) m.nx = ['n1', 'sL', 'dL'][R() * 3 | 0];
    }
    if (m.go && f.t >= f.a.su + 2) {
      const k = m.plan ? m.plan.S[m.plan.i] : m.nx, d = DIR[k]; if (!d) return inp;
      if (f.gr && AIR.includes(k) && k !== 'rec') return { ...inp, x: dir, jump: m.n % 2 };
      return { ...inp, x: d[0] * dir, y: d[1], light: m.n % 2 };
    }
    return inp;
  }
  // En l'air après un coup qui lance : on frappe dès que la cible est à portée.
  if (f.st === 'free' && !f.gr && P && o.stun > 2 && AIR.includes(P.S[P.i])) { const k = P.S[P.i], d = DIR[k]; if (reaches(f, o, k, dir) && m.n % 2) return { ...inp, x: d[0] * dir, y: d[1], light: 1 }; return { ...inp, x: ad > 30 ? dir : 0, jump: dy < -110 && f.vy > -2 && f.jumps ? m.n % 2 : 0 }; }
  if (P && !(o.stun > 0) && f.st === 'free') m.plan = null;
  if (f.st === 'free' && f.ult >= 100 && !w.U && ad < 330 && Math.abs(dy) < 150 && o.inv <= 0 && R() < [.015, .05, .12, .3, .5][m.lv] && (m.lv < 3 || o.st !== 'free' || ad < 160)) return { ...inp, ult: 1 };
  // Attraper quand l'autre est tout près, surtout s'il se protège.
  if (f.st === 'free' && f.gr && o.gr && o.libre <= 0 && o.inv <= 0 && o.st !== 'dodge' && o.st !== 'stun' && Math.abs(dy) < 40 && ad < Math.max(...f.k.m.gr.hb.map(h => h[0])) + 14 && ad > 20 && m.n >= (m.next || 0) && R() < L.ch * (o.st === 'attack' && o.a.armor ? 3 : 1)) { m.next = m.n + 20; m.press = { n: 1, i: { x: dir, grab: 1 } }; return inp; }
  // Choix d'une attaque
  if (f.st === 'free' && m.n >= (m.next || 0) && o.inv < 10) {
    const frag = f.gr && w.sol.some(s => Math.abs(s.p.y - f.y) < 8 && s.c.some(c => c.hp === 1 && Math.abs(c.x - f.x) < s.l * .5 + 10)) && R() < .8; // dalle prête à céder sous ses pieds
    const ks = f.gr ? ['n1', 'sL', 'dL', 'nS', 'sS', 'dS'] : ['nA', 'sA', 'dA', 'gp', 'rec'];
    const ok = ks.filter(k => reaches(f, o, k, dir) && (k !== 'rec' || dy < -70 && under) && (k !== 'gp' || G.floorAt(w, f.x + f.vx * 12, f.y) && G.floorAt(w, f.x, f.y)) && !(f.gr && f.k.m[k].sig && f.gr.s && m.lv && frag) && !(f.k.m[k].sig && R() > L.sig * (o.dmg > 80 ? 1.7 : 1)));
    m.next = m.n + (o.stun ? 2 : L.re * (.6 + R() * .8));
    if (ok.length && R() < (o.stun ? Math.min(1, L.ag + .2) : L.ag)) {
      const k = m.lv > 2 ? meilleur(f, o, ok, m.lv) : ok[R() * ok.length | 0], d = DIR[k], i = { x: d[0] * dir, y: d[1], light: 1 };
      if (f.k.m[k].sig || k === 'gp') m.tenir = { n: k === 'gp' ? 45 : 60, i, ch: o.stun && R() < .4 ? 14 : 1 }; else m.press = { n: 1, i };
      if (f.face !== dir && !d[0]) return { ...inp, x: dir };
      return inp;
    }
  }
  // Déplacement
  if (m.n % 40 === 0) m.off = (R() - .5) * L.err * 3;
  const want = f.k.pref + (m.off || 0) + (o.inv > 0 ? 160 : 0);
  if (ad > want + 12) inp.x = dir; else if (ad < want * .55 && f.k.pref > 100) inp.x = -dir;
  if (m.lv === 0 && m.n % 150 < 55) inp.x = 0;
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
