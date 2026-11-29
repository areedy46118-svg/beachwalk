/* (the first stone on the beach thrown into the water: what breaks in the air? 2026-11-28, "i heard somethig break when i threw that first rock … into the water while it was mid air") */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) await sleep(100);
for (let i = 0; i < 200 && !b.rockGroupS().children.length; i++) { b.frame(1); await sleep(50); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text()); w.__clockOn();
const C = b.camera, T = b.THREE, PP = b.physPropsS ? b.physPropsS() : null;
if (!PP) { log('no physProps export'); log('DONE'); throw 0; }
const stone = PP.find((p) => p.mesh && Math.hypot(p.mesh.position.x - 9.5, p.mesh.position.z + 2) < 1.5);
log('stone', !!stone, stone && stone.mesh.position.toArray().map((v) => v.toFixed(2)).join(','));
const log2 = []; w.__propHitLog = []; for (const p of PP) if (p.onImpact && p !== stone) { const f = p.onImpact; p.onImpact = (sp) => { log2.push(`${p.name || p.kind || (p.mesh && (p.mesh.name || p.mesh.geometry && p.mesh.geometry.type))} at ${p.mesh.position.toArray().map((v) => v.toFixed(1)).join(',')} speed ${(+sp).toFixed(1)}`); return f(sp); }; }
for (const [yaw, pitch] of [[Math.PI / 2, 0.15], [Math.PI / 2 + 0.4, 0.2], [Math.PI / 2 - 0.4, 0.1], [Math.PI / 2, 0.35]]) {
  if (stone.dead) break;
  stone.mesh.position.set(9.5, 0.3, -2); stone.vel && stone.vel.set(0, 0, 0);
  C.position.set(10.6, 1.7, -2); b.camBaseY = 1.7; for (let i = 0; i < 6; i++) w.__adv(1);
  b.grabS(stone); for (let i = 0; i < 12; i++) { b.look(yaw, pitch); w.__adv(1); }
  b.throwHeldS(); for (let i = 0; i < 150; i++) w.__adv(1);
  log(`thrown yaw ${yaw.toFixed(2)} pitch ${pitch}: it landed at ${stone.mesh.position.toArray().map((v) => v.toFixed(1)).join(',')} | its own hits ${JSON.stringify(w.__propHitLog.splice(0))} | splash ${!!stone.splashed}`);
}
log('DONE');
