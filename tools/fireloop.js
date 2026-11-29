/* THE FIRE'S LOOP, MADE IN SLICES (2026-11-28): how long the whole is, how long the longest slice at a millisecond's budget, and how
 * many frames it takes.   PB_PORT=4520 PB_WAIT=300 sh tools/probe.sh 'evalFile&f=/tools/fireloop.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
try { b.startAudioS(); } catch (e) { log('audio', e && e.message); }
log('audio', JSON.stringify(b.fireLoopS()));
let n = 0, worst = 0;
while (!b.fireLoopS().made && n < 2000) { const t = performance.now(); b.fireLoopSliceS(1.0); worst = Math.max(worst, performance.now() - t); n++; }
const F = b.fireLoopS();
log(`the fire's loop: made ${F.made}, ${F.len} samples | ${n} slices at 1 ms, the longest ${worst.toFixed(2)} ms | the whole ${F.ms.toFixed(1)} ms`);
log('DONE');
