/* THE ARCH BESIDE THE TAVERN WINDOW (2026-12-12, the owner's "tunnel"): from the rail in the opening's middle looking 50° left, a grid
 * of screen rays against the hall's own meshes (raycast restored) and the keep's copy: which mesh, which material, where (hall-local);
 * and stills with the keep's copy hidden and with the hall's meshes hidden.
 *   PB_PORT=4243 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/tavarchside.js' <out> */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
const RB = b.ROOM_BACK.tav; RB.load(); for (let i = 0; i < 400 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
b.clearRoomFlags(); RB.place(); for (let i = 0; i < 90; i++) { b.frame(1); await sleep(20); }
for (let i = 0; i < 600 && !b.TAV_YARDS.on; i++) { b.frame(1); await sleep(40); }
b.settings.devMode = true; w.__clockOn();
const T = b.THREE, C = b.camera, X = -6000, Y = 800, Z = 12000, fl0 = b.tavInfoS().floor(X - 1.4, Z - 10, Y + 10), fl = typeof fl0 === 'number' ? fl0 : fl0.f, R = b.renderer;
const yaw = +(new URLSearchParams(location.search).get('yaw') || 0.9);
C.position.set(X - 0.43, fl + 1.7, Z - 12.7); b.camBaseY = C.position.y; for (let i = 0; i < 4; i++) { b.look(yaw, 0.05); w.__adv(1); }
C.fov = 75; C.updateProjectionMatrix(); C.updateMatrixWorld(true); w.requestAnimationFrame = () => 0;
const root = b.scene.getObjectByName('tavWindowSill').parent, KO = b.TAV_YARDS.G;
const all = []; root.traverse((o) => { if (o.isMesh) { all.push(o); o._rc = o.raycast; o.raycast = T.Mesh.prototype.raycast; } });
const rc = new T.Raycaster();
for (const [gx, gy] of [[-0.95, -0.2], [-0.8, 0.1], [-0.65, -0.3], [-0.8, 0.5], [-0.95, 0.8], [-0.5, 0.9], [-0.3, 0.75], [-0.1, 0.56], [0.0, 0.5], [-0.2, 0.62], [0.05, 0.4]]) { rc.setFromCamera(new T.Vector2(gx, gy), C); rc.far = 40;
  const h = rc.intersectObjects(all, false).find((q) => { if (!q.object.visible) return false; for (let p = q.object; p; p = p.parent) if (p === KO) return false; return true; }); if (!h) { log('RAY', gx.toFixed(2), gy.toFixed(1), 'nothing'); continue; }
  let inK = false; for (let p = h.object; p; p = p.parent) if (p === KO) inK = true;
  log('RAY', gx.toFixed(2), gy.toFixed(2), '→', inK ? 'KEEP' : 'HALL', h.object.name, h.object.parent && h.object.parent.name, (h.object.material && h.object.material.name) || '', 'd', h.distance.toFixed(1), '@', (h.point.x - X).toFixed(1), (h.point.y - fl).toFixed(1), (h.point.z - Z).toFixed(1), 'n', h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld).toArray().map((v) => v.toFixed(1)).join(',') : ''); }
for (const o of all) o.raycast = o._rc;
R.render(b.scene, C); shot('arch_all', 560, 1.0);
KO.visible = false; R.render(b.scene, C); shot('arch_nokeep', 560, 1.0); KO.visible = true;
log('DONE');
