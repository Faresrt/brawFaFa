// Règles du combat, sans affichage : fin de combat, départage et arènes.
import test from 'node:test';
import assert from 'node:assert/strict';

const G = globalThis.G = {}; for (const f of ['fighters', 'engine', 'ai']) await import(`../public/js/${f}.js`);
const monde = (n, o, j = {}) => G.world(G.stages[0], Array.from({ length: n }, (_, i) => ({ ch: G.chars[i], wi: 0, ...j, ...(n > 3 ? { team: i / (n / 2) | 0 } : {}) })), { rs: 7, ...o });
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
  for (const st of G.stages) for (const n of [2, 4, 6]) {
    const w = G.world(st, Array.from({ length: n }, (_, i) => ({ ch: G.chars[i], wi: i % 3, team: n === 6 ? i / 3 | 0 : i, stocks: 1, ai: { lv: 1 } })), { rs: 11 });
    for (const f of w.F) assert.ok(f.gr, st.id + ' départ');
    let t = 0; while (!w.over && t++ < 18100) { w.ev = []; G.step(w, w.F.map(f => G.think(w, f))); } assert.ok(w.over, st.id); assert.ok(w.F.every(f => Number.isFinite(f.x + f.y + f.dmg)));
  }
});
