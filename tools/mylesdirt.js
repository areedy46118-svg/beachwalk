/* MYLES, DIRTIER (2026-12-11, the owner: "make myles a little more dirty and blend into the game more his deisgn is kinda bland"). At the
 * fort's gate 3.2 m from him: his meshes' bind heights in file units (what the grime's height is measured on), then stills of him from the
 * front and the side as the game draws him. `&w___mylesClean=1` the old look (set before he is made).
 *   PB_PORT=4227 PB_WAIT=800 sh tools/probe.sh 'evalFile&f=/tools/mylesdirt.js&tag=after' <out> */
const Q = new URLSearchParams(location.search), TAG = Q.get('tag') || 'x';
for (const [k, v] of Q) if (k.startsWith('w_')) w[k.slice(2)] = v === '1' ? true : v;
w.eval(await (await fetch('/tools/minotaur.js?' + Date.now())).text());
await w.__mnGate(3.2);
w.eval(await (await fetch('/tools/c13shot.js?' + Date.now())).text());
const step = w.__c13Step, M = b.MINO, mu = M.u, T = b.THREE || b.TB3, C = b.camera;
step(40);
mu.model.traverse((o) => { if (o.isSkinnedMesh) { o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox; log('mesh', o.name, [].concat(o.material).map((m) => m.name).join('/'), 'y', bb.min.y.toFixed(2), '..', bb.max.y.toFixed(2), 'grit', !!([].concat(o.material)[0].userData.myU)); } });
const p = mu.g.position, ry = mu.g.rotation.y, F = new T.Vector3(Math.sin(ry), 0, Math.cos(ry)), R = new T.Vector3(Math.cos(ry), 0, -Math.sin(ry));
w.requestAnimationFrame = () => 0;
for (const [nm, d, up, fov] of [['front', F, 1.1, 46], ['chest', F.clone().multiplyScalar(0.9).add(R.clone().multiplyScalar(0.4)).normalize(), 1.45, 24], ['legs', F.clone().multiplyScalar(0.9).sub(R.clone().multiplyScalar(0.4)).normalize(), 0.45, 26]]) {
  C.position.set(p.x + d.x * 3.4, p.y + up + 0.2, p.z + d.z * 3.4); C.lookAt(p.x, p.y + up, p.z); C.fov = fov; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  b.renderer.render(b.scene, C); shot(TAG + '_' + nm, 520, 1.5);
}
log('DONE');
