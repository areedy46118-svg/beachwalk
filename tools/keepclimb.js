/* ONTO THE KEEP'S BARRELS (2026-11-28, the owner on the pier: "make it so i can jump up these barrels again and they wont break here").
 * The keep loaded and placed (`ROOM_BACK.keep`), then for each of the pier's stores (`keepStoresS`): stood 1.2 m off it on the floor
 * the walk finds, facing it, W held and a jump — where the feet end up against the store's top, whether it broke. Twice: a walk-up jump
 * and a run-up one.
 *   PB_PORT=4315 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/keepclimb.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true; b.fallbackLook = true;
const R0 = b.ROOM_BACK.keep; R0.load(); for (let i = 0; i < 1500 && !R0.ready(); i++) { b.frame(1); await sleep(30); }
b.clearRoomFlags(); R0.place(); for (let i = 0; i < 200; i++) { b.frame(1); await sleep(20); }
for (let i = 0; i < 300 && !(b.keepStoresS().length && b.keepStoresS().every((S) => S.mesh || S.dead)); i++) { b.frame(1); await sleep(30); }
w.__clockOn();
const C = b.camera, T = b.THREE;
log('stores', b.keepStoresS().length, 'placed', b.keepStoresS().filter((S) => S.mesh).length);
let ok = 0, n = 0;
for (const S of b.keepStoresS()) {
  if (S.dead || !S.mesh) continue;
  const B = S.box, cx = (B.min.x + B.max.x) / 2, cz = (B.min.z + B.max.z) / 2, top = B.max.y;
  // a floor 1.2 m off, near the store's foot
  let from = null;
  for (let k = 0; k < 16 && !from; k++) { const a = k / 16 * Math.PI * 2, x = cx + Math.sin(a) * 1.25, z = cz + Math.cos(a) * 1.25, st = b.keepStandAtS(x, z, B.min.y + 0.3, 0.3); if (st && Math.abs(st.f - B.min.y) < 0.35) from = { x, z, f: st.f }; }
  if (!from) { log(S.D.id, 'no floor beside it'); continue; }
  let best = null;
  for (const run of [false, true]) for (const jAt of [4, 8, 12, 16, 20]) for (const crouch of [false, true]) {
    n++;
    for (const k of ['KeyW', 'Space', 'ShiftLeft']) b.keys[k] = false;
    C.position.set(from.x, from.f + 1.7, from.z); b.camBaseY = C.position.y; for (let i = 0; i < 10; i++) w.__adv(1);
    b.look(Math.atan2(-(cx - from.x), -(cz - from.z)), -0.1);
    let maxF = -9;
    for (let i = 0; i < 70; i++) { b.keys.KeyW = i < 34; b.keys.ShiftLeft = run; b.keys.Space = i === jAt; b.keys.KeyC = crouch && i >= jAt + 6 && i < jAt + 30; w.__adv(1); maxF = Math.max(maxF, b.camBaseY - 1.7); }
    for (const k of ['KeyW', 'Space', 'ShiftLeft', 'KeyC']) b.keys[k] = false;
    for (let i = 0; i < 20; i++) w.__adv(1);
    const feet = b.camBaseY - (b.playerEye ? b.playerEye() : 1.7), on = Math.abs(feet - top) < 0.25 && Math.hypot(C.position.x - cx, C.position.z - cz) < 0.8;
    if (on && !S.dead) { ok++; if (!best) best = `${run ? 'run' : 'walk'}, jump at ${jAt}${crouch ? ', crouched in the air' : ''}`; }
    if (S.dead) { log(S.D.id, 'BROKE'); break; }
  }
  log(`${S.D.id} (${S.D.kind}) top ${(top - B.min.y).toFixed(2)} m: ${best ? 'climbed (' + best + ')' : 'NOT CLIMBED'} | broke ${S.dead}`);
}
log(`landed on top and whole: ${ok} of ${n} tries`);
log('DONE');
