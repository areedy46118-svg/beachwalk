/* THE TAVERN'S END FROM ABOVE (2026-12-12): the hall's floor plan by the window — stills looking straight down with its roof hidden,
 * and the walk's floor cells (hall-local) in a grid round the window: F floor, . none, W the window's opening.
 *   PB_PORT=4243 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/tavplan.js' <out> */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
const RB = b.ROOM_BACK.tav; RB.load(); for (let i = 0; i < 400 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
b.clearRoomFlags(); RB.place(); for (let i = 0; i < 90; i++) { b.frame(1); await sleep(20); }
for (let i = 0; i < 600 && !b.TAV_YARDS.on; i++) { b.frame(1); await sleep(40); }
b.settings.devMode = true; w.__clockOn(); w.requestAnimationFrame = () => 0;
const T = b.THREE, C = b.camera, X = -6000, Y = 800, Z = 12000, fl0 = b.tavInfoS().floor(X - 1.4, Z - 10, Y + 10), fl = typeof fl0 === 'number' ? fl0 : fl0.f, R = b.renderer;
const root = b.scene.getObjectByName('tavWindowSill').parent; const hid = [];
root.traverse((o) => { if (o.isMesh && o.name === 'FrontSide_1') { hid.push(o); o.visible = false; } });
const KO = b.TAV_YARDS.G; KO.visible = false; { const L = new T.AmbientLight(0xffffff, 2.0); b.scene.add(L); }
b.scene.fog && (b.scene.fog.density = 0);
for (const [nm, cx, cz, h] of [['plan_wide', -6, -12, 34], ['plan_near', -4, -14, 16]]) { C.fov = 60; C.updateProjectionMatrix(); C.position.set(X + cx, fl + h, Z + cz); C.up.set(0, 0, -1); C.lookAt(X + cx, fl, Z + cz); C.updateMatrixWorld(true); R.render(b.scene, C); shot(nm, 560, 1.0); }
C.up.set(0, 1, 0);
const rows = []; for (let z = -8; z >= -24; z -= 1) { let s = ''; for (let x = -22; x <= 6; x += 1) { const f = b.tavFloorAtS ? b.tavFloorAtS(X + x, Z + z, fl) : null; s += (x >= -3.6 && x <= 0.8 && z <= -13.15 && z >= -13.6) ? 'W' : f ? 'F' : '.'; } rows.push(String(z).padStart(4) + ' ' + s); }
log('FLOOR (x -22..6 →)\n' + rows.join('\n'));
log('DONE');
