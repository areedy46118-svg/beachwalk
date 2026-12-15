/* THE TREE THROUGH THE FENCE (2026-12-15, the owner, on the island from feet (0.36, 0.13, 17.62) looking 2.76 rad, down at the fence from
 * the rock to the hoist: "make sure this tree doesnt go through the fence like this"). Rays a grid over the view and names each piece hit:
 * its mesh, material, and the welded run of triangles round the hit face (its box, island-local).  &pitch=-0.55
 *   PB_PORT=4233 PB_WAIT=400 sh tools/probe.sh 'evalFile&f=/tools/keeptree.js' <out> */
const Q = new URLSearchParams(location.search);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = true;
const R0 = b.ROOM_BACK.keep; R0.load(); for (let i = 0; i < 1500 && !R0.ready(); i++) { b.frame(1); await sleep(30); }
b.clearRoomFlags(); R0.place(); for (let i = 0; i < 200; i++) { b.frame(1); await sleep(10); }
const T = b.THREE, KX = -6000, KY = 800, KZ = 6000, C = b.camera, R = b.renderer;
const FX = +(Q.get('x') || 0.36), FY = +(Q.get('y') || 0.13), FZ = +(Q.get('z') || 17.62), YAW = +(Q.get('yaw') || 2.76), PIT = +(Q.get('pitch') || -0.55);
const pose = () => { C.position.set(KX + FX, KY + FY + 1.62, KZ + FZ); b.camBaseY = C.position.y; b.look(YAW, PIT); C.aspect = 2000 / 1090; C.updateProjectionMatrix(); C.updateMatrixWorld(true); };
for (let i = 0; i < 8; i++) { b.frame(1); pose(); }
b.scene.updateMatrixWorld(true);
const grab = (name) => { const src = R.domElement, c = w.document.createElement('canvas'); c.width = 800; c.height = Math.round(800 * src.height / src.width); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  const d = c.toDataURL('image/jpeg', 0.85).split(',')[1], n = Math.ceil(d.length / 8000); for (let i = 0; i < n; i++) console.log('[PBIMG]', name, i + '/' + n, d.slice(i * 8000, (i + 1) * 8000)); };
R.render(b.scene, C); grab('owner');
const ray = new T.Raycaster(), seen = new Map(), v = new T.Vector3();
const L = (p) => [p.x - KX, p.y - KY, p.z - KZ].map((a) => +a.toFixed(2)).join(',');
const piece = (h) => {
  const g = h.object.geometry, P = g.attributes.position, I = g.index, nT = I ? I.count / 3 : P.count / 3, vi = (t, k) => I ? I.getX(t * 3 + k) : t * 3 + k;
  const key = (q) => [P.getX(q), P.getY(q), P.getZ(q)].map((a) => Math.round(a * 1000)).join(',');
  const byKey = new Map(); for (let t = 0; t < nT; t++) for (let k = 0; k < 3; k++) { const kk = key(vi(t, k)); if (!byKey.has(kk)) byKey.set(kk, []); byKey.get(kk).push(t); }
  const s = new Set([h.faceIndex]), st = [h.faceIndex];
  while (st.length && s.size < 6000) { const t = st.pop(); for (let k = 0; k < 3; k++) for (const u of byKey.get(key(vi(t, k)))) if (!s.has(u)) { s.add(u); st.push(u); } }
  const bb = new T.Box3(); for (const t of s) for (let k = 0; k < 3; k++) bb.expandByPoint(v.fromBufferAttribute(P, vi(t, k)).applyMatrix4(h.object.matrixWorld));
  const grp = g.groups && g.groups.find((q) => h.faceIndex * 3 >= q.start && h.faceIndex * 3 < q.start + q.count);
  const mat = Array.isArray(h.object.material) ? h.object.material[grp ? grp.materialIndex : 0] : h.object.material;
  return { tris: s.size, box: L(bb.min) + ' .. ' + L(bb.max), mat: (mat && mat.name) || '?', mesh: h.object.name || h.object.type, faces: [...s] };
};
for (let ny = -0.9; ny <= 0.9; ny += 0.15) for (let nx = -0.9; nx <= 0.9; nx += 0.15) {
  ray.setFromCamera(new T.Vector2(nx, ny), C);
  const h = ray.intersectObjects(b.scene.children, true).find((q) => q.object.visible && q.object.isMesh && q.distance < 12); if (!h) continue;
  const p = piece(h), k = p.mesh + '|' + p.mat + '|' + p.box;
  if (!seen.has(k)) seen.set(k, { n: 0, at: L(h.point), p }); seen.get(k).n++;
}
for (const [k, s] of [...seen].sort((a, b2) => b2[1].n - a[1].n)) log('PIECE', s.n, s.p.mesh, s.p.mat, 'tris', s.p.tris, 'box', s.p.box, 'eg', s.at);

// (&cross=1) the trunk's own triangles, and how high it stands under the fence's line, a to b
if (Q.get('cross') === '1') {
  const F = b.keepFences()[1], tgt = new T.Vector3(KX + 2.13, KY + 0.34, KZ + 18.57);
  ray.set(C.position, tgt.clone().sub(C.position).normalize()); ray.far = 20;
  const h = ray.intersectObjects(b.scene.children, true).find((q) => q.object.visible && q.object.isMesh);
  const p = piece(h), g = h.object.geometry, P = g.attributes.position, I = g.index, vi = (t, k) => I ? I.getX(t * 3 + k) : t * 3 + k;
  const pos = []; for (const t of p.faces) for (let k = 0; k < 3; k++) { v.fromBufferAttribute(P, vi(t, k)).applyMatrix4(h.object.matrixWorld); pos.push(v.x, v.y, v.z); }
  const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  const m = new T.Mesh(gg, new T.MeshBasicMaterial({ side: T.DoubleSide })); m.updateMatrixWorld(true);
  log('TRUNK', p.mesh, p.mat, 'tris', p.tris, 'box', p.box);
  let best = null; const rows = [];
  for (let i = 0; i <= 60; i++) { const u = i / 60, x = F.a[0] + (F.b[0] - F.a[0]) * u, z = F.a[1] + (F.b[1] - F.a[1]) * u;
    ray.set(new T.Vector3(KX + x, KY + 5, KZ + z), new T.Vector3(0, -1, 0)); ray.far = 10; const q = ray.intersectObject(m, false)[0];
    if (q) { const y = q.point.y - KY; rows.push(u.toFixed(2) + ':' + y.toFixed(2)); if (!best || y > best.y) best = { u, x, z, y }; } }
  log('UNDER THE FENCE', rows.join(' ') || 'nothing', '| top', best && JSON.stringify({ u: +best.u.toFixed(2), x: +best.x.toFixed(2), z: +best.z.toFixed(2), y: +best.y.toFixed(2) }));
  // and where the sand is either side of the fence along that line (the island without the trunk)
  const all = []; b.scene.traverse((o) => { if (o.isMesh && o.visible && o !== h.object && /Object_16/.test(o.name)) all.push(o); });
  if (best) { ray.set(new T.Vector3(KX + best.x, KY + 5, KZ + best.z), new T.Vector3(0, -1, 0)); const hs = ray.intersectObject(h.object, false).map((q) => +(q.point.y - KY).toFixed(2)); log('ALL HEIGHTS of Object_16 down there', hs.join(' ')); }
}
log('TRUNK GONE', JSON.stringify(b.keepTrunkInfo && b.keepTrunkInfo()));
// (&walk=1) the walk's floor along where the trunk lay: the stand height under a foot at each point, and the drawn ground there
if (Q.get('walk') === '1') {
  const rows = [];
  for (const [x, z] of [[-3.5, 18.3], [-2.5, 18.9], [-1.5, 19.4], [-0.6, 19.9], [-0.27, 18.3], [0.5, 20.5], [1.2, 21.2], [2.0, 21.9], [0.36, 17.62]]) {
    ray.set(new T.Vector3(KX + x, KY + 3, KZ + z), new T.Vector3(0, -1, 0)); ray.far = 6;
    const h = ray.intersectObjects(b.scene.children, true).find((q) => q.object.visible && q.object.isMesh && q.object.name !== 'hitProxy');
    const st = b.keepStandAtS ? b.keepStandAtS(KX + x, KZ + z, KY + 0.3, 0.6) : null;
    rows.push(x + ',' + z + ' drawn ' + (h ? (h.point.y - KY).toFixed(2) : '-') + ' stand ' + (st ? (st.f - KY).toFixed(2) : '-'));
  }
  log('WALK', rows.join(' | '));
}
log('FENCES', JSON.stringify(b.keepFences ? b.keepFences() : null));
log('DONE');
