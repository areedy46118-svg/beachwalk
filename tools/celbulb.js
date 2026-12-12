/* THE BULB OVER THE CELLAR'S MACHINES (2026-12-11, the owner: "have a lightbulb hanging in the cellar at elvedors that subtley illuminates the
 * cellar in the dryer room", his still from feet (−4.01, 0, −1.33) aiming at (−4.66, 2.72, −0.64)). In through the doors; stood on his
 * spot looking at it, and looking down the laundry from it. Stills.   PB_PORT=4227 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/celbulb.js' <out> */
for (const [k, v] of new URLSearchParams(location.search)) if (k.startsWith('w_')) w[k.slice(2)] = +v;   // (`&w___celBulbOld=1`: the first, dimmer bulb)
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true;
const C = b.camera, HX = b.HOUSE_X, HY = b.HOUSE_Y, HZ = b.HOUSE_Z;
b.elvLandSet(true); C.position.set(HX + 7.5, HY + 1.9, HZ); b.camBaseY = C.position.y;
for (let i = 0; i < 900; i++) { b.frame(1); await sleep(15); const s = b.celS(); if (s.out && s.ready && i > 60) break; }
b.startCellar(1);
for (let i = 0; i < 400 && (b.celS().celBusy || !b.celS().inCel); i++) { b.frame(1); await sleep(10); }
for (let i = 0; i < 60; i++) { b.frame(1); await sleep(10); }
const X = b.CEL_X, Y = b.CEL_Y, Z = b.CEL_Z;
w.requestAnimationFrame = () => 0;
for (const [nm, ex, ey, ez, tx, ty, tz] of [['at', -4.01, 1.7, -1.33, -4.66, 2.3, -0.64], ['room', -4.01, 1.7, -1.33, -5.6, 1.0, -0.2], ['back', -2.6, 1.7, -0.9, -5.5, 1.2, -1.2]]) {
  C.position.set(X + ex, Y + ey, Z + ez); C.lookAt(X + tx, Y + ty, Z + tz); C.updateMatrixWorld(true);
  b.renderer.render(b.scene, C); shot(nm, 560, 1.0);
}
log('DONE');
