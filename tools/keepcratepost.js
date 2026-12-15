/* WHAT STANDS THROUGH THE SPLIFF CRATE (2026-12-14, the owner's still on the keep's pier: "this carte should not be clipped through this
 * post on the dock"). As a game (dev off), the keep placed: the crate's box, every vertex of the island's own drawn meshes (`Fortress`,
 * `Environment`; the crate and the stores left out) standing inside its footprint above the deck, grouped into 0.1 m columns; then the
 * same asked of spots round it (±`&r` m), each with the drawn deck under its middle and corners, to find the nearest clear, flat spot on
 * the boards; and a still of it.
 *   PB_PORT=4266 PB_WAIT=500 sh tools/probe.sh 'evalFile&f=/tools/keepcratepost.js' <out> */
const Q = new URLSearchParams(location.search);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = false; b.fallbackLook = true;
const R0 = b.ROOM_BACK.keep; R0.load(); for (let i = 0; i < 1500 && !R0.ready(); i++) { b.frame(1); await sleep(30); }
b.clearRoomFlags(); R0.place(); for (let i = 0; i < 200; i++) { b.frame(1); await sleep(20); }
for (let i = 0; i < 300 && !(b.keepStoresS().length && b.keepStoresS().every((S) => S.mesh || S.dead)); i++) { b.frame(1); await sleep(30); }
const KX = -6000, KY = 800, KZ = 6000, T = b.THREE || b.TB3, W = b.keepWorld;
const K = b.keepCrateS();
if (!K) { log('no crate'); log('DONE'); }
else {
  W.updateMatrixWorld(true);
  const B = K.box, cx = (B.min.x + B.max.x) / 2, cz = (B.min.z + B.max.z) / 2, hx = (B.max.x - B.min.x) / 2, hz = (B.max.z - B.min.z) / 2;
  log('crate', `mid ${(cx - KX).toFixed(2)},${(cz - KZ).toFixed(2)} size ${(2 * hx).toFixed(2)} x ${(2 * hz).toFixed(2)} y ${(B.min.y - KY).toFixed(2)}..${(B.max.y - KY).toFixed(2)}`);
  // the island's own drawn vertices near it (world), once
  const V = [], v = new T.Vector3();
  W.traverse((o) => {
    if (!o.isMesh || !o.visible || !o.material || !/^(Fortress|Environment)$/.test(o.material.name) || /^keep(Store|Crate)/.test(o.name)) return;
    const g = o.geometry, ps = g.attributes.position, ix = g.index;
    const used = ix ? new Set(Array.from(ix.array)) : null;
    for (let i = 0; i < ps.count; i++) { if (used && !used.has(i)) continue; v.fromBufferAttribute(ps, i).applyMatrix4(o.matrixWorld);
      if (Math.abs(v.x - cx) < 4.5 && Math.abs(v.z - cz) < 4.5 && v.y > B.min.y - 1 && v.y < B.max.y + 3) V.push(v.x, v.y, v.z); }
  });
  log('island vertices round it', V.length / 3);
  const rc = new T.Raycaster(), ms = []; W.traverse((o) => { if (o.isMesh && o.visible && o.material && /^(Fortress|Environment)$/.test(o.material.name) && !/^keep(Store|Crate)/.test(o.name)) ms.push(o); });
  const deckAt = (x, z) => { rc.set(new T.Vector3(x, B.max.y + 3, z), new T.Vector3(0, -1, 0)); rc.far = 8; const h = rc.intersectObjects(ms, false); return h; };
  const deckOf = (x, z) => { const h = deckAt(x, z); const d = h.filter((q) => q.point.y < B.min.y + 0.6); return d.length ? d[0].point.y : null; };
  // what is inside a footprint at (x, z), above the deck by 0.12, up to the crate's top + 1.5
  function inside(x, z, deckY) {
    const cols = new Map(); let n = 0;
    for (let i = 0; i < V.length; i += 3) {
      const px = V[i], py = V[i + 1], pz = V[i + 2];
      if (Math.abs(px - x) < hx - 0.02 && Math.abs(pz - z) < hz - 0.02 && py > deckY + 0.12 && py < deckY + (B.max.y - B.min.y) + 1.5) {
        n++; const k = Math.round((px - KX) * 10) / 10 + ',' + Math.round((pz - KZ) * 10) / 10; const c = cols.get(k) || [99, -99]; c[0] = Math.min(c[0], py - KY); c[1] = Math.max(c[1], py - KY); cols.set(k, c);
      }
    }
    return { n, cols };
  }
  const d0 = deckOf(cx, cz) ?? B.min.y;
  const here = inside(cx, cz, d0);
  log('here: deck', (d0 - KY).toFixed(2), 'vertices inside', here.n, 'columns', JSON.stringify([...here.cols].slice(0, 12).map(([k, c]) => k + ' y ' + c[0].toFixed(2) + '..' + c[1].toFixed(2))));
  // what rays down over it meet first (the crate left out): a post standing through it is met above the deck
  { const rows = []; for (let dz = -hz + 0.05; dz < hz; dz += 0.2) { const r = []; for (let dx = -hx + 0.05; dx < hx; dx += 0.2) { const h = deckAt(cx + dx, cz + dz)[0]; r.push(h ? (h.point.y - KY).toFixed(2) : ' -- '); } rows.push(r.join(' ')); } log('first hit down over its footprint (keep y), rows by z:\n  ' + rows.join('\n  ')); }
  // spots round it: clear, on boards, flat, off the stores
  const R = +(Q.get('r') || 2.5), stores = b.keepStoresS().filter((S) => !S.dead && S.box).map((S) => S.box), cand = [];
  for (let ox = -R; ox <= R + 1e-6; ox += 0.25) for (let oz = -R; oz <= R + 1e-6; oz += 0.25) {
    const x = cx + ox, z = cz + oz;
    const ys = [[0, 0], [-hx, -hz], [hx, -hz], [-hx, hz], [hx, hz]].map(([a, c]) => deckOf(x + a * 0.9, z + c * 0.9));
    if (ys.some((y) => y === null)) continue;
    const lo = Math.min(...ys), hi = Math.max(...ys); if (hi - lo > 0.12) continue;
    if (stores.some((S) => x + hx > S.min.x - 0.1 && x - hx < S.max.x + 0.1 && z + hz > S.min.z - 0.1 && z - hz < S.max.z + 0.1)) continue;
    const I = inside(x, z, ys[0]); if (I.n) continue;
    cand.push([Math.hypot(ox, oz), x - KX, z - KZ, ys[0] - KY, hi - lo]);
  }
  cand.sort((a, c) => a[0] - c[0]);
  log('clear spots, nearest first (keep-local x, z, deck, unevenness):', cand.slice(0, 12).map((c) => `${c[1].toFixed(2)},${c[2].toFixed(2)} d${c[3].toFixed(2)} ±${c[4].toFixed(2)} (${c[0].toFixed(2)} m)`).join(' | '));
  log('stores', b.keepStoresS().map((S) => S.D.id + (S.box ? ` ${(S.box.min.x - KX).toFixed(2)}..${(S.box.max.x - KX).toFixed(2)},${(S.box.min.z - KZ).toFixed(2)}..${(S.box.max.z - KZ).toFixed(2)}` : '')).join(' | '));
  // a still from behind and above it
  b.camera.position.set(cx + 2.2, B.max.y + 1.4, cz - 2.0); b.lookAt(cx, B.max.y - 0.2, cz);
  for (let i = 0; i < 4; i++) b.frame(1);
  w.requestAnimationFrame = () => 0; b.renderer.render(b.scene, b.camera);
  const src = b.renderer.domElement, c = w.document.createElement('canvas'); c.width = 640; c.height = Math.round(640 * src.height / src.width);
  c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  const d = c.toDataURL('image/jpeg', 0.8).split(',')[1], n = Math.ceil(d.length / 8000); for (let i = 0; i < n; i++) console.log('[PBIMG]', 'crate', i + '/' + n, d.slice(i * 8000, (i + 1) * 8000));
  log('DONE');
}
