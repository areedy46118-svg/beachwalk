/* WHAT BLOCKS THE RING, FROM THE OWNER'S OWN SPOT (2026-11-28, his still and readout: "TAKE THIS TEXTURE BLOCKING THE WEDDING RING OUT WHY
 * IS IT STILL HERE" — tavern, feet −12.94, 7.22, −18.56, look −1.05 rad, aim 1.0 m on). The tavern set up; at his feet, eyes at a crawl,
 * a crouch and standing, every drawn thing the look's line meets in 3 m and the line to the ring (name, parent chain, material, side,
 * visible); stills of his view. `&x=&y=&z=&yaw=` another spot.
 *   PB_PORT=4343 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/ringblock.js' <out> */
const Q = new URLSearchParams(location.search);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = true; b.fallbackLook = true;
if (Q.get('via') === 'keep') {   // (as he comes: the keep, then the hall's door — the keep's outside is built behind the window then)
  const R0 = b.ROOM_BACK.keep; R0.load(); for (let i = 0; i < 1500 && !R0.ready(); i++) { b.frame(1); await sleep(30); }
  b.clearRoomFlags(); R0.place(); for (let i = 0; i < 120; i++) { b.frame(1); await sleep(16); }
  b.startTavern(1); for (let i = 0; i < 600 && !(b.inTavernS ? b.inTavernS() : b.scene.getObjectByName('tavOutside')); i++) { b.frame(1); await sleep(16); }
  for (let i = 0; i < 300; i++) { b.frame(1); await sleep(16); }
  log('via the keep: yard', !!b.scene.getObjectByName('tavKeepOutside'), 'outside', !!b.scene.getObjectByName('tavOutside'));
} else { w.eval(await (await fetch('/tools/tavdrink.js?' + Date.now())).text()); log('tav setup', JSON.stringify(await w.__tavSetup())); }
for (let i = 0; i < 200; i++) { b.frame(1); await sleep(15); }
const T = b.THREE, C = b.camera, TX = -6000, TY = 800 + 7.52, TZ = 12000;
const fx = +(Q.get('x') || -12.94), fy = +(Q.get('y') || 7.22), fz = +(Q.get('z') || -18.56), yaw = +(Q.get('yaw') || -1.05);
let ring = null; b.scene.traverse((o) => { if (!ring && o.isMesh && /ring|Ring|diamond|Diamond/.test((o.parent && o.parent.name) + o.name) && Math.abs(o.getWorldPosition(new T.Vector3()).x - TX) < 40) ring = o; });
const rp = ring ? ring.getWorldPosition(new T.Vector3()) : null;
if (rp) log('ring at', (rp.x - TX).toFixed(2), (rp.y - TY).toFixed(2), (rp.z - TZ).toFixed(2), ring.name, '<', ring.parent && ring.parent.name, '| visible', ring.visible);
const chain = (o) => { const s = []; for (let a = o, k = 0; a && k < 4; a = a.parent, k++) s.push(a.name || a.type); return s.join(' < '); };
const vis = (o) => { for (let a = o; a; a = a.parent) if (!a.visible) return false; return true; };
const list = (eye, d, far, tag) => {
  const rc = new T.Raycaster(); rc.set(eye, d); rc.far = far; const hits = [];
  b.scene.traverse((o) => { if ((o.isMesh || o.isInstancedMesh) && o.geometry && o !== ring) { try { const arr = []; o.updateMatrixWorld(true); T.Mesh.prototype.raycast.call(o, rc, arr); for (const h of arr) { h.object = o; hits.push(h); } } catch (e) {} } });
  hits.sort((a, c) => a.distance - c.distance); const seen = new Set();
  log(`${tag}: ${hits.length} faces`);
  for (const h of hits) { const o = h.object; if (seen.has(o.uuid)) continue; seen.add(o.uuid); if (seen.size > 8) break;
    const m = Array.isArray(o.material) ? o.material[h.face ? h.face.materialIndex : 0] : o.material;
    log(`   ${h.distance.toFixed(2)} m at (${(h.point.x - TX).toFixed(2)}, ${(h.point.y - TY).toFixed(2)}, ${(h.point.z - TZ).toFixed(2)}): ${chain(o)} | mat ${m && m.name} ${m && m.type} side ${m && m.side} op ${m && m.opacity} | shown ${vis(o)} ghost ${!!o.userData.bwGhost} | uuid ${o.uuid.slice(0, 8)}`); }
};
if (Q.get('live')) {   // (on the game's own frames: its culls and the hall's hiding run, as they do for him)
  w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text()); w.__clockOn();
  for (const [eh, nm] of (Q.get('low') ? [[0.21, 'live_e021'], [-0.25, 'live_under']] : [[1.7, 'live_stand'], [1.0, 'live_crouch']])) {
    for (let i = 0; i < 40; i++) { C.position.set(TX + fx, TY + fy + eh, TZ + fz); b.camBaseY = TY + fy + 1.7; b.look(yaw, -0.08); w.__adv(1); }
    w.requestAnimationFrame = () => 0; C.position.set(TX + fx, TY + fy + eh, TZ + fz); b.look(yaw, -0.08); C.updateMatrixWorld(true); b.renderer.render(b.scene, C);
    const hid = []; b.scene.traverse((o) => { if (o.isMesh && o.parent && o.parent.name === 'bw_tavern' && !o.visible) hid.push(o.name); });
    log(nm, 'cam', (C.position.x - TX).toFixed(2), (C.position.y - TY).toFixed(2), (C.position.z - TZ).toFixed(2), '| hall meshes hidden', hid.length, JSON.stringify(hid.slice(0, 12)));
    shot(nm, 900, 1.0);
  }
}
if (Q.get('mouth')) {   // the tunnel's own section, from its axis: its sides and its floor and roof (the hall's model only)
  const tav = b.scene.getObjectByName('bw_tavern'); const rc = new T.Raycaster();
  for (const z of [-12.2, -13.0, -14.0, -15.5, -18, -21]) { const o = new T.Vector3(TX - 12.7, TY + 8.3, TZ + z), r = {};
    for (const [k, d] of [['-x', [-1, 0, 0]], ['+x', [1, 0, 0]], ['dn', [0, -1, 0]], ['up', [0, 1, 0]]]) { rc.set(o, new T.Vector3(...d)); rc.far = 6; const ms = []; b.scene.traverse((q) => { if (q.isMesh && q.parent && q.parent.name === 'bw_tavern') ms.push(q); }); const h = rc.intersectObjects(ms, false)[0]; r[k] = h ? +(k === '-x' || k === '+x' ? h.point.x - TX : h.point.y - TY).toFixed(2) : null; }
    log('tunnel at z', z, JSON.stringify(r)); }
}
if (Q.get('mouth') && rp) {   // (the line to the ring from the tunnel's mouth on in, standing: the copied keep's faces included)
  for (const z of [-11.0, -11.8, -12.6, -13.4, -14.5, -16]) { const eye = new T.Vector3(TX - 12.7, TY + 7.25 + 1.7, TZ + z), d = rp.clone().sub(eye), L = d.length(); list(eye, d.normalize(), L - 0.05, `mouth z ${z} to the ring (${L.toFixed(2)} m)`); }
}
w.requestAnimationFrame = () => 0;
for (const eh of [0.5, 0.95, 1.6]) {
  const eye = new T.Vector3(TX + fx, TY + fy + eh, TZ + fz);
  for (const pit of [0, -0.25]) { const d = new T.Vector3(-Math.sin(yaw) * Math.cos(pit), Math.sin(pit), -Math.cos(yaw) * Math.cos(pit)); list(eye, d, 3, `eye +${eh} look ${yaw} pitch ${pit}`); }
  if (rp) { const d = rp.clone().sub(eye), L = d.length(); list(eye, d.normalize(), L - 0.05, `eye +${eh} to the ring (${L.toFixed(2)} m)`); }
}
// the bore's roof over his feet, and what the walk thinks the eye may be (the tavern's floor and roof there)
{ const rc = new T.Raycaster(); rc.set(new T.Vector3(TX + fx, TY + fy + 0.3, TZ + fz), new T.Vector3(0, 1, 0)); rc.far = 6; const hs = []; b.scene.traverse((o) => { if (o.isMesh && o.geometry && o.name !== 'hitProxy') { try { const arr = []; T.Mesh.prototype.raycast.call(o, rc, arr); for (const h of arr) hs.push([+(h.point.y - TY - fy).toFixed(2), o.name]); } catch (e) {} } }); hs.sort((a, c) => a[0] - c[0]); log('over his feet (m above them):', JSON.stringify(hs.slice(0, 5)));
  try { const ti = b.tavInfoS(); log('the walk there: floors', JSON.stringify(b.keepCellAtS ? b.keepCellAtS(TX + fx, TZ + fz, b.TAV_SITE) : null), '| eye now', b.playerEyeS ? b.playerEyeS() : '?'); } catch (e) { log('walk ask failed', e.message); } }
for (const [eh, nm] of (Q.get('hi') ? [[3.0, 'his_e30'], [3.8, 'his_e38'], [4.6, 'his_e46']] : [[1.6, 'his_stand'], [2.3, 'his_jump']])) {
  C.position.set(TX + fx, TY + fy + eh, TZ + fz); b.camBaseY = C.position.y; b.look(yaw, -0.1); C.updateMatrixWorld(true);
  b.renderer.render(b.scene, C); shot(nm, 700, 1.0);
}
// stills: his view, crouched
for (const [eh, nm] of [[0.95, 'his_view'], [0.5, 'his_crawl']]) {
  C.position.set(TX + fx, TY + fy + eh, TZ + fz); b.camBaseY = C.position.y; b.look(yaw, -0.1); C.updateMatrixWorld(true);
  b.renderer.render(b.scene, C); shot(nm, 900, 1.0);
}
if (Q.get('mouth') && rp) {   // stills: down the tunnel from its mouth, and out of the window toward the tunnel's side
  w.requestAnimationFrame = () => 0;
  C.position.set(TX - 12.7, TY + 7.42 + 1.7, TZ - 11.9); C.lookAt(rp.x, rp.y + 0.3, rp.z); C.updateMatrixWorld(true); b.renderer.render(b.scene, C); shot('mouth_view', 900, 1.0);
  C.position.set(TX - 1.42, TY + 1.6, TZ - 13.0); C.lookAt(TX - 14, TY + 6, TZ - 16); C.updateMatrixWorld(true); b.renderer.render(b.scene, C); shot('window_side', 900, 1.0);
}
log('DONE');
