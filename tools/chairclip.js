/* A CHAIR IN YOUR HANDS AGAINST THE ROOM, AND A CHAIR THROWN OR HIT (2026-12-13, the owner: "make these chairs not clip through things
 * and break when thrown or hit", a still of one held into the wreck's stair). &place=ship|tav|thr.
 *   HOLD: a chair held at every standing spot of a grid over the room (a floor 1.3-2.1 m under the eye, nothing within 0.35 m round
 *   it), 16 ways × 3 pitches; each pose judged on its own (not by the hold's eye rays): rays from the chair's own middle to its 26
 *   points (`furnHoldS.box`) and from the eye to its middle, against the drawn (`jphRaySolid`). Clipped = any met short by > 2 cm.
 *   &off=1: the old hold (`__holdClearOff`).
 *   BREAK (&brk=1): chairs thrown at a wall 2-5 m off, thrown at the floor, put down, and one click of the blade — which broke.
 *   PB_PORT=4247 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/chairclip.js&place=ship' <out> */
const Q = new URLSearchParams(location.search), PL = Q.get('place') || 'ship';
if (Q.get('off')) w.__holdClearOff = true;
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = true; b.fallbackLook = true;
const C = b.camera, T = b.THREE, H = b.furnHoldS;
let chairs = [], box = null;   // chairs: [{ pr, g, dead() }]
if (PL === 'ship') {
  const X = b.SHIP_X, Z = b.SHIP_Z; C.position.set(X + 4.4, 1.97, Z - 1.4); b.camBaseY = 1.97;
  for (let i = 0; i < 500 && !b.shipBrk.some((B) => B.chairP && B.u.chair); i++) { b.frame(1); await sleep(30); }
  for (let i = 0; i < 400 && !b.JPH.ship; i++) { b.frame(1); await sleep(30); }
  chairs = b.shipBrk.filter((B) => B.chairP && B.u.chair).map((B) => ({ pr: B.chairP, g: B.chairP.mesh, dead: () => B.dead }));
  box = { x0: X - 9, x1: X + 9, z0: Z - 4, z1: Z + 4, ys: [1.97, 4.9, 3.4, 2.6] };
} else {
  const RB = b.ROOM_BACK[PL]; RB.load(); for (let i = 0; i < 500 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
  b.clearRoomFlags(); RB.place(); for (let i = 0; i < 120; i++) { b.frame(1); await sleep(20); }
  if (PL === 'tav') chairs = b.tavChairs.map((c) => ({ pr: c.prop, g: c.grp, dead: () => c.dead, c }));
  else {
    for (let i = 0; i < 200 && !b.thrFurn.some((F) => F.W); i++) { b.frame(1); await sleep(20); }   // (its bodies: the stand-in is swapped for the chair's own `PhysProp`, `thrFurnBody`)
    chairs = b.thrFurn.filter((F) => F.kind === 'chair').map((F) => ({ get pr() { return F.prop; }, get g() { return F.prop.mesh; }, dead: () => F.dead, F }));
    log('thr bodies', b.thrFurn.filter((F) => F.W).length, 'of', b.thrFurn.length, 'chair mesh', chairs[0] && chairs[0].g.name);
  }
}
w.__clockOn(); for (let i = 0; i < 60; i++) w.__adv(1);
const E = C.position.clone();
log(PL, 'chairs', chairs.length, 'jolt ready', !!(b.JPH && b.JPH.ps), 'eye', E.x.toFixed(1), E.y.toFixed(2), E.z.toFixed(1), 'off', !!w.__holdClearOff);
const ray = (a, u, L) => H.ray(a.x, a.y, a.z, u.x, u.y, u.z, L);
const dirs = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0.7, 0, 0.7], [-0.7, 0, 0.7], [0.7, 0, -0.7], [-0.7, 0, -0.7]].map((d) => new T.Vector3(...d));
// (inside the place: walls on six of eight sides within 12 m, at the eye or a hand above the floor — the deck's bulwarks are low)
const inside = (p) => [0, -1.2].some((dy) => { const q = p.clone(); q.y += dy; return dirs.filter((d) => ray(q, d, 12) !== null).length >= 6; });
const standOK = (p) => { const f = ray(p, new T.Vector3(0, -1, 0), 2.3); if (f === null || f < 1.3 || f > 2.1) return false; for (const d of dirs) if (ray(p, d, 0.35) !== null) return false; return ray(p, new T.Vector3(0, 1, 0), 0.25) === null && inside(p); };
const clipOf = (g) => {
  const pts = H.box(g); if (!pts) return -1; g.updateMatrixWorld(true);
  const W = pts.map((p) => p.clone().applyMatrix4(g.matrixWorld)), m = W.reduce((a, p) => a.add(p), new T.Vector3()).divideScalar(W.length);
  let worst = 0; const u = new T.Vector3();
  for (const p of W) { u.subVectors(p, m); const L = u.length(); if (L < 1e-3) continue; u.divideScalar(L); const t = ray(m, u, L); if (t !== null && L - t > worst) worst = L - t; }
  const e = C.getWorldPosition(new T.Vector3()); u.subVectors(m, e); const L = u.length(); u.divideScalar(L); const t = ray(e, u, L); if (t !== null) return 9;   // (its middle out of sight: a wall between you and it — counted apart)
  return worst;
};
if (!Q.get('brk')) {
  const one = chairs.find((c) => !c.dead()); if (!one) { log('no chair'); }
  else {
    // the standing spots
    let spots = [];
    if (box) { for (const y of box.ys) for (let x = box.x0; x <= box.x1; x += 1.1) for (let z = box.z0; z <= box.z1; z += 1.1) { const p = new T.Vector3(x, y, z); if (standOK(p)) spots.push(p); } }
    else { for (let x = -14; x <= 14; x += 1.3) for (let z = -14; z <= 14; z += 1.3) for (const dy of [0, 3, 6, -3]) { const p = new T.Vector3(E.x + x, E.y + dy, E.z + z); if (standOK(p)) spots.push(p); } }
    if (spots.length > 70) { const k = spots.length / 70; spots = spots.filter((_, i) => Math.floor(i % k) === 0).slice(0, 70); }
    log('spots', spots.length);
    C.position.copy(spots[0] || E); b.camBaseY = C.position.y; b.grab(one.pr); for (let i = 0; i < 10; i++) w.__adv(1);
    log('held', b.heldProp === one.pr || !!one.pr.held);
    let n = 0, clipped = 0, deep = 0, sum = 0, worst = null, behind = 0; const t0 = performance.now(); const D = H.dbg; D.n = D.pulled = D.stuck = 0;
    for (const s of spots) for (let k = 0; k < 16; k++) for (const pt of [-0.55, -0.15, 0.3]) {
      C.position.copy(s); b.camBaseY = s.y; b.look(k * Math.PI / 8, pt); w.__adv(1); w.__adv(1);
      if (!one.pr.held) { b.grab(one.pr); w.__adv(1); w.__adv(1); }
      const d = clipOf(one.g); if (d < 0) continue; n++; if (d === 9) { behind++; continue; } sum += d;
      if (d > 0.02) { clipped++; if (d > deep) { deep = d; worst = `${(s.x - E.x).toFixed(1)},${(s.y).toFixed(2)},${(s.z - E.z).toFixed(1)} yaw ${k} pitch ${pt}`; } }
    }
    log('HOLD', PL, w.__holdClearOff ? 'OLD' : 'NEW', 'poses', n, 'clipped', clipped, '(' + (100 * clipped / Math.max(1, n)).toFixed(1) + '%)', 'deepest', deep.toFixed(2), 'm at', worst, '| its middle behind a wall', behind,
      '| moved', D.pulled, 'of', D.n, 'stuck', D.stuck, 'clear ms a call', ((D.ms || 0) / Math.max(1, D.n)).toFixed(3), 'most rays a call', D.rays, '| ms a pose', ((performance.now() - t0) / Math.max(1, n)).toFixed(1));
    if (Q.get('shot') && worst) { const m = worst.match(/^([-\d.]+),([-\d.]+),([-\d.]+) yaw (\d+) pitch ([-\d.]+)/); C.position.set(E.x + +m[1], +m[2], E.z + +m[3]); b.camBaseY = +m[2]; b.look(+m[4] * Math.PI / 8, +m[5]); w.__adv(1); w.__adv(1); b.renderer.render(b.scene, C); shot('worst_' + PL + (w.__holdClearOff ? '_old' : '_new'), 640); }
  }
} else {
  const fresh = () => chairs.find((c) => !c.dead() && !c.used);
  const goTo = (c, back = 1.2) => { c.g.updateMatrixWorld(true); const p = c.g.getWorldPosition(new T.Vector3()); C.position.set(p.x + back, p.y + 1.65, p.z); b.camBaseY = C.position.y; b.lookAt(p.x, p.y + 0.4, p.z); for (let i = 0; i < 4; i++) w.__adv(1); };
  const run = (c, n) => { const tr = []; const v0 = new T.Vector3();
    for (let f = 0; f < n; f++) { w.__adv(1); if (c.dead()) return 'BROKE f' + f + (Q.get('trace') ? ' | ' + tr.join(' ') : '');
      if (f % 3 === 0 && f < 60) { c.g.getWorldPosition(v0); tr.push(`f${f}:v${c.pr.vel ? c.pr.vel.length().toFixed(1) : '-'}${c.pr.jb || (c.c && c.c.jb) ? 'J' : ''}${c.pr.thrownOn ? 't' : ''}`); } }
    const v = c.pr.vel ? c.pr.vel.length().toFixed(2) : '-'; return 'whole (v ' + v + ') | ' + tr.join(' '); };
  // thrown at a wall: the yaw whose ray meets a face 2-5 m off
  for (const kind of (PL === 'ship' ? ['wall', 'floor'] : ['wall', 'wall', 'floor', 'floor', 'down'])) {
    const c = fresh(); if (!c) { log('no chair left'); break; } c.used = true;
    goTo(c); b.grab(c.pr); for (let i = 0; i < 12; i++) w.__adv(1);
    const e = C.position.clone(); let yaw = 0, pitch = 0, dist = 0;
    if (kind === 'wall') { for (let k = 0; k < 32; k++) { const a = k * Math.PI / 16, u = new T.Vector3(-Math.sin(a), 0, -Math.cos(a)), t = ray(e, u, 6); if (t !== null && t > 2 && t < 5) { yaw = a; dist = t; break; } } pitch = 0.05; }
    else if (kind === 'floor') { pitch = -0.45; for (let k = 0; k < 32; k++) { const a = k * Math.PI / 16, u = new T.Vector3(-Math.sin(a), 0, -Math.cos(a)), t = ray(e, u, 6); if (t === null) { yaw = a; break; } } }
    b.look(yaw, pitch); for (let i = 0; i < 3; i++) w.__adv(1);
    if (kind === 'down') { b.dropHeld(); log('BREAK', PL, 'put down:', run(c, 150)); continue; }
    b.throwHeld(); const sp = c.pr.vel ? c.pr.vel.length() : 0;
    log('BREAK', PL, 'thrown at the', kind, dist ? '(' + dist.toFixed(1) + ' m)' : '', 'at', sp.toFixed(1), 'm/s:', run(c, 180));
  }
  // one click of the blade
  const it = b.katanaItem; if (!b.inventory.includes(it)) b.addToInventory(it); if (b.equippedS() !== it) b.toggleEquip(it); for (let i = 0; i < 30; i++) w.__adv(1);
  for (let k = 0; k < 2; k++) {
    const c = fresh(); if (!c) break; c.used = true; goTo(c, 0.95);
    for (let i = 0; i < 20; i++) { b.frame(1); await sleep(8); }
    const g0 = c.g.getWorldPosition(new T.Vector3());
    try { b.attackActionS(); } catch (e) { log('attack threw', e.message); }
    let r = 'whole'; for (let i = 0; i < 120; i++) { b.frame(1); await sleep(8); if (c.dead()) { r = 'BROKE f' + i; break; } }
    log('BREAK', PL, 'one click of the blade:', r, '| moved', c.dead() ? '-' : c.g.getWorldPosition(new T.Vector3()).distanceTo(g0).toFixed(2), '| hp', c.c ? c.c.hp : c.F ? c.F.hp : '-');
  }
}
log('DONE');
