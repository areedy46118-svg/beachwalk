/* THE SWING AFTER A CHECKPOINT LOAD BY HIS HOUSE (2026-11-28, the owner again: "once again no swing when i show up to elvedors" — a fresh
 * game has it, `tools/swingcheck.js`): walked to his yard, a checkpoint saved there, the page reloaded into it as a death or a load
 * does (`beachwalk.load`), and then: is the swing built, every ancestor shown, its pendulum a number, its seat where it hangs, drawn.
 *   PB_PORT=4750 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/swingload.js' <out> */
const F = document.getElementById('g');
const swingState = (b) => { const S = b.elvSwingS && b.elvSwingS(); if (!S) return 'NOT BUILT';
  const chain = []; for (let a = S.g; a; a = a.parent) chain.push((a.name || a.type) + (a.visible ? '' : '(HIDDEN)'));
  const p = S.seat.getWorldPosition(new b.THREE.Vector3()); let meshes = 0, shown = 0; S.g.traverse((o) => { if (o.isMesh) { meshes++; if (o.visible) shown++; } });
  return `built | chain ${chain.join('<')} | ang ${S.ang} w ${S.w} tw ${S.tw} | seat (${p.x.toFixed(2)}, ${p.y.toFixed(2)}, ${p.z.toFixed(2)}) | meshes ${shown}/${meshes} | rot ${S.g.rotation.x.toFixed(2)},${S.g.rotation.y.toFixed(2)},${S.g.rotation.z.toFixed(2)} | scale ${S.g.scale.x}`; };
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
const C = b.camera;
for (let i = 0; i < 900 && !(b.houseWorldS() && b.houseWorldS().userData.merged); i++) { C.position.set(24, 1.7, -712); b.camBaseY = 1.7; b.frame(1); await sleep(10); }
for (let i = 0; i < 120; i++) { C.position.set(22, 1.7, -716); b.frame(1); await sleep(10); }
log('FRESH: ' + swingState(b));
b.fishAchS().save(); await sleep(300);
log('saved: ' + !!F.contentWindow.localStorage.getItem('beachwalk.save'));
F.contentWindow.sessionStorage.setItem('beachwalk.load', 'checkpoint'); F.contentWindow.sessionStorage.setItem('beachwalk.skipIntro', '1');
F.contentWindow.location.reload();
await sleep(1500);
let w2 = null; for (let i = 0; i < 400; i++) { await sleep(100); try { w2 = F.contentWindow; if (w2.__bw && w2.__bw.state) break; } catch (e) {} }
const b2 = w2.__bw;
for (let i = 0; i < 80 && !b2.state().started; i++) { try { b2.beginGame(); } catch (e) { } await sleep(250); }
for (let i = 0; i < 1500 && !(b2.restoreS && b2.restoreS().bootHold <= 0); i++) { b2.frame(2); await sleep(20); }
for (let i = 0; i < 400; i++) { b2.frame(1); await sleep(10); }
const c2 = b2.camera.position;
log(`AFTER THE LOAD: at (${c2.x.toFixed(1)}, ${c2.z.toFixed(1)}) | ` + swingState(b2));
log('DONE');
