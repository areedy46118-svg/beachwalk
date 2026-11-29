/* WHERE THE TITLE'S MEMORY IS (2026-11-28, the owner's Chrome: "Beach Walk - High memory usage - 4.9 GB" on the title): the page left to
 * load on the title as a player would, then with the sound started, then into the game — at each, `memReportS` (the JS heap, decoded
 * audio, the scene's geometry and textures as arrays, Jolt's heap). The tab's whole footprint is sampled from outside (`ps`).
 *   PB_PORT=4820 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/memtitle.js' <out> */
const R = (tag) => { const m = b.memReportS(); log(`MEM ${tag} @${(performance.now() / 1000).toFixed(0)}s: heap ${m.heapMB}/${m.heapTotalMB} MB | decoded audio ${m.audioMB} MB in ${m.audioN} (${m.audioTop.join(', ')}) | scene arrays ${m.sceneGeoMB} MB in ${m.geoN} geometries, textures ~${m.sceneTexMB} MB in ${m.texN} | BY KIND ${JSON.stringify(m.texBy)} relQ ${m.relQ} released ${m.relDone} busy ${m.relBusy} on ${m.relOn} atIn ${m.relAtIn} quiet ${m.relQuiet} why ${JSON.stringify(m.relWhy)} queued-uploaded ${m.relUpN} queued-live-bitmaps ${m.relBitN} | downloads kept ${m.bwGotN}, dropped ${m.bwDropped} | jolt ${m.joltMB} MB | gpu ${JSON.stringify(m.gpu)} progs ${m.programs}`); };
for (let i = 0; i < 600 && b.bootLeft().parsing > 0; i++) { await sleep(100); }
R('title, parsed');
await sleep(20000); R('title, +20 s'); log('rAF alive: ' + await new Promise((r) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 1000) w.requestAnimationFrame(f); else r(n); }; w.requestAnimationFrame(f); }) + ' frames in 1 s');
try { b.startAudioS(); } catch (e) {}
await sleep(20000); R('title, sound on +20 s');
try { b.beginGame(); } catch (e) {}
for (let k = 0; k < 300 && !b.state().introDone; k++) { b.frame(3); await sleep(30); }
await sleep(15000); R('in the game +15 s');
for (let k = 0; k < 5; k++) { await sleep(15000); R('in the game +' + (30 + k * 15) + ' s'); }
log('released by the worker ' + (b.memReportS().relW || 0));
log('DONE');
