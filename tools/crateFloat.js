/* The first crate's pieces after it breaks (2026-12-11, the owner: "the first crate i got stuck on floating pieces after it broke").
 * Dev off. Breaks the first crate with a swing's strength, lets 4 s run, then logs each board's height over the drawn sand and over
 * Jolt's sand patch, any wall (`rockColliders`) left within 2 m, and walks you through the spot four ways, logging where you were held.
 *   PB_PORT=4227 PB_WAIT=300 sh tools/probe.sh 'evalFile&f=/tools/crateFloat.js' <out> */
const T = b.THREE, C = b.camera, key = (code, on) => w.dispatchEvent(new w.KeyboardEvent(on ? 'keydown' : 'keyup', { code, key: code }));
let off = 0; const pn = performance.now.bind(performance); performance.now = () => pn() + off;
const adv = (n) => { for (let i = 0; i < n; i++) { off += 16.7; b.frame(1); } };
for (let i = 0; i < 200 && !(b.crates && b.crates.length && b.crates[0].cp); i++) { adv(1); await sleep(50); }
const c = b.crates[0];
log('crate', c.x.toFixed(2), c.y.toFixed(2), c.z.toFixed(2), 'cp', !!c.cp, 'collider', !!c.collider);
C.position.set(c.x + 1.6, 1.7, c.z + 1.2); b.lookAt(c.x, 0.4, c.z); adv(30);
const nCol0 = b.rockColliders.filter((r) => Math.hypot(r.x - c.x, r.z - c.z) < 2).length;
if (new URLSearchParams(location.search).get('throw') === '1') {
  // picked up and thrown, as you would: it breaks where it lands (or does not)
  for (let i = 0; i < 30 && !c.prop; i++) adv(1);
  b.grabS(c.prop); adv(20); b.look(Math.atan2(-(c.x - 2 - C.position.x), -(c.z - 3 - C.position.z)), -0.15); adv(5);
  b.throwHeld(); let f = 0; for (; f < 300 && !c.broken; f++) { adv(1); if (f % 10 === 0) await sleep(3); }
  log('thrown: broke', c.broken, 'after', f, 'frames at', c.x.toFixed(2), c.y.toFixed(2), c.z.toFixed(2), '| held after', b.heldS ? (b.heldS === c.prop ? 'THE DEAD CRATE' : 'something') : 'nothing');
  if (!c.broken) { b.breakCrate(c, 1); log('(broken by hand where it lay)'); }
} else b.breakCrate(c, 1);
adv(1);
for (let i = 0; i < 240; i++) { adv(1); if (i % 10 === 0) await sleep(5); }
const bs = b.debrisS();
let hi = 0, nAir = 0, nJ = 0; const rows = [];
for (const d of bs) {
  const gu = b.groundUnder(d.pos.x, d.pos.z), js = d.jbBeach && b.jbsSandAtS ? b.jbsSandAtS(d.pos.x, d.pos.z) : null, over = d.pos.y - gu;
  if (d.jb) nJ++;
  if (over > 0.15) { nAir++; rows.push(over.toFixed(2) + (js != null ? '/j' + (d.pos.y - js).toFixed(2) : '') + (d.awake ? 'A' : '')); }
  hi = Math.max(hi, over);
}
log('boards', bs.length, 'jolt', nJ, 'over sand >0.15:', nAir, 'max', hi.toFixed(2), rows.slice(0, 20).join(' '));
const near = b.rockColliders.filter((r) => Math.hypot(r.x - c.x, r.z - c.z) < 2);
log('colliders within 2 m', nCol0, '→', near.length, near.map((r) => r.x.toFixed(2) + ',' + r.z.toFixed(2) + ' r' + (r.r || 0).toFixed(2) + ' top' + (r.top || 0).toFixed(2)).join(' | '));
for (const [ang, tag, oz] of [[0, 'N', 0], [Math.PI / 2, 'E', 0], [Math.PI, 'S', 0], [-Math.PI / 2, 'W', 0], [0, 'N ctl', -9], [Math.PI / 2, 'E ctl', -9], [Math.PI, 'S ctl', -9], [-Math.PI / 2, 'W ctl', -9]]) {
  const cx = c.x, cz = c.z + oz;
  C.position.set(cx + Math.sin(ang) * 2.5, b.camBaseY || 1.7, cz + Math.cos(ang) * 2.5); adv(5);
  const yaw = Math.atan2(-(cx - C.position.x), -(cz - C.position.z));
  key('KeyW', true); let minD = 9, path = [];
  for (let i = 0; i < 150; i++) { b.look(yaw, 0); adv(1); const d = Math.hypot(C.position.x - cx, C.position.z - cz); minD = Math.min(minD, d); if (i % 15 === 0) path.push(d.toFixed(2) + '@' + C.position.y.toFixed(2)); }
  key('KeyW', false);
  const end = Math.hypot(C.position.x - (cx - Math.sin(ang) * 2.5), C.position.z - (cz - Math.cos(ang) * 2.5));
  log('walk', tag, 'speed', (b.state().speed ?? '?'), 'nearest', minD.toFixed(2), 'end off far side', end.toFixed(2), path.join(' '));
}
log('DONE');
