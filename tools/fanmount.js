/* "THE FANS ARE JUST FLOATING PROPELLERS FIX THIS" (2026-11-29, his still from the house's ground floor, readout feet 37.37, 4.19,
 * -712.34, look 2.17): the four fans' parts (`name100[2-5]_0..2`: blades, rod, motor) all in the house after it loads, and a still
 * looking up at one from where he stood.   PB_PORT=4877 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/fanmount.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = true; b.fallbackLook = true;
const C = b.camera, T = b.THREE;
for (let i = 0; i < 900 && !(b.houseWorldS && b.houseWorldS() && b.houseWorldS().children.length); i++) { C.position.set(37.37, 5.9, -712.34); b.camBaseY = 5.89; b.frame(1); await sleep(10); }
for (let i = 0; i < 60; i++) { b.frame(1); await sleep(10); }
const H = b.houseWorldS(); const parts = {};
H.traverse((o) => { const m = /^name100([2-5])_([0-2])/.exec(o.name || ''); if (m && o.isMesh) parts[m[1]] = (parts[m[1]] || '') + m[2]; });
let merged = 0; H.traverse((o) => { if (o.isMesh && o.userData && o.userData.mergedFrom) merged++; });
log('fans in the house (fan: parts kept of 0 blades, 1 rod, 2 motor): ' + JSON.stringify(parts) + ' | merged meshes ' + merged);
for (let a = H; a; a = a.parent) { a.visible = true; if (a.userData) a.userData.bwCulled = false; }
H.traverse((o) => { if (o.userData && o.userData.bwCulled) { o.visible = true; o.userData.bwCulled = false; } });
C.position.set(37.37, 4.19 + 1.7, -712.34); b.camBaseY = C.position.y; b.look(2.17, 0.62); for (let i = 0; i < 3; i++) { b.frame(1); await sleep(10); }
w.requestAnimationFrame = () => 0;
C.position.set(37.37, 4.19 + 1.7, -712.34); b.look(2.17, 0.62); C.updateMatrixWorld(true); b.renderer.render(b.scene, C); shot('fan', 640, 1.6);
log(`FAN MOUNTS: ${Object.keys(parts).length === 4 && Object.values(parts).every((s) => s.includes('1') && s.includes('2')) ? 'kept' : 'see above'}`);
log('DONE');
