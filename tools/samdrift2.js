// Headless (PB_PAGE=sam_pose.html, &run=/tools/samdrift2.js): every joint, every way (each of its three axes, 30 and 70 degrees),
// on the moves he shapes — turned at a moment and let go: how far is it from where he left it, once the move is worked out again?
const log = (...a) => console.log('[PB] ' + a.join(' '));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let I = null; for (let i = 0; i < 200 && !(I && I.ANIM && I.ANIM.data.Idle && I.kat()); i++) { await wait(250); I = window.__samIn && window.__samIn(); }
const { ANIM, THREE, model, animPose, LOCK } = I;
let F = {}; model.traverse((o) => { if (o.isBone) F[o.name] = o; });
const ang = (a, b) => 2 * Math.acos(Math.min(1, Math.abs(a.dot(b)))) * 180 / Math.PI;
const joints = ['DEF-shoulderL', 'DEF-shoulderR', 'DEF-upper_armL', 'DEF-upper_armR', 'DEF-forearmL', 'DEF-forearmR', 'DEF-handL', 'DEF-handR', 'DEF-spine003', 'DEF-spine005', 'DEF-spine006', 'DEF-thighL', 'DEF-shinR', 'DEF-footL', 'DEF-f_index01R'];
const keep = JSON.stringify({ k: ANIM.keys, p: ANIM.pins, r: ANIM.rec, e: ANIM.poles });
const moves = (location.search.match(/moves=([^&]*)/) || [])[1]; const MV = moves ? decodeURIComponent(moves).split(',') : ['Swing', 'Block', 'Taunt', 'Stagger', 'Guard', 'Idle', 'Run'];
let all = 0, bad = 0;
for (const mv of MV) {
  const worst = {};
  for (const n of joints) { const o = F[n]; if (!o) continue;
    for (const ax of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) for (const deg of [30, 70]) for (const t of [0.2, 0.6]) {
      const S = JSON.parse(keep); ANIM.keys = S.k; ANIM.pins = S.p; ANIM.rec = S.r; ANIM.poles = S.e; ANIM.cur = mv; LOCK.leftWrist = mv !== 'Die'; window.__samBump();
      ANIM.t = t; animPose(t); const before = o.quaternion.clone();
      o.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(...ax), deg * Math.PI / 180)); const want = o.quaternion.clone();
      window.__samAnimEdit(o, before); animPose(t); const d = ang(o.quaternion, want); all++; if (d > 1) bad++;
      if (!worst[n] || d > worst[n].d) worst[n] = { d, w: 'xyz'[ax.indexOf(1)] + deg + '@' + t };
    } }
  log(mv, Object.entries(worst).map(([n, v]) => n.replace('DEF-', '') + ' ' + v.d.toFixed(1) + (v.d > 1 ? ' (' + v.w + ')' : '')).join(' | '));
}
log('cases', all, '| more than 1 degree off where it was left:', bad);
log('DONE');
