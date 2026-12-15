/* WHERE THE LIGHTHOUSE STANDS BEFORE ITS ISLAND IS IN (2026-12-13, the owner: "its not on the island and the height it usually
 * is sometimes … look from elvedors hous"). From Elvédor's porch toward the lantern, before the island's model has loaded and
 * after: the lighthouse group's place, what of it is drawn, and a still each time. */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
b.settings.devMode = true;
for (let i = 0; i < 90 * 60 && !b.state().introDone; i++) { b.frame(1); if (i % 20 === 0) await sleep(1); }
w.requestAnimationFrame = () => 0;
const C = b.camera, LH = b.lighthouse, T = b.THREE || w.THREE;
const AX = { x: -4.5, y: 41.8, z: -1275 };
const tell = (tag) => {
  let vis = 0, all = 0; LH.traverse((o) => { if (o.isMesh || o.isSprite || o.isPoints) { all++; let v = true; for (let p = o; p; p = p.parent) if (!p.visible) { v = false; break; } if (v) vis++; } });
  const lp = new T.Vector3(); (b.lampCoreS ? b.lampCoreS() : LH).getWorldPosition(lp);
  log(tag, '| isle ready', b.isleS().ready, '| group at', LH.position.toArray().map((v) => v.toFixed(1)).join(','), 'children', LH.children.length, 'drawables', all, 'shown', vis, '| group visible', LH.visible);
};
const rc = new T.Raycaster(); rc.camera = C;
const floorAt = (x, z) => { rc.set(new T.Vector3(x, 80, z), new T.Vector3(0, -1, 0)); const h = rc.intersectObjects(b.scene.children, true).find((q) => q.object.visible && q.object.isMesh && !q.object.material.transparent); return h ? h.point.y : 0; };
const SPOTS = [[28.0, -716.4], [24.5, -712], [36, -706], [30, -728]];
const look = async (tag) => {
  for (const [x, z] of SPOTS) {
    const y = floorAt(x, z) + 1.7;
    for (let i = 0; i < 30; i++) { C.position.set(x, y, z); C.lookAt(AX.x, AX.y, AX.z); C.updateMatrixWorld(true); b.frame(1); if (i % 10 === 0) await sleep(5); }
    C.position.set(x, y, z); C.lookAt(AX.x, AX.y, AX.z); C.updateMatrixWorld(true);
    const v = new T.Vector3(AX.x, AX.y, AX.z).project(C);
    log(tag, 'from', x, z, 'eye', y.toFixed(1), '| lamp on screen', v.x.toFixed(2), v.y.toFixed(2));
    shot(tag + '_' + x + '_' + (-z), 640, 1.5);
  }
};
tell('at the start'); await look('lho_before');
if (!b.isleS().ready) { b.loadIsle(); for (let i = 0; i < 600 && !b.isleS().ready; i++) { b.frame(1); await sleep(100); } }
tell('island in'); await look('lho_after');
log('DONE');
