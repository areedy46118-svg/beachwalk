/* (the braziers in Castle XIII and the throne room, 2026-11-28 "put brazziers in the middle and last section of the castle too": in each,
 * how many stood, where, and a still of the nearest from 3 m, its fire run 1.5 s) */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
const T = b.THREE, C = b.camera;
const look = async (key, tag) => {
  for (let i = 0; i < 200 && !b.siteBraziersS()[key].length; i++) { b.frame(1); await sleep(20); }
  const L = b.siteBraziersS()[key]; log(tag, L.length, 'braziers', JSON.stringify(L.map((B) => [+B.x.toFixed(1), +B.z.toFixed(1), B.up, !!B.model])));
  // (sunk? its foot against the drawn floor under it — 2026-11-28, "THE BRAZZIERS IN THE CASTLE AFTER THE FIRST SECTION ARE SUNK INTO THE GROUND")
  log(tag, 'foot vs drawn floor (+ = over it, − = sunk):', JSON.stringify(L.map((q) => { const y = q.g.position.y, h = b.worldDrawnHit(new T.Vector3(q.x + 0.45, y + 1.5, q.z), new T.Vector3(0, -1, 0), 3, 0.0); return h ? +(y - (y + 1.5 - h.t)).toFixed(2) : null; })));
  const B = L[+(new URLSearchParams(location.search).get('i') || 0)] || L[0]; if (!B) return;
  w.__clockOn(); for (let i = 0; i < 90; i++) w.__adv(1);
  const y = B.g.position.y; let best = null;
  for (let k = 0; k < 16 && !best; k++) { const a = k / 16 * Math.PI * 2, x = B.x + Math.sin(a) * 3, z = B.z + Math.cos(a) * 3; const from = new T.Vector3(x, y + 1.7, z), d = new T.Vector3(B.x - x, -0.4, B.z - z); const Ld = d.length(); d.normalize(); if (!b.worldDrawnHit(from, d, Ld - 0.6, 0.05)) best = from; }
  if (!best) best = new T.Vector3(B.x + 3, y + 1.7, B.z);
  if (new URLSearchParams(location.search).get('low')) { best.y = y + 0.7; } C.position.copy(best); C.lookAt(B.x, y + (new URLSearchParams(location.search).get('low') ? 0.4 : 1.1), B.z); C.updateMatrixWorld(true); shot('bz_' + key, 900, 1.2);
};
b.settings.devMode = true; b.fallbackLook = true;
w.eval(await (await fetch('/tools/c13look.js?' + Date.now())).text()); log('c13', JSON.stringify(await w.__c13LookBoot())); b.settings.devMode = true;
for (let i = 0; i < 120; i++) { b.frame(1); await sleep(20); }
await look('c13', 'CASTLE XIII:');
w.__clockOff && w.__clockOff();
const R0 = b.ROOM_BACK.thr; R0.load(); for (let i = 0; i < 1500 && !R0.ready(); i++) { b.frame(1); await sleep(30); } b.clearRoomFlags(); R0.place(); for (let i = 0; i < 200; i++) { b.frame(1); await sleep(20); }
await look('thr', 'THRONE ROOM:');
log('DONE');
