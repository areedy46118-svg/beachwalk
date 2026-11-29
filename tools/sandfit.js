/* HOW CLOSE JOLT'S SAND LIES TO THE SAND AS DRAWN (2026-11-28): a patch built at `&x,&z` (the beach at 9,-66 by default) as a height field
 * and then as the old mesh (`__jhfOff`), and on a 0.1 m grid over its middle 8 m: Jolt's surface (a ray down), the game's ground
 * (`jbsSandAt`), the drawn sand (`worldDrawnHit`) — the worst and mean differences, and where the worst is.
 *   PB_PORT=4730 PB_WAIT=300 sh tools/probe.sh 'evalFile&f=/tools/sandfit.js' <out> */
const Q = new URLSearchParams(location.search), X = +(Q.get('x') || 9), Z = +(Q.get('z') || -66);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.tp(X, 1.7, Z + 3); for (let i = 0; i < 120; i++) { b.frame(1); await sleep(16); }
const T = b.THREE, dn = new T.Vector3(0, -1, 0);
for (const mesh of [false, true]) {
  w.__jhfOff = mesh; b.jbsDropAllS(); b.jbsEnsureS(X, Z);
  let wJ = 0, wG = 0, sJ = 0, sG = 0, n = 0, at = null, atG = null, hist = {};
  for (let dz = -4; dz <= 4; dz += 0.1) for (let dx = -4; dx <= 4; dx += 0.1) {
    const x = X + dx, z = Z + dz, j = b.jbsRayS(x, z), g = b.jbsSandAtS(x, z), h = b.worldDrawnHitS(new T.Vector3(x, 30, z), dn, 60, 0.001);
    if (j === null || !h) continue; const d = h.point.y;
    const ej = j - d, eg = g - d; n++; sJ += ej; sG += eg;
    if (Math.abs(ej) > Math.abs(wJ)) { wJ = ej; at = [+x.toFixed(1), +z.toFixed(1)]; } if (Math.abs(eg) > Math.abs(wG)) { wG = eg; atG = [+x.toFixed(1), +z.toFixed(1)]; }
    const k = (Math.round(ej * 100) / 100).toFixed(2); hist[k] = (hist[k] || 0) + 1;
  }
  const top = Object.entries(hist).sort((a, c) => c[1] - a[1]).slice(0, 6).map(([k, v]) => k + ':' + v).join(' ');
  log(`${mesh ? 'THE MESH' : 'THE HEIGHT FIELD'}: ${n} points | Jolt − drawn: mean ${(sJ / n).toFixed(3)}, worst ${wJ.toFixed(3)} at ${JSON.stringify(at)} | the game's ground − drawn: mean ${(sG / n).toFixed(3)}, worst ${wG.toFixed(3)} at ${JSON.stringify(atG)} | Jolt − drawn, most common (cm): ${top}`);
}
log('DONE');
