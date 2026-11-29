/* THE GLASS SHARDS, LOOKED AT (2026-11-28, the owner: "improve these glass shards as well they just look like shapes"). The beach's
 * first glass float (6.5, −22) broken where it lies, at night, the camera standing over it; stills as they fly (0.15 s), landed (2 s),
 * and close (the camera brought down beside them), and one a step to the side (the glint moves).
 *   PB_PORT=4314 PB_WAIT=400 sh tools/probe.sh 'evalFile&f=/tools/glassshard.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = true;
const C = b.camera, P = b.physPropsS().find((q) => q.mesh && q.onImpact && Math.abs(q.mesh.position.x - 6.5) < 1.5 && Math.abs(q.mesh.position.z + 22) < 1.5);
if (!P) { log('no float'); } else {
  P.mesh.position.set(14, P.mesh.position.y, -22); const f = P.mesh.position.clone();   // (on the dry sand: in the swash a piece under a wave is hidden)
  w.requestAnimationFrame = () => 0;
  b.tp(f.x + 1.6, 1.55, f.z + 1.1); b.lookAt(f.x, 0.05, f.z); for (let i = 0; i < 5; i++) b.step(1 / 60);
  P.onImpact(20); log('broken', P.dead);
  for (let i = 0; i < 9; i++) b.step(1 / 60); b.lookAt(f.x, 0.3, f.z); shot('gs_fly', 900, 1.6);
  for (let i = 0; i < 40; i++) b.step(1 / 60);
  { const T = b.THREE, rc = new T.Raycaster(), out = []; b.scene.traverse((o) => { if (o.isMesh && o.geometry && o.geometry.userData.shared && o.material && o.material.vertexColors && o.material.transparent && out.length < 8) {
      const h = b.worldDrawnHit(new T.Vector3(o.position.x, 5, o.position.z), new T.Vector3(0, -1, 0), 10, 0.0);
      out.push({ y: +o.position.y.toFixed(3), drawn: h ? +h.point.y.toFixed(3) : null, what: h ? (h.hit.object.name || h.hit.object.type) : '', s: +o.scale.x.toFixed(2), gnd: +b.state().groundY || 0 }); } });
    log('pieces vs the drawn ground', JSON.stringify(out)); }
  for (let i = 0; i < 80; i++) b.step(1 / 60); b.lookAt(f.x, 0.0, f.z); shot('gs_land', 900, 1.6);
  b.tp(f.x + 0.7, 0.75, f.z + 0.5); b.lookAt(f.x, 0.0, f.z); b.step(1 / 60); b.lookAt(f.x, 0.0, f.z); shot('gs_close', 900, 1.6);
  b.tp(f.x - 0.9, 0.9, f.z + 0.6); b.lookAt(f.x, 0.0, f.z); b.step(1 / 60); b.lookAt(f.x, 0.0, f.z); shot('gs_side', 900, 1.6);
  let n = 0, ys = []; b.scene.traverse((o) => { if (o.isMesh && o.geometry && o.geometry.userData.shared && o.material && o.material.vertexColors && o.material.transparent) { n++; if (ys.length < 6) ys.push([+o.position.x.toFixed(2), +o.position.y.toFixed(3), +o.position.z.toFixed(2), o.visible]); } }); log('shards in the scene', n, JSON.stringify(ys));
}
log('DONE');
