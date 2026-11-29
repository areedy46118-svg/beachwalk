/* THE SAIL TO THE KEEP, ON THE REAL LOOP (2026-11-28, `startSail`): from the dock, the crossing as a player takes it, and for 6 s after
 * every frame's interval with the screen's black at that moment — a slow frame under full black is hidden, one with the scene showing is a
 * hitch the player sees.
 *   PB_PORT=4334 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/keepsail.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = true; b.fallbackLook = true;
b.loadKeep(); for (let i = 0; i < 1500 && !b.ROOM_BACK.keep.ready(); i++) { b.frame(1); await sleep(30); }
const D = w.document, bo = D.getElementById('blackout') || D.querySelector('.blackout');
const lag0 = (b.lagTime ? b.lagTime(0) : []).length;
const frames = []; let last = w.performance.now(), on = true; const t0 = last;
const tick = () => { if (!on) return; const t = w.performance.now(); frames.push([t - t0, t - last, bo ? +w.getComputedStyle(bo).opacity : -1]); last = t; w.requestAnimationFrame(tick); };
w.requestAnimationFrame(tick);
b.startSail(1);
const tj = () => b.JROOM && b.JROOM.keep;
await sleep(6000); on = false;
const seen = frames.filter((f) => f[1] > 33 && f[2] < 0.95), hid = frames.filter((f) => f[1] > 33 && f[2] >= 0.95);
log(`sail: ${frames.length} frames | slow under black ${hid.length} (worst ${Math.max(0, ...hid.map((f) => f[1])).toFixed(0)} ms) | slow with the scene showing ${seen.length} ${JSON.stringify(seen.slice(0, 12).map((f) => [Math.round(f[0]), Math.round(f[1]), +f[2].toFixed(2)]))} | in keep ${b.state().inKeep}`);
log('spans >= 20 ms (ms in, ms, what):', JSON.stringify((b.lagTime ? b.lagTime(0) : []).slice(lag0).filter((e) => e[1] >= 20).map((e) => [Math.round(e[0] - t0), e[1], e[2]]).slice(0, 30)));
log('lift rests at', b.keepLiftS ? JSON.stringify(b.keepLiftS()) : '?');
log('DONE');
