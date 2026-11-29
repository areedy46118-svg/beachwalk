/* THE DOOR INTO THE TAVERN, ON THE REAL LOOP (2026-11-28; the owner: "WALLING INTO THE TAVERN GIVES ME A BLACK SCREEN"). On the keep as a
 * sail leaves you, at the hall's door: `startTavern(1)` and 6 s after — how long the black held, every frame over 33 ms with the scene
 * showing, and where you are at the end; then the door back out (`startTavern(-1)`), the same.
 *   PB_PORT=4341 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/tavcut.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = true; b.fallbackLook = true;
const R0 = b.ROOM_BACK.keep; R0.load(); for (let i = 0; i < 1500 && !R0.ready(); i++) { b.frame(1); await sleep(30); }
b.clearRoomFlags(); R0.place(); for (let i = 0; i < 120; i++) { b.frame(1); await sleep(16); }
const bo = w.document.getElementById('blackout');
const cut = async (dir, tag) => {
  const frames = []; let last = w.performance.now(), on = true; const t0 = last;
  const tick = () => { if (!on) return; const t = w.performance.now(); frames.push([t - t0, t - last, +bo.style.opacity || 0]); last = t; w.requestAnimationFrame(tick); };
  w.requestAnimationFrame(tick);
  const lag0 = (b.lagTime ? b.lagTime(0) : []).length; const PR = new w.Profiler({ sampleInterval: 1, maxBufferSize: 600000 });
  b.startTavern(dir); await sleep(7000); on = false;
  const tr = await PR.stop(), nm = (fi) => { const f = tr.frames[fi]; return (f.name || '(anon)') + ':' + (f.line || 0); };
  const slowW = frames.filter((f) => f[1] > 200).map((f) => [t0 + f[0] - f[1], t0 + f[0]]);
  const incl = new Map(), self = new Map(); for (const smp of tr.samples) { if (smp.stackId == null || !slowW.some(([a, c]) => smp.timestamp >= a && smp.timestamp <= c)) continue;
    const k0 = nm(tr.stacks[smp.stackId].frameId); self.set(k0, (self.get(k0) || 0) + 1);
    const seen = new Set(); for (let id = smp.stackId; id != null; id = tr.stacks[id].parentId) { const kk = nm(tr.stacks[id].frameId); if (!seen.has(kk)) { seen.add(kk); incl.set(kk, (incl.get(kk) || 0) + 1); } } }
  const top = (m, k) => [...m.entries()].sort((x, y) => y[1] - x[1]).slice(0, k).map(([kk, v]) => kk + ' ' + v).join(' · ');
  log(tag, 'frames over 200 ms', JSON.stringify(frames.filter((f) => f[1] > 200).map((f) => [Math.round(f[0]), Math.round(f[1])])), '| SELF', top(self, 12)); log(tag, 'INCL', top(incl, 30));
  const black = frames.filter((f) => f[2] > 0.95), lift = frames.find((f, i) => i > 5 && f[2] < 0.05 && frames.slice(0, i).some((g) => g[2] > 0.95));
  const tUp = lift ? lift[0] : 9e9, seen = frames.filter((f) => f[0] > tUp && f[1] > 33), hid = frames.filter((f) => f[2] > 0.5 && f[1] > 33);
  log(`${tag}: black held ${black.length ? ((black[black.length - 1][0] - black[0][0]) / 1000).toFixed(2) : 0} s, lifted at ${(tUp / 1000).toFixed(2)} s | slow under black ${hid.length} (worst ${Math.max(0, ...hid.map((f) => f[1])).toFixed(0)} ms) | slow shown ${seen.length} ${JSON.stringify(seen.slice(0, 10).map((f) => [Math.round(f[0] - tUp), Math.round(f[1])]))} | in tavern ${b.inTavernS ? b.inTavernS() : '?'} | at ${(b.camera.position.x - b.TAV_X).toFixed(1)}, ${(b.camera.position.z - b.TAV_Z).toFixed(1)} from the hall`);
};
await cut(1, 'IN');
for (let i = 0; i < 60; i++) { b.frame(1); await sleep(16); }
await cut(-1, 'OUT');
log('errors', JSON.stringify((w.__errs || []).slice(0, 5)));
log('DONE');
