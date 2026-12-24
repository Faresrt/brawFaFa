// Sons et musique entièrement synthétisés.
{
let ac, out, mus, nz, on = { s: 1, m: 1 }, timer, step = 0, next = 0;
function init() {
  if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; }
  const K = window.AudioContext || window.webkitAudioContext; if (!K) return;
  ac = new K(); out = ac.createGain(); mus = ac.createGain(); const lim = ac.createDynamicsCompressor(); out.connect(lim); mus.connect(lim); lim.connect(ac.destination);
  nz = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  G.sound(on); next = ac.currentTime + .1; timer = setInterval(tick, 60);
}
for (const e of ['pointerup', 'keydown', 'click', 'touchend']) addEventListener(e, () => { try { init(); } catch { ac = null; } }, true);
G.sound = o => { on = o; if (!ac) return; out.gain.value = on.s ? .55 : 0; mus.gain.value = on.m ? .24 : 0; };
function tone(f0, f1, t, v, type = 'square', to = out, at = ac.currentTime) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), at + t); g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.001, at + t); o.connect(g).connect(to); o.start(at); o.stop(at + t + .02); }
function noise(f0, f1, t, v, type = 'lowpass', to = out, at = ac.currentTime) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nz; b.type = type; b.frequency.setValueAtTime(f0, at); b.frequency.exponentialRampToValueAtTime(Math.max(30, f1), at + t); g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.001, at + t); s.connect(b).connect(g).connect(to); s.start(at, Math.random() * .5, t + .05); }
const F = {
  hit: v => { const k = Math.min(1, v / 26); noise(2600 - k * 1200, 200, .09 + k * .16, .5 + k * .5); tone(190 - k * 70, 45, .12 + k * .2, .5 + k * .4, 'triangle'); if (k > .7) tone(900, 120, .16, .16, 'sawtooth'); },
  swing: () => noise(900, 2600, .1, .16, 'bandpass'), sig: () => { noise(400, 3000, .2, .26, 'bandpass'); tone(140, 420, .18, .12, 'sawtooth'); },
  prise: () => { noise(1800, 300, .09, .5); tone(240, 90, .12, .4, 'triangle'); }, parade: () => { tone(1250, 1900, .22, .3, 'triangle'); tone(1880, 1880, .3, .16, 'sine'); noise(6000, 3000, .08, .4, 'highpass'); },
  jump: () => tone(260, 520, .1, .12, 'triangle'), land: () => noise(500, 90, .09, .25), dodge: () => noise(3000, 700, .13, .2, 'bandpass'),
  boom: () => { noise(1600, 60, .5, 1); tone(110, 30, .45, .8, 'sine'); }, ko: () => { noise(4000, 60, .8, 1); tone(500, 40, .7, .4, 'sawtooth'); tone(90, 28, .8, .8, 'sine'); },
  ult: () => { noise(200, 5000, .55, .5, 'bandpass'); tone(110, 880, .55, .3, 'sawtooth'); tone(55, 55, .9, .7, 'sine'); }, zap: () => { noise(6000, 1500, .1, .4, 'highpass'); tone(1400, 160, .1, .2, 'sawtooth'); }, nom: () => [0, 7, 12].forEach((n, i) => tone(523 * 2 ** (n / 12), 523 * 2 ** (n / 12), .16, .18, 'square', out, ac.currentTime + i * .06)), pret: () => { tone(660, 1320, .25, .18, 'triangle'); },
  casse: () => { noise(900, 70, .38, .9); tone(150, 38, .3, .7, 'triangle'); noise(3500, 700, .16, .35, 'bandpass'); }, fissure: () => noise(2600, 500, .08, .3, 'bandpass'), geant: () => { tone(48, 72, 1.5, .9, 'sawtooth'); tone(72, 50, 1.6, .6, 'sine'); noise(300, 1400, 1.2, .5, 'bandpass'); }, arme: () => { tone(880, 1320, .06, .13, 'triangle'); noise(5000, 2500, .07, .16, 'highpass'); },
  ui: () => tone(520, 700, .06, .14, 'triangle'), go: () => { tone(392, 392, .12, .25); tone(784, 784, .3, .22, 'square', out, ac.currentTime + .1); }, bip: () => tone(330, 330, .12, .2), win: () => [0, 4, 7, 12, 16].forEach((n, i) => tone(330 * 2 ** (n / 12), 330 * 2 ** (n / 12), .32, .2, 'triangle', out, ac.currentTime + i * .11)),
};
G.sfx = (n, v) => { if (ac && ac.state === 'running' && on.s) try { F[n](v); } catch {} };
// Musique : un couplet et un refrain de huit mesures chacun. Calme et légère dans les menus, complète en combat,
// avec une couche de plus quand le géant se réveille. Chaque arène a sa hauteur, son tempo et son timbre.
const N = n => 55 * 2 ** (n / 12);
const ACC = [[0, 3], [-4, 4], [3, 4], [-2, 4]], ACC2 = [[-4, 4], [-2, 4], [0, 3], [-5, 4]]; // [racine, tierce], une mesure chacun
const lire = t => t.trim().split(/[\s|]+/).map(v => v === '.' ? null : +v);
// Seize doubles croches par mesure ; les nombres sont des demi-tons au-dessus du la grave.
const COUPLET = lire(`36 . . 36 . 39 . 43 . 41 . 39 . 36 . . | 41 . . 41 . 39 . 36 . 32 . 36 . 39 . . | 43 . . 43 . 46 . 48 . 46 . 43 . 39 . . | 41 . 43 . 41 . 38 . 34 . 38 . 41 . 43 .
 | 36 . . 36 . 39 . 43 . 41 . 39 . 36 . . | 41 . . 41 . 44 . 48 . 44 . 41 . 39 . . | 43 . . 46 . 48 . 51 . 48 . 46 . 43 . . | 46 . 43 . 41 . 38 . 41 . 41 43 . 46 . .`);
const REFRAIN = lire(`48 . . 48 . . 48 . 51 . . 48 . . 44 . | 46 . . 46 . . 46 . 50 . . 46 . . 43 . | 48 . . 51 . . 55 . 53 . 51 . 48 . . . | 47 . . 50 . . 52 . 50 . 47 . 43 . . .
 | 48 . . 48 . . 48 . 51 . . 53 . . 51 . | 50 . . 50 . . 50 . 53 . . 55 . . 53 . | 55 . 53 . 51 . 48 . 51 . 48 . 46 . 43 . | 43 . 47 . 50 . 47 . 50 . 52 . 55 . 59 .`);
// ton, tempo de combat, timbre du thème
const STYLE = { kites: [0, 148, 'square'], baleine: [-2, 144, 'triangle'], forge: [-3, 152, 'sawtooth'], abysses: [-4, 142, 'triangle'], toits: [2, 150, 'square'], orbite: [-5, 146, 'sawtooth'], neige: [3, 148, 'triangle'], canyon: [-1, 156, 'square'], neon: [1, 152, 'sawtooth'] };
let pompe, basse, echo, fort = 0;
function brancher() {
  // La grosse caisse creuse un instant le reste (pompe) ; le thème passe par un écho.
  pompe = ac.createGain(); pompe.connect(mus); basse = ac.createBiquadFilter(); basse.type = 'lowpass'; basse.frequency.value = 900; basse.Q.value = 5; basse.connect(pompe);
  echo = ac.createGain(); echo.connect(pompe); const d = ac.createDelay(1), r = ac.createGain(), f = ac.createBiquadFilter(); d.delayTime.value = .3; r.gain.value = .3; f.type = 'lowpass'; f.frequency.value = 2600; echo.connect(d); d.connect(f); f.connect(r); r.connect(d); r.connect(pompe);
}
function note(n, t, v, type, to, at, lie) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = N(n); if (lie) o.detune.value = lie; g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(v, at + .008); g.gain.setValueAtTime(v, at + t * .55); g.gain.exponentialRampToValueAtTime(.001, at + t); o.connect(g).connect(to); o.start(at); o.stop(at + t + .02); }
function pas(at, dt, S, hot) {
  const i = step % 16, m = (step >> 4) % 16, ref = m > 7, [r, tierce] = (ref ? ACC2 : ACC)[m % 4], [ton, , timbre] = S, b = r + ton, fin = m % 8 === 7, geant = hot && G.geantEveil;
  // Batterie
  if (i % 4 === 0 && !(fin && i > 11)) { tone(165, 42, .19, 1, 'sine', mus, at); pompe.gain.setValueAtTime(.35, at); pompe.gain.linearRampToValueAtTime(1, at + dt * 3.2); }
  if (hot && (i === 7 || i === 10 && m % 2)) tone(150, 44, .13, .6, 'sine', mus, at);
  if (i % 8 === 4) { noise(1900, 1500, .17, hot ? .75 : .4, 'bandpass', mus, at); tone(230, 150, .1, hot ? .4 : .2, 'triangle', mus, at); }
  if (fin && i > 7 && hot) noise(1200 + i * 120, 1500, .08, .22 + (i - 8) * .05, 'bandpass', mus, at);
  if (i % 4 === 2) noise(9000, 7000, .1, hot ? .34 : .16, 'highpass', mus, at); else if (hot) noise(10000, 8000, .03, i % 2 ? .13 : .2, 'highpass', mus, at);
  if (hot && step % 128 === 0) noise(7000, 2500, 1.1, .4, 'highpass', mus, at);
  // Basse en octaves, qui galope entre les coups de grosse caisse
  if (hot ? i % 4 : [2, 3, 6, 10, 11, 14].includes(i)) note(b + (i % 4 === 2 ? 12 : 0), dt * .95, hot ? .6 : .42, 'sawtooth', basse, at);
  // Accords plaqués à contretemps, puis arpège
  if (i === 0 || i === 6 || i === 12) for (const [k, n] of [b + 24, b + 24 + tierce, b + 31].entries()) note(n, dt * (i ? 1.6 : 2.4), .15, 'sawtooth', pompe, at, k * 7 - 7);
  if (hot || !ref) { const A = [0, tierce, 7, 12, 7, tierce, 12, 7]; if (hot || i % 2 === 0) note(b + 36 + A[(step + (i >> 3)) % 8] + (geant && i % 2 ? 12 : 0), dt * .8, geant ? .17 : .12, 'square', pompe, at); }
  // Thème : en entier pendant le combat, à la moitié des notes et tout doux dans les menus
  const T = ref ? REFRAIN : COUPLET, n = T[(m % 8) * 16 + i]; if (n === null || !hot && m % 4 > 1) return;
  let l = 1; while (l < 4 && T[(m % 8) * 16 + i + l] === null) l++;
  note(n + ton, dt * l * .95, hot ? .42 : .34, hot ? timbre : 'triangle', echo, at); if (hot) note(n + ton + (ref ? 12 : 0), dt * l * .9, ref ? .18 : .2, ref ? 'triangle' : timbre, echo, at, 9);
}
function tick() {
  if (ac.state !== 'running' || document.hidden) { next = ac.currentTime + .1; return; }
  if (next < ac.currentTime) next = ac.currentTime + .05;
  if (!pompe) brancher(); const hot = !!G.fighting; if (hot !== fort) { fort = hot; step = hot ? 0 : step >> 7 << 7; } // le combat commence sur le premier temps
  const S = STYLE[G.arene] || STYLE.kites, dt = 60 / (hot ? S[1] + (G.geantEveil ? 8 : 0) : 122) / 4;
  while (next < ac.currentTime + .18) { if (on.m) try { pas(next, dt, hot ? S : STYLE.kites, hot); } catch {} step++; next += dt; }
}
}
