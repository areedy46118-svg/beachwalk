/* WHAT OF THE TAVERN STANDS OUTSIDE ITS WINDOW WALL (2026-12-12): every mesh under the hall (not the keep's copy, `TAV_YARDS.G`, not
 * `tavOutside`) whose bounds reach past the end wall's outer plane (hall-local z < -13.6) — name, material, bounds, faces, visible.
 *   PB_PORT=4243 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/tavoutside.js' <out> */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
const RB = b.ROOM_BACK.tav; RB.load(); for (let i = 0; i < 400 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
b.clearRoomFlags(); RB.place(); for (let i = 0; i < 90; i++) { b.frame(1); await sleep(20); }
for (let i = 0; i < 600 && !b.TAV_YARDS.on; i++) { b.frame(1); await sleep(40); }
const T = b.THREE, X = -6000, Z = 12000, KO = b.TAV_YARDS.G, TO = b.scene.getObjectByName('tavOutside');
const fl0 = b.tavInfoS().floor(X - 1.4, Z - 10, 810), fl = typeof fl0 === 'number' ? fl0 : fl0.f;
const root = b.scene.getObjectByName('tavWindowSill').parent; root.updateMatrixWorld(true);
const box = new T.Box3(); const out = [];
root.traverse((o) => {
  if (!(o.isMesh || o.isSprite || o.isPoints)) return;
  for (let p = o; p; p = p.parent) if (p === KO || p === TO) return;
  box.setFromObject(o); if (box.isEmpty() || box.min.z - Z > -13.6) return;
  const f = o.geometry && (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3;
  out.push(`${o.name || '?'} [${o.type}] mat ${(o.material && (o.material.name || o.material.type)) || '-'} vis ${o.visible} faces ${f | 0} | x ${(box.min.x - X).toFixed(1)}..${(box.max.x - X).toFixed(1)} y ${(box.min.y - fl).toFixed(1)}..${(box.max.y - fl).toFixed(1)} z ${(box.min.z - Z).toFixed(1)}..${(box.max.z - Z).toFixed(1)}`);
});
log('OUTSIDE\n' + out.join('\n'));
{ const A = new T.Vector3(), B2 = new T.Vector3(), C2 = new T.Vector3(), rows = [];
  root.traverse((o) => { if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return; for (let p = o; p; p = p.parent) if (p === KO || p === TO) return;
    const G = o.geometry, P = G.attributes.position, I = G.index, n = (I ? I.count : P.count) / 3; let past = 0;
    for (let f = 0; f < n; f++) { const ia = I ? I.getX(f * 3) : f * 3, ib = I ? I.getX(f * 3 + 1) : f * 3 + 1, ic = I ? I.getX(f * 3 + 2) : f * 3 + 2;
      A.fromBufferAttribute(P, ia).applyMatrix4(o.matrixWorld); B2.fromBufferAttribute(P, ib).applyMatrix4(o.matrixWorld); C2.fromBufferAttribute(P, ic).applyMatrix4(o.matrixWorld);
      if ((A.z + B2.z + C2.z) / 3 - Z < -13.78) past++; }
    if (past) rows.push(`${o.name} ${o.parent && o.parent.name} ghost ${!!o.userData.bwGhost} indexed ${!!I} faces ${n | 0} past ${past} drawRange ${G.drawRange.count}`); });
  log('PASTFACES\n' + rows.join('\n')); }
log('DONE');
