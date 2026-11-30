// Headless (tools/probe.sh with PB_PAGE=sam_pose.html): does the samurai's left wrist flip on the handle? For each move, the side his
// knuckles lie along the handle through the move; then, on his guard, his left arm swung through a sweep (as a drag does) — any jump.
const log = (...a) => console.log('[PB] ' + a.join(' '));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let I = null; for (let i = 0; i < 200 && !(I && I.ANIM && Object.keys(I.ANIM.data).length && I.kat()); i++) { await wait(250); I = window.__samIn && window.__samIn(); }
const { B, ANIM, model, kat, animPose, samLeftWrist, setWorldQ, THREE, LOCK } = I;
const V = () => new THREE.Vector3();
const side = () => { model.updateMatrixWorld(true); const k = kat().getWorldPosition(V()), ax = B.SwordTip.getWorldPosition(V()).sub(k).normalize();
  const kn = B.L_pink1.getWorldPosition(V()).sub(B.L_point1.getWorldPosition(V())).normalize(); return kn.dot(ax); };
for (const name of Object.keys(ANIM.data)) {
  ANIM.cur = name; if (!LOCK.leftWrist) { log(name, 'wrist off'); continue; }
  let pos = 0, neg = 0, lo = 9, hi = -9; for (let s = 0; s < 60; s++) { animPose(s / 60); const d = side(); if (d > 0) pos++; else neg++; lo = Math.min(lo, d); hi = Math.max(hi, d); }
  log(name, 'knuckles along the handle: index toward the blade', neg, '| toward the pommel', pos, '| range', lo.toFixed(2), hi.toFixed(2));
}
ANIM.cur = 'Guard'; animPose(0.25);
const q0 = B.Hand_L.getWorldQuaternion(new THREE.Quaternion()), up0 = B.Forearm_L.quaternion.clone(), ua0 = B.UpperArm_L ? B.UpperArm_L.quaternion.clone() : null;
log('guard: side', side().toFixed(2), '| bones', !!B.Forearm_L, !!B.UpperArm_L);
let jumps = 0, worst = 0, prev = null;
for (const axis of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) for (let a = -60; a <= 60; a += 2) {
  animPose(0.25);
  const arm = B.Forearm_L; arm.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(...axis), a * Math.PI / 180));
  model.updateMatrixWorld(true); samLeftWrist();
  const q = B.Hand_L.getWorldQuaternion(new THREE.Quaternion());
  if (prev && a > -60) { const d = 2 * Math.acos(Math.min(1, Math.abs(q.dot(prev)))) * 180 / Math.PI; worst = Math.max(worst, d); if (d > 30) { jumps++; if (jumps < 6) log('  jump', d.toFixed(0) + '°', 'at', a + '°', 'about', axis.join('')); } }
  prev = q;
}
log('guard, his forearm swung ±60° three ways: hand jumps over 30° between 2° steps', jumps, '| the worst', worst.toFixed(0) + '°');
log('DONE');
