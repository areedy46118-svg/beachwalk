/* The three crabs coming in out of the sea: how high does the live water (WSIM) go round them? `&old=1` adds back the old wake's
 * pushes (sixty a second per crab, 1.0-1.5 at the crab and two behind it) to compare. PB_WAIT=500 sh tools/probe.sh 'evalFile&f=/tools/crabwater.js' <out> */
for (let i = 0; i < 80 && !b.state().started; i++) { try { b.beginGame(); } catch (e) {} await sleep(250); }
for (let k = 0; k < 200 && !b.state().introDone; k++) { b.frame(3); await sleep(30); }
b.settings.devMode = false;
window.requestAnimationFrame = () => 0; const real = performance.now.bind(performance), base = real(); let off = 0, creep = 0; performance.now = () => base + off + (creep += 0.01);
const adv = (n = 1) => { for (let i = 0; i < n; i++) { off += 16.7; b.frame(1); } };
const W = b.WSIM, R = b.renderer, old = location.search.includes('old=1');
b.camera.position.set(5, 1.7, b.PACK_Z + 19); adv(30);
log('water sim on', W.on, '| mode', W.mode, '| pack phase', b.packPhase, '| crabs', b.packCrabs.length, old ? '| WITH THE OLD WAKE' : '');
const N = W.rt[0] ? W.rt[0].width : 0, buf = new Uint16Array(N * N * 4);
const h2f = (h) => { const s = (h & 0x8000) ? -1 : 1, e = (h >> 10) & 0x1f, f = h & 0x3ff; return e === 0 ? s * Math.pow(2, -14) * (f / 1024) : e === 31 ? 0 : s * Math.pow(2, e - 15) * (1 + f / 1024); };
const peak = () => { if (!W.on || !N) return -1; try { R.readRenderTargetPixels(W.rt[W.i], 0, 0, N, N, buf); } catch (e) { return -2; } let m = 0; for (let i = 0; i < N * N; i++) m = Math.max(m, Math.abs(h2f(buf[i * 4]))); return m; };
let worst = 0, at = 0, frames = 0; const row = [];
for (let i = 0; i < 300; i++) {
  if (old && b.packPhase === 1) for (const u of b.packCrabs) { const p = u.g.position; const s = 1.0 + Math.random() * 0.5; b.waterHit(p.x, p.z, 0.35 + 0.35 * Math.min(2, s), 0.045 * s, 0.25 * Math.min(1.5, s));
    for (const sg of [1, -1]) if (Math.random() < 0.7) { const s2 = 0.5 + Math.random() * 0.5; b.waterHit(p.x - 1.4 - Math.random() * 1.6, p.z + sg * (0.8 + Math.random() * 1.5), 0.35 + 0.35 * s2, 0.045 * s2, 0.25 * s2); } }
  adv(1); frames++;
  if (i % 6 === 0) { const pk = peak(); row.push(pk.toFixed(2)); if (pk > worst) { worst = pk; at = i / 60; } }
  if (b.packPhase === 2 && i > 30) break;
}
log('the live water\'s highest point round them, every 0.1 s:', row.join(' '));
log('worst', worst.toFixed(2), 'at', at.toFixed(1), 's | frames', frames, '| pack phase at the end', b.packPhase);
log('DONE');
