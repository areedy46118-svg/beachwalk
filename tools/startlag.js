/* THE LAG AS START IS PRESSED (2026-11-28, the owner: "fix the lag when pressing start game and the cutscene starts"). At the title the
 * way a player is — waited until START stops saying it is loading — then START pressed on the real loop, and for 8 s after: every
 * frame's interval as the page's own rAF sees it, the slow ones (over 33 ms) with what the game spent them on (`bwLag`'s spans) and
 * what was in the air (long tasks, GPU program compiles).
 *   PB_PORT=4328 PB_WAIT=400 PB_Q='&title=1' sh tools/probe.sh 'evalFile&f=/tools/startlag.js' <out> */
for (let i = 0; i < 300 && !(b.TB && b.TB.ready); i++) await sleep(100);
const D = w.document, st = D.querySelector('#overlay .start');
for (let i = 0; i < 900 && st && st.classList.contains('loading'); i++) await sleep(100);
await sleep(+(new URLSearchParams(location.search).get("wait") || 0));
log('at the title: call can run', b.icCanRun ? b.icCanRun() : '?', '| boot left', JSON.stringify(b.bootLeft ? b.bootLeft() : null).slice(0, 160));
const R = b.renderer, progs0 = R.info.programs ? R.info.programs.length : 0;
const frames = []; let last = w.performance.now(), on = true;
const tick = () => { if (!on) return; const t = w.performance.now(); frames.push([t, t - last]); last = t; w.requestAnimationFrame(tick); };
w.requestAnimationFrame(tick);
const longT = []; try { new w.PerformanceObserver((l) => { for (const e of l.getEntries()) longT.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: false }); } catch (e) { log('no longtask observer'); }
const lag0 = (b.lagTime ? b.lagTime(0) : []).length, t0 = w.performance.now();
st.click(); try { b.beginGame(); } catch (e) {}
await sleep(8000); on = false;
const slow = frames.filter((f) => f[1] > 33);
log(`8 s after START: ${frames.length} frames, slow (>33 ms) ${slow.length}, worst ${Math.max(...frames.map((f) => f[1])).toFixed(0)} ms | new GPU programs ${(R.info.programs ? R.info.programs.length : 0) - progs0}`);
log('slow frames (ms after START, ms):', JSON.stringify(slow.slice(0, 20).map((f) => [Math.round(f[0] - t0), Math.round(f[1])])));
log('long tasks (ms after START, ms):', JSON.stringify(longT.map((e) => [Math.round(e[0] - t0), e[1]]).slice(0, 20)));
const spans = (b.lagTime ? b.lagTime(0) : []).slice(lag0).filter((e) => e[1] >= 8).map((e) => [Math.round(e[0] - t0), e[1], e[2]]);
log('game spans ≥ 8 ms (ms after START, ms, what):', JSON.stringify(spans.slice(0, 40)));
log('DONE');
