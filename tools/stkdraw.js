/* The strong knight's draw and grip through his scene (2026-12-11, the owner: "the strong knight isn't holding his weapon or drawing it properly like he used too", "his weapon blocks his eyes in the cutscene of him turning around"). Lit side stills from the throw into the fight, the scene's own frames brightened over his turned head, and each hand's distance off the haft.
 *   PB_PORT=4227 PB_WAIT=1200 sh tools/probe.sh 'evalFile&f=/tools/stkdraw.js' <out> */
const Q = new URLSearchParams(location.search);
if (Q.get('old')) w.__stkOldEntry = true;
const grab = (name, W = 640) => {   // (the frame as drawn — the scene's own camera; `shot` renders yours)
  const src = b.renderer.domElement, c = document.createElement('canvas'); c.width = W; c.height = Math.round(W * src.height / src.width);
  const g = c.getContext('2d'); g.filter = src.style.filter || 'none'; g.drawImage(src, 0, 0, c.width, c.height);
  const d = c.toDataURL('image/jpeg', 0.85).split(',')[1], n = Math.ceil(d.length / 8000);
  for (let i = 0; i < n; i++) console.log('[PBIMG]', name, i + '/' + n, d.slice(i * 8000, (i + 1) * 8000));
};
w.eval(await (await fetch('/tools/minotaur.js?' + Date.now())).text());
await w.__mnGate(4.5);
w.eval(await (await fetch('/tools/c13shot.js?' + Date.now())).text());
const M = b.MINO;
for (let i = 0; i < 120 && !b.c13State().ready; i++) { await sleep(300); w.__c13Step(2); }
b.skipTakes(); await w.__c13Go(); b.skipTakes();
if (!Q.get('solo')) { M.stage = 'with'; M.ally = true; }
b.settings.devMode = false;
const ready = () => { const K = b.knUnitsS(); const V = b.stkVicS && b.stkVicS(); return K.length >= 1 && K.every((k) => k.model && !(k.clipsPending > 0) && k.natDone) && b.stkS().arm && b.stkS().u.g.visible && (Q.get('old') || (V && V.u && V.u.model && !(V.u.clipsPending > 0))); };
for (let i = 0; i < 1500 && !ready(); i++) { w.__c13Step(1); if (i % 4 === 0) await sleep(30); }
const S = b.stkS(), u = S.u, V = b.stkVicS ? b.stkVicS() : {};
log('ready', ready(), '| him at', u.g.position.x.toFixed(1), u.g.position.z.toFixed(1), 'yaw', u.g.rotation.y.toFixed(2), '| post0', JSON.stringify(V.post0), '| man', V.u ? (V.u.model ? 'model' : 'no model') + ' ph ' + V.ph : 'NONE');
const G = b.stkGoreS ? b.stkGoreS() : null; log('gore', G ? JSON.stringify(G) : '?');
if (V.u && V.u.model) { const B = b.stkVicBonesS(V.u); log('man bones', Object.entries(B).map(([k, o]) => k + ':' + (o ? o.name : '-')).join(' ')); }
const cam = b.camera.position, P = u.g.position;
// in from the arch, toward him
const A = b.C13_ARCH, ax = b.C13_X + A.x, az = b.C13_Z + A.z;
cam.set(ax, P.y + 1.7, az); b.camBaseY = P.y + 1.7; b.lookAt(P.x, P.y + 2, P.z); w.__c13Step(3);
{ const Mu = M.u; if (Mu && !Q.get('solo')) { b.minoJoin(Mu); w.__c13Step(5); } }
for (let i = 0; i < 40; i++) w.__c13Step(1);
let f = 0, shotMid = false;
for (; f < 60 * 40 && !b.stkS().cut; f++) {
  const d = Math.hypot(P.x - cam.x, P.z - cam.z), ux = (P.x - cam.x) / d, uz = (P.z - cam.z) / d;
  for (const a of [0, 0.5, -0.5, 0.9, -0.9, 1.3, -1.3]) {
    const ca = Math.cos(a), sa = Math.sin(a), vx = ux * ca - uz * sa, vz = ux * sa + uz * ca;
    const nx = cam.x + vx * 1.6 / 60, nz = cam.z + vz * 1.6 / 60;
    if (b.c13CourtAt(nx, nz) !== null && b.c13CourtAt(cam.x + vx * 0.8, cam.z + vz * 0.8) !== null) { cam.x = nx; cam.z = nz; break; }
  }
  b.lookAt(P.x, P.y + 2, P.z); const _t0 = performance.now(); w.__c13Step(1); const _dt = performance.now() - _t0; if (_dt > 500) log('  SLOW step', _dt.toFixed(0), 'ms at f', f);
  if (f % 120 === 0) log('  walk f', f, 'd', Math.hypot(P.x - cam.x, P.z - cam.z).toFixed(1), 'cut', !!b.stkS().cut);
  if (f % 4 === 0) await sleep(5);
}
const C0 = b.stkS().cut;
log('scene', C0 ? 'began, vic ' + C0.vic : 'NEVER BEGAN');
if (!C0) { log('DONE'); throw 0; }
const T3 = b.THREE || b.TB3, v3 = new T3.Vector3(), v4 = new T3.Vector3();
const bone = (n) => u.model.getObjectByName('b_MF_' + n);
const grip = () => { const G = u.stkGrip, wb = bone('Weapon_R'), hR = bone('Hand_R'), hL = bone('Hand_L'); if (!G || !G.tip || !wb) return 'no grip';
  const a = wb.getWorldPosition(new T3.Vector3()), t = G.tip.getWorldPosition(new T3.Vector3()), L = hL.getWorldPosition(new T3.Vector3()), R = hR.getWorldPosition(new T3.Vector3());
  const d = t.clone().sub(a), len = d.length(); d.normalize(); const s = THREE_clamp(L.clone().sub(a).dot(d), 0, len); const off = L.distanceTo(a.clone().addScaledVector(d, s));
  return 'R→wb ' + (R.distanceTo(a) * 100).toFixed(0) + 'cm L→haft ' + (off * 100).toFixed(0) + 'cm along ' + (s / len).toFixed(2) + ' tipY ' + (t.y - u.g.position.y).toFixed(2); };
function THREE_clamp(x, a, b2) { return Math.max(a, Math.min(b2, x)); }
const side = (name) => { const cp = b.camera.position.clone(), cq = b.camera.quaternion.clone(), fov = b.camera.fov;
  const P = u.g.position, A = b.C13_ARCH, ax = b.C13_X + A.x - P.x, az = b.C13_Z + A.z - P.z, L = Math.hypot(ax, az) || 1, a = Math.atan2(ax / L, az / L) + 0.35; b.camera.fov = 50; b.camera.updateProjectionMatrix();
  b.camera.position.set(P.x + Math.sin(a) * 6.5, P.y + 2.4, P.z + Math.cos(a) * 6.5); b.camera.lookAt(P.x, P.y + 1.9, P.z); b.camera.updateMatrixWorld(true);
  const fogD = b.scene.fog.density; b.scene.fog.density = 0.004; shot(name, 420, 3.2); b.scene.fog.density = fogD;
  b.camera.position.copy(cp); b.camera.quaternion.copy(cq); b.camera.fov = fov; b.camera.updateProjectionMatrix(); };
const grabB = (name) => { const src = b.renderer.domElement, c = document.createElement('canvas'); c.width = 420; c.height = Math.round(420 * src.height / src.width);
  const g = c.getContext('2d'); g.filter = 'brightness(2.6)'; g.drawImage(src, 0, 0, c.width, c.height);
  const d = c.toDataURL('image/jpeg', 0.85).split(',')[1], n = Math.ceil(d.length / 8000); for (let i = 0; i < n; i++) console.log('[PBIMG]', name, i + '/' + n, d.slice(i * 8000, (i + 1) * 8000)); };
const camMarks = [[2.3, 'c_turnhead'], [2.9, 'c_crash'], [3.6, 'c_slit'], [5.0, 'c_eyes'], [7.4, 'c_pull'], [8.2, 'c_turning']];
const ONLYCAM = new URLSearchParams(location.search).get('cam') === '1';
const sideMarks = ONLYCAM ? [] : [9.6, 10.4, 10.9, 11.6, 12.3, 12.6, 12.9, 13.3, 13.8, 14.3, 14.8].map((t, i) => [t, 'd' + String(i).padStart(2, '0') + '_' + t]);
let mi = 0;
while (b.stkS().cut && mi < 6000) {
  if (mi % 2 === 0) await sleep(16); w.__c13Step(1); mi++; if (mi % 60 === 0) log('  scene t', b.stkS().cut ? b.stkS().cut.t.toFixed(2) : '-');
  const c = b.stkS().cut; const t = c ? c.t : 99;
  if (ONLYCAM && !camMarks.length) break;
  while (camMarks.length && t >= camMarks[0][0]) { grabB(camMarks[0][1]); log(camMarks[0][1], 'mcl', w.__mclDbg); camMarks.shift(); }
  if (camMarks.length && t > camMarks[0][0] - 0.1) w.__mclDbg = true;
  while (sideMarks.length && t >= sideMarks[0][0]) { side(sideMarks[0][1]); log(sideMarks[0][1], 'drawn', !!c.drawn, c.drawA ? 'gDraw ' + c.drawA.time.toFixed(2) + '/' + c.drawA.getClip().duration.toFixed(2) + ' w ' + c.drawA.getEffectiveWeight().toFixed(2) : '', grip()); sideMarks.shift(); }
  if (mi % 20 === 0 && c && c.drawn) log('  t', t.toFixed(2), grip());
}
log('scene over at', (mi / 60).toFixed(1), 's');
for (let k = 0; k < 6; k++) { for (let i = 0; i < 20; i++) w.__c13Step(1); await sleep(10); side('f' + k); log('fight f' + k, u.cur ? (u.cur.getClip().name) : '', grip()); }
log('DONE');
