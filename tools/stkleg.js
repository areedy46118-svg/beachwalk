// Headless (PB_PAGE=stk_pose.html, &run=/tools/stkleg.js): the knight's legs in each move (the game's, as recorded): which way each knee
// and each foot points against his front, and how far each foot's sole is tipped off flat (pitch along it, roll across it).
const log = (...a) => console.log('[PB] ' + a.join(' '));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let D = null; for (let i = 0; i < 240 && !(D && D.ANIM && Object.keys(D.ANIM.data).length > 15); i++) { await wait(250); D = window.__stkDbg && window.__stkDbg(); }
const { ANIM, THREE, animPose, B } = D; const V = () => new THREE.Vector3();
let root = B.Pelvis; while (root.parent && root.parent.parent) root = root.parent;
const deg = (r) => (r * 180 / Math.PI).toFixed(0);
const legs = () => { root.updateMatrixWorld(true); const mq = root.getWorldQuaternion(new THREE.Quaternion()), F = V().set(0, 0, 1).applyQuaternion(mq), R = V().set(-1, 0, 0).applyQuaternion(mq); F.y = 0; F.normalize(); R.y = 0; R.normalize();
  const yaw = (v) => { v = v.clone(); v.y = 0; if (v.lengthSq() < 1e-8) return 0; v.normalize(); return Math.atan2(v.dot(R), v.dot(F)); };
  const out = {};
  for (const s of ['L', 'R']) { const t = B['Thigh_' + s].getWorldPosition(V()), c = B['Calf_' + s].getWorldPosition(V()), f = B['Foot_' + s].getWorldPosition(V()), b = B['Ball_' + s].getWorldPosition(V());
    const ax = f.clone().sub(t).normalize(), knee = c.clone().sub(t.clone().addScaledVector(ax, c.clone().sub(t).dot(ax)));
    const fq = B['Foot_' + s].getWorldQuaternion(new THREE.Quaternion()), side = V().set(1, 0, 0).applyQuaternion(fq);
    out[s] = { knee: yaw(knee), kneeLen: knee.length(), foot: yaw(b.clone().sub(f)), pitch: Math.atan2(b.y - f.y, Math.hypot(b.x - f.x, b.z - f.z)), roll: Math.asin(Math.max(-1, Math.min(1, side.y))) }; }
  return out; };
for (const m of ['Hold', 'Stand (between steps)', 'Walk', 'Kick', 'Slam', 'Sweep', 'Step right']) { if (!ANIM.data[m]) continue; ANIM.cur = m; D.bump(); animPose(0.1); const g = legs();
  log(m.padEnd(22), '| knee points L', deg(g.L.knee), 'R', deg(g.R.knee), '(bend', (g.L.kneeLen * 100).toFixed(0), '/', (g.R.kneeLen * 100).toFixed(0), 'cm) | foot points L', deg(g.L.foot), 'R', deg(g.R.foot), '| sole pitch L', deg(g.L.pitch), 'R', deg(g.R.pitch), '| roll L', deg(g.L.roll), 'R', deg(g.R.roll)); }
log('(degrees off his front; + to his right)');
const hts = () => { root.updateMatrixWorld(true); const o = {}; for (const s of ['L', 'R']) o[s] = ['Foot', 'Ball', 'Toe'].map((n) => B[n + '_' + s] ? (B[n + '_' + s].getWorldPosition(V()).y * 100).toFixed(1) : '-').join('/'); return o; };
const chest = () => { root.updateMatrixWorld(true); const mq = root.getWorldQuaternion(new THREE.Quaternion()), F = V().set(0, 0, 1).applyQuaternion(mq), R = V().set(-1, 0, 0).applyQuaternion(mq); const q = B.Spine_03.getWorldQuaternion(new THREE.Quaternion()), qp = B.Pelvis.getWorldQuaternion(new THREE.Quaternion());
  const yawOf = (qq) => { let best = null; for (const ax of [[1,0,0],[0,1,0],[0,0,1],[-1,0,0],[0,-1,0],[0,0,-1]]) { const v = V().set(...ax).applyQuaternion(qq); v.y = 0; const l = v.length(); if (!best || v.dot(F) / (l || 1) > best.d) best = { d: v.dot(F) / (l || 1), v }; } const v = best.v.normalize(); return Math.atan2(v.dot(R), v.dot(F)); };
  return { chest: deg(yawOf(q)), hips: deg(yawOf(qp)) }; };
for (const m of ['Hold', 'Stand (between steps)']) { ANIM.cur = m; D.bump(); for (const t of [0, 0.5]) { animPose(t); const h = hts(), c = chest(); log(m, '@' + t, '| foot/ball/toe heights (cm) L', h.L, 'R', h.R, '| chest faces', c.chest, '° hips', c.hips, '°'); } }
log('DONE');
