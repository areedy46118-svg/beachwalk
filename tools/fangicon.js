/* THE FANG'S PACK ICON (2026-12-13, "model of the fang is showing up black in the pack"): the slot's picture is rendered from the
 * model once (`renderItemIcon`) and kept in localStorage; this renders it fresh (cache keys cleared in THIS headless profile only)
 * and reports the tile's and the clear copy's brightness, with the octopus ring's beside it, and dumps both as [IMG].
 *   PB_PORT=4247 PB_WAIT=200 sh tools/probe.sh 'evalFile&f=/tools/fangicon.js' <out> */
for (let i = 0; i < 80 && !b.state().started; i++) { try { b.beginGame(); } catch (e) { /* */ } await sleep(250); }
const F = b.SELL_ROWS.find((r) => r.key === 'fang').item(), R = b.SELL_ROWS.find((r) => r.key === 'ringOct').item();
const drawable = (it) => { let n = 0; it.inspectModel.traverse((o) => { if (o.isMesh) n++; }); return n; };
for (let i = 0; i < 1200 && !drawable(F); i++) { b.frame(1); await sleep(50); }
const stat = async (src) => { if (!src) return null; const im = new Image(); im.src = src; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; let n = 0, s = 0, mx = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 8) continue; const v = (d[i] + d[i + 1] + d[i + 2]) / 3; n++; s += v; mx = Math.max(mx, v); } return { w: im.width, px: n, mean: +(s / Math.max(1, n)).toFixed(1), max: Math.round(mx) }; };
const dump = (name, url) => { if (!url) return; const s = url.split(',')[1], N = 6000, k = Math.ceil(s.length / N); for (let i = 0; i < k; i++) log('[IMG] ' + name + ' ' + i + '/' + k + ' ' + s.slice(i * N, (i + 1) * N)); };
for (const it of [F, R]) {
  for (const k of Object.keys(localStorage)) if (k.startsWith('beachwalk.icon.') && k.includes('.' + (it.id || it.name))) localStorage.removeItem(k);
  delete it._icon; delete it._iconClear;
  let t = '', w = 0; for (; w < 200 && !(t = b.itemIcon(it)); w++) { b.frame(1); await sleep(30); }
  const c = b.itemIconClear(it);
  log(it.name, 'waited', w, 'tile', JSON.stringify(await stat(t)), 'clear', JSON.stringify(await stat(c)));
  dump((it.id || 'ring') + '-tile', t); dump((it.id || 'ring') + '-clear', c);
}
