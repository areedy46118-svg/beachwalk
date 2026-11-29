/* A ROOM'S WALK, OLD AGAINST JOLT'S CHARACTER (2026-11-28, `JROOM`, `jcharMoveCore`). `&room=tav|keep`. Placed in the room (`ROOM_BACK`),
 * its Jolt mesh waited for; then a random walk by the real keys (W, Shift on some, a jump on some), `&walks=` (50) of 70 frames on a
 * fixed seed from where you came in — twice, `__jcharOff` true then false. Per run: the eye's move THROUGH a drawn face, frames with the
 * eye nearer than 0.12 m to one, DEAD STOPS (pressing at speed, moving under 10 % of the stride), how far, the frame's cost, the
 * character's. A still of where it ended.
 *   PB_PORT=4310 PB_WAIT=1500 sh tools/probe.sh 'evalFile&f=/tools/jroomwalk.js&room=tav' <out> */
const Q = new URLSearchParams(location.search), ROOM = Q.get('room') || 'tav', WALKS = +(Q.get('walks') || 50);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true; b.fallbackLook = true;
if (Q.get('off')) w.__jcharOff = true;
if (Q.get('headoff')) w.__keepHeadOff = true;   // (the keep's walk without its headroom rule, 2026-11-29)
if (ROOM === 'c13') { w.eval(await (await fetch('/tools/c13look.js?' + Date.now())).text()); log('c13', JSON.stringify(await w.__c13LookBoot())); b.settings.devMode = true; b.fallbackLook = true; for (let i = 0; i < 60; i++) { b.frame(1); await sleep(20); } }
else if (ROOM === 'tav') { w.eval(await (await fetch('/tools/tavdrink.js?' + Date.now())).text()); log('tav setup', JSON.stringify(await w.__tavSetup())); b.settings.devMode = true; b.fallbackLook = true; for (let i = 0; i < 60; i++) { b.frame(1); await sleep(20); } }
else { const R0 = b.ROOM_BACK[ROOM]; R0.load(); for (let i = 0; i < 1500 && !R0.ready(); i++) { b.frame(1); await sleep(30); } b.clearRoomFlags(); R0.place(); for (let i = 0; i < 200; i++) { b.frame(1); await sleep(20); } }
for (let i = 0; i < 600 && !(b.JROOM[ROOM] && b.JROOM[ROOM].ready); i++) { b.frame(1); await sleep(30); }
if (Q.get('at') === 'pierend') { for (const S of b.keepStoresS()) if (!S.dead) b.smashKeepStoreS(S, 0, true); const C0 = b.camera, gx = -6000 - 3.2, gz = 6000 + 32.9, st0 = b.keepStandAtS(gx, gz, 800 + 0.5, 1.0); C0.position.set(gx, (st0 ? st0.f : 799.7) + 1.7, gz); b.camBaseY = C0.position.y; for (let i = 0; i < 30; i++) { b.frame(1); await sleep(10); } log('at the pier end, stores broken', C0.position.toArray().map((v) => v.toFixed(2)).join(',')); }
if (Q.get('at') === 'door') { const C0 = b.camera, gx = -6000 - 2.6, gz = 6000 + 8.6 + 1.4, st0 = b.keepStandAtS(gx, gz, 800 + 16.1 + 0.3, 1.0); C0.position.set(gx, (st0 ? st0.f : 816.1) + 1.7, gz); b.camBaseY = C0.position.y; for (let i = 0; i < 30; i++) { b.frame(1); await sleep(10); } log('at the tavern door', C0.position.toArray().map((v) => v.toFixed(2)).join(',')); }
log('room', ROOM, 'jolt', JSON.stringify(b.JROOM[ROOM] ? { ready: b.JROOM[ROOM].ready, tris: b.JROOM[ROOM].n, slabs: b.JROOM[ROOM].bodies.length } : null));
w.__clockOn();
{ const st = b.state(); log('state', JSON.stringify({ started: st.started, introDone: st.introDone, dialogOpen: st.dialogOpen, menuOpen: st.menuOpen, inspecting: st.inspecting, onGround: st.onGround, frozen: b.frozen && b.frozen(), boot: b.bootHoldS ? b.bootHoldS() : '?', lock: st.locked, fb: b.fallbackLook })); }
{ const c = b.camera, p0 = c.position.clone(); b.look(0.5, 0); for (let i = 0; i < 30; i++) { b.keys.KeyW = true; w.__adv(1); } b.keys.KeyW = false; log('jcharOff', !!w.__jcharOff, 'groundY', b.state().groundY, 'probe walk 30 frames: from', p0.toArray().map((v) => v.toFixed(2)).join(','), 'to', c.position.toArray().map((v) => v.toFixed(2)).join(','), '| inTavern', b.state().inTavern, 'inKeep', b.state().inKeep, '| vel', b.velocityS ? JSON.stringify(b.velocityS()) : '?'); }
const C = b.camera, T = b.THREE, S0 = C.position.clone(), eye0 = b.camBaseY;
const DIRS = []; for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; DIRS.push(new T.Vector3(Math.sin(a), 0, Math.cos(a))); }
for (const mode of (Q.get('only') ? [Q.get('only')] : ['old', 'jolt'])) {
  w.__jkWhy = mode === 'jolt' ? {} : null;
  w.__jcharOff = mode === 'old';
  let rs = 23; const rnd = () => ((rs = (rs * 9301 + 49297) % 233280) / 233280);
  C.position.copy(S0); b.camBaseY = eye0; b.keys.KeyW = false; for (let i = 0; i < 20; i++) w.__adv(1);
  if (b.JCHAR) { b.JCHAR.ms = 0; b.JCHAR.n = 0; b.JCHAR.ok = false; }
  const R = { through: 0, close: 0, stops: 0, dist: 0, frames: 0, ms: [], falls: 0, fallAt: [] }; const prev = new T.Vector3();
  for (let wk = 0; wk < WALKS; wk++) {
    const yaw = rnd() * Math.PI * 2, run = rnd() < 0.5, jump = rnd() < 0.25;
    b.look(yaw, -0.05); prev.copy(C.position); let fellW = false; R.hist = [];
    for (let i = 0; i < 70; i++) {
      b.keys.KeyW = true; b.keys.ShiftLeft = run; b.keys.Space = jump && i % 33 === 9;
      const t0 = performance.now(); w.__adv(1); R.ms.push(performance.now() - t0); R.frames++;
      const p = C.position, L = Math.hypot(p.x - prev.x, p.z - prev.z); R.dist += L;
      const d3 = new T.Vector3().subVectors(p, prev), L3 = d3.length();
      if (L3 > 1e-4 && L3 < 2) { d3.multiplyScalar(1 / L3); { const hh = b.worldDrawnHit(prev.clone(), d3, L3, 0.0); if (hh) { R.through++; const o = hh.hit.object; (R.thrAt || (R.thrAt = [])).push(`${(o.name || o.type)}<${o.parent && (o.parent.name || o.parent.type)} at (${hh.point.x.toFixed(2)}, ${hh.point.y.toFixed(2)}, ${hh.point.z.toFixed(2)}) eye ${p.y.toFixed(2)}`); } } }
      let near = 9, nh = null; for (const D of DIRS) { const h = b.worldDrawnHit(p.clone(), D, 0.3, 0.0); if (h && h.t < near) { near = h.t; nh = h; } } if (near < 0.12) { R.close++; const o = nh.hit.object; const chain = []; for (let a = o, k = 0; a && k < 4; a = a.parent, k++) chain.push(a.name || a.type); const m = Array.isArray(o.material) ? o.material[0] : o.material; const key = chain.join('<') + ' [' + (m && m.name) + '] ghost ' + !!o.userData.bwGhost; R.what = R.what || {}; R.what[key] = (R.what[key] || 0) + 1; (R.closeAt || (R.closeAt = [])).push([+p.x.toFixed(2), +(p.y - b.state().groundY).toFixed(2), +p.z.toFixed(2), +nh.t.toFixed(2), +nh.point.y.toFixed(2)]); }
      { const H = (R.hist || (R.hist = [])); H.push([+(C.position.x).toFixed(2), +(b.camBaseY - 1.7).toFixed(2), +(C.position.z).toFixed(2), b.state().onGround ? 'g' : 'a', +(b.state().groundY ?? NaN)]); if (H.length > 30) H.shift();
        if (!fellW && H.length >= 30 && H[0][1] - (b.camBaseY - 1.7) > 1.5) { fellW = true; R.falls++; R.fallAt.push(H.filter((_, k) => k % 3 === 0)); } }
      const want = (run ? 5.71 : 3.4) / 60; if (i > 6 && b.state().onGround && L < want * 0.1) { R.stops++;
        // TRAPPED: from here, 8 ways round for 12 frames each — any that gets 0.25 m out is a way out
        if (R.stops % 15 === 1) { R.tests = (R.tests || 0) + 1; const home = C.position.clone(), hb = b.camBaseY, y0 = b.state().yaw; let out = false;
          for (let k = 0; k < 8 && !out; k++) { C.position.copy(home); b.camBaseY = hb; b.look(k / 8 * Math.PI * 2, -0.05); for (let f = 0; f < 12; f++) { b.keys.KeyW = true; w.__adv(1); } if (Math.hypot(C.position.x - home.x, C.position.z - home.z) > 0.25) out = true; }
          b.keys.KeyW = false; if (!out) { R.trapped = (R.trapped || 0) + 1; (R.trapAt || (R.trapAt = [])).push(home.toArray().map((v) => +v.toFixed(1))); }
          C.position.copy(home); b.camBaseY = hb; b.look(yaw, -0.05); prev.copy(home); } }
      prev.copy(p);
    }
    b.keys.KeyW = false; b.keys.Space = false; b.keys.ShiftLeft = false;
    if (wk % 10 === 0) await sleep(0);
  }
  if (w.__jkWhy) log('  grid refusals:', JSON.stringify(Object.fromEntries(Object.entries(w.__jkWhy).filter(([k]) => k !== 'at'))), '| where (keep-local x, z, feet):', JSON.stringify((w.__jkWhy.at || []).slice(0, 25)));
  R.ms.sort((a, c) => a - c);
  if (R.thrAt) log('  through at:', JSON.stringify(R.thrAt.slice(0, 10)));
  if (R.closeAt) log('  close at (x, eye over floor, z, t, hit y):', JSON.stringify(R.closeAt.filter((_, i) => i % 3 === 0).slice(0, 14)));
  if (R.what) log('  close to:', JSON.stringify(Object.entries(R.what).sort((x, y) => y[1] - x[1]).slice(0, 6)));
  if (R.falls) for (const F of R.fallAt.slice(0, 4)) log('  FELL (x, feet, z, ground/air, groundY) over half a second:', JSON.stringify(F));
  log(`${mode.toUpperCase()}: falls (1.5 m in half a second) ${R.falls} | frames ${R.frames}, walked ${R.dist.toFixed(0)} m | eye THROUGH a face ${R.through} | eye < 0.12 m from a face ${R.close} | dead stops ${R.stops} | TRAPPED ${R.trapped || 0} of ${R.tests || 0} stops tested${R.trapAt ? ' at ' + JSON.stringify(R.trapAt.slice(0, 6)) : ''} | frame median ${R.ms[R.ms.length >> 1].toFixed(2)} ms, p99 ${R.ms[Math.floor(R.ms.length * 0.99)].toFixed(1)} | character ${b.JCHAR && b.JCHAR.n ? (b.JCHAR.ms / b.JCHAR.n).toFixed(3) + ' ms' : '-'}`);
}
log('DONE');
