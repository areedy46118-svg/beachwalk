/* THE WHALE TOOTH LOADS FROM ITS GZIPPED scene.bin (2026-11-28, "store whale compressed"): loaded (`loadWhaleTooth`), its source built,
 * its triangle count and size — as before the storage changed (1 M triangles, ~9.2 cm along x).
 *   PB_PORT=4870 PB_WAIT=300 sh tools/probe.sh 'evalFile&f=/tools/toothload.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
const errs = []; w.addEventListener('error', (e) => errs.push(e.message));
const R = b.toothS(); R.load(); let src = null;
for (let i = 0; i < 600 && !(src = b.toothS().src()); i++) { b.frame(1); await sleep(50); }
if (!src) { log('TOOTH: NOT BUILT', errs.join(' | ')); } else {
  let tris = 0; src.traverse((o) => { if (o.isMesh) tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; });
  const box = new b.THREE.Box3().setFromObject(src), sz = box.getSize(new b.THREE.Vector3());
  log(`TOOTH: built | ${Math.round(tris)} triangles | size ${sz.x.toFixed(3)} × ${sz.y.toFixed(3)} × ${sz.z.toFixed(3)} m | errors ${errs.length}`);
}
log('DONE');
