/* ELVÉDOR'S FENCE (2026-12-14, the owner: "i shouldnt be able to clip through this fence at elvedors and texture it better"): from
 * inside the lot, walk (and sprint, and jump) straight at the fence every 15°, and along it; log how far out toward the pickets the
 * eye got (`elvYardD`, 0 = the pickets' line) wherever a fence stands. &shots=1 takes stills of the boards.
 * PB_PORT=4247 PB_WAIT=500 sh tools/probe.sh 'evalFile&f=/tools/elvfence.js' <out> */
const Q = new URLSearchParams(location.search);
for (let i = 0; i < 100 && !b.state().started; i++) { try { b.beginGame(); } catch (e) {} await sleep(150); }
for (let i = 0; i < 300 && !b.state().introDone; i++) await sleep(100);
b.settings.devMode = true; await sleep(1500);
const C = b.camera;
const go = async (x, z, n = 120) => { C.position.set(x, 1.75, z); b.camBaseY = 1.75; for (let i = 0; i < n; i++) { b.frame(1); await sleep(25); } };
await go(9, -690, 200); await go(13.6, -702.9, 300);
for (let i = 0; i < 300 && !b.elvYardDS; i++) await sleep(50);
b.settings.devMode = false;
const Y = b.ELV_YARD_S, cx = (Y.x0 + Y.x1) / 2, cz = (Y.z0 + Y.z1) / 2;
log('yard', Y.x0, Y.x1, Y.z0.toFixed(1), Y.z1.toFixed(1), 'house', b.HOUSE_X, b.HOUSE_Z);
const fenced = (x, z) => b.elvPathNearS(x, z) >= 1.55 + 0.35 && b.elvYardDS(x, z) < 1.5;   // (by the fence: out the gate and down the gully to the beach is the way in)
let worst = -9, worstAt = '', inBoards = 0, frames = 0, runs = 0, out = 0;
const place = (x, z) => { const f = b.elvLandS(x, z, 6)[1]; C.position.set(x, (f ?? 4) + 1.7, z); b.camBaseY = C.position.y; b.fallbackLook = true; for (let i = 0; i < 4; i++) b.step(1 / 60); };
for (let a = 0; a < 24; a++) {
  const ang = a / 24 * Math.PI * 2, dx = Math.sin(ang), dz = Math.cos(ang);
  // the start: 2.5 m inside the fence along this way out from the middle
  let r = 0; while (r < 30 && b.elvYardDS(cx + dx * r, cz + dz * r) < -2.5) r += 0.1;
  const sx = cx + dx * r, sz = cz + dz * r;
  if (!fenced(sx + dx * 2.5, sz + dz * 2.5)) continue;
  for (const mode of ['walk', 'sprint', 'jump', 'slant']) {
    place(sx, sz); runs++;
    b.keys.KeyW = true; b.keys.ShiftLeft = mode !== 'walk';
    for (let t = 0; t < 240; t++) {
      const yaw = Math.atan2(-dx, -dz) + (mode === 'slant' ? 0.9 : 0);
      b.look(yaw, -0.2); b.keys.Space = mode === 'jump' && t % 40 === 20;
      b.step(1 / 60); frames++;
      const p = C.position, d = b.elvYardDS(p.x, p.z);
      if (fenced(p.x, p.z) && d > worst) { worst = d; worstAt = mode + ' ' + (ang * 180 / Math.PI).toFixed(0) + '° ' + p.x.toFixed(2) + ',' + p.z.toFixed(2); }
      if (fenced(p.x, p.z) && d > -0.2) inBoards++;
      if (d > 0.3 && fenced(p.x, p.z)) out++;
    }
    b.keys.KeyW = false; b.keys.ShiftLeft = false; b.keys.Space = false;
  }
}
log('fence:', runs, 'runs,', frames, 'frames | closest the eye came to the pickets', worst.toFixed(3), 'm (', worstAt, ') | frames within 0.2 m of them', inBoards, '| frames out past them', out);
// and the way in still open: from the beach up the gully to the yard
if (Q.get('shots') === '1') {
  w.requestAnimationFrame = () => 0; await sleep(50);
  const view = (x, y, z, lx, ly, lz) => { C.position.set(x, y, z); b.camBaseY = y; b.lookAt(lx, ly, lz); b.updateFarProps && b.updateFarProps(); C.updateMatrixWorld(true); };
  // close, the way the owner's shot was: the fence 1 m off, by the lot's back (+x) side, and a run of it
  const fx = Y.x1, fz = cz + 3, f1 = b.elvLandS(fx - 1.2, fz, 6)[1] ?? 4;
  view(fx - 1.1, f1 + 1.5, fz, fx, f1 + 0.55, fz + 0.3); shot('fence-near', 900, 2.6);
  view(fx - 1.6, f1 + 1.6, fz - 3, fx, f1 + 0.5, fz + 4); shot('fence-run', 900, 2.6);
}
log('DONE');
