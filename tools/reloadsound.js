/* THE RELOADS' RECORDINGS ARE IN AND ARE WHAT PLAYS (2026-12-10). With a gun in the hand: every file of `GF_REC` decoded
 * (`gfRecS`), and each beat's `gfPlay` taken through an analyser on the effects bus — its peak and how long it sounds,
 * recorded against modelled (`gfRecSet(false)`). PB_PORT=4227 sh tools/probe.sh 'evalFile&f=/tools/reloadsound.js' <out> */
for (let i = 0; i < 100 && !b.state().started; i++) { try { b.beginGame(); } catch (e) {} await sleep(150); }
for (let i = 0; i < 300 && !b.state().introDone; i++) await sleep(100);
await sleep(2000);
b.settings.devMode = true;
b.addToInventory(b.magnumItem); if (b.state().equipped !== b.magnumItem.name) b.toggleEquip(b.magnumItem);
for (let i = 0; i < 40; i++) { b.frame(1); await sleep(50); }
await sleep(1500);
const S = b.gfRecS(); log('loaded', JSON.stringify(S.loaded));
const ctx = b.audioCtx; try { await ctx.resume(); } catch (e) {}
log('ctx', ctx.state);
const out = b.sfxOut ? b.sfxOut() : null;
if (!out) { log('no sfxOut on __bw: load counts only'); }
else {
  const an = ctx.createAnalyser(); an.fftSize = 2048; out.connect(an);
  const buf = new Float32Array(2048);
  const hear = async (name) => { let pk = 0, on = 0; b.gfPlay(name); const t0 = performance.now(); while (performance.now() - t0 < 900) { an.getFloatTimeDomainData(buf); let m = 0; for (const v of buf) m = Math.max(m, Math.abs(v)); pk = Math.max(pk, m); if (m > 0.004) on = performance.now() - t0; await sleep(8); } return pk.toFixed(3) + '/' + on.toFixed(0) + 'ms'; };
  for (const name of Object.keys(S.loaded)) {
    b.gfRecSet(true); const r = await hear(name); b.gfRecSet(false); const m = await hear(name); b.gfRecSet(true);
    log(name.padEnd(10), 'recorded', r, '| modelled', m);
  }
}
