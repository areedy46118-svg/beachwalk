/* THE PLANTS ON THE KEEP'S SAND (2026-12-10, the owner, a still in among big green leaves on the keep's shore, readout feet −6.96, 0.10,
 * 17.04, look −0.80: "let me walk through these plants"). As a game: the keep placed; every drawn mesh within `&r` m of his spot, with
 * its material (name, map name, alphaTest, side) and how many of its faces are in the walk's wall index; then a fan of headings walked
 * from his spot (`keepinvis.js`'s walk, the stops and why). `&x= &z= &fy= &r=`.
 *   PB_PORT=4227 PB_WAIT=700 PB_Q='&f=/tools/keepplants.js' sh tools/probe.sh evalFile <out> */
const Q = new URLSearchParams(location.search);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = false; b.fallbackLook = true;
const R0 = b.ROOM_BACK.keep; R0.load(); for (let i = 0; i < 1500 && !R0.ready(); i++) { b.frame(1); await sleep(30); }
b.clearRoomFlags(); R0.place(); for (let i = 0; i < 200; i++) { b.frame(1); await sleep(20); }
w.__clockOn();
const KX = -6000, KY = 800, KZ = 6000, T = await import('/vendor/three/three.module.js');
const fx = +(Q.get('x') || -6.96), fz = +(Q.get('z') || 17.04), fy = +(Q.get('fy') || 0.10), R = +(Q.get('r') || 3);
const W = b.KEEP_SITE.walls, P = new T.Vector3(KX + fx, KY + fy + 0.8, KZ + fz), box = new T.Box3();
const kw = b.keepWorldS ? b.keepWorldS() : b.scene.getObjectByName('keepWorld');
log('keepWorld', !!kw, 'walls', !!W);
const rows = [];
(kw || b.scene).traverse((o) => {
  if (!o.isMesh || !o.geometry) return;
  box.setFromObject(o); if (box.distanceToPoint(P) > R) return;
  const m = Array.isArray(o.material) ? o.material[0] : o.material;
  let path = [], q = o; while (q && path.length < 3) { path.push(q.name || q.type); q = q.parent; }
  const tris = (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3;
  rows.push(`${path.join('<')} | mat "${m && m.name}" map "${m && m.map && m.map.name}" alphaTest ${m && m.alphaTest} side ${m && m.side} transparent ${m && m.transparent} | ${tris | 0} tris | visible ${o.visible} | box ${(box.min.x - KX).toFixed(1)}..${(box.max.x - KX).toFixed(1)}, ${(box.min.y - KY).toFixed(1)}..${(box.max.y - KY).toFixed(1)}, ${(box.min.z - KZ).toFixed(1)}..${(box.max.z - KZ).toFixed(1)}`);
});
log('meshes within', R, 'm:', rows.length); for (const r of rows.slice(0, 30)) log('  ', r);
// the wall faces round him, by material
if (W) { const by = {}; const ic = Math.floor((KX + fx - b.KEEP_SITE.X) / W.cell), jc = Math.floor((KZ + fz - b.KEEP_SITE.Z) / W.cell), seen = new Set();
  for (let di = -2; di <= 2; di++) for (let dj = -2; dj <= 2; dj++) { const L = W.map.get(W.key(ic + di, jc + dj)); if (!L) continue; for (const id of L) { if (seen.has(id) || !W.steep[id]) continue; seen.add(id); const k = W.mat[id] || '?'; by[k] = (by[k] || 0) + 1; } }
  log('wall faces within 2 cells, by material:', JSON.stringify(by)); }
