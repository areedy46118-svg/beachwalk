/* THE FANG IN THE PACK (2026-12-13, the owner: "model of the fang is showing up black in the pack"). The pack's turning picture of
 * it (`pvLook`, the pack's own renderer) as soon as its scan is in and again 45 s later (after the maps are let go, `imgRel`), and the
 * octopus ring beside it for a lit reference: the mean brightness of the pixels the model covers, and the stills as [IMG] chunks.
 *   PB_PORT=4247 PB_WAIT=240 sh tools/probe.sh 'evalFile&f=/tools/fangpv.js' <out> */
for (let i = 0; i < 80 && !b.state().started; i++) { try { b.beginGame(); } catch (e) { /* */ } await sleep(250); }
const F = b.SELL_ROWS.find((r) => r.key === 'fang').item(), R = b.SELL_ROWS.find((r) => r.key === 'ringOct').item();
const drawable = (it) => { let n = 0; it.inspectModel.traverse((o) => { if (o.isMesh) n++; }); return n; };
for (let i = 0; i < 1200 && !drawable(F); i++) { b.frame(1); await sleep(50); }
log('fang meshes', drawable(F));
const stat = async (url) => { const im = new Image(); im.src = url; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; let n = 0, s = 0, mx = 0;
  for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 8) continue; const v = (d[i] + d[i + 1] + d[i + 2]) / 3; n++; s += v; mx = Math.max(mx, v); } return { px: n, mean: n ? +(s / n).toFixed(1) : 0, max: Math.round(mx) }; };
const dump = (name, url) => { const s = url.split(',')[1], N = 6000, k = Math.ceil(s.length / N); for (let i = 0; i < k; i++) log('[IMG] ' + name + ' ' + i + '/' + k + ' ' + s.slice(i * N, (i + 1) * N)); };
const look = async (it, tag) => { const u = b.pvLook(it, 1.6, 240); if (!u) { log(tag, 'NOT DRAWABLE'); return; } log(tag, JSON.stringify(await stat(u))); dump(tag, u); };
const mats = () => { const o = []; F.inspectModel.traverse((m) => { if (m.isMesh) { const t = m.material; o.push({ type: t.type, map: !!t.map, img: t.map && t.map.image ? (t.map.image.width + 'x' + t.map.image.height + ' ' + (t.map.image.constructor && t.map.image.constructor.name)) : null, em: t.emissive && t.emissive.getHexString(), emMap: !!t.emissiveMap, metal: t.metalness, rough: t.roughness, colour: t.color && t.color.getHexString(), side: t.side, transp: t.transparent, op: t.opacity }); } }); return JSON.stringify(o); };
log('fang material', mats());
await look(F, 'fang-early'); await look(R, 'ring-early');
// THE OWNER'S WAY: one knocked out of a mutant beside you, drawn by the game for a while, taken, then the pack
{
  const c = b.camera.position; b.dropFang(c.x + 1.2, c.y, c.z - 1.5);
  for (let i = 0; i < 240; i++) { b.frame(1); await sleep(15); }
  const it = b.keysTestS().interactables || [];
  const fw = it.find((o) => o.label === 'Take the Mutant Fang');
  log('dropped fang interactable', !!fw, fw && fw.label);
  if (fw && fw.onActivate) fw.onActivate();
  for (let i = 0; i < 60; i++) { b.frame(1); await sleep(15); }
  log('after take: count', F.count, 'material', mats());
  await look(F, 'fang-taken');
}
// held: the fang in your fist for a while, then put away, then the pack's picture again
F.count = 1; b.addToInventory(F);
b.toggleEquip(F); for (let i = 0; i < 120; i++) { b.frame(1); await sleep(15); }
log('held', b.state().equipped, 'fang material while held', mats());
await look(F, 'fang-held');
b.toggleEquip(F); for (let i = 0; i < 60; i++) { b.frame(1); await sleep(15); }
log('fang material after holding', mats());
await look(F, 'fang-after-held');
// and through the pack itself, as you open it: its slot selected
b.openPack(); for (let i = 0; i < 200; i++) { b.frame(1); await sleep(15); }
const inv = b.inventory || b.keysTestS().inventory || []; const k = inv.indexOf(F); log('slot', k);
if (k >= 0 && b.selectPackSlot) { b.selectPackSlot(k); for (let i = 0; i < 120; i++) { b.frame(1); await sleep(15); } const u = b.pvShot(); if (u) { log('fang-pack', JSON.stringify(await stat(u))); dump('fang-pack', u); } else log('fang-pack none'); }
