/* THE WRECK'S DOORS, WALKED (2026-11-28, the owner: "i cant walk through shipwreck door … some little lips are catching me"). Her Jolt
 * mesh waited for (`JPH.ship`, the eye's guard), then by the real keys, walking and running, straight through and on a slant:
 *   QUARTERS — the hold to the crew space through the barricaded door, after the barricade is smashed (`&keep=1`: left standing), and back;
 *   HOUSE    — up the three steps and in at the wheelhouse door, and back out.
 * Per pass: how far it got of the way, frames it stood still pressing, and where it stopped.
 *   PB_PORT=4312 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/wreckdoor.js' <out> */
const Q = new URLSearchParams(location.search);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 600 && !b.state().introDone; i++) await sleep(100);
await sleep(1500);
b.settings.devMode = true; b.fallbackLook = true;
const S = b.shipwreck, n = S.userData.nav, ox = S.position.x, oz = S.position.z, p = b.camera.position;
S.visible = true; S.updateMatrixWorld(true);
for (let i = 0; i < 400 && !(b.JPH && b.JPH.ship); i++) { b.frame(1); await sleep(30); }
log('jolt ship', !!(b.JPH && b.JPH.ship), 'cut', b.JPH && b.JPH.shipCut, 'stores', (b.physPropsS() || []).length);
if (!Q.get('keep')) { const bar = S.userData.barricade, P = bar && b.physPropsS().find((q) => q.mesh === bar.group); if (P) { P.onImpact(20); log('barricade smashed'); } else log('no barricade prop'); }
for (let i = 0; i < 60; i++) b.step(1 / 60);
const pass = (name, feet0, a, c, run) => {
  b.keys.KeyW = false; b.keys.ShiftLeft = false;
  b.tp(ox, 1.7, oz + 25); b.step(1 / 60);
  for (let j = 0; j < 2; j++) { b.tp(a[0] + ox, feet0 + 1.7, a[1] + oz); b.groundY = feet0; for (let i = 0; i < (j ? 6 : 24); i++) b.step(1 / 60); }
  const dx = c[0] - a[0], dz = c[1] - a[1], L = Math.hypot(dx, dz);
  b.look(Math.atan2(-dx, -dz), -0.05);
  let stuck = 0, best = 0, at = '';
  for (let i = 0; i < 240; i++) {
    const x0 = p.x, z0 = p.z;
    b.keys.KeyW = true; b.keys.ShiftLeft = run; b.heal && b.heal(); b.step(1 / 60);
    b.look(Math.atan2(-(c[0] + ox - p.x), -(c[1] + oz - p.z)), -0.05);
    const prog = ((p.x - ox - a[0]) * dx + (p.z - oz - a[1]) * dz) / L;
    if (prog > best + 0.005) best = prog;
    if (Math.hypot(p.x - x0, p.z - z0) < 0.004) { stuck++; if (!at) at = `(${(p.x - ox).toFixed(2)}, feet ${(p.y - 1.7).toFixed(2)}, ${(p.z - oz).toFixed(2)})`; }
    if (prog >= L - 0.05) break;
  }
  b.keys.KeyW = false; b.keys.ShiftLeft = false;
  const ok = best >= L - 0.1;
  log(`${ok ? 'THROUGH' : 'STOPPED'} ${name}${run ? ' running' : ''}: ${best.toFixed(2)} of ${L.toFixed(2)} m, still ${stuck} frames${at ? ' first at ' + at : ''}`);
  return ok;
};
let fails = 0;
for (const run of [false, true]) {
  for (const dz of [0, 0.35, -0.35]) {
    if (!pass(`quarters in (z ${dz})`, n.HOLD_Y, [1.6, dz], [4.6, dz * 0.5], run)) fails++;
    if (!pass(`quarters out (z ${dz})`, n.HOLD_Y, [4.6, dz * 0.5], [1.6, dz], run)) fails++;
  }
  for (const dx of [0, 0.3, -0.3]) {
    if (!pass(`house in (x ${dx})`, n.DECK_Y, [5.4 + dx, 3.6], [5.4, 1.2], run)) fails++;
    if (!pass(`house out (x ${dx})`, n.DECK_Y + n.BR_STEP, [5.4, 1.2], [5.4 + dx, 3.6], run)) fails++;
  }
}
log('FAILS', fails);
log('DONE');
