/* The strong knight's court's dead and blood, close (2026-12-11): the men lying on the paving, the blood on the stones and up the walls,
 * the heap's foot.   PB_PORT=4227 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/stkgore.js' <out>   (&old=1: the old limp dead) */
const Q = new URLSearchParams(location.search);
if (Q.get('old')) w.__stkLimpOld = true;
w.eval(await (await fetch('/tools/minotaur.js?' + Date.now())).text());
await w.__mnGate(4.5);
w.eval(await (await fetch('/tools/c13shot.js?' + Date.now())).text());
for (let i = 0; i < 120 && !b.c13State().ready; i++) { await sleep(300); w.__c13Step(2); }
b.skipTakes(); await w.__c13Go(); b.skipTakes();
for (let i = 0; i < 600 && !(b.stkGoreS().built && b.stkGoreAt().men.length >= 8 && b.scene.getObjectByName('stkGore') && b.scene.getObjectByName('stkGore').visible); i++) { w.__c13Step(1); if (i % 4 === 0) await sleep(30); }
for (let i = 0; i < 60; i++) w.__c13Step(1);
log('gore', JSON.stringify(b.stkGoreS()));
const A = b.stkGoreAt(), cam = b.camera.position;
const at = (p, d, hgt, yaw, name, fov = 0) => { cam.set(p[0] + Math.sin(yaw) * d, p[1] + hgt, p[2] + Math.cos(yaw) * d); b.camBaseY = cam.y; b.lookAt(p[0], p[1] + 0.1, p[2]); w.__c13Step(2);
  const f0 = b.camera.fov; if (fov) { b.camera.fov = fov; b.camera.updateProjectionMatrix(); } shot(name, 640, 1); b.camera.fov = f0; b.camera.updateProjectionMatrix(); };
log('men', A.men.length);
for (let k = 0; k < 6 && k * 3 < A.men.length; k++) at(A.men[k * 3], 2.2, 1.5, k * 1.7, 'man' + k, 48);
for (let k = 0; k < 3; k++) at(A.spots[k * 13 + 4], 3.4, 2.2, k * 2.1 + 0.5, 'floor' + k, 60);
// up a wall: stand in the court's middle-ish looking at the nearest wall, a few ways
for (let k = 0; k < 4; k++) { const p = A.spots[2 + k * 5]; cam.set(p[0], p[1] + 1.7, p[2]); b.camBaseY = cam.y; b.look(k * 2.1, -0.05); w.__c13Step(2); shot('wall' + k, 640, 1); }
// wide over the court from the arch side
{ const p = A.spots[0]; cam.set(p[0] + 9, p[1] + 3.2, p[2] + 6); b.camBaseY = cam.y; b.lookAt(p[0], p[1], p[2]); w.__c13Step(2); shot('wide', 640, 1.4); }
log('DONE');
