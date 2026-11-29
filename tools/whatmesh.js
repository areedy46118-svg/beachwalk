/* WHAT IS DRAWN HERE (2026-11-28): scene-root meshes (parent the Scene) and doors within 2.5 m of given points, in the first castle.
 *   PB_PORT=4296 PB_WAIT=500 sh tools/probe.sh 'evalFile&f=/tools/whatmesh.js&pts=6.43,1.48,-1188.82;8.70,1.28,-1170.93' <out> */
const Q = new URLSearchParams(location.search), PTS = (Q.get('pts') || '').split(';').map((s) => s.split(',').map(Number));
const ev = async (f) => w.eval(await (await fetch(f + '?' + Date.now())).text());
await ev('/tools/burntest.js'); await ev('/tools/fortboot.js'); log('boot', JSON.stringify(await w.__fortBoot()));
const T = b.THREE; b.scene.updateMatrixWorld(true);
for (const p of PTS) {
  const P = new T.Vector3(p[0], p[1], p[2]), seen = [];
  b.scene.traverse((o) => { if (!o.isMesh || !o.visible) return; let vis = true; for (let q = o; q; q = q.parent) if (!q.visible) vis = false; if (!vis) return;
    if (!(o.parent === b.scene || /door/i.test(o.name + (o.parent && o.parent.name)))) return;
    o.geometry.computeBoundingSphere(); const c = o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld), r = o.geometry.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis();
    const d = c.distanceTo(P) - r; if (d > 2.5) return;
    const m = Array.isArray(o.material) ? o.material[0] : o.material;
    seen.push(`${o.name || '(no name)'} ${o.geometry.type} tris ${(o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3} r ${r.toFixed(2)} at (${c.x.toFixed(1)}, ${c.y.toFixed(1)}, ${c.z.toFixed(1)}) mat ${m && m.type} col ${m && m.color ? m.color.getHexString() : ''} map ${m && m.map && m.map.image ? (m.map.image.src || 'canvas').slice(-40) : '-'} ud ${JSON.stringify(Object.keys(o.userData)).slice(0, 80)} rO ${o.renderOrder}`); });
  log(`AT (${p.join(', ')}):`); for (const s of seen.slice(0, 12)) log('   ', s);
}
log('DONE');
