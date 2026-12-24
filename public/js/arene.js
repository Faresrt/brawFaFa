// Salons à plusieurs : tournois et combats simples, de 1 contre 1 à 3 contre 3. Ce fichier sert deux fois : sur le serveur des parties (netlify/server),
// et dans la page quand on joue seul avec des bots. Il ne touche donc ni à l'écran ni au réseau, seulement à des « prises »
// qui ont send(), close() et readyState, comme un WebSocket.
//
// Messages reçus, une lettre puis du JSON :
//   J{v,m,c,cree,lv,nom,ch,j,id,a}  entrer : mode, code, créer un salon privé, niveau de ses bots, combattant, jeton, et combat en cours
//   Q n   changer de place        D  lancer (par le chef du salon)      A  attendre des amis (salon ouvert, une fois)      N  recommencer (idem)
//   I[id,f,touches]  touches      R[id,gagnant]  résultat     V id  regarder un combat     P t  heure     B  partir
// Messages envoyés :
//   L{…} tout le salon   G{…} un combat commence   I[id,k,f,touches]   O[id,n] touches déjà reçues de toi
//   A[id,k,f] un bot remplace le joueur k dès l'image f   P t,heure   X{t} refus
globalThis.G ??= {};
{
// Un seul combat : 1c1, 2c2 et 3v3. Tournois : 1v1 et 2v2.
const MODES = { '1c1': { places: 2, eq: 1, tours: 1, vies: 3, limite: 180 }, '2c2': { places: 4, eq: 2, tours: 1, vies: 3, limite: 210 }, '1v1': { places: 8, eq: 1, tours: 3, vies: 2, limite: 150 }, '2v2': { places: 8, eq: 2, tours: 2, vies: 2, limite: 180 }, '3v3': { places: 6, eq: 3, tours: 1, vies: 3, limite: 240 } };
// Ordre dans lequel les arrivants prennent place : d'abord loin les uns des autres dans le tableau, avec leur équipe au complet.
const ORDRE = { '1c1': [0, 1], '2c2': [0, 2, 1, 3], '1v1': [0, 4, 2, 6, 1, 5, 3, 7], '2v2': [0, 1, 4, 5, 2, 3, 6, 7], '3v3': [0, 3, 1, 4, 2, 5] };
G.MODES = MODES;
// À augmenter dès que les règles du combat ou les arènes changent : deux versions différentes ne peuvent pas jouer ensemble.
const VERSION = G.VERSION = 4;
const REGLES = { attente: 25e3, amis: 120e3, rallonge: 6e3, plein: 3e3, entre: 7e3, avant: 4e3, absent: 5e3, seul: 45e3, oubli: 60e3, salons: 200, taille: 8192, parSeconde: 120 };
const ARENES = 9, PERSOS = 18; // autant que G.stages et G.chars (js/fighters.js)
const LETTRES = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

G.creerArenes = (regles = {}, H = {}) => {
  const R = { ...REGLES, ...regles }, heure = H.heure || Date.now, plus = H.plusTard || ((f, ms) => setTimeout(f, ms)), hasard = H.hasard || Math.random;
  const salons = new Set(), jetons = new Map(), tire = n => hasard() * n | 0;
  const dire = (s, t) => { if (s?.readyState === 1) try { s.send(t); } catch { /* la fermeture suivra */ } };
  const la = p => p && !p.bot && p.s?.readyState === 1, vivant = S => salons.has(S);

  // --- Le salon
  function creer(mode, prive, lv) {
    // Un salon ouvert à tous a aussi un code, pour que des amis y rejoignent celui qui les invite.
    let code; do code = Array.from({ length: 6 }, () => LETTRES[tire(LETTRES.length)]).join(''); while ([...salons].some(s => s.code === code));
    const S = { mode, lv, M: MODES[mode], code, ouvert: !prive, invite: 0, phase: 'salle', P: Array(MODES[mode].places).fill(null), chef: null, fin: 0, tour: 0, T: [], champ: -1, n: 0, id: 0, v: null }; salons.add(S); return S;
  }
  const cote = (S, i) => i / S.M.eq | 0;
  const etat = S => ({ code: S.code, ouvert: S.ouvert ? 1 : 0, invite: S.invite, mode: S.mode, phase: S.phase, fin: S.fin ? Math.max(0, S.fin - heure()) : 0, tour: S.tour, champ: S.champ,
    P: S.P.map(p => p && { nom: p.nom, ch: p.ch, bot: p.bot ? 1 : 0, la: p.bot || la(p) ? 1 : 0 }), T: S.T.map(t => t.map(m => ({ id: m.id, a: m.a, b: m.b, win: m.win, joue: m.joue }))) });
  function annoncer(S) { const e = etat(S); S.P.forEach((p, i) => { if (la(p)) dire(p.s, 'L' + JSON.stringify({ ...e, moi: i, chef: S.chef === p.j ? 1 : 0 })); }); }
  // Une seule échéance à la fois : le départ, le tour suivant…
  function echeance(S, ms, f) { S.fin = heure() + ms; const v = S.v = {}; plus(() => { if (vivant(S) && S.v === v) { S.v = null; S.fin = 0; f(); } }, ms); }
  function sansEcheance(S) { S.v = null; S.fin = 0; }
  const NOMS = ['Bot Pixel', 'Bot Turbo', 'Bot Comète', 'Bot Gribouille', 'Bot Tonnerre', 'Bot Noisette', 'Bot Zigzag', 'Bot Mistral'];
  function lancer(S) {
    if (S.phase !== 'salle' || !S.P.some(la)) return;
    const pris = new Set(S.P.filter(Boolean).map(p => p.ch)); let k = tire(8);
    S.P = S.P.map(p => { if (p) return p; let ch = tire(PERSOS); for (let q = 0; q < PERSOS && pris.has(ch); q++) ch = (ch + 1) % PERSOS; pris.add(ch); return { bot: 1, nom: NOMS[k++ % 8], ch }; });
    S.phase = 'jeu'; S.tour = 0; S.champ = -1; const n = S.M.places / S.M.eq; S.T = [Array.from({ length: n / 2 }, (_, i) => combat(S, i * 2, i * 2 + 1))]; jouer(S);
  }
  const combat = (S, a, b) => ({ id: ++S.id, a, b, win: -1, joue: 0, L: null, V: new Map(), dit: new Map() });
  const membres = (S, m) => [m.a, m.b].flatMap(e => Array.from({ length: S.M.eq }, (_, k) => e * S.M.eq + k));

  // --- Un combat
  function jouer(S) {
    const t0 = heure() + R.avant;
    for (const m of S.T[S.tour]) {
      m.Q = membres(S, m); if (!m.Q.some(i => la(S.P[i]))) { m.win = tire(2); continue; }
      m.joue = 1; m.t0 = t0; m.rs = tire(2 ** 31); m.st = tire(ARENES); m.L = m.Q.map(i => ({ i, D: [], bot: S.P[i].bot || !la(S.P[i]) ? 0 : -1, vu: t0 }));
      m.L.forEach((l, k) => { if (l.bot < 0) presenter(S, m, S.P[l.i].s, k); });
    }
    annoncer(S); surveiller(S); verifier(S);
  }
  const presenter = (S, m, s, moi) => dire(s, 'G' + JSON.stringify({ id: m.id, rs: m.rs, st: m.st, t0: m.t0, moi, eq: S.M.eq, lv: S.lv, vies: S.M.vies, limite: S.M.limite, tour: S.tour, tours: S.M.tours, J: m.L.map(l => { const p = S.P[l.i]; return { nom: p.nom, ch: p.ch, bot: l.bot === 0 ? 1 : 0 }; }) }));
  // Rattrapage : tout ce que ce joueur n'a pas encore reçu.
  function rattraper(m, s, a = [], moi = -1) {
    m.L.forEach((l, k) => { for (let f = Math.max(0, a[k] | 0); f < l.D.length; f += 1200) dire(s, 'I' + JSON.stringify([m.id, k, f, l.D.slice(f, f + 1200)])); if (l.bot > 0) dire(s, 'A' + JSON.stringify([m.id, k, l.bot])); });
    if (moi >= 0) dire(s, 'O' + JSON.stringify([m.id, m.L[moi].D.length]));
  }
  function publier(S, m, t, sauf) { for (const l of m.L) { const p = S.P[l.i]; if (la(p) && p.s !== sauf && !m.V.has(p.s)) dire(p.s, t); } for (const s of m.V.keys()) if (s !== sauf) dire(s, t); }
  function remplacer(S, m, k) {
    const l = m.L[k]; if (l.bot >= 0) return; l.bot = Math.max(l.D.length, 1); publier(S, m, 'A' + JSON.stringify([m.id, k, l.bot]));
    if (!m.L.some(l => l.bot < 0)) finir(S, m, m.dit.size ? [...m.dit.values()][0] : tire(2));
  }
  // Un joueur parti, ou dont l'appareil n'envoie plus rien, est remplacé pour ne pas bloquer les autres.
  function surveiller(S) {
    if (!vivant(S) || S.phase !== 'jeu') return; const M = S.T[S.tour].filter(m => m.joue && m.win < 0); if (!M.length || S.garde) return; S.garde = 1;
    plus(() => { S.garde = 0; if (!vivant(S)) return; const n = heure();
      for (const m of S.T[S.tour] || []) if (m.joue && m.win < 0) {
        const H = m.L.filter(l => l.bot < 0), max = H.length > 1 ? R.absent : R.seul;
        // Ceux qui l'attendent n'envoient plus rien non plus : seul le plus en retard est en cause.
        const min = Math.min(...H.map(l => l.D.length)), A = m.dit.size ? [] : H.filter(l => n - Math.max(l.vu, m.t0) > max && (l.D.length === min || !la(S.P[l.i])));
        for (const l of A) if (m.win < 0) remplacer(S, m, m.L.indexOf(l)); if (A.length) for (const l of H) l.vu = n;
        if (m.win < 0 && n - m.t0 > (S.M.limite * 2 + 60) * 1000 && R.seul < Infinity) finir(S, m, tire(2));
      }
      surveiller(S); }, 1000);
  }
  function finir(S, m, win) {
    if (m.win >= 0) return; m.win = win; m.joue = 0; annoncer(S); verifier(S);
  }
  const gagnant = m => m.win ? m.b : m.a;
  function verifier(S) {
    if (S.phase !== 'jeu' || S.v || S.T[S.tour].some(m => m.win < 0)) return;
    const V = S.T[S.tour].map(gagnant); S.T[S.tour].forEach(m => { m.V.clear(); });
    if (V.length === 1) { S.phase = 'fin'; S.champ = V[0]; return annoncer(S); }
    if (!S.P.some(la)) return; // plus personne : le salon s'efface tout seul
    echeance(S, R.entre, () => { S.tour++; S.T.push(Array.from({ length: V.length / 2 }, (_, i) => combat(S, V[i * 2], V[i * 2 + 1]))); jouer(S); }); annoncer(S);
  }

  // --- Entrées et sorties
  function depart(S) { // compte à rebours des salons ouverts à tous
    if (!S.ouvert || S.phase !== 'salle') return; const n = S.P.filter(Boolean).length; if (!n) return sansEcheance(S);
    const r = S.fin ? S.fin - heure() : R.attente; echeance(S, n === S.P.length ? Math.min(r, R.plein) : Math.max(r, R.rallonge), () => lancer(S));
  }
  // Salon privé : on revient aux places, sans les bots, pour une nouvelle partie.
  function rouvrir(S) { S.P = S.P.map(p => p && !p.bot ? p : null); S.T = []; S.champ = -1; S.phase = 'salle'; }
  function quitter(S, i, net) {
    const p = S.P[i]; if (!p || p.bot) return; const m = S.phase === 'jeu' && S.T[S.tour].find(m => m.joue && m.win < 0 && m.Q.includes(i));
    if (net) {
      jetons.delete(p.j); if (S.phase === 'salle') S.P[i] = null; else { p.bot = 1; p.s = null; if (m) remplacer(S, m, m.Q.indexOf(i)); }
      if (S.chef === p.j) S.chef = (S.P.find(la) || S.P.find(q => q && !q.bot))?.j || null;
    }
    if (!S.P.some(p => p && !p.bot)) return salons.delete(S); depart(S); annoncer(S);
  }
  function nettoyer(S) { // salon sans personne de connecté
    if (S.nett || S.P.some(la)) return; S.nett = 1; plus(() => { S.nett = 0; if (vivant(S) && !S.P.some(la)) { S.P.forEach(p => p?.j && jetons.delete(p.j)); salons.delete(S); } }, S.phase === 'salle' && !S.ouvert ? R.oubli * 10 : S.phase === 'salle' && S.invite ? R.amis * 1.5 : R.oubli);
  }
  const entier = (v, n) => Number.isInteger(v) && v >= 0 && v < n;
  function entrer(s, d) {
    const non = t => { dire(s, 'X' + JSON.stringify({ t })); s.close(1008, t); };
    if (!d || d.v !== VERSION || !entier(d.ch, PERSOS) || !/^[a-z0-9]{8,40}$/i.test(d.j) || !(d.c ? /^[A-Z0-9]{6}$/.test(d.c) : MODES[d.m])) return non('salut');
    // Déjà dans un salon : on reprend sa place, même si la page a été rechargée.
    let S = jetons.get(d.j), i = S ? S.P.findIndex(p => p?.j === d.j) : -1;
    if (S && vivant(S) && i >= 0) {
      const p = S.P[i], v = p.s; p.s = s; if (v && v !== s) try { v.close(4001, 'reprise'); } catch { /* déjà fermé */ }
      if (S.phase === 'salle') { p.ch = d.ch; depart(S); }
      annoncer(S); const m = S.phase === 'jeu' && S.T[S.tour].find(m => m.joue && m.win < 0 && m.Q.includes(i));
      if (m) { const k = m.Q.indexOf(i), a = d.id === m.id && Array.isArray(d.a) ? d.a : null; if (m.L[k].bot < 0) m.L[k].vu = heure(); if (!a) presenter(S, m, s, m.L[k].bot === 0 ? -1 : k); if (m.L[k].bot >= 0) m.V.set(s, 1); rattraper(m, s, a || [], k); }
      return { S, j: d.j };
    }
    if (d.rep) return non('fini');
    if (d.c) { S = [...salons].find(S => S.code === d.c); if (!S) return non('inconnu'); if (S.phase === 'fin' && !S.ouvert) rouvrir(S); if (S.phase !== 'salle') return non('commence'); }
    else S = !d.cree && [...salons].find(S => S.ouvert && S.mode === d.m && S.phase === 'salle' && S.P.includes(null));
    if (!S) { if (salons.size >= R.salons) return non('stop'); S = creer(d.m, !!d.cree, d.cree && entier(d.lv, 5) ? d.lv : 1); }
    const hote = d.c && S.ouvert ? S.P.findIndex(p => p?.j === S.chef) : -1; // un ami invité va d'abord dans l'équipe de celui qui l'invite
    i = hote >= 0 ? S.P.findIndex((p, k) => !p && cote(S, k) === cote(S, hote)) : -1; if (i < 0) i = ORDRE[S.mode].find(i => !S.P[i]); if (i === undefined) return non('plein');
    const nom = String(d.nom || '').replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 12) || 'Joueur ' + (++S.n);
    S.P[i] = { j: d.j, nom, ch: d.ch, s }; S.chef ||= d.j; jetons.set(d.j, S); depart(S); annoncer(S); return { S, j: d.j };
  }

  function brancher(s) {
    let moi = null, compte = 0, depuis = 0;
    const ici = () => { if (!moi || !vivant(moi.S)) return -1; const i = moi.S.P.findIndex(p => p?.j === moi.j); return i >= 0 && moi.S.P[i].s === s ? i : -1; };
    const lire = {
      Q(n) { const S = moi.S, i = ici(); if (S.phase === 'salle' && entier(n, S.P.length) && !S.P[n]) { S.P[n] = S.P[i]; S.P[i] = null; annoncer(S); } },
      D() { const S = moi.S; if (S.chef === moi.j) { sansEcheance(S); lancer(S); } },
      A() { const S = moi.S; if (!S.ouvert || S.invite || S.phase !== 'salle') return; S.invite = 1; S.fin = heure() + R.amis; depart(S); annoncer(S); },
      N() { const S = moi.S; if (!S.ouvert && S.phase === 'fin' && S.chef === moi.j) { rouvrir(S); annoncer(S); } },
      I(d) {
        const S = moi.S, m = Array.isArray(d) && S.T[S.tour]?.find(m => m.id === d[0]); if (!m?.joue || m.win >= 0) return; const k = m.Q.indexOf(ici()), l = m.L[k]; if (!l || l.bot >= 0) return;
        let [, f, V] = d; if (!Number.isInteger(f) || !Array.isArray(V) || V.length > 200 || f > l.D.length || f < 0) return dire(s, 'O' + JSON.stringify([m.id, l.D.length]));
        V = V.slice(l.D.length - f); f = l.D.length; if (!V.length || !V.every(v => entier(v, 65536)) || f + V.length > (heure() - m.t0) * .06 + 200) return;
        l.D.push(...V); l.vu = heure(); publier(S, m, 'I' + JSON.stringify([m.id, k, f, V]), s);
      },
      // Le résultat vaut dès que tous les joueurs présents l'ont donné, ou peu après le premier.
      R(d) {
        const S = moi.S, m = Array.isArray(d) && S.T[S.tour]?.find(m => m.id === d[0]); if (!m?.joue || m.win >= 0 || !entier(d[1], 2)) return; const k = m.Q.indexOf(ici()); if (k < 0 || m.L[k].bot >= 0) return;
        m.dit.set(k, d[1]); const clore = () => { if (m.win >= 0) return; const V = [...m.dit.values()], b = V.filter(Boolean).length; finir(S, m, b * 2 === V.length ? V[0] : b * 2 > V.length ? 1 : 0); };
        if (m.L.every((l, k) => l.bot >= 0 || m.dit.has(k))) clore(); else if (m.dit.size === 1) plus(() => { if (vivant(S)) clore(); }, 3000);
      },
      V(id) { const S = moi.S, m = S.T[S.tour]?.find(m => m.id === id && m.joue && m.win < 0), k = m ? m.Q.indexOf(ici()) : -1; for (const m of S.T[S.tour] || []) m.V.delete(s); if (!m || k >= 0 && m.L[k].bot < 0) return; m.V.set(s, 1); presenter(S, m, s, -1); rattraper(m, s); },
      B() { const i = ici(), S = moi.S; moi = null; quitter(S, i, 1); s.close(1000, 'au revoir'); },
    };
    s.addEventListener('message', e => {
      const t = e.data; if (typeof t !== 'string' || t.length > R.taille) return s.close(1009, 'taille');
      const n = heure(); if (n - depuis > 1000) { depuis = n; compte = 0; } if (++compte > R.parSeconde) return s.close(1008, 'débit');
      if (t[0] === 'P') return dire(s, 'P' + t.slice(1, 30) + ',' + heure());
      let d = null; if (t.length > 1) try { d = JSON.parse(t.slice(1)); } catch { return; }
      if (!moi) { if (t[0] !== 'J') return s.close(1008, 'salut'); moi = entrer(s, d) || null; return; }
      if (ici() >= 0 && Object.hasOwn(lire, t[0])) lire[t[0]](d);
    });
    const partir = () => {
      const i = ici(); if (i < 0) return; const { S, j } = moi, p = S.P[i]; for (const t of S.T) for (const m of t) m.V.delete(s); p.s = null; quitter(S, i, 0); nettoyer(S);
      // Dans un salon ouvert à tous, une place abandonnée se libère vite.
      if (S.phase === 'salle' && S.ouvert) plus(() => { const i = S.P.findIndex(p => p?.j === j); if (vivant(S) && S.phase === 'salle' && i >= 0 && !la(S.P[i])) quitter(S, i, 1); }, S.invite ? R.amis : R.absent);
    };
    s.addEventListener('close', partir); s.addEventListener('error', partir);
  }
  return { brancher, salons };
};
}
