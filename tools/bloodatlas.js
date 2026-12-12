/* Bakes the castle's blood atlas (tools/bloodatlas_gen.js) to PNG chunks in the log; tools/bloodatlas.sh turns them into
 * assets/blood-atlas.webp.   PB_PORT=4227 PB_WAIT=300 sh tools/probe.sh 'evalFile&f=/tools/bloodatlas.js' <out> */
w.eval(await (await fetch('/tools/bloodatlas_gen.js?' + Date.now())).text());
const t0 = performance.now(), cv = w.__bloodAtlas(2048); log('drawn in', (performance.now() - t0).toFixed(0), 'ms');
const d = cv.toDataURL('image/png').split(',')[1], n = Math.ceil(d.length / 8000);
for (let i = 0; i < n; i++) console.log('[PBPNG]', 'atlas', i + '/' + n, d.slice(i * 8000, (i + 1) * 8000));
// and a look at it over stone grey
const c2 = document.createElement('canvas'); c2.width = c2.height = 1024; const g = c2.getContext('2d'); g.fillStyle = '#5a5650'; g.fillRect(0, 0, 1024, 1024); g.drawImage(cv, 0, 0, 1024, 1024);
const e = c2.toDataURL('image/jpeg', 0.9).split(',')[1], m = Math.ceil(e.length / 8000);
for (let i = 0; i < m; i++) console.log('[PBIMG]', 'look', i + '/' + m, e.slice(i * 8000, (i + 1) * 8000));
log('DONE');
