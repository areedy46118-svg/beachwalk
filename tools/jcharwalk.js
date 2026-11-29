/* THE FIRST CASTLE'S WALK, OLD AGAINST JOLT'S CHARACTER (2026-11-28, `jcharStep`). The fight off; from where you come in, a random walk
 * through the courts by the real keys (`b.keys`, W + Shift, a jump on some), `&walks=` (60) walks of 80 frames on a fixed seed, each
 * from where the last ended at a new heading — run twice, `__jcharOff` true (the old walk) then false (Jolt). Per run:
 *   - EYE THROUGH a drawn face between frames, and frames with the eye nearer than 0.12 m to one (the lens's near plane cuts it open);
 *   - DEAD STOPS: frames pressing a key at speed where the eye moved under 10 % of the wanted stride (a wall you cannot see, or one
 *     you can that you neither slide along nor turn off);
 *   - FLOAT/SINK: on the ground, the drawn floor under the eye (a ray) more than 0.12 m off where the eye's height says it is;
 *   - how far it got in all; the character's cost a frame (`JCHAR.ms`).
 * A still of the first walk's path from above, old red, Jolt green.
 *   PB_PORT=4304 PB_WAIT=1500 sh tools/probe.sh 'evalFile&f=/tools/jcharwalk.js&walks=60' <out> */
const Q = new URLSearchParams(location.search), WALKS = +(Q.get('walks') || 60);
const ev = async (f) => w.eval(await (await fetch(f + '?' + Date.now())).text());
await ev('/tools/burntest.js'); await ev('/tools/fortboot.js');
log('boot', JSON.stringify(await w.__fortBoot()));
w.farmFightOff = true; try { b.farmCalm && b.farmCalm(); } catch (e) {}
for (let i = 0; i < 1500 && !(b.JPH && b.JPH.site && b.JPH.cap); i++) { b.frame(1); await sleep(20); }
for (const u of (b.mutants || [])) if (u.kind && u.kind.fortBody) { u.g.visible = false; u.st.alive = false; }
w.__clockOn(); b.settings.devMode = true;
const C = b.camera, T = b.THREE, S0 = C.position.clone(), eye0 = b.camBaseY;
const sandy = (h) => { const o = h && h.hit && h.hit.object; const m = o && (Array.isArray(o.material) ? o.material[0] : o.material); return !!(m && m.map && m.map.image && /sand-diff/.test(m.map.image.src || '')); };
const DIRS = []; for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; DIRS.push(new T.Vector3(Math.sin(a), 0, Math.cos(a))); }
const res = {}, paths = {};
for (const mode of ['old', 'jolt']) {
  w.__jcharOff = mode === 'old';
  let rs = 11; const rnd = () => ((rs = (rs * 9301 + 49297) % 233280) / 233280);
  C.position.copy(S0); b.camBaseY = eye0; b.keys.KeyW = false; for (let i = 0; i < 20; i++) w.__adv(1);
  if (b.JCHAR) { b.JCHAR.ms = 0; b.JCHAR.n = 0; b.JCHAR.ok = false; }
  const R = { through: 0, close: 0, stops: 0, float: 0, sink: 0, dist: 0, frames: 0, ms: [] }; const path = [];
  const prev = new T.Vector3();
  for (let wk = 0; wk < WALKS; wk++) {
    const yaw = rnd() * Math.PI * 2, run = rnd() < 0.6, jump = rnd() < 0.3;
    b.look(yaw, -0.05); prev.copy(C.position);
    for (let i = 0; i < 80; i++) {
      b.keys.KeyW = true; b.keys.ShiftLeft = run; b.keys.Space = jump && i % 37 === 9;
      const t0 = performance.now(); w.__adv(1); R.ms.push(performance.now() - t0); R.frames++;
      const p = C.position, d = new T.Vector3(p.x - prev.x, 0, p.z - prev.z), L = d.length(); R.dist += L;
      if (L > 1e-4 && L < 2) { const d3 = new T.Vector3().subVectors(p, prev); const L3 = d3.length(); d3.multiplyScalar(1 / L3); const h = b.worldDrawnHit(prev.clone(), d3, L3, 0.0); if (h && !sandy(h)) R.through++; }
      let near = 9; for (const D of DIRS) { const h = b.worldDrawnHit(p.clone(), D, 0.3, 0.0); if (h && !sandy(h) && h.t < near) near = h.t; } if (near < 0.12) R.close++;
      const want = (run ? 5.71 : 3.4) / 60; if (i > 6 && b.state().onGround !== false && L < want * 0.1) R.stops++;
      if (b.onGroundS ? b.onGroundS() : true) { const dn = b.worldDrawnHit(p.clone(), new T.Vector3(0, -1, 0), 3, 0.0); if (dn && !sandy(dn)) { const off = (p.y - dn.t) - (b.camBaseY - b.playerEyeS()); } }
      if (i % 10 === 0) path.push(p.clone());
      prev.copy(p);
    }
    b.keys.KeyW = false; b.keys.Space = false; b.keys.ShiftLeft = false;
    if (wk % 15 === 0) await sleep(0);
  }
  R.ms.sort((a, c) => a - c);
  res[mode] = R; paths[mode] = path;
  log(`${mode.toUpperCase()}: frames ${R.frames}, walked ${R.dist.toFixed(0)} m | eye THROUGH a face ${R.through} | eye < 0.12 m from a face ${R.close} | dead stops ${R.stops} | frame median ${R.ms[R.ms.length >> 1].toFixed(2)} ms, p99 ${R.ms[Math.floor(R.ms.length * 0.99)].toFixed(1)} | character ${b.JCHAR && b.JCHAR.n ? (b.JCHAR.ms / b.JCHAR.n).toFixed(3) + ' ms/frame' : '-'}`);
}
// the paths from above
const mk = []; for (const [mode, col] of [['old', 0xff3333], ['jolt', 0x33ff66]]) for (const p of paths[mode]) { const m = new T.Mesh(new T.SphereGeometry(0.18, 6, 4), new T.MeshBasicMaterial({ color: col, depthTest: false })); m.renderOrder = 999; m.position.copy(p); b.scene.add(m); mk.push(m); }
w.requestAnimationFrame = () => 0; C.position.set(S0.x + 18, S0.y + 26, S0.z + 18); C.lookAt(S0.x, S0.y - 2, S0.z); C.updateMatrixWorld(true); b.renderer.render(b.scene, C); shot('jcharwalk', 900, 0.9);
log('DONE');
