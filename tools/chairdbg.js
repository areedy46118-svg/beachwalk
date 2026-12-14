/* (2026-12-13) why a thrown chair stopped hard and stayed whole, and why a click missed it: &place=ship|tav|thr. Its `onImpact`
 * wrapped and logged; `propSettling`; the hover under the crosshair before the click; the swing's state over the frames after. */
const Q = new URLSearchParams(location.search), PL = Q.get('place') || 'ship';
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = true; b.fallbackLook = true;
const C = b.camera, T = b.THREE;
let chairs = [], mid = new T.Vector3();
if (PL === 'ship') {
  const X = b.SHIP_X, Z = b.SHIP_Z; C.position.set(X + 4.4, 1.97, Z - 1.4); b.camBaseY = 1.97; mid.set(X, 1.97, Z);
  for (let i = 0; i < 500 && !(b.JPH.ship && b.shipBrk.some((B) => B.chairP && B.u.chair)); i++) { b.frame(1); await sleep(30); }
  chairs = b.shipBrk.filter((B) => B.chairP && B.u.chair).map((B) => ({ get pr() { return B.chairP; }, get g() { return B.chairP.mesh; }, dead: () => B.dead, hp: () => B.hp }));
} else {
  const RB = b.ROOM_BACK[PL]; RB.load(); for (let i = 0; i < 500 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
  b.clearRoomFlags(); RB.place(); for (let i = 0; i < 120; i++) { b.frame(1); await sleep(20); }
  mid.copy(C.position);
  if (PL === 'tav') chairs = b.tavChairs.filter((c) => !c.seat).map((c) => ({ pr: c.prop, g: c.grp, dead: () => c.dead, hp: () => c.hp }));
  else { for (let i = 0; i < 200 && !b.thrFurn.some((F) => F.W); i++) { b.frame(1); await sleep(20); }
    chairs = b.thrFurn.filter((F) => F.kind === 'chair').map((F) => ({ get pr() { return F.prop; }, get g() { return F.prop.mesh; }, dead: () => F.dead, hp: () => F.hp })); }
}
const it = b.katanaItem; if (!b.inventory.includes(it)) b.addToInventory(it); if (b.equippedS() !== it) b.toggleEquip(it);
for (let i = 0; i < 40; i++) { b.frame(1); await sleep(8); }
const atOf = (c) => { const bx = new T.Box3().setFromObject(c.g); return bx.getCenter(new T.Vector3()); };
const standBy = async (c, d) => { const a = atOf(c); let dx = mid.x - a.x, dz = mid.z - a.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
  const fl = new T.Box3().setFromObject(c.g).min.y; C.position.set(a.x + dx * d, fl + 1.62, a.z + dz * d); b.camBaseY = C.position.y; b.lookAt(a.x, a.y, a.z); for (let i = 0; i < 12; i++) { b.frame(1); await sleep(8); } };
// 1. the click
{ const c = chairs.find((x) => !x.dead()); await standBy(c, 0.85);
  const h = b.hoveredS ? b.hoveredS() : null; log(PL, 'CLICK hover', h ? h.label : 'none', 'hp', c.hp());
  const calls = []; const o = c.pr.onImpact; c.pr.onImpact = function (sp, by) { calls.push((by || '-') + ' ' + (+sp).toFixed(1)); return o.apply(this, arguments); };
  b.attackActionS(); const ds = [];
  for (let i = 0; i < 90; i++) { b.frame(1); await sleep(8); if (i % 6 === 0) { const d = b.digS(); ds.push(d[0] !== undefined ? (+d[0]).toFixed(2) + (d[1] ? 'I' : '') : JSON.stringify(d).slice(0, 30)); } if (c.dead()) break; }
  log(PL, 'CLICK calls', calls.join(', ') || 'none', '| dead', c.dead(), '| dig', ds.join(' ')); }
// 2. the throw at a wall
{ const c = chairs.find((x) => !x.dead()); await standBy(c, 1.0); b.grab(c.pr); for (let i = 0; i < 12; i++) { b.frame(1); await sleep(8); }
  const calls = []; const o = c.pr.onImpact; c.pr.onImpact = function (sp, by) { calls.push((by || '-') + ' ' + (+sp).toFixed(1) + ' tOn ' + !!this.thrownOn + ' t ' + !!this.thrown + ' set ' + b.propSettlingS()); return o.apply(this, arguments); };
  const e = C.position.clone(); let yaw = 0; for (let k = 0; k < 32; k++) { const a = k * Math.PI / 16, u = new T.Vector3(-Math.sin(a), 0, -Math.cos(a)), t = b.furnHoldS.ray(e.x, e.y, e.z, u.x, u.y, u.z, 6); if (t !== null && t > 2 && t < 5) { yaw = a; break; } }
  b.look(yaw, 0.05); for (let i = 0; i < 3; i++) { b.frame(1); await sleep(8); }
  b.throwHeld(); const tr = [];
  for (let i = 0; i < 120; i++) { b.frame(1); await sleep(8); if (c.dead()) { tr.push('BROKE ' + i); break; } if (i % 4 === 0 && i < 60) tr.push(i + ':' + (c.pr.vel ? c.pr.vel.length().toFixed(1) : '-') + (c.pr.jb ? 'J' : '') + (c.pr.thrownOn ? 't' : '')); }
  log(PL, 'THROW calls', calls.join(', ') || 'none', '| settling now', b.propSettlingS(), '|', tr.join(' ')); }
log('DONE');
