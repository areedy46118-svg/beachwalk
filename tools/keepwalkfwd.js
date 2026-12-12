/* FROM THE OWNER'S SPOT, WALK FORWARD (2026-11-28, a still on the keep's pier among broken boards, readout feet −9.07, −0.51, 32.51, look
 * −2.35: "FROM RIGHT HERE WALK FORWARD AND SEE HOW IT GLITCHES FIX THIS NOW"). The keep placed, the stores broken (`&whole=1` leaves them),
 * put at his feet facing his look, W held (`&run=1` with shift) for 4 s: every frame's position, feet, ground, onGround, and the jumps
 * (feet up or down > 4 cm in a frame, a sideways shove > 0.2 m, a dead stop with the key held). `&x=&z=&yaw=` another spot.
 *   PB_PORT=4390 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/keepwalkfwd.js' <out> */
const Q = new URLSearchParams(location.search);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = Q.get('dev') === '1'; b.fallbackLook = true;   // (dev off unless &dev=1: reproduce as a game)
const R0 = b.ROOM_BACK.keep; R0.load(); for (let i = 0; i < 1500 && !R0.ready(); i++) { b.frame(1); await sleep(30); }
b.clearRoomFlags(); R0.place(); for (let i = 0; i < 200; i++) { b.frame(1); await sleep(20); }
for (let i = 0; i < 300 && !(b.keepStoresS().length && b.keepStoresS().every((S) => S.mesh || S.dead)); i++) { b.frame(1); await sleep(30); }
w.__clockOn();
if (!Q.get('whole')) { for (const S of b.keepStoresS()) if (!S.dead) b.smashKeepStoreS(S, 6); if (b.keepCrateS() && !b.keepCrateS().dead) b.smashKeepCrate && b.smashKeepCrate(6); for (let i = 0; i < 300; i++) w.__adv(1); }
const C = b.camera, KX = -6000, KY = 800, KZ = 6000, fx = +(Q.get('x') || -9.07), fz = +(Q.get('z') || 32.51), yaw = +(Q.get('yaw') || -2.35);
const st = b.keepStandAtS(KX + fx, KZ + fz, KY + 0.5, 2.0);
log('the walk\'s floor at his feet', st ? (st.f - KY).toFixed(2) : 'NONE', '| his readout feet −0.51');
{ const cells = []; for (const [dx, dz] of [[0, 0], [0.5, 0.5], [1, 1], [1.5, 1.5], [2, 2], [2.5, 2.5], [3, 3]]) { const c = b.keepCellAtS ? b.keepCellAtS(KX + fx + dx, KZ + fz + dz) : null; cells.push(`+${dx}: ` + (c ? Array.from(c).map((v, i) => i % 3 === 0 ? (+v).toFixed(2) : null).filter((v) => v !== null).join('/') : 'none')); } log('storeys along the look (floor heights over KEEP_Y):', cells.join(' | ')); }
const FY = Q.get('fy') !== null ? +Q.get('fy') : -0.51;
C.position.set(KX + fx, KY + FY + 1.7, KZ + fz); b.camBaseY = C.position.y; b.look(yaw, -0.2);
for (let i = 0; i < 10; i++) { C.position.x = KX + fx; C.position.z = KZ + fz; w.__adv(1); }
const eye = () => (b.playerEyeS ? b.playerEyeS() : 1.7);
let px = C.position.x, pz = C.position.z, pf = b.camBaseY - eye(); const rows = [], bad = [];
for (let i = 0; i < 240; i++) {
  b.look(yaw, -0.2); b.keys.KeyW = true; b.keys.ShiftLeft = !!Q.get('run'); w.__adv(1);
  const f = b.camBaseY - eye(), mv = Math.hypot(C.position.x - px, C.position.z - pz), dy = f - pf;
  const S = b.state(), tag = [];
  if (Math.abs(dy) > 0.04 && S.onGround) tag.push('dy ' + dy.toFixed(2));
  if (mv > 0.2) tag.push('shove ' + mv.toFixed(2));
  if (mv < 0.003) tag.push('stop');
  { const e = eye(); if (Math.abs(e - (w.__lastEye ?? e)) > 0.02) tag.push('eye ' + e.toFixed(2)); w.__lastEye = e; }
  if (S.crouch || S.crouching) tag.push('crouch');
  if (i % 6 === 0 || tag.length) rows.push(`${i}: ${(C.position.x - KX).toFixed(2)},${(C.position.z - KZ).toFixed(2)} f ${(f - KY).toFixed(2)} y ${(C.position.y - KY).toFixed(2)} g ${S.onGround ? 1 : 0}${tag.length ? ' ' + tag.join(' ') : ''}`);
  if (tag.length) bad.push(i);
  px = C.position.x; pz = C.position.z; pf = f;
}
b.keys.KeyW = false; b.keys.ShiftLeft = false;
log('frames with a jolt', bad.length);
for (let k = 0; k < rows.length; k += 8) log(rows.slice(k, k + 8).join(' | '));
log('DONE');
