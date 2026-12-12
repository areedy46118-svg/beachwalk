/* THE BEACH PLAYED AS A GAME, AND NOTED (2026-12-09, the owner: "play the game and note anything"). A fresh game, dev mode OFF, the
 * intro let through, then W held down the beach the way a player walks it — steering to stay on the sand (`&x`, 4 m), sprinting
 * (`&run=1`, default on) — on the game's own update, a whole frame every few steps; every cutscene let play out (the walk resumes
 * when `__frozenWhy` is empty), dialogs closed, your health topped up (a player who loses a fight is not the note). Logged: every
 * console error and warning (deduplicated), every cutscene/freeze with where and how long, every spot you stop making headway (and
 * what is in front of you), the worst frames, and a still from your eye every `&every` metres (75) and at each cutscene's start.
 * To `&z1` (the second merchant, by the castle).
 *   PB_PORT=4250 PB_WAIT=900 PB_Q='&f=/tools/playwalk.js' sh tools/probe.sh evalFile <out> */
const Q = new URLSearchParams(location.search), EVERY = +(Q.get('every') || 75), X0 = +(Q.get('x') || 4), RUN = Q.get('run') !== '0';
const errs = new Map(), note = (k) => errs.set(k, (errs.get(k) || 0) + 1);
const oe = w.console.error.bind(w.console), ow = w.console.warn.bind(w.console);
w.console.error = (...a) => { note('ERROR ' + a.map(String).join(' ').slice(0, 160)); oe(...a); };
w.console.warn = (...a) => { note('warn ' + a.map(String).join(' ').slice(0, 160)); ow(...a); };
w.addEventListener('error', (e) => note('UNCAUGHT ' + e.message));
w.addEventListener('unhandledrejection', (e) => note('REJECTED ' + String(e.reason).slice(0, 160)));
b.settings.devMode = false; b.fallbackLook = true;
const T0 = performance.now();
for (let i = 0; i < 400 && !b.state().started; i++) { b.frame(1); await sleep(30); }
log('started after', ((performance.now() - T0) / 1000).toFixed(1), 's');
// the intro as it plays: stills at a few moments, then let through
let it = 0; for (; it < 60 * 40 && !b.state().introDone; it++) { b.frame(1); if (it === 90 || it === 400) shot('intro_' + it, 480, 1); if (it % 10 === 0) await sleep(5); }
log('intro', b.state().introDone ? 'done after ' + (it / 60).toFixed(1) + ' s of frames' : 'NOT done after 40 s — let through');
if (!b.state().introDone) { b.introDone = true; for (let i = 0; i < 60; i++) b.frame(1); }
const C = b.camera, z1 = Q.get('z1') ? +Q.get('z1') : b.TRADER2_Z + 6;
log('spawn at', C.position.x.toFixed(1), C.position.z.toFixed(1), '| walking to z', z1.toFixed(0));
const st = () => b.state();
let nextShot = C.position.z - 5, lastZ = C.position.z, stuckT = 0, frames = 0, gameT = 0, cuts = [], cur = null, worst = [], stucks = [];
const yawTo = (x, z) => Math.atan2(-(x - C.position.x), -(z - C.position.z));
let side = 0, here = 0; const hops = [];
for (let step = 0; step < 60 * 60 * 20 && C.position.z > z1; step++) {
  const why = w.__frozenWhy ? w.__frozenWhy() : [];
  if (st().dialogOpen) { try { b.endDialog(); } catch (e) { /* */ } }
  if (st().noteOpen || st().inspecting) { try { b.closeInspect && b.closeInspect(); } catch (e) { /* */ } }
  if (why.length) {
    if (!cur) { cur = { why: why.join('+'), z: C.position.z, x: C.position.x, t: gameT, f: 0 }; shot('cut_' + cuts.length + '_' + why[0].replace(/\W+/g, ''), 480, 1); }
    cur.f++;
    b.keys.KeyW = false; b.keys.ShiftLeft = false;
    if (cur.f === 150) shot('cut_' + cuts.length + '_mid', 480, 1);
    if (cur.f > 60 * 90) { log('FROZEN over 90 s at z', C.position.z.toFixed(1), JSON.stringify(why)); break; }
  } else if (cur) { cur.dur = (cur.f / 60).toFixed(1); cuts.push(cur); log(`cutscene/freeze [${cur.why}] at z ${cur.z.toFixed(0)} x ${cur.x.toFixed(1)}: ${cur.dur} s`); cur = null; }
  if (!why.length) {
    // steer: down the beach, kept near X0 (and round a thing in the way: a side-step after 2 s without headway)
    const tx = X0 + side * 3.5, yaw = yawTo(tx, C.position.z - 8);
    b.look(yaw, -0.05); b.keys.KeyW = true; b.keys.ShiftLeft = RUN && st().stamina > 0.25;
  }
  const s0 = performance.now();
  if (step % 3 === 0) b.frame(1); else b.step(1 / 60);
  const ms = performance.now() - s0; if (step % 3 === 0) { worst.push([ms, C.position.z]); if (worst.length > 400) { worst.sort((a, c) => c[0] - a[0]); worst.length = 40; } }
  gameT += 1 / 60;
  if (b.state().hp !== undefined && b.state().hp < 3) b.heal();
  if (!why.length) {
    if (lastZ - C.position.z > 0.5) { if (lastZ - C.position.z > 6) here = 0; lastZ = C.position.z; stuckT = 0; if (side && Math.random() < 0.01) side = 0; }
    else if ((stuckT += 1 / 60) > 2) {
      stucks.push(`z ${C.position.z.toFixed(1)} x ${C.position.x.toFixed(1)} (in combat ${st().combat})`); shot('stuck_' + stucks.length, 480, 1);
      side = side === 0 ? -1 : side === -1 ? 1 : side === 1 ? 2 : side === 2 ? -2 : 0; stuckT = 0; lastZ = C.position.z;
      // (blocked for good — a gate a player opens by playing it, the wreck: noted, and 15 m on as if it were done)
      // (in a room a bot cannot solve — the catacombs: the key, the hunter — out the way the game lets you out, and noted)
      if (C.position.z > 3000 && ++here > 3) { log(`in a room at z ${C.position.z.toFixed(0)}: let out (${b.state().inCat !== undefined ? 'catacombs' : 'room'})`); hops.push('room'); try { b.startCatExit(); } catch (e) { b.placeOutsideCatDoor(); } here = 0; side = 0; stuckT = 0; continue; }
      if (C.position.z < 3000 && ++here > 5) { const z0 = C.position.z; hops.push(z0.toFixed(0)); let z = z0 - 15; C.position.set(X0, C.position.y, z); b.camBaseY = C.position.y; b.frame(2); here = 0; side = 0; lastZ = C.position.z; log(`BLOCKED at z ${z0.toFixed(1)}: hopped to ${C.position.z.toFixed(1)}`); }
      if (stucks.length > 160) { log('stuck too often: giving up at z', C.position.z.toFixed(1)); break; }
    }
  }
  if (C.position.z < nextShot && !why.length) { b.frame(1); shot('walk_z' + Math.round(-C.position.z), 480, 1); nextShot -= EVERY; }
  if (step % 120 === 0) await sleep(3);
}
b.keys.KeyW = false; b.keys.ShiftLeft = false;
if (cur) { cuts.push(cur); log('still in a cutscene/freeze at the end:', cur.why); }
log(`reached z ${C.position.z.toFixed(1)} (x ${C.position.x.toFixed(1)}) after ${gameT.toFixed(0)} s of game time | hp ${st().hp}`);
log('cutscenes/freezes:', cuts.length, cuts.map((c) => `${c.why}@z${c.z.toFixed(0)} ${c.dur}s`).join(' | '));
log('hopped past (blocked):', hops.join(', ') || 'none');
log('stuck spots:', stucks.length, stucks.slice(0, 20).join(' | '));
worst.sort((a, c) => c[0] - a[0]); log('slowest whole frames (ms @ z):', worst.slice(0, 12).map(([m, z]) => m.toFixed(0) + '@' + z.toFixed(0)).join(' '));
log('console, by count:'); for (const [k, n] of [...errs].sort((a, c) => c[1] - a[1]).slice(0, 40)) log(`  x${n} ${k}`);
