/* AUTOPILOT IN THE FIRST CASTLE, TO WATCH (2026-11-27, the owner: "let me spectate you play"). Not part of the game. In a tab of its own
 * origin (127.0.0.1, so its save is not the owner's), muted:
 *   await import('/tools/autoplay.js?' + Date.now()); await __apGo({ secs: 75 });
 * It boots into the farmers' fight (`fortboot.js`), dev mode OFF (their swings are real) and you healed every frame, then plays on the
 * REAL loop: runs at the nearest farmer, swings when in reach (if a weapon is in hand), kicks, now and then a jump kick, puts one in
 * the gold and kicks him to glass, picks up a prop and throws it at them. A readout in the corner: the frame, the worst of the last
 * two seconds, frames over 33 ms. Every frame over 33 ms is kept with what it was spent on (`lagTime`), in `__ap.log`.
 *   __ap.stop()   ends it; __ap.report() the summary */
(function () {
  const W = window, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const key = (code, on) => W.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code, key: code }));
  const mute = async (b) => {
    try { const s = document.getElementById('s-vol'); if (s) { s.value = 0; s.dispatchEvent(new Event('input', { bubbles: true })); } } catch (e) { /* */ }
    try { if (b.TB && b.TB.bus) b.TB.bus.gain.value = 0; } catch (e) { /* */ }
    document.querySelectorAll('audio,video').forEach((m) => { m.muted = true; });
    try { const c = b.audioCtx; if (c) { c.resume = () => Promise.resolve(); await c.suspend(); } } catch (e) { /* */ }
  };
  W.__apGo = async (o = {}) => {
    const secs = o.secs || 75;
    for (let i = 0; i < 80 && !W.__bw; i++) await sleep(250);
    const b = W.__bw; await mute(b);
    // (into the game ONCE — the headless boot's loop of starts reloads a real tab — then straight into the castle)
    // (START is refused while the title is still loading: asked again every 2 s until it takes, never faster — a loop of starts reloads the tab)
    for (let i = 0; i < 90 && !b.state().started; i++) { try { b.beginGame(); } catch (e) { /* */ } await sleep(2000); }
    for (let i = 0; i < 240 && !b.state().introDone; i++) await sleep(250);
    await mute(b);
    // (and the load finished and the black gone BEFORE the castle: placed in it mid-load, the far parses never came and the black held)
    for (let i = 0; i < 240; i++) { let L = null; try { L = b.bootLeft(); } catch (e) { /* */ } if (L && L.parsing === 0 && !b.frozen()) break; await sleep(500); }
    b.settings.devMode = true; b.loadFort();
    for (let i = 0; i < 120 && !(b.fortRdy() && b.fortWallsReady()); i++) { b.fortWallsStep(1e9); await sleep(250); }
    b.placeInFort();
    for (let i = 0; i < 40 && !(b.farmFightS && b.farmFightS().started); i++) await sleep(250);
    const boot = { intro: b.state().introDone, fight: !!(b.farmFightS && b.farmFightS().started) }; await mute(b);
    b.settings.devMode = false; b.fallbackLook = true;
    const hud = document.createElement('div');
    hud.style.cssText = 'position:fixed;left:8px;top:8px;z-index:99999;font:13px/1.4 monospace;color:#cfe;background:rgba(0,0,0,.65);padding:6px 9px;pointer-events:none;white-space:pre';
    document.body.appendChild(hud);
    const A = W.__ap = { log: [], frames: [], on: true, t0: performance.now(), kills: 0, acts: [] };
    A.stop = () => { A.on = false; ['KeyW', 'ShiftLeft', 'Space', 'KeyC'].forEach((c) => key(c, false)); hud.remove(); };
    A.report = () => {
      const f = A.frames.slice().sort((x, y) => x - y), n = f.length, mean = f.reduce((a, c) => a + c, 0) / Math.max(1, n);
      const agg = {}; for (const e of A.log) for (const s of e.spans || []) { const k = String(s[2]).replace(/[0-9]+/g, '#'); agg[k] = agg[k] || [0, 0]; agg[k][0]++; agg[k][1] += s[1]; }
      return { frames: n, mean: +mean.toFixed(1), p95: +(f[Math.floor(n * 0.95)] || 0).toFixed(1), worst: +(f[n - 1] || 0).toFixed(0), over33: f.filter((x) => x > 33).length, over50: f.filter((x) => x > 50).length,
        spans: Object.entries(agg).sort((x, y) => y[1][1] - x[1][1]).slice(0, 12).map(([k, v]) => `${k}: ${v[0]}x ${v[1].toFixed(0)}ms`), acts: A.acts.slice(-30), boot };
    };
    let last = performance.now(), nextKick = 0, nextSwing = 0, nextJump = 4, nextGold = 9, nextThrow = 16, throwing = null, recent = [];
    const C = b.camera;
    const tick = () => {
      if (!A.on) return;
      const now = performance.now(), dt = now - last; last = now; const t = (now - A.t0) / 1000;
      A.frames.push(dt); recent.push([now, dt]); while (recent.length && now - recent[0][0] > 2000) recent.shift();
      if (dt > 33) { let spans = []; try { spans = b.lagTime ? b.lagTime(8) : []; } catch (e) { /* */ } A.log.push({ t: +t.toFixed(2), dt: +dt.toFixed(0), spans: spans.slice(-12) }); }
      const worst = Math.max(...recent.map((r) => r[1])), over = A.frames.filter((x) => x > 33).length;
      try { b.heal && b.heal(); } catch (e) { /* */ }
      const men = (b.mutants || []).filter((u) => u.st && u.st.alive && u.g.visible && u.kind && u.kind.fortBody);
      let awake = 0; try { const S = b.CP.sites.fort; if (S && b.JPH && b.JPH.bi) for (const P of S.props) if (P.jb && !P.dead && b.JPH.bi.IsActive(P.jb.GetID())) awake++; } catch (e) { /* */ }
      hud.textContent = `AUTOPILOT  ${t.toFixed(0)} / ${secs} s\nframe ${dt.toFixed(1)} ms   worst 2 s ${worst.toFixed(0)} ms\nframes over 33 ms: ${over}\nmen standing ${men.length}   kills ${A.kills}\njolt ${b.JPH && b.JPH.site ? 'on' : 'off'}   props awake ${awake}\n${A.acts.length ? A.acts[A.acts.length - 1] : ''}`;
      if (t > secs || !men.length && t > 8) { A.stop(); console.log('[autoplay] done', JSON.stringify(A.report())); return; }
      // the nearest man
      let u = null, ud = 1e9; for (const m of men) { const d = Math.hypot(m.g.position.x - C.position.x, m.g.position.z - C.position.z); if (d < ud) { ud = d; u = m; } }
      if (throwing) {   // carrying a prop to throw: face the man, throw from where you are
        if (u) b.lookAt(u.g.position.x, u.g.position.y + 1.2, u.g.position.z);
        if (t > throwing.at) { try { b.throwHeldS(); A.acts.push(`${t.toFixed(1)} threw the ${throwing.name}`); } catch (e) { /* */ } throwing = null; }
        requestAnimationFrame(tick); return;
      }
      if (u) {
        b.lookAt(u.g.position.x, u.g.position.y + 1.25, u.g.position.z);
        const want = ud > 2.0;
        key('KeyW', want); key('ShiftLeft', want && ud > 4);
        if (ud < 2.4) {
          if (t > nextGold && u.st.hp > 0 && !u.st.immob) { try { b.artImmobilize(u); A.acts.push(`${t.toFixed(1)} gold on a ${u.kindName}`); } catch (e) { /* */ } nextGold = t + 14; nextKick = t + 0.9; }
          else if (t > nextJump) { key('Space', true); setTimeout(() => key('Space', false), 60); setTimeout(() => { try { b.startKick(); } catch (e) { /* */ } }, 230); A.acts.push(`${t.toFixed(1)} jump kick`); nextJump = t + 6 + Math.random() * 3; nextKick = t + 1.2; }
          else if (t > nextKick) { try { if (b.startKick()) A.acts.push(`${t.toFixed(1)} kick`); } catch (e) { /* */ } nextKick = t + 1.3 + Math.random() * 0.8; }
          else if (t > nextSwing) { try { b.startDig(Math.random() < 0.3 ? 0.8 : 0.2); } catch (e) { /* */ } nextSwing = t + 0.55 + Math.random() * 0.3; }
        }
      }
      // now and then, a prop to throw: the nearest light one within 7 m, with nobody on top of you
      if (t > nextThrow && (!u || ud > 3)) {
        nextThrow = t + 15;
        try { const S = b.CP.sites.fort; const P = S && S.props.filter((q) => q.jdyn && !q.dead && q.prop).sort((x, y) => Math.hypot(x.x - C.position.x, x.z - C.position.z) - Math.hypot(y.x - C.position.x, y.z - C.position.z))[0];
          if (P && Math.hypot(P.x - C.position.x, P.z - C.position.z) < 7) { b.grabS(P.prop); throwing = { at: t + 1.1, name: P.kind.name }; A.acts.push(`${t.toFixed(1)} picked up a ${P.kind.name}`); } } catch (e) { /* */ }
      }
      requestAnimationFrame(tick);
    };
    // kills counted as they happen
    const seen = new Set(); setInterval(() => { for (const m of b.mutants || []) if (m.kind && m.kind.fortBody && m.st && !m.st.alive && !seen.has(m)) { seen.add(m); A.kills++; } }, 250);
    requestAnimationFrame(tick);
    return boot;
  };
})();
