/* WEAPONS OUT OF DEAD HANDS (2026-12-13, the owner: "weapons can fall out of enemies hands when they die"). In the first castle's
 * street: every armed man killed where he stands (the .44's way: `killMutant`), then 4 s of the fake clock; each weapon's place
 * logged — left his hand?, how far from him, resting?, its lowest end against the floor under it — and stills of a few.
 *   PB_PORT=4247 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/wpndrop.js' <out>   (&old=1: `__wpnDropOff`, as before) */
const Q = new URLSearchParams(w.parent.location.search), T = b.THREE, C = b.camera;
if (Q.get('old')) w.__wpnDropOff = true;
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
await w.eval(await (await fetch('/tools/fortboot.js?' + Date.now())).text()); log('boot', JSON.stringify(await w.__fortBoot())); w.__clockOn();
for (let i = 0; i < 400 && !(b.farmUnitsS().filter((x) => x.model && x.farmTool).length >= 12); i++) { w.__adv(2); await sleep(30); }
const units = b.farmUnitsS().filter((u) => u.model && u.farmTool && u.st.alive).slice(0, 8);
log('armed men', units.length, units.map((u) => u.kind.file + ':' + (u.farmW && (u.farmW.key || u.kind.tool))).join(' '));
for (let i = 0; i < 20; i++) w.__adv(1);   // (seen alive)
for (const u of units) { u.lastHitMine = true; b.killMutant(u); }
const wp = (o) => o.getWorldPosition(new T.Vector3());
for (let f = 0; f < 240; f++) {
  w.__adv(1);
  if (f === 20 || f === 45) { const u = units[0]; const p = u.g.position; C.position.set(p.x + 2.6, p.y + 1.5, p.z + 2.6); C.lookAt(p.x, p.y + 0.4, p.z); C.updateMatrixWorld(true); shot('wd_' + f, 560, 1.5); }
}
const D = b.wpnDropsS();
for (const u of units) {
  const d = D.find((x) => x.u === u);
  if (!d) { log(u.kind.file, '| still in his hand:', !!u.farmTool); continue; }
  const m = d.mesh; m.updateMatrixWorld(true);
  const a = d.W.c.clone().addScaledVector(d.W.ax, d.W.lo).applyMatrix4(m.matrixWorld), z = d.W.c.clone().addScaledVector(d.W.ax, d.W.hi).applyMatrix4(m.matrixWorld);
  const fa = b.wpnFloorAtS(a.x, a.z, a.y + 0.5), fz = b.wpnFloorAtS(z.x, z.z, z.y + 0.5);
  log(u.kind.file, '| dropped after', (u._wpnAt || 0).toFixed(2), 's | rests', !!d.done, 'after', d.t.toFixed(1), 's | from him', Math.hypot(m.position.x - u.g.position.x, m.position.z - u.g.position.z).toFixed(2), 'm | ends over their floor', ((a.y - fa) * 100).toFixed(1), ((z.y - fz) * 100).toFixed(1), 'cm | lies at', (Math.asin(Math.min(1, Math.abs(z.y - a.y) / a.distanceTo(z))) * 57.3).toFixed(0) + '°', '| knocks', d.knock);
}
for (const [k, u] of units.slice(0, 3).entries()) { const p = u.g.position; C.position.set(p.x + 2.2, p.y + 1.6, p.z + 2.2); C.lookAt(p.x, p.y + 0.2, p.z); C.updateMatrixWorld(true); shot('wd_rest' + k, 560, 1.5); }
log('DONE');
