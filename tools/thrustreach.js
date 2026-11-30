// Headless (PB_PAGE=stk_pose.html, &run=/tools/thrustreach.js): the owner's thrust (his state) — how far ahead the maul's head is at the
// thrust's hit, and with candidate eased turns about the hit (`ANIM.adj.Thrust`), the rest of the move left as it is
const log = (...a) => console.log('[PB] ' + a.join(' '));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let D = null; for (let i = 0; i < 240 && !(D && D.ANIM && Object.keys(D.ANIM.data).length > 15); i++) { await wait(250); D = window.__stkDbg && window.__stkDbg(); }
const { ANIM, THREE, B, animPose } = D, S = await (await fetch('poses/stk_test_state.json?' + Date.now())).json();
ANIM.keys = S.keys; ANIM.rec = S.rec; ANIM.poles = S.poles; ANIM.pins = S.pins; ANIM.cur = 'Thrust'; ANIM.playing = false; D.bump();
const head = window.__stkDrag.dots().find((d) => /^Maul head/.test(d.userData.name));
let root = B.Pelvis; while (root.parent && root.parent.parent) root = root.parent;
const at = (t) => { animPose(t); root.updateMatrixWorld(true); const p = window.__stkDrag.dots ? (() => { const v = new THREE.Vector3(); B.Weapon_R.getWorldPosition(v); return v; })() : null;
  const tip = (() => { const w = B.Weapon_R; const v = new THREE.Vector3(); w.getWorldPosition(v); const up = new THREE.Vector3(0, 1, 0).applyQuaternion(w.getWorldQuaternion(new THREE.Quaternion())); return v.addScaledVector(up, window.__maulLen || 1); })();
  const inv = root.matrixWorld.clone().invert(), l = tip.clone().applyMatrix4(inv), pel = B.Pelvis.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv); return { ahead: l.z, up: l.y, side: l.x, p: tip }; };
// the maul's length, off its dot
{ animPose(0.29); root.updateMatrixWorld(true); const dp = new THREE.Vector3(); head.position && (window.__maulLen = 1); }
const hit = ANIM.data.Thrust.hit || 0.29;
const run = (adj, label) => { ANIM.adj.Thrust = adj; D.bump(); const h = at(hit); let far = 0; const base = []; return { h, label }; };
ANIM.adj.Thrust = []; D.bump(); const base = []; for (let i = 0; i < 48; i++) base.push(at(i / 48).p.clone());
const h0 = at(hit); log('as it is: the head at the hit', h0.ahead.toFixed(2), 'ahead,', h0.up.toFixed(2), 'up,', h0.side.toFixed(2), 'across (model units)');
{ ANIM.adj.Thrust = []; D.bump(); animPose(hit); root.updateMatrixWorld(true); const V = () => new THREE.Vector3(); const el = (s) => { const a = B['UpperArm_' + s].getWorldPosition(V()), e = B['Forearm_' + s].getWorldPosition(V()), w = B['Hand_' + s].getWorldPosition(V()); return { bend: 180 - V().subVectors(a, e).angleTo(V().subVectors(w, e)) * 57.3, reach: a.distanceTo(w) / (a.distanceTo(e) + e.distanceTo(w)) }; };
  const R = el('R'), L = el('L'); const inv = root.matrixWorld.clone().invert(); const dir = (() => { const w = B.Weapon_R; return new THREE.Vector3(0, 1, 0).applyQuaternion(w.getWorldQuaternion(new THREE.Quaternion())).transformDirection(inv); })();
  log('at the hit: elbows bent R', R.bend.toFixed(0) + '°, L', L.bend.toFixed(0) + '° | arms out to', (R.reach * 100).toFixed(0) + '% /', (L.reach * 100).toFixed(0) + '% of their length | the maul points (model x,y,z)', dir.toArray().map((x) => x.toFixed(2)).join(',')); }
const tries = [
  ['lunge 0.15, dip 0.10', [{ t: hit, w: 0.14, lunge: 0.15, drop: 0.10 }]],
  ['lunge 0.20, dip 0.15', [{ t: hit, w: 0.14, lunge: 0.20, drop: 0.15 }]],
  ['lunge 0.25, dip 0.20', [{ t: hit, w: 0.14, lunge: 0.25, drop: 0.20 }]],
  ['lunge 0.30, dip 0.25', [{ t: hit, w: 0.14, lunge: 0.30, drop: 0.25 }]],
  ['lean in 10', [{ t: hit, w: 0.14, bones: { b_MF_Spine_01: [1, 0, 0, 10], b_MF_Spine_03: [1, 0, 0, 6] } }]],
  ['arms forward 15', [{ t: hit, w: 0.14, bones: { b_MF_UpperArm_R: [1, 0, 0, -15], b_MF_UpperArm_L: [1, 0, 0, -15] } }]],
  ['arms forward -15', [{ t: hit, w: 0.14, bones: { b_MF_UpperArm_R: [1, 0, 0, 15], b_MF_UpperArm_L: [1, 0, 0, 15] } }]],
  ['shoulders forward', [{ t: hit, w: 0.14, bones: { b_MF_Clavicle_R: [0, 1, 0, 12], b_MF_Clavicle_L: [0, 1, 0, -12] } }]],
  ['shoulders forward -', [{ t: hit, w: 0.14, bones: { b_MF_Clavicle_R: [0, 1, 0, -12], b_MF_Clavicle_L: [0, 1, 0, 12] } }]],
  ['forearms out', [{ t: hit, w: 0.14, bones: { b_MF_Forearm_R: [1, 0, 0, -15], b_MF_Forearm_L: [1, 0, 0, -15] } }]],
  ['forearms out -', [{ t: hit, w: 0.14, bones: { b_MF_Forearm_R: [1, 0, 0, 15], b_MF_Forearm_L: [1, 0, 0, 15] } }]],
];
for (const [nm, adj] of tries) { ANIM.adj.Thrust = adj; D.bump(); const h = at(hit); let far = 0; for (let i = 0; i < 48; i++) { const f = i / 48, dd = Math.min(Math.abs(f - hit), 1 - Math.abs(f - hit)); if (dd < 0.16) continue; far = Math.max(far, at(f).p.distanceTo(base[i])); }
  const fe = (() => { animPose(hit); root.updateMatrixWorld(true); const a = B.Foot_L.getWorldPosition(new THREE.Vector3()), b = B.Foot_R.getWorldPosition(new THREE.Vector3()); ANIM.adj.Thrust = []; D.bump(); animPose(hit); root.updateMatrixWorld(true); const r = Math.max(a.distanceTo(B.Foot_L.getWorldPosition(new THREE.Vector3())), b.distanceTo(B.Foot_R.getWorldPosition(new THREE.Vector3()))); ANIM.adj.Thrust = adj; D.bump(); return r; })();
  log(nm.padEnd(20), '| feet moved', (fe * 100).toFixed(1), 'cm | ahead', (h.ahead - h0.ahead >= 0 ? '+' : '') + (h.ahead - h0.ahead).toFixed(3), 'up', (h.up - h0.up >= 0 ? '+' : '') + (h.up - h0.up).toFixed(3), 'across', (h.side - h0.side).toFixed(3), '| the head moved away from the hit', far.toFixed(4)); }
log('DONE');
