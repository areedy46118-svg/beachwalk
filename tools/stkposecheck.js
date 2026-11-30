// Headless (PB_PAGE=stk_pose.html, &run=/tools/stkposecheck.js): the knight poser shows each move as the game draws it (the file), nothing
// laid on twice; and his fists on the maul's haft through each move.
const log = (...a) => console.log('[PB] ' + a.join(' '));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let D = null; for (let i = 0; i < 240 && !(D && D.ANIM && Object.keys(D.ANIM.data).length > 15); i++) { await wait(250); D = window.__stkDbg && window.__stkDbg(); }
const { ANIM, THREE, animPose, B } = D; const sc = (() => { let s = B.Hand_R; while (s.parent) s = s.parent; return s; })();
const by = {}; sc.traverse((o) => { if (o.isBone) by[o.name] = o; });
const ang = (a, q) => 2 * Math.acos(Math.min(1, Math.abs(a.dot(q)))) * 180 / Math.PI, V = () => new THREE.Vector3();
log('adjustments laid on: slam', (ANIM.adj.Slam || []).length, 'sweep', (ANIM.adj.Sweep || []).length, '| slam changes', (ANIM.keys.Slam || []).length);
const res = [];
for (const m of Object.keys(ANIM.data)) { const A = ANIM.data[m], N = A.frames.length - 1; ANIM.cur = m; D.bump(); let w = 0, s = 0, c = 0, gap = 0;
  for (let i = 0; i < N; i += Math.max(1, Math.floor(N / 10))) { animPose(i / N); for (const n of ['b_MF_UpperArm_R', 'b_MF_Forearm_R', 'b_MF_Hand_R', 'b_MF_UpperArm_L', 'b_MF_Forearm_L', 'b_MF_Hand_L', 'b_MF_Weapon_R']) { const o = by[n], f = A.frames[i].bones[n]; if (!o || !f) continue; const d = ang(o.quaternion, new THREE.Quaternion().fromArray(f)); w = Math.max(w, d); s += d; c++; }
    gap = Math.max(gap, B.Hand_L.getWorldPosition(V()).distanceTo(B.Hand_R.getWorldPosition(V()))); }
  res.push(m + ' ' + (s / c).toFixed(1) + '/' + w.toFixed(0) + '° hands ' + gap.toFixed(2)); }
log('arms off the game (mean/worst) and the hands apart at most (m):', res.join(' | '));
log('DONE');
