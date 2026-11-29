/* THE SAND WALL TAKES A BLOW, AS SAND (2026-11-28, the owner: "make the sandwall able to be hit too like sand no sparks when hitting
 * sand either"). On the beach: stood 1.3 m off the cliff's foot facing it, 6 swings of each weight (`startDig`) — did the blade meet it
 * (`lastDigSurf`/a connect), sparks thrown (`__sparkN`); then 6 swings down at the open sand — sparks thrown; then the hook thrown at
 * the wall 8 times — what it bit. Stills: the swing into the wall, the hook's catch.
 *   PB_PORT=4303 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/sandwall.js' <out> */
for (let i = 0; i < 100 && !b.state().started; i++) { try { b.beginGame(); } catch (e) {} await sleep(150); }
for (let i = 0; i < 300 && !b.state().introDone; i++) await sleep(100);
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true;
for (let i = 0; i < 60; i++) { b.frame(1); await sleep(30); }
b.addToInventory(b.katanaItem); if (b.state().equipped !== b.katanaItem.name) b.toggleEquip(b.katanaItem); for (let i = 0; i < 40; i++) { b.frame(1); await sleep(30); }
w.__clockOn(); const C = b.camera, T = b.THREE;
const z0 = C.position.z - 30, X = b.CLIFF_BLOCK_XS();
const stand = (x, z) => { C.position.set(x, 1.7 + Math.max(0, b.groundUnder ? (b.groundUnder(x, z) || 0) : 0), z); b.camBaseY = C.position.y; };
stand(X - 0.3, z0); b.look(-Math.PI / 2, 0.05); for (let i = 0; i < 20; i++) w.__adv(1);
log('eye', C.position.x.toFixed(2), C.position.y.toFixed(2), C.position.z.toFixed(2), 'cliff block x', X.toFixed(2));
// what is straight ahead
{ const rc = new T.Raycaster(C.position.clone(), new T.Vector3(1, 0, 0), 0, 6); const h = rc.intersectObject(b.cliffS(), false)[0]; log('the cliff ahead at', h ? h.distance.toFixed(2) + ' m' : 'none'); }
w.__sandWallN = 0;
log('solid ray +x from the eye, far 1.5 / 2.5:', JSON.stringify(b.solidRayS(C.position.clone(), new T.Vector3(1, 0, 0), 1.5)), JSON.stringify(b.solidRayS(C.position.clone(), new T.Vector3(1, 0, 0), 2.5)), '| inRoom', b.state().inRoom, 'cliff visible', b.cliffS().visible);
const swing = async (charge) => { w.__sparkN = 0; b.startDig(charge); for (let i = 0; i < 50; i++) w.__adv(1); return w.__sparkN; };
let sw = [], sd = [];
for (let k = 0; k < 6; k++) { stand(C.position.x, z0 + k * 0.7); b.look(-Math.PI / 2, -0.05 + k * 0.04); w.__adv(2); sw.push(await swing(k % 2 ? 0.9 : 0.2)); }
log('INTO THE SAND WALL: sparks per swing', sw.join(' '), '| swings that met the wall as sand', w.__sandWallN, 'of 6');
C.updateMatrixWorld(true); b.renderer.render(b.scene, C); shot('sandwall_swing', 640, 0.9);
for (let k = 0; k < 6; k++) { stand(X - 6, z0 + k * 0.7); b.look(-Math.PI / 2, -0.7); w.__adv(2); sd.push(await swing(k % 2 ? 0.9 : 0.2)); }
log('DOWN AT THE SAND: sparks per swing', sd.join(' '));
// the hook at the wall
b.addToInventory(b.hookItem); if (b.state().equipped !== b.hookItem.name) b.toggleEquip(b.hookItem);
for (let i = 0; i < 40; i++) w.__adv(1);
const bit = [];
for (let k = 0; k < 8; k++) { stand(X - 4, z0 + k); b.look(-Math.PI / 2 + (k - 4) * 0.08, 0.05 + (k % 3) * 0.08); b.HK.st = 'idle'; b.HK.cd = 0; b.HK.armT = -1; if (!b.hookThrowS(1)) { bit.push('refused'); continue; } const to = b.HK.to; bit.push(to ? `${to.kind}/${to.surface || ''}@${to.t.toFixed(1)}` : 'nothing'); b.HK.st = 'idle'; }
log('HOOK AT THE WALL:', bit.join(' | '));
log('DONE');
