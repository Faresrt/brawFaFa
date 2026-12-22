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
G.sound = o => { on = o; if (!ac) return; out.gain.value = on.s ? .55 : 0; mus.gain.value = on.m ? .2 : 0; };
function tone(f0, f1, t, v, type = 'square', to = out, at = ac.currentTime) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), at + t); g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.001, at + t); o.connect(g).connect(to); o.start(at); o.stop(at + t + .02); }
function noise(f0, f1, t, v, type = 'lowpass', to = out, at = ac.currentTime) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nz; b.type = type; b.frequency.setValueAtTime(f0, at); b.frequency.exponentialRampToValueAtTime(Math.max(30, f1), at + t); g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.001, at + t); s.connect(b).connect(g).connect(to); s.start(at, Math.random() * .5, t + .05); }
const F = {
  hit: v => { const k = Math.min(1, v / 26); noise(2600 - k * 1200, 200, .09 + k * .16, .5 + k * .5); tone(190 - k * 70, 45, .12 + k * .2, .5 + k * .4, 'triangle'); if (k > .7) tone(900, 120, .16, .16, 'sawtooth'); },
  swing: () => noise(900, 2600, .1, .16, 'bandpass'), sig: () => { noise(400, 3000, .2, .26, 'bandpass'); tone(140, 420, .18, .12, 'sawtooth'); },
  jump: () => tone(260, 520, .1, .12, 'triangle'), land: () => noise(500, 90, .09, .25), dodge: () => noise(3000, 700, .13, .2, 'bandpass'),
  boom: () => { noise(1600, 60, .5, 1); tone(110, 30, .45, .8, 'sine'); }, ko: () => { noise(4000, 60, .8, 1); tone(500, 40, .7, .4, 'sawtooth'); tone(90, 28, .8, .8, 'sine'); },
  ult: () => { noise(200, 5000, .55, .5, 'bandpass'); tone(110, 880, .55, .3, 'sawtooth'); tone(55, 55, .9, .7, 'sine'); }, zap: () => { noise(6000, 1500, .1, .4, 'highpass'); tone(1400, 160, .1, .2, 'sawtooth'); }, nom: () => [0, 7, 12].forEach((n, i) => tone(523 * 2 ** (n / 12), 523 * 2 ** (n / 12), .16, .18, 'square', out, ac.currentTime + i * .06)), pret: () => { tone(660, 1320, .25, .18, 'triangle'); },
  casse: () => { noise(900, 70, .38, .9); tone(150, 38, .3, .7, 'triangle'); noise(3500, 700, .16, .35, 'bandpass'); }, fissure: () => noise(2600, 500, .08, .3, 'bandpass'), geant: () => { tone(48, 72, 1.5, .9, 'sawtooth'); tone(72, 50, 1.6, .6, 'sine'); noise(300, 1400, 1.2, .5, 'bandpass'); }, arme: () => { tone(880, 1320, .06, .13, 'triangle'); noise(5000, 2500, .07, .16, 'highpass'); },
  ui: () => tone(520, 700, .06, .14, 'triangle'), go: () => { tone(392, 392, .12, .25); tone(784, 784, .3, .22, 'square', out, ac.currentTime + .1); }, bip: () => tone(330, 330, .12, .2), win: () => [0, 4, 7, 12, 16].forEach((n, i) => tone(330 * 2 ** (n / 12), 330 * 2 ** (n / 12), .32, .2, 'triangle', out, ac.currentTime + i * .11)),
};
G.sfx = (n, v) => { if (ac && ac.state === 'running' && on.s) try { F[n](v); } catch {} };
// Boucle rythmée de 4 mesures, plus dense en combat.
const N = n => 55 * 2 ** (n / 12), B = [0, 0, 3, 5], RF = [12, 0, 15, 19, 0, 22, 19, 0, 24, 0, 22, 19, 0, 15, 17, 0];
function tick() {
  if (ac.state !== 'running' || document.hidden) { next = ac.currentTime + .1; return; }
  if (next < ac.currentTime) next = ac.currentTime + .05;
  while (next < ac.currentTime + .18) {
    const i = step % 16, b = B[(step >> 4) % 4], hot = G.fighting;
    if (on.m) {
      if (i % 4 === 0) { tone(130, 40, .16, .9, 'sine', mus, next); }
      if (i % 8 === 4) noise(2400, 900, .13, .5, 'bandpass', mus, next);
      if (hot && i % 2) noise(8000, 6000, .035, .2, 'highpass', mus, next);
      if ([0, 3, 6, 8, 11, 14].includes(i)) tone(N(b), N(b), .15, .55, 'sawtooth', mus, next);
      const r = RF[(i + (step >> 5) % 2 * 4) % 16]; if (r && (hot || i % 4 === 0)) tone(N(r + b + 12), N(r + b + 12), .17, .2, hot ? 'square' : 'triangle', mus, next);
    }
    step++; next += 60 / (hot ? 138 : 112) / 4;
  }
}
}
