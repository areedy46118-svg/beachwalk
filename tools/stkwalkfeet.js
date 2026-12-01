// Headless (PB_PAGE=stk_pose.html, &run=/tools/stkwalkfeet.js[&fixed=1]): the knight's walk — which way each knee and each foot (toes) points
// through it, and how much each foot jitters (its turn's change of speed between 240ths)
const log = (...a) => console.log('[PB] ' + a.join(' '));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let D = null; for (let i = 0; i < 240 && !(D && D.ANIM && Object.keys(D.ANIM.data).length > 15); i++) { await wait(250); D = window.__stkDbg && window.__stkDbg(); }
const { ANIM, THREE, B, animPose } = D, V = () => new THREE.Vector3();
try { const S = await (await fetch('poses/stk_test_state.json?' + Date.now())).json(); ANIM.keys = S.keys; ANIM.rec = S.rec; ANIM.poles = S.poles; ANIM.pins = S.pins; } catch (e) {}
ANIM.cur = 'Walk'; ANIM.playing = false; D.bump();
let root = B.Pelvis; while (root.parent && root.parent.parent) root = root.parent;
const ang = (a, b) => 2 * Math.acos(Math.min(1, Math.abs(a.dot(b)))) * 180 / Math.PI;
const N = 240, K = { L: [], R: [] }, Fo = { L: [], R: [] }, Q = { L: [], R: [] };
for (let i = 0; i < N; i++) { animPose(i / N); root.updateMatrixWorld(true); const mq = root.getWorldQuaternion(new THREE.Quaternion()), F = V().set(0, 0, 1).applyQuaternion(mq), R = V().set(-1, 0, 0).applyQuaternion(mq); F.y = 0; F.normalize(); R.y = 0; R.normalize();
  const yaw = (v) => { v = v.clone(); v.y = 0; if (v.lengthSq() < 1e-8) return 0; v.normalize(); return Math.atan2(v.dot(R), v.dot(F)) * 57.3; };
  for (const s of ['L', 'R']) { const t = B['Thigh_' + s].getWorldPosition(V()), c = B['Calf_' + s].getWorldPosition(V()), f = B['Foot_' + s].getWorldPosition(V()), b = B['Ball_' + s].getWorldPosition(V()); const ax = f.clone().sub(t).normalize(); K[s].push(yaw(c.clone().sub(t.clone().addScaledVector(ax, c.clone().sub(t).dot(ax))))); Fo[s].push(yaw(b.clone().sub(f))); Q[s].push(B['Foot_' + s].getWorldQuaternion(new THREE.Quaternion())); } }
for (const s of ['L', 'R']) { let jerk = 0; for (let i = 0; i < N; i++) { const a = Q[s][(i + N - 1) % N], b = Q[s][i], c = Q[s][(i + 1) % N]; jerk = Math.max(jerk, Math.abs(ang(b, c) - ang(a, b))); }
  const mn = (A) => Math.min(...A).toFixed(0), mx = (A) => Math.max(...A).toFixed(0), av = (A) => (A.reduce((x, y) => x + y, 0) / A.length).toFixed(0);
  log((s === 'L' ? 'left ' : 'right') + ' | toes point', mn(Fo[s]), 'to', mx(Fo[s]), '(mean', av(Fo[s]) + ') | knee', mn(K[s]), 'to', mx(K[s]), '(mean', av(K[s]) + ') | foot jitter (turn-speed change per 240th, worst)', jerk.toFixed(2) + '°'); }
log('(degrees off his front, + to his right)'); log('DONE');
