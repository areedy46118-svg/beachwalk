/* WHAT EACH PIECE OF JOLT COSTS, WHERE IT RUNS (2026-11-28, the owner: "check all the jolt additions are working properly … optimize what
 * we have so far i dont want frames dropping and lag"). `window.__jperf` on (`jpt` / `jperf` in main.js), one scene a page (`&scene=`):
 *   beach  — three farmers killed and kicked on dry sand, the first crate broken, five stones thrown, a few rounds: 12 s;
 *   tav    — the tavern: four farmers kicked at walls, five stones thrown, rounds: 12 s;
 *   keep   — the keep: every store broken (its boards), a man kicked into the sea, stones thrown: 12 s;
 *   fort   — the first castle: its own fight left on, three props broken, stones thrown: 12 s;
 *   idle   — the tavern, the keep and the beach with nothing going on, 5 s each: what the ticks cost at rest.
 * Each: frame times on a fixed clock (median, p95, worst, over 16.7 / 33 ms), and per piece the calls, the total, the worst single call,
 * and its share of the frames.   PB_PORT=4460 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/jperf.js&scene=beach' <out> */
const Q = new URLSearchParams(location.search), SC = Q.get('scene') || 'beach';
for (const [k, v] of Q) if (k.startsWith('w_')) w[k.slice(2)] = +v;   // (`&w___jstrikeOff=1`: any switch of the page's)
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true; b.fallbackLook = true;
const idle = async (n, ms = 30) => { for (let i = 0; i < n; i++) { b.frame(1); await sleep(ms); } };
const waitFor = async (f, cap = 1500) => { for (let i = 0; i < cap; i++) { let ok = false; try { ok = f(); } catch (e) {} if (ok) return true; b.frame(1); await sleep(30); } return false; };
const RB = (id) => async () => { const R = b.ROOM_BACK[id]; R.load(); await waitFor(() => R.ready()); b.clearRoomFlags(); R.place(); };
const C = b.camera, T = b.THREE;
const report = (tag, ms) => {
  const s = ms.slice().sort((a, c) => a - c), tot = ms.reduce((a, v) => a + v, 0), P = w.__jperf;
  log(`${tag}: ${ms.length} frames | median ${s[s.length >> 1].toFixed(2)} ms, p95 ${s[Math.floor(s.length * 0.95)].toFixed(2)}, worst ${s[s.length - 1].toFixed(1)} | over 16.7 ms ${ms.filter((x) => x > 16.7).length}, over 33 ms ${ms.filter((x) => x > 33).length}`);
  const rows = Object.entries(P).sort((a, c) => c[1].ms - a[1].ms).map(([k, e]) => `${k} ${e.n}× ${e.ms.toFixed(1)} ms (${(e.ms / tot * 100).toFixed(1)}%) worst ${e.max.toFixed(2)}`);
  log(`   ${rows.join(' | ')}`);
  log(`   bodies: ragdolls ${b.JRAGS.list.length}, boards ${b.JBS.boards}, things on Jolt ${b.JPROPS ? b.JPROPS().length : '?'}, rooms ${Object.keys(b.JROOMS()).join(',')}`);
};
let FR = 0; const WORST = [];   // (the three longest frames of the page: which, how long, and what of Jolt's was in each)
const run = (n, each) => { const ms = []; for (let i = 0; i < n; i++) { if (each) each(i); FR++; const P0 = {}; for (const k in w.__jperf) P0[k] = w.__jperf[k].ms; const RI = b.renderer.info, g0 = (RI.programs || []).length, x0 = RI.memory.textures, m0 = RI.memory.geometries; const t = performance.now(); w.__adv(1); const d = performance.now() - t; ms.push(d);
  if (WORST.length < 3 || d > WORST[WORST.length - 1].d) { const parts = { newPrograms: (RI.programs || []).length - g0, progNames: (RI.programs || []).slice(g0).map((p) => p.name).join('/').slice(0, 160), newTextures: RI.memory.textures - x0, newGeometries: RI.memory.geometries - m0, calls: RI.render.calls }; let sum = 0; for (const k in w.__jperf) { const x = w.__jperf[k].ms - (P0[k] || 0); if (x > 0.15) { parts[k] = +x.toFixed(1); } if (k !== 'fireLoopWhole') sum += x; } WORST.push({ i: FR, d, parts, rest: +(d - sum).toFixed(1) }); WORST.sort((a, c) => c.d - a.d); WORST.length = Math.min(3, WORST.length); } }
  return ms; };
const stonesOf = () => b.physPropsS().filter((p) => p.mesh && p.mesh.parent === b.scene && !p.dead && !p.onImpact && !p.drift && !p.room && !p.floorAt && !p.inside && p.radius < 0.3).slice(0, 5);
const men = async (n, at, kind = 'farmer1') => { const out = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, x = at.x + Math.sin(a) * 1.8, z = at.z + Math.cos(a) * 1.8; const u = b.mutSpawnTest(x, z, kind, at.f); for (let k = 0; k < 600 && !(u.model && u.mixer); k++) { w.__adv(1); await sleep(8); } u.st.awake = false; out.push([u, Math.sin(a), Math.cos(a)]); } return out; };
const throwAll = (S, eye, yaw) => (i) => { C.position.copy(eye); const k = Math.floor(i / 50); if (i % 50 === 0 && S[k]) { const s = S[k]; s.mesh.position.copy(eye).add(new T.Vector3(-Math.sin(yaw + k) * 0.7, 0, -Math.cos(yaw + k) * 0.7)); s.vel.set(-Math.sin(yaw + k) * 13, 3, -Math.cos(yaw + k) * 13); s.asleep = false; s.thrown = true; }
  if (i % 90 === 45 && b.magTraceS) { const a = i * 0.37; b.magTraceS(new T.Vector3(Math.sin(a), -0.1, Math.cos(a))); } };
if (SC === 'idle') {
  w.__clockOn();
  for (const [nm, go] of [['beach', async () => b.tp(9, 1.7, -60)], ['keep', RB('keep')], ['tav', RB('tav')]]) {
    await go(); await idle(200, 20); if (nm !== 'beach') await waitFor(() => b.JROOMS()[nm] && b.JROOMS()[nm].ready, 600);
    for (let i = 0; i < 120; i++) w.__adv(1);
    w.__jperf = {}; report('IDLE ' + nm, run(300));
  }
} else {
  let at;
  if (SC === 'beach') { let Z = -60; for (let z = -60; z > -400; z -= 3) { let ok = true; for (let dx = -3; dx <= 3 && ok; dx += 0.5) for (let dz = -6; dz <= 6 && ok; dz += 0.5) if (b.beachGroundAt(9 + dx, z + dz) > 0.002) ok = false; if (ok) { Z = z; break; } } b.tp(9, 1.7, Z); at = { x: 9, z: Z - 3, f: 0 }; await idle(120, 20); }
  if (SC === 'tav') { await RB('tav')(); await idle(200, 20); await waitFor(() => b.JROOMS().tav && b.JROOMS().tav.ready, 600); at = { x: C.position.x, z: C.position.z, f: b.camBaseY - 1.7 }; }
  if (SC === 'keep') { await RB('keep')(); await idle(200, 20); await waitFor(() => b.JROOMS().keep && b.JROOMS().keep.ready, 600); await waitFor(() => b.keepStoresS().length && b.keepStoresS().every((S) => S.mesh || S.dead), 300); const gx = -6000 - 3.2, gz = 6000 + 30.5, st = b.keepStandAtS(gx, gz, 800.5, 1.0); at = { x: gx, z: gz, f: st ? st.f : 800 }; }
  if (SC === 'fort') { w.eval(await (await fetch('/tools/fortboot.js?' + Date.now())).text()); log('boot', JSON.stringify(await w.__fortBoot())); b.settings.devMode = true; at = { x: C.position.x, z: C.position.z, f: b.camBaseY - 1.7 }; }
  w.__clockOn(); for (let i = 0; i < 90; i++) w.__adv(1);
  const eye = new T.Vector3(SC === 'tav' || SC === 'fort' ? C.position.x : at.x, at.f + 1.7, SC === 'tav' || SC === 'fort' ? C.position.z : at.z + 3);
  C.position.copy(eye); b.camBaseY = eye.y;
  const M = SC === 'fort' ? [] : await men(SC === 'tav' ? 4 : 3, at);
  let PR = null; try { if (Q.get('prof')) PR = new w.Profiler({ sampleInterval: 1, maxBufferSize: 600000 }); } catch (e) { log('no profiler', e.message); }
  if (PR) { const t = w.__realNow(); w.__adv(1); const d = w.__realNow() - t; const tr = await PR.stop(), nm = (fi) => { const f = tr.frames[fi]; return (f.name || '(anon)') + ':' + (f.line || 0); };
    const self = new Map(), incl = new Map(); let n = 0;
    for (const smp of tr.samples) { if (smp.stackId == null) continue; n++; const k = nm(tr.stacks[smp.stackId].frameId); self.set(k, (self.get(k) || 0) + 1);
      const seen = new Set(); for (let id = smp.stackId; id != null; id = tr.stacks[id].parentId) { const kk = nm(tr.stacks[id].frameId); if (!seen.has(kk)) { seen.add(kk); incl.set(kk, (incl.get(kk) || 0) + 1); } } }
    const top = (m, k) => [...m.entries()].sort((a, c) => c[1] - a[1]).slice(0, k).map(([q, v]) => q + ' ' + v).join(' | ');
    log(`THE FIRST FRAME, PROFILED: ${d.toFixed(1)} ms, ${n} samples`); log('  SELF ' + top(self, 12)); log('  INCL ' + top(incl, 26)); }
  w.__jperf = {};
  // the scene: kicks and kills in the first second, breaks, then the throws and rounds through it
  const ms0 = run(60, (i) => { C.position.copy(eye);
    if (i === 5) M.forEach(([u, dx, dz], k) => { if (k % 2) { u.st.hp = 1; b.hurtMutantS(u, 99, 0.6); } b.kickRagStartS(u, dx, dz, 1.3); });
    if (i === 20 && SC === 'beach') { const cr = (b.cratesS() || []).find((c) => !c.broken && c.group.parent); if (cr) b.breakCrate(cr, 0.9); }
    if (i === 20 && SC === 'keep') for (const S of b.keepStoresS()) if (!S.dead) b.smashKeepStoreS(S, 6);
    if (i === 20 && SC === 'fort') { let n = 0; for (const P of (b.cpSitesS ? b.cpSitesS().fort.props : [])) { if (n >= 3) break; if (!P.dead && P.jdyn) { b.cpBreakS(P, 6); n++; } } } });
  let ms1;
  /* (`&profslow=1`: the 11 s profiled whole, and the samples that fall inside its frames over 25 ms told apart — what a slow frame is doing
   * when it is none of the game's named spans) */
  if (Q.get('profslow')) {
    let P2 = null; try { P2 = new w.Profiler({ sampleInterval: 1, maxBufferSize: 2000000 }); } catch (e) { log('no profiler', e.message); }
    const each = throwAll(stonesOf(), eye, 0.4), slow = []; ms1 = [];
    for (let i = 0; i < 660; i++) { each(i); const t = w.__realNow(); w.__adv(1); const d = w.__realNow() - t; ms1.push(d); if (d > 25) slow.push([t, t + d, i]); }
    if (P2) { const tr = await P2.stop(), nm = (fi) => { const f = tr.frames[fi]; return (f.name || '(anon)') + ':' + (f.line || 0); }; const self = new Map(), incl = new Map(); let n = 0;
      const base = performance.timeOrigin;
      for (const smp of tr.samples) { if (smp.stackId == null) continue; const ts = smp.timestamp; if (!slow.some(([a, c]) => ts >= a && ts <= c)) continue; n++;
        const k = nm(tr.stacks[smp.stackId].frameId); self.set(k, (self.get(k) || 0) + 1);
        const seen = new Set(); for (let id = smp.stackId; id != null; id = tr.stacks[id].parentId) { const kk = nm(tr.stacks[id].frameId); if (!seen.has(kk)) { seen.add(kk); incl.set(kk, (incl.get(kk) || 0) + 1); } } }
      const top = (m, k) => [...m.entries()].sort((a, c) => c[1] - a[1]).slice(0, k).map(([q, v]) => q + ' ' + v).join(' | ');
      log(`SLOW FRAMES ${slow.map((x) => x[2] + ':' + (x[1] - x[0]).toFixed(0) + 'ms').join(' ')}, ${n} samples in them`); log('  SELF ' + top(self, 14)); log('  INCL ' + top(incl, 30)); }
  } else ms1 = run(660, throwAll(stonesOf(), eye, 0.4));
  report(SC.toUpperCase() + ' first second (the kicks, the breaks)', ms0);
  report(SC.toUpperCase() + ' the next 11 s (throws, rounds, bodies settling)', ms1);
  // (`&again=N`: the kicks N more times, fresh men each — is a long step the first of its kind, or every time?)
  for (let r = 0; r < +(Q.get('again') || 0); r++) {
    const M2 = await men(SC === 'tav' ? 4 : 3, at); w.__jperf = {};
    const ms2 = run(90, (i) => { C.position.copy(eye); if (i === 5) M2.forEach(([u, dx, dz], k) => { if (k % 2) { u.st.hp = 1; b.hurtMutantS(u, 99, 0.6); } b.kickRagStartS(u, dx, dz, 1.3); }); });
    const P = w.__jperf.joltStep || { n: 0, ms: 0, max: 0 }, s2 = ms2.slice().sort((a, c) => a - c);
    log(`   again ${r + 1}: frames median ${s2[45].toFixed(1)}, worst ${s2[89].toFixed(1)} | steps ${P.n}, mean ${(P.ms / Math.max(1, P.n)).toFixed(2)}, worst ${P.max.toFixed(1)} | ragMake worst ${(w.__jperf.ragMake || { max: 0 }).max.toFixed(1)} | bodies ${b.JRAGS.list.length}`);
  }
}
log('   the longest frames: ' + WORST.map((W) => `frame ${W.i} ${W.d.toFixed(1)} ms = ${JSON.stringify(W.parts)} + ${W.rest} not Jolt's`).join(' | '));
log('   frames with nothing awake, not stepped ' + (b.JPH.idle || 0));
log('   strikes onto Jolt ' + (b.JPH.strikes || 0) + ', takes ' + (b.JPH.propTakes || 0) + ' | slow steps cut short ' + (b.JPH.slow || 0) + ', the fire loop ' + (w.__jperf.fireLoopWhole ? w.__jperf.fireLoopWhole.ms.toFixed(1) + ' ms in slices' : 'not made'));
log('DONE');
