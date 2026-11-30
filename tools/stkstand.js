/* Headless (PB_PAGE=stk_pose.html, &run=/tools/stkstand.js): the strong knight's "stand (between steps)" squared to the front (the owner:
 * "his right leg isnt right … his foot should be flat on the ground and armor facing straight at player … both feet more flat on ground
 * facing forward"). Its hips were turned ~59 degrees off his front and the right knee 100. Each moment: the hips and both legs as the
 * hold has them at that point of its loop (square, planted), the body above the waist turned back to exactly where the stand had it,
 * and each foot then turned to point ahead (85% of its splay off) and rolled flat. Posted as the new stand frames
 * (tools/poses/stk_stand_fixed.json) and as the game's sIdle (`assets/strong-anims.json`, as the slam and sweep). */
const log = (...a) => console.log('[PB] ' + a.join(' '));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let D = null; for (let i = 0; i < 240 && !(D && D.ANIM && Object.keys(D.ANIM.data).length > 15); i++) { await wait(250); D = window.__stkDbg && window.__stkDbg(); }
const { ANIM, THREE, B } = D; const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();
let root = B.Pelvis; while (root.parent && root.parent.parent) root = root.parent;
const all = []; root.traverse((o) => { if (o.isBone) all.push(o); });
const setW = (b, q) => { b.updateWorldMatrix(true, false); const p = b.parent.getWorldQuaternion(Q()).invert(); b.quaternion.copy(p.multiply(q)); b.updateMatrixWorld(true); };
const ST = ANIM.data['Stand (between steps)'], HO = ANIM.data.Hold, N = ST.frames.length - 1, NH = HO.frames.length - 1;
const put = (F) => { for (const o of all) if (F.bones[o.name]) o.quaternion.fromArray(F.bones[o.name]); if (F.pelvisPos) B.Pelvis.position.fromArray(F.pelvisPos); root.updateMatrixWorld(true); };
const LEGS = ['Thigh', 'Calf', 'Foot', 'Ball', 'Toe'];
const mq = () => root.getWorldQuaternion(Q());
const frames = [];
for (let i = 0; i <= N; i++) {
  const H = HO.frames[Math.round((i / N) * NH) % (NH + 1)];
  // the hold at this point: which way its chest faces, where its toes rest
  put(H); const Fm = V().set(0, 0, 1).applyQuaternion(mq()); Fm.y = 0; Fm.normalize();
  const hq3 = B.Spine_03.getWorldQuaternion(Q()); let ax = null, best = -2;
  for (const a of [[1,0,0],[0,1,0],[0,0,1],[-1,0,0],[0,-1,0],[0,0,-1]]) { const v = V().set(...a).applyQuaternion(hq3); v.y = 0; const d = v.length() ? v.normalize().dot(Fm) : -2; if (d > best) { best = d; ax = V().set(...a); } }
  const hFace = ax.clone().applyQuaternion(hq3); hFace.y = 0; hFace.normalize();
  const toeH = {}; for (const s of ['L', 'R']) toeH[s] = (B['Toe_' + s] || B['Ball_' + s]).getWorldPosition(V()).y;
  put(ST.frames[i]); const s1 = B.Spine_01.getWorldQuaternion(Q());
  // the hold's hips and legs
  B.Pelvis.quaternion.fromArray(H.bones[B.Pelvis.name]); if (H.pelvisPos) B.Pelvis.position.fromArray(H.pelvisPos);
  for (const s of ['L', 'R']) for (const L of LEGS) { const o = B[L + '_' + s]; if (o && H.bones[o.name]) o.quaternion.fromArray(H.bones[o.name]); }
  root.updateMatrixWorld(true);
  setW(B.Spine_01, s1);   // (everything above his waist where the stand had it...)
  { // (...but turned to face front as the hold's chest does: his armour straight at you)
    root.updateMatrixWorld(true); const f3 = ax.clone().applyQuaternion(B.Spine_03.getWorldQuaternion(Q())); f3.y = 0; f3.normalize();
    const dYaw = Math.atan2(f3.x * hFace.z - f3.z * hFace.x, f3.dot(hFace));
    setW(B.Spine_01, Q().setFromAxisAngle(V().set(0, 1, 0), -dYaw).multiply(B.Spine_01.getWorldQuaternion(Q())));
    root.updateMatrixWorld(true); const f4 = ax.clone().applyQuaternion(B.Spine_03.getWorldQuaternion(Q())); f4.y = 0; f4.normalize();
    if (f4.dot(hFace) < f3.dot(hFace)) setW(B.Spine_01, Q().setFromAxisAngle(V().set(0, 1, 0), 2 * dYaw).multiply(B.Spine_01.getWorldQuaternion(Q())));
  }
  // each foot: pointed ahead and rolled flat, about its ankle
  const F = V().set(0, 0, 1).applyQuaternion(mq()); F.y = 0; F.normalize(); const Rt = V().set(-1, 0, 0).applyQuaternion(mq()); Rt.y = 0; Rt.normalize();
  for (const s of ['L', 'R']) {
    const foot = B['Foot_' + s], ball = B['Ball_' + s]; root.updateMatrixWorld(true);
    const d = ball.getWorldPosition(V()).sub(foot.getWorldPosition(V())); const hz = d.clone(); hz.y = 0; hz.normalize();
    const yaw = Math.atan2(hz.dot(Rt), hz.dot(F));
    setW(foot, Q().setFromAxisAngle(V().set(0, 1, 0), yaw * 0.85).multiply(foot.getWorldQuaternion(Q())));
    const fq = foot.getWorldQuaternion(Q()), side = V().set(1, 0, 0).applyQuaternion(fq), along = ball.getWorldPosition(V()).sub(foot.getWorldPosition(V())).normalize();
    const roll = Math.asin(Math.max(-1, Math.min(1, side.y)));
    setW(foot, Q().setFromAxisAngle(along, roll).multiply(fq));
    // (and if that tipped it the wrong way, the other way)
    const side2 = V().set(1, 0, 0).applyQuaternion(foot.getWorldQuaternion(Q())); if (Math.abs(side2.y) > Math.abs(side.y) * 0.5) setW(foot, Q().setFromAxisAngle(along, -2 * roll).multiply(foot.getWorldQuaternion(Q())));
    // and tipped so the toe rests as low as the hold's
    for (let k = 0; k < 3; k++) { root.updateMatrixWorld(true); const tip = (B['Toe_' + s] || ball), fp = foot.getWorldPosition(V()), tp = tip.getWorldPosition(V()), dy = tp.y - toeH[s], len = tp.distanceTo(fp);
      if (Math.abs(dy) < 0.002 || len < 1e-4) break; const sideAx = V().subVectors(tp, fp).cross(V().set(0, 1, 0)).normalize();
      setW(foot, Q().setFromAxisAngle(sideAx, -Math.asin(Math.max(-0.5, Math.min(0.5, dy / len)))).multiply(foot.getWorldQuaternion(Q()))); }
  }
  root.updateMatrixWorld(true);
  const bones = {}; for (const o of all) if (ST.frames[i].bones[o.name]) bones[o.name] = o.quaternion.toArray().map((x) => +x.toFixed(5));
  frames.push({ f: ST.frames[i].f, bones, pelvisPos: B.Pelvis.position.toArray().map((x) => +x.toFixed(4)) });
}
ST.frames = frames; D.bump();
const r1 = await fetch('poses/stk_stand_fixed.json', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: ST.name, clip: ST.clip, dur: ST.dur, hit: ST.hit || null, frames }) });
log('stand rebuilt:', frames.length, 'moments, posted', r1.status);
log('DONE-BUILD');
