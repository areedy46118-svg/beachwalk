/* STRIDES MEASURED ONCE A KIND (2026-11-28, `GAIT_CACHE`): men of a kind spawned one after another — the first measures, the rest are
 * handed his numbers; one more with the cache off measures himself — the largest difference, and the time of each man's first update.
 *   PB_PORT=4710 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/gaitcache.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = true; b.tp(9, 1.7, -60); for (let i = 0; i < 60; i++) { b.frame(1); await sleep(16); }
const out = [];
for (const [kind, off] of [['farmer1', true], ['farmer1', true], ['farmer1', true], ['farmer2', true], ['farmer2', true]]) {
  w.__gaitCacheOff = off;
  const u = b.mutSpawnTest(9 + out.length, -64, kind, b.groundUnderS(9, -64));
  for (let i = 0; i < 900 && !(u.model && u.mixer && u.clips); i++) { b.frame(1); await sleep(8); }
  let worst = 0; for (let i = 0; i < 6; i++) { const t = performance.now(); b.frame(1); worst = Math.max(worst, performance.now() - t); await sleep(8); }
  out.push({ kind, off, sp: Object.assign({}, u.clipSpeed || {}), worst, measured: !!u._gaitMeasured });
  u.g.visible = false; u.st.alive = false; u.g.position.y -= 300;
}
const diff = (a, c) => { let m = 0; for (const k in c) if (a[k] !== undefined) m = Math.max(m, Math.abs(a[k] - c[k])); return m; };
log(out.map((o) => `${o.kind}${o.off ? ' (measured himself)' : ''}: ${Object.keys(o.sp).length} speeds, first frames worst ${o.worst.toFixed(1)} ms`).join(' | '));
const big = (a, c) => Object.keys(c).filter((k) => a[k] !== undefined && Math.abs(a[k] - c[k]) > 0.05).map((k) => `${k} ${a[k].toFixed(2)}/${c[k].toFixed(2)}`).slice(0, 6).join(', ');
log(`ALL SELF-MEASURED — farmer1 #1 vs #2: ${diff(out[0].sp, out[1].sp).toFixed(4)} (${big(out[0].sp, out[1].sp)}) | #2 vs #3: ${diff(out[1].sp, out[2].sp).toFixed(4)} | farmer2 #1 vs #2: ${diff(out[3].sp, out[4].sp).toFixed(4)} (${big(out[3].sp, out[4].sp)})`);
log('DONE');
