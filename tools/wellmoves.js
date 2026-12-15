/* THE WELL MAN'S NEW MOVES (2026-12-12, the owner: "do 1 2 4 5 for the well guy make it good. no roar"). His borrowed pack on his
 * rig (`wellMovesClips`): which clips landed, the swings' timings read off them, the hands' and the hip's paths through the rakes and
 * the pounce (the contact frames), stills of every move posed by hand, the lens through his stare, then a live fight with you
 * standing (what he throws, what plays) and blows from each side (the flinch, the stagger).
 *   PB_PORT=4243 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/wellmoves.js' <out>   (&part=clips,stills,stare,fight,hits) */
const Q = new URLSearchParams(location.search), parts = (Q.get('part') || 'clips,stills,stare,fight,hits').split(',');
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = !!Q.get('dev');   // (`&dev=1` for the stare alone: a jump past the crab pack's trigger starts its swim-in, which owns the lens)
w.__clockOn();
for (let i = 0; i < 400 && !b.state().started; i++) { b.frame(1); await sleep(30); }
const T = b.THREE, C = b.camera;
C.position.set(b.WELL_X + 6, 1.7, b.WELL_Z); b.camBaseY = 1.7;
let U = null;
for (let i = 0; i < 3000; i++) { b.frame(1); await sleep(10); U = b.wellU(); if (U && U.model && U.mixer && U.wellMoved) break; }
log('dressed', !!(U && U.model), '| pack on him', !!(U && U.wellMoved));
if (!U || !U.wellMoved) { log('DONE'); throw new Error('no pack'); }
const NEW = ['strafeL', 'strafeR', 'walkBack', 'wRake', 'wRakeB', 'wPounce', 'wStumble', 'wBigF', 'wBigB', 'wBigL', 'wBigR'];
const R = U.kind.rig, bone = (n) => U.model.getObjectByName(n);
const hR = bone(R.hand), hL = bone(R.handL), hip = bone('hip_016_12'), head = bone(R.head);
const local = (o) => { const v = o.getWorldPosition(new T.Vector3()); return U.g.worldToLocal(v); };
const poseAt = (nm, t, add) => {
  U.mixer.stopAllAction();
  const a = U.clips[nm]; a.reset(); a.play(); a.setEffectiveWeight(1); a.time = t; a.paused = true;
  if (add) { add.reset(); add.play(); add.setEffectiveWeight(1); add.time = t; add.paused = true; }
  U.mixer.update(0); U.g.updateMatrixWorld(true);
};
if (parts.includes('clips')) {
  log('clips', NEW.map((n) => n + ':' + (U.clips[n] ? U.clips[n].getClip().name + '/' + U.clips[n].getClip().duration.toFixed(2) : 'MISSING')).join(' '));
  log('flinches', Object.keys(U.wFlinch || {}).join(','), '| additive', Object.values(U.wFlinch || {}).map((a) => a.blendMode === T.AdditiveAnimationBlendMode).join(','));
  for (let i = 0; i < 30 && !U.natDone; i++) { w.__adv(1); }
  for (const k of ['wA1', 'wA2', 'wA3', 'wRake', 'wRakeB', 'wLeap', 'wPounce']) { const A = U.atk[k]; log('atk', k, 'wind', A.wind.toFixed(2), 'strike', A.strike.toFixed(2), 'recover', A.recover.toFixed(2), 'air', A.air, 'hit', A.hit.toFixed(3), 'nat', A._nat); }
  log('gait speeds', ['strafeL', 'strafeR', 'walkBack'].map((n) => n + ' ' + (U.clipSpeed && U.clipSpeed[n] ? U.clipSpeed[n].toFixed(2) : '?')).join(' | '));
  U.g.rotation.y = 0;
  for (const nm of ['wRake', 'wRakeB', 'wPounce']) {
    const d = U.clips[nm].getClip().duration, rows = [];
    let bestR = [-9, 0], bestL = [-9, 0];
    for (let i = 0; i <= 40; i++) { const t = d * i / 40; poseAt(nm, t); const r = local(hR), l = local(hL), hp = local(hip);
      if (r.z > bestR[0]) bestR = [r.z, i / 40]; if (l.z > bestL[0]) bestL = [l.z, i / 40];
      if (i % 2 === 0) rows.push((i / 40).toFixed(2) + ' R' + r.y.toFixed(2) + '/' + r.z.toFixed(2) + ' L' + l.y.toFixed(2) + '/' + l.z.toFixed(2) + ' hip' + hp.y.toFixed(2)); }
    log('path', nm, 'hand y/forward by fraction:', rows.join(' | '));
    log('path', nm, 'right hand furthest forward at', bestR[1].toFixed(3), '(' + bestR[0].toFixed(2) + ' m), left at', bestL[1].toFixed(3), '(' + bestL[0].toFixed(2) + ' m); table hit', U.atk[nm].hit.toFixed(3));
  }
}
const tile = (lab, W0 = 200) => { const src = b.renderer.domElement, c = document.createElement('canvas'); c.width = W0; c.height = Math.round(W0 * src.height / src.width);
  const g = c.getContext('2d'); g.filter = 'brightness(1.8)'; g.drawImage(src, 0, 0, c.width, c.height); g.filter = 'none';
  g.fillStyle = '#ff0'; g.font = '10px monospace'; g.fillText(lab, 3, 11); return c; };
const sheet = (name, tiles, cols) => { const tw = tiles[0].width, th = tiles[0].height, c = document.createElement('canvas'); c.width = cols * tw; c.height = Math.ceil(tiles.length / cols) * th;
  const g = c.getContext('2d'); tiles.forEach((t, i) => g.drawImage(t, (i % cols) * tw, ((i / cols) | 0) * th));
  const d = c.toDataURL('image/jpeg', 0.8).split(',')[1], n = Math.ceil(d.length / 8000); for (let i = 0; i < n; i++) console.log('[PBIMG]', name, i + '/' + n, d.slice(i * 8000, (i + 1) * 8000)); };
if (parts.includes('stills')) {
  b.setWellPhase(2); b.wellReveal(true); w.__adv(2);   // (stood up on the sand: before it he is down the well)
  const raf = w.requestAnimationFrame; w.requestAnimationFrame = () => 0;
  U.g.visible = true; U.g.rotation.y = 0; const P0 = U.g.position.clone(); U.g.position.z += 10; U.g.position.x += 1.5;   // (open sand, clear of the well's posts)
  const P = U.g.position, shoot = (ang, dist, hy, ly) => { C.position.set(P.x + Math.sin(ang) * dist, P.y + hy, P.z + Math.cos(ang) * dist); C.lookAt(P.x, P.y + ly, P.z); C.updateMatrixWorld(true); };
  const fov0 = C.fov; C.fov = 50; C.updateProjectionMatrix();
  const strip = (nm, n, ang, dist, hy, ly, add) => { const out = []; const d = (add || U.clips[nm]).getClip().duration;
    for (let i = 0; i < n; i++) { const t = d * i / (n - 1); if (add) poseAt('idle01', 0, add), add.time = t, U.mixer.update(0); else poseAt(nm, t); shoot(ang, dist, hy, ly); b.renderer.render(b.scene, C); out.push(tile(nm + ' ' + t.toFixed(2))); }
    return out; };
  const A3 = -0.6;   // three quarters from his front (seaward: landward is the dune)
  sheet('gaits', [...strip('strafeL', 6, A3, 4.2, 1.2, 1.0), ...strip('strafeR', 6, A3, 4.2, 1.2, 1.0), ...strip('walkBack', 6, A3, 4.2, 1.2, 1.0)], 6);
  sheet('rakes', [...strip('wRake', 8, -Math.PI / 2, 4.0, 1.3, 1.1), ...strip('wRakeB', 8, -Math.PI / 2, 4.0, 1.3, 1.1)], 8);
  sheet('pounce', [...strip('wPounce', 16, -Math.PI / 2, 6.0, 1.6, 1.4)], 8);
  sheet('stagger', [...strip('wBigF', 6, A3, 4.2, 1.2, 1.0), ...strip('wBigL', 6, 0, 4.2, 1.2, 1.0), ...strip('wBigR', 6, 0, 4.2, 1.2, 1.0), ...strip('wBigB', 6, A3, 4.2, 1.2, 1.0), ...strip('wStumble', 6, A3, 4.5, 1.3, 1.0)], 6);
  sheet('flinch', ['F', 'B', 'L', 'R'].flatMap((s) => strip('flinch' + s, 6, 0, 4.0, 1.2, 1.1, U.wFlinch[s])), 6);
  C.fov = fov0; C.updateProjectionMatrix(); U.g.position.copy(P0);
  w.requestAnimationFrame = raf; b.animate && b.animate();
  U.mixer.stopAllAction(); U.cur = null;
}
if (parts.includes('stare')) {
  if (Q.get('dev')) b.settings.devMode = true;   // (the crab pack's swim-in owns the lens when the probe jumps past its trigger: dev skips it)
  C.position.set(b.WELL_X + 6, 1.7, b.WELL_Z); b.camBaseY = 1.7;
  b.setWellPhase(2); b.wellReveal(true);
  w.__clockOn();
  const f = []; for (let i = 0; i < 60 * 4; i++) { w.__adv(1); if (i % 15 === 0) { const c = b.cineS(); f.push(C.fov.toFixed(0) + (c.hold ? '' : '!') + '(want ' + c.want + ')'); if (i === 45) log('lens parts', JSON.stringify(b.lensPartsS())); } }
  log('stare lens every 0.25 s (! = let go)', f.join(' '), '| settings fov', b.settings.fov);
}
if (parts.includes('fight')) {
  if (!parts.includes('stare')) { b.setWellPhase(2); b.wellReveal(true); w.__clockOn(); }
  b.setHp(6); const H0 = b.hpS(); let hurt = 0; const sw = {}, cl = {}; let wasAtk = false, backs = 0, wasBack = false, stumbles = 0, wasStum = false;
  for (let i = 0; i < 60 * 30; i++) {
    w.__adv(1);
    if (b.hpS() < H0) { hurt++; b.setHp(6); }
    const a = U.st.atk >= 0; if (a && !wasAtk) sw[U.st.swing] = (sw[U.st.swing] || 0) + 1; wasAtk = a;
    const bk = U.st.back > 0; if (bk && !wasBack) backs++; wasBack = bk;
    const st = U.st.hitClip === 'wStumble' && U.st.recoil > 0; if (st && !wasStum) stumbles++; wasStum = st;
    const n = U.cur ? U.cur.getClip().name : '-'; cl[n] = (cl[n] || 0) + 1;
    if (i % 300 === 299) { C.position.x += (Math.random() - 0.5) * 3; C.position.z += (Math.random() - 0.5) * 3; }   // (a step now and then: room for his leap)
  }
  log('30 s: swings', JSON.stringify(sw), '| hits on you', hurt, '| step-backs', backs, '| stumbles', stumbles);
  log('clips played (frames)', Object.entries(cl).sort((a, b2) => b2[1] - a[1]).map(([k, v]) => k + ':' + v).join(' '));
}
if (parts.includes('pounce')) {
  /* (2026-12-12, the owner: "the well guy jumped thrpugh the floor and dissapeared" — pounces forced from six sides, every 0.1 s:
   * his group's y, his hips' and feet's lowest drawn y, visible, alive) */
  if (!parts.includes('stare') && !parts.includes('fight')) { b.setWellPhase(2); b.wellReveal(true); w.__clockOn(); for (let i = 0; i < 400 && !U.st.awake; i++) w.__adv(1); }
  const P = U.g.position, ft = [bone(R.footL || 'foot_L'), bone(R.foot || 'foot_R')].filter(Boolean);
  for (let k = 0; k < 6; k++) {
    const a = k * Math.PI / 3, rows = [];
    b.setHp(6); U.st.recoil = 0; U.st.stun = 0; U.st.cool = 0; U.st.back = 0; U.st.side = 0;
    C.position.set(P.x + Math.sin(a) * 5, 1.7, P.z + Math.cos(a) * 5); b.camBaseY = 1.7;
    U.st.swing = 'wPounce'; U.st.atk = 0; U.st.chained = false; U.st.chainN = 0; U.st.wait = 0; U.st.landed = false; U.st.feint = 0;
    { const A = U.atk.wPounce; A.air = A.wind * (1 - 0.55 / 1.52); }
    let minY = 9, minHip = 9, minFoot = 9;
    for (let i = 0; i < 60 * 3; i++) {
      w.__adv(1); U.g.updateMatrixWorld(true);
      const hy = hip.getWorldPosition(new T.Vector3()).y, fy = Math.min(...ft.map((f) => f.getWorldPosition(new T.Vector3()).y));
      minY = Math.min(minY, P.y); minHip = Math.min(minHip, hy); minFoot = Math.min(minFoot, fy);
      if (i % 6 === 0) rows.push(`${(i / 60).toFixed(1)}:${U.st.swing === 'wPounce' && U.st.atk >= 0 ? 'P' : (U.cur ? U.cur.getClip().name.slice(0, 6) : '-')} y${P.y.toFixed(2)} h${hy.toFixed(2)} f${fy.toFixed(2)}${U.g.visible ? '' : ' HID'}${U.st.alive ? '' : ' DEAD'}`);
    }
    log('pounce', k, 'from', (a * 180 / Math.PI).toFixed(0), '| min y', minY.toFixed(2), 'hip', minHip.toFixed(2), 'foot', minFoot.toFixed(2), '| at', P.x.toFixed(1), P.z.toFixed(1), '|', rows.join(' '));
  }
}
if (parts.includes('hunt')) {
  /* (2026-12-12, "jumped through the floor and disappeared" — not in a forced pounce: a long fight as a game is fought, you stepping
   * about the well and hitting him light and heavy when he is near, and every frame he is under the sand, too high, hidden, NaN, limp
   * or gone is logged with what he was doing) */
  if (!parts.includes('stare') && !parts.includes('fight')) { b.setWellPhase(2); b.wellReveal(true); w.__clockOn(); }
  const P = U.g.position, odd = [], seen = {}; let hits = 0, grabs = 0, wasHold = false, t0 = 0;
  const snap = (why) => `${(t0 / 60).toFixed(2)}s ${why}: y${P.y.toFixed(2)} hip${hip.getWorldPosition(new T.Vector3()).y.toFixed(2)} at ${P.x.toFixed(1)},${P.z.toFixed(1)} sw ${U.st.atk >= 0 ? U.st.swing + '@' + U.st.atk.toFixed(2) : '-'} clip ${U.cur ? U.cur.getClip().name : '-'} down ${(U.st.down || 0).toFixed(2)} kn ${!!U.st.knocked} rec ${(U.st.recoil || 0).toFixed(2)}/${U.st.hitClip || '-'} rag ${!!U.rag} vis ${U.g.visible} alive ${U.st.alive} ret ${!!U.retired} hold ${!!b.wellClinch.on} wHop ${(U.wHop || 0).toFixed(2)} mdl ${U.model.position.y.toFixed(2)}`;
  for (let i = 0; i < 60 * 150; i++, t0++) {
    { const hp = hip.getWorldPosition(new T.Vector3()); b.lookAt(hp.x, hp.y, hp.z); }   // (your eye on him, as in a fight: a hidden model is then a real one)
    w.__adv(1); U.g.updateMatrixWorld(true);
    b.setHp(6); U.st.hp = Math.max(U.st.hp, 8);
    { const hp = hip.getWorldPosition(new T.Vector3()), off = Math.hypot(hp.x - P.x, hp.z - P.z); if (off > (seen.maxOff || 0)) { seen.maxOff = +off.toFixed(2); seen.maxOffAt = (U.cur ? U.cur.getClip().name : '-'); } }
    const hy = hip.getWorldPosition(new T.Vector3()).y;
    const why = !Number.isFinite(P.x + P.y + P.z + hy) ? 'NaN' : P.y < -0.12 ? 'under' : hy < 0.15 ? 'hip-under' : P.y > 1.4 ? 'high' : !U.g.visible ? 'hidden' : U.rag ? 'limp' : U.retired ? 'retired' : !U.st.alive ? 'dead' : !U.model.visible ? 'model-hidden' : '';
    if (why && (seen[why] = (seen[why] || 0) + 1) <= 6) odd.push(snap(why));
    if (b.wellClinch.on && !wasHold) grabs++; wasHold = b.wellClinch.on;
    if (b.wellClinch.on && i % 8 === 0) b.wellStruggle && b.wellStruggle();
    const d = Math.hypot(C.position.x - P.x, C.position.z - P.z);
    if (i % 600 === 300 && U.st.atk < 0 && !b.wellClinch.on) { const a = Math.random() * Math.PI * 2; C.position.x = P.x + Math.sin(a) * 5; C.position.z = P.z + Math.cos(a) * 5; U.st.recoil = 0; U.st.stun = 0; U.st.swing = 'wPounce'; U.st.atk = 0; U.st.chained = false; U.st.chainN = 0; U.st.landed = false; U.st.feint = 0; const A = U.atk.wPounce; A.air = A.wind * (1 - 0.55 / 1.52); }
    if (!b.wellClinch.on && d < 2.6 && i % 50 === 0) { const r = Math.random(); C.position.y = 1.7; b.hurtMutant(U, 1, r < 0.35 ? 0.95 : 0.25); hits++; }
    if (!b.wellClinch.on && i % 140 === 139) {   // a step: back off, round the well, now and then onto the bank toward the cliff
      const r = Math.random(), wx = b.WELL_X, wz = b.WELL_Z;
      if (r < 0.3) { C.position.x = wx + 2.5 + Math.random() * 6; C.position.z = wz + (Math.random() - 0.5) * 10; }
      else if (r < 0.55) { const a = Math.random() * Math.PI * 2; C.position.x = wx + Math.cos(a) * 2.3; C.position.z = wz + Math.sin(a) * 2.3; }
      else { C.position.x += (Math.random() - 0.5) * 6; C.position.z += (Math.random() - 0.5) * 6; }
      b.camBaseY = C.position.y = 1.7;
    }
  }
  log('hunt 150 s: blows', hits, '| holds', grabs, '| odd frames', JSON.stringify(seen));
  for (const o of odd) log(' ', o);
}
if (parts.includes('hold')) {
  /* (the floor bug, the paths the hunt never reached: his hold on you from start to throw and to tearing loose, and the old hop
   * `wLeap` — what he does if his pack is not on him yet when the fight starts) */
  if (!parts.some((x) => ['stare', 'fight', 'hunt'].includes(x))) { b.setWellPhase(2); b.wellReveal(true); w.__clockOn(); for (let i = 0; i < 400 && !U.st.awake; i++) w.__adv(1); }
  const P = U.g.position;
  const run = (lab, n, each) => { const rows = []; let minY = 9, maxY = -9, minHip = 9, hid = 0;
    for (let i = 0; i < n; i++) { const hp0 = hip.getWorldPosition(new T.Vector3()); b.lookAt(hp0.x, hp0.y, hp0.z); if (each) each(i); w.__adv(1); U.g.updateMatrixWorld(true); b.setHp(6);
      const hy = hip.getWorldPosition(new T.Vector3()).y; minY = Math.min(minY, P.y); maxY = Math.max(maxY, P.y); minHip = Math.min(minHip, hy); if (!U.model.visible || !U.g.visible) hid++;
      if (i % 10 === 0) rows.push(`${(i / 60).toFixed(1)}:${U.cur ? U.cur.getClip().name.slice(0, 7) : '-'} y${P.y.toFixed(2)} h${hy.toFixed(2)}${b.wellClinch.on ? ' H' : ''}${U.model.visible ? '' : ' HID'}`); }
    log(lab, '| y', minY.toFixed(2), '..', maxY.toFixed(2), 'hip min', minHip.toFixed(2), 'hidden frames', hid, '|', rows.join(' ')); };
  for (const brk of [false, true]) {
    b.wellClinch.cool = 0; U.st.atk = -1; U.st.recoil = 0;
    C.position.set(P.x + 1.2, 1.7, P.z); b.camBaseY = 1.7;
    b.wellGrab(U);
    run('hold ' + (brk ? 'torn loose' : 'thrown'), 60 * 4, (i) => { if (brk && i % 6 === 0 && b.wellClinch.on && b.wellStruggleS) b.wellStruggleS(); });
  }
  for (let k = 0; k < 3; k++) {
    const a = k * 2.1; U.st.recoil = 0; U.st.stun = 0; U.st.cool = 0;
    C.position.set(P.x + Math.sin(a) * 4.5, 1.7, P.z + Math.cos(a) * 4.5); b.camBaseY = 1.7; b.wellClinch.cool = 9;
    U.st.swing = 'wLeap'; U.st.atk = 0; U.st.chained = false; U.st.chainN = 0; U.st.landed = false; U.st.feint = 0;
    run('old hop wLeap ' + k, 60 * 2.5);
  }
}
if (parts.includes('hits')) {
  const P = U.g.position, out = [];
  for (const [lab, ang, pw] of [['front light', 0, 0.2], ['left light', Math.PI / 2, 0.2], ['behind light', Math.PI, 0.2], ['front heavy', 0, 0.95], ['right heavy', -Math.PI / 2, 0.95], ['behind heavy', Math.PI, 0.95]]) {
    U.st.atk = -1; U.st.recoil = 0; U.st.stun = 0; U.st.hp = 22; U.st.poise = U.kind.poise; U.st.lightStag = []; U.wFlinchOn = null;
    const ry = U.g.rotation.y, a = ry + ang;
    C.position.set(P.x + Math.sin(a) * 1.8, P.y + 1.7, P.z + Math.cos(a) * 1.8);
    b.hurtMutant(U, 1, pw);
    out.push(lab + ': flinch ' + (U.wFlinchOn ? U.wFlinchOn.getClip().name : '-') + ' stagger ' + (U.st.recoil > 0 ? U.st.hitClip + ' ' + U.st.recoilT.toFixed(2) + 's' : '-'));
    for (let i = 0; i < 40; i++) w.__adv(1);
  }
  log('blows', out.join(' | '));
}
log('errors', JSON.stringify((w.__errs || []).slice(0, 5)));
