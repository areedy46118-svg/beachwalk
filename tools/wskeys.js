// Headless (PB_PAGE=sam_pose.html, &run=/tools/wskeys.js): the W/S own-axis option — his right hand's dot picked, W/S turn his wrist about
// its own X, then its own Y, by real key presses; kept as a change through the move.
const log = (...a) => console.log('[PB] ' + a.join(' '));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let I = null; for (let i = 0; i < 240 && !(I && I.ANIM && I.ANIM.data.Idle && I.kat()); i++) { await wait(250); I = window.__samIn && window.__samIn(); }
const { ANIM, THREE, B, animPose } = I; const cv = document.querySelector('canvas'); cv.setPointerCapture = () => {}; cv.releasePointerCapture = () => {};
ANIM.cur = 'Idle'; ANIM.playing = false; ANIM.t = 0.3; window.__samBump(); await wait(400);
const dot = window.__samDrag.dots().find((d) => /^Right hand/.test(d.userData.name)), cam = window.__samDrag.cam(), r = cv.getBoundingClientRect();
const v = dot.position.clone().project(cam), x = r.left + (v.x + 1) / 2 * r.width, y = r.top + (1 - v.y) / 2 * r.height;
const ev = (type, X, Y) => cv.dispatchEvent(new PointerEvent(type, { clientX: X, clientY: Y, button: 0, buttons: type === 'pointerup' ? 0 : 1, pointerId: 1, bubbles: true }));
ev('pointerdown', x, y); await wait(30); ev('pointerup', x, y); await wait(200);
log('picked', document.getElementById('sel') ? document.getElementById('sel').textContent : '?');
const hand = B.Hand_R, ang = (a, b) => 2 * Math.acos(Math.min(1, Math.abs(a.dot(b)))) * 180 / Math.PI;
const key = (k) => { window.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })); window.dispatchEvent(new KeyboardEvent('keyup', { key: k, bubbles: true })); };
for (const [mode, k] of [[1, 'w'], [2, 's']]) {
  const btn = document.getElementById('wsMode'); while (!btn.textContent.includes(mode === 1 ? 'own X' : 'own Y')) btn.click();
  animPose(0.3); const q0 = hand.quaternion.clone();
  for (let i = 0; i < 3; i++) { key(k); await wait(30); }
  await wait(200); animPose(0.3); const q1 = hand.quaternion.clone(), d = q0.clone().invert().multiply(q1);
  const ax = new THREE.Vector3(d.x, d.y, d.z).normalize();
  log(btn.textContent, '| three', k.toUpperCase(), 'presses turned his wrist', ang(q0, q1).toFixed(1), '° about its own', ax.toArray().map((n) => n.toFixed(2)).join(','), '| kept as a change through the move:', (ANIM.keys.Idle || []).some((kk) => kk.bones[hand.name]));
}
log('DONE');
