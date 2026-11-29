/* "THE SWING AT ELEVEDORS DOESNT SPAWN EVEN ON A FRESH GAME I JUST TESTED IT" (2026-11-29). The earlier checks (`swingcheck.js`,
 * `swingload.js`) ran in DEV MODE and teleported in. This one is a game: dev off, down the beach in 8 m steps from the pavilion to his
 * gully, then up it to the yard at a walk — then: is the swing built, is every parent shown, the seat's place and its pendulum, what is
 * drawn under it, and stills of the yard from the gate and from the porch.   PB_PORT=4851 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/swingreal.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = false; b.fallbackLook = true;
const C = b.camera;
let trapped = false; const hides = [];
{ const P = b.THREE.Object3D.prototype, K = Symbol('vis'); const seen = new Set();
  Object.defineProperty(P, 'visible', { configurable: true, get() { return this[K] !== undefined ? this[K] : true; }, set(x) {
    if (!x && this[K] !== false && this.type === 'Group' && this.position && Math.abs(this.position.x - 26.5) < 4 && Math.abs(this.position.z + 724.2) < 4 && hides.length < 6) {
      const st = (new Error().stack || '').split('\n').slice(2, 7).map((l) => l.trim().replace(/https?:\/\/[^/]+\//, '').slice(0, 80)).join(' < ');
      if (!seen.has(st)) { seen.add(st); hides.push(st); } }
    this[K] = x; } }); }
const trap = () => { const S0 = b.elvSwingS && b.elvSwingS(); if (!S0 || trapped) return; trapped = true; let v = S0.g.visible;
  Object.defineProperty(S0.g, 'visible', { configurable: true, get: () => v, set: (x) => { if (!x && v && hides.length < 4) hides.push((new Error().stack || '').split('\n').slice(2, 6).map((l) => l.trim().replace(/https?:\/\/[^/]+\//, '').slice(0, 90)).join(' < ')); v = x; } });
  log('trap set, swing shown at the time: ' + v); };
for (let z = -500; z >= -700; z -= 8) { b.tp(9.4, 1.7, z); for (let i = 0; i < 8; i++) { trap(); b.frame(1); await sleep(8); } }
for (let i = 0; i < 120; i++) { b.frame(1); await sleep(12); }
const walkTo = async (x, z) => { for (let i = 0; i < 900; i++) { const dx = x - C.position.x, dz = z - C.position.z, d = Math.hypot(dx, dz); if (d < 0.05) break; const st = Math.min(0.06, d); C.position.x += dx / d * st; C.position.z += dz / d * st; b.frame(1); if (i % 20 === 0) await sleep(1); } };
C.position.set(9.4, 1.7, -702); b.camBaseY = 1.7; for (let i = 0; i < 30; i++) b.frame(1);
for (const [x, z] of [[12.2, -702.6], [14.2, -703.4], [15.7, -704.3], [17.2, -705.5], [18.8, -706.8], [20.4, -707.9], [22.0, -708.9], [23.8, -709.8]]) await walkTo(x, z);
for (let i = 0; i < 120; i++) { b.frame(1); await sleep(10); }
const S = b.elvSwingS ? b.elvSwingS() : null;
if (!S) { log('NO SWING BUILT | elvSwingS hook ' + !!b.elvSwingS); log('DONE'); throw 0; }
const chain = []; for (let a = S.g; a; a = a.parent) chain.push((a.name || a.type) + (a.visible ? '' : '(HIDDEN)'));
const p = S.seat.getWorldPosition(new b.THREE.Vector3());
let n = 0, hid = 0; S.g.traverse((o) => { if (o.isMesh) { n++; if (!o.visible) hid++; } });
log(`swing: ${n} meshes (${hid} hidden) | seat at (${p.x.toFixed(2)}, ${p.y.toFixed(2)}, ${p.z.toFixed(2)}) | ang ${S.ang} w ${S.w} amp ${S.amp} | rider ${!!S.rider} | chain ${chain.join('<')}`);
{ const g = S.g, mw = new b.THREE.Vector3().setFromMatrixPosition(g.matrixWorld); log(`swing group: bwCulled ${g.userData.bwCulled} bwCullR ${g.userData.bwCullR} bwCullN ${g.userData.bwCullN} | matrixWorld at (${mw.x.toFixed(1)}, ${mw.y.toFixed(1)}, ${mw.z.toFixed(1)}) | position (${g.position.x.toFixed(1)}, ${g.position.y.toFixed(1)}, ${g.position.z.toFixed(1)}) | parent visible ${g.parent.visible} bwCulled ${g.parent.userData.bwCulled}`); }
log('who hid it: ' + (hides.length ? hides.join(' || ') : 'nobody after the trap'));
log(`SWING SHOWN: ${chain.every((c) => !c.endsWith('(HIDDEN)')) && hid === 0 ? 'yes' : 'NO'}`);
log(`dev ${b.settings.devMode} | camera (${C.position.x.toFixed(1)}, ${C.position.y.toFixed(1)}, ${C.position.z.toFixed(1)})`);
w.requestAnimationFrame = () => 0;
for (const [name, cx, cy, cz] of [['yard_gate', 23.8, p.y + 1.4, -709.8], ['yard_near', p.x + 4.5, p.y + 1.2, p.z - 1.5]]) {
  C.position.set(cx, cy, cz); C.lookAt(p.x, p.y + 1.0, p.z); C.updateMatrixWorld(true); b.renderer.render(b.scene, C); shot('sw_' + name, 640, 1.6); await sleep(50);
}
log('DONE');
