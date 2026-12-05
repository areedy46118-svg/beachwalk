// Headless (PB_PAGE=sam_pose.html or stk_pose.html, &run=/tools/heelcheck.js): the right heel's dot dragged up (toes up) and across
// with real pointer events, paused: the heel stays where it was; the foot's turn kept as a change at that moment
const log = (...a) => console.log('[PB] ' + a.join(' '));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const K = () => (window.__samIn ? window.__samIn() : window.__stkDbg && window.__stkDbg());
let I = null; for (let i = 0; i < 240 && !(I && I.ANIM && Object.keys(I.ANIM.data).length > 5); i++) { await wait(250); I = K(); }
const { ANIM, THREE, B } = I, animPose = I.animPose, bump = window.__samBump || (() => I.bump()), DR = window.__samDrag || window.__stkDrag;
const mv = ANIM.data.Idle ? 'Idle' : 'Hold'; ANIM.cur = mv; ANIM.playing = false; ANIM.t = 0.25; bump(); await wait(400);
const cv = document.querySelector('canvas'); cv.setPointerCapture = () => {}; cv.releasePointerCapture = () => {};
const dot = DR.dots().find((d) => /^Right heel/.test(d.userData.name)); if (!dot) { log('no heel dot'); log('DONE'); }
const cam = DR.cam(), r = cv.getBoundingClientRect(), v = dot.position.clone().project(cam), x = r.left + (v.x + 1) / 2 * r.width, y = r.top + (1 - v.y) / 2 * r.height;
const heel0 = dot.position.clone(), F = B.Foot_R, q0 = F.getWorldQuaternion(new THREE.Quaternion()), ang = (a, b) => 2 * Math.acos(Math.min(1, Math.abs(a.dot(b)))) * 180 / Math.PI;
const ev = (type, X, Y) => cv.dispatchEvent(new PointerEvent(type, { clientX: X, clientY: Y, button: 0, buttons: type === 'pointerup' ? 0 : 1, pointerId: 1, bubbles: true }));
ev('pointerdown', x, y); await wait(30);
for (let i = 1; i <= 8; i++) { ev('pointermove', x + i * 4, y - i * 6); await wait(40); }
const during = F.getWorldQuaternion(new THREE.Quaternion());
ev('pointerup', x + 32, y - 48); await wait(400);
animPose(ANIM.t); B.Foot_R.updateWorldMatrix(true, true); const after = F.getWorldQuaternion(new THREE.Quaternion());
const heel1 = new THREE.Vector3(); (() => { const a = B.Foot_R.getWorldPosition(new THREE.Vector3()), b = B.Ball_R.getWorldPosition(new THREE.Vector3()); const f = b.clone().sub(a); f.y = 0; const L = f.length(); f.divideScalar(L || 1); heel1.copy(a).addScaledVector(f, -0.35 * L).setY(Math.min(a.y, b.y)); })();
log(mv, '| grabbed', DR.drag === null ? 'and let go' : '?', '| the foot turned', ang(q0, during).toFixed(1) + '° while dragged, kept after', ang(during, after).toFixed(1) + '° off | the heel moved', (heel0.distanceTo(heel1) * 100).toFixed(1), 'cm | changes on the leg', JSON.stringify((ANIM.keys[mv] || []).map((k) => Object.keys(k.bones).filter((n) => /R$|_R/.test(n)).length)));
// A / D: the knee dot picked, three A presses — the leg twisted about hip-ankle, the ankle where it was
{ const kd = DR.dots().find((d) => /^Right KNEE/.test(d.userData.name)), v2 = kd.position.clone().project(cam), x2 = r.left + (v2.x + 1) / 2 * r.width, y2 = r.top + (1 - v2.y) / 2 * r.height;
  ev('pointerdown', x2, y2); await wait(30); ev('pointerup', x2, y2); await wait(200);
  animPose(ANIM.t); B.Foot_R.updateWorldMatrix(true, true); const k0 = B.Calf_R.getWorldPosition(new THREE.Vector3()), a0 = B.Foot_R.getWorldPosition(new THREE.Vector3());
  for (let i = 0; i < 3; i++) { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true })); window.dispatchEvent(new KeyboardEvent('keyup', { key: 'a', bubbles: true })); await wait(40); }
  await wait(300); animPose(ANIM.t); B.Foot_R.updateWorldMatrix(true, true); const k1 = B.Calf_R.getWorldPosition(new THREE.Vector3()), a1 = B.Foot_R.getWorldPosition(new THREE.Vector3());
  log('A x3 on the knee: the knee swung', (k0.distanceTo(k1) * 100).toFixed(1), 'cm, the ankle moved', (a0.distanceTo(a1) * 100).toFixed(2), 'cm | picked', document.getElementById('sel') ? document.getElementById('sel').textContent : '?'); }
log('DONE');
