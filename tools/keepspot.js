/* (a look at the sea keep's spot where slides and bodies passed `Object_14`, 2026-11-27: x -6004, z 6025-6034) */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
const R = b.ROOM_BACK.keep; R.load(); for (let i = 0; i < 1500 && !R.ready(); i++) { b.frame(1); await sleep(30); } b.clearRoomFlags(); R.place(); for (let i = 0; i < 200; i++) { b.frame(1); await sleep(20); }
w.__clockOn(); const C = b.camera, T = b.THREE;
// the walk's floor and the drawn things along a line across the spot, at knee height
const fl = (x, z) => { const f = b.keepFloorS ? b.keepFloorS(x, z) : null; return f; };
for (const [x, z, yaw, nm] of [[-5999.5, 6029, Math.PI / 2, 'east_look_west'], [-6003.7, 6022, 0, 'south_look_north'], [-6008, 6029, -Math.PI / 2, 'west_look_east']]) {
  C.position.set(x, 802.4, z); b.camBaseY = 802.4; b.look(yaw, -0.35); w.__adv(2); C.position.set(x, 802.4, z); b.look(yaw, -0.35); C.updateMatrixWorld(true); b.renderer.render(b.scene, C); shot('keep_' + nm, 560, 1.0);
}
// what Object_14 is: its box
b.scene.traverse((o) => { if (o.name === 'Object_14' || o.name === 'Object_16') { const bx = new T.Box3().setFromObject(o); log(o.name, 'box', bx.min.x.toFixed(1), bx.min.y.toFixed(1), bx.min.z.toFixed(1), '->', bx.max.x.toFixed(1), bx.max.y.toFixed(1), bx.max.z.toFixed(1), 'tris', (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3); } });
// across the spot at knee height (0.6 over 800.3), the first thing drawn, west from x -5999
for (const z of [6025, 6027, 6029, 6031, 6033]) { const h = b.worldDrawnHit(new T.Vector3(-5999, 800.9, z), new T.Vector3(-1, 0, 0), 12, 0.01); log('z', z, 'knee ray west from -5999 hits', h ? (h.hit.object.name + ' at x ' + h.point.x.toFixed(2) + ' n ' + h.hit.face.normal.clone().transformDirection(h.hit.object.matrixWorld).toArray().map((v) => v.toFixed(2)).join(',')) : 'nothing'); }
log('DONE');
