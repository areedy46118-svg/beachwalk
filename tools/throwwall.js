/* (a stone thrown at the sand wall meets its drawn face, and lands on the sand with its sound — 2026-11-28) */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) await sleep(100);
for (let i = 0; i < 200 && !b.rockGroupS().children.length; i++) { b.frame(1); await sleep(50); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text()); w.__clockOn();
const C = b.camera, PP = b.physPropsS(), stone = PP.find((p) => p.mesh && p.mesh.parent === b.scene && Math.hypot(p.mesh.position.x - 9.5, p.mesh.position.z + 2) < 1.5);
w.__propHitLog = [];
for (const [name, yaw, pitch] of [['at the wall', -Math.PI / 2, 0.15], ['onto the sand', Math.PI, -0.1]]) {
  stone.mesh.position.set(11.5, 0.3, -2); stone.vel.set(0, 0, 0);
  C.position.set(12.6, 1.7, -2); b.camBaseY = 1.7; for (let i = 0; i < 6; i++) w.__adv(1);
  b.grabS(stone); for (let i = 0; i < 12; i++) { b.look(yaw, pitch); w.__adv(1); }
  let maxX = -99; b.throwHeldS(); const tr = []; for (let i = 0; i < 150; i++) { w.__adv(1); maxX = Math.max(maxX, stone.mesh.position.x); if (i % 8 === 0) tr.push(`${stone.mesh.position.y.toFixed(2)}/${stone.vel.length().toFixed(1)}`); }
  log('  trace y/speed:', tr.join(' '), '| hitAt', stone.hitAt, 'everHeld', stone.everHeld, 'thrown', stone.thrown, 'asleep', stone.asleep);
  log(`${name}: furthest x ${maxX.toFixed(2)} (you are held at x ${b.CLIFF_BLOCK_XS().toFixed(2)}) | hits ${JSON.stringify(w.__propHitLog.splice(0).slice(0, 4))}`);
}
log('DONE');
