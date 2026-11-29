/* THE PIER'S FLOOR ROUND ITS STORES, BEFORE AND AFTER THEY BREAK (2026-11-28, `tools/keeplag.js` found 1.2–1.5 m drops at (−2.8, 32.5)).
 * Each store's box (keep frame), then the walk's floor (`keepStandAt`, asked from 0.35 over the store's foot) on a 0.25 m grid round
 * the stores at the pier's end, before and after all are broken.
 *   PB_PORT=4317 PB_WAIT=500 sh tools/probe.sh 'evalFile&f=/tools/keephole.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = true;
const R0 = b.ROOM_BACK.keep; R0.load(); for (let i = 0; i < 1500 && !R0.ready(); i++) { b.frame(1); await sleep(30); }
b.clearRoomFlags(); R0.place(); for (let i = 0; i < 200; i++) { b.frame(1); await sleep(20); }
for (let i = 0; i < 300 && !(b.keepStoresS().length && b.keepStoresS().every((S) => S.mesh || S.dead)); i++) { b.frame(1); await sleep(30); }
const KX = -6000, KZ = 6000, KY = 800;
for (const S of b.keepStoresS()) { const B = S.box; log(S.D.id, 'x', (B.min.x - KX).toFixed(2), (B.max.x - KX).toFixed(2), 'z', (B.min.z - KZ).toFixed(2), (B.max.z - KZ).toFixed(2), 'y', (B.min.y - KY).toFixed(2), (B.max.y - KY).toFixed(2)); }
const map = (tag) => { const rows = [];
  for (const [zA, zB, xA, xB] of [[30.5, 35.0, -5, -1], [11.5, 20.5, -7, 2.5]]) for (let z = zA; z <= zB + 0.01; z += 0.25) { let r = z.toFixed(2) + ' '; for (let x = xA; x <= xB + 0.01; x += 0.25) { const st = b.keepStandAtS(KX + x, KZ + z, KY + 0.2, 0.05); r += st ? ((st.f - KY) >= 0 ? '+' : '') + (st.f - KY).toFixed(1).padStart(4) + ' ' : '  .   '; } rows.push(r); }
  log(tag + ' (x −5 … −1 by 0.25, rows z)'); for (const r of rows) log(r); };
map('BEFORE');
const QQ = new URLSearchParams(location.search).get('quiet');
for (const S of b.keepStoresS()) if (!S.dead) { log(S.D.id, 'floor round', b.keepFloorRoundS(S.box), 'foot', (S.box.min.y - KY).toFixed(2)); b.smashKeepStoreS(S, QQ ? 0 : 9, !!QQ); }
map('AFTER');
log('DONE');
