/* THE ROPE CRATE ON THE PIER (2026-12-14, the owner, a still from keep-local (−5.65, 26.2): "move this box so its not colliding with the
 * dock model"). The spliff crate (`keepCrate`, `KEEP_CRATE_TO`) on the pier's west edge. A map of what stands over the deck round it,
 * from rays down through the island's DRAWN meshes (the crate and the stores' stand-ins left out): '.' the deck, '#' a thing over it
 * (a pile, a beam, a rail), '~' no deck; 'C' the crate's footprint. Then a still from the owner's spot.
 *   PB_PORT=4214 PB_WAIT=400 sh tools/probe.sh 'evalFile&f=/tools/keepcrate.js' <out>  (&shots=0) */
const Q = new URLSearchParams(location.search);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = true;
const R0 = b.ROOM_BACK.keep; R0.load(); for (let i = 0; i < 1500 && !R0.ready(); i++) { b.frame(1); await sleep(30); }
b.clearRoomFlags(); R0.place(); for (let i = 0; i < 200; i++) { b.frame(1); await sleep(15); }
const T = b.THREE, KX = -6000, KY = 800, KZ = 6000, C = b.camera, R = b.renderer;
const K = b.keepCrateS(); if (!K) { log('no crate'); throw 0; }
const KW = K.piece.parent; let root = KW; while (root.parent && root.parent !== b.scene) root = root.parent;
root.updateMatrixWorld(true);
const cb = K.box.clone();   // (the crate's own box, world: the piece's object box is the whole merged mesh's)
log('crate box local', [cb.min.x - KX, cb.min.y - KY, cb.min.z - KZ].map((v) => v.toFixed(2)).join(','), '..', [cb.max.x - KX, cb.max.y - KY, cb.max.z - KZ].map((v) => v.toFixed(2)).join(','));
const skip = new Set(); K.piece.traverse((o) => skip.add(o));
const meshes = []; root.traverse((o) => { if (o.isMesh && o.visible && !skip.has(o) && !(o.material && o.material.visible === false)) { let v = true; for (let q = o; q; q = q.parent) if (!q.visible) v = false; if (v) meshes.push(o); } });
const ray = new T.Raycaster(); ray.far = 6;
const X0 = +(Q.get('x0') || -7.6), X1 = +(Q.get('x1') || -4.0), Z0 = +(Q.get('z0') || 23.8), Z1 = +(Q.get('z1') || 28.4), ST = 0.1;
const deck = -0.06;
const rows = [], hi = [];
for (let z = Z0; z <= Z1 + 1e-6; z += ST) {
  let row = (z).toFixed(1).padStart(5) + ' ';
  for (let x = X0; x <= X1 + 1e-6; x += ST) {
    const wx = KX + x, wz = KZ + z;
    const inC = wx > cb.min.x && wx < cb.max.x && wz > cb.min.z && wz < cb.max.z;
    ray.set(new T.Vector3(wx, KY + 4, wz), new T.Vector3(0, -1, 0));
    const h = ray.intersectObjects(meshes, false)[0];
    const y = h ? h.point.y - KY : null;
    let ch = y === null || y < -0.6 ? '~' : y > deck + 0.12 ? '#' : '.';
    if (ch === '#') hi.push([x, z, y, h.object.name || h.object.material.name]);
    row += inC ? (ch === '#' ? 'X' : 'C') : ch;
  }
  rows.push(row);
}
log('x from', X0, 'to', X1, 'step', ST);
for (const r of rows) log('MAP', r);
const near = hi.filter(([x, z]) => x > cb.min.x - KX - 0.5 && x < cb.max.x - KX + 0.5 && z > cb.min.z - KZ - 0.5 && z < cb.max.z - KZ + 0.5);
const byName = {}; for (const [x, z, y, n] of near) { const k = n; byName[k] = byName[k] || { n: 0, ymax: -9, x0: 9, x1: -9, z0: 99, z1: -99 }; const B = byName[k]; B.n++; B.ymax = Math.max(B.ymax, y); B.x0 = Math.min(B.x0, x); B.x1 = Math.max(B.x1, x); B.z0 = Math.min(B.z0, z); B.z1 = Math.max(B.z1, z); }
for (const [k, B] of Object.entries(byName)) log('NEAR', k, B.n, 'top', B.ymax.toFixed(2), 'x', B.x0.toFixed(1), B.x1.toFixed(1), 'z', B.z0.toFixed(1), B.z1.toFixed(1));
const grab = (name) => { const d = R.domElement.toDataURL('image/jpeg', 0.8).split(',')[1], n = Math.ceil(d.length / 8000); for (let i = 0; i < n; i++) console.log('[PBIMG]', name, i + '/' + n, d.slice(i * 8000, (i + 1) * 8000)); };
if (Q.get('shots') !== '0') {
  
  C.aspect = 2000 / 1090; C.updateProjectionMatrix();
  C.position.set(KX - 5.65, KY - 0.26 + 1.62, KZ + 26.18 - 1.55); b.look(2.74, -0.75); R.render(b.scene, C); grab("owner");
  C.position.set(KX - 3.2, KY + 1.9, KZ + 27.3); b.lookAt(KX - 6.1, KY + 0.3, KZ + 27.2); R.render(b.scene, C); grab('side');
}
// the rock the spray bursts off (`keepRockPts`), and the bursts in 20 s of the sea
{ const P = b.keepRockFindS() || []; log('ROCK points', P.length / 4, P.slice(0, 16).map((v) => v.toFixed(1)).join(','));
  let mind = 99; for (let i = 0; i < P.length; i += 4) mind = Math.min(mind, b.keepFieldAtS(P[i] + P[i + 2] * 1.5, P[i + 1] + P[i + 3] * 1.5));
  const s0 = b.keepSurfSpraysS(); if (Q.get('shots') === '0') { w.__clockOn && w.__clockOn(); }
  C.position.set(KX - 6.2, KY - 0.14 + 1.62, KZ + 28.89); b.look(1.52, -0.05);
  for (let i = 0; i < 1200; i++) { b.frame(1); if (i % 60 === 0) await sleep(5); }
  log('SPRAYS in 1200 frames', b.keepSurfSpraysS() - s0); }
