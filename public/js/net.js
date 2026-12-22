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

// --- Liaison. Les deux joueurs passent par le serveur du site (netlify/server), jamais directement de l'un à l'autre :
// certains réseaux bloquent les connexions directes. Si la connexion tombe ou si le téléphone met la page en veille,
// on se reconnecte tout seul avec le même jeton et la partie reprend là où elle en était.
const LETTRES = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', tirer = n => { const a = new Uint32Array(n); crypto.getRandomValues(a); return [...a].map(v => LETTRES[v % LETTRES.length]).join(''); };
G.nouveauCode = () => tirer(5); G.jeton = () => tirer(20);
G.lireCode = s => { const c = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return c.length === 5 ? c : null; };
// Dans Claude, la page ne peut pas joindre le serveur : le jeu en ligne se fait sur le site.
G.SITE = 'https://brawfafa.netlify.app'; G.dansClaude = () => typeof self !== 'undefined' && !!self.claude?.use;
// cb : lien(oui) notre propre connexion, la(oui) présence de l'autre, vide() personne n'a encore ouvert ce code,
// recu(état), jeu(touches), adieu(), erreur(message)
G.salon = (code, hote, jeton, cb) => {
  let s = null, fini = 0, etat = null, pret = 0, essais = 0, T = 0, vu = 0, cachee = 0;
  const dire = t => { if (s?.readyState === 1 && s.bufferedAmount < 60000) s.send(t); };
  const fin = t => { if (fini) return; couper(); cb.erreur(t); };
  function couper() { fini = 1; clearTimeout(T); clearInterval(C); removeEventListener('online', revenir); removeEventListener('pageshow', revenir); document.removeEventListener('visibilitychange', visible); const v = s; s = null; if (v) try { v.close(); } catch {} }
  function lire(m) {
    vu = performance.now(); if (typeof m !== 'string') return; let d = null; if (m.length > 1) try { d = JSON.parse(m.slice(1)); } catch { return; }
    if (m[0] === 'E') cb.recu(d); else if (m[0] === 'G') cb.jeu(d); else if (m[0] === 'C') {
      if (d.t === 'ok') { pret = 1; essais = 0; if (etat) dire('E' + etat); cb.lien(true); }
      else if (d.t === 'la' || d.t === 'parti') cb.la(d.t === 'la'); else if (d.t === 'vide') cb.vide();
      else if (d.t === 'plein') fin('Cette partie est déjà complète.'); else if (d.t === 'pris') fin('Ce code est déjà pris. Crée une nouvelle partie.'); else if (d.t === 'stop') fin('Trop de parties sont ouvertes en ce moment. Réessaie dans un instant.');
      else if (d.t === 'adieu') { couper(); cb.adieu(); }
    }
  }
  function ouvrir() {
    if (fini) return; clearTimeout(T); const v = s; let k; pret = 0; s = null; if (v) try { v.close(); } catch {}
    try { k = s = new WebSocket(G.serveur || location.origin.replace(/^http/, 'ws') + '/api/salon'); } catch { return plusTard(); }
    vu = performance.now(); k.onopen = () => k.send('S' + JSON.stringify({ c: code, r: hote ? 'h' : 'i', j: jeton }));
    k.onmessage = e => { if (k === s) lire(e.data); }; k.onclose = e => { if (k !== s) return; s = null; if (e.code === 4001) fin('Cette partie est ouverte dans un autre onglet.'); else plusTard(); };
  }
  function plusTard() { if (fini) return; if (pret || !essais) cb.lien(false); pret = 0; clearTimeout(T); T = setTimeout(ouvrir, Math.min(5000, 250 * 2 ** essais++)); }
  // Au retour sur la page, la connexion a souvent été coupée sans prévenir : on en refait une sans attendre.
  const revenir = () => { if (!fini) { essais = 0; ouvrir(); } }, visible = () => { if (document.hidden) cachee = performance.now(); else if (performance.now() - cachee > 1500) revenir(); };
  const C = setInterval(() => { if (!s) return; if (performance.now() - vu > (pret ? 9000 : 20000)) { const v = s; s = null; try { v.close(); } catch {} plusTard(); } else if (pret) dire('P'); }, 3000);
  addEventListener('online', revenir); addEventListener('pageshow', revenir); document.addEventListener('visibilitychange', visible);
  setTimeout(ouvrir);
  return { etat(e) { const t = JSON.stringify(e); if (t !== etat) { etat = t; if (pret) dire('E' + t); } }, jeu(g) { if (pret) dire('G' + JSON.stringify(g)); }, quitter() { if (pret) dire('B'); couper(); } };
};
}
