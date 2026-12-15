/* THE CATACOMBS' ROOF OVER AN AIR-KICK CHAIN (2026-12-13, the owner: "when kicking up high in the catacombs you spawn and glitch back
 * down to the ground just make a ceiling collider you hit"). Spots all over the walk; at each the four-kick chain's lift (`KICK_POGO`
 * every 0.3 s, as a landed air kick throws you) and three seconds of the game's own frames: the highest the eye got over the roof at
 * that spot, and any frame the eye moved more than 1.2 m (a snap back to the ground).
 *   PB_PORT=4247 PB_WAIT=300 sh tools/probe.sh 'evalFile&f=/tools/catceil.js' <out> */
b.settings.devMode = true;
b.devTeleportShop(); for (let i = 0; i < 5; i++) b.frame(1);
const t0 = performance.now(); b.startCaveIn();
while (performance.now() - t0 < 30000 && !(b.CAT_SITE.walls && b.catWalk)) { b.frame(1); await sleep(25); }
for (let n = 0; b.frozen() && n < 1500; n++) { b.frame(1); if (n % 30 === 0) await sleep(5); }
const S = b.CAT_SITE, W = S.walk;
log('in the catacombs', !!(S.walls && b.catWalk), 'walk', !!W, 'cell', W && W.cell, 'grid', W && W.gw + 'x' + W.gh, 'cells', S.cells && S.cells.size);
// spots: every 6th walkable cell
const spots = [];
for (let gz = 0; gz < W.gh; gz += 3) for (let gx = 0; gx < W.gw; gx += 3) {
  const fl = S.cells.get(gz * W.gw + gx); if (!fl) continue;
  const x = S.X + W.x0 + (gx + 0.5) * W.cell, z = S.Z + W.z0 + (gz + 0.5) * W.cell;
  for (let k = 0; k < fl.length; k += 3) spots.push({ x, z, f: S.Y + fl[k], c: S.Y + fl[k + 2] });
}
log('spots', spots.length);
const roofed = spots.filter((q) => q.c - q.f > 1.9), pick = roofed.filter((_, i) => i % Math.max(1, Math.floor(roofed.length / 160)) === 0);
let over = 0, snaps = 0, noRoof = 0, drawnOnly = 0, lowSkip = 0; const bad = [];
if (w.__ccTrace) {   // one spot, frame by frame
  const sp = roofed.find((q) => Math.abs(q.x - S.X + 7.1) < 0.4 && Math.abs(q.z - S.Z + 47.6) < 0.4) || pick[1];
  b.camera.position.set(sp.x, sp.f + 1.7, sp.z); b.jumpS(null, sp.f + 1.7); b.frame(2); b.camera.position.set(sp.x, sp.f + 1.7, sp.z); b.jumpS(null, sp.f + 1.7); b.frame(1);
  log('trace at', (sp.x - S.X).toFixed(1), (sp.z - S.Z).toFixed(1), 'floor', sp.f.toFixed(2), 'roof', sp.c.toFixed(2), 'state', JSON.stringify(b.jumpS()));
  const rows = [];
  for (let fr = 0; fr < 90; fr++) {
    if (fr % 18 === 0 && fr < 72) b.jumpS(b.KICK_POGO);
    b.camera.position.x = sp.x; b.camera.position.z = sp.z; b.frame(1);
    const J = b.jumpS(), r = b.catFloorS(sp.x, sp.z, J.groundY, 0.5);
    if (fr % 3 === 0) rows.push([fr, (b.camera.position.y - sp.f).toFixed(2), (J.base - sp.f).toFixed(2), J.vy.toFixed(1), (J.groundY - sp.f).toFixed(2), r ? (r.c - sp.f).toFixed(2) : 'null', J.inCat ? 1 : 0, J.catWalk ? 1 : 0, J.onGround ? 1 : 0].join(' '));
  }
  log('fr eye base vy ground roofAtGround inCat walk onGround (all over the floor)');
  for (let i = 0; i < rows.length; i += 6) log(rows.slice(i, i + 6).join(' | '));
  return;
}
for (const sp of pick) {
  const eye = 1.7;
  b.camera.position.set(sp.x, sp.f + eye, sp.z); b.jumpS(null, sp.f + eye); b.frame(2); b.camera.position.set(sp.x, sp.f + eye, sp.z); b.jumpS(null, sp.f + eye); b.frame(1);
  const caught0 = w.__catCaught || 0;
  const st0 = b.catFloorS(sp.x, sp.z, sp.f, 0.5), gr = st0 && st0.c < S.Y + 90 ? st0.c : null, dr = b.catDrawnRoofS(sp.x, sp.z, sp.f + 1.45, sp.f + 40);
  const roof = gr === null ? dr : dr === null ? gr : Math.min(gr, dr); if (roof === null) noRoof++; if (gr === null && dr !== null) drawnOnly++;
  if (roof !== null && roof - sp.f < 1.9) { lowSkip++; continue; }
  if (roof === null && w.__ccRay !== false) {   // nothing indexed over it: is there DRAWN stone over it at all? (a ray up at the model)
    const T = b.THREE, rc = new T.Raycaster(new T.Vector3(sp.x, sp.f + 1.2, sp.z), new T.Vector3(0, 1, 0), 0, 60), ms = [];
    S.group.traverse((o) => { if (o.isMesh && o.visible !== false) ms.push(o); });
    const h = rc.intersectObjects(ms, false)[0];
    (w.__ccNo = w.__ccNo || []).push(h ? +(h.point.y - sp.f).toFixed(2) : 'open');
  }   // (a spot under a drawn face lower than a standing head: not a place you stand)
  let maxOver = -99, topY = -1e9, snap = 0, prev = b.camera.position.clone(), f0 = b.camera.position.clone();
  for (let fr = 0; fr < 180; fr++) {
    if (fr % 18 === 0 && fr < 72) b.jumpS(b.KICK_POGO);
    b.camera.position.x = f0.x; b.camera.position.z = f0.z;   // (straight up: the chain's own lift, not a walk)
    b.frame(1);
    const p = b.camera.position;
    if (roof !== null) maxOver = Math.max(maxOver, p.y - roof); topY = Math.max(topY, p.y);
    if (Math.abs(p.y - prev.y) > 1.2) snap += 100;
    prev = p.clone();
  }
  snap = Math.max(snap, (w.__catCaught || 0) - caught0);
  if (roof === null) (w.__ccTop = w.__ccTop || []).push(+(topY - sp.f).toFixed(2));
  const roofTxt = roof === null ? 'none' : (roof - sp.f).toFixed(2);
  if (maxOver > -0.05 || snap) { if (maxOver > -0.05) over++; if (snap) snaps++; if (bad.length < 14) bad.push(`(${(sp.x - S.X).toFixed(1)},${(sp.z - S.Z).toFixed(1)}) roof ${roofTxt} over floor, eye over roof by ${maxOver.toFixed(2)}, snaps ${snap}`); }
}
log('tried', pick.length - lowSkip, '| eye at or past the roof (the walk\'s or the drawn stone, whichever is lower)', over, '| put back on the floor', snaps, '| no roof at all', noRoof, '| roof only drawn', drawnOnly, '| skipped: drawn face under a standing head', lowSkip);
for (const r of bad) log('  ', r);
if (w.__ccNo) log('no-roof spots, drawn stone over the floor by a ray (m):', JSON.stringify(w.__ccNo));
if (w.__ccTop) log('no-roof spots, highest eye over the floor in the chain (m):', JSON.stringify(w.__ccTop));
