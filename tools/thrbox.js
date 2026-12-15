/* (2026-12-13) the size of the box `furnHoldBox` takes from each throne-room chair, and what is under its group */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
const RB = b.ROOM_BACK.thr; RB.load(); for (let i = 0; i < 500 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
b.clearRoomFlags(); RB.place(); for (let i = 0; i < 160; i++) { b.frame(1); await sleep(20); }
const T = b.THREE;
for (const F of b.thrFurn.filter((F) => F.kind === 'chair').slice(0, 4)) {
  const g = F.prop.mesh, P = b.furnHoldS.box(g), bb = new T.Box3(); P.forEach((p) => bb.expandByPoint(p));
  const sz = bb.getSize(new T.Vector3()); let n = 0, names = {}; g.traverse((o) => { if (o.isMesh) { n++; const k = (o.name || '?').slice(0, 18) + (o.visible ? '' : '(hid)'); names[k] = (names[k] || 0) + 1; } });
  const wb = new T.Box3().setFromObject(g); const ws = wb.getSize(new T.Vector3());
  log('chair box local', sz.x.toFixed(2), sz.y.toFixed(2), sz.z.toFixed(2), '| world box', ws.x.toFixed(2), ws.y.toFixed(2), ws.z.toFixed(2), '| meshes', n, JSON.stringify(names).replace(/"/g, "'").slice(0, 300), '| scale', g.scale.x.toFixed(2), 'pieces', F.pieces.length);
}
log('DONE');
