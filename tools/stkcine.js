/* THE STRONG KNIGHT'S WHOLE SCENE, START TO FIGHT (2026-12-11): `stkentry.js`'s walk in, then stills at the throw's beats and every
 * phase after the eyes (charge, fly, lie, turn, myles: slam, reach, stomp; stand) — `&solo=1` without Myles, `&every=0.25` a still each
 * quarter second after the throw.   PB_PORT=4243 PB_WAIT=1500 sh tools/probe.sh 'evalFile&f=/tools/stkcine.js' <out> */
const Q = new URLSearchParams(location.search);
const W0 = +(Q.get('w') || 480);
const grab = (name, W = W0) => {
  const src = b.renderer.domElement, c = document.createElement('canvas'); c.width = W; c.height = Math.round(W * src.height / src.width);
  const g = c.getContext('2d'); g.filter = src.style.filter || 'none'; g.drawImage(src, 0, 0, c.width, c.height);
  const d = c.toDataURL('image/jpeg', 0.8).split(',')[1], n = Math.ceil(d.length / 8000);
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
const ready = () => { const K = b.knUnitsS(); const V = b.stkVicS && b.stkVicS(); return K.length >= 1 && K.every((k) => k.model && !(k.clipsPending > 0) && k.natDone) && b.stkS().arm && b.stkS().u.g.visible && (V && V.u && V.u.model && !(V.u.clipsPending > 0)); };
for (let i = 0; i < 1500 && !ready(); i++) { w.__c13Step(1); if (i % 4 === 0) await sleep(30); }
const S = b.stkS(), u = S.u;
log('ready', ready());
const cam = b.camera.position, P = u.g.position;
const A = b.C13_ARCH, ax = b.C13_X + A.x, az = b.C13_Z + A.z;
cam.set(ax, P.y + 1.7, az); b.camBaseY = P.y + 1.7; b.lookAt(P.x, P.y + 2, P.z); w.__c13Step(3);
{ const Mu = M.u; if (Mu && !Q.get('solo')) { b.minoJoin(Mu); w.__c13Step(5); } }
for (let i = 0; i < 40; i++) w.__c13Step(1);
if (Q.get('approach')) grab('a0_arch');
for (let f = 0; f < 60 * 40 && !b.stkS().cut; f++) {
  const d = Math.hypot(P.x - cam.x, P.z - cam.z), ux = (P.x - cam.x) / d, uz = (P.z - cam.z) / d;
  for (const a of [0, 0.5, -0.5, 0.9, -0.9, 1.3, -1.3]) {
    const ca = Math.cos(a), sa = Math.sin(a), vx = ux * ca - uz * sa, vz = ux * sa + uz * ca;
    const nx = cam.x + vx * 1.6 / 60, nz = cam.z + vz * 1.6 / 60;
    if (b.c13CourtAt(nx, nz) !== null && b.c13CourtAt(cam.x + vx * 0.8, cam.z + vz * 0.8) !== null) { cam.x = nx; cam.z = nz; break; }
  }
  b.lookAt(P.x, P.y + 2, P.z); w.__c13Step(1);
  if (Q.get('approach') && d < 20 && !w.__a20) { w.__a20 = 1; grab('a1_20m'); }
  if (f % 4 === 0) await sleep(5);
}
const C0 = b.stkS().cut;
log('scene', C0 ? 'began, vic ' + C0.vic : 'NEVER BEGAN');
log('pyre at start', JSON.stringify(b.stkPyreS ? b.stkPyreS() : null));
if (!C0) { log('DONE'); throw 0; }
const from = +(Q.get('from') || 0); w.__stompDbg = []; w.__stkVicLog = []; w.__stkCamLog = [];
const marks = [[0.3, 'b01_snap'], [1.4, 'b02_back'], [4.7, 'b03_eyes'], [7.9, 'b04_turning'], [9.8, 'b05_hold']].filter((m) => m[0] >= from);
const every = +(Q.get('every') || 0.2);
let mi = 0, lastPh = '', nextT = 10.2, phN = 0, hitN = -1;
while (b.stkS().cut && mi < 9000) {
  if (mi % 2 === 0) await sleep(16); w.__c13Step(1); mi++;
  const c = b.stkS().cut; if (!c) break;
  const t = c.t;
  while (marks.length && t >= marks[0][0]) { grab(marks[0][1]); marks.shift(); }
  const Vv = b.stkVicS();
  // the throw to the draw: a still each `every`
  if (t >= nextT && t < 15.0) { nextT += every; grab('c' + t.toFixed(2).replace('.', '_') + '_' + Vv.ph); }
  if (Q.get('red') === '1' && Vv.ph === 'fly' && Vv.u && !w.__redDone) { w.__redDone = 1; Vv.u.g.traverse((o) => { if (o.isMesh) o.material = new b.TB3.MeshBasicMaterial({ color: 0xff0000 }); }); }
  if (Vv.ph === 'fly' && Vv.u && b.stkCamS) { const cam = b.stkCamS(), P = Vv.u.g.position.clone(); P.y += 0.9; const sp = P.clone().project(cam); const rc = new b.TB3.Raycaster(cam.position.clone(), P.clone().sub(cam.position).normalize()); const dd = cam.position.distanceTo(P); rc.far = dd - 0.6;
    let blk = ''; try { const hs = rc.intersectObjects(b.scene.children, true).filter((h) => h.object.visible && !Vv.u.g.getObjectById(h.object.id)); if (hs.length) { let o = hs[0].object, nm = ''; for (let k = 0; k < 4 && o; k++, o = o.parent) nm += '/' + (o.name || o.type); blk = hs[0].distance.toFixed(1) + nm; } } catch (e) { blk = 'err'; }
    log('fly t', t.toFixed(2), 'screen', sp.x.toFixed(2), sp.y.toFixed(2), 'd', dd.toFixed(1), 'blocked by', blk || '-', '| man y', Vv.u.g.position.y.toFixed(1), 'vis', Vv.u.g.visible, Vv.u.model && Vv.u.model.visible, 'scale', Vv.u.g.scale.x.toFixed(2), 'meshes shown', (() => { let n = 0, sh = 0; Vv.u.g.traverse((o) => { if (o.isMesh) { n++; let a = o, ok = true; for (; a; a = a.parent) if (!a.visible) ok = false; if (ok) sh++; } }); return sh + '/' + n; })(), 'pool', b.lightPoolS ? b.lightPoolS() : '', 'camEq', (b.stkCamS().position.distanceTo(b.camera.position)).toFixed(2)); }
  if (Vv.hit && hitN < 0) { hitN = 0; grab('h0_hit'); log('hit at t', t.toFixed(2), 'man at', Vv.u.g.position.x.toFixed(1), Vv.u.g.position.y.toFixed(1), Vv.u.g.position.z.toFixed(1), 'visible', Vv.u.g.visible, Vv.u.model && Vv.u.model.visible); }
  else if (hitN >= 0 && hitN < 40) { hitN++; if (hitN % 8 === 0) { grab('h' + hitN + '_after'); log('  after hit', hitN, 'visible', Vv.u.g.visible, Vv.u.model && Vv.u.model.visible, 'retired', !!Vv.u.retired, 'inScene', !!Vv.u.g.parent); } }
  // after the eyes: every phase, and through it
  if (c.voxOk) w.__stkVox = c.voxOk;
  const ph = (c.ph || '') + (c.my && c.my.ph2 ? '_' + c.my.ph2 : '') + (c.my && c.my.rag ? '_rag' : '') + (c.my && c.my.hit && !c.my.rag && !c.my.ph2 ? '_down' : '');
  if (c.my && c.my.ph2 === 'walk' && !w.__reachLog) { w.__reachLog = 1; const J = M.u.minoAuthor && M.u.minoAuthor.J, hd = M.u.model.getObjectByName(M.u._reachSide === 'L' ? 'F4L' : 'F4R'), V = b.TB3.Vector3;
    log('reach', 'side', M.u._reachSide, 'hand', !!hd, 'dy', hd && J && J.chest ? (hd.getWorldPosition(new V()).y - J.chest.getWorldPosition(new V()).y).toFixed(2) : null, 'reachA', !!c.my.reachA, 'w', c.my.reachA ? c.my.reachA.getEffectiveWeight().toFixed(2) : null, 'offer', !!(M.u.clips && M.u.clips.mnOffer)); }
  if (c.my && (c.my.ph2 === 'wait' || c.my.ph2 === 'raise') && w.__camLog !== c.my.ph2) { w.__camLog = c.my.ph2; const sc = b.stkCamS(), H = M.u.bones.head.getWorldPosition(new b.TB3.Vector3()), f = new b.TB3.Vector3(); sc.getWorldDirection(f); const to = H.clone().sub(sc.position).normalize();
    log('cam', c.my.ph2, 'eye', sc.position.toArray().map((v) => v.toFixed(2)).join(','), 'fwd', f.toArray().map((v) => v.toFixed(2)).join(','), 'head', H.toArray().map((v) => v.toFixed(2)).join(','), 'toHead', to.toArray().map((v) => v.toFixed(2)).join(','), 'dot', f.dot(to).toFixed(2), 'side', JSON.stringify(c.my.side), 'fov', sc.fov.toFixed(1), 'mp', M.u.g.position.toArray().map((v) => v.toFixed(2)).join(','), 'vis', M.u.g.visible, 'scl', M.u.g.scale.x);
    log('swords', JSON.stringify((M.swords || []).map((q) => ({ p: q.m.position.toArray().map((v) => +v.toFixed(2)), landed: q.landed, vis: q.m.visible, up: +new b.TB3.Vector3(0, 1, 0).applyQuaternion(q.m.quaternion).y.toFixed(2) }))), 'meshes', (() => { const o = []; M.u.model.traverse((m) => { if (m.isMesh && m.visible) o.push(m.name + ':' + (m.geometry.attributes.position.count)); }); return o.join(' '); })()); }
  if (c.my && c.my.ph2 === 'grind' && !w.__smashLog) { w.__smashLog = 1; const mu = M.u, hp = u.g.position, mp = mu.g.position, L = c.lie.p;
    log('smash: Myles at', mp.x.toFixed(2), mp.z.toFixed(2), '| you', L.x.toFixed(2), L.z.toFixed(2), 'd', Math.hypot(mp.x - L.x, mp.z - L.z).toFixed(2), '| knight', hp.x.toFixed(2), hp.z.toFixed(2), 'd', Math.hypot(hp.x - L.x, hp.z - L.z).toFixed(2), '| dbg', JSON.stringify(w.__stompDbg), '| ts', c.ts.toFixed(2)); }
  /* (`&foot=1`: the stomping foot, its turn from the frame the boot is first lifted, in the knight's own frame, and close stills from his
   * right; `&neck=1`: Myles's neck from three sides once the boot is off it — 2026-12-14) */
  if (Q.get('foot') && c.my && /raise|stomp|grind|lift/.test(c.my.ph2 || '')) {
    const fb = (n) => { let r = null; u.model.traverse((o) => { if (!r && o.isBone && o.name.endsWith(n)) r = o; }); return r; };
    const ft = w.__ftB || (w.__ftB = fb('Foot_R')), ca = w.__caB || (w.__caB = fb('Calf_R')), TB = b.TB3;
    if (ft && ca) { u.model.updateMatrixWorld(true);
      const gq = u.g.getWorldQuaternion(new TB.Quaternion()).invert(), fq = gq.clone().multiply(ft.getWorldQuaternion(new TB.Quaternion())), cq = gq.clone().multiply(ca.getWorldQuaternion(new TB.Quaternion()));
      if (!w.__fq0) { w.__fq0 = fq.clone(); w.__cq0 = cq.clone(); w.__fPrev = fq.clone(); w.__fMax = 0; w.__fStep = 0; w.__fN = 0; }
      const ang = (a, q) => 2 * Math.acos(Math.min(1, Math.abs(a.dot(q)))) * 57.3;
      const fa = ang(w.__fq0, fq), st = ang(w.__fPrev, fq); w.__fPrev.copy(fq); w.__fMax = Math.max(w.__fMax, fa); w.__fStep = Math.max(w.__fStep, st); w.__fN++;
      const toe = new TB.Vector3(0, 0, 1).applyQuaternion(fq);
      if (w.__fN % 3 === 1) log('foot', c.my.ph2, 'pt', (c.my.pt || 0).toFixed(2), 'from first', fa.toFixed(1), 'step', st.toFixed(1), 'calf', ang(w.__cq0, cq).toFixed(1), 'toe', toe.x.toFixed(2), toe.y.toFixed(2), toe.z.toFixed(2));
      if (w.__fN % 5 === 1) { const P = ft.getWorldPosition(new TB.Vector3()), yw = u.g.rotation.y, rx = -Math.cos(yw), rz = Math.sin(yw);
        const cam = new TB.PerspectiveCamera(40, b.camera.aspect, 0.05, 400); cam.position.set(P.x + rx * 2.4 + Math.sin(yw) * 0.8, P.y + 0.5, P.z + rz * 2.4 + Math.cos(yw) * 0.8); cam.lookAt(P); cam.updateMatrixWorld(true);
        b.renderer.render(b.scene, cam); grab('f_' + c.my.ph2 + '_' + w.__fN); }
    }
  }
  if (Q.get('neck') && c.my && c.my.ph2 === 'look' && !w.__neckDone) { w.__neckDone = 1; const TB = b.TB3, mu = M.u, hb = mu.bones && mu.bones.head, nk = hb && hb.parent;
    mu.model.updateMatrixWorld(true); const N = (nk || hb).getWorldPosition(new TB.Vector3());
    log('neck at', N.x.toFixed(2), N.y.toFixed(2), N.z.toFixed(2), 'head scale', hb && hb.scale.x);
    for (const [nm, dx, dy, dz] of [['n_side', 1.1, 0.5, 0.2], ['n_other', -1.0, 0.6, -0.4], ['n_top', 0.25, 1.4, 0.3], ['n_end', 0.2, 0.45, 1.2], ['n_end2', -0.2, 0.45, -1.2]]) {
      const cam = new TB.PerspectiveCamera(42, b.camera.aspect, 0.05, 400); cam.position.set(N.x + dx, N.y + dy, N.z + dz); cam.lookAt(N); cam.updateMatrixWorld(true); b.renderer.render(b.scene, cam); grab(nm); }
  }
  if (c.lie && (c.ph === 'lie' || c.ph === 'turn') && (mi % 20 === 0)) log('lie d', c.ph, (c.pt || 0).toFixed(2), Math.hypot(P.x - c.lie.p.x, P.z - c.lie.p.z).toFixed(2), 'walking', !!c.walking, 'knight', P.x.toFixed(1), P.z.toFixed(1));
  if (ph !== lastPh) { lastPh = ph; phN = 0; grab('p_' + ph + '_0'); log('phase', ph, 't', t.toFixed(2)); }
  else if (ph) { phN++; const k = { charge: 20, fly: 8, lie: 60, turn: 30, myles: 15, stand: 25, myles_walk: 30, myles_raise: 12, myles_stomp: 2, myles_grind: 6, myles_lift: 12, myles_look: 15, myles_wait: 15, myles_down: 20, myles_rag: 10 }[ph] || 30; if (phN % k === 0) grab('p_' + ph + '_' + phN); }
}
log('heap', w.__stkHeapInfo);
log('viclog', JSON.stringify(w.__stkVicLog), JSON.stringify(w.__stkCamLog));
log('sketch', JSON.stringify(b.MINO.skDrop ? { t: +b.MINO.skDrop.t.toFixed(2), inter: !!b.MINO.skDrop.inter, at: b.MINO.skDrop.w.position.toArray().map((v) => +v.toFixed(2)), vis: b.MINO.skDrop.w.visible, kids: b.MINO.skDrop.w.children.length } : null));
{ const S = b.MINO.skDrop; if (S) { const P = S.w.position, TB = b.TB3; let on = 0; const what = [];
    for (const g of (b.gibsS ? b.gibsS() : [])) if (g.m && g.m.visible && Math.hypot(g.m.position.x - P.x, g.m.position.z - P.z) < (S.r || 0.3) && g.m.position.y < P.y + 0.4) { on++; what.push('gib'); }
    log('ON THE PICTURE: pieces', on, 'r', S.r && S.r.toFixed(2), what.join(','));
    const cam = new TB.PerspectiveCamera(45, b.camera.aspect, 0.05, 400); cam.position.set(P.x + 0.3, P.y + 1.6, P.z + 0.9); cam.lookAt(P); cam.updateMatrixWorld(true); b.renderer.render(b.scene, cam); grab('sketch_top');
    const mu = b.MINO.u || (b.minoUnitS && b.minoUnitS()); } }
log('voice', JSON.stringify(w.__stkVox || null), 'banks', ['stkCutOpen','stkCutThrow','stkCutStomp','stkPhrase','stkAttack'].map((k) => k + ':' + ((b.sampleBanksS && b.sampleBanksS()[k]) || []).filter(Boolean).length).join(' '));
log('pyre', JSON.stringify(b.stkPyreS ? b.stkPyreS() : null));
log('scene over after', (mi / 60).toFixed(1), 's; Myles', M.stage, 'flat', M.flat, 'alive', M.u && M.u.st.alive, 'headGone', M.headGone, 'save', JSON.stringify(b.minoSaveS ? b.minoSaveS() : null), 'gibs', b.gibsS ? b.gibsS().length : '?');
for (let i = 0; i < 90; i++) { w.__c13Step(1); if (i % 10 === 0) await sleep(10); }
grab('z_fight');
const errs = (w.__pbErrs || []).slice(0, 5); log('errors', JSON.stringify(errs));
log('DONE');
