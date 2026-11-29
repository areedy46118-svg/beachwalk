/* WHAT A SAND PATCH COSTS TO BUILD, BY PART (2026-11-28): the heights (`groundUnder`), and the whole (`jbsEnsure`, its `JBS.ms`) —
 * at three spots, twice each (the second is warm).   PB_PORT=4480 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/jbstime.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = true; b.fallbackLook = true;
for (let i = 0; i < 200; i++) { b.frame(1); await sleep(20); }
for (const [x, z] of [[9, -66], [12, -260], [8, -520], [9, -66]]) {
  b.tp(x, 1.7, z); for (let i = 0; i < 40; i++) { b.frame(1); await sleep(20); }
  let t = performance.now(), s = 0; for (let j = 0; j < 57; j++) for (let i = 0; i < 57; i++) s += b.groundUnderS(x - 14 + i * 0.5, z - 14 + j * 0.5); const hMs = performance.now() - t;
  const n0 = b.JBS.builds; t = performance.now(); b.jbsEnsureS(x, z); const all = performance.now() - t;
  log(`patch at ${x},${z}: heights alone ${hMs.toFixed(2)} ms | the whole build ${all.toFixed(2)} ms (built ${b.JBS.builds - n0}, its own count ${b.JBS.ms.toFixed(2)}${b.JBS.parts ? ', parts ' + JSON.stringify(b.JBS.parts) : ''})`);
}
log('DONE');
