/* THE KEEP OUTSIDE THE TAVERN, PLAYED (2026-11-28, the owner: "THE TAVERNS OUTIDE KEEP IS A MESS FIX THAT ITS GLITCHY"). Put on the keep the
 * way a checkpoint puts you, then 40 s on the REAL loop (the page's own rAF, not a fixed clock) of walking by the keys: up the pier, round
 * the terrace, to the tavern's door and down again (random headings, runs, jumps). Every frame's interval, the slow ones with what the game
 * spent them on (`lagTime`), every frame the camera's height jumped more than 0.25 m (a snap), every frame it went through a drawn face. */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = true; b.fallbackLook = true;
const R0 = b.ROOM_BACK.keep; R0.load(); for (let i = 0; i < 1500 && !R0.ready(); i++) { b.frame(1); await sleep(30); }
b.clearRoomFlags(); R0.place();
const C = b.camera, T = b.THREE, key = (code, on) => w.dispatchEvent(new w.KeyboardEvent(on ? 'keydown' : 'keyup', { code, key: code }));
const lag0 = (b.lagTime ? b.lagTime(0) : []).length, t0 = w.performance.now();
const frames = [], snaps = [], thru = []; let last = t0, prev = C.position.clone(), prevY = C.position.y, on = true;
let rs = 11; const rnd = () => ((rs = (rs * 9301 + 49297) % 233280) / 233280);
let nextTurn = 0;
const tick = () => { if (!on) return; const t = w.performance.now(); frames.push([t - t0, t - last]); last = t;
  if (t - t0 > nextTurn) { nextTurn = t - t0 + 1200 + rnd() * 1800; b.look(rnd() * Math.PI * 2, -0.05); key('KeyW', true); key('ShiftLeft', rnd() < 0.5); if (rnd() < 0.3) { key('Space', true); setTimeout(() => key('Space', false), 80); } }
  const p = C.position; if (Math.abs(p.y - prevY) > 0.25) snaps.push([Math.round(t - t0), +(p.y - prevY).toFixed(2), +(p.x + 6000).toFixed(1), +(p.z - 6000).toFixed(1)]);
  const d = new T.Vector3().subVectors(p, prev), L = d.length(); if (L > 1e-3 && L < 2) { d.multiplyScalar(1 / L); if (b.worldDrawnHit(prev.clone(), d, L, 0)) thru.push([Math.round(t - t0), +(p.x + 6000).toFixed(1), +(p.z - 6000).toFixed(1)]); }
  prev.copy(p); prevY = p.y; w.requestAnimationFrame(tick); };
w.requestAnimationFrame(tick);
await sleep(40000); on = false; key('KeyW', false); key('ShiftLeft', false);
const slow = frames.filter((f) => f[1] > 33);
log(`40 s on the keep: ${frames.length} frames, slow (>33 ms) ${slow.length}, worst ${Math.max(...frames.map((f) => f[1])).toFixed(0)} ms | camera snaps >0.25 m ${snaps.length} | eye through a face ${thru.length}`);
log('slow (ms in, ms):', JSON.stringify(slow.slice(0, 20).map((f) => [Math.round(f[0]), Math.round(f[1])])));
log('spans ≥ 12 ms (ms in, ms, what):', JSON.stringify((b.lagTime ? b.lagTime(0) : []).slice(lag0).filter((e) => e[1] >= 12).map((e) => [Math.round(e[0] - t0), e[1], e[2]]).slice(0, 30)));
log('snaps (ms in, dy, keep x, z):', JSON.stringify(snaps.slice(0, 15)));
log('through (ms in, keep x, z):', JSON.stringify(thru.slice(0, 15)));
log('DONE');
