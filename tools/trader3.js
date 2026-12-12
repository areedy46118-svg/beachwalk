/* THE MERCHANT AT THE LIGHTHOUSE DOOR WILL NOT BE HIT EITHER (2026-12-12, the owner: "make all merchant able to kill you with the dialog
 * like i said if you attack them"). The island loaded and you set on it, stood 1.6 m in front of him (`trader3World`), a blow (the
 * line, his card), a second (the gun drawn from the live rig carried into his place, the shot, the death card) — dev mode OFF, as a
 * game. &round=1: the second is a .44 round through `traderShot` instead.
 *   PB_PORT=4243 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/trader3.js' <out> */
const Q = new URLSearchParams(location.search);
b.settings.devMode = true; b.fallbackLook = true;
for (let i = 0; i < 300 && !b.state().started; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) { b.introDone = true; b.frame(2); await sleep(20); }
b.camera.position.set(8, 1.6, -1100); b.loadIsle();
for (let i = 0; i < 400 && !(b.isleS().ready && b.ISLE_SITE.cells); i++) { b.frame(2); await sleep(100); }
b.placeOnIsle(); for (let i = 0; i < 60; i++) { b.frame(1); await sleep(10); }
const W3 = b.scene.getObjectByName('trader3');
for (let i = 0; i < 200 && !(W3 && W3.userData.placed); i++) { b.frame(1); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text()); w.__clockOn();
const T = b.THREE, C = b.camera;
log('lighthouse merchant placed', !!(W3 && W3.userData.placed), '| hit group', !!(W3 && W3.userData.hit));
if (!W3 || !W3.userData.placed) { log('DONE'); throw 0; }
W3.updateMatrixWorld(true); const tp = new T.Vector3(); W3.getWorldPosition(tp);
const fwd = new T.Vector3(Math.sin(W3.rotation.y + (W3.parent ? 0 : 0)), 0, Math.cos(W3.rotation.y)); W3.getWorldDirection(fwd); fwd.y = 0; fwd.normalize();
const eye = tp.clone().addScaledVector(fwd, 1.6); eye.y = tp.y + 1.7;
const face = () => { b.tp(eye.x, eye.y, eye.z); b.camBaseY = eye.y; b.lookAt(tp.x, tp.y + 1.3, tp.z); C.updateMatrixWorld(true); };
b.settings.devMode = false;
face(); w.__adv(2); face();
b.aimHere(); const s1 = b.traderStrike(0.5);
for (let i = 0; i < 90; i++) { face(); w.__adv(1); }
const sp = w.document.getElementById('dialog-speaker');
log('FIRST blow lands', s1, '| rage', b.TRADER_RAGE.n, 'which', b.TRADER_RAGE.which, '| dialog', b.state().dialogOpen, 'card', sp ? sp.textContent : '-');
shot('t3_line', 560, 1.0);
b.endDialog(); for (let i = 0; i < 20; i++) { face(); w.__adv(1); }
face(); b.aimHere();
const s2 = b.traderStrike(0.5);
log('SECOND blow lands', s2, '| busy', b.TRADER_RAGE.busy, 'gun', !!b.TRADER_RAGE.gun);
const de = w.document.getElementById('death'); let f = 0;
for (; f < 240 && !(de && de.classList.contains('show')); f++) { face(); w.__adv(1); if (f === 50) shot('t3_aim', 560, 1.0); }
log('DEATH CARD', de && de.classList.contains('show'), 'after', (f / 60).toFixed(2), 's | rig in his place', b.traderRigS ? b.traderRigS().parent === W3 : '?');
log('DONE');
