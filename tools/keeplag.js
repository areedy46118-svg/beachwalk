/* LAG ON THE KEEP'S PIER WHERE ITS STORES WERE (2026-11-28, the owner: "there is serious lag where the old crate and barrels colliders are
 * like im falling through the floor"). The keep placed; first a walk across the stores' end of the pier with them standing, then each
 * broken (timed: `smashKeepStore`, the walls rebuilt), then the same walk through the boards. Per walk: frame times (median, worst), frames
 * over 33 ms, and the feet: every frame they dropped more than 5 cm on the ground (a fall through and a catch), the lowest they went.
 *   PB_PORT=4316 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/keeplag.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true; b.fallbackLook = true;
const R0 = b.ROOM_BACK.keep; R0.load(); for (let i = 0; i < 1500 && !R0.ready(); i++) { b.frame(1); await sleep(30); }
b.clearRoomFlags(); R0.place(); for (let i = 0; i < 200; i++) { b.frame(1); await sleep(20); }
for (let i = 0; i < 300 && !(b.keepStoresS().length && b.keepStoresS().every((S) => S.mesh || S.dead)); i++) { b.frame(1); await sleep(30); }
w.__clockOn();
const C = b.camera, KX = -6000, KZ = 6000, KY = 800;
const lines = [[[-9.0, 33.9], [-1.5, 32.0]], [[-1.5, 32.0], [-9.0, 33.9]], [[-8.0, 30.5], [-1.0, 34.5]], [[-6.5, 21.0], [1.0, 13.0]], [[1.0, 13.0], [-6.5, 21.0]]];
const walk = (tag) => {
  const ms = [], drops = []; let low = 9;
  for (const [a, c] of lines) for (const run of [false, true]) {
    const st = b.keepStandAtS(KX + a[0], KZ + a[1], KY + 1.0, 0.4); if (!st) { log(tag, 'no floor at', a); continue; }
    C.position.set(KX + a[0], st.f + 1.7, KZ + a[1]); b.camBaseY = C.position.y; for (let i = 0; i < 8; i++) w.__adv(1);
    let prevF = b.camBaseY - 1.7;
    for (let i = 0; i < 150; i++) {
      b.look(Math.atan2(-(KX + c[0] - C.position.x), -(KZ + c[1] - C.position.z)), -0.1);
      b.keys.KeyW = Math.hypot(KX + c[0] - C.position.x, KZ + c[1] - C.position.z) > 0.4; b.keys.ShiftLeft = run;
      const t0 = performance.now(); w.__adv(1); ms.push(performance.now() - t0);
      const f = b.camBaseY - 1.7; if (b.state().onGround && prevF - f > 0.05) drops.push([+(C.position.x - KX).toFixed(1), +(C.position.z - KZ).toFixed(1), +(prevF - f).toFixed(2)]); low = Math.min(low, f - KY); prevF = f;
    }
    b.keys.KeyW = false; b.keys.ShiftLeft = false;
  }
  ms.sort((x, y) => x - y);
  log(`${tag}: frames ${ms.length}, median ${ms[ms.length >> 1].toFixed(1)} ms, worst ${ms[ms.length - 1].toFixed(0)} ms, over 33 ms ${ms.filter((x) => x > 33).length} | feet dropped > 5 cm on the ground ${drops.length} times ${JSON.stringify(drops.slice(0, 10))} | lowest feet ${low.toFixed(2)}`);
};
walk('STANDING');
const t0 = performance.now(); const each = [];
for (const S of b.keepStoresS()) { if (S.dead) continue; const t = performance.now(); b.smashKeepStoreS(S, 9); each.push(+(performance.now() - t).toFixed(0)); }
log(`BROKEN: all, ${(performance.now() - t0).toFixed(0)} ms, each ${JSON.stringify(each)} | boards ${b.shBoardsS ? b.shBoardsS.length : '?'}`);
for (let i = 0; i < 180; i++) w.__adv(1);
walk('THROUGH THE BOARDS');
log('DONE');
