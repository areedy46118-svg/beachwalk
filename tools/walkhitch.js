/* THE BEACH RUN'S HITCHES, NAMED (2026-11-28: the real-Chrome run had 2 frames over 50 ms running z -20 → -200): the game started, its
 * far rest left 25 s, the view run down the beach at 6 m/s on the page's own rAF for 30 s, every frame over 33 ms with what the game's
 * own spans (`__bw.lag()`: a frame, a loader callback, a warm step over 16 ms) say was in it.
 *   PB_WIN=3440,1480 PB_Q='&fw=3440&fh=1440' PB_PORT=4860 PB_WAIT=300 sh tools/probe.sh 'evalFile&f=/tools/walkhitch.js' <out> */
const Q = new URLSearchParams(location.search), WAIT = +(Q.get('wait') || 25), FROM = +(Q.get('from') || -20), TO = +(Q.get('to') || -200), SP = +(Q.get('sp') || 6);
for (let i = 0; i < 300 && !b.state().introDone; i++) await sleep(100);
b.settings.devMode = true;
await sleep(WAIT * 1000);
const tRun = w.performance.now();   // (`lag()` is a sorted COPY: what came before is told apart by its time)
const C = b.camera, slow = []; let z = FROM, last = 0, n = 0;
await new Promise((res) => { const f = (t) => { if (last) { const d = t - last; n++; if (d > 33) slow.push([Math.round(t), Math.round(d), z.toFixed(0)]); } last = t;
  z -= SP / 60 * (last && n ? 1 : 0); const g = b.groundUnderS ? b.groundUnderS(9, z) : 0; C.position.set(9, g + 1.7, z); b.camBaseY = C.position.y; b.look(0, 0);
  if (z > TO) w.requestAnimationFrame(f); else res(); }; w.requestAnimationFrame(f); });
const spans = b.lag().filter((r) => r[0] >= tRun).map((r) => [r[0], r[1], r[2]]);
log(`RUN z ${FROM} → ${TO} at ${SP} m/s: ${n} frames, over 33 ms ${slow.length}, over 50 ${slow.filter((s) => s[1] > 50).length}`);
for (const [t, d, zz] of slow.slice(0, 12)) { const near = spans.filter((s) => s[0] >= t - d - 5 && s[0] <= t + 5).map((s) => `${s[2]} ${s[1]}ms`).join(', '); log(`   z ${zz}: ${d} ms ← ${near || '(no named span: rendering / GPU / outside the frame)'}`); }
log('all spans over 16 ms in the run: ' + spans.sort((a, c) => c[1] - a[1]).slice(0, 15).map((s) => `${s[2]} ${s[1]}`).join(' | '));
log('DONE');
