/* THE LIGHTHOUSE FROM WHERE YOU STAND (2026-12-13, the owner: "the lighthouse looks different when i look at it from different
 * spots and distances"). The island's tower drawn from the beach, the castle's sand and the boardwalk at a spread of
 * distances, each with the far detail (`LOD`) on and off, the same view side by side; the level each island mesh used logged.
 * PB_PORT=4247 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/lhlook.js' <out>   (&lod=keep: leave the far detail as the game has it) */
const Q = new URLSearchParams(w.parent.location.search);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
b.settings.devMode = true;
for (let i = 0; i < 90 * 60 && !b.state().introDone; i++) { b.frame(1); if (i % 20 === 0) await sleep(1); }
w.requestAnimationFrame = () => 0;
const C = b.camera, T = w.THREE || b.THREE, L = b.lodS();
C.position.set(4, 1.7, -1100); b.loadIsle();
for (let i = 0; i < 600 && !b.isleS().ready; i++) { b.frame(1); await sleep(100); }
log('isle ready', b.isleS().ready);
const AX = { x: -4.5, y: 32, z: -1275 };
// distance, bearing (from the tower; 0 = from the beach to the south, +x side), height of the eye
const VIEWS = (Q.get('v') || '30:20,60:25,120:10,200:5,350:3,600:3,900:2,60:-40,120:-60,200:70').split(',').map((s) => s.split(':').map(Number));
const isleMeshes = []; b.scene.traverse((o) => { if (o.isMesh && /^isle_/.test(o.name)) isleMeshes.push(o); });
log('isle meshes', isleMeshes.length, isleMeshes.map((m) => m.name + ':' + Math.round((m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3)).join(' '));
const fov0 = C.fov;
for (const [dist, bear] of VIEWS) {
  const a = bear * Math.PI / 180;
  const x = AX.x + Math.sin(a) * dist, z = AX.z + Math.cos(a) * dist;
  C.position.set(x, 1.7 + (dist < 60 ? 22 : 0), z);
  // a narrower lens the farther off, so the tower is the same size in every still (what changes is only what is drawn)
  C.fov = Math.max(1.2, Math.min(70, 2 * Math.atan(16 / dist) * 57.3)); C.updateProjectionMatrix();
  C.lookAt(AX.x, AX.y, AX.z); C.updateMatrixWorld(true);
  b.lodOn(true);
  for (let i = 0; i < 400; i++) { b.updateFarProps && b.updateFarProps(); b.lodTick ? b.lodTick() : b.frame(1); if (i > 40 && !L.queue.length && !L.busy) break; if (i % 4 === 0) await sleep(4); }
  C.position.set(x, 1.7 + (dist < 60 ? 22 : 0), z); C.fov = Math.max(1.2, Math.min(70, 2 * Math.atan(16 / dist) * 57.3)); C.updateProjectionMatrix(); C.lookAt(AX.x, AX.y, AX.z); C.updateMatrixWorld(true);
  b.frame(1);
  C.position.set(x, 1.7 + (dist < 60 ? 22 : 0), z); C.lookAt(AX.x, AX.y, AX.z); C.updateMatrixWorld(true);
  const lv = L.list.filter((e) => /^isle_/.test(e.m.name)).map((e) => e.m.name.replace('isle_', '') + '=' + e.cur).join(' ');
  b.lodBegin(); shot(`lh_${dist}_${bear}_on`, 360, 1.6); b.lodEnd();
  b.lodOn(false); shot(`lh_${dist}_${bear}_off`, 360, 1.6); b.lodOn(true);
  log('view', dist, 'm bearing', bear, 'fov', C.fov.toFixed(1), '| levels', lv);
}
C.fov = fov0; C.updateProjectionMatrix();
log('DONE');
