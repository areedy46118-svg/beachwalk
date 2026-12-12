/* STUCK BESIDE THE HOUSE AT THE TOP OF THE LIGHTHOUSE RAMP (2026-12-07, the owner's still: the ramp's rail on the right, the red house
 * on the left, readout BEACH feet −0.16, 13.67, −1269.10, look −0.90: "i get stuck right here … make it so i can walk over this and
 * not clip through the building there either"). As a game (dev off, `&dev=1` on): the island loaded and you set on his feet; the walk's
 * floors round him (cells' tops, a 0.25 m lattice), a still from his eye, then a fan of `&n` headings walked `&secs` seconds each, with
 * the walk's own judges asked why a refused stride was refused (`__isleDbg`).
 *   PB_PORT=4241 PB_WAIT=700 PB_Q='&f=/tools/islestuck.js' sh tools/probe.sh evalFile <out> */
const Q = new URLSearchParams(location.search);
b.settings.devMode = true; b.fallbackLook = true;   // (dev on for the trip down the beach: off it, the pack's swim-in fires as the probe jumps past its line and freezes the walk — set off at his spot)
for (let i = 0; i < 300 && !b.state().started; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) { b.introDone = true; b.frame(2); await sleep(20); }
b.camera.position.set(8, 1.6, -1100); b.loadIsle();
for (let i = 0; i < 400 && !(b.isleS().ready && b.ISLE_SITE.cells); i++) { b.frame(2); await sleep(100); }
b.placeOnIsle(); for (let i = 0; i < 60; i++) { b.frame(1); await sleep(10); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text()); w.__clockOn();
const T = b.THREE, S = b.ISLE_SITE, Wk = S.walk, C = b.camera, EYE = 1.7;
const fx = +(Q.get('x') || -0.16), fz = +(Q.get('z') || -1269.10), fy = +(Q.get('fy') || 13.67), yaw0 = +(Q.get('yaw') || -0.90);
const tops = (x, z) => { const i = Math.floor((x - Wk.x0) / Wk.cell), j = Math.floor((z - Wk.z0) / Wk.cell); const fl = S.cells.get(j * Wk.gw + i); if (!fl) return []; const r = []; for (let m = 0; m < fl.length; m += 3) r.push(fl[m]); return r; };
const near = (x, z, y) => { let best = null; for (const t of tops(x, z)) if (t < y + 0.7 && (best === null || Math.abs(t - y) < Math.abs(best - y))) best = t; return best; };
log('ramps', JSON.stringify(b.ISLE_RAMPS && b.ISLE_RAMPS.map((R) => [R.x0, R.x1, +R.z0.toFixed(2), +R.z1.toFixed(2)])), '| block', JSON.stringify(b.ISLE_BLOCK));
log('floors near his feet (the walk cells nearest ' + fy + '), x', (fx - 1.5).toFixed(2), '..', (fx + 1.5).toFixed(2), 'by 0.25:');
for (let dz = -1.5; dz <= 1.51; dz += 0.25) { const r = []; for (let dx = -1.5; dx <= 1.51; dx += 0.25) { const t = near(fx + dx, fz + dz, fy); r.push(t === null ? '  .  ' : t.toFixed(2).padStart(5)); } log(`  z ${(fz + dz).toFixed(2)}: ` + r.join(' ')); }
log('ISLE_FLOOR', b.ISLE_FLOOR, 'axis', b.ISLE_AXIS.x.toFixed(2), b.ISLE_AXIS.z.toFixed(2), 'spawn', JSON.stringify(b.ISLE_SPAWN));
log('every top at his cell', JSON.stringify(tops(fx, fz).map((v) => +v.toFixed(2))));
// drawn: rays down through the island's meshes
try { const W = b.isleWorldG(); W.updateMatrixWorld(true); const rc = new T.Raycaster(), ms = []; W.traverse((o) => { if (o.isMesh && o.visible && !o.isInstancedMesh && !o.isSkinnedMesh) ms.push(o); });
  const cast = () => { const out = []; for (const m of ms) { try { out.push(...rc.intersectObject(m, false)); } catch (e) { } } return out.sort((a, c) => a.distance - c.distance); };
  for (const [dx, dz] of [[0, 0], [-0.3, 0], [-0.6, 0], [0.3, 0], [0.6, 0], [0, 0.4], [0, -0.4]]) {
    rc.set(new T.Vector3(fx + dx, fy + 5, fz + dz), new T.Vector3(0, -1, 0)); rc.far = 10;
    log(`drawn under +${dx},+${dz}:`, cast().slice(0, 4).map((h) => `${h.point.y.toFixed(2)} ${h.object.name}`).join(' | ') || 'nothing'); }
  for (const h of [0.3, 0.8, 1.3, 1.7, 2.0]) { rc.set(new T.Vector3(fx + 1.2, fy + h, fz), new T.Vector3(-1, 0, 0)); rc.far = 4; log(`drawn west at +${h}:`, cast().slice(0, 3).map((q) => `x ${q.point.x.toFixed(2)} ${q.object.name}`).join(' | ') || 'nothing'); }
} catch (e) { log('drawn rays failed', e.message); }
b.settings.devMode = Q.get('dev') === '1';
for (let i = 0; i < 400 && w.__frozenWhy && w.__frozenWhy().length; i++) b.step(1 / 60);
log('frozen?', w.__frozenWhy ? JSON.stringify(w.__frozenWhy()) : '?');
const place = () => { b.isleReset(); b.isleSetLast(fx, fz, fy); b.tp(fx, fy + EYE, fz); b.camBaseY = fy + EYE; b.groundY = fy; };
place(); for (let i = 0; i < 3; i++) b.step(1 / 60);
log('settled at', C.position.x.toFixed(2), (b.camBaseY - EYE).toFixed(2), C.position.z.toFixed(2), 'onIsle', b.isleS().onIsle);
if (Q.get('shot') !== '0') { b.tp(fx, fy + EYE, fz); b.camBaseY = fy + EYE; const raf = w.requestAnimationFrame; w.requestAnimationFrame = () => 0; b.look(yaw0, -0.25); C.updateMatrixWorld(true); b.renderer.render(b.scene, C); shot('his_view', 640, 1.2); w.requestAnimationFrame = raf; place(); for (let i = 0; i < 3; i++) b.step(1 / 60); }
const n = +(Q.get('n') || 16), secs = +(Q.get('secs') || 1.0);
let stops = 0;
for (let k = 0; k < n; k++) {
  const yaw = -Math.PI + (2 * Math.PI * k) / n;
  place(); b.look(yaw, -0.2); for (let i = 0; i < 3; i++) b.step(1 / 60);
  const sx = C.position.x, sz = C.position.z, sy = b.camBaseY - EYE; let walked = 0, px = sx, pz = sz, why = '', back = 0;
  for (let i = 0; i < Math.round(secs * 60); i++) {
    b.look(yaw, -0.2); b.keys.KeyW = true; w.__isleDbg = {}; b.step(1 / 60);
    const mv = Math.hypot(C.position.x - px, C.position.z - pz), along = (C.position.x - px) * -Math.sin(yaw) + (C.position.z - pz) * -Math.cos(yaw);
    if (along < -0.002) back++;
    walked += Math.max(0, along);
    if (mv < 0.004 && !why && i >= 20) {
      const D = w.__isleDbg.f; const r = [];
      if (D) { const tx = C.position.x - Math.sin(yaw) * 0.1, tz = C.position.z - Math.cos(yaw) * 0.1, st = b.keepFloorAt(tx, tz, D.feet, D.up, S);
        if (!D.nextTo(st, tx, tz)) r.push('noFloor' + (st ? '(' + st.f.toFixed(2) + ')' : ''));
        if (D.hits(D.pre.x, D.pre.z, tx, tz)) r.push('wall');
        if (D.tower(tx, tz)) r.push('tower'); if (st && D.steep(tx, tz, st)) r.push('steep'); if (D.flank(tx, tz)) r.push('flank');
        if (st && st.f > D.ref + 0.3 && D.narrow(tx, tz, st)) r.push('narrow'); }
      why = (w.__isleDbg.tr ? w.__isleDbg.tr.map((t) => t[0] + ' ' + (+t[1]).toFixed(3) + ',' + (+t[2]).toFixed(3) + (t[3] !== undefined ? (t[3] ? ' ok' : ' NO') : '')).join(' > ') + ' | ' : '') + `pre ${D ? D.pre.x.toFixed(3) + ',' + D.pre.z.toFixed(3) : ''} stop@${i} at ${C.position.x.toFixed(2)},${C.position.z.toFixed(2)} feet ${(b.camBaseY - EYE).toFixed(2)} [${r.join('+') || (D ? 'judges pass: a push' : 'no dbg')}]`;
    }
    px = C.position.x; pz = C.position.z;
  }
  w.__isleDbg = null; b.keys.KeyW = false;
  if (walked < 0.6 * secs) stops++;
  log(`yaw ${yaw.toFixed(2)}: ${walked.toFixed(2)} m, feet ${sy.toFixed(2)} -> ${(b.camBaseY - EYE).toFixed(2)}${back ? ' back ' + back : ''} ${why}`);
}
log('headings under', (0.6 * secs).toFixed(1), 'm:', stops, 'of', n);
// what the walk's wall grid holds on the strip west of him (x −0.1 … −1.6): a wall crossing each 0.1 m step west, at knee … head
if (Q.get('walls') !== '0') {
  const S2 = b.ISLE_SITE, f0 = fy;
  for (const dz of [-0.8, -0.4, 0, 0.4, 0.8]) {
    const row = [];
    for (let x = fx + 0.2; x > fx - 1.4; x -= 0.1) {
      const hs = [0.45, 0.8, 1.0, 1.25, 1.6].map((h) => b.keepHitsWall(x, fz + dz, x - 0.1, fz + dz, f0 + h, S2) ? '#' : '.').join('');
      row.push(hs);
    }
    log(`walls z ${(fz + dz).toFixed(2)} from x ${(fx + 0.2).toFixed(2)} west by 0.1 (knee..1.6):`, row.join(' '));
  }
  const near = []; for (let x = fx + 0.2; x > fx - 1.4; x -= 0.1) near.push(b.keepWallNear(x, fz, b.FORT_BODY, f0 + 0.34, f0 + 1.75, S2) ? 'W' : '.');
  log('keepWallNear (body', b.FORT_BODY, ') along z', fz, ':', near.join(''));
}
if (Q.get('walls') !== '0') {
  const S2 = b.ISLE_SITE; log('wall cells (r 0.06, feet+0.34..1.75) x', (fx + 0.4).toFixed(2), 'west by 0.1; rows z by 0.1:');
  for (let z = fz - 1.0; z <= fz + 1.01; z += 0.1) { let r = ''; for (let x = fx + 0.4; x > fx - 1.4; x -= 0.1) r += b.keepWallNear(x, z, 0.06, fy + 0.34, fy + 1.75, S2) ? '#' : '.'; log(`  z ${z.toFixed(2)} ${r}`); }
}
