/* THE KEEP'S TORCHES UP CLOSE (2026-12-11, the owner, a still of a cresset on its post: "these torches need to look drastically better
 * they look ai"). The keep placed; for the first pier cresset and a door brand, stills from 1.4 m and 3.5 m at the flame's height and a
 * little under it, and one from the pier's start down the row. `&t=` seconds of the clock first.
 *   PB_PORT=4227 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/keeptorch.js' <out> */
const Q = new URLSearchParams(location.search);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = true;
const R0 = b.ROOM_BACK.keep; R0.load(); for (let i = 0; i < 1500 && !R0.ready(); i++) { b.frame(1); await sleep(30); }
b.clearRoomFlags(); R0.place(); for (let i = 0; i < 240; i++) { b.frame(1); await sleep(20); }
const T = b.THREE, C = b.camera, L = b.keepLightState(), tor = (L && L.torches) || [];
log('torches', tor.length);
w.requestAnimationFrame = () => 0;
for (let i = 0; i < (+(Q.get('t') || 2)) * 60; i++) b.step(1 / 60);
const P = tor.map((t) => t.l.getWorldPosition(new T.Vector3()));
const still = (nm, at, look) => { C.position.copy(at); b.camBaseY = at.y; C.lookAt(look); C.updateMatrixWorld(true); b.camera.fov = 60; b.camera.updateProjectionMatrix(); b.renderer.render(b.scene, C); shot(nm, 640, 1.0); };
const picks = [[0, 'pier'], [tor.length - 1, 'door']];
for (const [i, nm] of picks) {
  const F = P[i]; if (!F) continue; const fl = F.clone().add(new T.Vector3(0, -0.25, 0));
  // from the side of it that is open: the way to the keep's spawn
  const sp = new T.Vector3(b.KEEP_X + b.KEEP_SPAWN.x, F.y, b.KEEP_Z + b.KEEP_SPAWN.z), d = sp.sub(F).setY(0); if (d.lengthSq() < 0.01) d.set(0, 0, 1); d.normalize();
  const side = new T.Vector3(d.z, 0, -d.x);
  still(nm + '_close', fl.clone().addScaledVector(d, 1.2).addScaledVector(side, 0.5).add(new T.Vector3(0, -0.25, 0)), fl);
  still(nm + '_mid', fl.clone().addScaledVector(d, 3.4).addScaledVector(side, 1.2).add(new T.Vector3(0, -0.4, 0)), fl.clone().add(new T.Vector3(0, -0.5, 0)));
  for (let k = 0; k < 9; k++) b.step(1 / 60);
  still(nm + '_close2', fl.clone().addScaledVector(d, 1.2).addScaledVector(side, 0.5).add(new T.Vector3(0, -0.25, 0)), fl);
}
if (P.length > 1) { const a = P[0], z = P[Math.min(P.length - 2, 3)]; const dir = z.clone().sub(a).setY(0).normalize(); still('row', a.clone().addScaledVector(dir, -4).add(new T.Vector3(0.6, -0.4, 0)), z.clone().add(new T.Vector3(0, -0.8, 0))); }
log('DONE');
