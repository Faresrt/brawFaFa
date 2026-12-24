// Les combattants et leurs attaques. Tout est exprimé en images (60 par seconde) et en unités du monde.
// Repère : x vers l'avant du combattant, y négatif vers le haut, origine aux pieds.
// Attaque : su = élan, ac = actif, re = récupération, dmg, kb = recul de base, ks = recul par 100 % de dégâts,
// ang = angle d'éjection en degrés (90 = vers le haut, négatif = vers le bas), hb = cercles touchants [x, y, rayon].
//
// Chacun a une seule arme et sa panoplie. Au sol : n1 n2 n3 (n4) à la suite, sL sL2 vers l'avant, dL vers le bas,
// dH (bas puis neutre) qui lance en l'air, nH (côté puis neutre), dash (esquive puis attaque).
// force : réglage fin des dégâts, trouvé en faisant s'affronter les bots, pour que chacun gagne à peu près une fois sur deux.
// En l'air : nA nA2, sA, dA, gp (piqué), rec (montée). nS sS dS finissent les suites, ou sortent en gardant le bouton appuyé.
{
const A = (su, ac, re, dmg, kb, ks, ang, hb, an, o) => ({ su, ac, re, dmg, kb, ks, ang, hb, an, ...o });
// Panoplie de départ, réglée par la portée (r), le rythme (q) et la puissance (p). an : gestes. o : ce qui change pour ce combattant.
function panoplie(r, q, p, an, o = {}) {
  const T = n => Math.max(2, Math.round(n * q)), D = n => Math.round(n * p * 2) / 2;
  const m = {
    n1: A(T(4), 4, T(10), D(4), 2.5, 0, 40, [[r * .55, -44, 24], [r * .85, -44, 19]], an.n1, { stun: 19, next: 'n2' }),
    n2: A(T(4), 4, T(11), D(4), 2.8, 0, 50, [[r * .55, -44, 26], [r * .85, -44, 21]], an.n2, { stun: 20, next: 'n3', vx: 3 }),
    n3: A(T(5), 5, T(14), D(6), 6, 3 * p, 56, [[r * .55, -48, 30], [r * .9, -54, 25]], an.n3, { stun: 23, vx: 4 }),
    sL: A(T(6), 5, T(14), D(8), 6, 4.5 * p, 34, [[r * .6, -42, 26], [r, -42, 21]], an.sL, { vx: 6 }),
    sL2: A(T(5), 5, T(14), D(7), 6, 4 * p, 42, [[r * .5, -44, 32], [r * .95, -48, 26]], an.sL2, { vx: 7, stun: 21 }),
    nH: A(T(8), 7, T(18), D(11), 9, 11 * p, 38, [[r * .55, -48, 38], [r, -48, 32]], an.nH, { vx: 6, fort: 1 }),
    dL: A(T(6), 4, T(13), D(6), 8.5, 2, 80, [[r * .55, -14, 24], [r * .9, -12, 20]], an.dL, { stun: 27 }),
    dH: A(T(6), 9, T(15), D(8), 10.5, 2.5 * p, 85, [[r * .4, -56, 40], [r * .45, -104, 38]], an.dH, { stun: 31, fort: 1 }),
    dash: A(3, 9, T(12), D(7), 6.5, 1 * p, 66, [[r * .4, -28, 32], [r * .8, -28, 24]], an.dash, { vx: 12, stun: 22 }),
    nA: A(T(5), 8, T(11), D(7), 6.5, 3.5 * p, 68, [[0, -50, r * .55], [r * .35, -78, 26]], an.nA),
    nA2: A(T(5), 6, T(14), D(8), 7.5, 7 * p, 55, [[r * .45, -56, 36], [r * .8, -60, 26]], an.nA2),
    sA: A(T(6), 5, T(14), D(9), 7.5, 7.5 * p, 28, [[r * .6, -42, 28], [r, -42, 22]], an.sA),
    dA: A(T(8), 6, T(15), D(9), 7, 7 * p, -62, [[10, 0, 26], [16, 22, 22]], an.dA),
    rec: A(4, 14, 14, D(9), 8, 7.5 * p, 72, [[12, -66, 34], [10, -92, 26]], an.rec || 'rise', { vy: -17.5, rec: 1 }),
    gp: A(9, 90, 14, D(13), 9, 9 * p, 62, [[8, -10, 32], [8, 12, 26]], an.gp || 'dive', { fall: 18 }),
  };
  for (const k in o) m[k] = { ...(m[k] || {}), ...o[k] };
  return m;
}
const S = (nom, txt, a) => ({ ...a, nom, txt, sig: 1 });
const tir = (su, re, an, proj, o) => A(su, 4, re, 0, 0, 0, 0, [], an, { proj, ...o });
// Projectiles
const fl = o => ({ x: 44, y: -46, vx: 19, r: 12, life: 24, dmg: 7, kb: 6.5, ks: 5, ang: 28, kind: 'arrow', ...o });
const obus = (x, y, vx, vy, dmg, boom, o) => ({ x, y, vx, vy, g: .62, r: 17, life: 80, dmg, kb: 10, ks: 16, ang: 66, kind: 'shell', boom, land: 1, ...o });
const vague = (dmg, o) => ({ x: 44, y: -30, vx: 9, r: 30, life: 46, dmg, kb: 9, ks: 14, ang: 58, kind: 'gust', ...o });
const disque = (dmg, o) => ({ x: 50, y: -48, vx: 21, r: 30, life: 66, ret: .66, dmg, kb: 8, ks: 13, ang: 40, kind: 'disque', pierce: 1, ...o });
const boule = (dmg, o) => ({ x: 56, y: -48, vx: 7, r: 32, life: 70, dmg, kb: 9, ks: 14, ang: 46, kind: 'boule', ...o });
const bille = (dmg, o) => boule(dmg, { x: 34, r: 13, vx: 15, life: 9, kb: 3, ks: 0, ang: 45, stun: 21, ...o });
// Choper : r = portée, su = élan, f = force des projections. tf devant, tb derrière, tu en l'air, td au sol (pour enchaîner).
function prises(r = 62, su = 7, f = 1, o = {}) {
  const L = (dmg, kb, ks, ang, z) => ({ dmg: Math.round(dmg * f), kb, ks: ks * f, ang, ...z });
  const m = { gr: A(su, 5, 21, 0, 0, 0, 0, [[r * .55, -44, 26], [r, -44, 22]], 'attrape', { prise: 1, vx: 4 }), tf: L(9, 8.5, 9, 36), tb: L(10, 9, 10, 40), tu: L(8, 11.5, 5, 88, { stun: 30 }), td: L(6, 5.5, .5, 58, { stun: 32 }) };
  for (const k in o) m[k] = { ...m[k], ...o[k] };
  return m;
}
// Fiche complète. a : arme { type, nom, trait, pref (distance que l'ordinateur cherche), m (panoplie), g (prises), S (coups spéciaux), c (combos) }
const P = (ch, a) => ({ ...ch, arme: { type: a.type, nom: a.nom, trait: a.trait, pref: a.pref, casse: a.casse || 0,
  m: Object.fromEntries(Object.entries({ ...a.m, ...(a.g || prises()), nS: a.S[0], sS: a.S[1], dS: a.S[2] }).map(([k, m]) => [k, { ...m, k }])),
  combos: Object.entries(a.c).map(([nom, s]) => ({ nom, seq: s.split(' ') })) } });

G.chars = [
  P({ id: 'nara', nom: 'Nara', titre: 'Danseuse des vents', style: 'Touche de loin, du bout de sa lance', col: '#ff5a4e', fx: '#d8fff4', vit: 7.4, poids: .95, saut: 15.6, taille: 1, force: .85,
    atout: 'Un coup donné avec la pointe fait un quart de dégâts en plus.', pointe: 1, ult: { nom: 'Œil du typhon', txt: 'Une tornade géante balaie toute l’arène et aspire tout ce qu’elle touche.', vie: 120, libre: 34 } },
    { type: 'lance', nom: 'Lance', trait: 'Longue portée', pref: 95,
      m: panoplie(100, 1.06, .88, { n1: 'thrust', n2: 'upper', n3: 'spin', sL: 'thrust', sL2: 'spin', nH: 'flip', dL: 'low', dH: 'spin', dash: 'thrust', nA: 'spin', nA2: 'slam', sA: 'thrust', dA: 'stab' },
        { dH: { multi: 4, md: 2, eff: 'tornado' }, nH: { eff: 'cut', vy: -7 }, dA: { pogo: 1, hb: [[10, 6, 24], [14, 40, 22]] } }),
      S: [S('Cyclone', 'Une tornade aspire puis projette vers le haut.', A(12, 28, 18, 10, 11, 17, 84, [[0, -40, 60], [0, -100, 58], [0, -150, 48]], 'spin', { multi: 6, md: 3, eff: 'tornado' })),
        S('Percée', 'Une charge lance en avant qui traverse l’arène.', A(15, 16, 23, 17, 10, 16, 30, [[60, -44, 30], [112, -44, 26]], 'thrust', { hold: 17, eff: 'dash' })),
        S('Double rafale', 'Deux bourrasques filent au ras du sol, de chaque côté.', tir(12, 22, 'low', [vague(15, { x: 40, both: 1 })]))],
      c: { 'Rose des vents': 'n1 n2 n3 nS', 'Bourrasque': 'sL sL2 sS', 'Envolée': 'dL dH nA sA', 'Saute-mouton': 'dash nH', 'Girouette': 'n1 n2 sL dL dH rec' } }),
  P({ id: 'bram', nom: 'Bram', titre: 'Forgeron du volcan', style: 'Lent, mais chaque coup fait mal', col: '#ff8a1f', fx: '#ffd23f', vit: 5.9, poids: 1.1, saut: 14.6, taille: 1.16, force: .76,
    atout: 'Ses gros coups encaissent les attaques légères sans s’arrêter.', ult: { nom: 'Colère du volcan', txt: 'Le sol explose de part en part, puis les météores tombent.', vie: 118, libre: 70 } },
    { type: 'marteau', nom: 'Marteau', trait: 'Lent, casse le sol', pref: 72, casse: 1,
      m: panoplie(86, 1.2, 1.08, { n1: 'slash', n2: 'upper', n3: 'slam', sL: 'slam', sL2: 'upper', nH: 'deuxmains', dL: 'low', dH: 'upper', dash: 'epaule', nA: 'upper', nA2: 'deuxmains', sA: 'slam', dA: 'stab' },
        { nH: { eff: 'boom', armor: 1 }, dH: { eff: 'lava' }, dash: { armor: 1 }, sL: { armor: 1 } }),
      S: [S('Éruption', 'Une colonne de lave jaillit juste devant lui.', A(17, 14, 24, 24, 11, 21, 86, [[52, -40, 40], [52, -100, 40], [52, -160, 36]], 'slam', { eff: 'lava' })),
        S('Coup de masse', 'Un pas de géant et un marteau incandescent.', A(20, 7, 26, 28, 12, 23, 36, [[58, -40, 42], [100, -34, 40]], 'deuxmains', { vx: 11, eff: 'boom', armor: 1 })),
        S('Séisme', 'Le sol se soulève en vagues des deux côtés.', A(18, 6, 26, 14, 10, 14, 80, [[0, -10, 62]], 'slam', { eff: 'boom', proj: [{ x: 60, y: -18, vx: 7, r: 28, life: 32, dmg: 15, kb: 10, ks: 13, ang: 76, kind: 'quake', both: 1, floor: 1 }] }))],
      c: { 'Enclume': 'n1 n2 n3 nS', 'Double frappe': 'sL sL2 sS', 'Coup de grisou': 'dL dH nA', 'Avalanche': 'dL dH dA', 'Fer rouge': 'dash nH' } }),
  P({ id: 'ziko', nom: 'Ziko', titre: 'Boxeur survolté', style: 'Colle à l’adversaire et pare ses coups', col: '#ffd21f', fx: '#fff27a', vit: 8, poids: .98, saut: 15.4, taille: .98, force: 1.02,
    atout: 'Une parade réussie déclenche tout de suite un contre.', contre: 1, parade: 11, ult: { nom: 'Dieu de l’orage', txt: 'Il devient la foudre, frappe de tous les côtés et finit par un éclair colossal.', vie: 78, libre: 66 } },
    { type: 'gants', nom: 'Gants de boxe', trait: 'Jab, direct, crochet, uppercut', pref: 50,
      m: panoplie(64, .82, .84, { n1: 'jab', n2: 'cross', n3: 'crochet', sL: 'cross', sL2: 'crochet', nH: 'flurry', dL: 'corps', dH: 'uppercut', dash: 'cross', nA: 'uppercut', nA2: 'crochet', sA: 'cross', dA: 'deuxmains', rec: 'uppercut' },
        { n3: { next: 'n4', kb: 3.5, ks: 0, stun: 22 }, n4: A(4, 5, 12, 5, 7, 2, 74, [[34, -58, 30], [40, -96, 26]], 'uppercut', { stun: 25, vx: 3 }), nH: { ac: 20, multi: 4, md: 2, eff: 'sparks' }, dH: { vy: -9, eff: 'sparks' }, rec: { eff: 'sparks' },
          ct: A(3, 7, 16, 13, 10, 13, 72, [[36, -50, 40], [40, -96, 34]], 'uppercut', { vx: 8, eff: 'sparks' }) }),
      S: [S('Paratonnerre', 'La foudre tombe devant lui, du ciel jusqu’au sol.', A(14, 10, 20, 20, 10, 19, 78, [[56, -40, 34], [56, -110, 32], [56, -180, 32], [56, -240, 30]], 'uppercut', { eff: 'bolt' })),
        S('Ruée voltaïque', 'Une pluie de poings en avançant, puis le direct final.', A(12, 30, 22, 11, 10, 15, 34, [[40, -44, 34], [66, -44, 28]], 'flurry', { multi: 5, md: 2, hold: 5.5, eff: 'sparks' })),
        S('Court-circuit', 'Une sphère électrique repousse tout autour de lui.', A(12, 14, 20, 18, 10, 17, 48, [[0, -42, 84]], 'burst', { eff: 'orb' }))],
      c: { 'Gauche-droite': 'n1 n2 n3 n4 nS', 'Un, deux, crochet': 'sL sL2 sS', 'Marteau-piqueur': 'n1 n2 sL sL2 sS', 'Uppercut plongeant': 'dL dH nA nA2', 'Au tapis': 'td n1 n2 n3 n4' } }),
  P({ id: 'isae', nom: 'Isaé', titre: 'Gardienne des marées', style: 'Tire de loin et tend des pièges', col: '#1f9fd6', fx: '#aef0ff', vit: 7, poids: 1.05, saut: 15.6, taille: .97, force: 1.26,
    atout: 'Ses flèches touchent à mi-arène et relancent ses combos.', ult: { nom: 'Grande marée', txt: 'Une baleine d’écume surgit et emporte l’arène avec sa vague.', vie: 96, libre: 62 } },
    { type: 'arc', nom: 'Arc d’écume', trait: 'Tire de loin', pref: 210,
      m: panoplie(80, .94, 1.1, { n1: 'slash', n2: 'upper', n3: 'flip', sL: 'shoot', sL2: 'shoot', nH: 'flip', dL: 'sweep', dH: 'shootup', dash: 'sweep', nA: 'spin', nA2: 'kick', sA: 'shoot', dA: 'stomp' },
        { sL: tir(9, 14, 'shoot', [fl()]), sL2: tir(8, 14, 'shoot', [fl({ y: -58, dmg: 5 }), fl({ y: -34, dmg: 5 })]), sA: tir(9, 14, 'shoot', [fl({ vx: 18, vy: 3, ks: 6 })]), nH: { eff: 'splash' }, dH: { eff: 'splash' }, n3: { eff: 'splash' }, dA: { eff: 'splash' } }),
      S: [S('Pluie d’écume', 'Trois flèches montent et retombent en averse.', tir(13, 22, 'shootup', [-1, 0, 1].map(i => ({ x: 14, y: -90, vx: 3.4 + i * 2.6, vy: -19, g: .62, r: 17, life: 75, dmg: 9, kb: 8, ks: 11, ang: 72, kind: 'arrow' })))),
        S('Flèche-torrent', 'Un trait massif qui transperce tout.', tir(18, 24, 'shoot', [{ x: 60, y: -46, vx: 24, r: 24, life: 34, dmg: 19, kb: 10, ks: 17, ang: 28, kind: 'torrent', pierce: 1 }], { back: -6 })),
        S('Geyser', 'Un piège à eau qui explose sous l’adversaire.', tir(12, 20, 'low', [{ x: 95, y: -50, vx: 0, r: 46, life: 44, arm: 20, dmg: 17, kb: 12, ks: 14, ang: 86, kind: 'geyser' }]))],
      c: { 'Ressac': 'n1 n2 n3', 'Double corde': 'sL sL2 sS', 'Lame de fond': 'dash dL dH', 'Marée haute': 'dL dH nA nA2', 'Déferlante': 'n1 n2 sL sL2 sS' } }),
  P({ id: 'vesper', nom: 'Vesper', titre: 'Renard masqué', style: 'Fragile, insaisissable, sournois', col: '#e8447f', fx: '#ffb7d5', vit: 8.6, poids: .96, saut: 16, taille: .94, force: .92,
    atout: 'Le combattant le plus rapide, avec une suite de quatre coups.', ult: { nom: 'La nuit aux neuf queues', txt: 'L’obscurité tombe et l’esprit renard géant referme sa gueule.', vie: 84, libre: 72 } },
    { type: 'dagues', nom: 'Dagues', trait: 'La plus rapide', pref: 52,
      m: panoplie(72, .76, .94, { n1: 'jab', n2: 'cross', n3: 'croise', sL: 'slash', sL2: 'croise', nH: 'flip', dL: 'low', dH: 'spin', dash: 'low', nA: 'spin', nA2: 'croise', sA: 'slash', dA: 'stab' },
        { n3: { next: 'n4', kb: 3.5, ks: 0, stun: 22 }, n4: A(4, 8, 11, 4, 7, 2, 62, [[30, -48, 40], [0, -60, 40]], 'spin', { stun: 23, vx: 4 }), nH: { eff: 'cut' }, dH: { multi: 4, md: 2, eff: 'moons' } }),
      S: [S('Croissants', 'Deux lames tournoient au-dessus de sa tête.', A(9, 22, 16, 9, 10, 18, 82, [[0, -70, 54], [0, -120, 46]], 'spin', { multi: 5, md: 3, vy: -7, eff: 'moons' })),
        S('Pas de l’ombre', 'Disparaît et réapparaît dans le dos de sa cible.', A(13, 6, 20, 19, 10, 18, 36, [[30, -44, 42], [-26, -44, 34], [66, -44, 26]], 'croise', { tp: 230, eff: 'cut' })),
        S('Leurre', 'Laisse un double qui explose et recule d’un bond.', tir(8, 16, 'burst', [{ x: 6, y: -42, vx: 0, r: 62, life: 42, arm: 26, dmg: 19, kb: 10, ks: 17, ang: 62, kind: 'decoy' }], { back: -13, backy: -5 }))],
      c: { 'Danse des lames': 'n1 n2 n3 n4 nS', 'Griffes croisées': 'sL sL2 sS', 'Queue de comète': 'dL dH nA nA2', 'Passe-muraille': 'dash sL sL2 sS', 'Cent coupures': 'sL n1 n2 n3 n4' } }),
  P({ id: 'tok', nom: 'Tok', titre: 'Automate à vapeur', style: 'Piège l’arène à coups d’explosifs', col: '#23b39b', fx: '#ffe9b8', vit: 6.7, poids: 1.14, saut: 15, taille: 1.08, force: 1.01,
    atout: 'Ses mines restent au sol et sautent au contact.', ult: { nom: 'Canon orbital', txt: 'Un satellite se verrouille et déchire l’arène d’un rayon géant.', vie: 112, libre: 92 } },
    { type: 'canon', nom: 'Bras-canon', trait: 'Explosif à distance', pref: 170,
      m: panoplie(80, 1.08, 1.06, { n1: 'jab', n2: 'cross', n3: 'uppercut', sL: 'cannon', sL2: 'cannon', nH: 'cannon', dL: 'sweep', dH: 'uppercut', dash: 'epaule', nA: 'uppercut', nA2: 'cannon', sA: 'cannon', dA: 'stomp' },
        { sL: tir(9, 17, 'cannon', [obus(60, -50, 12, -3, 8, 46, { kb: 7, ks: 6, ang: 48, r: 13 })]), nH: { eff: 'blast' }, dH: { eff: 'blastup' }, nA2: { eff: 'blast' }, dA: { eff: 'blastbas', pogo: 1 }, rec: { eff: 'blastbas' } }),
      S: [S('Mortier', 'Un obus en cloche qui explose à l’impact.', tir(15, 24, 'shootup', [obus(26, -96, 6.5, -14, 20, 74)])),
        S('Jet de vapeur', 'Un rayon brûlant sur une longue distance.', A(18, 22, 24, 9, 10, 18, 26, [[70, -46, 26], [120, -46, 28], [175, -46, 30], [230, -46, 32], [285, -46, 32]], 'cannon', { multi: 5, md: 3, eff: 'beam' })),
        S('Mine', 'Pose une mine qui saute au contact.', tir(12, 18, 'low', [{ x: 44, y: -20, vx: 0, g: .8, r: 20, life: 480, arm: 26, dmg: 20, kb: 12, ks: 16, ang: 80, kind: 'mine', boom: 70, sit: 1 }], { max: 2 }))],
      c: { 'Piston': 'sL n1 n2 n3', 'Pleine vapeur': 'n1 n2 sL sL2 sS', 'Soupape': 'dL dH nA nA2', 'Presse': 'dash dL dH', 'Cocotte-minute': 'td dL dH nA' } }),

  // --- Arrivés avec la version 3
  P({ id: 'pavo', nom: 'Pavo', titre: 'Paon de gala', style: 'Vit en l’air et ne touche jamais le sol', col: '#1577c8', fx: '#7df5c8', vit: 7.6, poids: .94, saut: 15.4, taille: 1.02, force: .99,
    atout: 'Il a un saut de plus que tout le monde.', sauts: 3, ult: { nom: 'Le grand final', txt: 'Sa roue s’ouvre en grand et mille yeux de lumière jaillissent.', vie: 96, libre: 88, z: { t: 'zone', r: 330, h: 330, deb: 20, pas: 8, fin: 82, d: 3, df: 15, ang: 64, tire: .05 } } },
    { type: 'eventails', nom: 'Éventails', trait: 'Rapide et aérien', pref: 60,
      m: panoplie(76, .84, .9, { n1: 'revers', n2: 'slash', n3: 'pirouette', sL: 'revers', sL2: 'lancer', nH: 'pirouette', dL: 'sweep', dH: 'leve', dash: 'pirouette', nA: 'pirouette', nA2: 'kick', sA: 'kick', dA: 'stomp' },
        { n3: { ac: 9, multi: 3, md: 1.5 }, sL2: { proj: [-1, 0, 1].map(i => ({ x: 40, y: -50 + i * 14, vx: 15, vy: i * 1.6, r: 13, life: 16, dmg: 3, kb: 4, ks: 3, ang: 40, kind: 'plume' })), hb: [[34, -46, 28]] }, nH: { eff: 'plumes', ang: 60 }, dH: { eff: 'plumes' }, nA: { ac: 14, multi: 4, md: 1.5 }, dA: { pogo: 1 } }),
      S: [S('Envol de gala', 'S’élève en vrille en emportant sa cible.', A(9, 22, 16, 9, 10, 16, 84, [[0, -70, 58], [0, -124, 48]], 'pirouette', { multi: 5, md: 3, vy: -10, eff: 'plumes' })),
        S('Vent coupant', 'Un croissant d’air traverse les adversaires.', tir(13, 21, 'slash', [{ x: 50, y: -48, vx: 15, r: 34, life: 40, dmg: 16, kb: 9, ks: 15, ang: 34, kind: 'croissant', pierce: 1 }])),
        S('Révérence', 'Un souffle circulaire propulse tout vers le ciel.', A(12, 14, 20, 15, 13, 13, 88, [[0, -36, 92]], 'burst', { eff: 'plumes' }))],
      c: { 'Entrée en scène': 'n1 n2 n3 nS', 'Froufrou': 'sL sL2 sS', 'Pas de deux': 'dL dH nA nA2', 'Porté': 'dL dH nA sA', 'Rappel': 'tu nA nA2' } }),
  P({ id: 'lilou', nom: 'Lilou', titre: 'Fille du cerf-volant', style: 'Plane au-dessus du combat et arrose', col: '#ff9f2e', fx: '#8fe9ff', vit: 7.3, poids: .9, saut: 16, taille: .92, force: 1.39,
    atout: 'Garde le joystick vers le haut en tombant pour planer.', plane: 1, ult: { nom: 'L’escadrille', txt: 'Une nuée de cerfs-volants géants traverse l’arène, puis revient.', vie: 124, libre: 60, z: { t: 'passe', w: 190, haut: 420, v: 30, n: 2, d: 14, ang: 58 } } },
    { type: 'arcvol', nom: 'Arc-cerf-volant', trait: 'Tire en planant', pref: 180,
      m: panoplie(74, .9, .96, { n1: 'jab', n2: 'kick', n3: 'flip', sL: 'shoot', sL2: 'kick', nH: 'shoot', dL: 'sweep', dH: 'shootup', dash: 'kick', nA: 'flip', nA2: 'spin', sA: 'shoot', dA: 'tirbas' },
        { sL: tir(8, 13, 'shoot', [fl({ dmg: 6, r: 11 })]), nH: tir(9, 18, 'shoot', [fl({ y: -58, vy: -3, dmg: 5, ks: 6 }), fl({ dmg: 5, ks: 6 }), fl({ y: -34, vy: 3, dmg: 5, ks: 6 })], { back: -5, fort: 1 }), sA: tir(8, 13, 'shoot', [fl({ vx: 17, vy: 6, ks: 6 })]), dA: tir(9, 15, 'tirbas', [-1, 0, 1].map(i => fl({ x: 8 + i * 14, y: 0, vx: i * 3, vy: 17, dmg: 5, ang: 60, ks: 5 })), { saute: -5 }), dH: { eff: 'tornado' } }),
      S: [S('Volée de flèches', 'Cinq flèches retombent en éventail.', tir(14, 24, 'shootup', [-2, -1, 0, 1, 2].map(i => ({ x: 14, y: -90, vx: 3 + i * 2.8, vy: -19, g: .62, r: 15, life: 75, dmg: 7, kb: 7, ks: 9, ang: 72, kind: 'arrow' })))),
        S('Cerf-volant', 'Part au loin, puis revient à la main au bout de son fil.', tir(13, 21, 'lancer', [disque(13, { kind: 'cerf', r: 34 })])),
        S('Piège à vent', 'Un tourbillon jaillit sous l’adversaire.', tir(12, 20, 'low', [{ x: 120, y: -50, vx: 0, r: 46, life: 44, arm: 18, dmg: 15, kb: 13, ks: 12, ang: 88, kind: 'geyser' }]))],
      c: { 'Coup de vent': 'n1 n2 n3', 'Fil tendu': 'sL sL2 sS', 'Looping': 'dL dH nA nA2', 'Atterrissage': 'td n1 n2 n3', 'Tire-ficelle': 'n1 n2 sL sL2 nH' } }),
  P({ id: 'barrik', nom: 'Barrik', titre: 'Ours bûcheron', style: 'Plus il est blessé, plus il tape fort', col: '#c7472f', fx: '#ffd9a0', vit: 6.2, poids: 1.16, saut: 14.6, taille: 1.2, force: .92,
    atout: 'Ses dégâts montent avec ceux qu’il a subis, jusqu’à 30 % de plus.', rage: 1, ult: { nom: 'Toute la forêt', txt: 'Des troncs géants s’abattent de chaque côté, de plus en plus loin.', vie: 104, libre: 66, z: { t: 'colonnes', n: 5, deb: 16, pas: 10, dx: 135, w: 82, haut: 420, d: 28, ang: 72, casse: 2 } } },
    { type: 'hache', nom: 'Hache', trait: 'Larges balayages', pref: 82, casse: 1,
      m: panoplie(94, 1.16, 1.04, { n1: 'slash', n2: 'tete', n3: 'revers', sL: 'slash', sL2: 'fauche', nH: 'deuxmains', dL: 'low', dH: 'upper', dash: 'epaule', nA: 'spin', nA2: 'slam', sA: 'fauche', dA: 'stab' },
        { nH: { eff: 'cut' }, dH: { eff: 'cut' }, n2: { hb: [[30, -58, 28], [52, -60, 24]] }, dash: { armor: 1, eff: 'dash' } }), g: prises(66, 8, 1.2),
      S: [S('Grand moulinet', 'Fait tournoyer sa hache au-dessus de lui.', A(15, 24, 22, 12, 11, 18, 80, [[0, -70, 78], [0, -128, 52]], 'spin', { multi: 7, md: 4, eff: 'moons' })),
        S('Hache-boomerang', 'La hache part, puis revient frapper dans le dos.', tir(16, 26, 'lancer', [disque(13)])),
        S('Fauche-racines', 'Balaie le sol des deux côtés à la fois.', A(17, 8, 25, 22, 11, 19, 62, [[-84, -20, 40], [84, -20, 40], [0, -16, 40]], 'low', { eff: 'balai' }))],
      c: { 'Bûche fendue': 'n1 n2 n3 nS', 'Moulinet': 'sL sL2 nH', 'Refend': 'dL dH nA sA', 'Guillotine': 'dL dH nA nA2', 'Câlin d’ours': 'td n1 n2 n3' } }),
  P({ id: 'basalte', nom: 'Basalte', titre: 'Golem de lave', style: 'Attrape, soulève et écrase', col: '#6a4a78', fx: '#ff9a3c', vit: 5.5, poids: 1.24, saut: 14.2, taille: 1.26, force: .85,
    atout: 'Ses projections sont les plus puissantes du jeu.', ult: { nom: 'Montagne vivante', txt: 'Deux mains de pierre attirent tout le monde, puis se referment.', vie: 92, libre: 74, z: { t: 'zone', r: 420, h: 380, deb: 16, pas: 14, fin: 66, d: 2, df: 27, ang: 70, tire: .13, casse: 3 } } },
    { type: 'poings', nom: 'Poings de lave', trait: 'Le meilleur lutteur', pref: 48, casse: 1,
      m: panoplie(70, 1.16, 1.14, { n1: 'cross', n2: 'crochet', n3: 'claque', sL: 'epaule', sL2: 'claque', nH: 'deuxmains', dL: 'corps', dH: 'uppercut', dash: 'epaule', nA: 'burst', nA2: 'deuxmains', sA: 'crochet', dA: 'stomp', rec: 'uppercut' },
        { sL: { armor: 1 }, n3: { eff: 'boom' }, nH: { eff: 'roche', armor: 1 }, dH: { eff: 'lava' }, rec: { eff: 'roche', vy: -16.5 } }), g: prises(82, 7, 1.45, { tf: { kb: 10 }, tu: { kb: 13 } }),
      S: [S('Geyser de magma', 'Un uppercut qui fait remonter la lave.', A(14, 12, 23, 21, 11, 19, 84, [[40, -50, 40], [40, -112, 38], [40, -164, 32]], 'uppercut', { eff: 'lava', vy: -8 })),
        S('Éboulement', 'Fonce tête baissée sans pouvoir être arrêté.', A(17, 18, 27, 17, 10, 15, 38, [[46, -46, 42]], 'epaule', { hold: 12, armor: 1, eff: 'roche' })),
        S('Coulée', 'Frappe le sol et laisse deux flaques de lave.', A(17, 8, 25, 18, 12, 15, 70, [[0, -24, 80]], 'deuxmains', { eff: 'boom', casse: 2, proj: [{ x: 96, y: -12, vx: 0, r: 34, life: 150, dmg: 3, kb: 5, ks: 1, ang: 80, multi: 18, kind: 'lave', both: 1, sit: 1, g: .8 }] }))],
      c: { 'Tremblement': 'n1 n2 n3 nS', 'Mur qui avance': 'sL sL2 sS', 'Fusion': 'dL dH nA', 'Concasseur': 'sL n1 n2 n3 nS', 'Lancer de rocher': 'td dL dH nA' } }),
  P({ id: 'corsa', nom: 'Corsa', titre: 'Capitaine des brumes', style: 'Accroche de très loin et ramène', col: '#3d5a80', fx: '#bfe8ff', vit: 6.9, poids: 1.04, saut: 15.2, taille: 1.02, force: .87,
    atout: 'Son grappin attrape trois fois plus loin que les autres.', ult: { nom: 'Le vaisseau fantôme', txt: 'Son navire surgit de la brume et traverse l’arène, tous canons dehors.', vie: 104, libre: 54, z: { t: 'passe', w: 250, haut: 330, v: 18, n: 1, d: 32, ang: 50 } } },
    { type: 'chaine', nom: 'Chaîne à ancre', trait: 'Frappe et attrape de loin', pref: 135,
      m: panoplie(132, 1.1, .86, { n1: 'fouet', n2: 'revers', n3: 'spin', sL: 'fouet', sL2: 'lancer', nH: 'spin', dL: 'low', dH: 'upper', dash: 'kick', nA: 'spin', nA2: 'slam', sA: 'fouet', dA: 'stab' },
        { sL2: { ang: 150, kb: 5, ks: 0, stun: 32 }, dash: { hb: [[30, -34, 32], [58, -34, 24]] }, nH: { eff: 'cut' }, dH: { eff: 'jet' }, dA: { hb: [[10, 10, 24], [12, 56, 24], [12, 100, 26]] } }), g: prises(190, 12, 1, { gr: { hb: [[50, -44, 26], [100, -44, 24], [150, -44, 24], [190, -44, 24]], eff: 'lasso', vx: 0, re: 26 } }),
      S: [S('Hélice', 'La chaîne tourne au-dessus de sa tête et l’emporte.', A(11, 26, 18, 10, 10, 16, 84, [[0, -86, 70], [0, -140, 46]], 'spin', { multi: 6, md: 3, vy: -8, eff: 'moons' })),
        S('Jet d’ancre', 'L’ancre part loin devant et écrase ce qu’elle touche.', A(16, 8, 24, 21, 11, 18, 34, [[42, -46, 30], [96, -46, 30], [150, -46, 30], [205, -46, 32], [250, -46, 36]], 'lancer', { eff: 'ancre' })),
        S('Fouet rasant', 'Claque au ras du sol, très loin des deux côtés.', A(14, 8, 22, 16, 10, 15, 72, [[-120, -16, 34], [-60, -16, 34], [60, -16, 34], [120, -16, 34]], 'low', { eff: 'balai' }))],
      c: { 'Roulis': 'n1 n2 n3 nS', 'Larguez l’ancre': 'sL sL2 sS', 'Grand largue': 'dL dH nA nA2', 'Laisse courte': 'sL n1 n2 n3 nS', 'Mouillage': 'td n1 n2 n3 nS' } }),
  P({ id: 'nilo', nom: 'Nilo', titre: 'Enfant des étoiles', style: 'Noie l’adversaire sous les petites boules', col: '#7a4fe0', fx: '#9ffcff', vit: 7.5, poids: .9, saut: 15.8, taille: .86, force: 1.07,
    atout: 'Chacun de ses coups lance une petite boule de plasma.', ult: { nom: 'Pluie d’étoiles', txt: 'Le ciel s’ouvre et les étoiles tombent sur ses adversaires.', vie: 126, libre: 50, z: { t: 'pluie', n: 13, deb: 10, pas: 7, chute: 24, r: 100, d: 7, ang: 74, large: 360 } } },
    { type: 'plasma', nom: 'Plasma', trait: 'Rafales de petites boules', pref: 130,
      m: panoplie(66, .92, .9, { n1: 'jab', n2: 'cross', n3: 'pousse', sL: 'pousse', sL2: 'lancer', nH: 'pousse', dL: 'sweep', dH: 'leve', dash: 'flip', nA: 'burst', nA2: 'pousse', sA: 'pousse', dA: 'tirbas' },
        { n1: tir(4, 9, 'jab', [bille(3.5)], { next: 'n2' }), n2: tir(4, 9, 'cross', [bille(3.5, { vx: 16 })], { next: 'n3' }), n3: tir(4, 10, 'jab', [bille(3.5, { vx: 17 })], { next: 'n4' }), n4: tir(5, 13, 'pousse', [bille(3, { y: -62, vy: -2 }), bille(3, { y: -46 }), bille(3, { y: -30, vy: 2 })]),
          sL: tir(7, 13, 'pousse', [bille(6, { vx: 16, life: 24, r: 15, kb: 5.5, ks: 4, ang: 34, stun: 20 })]), sL2: tir(6, 14, 'lancer', [bille(4, { vx: 15, vy: -2.5, life: 20, kb: 5, ks: 3 }), bille(4, { vx: 17, life: 20, kb: 5, ks: 3 })]), nH: { eff: 'halo' }, dH: { eff: 'halo' }, nA: { eff: 'orb2', ac: 12 }, sA: tir(6, 13, 'pousse', [bille(7, { vx: 17, vy: 2, life: 22, r: 15, kb: 7, ks: 6, ang: 32, stun: 0 })]), dA: tir(7, 15, 'tirbas', [bille(5, { x: -8, y: 0, vx: -2, vy: 15, life: 20, r: 15, kb: 6, ks: 5, ang: 66, stun: 0 }), bille(5, { x: 14, y: 0, vx: 5, vy: 15, life: 20, r: 15, kb: 6, ks: 5, ang: 66, stun: 0 })], { saute: -4 }) }),
      S: [S('Nova', 'Une boule d’énergie éclate au-dessus de lui.', A(12, 12, 20, 18, 10, 18, 84, [[0, -120, 78]], 'leve', { eff: 'nova' })),
        S('Mitraille', 'Neuf petites boules qui se dirigent toutes seules.', tir(10, 20, 'flurry', [-1, 1, 0].map(i => bille(2.5, { vx: 11, vy: i * 5, life: 44, guide: .9, kb: 4.5, ks: 4, ang: 40, stun: 0, r: 14 })), { ac: 28, rafale: 3 })),
        S('En orbite', 'Quatre boules tournent autour de lui un moment.', tir(12, 16, 'burst', [0, 1, 2, 3].map(i => boule(5, { orbite: i * Math.PI / 2, x: 0, y: -44, vx: 0, r: 17, life: 190, kb: 7, ks: 6, ang: 60, pierce: 1, multi: 40, dur: 1 })), { unique: 1 }))],
      c: { 'Voie lactée': 'n1 n2 n3 n4 nS', 'Comète': 'sL sL2 sS', 'Apesanteur': 'dL dH nA nA2', 'Constellation': 'n1 n2 sL sL2 sS', 'Orbite basse': 'dash nH' } }),
  P({ id: 'oumi', nom: 'Oumi', titre: 'Sorcière méduse', style: 'Fait grossir une seule énorme perle', col: '#e0569b', fx: '#ffe3f4', vit: 6.7, poids: 1, saut: 15.6, taille: .98, force: 1.12,
    atout: 'Plus tu charges sa perle, plus elle grossit.', ult: { nom: 'La mère des méduses', txt: 'Une méduse géante descend et ses filaments électrisent l’arène.', vie: 118, libre: 56, z: { t: 'zone', r: 210, h: 460, deb: 24, pas: 9, fin: 104, d: 3, df: 15, ang: 76, tire: .07, suit: 4.2 } } },
    { type: 'perle', nom: 'Perle des abysses', trait: 'Une grosse boule qui enfle', pref: 150,
      m: panoplie(84, 1.04, 1.02, { n1: 'pousse', n2: 'revers', n3: 'leve', sL: 'pousse', sL2: 'claque', nH: 'pousse', dL: 'sweep', dH: 'leve', dash: 'pirouette', nA: 'pirouette', nA2: 'claque', sA: 'pousse', dA: 'deuxmains' },
        { n3: { eff: 'splash' }, sL2: { eff: 'halo' }, nH: { eff: 'halo' }, dH: { eff: 'jet' }, nA: { eff: 'orb2', ac: 12 }, dA: { eff: 'halobas' } }),
      S: [S('Bulle', 'Une bulle monte et enferme ce qu’elle touche.', tir(12, 20, 'leve', [boule(8, { x: 34, y: -84, vx: 3.4, vy: -2.6, r: 36, life: 60, kind: 'bulle', cage: 46 })])),
        S('Grosse perle', 'Une perle lente qui traverse tout. Charge-la pour la faire enfler.', tir(15, 23, 'pousse', [boule(17, { vx: 7, r: 36, life: 84, pierce: 1, gros: 1, ks: 15 })])),
        S('Source vive', 'L’eau jaillit tout autour d’elle.', A(12, 14, 20, 17, 11, 16, 66, [[0, -44, 86]], 'burst', { eff: 'nova' }))],
      c: { 'Pulsation': 'n1 n2 n3 nS', 'Houle': 'sL sL2 sS', 'Remontée': 'dL dH nA nA2', 'Grand fond': 'td n1 n2 n3 nS', 'Valse lente': 'dash nH' } }),
  P({ id: 'selak', nom: 'Sélak', titre: 'Requin gladiateur', style: 'Mord, harponne et ne lâche plus', col: '#3f8fa8', fx: '#e6fbff', vit: 7.5, poids: 1.1, saut: 15, taille: 1.12, force: 1.01,
    atout: 'Ses morsures lui rendent une partie de ses dégâts.', ult: { nom: 'Le mégalodon', txt: 'Une gueule immense jaillit sous l’adversaire et l’avale tout rond.', vie: 88, libre: 60, z: { t: 'pluie', n: 1, deb: 6, pas: 1, chute: 40, r: 190, d: 34, ang: 82, large: 0, casse: 3 } } },
    { type: 'trident', nom: 'Trident', trait: 'Harpon et morsures', pref: 90,
      m: panoplie(102, 1.04, .98, { n1: 'thrust', n2: 'tete', n3: 'revers', sL: 'thrust', sL2: 'tete', nH: 'plonge', dL: 'low', dH: 'upper', dash: 'plonge', nA: 'spin', nA2: 'tete', sA: 'thrust', dA: 'stab', gp: 'plonge' },
        { n2: { vol: 1, eff: 'croc', hb: [[30, -56, 28], [56, -56, 26]] }, sL2: { vol: 1, eff: 'croc', hb: [[34, -56, 32], [64, -56, 28]] }, nA2: { vol: 1, eff: 'croc', hb: [[34, -58, 34], [60, -58, 28]] }, nH: { eff: 'splash' }, dH: { eff: 'jet' } }),
      S: [S('Jet montant', 'Une colonne d’eau part de la pointe du trident.', A(13, 12, 21, 19, 11, 18, 86, [[16, -80, 42], [16, -140, 40], [16, -196, 34]], 'rise', { eff: 'jet' })),
        S('Harpon', 'Transperce au loin et ramène la cible vers lui.', A(15, 7, 18, 13, 11, 2, 140, [[80, -46, 28], [130, -46, 28], [180, -46, 28]], 'thrust', { stun: 32, eff: 'lasso' })),
        S('Aileron', 'Un requin file sous le sol et surgit en mordant.', tir(14, 22, 'low', [{ x: 56, y: -18, vx: 11, r: 28, life: 44, dmg: 16, kb: 11, ks: 14, ang: 78, kind: 'aileron', floor: 1 }]))],
      c: { 'À table': 'n1 n2 n3 nS', 'Frénésie': 'sL sL2 nH', 'Hors de l’eau': 'dL dH nA nA2', 'Coup de dents': 'n1 sL sL2 sS', 'Noyade': 'td dL dH nA' } }),
  P({ id: 'fetu', nom: 'Fétu', titre: 'Épouvantail moissonneur', style: 'Grands arcs qui ramènent vers lui', col: '#8a6bd1', fx: '#ffe07a', vit: 7.1, poids: .97, saut: 15.6, taille: 1.08, force: .94,
    atout: 'Sa faux ramène l’adversaire au lieu de le repousser.', ult: { nom: 'La grande moisson', txt: 'Une faux immense passe au ras du sol, d’un bout à l’autre.', vie: 84, libre: 50, z: { t: 'passe', w: 170, haut: 250, v: 24, n: 1, d: 33, ang: 62 } } },
    { type: 'faux', nom: 'Faux', trait: 'Ramène et tranche en arc', pref: 92,
      m: panoplie(108, .98, 1.02, { n1: 'fauche', n2: 'revers', n3: 'spin', sL: 'fauche', sL2: 'slam', nH: 'deuxmains', dL: 'low', dH: 'upper', dash: 'fauche', nA: 'spin', nA2: 'fauche', sA: 'fauche', dA: 'stab' },
        { n1: { ang: 130 }, sL: { ang: 128, kb: 4.5, ks: 0, stun: 24 }, nH: { eff: 'cut' }, dH: { eff: 'moons' }, nA: { ang: 100 } }),
      S: [S('Nuée de corbeaux', 'Trois corbeaux s’envolent et piquent sur l’adversaire.', tir(12, 21, 'leve', [-1, 0, 1].map(i => ({ x: 10, y: -96, vx: 5 + i * 2, vy: -7 - i, r: 18, life: 80, guide: 1.1, dmg: 6, kb: 7, ks: 8, ang: 66, kind: 'corbeau' })))),
        S('Moisson', 'Bondit, accroche la cible et la fauche.', A(14, 8, 21, 19, 10, 17, 30, [[60, -50, 40], [112, -48, 36]], 'fauche', { vx: 14, eff: 'cut' })),
        S('Fosse', 'Plante la faux : une lame d’ombre surgit plus loin.', tir(13, 21, 'low', [{ x: 130, y: -50, vx: 0, r: 48, life: 40, arm: 18, dmg: 17, kb: 11, ks: 15, ang: 80, kind: 'geyser' }]))],
      c: { 'Moisson lente': 'n1 n2 sL sL2 nH', 'Croissant': 'sL sL2 sS', 'Lune montante': 'dL dH nA sA', 'Paille au vent': 'dash sL sL2', 'Fossoyeur': 'sL n1 n2 n3' } }),
  P({ id: 'nox', nom: 'Nox', titre: 'Voleuse de minuit', style: 'Tourne autour de sa proie en planant', col: '#4b3fa8', fx: '#ff8ad8', vit: 8.2, poids: .92, saut: 15.8, taille: .93, force: 1.22,
    atout: 'Elle plane, et ses lames touchent à l’aller et au retour.', plane: 1, ult: { nom: 'Éclipse', txt: 'La lune devient noire et mille chauves-souris fondent sur l’arène.', vie: 94, libre: 80, z: { t: 'zone', r: 360, h: 340, deb: 18, pas: 7, fin: 76, d: 3, df: 15, ang: 60, tire: .06 } } },
    { type: 'lames', nom: 'Lames de nuit', trait: 'Reviennent toujours', pref: 95,
      m: panoplie(72, .84, .92, { n1: 'slash', n2: 'croise', n3: 'pirouette', sL: 'lancer', sL2: 'croise', nH: 'croise', dL: 'low', dH: 'flip', dash: 'flip', nA: 'pirouette', nA2: 'flip', sA: 'lancer', dA: 'plonge' },
        { sL: { proj: [disque(4, { vx: 14, ret: .9, r: 20, life: 34, kb: 5, ks: 3, stun: 20 })], hb: [[34, -44, 26]], dmg: 4 }, sA: { proj: [disque(6, { vx: 14, ret: .9, r: 20, life: 34, kb: 6.5, ks: 6 })], hb: [[34, -44, 26]], dmg: 5 }, nH: { eff: 'cut' }, dH: { eff: 'moons', ks: 1, stun: 34 }, dA: { vx: 6, vy: 8, hb: [[14, -6, 28], [26, 14, 24]], pogo: 1 } }),
      S: [S('Envol nocturne', 'Des chauves-souris montent en tournant autour d’elle.', A(10, 22, 17, 9, 10, 16, 82, [[0, -64, 62], [0, -124, 52]], 'leve', { multi: 5, md: 3, vy: -6, eff: 'chauves' })),
        S('Croissant fantôme', 'Une grande lame part et revient vers sa main.', tir(12, 20, 'lancer', [disque(11, { r: 28, ks: 12 })])),
        S('Volte-face', 'Passe derrière la cible et l’envoie en l’air.', A(12, 8, 20, 15, 11, 14, 82, [[20, -44, 46], [-30, -44, 38], [0, -96, 38]], 'flip', { tp: 180, eff: 'cut' }))],
      c: { 'Trois heures du matin': 'n1 n2 n3 nS', 'Aller-retour': 'sL sL2 sS', 'Haute voltige': 'dL dH nA nA2', 'Chute libre': 'dL dH dA', 'Vol à la tire': 'td n1 n2 n3' } }),
  P({ id: 'rivette', nom: 'Rivette', titre: 'Mécano de génie', style: 'Boulons, engrenages et gros outil', col: '#e2572b', fx: '#ffe45c', vit: 7, poids: 1, saut: 15.4, taille: .9, force: .97,
    atout: 'Ses engrenages roulent au sol et occupent l’adversaire.', ult: { nom: 'Marteau-pilon', txt: 'Une presse d’usine tombe du ciel, trois fois de suite.', vie: 122, libre: 52, z: { t: 'pluie', n: 3, deb: 8, pas: 28, chute: 30, r: 150, d: 15, ang: 74, large: 0, casse: 2 } } },
    { type: 'cle', nom: 'Clé géante', trait: 'Bricole et bombarde', pref: 100, casse: 1,
      m: panoplie(86, 1.02, .98, { n1: 'slash', n2: 'revers', n3: 'deuxmains', sL: 'thrust', sL2: 'revers', nH: 'spin', dL: 'low', dH: 'upper', dash: 'thrust', nA: 'spin', nA2: 'slam', sA: 'slash', dA: 'stab' },
        { sL2: { proj: [{ x: 60, y: -50, vx: 16, r: 13, life: 20, dmg: 4, kb: 5, ks: 3, ang: 38, kind: 'boulon' }] }, nH: { eff: 'balai' }, dH: { eff: 'blastup' }, sA: { proj: [{ x: 60, y: -40, vx: 15, vy: 3, r: 13, life: 20, dmg: 4, kb: 5, ks: 4, ang: 38, kind: 'boulon' }] } }),
      S: [S('Surpression', 'La vapeur explose vers le haut.', A(13, 9, 21, 20, 11, 20, 86, [[24, -60, 40], [20, -90, 44], [20, -150, 44], [20, -205, 34]], 'upper', { eff: 'blastup' })),
        S('Engrenage', 'Une roue dentée roule au sol et grignote tout.', tir(13, 22, 'deuxmains', [{ x: 60, y: -26, vx: 6.5, r: 32, life: 84, dmg: 3.5, kb: 5, ks: 7, ang: 60, multi: 9, kind: 'rouage', floor: 1 }])),
        S('Pluie de boulons', 'Trois obus partent en gerbe autour d’elle.', tir(17, 25, 'slam', [-6, 1.5, 6].map(v => obus(10, -60, v, -12, 13, 62))))],
      c: { 'Tour de clé': 'n1 n2 n3 nS', 'Serrage': 'sL sL2 sS', 'Démontage': 'dL dH nA nA2', 'Mise à niveau': 'n1 n2 sL sL2 nH', 'Pièce détachée': 'td dL dH nA' } }),
  P({ id: 'gaspard', nom: 'Gaspard', titre: 'Chevalier tortue', style: 'Bloque, renvoie et contre-attaque', col: '#5b9b3f', fx: '#fff0b0', vit: 6.4, poids: 1.18, saut: 14.8, taille: 1.1, force: 1.07,
    atout: 'Sa parade dure deux fois plus longtemps et renvoie les tirs.', parade: 15, renvoi: 1, ult: { nom: 'La forteresse', txt: 'Deux murailles surgissent et écrasent tout ce qui se trouve entre elles.', vie: 90, libre: 68, z: { t: 'zone', r: 390, h: 300, deb: 14, pas: 13, fin: 58, d: 2, df: 28, ang: 78, tire: .16 } } },
    { type: 'bouclier', nom: 'Bouclier', trait: 'Encaisse et repousse', pref: 58,
      m: panoplie(74, 1.02, 1.04, { n1: 'thrust', n2: 'revers', n3: 'tete', sL: 'thrust', sL2: 'epaule', nH: 'epaule', dL: 'sweep', dH: 'uppercut', dash: 'epaule', nA: 'spin', nA2: 'deuxmains', sA: 'thrust', dA: 'stomp' },
        { dash: { armor: 1, vx: 15 }, sL2: { armor: 1 }, nH: { eff: 'boom', armor: 1 }, dH: { eff: 'halo' }, dA: { armor: 1, hb: [[0, 0, 32], [0, 18, 28]] } }),
      S: [S('Dôme', 'Une bulle d’acier encaisse et repousse vers le haut.', A(11, 18, 21, 17, 11, 15, 78, [[0, -54, 88]], 'burst', { armor: 1, eff: 'nova' })),
        S('Lancer de bouclier', 'Ricoche au loin et revient dans sa main.', tir(14, 22, 'lancer', [disque(12)])),
        S('Toupie', 'Rentre dans sa carapace et fonce en tournant.', A(12, 22, 22, 10, 10, 14, 50, [[0, -34, 46]], 'toupie', { hold: 9, armor: 1, multi: 6, md: 3, eff: 'toupie' }))],
      c: { 'Coup de porte': 'n1 n2 n3 nS', 'Bélier': 'sL sL2 nH', 'Rebond': 'dL dH nA nA2', 'Herse': 'dash dL dH', 'Pont-levis': 'td n1 n2 n3' } }),
];
// Statistiques affichées, calculées à partir des vraies valeurs.
G.stats = ch => {
  const m = ch.arme.m, sigs = [m.nS, m.sS, m.dS], n = v => Math.max(1, Math.min(10, Math.round(v)));
  const deg = x => x.proj ? Math.max(...x.proj.map(p => p.dmg * (p.multi ? 4 : 1))) * (x.rafale ? 4 : 1) + (x.dmg || 0) * .6 : x.dmg + (x.multi ? x.md * 3 : 0);
  const reach = x => x.proj ? x.proj[0].x + Math.abs(x.proj[0].vx) * Math.min(20, x.proj[0].life) : Math.max(...x.hb.map(h => Math.abs(h[0]) + h[2])) + (x.hold || 0) * x.ac * .5;
  return { Force: n((sigs.reduce((s, x) => s + deg(x), 0) / 3 - 11) * .7 + deg(m.nA2) * .3), Vitesse: n((ch.vit - 5.4) * 2 + (30 - m.n1.su - m.n1.re - m.sL.su - m.sL.re) * .3 + 2.4), Défense: n((ch.poids - .88) * 22 + 1.5), Portée: n((reach(m.sL) + reach(m.sS)) / 58) };
};

// Le géant de chaque arène : il se réveille quand le sol a trop souffert, et se bat pour celui qui l'a réveillé.
G.geants = { kites: 'Le Dragon', baleine: 'La Baleine', forge: 'Le Titan', abysses: 'La Méduse', toits: 'Le Train céleste', orbite: 'La Lune éclatée', neige: 'Le Yéti', canyon: 'Le Bison', neon: 'Le Mécha' };

// Les arènes : x = centre, y = dessus, s = bloc plein (sinon plateforme traversable), mx/my = va-et-vient, sp = vitesse.
// pl : blocs. s = plein, avec des dalles qui se cassent ; sinon plateforme qu'on traverse par en dessous.
// bu : buttes, des lignes de relief posées sur un bloc, qu'on monte en courant. sp : places de départ.
// B : limites de sortie. mx, my, sp : déplacement d'une plateforme.
G.stages = [
  { id: 'kites', nom: 'Le Dragon des vents', B: { x: 1330, up: -1000, dn: 660 }, sp: [-240, 130, -560, 560],
    pl: [{ x: 0, y: 0, w: 1540, h: 130, s: 1 }, { x: -590, y: -120, w: 300, h: 120, s: 1 }, { x: -230, y: -245, w: 220, h: 18 }, { x: 160, y: -190, w: 210, h: 18 }, { x: 500, y: -290, w: 230, h: 18, my: 34, sp: .016 }],
    bu: [[[270, 0], [380, -46], [470, -104], [640, -112], [760, 0]]] },
  { id: 'baleine', nom: 'La Baleine-monde', B: { x: 1420, up: -1020, dn: 680 }, sp: [-230, 230, -640, 640],
    pl: [{ x: 0, y: 0, w: 1720, h: 140, s: 1 }, { x: -640, y: -170, w: 210, h: 18, my: 26, sp: .02 }, { x: 620, y: -160, w: 210, h: 18, my: 26, sp: .017 }, { x: -260, y: -285, w: 230, h: 90, s: 1 }, { x: 240, y: -300, w: 210, h: 18, mx: 110, sp: .011 }],
    bu: [[[-430, 0], [-300, -52], [-130, -96], [60, -112], [230, -86], [340, -44], [430, 0]]] },
  { id: 'forge', nom: 'Le Titan de lave', B: { x: 1400, up: -1000, dn: 680 }, sp: [-200, 200, -640, 640],
    pl: [{ x: 0, y: 0, w: 1680, h: 150, s: 1 }, { x: -700, y: -130, w: 280, h: 130, s: 1 }, { x: 700, y: -130, w: 280, h: 130, s: 1 }, { x: 0, y: -175, w: 230, h: 18, mx: 280, sp: .008 }, { x: 0, y: -320, w: 260, h: 18 }],
    bu: [[[-560, -130], [-470, -118], [-300, 0]], [[300, 0], [470, -118], [560, -130]]] },
  { id: 'abysses', nom: 'Les Abysses lumineux', B: { x: 1440, up: -1000, dn: 680 }, sp: [-260, 260, -700, 700],
    pl: [{ x: -500, y: 0, w: 780, h: 150, s: 1 }, { x: 500, y: -56, w: 780, h: 150, s: 1 }, { x: 0, y: -130, w: 170, h: 18, my: 70, sp: .018 }, { x: -330, y: -220, w: 220, h: 18 }, { x: 720, y: -176, w: 260, h: 120, s: 1 }, { x: 340, y: -290, w: 220, h: 18 }],
    bu: [[[-880, 0], [-790, -58], [-690, -92], [-580, -74], [-450, 0]]] },
  { id: 'toits', nom: 'Nuit des lanternes', B: { x: 1440, up: -1040, dn: 700 }, sp: [-230, 230, -640, 640],
    pl: [{ x: 0, y: 0, w: 700, h: 170, s: 1 }, { x: -660, y: -120, w: 420, h: 170, s: 1 }, { x: 670, y: 66, w: 440, h: 170, s: 1 }, { x: 690, y: -90, w: 200, h: 18 }, { x: -330, y: -260, w: 190, h: 18 }, { x: 300, y: -210, w: 200, h: 18 }, { x: 0, y: -350, w: 210, h: 18 }],
    bu: [[[-170, 0], [-90, -44], [0, -96], [90, -44], [170, 0]]] },
  { id: 'orbite', nom: 'L’Orbite brisée', B: { x: 1360, up: -1020, dn: 680 }, sp: [-150, 250, -640, 640],
    pl: [{ x: 0, y: 0, w: 960, h: 140, s: 1 }, { x: -690, y: -110, w: 300, h: 110, s: 1 }, { x: 690, y: -170, w: 300, h: 110, s: 1 }, { x: -330, y: -250, w: 180, h: 18, mx: 170, sp: .011 }, { x: 330, y: -330, w: 180, h: 18, mx: 170, sp: .011 }],
    bu: [[[-440, 0], [-350, -66], [-260, -92], [-130, 0]], [[60, 0], [150, -36], [230, -36], [300, 0]]] },
  { id: 'neige', nom: 'Les Cimes du Yéti', B: { x: 1680, up: -1080, dn: 700 }, sp: [-240, 240, -800, 640],
    pl: [{ x: 0, y: 0, w: 2140, h: 150, s: 1 }, { x: -890, y: -140, w: 330, h: 140, s: 1 }, { x: -470, y: -285, w: 220, h: 18 }, { x: 60, y: -250, w: 210, h: 18, mx: 300, sp: .007 }, { x: 560, y: -300, w: 230, h: 18 }, { x: 880, y: -170, w: 220, h: 18, my: 46, sp: .013 }],
    bu: [[[-725, -140], [-600, -122], [-440, -36], [-350, 0]], [[190, 0], [320, -58], [480, -118], [600, -126], [740, -84], [880, -24], [960, 0]]] },
  { id: 'canyon', nom: 'Canyon Mustang', B: { x: 1480, up: -1040, dn: 700 }, sp: [-280, 330, -820, 620],
    pl: [{ x: -580, y: 0, w: 820, h: 170, s: 1 }, { x: 620, y: -30, w: 780, h: 170, s: 1 }, { x: 860, y: -170, w: 300, h: 140, s: 1 }, { x: 30, y: -16, w: 330, h: 18 }, { x: 40, y: -235, w: 190, h: 18, mx: 210, sp: .01 }, { x: -640, y: -270, w: 240, h: 18 }, { x: 480, y: -320, w: 210, h: 18 }],
    bu: [[[-930, 0], [-840, -72], [-730, -112], [-600, -104], [-470, -44], [-380, 0]]] },
  { id: 'neon', nom: 'Néo-Cité 2199', B: { x: 1520, up: -1060, dn: 700 }, sp: [-200, 200, -560, 560],
    pl: [{ x: 0, y: 0, w: 1280, h: 150, s: 1 }, { x: -900, y: -80, w: 340, h: 130, s: 1 }, { x: 900, y: -150, w: 340, h: 130, s: 1 }, { x: -430, y: -230, w: 200, h: 18, my: 70, sp: .014 }, { x: 0, y: -290, w: 250, h: 18 }, { x: 460, y: -300, w: 200, h: 18, mx: 130, sp: .012 }],
    bu: [[[-370, 0], [-250, -80], [-120, -92], [120, -92], [250, -80], [370, 0]]] },
];
}
