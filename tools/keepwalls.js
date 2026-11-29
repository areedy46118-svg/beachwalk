/* (the sea keep's island rock against its wall index, 2026-11-27: where a drawn face is within 0.3 m at knee and chest height, does
 * `keepWallNear` on `KEEP_SITE` know it? A grid over the spot bodies and slides went through) */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
const R = b.ROOM_BACK.keep; R.load(); for (let i = 0; i < 1500 && !R.ready(); i++) { b.frame(1); await sleep(30); } b.clearRoomFlags(); R.place(); for (let i = 0; i < 200; i++) { b.frame(1); await sleep(20); }
const T = b.THREE, S = b.KEEP_SITE, W = S.walls;
log('walls', !!W, W ? W.steep.length + ' faces, ' + W.steep.reduce((a, c) => a + c, 0) + ' steep' : '');
let near = 0, known = 0, unknown = []; const objs = {};
for (let x = -6012; x <= -5998; x += 0.5) for (let z = 6022; z <= 6038; z += 0.5) {
  const fl = b.keepFloorAtS(x, z, 803, 4, S); const f = fl && typeof fl === 'object' ? fl.f : fl; if (f === null || f === undefined || !Number.isFinite(f)) continue;
  for (const hh of [0.6, 1.1]) {
    const y = f + hh; let hit = null;
    for (let k = 0; k < 8 && !hit; k++) { const a = k / 8 * Math.PI * 2, h = b.worldDrawnHit(new T.Vector3(x, y, z), new T.Vector3(Math.sin(a), 0, Math.cos(a)), 0.3, 0.0); if (h) hit = h; }
    if (!hit) continue;
    near++; const kn = b.keepWallNear(x, z, 0.32, y - 0.35, y + 0.35, S);
    if (kn) known++; else { const nm = hit.hit.object.name; objs[nm] = (objs[nm] || 0) + 1; if (unknown.length < 12) unknown.push(`(${x}, ${z}) h ${hh} floor ${f.toFixed(2)}: ${nm} n-y ${hit.hit.face.normal.clone().transformDirection(hit.hit.object.matrixWorld).y.toFixed(2)}`); }
  }
}
log('drawn faces within 0.3 m of a walkable spot:', near, '| known to the wall index:', known, '| not known:', near - known, JSON.stringify(objs));
for (const u of unknown) log('  ', u);
log('DONE');
