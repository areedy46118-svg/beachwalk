/* WHAT THE TAVERN WINDOW SHOWS (2026-12-12, the owner: "make the tavern windows better represent THE outside light AND SCENE … that
 * tunnel make sense when seeing it from a window maybe hide it with a stone wall"). Bay 0 broken, you on the sill at x -2.4 and at the
 * rail in the opening's middle: stills looking out and to each side; the hall looking up at the high windows' shafts; and &ray=x,y
 * (screen, -1..1) from the sill looking left: what of the keep's outside copy that line meets, and where (hall-local).
 *   PB_PORT=4243 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/tavview.js' <out> */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
const RB = b.ROOM_BACK.tav; RB.load(); for (let i = 0; i < 400 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
b.clearRoomFlags(); RB.place(); for (let i = 0; i < 90; i++) { b.frame(1); await sleep(20); }
for (let i = 0; i < 600 && !b.TAV_YARDS.on; i++) { b.frame(1); await sleep(40); }
b.settings.devMode = true; w.__clockOn();
const T = b.THREE, C = b.camera, X = -6000, Y = 800, Z = 12000, W = b.TAV_WINS, fl0 = b.tavInfoS().floor(X - 1.4, Z - 10, Y + 10), fl = typeof fl0 === 'number' ? fl0 : fl0.f;
const R = b.renderer, Q = new URLSearchParams(location.search);
const rail = b.tavRailS(); b.tavOutResetS(); if (rail) rail.bays[0].dead = true;
const shotAt = (nm, yaw, pitch, fov = 75) => { C.fov = fov; C.updateProjectionMatrix(); for (let i = 0; i < 3; i++) { b.look(yaw, pitch); w.__adv(1); } C.updateMatrixWorld(true); R.render(b.scene, C); shot(nm, 640, 1.0); };
const stand = (x, z) => { C.position.set(X + x, fl + 1.7, Z - 12.2); b.camBaseY = C.position.y; for (let f = 0; f < 60; f++) { C.position.z = Math.max(C.position.z - 0.05, Z + z); C.position.x = X + x; w.__adv(1); } };
stand(-2.4, -13.35);
log('on the sill at', (C.position.x - X).toFixed(2), (C.position.z - Z).toFixed(2), '| out', !!b.tavOutS());
for (const [nm, yaw, p] of [['sill_out', 0, 0], ['sill_L40', 0.7, 0.05], ['sill_L70', 1.2, 0.05], ['sill_R40', -0.7, 0.05], ['sill_R70', -1.2, 0.05]]) shotAt(nm, yaw, p);
if (Q.get('ray')) {
  const [sx, sy] = Q.get('ray').split(',').map(Number), yaw = +(Q.get('yaw') || 0.7);
  b.look(yaw, 0.05); w.__adv(1); C.updateMatrixWorld(true);
  const G = b.TAV_YARDS.G; G.traverse((o) => { if (o.isMesh) o.raycast = T.Mesh.prototype.raycast; });
  const rc = new T.Raycaster(); for (let gy = -0.6; gy <= 0.61; gy += 0.3) for (let gx = -0.9; gx <= 0.91; gx += 0.3) { rc.setFromCamera(new T.Vector2(gx, gy), C); const h = rc.intersectObject(G, true)[0];
    if (h) log('RAY', gx.toFixed(1), gy.toFixed(1), '→', h.object.name, 'd', h.distance.toFixed(1), 'hall-local', (h.point.x - X).toFixed(1), (h.point.y - fl).toFixed(1), (h.point.z - Z).toFixed(1)); }
}
stand(-0.43, -12.7);
for (const [nm, yaw, p] of [['rail_L50', 0.9, 0.05], ['rail_R50', -0.9, 0.05]]) shotAt(nm, yaw, p);
C.position.set(X - 1.4, fl + 1.7, Z - 8.5); b.camBaseY = C.position.y; w.__adv(2); shotAt('hall_window', 0, 0.05, 75);
C.position.set(X - 5.5, fl + 1.7, Z - 10.5); b.camBaseY = C.position.y; w.__adv(2); shotAt('hall_bayL', -0.9, 0.1, 75);
C.position.set(X - 1.4, fl + 1.7, Z - 4); b.camBaseY = C.position.y; w.__adv(2);
shotAt('hall_up', 0.3, 0.9, 75);
if (Q.get('out')) {   // (&out=1: from outside, hovering in front of the facade, looking back at it; and the same with the keep's copy hidden)
  w.requestAnimationFrame = () => 0;
  const KO = b.TAV_YARDS.G;
  for (const [nm, x, y, z, tx, ty, tz] of [['out_front', -1.4, 2.5, -19, -1.4, 2.0, -13], ['out_left', 4, 3, -18, -6, 2, -12.5], ['out_top', -3, 12, -17, -4, 0, -12]]) {
    C.position.set(X + x, fl + y, Z + z); C.lookAt(X + tx, fl + ty, Z + tz); C.updateMatrixWorld(true); R.render(b.scene, C); shot(nm, 560, 1.0);
    if (KO) { KO.visible = false; R.render(b.scene, C); shot(nm + '_nokeep', 560, 1.0); KO.visible = true; } }
}
log('DONE');
