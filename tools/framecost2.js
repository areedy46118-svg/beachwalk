/* WHAT A FRAME COSTS, WHERE, BEFORE AND AFTER (2026-12-07, the owner: "the game has been running awful ever since i pulled my
 * partners stuff … i drop frames alot"): `framecost.js`'s tour with the places the pull touched — the beach at five spots (the last
 * by the island, under its storm sky), the lighthouse island, the keep, the tavern, the castle street, XIII, the desert temple,
 * the whale — each 3 s of real frames: our CPU a frame (`drsRecS`), the GPU's (`drsGpuS`), and the frame-to-frame gaps of the
 * real loop (a hitch is a gap, whoever caused it). Works on an older tree too (anything missing is skipped).
 *   PB_PORT=4223 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/framecost2.js' <out>     (&only=beach,isle,…  &secs=3) */
const Q = new URLSearchParams(location.search), ONLY = Q.get('only') ? Q.get('only').split(',') : null, SECS = +(Q.get('secs') || 3);
const want = (k) => !ONLY || ONLY.some((o) => k.startsWith(o));
b.settings.devMode = true;
for (let i = 0; i < 100 && !b.state().started; i++) { try { b.beginGame(); } catch (e) {} await sleep(150); }
for (let i = 0; i < 300 && !b.state().introDone; i++) await sleep(100);
await sleep(8000);
const C = b.camera, srt = (a) => a.slice().sort((x, y) => x - y), med = (a) => { const s = srt(a); return s.length ? s[s.length >> 1] : -1; }, pk = (a, q) => { const s = srt(a); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * q))] : -1; };
const rows = [];
const measure = async (name) => {
  for (let i = 0; i < 60; i++) await new Promise((r) => w.requestAnimationFrame(r));
  b.drsGpuS(); b.drsRecS(true);
  const gaps = []; let last = performance.now(), stop = false;
  const tick = (t) => { gaps.push(t - last); last = t; if (!stop) w.requestAnimationFrame(tick); }; w.requestAnimationFrame(tick);
  await sleep(SECS * 1000); stop = true;
  const cpu = b.drsRecS(false).filter((v) => v > 0), gpu = b.drsGpuS(), info = b.renderer.info.render;
  const r = { name, cpu: med(cpu), cpu95: pk(cpu, 0.95), cpuMax: Math.max(...cpu, 0), gpu: med(gpu), gpu95: pk(gpu, 0.95), draws: info.calls, tris: info.triangles, gap: med(gaps), gap99: pk(gaps, 0.99), gapMax: Math.max(...gaps), over25: gaps.filter((g) => g > 25).length, n: gaps.length };
  rows.push(r);
  log(name.padEnd(12), `| cpu ${r.cpu.toFixed(1)} p95 ${r.cpu95.toFixed(1)} max ${r.cpuMax.toFixed(1)} | gpu ${r.gpu.toFixed(2)} p95 ${r.gpu95.toFixed(2)} | draws ${r.draws} tris ${r.tris} | gaps med ${r.gap.toFixed(1)} p99 ${r.gap99.toFixed(1)} max ${r.gapMax.toFixed(1)} over25 ${r.over25}/${r.n}`);
};
for (const z of [-60, -300, -600, -900, -1100]) { if (!want('beach')) break; b.clearRoomFlags(); C.position.set(6, 1.7, z); b.camBaseY = 1.7; b.look(Math.PI, -0.05); for (let i = 0; i < 120; i++) { b.frame(1); await sleep(8); } await measure('beach ' + z); }
if (want('isle') && b.loadIsle && b.placeOnIsle) { try { b.clearRoomFlags(); C.position.set(8, 1.6, -1100); b.loadIsle(); for (let i = 0; i < 400 && !(b.isleS().ready && b.ISLE_SITE.cells); i++) { b.frame(2); await sleep(100); } b.placeOnIsle(); for (let i = 0; i < 120; i++) { b.frame(1); await sleep(10); } await measure('isle'); } catch (e) { log('isle failed', e.message); } }
for (const k of ['keep', 'tav', 'fort', 'c13', 'whale']) {
  if (!want(k)) continue;
  const RB = b.ROOM_BACK && b.ROOM_BACK[k]; if (!RB) { log(k, 'no ROOM_BACK'); continue; }
  try { b.clearRoomFlags(); RB.load(); for (let i = 0; i < 600 && !RB.ready(); i++) { b.frame(2); await sleep(40); }
    if (!RB.ready()) { log(k, 'never ready'); continue; }
    RB.place(); for (let i = 0; i < 120; i++) { b.frame(1); await sleep(10); }
    await measure(k); } catch (e) { log(k, 'failed', e.message); }
}
if (want('temple') && b.devTeleportTemple) { try { b.clearRoomFlags(); b.devTeleportTemple(); for (let i = 0; i < 600 && !(b.tmpS && b.tmpS().inTemple); i++) { b.frame(2); await sleep(40); } for (let i = 0; i < 200; i++) { b.frame(1); await sleep(10); } await measure('temple'); } catch (e) { log('temple failed', e.message); } }
log('JSON', JSON.stringify(rows.map((r) => [r.name, +r.cpu.toFixed(2), +r.gpu.toFixed(2), r.draws, +r.gapMax.toFixed(1), r.over25])));
log('DONE');
