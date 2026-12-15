/* THE WELL MAN AND THE SAND WALL'S SLOPE (2026-12-13, the owner: "the well guy jumps then clips through the sand right here and
 * dissapears this is game breaking"). You stood up the slope at the wall's foot, beside the well; he comes. Each 1/6 s: where he is,
 * his root's height against the ground under him (`groundUnder`, the toe included) and against what the beach tells the units
 * (`beachGroundAt`); the worst he is under the sand, and whether he was ever hidden. &spots=x:dz,x:dz (dz from the well)
 *   PB_PORT=4247 PB_WAIT=400 sh tools/probe.sh 'evalFile&f=/tools/wellslope.js' <out> */
const Q = new URLSearchParams(location.search);
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = false;
for (let i = 0; i < 400 && !b.state().started; i++) { b.frame(1); await sleep(30); }
const C = b.camera;
C.position.set(b.WELL_X + 6, 1.7, b.WELL_Z); b.camBaseY = 1.7;
for (let i = 0; i < 2500; i++) { b.frame(1); await sleep(15); const u = b.wellU(); if (u && u.model && u.mixer && i > 60) break; }
const U = b.wellU(); log('the well man:', !!U, U && !!U.model);
b.setWellPhase(2); b.wellReveal(true);
w.__clockOn();
// (0) beside the well, where the wall's foot is left out of the ground (`cliffToeClear`): the drawn slope there against the ground
{ const T = b.THREE; let cl = null; b.scene.traverse((o) => { if (!cl && o.isMesh && o.material && o.material.emissiveMap && o.geometry.attributes.aU) cl = o; });
  if (cl) { cl.updateMatrixWorld(true); const rc = new T.Raycaster(); const rows = [];
    for (let dz = -8; dz <= 8; dz += 2) { const cells = []; for (let x = 12.5; x < 15.9; x += 0.5) { rc.set(new T.Vector3(x, 6, b.WELL_Z + dz), new T.Vector3(0, -1, 0)); rc.far = 7; const h = rc.intersectObject(cl, false); cells.push(h.length ? (h[0].point.y - b.groundUnderS(x, b.WELL_Z + dz)).toFixed(2) : '--'); } rows.push(`dz${dz}: ${cells.join(' ')}`); }
    log('drawn slope over the ground beside the well (x 12.5..15.5 by 0.5):', rows.join(' | ')); } else log('no cliff mesh found'); }
// (1) set on a rise: does his height follow the sand at all?
{ const T = []; for (const zz of [-9, -12, 10]) { let bx = 13.2, best = null; for (let x = 12; x < 15.5; x += 0.1) { const g = b.groundUnderS(x, b.WELL_Z + zz); if (g > 0.45 && g < 0.9) { best = x; break; } } if (best !== null) T.push([best, zz]); }
  const [tx, tz] = T[0] || [14, -9];
  U.g.position.set(tx, 0, b.WELL_Z + tz); C.position.set(tx - 6, C.position.y, b.WELL_Z + tz);
  const tr = []; for (let f = 0; f < 30; f++) { w.__adv(1); if (f % 5 === 4) { const p = U.g.position; tr.push(`f${f + 1} y${p.y.toFixed(2)}/g${b.groundUnderS(p.x, p.z).toFixed(2)}/beach${b.beachGroundAtS(p.x, p.z).toFixed(2)}`); } }
  log('set on a rise at x', tx.toFixed(1), 'well', tz, ':', tr.join(' ')); }
const spots = (Q.get('spots') || '15.2:-2,15.2:3,15.2:-8,15.4:9').split(',').map((s) => s.split(':').map(Number));
for (const [sx, sdz] of spots) {
  b.setHp(4);
  // you, walked up the slope there (the walk's own clamp and ground)
  C.position.set(sx, C.position.y, b.WELL_Z + sdz);
  for (let i = 0; i < 20; i++) w.__adv(1);
  const you = C.position.clone();
  let worst = 0, worstAt = '', hid = 0, leaps = 0, wasLeap = false, sank = [], minD = 99;
  for (let f = 0; f < 60 * 12; f++) {
    if (b.state().hp < 3) b.setHp(4);
    C.position.x = you.x; C.position.z = you.z;
    b.lookAt(U.g.position.x, U.g.position.y + 1.2, U.g.position.z);
    w.__adv(1);
    if (!U.st.alive) break;
    const p = U.g.position, g = b.groundUnderS(p.x, p.z), bg = b.beachGroundAtS ? b.beachGroundAtS(p.x, p.z) : NaN;
    const under = g - p.y;   // + = his root under the sand
    if (under > worst) { worst = under; worstAt = `x ${p.x.toFixed(2)} z-well ${(p.z - b.WELL_Z).toFixed(2)} y ${p.y.toFixed(2)} ground ${g.toFixed(2)} beach ${bg.toFixed ? bg.toFixed(2) : bg} swing ${U.st.atk >= 0 ? U.st.swing : '-'}`; }
    if (!U.g.visible) hid++;
    const lp = U.st.atk >= 0 && U.st.swing === 'wLeap'; if (lp && !wasLeap) leaps++; wasLeap = lp;
    if (under > 0.25 && sank.length < 6 && f % 10 === 0) sank.push(`${(f / 60).toFixed(1)}s x${p.x.toFixed(1)} y${p.y.toFixed(2)} g${g.toFixed(2)}`);
    minD = Math.min(minD, Math.hypot(p.x - you.x, p.z - you.z));
  }
  log(`you at x ${you.x.toFixed(2)} y ${you.y.toFixed(2)} (well +${sdz}) | his worst under the sand ${worst.toFixed(2)} m at ${worstAt} | hidden frames ${hid} | leaps ${leaps} | nearest ${minD.toFixed(2)} | ${sank.join(' ; ')}`);
  // back off him for the next
  U.g.position.set(b.WELL_X + 2.5, U.g.position.y, b.WELL_Z + 2);
}
// (3) his leaps UP onto the slope: you up it, him put 5 m below you toward the sea whenever he is free, 20 s; &off=1 without the fix
{ w.__wellGroundOff = !!Q.get('off');
  const zz = +(Q.get('lz') || -1); C.position.set(16, C.position.y, b.WELL_Z + zz); for (let i = 0; i < 20; i++) w.__adv(1); const you = C.position.clone();
  let leaps = 0, was = false, worst = 0, worstAt = '', land = [];
  for (let f = 0; f < 60 * 20; f++) {
    if (b.state().hp < 3) b.setHp(4);
    if (f % 180 === 0 && U.st.atk < 0) { U.g.position.set(you.x - 5, U.g.position.y, you.z + 0.5); }
    C.position.x = you.x; C.position.z = you.z; b.lookAt(U.g.position.x, U.g.position.y + 1.2, U.g.position.z);
    w.__adv(1); if (!U.st.alive) break;
    const p = U.g.position, g = b.groundUnderS(p.x, p.z), lp = U.st.atk >= 0 && /Leap|Pounce/.test(U.st.swing);
    if (lp && !was) leaps++;
    if (!lp && was) land.push(`x${p.x.toFixed(1)} y${p.y.toFixed(2)} g${g.toFixed(2)}`);
    was = lp;
    if (g - p.y > worst) { worst = g - p.y; worstAt = `x ${p.x.toFixed(2)} y ${p.y.toFixed(2)} ground ${g.toFixed(2)} ${U.st.atk >= 0 ? U.st.swing : '-'}`; }
  }
  log('LEAPS UP THE SLOPE', Q.get('off') ? '(fix OFF)' : '(fix on)', '| you feet', (you.y - 1.7).toFixed(2), 'at x', you.x.toFixed(2), '| leaps', leaps, '| worst under the sand', worst.toFixed(2), 'at', worstAt, '| after each leap:', land.slice(0, 6).join(' ; ')); }
log('DONE');
