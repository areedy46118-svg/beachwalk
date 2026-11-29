/* LOOKS ROUND THE KEEP'S TAVERN DOOR (2026-11-28, for the crates and barrels outside it): stills at eye height from a stride out of
 * the door, 8 headings; and from the pier's spawn, 4. &yaws=… overrides.
 *   PB_PORT=4300 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/keeplook.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
const R = b.ROOM_BACK.keep; R.load(); for (let i = 0; i < 1500 && !R.ready(); i++) { b.frame(1); await sleep(30); } b.clearRoomFlags(); R.place(); for (let i = 0; i < 200; i++) { b.frame(1); await sleep(20); }
w.__clockOn(); const C = b.camera;
const p0 = C.position.clone(); log('placed at', p0.x.toFixed(2), p0.y.toFixed(2), p0.z.toFixed(2));
for (let k = 0; k < 8; k++) { const yaw = k * Math.PI / 4; C.position.copy(p0); b.camBaseY = p0.y; b.look(yaw, -0.25); w.__adv(2); C.position.copy(p0); b.look(yaw, -0.25); C.updateMatrixWorld(true); b.renderer.render(b.scene, C); shot('kl_' + k, 400, 1.0); }
log('DONE');
