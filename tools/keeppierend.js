/* "WALKING FROM RIGHT HERE … YOU GLITCH INTO CROUCH AND GO THROUGH THE PIER" (2026-11-29, a still at the keep's pier end among broken
 * stores, readout feet −4.57, −0.05, 11.70, look −2.79). From his feet: a fan of 13 headings (his look ± 1.2 rad), each walked, run and
 * run-with-a-jump for 3 s by the real keys (W, Shift, Space) on the game's clock: any frame the eye is held under the walk's roof (the
 * eye less than 1.5 over the feet while not crouched), the feet more than 0.3 under where they started (under the deck), or the ground
 * gone to the water. `&whole=1` the stores left whole. Prints the first bad frames of each run with the storeys there.
 *   PB_PORT=4825 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/keeppierend.js' <out> */
const Q = new URLSearchParams(location.search);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = !!Q.get('dev'); b.fallbackLook = true;
const R0 = b.ROOM_BACK.keep; R0.load(); for (let i = 0; i < 1500 && !R0.ready(); i++) { b.frame(1); await sleep(30); }
b.clearRoomFlags(); R0.place(); for (let i = 0; i < 200; i++) { b.frame(1); await sleep(20); }
for (let i = 0; i < 300 && !(b.keepStoresS().length && b.keepStoresS().every((S) => S.mesh || S.dead)); i++) { b.frame(1); await sleep(30); }
w.__clockOn();
if (!Q.get('whole')) { for (const S of b.keepStoresS()) if (!S.dead) b.smashKeepStoreS(S, 6); if (b.keepCrateS() && !b.keepCrateS().dead) b.smashKeepCrate && b.smashKeepCrate(6); for (let i = 0; i < 300; i++) w.__adv(1); }
const C = b.camera, KX = -6000, KY = 800, KZ = 6000, fx = +(Q.get('x') || -4.57), fz = +(Q.get('z') || 11.70), yaw0 = +(Q.get('yaw') || -2.79);
const eye = () => (b.playerEyeS ? b.playerEyeS() : 1.7);
const cells = (x, z) => { const c = b.keepCellAtS ? b.keepCellAtS(x, z) : null; return c ? Array.from(c).filter((v, i) => i % 3 === 0).map((v) => (+v).toFixed(2)).join('/') : 'none'; };
let nBad = 0; const out = [];
const N = +(Q.get('n') || 13), SPAN = Q.get('full') ? Math.PI * 2 : 2.4, MODES = (Q.get('modes') || 'walk,run,jump').split(',');
for (const mode of MODES) for (let k = 0; k < N; k++) {
  const yaw = yaw0 - SPAN / 2 + SPAN * k / (Q.get('full') ? N : N - 1);
  const st = b.keepStandAtS(KX + fx, KZ + fz, KY + 0.5, 2.0), f0 = st ? st.f : KY;
  b.keys.KeyW = false; b.keys.ShiftLeft = false; b.keys.Space = false;
  C.position.set(KX + fx, f0 + 1.7, KZ + fz); b.camBaseY = C.position.y; b.look(yaw, -0.2);
  for (let i = 0; i < 8; i++) { C.position.x = KX + fx; C.position.z = KZ + fz; w.__adv(1); }
  const bad = []; let lensMin = 9, feetMin = 9, far = 0, px = C.position.x, pz = C.position.z;
  for (let i = 0; i < 180; i++) {
    b.look(yaw, -0.2); b.keys.KeyW = true; b.keys.ShiftLeft = mode !== 'walk'; b.keys.Space = mode === 'jump' && (i % 40) < 2;
    if (mode === 'slide' && i === 20) w.dispatchEvent(new w.KeyboardEvent('keydown', { code: 'KeyC', key: 'c' })); if (mode === 'slide' && i === 21) w.dispatchEvent(new w.KeyboardEvent('keyup', { code: 'KeyC', key: 'c' }));
    w.__adv(1);
    const S = b.state(), feet = b.camBaseY - eye(), lens = C.position.y - feet, tag = [];
    if (!S.crouching && S.onGround && b.camBaseY - feet < 1.5) tag.push('ducked');
    if (S.crouching && mode !== 'slide') tag.push('CROUCHED');
    if (lens < 1.35 && !S.crouching) tag.push('lens ' + lens.toFixed(2));
    if (feet < f0 - 0.3) tag.push('under ' + (feet - KY).toFixed(2));
    lensMin = Math.min(lensMin, lens); feetMin = Math.min(feetMin, feet - KY);
    far = Math.max(far, Math.hypot(C.position.x - KX - fx, C.position.z - KZ - fz));
    if (tag.length && bad.length < 3) bad.push(`${i}: ${(C.position.x - KX).toFixed(2)},${(C.position.z - KZ).toFixed(2)} feet ${(feet - KY).toFixed(2)} eye ${(C.position.y - KY).toFixed(2)} ${tag.join(' ')} [${cells(C.position.x, C.position.z)}]`);
    px = C.position.x; pz = C.position.z;
  }
  b.keys.KeyW = false; b.keys.ShiftLeft = false; b.keys.Space = false;
  if (bad.length) nBad++;
  if (b.state().crouching) w.dispatchEvent(new w.KeyboardEvent('keydown', { code: 'KeyC', key: 'c' })), w.dispatchEvent(new w.KeyboardEvent('keyup', { code: 'KeyC', key: 'c' }));
  out.push(`${mode} ${yaw.toFixed(2)}: ${far.toFixed(1)} m, end ${(C.position.x - KX).toFixed(2)},${(C.position.z - KZ).toFixed(2)} | lowest lens ${lensMin.toFixed(2)} feet ${feetMin.toFixed(2)}${bad.length ? ' BAD ' + bad.join(' ; ') : ''}`);
}
for (const r of out) log(r);
log(`runs with the eye ducked or the feet under the deck: ${nBad} of ${out.length}`);
log('DONE');
