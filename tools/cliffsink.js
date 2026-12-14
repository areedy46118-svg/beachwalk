/* THE SAND WALL'S FOOT AS GROUND (2026-12-13, the owner: "make sure things arent clipping through where the sandwall blends to the
 * beach"). 1) `cliffToeAt` against the drawn tile itself: a ray straight down onto `cliff` at a spread of points over the slope and
 * the face's foot, along 80 m of wall — the difference logged. 2) A mutant killed by the wall with the .44 (a leg: a piece comes
 * off), the pieces and the body's joints read against the wall's surface under them after 5 s, and a still. */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
b.settings.devMode = true;
for (let i = 0; i < 90 * 60 && !b.state().introDone; i++) { b.frame(1); if (i % 20 === 0) await sleep(1); }
w.requestAnimationFrame = () => 0;
const C = b.camera, T = b.THREE || w.THREE, Z0 = -380;
C.position.set(8, 1.7, Z0); for (let i = 0; i < 20; i++) b.frame(1);
const cl = b.scene.getObjectByProperty('isMesh', true) && (() => { let c = null; b.scene.traverse((o) => { if (!c && o.isMesh && o.material && o.material.emissiveMap && o.geometry.attributes.aU) c = o; }); return c; })();
const rc = new T.Raycaster(); let n = 0, worst = 0, sum = 0, at = '';
cl.updateMatrixWorld(true);
for (let z = Z0 + 40; z > Z0 - 40; z -= 1.7) for (let x = 10.6; x < 15.9; x += 0.35) {
  rc.set(new T.Vector3(x, 6, z), new T.Vector3(0, -1, 0)); rc.far = 7;
  const h = rc.intersectObject(cl, false); if (!h.length) continue;
  const my = b.cliffToeAtS(x, z); if (!Number.isFinite(my)) continue;
  const top = h[0].point.y, d = my - top; n++; sum += Math.abs(d); if (Math.abs(d) > Math.abs(worst)) { worst = d; at = x.toFixed(2) + ',' + z.toFixed(1); }
}
log('toe vs the drawn wall:', n, 'points, mean |diff|', (sum / Math.max(1, n) * 100).toFixed(1), 'cm, worst', (worst * 100).toFixed(1), 'cm at', at, '| groundUnder at 14.5:', b.groundUnderS(14.5, Z0).toFixed(2), 'at 15.6:', b.groundUnderS(15.6, Z0).toFixed(2), 'at 8:', b.groundUnderS(8, Z0).toFixed(2));
// kills against the wall: a farmer at the slope's foot shot dead (his weapon falls too), the pieces and the weapon read against the
// ground under them after 6 s of the fake clock
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text()); w.__clockOn();
const it = b.magnumItem; b.addToInventory(it); if (b.state().equipped !== it.name) b.toggleEquip(it);
for (let i = 0; i < 30; i++) w.__adv(1);
const bone = (u, nm) => { let x = null; u.model.traverse((o) => { if (!x && o.isBone && new RegExp('(^|[_:]|rig)' + nm + '(_[a-z]+)?$').test(o.name)) x = o; }); return x; };
let k = 0;
for (const [ux, part] of [[14.0, 'LeftLeg'], [13.6, 'Spine2'], [14.6, 'Head'], [13.2, 'RightArm']]) {
  const uz = Z0 - 8 - k * 9; k++;
  const u = b.mutSpawnTest(ux, uz, 'farmer1', 0);
  for (let i = 0; i < 600 && !(u.model && u.mixer); i++) { C.position.set(9, 1.7, uz + 5); b.camBaseY = 1.7; w.__adv(1); await sleep(10); }
  for (let i = 0; i < 30; i++) w.__adv(1);
  u.st.awake = true; u.st.cool = 99; u.st.hp = 1; u.st.block = 0;
  const bn = bone(u, part);
  for (let s2 = 0; s2 < 4 && u.st.alive; s2++) { b.magAmmo = 6; for (let i = 0; i < 60 && b.magAmmoS().busy; i++) w.__adv(1); C.position.set(9.5, 1.7, uz + 4); b.camBaseY = 1.7; u.model.updateMatrixWorld(true); const m = bn.getWorldPosition(new T.Vector3()); b.lookAt(m.x, m.y, m.z); b.magAiming = true; b.magAim = 1; w.__adv(1); b.magFire(); for (let i = 0; i < 10; i++) w.__adv(1); }
  for (let i = 0; i < 360; i++) { w.__adv(1); if (i % 40 === 0) await sleep(5); }
  let deep = 0, what = '', cnt = 0;
  b.scene.traverse((o) => {
    if (!(o.isMesh || o.isSkinnedMesh) || o === cl) return;
    for (let p = o; p; p = p.parent) if (!p.visible) return;
    const bx = new T.Box3().setFromObject(o, true); if (bx.isEmpty()) return;
    const c = bx.getCenter(new T.Vector3()), s = bx.getSize(new T.Vector3());
    if (Math.hypot(c.x - ux, c.z - uz) > 3.5 || s.x > 3 || s.z > 3 || c.x < 11.5 || s.y > 2.5) return;
    const g = b.groundUnderS(c.x, c.z, bx.min.y); cnt++;
    const sink = g - bx.min.y; if (sink > deep) { deep = sink; what = (o.name || o.type) + ' at x ' + c.x.toFixed(2); }
  });
  const D = b.wpnDropsS().find((d) => d.u === u);
  let wl = 'no weapon dropped';
  if (D) { const m = D.mesh; m.updateMatrixWorld(true); const bb = new T.Box3().setFromObject(m, true), a = D.W.c.clone().addScaledVector(D.W.ax, D.W.lo).applyMatrix4(m.matrixWorld), e = D.W.c.clone().addScaledVector(D.W.ax, D.W.hi).applyMatrix4(m.matrixWorld);
    wl = 'weapon: jolt ' + (D.jKey || 'none') + ' | rests ' + !!D.done + ' | lowest over its ground ' + ((bb.min.y - b.groundUnderS((bb.min.x + bb.max.x) / 2, (bb.min.z + bb.max.z) / 2, bb.min.y)) * 100).toFixed(1) + ' cm | lies at ' + (Math.asin(Math.min(1, Math.abs(e.y - a.y) / a.distanceTo(e))) * 57.3).toFixed(0) + '° | at x ' + m.position.x.toFixed(2); }
  let jd = -9, jw = '', jn = 0; const H = u.model ? (bone(u, 'Hips') || u.model).getWorldPosition(new T.Vector3()) : u.g.position.clone();
  if (u.model) u.model.traverse((o) => { if (!o.isBone) return; const p = o.getWorldPosition(new T.Vector3()); if (p.x < 11) return; jn++; const g = b.groundUnderS(p.x, p.z, p.y); const sk = g - p.y; if (sk > jd) { jd = sk; jw = o.name.replace(/^.*[:_]/, '') + ' at x ' + p.x.toFixed(2) + ' y ' + p.y.toFixed(2) + ' ground ' + g.toFixed(2); } });
  log('   joints on the slope', jn, '| hips at x', H.x.toFixed(2), 'y', H.y.toFixed(2), '| the one deepest under its ground', (jd * 100).toFixed(1), 'cm', jw);
  log('kill', part, 'by the wall at x', ux, '| dead', !u.st.alive, '| things there', cnt, '| deepest under its ground', (deep * 100).toFixed(1), 'cm', what, '|', wl);
  C.position.set(H.x - 2.6, H.y + 1.5, H.z + 1.8); C.lookAt(H.x, H.y, H.z); C.updateMatrixWorld(true); shot('wall_' + part, 640, 1.8);
}
log('DONE');
