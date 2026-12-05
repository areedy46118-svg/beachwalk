/* The samurai's guard (`samTwoHand`) as you face him, beside the same moment without it (`__samRaw`): two stills from his front-left.
 *   PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/samguard.js' <out> */
for (let i = 0; i < 80 && !b.state().started; i++) { try { b.beginGame(); } catch (e) {} await sleep(250); }
for (let k = 0; k < 200 && !b.state().introDone; k++) { b.frame(3); await sleep(30); }
const RB = b.ROOM_BACK.dojo; RB.load();
for (let i = 0; i < 160 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
RB.place(); for (let i = 0; i < 60; i += 5) { b.frame(5); await sleep(5); }
b.settings.devMode = true;
const it = b.interactables.find((x) => /Take the katana/.test(typeof x.label === 'function' ? x.label() : x.label)); if (it) it.onActivate();
let u = null; for (let i = 0; i < 400 && !(u && u.model && u.mixer && !(u.clipsPending > 0)); i++) { b.frame(2); await sleep(50); u = (b.mutants || []).filter((m) => m.kindName === 'samurai' && !m.retired).pop(); }
await (async () => { const ev = async (f) => w.eval(await (await fetch(f + '?' + Date.now())).text()); await ev('/tools/burntest.js'); w.__clockOn(); })();
const cam = b.camera, P = u.g.position;
const grab = (name) => { const src = b.renderer.domElement, c = document.createElement('canvas'); c.width = 560; c.height = Math.round(560 * src.height / src.width); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); const d = c.toDataURL('image/jpeg', 0.88).split(',')[1], n = Math.ceil(d.length / 8000); for (let q = 0; q < n; q++) console.log('[PBIMG] ' + name + ' ' + q + '/' + n + ' ' + d.slice(q * 8000, (q + 1) * 8000)); };
const shoot = async (name) => {
  // you, 3 m in front of him, at your eye: what he points at — then the still from his front-left, his pose as it stands
  for (let i = 0; i < 150; i++) { const fy = u.g.rotation.y; cam.position.set(P.x + Math.sin(fy) * 3.0, P.y + 1.7, P.z + Math.cos(fy) * 3.0); b.camBaseY = P.y + 1.7; b.lookAt(P.x, P.y + 1.4, P.z); u.st.cool = 99; u.st.atk = -1; w.__adv(1); if (i % 30 === 0) await sleep(5); }
  const fy = u.g.rotation.y, c = new (cam.position.constructor)(P.x, P.y + 1.35, P.z);
  cam.position.set(P.x + Math.sin(fy + 0.85) * 3.6, P.y + 1.6, P.z + Math.cos(fy + 0.85) * 3.6); cam.lookAt(c); cam.updateMatrixWorld(true);
  const f0 = cam.fov; cam.fov = 50; cam.updateProjectionMatrix(); b.renderer.render(b.scene, cam); grab(name); cam.fov = f0; cam.updateProjectionMatrix();
  log(name, 'guard weight', u.samIK ? u.samIK.g.toFixed(2) : '?', '| clip', u.cur && u.cur.getClip().name);
};
u.st.awake = true;
if (location.search.includes('og=1')) { b.samAnimsSetS(await (await fetch('/tools/poses/sam_test_anims.json?' + Date.now())).json()); u.samSwapped = false; log('the owner\'s guard laid in (test file)'); }
await shoot('sam_guard_on');
{ const B = {}; u.model.traverse((o) => { if (o.isBone) B[o.name] = o; }); const V = () => new (b.camera.position.constructor)(); let K = null; u.model.traverse((o) => { if (!K && o.name === 'Katana') K = o; });
  log('his guard on him: owner\'s', !!u.samOG, u.samOG ? 'w ' + u.samOG.w.toFixed(2) : '', '| hands apart', B['DEF-handL'].getWorldPosition(V()).distanceTo(B['DEF-handR'].getWorldPosition(V())).toFixed(3), '| sword off his hand', K.getWorldPosition(V()).distanceTo(B['DEF-handR'].getWorldPosition(V())).toFixed(3)); }
w.__samRaw = true; await shoot('sam_guard_off'); w.__samRaw = false;
log('DONE');
