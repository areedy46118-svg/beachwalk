/* WHAT THE BLADE'S WALL TEST COSTS (2026-11-27, `SWALL`): `nearestSolidHit` from beside the wreck and the pier, at the blade's reach
 * (1.6 m), in a fan of directions — the worst and the mean, on the real clock. Two of these run a frame through a strike.
 *   PB_PORT=4243 PB_WAIT=400 sh tools/probe.sh 'evalFile&f=/tools/solidcost.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 600 && !b.state().introDone; i++) await sleep(100);
await sleep(1500);
const T = b.THREE, now = (w.__realNow || performance.now.bind(performance));
for (const [nm, obj] of [['wreck', b.wreckS()], ['pier', b.dockS()]]) {
  if (!obj) { log(nm, 'none'); continue; }
  obj.updateMatrixWorld(true); const bx = new T.Box3().setFromObject(obj), c = bx.getCenter(new T.Vector3());
  const O = new T.Vector3(c.x + (bx.max.x - c.x) + 0.8, 1.6, c.z);
  b.camera.position.copy(O);
  let worst = 0, sum = 0, n = 0, hits = 0;
  for (let k = 0; k < 64; k++) { const a = Math.PI + (k / 64 - 0.5) * 2.2, D = new T.Vector3(Math.sin(a) * -1, (k % 5 - 2) * 0.15, Math.cos(a) * -1).normalize();
    const r = b.solidRayS(O, D, 1.6); worst = Math.max(worst, r.ms); sum += r.ms; n++; if (r.d !== null) hits++; }
  log(nm, '| from', O.x.toFixed(1), O.z.toFixed(1), '| mean', (sum / n).toFixed(3), 'ms | worst', worst.toFixed(3), 'ms | hits', hits + '/' + n);
}
log('DONE');
