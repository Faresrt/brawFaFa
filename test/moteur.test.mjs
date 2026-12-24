// Règles du combat, sans affichage : fin de combat, départage et arènes.
import test from 'node:test';
import assert from 'node:assert/strict';

const G = globalThis.G = {}; for (const f of ['fighters', 'engine', 'ai']) await import(`../public/js/${f}.js`);
const monde = (n, o, j = {}) => G.world(G.stages[0], Array.from({ length: n }, (_, i) => ({ ch: G.chars[i], ...j, ...(n > 3 ? { team: i / (n / 2) | 0 } : {}) })), { rs: 7, ...o });
const pas = w => { w.ev = []; G.step(w, w.F.map(() => G.noInput())); };

test('au temps écoulé, l’équipe qui a le plus de vies au total gagne', () => {
  const w = monde(6, { limit: 1 }); [3, 0, 0, 2, 2, 2].forEach((v, i) => { w.F[i].stocks = v; }); pas(w); assert.equal(w.over, 1); assert.equal(w.win, 1);
});
test('si les deux derniers tombent ensemble, celui qui a le moins de dégâts gagne', () => {
  const w = monde(2, {}); w.F.forEach((f, i) => { f.stocks = 1; f.dmg = i ? 20 : 90; f.y = w.B.dn + 50; f.gr = null; }); pas(w); assert.equal(w.over, 1); assert.equal(w.win, 1);
});
test('tomber après la fin ne coûte plus de vie', () => {
  const w = monde(2, {}); w.over = 5; w.win = 0; w.F[0].y = w.B.dn + 50; w.F[0].gr = null; pas(w); assert.equal(w.F[0].stocks, 3); assert.equal(w.F[0].S.chutes, 0);
});
test('sur chaque arène, tout le monde part du sol et un combat entre bots va au bout', () => {
  let a = 0; for (const st of G.stages) for (const n of [2, 4, 6]) {
    const w = G.world(st, Array.from({ length: n }, (_, i) => ({ ch: G.chars[(i * 5 + a++) % 18], team: n === 6 ? i / 3 | 0 : i, stocks: 1, ai: { lv: 1 } })), { rs: 11 });
    for (const f of w.F) assert.ok(f.gr, st.id + ' départ');
    let t = 0; while (!w.over && t++ < 18100) { w.ev = []; G.step(w, w.F.map(f => G.think(w, f))); } assert.ok(w.over, st.id); assert.ok(w.F.every(f => Number.isFinite(f.x + f.y + f.dmg)));
  }
});
test('chaque combattant réussit ses cinq combos nommés sur un mannequin', () => {
  const dir = k => k === 'rec' || k === 'tu' ? [0, -1] : k[0] === 's' ? [1, 0] : ['dL', 'dS', 'dA', 'gp', 'td'].includes(k) ? [0, 1] : [0, 0], AIR = ['nA', 'nA2', 'sA', 'dA', 'gp'];
  const essai = (ch, seq, d0) => {
    const w = G.world(G.stages[0], [{ ch }, { ch: G.chars[0] }], { train: 1, rs: 3 }), [f, o] = w.F; f.x = -60; o.x = d0 - 60; f.y = o.y = 0; f.face = 1; let i = 0;
    for (let t = 1; t < 260 && !f.S.noms; t++) {
      const I = G.noInput(), k = seq[i], [x, y] = dir(k || 'n1'), s = Math.sign(o.x - f.x) || 1;
      if (!i && k === 'dash') { I.x = 1; if (t === 1) I.dodge = 1; else if (t > 5 && f.st === 'dodge') I.light = t % 2; }
      else if (!i && k[0] === 't') { I.grab = t === 1 ? 1 : 0; if (f.st === 'tient' && f.t > 5) { I.x = x; I.y = y; } }
      else if (!i) { if (t === 1 || f.st === 'free' && t % 20 === 0) { I.light = 1; I.x = x; I.y = y; } }
      else if (AIR.includes(k) && f.gr) { if (f.st === 'attack' ? f.hits : f.st === 'free') I.jump = t % 2; }
      else if (f.st === 'attack' || f.st === 'free') {
        const pres = Math.abs(o.x - f.x) < 100 && Math.abs(o.y - f.y) < 90; I.x = x * s; I.y = y;
        if (AIR.includes(k) && f.st === 'free' && !pres) { I.y = 0; I.x = Math.abs(o.x - f.x) > 20 ? s : 0; if (o.y < f.y - 80 && f.vy > -3 && f.jumps) I.jump = t % 2; } else I.light = t % 2;
      }
      w.ev = []; G.step(w, [I, G.noInput()]); if (f.histOn === 1) { i = 0; while (i < seq.length && f.hist[i] === seq[i]) i++; }
    }
    return f.S.noms;
  };
  for (const ch of G.chars) { assert.equal(ch.arme.combos.length, 5); for (const c of ch.arme.combos) assert.ok([40, 55, 70, 90, 115, 150, 190].some(d => essai(ch, c.seq, d)), ch.id + ' ' + c.nom); }
});
