/* THE OWNER'S THREE STILLS IN THE TAVERN, OLD WALK AGAINST JOLT (2026-11-28: the ledge "i use to crouch jump this make it possible again",
 * the bore at the back of the gallery "why is this closed off i need the loot?"). Each from the spot his HUD read (the tavern's frame:
 * x, feet over the flags, z), by the real keys, `__jcharOff` true then false:
 *   LEDGE  — W, a jump, the crouch held in the air, toward +x: the highest floor the feet reach, and where;
 *   BORE   — W toward −z for 3 s: how far down the bore you get.
 *   PB_PORT=4313 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/tavlips.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
w.eval(await (await fetch('/tools/tavdrink.js?' + Date.now())).text()); log('tav setup', JSON.stringify(await w.__tavSetup()));
b.settings.devMode = true; b.fallbackLook = true;
for (let i = 0; i < 600 && !(b.JROOM.tav && b.JROOM.tav.ready); i++) { b.frame(1); await sleep(30); }
log('jolt tav', !!(b.JROOM.tav && b.JROOM.tav.ready));
w.__clockOn();
const C = b.camera, TX = -6000, TY = 800 + 7.52, TZ = 12000;
const put = (x, fy, z) => { const eye = b.playerEye ? b.playerEye() : 1.7; for (let j = 0; j < 3; j++) { C.position.set(TX + x, TY + fy + 1.7, TZ + z); b.camBaseY = C.position.y; for (let i = 0; i < 12; i++) w.__adv(1); } };
const local = () => [C.position.x - TX, b.camBaseY - (b.playerEye ? b.playerEye() : 1.7) - TY, C.position.z - TZ];
const keysOff = () => { for (const k of ['KeyW', 'Space', 'KeyC', 'ShiftLeft']) b.keys[k] = false; };
w.__jOld = { n: 0 };
for (const mode of ['old', 'jolt']) {
  w.__jcharOff = mode === 'old'; w.__jOld.n = 0;
  // LEDGE: several tries, the jump at different run-ups
  let best = -9, bestAt = null;
  for (const run of [0, 6, 14]) for (const cAt of [4, 8, 12]) {
    keysOff(); put(0.71, 4.70, -6.93); b.look(-Math.PI / 2, 0); const f0 = local()[1];
    for (let i = 0; i < 90; i++) { b.keys.KeyW = true; b.keys.Space = i === run; b.keys.KeyC = i >= run + cAt && i < run + 40; w.__adv(1); const L = local(); if (b.state().onGround && L[1] > best) { best = L[1]; bestAt = L.map((v) => +v.toFixed(2)); } }
    keysOff(); for (let i = 0; i < 10; i++) w.__adv(1);
  }
  log(`${mode.toUpperCase()} LEDGE: the feet's highest floor ${best.toFixed(2)} (from 4.70) at ${JSON.stringify(bestAt)}`);
  // BORE
  { keysOff(); put(-12.66, 7.92, -11.79); const s0 = local(); let zmin = s0[2], still = 0;
    for (let i = 0; i < 180; i++) { const z0 = C.position.z; b.look(0, -0.05); b.keys.KeyW = true; w.__adv(1); const L = local(); zmin = Math.min(zmin, L[2]); if (Math.abs(C.position.z - z0) < 0.003) still++; }
    keysOff(); log(`${mode.toUpperCase()} BORE: from ${JSON.stringify(s0.map((v) => +v.toFixed(2)))} down to z ${zmin.toFixed(2)} (asked toward −22), standing still ${still} of 180 frames, ended ${JSON.stringify(local().map((v) => +v.toFixed(2)))}`); }
  log(`  old walk's move taken ${w.__jOld.n} times`);
}
log('DONE');
