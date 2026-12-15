/* (2026-12-13) what in the throne room stops a held chair's rays: from standing spots, rays from the eye at the hold's height; the Jolt
 * hit distance beside three.js's own hits along the same line (name, material, transparent, opacity, visible). */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = true;
const RB = b.ROOM_BACK.thr; RB.load(); for (let i = 0; i < 500 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
b.clearRoomFlags(); RB.place(); for (let i = 0; i < 160; i++) { b.frame(1); await sleep(20); }
const C = b.camera, T = b.THREE, E = C.position.clone(), rc = new T.Raycaster();
const seen = {};
for (let s = 0; s < 6; s++) for (let k = 0; k < 8; k++) {
  const e = E.clone().add(new T.Vector3((s % 3 - 1) * 3, 0, (s < 3 ? -1 : 1) * 3)), a = k * Math.PI / 4;
  const u = new T.Vector3(-Math.sin(a) * 0.9, -0.5, -Math.cos(a) * 0.9).normalize();
  const t = b.furnHoldS.ray(e.x, e.y, e.z, u.x, u.y, u.z, 1.6);
  if (t === null) continue;
  rc.set(e, u); rc.far = 1.8; rc.camera = C; const hs = rc.intersectObject(b.scene, true).filter((h) => h.object.visible);
  const h = hs[0]; const key = h ? (h.object.name || h.object.parent && h.object.parent.name || '?') + ' | ' + (h.object.material && h.object.material.name) + ' tr ' + !!(h.object.material && h.object.material.transparent) + ' op ' + (h.object.material && h.object.material.opacity) : 'NOTHING DRAWN';
  seen[key] = (seen[key] || 0) + 1;
  if (seen[key] === 1) log('jolt t', t.toFixed(2), '| three', h ? h.distance.toFixed(2) : '-', '|', key);
}
log('SUMMARY', JSON.stringify(seen));
log('DONE');
