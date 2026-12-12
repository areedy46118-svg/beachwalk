// Headless (PB_PAGE=scourge_pose.html, PB_Q='&run=/tools/scgaxecheck.js'): the axe through a shaped move — the owner's keys from
// tools/poses/scg_owner_block_snap.json laid on the move, the hand's turn and the axe head's travel each 1/120 of it (a jerk is a
// near-stop beside a big step), and each of his keys still held exactly where he set it.
const log = (...a) => console.log('[PB] ' + a.join(' '));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let I = null; for (let i = 0; i < 400 && !(I && I.ANIM && Object.keys(I.ANIM.data).length > 20 && I.model); i++) { await wait(250); I = window.__samIn && window.__samIn(); }
const { ANIM, THREE, model, animPose, B } = I;
const SN = await (await fetch('/tools/poses/scg_owner_block_snap.json?' + Date.now())).json();
ANIM.cur = SN.cur; ANIM.keys[SN.cur] = SN.keys;
for (const f of ['pins', 'rec', 'adj', 'poles']) { const v = SN[f]; if (v && (Array.isArray(v) ? v.length : Object.keys(v).length)) ANIM[f][SN.cur] = v; else delete ANIM[f][SN.cur]; }
window.__samBump();
let mesh = null; model.getObjectByName('Character1_RightHand').traverse((o) => { if (o.isMesh && !mesh) mesh = o; });
mesh.geometry.computeBoundingBox(); const bb = mesh.geometry.boundingBox, c = new THREE.Vector3(), sz = new THREE.Vector3(); bb.getCenter(c); bb.getSize(sz);
const tip = c.clone(), k = ['x', 'y', 'z'].reduce((a, b) => (sz[a] > sz[b] ? a : b)); tip[k] = Math.abs(bb.max[k]) > Math.abs(bb.min[k]) ? bb.max[k] : bb.min[k];
const ang = (a, b) => 2 * Math.acos(Math.min(1, Math.abs(a.dot(b)))) * 180 / Math.PI;
const n = 120, q = new THREE.Quaternion(); let pw = null, pp = null; const A = [], M = [];
for (let i = 0; i <= n; i++) { animPose(i / n); model.updateMatrixWorld(true); B.Hand_R.getWorldQuaternion(q); const p = tip.clone().applyMatrix4(mesh.matrixWorld);
  if (pw) { A.push(+ang(q, pw).toFixed(1)); M.push(Math.round(p.distanceTo(pp) * 1000)); } pw = q.clone(); pp = p; }
// a jerk: a step under a third of the mean of its two neighbours, or over twice it, where they move at all
let jerks = 0; for (let i = 1; i < A.length - 1; i++) { const nb = (A[i - 1] + A[i + 1]) / 2; if (nb > 1 && (A[i] < nb / 3 || A[i] > nb * 2)) jerks++; }
log(SN.cur, '| hand deg/step:', A.join(' '));
log('axe head mm/step:', M.join(' '));
log('jerks', jerks, '| biggest step', Math.max(...A), 'deg', Math.max(...M), 'mm');
const by = {}; model.traverse((o) => { if (o.isBone) by[o.name] = o; });
const off = []; for (const K of SN.keys) for (const nm in K.bones) { if (!by[nm]) continue; animPose(K.t); off.push(+ang(by[nm].quaternion, new THREE.Quaternion().fromArray(K.bones[nm])).toFixed(2)); }
log('his keys held: worst', Math.max(...off), 'deg off, of', off.length, '| each', off.join(' '));
// the move as the game has it (no keys): the hand's turn between its own frames, and the jump from its last frame back to its first
{ const D = ANIM.data[SN.cur], F = D.frames, NF = F.length; delete ANIM.keys[SN.cur]; window.__samBump();
  const hw = (i) => { for (const nm in F[i].bones) if (by[nm]) by[nm].quaternion.fromArray(F[i].bones[nm]); model.updateMatrixWorld(true); return B.Hand_R.getWorldQuaternion(new THREE.Quaternion()); };
  const G = []; let pq = hw(0); for (let i = 1; i < NF; i++) { const qq = hw(i); G.push(+ang(qq, pq).toFixed(1)); pq = qq; }
  log('the game\'s own frames', NF, '| hand deg/frame:', G.join(' '), '| last back to first:', ang(hw(0), hw(NF - 1)).toFixed(1));
  const P = []; for (const t of [0, 0.01, 0.02, 0.98, 0.99]) { animPose(t); model.updateMatrixWorld(true); const g = Math.min(NF - 1, Math.round(t * (NF - 1))); const a = B.Hand_R.getWorldQuaternion(new THREE.Quaternion()); P.push(t + ':' + ang(a, hw(g)).toFixed(1)); }
  log('the poser off the game\'s frame at its ends (deg):', P.join(' '), '| loops in the game:', D.loop, D.clip); }
log('DONE');
