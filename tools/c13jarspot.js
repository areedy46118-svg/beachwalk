/* "PUT A JAR WHERE THE THIRD SCREENSHOT IS IN THE CASTLE" (2026-11-29, his still in Castle XIII: feet 6.13, 0.69, -6.79, look 0.50 down a
 * narrow passage to a dead end with a stone ledge). From his feet along his look: the end wall's distance, the floor every 0.25 m, and a
 * still; then (`&jar=1`) the jar the game laid there and whether it can be taken from where you stand.
 *   PB_PORT=4917 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/c13jarspot.js' <out> */
const Q = new URLSearchParams(location.search);
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
w.eval(await (await fetch('/tools/c13look.js?' + Date.now())).text()); log('c13', JSON.stringify(await w.__c13LookBoot()));
const T = b.THREE, C = b.camera, X = b.C13_X, Y = b.C13_Y, Z = b.C13_Z, FX = 6.13, FY = 0.69, FZ = -6.79, YAW = 0.50;
const fwd = new T.Vector3(-Math.sin(YAW), 0, -Math.cos(YAW));
const ms = []; b.scene.traverse((o) => { if (o.isMesh && o.visible && /castle13/.test((function n(q) { return q ? (q.name || '') + ' ' + n(q.parent) : ''; })(o))) ms.push(o); });
const E = new T.Vector3(X + FX, Y + FY + 0.5, Z + FZ);
const wall = new T.Raycaster(E, fwd, 0, 12).intersectObjects(ms, false)[0];
log(`end wall along his look at ${wall ? wall.distance.toFixed(2) : 'none'} m (${wall ? wall.object.name : ''})`);
const fl = []; for (let s = 0; s <= (wall ? wall.distance : 4) + 0.01; s += 0.25) { const P = E.clone().addScaledVector(fwd, s); P.y = Y + FY + 2.5; const h = new T.Raycaster(P, new T.Vector3(0, -1, 0), 0, 6).intersectObjects(ms, false)[0]; fl.push(`${s.toFixed(2)}:${h ? (h.point.y - Y).toFixed(2) : '-'}`); }
log('floor along it (metres ahead: height in the room): ' + fl.join(' '));
const sideR = new T.Vector3(-fwd.z, 0, fwd.x); for (const sd of [-1, 1]) { const h = new T.Raycaster(E, sideR.clone().multiplyScalar(sd), 0, 5).intersectObjects(ms, false)[0]; log(`side ${sd > 0 ? 'right' : 'left'} wall at ${h ? h.distance.toFixed(2) : 'none'} m`); }
if (Q.get('jar')) { const J = b.c13JarS ? b.c13JarS() : null; log('the jar: ' + (J && J.jar ? `at (${(J.jar.position.x - X).toFixed(2)}, ${(J.jar.position.y - Y).toFixed(2)}, ${(J.jar.position.z - Z).toFixed(2)}) taken ${J.taken}` : 'NONE')); }
w.requestAnimationFrame = () => 0; C.position.set(X + FX, Y + FY + 1.7, Z + FZ); b.look(YAW, -0.35); C.updateMatrixWorld(true); b.renderer.render(b.scene, C); shot('c13jar', 640, 1.6);
log('DONE');
