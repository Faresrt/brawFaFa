// Salons des parties privées. Le serveur ne connaît pas les règles du jeu : il fait passer les messages
// entre l'hôte et l'invité d'un même code, et garde une place à celui qui perd sa connexion un instant.
//
// Messages reçus, une lettre puis du texte :
//   S{c,r,j}  salut : code, rôle (h ou i), jeton propre à l'appareil
//   E…        état du joueur, gardé pour le donner à l'autre dès qu'il arrive
//   G…        touches du combat, transmises sans être gardées
//   P         battement de cœur, le serveur répond P
//   B         le joueur quitte la partie
// Messages envoyés : E, G et P, plus C{t} avec t = ok, la, parti, vide, plein, pris, stop, adieu.
export const REGLES = { taille: 8192, parSeconde: 150, salons: 500, reprise: 20_000, oubli: 10 * 60_000, salut: 10_000 };

export function creerSalons(regles = {}, maintenant = Date.now) {
  const R = { ...REGLES, ...regles }, salons = new Map();
  const dire = (s, t) => { if (s?.readyState === 1) try { s.send(t); } catch { /* la fermeture suivra */ } };
  const ordre = (s, t) => dire(s, 'C' + JSON.stringify({ t }));
  const fermer = (s, code, raison) => { try { s.close(code, raison); } catch { /* déjà fermé */ } };

  function menage() {
    const n = maintenant();
    for (const [c, salon] of salons) if (!['h', 'i'].some(r => salon[r] && (salon[r].s || n - salon[r].vu < R.oubli))) salons.delete(c);
  }

  function saluer(s, d) {
    if (!/^[A-Z0-9]{5}$/.test(d?.c) || !['h', 'i'].includes(d.r) || !/^[a-z0-9]{8,40}$/i.test(d.j)) return void fermer(s, 1008, 'salut');
    menage();
    let salon = salons.get(d.c);
    if (!salon) { if (salons.size >= R.salons) { ordre(s, 'stop'); return void fermer(s, 1013, 'complet'); } salons.set(d.c, salon = { c: d.c, h: null, i: null }); }
    const avant = salon[d.r];
    // Une place prise le reste, sauf si son joueur est absent depuis un moment (lien ouvert dans un autre navigateur, par exemple).
    if (avant && avant.j !== d.j && (avant.s || maintenant() - avant.vu < R.reprise)) { ordre(s, d.r === 'h' ? 'pris' : 'plein'); return void fermer(s, 1008, 'place prise'); }
    if (avant?.s) { const v = avant.s; avant.s = null; fermer(v, 4001, 'reprise'); }
    const place = salon[d.r] = { j: d.j, s, etat: avant?.j === d.j ? avant.etat : null, vu: maintenant() }, autre = salon[d.r === 'h' ? 'i' : 'h'];
    ordre(s, 'ok');
    if (autre?.etat) dire(s, autre.etat);
    ordre(autre?.s, 'la'); ordre(s, autre?.s ? 'la' : autre ? 'parti' : 'vide');
    return { salon, r: d.r, place };
  }

  function entrer(s) {
    let moi = null, compte = 0, depuis = 0;
    const autre = () => moi.salon[moi.r === 'h' ? 'i' : 'h'];
    const minuterie = setTimeout(() => { if (!moi) fermer(s, 1008, 'salut'); }, R.salut);
    s.addEventListener('message', e => {
      const m = e.data;
      if (typeof m !== 'string' || m.length > R.taille) return fermer(s, 1009, 'taille');
      const n = maintenant(); if (n - depuis > 1000) { depuis = n; compte = 0; }
      if (++compte > R.parSeconde) return fermer(s, 1008, 'débit');
      if (!moi) {
        if (m[0] !== 'S') return fermer(s, 1008, 'salut');
        let d; try { d = JSON.parse(m.slice(1)); } catch { d = null; }
        moi = saluer(s, d) || null; if (moi) clearTimeout(minuterie); return;
      }
      if (moi.place.s !== s) return;
      if (m === 'P') return dire(s, 'P');
      if (m[0] === 'E') { moi.place.etat = m; dire(autre()?.s, m); }
      else if (m[0] === 'G') dire(autre()?.s, m);
      else if (m === 'B') {
        ordre(autre()?.s, 'adieu'); moi.place.s = null; moi.salon[moi.r] = null; if (!autre()) salons.delete(moi.salon.c);
        fermer(s, 1000, 'au revoir');
      }
    });
    const partir = () => {
      clearTimeout(minuterie); if (!moi || moi.place.s !== s) return;
      moi.place.s = null; moi.place.vu = maintenant(); ordre(autre()?.s, 'parti');
    };
    s.addEventListener('close', partir); s.addEventListener('error', partir);
  }
  return { entrer, salons };
}
