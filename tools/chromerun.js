/* A REAL-CHROME RUN (2026-11-28, the owner: "do the chrome run"): loaded into a visible Chrome tab by the Claude in Chrome extension
 * (`await import('/tools/chromerun.js')` in the page, then `await __crRun('beach')` …), the game's own real loop and GPU — no fixed clock,
 * no headless. Each scene staged with the harness (`window.__bw`) as `tools/jperf.js` stages it, then timed by real rAF: frames, median,
 * p95, worst, over 33 ms; the JS heap. Muted. Not part of the game. */
(function () {
  const b = () => window.__bw;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const frames = (ms) => new Promise((res) => { const d = []; let last = 0; const t0 = performance.now();
    const f = (t) => { if (last) d.push(t - last); last = t; if (performance.now() - t0 < ms) requestAnimationFrame(f); else res(d); }; requestAnimationFrame(f); });
  const sum = (tag, d) => { const s = d.slice().sort((a, c) => a - c), pm = performance.memory || {};
    return `${tag}: ${d.length} frames in ${(d.reduce((a, v) => a + v, 0) / 1000).toFixed(1)} s | median ${s[s.length >> 1].toFixed(1)} ms (${(1000 / s[s.length >> 1]).toFixed(0)} fps), p95 ${s[Math.floor(s.length * 0.95)].toFixed(1)}, worst ${s[s.length - 1].toFixed(1)} | over 33 ms ${d.filter((x) => x > 33).length}, over 50 ${d.filter((x) => x > 50).length} | heap ${(pm.usedJSHeapSize / 1e6).toFixed(0)} MB`; };
  const mute = () => { try { const B = b(), c = typeof B.audioCtx === 'function' ? B.audioCtx() : B.audioCtx; if (c && c.state === 'running') c.suspend(); } catch (e) {} };
  setInterval(mute, 500);
  const waitFor = async (f, cap = 600) => { for (let i = 0; i < cap; i++) { let ok = false; try { ok = f(); } catch (e) {} if (ok) return true; await sleep(100); } return false; };
  const RB = async (id) => { const B = b(), R = B.ROOM_BACK[id]; R.load(); await waitFor(() => R.ready()); B.clearRoomFlags(); R.place(); };
  const men = async (n, at, kind = 'farmer1') => { const B = b(), out = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, x = at.x + Math.sin(a) * 1.8, z = at.z + Math.cos(a) * 1.8;
    const u = B.mutSpawnTest(x, z, kind, at.f); out.push([u, Math.sin(a), Math.cos(a)]); } await waitFor(() => out.every(([u]) => u.model && u.mixer), 300); return out; };
  window.__crRun = async (scene) => {
    const B = b(); B.settings.devMode = true; mute();
    const C = B.camera;
    if (scene === 'start') {   // the opening: from wherever it is, the frames of the first 20 s of play
      for (let i = 0; i < 300 && !B.state().started; i++) { try { B.beginGame(); } catch (e) {} await sleep(200); }
      return sum('START (first 20 s after Start)', await frames(20000));
    }
    if (scene === 'walk') {    // down the beach at a run, 30 s, from the start to the wreck and past
      B.clearRoomFlags(); let z = -20; const go = setInterval(() => { z -= 6 / 30; C.position.set(9, B.groundUnderS ? B.groundUnderS(9, z) + 1.7 : 1.7, z); B.camBaseY = C.position.y; B.look(0, 0); }, 33);
      const d = await frames(30000); clearInterval(go); return sum('BEACH WALK (a run down the beach, z -20 → -200)', d);
    }
    if (scene === 'fight') {   // three men on the beach killed and kicked, stones thrown
      B.clearRoomFlags(); B.tp(9, 1.7, -60); await sleep(1500); const at = { x: 9, z: -66, f: B.groundUnderS(9, -66) };
      const M = await men(3, at); C.position.set(9, at.f + 1.7, -62); B.camBaseY = C.position.y; B.lookAt(9, at.f + 1, -66);
      const p = frames(12000); await sleep(300); M.forEach(([u, dx, dz], k) => { if (k % 2) { u.st.hp = 1; B.hurtMutantS(u, 99, 0.6); } B.kickRagStartS(u, dx, dz, 1.3); });
      return sum('BEACH FIGHT (3 men killed/kicked)', await p);
    }
    if (scene === 'tavern') {
      await RB('tav'); await sleep(2500); const at = { x: C.position.x, z: C.position.z + 2, f: B.camBaseY - 1.7 };
      const M = await men(4, at); const p = frames(12000); await sleep(300); M.forEach(([u, dx, dz], k) => { if (k % 2) { u.st.hp = 1; B.hurtMutantS(u, 99, 0.6); } B.kickRagStartS(u, dx, dz, 1.3); });
      return sum('TAVERN FIGHT (4 men killed/kicked)', await p);
    }
    if (scene === 'keep') {
      await RB('keep'); await sleep(3000); await waitFor(() => B.keepStoresS().length, 200);
      const p = frames(12000); await sleep(300); for (const S of B.keepStoresS()) if (!S.dead) B.smashKeepStoreS(S, 6);
      return sum('KEEP (every store broken at once)', await p);
    }
    if (scene === 'boss') {
      B.devTeleportTemple(); await waitFor(() => B.KING.u && B.KING.u.ready, 900);
      const X = B.TMP_X, Y = B.TMP_Y, Z = B.TMP_Z, F = B.tmpFloorAt(0, 0); C.position.set(X - 20, Y + F + 1.7, Z); B.camBaseY = C.position.y; B.lookAt(X, Y + F + 2, Z);
      await waitFor(() => B.kingS().mode === 'descend' || B.kingS().mode === 'fight', 300);
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', key: 'Enter' }));
      await sleep(1500);
      return sum('FINAL BOSS (his descent and 20 s of fight)', await frames(20000));
    }
    return 'unknown scene ' + scene;
  };
  window.__crMem = () => { const B = b(); try { const m = B.memReportS(); return `heap ${m.heapMB} MB | textures held ~${m.sceneTexMB} MB | released ${m.relDone}, queued ${m.relQ}`; } catch (e) { return 'mem: ' + e.message; } };
})();
