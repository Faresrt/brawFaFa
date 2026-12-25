// Sons synthétisés, et musique d'orchestre.
{
let ac, out, mus, nz, on = { s: 1, m: 1 };
function init() {
  if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; }
  const K = window.AudioContext || window.webkitAudioContext; if (!K) return;
  ac = new K(); out = ac.createGain(); mus = ac.createGain(); const lim = ac.createDynamicsCompressor(); out.connect(lim); mus.connect(lim); lim.connect(ac.destination);
  nz = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  G.sound(on); setInterval(tick, 120);
}
for (const e of ['pointerup', 'keydown', 'click', 'touchend']) addEventListener(e, () => { try { init(); } catch { ac = null; } }, true);
G.sound = o => { on = o; if (!ac) return; out.gain.value = on.s ? .55 : 0; mus.gain.value = on.m ? .42 : 0; };
function tone(f0, f1, t, v, type = 'square', to = out, at = ac.currentTime) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), at + t); g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.001, at + t); o.connect(g).connect(to); o.start(at); o.stop(at + t + .02); }
function noise(f0, f1, t, v, type = 'lowpass', to = out, at = ac.currentTime) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nz; b.type = type; b.frequency.setValueAtTime(f0, at); b.frequency.exponentialRampToValueAtTime(Math.max(30, f1), at + t); g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.001, at + t); s.connect(b).connect(g).connect(to); s.start(at, Math.random() * .5, t + .05); }
const F = {
  hit: v => { const k = Math.min(1, v / 26); noise(2600 - k * 1200, 200, .09 + k * .16, .5 + k * .5); tone(190 - k * 70, 45, .12 + k * .2, .5 + k * .4, 'triangle'); if (k > .7) tone(900, 120, .16, .16, 'sawtooth'); },
  swing: () => noise(900, 2600, .1, .16, 'bandpass'), sig: () => { noise(400, 3000, .2, .26, 'bandpass'); tone(140, 420, .18, .12, 'sawtooth'); },
  prise: () => { noise(1800, 300, .09, .5); tone(240, 90, .12, .4, 'triangle'); }, parade: () => { tone(1250, 1900, .22, .3, 'triangle'); tone(1880, 1880, .3, .16, 'sine'); noise(6000, 3000, .08, .4, 'highpass'); },
  jump: () => tone(260, 520, .1, .12, 'triangle'), land: () => noise(500, 90, .09, .25), dodge: () => noise(3000, 700, .13, .2, 'bandpass'),
  boom: () => { noise(1600, 60, .5, 1); tone(110, 30, .45, .8, 'sine'); }, ko: () => { noise(4000, 60, .8, 1); tone(500, 40, .7, .4, 'sawtooth'); tone(90, 28, .8, .8, 'sine'); },
  ult: () => { noise(200, 5000, .55, .5, 'bandpass'); tone(110, 880, .55, .3, 'sawtooth'); tone(55, 55, .9, .7, 'sine'); }, zap: () => { noise(6000, 1500, .1, .4, 'highpass'); tone(1400, 160, .1, .2, 'sawtooth'); }, nom: () => [0, 7, 12].forEach((n, i) => tone(523 * 2 ** (n / 12), 523 * 2 ** (n / 12), .16, .3, 'triangle', out, ac.currentTime + i * .06)), pret: () => { tone(660, 1320, .25, .18, 'triangle'); },
  casse: () => { noise(900, 70, .38, .9); tone(150, 38, .3, .7, 'triangle'); noise(3500, 700, .16, .35, 'bandpass'); }, fissure: () => noise(2600, 500, .08, .3, 'bandpass'), geant: () => { tone(48, 72, 1.5, .9, 'sawtooth'); tone(72, 50, 1.6, .6, 'sine'); noise(300, 1400, 1.2, .5, 'bandpass'); }, arme: () => { tone(880, 1320, .06, .13, 'triangle'); noise(5000, 2500, .07, .16, 'highpass'); },
  ui: () => tone(520, 700, .06, .14, 'triangle'), go: () => { tone(392, 392, .12, .4, 'triangle'); tone(784, 784, .3, .36, 'triangle', out, ac.currentTime + .1); }, bip: () => tone(330, 330, .12, .34, 'triangle'), win: () => [0, 4, 7, 12, 16].forEach((n, i) => tone(330 * 2 ** (n / 12), 330 * 2 ** (n / 12), .32, .2, 'triangle', out, ac.currentTime + i * .11)),
};
G.sfx = (n, v) => { if (ac && ac.state === 'running' && on.s) try { F[n](v); } catch {} };
// Musique : quatre morceaux d'orchestre en boucle (public/musique, composés par outils/musique.py). Un pour l'accueil, trois pour les
// combats selon l'arène. Un morceau n'est téléchargé que quand on en a besoin.
const MORCEAU = { kites: 'heros', baleine: 'heros', neige: 'heros', forge: 'ombre', abysses: 'ombre', orbite: 'ombre', toits: 'cavale', canyon: 'cavale', neon: 'cavale' };
// Chaque fichier a une petite marge avant et après la boucle, car le MP3 décale un peu le début selon le navigateur.
const MARGE = .1, DUREE = { accueil: 1200 / 21, heros: 384 / 7, ombre: 300 / 7, cavale: 800 / 13 };
const pistes = {}; let joue = null;
function piste(n) {
  const p = pistes[n]; if (p && !(p.rate && performance.now() - p.rate > 8000)) return p.son;
  const q = pistes[n] = { son: null, rate: 0 };
  fetch(`musique/${n}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => new Promise((ok, non) => ac.decodeAudioData(b, ok, non))).then(b => {
    q.son = b; for (const k in pistes) if (k !== n && k !== 'accueil' && k !== joue?.n) delete pistes[k]; // un morceau décodé prend de la place
  }).catch(() => { q.rate = performance.now(); });
  return null;
}
function arreter(t) { if (!joue) return; const { s, g } = joue, a = ac.currentTime; joue = null; g.gain.cancelScheduledValues(a); g.gain.setTargetAtTime(0, a, t / 3); s.stop(a + t * 2); }
function lancer(n, son) {
  arreter(.7); const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), a = ac.currentTime;
  s.buffer = son; s.loop = true; s.loopStart = MARGE; s.loopEnd = MARGE + DUREE[n]; f.type = 'lowpass'; f.frequency.value = 20000; f.Q.value = .4; g.gain.setValueAtTime(.0001, a); g.gain.exponentialRampToValueAtTime(1, a + .4);
  s.connect(f); f.connect(g); g.connect(mus); s.start(a, MARGE); joue = { n, s, f, g, doux: 0, vite: 0 };
}
function tick() {
  if (ac.state !== 'running') return; if (!on.m) return arreter(.2);
  const ecran = document.getElementById('app').dataset.screen, combat = ecran === 'fight', n = combat ? MORCEAU[G.arene] || 'heros' : 'accueil';
  if (joue?.n !== n) { const b = piste(n); if (b) lancer(n, b); } else if (ecran === 'select' && MORCEAU[G.arene]) piste(MORCEAU[G.arene]);
  if (!joue) return; const doux = combat && !G.fighting ? 1 : 0, vite = combat && G.geantEveil ? 1 : 0, a = ac.currentTime;
  if (doux !== joue.doux) { joue.doux = doux; joue.f.frequency.setTargetAtTime(doux ? 700 : 20000, a, .12); } // en pause, l'orchestre s'éloigne
  if (vite !== joue.vite) { joue.vite = vite; joue.s.playbackRate.setTargetAtTime(vite ? 1.0595 : 1, a, .3); } // le géant se réveille : un demi-ton plus haut, et plus vite
}
// Page cachée : tout se tait.
document.addEventListener('visibilitychange', () => { if (ac) (document.hidden ? ac.suspend() : ac.resume()).catch(() => {}); });
}
