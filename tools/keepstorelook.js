/* (a close look at the keep's stores b0/b1 and c1/c2, 2026-11-28; &hide=1 hides the castle ones to show what is left) */
const Q = new URLSearchParams(location.search);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
const R = b.ROOM_BACK.keep; R.load(); for (let i = 0; i < 1500 && !R.ready(); i++) { b.frame(1); await sleep(30); } b.clearRoomFlags(); R.place(); for (let i = 0; i < 200; i++) { b.frame(1); await sleep(20); }
for (let i = 0; i < 200 && !b.keepStoresS().every((S) => S.mesh || S.dead); i++) { b.frame(1); await sleep(50); }
w.__clockOn(); const C = b.camera, T = b.THREE;
if (Q.get('hide')) for (const S of b.keepStoresS()) if (S.mesh) S.mesh.visible = false;
const still = (nm, from, at) => { C.position.copy(from); b.camBaseY = from.y; b.lookAt(at.x, at.y, at.z); w.__adv(2); C.position.copy(from); b.lookAt(at.x, at.y, at.z); C.updateMatrixWorld(true); b.renderer.render(b.scene, C); shot(nm, 420, 1.0); };
still('kl_b01', new T.Vector3(-6003.0, 802.8, 6021.5), new T.Vector3(-6005.5, 800.6, 6019.0));
still('kl_c12', new T.Vector3(-6002.5, 803.2, 6016.0), new T.Vector3(-6000.1, 801.0, 6013.2));
log('DONE');
