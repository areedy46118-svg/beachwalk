/* ELVEDOR'S HOUSE AFTER ITS MERGE (2026-11-27, `bakeStatic` on the house, its glass single-pass): stills from the yard, from the porch
 * and inside the ground floor, and the merge's mesh counts — to see nothing went missing or changed.
 *   PB_PORT=4243 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/housestill.js' <out> */
b.settings.devMode = true;
for (let i = 0; i < 300 && !b.state().started; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) { b.introDone = true; b.frame(2); await sleep(20); }
const C = b.camera;
for (let i = 0; i < 600 && !(b.houseWorldS() && b.houseWorldS().userData.merged); i++) { C.position.set(24, 0, -712); b.camBaseY = 1.7; b.frame(1); await sleep(10); }
log('merged', JSON.stringify(b.houseWorldS().userData.merged));
w.__clockOn && w.__clockOn();
// walked in: up the gully a step a frame (the lot refuses a camera put into it), then to each spot the same way
const walkTo = async (x, z) => { for (let i = 0; i < 900; i++) { const dx = x - C.position.x, dz = z - C.position.z, d = Math.hypot(dx, dz); if (d < 0.05) break; const st = Math.min(0.06, d); C.position.x += dx / d * st; C.position.z += dz / d * st; b.frame(1); if (i % 20 === 0) await sleep(1); } };
C.position.set(9.4, 1.7, -702); b.camBaseY = 1.7; for (let i = 0; i < 30; i++) b.frame(1);
for (const [x, z] of [[12.2, -702.6], [14.2, -703.4], [15.7, -704.3], [17.2, -705.5], [18.8, -706.8], [20.4, -707.9], [22.0, -708.9], [23.8, -709.8]]) await walkTo(x, z);
for (const [nm, x, z, yaw, pitch] of [['yard', 25, -711, -1.2, 0.08], ['porch', 27.4, -713.8, -1.5, 0.0], ['back', 41.5, -721, 1.4, 0.05]]) {
  await walkTo(x, z); for (let i = 0; i < 20; i++) { b.look(yaw, pitch); b.frame(1); }
  log(nm, 'at', C.position.x.toFixed(2), C.position.y.toFixed(2), C.position.z.toFixed(2)); shot('house_' + nm, 560, 1.0);
}
log('DONE');
