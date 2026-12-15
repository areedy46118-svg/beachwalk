/* THE SCOURGER'S COMING DOWN (2026-12-14, the owner: "make his flight down in the start moves less exaggerated hes moving around all
 * weird make him be looking right at you too"): the descent on the fake clock from where the game stands you, every quarter second —
 * how far his body turns off you (deg), how far his hips swing off his root (m, level), his height — and stills through your lens.
 *   PB_PORT=4247 PB_WAIT=500 sh tools/probe.sh 'evalFile&f=/tools/kingdesc.js' <out> */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = false; b.fallbackLook = true;
const errs = []; w.addEventListener('error', (e) => errs.push('uncaught ' + e.message));
b.devTeleportTemple();
for (let i = 0; i < 900 && !(b.KING.u && b.KING.u.ready); i++) { b.frame(1); await sleep(50); }
const u = b.KING.u, T = b.THREE, C = b.camera, X = b.TMP_X, Y = b.TMP_Y, Z = b.TMP_Z, F = b.tmpFloorAt(0, 0);
w.__clockOn();
C.position.set(X - 20, Y + F + 1.7, Z); b.lookAt(X, Y + F + 2, Z);
for (let i = 0; i < 600 && b.kingS().mode !== 'descend'; i++) w.__adv(1);
const hip = u.bones && (u.bones.hip || u.bones.hips || u.bones.pelvis), V = new T.Vector3();
let maxTurn = 0, maxSway = 0, sumTurn = 0, n = 0; const rows = []; const shots = [6, 9, 12, 14.5];
for (let f = 0; f < 60 * 20 && b.kingS().mode === 'descend'; f++) {
  w.__adv(1);
  const t = b.KING.mt, P = u.g.position, want = Math.atan2(C.position.x - P.x, C.position.z - P.z);
  let d = want - b.KING.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); const deg = Math.abs(d) * 180 / Math.PI;
  let sway = 0; if (hip) { hip.getWorldPosition(V); sway = Math.hypot(V.x - P.x, V.z - P.z); }
  if (u.g.visible && t > 4) { maxTurn = Math.max(maxTurn, deg); sumTurn += deg; n++; maxSway = Math.max(maxSway, sway); }
  if (f % 15 === 0) rows.push(t.toFixed(2) + ':' + deg.toFixed(0) + '°/' + sway.toFixed(2) + '/' + (P.y - Y - F).toFixed(1));
  if (shots.length && t >= shots[0]) { shots.shift(); b.renderer.render(b.scene, C); shot('desc-' + t.toFixed(1), 640, 1.3); }
}
log('descent (t: turn off you / hips off his root m / height):', rows.join(' '));
log('while seen: turn off you max', maxTurn.toFixed(1), 'mean', (sumTurn / Math.max(1, n)).toFixed(1), 'deg | hips off root max', maxSway.toFixed(2), 'm | mode now', b.kingS().mode, '| errors', errs.length, errs.slice(0, 2).join(' '));
log('DONE');
