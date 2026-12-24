// Clavier, manettes et commandes tactiles, ramenés au même format d'entrée : {x, y, jump, light, grab, dodge, ult}. light = Attaque, grab = Attraper.
{
const K = {}, pad = G.noInput();
const MAPS = {
  solo: { l: ['KeyA', 'ArrowLeft'], r: ['KeyD', 'ArrowRight'], u: ['KeyW', 'ArrowUp'], d: ['KeyS', 'ArrowDown'], jump: ['Space', 'KeyW', 'ArrowUp'], light: ['KeyJ', 'KeyX', 'Numpad1'], grab: ['KeyK', 'KeyC', 'Numpad2'], dodge: ['KeyL', 'KeyV', 'ShiftLeft', 'ShiftRight', 'Numpad3'], ult: ['KeyI', 'KeyB', 'Numpad0'] },
  p1: { l: ['KeyA'], r: ['KeyD'], u: ['KeyW'], d: ['KeyS'], jump: ['KeyW', 'Space'], light: ['KeyF'], grab: ['KeyG'], dodge: ['KeyH'], ult: ['KeyR'] },
  p2: { l: ['ArrowLeft'], r: ['ArrowRight'], u: ['ArrowUp'], d: ['ArrowDown'], jump: ['ArrowUp'], light: ['KeyK', 'Numpad1'], grab: ['KeyL', 'Numpad2'], dodge: ['Semicolon', 'Numpad3'], ult: ['KeyO', 'Numpad0'] },
};
const used = new Set(Object.values(MAPS).flatMap(m => Object.values(m).flat()));
addEventListener('keydown', e => { if (G.fighting && used.has(e.code) && !e.ctrlKey && !e.metaKey) e.preventDefault(); K[e.code] = 1; });
addEventListener('keyup', e => { K[e.code] = 0; });
addEventListener('blur', () => { for (const k in K) K[k] = 0; });
const on = l => l.some(c => K[c]) ? 1 : 0;
const keys = m => ({ x: on(m.r) - on(m.l), y: on(m.d) - on(m.u), jump: on(m.jump), light: on(m.light), grab: on(m.grab), dodge: on(m.dodge), ult: on(m.ult) });
function pads() {
  try { return [...(navigator.getGamepads?.() || [])].filter(g => g && g.connected); } catch { return []; }
}
function gp(g) {
  const b = i => g.buttons[i]?.pressed ? 1 : 0, z = v => Math.abs(v) < .28 ? 0 : v;
  return { x: z(g.axes[0] || 0) || b(15) - b(14), y: z(g.axes[1] || 0) || b(13) - b(12), jump: b(0), light: b(2), grab: b(1) || b(4), dodge: b(5) || b(7), ult: b(3) || b(6) };
}
const merge = (...a) => a.reduce((r, i) => ({ x: r.x || i.x, y: r.y || i.y, jump: r.jump || i.jump, light: r.light || i.light, grab: r.grab || i.grab, dodge: r.dodge || i.dodge, ult: r.ult || i.ult }), G.noInput());
// n = nombre de joueurs humains
G.read = n => {
  const g = pads();
  if (n < 2) return [merge(keys(MAPS.solo), pad, ...g.map(gp))];
  const a = g.length > 1 ? gp(g[0]) : G.noInput(), b = g.length > 1 ? gp(g[1]) : g[0] ? gp(g[0]) : G.noInput();
  return [merge(keys(MAPS.p1), pad, a), merge(keys(MAPS.p2), b)];
};
G.padStart = () => pads().some(g => g.buttons[9]?.pressed);

const app = document.getElementById('app'), st = document.getElementById('stick'), bt = document.getElementById('btns'), P = document.getElementById('pad');
let haut = 0, sid = null, ox = 0, oy = 0; const ptr = new Map(), els = [...bt.children];
const setTouch = () => app.classList.add('touch');
if (matchMedia('(pointer: coarse)').matches) setTouch();
addEventListener('pointerdown', e => { if (e.pointerType === 'touch') setTouch(); }, true);
addEventListener('keydown', e => { if (G.fighting && used.has(e.code) && !matchMedia('(pointer: coarse)').matches) app.classList.remove('touch'); });
function stick(e) {
  let x = e.clientX - ox, y = e.clientY - oy; const d = Math.hypot(x, y), R = 46;
  if (d > R) { x *= R / d; y *= R / d; }
  st.style.setProperty('--kx', x + 'px'); st.style.setProperty('--ky', y + 'px');
  x /= R; y /= R; pad.x = Math.abs(x) < .28 ? 0 : Math.max(-1, Math.min(1, x * 1.25)); pad.y = Math.abs(y) < .42 ? 0 : y;
  // Sauter : pousser le joystick vers le haut. Pour ressauter en l'air, on redescend un peu puis on remonte.
  if (!haut && y < -.6) haut = 1; else if (haut && y > -.38) haut = 0; pad.jump = haut;
}
function release() { sid = null; haut = 0; pad.x = pad.y = pad.jump = 0; app.dataset.held = 0; for (const v of ['--sx', '--sy', '--kx', '--ky']) st.style.removeProperty(v); }
function press() {
  for (const b of els) { const v = [...ptr.values()].includes(b) ? 1 : 0; if (v && !pad[b.dataset.b]) try { navigator.vibrate?.(8); } catch {} pad[b.dataset.b] = v; b.classList.toggle('on', !!v); }
}
function near(e) { let m = null, md = 1e9; for (const b of els) { if (!b.offsetWidth) continue; const r = b.getBoundingClientRect(), d = Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2); if (d < md) { md = d; m = b; } } return md < m.offsetWidth * .8 ? m : null; }
P.addEventListener('pointerdown', e => {
  e.preventDefault(); try { P.setPointerCapture(e.pointerId); } catch {}
  const r = st.getBoundingClientRect();
  if (e.clientX < r.right && sid === null) { sid = e.pointerId; ox = e.clientX; oy = e.clientY; app.dataset.held = 1; st.style.setProperty('--sx', ox - r.x + 'px'); st.style.setProperty('--sy', oy - r.y + 'px'); stick(e); }
  else { ptr.set(e.pointerId, near(e)); press(); }
});
P.addEventListener('pointermove', e => { if (e.pointerId === sid) stick(e); else if (ptr.has(e.pointerId)) { ptr.set(e.pointerId, near(e)); press(); } });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) P.addEventListener(n, e => { if (e.pointerId === sid) release(); else if (ptr.delete(e.pointerId)) press(); });
G.resetPad = () => { release(); ptr.clear(); press(); };
for (const n of ['touchstart', 'touchmove']) P.addEventListener(n, e => e.preventDefault(), { passive: false });
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('contextmenu', e => { if (G.fighting) e.preventDefault(); });
}
