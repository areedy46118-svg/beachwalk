/* THE TUNNEL TO THE CHURCH, LOOKED DOWN (2026-12-14, the owner: "IN THIS TUNNEL FIX THE LIGHTING THE REFLECTION SHOULD LOOK BETTER MAKE
 * THIS MORE ATMOSPHERIC ADD A LIL FOG WHISPS ON THE GROUND TOO"): in by the real place, the glowstick in hand, stills down the bore at
 * the entry and part way, and the same with the new air off (`&old=1`).   PB_PORT=4266 PB_WAIT=400 sh tools/probe.sh 'evalFile&f=/tools/uctunnel.js' <out> */
const qs = new URLSearchParams(location.search), C = b.camera;
for (let i = 0; i < 100 && !b.state().started; i++) { try { b.beginGame(); } catch (e) {} await sleep(150); }
for (let i = 0; i < 300 && !b.state().introDone; i++) await sleep(100);
b.settings.devMode = true;
if (qs.get('nodet') === '1') w.__ucDetOff = 1;
const R = b.ROOM_BACK.uc; R.load(); for (let i = 0; i < 600 && !R.ready(); i++) await sleep(50);
b.clearRoomFlags(); R.place(); await sleep(3000);
try { b.gainGlowstick(); } catch (e) { log('no glowstick', e.message); }
if (qs.get('old') === '1') { b.UC_ATMO.mist = 0; b.UC_ATMO.scat = 0; if (b.UC.beaconRefl === undefined) {} w.__noRefl = 1; }
const U = b.UC, E = U.spots.entry, A = U.spots.altar, X = b.UC_X, Y = b.UC_Y, Z = b.UC_Z;
log('entry', E.x.toFixed(1), E.y.toFixed(1), E.z.toFixed(1), '| altar', A.x.toFixed(1), A.y.toFixed(1), A.z.toFixed(1), '| water', JSON.stringify(U.water));
w.requestAnimationFrame = () => 0; await sleep(100);
log('det org', U.detail && U.detail.org.value.toArray().map((v) => v.toFixed(1)).join(','), 'tex', U.detail && U.detail.tex && U.detail.tex.image && U.detail.tex.image.width, 'room at', X, Y, Z);
const at = (k, dy, pitch) => { const x = E.x + (A.x - E.x) * k, z = E.z + (A.z - E.z) * k; C.position.set(X + x, Y + E.y + 1.62 + dy, Z + z); b.camBaseY = C.position.y; b.lookAt(X + A.x, Y + A.y + 0.4 + pitch, Z + A.z); };
const views = [];
for (const [nm, k, dy, pi] of [['t_entry', 0, 0, -1.0], ['t_mid', 0.3, 0, -1.2], ['t_far', 0.55, 0, -0.8]]) views.push([nm, () => at(k, dy, pi)]);
// in the church: from the altar back down the nave, and from part way up it to the altar
views.push(['c_back', () => { C.position.set(X + A.x + (E.x - A.x) * 0.06, Y + A.y + 1.7, Z + A.z + (E.z - A.z) * 0.06); b.camBaseY = C.position.y; b.lookAt(X + E.x, Y + A.y + 1.2, Z + E.z); }]);
views.push(['c_altar', () => { C.position.set(X + A.x + (E.x - A.x) * 0.2, Y + A.y + 1.7, Z + A.z + (E.z - A.z) * 0.2); b.camBaseY = C.position.y; b.lookAt(X + A.x, Y + A.y + 1.0, Z + A.z); }]);
const wallAt = (k, side) => { const T = b.THREE, x = X + E.x + (A.x - E.x) * k, z = Z + E.z + (A.z - E.z) * k, y = Y + A.y + 1.7;
  const rc = new T.Raycaster(new T.Vector3(x, y, z), new T.Vector3(qs.get('ax') ? +qs.get('ax') : 0.55, -0.25, side).normalize(), 0.1, 30); rc.camera = C; const h = rc.intersectObject(b.undercroft, true).find((q) => q.object.visible && q.object.material && !q.object.material.transparent);
  if (!h) return () => {}; const P = h.point; return () => { C.position.set(P.x, P.y + 0.1, P.z - side * 1.5); b.camBaseY = C.position.y; b.lookAt(P.x, P.y, P.z); }; };
views.push(['c_wall', wallAt(0.88, 1)], ['c_wall2', wallAt(0.8, -1)]);
if (qs.get('exp')) { const ex = +qs.get('exp'); for (const v of views.slice(-2)) { const f0 = v[1]; v[1] = () => { b.renderer.toneMappingExposure = ex; f0(); }; } }
for (const [nm, f] of views) for (const on of [1, 0]) {
  b.UC_ATMO.mist = on ? 2.4 : 0; if (U.shell) U.shell.material.color.setHex(on ? 0x120e0a : 0x000000);
  f(); for (let i = 0; i < 6; i++) b.frame(1); f();
  if (qs.get('dg')) b.undercroft.traverse((o) => { if (!o.isMesh) return; for (const m of (Array.isArray(o.material) ? o.material : [o.material])) { const P = b.renderer.properties.get(m); if (P.uniforms && P.uniforms.uUcDetK && P.uniforms.uUcDetK.value > 0) P.uniforms.uUcDetGain.value = +qs.get('dg'); if (qs.get('lv0') && (w.__lvl = (w.__lvl || 0) + 1) < 12) log('K>0', m.name, m.userData.bwKind, P.uniforms.uUcDetK.value, 'same obj as mat?', P.uniforms.uUcDetK === (m.userData.__u || {}).k, 'uuid', m.uuid.slice(0, 6)); } }); if (U.beaconRefl && !on) U.beaconRefl.visible = false; b.renderer.render(b.scene, C); shot(nm + (on ? '' : '_off')); await sleep(200); }
b.UC_ATMO.mist = 2.4;
if (0) for (const [nm, k, dy, pi] of [['t_entry', 0, 0, -1.0], ['t_entry_level', 0, 0, 0.2], ['t_mid', 0.3, 0, -1.2], ['t_far', 0.55, 0, -0.8]]) {
  at(k, dy, pi); for (let i = 0; i < 6; i++) b.frame(1); at(k, dy, pi); b.renderer.render(b.scene, C); shot(nm); await sleep(200); }
log('refl', JSON.stringify(U.beaconRefl ? { vis: U.beaconRefl.visible, op: +U.beaconRefl.material.opacity.toFixed(2), at: U.beaconRefl.position.toArray().map((v) => +v.toFixed(1)) } : null), '| fog ground', JSON.stringify(b.FOG_GROUND || null));
log('DONE');
