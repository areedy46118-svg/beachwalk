/* THE FLOOR WHERE A PIER STORE STOOD (2026-11-28, `tools/keepstoresall.js` found 0.6-0.77 m drops walking over b0's footprint). The keep
 * placed; over the store's box and a metre round it, every 0.25 m: the walk's floor (`keepStandAtS` from the deck up) against the DRAWN
 * surface under the same point (a ray down) — before the break and after it. `&id=b0`.
 *   PB_PORT=4362 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/keepfootprint.js&id=b0' <out> */
const Q = new URLSearchParams(location.search), ID = Q.get('id') || 'b0';
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true; b.fallbackLook = true;
const R0 = b.ROOM_BACK.keep; R0.load(); for (let i = 0; i < 1500 && !R0.ready(); i++) { b.frame(1); await sleep(30); }
b.clearRoomFlags(); R0.place(); for (let i = 0; i < 200; i++) { b.frame(1); await sleep(20); }
for (let i = 0; i < 300 && !(b.keepStoresS().length && b.keepStoresS().every((S) => S.mesh || S.dead)); i++) { b.frame(1); await sleep(30); }
w.__clockOn();
const T = b.THREE, KX = -6000, KZ = 6000;
const S = b.keepStoresS().find((x) => x.D.id === ID); const B = S.box, base = B.min.y;
log(ID, 'box x', (B.min.x - KX).toFixed(2), (B.max.x - KX).toFixed(2), 'z', (B.min.z - KZ).toFixed(2), (B.max.z - KZ).toFixed(2), 'y', (B.min.y - 800).toFixed(2), (B.max.y - 800).toFixed(2));
const map = (tag) => {
  const rows = [];
  for (let z = B.min.z - 1; z <= B.max.z + 1.001; z += 0.25) {
    let row = (z - KZ).toFixed(2).padStart(6) + ' |';
    for (let x = B.min.x - 1; x <= B.max.x + 1.001; x += 0.25) {
      const st = b.keepStandAtS(x, z, base + 0.4, 0.6);
      const dh = b.worldDrawnHit(new T.Vector3(x, base + 2.5, z), new T.Vector3(0, -1, 0), 4, 0.0);
      const g = st ? st.f - base : null, d = dh ? 2.5 - dh.t : null;
      row += ' ' + (g === null ? '  --' : (g >= 0 ? '+' : '') + g.toFixed(1).replace('0.', '.')).padStart(4) + '/' + (d === null ? '--' : (d - (g ?? d) > 0.15 ? '^' : (g ?? d) - d > 0.15 ? 'v' : '='));
    }
    rows.push(row);
  }
  log(tag + ' (walk floor over the store\'s foot / drawn: = same, ^ drawn higher, v walk higher):'); for (const r of rows) log(r);
};
map('BEFORE');
b.smashKeepStoreS(S, 9); for (let i = 0; i < 60; i++) w.__adv(1);
map('AFTER');
log('DONE');
