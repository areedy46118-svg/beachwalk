/* THE DOJO'S SOUTH-WEST FLIGHT, AS A CHECKPOINT LEAVES IT (2026-11-28, the owner: "these paths that were blocked should always be blocked",
 * "it did this on reload of a checkpoint"). The dojo placed the way a load places it (`ROOM_BACK.dojo`), then from 5 m down the flight's axis
 * on the courtyard side: a still at it, and a walk up it for 4 s by the keys with a jump now and then — how far up you got.
 * `&h=` the heap's index in `YARD_HEAPS`-order spots below.
 *   PB_PORT=4423 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/dojoflight.js' <out> */
const Q = new URLSearchParams(location.search);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true; b.fallbackLook = true;
const R0 = b.ROOM_BACK.dojo; R0.load(); for (let i = 0; i < 1500 && !R0.ready(); i++) { b.frame(1); await sleep(30); }
b.clearRoomFlags(); R0.place(); for (let i = 0; i < 300; i++) { b.frame(1); await sleep(16); }
log('dojo', JSON.stringify(b.dojoArenaInfo()));
const T = b.THREE, C = b.camera, DX = 6000, DY = 800, DZ = 6000;
const spots = [[-12.16, -7.61, -0.759, -0.651]];
w.__clockOn();
const key = (code, on) => w.dispatchEvent(new w.KeyboardEvent(on ? 'keydown' : 'keyup', { code, key: code }));
for (const [hx, hz, ox, oz] of spots) {
  const sx = DX + hx - ox * 5, sz = DZ + hz - oz * 5, g = b.dojoGridAt(sx, sz), fy = g && g.f > -90 ? DY + g.f : DY + 0.3;
  C.position.set(sx, fy + 1.7, sz); b.camBaseY = C.position.y; for (let i = 0; i < 10; i++) { C.position.x = sx; C.position.z = sz; w.__adv(1); }
  const yaw = Math.atan2(-ox, -oz);
  w.requestAnimationFrame = () => 0; b.look(yaw, 0.08); C.updateMatrixWorld(true); b.renderer.render(b.scene, C); shot('flight', 800, 1); w.requestAnimationFrame = (f) => setTimeout(f, 16);
  let far = -9; const along = () => (C.position.x - (DX + hx)) * ox + (C.position.z - (DZ + hz)) * oz;
  for (let i = 0; i < 240; i++) { b.look(yaw, 0); key('KeyW', true); if (i % 45 === 30) key('Space', true); if (i % 45 === 34) key('Space', false); w.__adv(1); far = Math.max(far, along()); }
  key('KeyW', false);
  log(`flight at (${hx}, ${hz}): started ${(-5).toFixed(1)} m before the heap's line, got to ${far.toFixed(2)} m (past 0.6 = through) | feet ${(b.camBaseY - 1.7 - DY).toFixed(2)}`);
}
log('DONE');
