/* THE PIER'S END: THE WALK'S FLOORS AGAINST THE DRAWN ONES (2026-11-28, the owner's still at feet −9.07, −0.51, 32.51: the walk had no
 * storey there and dropped him to the sea bed). Over a region of the keep (keep frame, `&x0&x1&z0&z1`, every 0.25 m): `#` a cell whose walk
 * has a storey within 0.25 of the drawn floor, `o` drawn floor but NO walk storey near it (a hole: the fall), `~` neither (the sea), `^` a
 * walk storey with nothing drawn near it. After the stores break (`&whole=1` before).
 *   PB_PORT=4392 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/keeppiermap.js' <out> */
const Q = new URLSearchParams(location.search);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true; b.fallbackLook = true;
const R0 = b.ROOM_BACK.keep; R0.load(); for (let i = 0; i < 1500 && !R0.ready(); i++) { b.frame(1); await sleep(30); }
b.clearRoomFlags(); R0.place(); for (let i = 0; i < 200; i++) { b.frame(1); await sleep(20); }
for (let i = 0; i < 300 && !(b.keepStoresS().length && b.keepStoresS().every((S) => S.mesh || S.dead)); i++) { b.frame(1); await sleep(30); }
w.__clockOn();
if (!Q.get('whole')) { for (const S of b.keepStoresS()) if (!S.dead) b.smashKeepStoreS(S, 6, true); for (let i = 0; i < 60; i++) w.__adv(1); }
const KX = -6000, KY = 800, KZ = 6000, x0 = +(Q.get('x0') || -12), x1 = +(Q.get('x1') || 0), z0 = +(Q.get('z0') || 28), z1 = +(Q.get('z1') || 38);
let holes = 0, cnt = 0; const lines = [];
for (let z = z1; z >= z0; z -= 0.25) {
  let row = (z).toFixed(2).padStart(6) + ' ';
  for (let x = x0; x <= x1; x += 0.25) {
    const d = b.keepDrawnFloor(KX + x, KZ + z, KY - 1.4, KY + 2.5), c = b.keepCellAtS(KX + x, KZ + z);
    const fl = c ? Array.from(c).filter((v, i) => i % 3 === 0).map(Number) : [];
    const near = d !== null && fl.some((f) => Math.abs(KY + f - d) < 0.25), any = fl.some((f) => f > -1.4);
    row += d !== null ? (near ? '#' : 'o') : (any ? '^' : '~'); if (d !== null) { cnt++; if (!near) holes++; }
  }
  lines.push(row);
}
log(`x ${x0}..${x1} (left to right), z ${z1}..${z0} (top to bottom) | drawn floor cells ${cnt}, with no walk storey near it ${holes}`);
for (const l of lines) log(l);
log('DONE');
