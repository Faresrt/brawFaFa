import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerSalons } from '../netlify/server/salons.mjs';

class Prise extends EventTarget {
  readyState = 1; recu = []; code = 0;
  send(t) { this.recu.push(t); }
  close(code) { if (this.readyState !== 1) return; this.readyState = 3; this.code = code; this.dispatchEvent(new Event('close')); }
  dit(data) { this.dispatchEvent(new MessageEvent('message', { data })); }
  ordres() { return this.recu.filter(m => m[0] === 'C').map(m => JSON.parse(m.slice(1)).t); }
}
const banc = regles => {
  let t = 1e6; const S = creerSalons(regles, () => t);
  return { S, avance: ms => { t += ms; }, entre(r, j, c = 'ABCDE') { const s = new Prise(); S.entrer(s); s.dit('S' + JSON.stringify({ c, r, j })); return s; } };
};

test('les deux joueurs se trouvent et s’échangent leurs messages', () => {
  const b = banc(), h = b.entre('h', 'jetonhote'); h.dit('E{"a":1}');
  const i = b.entre('i', 'jetoninvite'); i.dit('E{"b":1}'); i.dit('G[1]'); h.dit('G[2]'); h.dit('P');
  assert.deepEqual(h.recu, ['C{"t":"ok"}', 'C{"t":"vide"}', 'C{"t":"la"}', 'E{"b":1}', 'G[1]', 'P']);
  assert.deepEqual(i.recu, ['C{"t":"ok"}', 'E{"a":1}', 'C{"t":"la"}', 'G[2]']);
});
test('l’invité peut arriver avant l’hôte', () => {
  const b = banc(), i = b.entre('i', 'jetoninvite'); i.dit('Ex'); const h = b.entre('h', 'jetonhote');
  assert.deepEqual(i.ordres(), ['ok', 'vide', 'la']); assert.ok(h.recu.includes('Ex'));
});
test('une coupure garde la place, le même jeton la reprend', () => {
  const b = banc(), h = b.entre('h', 'jetonhote'), i = b.entre('i', 'jetoninvite'); h.dit('Eh'); h.close(1006); assert.equal(i.ordres().at(-1), 'parti');
  b.avance(5 * 60_000); const h2 = b.entre('h', 'jetonhote'); assert.equal(i.ordres().at(-1), 'la'); i.dit('Gx'); assert.ok(h2.recu.includes('Gx'));
  const h3 = b.entre('h', 'jetonhote'); assert.equal(h2.code, 4001); i.dit('Gy'); assert.ok(h3.recu.includes('Gy')); assert.ok(!h2.recu.includes('Gy')); assert.equal(i.ordres().at(-1), 'la');
});
test('un troisième joueur est refusé, mais prend une place abandonnée', () => {
  const b = banc(); b.entre('h', 'jetonhote'); const i = b.entre('i', 'jetoninvite'), x = b.entre('i', 'jetonautre');
  assert.deepEqual(x.ordres(), ['plein']); assert.equal(x.readyState, 3); assert.deepEqual(b.entre('h', 'jetonvoleur').ordres(), ['pris']);
  i.close(1006); assert.deepEqual(b.entre('i', 'jetonautre').ordres(), ['plein']); b.avance(21_000); assert.equal(b.entre('i', 'jetonautre').ordres()[0], 'ok');
});
test('quitter prévient l’autre et libère le salon', () => {
  const b = banc(), h = b.entre('h', 'jetonhote'), i = b.entre('i', 'jetoninvite'); h.dit('B'); assert.equal(i.ordres().at(-1), 'adieu'); i.dit('B'); assert.equal(b.S.salons.size, 0);
});
test('messages abusifs et salons oubliés', () => {
  const b = banc({ salons: 2 }), s = new Prise(); b.S.entrer(s); s.dit('Gx'); assert.equal(s.code, 1008);
  const h = b.entre('h', 'jetonhote'); h.dit('E' + 'x'.repeat(9000)); assert.equal(h.code, 1009);
  const k = b.entre('h', 'jetonhote', 'FGHJK'); for (let n = 0; n < 200; n++) k.dit('P'); assert.equal(k.code, 1008);
  assert.deepEqual(b.entre('h', 'jetonhote', 'LMNPQ').ordres(), ['stop']); b.avance(11 * 60_000); assert.equal(b.entre('h', 'jetonhote', 'LMNPQ').ordres()[0], 'ok');
  assert.equal(b.entre('h', 'jetonhote', 'abc').code, 1008);
});
