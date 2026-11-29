/* THE BEACH'S ROCKS, OLD COLUMNS AGAINST JOLT (2026-11-28, `jcharBeachStep`). Every standing rock mass Jolt holds, approached from 8 sides
 * 4 m out by the real keys (W, Shift on some, a jump on some), aimed at its middle and 0.5 rad off it (a glancing walk along its face),
 * 70 frames each — run twice, `__jcharOff` true (the columns) then false. Per run, against the drawn rock (rays at `rockGroup` alone):
 *   THROUGH: the eye's move between frames crossing a rock face;   STOPS: pressing at speed and moving under 10 % of the stride;
 *   FLOAT: on the ground over a rock, the feet more than 0.12 m above its drawn top under them;  SUNK: the feet more than 0.10 m
 *   inside it;  and the frame cost. A still of the biggest cluster after.
 *   PB_PORT=4308 PB_WAIT=1500 sh tools/probe.sh 'evalFile&f=/tools/jbeachwalk.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) await sleep(100);
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true;
for (let i = 0; i < 400 && !(b.JBEACH && b.JBEACH.done); i++) { b.frame(1); await sleep(20); }
log('jolt rocks', b.JBEACH && b.JBEACH.n);
w.__clockOn();
const C = b.camera, T = b.THREE, G = b.rockGroupS();
const masses = (b.JBEACH.list || []).filter((o) => o.userData.jb);
const rc = new T.Raycaster(); const rocks = masses;
const hitRock = (O, D, far) => { rc.set(O, D); rc.near = 0; rc.far = far; return rc.intersectObjects(rocks, false)[0] || null; };
const topUnder = (x, z, y) => { const h = hitRock(new T.Vector3(x, y + 1.0, z), new T.Vector3(0, -1, 0), 3); return h ? h.point.y : null; };
const foot = (x, z, y) => { let lo = null, hi = null; for (const [ox, oz] of [[0, 0], [0.2, 0], [-0.2, 0], [0, 0.2], [0, -0.2]]) { const t = topUnder(x + ox, z + oz, y); if (t === null) continue; lo = lo === null ? t : Math.min(lo, t); hi = hi === null ? t : Math.max(hi, t); } return { lo, hi }; };
const res = {};
for (const mode of ['old', 'jolt']) {
  w.__jcharOff = mode === 'old'; let rs = 5; const rnd = () => ((rs = (rs * 9301 + 49297) % 233280) / 233280);
  const R = { gstops: 0, gframes: 0, walks: 0, frames: 0, through: 0, stops: 0, float: 0, sunk: 0, onRock: 0, ms: [] };
  for (const m of masses) {
    const bb = new T.Box3().setFromObject(m), mid = bb.getCenter(new T.Vector3()), rad = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2;
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * Math.PI * 2, sx = mid.x + Math.sin(a) * (rad + 4), sz = mid.z + Math.cos(a) * (rad + 4);
      if (sx > b.CLIFF_BLOCK_XS() || sx < -8) continue;
      const g0 = b.groundUnder ? b.groundUnder(sx, sz) || 0 : 0;
      C.position.set(sx, g0 + 1.7, sz); b.camBaseY = C.position.y; b.keys.KeyW = false; for (let i = 0; i < 4; i++) w.__adv(1);
      const off = (k % 2 ? 0.5 : 0) * (rnd() < 0.5 ? -1 : 1), yaw = Math.atan2(-(mid.x - sx), -(mid.z - sz)) + off;
      b.look(yaw, -0.1); const run = rnd() < 0.5, jump = rnd() < 0.35; R.walks++;
      const prev = C.position.clone();
      for (let i = 0; i < 70; i++) {
        b.keys.KeyW = true; b.keys.ShiftLeft = run; b.keys.Space = jump && i % 30 === 8;
        const t0 = performance.now(); w.__adv(1); R.ms.push(performance.now() - t0); R.frames++;
        const p = C.position, d = new T.Vector3().subVectors(p, prev), L = d.length();
        if (L > 1e-4 && L < 2) { d.multiplyScalar(1 / L); if (hitRock(prev.clone(), d, L)) R.through++; }
        const hz = Math.hypot(p.x - prev.x, p.z - prev.z), want = (run ? 5.7 : 3.4) / 60;
        if (i > 5 && b.state().onGround && hz < want * 0.1) { R.stops++; if (off) R.gstops++; } if (off && i > 5) R.gframes++;
        if (b.state().onGround) { const feet = b.camBaseY - b.playerEyeS(), F = foot(p.x, p.z, feet); if (F.hi !== null && F.hi > (b.groundUnder ? (b.groundUnder(p.x, p.z) || 0) : 0) + 0.2) { R.onRock++; if (feet - F.hi > 0.12) R.float++; if (F.lo - feet > 0.10) R.sunk++; } }
        prev.copy(p);
      }
      b.keys.KeyW = false; b.keys.Space = false; b.keys.ShiftLeft = false;
    }
    await sleep(0);
  }
  R.ms.sort((a, c) => a - c);
  log(`${mode.toUpperCase()}: walks ${R.walks}, frames ${R.frames} | eye THROUGH rock ${R.through} | dead stops ${R.stops} (on glancing walks ${R.gstops} of ${R.gframes} frames) | frames stood on rock ${R.onRock}: floating ${R.float}, sunk in ${R.sunk} | frame median ${R.ms[R.ms.length >> 1].toFixed(2)} ms | jolt step ${b.JBEACH.steps ? (b.JBEACH.ms / b.JBEACH.steps).toFixed(3) + ' ms' : '-'}`);
}
log('DONE');
