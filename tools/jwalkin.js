/* THE PLACES YOU WALK INTO, AND WHAT THEIR JOLT MESH COSTS TO MAKE IN SIGHT (2026-11-28): the pavilion's yard, the house behind the dune
 * and the lighthouse's island have no cut to black — their mesh is made as you come within reach (`JROOM_MORE`'s `here`). For each: put
 * 80 m off, then inside its reach, the real loop run until the mesh is ready — the frames, the longest, and Jolt's pieces in them.
 *   PB_PORT=4660 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/jwalkin.js' <out> */
const Q = new URLSearchParams(location.search);
for (const [k, v] of Q) if (k.startsWith('w_')) w[k.slice(2)] = +v;
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = true; b.fallbackLook = true;
const P = b.jwalkinS();
for (const [k, x, z] of P) {
  if ((Q.get('only') || k) !== k) continue;
  b.tp(9, 1.7, z + 140); for (let i = 0; i < 700 && b.JROOMS()[k]; i++) { b.frame(1); await sleep(16); }   // (out of reach, and any mesh of it let go: 8 s)
  for (let i = 0; i < 60; i++) { b.frame(1); await sleep(16); }
  const had = !!b.JROOMS()[k]; w.__jperf = {}; const ms = []; let n = 0;
  b.tp(Math.min(11, x), 1.7, z + 20);
  for (; n < 900; n++) { const t = performance.now(); b.frame(1); ms.push(performance.now() - t); await sleep(8); const R = b.JROOMS()[k]; if (R && R.ready) break; }
  for (let i = 0; i < 60; i++) { const t = performance.now(); b.frame(1); ms.push(performance.now() - t); await sleep(8); }
  const R = b.JROOMS()[k], s = ms.slice().sort((a, c) => a - c), J = w.__jperf, e = (nm) => (J[nm] ? `${J[nm].n}× worst ${J[nm].max.toFixed(1)} ms, total ${J[nm].ms.toFixed(0)}` : 'none');
  if (had) log(k + ': (its mesh was still held when you came back)');
  log(`${k}: ${R ? (R.ready ? 'ready' : 'NOT READY') + ', ' + R.n + ' triangles in ' + R.bodies.length + ' slabs' : 'NO MESH (not in reach, or not loaded)'} after ${n} frames | frames median ${s[s.length >> 1].toFixed(1)} ms, worst ${s[s.length - 1].toFixed(1)}, over 16.7 ms ${ms.filter((v) => v > 16.7).length}, over 33 ms ${ms.filter((v) => v > 33).length} | the gather (moreTick) ${e('moreTick')} | slabs ${e('roomSlab')}`);
}
log('DONE');
