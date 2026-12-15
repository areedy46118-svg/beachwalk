/* WHAT A ROOM YOU HAVE LEFT STILL HOLDS (2026-12-15, the owner: "do it make sure its good" — free the rooms you've left, for the
 * long-session slowdown). Every room visited once as a game would (load, place, a few seconds in it), then back on the beach: per room,
 * the geometry and texture bytes only IT holds (nothing shared with the beach or another room), the textures split by what a lossless
 * re-upload could rebuild them from (a full image) and what it could not (the half copy `imgRel` left). `MEM` lines are `memReportS`.
 * Sample the page from outside with `ps` beside it (the GPU process holds the card's copies).
 *   PB_PORT=4266 PB_WAIT=1200 sh tools/probe.sh 'evalFile&f=/tools/memleave.js' <out>      (&rooms=keep,cat  only those) */
const qs = new URLSearchParams(location.search); if (qs.get('off') === '1') w.__roomFreeOff = true;
const R = (tag) => { const m = b.memReportS(); log(`MEM ${tag} @${(performance.now() / 1000).toFixed(0)}s heap ${m.heapMB} MB | arrays ${m.sceneGeoMB} MB/${m.geoN} | tex ~${m.sceneTexMB} MB/${m.texN} ${JSON.stringify(m.texBy)} | gpu ${JSON.stringify(m.gpu)} progs ${m.programs} | jolt ${m.joltMB}` + (b.roomFreeS ? ' | freed ' + JSON.stringify(b.roomFreeS().stat) : '')); };
for (let i = 0; i < 100 && !b.state().started; i++) { try { b.beginGame(); } catch (e) {} await sleep(150); }
for (let i = 0; i < 300 && !b.state().introDone; i++) await sleep(100);
b.settings.devMode = false;
await sleep(15000); R('beach'); log('MARK beach');
const ids = (qs.get('rooms') || 'keep,tav,cat,dojo,uc,bunker,whale,fort,c13,thr,dun,cel,sewer').split(',');
const texKind = (t) => { const im = t.image; return (typeof ImageBitmap !== 'undefined' && im instanceof ImageBitmap) ? (b.imgRelSmallS && b.imgRelSmallS(im) ? 'half' : 'full') : (t.isRenderTargetTexture ? 'rt' : 'full'); };
const texBytes = (t) => { const im = t && t.image; if (!im) return 0; const w = im.width || 0, h = im.height || 0; return w * h * 4 * (t.generateMipmaps === false ? 1 : 1.33); };
const owners = (root) => { const G = new Set(), T = new Set(); root.traverse((o) => { if (o.geometry) G.add(o.geometry); const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []; for (const m of ms) for (const k in m) { const t = m[k]; if (t && t.isTexture) T.add(t); } }); return { G, T }; };
for (const id of ids) {
  const RB = b.ROOM_BACK[id]; if (!RB) { log('no room', id); continue; }
  const t0 = performance.now();
  try { RB.load(); for (let i = 0; i < 1200 && !RB.ready(); i++) { b.heal(); await sleep(50); } b.clearRoomFlags(); RB.place(); } catch (e) { log(id, 'ERR', e.message); continue; }
  for (let i = 0; i < 50; i++) { b.heal(); await sleep(50); }
  log(id, 'in', RB.ready() ? 'ready' : 'NOT READY', ((performance.now() - t0) / 1000).toFixed(1) + 's');
  b.clearRoomFlags(); b.camera.position.set(0, 1.7, -40); if (qs.get('off') === '1') w.__roomFreeOff = true;
  for (let i = 0; i < 20; i++) await sleep(50);
}
await sleep(32000);   // (the image release catches up on the beach; every room let go 12 s after)
R('every room visited, back on the beach'); log('MARK rooms');
// who holds what: each room's own (not reachable from any other top-level object)
const tops = b.scene.children, own = new Map(), seenG = new Map(), seenT = new Map();
for (const top of tops) { const o = owners(top); own.set(top, o); for (const g of o.G) seenG.set(g, (seenG.get(g) || 0) + 1); for (const t of o.T) seenT.set(t, (seenT.get(t) || 0) + 1); }
const mb = (x) => (x / 1e6).toFixed(0);
let rows = [];
for (const id of ids) {
  const RB = b.ROOM_BACK[id], g = RB && RB.grp(); if (!g) continue;
  const top = tops.find((t) => t === g || (t.getObjectById(g.id))); const o = own.get(top) || owners(g);
  let geo = 0, tf = 0, th = 0, tr = 0, sh = 0;
  for (const G of o.G) { const n = Object.values(G.attributes).reduce((s, a) => s + (a.array ? a.array.byteLength : 0), 0) + (G.index ? G.index.array.byteLength : 0); if (seenG.get(G) > 1) sh += n; else geo += n; }
  for (const T of o.T) { const n = texBytes(T); if (seenT.get(T) > 1) { sh += n; continue; } const k = texKind(T); if (k === 'half') th += n; else if (k === 'rt') tr += n; else tf += n; }
  rows.push([id, geo, tf, th, tr, sh, top === g ? '' : ' (under ' + (top && top.name) + ')', g.visible]);
}
rows.sort((a, c) => (c[1] + c[2]) - (a[1] + a[2]));
for (const r of rows) log(`  ${r[0].padEnd(7)} geometry ${mb(r[1]).padStart(4)} MB | full maps ${mb(r[2]).padStart(4)} MB | half maps ${mb(r[3]).padStart(4)} MB (as held; the card has them at full) | rt ${mb(r[4])} | shared ${mb(r[5])}${r[6]} visible ${r[7]}`);
log('sum: geometry', mb(rows.reduce((s, r) => s + r[1], 0)), 'MB, full maps', mb(rows.reduce((s, r) => s + r[2], 0)), 'MB, half maps', mb(rows.reduce((s, r) => s + r[3], 0)), 'MB');
// and back into two of them: drawn again from what three kept, under the black
const errs0 = b.renderer.getContext().getError();
for (const id of ['cat', 'whale', 'bunker']) { const RB = b.ROOM_BACK[id]; b.clearRoomFlags(); const t0 = performance.now(); RB.place(); const t1 = performance.now();
  let worst = 0, calls = 0; for (let i = 0; i < 30; i++) { const f0 = performance.now(); b.frame(1); worst = Math.max(worst, performance.now() - f0); calls = Math.max(calls, b.renderer.info.render.calls); await sleep(20); }
  const g = RB.grp(); let vis = 0; g.traverse((o) => { if (o.isMesh && o.visible) vis++; });
  log('BACK IN', id, 'place', (t1 - t0).toFixed(0), 'ms, worst of 30 frames', worst.toFixed(0), 'ms, draw calls', calls, 'meshes shown', vis, 'gl error', b.renderer.getContext().getError(), '| freed then:', b.roomFreeS().freed[id]);
  if (qs.get('shot') === '1') await shot('back_' + id); }
log('gl error before', errs0); R('after going back in');
b.clearRoomFlags(); b.camera.position.set(0, 1.7, -40); await sleep(16000); R('left again');
log('DONE');
