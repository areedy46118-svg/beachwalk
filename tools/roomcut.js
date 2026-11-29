/* A ROOM'S CUT, ON THE REAL LOOP (2026-11-28, the owner: "PLAY THROUGH THE GAME AND ELIMINATE ALL LAG"). One room of `ROOM_BACK` per
 * page: loaded to ready, then the cut as the doors run it — the screen to black, the room's `place` (timed: the frame the black has to
 * hide), 1.6 s of black on the page's own rAF, the black lifted — and 5 s after with the scene showing, every frame over 33 ms and what
 * the game spent it on, standing and then walking forward.
 *   PB_PORT=4340 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/roomcut.js&room=dojo' <out> */
const Q = new URLSearchParams(location.search), RM = Q.get('room') || 'dojo';
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = true; b.fallbackLook = true;
if (Q.get('jperf')) w.__jperf = {};   // (`&jperf=1`: what Jolt's pieces cost over the page — the room's slabs, its release, the doors)
const R = b.ROOM_BACK[RM]; if (!R) { log('no room', RM); clearInterval(progTick); log('programs new after the black (ms after, name):', JSON.stringify(progT.slice(0, 30)));
log('DONE'); throw 0; }
const tl = performance.now(); R.load(); let i = 0; for (; i < 3000 && !R.ready(); i++) { b.frame(1); await sleep(30); }
log(`${RM}: ready ${R.ready()} after ${((performance.now() - tl) / 1000).toFixed(1)} s`);
for (let k = 0; k < 60; k++) { b.frame(1); await sleep(16); }
const bo = w.document.getElementById('blackout');
const frames = []; let last = w.performance.now(), on = true; const t0 = last;
const tick = () => { if (!on) return; const t = w.performance.now(); frames.push([t - t0, t - last, +bo.style.opacity || 0]); last = t; w.requestAnimationFrame(tick); };
w.requestAnimationFrame(tick);
const lag0 = (b.lagTime ? b.lagTime(0) : []).length;
bo.style.opacity = '1'; await sleep(300);
const tp = performance.now(); b.clearRoomFlags(); R.place(); const placeMs = performance.now() - tp;
await sleep(1600); const PR = Q.get('prof') ? new w.Profiler({ sampleInterval: 1, maxBufferSize: 600000 }) : null; bo.style.opacity = '0'; const tUp = w.performance.now() - t0; const prog0 = new Set((b.renderer.info.programs || []).map((q) => q.id));
const progT = []; const progTick = setInterval(() => { for (const q of b.renderer.info.programs || []) if (!prog0.has(q.id)) { prog0.add(q.id); progT.push([Math.round(w.performance.now() - t0 - tUp), q.name]); } }, 10);
await sleep(2500);
const key = (code, v) => w.dispatchEvent(new w.KeyboardEvent(v ? 'keydown' : 'keyup', { code, key: code }));
key('KeyW', true); await sleep(2500); key('KeyW', false); on = false;
if (PR) { const tr = await PR.stop(), nm = (fi) => { const f = tr.frames[fi]; return (f.name || '(anon)') + ':' + (f.line || 0); };
  const slowW = frames.filter((f) => f[0] > tUp && f[1] > 33).map((f) => [t0 + f[0] - f[1], t0 + f[0]]);
  const self = new Map(), incl = new Map(); let n = 0;
  for (const smp of tr.samples) { if (smp.stackId == null || !slowW.some(([a, c]) => smp.timestamp >= a && smp.timestamp <= c)) continue; n++;
    const k = nm(tr.stacks[smp.stackId].frameId); self.set(k, (self.get(k) || 0) + 1);
    const seen = new Set(); for (let id = smp.stackId; id != null; id = tr.stacks[id].parentId) { const kk = nm(tr.stacks[id].frameId); if (!seen.has(kk)) { seen.add(kk); incl.set(kk, (incl.get(kk) || 0) + 1); } } }
  const top = (m, k) => [...m.entries()].sort((x, y) => y[1] - x[1]).slice(0, k).map(([kk, v]) => kk + ' ' + v).join(' · ');
  log('PROF samples in slow frames', n); log('SELF', top(self, 15)); log('INCL', top(incl, 30)); }
const seen = frames.filter((f) => f[0] > tUp && f[1] > 33), hid = frames.filter((f) => f[0] <= tUp && f[1] > 33);
const after = frames.filter((f) => f[0] > tUp);
log(`${RM}: place ${placeMs.toFixed(0)} ms | under the black: slow ${hid.length}, worst ${Math.max(0, ...hid.map((f) => f[1])).toFixed(0)} ms | shown: ${after.length} frames, slow ${seen.length} ${JSON.stringify(seen.slice(0, 12).map((f) => [Math.round(f[0] - tUp), Math.round(f[1])]))}`);
log('spans >= 20 ms after the black lifts (ms after, ms, what):', JSON.stringify((b.lagTime ? b.lagTime(0) : []).slice(lag0).filter((e) => e[1] >= 20 && e[0] - t0 > tUp).map((e) => [Math.round(e[0] - t0 - tUp), e[1], e[2]]).slice(0, 20)));
if (Q.get('leave')) { const before = Object.keys(b.JROOMS()); b.clearRoomFlags(); b.tp(9, 1.7, -60); for (let i = 0; i < 660; i++) { b.frame(1); await sleep(16); } log('LEAVE: Jolt rooms before', JSON.stringify(before), 'after 10 s on the beach', JSON.stringify(Object.keys(b.JROOMS()))); }
clearInterval(progTick); log('programs new after the black (ms after, name):', JSON.stringify(progT.slice(0, 30)));
if (w.__jperf) log('JOLT over the page: ' + Object.entries(w.__jperf).sort((a, c) => c[1].max - a[1].max).slice(0, 8).map(([k, e]) => `${k} ${e.n}× worst ${e.max.toFixed(1)} ms, total ${e.ms.toFixed(1)}`).join(' | '));
log('DONE');
