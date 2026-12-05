/* Headless (PB_PAGE=stk_pose.html, &run=/tools/stkwalkfix.js): the knight's walk as the owner has it (his state, stk_test_state.json),
 * straightened — the owner: "make his toes point forward and make is feet glitch around less they should stay straight on the walk".
 * Each of 240 moments: each leg twisted about its hip-ankle line until its knee points ahead (left -8, right +8, the left's own; by how
 * bent the knee is, a straight leg's knee having no direction), each foot turned on its ankle until its toes point ahead (left -4,
 * right +4), then the legs' turns smoothed round the loop. Posted as tools/poses/stk_walk_fixed.json (the walk's new frames). */
const log = (...a) => console.log('[PB] ' + a.join(' '));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let D = null; for (let i = 0; i < 240 && !(D && D.ANIM && Object.keys(D.ANIM.data).length > 15); i++) { await wait(250); D = window.__stkDbg && window.__stkDbg(); }
const { ANIM, THREE, B, animPose } = D, V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();
const S = await (await fetch('poses/stk_test_state.json?' + Date.now())).json(); ANIM.keys = S.keys; ANIM.rec = S.rec; ANIM.poles = S.poles; ANIM.pins = S.pins;
ANIM.cur = 'Walk'; ANIM.playing = false; D.bump();
let root = B.Pelvis; while (root.parent && root.parent.parent) root = root.parent;
const all = []; root.traverse((o) => { if (o.isBone) all.push(o); });
const setW = (b, q) => { b.updateWorldMatrix(true, false); const p = b.parent.getWorldQuaternion(Q()).invert(); b.quaternion.copy(p.multiply(q)); b.updateMatrixWorld(true); };
const N = 240, KNEE = { L: -8, R: 8 }, TOE = { L: -4, R: 4 }, frames = [];
const yawOf = (v, F, R) => { v = v.clone(); v.y = 0; if (v.lengthSq() < 1e-8) return 0; v.normalize(); return Math.atan2(v.dot(R), v.dot(F)); };
for (let i = 0; i <= N; i++) {
  animPose((i % N) / N); root.updateMatrixWorld(true);
  const mq = root.getWorldQuaternion(Q()), F = V().set(0, 0, 1).applyQuaternion(mq), R = V().set(-1, 0, 0).applyQuaternion(mq); F.y = 0; F.normalize(); R.y = 0; R.normalize();
  for (const s of ['L', 'R']) {
    const th = B['Thigh_' + s], ca = B['Calf_' + s], ft = B['Foot_' + s], ba = B['Ball_' + s];
    root.updateMatrixWorld(true);
    const hip = th.getWorldPosition(V()), ank = ft.getWorldPosition(V()), kn = ca.getWorldPosition(V()), ax = ank.clone().sub(hip).normalize();
    const off = kn.clone().sub(hip.clone().addScaledVector(ax, kn.clone().sub(hip).dot(ax))), bend = off.length();
    const w = THREE.MathUtils.smoothstep(bend, 0.02, 0.08);
    if (w > 0) { const cur = yawOf(off, F, R), want = KNEE[s] * Math.PI / 180, d = Math.atan2(Math.sin(want - cur), Math.cos(want - cur));
      // (turned about the hip-ankle line: which way round moves the knee toward `want` — tried, kept)
      const before = th.quaternion.clone(); setW(th, Q().setFromAxisAngle(ax, d * w).multiply(th.getWorldQuaternion(Q()))); root.updateMatrixWorld(true);
      const off2 = ca.getWorldPosition(V()).sub(hip.clone().addScaledVector(ax, ca.getWorldPosition(V()).sub(hip).dot(ax)));
      if (Math.abs(Math.atan2(Math.sin(want - yawOf(off2, F, R)), Math.cos(want - yawOf(off2, F, R)))) > Math.abs(d) * 0.6) { th.quaternion.copy(before); th.updateMatrixWorld(true); setW(th, Q().setFromAxisAngle(ax, -d * w).multiply(th.getWorldQuaternion(Q()))); } }
    root.updateMatrixWorld(true);
    const toe = ba.getWorldPosition(V()).sub(ft.getWorldPosition(V())), cur = yawOf(toe, F, R), want = TOE[s] * Math.PI / 180, d = Math.atan2(Math.sin(want - cur), Math.cos(want - cur));
    const before = ft.quaternion.clone(); setW(ft, Q().setFromAxisAngle(V().set(0, 1, 0), d).multiply(ft.getWorldQuaternion(Q()))); root.updateMatrixWorld(true);
    const c2 = yawOf(ba.getWorldPosition(V()).sub(ft.getWorldPosition(V())), F, R);
    if (Math.abs(Math.atan2(Math.sin(want - c2), Math.cos(want - c2))) > Math.abs(d) * 0.6) { ft.quaternion.copy(before); ft.updateMatrixWorld(true); setW(ft, Q().setFromAxisAngle(V().set(0, 1, 0), -d).multiply(ft.getWorldQuaternion(Q()))); }
  }
  root.updateMatrixWorld(true);
  const bones = {}; for (const o of all) bones[o.name] = o.quaternion.toArray();
  frames.push({ f: +(i / N).toFixed(4), bones, pelvisPos: B.Pelvis.position.toArray() });
}
// the legs smoothed round the loop (sigma 3 of 240)
const LEGB = ['Thigh', 'Calf', 'Foot', 'Ball', 'Toe'].flatMap((n) => ['L', 'R'].map((s) => B[n + '_' + s] && B[n + '_' + s].name)).filter(Boolean);
const K = 9, sg = 3, wts = []; for (let d = -K; d <= K; d++) wts.push(Math.exp(-(d * d) / (2 * sg * sg)));
for (const n of LEGB) { const src = frames.slice(0, N).map((f) => f.bones[n]); for (let s = 0; s < N; s++) { const r = src[s]; let x = 0, y = 0, z = 0, w = 0;
  for (let d = -K; d <= K; d++) { const q = src[((s + d) % N + N) % N], g = wts[d + K], sgn = q[0] * r[0] + q[1] * r[1] + q[2] * r[2] + q[3] * r[3] < 0 ? -1 : 1; x += q[0] * g * sgn; y += q[1] * g * sgn; z += q[2] * g * sgn; w += q[3] * g * sgn; }
  const l = Math.hypot(x, y, z, w); frames[s].bones[n] = [x / l, y / l, z / l, w / l]; } frames[N].bones[n] = frames[0].bones[n]; }
for (const f of frames) { for (const n in f.bones) f.bones[n] = f.bones[n].map((x) => +x.toFixed(5)); f.pelvisPos = f.pelvisPos.map((x) => +x.toFixed(4)); }
const r = await fetch('poses/stk_walk_fixed.json', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ frames }) });
log('walk straightened:', frames.length, 'moments, posted', r.status);
log('DONE');
