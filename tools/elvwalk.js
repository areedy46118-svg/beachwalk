/* THE WALK FROM ELVEDOR'S SWING TO HIS CELLAR DOOR, TIMED (2026-11-27, the owner, on a Windows PC: "there was some lag especially near
 * the cellar walking from the swing at elevedors"). Boots, waits for the far rest, stands at the lot's gate, then walks on the real
 * clock at `&v=` m/s (3.6, a walk) past the swing, along the house and round to the cellar door behind it (x 41.5, z -716), looking
 * where it goes; logs every frame-to-frame gap over `&over=` ms (25) with the game's named spans, new programs/textures, and per
 * stretch the median frame, draw calls, triangles and lights. `&low=1`: the game's low graphics mode on.
 *   PB_PORT=4243 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/elvwalk.js' <out> */
const q = new URLSearchParams(location.search), V = +(q.get('v') || 3.6), OVER = +(q.get('over') || 25);
b.settings.devMode = true;
if (q.get('low') && b.settings) { b.settings.lowGfx = true; try { b.applyLowGfx && b.applyLowGfx(); } catch (e) {} }
for (let i = 0; i < 300 && !b.state().started; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) { b.introDone = true; b.frame(2); await sleep(20); }
const left = () => (b.startGate ? b.startGate().left : 0);
const t0 = performance.now();
for (let i = 0; i < 2400 && left() > 0; i++) { b.frame(1); await sleep(16); }
log('far rest in after', ((performance.now() - t0) / 1000).toFixed(1), 's; left', left());
w.requestAnimationFrame = () => 0;
const tick = () => new Promise((r) => setTimeout(r, 0));
const C = b.camera, gy = (x, z) => (b.groundUnderS ? b.groundUnderS(x, z) : (b.beachGroundAt ? b.beachGroundAt(x, z) : 0));
// stand at the beach under the lot a while (the lot and the house come in as you near them, as in a game)
// (up the gully — the only way in: the lot refuses a camera put into it — then past the swing, along the house and round the back)
const PTS = [[9.4, -702.0], [12.2, -702.6], [14.2, -703.4], [15.7, -704.3], [17.2, -705.5], [18.8, -706.8], [20.4, -707.9], [22.0, -708.9], [23.8, -709.8], [26, -707], [31, -706], [36, -706.5], [41.5, -707.5], [43, -712], [42.5, -716], [41.5, -718], [43, -724], [38, -729], [30, -728], [25, -718]];
const at = (x, z) => { C.position.set(x, C.position.y, z); };
C.position.set(PTS[0][0], 1.7, PTS[0][1]); b.camBaseY = 1.7; for (let i = 0; i < 120; i++) { b.frame(1); await tick(); }
const RI = b.renderer.info; RI.autoReset = false;
const PR = q.get('prof') ? new w.Profiler({ sampleInterval: 1, maxBufferSize: 600000 }) : null;
const out = [], ms = [], legs = []; let last = performance.now(), prevEnd = performance.now(); const tStart = performance.now();
for (let s = 1; s < PTS.length; s++) {
  const [x0, z0] = PTS[s - 1], [x1, z1] = PTS[s], L = Math.hypot(x1 - x0, z1 - z0); let d = 0; const legMs = []; let calls = 0, tris = 0, n = 0;
  const yaw = Math.atan2(-(x1 - x0), -(z1 - z0));
  while (d < L) {
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now; d += V * dt;
    const ex = x1 - C.position.x, ez = z1 - C.position.z, el = Math.hypot(ex, ez) || 1, stp = Math.min(el, V * dt); C.position.x += ex / el * stp; C.position.z += ez / el * stp; const x = C.position.x, z = C.position.z;
    if (el < 0.05) d = L; b.look(yaw + Math.sin(d * 0.7) * 0.25, -0.05);
    const pg0 = RI.programs ? RI.programs.length : 0, tx0 = RI.memory.textures;
    RI.reset(); const ta = performance.now(), gap = ta - prevEnd; b.frame(1); const tb = performance.now(); prevEnd = tb;
    calls += RI.render.calls; tris += RI.render.triangles; n++;
    const f = gap + (tb - ta); ms.push(f); legMs.push(f);
    const dPg = (RI.programs ? RI.programs.length : 0) - pg0, dTx = RI.memory.textures - tx0;
    if (f > OVER) out.push([x.toFixed(1), z.toFixed(1), Math.round(gap), Math.round(tb - ta), Math.round(ta - tStart), dPg, dTx, dPg > 0 ? RI.programs.slice(-dPg).map((p2) => p2.name || '').join('/') : '']);
    await tick();
  }
  const sl = legMs.slice().sort((a, c) => a - c);
  legs.push(`${x0},${z0}->${x1},${z1} at ${C.position.x.toFixed(1)},${C.position.z.toFixed(1)} med ${sl[Math.floor(sl.length / 2)].toFixed(1)} max ${sl[sl.length - 1].toFixed(1)} | calls ${Math.round(calls / n)} tris ${Math.round(tris / n / 1000)}k | lights ${b.scene ? (() => { let L2 = 0; b.scene.traverse((o) => { if (o.isLight && o.visible && o.intensity > 0) L2++; }); return L2; })() : '?'}`);
}
if (PR) { const tr = await PR.stop(), nm = (fi) => { const f = tr.frames[fi]; return (f.name || '(anon)') + ':' + (f.line || 0); };
  const self = new Map(), incl = new Map(); let n = 0;
  for (const smp of tr.samples) { if (smp.stackId == null) continue; n++; const k = nm(tr.stacks[smp.stackId].frameId); self.set(k, (self.get(k) || 0) + 1);
    const seen = new Set(); for (let id = smp.stackId; id != null; id = tr.stacks[id].parentId) { const kk = nm(tr.stacks[id].frameId); if (!seen.has(kk)) { seen.add(kk); incl.set(kk, (incl.get(kk) || 0) + 1); } } }
  const top = (m, k) => [...m.entries()].sort((x, y) => y[1] - x[1]).slice(0, k).map(([kk, v]) => kk + ' ' + (100 * v / n).toFixed(1) + '%').join(' · ');
  log('PROF samples', n); log('SELF', top(self, 25)); log('INCL', top(incl, 45)); }
const s2 = ms.slice().sort((a, c) => a - c), qq = (f) => s2[Math.floor((s2.length - 1) * f)].toFixed(1);
log('WALK frames', ms.length, 'med', qq(0.5), 'p95', qq(0.95), 'p99', qq(0.99), 'max', qq(1), 'over33', ms.filter((x) => x > 33).length, 'over50', ms.filter((x) => x > 50).length);
for (const L2 of legs) log('LEG', L2);
const spans = (b.lagTime ? b.lagTime(16) : []).filter((e) => e[0] > tStart - 50);
for (const g of out) { const tAbs = tStart + g[4]; const near = spans.filter((e) => e[0] > tAbs - g[2] - 40 && e[0] < tAbs + g[3] + 5).map((e) => e[2] + ' ' + e[1]).slice(0, 4).join(' | ');
  log('GAP at', g[0], g[1], 'gap', g[2], 'frame', g[3], 'new programs', g[5], g[7] || '', 'textures', g[6], near ? '<- ' + near : ''); }
// and a still from the worst place, and the same walk's stats at a beach spot for comparison
{ RI.reset(); C.position.set(8, 0, -650); b.look(Math.PI * 0.95, -0.05); for (let i = 0; i < 30; i++) { RI.reset(); b.frame(1); } log('BEACH (8,-650) calls', RI.render.calls, 'tris', Math.round(RI.render.triangles / 1000) + 'k', 'programs', RI.programs.length, 'textures', RI.memory.textures, 'geoms', RI.memory.geometries); }
{ C.position.set(42.5, 0, -716); b.look(Math.PI / 2, -0.05); for (let i = 0; i < 30; i++) { RI.reset(); b.frame(1); } log('CELLAR DOOR calls', RI.render.calls, 'tris', Math.round(RI.render.triangles / 1000) + 'k', 'pixel ratio', b.renderer.getPixelRatio().toFixed(2), 'size', JSON.stringify(b.renderer.getSize(new b.THREE.Vector2()))); }
log('DONE');
