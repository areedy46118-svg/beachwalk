/* THE BOAT AT THE ISLAND'S PIER (2026-12-15, the owner: "when you are on the island the boat is not near the dock it is invisible and the
 * player cant see it"). Loads the island (&via=place: a checkpoint's way; &via=sail: the crossing run to its end), then says where
 * `keepBoat` is (island-local), whether it and every parent are visible, how many of its meshes draw, and renders the pier looking at her.
 *   PB_PORT=4236 PB_WAIT=500 sh tools/probe.sh 'evalFile&f=/tools/keepboatseen.js' <out> */
const Q = new URLSearchParams(location.search), VIA = Q.get('via') || 'place';
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = true;
const T = b.THREE, KX = b.KEEP_X, KY = b.KEEP_Y, KZ = b.KEEP_Z, C = b.camera, R = b.renderer;
const report = (lab) => {
  const B = b.keepBoat;
  if (!B) { log(lab, 'NO keepBoat', 'beachBoat', !!b.beachBoat); return; }
  B.updateMatrixWorld(true);
  const bb = new T.Box3().setFromObject(B), L = (p) => [p.x - KX, p.y - KY, p.z - KZ].map((a) => a.toFixed(2)).join(',');
  let chain = [], o = B; while (o) { chain.push((o.name || o.type) + ':' + (o.visible ? 'v' : 'HIDDEN')); o = o.parent; }
  let n = 0, drawn = 0, mats = []; B.traverse((m) => { if (m.isMesh) { n++; let v = true, p = m; while (p && p !== B.parent) { if (!p.visible) v = false; p = p.parent; } if (v) drawn++; const mt = m.material; if (mt && (mt.opacity < 1 || mt.visible === false || mt.transparent)) mats.push(m.name + ' op ' + mt.opacity + ' vis ' + mt.visible); } });
  log(lab, 'box', L(bb.min), '..', L(bb.max), '| chain', chain.join(' < '), '| meshes', n, 'drawn', drawn, '| odd mats', mats.slice(0, 6).join('; '), '| inScene', !!B.parent && (() => { let p = B; while (p.parent) p = p.parent; return p === b.scene; })());
  { const rows = []; B.traverse((m) => { if (m !== B) rows.push((m.name || m.type) + (m.isMesh ? '[mesh]' : '') + ':' + (m.visible ? 'v' : 'HIDDEN')); }); log(lab, 'INSIDE', rows.join(' ')); }
  { const bb2 = b.beachBoat; if (bb2) { const rows = []; bb2.traverse((m) => rows.push((m.name || m.type) + ':' + (m.visible ? 'v' : 'HIDDEN'))); log(lab, 'BEACH BOAT', rows.join(' ')); } }
  log(lab, 'player', L(C.position), 'keepWorld visible', b.keepWorld && b.keepWorld.visible);
};
if (Q.get('trap') === '1') {
  for (let i = 0; i < 200 && !b.beachBoat; i++) { b.frame(1); await sleep(20); }
  const g = b.beachBoat; log('TRAP on', !!g, 'visible now', g && g.visible);
  if (g) { let v = g.visible; Object.defineProperty(g, 'visible', { get: () => v, set: (x) => { if (x !== v) log('TRAP visible ->', x, new Error().stack.split('\n').slice(2, 6).map((l) => l.trim().replace(/https?:\/\/[^/]+\//, '').slice(0, 90)).join(' < ')); v = x; }, configurable: true }); }
}
if (VIA === 'place') {
  const R0 = b.ROOM_BACK.keep; R0.load(); for (let i = 0; i < 1500 && !R0.ready(); i++) { b.frame(1); await sleep(30); }
  b.clearRoomFlags(); R0.place(); for (let i = 0; i < 200; i++) { b.frame(1); await sleep(10); }
  report('PLACE');
  for (let i = 0; i < 300; i++) { b.frame(1); await sleep(5); }
  report('PLACE +300f');
}
const grab = (name) => { const src = R.domElement, c = w.document.createElement('canvas'); c.width = 800; c.height = Math.round(800 * src.height / src.width); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  const d = c.toDataURL('image/jpeg', 0.85).split(',')[1], n = Math.ceil(d.length / 8000); for (let i = 0; i < n; i++) console.log('[PBIMG]', name, i + '/' + n, d.slice(i * 8000, (i + 1) * 8000)); };
w.requestAnimationFrame = () => 0;
C.position.set(KX - 4.5, KY + 0.0 + 1.62, KZ + 36); b.camBaseY = C.position.y; C.aspect = 16 / 9; C.updateProjectionMatrix();
if (b.keepBoat) { const bb = new T.Box3().setFromObject(b.keepBoat), c = bb.getCenter(new T.Vector3()); C.lookAt(c.x, c.y, c.z); }
C.updateMatrixWorld(true); R.render(b.scene, C); grab('pier');
// and from the deck beside her, looking down the pier the way you walk off the boat
C.position.set(KX - 3.4, KY + 1.62, KZ + 33.6); C.lookAt(KX - 0.9, KY - 0.4, KZ + 29.0); C.updateMatrixWorld(true); R.render(b.scene, C); grab('deck');
log('DONE');
