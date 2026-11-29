/* THE KEEP'S CRATES AND BARRELS (2026-11-28, the owner: "change every crate and barrel … the ones outside the tavern to the ones from
 * the castle and make them breakable"). They are baked into the keep's merged `Fortress` mesh. Its islands (welded triangle groups)
 * sized like a crate (0.45-1.7 m a side, near cubic) or a barrel (round in plan 0.35-1.0, 0.5-1.4 tall), with their middles, sizes,
 * triangle counts; and stills from above each cluster so a reader can see what they are.
 *   PB_PORT=4300 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/keepstores.js' <out> */
const Q2 = new URLSearchParams(location.search);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
const R = b.ROOM_BACK.keep; R.load(); for (let i = 0; i < 1500 && !R.ready(); i++) { b.frame(1); await sleep(30); } b.clearRoomFlags(); R.place(); for (let i = 0; i < 200; i++) { b.frame(1); await sleep(20); }
w.__clockOn(); const C = b.camera, T = b.THREE;
let K = null; b.scene.traverse((o) => { if (!K && o.isMesh && o.material && o.material.name === 'Fortress') K = o; });
const all = []; b.scene.traverse((o) => { if (o.isMesh && o.material && o.material.name === 'Fortress' && o.geometry.index) all.push(o); });
log('Fortress meshes', all.length, all.map((o) => o.geometry.index.count / 3).join(' '));
const sz = new T.Vector3(), c = new T.Vector3(), found = [];
for (const o of all) {
  o.updateMatrixWorld(true);
  const I = b.meshIslandsS(o), cnt = new Map(); for (let t = 0; t < I.roots.length; t++) cnt.set(I.roots[t], (cnt.get(I.roots[t]) || 0) + 1);
  for (const [r, e] of I.box) {
    e.getSize(sz); e.getCenter(c);
    const lo = Math.min(sz.x, sz.z), hi = Math.max(sz.x, sz.z);
    const crate = lo > 0.45 && hi < 1.7 && sz.y > 0.4 && sz.y < 1.5 && hi / lo < 1.6;
    const barrel = (lo > 0.35 && hi < 1.0 && sz.y > 0.5 && sz.y < 1.4 && hi / lo < 1.2 && (cnt.get(r) || 0) > 40) || (Q2.has('pier') && (cnt.get(r) || 0) > 40 && hi < 1.4 && sz.y < 1.0 && sz.y > 0.4);
    const st = b.keepStandAtS(c.x, c.z, e.min.y + 0.05, 0.3); const sits = !!(st && Math.abs(st.f - e.min.y) < 0.2) || (e.min.y < 806 && e.min.y > 799);
    const nearPier = Q2.has('pier') ? (Math.hypot(c.x + 6005.4, c.z - 6034.4) < +Q2.get('pier') && e.min.y > 799 && e.min.y < 803) : true;
    if ((crate || barrel) && sits && e.min.y < 812 && nearPier) found.push({ o, r, c: c.clone(), s: sz.clone(), n: cnt.get(r) || 0, k: barrel ? 'barrel?' : 'crate?' });
  }
}
log('candidates', found.length);
log('tavern door', JSON.stringify(b.TAV_DOOR || null));
for (const f of found) log(`  ${f.k} at (${f.c.x.toFixed(2)}, ${f.c.y.toFixed(2)}, ${f.c.z.toFixed(2)}) size ${f.s.x.toFixed(2)} x ${f.s.y.toFixed(2)} x ${f.s.z.toFixed(2)} tris ${f.n}`);
w.__ks = found;
// stills: from 4 m up and 3 m off each of up to 6 clusters
const done = []; let k = 0;
for (const f of found) { if (done.some((d) => d.distanceTo(f.c) < 4) || k >= 10) continue; done.push(f.c); k++;
  C.position.set(f.c.x + 2.2, f.c.y + 1.6, f.c.z + 2.2); b.camBaseY = C.position.y; b.lookAt(f.c.x, f.c.y, f.c.z); w.__adv(2); C.position.set(f.c.x + 2.2, f.c.y + 1.6, f.c.z + 2.2); b.lookAt(f.c.x, f.c.y, f.c.z); C.updateMatrixWorld(true); b.renderer.render(b.scene, C); shot('keepstore_' + k, 420, 1.0); log('still', k, 'at', f.c.x.toFixed(1), f.c.y.toFixed(1), f.c.z.toFixed(1)); }
log('DONE');
