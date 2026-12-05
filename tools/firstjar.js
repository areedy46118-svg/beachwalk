/* "IT ALWAYS LAGS WHEN I PICK UP THAT FIRST JAR OUT OF THE FIRST MOUND" (2026-11-29, on Windows). A game started and its load's warm chain
 * done; then the first jar (`gainJar`): the shader programs compiled on that frame and the next few (each a Direct3D translation on
 * Windows), and the frames' times.   PB_PORT=5013 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/firstjar.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
for (let i = 0; i < 600 && (b.bootLeft().warm || 0) > 0; i++) { b.frame(1); await sleep(10); }
for (let i = 0; i < 120; i++) { b.frame(1); await sleep(8); }
const RI = b.renderer.info, p0 = (RI.programs || []).length, ms = [];
b.gainJar(1);
for (let i = 0; i < 20; i++) { const t = performance.now(); b.frame(1); ms.push(+(performance.now() - t).toFixed(1)); await sleep(5); }
const added = (RI.programs || []).slice(p0).map((p) => p.name);
log(`warm left ${JSON.stringify(b.bootLeft())} | after the first jar: programs compiled ${added.length} ${added.join('/')} | frames ${ms.slice(0, 8).join(' ')}`);
log('DONE');
