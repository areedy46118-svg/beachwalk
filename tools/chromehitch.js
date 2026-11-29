/* WHAT A SLOW FRAME IS DOING, IN REAL CHROME (2026-11-28, "fix them": the start's and the beach run's hitches, seen only in a real tab).
 * Loaded by the Claude in Chrome extension into a visible tab: `__chArm()` before the moment, `__chRead()` after. Three witnesses:
 * Chrome's long-animation-frame entries (which script, which function, how much was script against style/layout/render), the game's
 * own `bwSpan` log (`__bw.lag()`: a named block over 16 ms), and three's program count (a shader compiled in the frame). Not the game. */
(function () {
  const L = { loaf: [], progs: [], t0: 0 };
  let obs = null;
  window.__chArm = () => {
    L.loaf = []; L.progs = []; L.t0 = performance.now();
    try { const B = window.__bw; if (B && B.lag && B.lag().length !== undefined) B.lag().length = 0; } catch (e) {}
    if (!obs) { try { obs = new PerformanceObserver((list) => { for (const e of list.getEntries()) if (e.duration > 33) L.loaf.push(e); }); obs.observe({ type: 'long-animation-frame', buffered: false }); } catch (e) { L.noLoaf = String(e); } }
    let last = -1; const B = window.__bw;
    const tick = () => { if (!L.t0) return; const n = (B.renderer.info.programs || []).length; if (last >= 0 && n !== last) L.progs.push([Math.round(performance.now() - L.t0), n - last]); last = n; requestAnimationFrame(tick); }; requestAnimationFrame(tick);
    return 'armed';
  };
  window.__chRead = () => {
    const t0 = L.t0; L.t0 = 0;
    const rows = L.loaf.filter((e) => e.startTime >= t0).sort((a, c) => c.duration - a.duration).slice(0, 12).map((e) => {
      const sc = (e.scripts || []).slice().sort((a, c) => c.duration - a.duration).slice(0, 3).map((s) => `${(s.sourceFunctionName || s.invoker || '?').slice(0, 40)}@${(s.sourceURL || '').split('/').pop().split('?')[0]}:${s.sourceCharPosition >= 0 ? s.sourceCharPosition : ''} ${s.duration.toFixed(0)}ms`);
      const render = e.renderStart ? e.startTime + e.duration - e.renderStart : 0, style = e.styleAndLayoutStart ? e.startTime + e.duration - e.styleAndLayoutStart : 0;
      return `${Math.round(e.startTime - t0)}ms: ${e.duration.toFixed(0)} ms (blocking ${e.blockingDuration.toFixed(0)}, render+after ${render.toFixed(0)}, style/layout+after ${style.toFixed(0)}) ← ${sc.join(' | ') || 'no script'}`; });
    let lag = []; try { lag = (window.__bw.lag() || []).filter((r) => r[0] >= t0).sort((a, c) => c[1] - a[1]).slice(0, 15).map((r) => `${Math.round(r[0] - t0)}ms ${r[1]}ms ${r[2]}`); } catch (e) { lag = ['lag(): ' + e.message]; }
    return { slowFrames: rows, spans: lag, newPrograms: L.progs.slice(0, 30), noLoaf: L.noLoaf };
  };
})();
