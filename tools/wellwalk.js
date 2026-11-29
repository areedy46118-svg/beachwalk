/* DOWN THE WRECK'S LADDER WELL (2026-11-28, the owner: "take this ridge out where you can drop from the ship down to the steps make that
 * poissible to walk down"). On her deck, the fixed clock, by the real keys: walked at the well from its head (along it, down the steps), from
 * each long side and from its foot end, a few lines each; per walk: where the feet ended (deck / steps / hold), the lowest they went,
 * whether the walk was stopped at the lip, and the biggest drop in one frame (a fall, not a walk).
 *   PB_PORT=4292 PB_WAIT=400 sh tools/probe.sh 'evalFile&f=/tools/wellwalk.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 600 && !b.state().introDone; i++) await sleep(100);
await sleep(1000);
b.settings.devMode = true;
const S = b.shipwreck, n = S.userData.nav, ox = S.position.x, oz = S.position.z, p = b.camera.position;
const zc = (n.STAIR_Z0 + n.STAIR_Z1) / 2, rows = [];
log('well x', n.STAIR_X0, n.STAIR_X1, 'z', n.STAIR_Z0.toFixed(2), n.STAIR_Z1.toFixed(2), '| deck', n.DECK_Y, 'hold', n.HOLD_Y);
const walk = async (nm, sx, sz, tx, tz) => {
  b.keys.KeyW = false; b.tp(ox, 1.7, oz + 25); b.step(1 / 60);
  for (let j = 0; j < 2; j++) { b.tp(sx + ox, n.DECK_Y + 1.7, sz + oz); b.groundY = n.DECK_Y; for (let i = 0; i < 20; i++) b.step(1 / 60); }
  const aim = () => b.lookAt(tx + ox, n.DECK_Y + 1.0, tz + oz); aim(); let lo = 99, drop = 0, prevF = p.y - 1.7, still = 0;
  for (let i = 0; i < 150; i++) { b.keys.KeyW = true; aim(); b.step(1 / 60); const f = p.y - 1.7; lo = Math.min(lo, f); drop = Math.max(drop, prevF - f); if (Math.abs(f - prevF) < 1e-4 && Math.hypot(p.x - ox - sx, p.z - oz - sz) < 0.05) still++; prevF = f; }
  b.keys.KeyW = false;
  const lx = p.x - ox, lz = p.z - oz, f = p.y - 1.7, where = f > n.DECK_Y - 0.15 ? 'deck' : f < n.HOLD_Y + 0.15 ? 'HOLD' : 'steps';
  rows.push(`${nm.padEnd(18)} ended ${where} (feet ${f.toFixed(2)}) at (${lx.toFixed(2)}, ${lz.toFixed(2)}) | lowest ${lo.toFixed(2)} | biggest drop in a frame ${drop.toFixed(2)} m`);
};
await walk('head, down it', n.STAIR_X1 + 1.2, zc, n.STAIR_X0 - 3, zc);
await walk('head, off-centre', n.STAIR_X1 + 1.2, zc + 0.25, n.STAIR_X0 - 3, zc + 0.25);
for (const sg of [-1, 1]) { const zs = sg > 0 ? n.STAIR_Z1 + 1.0 : n.STAIR_Z0 - 1.0; for (const fx of [0.3, 0.7]) { const x = n.STAIR_X0 + (n.STAIR_X1 - n.STAIR_X0) * fx; await walk(`side ${sg > 0 ? '+z' : '-z'} at ${fx}`, x, zs, x, zc - sg * 3); } }
await walk('foot end', n.STAIR_X0 - 1.0, zc, n.STAIR_X1 + 3, zc);
for (const r of rows) log('  ' + r);
log('DONE');
