// Jeu en ligne à deux. Trois parties : copie de l'état du combat, synchronisation (retour en arrière), liaison entre les joueurs.
{
// --- Copie et remise en place d'un combat. Les données fixes (combattants, attaques, arènes) restent partagées.
const FIXE = new Set(), fixer = o => { if (o && typeof o === 'object' && !FIXE.has(o)) { FIXE.add(o); Object.values(o).forEach(fixer); } };
fixer(G.chars); fixer(G.stages);
// Champs qui ne servent qu'à l'affichage : ils ne reviennent jamais en arrière.
const VUE = new Set(['el', 'vu', 'seen', 'ps', 'rb', 'dup', 'loin', 'land', 'win', 'nom', 'hum', 'ami', 'nomI']), VUEW = new Set(['ev', 'F']);
function copie(o, M) {
  if (!o || typeof o !== 'object' || FIXE.has(o)) return o;
  let n = M.get(o); if (n) return n;
  if (Array.isArray(o)) { n = []; M.set(o, n); for (const v of o) n.push(copie(v, M)); return n; }
  n = {}; M.set(o, n); for (const k in o) n[k] = copie(o[k], M); return n;
}
function photo(w) {
  const M = new Map(), F = w.F.map(f => { const n = {}; M.set(f, n); return n; }), s = { F, w: {} };
  w.F.forEach((f, i) => { for (const k in f) if (!VUE.has(k)) F[i][k] = copie(f[k], M); });
  for (const k in w) if (!VUEW.has(k)) s.w[k] = copie(w[k], M);
  return s;
}
function remettre(w, s) {
  const M = new Map(); s.F.forEach((n, i) => M.set(n, w.F[i]));
  const poser = (o, n, garde) => { for (const k in o) if (!garde.has(k) && !(k in n)) delete o[k]; for (const k in n) o[k] = copie(n[k], M); };
  s.F.forEach((n, i) => poser(w.F[i], n, VUE)); poser(w, s.w, VUEW);
}
function empreinte(s) {
  let h = 2166136261; const t = JSON.stringify([s.w.t, s.w.rs, s.w.colere, s.w.P.length, ...s.F.map(f => [f.x, f.y, f.vx, f.vy, f.dmg, f.st, f.t, f.stocks, f.ult])]);
  for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return h | 0;
}
G.photo = photo; G.remettre = remettre; G.empreinte = empreinte;

// --- Commandes d'une image sur 16 bits
const B = ['jump', 'light', 'grab', 'dodge', 'ult'], cran = v => Math.max(0, Math.min(16, Math.round((+v || 0) * 8) + 8));
const coder = i => cran(i.x) | cran(i.y) << 5 | B.reduce((n, b, k) => n | (i[b] ? 1 << 10 + k : 0), 0);
const lire = n => { const i = { x: ((n & 31) - 8) / 8, y: ((n >> 5 & 31) - 8) / 8 }; B.forEach((b, k) => { i[b] = n >> 10 + k & 1; }); return i; };
const RIEN = coder(G.noInput());

// --- Synchronisation. Chacun joue tout de suite en supposant que les autres gardent leurs touches,
// puis revient en arrière et rejoue si la supposition était fausse.
const DELAI = 2, MAX = 14, GARDE = 64, SUR = ['ko', 'geant', 'casse', 'nom'];
// Le rejeu commun aux deux formes de partie. entrees(fr) donne les touches de tous pour une image.
function rejeu(w, entrees) {
  const photos = [], R = { retours: 0, faux: Infinity, n: 0, photos }; let joues = [], attente = {};
  function image(fr, bis) {
    photos[fr % GARDE] = { fr, s: photo(w) }; w.ev = []; const I = entrees(fr); G.step(w, w.over ? w.F.map(() => G.noInput()) : I);
    attente[fr] = w.ev.filter(e => SUR.includes(e.k));
    const out = [];
    for (const e of w.ev) if (!SUR.includes(e.k)) {
      const c = e.k + (e.f?.i ?? '') + (e.by?.i ?? ''), q = bis && joues.find(q => q.c === c && !q.ok && Math.abs(q.fr - fr) < 7);
      if (q) q.ok = 1; else { out.push(e); joues.push({ c, fr, ok: bis }); }
    }
    return out;
  }
  R.corriger = out => { if (R.faux >= R.n) return; R.retours++; const a = R.faux; R.faux = Infinity; remettre(w, photos[a % GARDE].s); for (const q of joues) q.ok = q.fr < a ? 1 : 0; for (let fr = a; fr < R.n; fr++) out.push(...image(fr, 1)); };
  R.avancer = out => { out.push(...image(R.n, 0)); R.n++; };
  // Les évènements importants (éjection, géant…) ne sont montrés qu'une fois certains.
  R.montrer = (out, sur) => { joues = joues.filter(q => q.fr > R.n - 24); for (const fr in attente) if (fr <= sur) { out.push(...attente[fr]); delete attente[fr]; } w.ev = out; };
  return R;
}
G.duo = (w, moi) => {
  const L = Array(DELAI).fill(RIEN), D = [], pris = [], hash = {}; let recu = -1, vu = -1, avance = 0, sienne = 0, saut = 0, hf = 0;
  const M = rejeu(w, fr => { const d = fr <= recu ? D[fr] : D[recu] ?? RIEN, I = []; pris[fr] = d; I[moi] = lire(L[fr]); I[1 - moi] = lire(d); return I; });
  const S = { stop: 0, get retours() { return M.retours; }, get n() { return M.n; }, get retard() { return M.n - 1 - recu; } };
  // Avance d'une image. Renvoie 0 s'il faut attendre l'adversaire.
  S.tick = inp => {
    const out = []; M.corriger(out); let ok = 0;
    if (M.n - recu <= MAX && !(--saut < 0 && (avance - sienne) / 2 > 1.5 && (saut = 9))) { L[M.n + DELAI] ??= coder(inp); M.avancer(out); ok = 1; }
    M.montrer(out, recu);
    // Toutes les secondes, on compare l'état des deux côtés.
    while (hf + 60 < M.n && hf + 60 <= recu + 1 && M.faux >= M.n) { hf += 60; const p = M.photos[hf % GARDE]; if (p?.fr === hf) hash[hf] = empreinte(p.s); }
    return ok;
  };
  S.envoi = () => ({ f: vu + 1, i: L.slice(vu + 1, vu + 121), a: recu, n: M.n, v: Math.round(avance), h: [hf, hash[hf] ?? 0] });
  S.recoit = g => {
    if (!g || !Array.isArray(g.i) || !Number.isInteger(g.f) || !Number.isInteger(g.n)) return;
    g.i.slice(0, 200).forEach((v, j) => { const fr = g.f + j; if (fr !== recu + 1 || !Number.isInteger(v)) return; D[fr] = v & 65535; recu = fr; if (fr < M.n && pris[fr] !== D[fr]) M.faux = Math.min(M.faux, fr); });
    if (Number.isInteger(g.a)) vu = Math.max(vu, Math.min(g.a, L.length - 1));
    avance += (M.n - g.n - avance) * .1; sienne += ((+g.v || 0) - sienne) * .1;
    const [f, h] = Array.isArray(g.h) ? g.h : []; if (f && h && hash[f] !== undefined && hash[f] !== h) S.stop = 1;
  };
  return S;
};
// Combat à plusieurs, avec des bots. moi = numéro du combattant joué ici, -1 pour regarder.
// Le serveur garde les touches de chaque joueur et les donne à tous dans le même ordre. Quand un joueur s'en va,
// il annonce à partir de quelle image un bot le remplace, et tout le monde fait le changement à cette image.
G.groupe = (w, moi, niveau = 1) => {
  const J = w.F.map((f, k) => ({ k, D: [], pris: [], bot: f.ai ? 0 : Infinity })); let envoye = 0; const spect = () => moi < 0 || J[moi].bot < Infinity;
  if (moi >= 0) J[moi].D.push(...Array(DELAI).fill(RIEN));
  const M = rejeu(w, fr => w.F.map((f, k) => {
    const j = J[k]; if (fr >= j.bot) { f.ai ||= { lv: niveau }; return G.think(w, f); }
    return lire(j.pris[fr] = j.D[fr] ?? j.D[j.D.length - 1] ?? RIEN);
  }));
  // Dernière image dont toutes les touches sont connues
  const sur = () => { let m = Infinity; for (const j of J) { const d = j.D.length >= j.bot ? Infinity : j.k === moi && !spect() ? Infinity : j.D.length - 1; if (d < m) m = d; } return m; };
  const S = { get retours() { return M.retours; }, get n() { return M.n; }, get sur() { return sur(); }, get spect() { return spect(); }, J };
  // Le résultat est sûr quand la fin du combat ne dépend plus d'aucune supposition.
  S.fini = () => w.over > 20 && M.faux >= M.n && sur() >= M.n - 1 - w.over;
  S.tick = inp => {
    const out = [], a = spect(); M.corriger(out); const s = sur(); let ok = 0;
    if (M.n - s <= (a ? 0 : MAX) || w.over && S.fini()) { if (!a) J[moi].D[M.n + DELAI] ??= coder(inp); M.avancer(out); ok = 1; }
    M.montrer(out, s); return ok;
  };
  // Touches à envoyer, à partir de la première que le serveur n'a pas.
  // Elles partent tout de suite quand elles changent, sinon par quatre : trois fois moins de messages pour le serveur.
  S.envoi = () => { if (spect() || envoye >= J[moi].D.length) return null; const D = J[moi].D; if (D[D.length - 1] === D[envoye - 1] && D.length - envoye < 4 && !w.over) return null; const f = envoye, i = J[moi].D.slice(f, f + 120); envoye += i.length; return [f, i]; };
  S.repartir = f => { envoye = f; };
  S.avoir = () => J.map(j => j.k === moi ? J[moi].D.length : j.D.length);
  S.recoit = (k, f, i) => {
    const j = J[k]; if (!j || !Array.isArray(i)) return;
    if (k === moi) { i.forEach((v, q) => { if (f + q === j.D.length || f + q < DELAI) j.D[f + q] = v; }); envoye = Math.max(envoye, f + i.length); return; }
    i.forEach((v, q) => { const fr = f + q; if (fr !== j.D.length || fr >= j.bot) return; j.D[fr] = v; if (fr < M.n && j.pris[fr] !== v) M.faux = Math.min(M.faux, fr); });
  };
  S.devientBot = (k, F) => { const j = J[k]; if (!j || j.bot < Infinity) return; j.bot = F; if (j.D.length > F) j.D.length = F; if (F < M.n) M.faux = Math.min(M.faux, F); };
  return S;
};

// --- Liaison. Les deux joueurs passent par le serveur du site (netlify/server), jamais directement de l'un à l'autre :
// certains réseaux bloquent les connexions directes. Si la connexion tombe ou si le téléphone met la page en veille,
// on se reconnecte tout seul avec le même jeton et la partie reprend là où elle en était.
const LETTRES = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', tirer = n => { const a = new Uint32Array(n); crypto.getRandomValues(a); return [...a].map(v => LETTRES[v % LETTRES.length]).join(''); };
G.nouveauCode = () => tirer(5); G.lireCodeSalon = s => { const c = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return c.length === 6 ? c : null; }; G.jeton = () => tirer(20);
G.lireCode = s => { const c = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return c.length === 5 ? c : null; };
// Dans Claude, la page ne peut pas joindre le serveur : le jeu en ligne se fait sur le site.
G.SITE = 'https://brawfafa.netlify.app'; G.dansClaude = () => !!self.claude || /claude/.test(location.hostname);
// Une connexion au serveur qui se rétablit toute seule. salut() donne le premier message, lire(texte) reçoit les suivants.
// Tant que le serveur n'a pas accepté le salut (ligne.pret()), rien d'autre n'est envoyé.
function ligne(chemin, salut, lire, cb, battement) {
  let s = null, fini = 0, pret = 0, essais = 0, T = 0, vu = 0, cachee = 0;
  const L = { get pret() { return pret; }, dire(t) { if (pret && s?.readyState === 1 && s.bufferedAmount < 60000) { s.send(t); return 1; } return 0; }, accepte() { pret = 1; essais = 0; cb.lien(true); }, fin(t) { if (fini) return; L.couper(); cb.erreur(t); } };
  L.couper = () => { fini = 1; clearTimeout(T); clearInterval(C); removeEventListener('online', revenir); removeEventListener('pageshow', revenir); document.removeEventListener('visibilitychange', visible); const v = s; s = null; if (v) try { v.close(); } catch {} };
  function ouvrir() {
    if (fini) return; clearTimeout(T); const v = s; let k; pret = 0; s = null; if (v) try { v.close(); } catch {}
    try { k = s = new WebSocket((G.serveur || location.origin.replace(/^http/, 'ws')) + chemin); } catch { return plusTard(); }
    vu = performance.now(); k.onopen = () => k.send(salut());
    k.onmessage = e => { if (k !== s) return; vu = performance.now(); if (typeof e.data === 'string') lire(e.data); };
    k.onclose = e => { if (k !== s) return; s = null; if (e.code === 4001) L.fin('Cette partie est ouverte dans un autre onglet.'); else plusTard(); };
  }
  function plusTard() { if (fini) return; if (pret || !essais) cb.lien(false); pret = 0; clearTimeout(T); T = setTimeout(ouvrir, Math.min(5000, 250 * 2 ** essais++)); }
  // Au retour sur la page, la connexion a souvent été coupée sans prévenir : on en refait une sans attendre.
  const revenir = () => { if (!fini) { essais = 0; ouvrir(); } }, visible = () => { if (document.hidden) cachee = performance.now(); else if (performance.now() - cachee > 1500) revenir(); };
  const C = setInterval(() => { if (!s) return; if (performance.now() - vu > (pret ? 9000 : 20000)) { const v = s; s = null; try { v.close(); } catch {} plusTard(); } else if (pret) L.dire(battement()); }, 3000);
  addEventListener('online', revenir); addEventListener('pageshow', revenir); document.addEventListener('visibilitychange', visible);
  setTimeout(ouvrir); return L;
}
const objet = m => { try { return JSON.parse(m.slice(1)); } catch { return null; } };
// Partie à deux. cb : lien(oui) notre propre connexion, la(oui) présence de l'autre, vide() personne n'a encore ouvert ce code,
// recu(état), jeu(touches), adieu(), erreur(message)
G.salon = (code, hote, jeton, cb) => {
  let etat = null;
  const L = ligne('/api/salon', () => 'S' + JSON.stringify({ c: code, r: hote ? 'h' : 'i', j: jeton }), m => {
    const d = m.length > 1 ? objet(m) : null;
    if (m[0] === 'E') cb.recu(d); else if (m[0] === 'G') cb.jeu(d); else if (m[0] === 'C' && d) {
      if (d.t === 'ok') { L.accepte(); if (etat) L.dire('E' + etat); }
      else if (d.t === 'la' || d.t === 'parti') cb.la(d.t === 'la'); else if (d.t === 'vide') cb.vide();
      else if (d.t === 'plein') L.fin('Cette partie est déjà complète.'); else if (d.t === 'pris') L.fin('Ce code est déjà pris. Crée une nouvelle partie.'); else if (d.t === 'stop') L.fin('Trop de parties sont ouvertes en ce moment. Réessaie dans un instant.');
      else if (d.t === 'adieu') { L.couper(); cb.adieu(); }
    }
  }, cb, () => 'P');
  return { etat(e) { const t = JSON.stringify(e); if (t !== etat) { etat = t; L.dire('E' + t); } }, jeu(g) { L.dire('G' + JSON.stringify(g)); }, quitter() { L.dire('B'); L.couper(); } };
};

// Tournoi ou combat en équipes (js/arene.js). o : {mode, code, cree, seul, reprise, jeton, nom, ch, lv}. lv = niveau des bots. seul = tout se passe dans la page, avec des bots.
// cb : lien(oui), salon(état), combat(description), erreur(message)
const REFUS = { inconnu: 'Aucun salon ouvert avec ce code.', commence: 'Ce salon a déjà commencé.', plein: 'Ce salon est complet.', stop: 'Trop de parties sont ouvertes en ce moment. Réessaie dans un instant.', fini: 'Cette partie est terminée.', salut: 'Recharge la page pour avoir la dernière version du jeu.' };
G.multi = (o, cb) => {
  let C = null, ecart = 0, rtt = Infinity, L; const vus = new Set();
  const heure = () => Date.now() + ecart;
  const salut = () => 'J' + JSON.stringify({ v: G.VERSION, m: o.mode, c: o.code || undefined, cree: o.cree ? 1 : 0, rep: o.reprise ? 1 : 0, lv: o.lv, nom: o.nom, ch: o.ch, j: o.jeton, ...(C ? { id: C.id, a: C.S.avoir() } : {}) });
  const horloge = () => 'P' + Date.now();
  function lire(m) {
    const d = m[0] === 'P' ? null : objet(m), S = C?.S;
    if (m[0] === 'I' || m[0] === 'O' || m[0] === 'A') { if (!Array.isArray(d) || !S || d[0] !== C.id) return; if (m[0] === 'I') S.recoit(d[1], d[2], d[3]); else if (m[0] === 'O') S.repartir(d[1]); else S.devientBot(d[1], d[2]); }
    else if (m[0] === 'P') { const [a, b] = m.slice(1).split(',').map(Number), r = Date.now() - a; if (r <= rtt + 5) { rtt = r; ecart = b - (a + r / 2); } rtt += 2; }
    else if (m[0] === 'L') { if (!L.pret) { L.accepte(); for (let i = 0; i < 4; i++) setTimeout(() => L.dire(horloge()), i * 250); } o.reprise = 1; cb.salon(d); }
    else if (m[0] === 'G') { C = null; C = { id: d.id, S: cb.combat(d) }; }
    else if (m[0] === 'X') L.fin(REFUS[d?.t] || REFUS.stop);
  }
  if (o.seul) {
    // Le « serveur » tourne dans la page, au bout d'une fausse prise.
    const A = G.creerArenes({ avant: 4000, entre: 6000, seul: Infinity }), H = {}, prise = { readyState: 1, send(t) { setTimeout(() => prise.readyState === 1 && lire(t)); }, close() { prise.readyState = 3; }, addEventListener(t, f) { H[t] = f; } };
    A.brancher(prise); L = { pret: 0, dire(t) { if (prise.readyState === 1) H.message({ data: t }); }, accepte() { L.pret = 1; cb.lien(true); }, fin(t) { cb.erreur(t); }, couper() { prise.readyState = 3; } }; o.cree = 1; setTimeout(() => L.dire(salut()));
  } else L = ligne('/api/arene', salut, lire, cb, horloge);
  const dire = (l, v) => L.dire(l + JSON.stringify(v));
  return {
    heure, dire, get id() { return C?.id; },
    // À appeler à chaque image : envoie les nouvelles touches, puis le résultat quand il est certain.
    envoyer() { const S = C?.S; if (!S || !L.pret) return; const e = S.envoi(); if (e) dire('I', [C.id, ...e]); if (!S.spect && !vus.has(C.id) && S.fini()) { vus.add(C.id); dire('R', [C.id, cb.gagnant()]); } },
    quitter() { L.dire('B'); L.couper(); },
  };
};
}
