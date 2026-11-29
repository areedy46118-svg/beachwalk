/* THE WRECK'S WALLS, BY THE EYE (2026-11-27, the owner, with a picture from inside her planking: "MAKE ME STOP CLIPPING THROUGH THE
 * BOAT WALLS ANYWHERE ON IT"). `tools/shipsweep.js`'s walk (every spot on a level, 8 headings, a jump now and then, the real step),
 * but what it watches is the EYE against what is drawn: each frame, rays from the eye in 16 ways round and 8 up and down out to
 * 0.4 m (`worldDrawnHit`) — nearer than `NEAR` (the lens's 0.1 m near plane opened out by a 105° view) is a wall in your face, and
 * the eye's own move from last frame crossing a face is through it. Per level: spots, frames, the worst, and where, on what mesh.
 *   PB_PORT=4284 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/wreckclip.js&lvl=deck,hold,house&step=0.9' <out> */
const Q = new URLSearchParams(location.search), LVLS = (Q.get('lvl') || 'deck,hold,house').split(','), STEP = +(Q.get('step') || 0.9), NEAR = +(Q.get('near') || 0.17);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 600 && !b.state().introDone; i++) await sleep(100);
await sleep(1500);
b.settings.devMode = true; b.fallbackLook = true;
const T = b.THREE, S = b.shipwreck, n = S.userData.nav, ox = S.position.x, oz = S.position.z, p = b.camera.position;
S.visible = true; S.updateMatrixWorld(true);
const name = (o) => { let s = ''; for (let q = o, k = 0; q && k < 3; q = q.parent, k++) s += (q.name || q.type) + (k < 2 ? '<' : ''); return s.slice(0, 60); };
// (rays against HER only — her meshes, visible — not the whole scene: 25 rays a frame against the world ran out the probe's time)
const DIRS = [];
for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; DIRS.push(new T.Vector3(Math.sin(a), 0, Math.cos(a))); }
for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + 0.4; DIRS.push(new T.Vector3(Math.sin(a) * 0.7, 0.7, Math.cos(a) * 0.7)); }
DIRS.push(new T.Vector3(0, 1, 0));
const meshes = []; S.traverse((o) => { if (o.isMesh && o.visible && !(o.userData && o.userData.bwGhost) && o.name !== 'hitProxy') { const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m && m.visible !== false && !(m.transparent && m.opacity < 0.05)) meshes.push(o); } });
const RC = new T.Raycaster(); RC.firstHitOnly = true;
const hitShip = (O, D, far) => { RC.set(O, D); RC.near = 0; RC.far = far; const h = RC.intersectObjects(meshes, false)[0]; return h ? { t: h.distance, hit: h } : null; };
const near = (eye) => { let best = null; for (const d of DIRS) { const h = hitShip(eye, d, 0.4); if (h && (!best || h.t < best.t)) best = { t: h.t, o: h.hit.object, d }; } return best; };
log('her meshes', meshes.length);
const out = [];
for (const lvl of LVLS) {
  const feet0 = lvl === 'deck' ? n.DECK_Y : lvl === 'house' ? n.DECK_Y + n.BR_STEP : n.HOLD_Y;
  const spots = [];
  for (let x = -12; x <= 12.5; x += STEP) for (let z = -4.6; z <= 4.6; z += STEP) {
    const inHouse = x > n.BR_X0 + 0.25 && x < n.BR_X1 - 0.25 && Math.abs(z) < n.BR_HZ - 0.25;
    if (lvl === 'house' ? !inHouse : lvl === 'deck' ? inHouse : (x < -8 || x > 7.2 || Math.abs(z) > 3.6)) continue;
    if (Math.abs(z) > n.halfAtY(x, feet0 + 0.2) - 0.3) continue;
    const f = b.shipFloorAt(x, z, feet0); if (f === null || Math.abs(f - feet0) > 0.05) continue;
    if ((n.props || []).some((q) => feet0 >= q[4] - 0.1 && feet0 <= q[5] && x > q[0] - 0.4 && x < q[2] + 0.4 && z > q[1] - 0.4 && z < q[3] + 0.4)) continue;
    spots.push([x, z]);
  }
  const R = { lvl, spots: spots.length, walks: 0, frames: 0, close: 0, through: 0, minT: 9, minAt: '', seen: new Map() };
  const prev = new T.Vector3();
  for (const s of spots) {
    for (let k = 0; k < 8; k++) {
      b.keys.KeyW = false; b.keys.Space = false; b.keys.ShiftLeft = false; b.keys.KeyC = false;
      b.tp(ox, 1.7, oz + 25); b.step(1 / 60);
      for (let j = 0; j < 2; j++) { b.tp(s[0] + ox, feet0 + 1.7, s[1] + oz); b.groundY = feet0; for (let i = 0; i < (j ? 6 : 24); i++) b.step(1 / 60); }
      if (Math.hypot(p.x - ox - s[0], p.z - oz - s[1]) > 0.08) continue;
      const yaw = k * Math.PI / 4 + 0.2; b.look(yaw, -0.05); prev.copy(p); R.walks++;
      const run = k % 2 === 0, jump = k % 3 === 1;
      for (let i = 0; i < 84; i++) {
        b.keys.KeyW = true; b.keys.ShiftLeft = run; b.keys.Space = jump && (i % 40 === 5);
        b.heal && b.heal(); b.step(1 / 60); R.frames++;
        const lx = p.x - ox, lz = p.z - oz;
        const c = near(p);
        if (c && c.t < NEAR) { R.close++; const key = name(c.o) + '@' + lx.toFixed(0) + ',' + lz.toFixed(0) + ',' + (p.y - 1.7).toFixed(0); if (!R.seen.has(key)) R.seen.set(key, `${c.t.toFixed(3)} m from ${name(c.o)} at local (${lx.toFixed(2)}, eye ${p.y.toFixed(2)}, ${lz.toFixed(2)}) looking ${(c.d.y > 0.5 ? 'up' : c.d.y < -0.5 ? 'down' : c.d.y > 0 ? 'up-side' : c.d.y < 0 ? 'down-side' : 'side')} | ${lvl} walk from (${s[0].toFixed(1)}, ${s[1].toFixed(1)}) heading ${k}`); }
        if (c && c.t < R.minT) { R.minT = c.t; R.minAt = `${name(c.o)} at (${lx.toFixed(2)}, ${p.y.toFixed(2)}, ${lz.toFixed(2)})`; }
        const d = new T.Vector3().subVectors(p, prev), L = d.length();
        if (L > 1e-4 && L < 2) { d.multiplyScalar(1 / L); const h = hitShip(prev.clone(), d, L); if (h) { R.through++; const key = 'X' + name(h.hit.object) + '@' + lx.toFixed(0) + ',' + lz.toFixed(0); if (!R.seen.has(key)) R.seen.set(key, `THROUGH ${name(h.hit.object)} at local (${lx.toFixed(2)}, eye ${p.y.toFixed(2)}, ${lz.toFixed(2)}) | ${lvl} from (${s[0].toFixed(1)}, ${s[1].toFixed(1)}) heading ${k}`); } }
        prev.copy(p);
      }
    }
    await sleep(0);
    if (spots.indexOf(s) % 10 === 0) log('  ...', lvl, 'spot', spots.indexOf(s), 'of', spots.length, '| close', R.close, 'through', R.through);
  }
  b.keys.KeyW = false; b.keys.Space = false; b.keys.ShiftLeft = false;
  log(`LEVEL ${lvl}: spots ${R.spots}, walks ${R.walks}, frames ${R.frames} | eye nearer than ${NEAR} m to a drawn face: ${R.close} frames | eye through a face: ${R.through} | nearest ${R.minT.toFixed(3)} m (${R.minAt})`);
  for (const v of [...R.seen.values()].slice(0, 30)) log('   ', v);
}
log('DONE');
