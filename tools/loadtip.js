/* THE LOADING TIP (2026-11-28): which tip, and whether it shows, on the title's load and on a checkpoint's (`&as=title|resuming|died`
 * fakes the reload's class on <html>), with a still of the foot of the screen.   PB_PORT=4700 sh tools/probe.sh 'evalFile&f=/tools/loadtip.js&as=resuming' <out> */
const AS = new URLSearchParams(location.search).get('as') || 'title', D = w.document, H = D.documentElement;
if (AS !== 'title') H.classList.add(AS);
const el = D.getElementById('loadtip'), bar = D.getElementById('loadbar'), pct = D.getElementById('loadpct');
bar.classList.remove('off'); pct.classList.remove('off');   // (as a load shows them)
await sleep(400);
const cs = w.getComputedStyle(el), r = el.getBoundingClientRect(), pr = pct.getBoundingClientRect();
log(`${AS}: tip "${el.textContent}" | display ${cs.display}, opacity ${cs.opacity}, bar off ${bar.classList.contains('off')} | box ${r.left.toFixed(0)}-${r.right.toFixed(0)} x, ${r.top.toFixed(0)}-${r.bottom.toFixed(0)} y of ${w.innerHeight} | "Loading" text bottom ${pr.bottom.toFixed(0)} | font ${cs.fontFamily.slice(0, 20)} ${cs.fontSize}`);
if (shot) { try { await shot('loadtip_' + AS); } catch (e) { log('shot', e && e.message); } }
log('DONE');
