/* (Elvédor's tree swing after a load, 2026-11-28, the owner: "make sure the swing spawns too": built?, its chain shown?, where; and a still at it) */
b.settings.devMode = true;
for (let i = 0; i < 300 && !b.state().started; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) { b.introDone = true; b.frame(2); await sleep(20); }
const C = b.camera;
for (let i = 0; i < 600 && !(b.houseWorldS() && b.houseWorldS().userData.merged); i++) { C.position.set(24, 0, -712); b.camBaseY = 1.7; b.frame(1); await sleep(10); }
w.__clockOn && w.__clockOn();
const walkTo = async (x, z) => { for (let i = 0; i < 900; i++) { const dx = x - C.position.x, dz = z - C.position.z, d = Math.hypot(dx, dz); if (d < 0.05) break; const st = Math.min(0.06, d); C.position.x += dx / d * st; C.position.z += dz / d * st; b.frame(1); if (i % 20 === 0) await sleep(1); } };
C.position.set(9.4, 1.7, -702); b.camBaseY = 1.7; for (let i = 0; i < 30; i++) b.frame(1);
for (const [x, z] of [[12.2, -702.6], [14.2, -703.4], [15.7, -704.3], [17.2, -705.5], [18.8, -706.8], [20.4, -707.9], [22.0, -708.9], [23.8, -709.8]]) await walkTo(x, z);
for (let i = 0; i < 60; i++) { b.frame(1); await sleep(10); }
const S = b.elvSwingS(); if (!S) { log('NO SWING BUILT'); log('DONE'); throw 0; }
const chain = []; for (let a = S.g; a; a = a.parent) chain.push((a.name || a.type) + (a.visible ? '' : '(HIDDEN)'));
const p = S.seat.getWorldPosition(new b.THREE.Vector3());
{ let n = 0, m = []; S.g.traverse((o) => { if (o.isMesh) { n++; if (m.length < 3) m.push((o.material && o.material.type) + ' vis ' + o.visible + ' op ' + (o.material && o.material.opacity) + ' cw ' + (o.material && o.material.colorWrite) + ' layers ' + o.layers.mask); } }); log('meshes', n, m.join(' | '), '| g scale', S.g.scale.toArray().join(','), 'ground there', b.groundUnder ? b.groundUnder(S.g.position.x, S.g.position.z) : '?'); }
log('swing seat at', p.x.toFixed(2), p.y.toFixed(2), p.z.toFixed(2), '| chain', chain.join('<'), '| children', S.g.children.length, '| rider', !!S.rider);
{ const T = b.THREE; for (const [dx, dz] of [[0, 0], [0.5, 0], [-0.5, 0], [0, 0.6]]) { const O = new T.Vector3(p.x + dx, p.y + 6, p.z + dz), h = b.worldDrawnHitS(O, new T.Vector3(0, -1, 0), 12, 0); log('drawn under the seat', dx, dz, h ? (h.hit.object.name || h.hit.object.type) + '<' + ((h.hit.object.parent && h.hit.object.parent.name) || '') + ' at y ' + h.point.y.toFixed(2) : 'nothing', '| seat y', p.y.toFixed(2)); } }
w.requestAnimationFrame = () => 0;

S.g.updateMatrixWorld(true); { let bb = new b.THREE.Box3().setFromObject(S.g); log('swing box', bb.min.toArray().map((v) => v.toFixed(2)).join(','), '->', bb.max.toArray().map((v) => v.toFixed(2)).join(',')); }
C.position.set(p.x + 4.5, p.y + 1.2, p.z - 1.5); C.lookAt(p.x, p.y + 0.9, p.z); C.updateMatrixWorld(true); b.renderer.render(b.scene, C); shot('swing', 640, 1.3);
{ const keep = []; for (const o of b.scene.children) { keep.push([o, o.visible]); if (o !== S.g.parent) o.visible = false; } const kk = []; for (const o of S.g.parent.children) { kk.push([o, o.visible]); if (o !== S.g) o.visible = false; } const bg = b.scene.background; b.scene.background = new b.THREE.Color(0xffffff); const ov = b.scene.overrideMaterial; b.scene.overrideMaterial = new b.THREE.MeshBasicMaterial({ color: 0xff0000 }); b.renderer.render(b.scene, C); shot('swing_alone', 640, 1); b.scene.overrideMaterial = ov; b.scene.background = bg; for (const [o, v] of keep) o.visible = v; for (const [o, v] of kk) o.visible = v; }
log('DONE');
