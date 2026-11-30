// Headless (PB_PAGE=sam_pose.html, &run=/tools/samfinger.js): a finger adjusted stays where it was left — through the whole move,
// both ways it is moved (let go after a turn; held as the move plays).
const log = (...a) => console.log('[PB] ' + a.join(' '));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let I = null; for (let i = 0; i < 200 && !(I && I.ANIM && I.ANIM.data.Idle && I.kat()); i++) { await wait(250); I = window.__samIn && window.__samIn(); }
const { ANIM, THREE, model, animPose } = I, D = window.__stkDbg();
let F = {}; model.traverse((o) => { if (o.isBone) F[o.name] = o; });
const spread = (n) => { const q0 = []; for (let s = 0; s < 60; s++) { animPose(s / 60); q0.push(F[n].quaternion.clone()); } let w = 0; for (const a of q0) for (const b of q0) w = Math.max(w, 2 * Math.acos(Math.min(1, Math.abs(a.dot(b)))) * 180 / Math.PI); return w; };
for (const mv of ['Idle', 'Run']) {
  ANIM.cur = mv; ANIM.t = 0.3; animPose(0.3);
  for (const n of ['DEF-f_index02L', 'DEF-thumb02R']) {
    log(mv, n, 'moves through the move before', spread(n).toFixed(1) + '°');
    animPose(0.3); const before = F[n].quaternion.clone(); F[n].quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.6));
    const want = F[n].quaternion.clone(); window.__samAnimEdit(F[n], before);
    let off = 0; for (let s = 0; s < 60; s++) { animPose(s / 60); off = Math.max(off, 2 * Math.acos(Math.min(1, Math.abs(F[n].quaternion.dot(want)))) * 180 / Math.PI); }
    log('  turned 34° at 0.3 and let go: off where it was left, worst through the move', off.toFixed(2) + '°');
  }
  // held as it plays: recordHold with the turn it is held at, for a few moments
  const n = 'DEF-f_middle01R'; animPose(0.5); const hq = F[n].quaternion.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), 0.5));
  const d = { lastS: -1 }; for (const t of [0.5, 0.52, 0.54]) { ANIM.t = t; window.__samRecordHold(F[n], hq, d); }
  window.__samBump();
  let off = 0; for (let s = 0; s < 60; s++) { animPose(s / 60); off = Math.max(off, 2 * Math.acos(Math.min(1, Math.abs(F[n].quaternion.dot(hq)))) * 180 / Math.PI); }
  log(mv, n, 'held as it played for 4% of the move: off where it was held, worst through the move', off.toFixed(2) + '°');
}
log('DONE');
