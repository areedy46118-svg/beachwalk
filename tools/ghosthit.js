/* (a stone thrown through the beach spot that a keep barrel's LOCAL numbers name: does a keep store break? 2026-11-28) */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) await sleep(100);
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text()); w.__clockOn();
// the keep loaded (its stores made) and then back on the beach
const R = b.ROOM_BACK.keep; R.load(); for (let i = 0; i < 1500 && !R.ready(); i++) { b.frame(1); await sleep(30); } b.clearRoomFlags(); R.place(); for (let i = 0; i < 100; i++) { b.frame(1); await sleep(20); }
for (let i = 0; i < 300 && !(b.keepStoresS().length && b.keepStoresS().every((S) => S.mesh || S.dead)); i++) { b.frame(1); await sleep(30); }
b.clearRoomFlags(); const C = b.camera; C.position.set(4, 1.7, 30); b.camBaseY = 1.7; for (let i = 0; i < 20; i++) w.__adv(1);
const PP = b.physPropsS(), stone = PP.find((p) => p.mesh && p.mesh.parent === b.scene && Math.hypot(p.mesh.position.x - 9.5, p.mesh.position.z + 2) < 1.5);
const L = b.keepStoresS(); log('keep stores made', L.length, 'standing', L.filter((S) => !S.dead).length);
for (const S of L) { if (S.dead) continue; const lx = S.box.getCenter(new b.THREE.Vector3()); const x = lx.x + 6000, z = lx.z - 6000, y = lx.y - 800;
  stone.mesh.position.set(x - 1.2, y, z); stone.vel.set(9, 0.5, 0); stone.held = false; stone.thrown = true; for (let i = 0; i < 20; i++) w.__adv(1); }
log('after stones through every store\'s local spot on the beach: standing', L.filter((S) => !S.dead).length, 'of', L.length);
log('DONE');
