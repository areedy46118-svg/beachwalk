/* (the rock wall behind the start against the sand wall, from where the owner stood, 2026-11-28) */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) await sleep(100);
for (let i = 0; i < 200 && !b.rockGroupS().children.length; i++) { b.frame(1); await sleep(50); }
const C = b.camera; w.__clockOn && w.__clockOn();
const z0 = Number(new URLSearchParams(location.search).get('z') || 4.05);
C.position.set(13.78, 1.7, z0); b.camBaseY = 1.7; for (let i = 0; i < 10; i++) w.__adv ? w.__adv(1) : b.frame(1);
w.requestAnimationFrame = () => 0; C.position.set(13.78, 1.7, z0); b.look(-2.27, 0.05); C.updateMatrixWorld(true); b.renderer.render(b.scene, C); shot('rockwall', 640, 1.6);
log('DONE');
