// Headless (PB_PAGE=stk_pose.html, &run=/tools/kickfoot.js): the owner's kick (his state, tools/poses/stk_test_state.json) — his right foot's stops and starts, and his changes kept
const log = (...a) => console.log('[PB] ' + a.join(' '));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let D = null; for (let i = 0; i < 240 && !(D && D.ANIM && Object.keys(D.ANIM.data).length > 15); i++) { await wait(250); D = window.__stkDbg && window.__stkDbg(); }
const { ANIM, THREE, B, animPose } = D, S = await (await fetch('poses/stk_test_state.json?' + Date.now())).json();
ANIM.keys = S.keys; ANIM.rec = S.rec; ANIM.poles = S.poles; ANIM.pins = S.pins; ANIM.cur = 'Kick'; ANIM.playing = false; D.bump();
const P = []; for (let i = 0; i < 240; i++) { animPose(i / 240); B.Foot_R.updateWorldMatrix(true, false); P.push(B.Foot_R.getWorldPosition(new THREE.Vector3())); }
const sp = P.map((p, i) => p.distanceTo(P[(i + 1) % 240])); let dips = 0; for (let i = 0; i < 240; i++) { const a = sp[(i + 236) % 240], b = sp[i], c = sp[(i + 4) % 240]; if (b < 0.5 * Math.min(a, c) && Math.min(a, c) > 0.002) dips++; } let acc = 0; for (let i = 0; i < 240; i++) acc = Math.max(acc, Math.abs(sp[(i + 1) % 240] - sp[i]));
const byN = {}; Object.values(B).forEach((b) => { if (b && b.name) byN[b.name] = b; }); const off = [];
for (const k of ANIM.keys.Kick || []) { animPose(k.t); for (const n in k.bones) { const o = byN[n]; if (o && /_R$/.test(n)) off.push(2 * Math.acos(Math.min(1, Math.abs(o.quaternion.dot(new THREE.Quaternion().fromArray(k.bones[n]))))) * 180 / Math.PI); } }
off.sort((a, b) => a - b);
log('AFTER: the foot stops and starts', dips, 'times | biggest change of speed per 240th', (acc * 100).toFixed(2), 'cm | his right-leg changes at their moments: median', off[Math.floor(off.length / 2)].toFixed(1) + '°, 90%', off[Math.floor(off.length * 0.9)].toFixed(1) + '°');
// the foot's turn back and forth: its turn off the move's own (no changes), about its three axes, reversals of 2 degrees or more
const turnsOf = () => { const R = []; for (let i = 0; i < 240; i++) { animPose(i / 240); B.Foot_R.updateWorldMatrix(true, false); R.push(B.Foot_R.getWorldQuaternion(new THREE.Quaternion())); } return R; };
const mine = turnsOf(); const K0 = ANIM.keys.Kick; ANIM.keys.Kick = []; D.bump(); const own = turnsOf(); ANIM.keys.Kick = K0; D.bump();
const rev = (R) => { const ax = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)]; let n = 0; const out = [];
  for (const a of ax) { const ang = R.map((q, i) => { const d = q.clone().multiply(R[0].clone().invert()); const v = new THREE.Vector3(d.x, d.y, d.z); const s = d.w < 0 ? -1 : 1; return 2 * Math.atan2(v.dot(a) * s, d.w * s) * 57.3; });
    let dir = 0, ext = ang[0], cnt = 0; for (let i = 1; i < 240; i++) { const dd = ang[i] - ext; if (dir >= 0 && dd < -2) { if (dir > 0) cnt++; dir = -1; ext = ang[i]; } else if (dir <= 0 && dd > 2) { if (dir < 0) cnt++; dir = 1; ext = ang[i]; } else if ((dir >= 0 && ang[i] > ext) || (dir <= 0 && ang[i] < ext)) ext = ang[i]; } out.push(cnt); }
  return out.join('/'); };
log('the foot turning back and forth (x/y/z reversals of 2°+): with your changes', rev(mine), '| the kick as the game has it', rev(own));
const sideRev = (bn) => { const X = []; for (let i = 0; i < 240; i++) { animPose(i / 240); B[bn].updateWorldMatrix(true, false); const p = B[bn].getWorldPosition(new THREE.Vector3()); X.push([p.x, p.y, p.z]); } const out = [];
  for (const c of [0, 1, 2]) { let dir = 0, ext = X[0][c], cnt = 0; for (let i = 1; i < 240; i++) { const dd = X[i][c] - ext; if (dir >= 0 && dd < -0.01) { if (dir > 0) cnt++; dir = -1; ext = X[i][c]; } else if (dir <= 0 && dd > 0.01) { if (dir < 0) cnt++; dir = 1; ext = X[i][c]; } else if ((dir >= 0 && X[i][c] > ext) || (dir <= 0 && X[i][c] < ext)) ext = X[i][c]; } out.push(cnt); } return out.join('/'); };
for (const bn of ['Calf_R', 'Foot_R', 'Ball_R', 'Toe_R']) { const m1 = sideRev(bn); ANIM.keys.Kick = []; D.bump(); const m0 = sideRev(bn); ANIM.keys.Kick = K0; D.bump(); log(bn, 'back and forth (x/y/z, 1 cm+): with your changes', m1, '| the game\'s kick', m0); }
log('DONE');
