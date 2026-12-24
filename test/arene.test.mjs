import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../public/js/arene.js';

// Horloge à la main : avance(ms) déclenche les minuteries dans l'ordre.
const banc = (regles = {}) => {
  let t = 1e6, n = 0, h = 1; const F = [];
  const A = G.creerArenes(regles, { heure: () => t, plusTard: (f, ms) => F.push({ t: t + ms, n: n++, f }), hasard: () => (h = h * 16807 % 2147483647) / 2147483647 });
  const avance = ms => { const fin = t + ms; for (;;) { F.sort((a, b) => a.t - b.t || a.n - b.n); if (!F.length || F[0].t > fin) break; const q = F.shift(); t = q.t; q.f(); } t = fin; };
  const entre = (j, o = {}) => {
    const H = {}, s = { readyState: 1, recu: [], code: 0, send(m) { s.recu.push(m); }, close(c) { if (s.readyState !== 1) return; s.readyState = 3; s.code = c; H.close?.(); }, addEventListener(k, f) { H[k] = f; }, dit(l, v) { H.message({ data: l + (v === undefined ? '' : JSON.stringify(v)) }); } };
    s.tous = l => s.recu.filter(m => m[0] === l).map(m => JSON.parse(m.slice(1))); s.der = l => s.tous(l).at(-1);
    A.brancher(s); s.dit('J', { v: globalThis.G.VERSION, m: '3v3', nom: j, ch: 1, j: 'jeton' + j.replace(/[^a-z]/gi, '') + 'x', ...o }); return s;
  };
  return { A, avance, entre, combat(s) { return s.der('G'); }, jouer(s, n, f = 0) { s.dit('I', [s.der('G').id, f, Array(n).fill(264)]); } };
};

test('3 contre 3 ouvert à tous : les places vides vont à des bots', () => {
  const b = banc(), x = b.entre('Ana'), y = b.entre('Léo'); assert.equal(x.der('L').phase, 'salle'); assert.deepEqual([x.der('L').moi, y.der('L').moi], [0, 3]);
  b.avance(26e3); const g = x.der('G'); assert.equal(g.J.filter(j => j.bot).length, 4); assert.equal(g.rs, y.der('G').rs); assert.deepEqual([g.moi, y.der('G').moi], [0, 3]);
  b.avance(5e3); b.jouer(x, 30); assert.deepEqual(y.der('I'), [g.id, 0, 0, Array(30).fill(264)]); assert.equal(x.tous('I').length, 0);
  x.dit('R', [g.id, 1]); y.dit('R', [g.id, 1]); assert.equal(x.der('L').phase, 'fin'); assert.equal(x.der('L').champ, 1);
});
test('un salon plein part tout de suite, le suivant ouvre un autre salon', () => {
  const b = banc(), S = [...'ABCDEF'].map(c => b.entre('p' + c)); const z = b.entre('pG'); assert.equal(z.der('L').P.filter(Boolean).length, 1);
  b.avance(3100); for (const s of S) assert.equal(s.der('G').J.filter(j => j.bot).length, 0); assert.equal(z.tous('G').length, 0);
});
test('tournoi 1 contre 1 : trois tours, le perdant peut regarder', () => {
  const b = banc(), x = b.entre('Ana', { m: '1v1' }), y = b.entre('Léo', { m: '1v1' }); b.avance(26e3);
  assert.equal(x.der('L').T[0].length, 4); assert.equal(x.der('L').T[0].filter(m => m.win >= 0).length, 2); assert.notEqual(x.der('G').id, y.der('G').id);
  b.avance(5e3); b.jouer(y, 10); y.dit('R', [y.der('G').id, 1 - y.der('G').moi]); const idx = x.der('G').id; y.dit('V', idx); assert.equal(y.der('G').id, idx); assert.equal(y.der('G').moi, -1);
  b.jouer(x, 5); assert.deepEqual(y.der('I').slice(0, 3), [idx, 0, 0]);
  x.dit('R', [idx, x.der('G').moi]); assert.equal(x.der('L').phase, 'jeu'); b.avance(7100); assert.equal(x.der('L').tour, 1);
  for (let t = 1; t < 3; t++) { b.avance(4100); x.dit('R', [x.der('G').id, x.der('G').moi]); b.avance(7100); }
  assert.equal(x.der('L').phase, 'fin'); assert.equal(x.der('L').champ, x.der('L').moi);
});
test('tournoi 2 contre 2 : deux joueurs font équipe, salon privé lancé par son chef', () => {
  const b = banc(), x = b.entre('Ana', { m: '2v2', cree: 1 }), code = x.der('L').code; assert.match(code, /^[A-Z0-9]{6}$/);
  const y = b.entre('Léo', { m: undefined, c: code }); assert.deepEqual([x.der('L').moi, y.der('L').moi], [0, 1]); assert.equal(b.entre('Zoé', { c: 'ZZZZZZ' }).der('X').t, 'inconnu');
  b.avance(60e3); y.dit('D'); assert.equal(x.tous('G').length, 0); y.dit('Q', 6); assert.equal(y.der('L').moi, 6); y.dit('Q', 0); assert.equal(y.der('L').moi, 6); y.dit('Q', 1);
  x.dit('D'); const g = x.der('G'); assert.equal(g.id, y.der('G').id); assert.equal(g.eq, 2); assert.equal(g.J.length, 4); assert.equal(b.entre('Tom', { c: code }).der('X').t, 'commence');
});
test('un joueur absent est remplacé à la même image pour tous, puis revient au tour suivant', () => {
  const b = banc(), x = b.entre('Ana', { m: '2v2' }), y = b.entre('Léo', { m: '2v2' }); b.avance(26e3); b.avance(5e3); b.jouer(x, 40); b.jouer(y, 25); y.close(1006);
  for (let i = 1; i < 9; i++) { b.avance(1000); b.jouer(x, 40, i * 40); } assert.deepEqual(x.der('A'), [x.der('G').id, 1, 25]);
  const y2 = b.entre('Léo', { m: '2v2' }); assert.equal(y2.der('G').moi, 1); assert.deepEqual(y2.der('A'), [x.der('G').id, 1, 25]); assert.equal(y2.tous('I').find(i => i[1] === 0)[3].length, 360);
  x.dit('R', [x.der('G').id, 0]); b.avance(7100); assert.equal(y2.der('G').moi, 1); assert.equal(y2.der('G').J[1].bot, 0);
});
test('une coupure courte ne coûte rien : le serveur renvoie ce qui manque', () => {
  const b = banc(), x = b.entre('Ana'), y = b.entre('Léo'); b.avance(31e3); b.jouer(x, 20); b.jouer(y, 20); const id = x.der('G').id; y.close(1006); b.avance(2000); b.jouer(x, 30, 20);
  const y2 = b.entre('Léo', { id, a: [20, 0, 0, 22, 0, 0] }); assert.equal(y2.tous('G').length, 0); assert.deepEqual(y2.der('I'), [id, 0, 20, Array(30).fill(264)]); assert.deepEqual(y2.der('O'), [id, 20]);
});
test('départs, abus et ménage', () => {
  const b = banc(), x = b.entre('Ana'); b.avance(31e3); x.dit('B'); assert.equal(b.A.salons.size, 0);
  const y = b.entre('Léo'); b.avance(31e3); y.dit('I', [y.der('G').id, 0, Array(200).fill(1)]); y.dit('I', [y.der('G').id, 200, Array(200).fill(1)]); y.dit('I', [y.der('G').id, 400, Array(200).fill(1)]); y.dit('I', [y.der('G').id, 260, [99999]]); y.dit('R', [y.der('G').id, 7]);
  assert.equal(y.der('L').phase, 'jeu'); y.close(1006); b.avance(200e3); assert.equal(b.A.salons.size, 0); assert.equal(b.entre('Léo', { rep: 1 }).der('X').t, 'fini');
  const z = b.entre('<b>Zed</b>'); assert.equal(z.der('L').P[0].nom, 'bZedb'); for (let i = 0; i < 130; i++) z.dit('P'); assert.equal(z.code, 1008);
});

test('1 contre 1 et 2 contre 2 : un seul combat, et le créateur du salon choisit le niveau des bots', () => {
  const b = banc(), x = b.entre('Ana', { m: '1c1' }), y = b.entre('Léo', { m: '1c1', lv: 4 }); b.avance(3100); const g = y.der('G'); assert.deepEqual([g.J.length, g.eq, g.tours, g.lv], [2, 1, 1, 1]); assert.equal(g.J.filter(j => j.bot).length, 0);
  b.avance(5e3); x.dit('R', [g.id, 1]); y.dit('R', [g.id, 1]); assert.deepEqual([x.der('L').phase, x.der('L').champ], ['fin', 1]);
  const z = b.entre('Zoé', { m: '2c2', cree: 1, lv: 4 }); z.dit('D'); assert.deepEqual([z.der('G').J.length, z.der('G').eq, z.der('G').lv], [4, 2, 4]); assert.equal(new Set(z.der('G').J.map(j => j.ch)).size, 4);
});
test('un ami rejoint une partie ouverte par son code, dans la même équipe, et l’attente s’allonge une seule fois', () => {
  const b = banc(), x = b.entre('Ana', { m: '2c2' }), z = b.entre('Zoé', { m: '2c2' }); assert.deepEqual([x.der('L').ouvert, x.der('L').moi, z.der('L').moi], [1, 0, 2]);
  b.avance(20e3); x.dit('A', 0); b.avance(100e3); assert.equal(x.tous('G').length, 0); x.dit('A', 0); x.close(1006); b.avance(10e3);
  const x2 = b.entre('Ana', { m: '2c2' }), y = b.entre('Léo', { m: undefined, c: x.der('L').code }); assert.deepEqual([x2.der('L').moi, y.der('L').moi], [0, 1]);
  z.dit('D', 0); assert.equal(z.tous('G').length, 0); b.avance(11e3); assert.equal(y.der('G').J.filter(j => j.bot).length, 1); assert.equal(b.entre('Tom', { c: x.der('L').code }).der('X').t, 'commence');
});
test('le nombre d’arènes et de combattants tirés au sort suit la liste du jeu, et une ancienne version est refusée', async () => {
  const lire = f => readFile(new URL('../public/js/' + f, import.meta.url), 'utf8'), [a, f] = [await lire('arene.js'), await lire('fighters.js')];
  assert.equal(+a.match(/ARENES = (\d+)/)[1], f.slice(f.indexOf('G.stages = [')).match(/{ id: '/g).length);
  assert.equal(+a.match(/PERSOS = (\d+)/)[1], f.slice(f.indexOf('G.chars = ['), f.indexOf('G.stages = [')).match(/ P\(\{ id: '/g).length);
  const b = banc(), x = b.entre('Ana', { v: 1 }); assert.equal(x.der('X').t, 'salut');
});
