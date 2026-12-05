// Headless (PB_PAGE=sam_pose.html, &run=/tools/samheadslide.js): the dot on top of his head, grabbed and dragged sideways with real
// pointer events — his head slides (its top moves, the way it faces does not), and it is still there once the move is worked out again.
const log = (...a) => console.log('[PB] ' + a.join(' '));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let I = null; for (let i = 0; i < 200 && !(I && I.ANIM && I.ANIM.data.Idle && I.kat()); i++) { await wait(250); I = window.__samIn && window.__samIn(); }
const { ANIM, THREE, model, animPose, B } = I;
const cv = document.querySelector('canvas'); cv.setPointerCapture = () => {}; cv.releasePointerCapture = () => {};
for (const mv of ['Idle', 'Swing']) {
  ANIM.cur = mv; ANIM.playing = false; ANIM.t = 0.3; window.__samBump(); await wait(400);
  const dot = window.__samDrag.dots().find((d) => /^Head top/.test(d.userData.name)); if (!dot) { log('no head-top dot'); break; }
  const cam = window.__samDrag.cam();
  const top0 = dot.position.clone(), hw0 = B.Head.getWorldQuaternion(new THREE.Quaternion());
  const r = cv.getBoundingClientRect(); const scr = (p) => { const v = p.clone().project(cam); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; };
  const [x, y] = scr(top0);
  const ev = (type, X, Y) => cv.dispatchEvent(new PointerEvent(type, { clientX: X, clientY: Y, button: 0, buttons: type === 'pointerup' ? 0 : 1, pointerId: 1, bubbles: true }));
  ev('pointerdown', x, y); await wait(50); const picked = window.__samDrag.drag && window.__samDrag.drag.d.userData.name;
  for (let k = 1; k <= 6; k++) { ev('pointermove', x + k * 12, y); await wait(40); }
  ev('pointerup', x + 72, y); window.dispatchEvent(new PointerEvent('pointerup', { clientX: x + 72, clientY: y, pointerId: 1 })); await wait(300);
  animPose(0.3); model.updateMatrixWorld(true);
  const hw1 = B.Head.getWorldQuaternion(new THREE.Quaternion()), ang = 2 * Math.acos(Math.min(1, Math.abs(hw0.dot(hw1)))) * 180 / Math.PI;
  const keys = (ANIM.keys[mv] || []).flatMap((k) => Object.keys(k.bones)).filter((n) => /spine00[46]/.test(n));
  log(mv, '| grabbed:', picked, '| your changes on', keys.join(','), '| head turned in the world', ang.toFixed(2) + '°');
  // the head's own place, before and after, at that moment
  const save = JSON.stringify(ANIM.keys[mv]); ANIM.keys[mv] = []; window.__samBump(); animPose(0.3); model.updateMatrixWorld(true); const h0 = new THREE.Vector3(); B.Head.getWorldPosition(h0);
  ANIM.keys[mv] = JSON.parse(save); window.__samBump(); animPose(0.3); model.updateMatrixWorld(true); const h1 = new THREE.Vector3(); B.Head.getWorldPosition(h1);
  log('   his head slid', (h1.distanceTo(h0) * 100).toFixed(1), 'cm (sideways', (Math.abs(h1.x - h0.x) * 100).toFixed(1), 'cm, up/down', ((h1.y - h0.y) * 100).toFixed(1), 'cm) and it stays: through the move his head faces within',
    (() => { let w = 0; const W = []; for (let i = 0; i < 12; i++) { animPose(i / 12); model.updateMatrixWorld(true); W.push(B.Head.getWorldQuaternion(new THREE.Quaternion())); } ANIM.keys[mv] = []; window.__samBump(); for (let i = 0; i < 12; i++) { animPose(i / 12); model.updateMatrixWorld(true); const q = B.Head.getWorldQuaternion(new THREE.Quaternion()); w = Math.max(w, 2 * Math.acos(Math.min(1, Math.abs(q.dot(W[i])))) * 180 / Math.PI); } ANIM.keys[mv] = JSON.parse(save); window.__samBump(); return w.toFixed(1); })() + '° of how it faced before');
}
log('DONE');
