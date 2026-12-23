// Les combattants et leurs attaques. Tout est exprimé en images (60 par seconde) et en unités du monde.
// Repère : x vers l'avant du combattant, y négatif vers le haut, origine aux pieds.
// Attaque : su = élan, ac = actif, re = récupération, dmg, kb = recul de base, ks = recul par 100 % de dégâts,
// ang = angle d'éjection en degrés (90 = vers le haut, négatif = vers le bas), hb = cercles touchants [x, y, rayon].
{
const A = (su, ac, re, dmg, kb, ks, ang, hb, an, o) => ({ su, ac, re, dmg, kb, ks, ang, hb, an, ...o });

// Attaques légères communes, ajustées par portée (r), rapidité (q) et puissance (p).
function lights(r, q, p, an) {
  const T = n => Math.max(2, Math.round(n * q)), D = n => Math.round(n * p);
  return {
    n1: A(T(4), 4, T(10), D(4), 2.5, 0, 40, [[r * .55, -44, 24], [r * .85, -44, 18]], an.n1, { stun: 19, next: 'n2' }),
    n2: A(T(4), 4, T(11), D(4), 2.8, 0, 50, [[r * .55, -44, 26], [r * .85, -44, 20]], an.n2, { stun: 20, next: 'n3', vx: 3 }),
    n3: A(T(6), 5, T(15), D(7), 8, 7 * p, 55, [[r * .55, -48, 30], [r * .9, -56, 24]], an.n3, { vx: 4 }),
    sL: A(T(6), 5, T(14), D(9), 7, 6 * p, 32, [[r * .6, -42, 26], [r, -42, 20]], an.sL, { vx: 6 }),
    dL: A(T(6), 4, T(13), D(7), 9.5, 2.5, 80, [[r * .55, -14, 22], [r * .9, -12, 18]], an.dL, { stun: 27 }),
    nA: A(T(5), 8, T(11), D(8), 7.5, 5 * p, 68, [[0, -50, r * .55], [r * .35, -78, 26]], an.nA),
    sA: A(T(6), 5, T(14), D(10), 7.5, 8 * p, 28, [[r * .6, -42, 28], [r, -42, 21]], an.sA),
    dA: A(T(8), 6, T(15), D(9), 7, 7 * p, -62, [[10, 0, 26], [16, 22, 22]], an.dA),
    rec: A(4, 14, 14, D(10), 8, 8 * p, 72, [[12, -66, 34], [10, -92, 26]], 'rise', { vy: -17.5, rec: 1 }),
    gp: A(9, 90, 14, D(14), 9, 9 * p, 62, [[8, -10, 32], [8, 12, 26]], 'dive', { fall: 18 }),
  };
}
// Suites propres à chaque arme : sL2 (côté + côté), dash (attaque glissée), nH et dH (attaque puis Spé).
function suites(r, q, p, an, o = {}) {
  const T = n => Math.max(2, Math.round(n * q)), D = n => Math.round(n * p);
  return {
    sL2: A(T(5), 5, T(14), D(8), 6, 5 * p, 42, [[r * .5, -44, 32], [r * .95, -48, 26]], an[0], { vx: 7, stun: 19, ...o.sL2 }),
    dash: A(3, 9, T(12), D(7), 6.5, 2.5 * p, 66, [[r * .4, -28, 32], [r * .8, -28, 24]], an[1], { vx: 12, stun: 22, ...o.dash }),
    nH: A(T(8), 7, T(18), D(11), 9, 11 * p, 38, [[r * .55, -48, 38], [r, -48, 32]], an[2], { vx: 6, fort: 1, ...o.nH }),
    dH: A(T(6), 9, T(15), D(9), 11, 4 * p, 85, [[r * .4, -56, 40], [r * .45, -104, 38]], an[3], { stun: 31, fort: 1, ...o.dH }),
  };
}
const S = (nom, txt, a) => ({ ...a, nom, txt, sig: 1 });
const lame = { n1: 'slash', n2: 'upper', n3: 'slam', sL: 'thrust', dL: 'low', nA: 'upper', sA: 'slash', dA: 'stab' }, poing = { n1: 'jab', n2: 'cross', n3: 'uppercut', sL: 'cross', dL: 'sweep', nA: 'uppercut', sA: 'kick', dA: 'stomp' };
const fleche = (k, o) => A(9, 3, 15, 0, 0, 0, 0, [], 'shoot', { proj: [{ x: 44, y: -46, vx: 19, r: 11, life: 26, dmg: 8, kb: 7, ks: k, ang: 28, kind: 'arrow', ...o }] });

// Les 12 types d'armes : coups légers, suites et combos nommés. L'arme fixe la portée, la vitesse et la puissance des coups légers ;
// le combattant fixe les attaques spéciales. pref = distance que l'ordinateur cherche à garder.
const T = {
  lance: { nom: 'Lance', trait: 'Longue portée', pref: 95, m: { ...lights(100, 1.06, .86, { ...lame, n1: 'thrust', n3: 'spin', nA: 'spin', sA: 'thrust' }), ...suites(100, 1, .92, ['spin', 'thrust', 'flip', 'spin'], { dH: { multi: 4, md: 2, eff: 'tornado' }, nH: { eff: 'cut' } }) },
    c: { 'Rose des vents': 'n1 n2 n3', 'Bourrasque': 'sL sL2 nH', 'Envolée': 'dL nA sA', 'Ascension': 'dL dH nA rec' } },
  eventails: { nom: 'Éventails', trait: 'Rapide et aérien', pref: 60, m: { ...lights(76, .84, .92, { ...lame, n1: 'jab', n2: 'cross', n3: 'spin', nA: 'spin' }), ...suites(78, .84, .92, ['spin', 'flip', 'spin', 'flip'], { nH: { eff: 'tornado', ang: 62 }, dH: { eff: 'moons' } }) },
    c: { 'Pirouette': 'n1 n2 sL', 'Papillon': 'dL nA sA', 'Tourbillon': 'sL sL2 nH', 'Plume et pierre': 'dash dL dH' } },
  arc: { nom: 'Arc', trait: 'Tire de loin', pref: 210, m: { ...lights(84, .9, 1.3, { ...lame, n3: 'kick', dA: 'stomp' }), ...suites(80, .95, 1, ['kick', 'sweep', 'flip', 'shootup'], { nH: { eff: 'splash' }, dH: { eff: 'splash' } }), sL: fleche(5), sA: fleche(6, { vx: 18, vy: 3 }) },
    c: { 'Ressac': 'n1 n2 n3', 'Lame de fond': 'dash dL dH', 'Marée haute': 'dL nA dA', 'Déferlante': 'n1 n2 dL dH' } },
  marteau: { nom: 'Marteau', trait: 'Lent, casse le sol', pref: 72, casse: 1, m: { ...lights(84, 1.22, 1.04, { ...lame, sL: 'slam', sA: 'slam' }), ...suites(84, 1.2, 1, ['upper', 'low', 'slam', 'upper'], { nH: { eff: 'boom', armor: 1 }, dH: { eff: 'lava' } }) },
    c: { 'Enclume': 'n1 n2 nH', 'Double frappe': 'sL sL2 dL', 'Coup de grisou': 'dL dH nA', 'Avalanche': 'dL nA gp' } },
  hache: { nom: 'Hache', trait: 'Larges balayages', pref: 82, casse: 1, m: { ...lights(94, 1.2, 1.02, { ...lame, n1: 'slash', n2: 'spin', sL: 'slash', sA: 'spin' }), ...suites(94, 1.14, 1, ['spin', 'low', 'flip', 'upper'], { nH: { eff: 'cut' }, dH: { eff: 'cut' } }) },
    c: { 'Bûcheron': 'n1 n2 nH', 'Moulinet': 'sL sL2 n1', 'Refend': 'dL nA sA', 'Guillotine': 'dL nA gp' } },
  gants: { nom: 'Gants', trait: 'Combos au contact', pref: 50, m: { ...lights(64, .84, .84, poing), ...suites(66, .82, .86, ['kick', 'cross', 'flurry', 'uppercut'], { nH: { ac: 20, multi: 4, md: 2, eff: 'sparks' }, dH: { vy: -9, eff: 'sparks' } }) },
    c: { 'Gauche-droite': 'n1 n2 sL sL2', 'Marteau-piqueur': 'n1 n2 nH', 'Haute tension': 'dL nA sA', 'Court-jus': 'dash dL dH' } },
  chaine: { nom: 'Chaîne', trait: 'Attrape de loin', pref: 125, m: { ...lights(132, 1.14, .8, { ...lame, n1: 'thrust', n3: 'spin', sL: 'slash', nA: 'spin', sA: 'thrust' }), ...suites(130, 1.08, .84, ['thrust', 'low', 'spin', 'upper'], { sL2: { ang: 150, kb: 5, ks: 0, stun: 24 }, dH: { eff: 'sparks' }, nH: { eff: 'sparks' } }) },
    c: { 'Laisse courte': 'sL sL2 n1', 'Hélice': 'n1 n2 n3', 'Grand fouet': 'dL nA sA', 'Lancer franc': 'n1 dL dH' } },
  orbe: { nom: 'Orbe', trait: 'Zones et projectiles', pref: 120, m: { ...lights(84, 1, .98, { ...poing, n1: 'burst', n3: 'burst', sL: 'cannon', nA: 'burst', sA: 'cannon' }), ...suites(84, 1, .98, ['burst', 'sweep', 'cannon', 'uppercut'], { sL2: { eff: 'halo' }, nH: { eff: 'halo' }, dH: { eff: 'halo' } }) },
    c: { 'Pulsation': 'n1 n2 n3', 'Mise en orbite': 'dL dH nA', 'Éclipse': 'sL sL2 nH', 'Chute libre': 'dL nA dA' } },
  dagues: { nom: 'Dagues', trait: 'La plus rapide', pref: 52, m: { ...lights(72, .76, 1.02, { ...lame, n1: 'jab', n2: 'cross', n3: 'spin', sL: 'slash', nA: 'spin' }), ...suites(72, .78, 1, ['spin', 'low', 'flip', 'spin'], { nH: { eff: 'cut' }, dH: { multi: 4, md: 2, eff: 'moons' } }) },
    c: { 'Danse des lames': 'sL sL2 n1 n2 n3', 'Griffes croisées': 'n1 n2 nH', 'Queue de comète': 'dL nA dA', 'Passe-muraille': 'dash dL dH' } },
  faux: { nom: 'Faux', trait: 'Grands arcs en l’air', pref: 92, m: { ...lights(108, .96, 1.1, { ...lame, n2: 'spin', sL: 'slash', nA: 'spin' }), ...suites(106, 1, 1.02, ['spin', 'low', 'slam', 'flip'], { nH: { eff: 'cut' }, dH: { eff: 'moons' } }) },
    c: { 'Moisson lente': 'n1 n2 n3', 'Croissant': 'sL sL2 nH', 'Lune montante': 'dL nA sA', 'Fossoyeur': 'dL dH nA' } },
  canon: { nom: 'Bras-canon', trait: 'Explosif à distance', pref: 170, m: { ...lights(80, 1.1, 1.08, { ...poing, sL: 'cannon', sA: 'cannon' }), ...suites(82, 1.08, 1.12, ['uppercut', 'sweep', 'cannon', 'uppercut'], { nH: { eff: 'blast' }, dH: { eff: 'blastup' } }) },
    c: { 'Piston': 'n1 n2 n3', 'Pleine vapeur': 'sL sL2 nH', 'Soupape': 'dL dH nA', 'Presse': 'dL nA gp' } },
  bouclier: { nom: 'Bouclier', trait: 'Encaisse et repousse', pref: 58, m: { ...lights(72, 1.02, 1.04, { ...poing, sL: 'thrust', sA: 'thrust' }), ...suites(74, 1, 1.04, ['uppercut', 'thrust', 'thrust', 'uppercut'], { dash: { armor: 1, vx: 15 }, nH: { eff: 'boom', armor: 1 }, dH: { eff: 'halo' } }) },
    c: { 'Coup de porte': 'n1 n2 nH', 'Bélier': 'dash dL dH', 'Rebond': 'dL nA sA', 'Couvercle': 'dL nA gp' } },
};
const obus = (x, y, vx, vy, dmg, boom, o) => ({ x, y, vx, vy, g: .62, r: 17, life: 80, dmg, kb: 10, ks: 16, ang: 66, kind: 'shell', boom, land: 1, ...o });
const vague = (dmg, o) => ({ x: 44, y: -30, vx: 9, r: 30, life: 46, dmg, kb: 9, ks: 14, ang: 58, kind: 'gust', ...o });
const disque = (dmg, o) => ({ x: 50, y: -48, vx: 21, r: 30, life: 66, ret: .66, dmg, kb: 8, ks: 13, ang: 40, kind: 'disque', pierce: 1, ...o });
const boule = (dmg, o) => ({ x: 56, y: -48, vx: 7, r: 32, life: 70, dmg, kb: 9, ks: 14, ang: 46, kind: 'boule', ...o });
const tir = (su, re, an, proj, o) => A(su, 4, re, 0, 0, 0, 0, [], an, { proj, ...o });
const arme = (type, nS, sS, dS, nom) => ({ type, nom: nom || T[type].nom, trait: T[type].trait, pref: T[type].pref, casse: T[type].casse || 0, m: Object.fromEntries(Object.entries({ ...T[type].m, nS, sS, dS }).map(([k, a]) => [k, { ...a, k }])), combos: Object.entries(T[type].c).map(([nom, s]) => ({ nom, seq: s.split(' ') })) });

G.chars = [
  {
    id: 'nara', nom: 'Nara', titre: 'Danseuse des vents', style: 'Très mobile, reine des airs', col: '#ff5a4e', fx: '#d8fff4', vit: 7.4, poids: .95, saut: 15.6, taille: 1,
    ult: { nom: 'Œil du typhon', txt: 'Une tornade géante balaie toute l’arène et aspire tout ce qu’elle touche.' },
    armes: [
      arme('lance',
        S('Cyclone', 'Une tornade aspire puis projette vers le haut.', A(12, 28, 18, 10, 11, 17, 84, [[0, -40, 60], [0, -100, 58], [0, -150, 48]], 'spin', { multi: 6, md: 3, eff: 'tornado' })),
        S('Percée', 'Une charge lance en avant qui traverse l’arène.', A(15, 16, 23, 17, 10, 16, 30, [[60, -44, 30], [112, -44, 26]], 'thrust', { hold: 17, eff: 'dash' })),
        S('Double rafale', 'Deux bourrasques filent au ras du sol, de chaque côté.', tir(12, 22, 'low', [vague(15, { x: 40, both: 1 })]))),
      arme('eventails',
        S('Envol de papillons', 'S’élève en vrille en emportant sa cible.', A(9, 22, 16, 9, 10, 16, 84, [[0, -70, 58], [0, -124, 48]], 'spin', { multi: 5, md: 3, vy: -10, eff: 'moons' })),
        S('Vent coupant', 'Un croissant d’air traverse les adversaires.', tir(13, 21, 'slash', [{ x: 50, y: -48, vx: 15, r: 34, life: 40, dmg: 16, kb: 9, ks: 15, ang: 34, kind: 'croissant', pierce: 1 }])),
        S('Courant ascendant', 'Un souffle circulaire propulse tout vers le ciel.', A(12, 14, 20, 15, 13, 13, 88, [[0, -36, 92]], 'burst', { eff: 'tornado' }))),
      arme('arc',
        S('Volée de cerfs-volants', 'Cinq flèches retombent en éventail.', tir(14, 24, 'shootup', [-2, -1, 0, 1, 2].map(i => ({ x: 14, y: -90, vx: 3 + i * 2.8, vy: -19, g: .62, r: 15, life: 75, dmg: 7, kb: 7, ks: 9, ang: 72, kind: 'arrow' })))),
        S('Flèche de tempête', 'File très vite et repousse très loin.', tir(16, 24, 'shoot', [{ x: 60, y: -46, vx: 29, r: 20, life: 30, dmg: 17, kb: 11, ks: 16, ang: 24, kind: 'torrent' }], { back: -9 })),
        S('Piège à vent', 'Un tourbillon jaillit sous l’adversaire.', tir(12, 20, 'low', [{ x: 120, y: -50, vx: 0, r: 46, life: 44, arm: 18, dmg: 15, kb: 13, ks: 12, ang: 88, kind: 'geyser' }])), 'Arc-cerf-volant'),
    ],
  },
  {
    id: 'bram', nom: 'Bram', titre: 'Forgeron du volcan', style: 'Lent, mais chaque coup fait mal', col: '#ff8a1f', fx: '#ffd23f', vit: 5.7, poids: 1.1, saut: 14.6, taille: 1.16,
    ult: { nom: 'Colère du volcan', txt: 'Le sol explose de part en part, puis les météores tombent.' },
    armes: [
      arme('marteau',
        S('Éruption', 'Une colonne de lave jaillit juste devant lui.', A(17, 14, 24, 24, 11, 21, 86, [[52, -40, 40], [52, -100, 40], [52, -160, 36]], 'slam', { eff: 'lava' })),
        S('Coup de masse', 'Un pas de géant et un marteau incandescent.', A(20, 7, 26, 28, 12, 23, 36, [[58, -40, 42], [100, -34, 40]], 'slam', { vx: 11, eff: 'boom', armor: 1 })),
        S('Séisme', 'Le sol se soulève en vagues des deux côtés.', A(18, 6, 26, 14, 10, 14, 80, [[0, -10, 62]], 'slam', { eff: 'boom', proj: [{ x: 60, y: -18, vx: 7, r: 28, life: 32, dmg: 15, kb: 10, ks: 13, ang: 76, kind: 'quake', both: 1, floor: 1 }] }))),
      arme('hache',
        S('Grand moulinet', 'Fait tournoyer sa hache au-dessus de lui.', A(15, 24, 22, 12, 11, 18, 80, [[0, -70, 78], [0, -128, 52]], 'spin', { multi: 7, md: 4, eff: 'moons' })),
        S('Hache-boomerang', 'La hache part, puis revient frapper dans le dos.', tir(16, 26, 'slash', [disque(13)])),
        S('Fauche-racines', 'Balaie le sol des deux côtés à la fois.', A(17, 8, 25, 22, 11, 19, 62, [[-84, -20, 40], [84, -20, 40], [0, -16, 40]], 'low', { eff: 'balai' }))),
      arme('gants',
        S('Geyser de magma', 'Un uppercut qui fait remonter la lave.', A(14, 12, 23, 21, 11, 19, 84, [[40, -50, 40], [40, -112, 38], [40, -164, 32]], 'uppercut', { eff: 'lava', vy: -8 })),
        S('Charge du taureau', 'Fonce tête baissée sans pouvoir être arrêté.', A(18, 18, 27, 16, 10, 14, 38, [[46, -46, 40]], 'cross', { hold: 12, armor: 1, eff: 'dash' })),
        S('Poings jumeaux', 'Frappe le sol de toutes ses forces.', A(18, 8, 25, 22, 12, 17, 70, [[0, -24, 84]], 'slam', { eff: 'boom', casse: 2 })), 'Poings de lave'),
    ],
  },
  {
    id: 'ziko', nom: 'Ziko', titre: 'Boxeur survolté', style: 'Courte portée, combos ultra rapides', col: '#ffd21f', fx: '#fff27a', vit: 8, poids: .98, saut: 15.4, taille: .98,
    ult: { nom: 'Dieu de l’orage', txt: 'Il devient la foudre, frappe de tous les côtés et finit par un éclair colossal.' },
    armes: [
      arme('gants',
        S('Paratonnerre', 'La foudre tombe devant lui, du ciel jusqu’au sol.', A(14, 10, 20, 20, 10, 19, 78, [[56, -40, 34], [56, -110, 32], [56, -180, 32], [56, -240, 30]], 'uppercut', { eff: 'bolt' })),
        S('Ruée voltaïque', 'Une pluie de poings en avançant, puis le direct final.', A(12, 30, 22, 11, 10, 15, 34, [[40, -44, 34], [66, -44, 28]], 'flurry', { multi: 5, md: 2, hold: 5.5, eff: 'sparks' })),
        S('Court-circuit', 'Une sphère électrique repousse tout autour de lui.', A(12, 14, 20, 18, 10, 17, 48, [[0, -42, 84]], 'burst', { eff: 'orb' })), 'Gants électriques'),
      arme('chaine',
        S('Hélice électrique', 'La chaîne tourne au-dessus de sa tête et l’emporte.', A(11, 26, 18, 10, 10, 16, 84, [[0, -86, 70], [0, -140, 46]], 'spin', { multi: 6, md: 3, vy: -8, eff: 'moons' })),
        S('Lasso', 'Attrape au loin et ramène la cible, prête pour un combo.', A(13, 7, 15, 9, 11, 0, 142, [[90, -46, 28], [150, -46, 28], [205, -46, 28], [250, -46, 26]], 'thrust', { stun: 34, eff: 'lasso' })),
        S('Fouet rasant', 'Claque au ras du sol, très loin des deux côtés.', A(14, 8, 22, 16, 10, 15, 72, [[-120, -16, 34], [-60, -16, 34], [60, -16, 34], [120, -16, 34]], 'low', { eff: 'balai' })), 'Chaîne à haute tension'),
      arme('orbe',
        S('Nova', 'Une boule d’énergie éclate au-dessus de lui.', A(13, 12, 21, 19, 10, 19, 84, [[0, -120, 72]], 'uppercut', { eff: 'nova' })),
        S('Sphère de plasma', 'Une sphère lente qui grignote tout sur son passage.', tir(14, 22, 'cannon', [boule(4, { vx: 5.5, life: 90, multi: 9, kb: 5, ks: 6 })])),
        S('Satellite', 'Pose une charge qui explose au contact.', tir(12, 18, 'low', [boule(18, { x: 50, y: -44, vx: 0, r: 26, life: 420, arm: 24, boom: 80, ks: 15, ang: 72 })], { max: 1 })), 'Orbe de plasma'),
    ],
  },
  {
    id: 'isae', nom: 'Isaé', titre: 'Gardienne des marées', style: 'Contrôle l’espace et tend des pièges', col: '#1f9fd6', fx: '#aef0ff', vit: 7, poids: 1.09, saut: 15.6, taille: .97,
    ult: { nom: 'Grande marée', txt: 'Une baleine d’écume surgit et emporte l’arène avec sa vague.' },
    armes: [
      arme('arc',
        S('Pluie d’écume', 'Trois flèches montent et retombent en averse.', tir(13, 22, 'shootup', [-1, 0, 1].map(i => ({ x: 14, y: -90, vx: 3.4 + i * 2.6, vy: -19, g: .62, r: 17, life: 75, dmg: 9, kb: 8, ks: 11, ang: 72, kind: 'arrow' })))),
        S('Flèche-torrent', 'Un trait massif qui transperce tout.', tir(18, 24, 'shoot', [{ x: 60, y: -46, vx: 24, r: 24, life: 34, dmg: 19, kb: 10, ks: 17, ang: 28, kind: 'torrent', pierce: 1 }], { back: -6 })),
        S('Geyser', 'Un piège à eau qui explose sous l’adversaire.', tir(12, 20, 'low', [{ x: 95, y: -50, vx: 0, r: 46, life: 44, arm: 20, dmg: 17, kb: 12, ks: 14, ang: 86, kind: 'geyser' }])), 'Arc d’écume'),
      arme('lance',
        S('Jet montant', 'Une colonne d’eau part de la pointe du trident.', A(13, 12, 21, 19, 11, 18, 86, [[16, -80, 42], [16, -140, 40], [16, -196, 34]], 'rise', { eff: 'jet' })),
        S('Harpon', 'Transperce au loin et ramène la cible vers elle.', A(15, 7, 20, 14, 10, 4, 138, [[80, -46, 28], [130, -46, 28], [180, -46, 28]], 'thrust', { stun: 30, eff: 'lasso' })),
        S('Raz-de-marée', 'Une vague de chaque côté, de plus en plus loin.', tir(14, 23, 'low', [vague(16, { vx: 7.5, r: 36, life: 60, both: 1 })])), 'Trident'),
      arme('orbe',
        S('Bulle', 'Une bulle monte lentement et soulève ce qu’elle touche.', tir(12, 20, 'uppercut', [boule(15, { x: 20, y: -100, vx: 1.6, vy: -5, r: 40, life: 60, kb: 11, ks: 12, ang: 86 })])),
        S('Tourbillon', 'Un remous avance et retient l’adversaire.', tir(14, 22, 'cannon', [boule(4, { vx: 6, r: 38, life: 80, multi: 9, kb: 4, ks: 6 })])),
        S('Source vive', 'L’eau jaillit tout autour d’elle.', A(12, 14, 20, 17, 11, 16, 66, [[0, -44, 86]], 'burst', { eff: 'nova' })), 'Perle des abysses'),
    ],
  },
  {
    id: 'vesper', nom: 'Vesper', titre: 'Renard masqué', style: 'Fragile, insaisissable, sournois', col: '#e8447f', fx: '#ffb7d5', vit: 8.5, poids: .98, saut: 16, taille: .94,
    ult: { nom: 'La nuit aux neuf queues', txt: 'L’obscurité tombe et l’esprit renard géant referme sa gueule.' },
    armes: [
      arme('dagues',
        S('Croissants', 'Deux lames tournoient au-dessus de sa tête.', A(9, 22, 16, 9, 10, 18, 82, [[0, -70, 54], [0, -120, 46]], 'spin', { multi: 5, md: 3, vy: -7, eff: 'moons' })),
        S('Pas de l’ombre', 'Disparaît et réapparaît dans le dos de sa cible.', A(13, 6, 20, 19, 10, 18, 36, [[30, -44, 42], [-26, -44, 34], [66, -44, 26]], 'slash', { tp: 230, eff: 'cut' })),
        S('Leurre', 'Laisse un double qui explose et recule d’un bond.', tir(8, 16, 'burst', [{ x: 6, y: -42, vx: 0, r: 62, life: 42, arm: 26, dmg: 19, kb: 10, ks: 17, ang: 62, kind: 'decoy' }], { back: -13, backy: -5 }))),
      arme('faux',
        S('Lune noire', 'Un cercle complet qui tranche tout autour.', A(14, 9, 21, 20, 10, 19, 70, [[-60, -60, 48], [60, -60, 48], [0, -120, 50], [0, -40, 50]], 'spin', { eff: 'moons' })),
        S('Moisson', 'Bondit, accroche la cible et la tire vers le sol.', A(14, 8, 21, 19, 10, 17, 30, [[60, -50, 40], [112, -48, 36]], 'slash', { vx: 14, eff: 'cut' })),
        S('Fosse', 'Plante la faux : une lame d’ombre surgit plus loin.', tir(13, 21, 'low', [{ x: 130, y: -50, vx: 0, r: 48, life: 40, arm: 18, dmg: 17, kb: 11, ks: 15, ang: 80, kind: 'geyser' }]))),
      arme('eventails',
        S('Feux follets', 'Trois flammes montent en éventail.', tir(12, 20, 'shootup', [-1, 0, 1].map(i => boule(8, { x: 10, y: -90, vx: i * 4 + 1, vy: -11, r: 20, life: 34, kb: 8, ks: 10, ang: 76 })))),
        S('Croissant fantôme', 'La lame part et revient vers sa main.', tir(12, 20, 'slash', [disque(11, { r: 26, ks: 12 })])),
        S('Volte-face', 'Passe derrière la cible et l’envoie en l’air.', A(12, 8, 20, 15, 11, 14, 82, [[20, -44, 46], [-30, -44, 38], [0, -96, 38]], 'flip', { tp: 180, eff: 'cut' })), 'Éventails de nuit'),
    ],
  },
  {
    id: 'tok', nom: 'Tok', titre: 'Automate à vapeur', style: 'Piège l’arène à coups d’explosifs', col: '#23b39b', fx: '#ffe9b8', vit: 6.7, poids: 1.14, saut: 15, taille: 1.08,
    ult: { nom: 'Canon orbital', txt: 'Un satellite se verrouille et déchire l’arène d’un rayon géant.' },
    armes: [
      arme('canon',
        S('Mortier', 'Un obus en cloche qui explose à l’impact.', tir(15, 24, 'shootup', [obus(26, -96, 6.5, -14, 20, 74)])),
        S('Jet de vapeur', 'Un rayon brûlant sur une longue distance.', A(18, 22, 24, 9, 10, 18, 26, [[70, -46, 26], [120, -46, 28], [175, -46, 30], [230, -46, 32], [285, -46, 32]], 'cannon', { multi: 5, md: 3, eff: 'beam' })),
        S('Mine', 'Pose une mine qui saute au contact.', tir(12, 18, 'low', [{ x: 44, y: -20, vx: 0, g: .8, r: 20, life: 480, arm: 26, dmg: 20, kb: 12, ks: 16, ang: 80, kind: 'mine', boom: 70, sit: 1 }], { max: 2 }))),
      arme('marteau',
        S('Surpression', 'La vapeur explose vers le haut.', A(13, 9, 21, 22, 11, 21, 86, [[24, -60, 40], [20, -90, 44], [20, -150, 44], [20, -205, 34]], 'upper', { eff: 'blastup' })),
        S('Piston de choc', 'Un coup sec qui part comme une balle.', A(15, 7, 23, 25, 12, 21, 32, [[60, -44, 42], [118, -44, 36]], 'slam', { vx: 9, eff: 'blast' })),
        S('Rivetage', 'Trois obus partent en gerbe autour de lui.', tir(17, 25, 'slam', [-6, 1.5, 6].map(v => obus(10, -60, v, -12, 15, 66)))), 'Clé géante'),
      arme('bouclier',
        S('Dôme', 'Une bulle d’acier encaisse et repousse vers le haut.', A(11, 18, 21, 17, 11, 15, 78, [[0, -54, 88]], 'burst', { armor: 1, eff: 'nova' })),
        S('Lancer de bouclier', 'Ricoche au loin et revient dans sa main.', tir(14, 22, 'thrust', [disque(12)])),
        S('Rempart', 'Avance bouclier au sol, impossible à arrêter.', A(14, 18, 23, 19, 11, 16, 44, [[48, -40, 44]], 'thrust', { hold: 9, armor: 1, eff: 'dash' })), 'Plaque blindée'),
    ],
  },
];
// Statistiques affichées, calculées à partir des vraies valeurs : elles suivent donc l'arme choisie.
G.stats = (ch, a) => {
  const m = a.m, sigs = [m.nS, m.sS, m.dS], deg = x => x.proj ? Math.max(...x.proj.map(p => p.dmg * (p.multi ? 4 : 1))) : x.dmg + (x.multi ? x.md * 3 : 0), n = v => Math.max(1, Math.min(10, Math.round(v)));
  const reach = x => x.proj ? x.proj[0].x + Math.abs(x.proj[0].vx) * Math.min(20, x.proj[0].life) : Math.max(...x.hb.map(h => Math.abs(h[0]) + h[2])) + (x.hold || 0) * x.ac * .5;
  return { Force: n((sigs.reduce((s, x) => s + deg(x), 0) / 3 - 12) * .7 + (m.sA.dmg || 8) * .22), Vitesse: n((ch.vit - 5) * 1.7 + (30 - m.n1.su - m.n1.re - m.sL.su - m.sL.re) * .3 + 3), Défense: n((ch.poids - .85) * 26 + 1.5), Portée: n((reach(m.sL) + reach(m.sS)) / 58) };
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
