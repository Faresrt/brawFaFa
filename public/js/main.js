// Écrans, boucle de jeu, caméra et effets.
{
const $ = i => document.getElementById(i), app = $('app'), view = $('view'), cv = $('cv'), ctx = cv.getContext('2d'), fd = $('fond'), fctx = fd.getContext('2d', { alpha: false });
const R = Math.random, { clamp, lerp, chars, stages } = G, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SLOT = ['#ff3d6e', '#2aa8ff', '#ffb800', '#31c46c'], LV = ['Facile', 'Normal', 'Difficile', 'Extrême', 'Hardcore'];
// En équipes, chaque camp a ses teintes : bleu ou rouge.
const EQUIPE = [['#2aa8ff', '#6fd3ff', '#2f6bf0'], ['#ff3d6e', '#ff8f5a', '#d6245a']], teint = f => w?.eq > 1 ? EQUIPE[f.team][f.i % w.eq] : SLOT[f.i];
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('fracas.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('fracas.' + k, JSON.stringify(v)); } catch {} } };
const cfg = { mode: 'duel', ch: [0, -1], stage: 0, lv: 1, eq: 2, format: '1v1', duo: '1c1', snd: { s: 1, m: 1 }, ...store.get('cfg', {}) };
const save = () => store.set('cfg', { ch: cfg.ch, stage: cfg.stage, lv: cfg.lv, format: cfg.format, duo: cfg.duo, snd: cfg.snd });
G.now = 0; G.sound(cfg.snd);
const VERSION = G.VERSION; let net = null, grp = null; // partie à deux en ligne, ou salon à plusieurs
let w = null, screen = 'title', paused = 0, intro = 0, acc = 0, last = 0, cam = { x: 0, y: -120, z: .6 }, shake = 0, flash = 0, fx = [], serie = null, slow = 0, ended = 0, tipT = 0;

// --- Taille du canevas
let annonce = null, vw = 1, vh = 1, dpr = 1, cap = 2, caps = {}, lent = 0, fdpr = 1, image = 0;
const fit = (c, el = c, max = cap) => { const r = el.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, max), W = Math.max(1, Math.round(r.width * d)), H = Math.max(1, Math.round(r.height * d)); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } return d; };
let ins = { t: 0, r: 0, b: 0, l: 0 };
const size = () => { const s = getComputedStyle($('probe')); ins = { t: parseFloat(s.paddingTop) || 0, r: parseFloat(s.paddingRight) || 0, b: parseFloat(s.paddingBottom) || 0, l: parseFloat(s.paddingLeft) || 0 }; dpr = fit(cv, view); vw = cv.width; vh = cv.height; fdpr = fit(fd, view, Math.min(cap, 1.25)); image = 0; };
const ro = new ResizeObserver(size); ro.observe(view); size();

// --- Portraits et combattants de démonstration
const mock = (ch, o) => ({ ch, k: ch.arme, i: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, gr: 1, st: 'free', t: 0, a: null, inv: 0, charge: 0, dmg: 0, stun: 0, ...o });
function portrait(c, ch) {
  const x = c.getContext('2d'), n = c.width; x.fillStyle = ch.col; x.fillRect(0, 0, n, n); x.fillStyle = 'rgba(255,255,255,.28)'; x.beginPath(); x.arc(n * .5, n * .5, n * .4, 0, 7); x.fill();
  x.save(); x.translate(n * .47, n * 1.32); x.scale(n / 74, n / 74); G.fighter(x, mock(ch), { snap: 1, s: 1 / ch.taille }); x.restore();
}
const faces = chars.map(ch => { const c = document.createElement('canvas'); c.width = c.height = 144; portrait(c, ch); return c; });
const faceTag = i => { const c = document.createElement('canvas'); c.width = c.height = 144; c.getContext('2d').drawImage(faces[i], 0, 0); return c; };
function demo(f, list, gap = 80) {
  if (f.st === 'free') { if (++f.t > (f.wait ?? gap)) { f.n = ((f.n ?? -1) + 1) % list.length; f.a = f.k.m[f.force || list[f.n]]; f.force = 0; f.st = 'attack'; f.t = 0; f.wait = gap; } }
  else if (++f.t > f.a.su + Math.min(f.a.ac, 40) + f.a.re) { f.st = 'free'; f.a = null; f.t = 0; }
}

// --- Navigation
const show = s => { screen = app.dataset.screen = s; G.fighting = s === 'fight'; if (s !== 'fight') G.geantEveil = 0; if (s !== 'fight') { $('big').textContent = ''; $('tip').textContent = ''; } };
const modal = html => { app.classList.toggle('modal', !!html); $('card').className = ''; $('card').innerHTML = html || ''; $('modal').scrollTop = 0; $('card').querySelector('button.main')?.focus({ preventScroll: true }); };
addEventListener('click', e => { if (e.target.closest('button')) G.sfx('ui'); });
addEventListener('pointerdown', () => { try { window.focus(); } catch {} });

// Six combattants à l'accueil : trois devant, trois sur des rochers derrière
const poster = [[7, -148, -118, 1, 150], [15, 14, -168, 1, 60], [6, 158, -112, -1, 260], [9, -104, 0, 1, 110], [2, 124, 0, -1, 200], [0, 8, 6, 1, 30]].map(([k, x, y, face, wait], i) => mock(chars[k], { x, y, face, wait, i, fond: i < 3 }));
[...document.querySelector('nav').children].forEach((b, i) => b.style.setProperty('--i', i));
document.querySelector('nav').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const m = b.dataset.mode; if (m) FEUILLES[m](); else if ('help' in b.dataset) help();
};
const arrow = d => `<svg viewBox="0 0 24 24"><path d="${d === 'u' ? 'M13 2L5 14h6l-1 8 9-13h-7z' : d === 'n' ? 'M12 9a3 3 0 1 0 .01 0' : d === 's' ? 'M3 12h17M14 5l7 7-7 7' : 'M12 3v17M5 14l7 7 7-7'}"/></svg>`;
let slot = 0, step = 1, mv = 'c0'; const pvf = mock(chars[0]);
const jouer = m => { modal(''); cfg.mode = m; openSelect(); };
function openSelect() { slot = 0; step = 1; show('select'); drawSelect(); }
const second = () => cfg.mode === 'duel' || cfg.mode === 'deux' || cfg.mode === 'train', two = () => cfg.mode === 'deux';
function seg(el, names, cur, cb) { el.innerHTML = names.map((n, i) => `<button aria-pressed="${i === cur}">${n}</button>`).join(''); [...el.children].forEach((b, i) => b.onclick = () => cb(i)); }
const ros = $('roster');
chars.forEach((ch, i) => { const b = document.createElement('button'); b.style.setProperty('--c', ch.col); b.setAttribute('aria-label', ch.nom); b.append(faceTag(i)); b.onclick = () => { cfg.ch[slot] = i; save(); drawSelect(); }; ros.append(b); });
{ const b = document.createElement('button'); b.textContent = '?'; b.style.setProperty('--c', '#fff6e3'); b.setAttribute('aria-label', 'Adversaire au hasard'); b.onclick = () => { cfg.ch[1] = -1; save(); drawSelect(); }; ros.append(b); }
stages.forEach((s, i) => { const b = document.createElement('button'), c = document.createElement('canvas'), n = document.createElement('span'); c.width = 600; c.height = 340; n.textContent = s.nom; b.append(c, n); b.onclick = () => { cfg.stage = i; save(); drawSelect(); }; $('arenas').append(b); });
let thumbs = 0;
function thumbNext() { if (thumbs < stages.length && screen === 'select' && step === 2) { G.thumb($('arenas').children[thumbs].firstChild, stages[thumbs]); thumbs++; requestAnimationFrame(thumbNext); } }
function drawSelect() {
  const serial = cfg.mode === 'serie', multi = cfg.mode === 'multi', last = step === 2 || serial || multi; $('select').dataset.step = step; G.arene = stages[cfg.stage].id;
  if (two() && cfg.ch[1] < 0) cfg.ch[1] = (cfg.ch[0] + 1) % chars.length;
  const i = cfg.ch[slot], ch = chars[i];
  $('go').textContent = net ? step === 2 || !net.hote ? 'Prêt' : 'Suivant' : multi ? 'Entrer' : last ? 'Combattre' : 'Suivant'; $('select').querySelector('h2').textContent = step === 2 ? 'Choisis l’arène' : { duel: '1 vs 1', serie: 'Série', melee: 'Mêlée à 4', equipe: cfg.eq + ' vs ' + cfg.eq, deux: 'Deux joueurs', train: 'Entraînement', net: net && 'Partie ' + net.code, multi: multi && (vise.code ? 'Salon ' + vise.code : NOMM[vise.mode]) }[cfg.mode];
  $('slots').innerHTML = '';
  if (second()) seg($('slots'), two() ? ['Joueur 1', 'Joueur 2'] : ['Toi', cfg.mode === 'train' ? 'Mannequin' : 'Adversaire'], slot, k => { slot = k; drawSelect(); });
  if (step === 2) { [...$('arenas').children].forEach((b, k) => b.setAttribute('aria-pressed', k === cfg.stage)); requestAnimationFrame(thumbNext); return; }
  [...ros.children].forEach((b, k) => b.setAttribute('aria-pressed', k === (i < 0 ? chars.length : i))); ros.classList.toggle('hasard', slot === 1 && !two());
  if (!ch) { pvU = null; $('pvstats').innerHTML = ''; $('pvname').innerHTML = '<h3>Au hasard</h3>'; $('info').innerHTML = '<p id="desc">L’adversaire sera tiré au sort à chaque combat. Touche un visage pour en choisir un.</p>'; return; }
  if (pvU && pvU.F[0].ch !== ch) pvU = null;
  const kit = ch.arme, M = kit.m;
  if (pvf.ch !== ch) { pvU = null; Object.assign(pvf, mock(ch), { rb: null, wait: 30, n: 0, suite: null }); mv = 'c0'; }
  $('pvname').innerHTML = `<h3>${ch.nom}</h3><p>${kit.nom}</p>`;
  $('pvstats').innerHTML = Object.entries(G.stats(ch)).map(([k, v], i) => `<div style="--c:${['#ff6f62', '#ffd23f', '#5fe0c8', '#b79bff'][i]}" aria-label="${k} ${v} sur 10">${dessin(STATS[i])}<span>${k}</span><b>${v}</b><u>${Array.from({ length: 10 }, (_, q) => `<i class="${q < v ? 'on' : ''}"></i>`).join('')}</u></div>`).join('');
  $('info').innerHTML = `<p id="atout"><b>${ch.style}.</b> ${ch.atout}</p><div class="stats">${Object.entries(G.stats(ch)).map(([k, v]) => `<div>${k}<i style="--v:${v * 10}%"></i></div>`).join('')}</div>
  <div class="onglets seg">${['Combos', 'Coups chargés'].map((n, k) => `<button data-o="${k}" aria-pressed="${k === onglet}">${n}</button>`).join('')}</div><div class="volet" data-o="${onglet}">
  <div class="liste">${kit.combos.map((c, k) => `<button data-k="c${k}" aria-pressed="${mv === 'c' + k}"><b>${c.nom}</b>${notes(c.seq)}</button>`).join('')}</div>
  <div class="moves">${[['ult', 'u'], ['nS', 'n'], ['sS', 's'], ['dS', 'd']].map(([k, d]) => `<button data-k="${k}" aria-pressed="${k === mv}">${arrow(d)}<span><b>${(M[k] || ch.ult).nom}</b>${(M[k] || ch.ult).txt}</span></button>`).join('')}</div></div>`;
}
let onglet = 0;
const dessin = d => `<svg viewBox="0 0 24 24">${d}</svg>`, STATS = ['<path d="M4 20L19 5M14 4h6v6M5 14l5 5"/>', '<path d="M13 2L5 14h6l-1 8 9-13h-7z"/>', '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>', '<path d="M2 12h20M6 8l-4 4 4 4M18 8l4 4-4 4"/>'];
$('info').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; if (b.dataset.o) { onglet = +b.dataset.o; return drawSelect(); }
  const y = $('info').scrollTop; mv = b.dataset.k; drawSelect(); $('info').scrollTop = y; if (mv === 'ult') return ultDemo();
  // Un combo touché dans la liste est rejoué en entier dans l'aperçu.
  pvU = null; const c = mv[0] === 'c' && pvf.k.combos[+mv[1]]; Object.assign(pvf, { st: 'free', a: null, t: 0, wait: 2, y: 0, suite: c ? [...c.seq] : [mv] });
};
$('back').onclick = () => { if (step === 2) { step = 1; drawSelect(); } else if (net) versAccueil(quitterNet); else show('title'); };
$('go').onclick = () => { if (cfg.mode === 'multi') return entrerMulti(vise); if (net && (step === 2 || !net.hote)) return pret(); if (step === 1 && cfg.mode !== 'serie') { step = 2; drawSelect(); return; } serie = cfg.mode === 'serie' ? { n: 0, foes: chars.map((_, i) => i).filter(i => i !== cfg.ch[0]).sort(() => R() - .5) } : null; begin(); };
// Démonstration de l'ultime dans l'aperçu : un vrai mini-combat contre un mannequin.
let pvU = null;
function ultDemo() { pvU = G.world(stages[cfg.stage], [{ ch: pvf.ch }, { ch: chars[(chars.indexOf(pvf.ch) + 3) % chars.length] }], { train: 1 }); pvU.F[0].x = -150; pvU.F[1].x = 60; pvU.F[0].ult = 100; pvU.n = 0; }

// --- Mise en place d'un combat
const moi = () => w.F[grp ? Math.max(0, grp.g.moi) : net ? net.i : 0];
const rand = not => { let k; do k = R() * chars.length | 0; while (not.includes(k)); return k; };
function begin(en) {
  modal(''); app.classList.remove('cine'); hud.c = false; const me = cfg.ch[0], J = [{ ch: chars[me], hum: 1, nom: cfg.mode === 'deux' ? 'J1' : 'Toi' }], bot = (k, lv, o) => ({ ch: chars[k], ai: { lv }, nom: 'Ordi', ...o });
  let st = stages[cfg.stage];
  if (en?.J) { st = stages[en.st]; J.length = 0; en.J.forEach((j, i) => J.push({ ch: chars[j.ch], team: i / en.eq | 0, stocks: en.vies, ai: j.bot ? { lv: en.lv } : null, nom: i === en.moi ? 'Toi' : j.nom, hum: i === en.moi ? 1 : 0, ami: !j.bot && i !== en.moi })); }
  else if (en) { st = stages[en.st]; J.length = 0; en.c.forEach((k, i) => J.push({ ch: chars[k], nom: i === net.i ? 'Toi' : 'Adversaire', hum: i === net.i ? 1 : 0 })); }
  else if (cfg.mode === 'duel') J.push(bot(cfg.ch[1] < 0 ? rand([me]) : cfg.ch[1], cfg.lv));
  else if (cfg.mode === 'deux') J.push({ ch: chars[cfg.ch[1]], hum: 1, nom: 'J2' });
  else if (cfg.mode === 'train') J.push({ ch: chars[cfg.ch[1] < 0 ? rand([me]) : cfg.ch[1]], nom: 'Mannequin' });
  else if (cfg.mode === 'equipe') { const n = cfg.eq, u = [me]; J[0].team = 0; for (let i = 1; i < n * 2; i++) { const k = rand(u); u.push(k); J.push(bot(k, cfg.lv, { team: i / n | 0, nom: i < n ? 'Allié' : 'Ordi' })); } }
  else if (cfg.mode === 'melee') { const u = [me]; for (let i = 0; i < 3; i++) { const k = rand(u); u.push(k); J.push(bot(k, cfg.lv)); } }
  else {
    const n = serie.n, lv = clamp(cfg.lv - 1 + (n > 1 ? 1 : 0) + (n > 3 && cfg.lv ? 1 : 0), 0, 4); st = stages[(n + (serie.dep ??= R() * stages.length | 0)) % stages.length];
    J.push(bot(serie.foes[n], lv, { stocks: n === 4 ? 2 : 3, team: 1 })); if (n === 4) J.push(bot(serie.foes[0], lv, { stocks: 2, team: 1 }));
  }
  G.arene = st.id; w = G.world(st, J, en?.J ? { rs: en.rs, limit: en.limite * 60, eq: en.eq } : en ? { rs: en.rs } : cfg.mode === 'train' ? { train: 1 } : cfg.mode === 'equipe' ? { eq: cfg.eq } : {}); G.scenery(st);
  w.F.forEach((f, i) => { f.dup = w.F.slice(0, i).some(o => o.ch === f.ch); });
  annonce = null; fx = []; intro = en?.J ? 0 : cfg.mode === 'train' ? 1 : 150; paused = ended = slow = 0; shake = flash = 0; cam = { x: 0, y: -150, z: vw / 1700 }; G.resetPad(); show('fight'); cap = caps[w.F.length] ||= app.classList.contains('touch') && w.F.length > 2 ? w.F.length > 4 ? 1.25 : 1.5 : 2; lent = 0; size();
  $('hud').className = J.length > 4 ? 'four six' : J.length > 2 ? 'four' : ''; $('coach').textContent = '';
  $('hud').innerHTML = w.F.map((f, i) => `<div class="pl" style="--c:${teint(f)}"><strong></strong><span></span><u></u></div>`).join('');
  const gb = document.createElement('div'); gb.className = 'geant'; gb.innerHTML = '<span></span><u></u>'; const el = [...$('hud').children]; el[(el.length >> 1) - 1].after(gb); hud.g = gb; hud.s = '';
  w.F.forEach((f, i) => { f.el = el[i]; f.el.prepend(faceTag(chars.indexOf(f.ch))); f.seen = ''; });
  if (w.train) { tipT = 0; $('tip').textContent = ''; } else if (en?.moi < 0) $('tip').textContent = ''; else { $('tip').textContent = app.classList.contains('touch') ? R() < .5 ? 'Garde Esquive appuyé pour attraper' : 'Garde Attaque appuyé pour charger un gros coup' : cfg.mode === 'deux' ? 'J1 : ZQSD (WASD) + F, G, H, R · J2 : flèches + K, L, M, O' : 'Flèches ou ZQSD · Attaque J · Attraper K · Esquive L · Ultime I. Garde Attaque appuyé pour charger un gros coup.'; tipT = 330; }
}
const offY = () => (vh > vw ? ins.t * .5 : 0) * dpr;
// Écriture d'un combo sous forme de touches
const FL = { r: 'M3 12h17M13 5l7 7-7 7', u: 'M12 21V4M5 11l7-7 7 7', d: 'M12 3v17M5 13l7 7 7-7' }, fleche = d => `<svg viewBox="0 0 24 24" aria-label="${{ r: 'avant', u: 'haut', d: 'bas' }[d]}"><path d="${FL[d]}"/></svg>`;
const TOUCHES = { dash: ['Esquive', 'Attaque'], rec: [fleche('u') + 'Attaque'], td: ['Attraper', fleche('d')], tu: ['Attraper', fleche('u')], gp: [fleche('d') + 'Attaque'], dH: ['Attaque'], nH: ['Attaque'] };
const AIR = ['nA', 'nA2', 'sA', 'dA', 'gp'], touches = k => TOUCHES[k] || [{ n: '', s: fleche('r'), d: fleche('d') }[k[0]] + 'Attaque'];
const etapes = seq => seq.map((k, i) => (AIR.includes(k) && !AIR.includes(seq[i - 1]) && seq[i - 1] !== 'tu' ? ['Saut'] : []).concat(touches(k)));
// Dans l'entraînement, une touche par coup (n = coups déjà réussis). Dans les listes, les répétitions sont regroupées : Attaque ×3.
const notes = (seq, n) => { const G2 = []; if (n === undefined) for (const t of etapes(seq).flat()) { const g = G2.at(-1); if (g?.t === t) g.n++; else G2.push({ t, n: 1 }); }
  return `<span class="seq">${n === undefined ? G2.map(g => `<kbd>${g.t}${g.n > 1 ? ` <b>×${g.n}</b>` : ''}</kbd>`).join('') : etapes(seq).map((T, i) => T.map(t => `<kbd class="${i < n ? 'ok' : ''}">${t}</kbd>`).join('')).join('')}</span>`; };
function coach() {
  const f = w.F[0], L = f.k.combos; if (w.vu > 0) { w.vu--; if ($('coach').dataset.k !== 'ok') { $('coach').dataset.k = 'ok'; $('coach').innerHTML = '<b>Réussi !</b>'; } return; }
  const c = L.find(c => !w.fait?.[c.nom]); if (!c) { if ($('coach').dataset.k !== 'fin') { $('coach').dataset.k = 'fin'; $('coach').innerHTML = `<b>Les ${L.length} combos de ${f.ch.nom} sont réussis</b>Essaie maintenant son ultime : ${f.ch.ult.nom}`; } return; }
  let n = 0; if (w.F[1].stun > 0 || w.F[1].comboT > 0) for (let i = 1; i <= c.seq.length; i++) if (f.hist.slice(-i).join() === c.seq.slice(0, i).join()) n = i;
  const k = c.nom + n; if ($('coach').dataset.k !== k) { $('coach').dataset.k = k; $('coach').innerHTML = `<b>Combo ${L.indexOf(c) + 1} sur ${L.length} : ${c.nom}</b>${notes(c.seq, n)}`; }
}
const col = d => { const S = [[0, [255, 255, 255]], [45, [255, 224, 90]], [90, [255, 138, 40]], [140, [255, 58, 58]], [220, [150, 20, 60]]]; let i = 0; while (i < 3 && d > S[i + 1][0]) i++; const t = clamp((d - S[i][0]) / (S[i + 1][0] - S[i][0]), 0, 1); return `rgb(${S[i][1].map((v, k) => lerp(v, S[i + 1][1][k], t) | 0)})`; };
function hud() {
  const hw = $('hud').offsetWidth; if (hw !== hud.w) { hud.w = hw; $('view').style.setProperty('--hw', hw / 2 + 'px'); }
  G.geantEveil = !!w.G; { const s = Math.max(0, Math.ceil((w.limit - w.t) / 60)), t = (w.G ? 'Réveil !' : G.geants[w.stage.id]) + (w.train ? '' : ` ${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`), g = w.G ? 1 : w.colere / 100; if (t + g !== hud.s) { hud.s = t + g; hud.g.firstChild.textContent = t; hud.g.style.setProperty('--g', g); hud.g.classList.toggle('eveil', !!w.G); } }
  for (const f of w.F) {
    const u = Math.round(f.ult); if (u !== f.vu) { f.vu = u; f.el.style.setProperty('--u', u / 100); f.el.classList.toggle('plein', u >= 100); if (f === moi()) { const b = $('btns').querySelector('[data-b=ult]'); b.style.setProperty('--u', u / 100); b.classList.toggle('plein', u >= 100); if (u >= 100 && !w.train) G.sfx('pret'); } }
    const k = Math.round(f.dmg) + '|' + f.stocks; if (k === f.seen) continue;
    const up = +f.seen.split('|')[0] < f.dmg; f.seen = k; const s = f.el.querySelector('strong'); s.textContent = f.stocks > 0 ? Math.round(f.dmg) + '\u00a0%' : 'K.O.'; s.style.color = col(f.dmg);
    f.el.querySelector('span').innerHTML = `${ech(f.nom)}${w.train ? '' : [0, 1, 2].map(i => `<i class="${i < f.stocks ? '' : 'off'}"></i>`).join('')}`; f.el.classList.toggle('out', f.stocks <= 0);
    if (up) { f.el.classList.remove('hurt'); void f.el.offsetWidth; f.el.classList.add('hurt'); }
  }
}
const big = t => { const b = $('big'); if (b.textContent === t) return; b.textContent = t; b.classList.remove('pop'); void b.offsetWidth; if (t) b.classList.add('pop'); };

// --- Effets
const add = o => { if (fx.length < (w?.F.length > 2 ? 110 : 200)) fx.push({ t: 0, life: 20, vx: 0, vy: 0, g: 0, ...o }); };
const puffs = (x, y, n, c, s = 1) => { for (let i = 0; i < n; i++) add({ k: 'puff', x: x + (R() - .5) * 30 * s, y: y + (R() - .5) * 10, vx: (R() - .5) * 6 * s, vy: -R() * 2, r: (7 + R() * 9) * s, c, life: 16 + R() * 12 }); };
const boom = (x, y, r) => { add({ k: 'ball', x, y, r, life: 20 }); add({ k: 'ring', x, y, r: r * 1.5, c: '#fff', life: 16 }); puffs(x, y, 10, '#5b4a5e', 1.8); shake = Math.max(shake, 12); G.sfx('boom'); };
function events() {
  for (const e of w.ev) {
    if (e.k === 'hit') {
      const p = clamp(e.v / 26, .15, 1.2), c = e.by.ch.fx; G.sfx('hit', e.v); shake = Math.max(shake, e.v * .5);
      add({ k: 'star', x: e.x, y: e.y, r: 34 + p * 62, c, a: R() * 6, life: 9 + p * 6 });
      for (let i = 0; i < 5 + p * 10; i++) { const a = -e.ang + (R() - .5) * 1.5, v = (5 + R() * 13) * (.5 + p); add({ k: 'spark', x: e.x, y: e.y, vx: Math.cos(a) * v * e.dir, vy: Math.sin(a) * v, c: i % 3 ? c : '#fff', r: 3 + p * 3, life: 11 + R() * 10 }); }
      if (e.v > 17) add({ k: 'ring', x: e.x, y: e.y, r: 90 + e.v * 3, c: '#fff', life: 16 });
      if (e.combo > 2 && !fx.some(q => q.nom && q.by === e.by)) { const o = fx.find(q => q.k === 'txt' && q.by === e.by); const s = e.combo + ' coups'; if (o) { o.s = s; o.t = 0; } else add({ k: 'txt', by: e.by, s, life: 55, c: teint(e.by) }); }
      if (e.f.hum || e.by.hum) try { if (e.v > 15) navigator.vibrate?.(24); } catch {}
    } else if (e.k === 'nom') { fx = fx.filter(q => q.k !== 'txt' || q.by !== e.by); add({ k: 'txt', by: e.by, s: e.c.nom + ' !', life: 75, c: '#fff', nom: 1 }); add({ k: 'ring', x: e.f.x, y: e.f.y - 44, r: 150, c: e.by.ch.fx, life: 18 }); G.sfx('nom'); if (w.train && e.by.hum) { w.fait = { ...w.fait, [e.c.nom]: 1 }; w.vu = 90; } }
    else if (e.k === 'casse') { G.sfx('casse'); shake = Math.max(shake, 15); add({ k: 'bloc', s: e.s, x0: e.x, dx: (R() - .5) * 2, a: (R() - .5) * .03, life: 58 }); puffs(e.x, e.y, 12, '#fff', 2); for (let i = 0; i < 12; i++) add({ k: 'spark', x: e.x + (R() - .5) * e.l, y: e.y, vx: (R() - .5) * 14, vy: -6 - R() * 12, c: '#fff1d6', r: 8, life: 22 }); }
    else if (e.k === 'fissure') { G.sfx('fissure'); puffs(e.x, e.y, 4, '#fff1d6'); }
    else if (e.k === 'geant') { G.sfx('geant'); shake = 18; annonce = { t: 0, nom: G.geants[e.id], pour: e.f, c: teint(e.f) }; }
    else if (e.k === 'frappe') { shake = 22; G.sfx('boom'); puffs(e.x, 0, 16, '#fff', 2.6); add({ k: 'ring', x: e.x, y: -6, r: e.r * 2, sq: .3, c: '#fff', life: 18 }); }
    else if (e.k === 'ult') { G.sfx('ult'); flash = .8; shake = 8; }
    else if (e.k === 'foudre') { flash = 1.6; shake = 34; G.sfx('ko'); } else if (e.k === 'zap') { G.sfx('zap'); shake = 6; } else if (e.k === 'taille') { G.sfx('zap'); shake = 7; } else if (e.k === 'croc') { shake = 28; flash = .9; G.sfx('ko'); }
    else if (e.k === 'swing') { if (e.a.sig) add({ k: 'glint', f: e.f, life: 14 }); }
    else if (e.k === 'strike') G.sfx(e.a.sig ? 'sig' : 'swing');
    else if (e.k === 'jump') { G.sfx('jump'); if (e.air) add({ k: 'ring', x: e.f.x, y: e.f.y, r: 42, sq: .3, c: '#fff', life: 14 }); else puffs(e.f.x, e.f.y, 4, '#fff'); }
    else if (e.k === 'land') { e.f.land = 8; G.sfx('land'); puffs(e.f.x, e.f.y, e.hard ? 9 : 4, '#fff', e.hard ? 1.4 : .9); }
    else if (e.k === 'dodge') { G.sfx('dodge'); if (e.f.gr) puffs(e.f.x, e.f.y, 5, '#fff'); }
    else if (e.k === 'quake') { shake = 10; G.sfx('boom'); puffs(e.x, e.y, 14, '#fff', 2); add({ k: 'ring', x: e.x, y: e.y, r: 130, sq: .28, c: '#fff', life: 16 }); }
    else if (e.k === 'impact') { shake = Math.max(shake, e.r > 120 ? 30 : 9); G.sfx(e.r > 120 ? 'ko' : 'boom'); puffs(e.x, e.y, 12, '#fff', e.r / 60); add({ k: 'ring', x: e.x, y: e.y, r: e.r * 1.5, sq: .28, c: '#fff', life: 18 }); }
    else if (e.k === 'final') { shake = 30; flash = .9; G.sfx('ko'); add({ k: 'ring', x: e.x, y: e.y - 90, r: e.r * 1.4, c: e.f.ch.fx, life: 22 }); }
    else if (e.k === 'prise') { G.sfx('prise'); shake = Math.max(shake, 4); add({ k: 'star', x: e.x, y: e.y, r: 46, c: '#fff', a: 0, life: 9 }); }
    else if (e.k === 'jet') G.sfx('swing'); else if (e.k === 'libre') { G.sfx('dodge'); add({ k: 'txt', by: e.f, s: 'Libéré !', life: 40 }); }
    else if (e.k === 'parade') { G.sfx('parade'); shake = Math.max(shake, 7); flash = Math.max(flash, .5); add({ k: 'star', x: e.x, y: e.y, r: 70, c: '#ffd23f', a: .3, life: 12 }); add({ k: 'ring', x: e.x, y: e.y, r: 110, c: '#fff', life: 16 }); add({ k: 'txt', by: e.f, s: 'Parade !', life: 45 }); }
    else if (e.k === 'mur') puffs(e.x, e.y, 5, '#fff'); else if (e.k === 'boom') boom(e.x, e.y, e.r); else if (e.k === 'geyser') { G.sfx('boom'); shake = 7; }
    else if (e.k === 'poof') puffs(e.x, e.y, 10, '#5b1f4b', 1.5);
    else if (e.k === 'ko') {
      const cx = clamp(e.x, -800, 800), cy = clamp(e.y, -640, 460), an = Math.atan2(-120 - cy, -cx); add({ k: 'beam', x: e.x, y: e.y, a: an, c: teint(e.f), life: 34 }); for (let i = 0; i < 34; i++) { const a = an + (R() - .5) * 1.1, v = 10 + R() * 34; add({ k: 'spark', x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: i % 2 ? '#fff' : teint(e.f), r: 7, life: 26 + R() * 20 }); }
      shake = 26; flash = 1; G.sfx('ko'); if (e.f.stocks <= 0 && !w.train && !net && !grp) slow = 50;
    } else if (e.k === 'spawn') add({ k: 'ring', x: e.f.x, y: e.f.y - 40, r: 90, c: '#fff', life: 20 });
  }
  w.ev.length = 0;
}
function drawFx(c) {
  for (const p of fx) {
    const u = p.t / p.life; c.globalAlpha = 1; c.fillStyle = c.strokeStyle = p.c || '#fff';
    if (p.k === 'puff') { c.globalAlpha = .85 * (1 - u * u); c.beginPath(); c.arc(p.x, p.y, p.r * (1 - u * .6), 0, 7); c.fill(); }
    else if (p.k === 'spark') { c.lineWidth = p.r * (1 - u); c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 2.4, p.y - p.vy * 2.4); c.stroke(); }
    else if (p.k === 'ring') { c.lineWidth = 9 * (1 - u); c.beginPath(); c.ellipse(p.x, p.y, p.r * (.25 + .75 * u), p.r * (.25 + .75 * u) * (p.sq || 1), 0, 0, 7); c.stroke(); }
    else if (p.k === 'star') { const r = p.r * (1 - u * .8); for (const [q, cl] of [[1.18, G.INK], [1, p.c], [.55, '#fff']]) { c.fillStyle = cl; c.beginPath(); for (let i = 0; i < 16; i++) { const a = p.a + i * Math.PI / 8, z = r * q * (i % 2 ? .4 : i % 4 ? .75 : 1); c.lineTo(p.x + Math.cos(a) * z, p.y + Math.sin(a) * z); } c.fill(); } }
    else if (p.k === 'ball') for (const [q, cl] of [[1, '#ff5a2e'], [.74, '#ffb02e'], [.45, '#fff6c9']]) { c.fillStyle = cl; c.beginPath(); c.arc(p.x, p.y, p.r * q * Math.sin(Math.min(1, u * 1.6 + .25) * Math.PI), 0, 7); c.fill(); }
    else if (p.k === 'glint') { const f = p.f; c.strokeStyle = f.ch.fx; c.lineWidth = 5; c.globalAlpha = 1 - u; c.beginPath(); c.arc(f.x, f.y - 46, 74 * (1 - u) + 14, 0, 7); c.stroke(); }
    else if (p.k === 'bloc') G.dalle(c, w.stage, p.s, p.x0, p.dx * p.t, p.t * p.t * .42, p.a * p.t);
    else if (p.k === 'beam') { c.save(); c.translate(p.x, p.y); c.rotate(p.a); for (const [q, cl] of [[1, p.c], [.6, '#fff']]) { c.fillStyle = cl; const h = 120 * q * (1 - u) ** 1.5; c.beginPath(); c.moveTo(-60, -h * .5); c.quadraticCurveTo(500, -h * 1.7, 1500 * Math.min(1, u * 5), 0); c.quadraticCurveTo(500, h * 1.7, -60, h * .5); c.fill(); } c.restore(); }
    else if (p.k === 'txt') { const f = p.by, s = 1 + Math.max(0, .5 - p.t * .09); c.save(); c.globalAlpha = Math.min(1, (p.life - p.t) / 12); c.translate(f.x, f.y - 128); c.scale(s / Math.min(1, cam.z / dpr * 1.7), s / Math.min(1, cam.z / dpr * 1.7)); c.font = '400 26px "Bowlby One",Impact,sans-serif'; c.textAlign = 'center'; c.lineWidth = 8; c.lineJoin = 'round'; c.strokeStyle = G.INK; c.strokeText(p.s, 0, 0); c.fillStyle = '#ffd23f'; c.fillText(p.s, 0, 0); c.restore(); }
  }
  c.globalAlpha = 1;
}
const tickFx = () => { fx = fx.filter(p => { p.x += p.vx; p.y += p.vy; p.vx *= .9; p.vy = p.vy * .9 + p.g; return ++p.t < p.life; }); shake *= .86; flash *= .8; };

// --- Caméra : garde tout le monde dans le cadre, et toujours le joueur sur petit écran
function camera(snap) {
  const A = w.F.filter(f => f.st !== 'ko'), tall = vh > vw * .8, B = w.B;
  if (A.length) {
    const X = A.map(f => clamp(f.x + f.vx * 4, -B.x, B.x)), Y = A.map(f => clamp(f.y - 42, B.up, B.dn - 60));
    let x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y);
    let z = Math.min(vw / (x1 - x0 + 330), vh / (y1 - y0 + 300)); z = clamp(z, Math.max(vw / (tall ? 1120 : 2100), vh / 1700), Math.min(vw / (tall ? 520 : 860), vh / 430));
    let x = (x0 + x1) / 2, y = (y0 + y1) / 2 - 20 / z;
    if (app.classList.contains('touch') && !tall) y = Math.max(y, y1 - vh * .27 / z); // personne derrière les boutons du bas
    if (w.G && !w.U) { z = Math.min(z, vh / 700); y = Math.min(y, -150); }
    if (w.U) { x = lerp(x, w.U.x, w.cine ? .8 : .45); z = w.cine ? z * 1.12 : clamp(Math.min(z, vh / 760), Math.max(vw / (tall ? 1120 : 2100), vh / 1700), z); if (!w.cine) y = Math.min(y, w.U.y - 210); }
    const h = w.F.find(f => f.hum && f.st !== 'ko'); if (h && w.F.filter(f => f.hum).length < 2) { const mx = vw / z / 2 - 130, my = vh / z / 2 - 120; x = clamp(x, h.x - mx, h.x + mx); y = clamp(y, h.y - my, h.y + my * .8); }
    const k = snap ? 1 : .085; cam.x = lerp(cam.x, x, k); cam.y = lerp(cam.y, y, k); cam.z = lerp(cam.z, z, snap ? 1 : .07);
  }
}
// Le paysage a son propre canevas, moins défini et repeint une image sur deux : c'est lui qui coûte le plus cher.
const arriere = (st, k) => { if (image++ % 2) return; const q = fdpr / dpr; G.backdrop(fctx, st, { x: k.x, y: k.y, z: k.z * q }, fd.width, fd.height, G.now); };
function render() {
  const c = ctx; c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, vw, vh); if (screen === 'title') return title(c);
  if (!w) return;
  const sx = calm ? 0 : (R() - .5) * shake * dpr * .9, sy = calm ? 0 : (R() - .5) * shake * dpr * .9;
  const oy = offY();
  arriere(w.stage, cam); G.ultTint(c, w, vw, vh);
  c.setTransform(cam.z, 0, 0, cam.z, vw / 2 - cam.x * cam.z + sx, vh / 2 - cam.y * cam.z + sy + oy);
  G.ambient(c, w.stage, G.now); G.platforms(c, w); G.ultBack(c, w);
  c.fillStyle = 'rgba(28,20,48,.28)';
  for (const f of w.F) if (f.st !== 'ko') { const p = G.floorAt(w, f.x, f.y); if (p) { const y = G.solY(p, f.x), s = clamp(1 - (y - f.y) / 420, .2, 1); c.beginPath(); c.ellipse(f.x, y + 4, 30 * s * f.ch.taille, 6 * s, 0, 0, 7); c.fill(); } }
  for (const p of w.P) G.shot(c, p);
  for (const f of w.F) f.loin = w.P.some(p => p.own === f && (p.kind === 'cerf' || p.kind === 'disque' && p.r > 24));
  const O = [...w.F].sort((a, b) => (a.st === 'attack') - (b.st === 'attack'));
  for (const f of O) if (f.st !== 'ko') {
    // Tremblement de celui qui encaisse, le temps de l'arrêt sur impact
    const tr = f.gel > 1 && f.st === 'stun' ? Math.sin(G.now * 2.6) * Math.min(6, f.gel) * .7 : 0; if (tr) c.translate(tr, 0); G.fighter(c, f); if (tr) c.translate(-tr, 0); G.swoosh(c, f);
    if (f.ami) etiquette(c, f); const y = f.y - 104 * f.ch.taille + Math.sin(G.now * .08) * 2, s = Math.max(1, .55 * dpr / cam.z); c.fillStyle = teint(f); c.strokeStyle = G.INK; c.lineWidth = 3 * s; c.lineJoin = 'round'; c.beginPath(); c.moveTo(f.x - 9 * s, y - 9 * s); c.lineTo(f.x + 9 * s, y - 9 * s); c.lineTo(f.x, y + 2); c.closePath(); c.stroke(); c.fill();
  }
  G.ultFront(c, w); G.geantDessin(c, w); drawFx(c); hud();
  // Repères des combattants hors cadre
  c.setTransform(1, 0, 0, 1, 0, 0);
  for (const f of w.F) if (f.st !== 'ko') {
    const x = (f.x - cam.x) * cam.z + vw / 2, y = (f.y - 42 - cam.y) * cam.z + vh / 2 + oy, m = 30 * dpr;
    if (x > -10 && x < vw + 10 && y > -10 && y < vh + 10) continue;
    const X = clamp(x, m + ins.l * dpr, vw - m - ins.r * dpr), Y = clamp(y, m + (62 + (vh > vw ? ins.t : 0)) * dpr, vh - m), r = 21 * dpr, a = Math.atan2(y - Y, x - X); c.save(); c.translate(X, Y); c.fillStyle = teint(f); c.strokeStyle = G.INK; c.lineWidth = 3 * dpr; c.save(); c.rotate(a); c.beginPath(); c.moveTo(r * 1.45, 0); c.lineTo(r * .6, -r * .8); c.lineTo(r * .6, r * .8); c.closePath(); c.stroke(); c.fill(); c.restore(); c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); c.clip(); c.drawImage(faces[chars.indexOf(f.ch)], -r, -r, r * 2, r * 2); c.restore();
  }
  if (flash > .05 && !calm) { c.globalAlpha = flash * .4; c.fillStyle = '#fff'; c.fillRect(0, 0, vw, vh); c.globalAlpha = 1; }
  if (!!w.cine !== hud.c) { hud.c = !!w.cine; app.classList.toggle('cine', hud.c); }
  G.cutin(c, w, vw, vh, dpr);
  if (annonce && !w.cine) { // le géant se réveille
    const a = annonce, k = ++a.t, u = Math.min(1, k / 10) * Math.min(1, (96 - k) / 10); if (k > 95) annonce = null; else {
      const h = 74 * dpr * u, y = vh * .3 + (vh > vw ? ins.t * dpr : 0), s = Math.min(vw * .046, 34 * dpr), s1 = a.nom + ' se réveille', s2 = `et se bat pour ${a.pour.nom === 'Toi' ? 'toi' : a.pour.ch.nom} !`; c.save(); c.translate(0, y); c.fillStyle = G.INK; c.fillRect(0, -h / 2 - 5 * dpr, vw, h + 10 * dpr); c.fillStyle = a.c; c.fillRect(0, -h / 2, vw, h); c.beginPath(); c.rect(0, -h / 2, vw, h); c.clip(); c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = G.INK; c.font = `400 ${s}px "Bowlby One",Impact,sans-serif`; c.lineWidth = s * .28; const X = vw / 2 + (1 - Math.min(1, k / 14)) * vw * .5; c.strokeText(s1, X, -s * .02); c.fillStyle = '#fff6e3'; c.fillText(s1, X, -s * .02); c.font = `800 ${s * .58}px Rubik,sans-serif`; c.lineWidth = s * .2; c.strokeText(s2, X, s * .78); c.fillStyle = '#fff'; c.fillText(s2, X, s * .78); c.restore(); }
  }
}
function title(c) {
  const tall = vh > vw; if (!(image++ % 3)) G.accueil(fctx, fd.width, fd.height, calm ? 300 : G.now, tall ? .5 : .7);
  const z = tall ? Math.min(vw / 400, vh / 620) : Math.min(vw / 700, vh / 372), X = tall ? vw * .5 : vw * .735, Y = tall ? vh * .6 : vh * .78;
  c.setTransform(z, 0, 0, z, X, Y); const L = ['nS', 'n3', 'sL', 'dS'], fl = f => calm ? 0 : Math.sin(G.now * .025 + f.i * 2) * 5;
  for (const f of poster) if (f.fond) G.rocher(c, f.x, f.y + fl(f), f.i); G.socle(c);
  for (const f of poster) {
    if (!calm) demo(f, L, 190); const y = f.y; f.y += (f.fond ? fl(f) : 0) - chute(f.i) * 460; c.fillStyle = 'rgba(12,6,34,.4)'; c.beginPath(); c.ellipse(f.x, f.y + 4, f.fond ? 26 : 36, 6, 0, 0, 7); c.fill();
    G.fighter(c, f, { s: (f.fond ? .92 : 1.24) / Math.sqrt(f.ch.taille) }); if (f.a && f.a.k !== 'nS' && !f.fond) { c.save(); G.swoosh(c, f); c.restore(); } f.y = y;
  }
  c.setTransform(1, 0, 0, 1, 0, 0); G.braises(c, vw, vh, calm ? 0 : G.now, dpr);
}
function preview() {
  const c = $('pv'), d = fit(c), x = c.getContext('2d'), W = c.width, H = c.height, bas = $('pvstats').offsetHeight * d, h = H - bas, z = Math.min(h / 235, W / 250); if (W < 9) return;
  x.setTransform(1, 0, 0, 1, 0, 0); G.backdrop(x, stages[cfg.stage], { x: 0, y: -100, z: 1 }, W, H, G.now);
  if (!chars[cfg.ch[slot]]) { x.fillStyle = '#fff6e3'; x.strokeStyle = G.INK; x.lineWidth = 14 * d; x.lineJoin = 'round'; x.textAlign = 'center'; x.font = `400 ${H * .5}px "Bowlby One",Impact,sans-serif`; x.strokeText('?', W / 2, H * .88); x.fillText('?', W / 2, H * .88); return; }
  x.setTransform(z, 0, 0, z, W * .47, bas ? h - 9 * d : H * .9); x.fillStyle = 'rgba(28,20,48,.3)'; x.beginPath(); x.ellipse(0, 3, 44, 7, 0, 0, 7); x.fill();
  if (pvU) {
    const u = pvU, i = G.noInput(); u.n++; i.ult = u.n > 12 && u.n < 16 ? 1 : 0; G.step(u, [i, G.noInput()]); u.ev.length = 0; const k = Math.min(h / 640, W / 760); x.save(); G.ultTint(x, u, W, H); x.setTransform(k, 0, 0, k, W * .46, h * .86); G.platforms(x, u); G.ultBack(x, u); for (const f of u.F) if (f.st !== 'ko') G.fighter(x, f); G.ultFront(x, u); x.restore(); x.setTransform(1, 0, 0, 1, 0, 0); G.cutin(x, u, W, H, d);
    if (u.n > 40 && !u.U && !u.cine && ++u.fin2 > 40) pvU = null; else u.fin2 ||= 1; return;
  }
  // Après la suite demandée, l'aperçu enchaîne les combos du combattant.
  if (pvf.st === 'free' && !pvf.suite?.length && pvf.t >= 60) { pvf.n = ((pvf.n ?? -1) + 1) % pvf.k.combos.length; pvf.suite = [...pvf.k.combos[pvf.n].seq]; }
  if (pvf.st === 'free' && pvf.suite?.length && pvf.t >= (pvf.wait || 0)) { let k = pvf.suite.shift(); if (k[0] === 't') k = 'gr'; pvf.a = pvf.k.m[k]; pvf.haut = AIR.includes(k) ? -46 : 0; pvf.st = 'attack'; pvf.t = 0; pvf.wait = pvf.suite.length ? 0 : 60; }
  else if (pvf.st === 'free') pvf.t++; else if (++pvf.t > pvf.a.su + Math.min(pvf.a.ac, 24) + (pvf.suite?.length ? 3 : pvf.a.re)) { pvf.st = 'free'; pvf.t = 0; if (!pvf.suite?.length) pvf.haut = 0; }
  pvf.y = lerp(pvf.y, pvf.haut || 0, .3); pvf.gr = pvf.y < -8 ? null : 1; if (pvf.st === 'free') pvf.a = null; x.save(); x.scale(1.2, 1.2); G.fighter(x, pvf); G.swoosh(x, pvf); x.restore(); x.setTransform(1, 0, 0, 1, 0, 0);
}

// --- Retour à l'accueil : le combattant est éjecté vers l'écran, une étoile à sa couleur recouvre tout,
// puis elle s'ouvre sur l'accueil où l'affiche retombe en place.
let voyage = 0, arrivee = 0;
function etoile(x, X, Y, r, a) { x.beginPath(); for (let i = 0; i < 28; i++) { const q = a + i * Math.PI / 14, z = r * (i % 2 ? .62 : 1); x.lineTo(X + Math.cos(q) * z, Y + Math.sin(q) * z); } x.closePath(); }
function versAccueil(quitter) {
  if (voyage) return; if (screen === 'title' || screen === 'select' && !net && !grp && !ended) return quitter();
  const ch = (w && moi()?.ch) || chars[cfg.ch[0]], c = document.createElement('canvas'), x = c.getContext('2d'), f = mock(ch, { st: 'stun', stun: 30, gr: null }); let mi = 0;
  c.id = 'voyage'; app.append(c); modal(''); G.resetPad(); G.fighting = false; paused = 1; voyage = 1; G.sfx('ko');
  // Le temps avance d'au plus 45 ms par image : sur un appareil lent, l'animation se joue en entier au lieu de sauter.
  let t = 0, av = performance.now();
  const image = () => {
    const n = performance.now(); t += Math.min(.045, (n - av) / 1000); av = n; const d = fit(c, c, lent > 5 || cap < 1.5 ? 1 : 1.5), W = c.width, H = c.height, D = Math.hypot(W, H), X = W * .5, Y = H * .5;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
    if (t < .62) {
      const u = Math.min(1, t / .5), e = u * u * u; // l'étoile grandit derrière lui
      for (const [q, cl] of [[1.16, G.INK], [1, ch.col], [.72, ch.fx], [.4, '#fff6e3']]) { x.fillStyle = cl; etoile(x, X, Y, D * 1.05 * e * q * (cl === ch.col ? 1 : q > 1 ? 1 : .8), calm ? 0 : t * 1.6); x.fill(); }
      const v = Math.min(1, t / .55), k = H / 420 * (calm ? 2.2 : .5 + 3.4 * v * v), px = W * (calm ? .5 : .12 + .38 * v), py = H * (calm ? .5 : 1.05 - .55 * Math.sin(v * Math.PI / 2));
      x.save(); x.translate(px, py); if (calm) x.globalAlpha = v; else x.rotate(v * Math.PI * 4); x.scale(k, k); x.translate(0, 46); G.fighter(x, f, { snap: 1, s: 1 / ch.taille }); x.restore();
    } else {
      if (!mi) { mi = 1; quitter(); paused = 0; arrivee = G.now; app.classList.add('arrive'); G.sfx('go'); }
      const u = Math.min(1, (t - .62) / .5), r = D * .95 * u * u; x.fillStyle = ch.col; x.fillRect(0, 0, W, H);
      x.fillStyle = G.INK; etoile(x, X, Y, r * 1.12 + 6 * d * u, calm ? 1 : 1 + t); x.fill(); x.globalCompositeOperation = 'destination-out'; etoile(x, X, Y, r, calm ? 1 : 1 + t); x.fill(); x.globalCompositeOperation = 'source-over';
      if (u >= 1) { c.remove(); voyage = 0; setTimeout(() => app.classList.remove('arrive'), 700); return; }
    }
    requestAnimationFrame(tour);
  };
  // Un incident de dessin ne doit jamais empêcher de sortir.
  const tour = () => { try { image(); } catch { c.remove(); voyage = 0; paused = 0; if (!mi) { mi = 1; quitter(); } } };
  tour();
}
// Chute avec rebond de l'affiche, chacun son tour. Renvoie la hauteur restante, de 1 à 0.
const chute = i => { if (calm) return 0; const t = (G.now - arrivee) / 60 - .12 - i * .07; if (!arrivee || t > 1) return 0; if (t < 0) return 1; return t < .36 ? 1 - (t / .36) ** 2 : t < .62 ? .09 * (1 - ((t - .49) / .13) ** 2) : 0; };

// --- Pause, aide, résultat
const sndBtns = () => `<button data-a="mus">Musique : ${cfg.snd.m ? 'oui' : 'non'}</button><button data-a="snd">Sons : ${cfg.snd.s ? 'oui' : 'non'}</button>`;
function pause() { if (voyage || !w || screen !== 'fight' || ended || app.classList.contains('modal')) return; if (net || grp && !grp.o.seul) { G.resetPad(); G.fighting = false; modal(`<h2>Partie en ligne</h2><p>Le combat continue pendant ce temps.</p><div class="acts"><button class="main" data-a="play">Reprendre</button><button data-a="help">Commandes</button>${sndBtns()}${grp?.S?.spect ? '<button data-a="mtableau">Retour au tableau</button>' : ''}<button data-a="netquit">Quitter ${grp && G.MODES[grp.L.mode].tours > 1 ? 'le tournoi' : 'la partie'}</button></div>`); return; } paused = 1; G.resetPad(); G.fighting = false; modal(`<h2>Pause</h2><div class="acts"><button class="main" data-a="play">Reprendre</button><button data-a="help">Commandes</button>${w.train ? '<button data-a="zero">Remettre les dégâts à zéro</button>' : ''}${grp ? '' : '<button data-a="again">Recommencer</button>'}${sndBtns()}${grp?.S?.spect ? '<button data-a="mtableau">Retour au tableau</button>' : ''}<button data-a="${grp ? 'netquit' : 'quit'}">${grp?.L?.T.length && G.MODES[grp.L.mode].tours > 1 ? 'Quitter le tournoi' : 'Quitter le combat'}</button></div>`); }
const CREDIT = '<p class="credit">Musique jouée avec les instruments FluidR3 (CC BY 3.0).</p>', SVGB = b => $('btns').querySelector(`[data-b=${b}] svg`).outerHTML;
// Sur téléphone, l'aide tient en trois onglets courts plutôt qu'en une longue page.
function aideDoigt(ch, o = 0) {
  const carte = (i, c, n, d, e) => `<div><i style="--c:${c}${e ? ';--e:#fff' : ''}">${i}</i><span><b>${n}</b>${d}</span></div>`;
  modal(`<header><h2>Commandes</h2><div class="seg" id="onglet"></div></header>${[
    `<div class="cartes">${carte('', 'var(--sun)', 'Joystick', 'Bouge et dirige tes coups') + carte(SVGB('jump'), 'var(--sun)', 'Saut', 'Encore en l’air pour ressauter') + carte(SVGB('light'), 'var(--coral)', 'Attaque', 'Répète pour enchaîner, garde appuyé pour un gros coup', 1) + carte(SVGB('dodge'), '#8fe3d4', 'Esquive', 'Sans bouger, juste avant un coup : parade') + carte(SVGB('dodge'), '#8fe3d4', 'Attraper', 'Garde Esquive appuyé, puis une direction') + carte(SVGB('ult'), '#e8447f', 'Ultime', 'Apparaît quand la jauge est pleine', 1)}</div>`,
    `<div class="liste">${ch.arme.combos.map(c => `<div><b>${c.nom}</b>${notes(c.seq)}</div>`).join('')}</div>`,
    `<ul><li>${fleche('d')} Attaque puis Attaque envoie en l’air. Saute et continue.</li><li>Un combo nommé ajoute des dégâts et remplit la jauge.</li><li>Attrapé ? Appuie vite sur n’importe quoi pour te libérer.</li><li>Pour revenir sur l’île : sauts, puis ${fleche('u')} Attaque.</li><li>Les coups chargés cassent le sol. Celui qui casse la dernière dalle réveille le géant.</li></ul>${CREDIT}`][o]}<div class="acts"><button class="main" data-a="close">Compris</button>${w && screen === 'fight' ? '' : sndBtns()}</div>`);
  $('card').classList.add('aide'); seg($('onglet'), ['Boutons', 'Combos', 'Astuces'], o, k => aideDoigt(ch, k));
}
function help() {
  const t = app.classList.contains('touch'), row = (a, b) => `<tr><th>${a}</th><td>${b}</td></tr>`, k = s => s.split(' ').map(q => `<kbd>${q}</kbd>`).join(' ');
  const ch = chars[cfg.ch[0]];
  if (t) return aideDoigt(ch);
  modal(`<h2>Commandes</h2><table>${row('Bouger', k('Z Q S D') + ' (WASD) ou flèches') + row('Sauter', k('Espace') + ' ou haut') + row('Attaque', k('J') + ' ou ' + k('X') + ', à répéter pour enchaîner') + row('Coup chargé', 'Garder Attaque appuyé') + row('Attraper', k('K') + ' ou ' + k('C') + ', puis une direction pour projeter') + row('Esquive', k('L') + ' ou ' + k('Maj') + '. Sans bouger, juste avant un coup : parade') + row('Ultime', k('I') + ' ou ' + k('B') + ', jauge pleine') + row('Pause', k('Échap')) + row('À deux, même clavier', 'J1 : ' + k('Z Q S D') + ' ' + k('F G H R') + '<br>J2 : flèches ' + k('K L M O') + ' ou pavé ' + k('1 2 3 0')) + row('Manette', 'A saut, X attaque, B ou LB attraper, gâchettes droites esquive, Y ou LT ultime')}</table>
  <h3>Les combos de ${ch.nom}</h3><table>${ch.arme.combos.map(c => row(c.nom, notes(c.seq))).join('')}</table>
  <h3>Bon à savoir</h3><ul><li>Au sol : Attaque, → Attaque et ↓ Attaque sont trois suites différentes. Tant que tes coups touchent, tu passes de l’une à l’autre.</li><li>↓ Attaque puis Attaque envoie l’adversaire en l’air. Saute et continue.</li><li>Réussir un combo nommé ajoute des dégâts et remplit la jauge d’ultime.</li><li>Une prise passe à travers la parade. Si on t’attrape, appuie vite sur n’importe quoi pour te libérer.</li><li>Pour revenir sur l’île : sauts, puis ↑ Attaque. On peut aussi rebondir sur les parois.</li><li>En l’air, garde ↓ Attaque appuyé pour piquer vers le sol.</li><li>Plus un combattant a de dégâts, plus il vole loin.</li></ul>
  <h3>Casse l’arène</h3><ul><li>Les coups chargés, les piqués et les corps qui s’écrasent fissurent les dalles. Une dalle cassée repousse au bout de 10 secondes.</li><li>Celui qui casse la dernière dalle de la jauge réveille le géant, qui n’attaque que ses adversaires.</li></ul>${CREDIT}<div class="acts"><button class="main" data-a="close">Compris</button>${w && screen === 'fight' ? '' : sndBtns()}</div>`);
}
let podium = null;
function result() {
  if (grp) return finCombat();
  const me = moi(), won = w.win === me.team, W = w.F.filter(f => f.team === w.win).sort((a, b) => b.S.ko - a.S.ko)[0], two = cfg.mode === 'deux'; G.sfx(won || two ? 'win' : 'land');
  let h = two ? `${W.nom} gagne avec ${W.ch.nom}` : won ? 'Victoire' : 'Perdu', main = 'Revanche', act = 'again', sub = w.time ? '<p>Temps écoulé : départage aux vies, puis aux dégâts.</p>' : '';
  if (serie) { if (won && serie.n < 4) { serie.n++; main = 'Combat suivant'; act = 'again'; h = `Combat ${serie.n} sur 5 gagné`; if (serie.n === 4) sub = '<p>Dernier combat : ils seront deux contre toi.</p>'; } else if (won) { h = 'Série terminée, bravo'; main = 'Nouvelle série'; act = 'serie'; } else main = 'Réessayer ce combat'; }
  if (net) { net.score[w.win]++; const s = net.score; sub += `<p>Score : ${s[net.i]} à ${s[1 - net.i]}</p>`; act = 'netok'; }
  modal(`<h2>${h}</h2><canvas id="pod"></canvas>${sub}<table><tr><th>Combattant</th><th>Éjections</th><th>Dégâts</th><th>Combo</th><th>Dalles</th></tr>${w.F.map(f => `<tr><td><b>${f.ch.nom}</b> (${f.nom})</td><td>${f.S.ko}</td><td>${Math.round(f.S.deg)}</td><td>${f.S.combo}</td><td>${f.S.blocs}</td></tr>`).join('')}</table><div class="acts"><button class="main" data-a="${act}">${main}</button><button data-a="${net ? 'netsel' : 'change'}">Changer de combattant</button><button data-a="${net ? 'netquit' : 'quit'}">${net ? 'Quitter la partie' : 'Accueil'}</button></div>`);
  podium = mock(W.ch, { win: 1 }); G.fighting = false;
}
$('card').onclick = e => {
  const a = e.target.closest('button')?.dataset.a; if (!a) return;
  if (ACTNET[a]) return ACTNET[a]();
  const back = () => { modal(''); paused = 0; if (w && screen === 'fight') G.fighting = true; };
  if (a === 'play') back(); else if (a === 'help') help(); else if (a === 'close') { modal(''); if (screen === 'fight') { if (paused) pause(); else G.fighting = true; } }
  else if (a === 'zero') { for (const f of w.F) f.dmg = 0; back(); } else if (a === 'again') begin(); else if (a === 'serie') { step = 2; $('go').onclick(); }
  else if (a === 'change') { modal(''); w = null; openSelect(); } else if (a === 'quit') versAccueil(() => { modal(''); w = null; podium = null; show('title'); });
  else { const k = a === 'mus' ? 'm' : 's'; cfg.snd[k] ^= 1; G.sound(cfg.snd); save(); e.target.textContent = `${k === 'm' ? 'Musique' : 'Sons'} : ${cfg.snd[k] ? 'oui' : 'non'}`; }
};
$('bpause').onclick = pause;
addEventListener('keydown', e => { if (e.code === 'Escape' && !e.repeat && !voyage) { if (app.classList.contains('modal')) { if (!ended) $('card').querySelector('[data-a=play],[data-a=close]')?.click(); } else if (screen === 'fight') pause(); else if (screen === 'salon') versAccueil(quitterNet); else if (net) versAccueil(quitterNet); else show('title'); } });
document.addEventListener('visibilitychange', () => { if (document.hidden && !net && (!grp || grp.o.seul)) pause(); });

// --- Partie privée en ligne
function codeLien() { const m = location.hash.match(/partie-([a-z0-9]{5})$/i); return m && G.lireCode(m[1]); }
// Un seul champ pour les deux sortes de codes : 5 signes pour un duel, 6 pour un salon.
function champCode() {
  $('fcode').onsubmit = e => { e.preventDefault(); const c = G.lireCode($('code').value), s = G.lireCodeSalon($('code').value); if (c) rejoindre(c); else if (s) viser({ code: s }); else { $('code').focus(); $('fcode').firstChild.textContent = 'Un code a 5 ou 6 lettres et chiffres'; } };
}
const attente = (t, s, c = '') => modal(`<h2>${t}</h2>${c}<p>${s}</p><div class="acts">${c ? `<button class="main" data-a="lien">${navigator.share ? 'Envoyer le lien' : 'Copier le lien'}</button><button data-a="copier">Copier le code</button>` : ''}<button data-a="netquit">Annuler</button></div>`);
// La partie en cours est notée dans l'onglet : si le téléphone recharge la page, on y revient tout seul.
const garde = { lire() { try { const g = JSON.parse(sessionStorage.getItem('fracas.partie')); return g && Date.now() - g.t < 10 * 60e3 && G.lireCode(g.code) && g.jeton ? g : null; } catch { return null; } }, noter() { try { net ? sessionStorage.setItem('fracas.partie', JSON.stringify({ code: net.code, hote: net.hote, jeton: net.jeton, t: Date.now() })) : sessionStorage.removeItem('fracas.partie'); } catch {} } };
const creer = () => ouvrirNet(G.nouveauCode(), true), rejoindre = c => { const g = garde.lire(); g?.code === c ? ouvrirNet(c, g.hote, g.jeton) : ouvrirNet(c, false); };
function ouvrirNet(code, hote, jeton = G.jeton()) {
  if (net) fermerNet(); fermerGroupe();
  // sid : change à chaque ouverture, pour reconnaître un joueur dont la page a été rechargée.
  const N = net = { code, hote, jeton, sid: G.jeton(), i: hote ? 0 : 1, n: 0, ok: 0, lui: null, la: 0, lien: 1, s: null, m: null, score: [0, 0], seul: performance.now(), attend: 0, env: -1, pas: 0 }; pvU = null;
  if (codeLien() && !enfant) history.replaceState(null, '', location.pathname);
  salleAttente(); const ici = f => (...a) => { if (net === N) f(...a); };
  N.r = G.salon(code, hote, jeton, {
    lien: ici(v => { N.lien = v ? 1 : 0; etatLien(); }), la: ici(v => { N.la = v ? 1 : 0; N.seul = performance.now(); N.env = -1; etatLien(); }), vide: ici(() => { if (!hote && !N.lui) salleAttente(1); }),
    recu: ici(recuNet), jeu: ici(jeuNet), adieu: ici(() => finNet('L’autre joueur a quitté la partie.')), erreur: ici(t => { fermerNet(); w = null; show('title'); ami(t); }),
  });
  N.T = setInterval(ici(() => { garde.noter(); etatLien(); if (N.s) envoiJeu(1); if (N.la && N.lien) return; if (performance.now() - N.seul > (N.s && !w?.over ? 3 : 15) * 60e3) finNet(N.lui ? 'L’autre joueur n’est pas revenu.' : 'Personne n’est arrivé, la partie est fermée.'); }), 1000);
  garde.noter(); envoiEtat();
}
function salleAttente(vide) {
  const N = net; if (N.lui) return;
  if (N.hote) attente('Ton code', 'Envoie-le à la personne que tu veux affronter. Tu peux changer d’application, la partie t’attend.', `<div class="code">${N.code}</div>`);
  else attente(vide ? 'On attend l’autre joueur' : 'Connexion…', vide ? `La partie ${N.code} n’est pas ouverte pour l’instant. Vérifie le code avec la personne qui l’a créée. Dès qu’elle est là, tu entres.` : `On cherche la partie ${N.code}.`);
}
// Une ligne en haut de l'écran quand la connexion ou l'autre joueur manque.
function etatLien() { const N = net || grp && { lien: grp.lien }, t = !N ? '' : !N.lien ? 'Connexion perdue, on se reconnecte…' : N.lui && !N.la ? 'L’autre joueur s’est absenté, on l’attend…' : ''; if ($('lien').textContent !== t) $('lien').textContent = t; }
const entier = (v, max) => Number.isInteger(v) && v >= 0 && v < max;
const envoiEtat = () => { const N = net; N.r.etat({ v: VERSION, sid: N.sid, avec: N.lui?.sid || null, ch: cfg.ch[0], ok: N.ok, m: N.m, n: N.n }); };
// Les touches partent tout de suite quand elles changent, sinon une image sur trois.
function envoiJeu(force) { const N = net, g = N.s.envoi(), k = g.i.at(-1); if (!force && k === N.env && ++N.pas % 3) return; N.env = k; N.r.jeu({ p: N.m.rs, g }); }
function jeuNet(e) { const N = net; if (!N.s || !e || e.p !== N.m.rs) return; N.s.recoit(e.g); if (N.s.stop) finNet('Les deux écrans ne montrent plus le même combat. Relancez une partie.'); }
function recuNet(e) {
  const N = net; if (!e || e.v === undefined) return;
  if (e.v !== VERSION) return finNet('Vous n’avez pas la même version du jeu. Rechargez la page tous les deux.');
  if (!entier(e.ch, chars.length) || typeof e.sid !== 'string') return;
  const debut = !N.lui, retour = !debut && N.lui.sid !== e.sid; N.lui = e;
  if (retour) { N.s = N.m = null; N.n = N.ok = 0; N.score = [0, 0]; w = null; podium = null; ended = paused = 0; $('tip').textContent = ''; big(''); }
  if (debut || retour) { G.sfx('go'); cfg.mode = 'net'; openSelect(); modal(retour ? '<h2>Il est de retour</h2><p>L’autre joueur a rouvert la page. Choisissez vos combattants pour un nouveau combat.</p><div class="acts"><button class="main" data-a="close">D’accord</button></div>' : ''); envoiEtat(); }
  etatLien(); if (e.avec !== N.sid) return;
  // L'hôte lance dès que les deux sont prêts, et l'invité suit avec les mêmes réglages.
  if (N.hote && N.ok === N.n + 1 && e.ok === N.n + 1) lancerNet({ n: N.n + 1, rs: R() * 2147483647 | 0, st: cfg.stage, c: [cfg.ch[0], e.ch] });
  else if (!N.hote && e.m && e.m.n === N.n + 1 && entier(e.m.st, stages.length) && Number.isInteger(e.m.rs) && Array.isArray(e.m.c) && e.m.c.length === 2 && e.m.c.every(c => entier(c, chars.length))) lancerNet(e.m);
}
function lancerNet(m) { const N = net; N.m = m; N.n = m.n; N.attend = 0; N.env = -1; begin(m); N.s = G.duo(w, N.i); envoiEtat(); }
function pret() { net.ok = net.n + 1; modal('<h2>Tu es prêt</h2><p>On attend l’autre joueur.</p><div class="acts"><button data-a="netsel">Modifier mon choix</button><button data-a="netquit">Quitter la partie</button></div>'); envoiEtat(); if (net.lui) recuNet(net.lui); }
// Une image du combat en ligne. Renvoie 0 pendant qu'on attend l'autre joueur.
function pasNet(i) {
  const N = net, ok = N.s.tick(i); envoiJeu();
  if (ok) { if (N.attend > 40) $('tip').textContent = ''; N.attend = 0; } else if (++N.attend === 41) { $('tip').textContent = 'On attend l’autre joueur…'; tipT = 0; }
  if (!ok) events(); return ok;
}
function fermerNet() { if (!net) return; const N = net; clearInterval(N.T); net = null; garde.noter(); N.r?.quitter(); etatLien(); }
function finNet(t) { fermerNet(); ended = paused = 1; G.fighting = false; big(''); $('tip').textContent = ''; modal('<h2>Partie terminée</h2><p></p><div class="acts"><button class="main" data-a="netmenu">Nouvelle partie en ligne</button><button data-a="quit">Accueil</button></div>'); $('card').querySelector('p').textContent = t; }
function quitterNet() { app.classList.remove('spectateur'); fermerNet(); fermerGroupe(); modal(''); w = null; podium = null; if (cfg.mode === 'net' || cfg.mode === 'multi') cfg.mode = 'duel'; show('title'); }
const copier = (t, b) => navigator.clipboard.writeText(t).then(() => 'Copié', () => 'Copie impossible').then(s => { b.textContent = s; });
// --- Tournois et combats en ligne : le salon, le tableau et les combats à plusieurs (règles dans js/arene.js)
const NOMM = { '1c1': '1 vs 1', '2c2': '2 vs 2', '3v3': '3 vs 3', '1v1': 'Tournoi 1 vs 1', '2v2': 'Tournoi 2 vs 2' }; let vise = { mode: '1v1' };
const ech = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`);
// Les quatre entrées de l'accueil : une fenêtre chacune, avec le format puis un bouton. La mêlée et la série de combats
// restent dans le jeu (jouer('melee'), jouer('serie')), sans entrée à l'accueil pour l'instant.
const FORMATS = ['1c1', '2c2', '3v3'], CODE = '<form id="fcode"><label for="code">Un ami t’a donné un code ?</label><input id="code" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" placeholder="ABCDE"><button class="amis">Rejoindre</button></form>';
const RETOUR = '<button data-a="close">Retour</button>', AILLEURS = () => `<a class="main" href="${G.SITE}" target="_blank" rel="noopener">Ouvrir le site</a>`;
function feuille(titre, err, corps) { modal(`<h2>${titre}</h2>${err ? `<p class="err">${ech(err)}</p>` : ''}${corps}`); if ($('fcode')) champCode(); }
const format = (noms, vals, cle, refaire) => seg($('format'), noms, Math.max(0, vals.indexOf(cfg[cle])), k => { cfg[cle] = vals[k]; save(); refaire(); });
function enLigne(err) {
  if (G.dansClaude()) return feuille('En ligne', err, `<p>Le jeu en ligne se passe sur le site, ${G.SITE.slice(8)}.</p><div class="acts">${AILLEURS()}${RETOUR}</div>`);
  feuille('En ligne', err, `<div class="seg" id="format"></div><p>Contre les joueurs connectés. Tu peux faire venir tes amis avec un code une fois entré.</p><div class="acts"><button class="main" data-a="mpublic">Jouer</button>${RETOUR}</div>${CODE}`);
  vise = { mode: cfg.duo }; format(['1 vs 1', '2 vs 2', '3 vs 3'], FORMATS, 'duo', enLigne);
}
function tournoi(err) {
  const C = G.dansClaude(), t = cfg.format === '2v2' ? 'Quatre équipes de deux, deux tours.' : 'Huit combattants, trois tours, un seul champion.';
  feuille('Tournoi', err, `<div class="seg" id="format"></div><p>${t} ${C ? 'Ici, contre des bots. Pour jouer avec tes amis, va sur ' + G.SITE.slice(8) + '.' : 'Tes amis peuvent te rejoindre avec un code.'}</p><div class="acts"><button class="main" data-a="${C ? 'mseul' : 'mpublic'}">Entrer</button>${RETOUR}</div>${C ? '' : CODE}`);
  vise = { mode: cfg.format }; format(['1 vs 1', '2 vs 2'], ['1v1', '2v2'], 'format', tournoi);
}
function ami(err) {
  const clavier = app.classList.contains('touch') ? '' : '<button data-a="mdeux">Sur le même clavier</button>';
  if (G.dansClaude()) return feuille('Affronter un ami', err, `<p>Ouvrez chacun le site, ${G.SITE.slice(8)}, puis partagez un code.</p><div class="acts">${AILLEURS()}${clavier}${RETOUR}</div>`);
  feuille('Affronter un ami', err, `<div class="seg" id="format"></div><p>${cfg.duo === '1c1' ? 'Toi contre un ami, chacun sur son appareil.' : 'Entre amis seulement. Des bots prennent les places vides.'}</p><div class="acts"><button class="main" data-a="mamis">Créer un code</button>${cfg.duo === '1c1' ? clavier : ''}${RETOUR}</div>${CODE}`);
  vise = { mode: cfg.duo }; format(['1 vs 1', '2 vs 2', '3 vs 3'], FORMATS, 'duo', ami);
}
function entrainement() {
  feuille('Entraînement', '', `<div class="qui2"><button data-a="mtrain"><span><b>Arène</b>Seul, avec un mannequin</span></button>${[1, 2, 3].map(n => `<button data-a="mbots${n}"><span><b>${n} vs ${n}</b>Avec des bots</span></button>`).join('')}</div><h3>Niveau des bots</h3><div class="seg" id="niveau"></div><div class="acts">${RETOUR}</div>`);
  const niv = () => seg($('niveau'), LV, cfg.lv, k => { cfg.lv = k; save(); niv(); }); niv();
}
const FEUILLES = { net: () => enLigne(), tournoi: () => tournoi(), ami: () => ami(), train: entrainement };
// On choisit d'abord son combattant, puis on entre dans le salon.
function viser(o) { fermerGroupe(); vise = o; modal(''); cfg.mode = 'multi'; openSelect(); }
const gardeSalon = { lire() { try { const g = JSON.parse(sessionStorage.getItem('fracas.salon')); return g && Date.now() - g.t < 10 * 60e3 ? g.o : null; } catch { return null; } }, noter() { try { grp && !grp.o.seul && grp.L ? sessionStorage.setItem('fracas.salon', JSON.stringify({ o: grp.o, t: Date.now() })) : sessionStorage.removeItem('fracas.salon'); } catch {} } };
function entrerMulti(v) {
  app.classList.remove('spectateur'); fermerNet(); fermerGroupe(); pvU = null; w = null; podium = null; ended = paused = 0;
  const N = grp = { o: { ...v, jeton: v.jeton || G.jeton(), lv: v.seul ? cfg.lv : 1, ch: v.jeton ? v.ch : cfg.ch[0] }, L: null, S: null, g: { moi: -1 }, lien: 1, decal: 0, attend: 0, mot: '', fin: 0 }; cfg.mode = 'multi';
  if (location.hash && !enfant) history.replaceState(null, '', location.pathname);
  modal(''); show('salon'); dessinerSalon(); const ici = f => (...a) => { if (grp === N) return f(...a); };
  N.r = G.multi(N.o, {
    lien: ici(v => { N.lien = v ? 1 : 0; etatLien(); }), salon: ici(L => { N.L = L; N.o.mode = L.mode; N.fin = performance.now() + L.fin; if (L.phase === 'salle') { N.mot = ''; if (N.o.seul && L.chef) return N.r.dire('D', 0); } gardeSalon.noter(); if (screen === 'salon') dessinerSalon(); }),
    combat: ici(g => { N.g = g; N.decal = N.attend = 0; N.compte = N.go = 0; N.mot = ''; begin(g); app.classList.toggle('spectateur', g.moi < 0); return N.S = G.groupe(w, g.moi, g.lv); }), gagnant: () => w.win,
    erreur: ici(t => { const o = N.o; quitterNet(); G.MODES[o.mode]?.tours > 1 ? tournoi(t) : enLigne(t); }),
  });
  N.T = setInterval(ici(() => { gardeSalon.noter(); if (screen === 'salon') compteSalon(); else if (N.L && N.attend > 180 && !N.L.T.flat().some(m => m.id === N.r.id && m.joue)) retourSalon(); }), 250);
}
function fermerGroupe() { if (!grp) return; const N = grp; clearInterval(N.T); grp = null; gardeSalon.noter(); N.r?.quitter(); etatLien(); }
function retourSalon() { app.classList.remove('spectateur'); modal(''); w = null; podium = null; ended = paused = 0; big(''); $('tip').textContent = ''; show('salon'); dessinerSalon(); }
const TOURS = ['Finale', 'Demi-finales', 'Quarts de finale'];
function dessinerSalon() {
  const N = grp, L = N.L, mode = L?.mode || N.o.mode, M = G.MODES[mode], S = $('salon'); S.querySelector('h2').textContent = NOMM[mode] || 'Salon'; S.dataset.mode = mode || ''; S.classList.toggle('simple', M?.tours === 1); const cl = L?.code && !N.o.seul ? L.code : ''; $('scode').hidden = !cl; $('scode').lastChild.textContent = cl; $('scode').setAttribute('aria-label', 'Code ' + cl + ', copier');
  if (!L) { $('tableau').innerHTML = ''; $('sacts').innerHTML = ''; $('sinfo').textContent = 'Connexion…'; return; }
  const moiE = L.moi / M.eq | 0, salle = L.phase === 'salle', nT = M.tours;
  const place = i => { const p = L.P[i]; if (!p) return salle ? `<button class="libre" data-q="${i}">Place libre</button>` : '<div class="libre">?</div>'; return `<div class="qui${i === L.moi ? ' moi' : ''}${p.la ? '' : ' loin'}" data-ch="${p.ch}"><b>${i === L.moi ? 'Toi' : ech(p.nom)}</b>${p.bot ? '' : i === L.moi ? '' : p.la ? '<i>joueur</i>' : '<i>absent</i>'}</div>`; };
  const equipe = (e, m, c) => `<div class="eq ${c}${e === moiE ? ' mienne' : ''}${m && m.win >= 0 ? (m.win ? m.b : m.a) === e ? ' gagne' : ' perd' : ''}">${e === undefined ? '<div class="libre">À venir</div>' : Array.from({ length: M.eq }, (_, k) => place(e * M.eq + k)).join('')}</div>`;
  const duel = (m, a, b) => `<div class="duel${m?.joue ? ' joue' : ''}">${equipe(a, m, 'a')}${nT === 1 ? '<em>VS</em>' : ''}${equipe(b, m, 'b')}${m?.joue && screen === 'salon' ? `<button class="voir" data-v="${m.id}">Regarder</button>` : ''}</div>`;
  let h = ''; for (let t = 0; t < nT; t++) { const n = L.P.length / M.eq / 2 ** (t + 1), T = L.T[t]; h += `<div class="tour">${nT > 1 ? `<h3>${TOURS[nT - 1 - t]}</h3>` : ''}${Array.from({ length: n }, (_, i) => T ? duel(T[i], T[i].a, T[i].b) : t === 0 ? duel(null, i * 2, i * 2 + 1) : duel(null)).join('')}</div>`; }
  if (nT > 1) h += `<div class="tour champ"><h3>Champion</h3>${L.champ >= 0 ? equipe(L.champ, null, 'or') : '<div class="eq or"><div class="libre">?</div></div>'}</div>`;
  $('tableau').innerHTML = h; for (const q of $('tableau').querySelectorAll('.qui')) q.prepend(faceTag(+q.dataset.ch));
  const b = []; if (salle && !N.o.seul) b.push(`<button data-s="lien">${L.ouvert ? 'Inviter un ami' : navigator.share ? 'Envoyer le lien' : 'Copier le lien'}</button>`); if (salle && L.chef) b.push('<button class="main" data-s="lancer">Lancer</button>'); if (L.phase === 'fin') b.push(!L.ouvert ? L.chef ? '<button class="main" data-s="encore">Rejouer</button>' : '' : '<button class="main" data-s="rejouer">Rejouer</button>');
  $('sacts').innerHTML = b.join(''); compteSalon();
}
function compteSalon() {
  const N = grp, L = N.L; if (!L) return; const s = Math.max(0, Math.ceil((N.fin - performance.now()) / 1000)), M = G.MODES[L.mode], n = L.P.filter(p => p && !p.bot).length, mien = L.moi / M.eq | 0; let t;
  if (L.phase === 'salle') t = !L.ouvert ? (L.chef ? (N.o.seul || n > 1 ? '' : 'Envoie le code à tes amis. ') + 'Touche une place libre pour changer. Des bots prendront le reste.' : 'La personne qui a créé le salon va lancer la partie.') : (n < 2 ? L.invite ? 'On attend tes amis. ' : 'Personne d’autre pour l’instant, invite un ami. ' : `${n} joueurs sur ${L.P.length}. `) + `Départ dans ${s} s, des bots prennent les places vides.`;
  else if (L.phase === 'fin') t = L.champ === mien ? (M.eq > 1 ? 'Ton équipe gagne, bravo !' : 'Tu es le champion, bravo !') : 'Victoire de ' + Array.from({ length: M.eq }, (_, k) => L.P[L.champ * M.eq + k].nom).join(' et ') + '.';
  else { const m = L.T[L.tour].find(m => m.a === mien || m.b === mien), perdu = !m || m.win >= 0 && (m.win ? m.b : m.a) !== mien; t = perdu ? 'Tu es éliminé. Tu peux regarder les combats en cours.' : m.win >= 0 ? 'Tu passes au tour suivant !' : 'Ton combat va commencer.'; if (L.fin) t += ` Prochain tour dans ${s} s.`; else if (m?.win >= 0 || perdu) t += ' Les autres combats se terminent.'; }
  if ($('sinfo').textContent !== t) $('sinfo').textContent = t;
}
$('squitter').onclick = () => versAccueil(quitterNet); $('scode').onclick = () => { const m = $('scode').firstChild; copier(grp.L.code, m); setTimeout(() => { m.textContent = 'Code'; }, 1500); };
$('salon').addEventListener('click', e => {
  const b = e.target.closest('button'), N = grp; if (!b || !N?.L) return; const { q, v, s } = b.dataset;
  if (q) N.r.dire('Q', +q); else if (v) N.r.dire('V', +v); else if (s === 'lancer') N.r.dire('D', 0); else if (s === 'encore') N.r.dire('N', 0); else if (s === 'rejouer') entrerMulti({ mode: N.L.mode, seul: N.o.seul });
  else if (s === 'lien') { if (N.L.ouvert) N.r.dire('A', 0); partager('#salon-' + N.L.code, 'Rejoins-moi sur brawFaFa, code ' + N.L.code, b); }
});
// Le nom des autres joueurs, écrit une fois dans une petite image
function etiquette(c, f) {
  if (!f.nomI) { const i = f.nomI = document.createElement('canvas'), x = i.getContext('2d'); i.width = 300; i.height = 44; x.font = '800 28px Rubik,sans-serif'; x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = 8; x.strokeStyle = G.INK; x.strokeText(f.nom, 150, 32); x.fillStyle = '#fff'; x.fillText(f.nom, 150, 32); }
  const s = Math.max(.6, .42 * dpr / cam.z); c.drawImage(f.nomI, f.x - 150 * s, f.y - 118 * f.ch.taille - 40 * s, 300 * s, 44 * s);
}
// Une image d'un combat à plusieurs. L'heure du serveur donne le rythme, pour que tous les appareils avancent ensemble.
function pasGroupe(inp) {
  const N = grp, S = N.S; let d = (N.r.heure() - N.g.t0) * .06 - N.decal - S.n;
  if (!S.n && d < 0) { const s = Math.ceil(-d / 60), t = s < 4 ? String(s) : N.g.tours > 1 ? TOURS[N.g.tours - 1 - N.g.tour].replace(/s( de|$)/, '$1').replace('Demi-finales', 'Demi-finale') : 'Prêts ?'; if (N.compte !== t) { N.compte = t; big(t); if (s < 4) G.sfx('bip'); } w.ev = []; return 0; }
  if (!S.n && !N.go) { N.go = 36; G.sfx('go'); big('Baston !'); } if (N.go > 1 && !--N.go) big(''); if (N.go === 1) { N.go = 0.5; big(''); }
  if (N.o.seul && d > 6) { N.decal += d; d = 0; }
  if (d < -1.5) { w.ev = []; return 0; }
  let k = d > 90 ? 24 : d > 4 && G.now % 4 === 0 ? 2 : 1, ok = 0; const ev = [], t0 = performance.now();
  while (k--) { if (!S.tick(inp)) { ev.push(...w.ev); break; } ok = 1; if (d < 90) ev.push(...w.ev); if (w.over > 100 && S.fini() || performance.now() - t0 > 14) break; }
  w.ev = ev; N.r.envoyer();
  if (ok) { if (N.attend > 40) $('tip').textContent = ''; N.attend = 0; } else { N.decal += Math.max(0, d); if (++N.attend === 41) { $('tip').textContent = 'On attend un joueur…'; tipT = 0; } }
  return ok;
}
function finCombat() {
  const N = grp, g = N.g; G.fighting = false; if (g.moi >= 0) G.sfx(w.win === moi().team ? 'win' : 'land'); if (g.tours > 1) return retourSalon();
  const h = g.moi < 0 ? 'Combat terminé' : w.win === moi().team ? 'Victoire' : 'Perdu', W = w.F.filter(f => f.team === w.win).sort((a, b) => b.S.ko - a.S.ko)[0];
  modal(`<h2>${h}</h2><canvas id="pod"></canvas><table class="serre"><tr><th>Combattant</th><th>Éjections</th><th>Dégâts</th><th>Chutes</th></tr>${w.F.map(f => `<tr style="--c:${teint(f)}"><td><b>${f.ch.nom}</b> (${ech(f.nom)})</td><td>${f.S.ko}</td><td>${Math.round(f.S.deg)}</td><td>${f.S.chutes}</td></tr>`).join('')}</table><div class="acts"><button class="main" data-a="mencore">${!N.L.ouvert && !N.o.seul ? 'Retour au salon' : 'Rejouer'}</button><button data-a="mchoix">Changer de combattant</button><button data-a="netquit">Accueil</button></div>`);
  podium = mock(W.ch, { win: 1 });
}

// --- Plein écran. L'iPhone ne le permet pas aux pages web : on y explique comment installer le jeu, ce qui revient au même.
const pleinE = () => document.fullscreenElement || document.webkitFullscreenElement, installe = () => navigator.standalone || !pleinE() && matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
async function plein() {
  const d = document, r = d.documentElement; if (pleinE()) return (d.exitFullscreen || d.webkitExitFullscreen).call(d);
  const f = r.requestFullscreen || r.webkitRequestFullscreen;
  if (f && (d.fullscreenEnabled ?? d.webkitFullscreenEnabled)) try { await f.call(r, { navigationUI: 'hide' }); screen_.lock?.('landscape').catch(() => {}); return; } catch {}
  if (screen === 'fight') { if (app.classList.contains('modal')) return; pause(); }
  const C = G.dansClaude(), P = /iPhone|iPod/.test(navigator.userAgent), suite = screen === 'fight' ? 'Reprendre' : 'Compris';
  modal(`<h2>Plein écran</h2>${C ? `<p>Le plein écran marche sur le site du jeu, ${G.SITE.slice(8)}.</p>` : `<p>${P ? 'L’iPhone réserve le plein écran aux applis.' : 'Ce navigateur ne permet pas le plein écran.'} Ajoute le jeu à ton écran d’accueil, il s’ouvrira sans les barres :</p><ol><li>Ouvre le menu de ton navigateur${P ? ' et touche Partager' : ''}.</li><li>Choisis « ${P ? 'Sur l’écran d’accueil' : 'Installer l’application » ou « Ajouter à l’écran d’accueil'} ».</li><li>Lance brawFaFa depuis sa nouvelle icône.</li></ol>`}<div class="acts"><button class="main" data-a="${screen === 'fight' ? 'play' : 'close'}">${suite}</button></div>`);
}
const screen_ = globalThis.screen?.orientation || {};
addEventListener('click', e => { if (e.target.closest('[data-full]')) plein(); });
const majPlein = () => { app.classList.toggle('installe', !!installe()); app.classList.toggle('plein', !!pleinE()); document.querySelector('nav [data-full]').textContent = pleinE() ? 'Quitter le plein écran' : 'Plein écran'; }; for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, majPlein); majPlein();

function partager(ancre, text, b) { const url = location.href.split('#')[0] + ancre; if (navigator.share) navigator.share({ title: 'brawFaFa', text, url }).catch(e => { if (e.name !== 'AbortError') copier(url, b); }); else copier(url, b); }
const ACTNET = {
  mtableau() { grp?.r.dire('V', 0); retourSalon(); }, mpublic: () => viser({ mode: vise.mode }), mamis: () => vise.mode === '1c1' ? creer() : viser({ mode: vise.mode, cree: 1 }),
  mseul: () => viser({ mode: vise.mode, seul: 1 }), mtrain: () => jouer('train'), mbots1: () => jouer('duel'), mbots2() { cfg.eq = 2; jouer('equipe'); }, mbots3() { cfg.eq = 3; jouer('equipe'); },
  mdeux: () => jouer('deux'),
  mencore() { const o = grp.o, L = grp.L; if (!L.ouvert && !o.seul) retourSalon(); else entrerMulti({ mode: L.mode, seul: o.seul }); }, mchoix() { const o = grp.o, L = grp.L; viser(!L.ouvert && !o.seul ? L.P.some((p, i) => p && !p.bot && i !== L.moi) ? { mode: L.mode, code: L.code } : { mode: L.mode, cree: 1 } : { mode: L.mode, seul: o.seul }); w = null; podium = null; },
  creer, netquit: () => versAccueil(quitterNet), netok: pret, netsel() { modal(''); w = null; podium = null; net.s = null; net.ok = net.n; envoiEtat(); openSelect(); }, netmenu() { quitterNet(); ami(); },
  copier() { copier(net.code, $('card').querySelector('[data-a=copier]')); },
  lien() { partager('#partie-' + net.code, 'Viens m’affronter sur brawFaFa, code ' + net.code, $('card').querySelector('[data-a=lien]')); },
};

// --- Téléphone à la verticale : on met en pause, et si la rotation est verrouillée on tourne le jeu lui-même.
const debout = matchMedia('(orientation: portrait)'); let horiz = null;
const enfant = location.hash.startsWith('#horizontal');
debout.addEventListener('change', () => { if (debout.matches && app.classList.contains('touch') && !horiz && !net && (!grp || grp.o.seul)) pause(); if (horiz) setTimeout(cales, 200); });
function cales() { size(); const p = debout.matches; horiz?.contentWindow.postMessage({ fracas: p ? { l: ins.t, r: ins.b, t: ins.r, b: ins.l } : ins }, '*'); }
addEventListener('message', e => {
  if (enfant && e.source === parent && e.data?.fracas) { for (const k of 'trbl') document.documentElement.style.setProperty('--' + k, (+e.data.fracas[k] || 0) + 'px'); size(); }
  if (horiz && e.source === horiz.contentWindow && e.data === 'fracas-pret') { horiz.pret = 1; cales(); }
});
if (enfant && parent !== window) parent.postMessage('fracas-pret', '*');
$('force').onclick = () => {
  if (horiz) return; G.sound({ s: 0, m: 0 }); horiz = document.createElement('iframe'); horiz.id = 'horiz'; horiz.src = 'index.html#horizontal' + (location.hash.match(/(partie|salon)-\w+$/) ? '-' + location.hash.slice(1) : ''); horiz.allow = 'autoplay; fullscreen; gamepad'; document.body.append(horiz);
  setTimeout(() => { if (horiz && !horiz.pret) { horiz.remove(); horiz = null; G.sound(cfg.snd); $('tourne').querySelector('p').textContent = 'Désactive le verrouillage de la rotation dans le centre de contrôle, puis tourne ton téléphone.'; } }, 5000);
};

// --- Boucle à pas fixe
function tick() {
  G.now++;
  if (screen !== 'fight' || !w || paused) return;
  if (tipT && !--tipT) $('tip').textContent = '';
  if (intro > 0) { intro--; if (!w.train) { const n = Math.ceil((intro - 30) / 40); big(intro > 30 ? String(n) : intro > 0 ? 'Baston !' : ''); if (intro > 30 && (intro - 30) % 40 === 39) G.sfx('bip'); if (intro === 30) G.sfx('go'); } if (intro > 30) { camera(); return; } }
  const H = G.read(w.F.filter(f => f.hum).length); let h = 0;
  if (grp) { if (!pasGroupe(app.classList.contains('modal') ? G.noInput() : H[0])) { if (w.ev.length) events(); return camera(); } }
  else if (net) { if (!pasNet(app.classList.contains('modal') ? G.noInput() : H[0])) return camera(); }
  else G.step(w, w.F.map(f => f.ai ? G.think(w, f) : f.hum ? (w.over ? G.noInput() : H[h++]) : G.noInput()));
  if (w.train) for (const f of w.F) if (f.hum && !w.U) f.ult = 100;
  events(); if (!w.cine) tickFx(); camera(); if (w.train) coach();
  if (w.over > 25) { big('Terminé'); for (const f of w.F) if (f.team === w.win && f.st === 'free' && f.gr) f.win = 1; }
  if (w.over > 100 && !ended) { ended = 1; big(''); result(); }
}
let sp = 0;
function loop(t) {
  requestAnimationFrame(loop); if (horiz) return;
  let d = Math.min(100, t - last); last = t;
  if (Math.abs(d - 16.7) < 2.5) d = 1000 / 60; // les petits écarts d'horloge feraient sauter ou doubler une image
  // Si l'appareil peine, on baisse la définition de l'image plutôt que la fluidité.
  if (screen === 'fight' && !paused) { lent = d > 24 ? lent + 1 : Math.max(0, lent - .5); if (lent > 24 && cap > 1) { cap = caps[w.F.length] = Math.max(1, cap - .25); lent = 0; size(); } }
  if (slow > 0) { slow -= d / 16.7; d *= .3; }
  acc += d; let n = 0; while (acc >= 1000 / 60 && n++ < 5) { acc -= 1000 / 60; tick(); } if (n > 5) acc = 0;
  if (!n) return;
  const st = G.padStart(); if (st && !sp) { if (app.classList.contains('modal')) $('card').querySelector('[data-a=play]')?.click(); else pause(); } sp = st;
  if (screen === 'select') preview(); else if (!paused && !ended) render();
  if (podium && ended) { const c = $('pod'); if (c) { fit(c); const x = c.getContext('2d'), z = c.height / 128; x.setTransform(1, 0, 0, 1, 0, 0); G.backdrop(x, w.stage, { x: 0, y: 0, z: 1 }, c.width, c.height); x.setTransform(z, 0, 0, z, c.width / 2, c.height * .95); G.fighter(x, podium); } }
}
show('title'); requestAnimationFrame(loop);
// Lien de partie, ou page rechargée pendant une partie. Sur téléphone à la verticale, on attend qu'il soit tourné.
{
  const g = garde.lire(), c = codeLien() || g?.code, S = location.hash.match(/salon-([a-z0-9]{6})$/i), cs = S && G.lireCodeSalon(S[1]), rs = !c && !cs && gardeSalon.lire();
  const go = () => { if (net || grp || horiz || G.dansClaude()) return; if (cs) viser({ code: cs }); else if (rs) entrerMulti({ ...rs, reprise: 1 }); else rejoindre(c); };
  if (c || cs || rs) { if (enfant || !debout.matches || !app.classList.contains('touch')) go(); else debout.addEventListener('change', go, { once: true }); }
}
G.debug = { get w() { return w; }, get net() { return net; }, get grp() { return grp; }, set intro(v) { intro = v; }, cam, cfg };
}
