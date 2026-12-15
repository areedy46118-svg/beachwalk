/* THE STRAY BOARD BY THE WRECK and THE CD MOUND (2026-12-14, the owner: "get rid of these random pieces of wood/geometry that is
 * sticking out of the boat", a still from feet (-1.28, 0, -150.68) looking 0.49 rad; "move the digsite with the cd in it a little
 * back before the music trigger for seeing the boat"). Stands there, rays a grid over the board's part of the view and names what
 * each hits (its chain of parents, its box); reports the mounds and where the wreck's reveal fires down the beach.
 *   PB_PORT=4214 PB_WAIT=200 sh tools/probe.sh 'evalFile&f=/tools/wreckstray.js' <out>  (&pitch=0.1&shots=1) */
const QS = new URLSearchParams(location.search);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 600 && !b.state().introDone; i++) await sleep(100);
await sleep(800);
b.settings.devMode = true;
const T = b.THREE, C = b.camera, R = b.renderer;
const grab = (name) => { const d = R.domElement.toDataURL('image/jpeg', 0.8).split(',')[1], n = Math.ceil(d.length / 8000); for (let i = 0; i < n; i++) console.log('[PBIMG]', name, i + '/' + n, d.slice(i * 8000, (i + 1) * 8000)); };
const eye = b.playerEyeS ? b.playerEyeS() : 1.7;
const PX = +(QS.get('x') || -1.28), PZ = +(QS.get('z') || -150.68), PY = +(QS.get('yaw') || 0.49);
const pose = (p) => { C.position.set(PX, eye, PZ); b.camBaseY = eye; b.look(PY, p); C.aspect = 2000 / 1090; C.updateProjectionMatrix(); C.updateMatrixWorld(true); };
pose(0); for (let i = 0; i < 30; i++) { b.frame(1); pose(+(QS.get('pitch') || 0.15)); }
b.shipwreck.visible = true; b.scene.updateMatrixWorld(true);
const path = (o) => { const a = []; for (let q = o; q && q !== b.scene; q = q.parent) a.push((q.name || q.type) + (q.isInstancedMesh ? '[I]' : '')); return a.slice(0, 5).join(' < '); };
const ray = new T.Raycaster(), seen = new Map();
for (const p of [0, 0.15, 0.3]) {
  pose(p);
  for (let nx = -0.05; nx <= 0.3; nx += 0.05) for (let ny = -0.5; ny <= 0.6; ny += 0.1) {
    ray.setFromCamera(new T.Vector2(nx, ny), C);
    const h = ray.intersectObjects(b.scene.children, true).find((q) => q.object.visible && q.object.isMesh);
    if (!h) continue; const k = path(h.object);
    if (!seen.has(k)) { const bb = new T.Box3().setFromObject(h.object); seen.set(k, { n: 0, at: h.point.toArray().map((v) => +v.toFixed(2)), box: [bb.min.toArray().map((v) => +v.toFixed(2)), bb.max.toArray().map((v) => +v.toFixed(2))], ud: Object.keys(h.object.userData || {}).join(',') }); }
    seen.get(k).n++;
  }
}
for (const [k, v] of seen) log('HIT', v.n, k, 'at', JSON.stringify(v.at), 'box', JSON.stringify(v.box), 'ud', v.ud);
pose(+(QS.get('pitch') || 0.15)); R.render(b.scene, C); if (QS.get('shots') !== '0') grab('stray');
const M = b.mounds || []; log('mounds', M.slice(0, 4).map((m) => [m.x.toFixed(1), m.z.toFixed(1)].join(',')).join(' | '));
// the piece under a pixel: the welded run of triangles round the hit face, its box in the wreck's own frame
const piece = (nx, ny) => {
  ray.setFromCamera(new T.Vector2(nx, ny), C);
  const h = ray.intersectObjects(b.scene.children, true).find((q) => q.object.visible && q.object.isMesh); if (!h) return log('PIECE', nx, ny, 'nothing');
  const g = h.object.geometry, P = g.attributes.position, I = g.index, nT = I ? I.count / 3 : P.count / 3, vi = (t, k) => I ? I.getX(t * 3 + k) : t * 3 + k;
  const key = (v) => [P.getX(v), P.getY(v), P.getZ(v)].map((a) => Math.round(a * 1000)).join(',');
  const byKey = new Map(); for (let t = 0; t < nT; t++) for (let k = 0; k < 3; k++) { const kk = key(vi(t, k)); if (!byKey.has(kk)) byKey.set(kk, []); byKey.get(kk).push(t); }
  const seen = new Set([h.faceIndex]), st = [h.faceIndex];
  while (st.length && seen.size < 4000) { const t = st.pop(); for (let k = 0; k < 3; k++) for (const u of byKey.get(key(vi(t, k)))) if (!seen.has(u)) { seen.add(u); st.push(u); } }
  const bb = new T.Box3(), v = new T.Vector3(); for (const t of seen) for (let k = 0; k < 3; k++) bb.expandByPoint(v.fromBufferAttribute(P, vi(t, k)));
  const grp = g.groups && g.groups.find((q) => h.faceIndex * 3 >= q.start && h.faceIndex * 3 < q.start + q.count);
  const mat = Array.isArray(h.object.material) ? h.object.material[grp ? grp.materialIndex : 0] : h.object.material;
  log('PIECE', nx, ny, 'hit', h.point.toArray().map((a) => +a.toFixed(2)).join(','), 'tris', seen.size, 'local box', bb.min.toArray().map((a) => +a.toFixed(2)).join(','), '..', bb.max.toArray().map((a) => +a.toFixed(2)).join(','), 'mat', mat && (mat.name || mat.type), 'mesh pos', h.object.getWorldPosition(new T.Vector3()).toArray().map((a) => +a.toFixed(2)).join(','));
};
pose(+(QS.get('pitch') || 0.15));
for (const [x, y] of (QS.get('pts') ? JSON.parse(QS.get('pts')) : [[0.135, -0.57], [0.135, -0.4], [0.12, -0.75], [-0.18, -0.3], [-0.16, 0.1]])) piece(x, y);
for (const pp of (QS.get('pitches') || '').split(',').filter(Boolean).map(Number)) { pose(pp); log('-- pitch', pp); for (const [x, y] of JSON.parse(QS.get('pts') || '[]')) piece(x, y); R.render(b.scene, C); grab('p' + pp); }
// her half-width where the hold's frames stand, against where each frame is put (the frames: `HOLD_X0 + 0.6 + i·…`, hz off the DECK's half)
{ const H = b.shipwreck.userData.hullDbg || (b.shipwreck.children.find((c) => c.userData && c.userData.hullDbg) || {}).userData?.hullDbg;
  let D = H; if (!D) b.shipwreck.traverse((o) => { if (!D && o.userData && o.userData.hullDbg) D = o.userData.hullDbg; });
  if (!D) log('no hullDbg'); else for (const x of [-7.4]) log('HALF at x', x, [0.25, 0.6, 1.0, 1.5, 2.0, 2.5, 3.0, 3.2].map((y) => y + ':' + D.halfAtY(x, y).toFixed(2) + (D.holed && D.holed(x, y, 1) ? 'H' : '') + (D.breached && D.breached(x, y, 1) ? 'B' : '')).join(' ')); }
// the CD's mound where it lies now, seen from up the beach as you come to it
{ const m = b.mounds[1]; C.position.set(m.x - 2, eye, m.z + 9); b.look(Math.atan2(-(m.x - C.position.x), -(m.z - C.position.z)), -0.25);
  C.aspect = 2000 / 1090; C.updateProjectionMatrix(); C.updateMatrixWorld(true); R.render(b.scene, C); if (QS.get('shots') !== '0') grab('cdmound');
  const near = []; b.scene.traverse((o) => { if (o.isMesh && o.visible && o.parent === b.scene) { const p = o.position; if (Math.hypot(p.x - m.x, p.z - m.z) < 6 && o !== m.root) near.push((o.name || o.type) + '@' + p.x.toFixed(1) + ',' + p.z.toFixed(1)); } });
  log('CD mound at', m.x.toFixed(1), m.z.toFixed(1), 'things within 6 m:', near.join(' ') || 'none'); }
/* (2026-12-14, second still: a bulkhead's end through her quarter.) THE WHOLE OUTSIDE: rays in at her from both sides, both
 * ends and three heights; a first hit that is not her skin (`wreck.hull`, the rot sheets, the plank of her deck) is flagged
 * when it lies OUTBOARD of her own planking at its height and station (a level ray in from that side to her skin). &sweep=1 */
if (QS.get('sweep') === '1') {
  const S = b.shipwreck, inv = new T.Matrix4().copy(S.matrixWorld).invert(), Wm = S.matrixWorld;
  const skin = /wreck\.(hull|sheet|plank|paint|bulwark)/i;
  const matOf = (h) => { const g = h.object.geometry, grp = g.groups && g.groups.find((q) => h.faceIndex * 3 >= q.start && h.faceIndex * 3 < q.start + q.count);
    const m = Array.isArray(h.object.material) ? h.object.material[grp ? grp.materialIndex : 0] : h.object.material; return (m && m.name) || '?'; };
  const first = (o, d) => { ray.set(o, d); ray.far = 60; return ray.intersectObject(S, true).find((q) => q.object.visible && q.object.isMesh); };
  const L = (x, y, z) => new T.Vector3(x, y, z).applyMatrix4(Wm);
  const counts = {}, flags = new Map(); let n = 0;
  const test = (oL, tL) => {
    const o = L(...oL), d = L(...tL).sub(o).normalize(), h = first(o, d); n++; if (!h) return;
    const mn = matOf(h); counts[mn] = (counts[mn] || 0) + 1; if (skin.test(mn)) return;
    const p = h.point.clone().applyMatrix4(inv), sg = Math.sign(oL[2]) || 1;
    if (Math.abs(oL[2]) > 8 && Math.sign(p.z) !== sg) return;              // seen through her, on the far side
    // her skin at this station and height, in from the same side
    const o2 = L(p.x, p.y, sg * 12), d2 = L(p.x, p.y, 0).sub(o2).normalize();
    ray.set(o2, d2); const hs = ray.intersectObject(S, true).find((q) => q.object.visible && q.object.isMesh && skin.test(matOf(q)));
    const zs = hs ? Math.abs(hs.point.clone().applyMatrix4(inv).z) : null;
    if (Math.abs(oL[2]) > 8 && (zs === null || Math.abs(p.z) < zs + 0.03)) return;   // inside her skin (or through a tear)
    if (Math.abs(oL[2]) <= 8 && Math.abs(oL[0]) > 15) { /* an end: flag only below her deck where nothing of her should show but skin */ if (p.y > 3.1) return; if (zs !== null && Math.abs(p.z) < zs + 0.03) return; }
    const k = mn + ' ' + p.x.toFixed(0) + ',' + p.y.toFixed(0) + ',' + Math.sign(p.z);
    if (!flags.has(k)) flags.set(k, { n: 0, p: [p.x, p.y, p.z].map((v) => +v.toFixed(2)), zs: zs && +zs.toFixed(2), from: oL.map((v) => +v.toFixed(1)) }); flags.get(k).n++;
  };
  for (const sg of [-1, 1]) for (let x = -17; x <= 17; x += 1) for (const hy of [0.4, 1.6, 3.0]) for (let y = -0.5; y <= 4.6; y += 0.3) for (const dx of [-4, 0, 4]) test([x, hy, sg * 10], [x + dx, y, 0]);
  for (const ex of [-20, 20]) for (let z = -6; z <= 6; z += 0.75) for (const hy of [0.4, 1.6]) for (let y = -0.5; y <= 3.4; y += 0.3) test([ex, hy, z], [0, y, z * 0.5]);
  log('SWEEP rays', n, 'first hits', JSON.stringify(counts));
  for (const [k, v] of flags) log('OUT', v.n, k, 'at', v.p.join(','), 'skin |z|', v.zs, 'from', v.from.join(','));
  log('SWEEP flags', flags.size);
}
// (2026-12-14, "a floating piece of sheet metal just floating over this hole") how much of each sheet on her outside lies over a hole
if (QS.get('sheets') === '1') {
  const S = b.shipwreck, D = S.userData.hullDbg, L2 = S.userData.sheetList || [];
  for (const q of L2) {
    const z = q.p[2], sg = Math.sign(z), half = D.halfAtY(q.p[0], q.p[1]);
    if (Math.abs(Math.abs(z) - half) > 0.4) continue;                          // only those on her outside skin
    const hw = q.o.h ? 0.85 : 0.43, hh = q.o.h ? 0.43 : 0.85; let n = 0, inH = 0;
    for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10; j++) {
      const x = q.cu + (i / 10 - 0.5) * 2 * hw, y = q.cw + (j / 10 - 0.5) * 2 * hh, v = (y - D.KEEL_Y) / (D.railY(x) - D.KEEL_Y);
      n++; if (D.holed(x, v, sg) || D.breached(x, y, sg)) inH++;
    }
    log('SHEET id', q.id, 'x', q.cu, 'y', q.cw, 'side', sg, 'over a hole', (100 * inH / n).toFixed(0) + '%');
  }
}
