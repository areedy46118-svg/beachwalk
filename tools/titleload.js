/* THE TITLE'S LOAD, BY PHASE (2026-11-28, "do 2": the title takes 13-35 s and the page peaks at 3-5 GB while it loads). With `&title=1`
 * (the title stays): from the page's start, when the near beach is parsed (`bootLeft`), when the last file is in, when every parse
 * and warm is done (`startLeft` 0), when START lights; and where the main thread's time went — every `bwSpan` over 16 ms, summed by
 * kind (a model's parse, a warm step, a frame). The renderer's RSS is sampled from outside.
 *   PB_PORT=4880 PB_WAIT=300 PB_Q='&title=1' sh tools/probe.sh 'evalFile&f=/tools/titleload.js' <out> */
const T0 = 0, st = w.document.querySelector('#overlay .start');
const marks = {}; const mark = (k) => { if (!marks[k]) { marks[k] = (w.performance.now() / 1000).toFixed(1); log('MARK ' + k + ' @' + marks[k] + 's'); } };
for (let i = 0; i < 1500; i++) {
  try { if (b.bootLeft().parsing === 0 && b.bootLeft().n === 0) mark('near beach parsed'); } catch (e) {}
  try { if (b.startLeftS && b.startLeftS() === 0) mark('every parse and warm done'); } catch (e) {}
  if (st && !st.classList.contains('loading')) { mark('START lit'); break; }
  await sleep(100);
}
const lag = b.lag(), by = {};
for (const [t, d, tag] of lag) { const k = /\.glb|\.json/.test(tag) ? 'parse ' : /^warm/.test(tag) ? 'warm ' : tag === 'frame' ? 'frame ' : 'other '; by[k] = (by[k] || 0) + d; }
log('main-thread blocks over 16 ms, summed: ' + Object.entries(by).map(([k, v]) => k + (v / 1000).toFixed(1) + ' s').join(' | '));
log('the biggest: ' + lag.slice().sort((a, c) => c[1] - a[1]).slice(0, 14).map((r) => `${r[2]} ${r[1]}`).join(' | '));
const warms = {}; for (const [t, d, tag] of lag) if (/^warm/.test(tag)) { const k = tag.split(' ').slice(0, 2).join(' '); warms[k] = (warms[k] || 0) + d; }
log('warm steps by room: ' + Object.entries(warms).sort((a, c) => c[1] - a[1]).slice(0, 12).map(([k, v]) => `${k} ${(v / 1000).toFixed(2)}s`).join(' | '));
for (let k = 0; k < 4; k++) { await sleep(5000); try { const m = b.memReportS(); log(`title +${(k + 1) * 5} s: heap ${m.heapMB} MB, released ${m.relDone}, queued ${m.relQ}, textures held ~${m.sceneTexMB} MB`); } catch (e) {} }
log('DONE');
