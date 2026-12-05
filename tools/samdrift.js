// Headless (PB_PAGE=sam_pose.html, &run=/tools/samdrift.js): every joint the owner can move, turned 25° at a moment and let go — how far
// is it, at that moment once the move is worked out again, from where he left it? And held as the move plays — at the held moments?
const log = (...a) => console.log('[PB] ' + a.join(' '));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let I = null; for (let i = 0; i < 200 && !(I && I.ANIM && I.ANIM.data.Idle && I.kat()); i++) { await wait(250); I = window.__samIn && window.__samIn(); }
const { ANIM, THREE, model, animPose } = I;
let F = {}; model.traverse((o) => { if (o.isBone) F[o.name] = o; });
const ang = (a, b) => 2 * Math.acos(Math.min(1, Math.abs(a.dot(b)))) * 180 / Math.PI;
const J = (location.search.match(/joints=([^&]*)/) || [])[1];
const joints = J ? decodeURIComponent(J).split(',') : ['DEF-spine003', 'DEF-spine005', 'DEF-spine006', 'DEF-upper_armL', 'DEF-upper_armR', 'DEF-forearmL', 'DEF-forearmR', 'DEF-handL', 'DEF-handR', 'DEF-thighL', 'DEF-shinR', 'DEF-footL', 'DEF-shoulderL', 'SamKatGrip'];
const keep = JSON.stringify({ k: ANIM.keys, p: ANIM.pins, r: ANIM.rec });
for (const mv of ['Idle', 'Run', 'Walk']) {
  const out = [];
  for (const n of joints) {
    const o = F[n]; if (!o) { out.push(n + ' none'); continue; }
    const S = JSON.parse(keep); ANIM.keys = S.k; ANIM.pins = S.p; ANIM.rec = S.r; window.__samBump();
    ANIM.cur = mv; I.LOCK.leftWrist = true; ANIM.t = 0.3; animPose(0.3);
    if (location.search.includes('hold=1')) { ANIM.t = 0.41; animPose(0.41); window.__samLeftHoldTake(); window.__samBump(); ANIM.t = 0.3; animPose(0.3); }
    const before = o.quaternion.clone(); o.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 25 * Math.PI / 180));
    const want = o.quaternion.clone(); window.__samAnimEdit(o, before); animPose(0.3);
    const a1 = ang(o.quaternion, want);
    // held as it plays, 0.50 to 0.60
    const S2 = JSON.parse(keep); ANIM.keys = S2.k; ANIM.pins = S2.p; ANIM.rec = S2.r; window.__samBump();
    I.LOCK.leftWrist = true; if (location.search.includes('hold=1')) { ANIM.t = 0.41; animPose(0.41); window.__samLeftHoldTake(); window.__samBump(); }
    animPose(0.8); const orig8 = o.quaternion.clone(); animPose(0.6); const orig6 = o.quaternion.clone();
    animPose(0.5); const hq = o.quaternion.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), 25 * Math.PI / 180));
    const d = { lastS: -1 }; for (let t = 0.5; t <= 0.6001; t += 0.01) { ANIM.t = t; window.__samRecordHold(o, hq, d); } window.__samLeftFree(o); window.__samBump();
    let a2 = 0; for (const t of [0.5, 0.55, 0.6]) { animPose(t); a2 = Math.max(a2, ang(o.quaternion, hq)); }
    let a3 = 0; for (let k = 0; k < 40; k++) { animPose(k / 40); a3 = Math.max(a3, ang(o.quaternion, hq)); }
    out.push(n.replace('DEF-', '') + ' ' + a1.toFixed(1) + '/' + a2.toFixed(1) + '/' + a3.toFixed(1));
  }
  log(mv, '(let go / held moments / anywhere round the loop after the hold, off where it was held — degrees):', out.join(' | '));
}
log('DONE');
