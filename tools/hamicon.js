/* THE HAMMER'S TILE (2026-12-12, "fix hammer icon"): its icon and the clear one, beside the mace's and the hook's, each on the pack's
 * paper tone and big.   PB_PORT=4243 PB_WAIT=1500 sh tools/probe.sh 'evalFile&f=/tools/hamicon.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 600 && !b.state().introDone; i++) await sleep(100);
b.stkHammerEnsureS(); for (let i = 0; i < 100 && !b.STK_HAMMER.built; i++) await sleep(100);
for (let i = 0; i < 40; i++) { b.frame(1); await sleep(20); }
{ const bx = new b.TB3.Box3().setFromObject(b.hammerItem.iconModel).getSize(new b.TB3.Vector3()); log('icon model box', bx.toArray().map((v) => v.toFixed(2)).join(' ')); }
const its = [b.hammerItem, b.maceItem, b.hookItem];
const urls = [];
for (const it of its) { it._icon = null; it._iconClear = null; try { localStorage.removeItem('x'); } catch (e) {} for (let k = 0; k < 30 && !b.itemIcon(it); k++) await sleep(200); urls.push(b.itemIcon(it), b.itemIconClear ? b.itemIconClear(it) : null); }
log('icons', urls.map((u) => u ? u.length : 0).join(' '));
const S = 200, c = document.createElement('canvas'); c.width = S * urls.length; c.height = S; const g = c.getContext('2d');
g.fillStyle = '#cdbf9e'; g.fillRect(0, 0, c.width, c.height);
for (let i = 0; i < urls.length; i++) { if (!urls[i]) continue; const im = new Image(); im.src = urls[i]; await im.decode(); g.drawImage(im, i * S + 10, 10, S - 20, S - 20); }
const d = c.toDataURL('image/jpeg', 0.85).split(',')[1], n = Math.ceil(d.length / 8000); for (let i = 0; i < n; i++) console.log('[PBIMG]', 'icons', i + '/' + n, d.slice(i * 8000, (i + 1) * 8000));
log('DONE');
