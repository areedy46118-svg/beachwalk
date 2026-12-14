/* Henry's cell measured (2026-12-13): rays from his spot along x, z and up against the dungeon's meshes (room-local), for the
 * surveillance camera's corner. PB_PORT=4247 PB_WAIT=200 sh tools/probe.sh 'evalFile&f=/tools/dunbox.js' <out> */
for (let i = 0; i < 400 && !b.state().started; i++) { b.frame(1); await sleep(20); }
b.loadDungeonS();
for (let i = 0; i < 900 && !(b.dunS().ready && b.dunS().henry); i++) { b.frame(1); await sleep(30); }
const D = b.dunS(), T = b.THREE, W = D.w; W.updateMatrixWorld(true);
log('ready', D.ready, 'henry', !!D.henry, 'at', JSON.stringify(D.DUN_HENRY));
const meshes = []; W.traverse((o) => { if (o.isMesh && !(o.userData && o.userData.bwGhost) && (!D.henry || !D.henry.w.getObjectById(o.id))) meshes.push(o); });
const rc = new T.Raycaster();
const ray = (lx, ly, lz, dx, dy, dz) => { const o = W.localToWorld(new T.Vector3(lx, ly, lz)); rc.set(o, new T.Vector3(dx, dy, dz).normalize()); rc.far = 20; const h = rc.intersectObjects(meshes, false)[0]; return h ? W.worldToLocal(h.point.clone()) : null; };
const f3 = (v) => v ? `${v.x.toFixed(2)},${v.y.toFixed(2)},${v.z.toFixed(2)}` : '-';
for (const [x, z] of [[-1.6, 1.25], [-1.0, 0], [-0.5, -1.5], [0, 2]]) {
  const y = -0.4;
  log(`from ${x},${z}: +x ${f3(ray(x, y, z, 1, 0, 0))} -x ${f3(ray(x, y, z, -1, 0, 0))} +z ${f3(ray(x, y, z, 0, 0, 1))} -z ${f3(ray(x, y, z, 0, 0, -1))} up ${f3(ray(x, y, z, 0, 1, 0))} down ${f3(ray(x, y, z, 0, -1, 0))}`);
}
// Henry's head, room-local
{ const h = D.henry; h.w.updateMatrixWorld(true); const hd = h.B.CC_Base_Head ? W.worldToLocal(h.B.CC_Base_Head.getWorldPosition(new T.Vector3())) : null; log('his head', f3(hd), 'hips', f3(h.B.CC_Base_Hip ? W.worldToLocal(h.B.CC_Base_Hip.getWorldPosition(new T.Vector3())) : null)); }
log('DONE');
