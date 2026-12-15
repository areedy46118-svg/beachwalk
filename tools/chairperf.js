/* (2026-12-13) what the held chair's clear costs in real time (`FURN_HOLD_DBG.ms`), held in open floor and pressed to a wall where
 * nothing clears (the 700-ray cap). &place=ship|tav|thr. Real frames, no stepped clock. */
const Q = new URLSearchParams(location.search), PL = Q.get('place') || 'tav';
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = true;
const C = b.camera, T = b.THREE, H = b.furnHoldS, D = H.dbg;
let pr = null;
if (PL === 'ship') { C.position.set(b.SHIP_X + 4.4, 1.97, b.SHIP_Z - 1.4); b.camBaseY = 1.97; for (let i = 0; i < 500 && !(b.JPH.ship && b.shipBrk.some((B) => B.chairP && B.u.chair)); i++) { b.frame(1); await sleep(30); } pr = b.shipBrk.find((B) => B.chairP && B.u.chair).chairP; }
else { const RB = b.ROOM_BACK[PL]; RB.load(); for (let i = 0; i < 500 && !RB.ready(); i++) { b.frame(2); await sleep(50); } b.clearRoomFlags(); RB.place(); for (let i = 0; i < 160; i++) { b.frame(1); await sleep(20); }
  pr = PL === 'tav' ? b.tavChairs.find((c) => !c.seat).prop : b.thrFurn.find((F) => F.kind === 'chair').prop; }
b.grab(pr); for (let i = 0; i < 20; i++) { b.frame(1); await sleep(10); }
const E = C.position.clone();
const meas = async (name, setup) => { D.n = 0; D.ms = 0; D.stuck = 0; D.rays = 0; const t0 = performance.now(); let fr = 0;
  for (let k = 0; k < 16; k++) { setup(k); for (let i = 0; i < 4; i++) { b.frame(1); fr++; } await sleep(5); }
  log(PL, name, 'calls', D.n, 'stuck', D.stuck, '| clear ms a call', (D.ms / Math.max(1, D.n)).toFixed(3), '| most rays', D.rays, '| frame ms', ((performance.now() - t0) / fr).toFixed(1)); };
await meas('open floor', (k) => { C.position.copy(E); b.camBaseY = E.y; b.look(k * Math.PI / 8, -0.2); });
// pressed to the nearest wall: walk out along each way until a ray meets a face 0.4 m off
await meas('at a wall', (k) => { const a = k * Math.PI / 8, u = new T.Vector3(-Math.sin(a), 0, -Math.cos(a)); const t = H.ray(E.x, E.y, E.z, u.x, u.y, u.z, 30); const d = t === null ? 0 : Math.max(0, t - 0.4);
  C.position.copy(E).addScaledVector(u, d); b.camBaseY = C.position.y; b.look(a, -0.55); });
w.__holdClearOff = true; await meas('at a wall, the old hold', (k) => { const a = k * Math.PI / 8, u = new T.Vector3(-Math.sin(a), 0, -Math.cos(a)); const t = H.ray(E.x, E.y, E.z, u.x, u.y, u.z, 30); const d = t === null ? 0 : Math.max(0, t - 0.4);
  C.position.copy(E).addScaledVector(u, d); b.camBaseY = C.position.y; b.look(a, -0.55); }); w.__holdClearOff = false;
log('DONE');
