// Jeu en ligne à deux. Trois parties : copie de l'état du combat, synchronisation (retour en arrière), liaison entre les joueurs.
{
// --- Copie et remise en place d'un combat. Les données fixes (combattants, attaques, arènes) restent partagées.
const FIXE = new Set(), fixer = o => { if (o && typeof o === 'object' && !FIXE.has(o)) { FIXE.add(o); Object.values(o).forEach(fixer); } };
fixer(G.chars); fixer(G.stages);
// Champs qui ne servent qu'à l'affichage : ils ne reviennent jamais en arrière.
const VUE = new Set(['el', 'vu', 'seen', 'ps', 'rb', 'dup', 'loin', 'land', 'win', 'nom', 'hum']), VUEW = new Set(['ev', 'F']);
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
  let h = 2166136261; const t = JSON.stringify([s.w.t, s.w.rs, s.w.colere, s.w.P.length, ...s.F.map(f => [f.x, f.y, f.vx, f.vy, f.dmg, f.st, f.t, f.stocks, f.ult, f.wi])]);
  for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return h | 0;
}
G.photo = photo; G.remettre = remettre; G.empreinte = empreinte;

// --- Commandes d'une image sur 16 bits
const B = ['jump', 'light', 'heavy', 'dodge', 'ult', 'swap'], cran = v => Math.max(0, Math.min(16, Math.round((+v || 0) * 8) + 8));
const coder = i => cran(i.x) | cran(i.y) << 5 | B.reduce((n, b, k) => n | (i[b] ? 1 << 10 + k : 0), 0);
const lire = n => { const i = { x: ((n & 31) - 8) / 8, y: ((n >> 5 & 31) - 8) / 8 }; B.forEach((b, k) => { i[b] = n >> 10 + k & 1; }); return i; };
const RIEN = coder(G.noInput());

// --- Synchronisation. Chacun joue tout de suite en supposant que l'adversaire garde ses touches,
// puis revient en arrière et rejoue si la supposition était fausse.
const DELAI = 2, MAX = 14, GARDE = 64, SUR = ['ko', 'geant', 'casse', 'nom'];
G.duo = (w, moi) => {
  const L = Array(DELAI).fill(RIEN), D = [], pris = [], photos = [], hash = {}; let n = 0, recu = -1, vu = -1, faux = Infinity, avance = 0, sienne = 0, saut = 0, hf = 0;
  let joues = [], attente = {};
  const S = { stop: 0, retours: 0, get n() { return n; }, get retard() { return n - 1 - recu; } };
  function image(fr, bis) {
    photos[fr % GARDE] = { fr, s: photo(w) };
    const d = fr <= recu ? D[fr] : D[recu] ?? RIEN; pris[fr] = d;
    const I = []; I[moi] = lire(L[fr]); I[1 - moi] = lire(d);
    w.ev = []; G.step(w, w.over ? [G.noInput(), G.noInput()] : I);
    attente[fr] = w.ev.filter(e => SUR.includes(e.k));
    const out = [];
    for (const e of w.ev) if (!SUR.includes(e.k)) {
      const c = e.k + (e.f?.i ?? '') + (e.by?.i ?? ''), q = bis && joues.find(q => q.c === c && !q.ok && Math.abs(q.fr - fr) < 7);
      if (q) q.ok = 1; else { out.push(e); joues.push({ c, fr, ok: bis }); }
    }
    return out;
  }
  // Avance d'une image. Renvoie 0 s'il faut attendre l'adversaire.
  S.tick = inp => {
    const out = [];
    if (faux < n) {
      S.retours++; remettre(w, photos[faux % GARDE].s); for (const q of joues) q.ok = q.fr < faux ? 1 : 0;
      const a = faux; faux = Infinity; for (let fr = a; fr < n; fr++) out.push(...image(fr, 1));
    }
    let ok = 0;
    if (n - recu <= MAX && !(--saut < 0 && (avance - sienne) / 2 > 1.5 && (saut = 9))) { L[n + DELAI] ??= coder(inp); out.push(...image(n, 0)); n++; ok = 1; }
    joues = joues.filter(q => q.fr > n - 24);
    for (const fr in attente) if (fr <= recu) { out.push(...attente[fr]); delete attente[fr]; }
    // Toutes les secondes, on compare l'état des deux côtés.
    while (hf + 60 < n && hf + 60 <= recu + 1 && faux >= n) { hf += 60; const p = photos[hf % GARDE]; if (p?.fr === hf) hash[hf] = empreinte(p.s); }
    w.ev = out; return ok;
  };
  S.envoi = () => ({ f: vu + 1, i: L.slice(vu + 1, vu + 121), a: recu, n, v: Math.round(avance), h: [hf, hash[hf] ?? 0] });
  S.recoit = g => {
    if (!g || !Array.isArray(g.i) || !Number.isInteger(g.f) || !Number.isInteger(g.n)) return;
    g.i.slice(0, 200).forEach((v, j) => { const fr = g.f + j; if (fr !== recu + 1 || !Number.isInteger(v)) return; D[fr] = v & 65535; recu = fr; if (fr < n && pris[fr] !== D[fr]) faux = Math.min(faux, fr); });
    if (Number.isInteger(g.a)) vu = Math.max(vu, Math.min(g.a, L.length - 1));
    avance += (n - g.n - avance) * .1; sienne += ((+g.v || 0) - sienne) * .1;
    const [f, h] = Array.isArray(g.h) ? g.h : []; if (f && h && hash[f] !== undefined && hash[f] !== h) S.stop = 1;
  };
  return S;
};

// --- Liaison. Chaque joueur envoie sans cesse son état complet : un message perdu est rattrapé par le suivant.
// Dans Claude, on passe par le salon de la page. Ailleurs, les deux navigateurs se parlent directement (WebRTC, bibliothèque PeerJS).
const LETTRES = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
G.nouveauCode = () => { const a = new Uint32Array(5); crypto.getRandomValues(a); return [...a].map(v => LETTRES[v % LETTRES.length]).join(''); };
G.lireCode = s => { const c = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return c.length === 5 ? c : null; };
G.dansClaude = () => typeof self !== 'undefined' && !!self.claude?.use;
const delai = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms, 'tard'))]);
// cb : ouvert(), recu(état), perdu(), erreur(message)
G.salon = (code, hote, cb) => (G.dansClaude() ? parClaude : parPair)(code, hote, cb);

function parClaude(code, hote, cb) {
  let r = null, fini = 0, etat = {}, lui = null, T = 0;
  const pub = e => { etat = e; r?.presence({ s: { ...e, hote: hote ? 1 : 0, avec: hote ? lui : null } }).catch(() => {}); };
  (async () => {
    const room = await delai(self.claude.use('room'), 15000);
    if (fini) return; if (!room || room === 'tard') return cb.erreur('Le jeu en ligne n’est pas disponible ici. Il faut être connecté à Claude et avoir été invité sur cette page.');
    try { r = await room.join('partie-' + code.toLowerCase()); } catch { if (!fini) cb.erreur('Impossible de rejoindre le salon. Réessaie dans un instant.'); return; }
    if (fini) return r.leave().catch(() => {});
    r.onPeers(({ peers }) => {
      if (fini) return; const mon = peers.find(p => p.sameTab)?.peer, autres = peers.filter(p => !p.sameTab && p.kind === 'viewer' && p.presence.s && !!p.presence.s.hote !== hote);
      if (!lui) { const p = autres[0]; if (!p) return; if (!hote) { if (!p.presence.s.avec) return; if (p.presence.s.avec !== mon) return fini = 1, r.leave().catch(() => {}), cb.erreur('Cette partie est déjà complète.'); } lui = p.peer; clearTimeout(T); pub(etat); }
      const p = autres.find(p => p.peer === lui); if (p) cb.recu(p.presence.s); else if (!peers.some(p => p.peer === lui)) { fini = 1; cb.perdu(); }
    }, () => { if (!fini) { fini = 1; cb.erreur('La connexion au salon a été coupée.'); } });
    pub(etat); cb.ouvert(); if (!hote) T = setTimeout(() => { if (!lui && !fini) { fini = 1; r.leave().catch(() => {}); cb.erreur('Aucune partie ouverte avec ce code.'); } }, 9000);
  })();
  return { pub, quitter() { fini = 1; clearTimeout(T); r?.leave().catch(() => {}); } };
}

let charge = null;
const peerjs = () => charge ||= new Promise((ok, non) => { const s = document.createElement('script'); s.src = 'vendor/peerjs.min.js'; s.onload = ok; s.onerror = () => { charge = null; non(); }; document.head.append(s); });
function parPair(code, hote, cb) {
  let P = null, c = null, fini = 0, etat = null, T = 0;
  const id = k => 'brawfafa-' + k.toLowerCase(), pub = e => { etat = e; if (c?.open && (c.dataChannel?.bufferedAmount || 0) < 60000) try { c.send(e); } catch {} };
  const echec = t => { if (fini) return; fini = 1; clearTimeout(T); P?.destroy(); cb.erreur(t); };
  const lier = k => { c = k; k.on('open', () => { clearTimeout(T); if (etat) pub(etat); }); k.on('data', d => { if (fini || k !== c || !d || typeof d !== 'object') return; if (d.plein) return echec('Cette partie est déjà complète.'); cb.recu(d); }); k.on('close', () => { if (!fini && k === c) { fini = 1; P.destroy(); cb.perdu(); } }); };
  peerjs().then(() => {
    if (fini) return; P = new Peer(hote ? id(code) : undefined, { debug: 0, ...G.serveur });
    P.on('open', () => { if (fini) return; if (hote) return cb.ouvert(); if (c) return; lier(P.connect(id(code), { serialization: 'json', reliable: false })); T = setTimeout(() => echec('La connexion entre vos deux appareils n’a pas pu se faire. Certains réseaux la bloquent : essaie en wifi, ou en partage de connexion.'), 20000); });
    P.on('connection', k => { if (c) { k.on('open', () => { k.send({ plein: 1 }); setTimeout(() => k.close(), 800); }); } else lier(k); });
    P.on('disconnected', () => { if (!fini && !P.destroyed) setTimeout(() => { if (!fini && !P.destroyed && P.disconnected) P.reconnect(); }, 1500); });
    P.on('error', e => { if (e.type === 'peer-unavailable') echec('Aucune partie ouverte avec ce code.'); else if (e.type === 'unavailable-id') echec('Ce code est déjà pris. Crée une nouvelle partie.'); else if (!c?.open) echec('Le serveur de mise en relation ne répond pas. Vérifie ta connexion et réessaie.'); });
  }, () => echec('Le module en ligne n’a pas pu se charger.'));
  return { pub, quitter() { fini = 1; clearTimeout(T); setTimeout(() => P?.destroy(), 300); } };
}
}
