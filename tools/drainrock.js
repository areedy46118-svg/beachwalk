/* A STONE THROWN AT THE DRAIN'S BRICK FRONT (2026-11-28, the owner: "i threw a rock at this and it clipped through", `drainPropWall`).
 * From 5 m out on the beach, a stone thrown hard at: the face beside the hole, the face over it, each wing, and straight into the bore.
 * Where it ends up, in the drain's frame: through the brick (x past the face while not in the hole) is the failure; the bore throw
 * should go in.
 *   PB_PORT=4325 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/drainrock.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 600 && !b.state().introDone; i++) await sleep(100);
await sleep(800);
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true; w.__clockOn();
const C = b.camera, T = b.drainTunnelS ? b.drainTunnelS() : null;
if (!T) { log('no drain'); log('DONE'); throw 0; }
const DX = T.position.x, DZ = T.position.z;
const stone = () => (b.physPropsS() || []).filter((q) => q.mesh && q.mesh.parent && !q.dead && !q.held && !q.onImpact && !q.drift && q.radius < 0.4).sort((a, c) => a.radius - c.radius)[0];
const cases = [['face beside the hole', 2.6, 1.6], ['face over the hole', 0.0, 3.6], ['the near wing', 4.2, 1.4], ['the far wing', -5.1, 1.0], ['into the bore', 0.0, 1.16]];
let bad = 0;
for (const [nm, z, y] of cases) {
  const P = stone(); if (!P) { log('no stone'); break; }
  for (let j = 0; j < 3; j++) { C.position.set(DX - 5, 1.7, DZ + z); b.camBaseY = 1.7; w.__adv(1); }
  P.mesh.position.set(DX - 4.4, 1.6, DZ + z); P.vel.set(0, 0, 0);
  b.grabS(P); b.lookAt(DX, y, DZ + z); for (let i = 0; i < 6; i++) { C.position.set(DX - 5, 1.7, DZ + z); b.lookAt(DX, y, DZ + z); w.__adv(1); }
  b.throwHeldS();
  let maxX = -99;
  for (let i = 0; i < 90; i++) { C.position.set(DX - 5, 1.7, DZ + z); w.__adv(1); maxX = Math.max(maxX, P.mesh.position.x - DX); }
  const end = P.mesh.position, ex = end.x - DX, inHole = Math.abs(end.z - DZ) < 1.3 && end.y < 2.5;
  const through = nm !== 'into the bore' && maxX > 0.3;
  if (through) bad++;
  log(`${nm}: furthest in x ${maxX.toFixed(2)} (the face at −0.06) | ended at (${ex.toFixed(2)}, ${end.y.toFixed(2)}, ${(end.z - DZ).toFixed(2)}) | ${nm === 'into the bore' ? (maxX > 1 ? 'IN THE BORE' : 'did not go in') : through ? 'THROUGH THE BRICK' : 'stopped'}`);
  P.mesh.position.set(DX - 8, 0.3, DZ + 9); P.vel.set(0, 0, 0);
}
log('through the brick:', bad);
log('DONE');
