/* (the first crate is the castle's, and breaks the castle's way with its glowstick, 2026-11-28) */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) await sleep(100);
for (let i = 0; i < 400 && !(b.cratesS ? b.cratesS()[0].cp : false); i++) { b.frame(1); await sleep(50); }
const c = b.cratesS()[0]; log('castle crate on it', !!c.cp, 't', (performance.now() / 1000).toFixed(1));
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text()); w.__clockOn();
const C = b.camera; C.position.set(c.x + 2.2, 1.7, c.z + 0.6); b.camBaseY = 1.7; b.lookAt(c.x, 0.4, c.z); for (let i = 0; i < 4; i++) w.__adv(1);
w.requestAnimationFrame = () => 0; b.lookAt(c.x, 0.4, c.z); C.updateMatrixWorld(true); b.renderer.render(b.scene, C); shot('firstcrate', 520, 1.4); w.requestAnimationFrame = (f) => setTimeout(f, 16);
const n0 = b.shBoardsS.length; b.breakCrate ? b.breakCrate(c, 0.8) : null; for (let i = 0; i < 30; i++) w.__adv(1);
log('broken', c.broken, '| boards', b.shBoardsS.length - n0, '| glowstick dropped', JSON.stringify(b.state().glowDropped ?? '?'));
log('DONE');
