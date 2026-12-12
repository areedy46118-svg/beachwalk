/* THE STRONG KNIGHT'S ENTRANCE WITH THE MAN IN HIS FIST (2026-12-11). The court as a game (dev off, Myles with you unless `&solo=1`): where he
 * stands, whether the man is in his fist, stills walking in (the fog), then the scene at each beat; the man's flight and where he struck;
 * the gore's counts.   PB_PORT=4227 PB_WAIT=1200 sh tools/probe.sh 'evalFile&f=/tools/stkentry.js' <out>    (`&old=1` the old face-off) */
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
grab('e0_arch');
let f = 0, shotMid = false;
for (; f < 60 * 40 && !b.stkS().cut; f++) {
  const d = Math.hypot(P.x - cam.x, P.z - cam.z), ux = (P.x - cam.x) / d, uz = (P.z - cam.z) / d;
  for (const a of [0, 0.5, -0.5, 0.9, -0.9, 1.3, -1.3]) {
    const ca = Math.cos(a), sa = Math.sin(a), vx = ux * ca - uz * sa, vz = ux * sa + uz * ca;
    const nx = cam.x + vx * 1.6 / 60, nz = cam.z + vz * 1.6 / 60;
    if (b.c13CourtAt(nx, nz) !== null && b.c13CourtAt(cam.x + vx * 0.8, cam.z + vz * 0.8) !== null) { cam.x = nx; cam.z = nz; break; }
  }
  b.lookAt(P.x, P.y + 2, P.z); w.__c13Step(1);
  if (!shotMid && d < 17) { shotMid = true; grab('e1_mid'); }
  for (const dd of [36, 26, 20, 13]) if (d < dd && !w['__e' + dd]) { w['__e' + dd] = 1; grab('e_' + dd + 'm'); log('at', dd, 'm: fog', b.scene.fog.density.toFixed(3), 'veil', b.stkVeilS ? b.stkVeilS().toFixed(2) : '?'); }
  if (f % 4 === 0) await sleep(5);
}
const C = b.stkS().cut;
log('scene', C ? 'began ' + Math.hypot(P.x - cam.x, P.z - cam.z).toFixed(1) + ' m off, vic ' + C.vic : 'NEVER BEGAN');
if (!C) { log('DONE'); throw 0; }
const T = C.vic ? b.STK_TS() : null;
const marks = C.vic ? [[0.3, 's1_snap'], [1.4, 's2_back'], [2.25, 's3_headturned'], [2.7, 's4_crash'], [3.0, 's5_slit'], [4.7, 's6_eyes'], [6.9, 's7_pull'], [7.9, 's8_turning'], [8.8, 's9_turned'], [9.8, 's10_hold'], [10.55, 's11_swing'], [10.95, 's12_fly'], [11.3, 's13_hit'], [11.9, 's14_after'], [13.0, 's15_draw'], [14.8, 's16_out']]
  : [[0.2, 'o1'], [1.6, 'o2'], [4.4, 'o3'], [8.6, 'o4']];
let mi = 0, flyLog = 0;
while (b.stkS().cut && mi < 6000) {
  if (mi % 2 === 0) await sleep(16); w.__c13Step(1); mi++;
  const c = b.stkS().cut; const t = c ? c.t : 99;
  while (marks.length && t >= marks[0][0]) {
    grab(marks[0][1]);
    { const Vq = b.stkVicS(), fl = u.g.position.y, hb = u.model.getObjectByName('b_MF_Hand_R'), sb = u.model.getObjectByName('b_MF_UpperArm_R'), v3 = new b.TB3.Vector3();
      let msg = marks[0][1] + ': his hand ' + (hb ? (hb.getWorldPosition(v3).y - fl).toFixed(2) : '?') + ' shoulder ' + (sb ? (sb.getWorldPosition(v3).y - fl).toFixed(2) : '?') + ' h ' + u.kind.h;
      if (Vq.u && Vq.u.model) { const B = b.stkVicBonesS(Vq.u); msg += ' | man neck ' + (B.neck ? (B.neck.getWorldPosition(v3).y - fl).toFixed(2) : '?') + ' foot ' + (B.footL ? (B.footL.getWorldPosition(v3).y - fl).toFixed(2) : B.shinL ? 'shin ' + (B.shinL.getWorldPosition(v3).y - fl).toFixed(2) : '?') + ' ph ' + Vq.ph; }
      const c2 = b.stkS().cut; if (c2 && c2.V && c2.V.wideP) msg += ' | wide ' + c2.V.wideP.x.toFixed(1) + ',' + c2.V.wideP.z.toFixed(1) + ' him ' + u.g.position.x.toFixed(1) + ',' + u.g.position.z.toFixed(1) + ' pile ' + c2.V.pile.x.toFixed(1) + ',' + c2.V.pile.z.toFixed(1);
      { const hd = u.model.getObjectByName('b_MF_Head'), AF = u.stkArm && u.stkArm.face; if (hd && AF) { const fw = AF.fl.clone().transformDirection(hd.matrixWorld); let dy = Math.atan2(fw.x, fw.z) - u.g.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); msg += ' | head off body ' + dy.toFixed(2) + ' rad'; } }
      log(msg); }
    marks.shift();
  }
  const Vv = b.stkVicS();
  if (Vv.ph === 'fly' && flyLog === 4) grab('f1_flying'); if (Vv.ph === 'fly' && flyLog === 10) grab('f2_flying');
  if (Vv.hit && !w.__hitShot) { w.__hitShot = 1; grab('f3_hit'); } else if (Vv.hit && w.__hitShot && w.__hitShot++ === 12) grab('f4_hit_after');
  if (Vv.ph === 'fly' && flyLog++ % 3 === 0) log('  fly t', t.toFixed(2), 'at', Vv.u.g.position.x.toFixed(1), Vv.u.g.position.y.toFixed(1), Vv.u.g.position.z.toFixed(1));
  if (c && c.t > 16 && marks.length === 0 && !c.logged) { c.logged = true; log('  into the charge: ph', c.ph); }
}
const Vv = b.stkVicS();
log('scene over after', (mi / 60).toFixed(1), 's | man', Vv.ph, 'hit', Vv.hit, Vv.u && Vv.u.g ? 'at ' + Vv.u.g.position.x.toFixed(1) + ',' + Vv.u.g.position.y.toFixed(1) + ',' + Vv.u.g.position.z.toFixed(1) : '', '| pile', JSON.stringify(b.stkCtS ? b.stkCtS() : null));
for (let i = 0; i < 90; i++) { w.__c13Step(1); if (i % 10 === 0) await sleep(10); }
grab('s17_fight');
if (Vv.u && Vv.u.g) { b.lookAt(Vv.u.g.position.x, Vv.u.g.position.y, Vv.u.g.position.z); w.__c13Step(1); grab('s18_man_on_heap'); }
const errs = (w.__pbErrs || []).slice(0, 5); log('errors', JSON.stringify(errs));
log('DONE');
