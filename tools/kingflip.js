/* THE SCOURGER'S FRONT FLIP (2026-12-13, the owner: "the old final boss had one move when he front flipped over you … use that
 * move for scourger too"). The temple, the fight on; three flips forced from 6 m (`kingFlipStart`): his hips against where the game
 * carries him (the clip's own travel on top of the arc?), how high, where he lands against you (4.5 m behind) and the floor, the turn
 * round, stills; then 60 s of the fight stood 6 m off: how many times he chooses it, and no errors.
 *   PB_PORT=4247 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/kingflip.js' <out> */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
const Q = new URLSearchParams(location.search);
b.settings.devMode = false;
const errs = []; const oe = w.console.error.bind(w.console); w.console.error = (...a) => { errs.push(String(a[0]).slice(0, 200)); oe(...a); };
w.addEventListener('error', (e) => errs.push('uncaught ' + e.message + ' ' + (e.error && e.error.stack ? e.error.stack.split('\n')[1] : '')));
for (let i = 0; i < 300 && !b.state; i++) await sleep(50);
b.devTeleportTemple();
for (let i = 0; i < 900 && !(b.tmpS().ready && b.tmpS().room !== undefined && b.KING.u && b.KING.u.ready); i++) { b.frame(1); await sleep(50); }
log('in the temple', b.tmpS().ready, 'king made', !!b.KING.u, 'ready', !!(b.KING.u && b.KING.u.ready), JSON.stringify(b.kingS()));
const u = b.KING.u; if (!u) { log('NO KING'); throw 0; }
log('clips', Object.keys(u.clips).join(' '));
log('swings', Object.keys(u.atk).map((k) => k + ' w' + u.atk[k].wind.toFixed(2) + ' more ' + (u.atk[k].moreT ? u.atk[k].moreT.map((x) => x.toFixed(2)).join('/') : '-')).join(' | '));
w.__clockOn();
const C0 = 0; const C = b.camera, T = b.THREE, X = b.TMP_X, Y = b.TMP_Y, Z = b.TMP_Z, F = b.tmpFloorAt(0, 0);
const tiles = [];
const grab = (lab) => { b.renderer.render(b.scene, C); const src = b.renderer.domElement, c = w.document.createElement('canvas'); c.width = 400; c.height = Math.round(400 * src.height / src.width); const g = c.getContext('2d'); g.filter = src.style.filter || 'none'; g.drawImage(src, 0, 0, c.width, c.height); g.filter = 'none';   /* (the canvas's own CSS filter, the fight's black and white, drawn in) */ g.fillStyle = '#ff0'; g.font = '12px monospace'; g.fillText(lab, 6, 15); tiles.push(c); };
C.position.set(X - 26, Y + F + 1.7, Z); b.lookAt(X, Y + F + 2, Z); w.__adv(2);
let started = -1;
for (let f = 1; f <= 60 * 14; f++) {
  w.__adv(1);
  const s = b.kingS();
  if (started < 0 && s.cut >= 0) { started = f; log('he comes at frame', f); }
  if (started > 0 && [30, 80, 140, 260, 420, 540, 560, 600].includes(f - started)) grab(`t ${((f - started) / 60).toFixed(1)} y ${(u.g.position.y - Y - F).toFixed(1)} vis ${u.g.visible ? 1 : 0} mist ${b.KFX.mistK.toFixed(2)}`);
  if (started > 0 && s.mode === 'fight') { log('fight on at', ((f - started) / 60).toFixed(2), 's; feet', (u.g.position.y - Y - F).toFixed(2), 'cur', u.cur && u.cur.getClip().name); break; }
}
{ const p = u.g.position, yw = u.g.rotation.y; C.position.set(p.x + Math.sin(yw) * 7, C.position.y, p.z + Math.cos(yw) * 7); w.__adv(1); }

log('flip clip', !!u.clips.flip, u.clips.flip ? u.clips.flip.getClip().duration.toFixed(2) + ' s' : '');
const hips = (() => { let x = null; u.model.traverse((o) => { if (!x && o.isBone && /Hips$/.test(o.name)) x = o; }); return x; })();
const wp = (o) => o.getWorldPosition(new T.Vector3());
for (let n = 0; n < 3; n++) {
  for (let i = 0; i < 240 && b.KING.mode !== 'fight'; i++) w.__adv(1);
  for (let i = 0; i < 300 && u.st.atk >= 0; i++) w.__adv(1);
  const p = u.g.position, yw = n * 1.1; C.position.set(p.x + Math.sin(yw) * 6, C.position.y, p.z + Math.cos(yw) * 6); b.lookAt(p.x, p.y + 2, p.z); w.__adv(1);
  const ok = b.kingFlipStartS(u); if (!ok) { log('flip', n, 'refused (landing outside the podium?)'); continue; }
  const you = C.position.clone(), f0 = p.clone(); let top = -9, worst = 0, fr = 0;
  while (b.KING.mode === 'flip' && fr < 300) { w.__adv(1); fr++; u.model.updateMatrixWorld(true); const h = wp(hips); top = Math.max(top, h.y - b.TMP_Y - F); const off = Math.hypot(h.x - p.x, h.z - p.z); if (off > worst) worst = off;
    if (n === 0 && [12, 30, 50, 75].includes(fr)) { C.position.set(you.x + (you.x - f0.x) * 0.0 + 7 * Math.cos(yw), you.y, you.z - 7 * Math.sin(yw)); b.lookAt(you.x, you.y + 1, you.z); grab('flip f' + fr); C.position.copy(you); } }
  u.model.updateMatrixWorld(true); const h = wp(hips);
  const behind = Math.hypot(p.x - you.x, p.z - you.z), side = ((p.x - you.x) * (you.x - f0.x) + (p.z - you.z) * (you.z - f0.z)) > 0;
  log('flip', n, '| in the air', (fr / 60).toFixed(2), 's | hips highest', top.toFixed(2), 'm over the floor | hips off his root at worst', worst.toFixed(2), 'm, at the landing', Math.hypot(h.x - p.x, h.z - p.z).toFixed(2), '| landed', behind.toFixed(2), 'm from you, behind you', side, '| feet over the floor', (p.y - b.TMP_Y - b.tmpFloorAt(p.x - b.TMP_X, p.z - b.TMP_Z)).toFixed(2), '| then', b.KING.mode);
  let t2 = 0; while (b.KING.mode === 'turn' && t2 < 120) { w.__adv(1); t2++; }
  const fy = u.g.rotation.y, ty = Math.atan2(you.x - p.x, you.z - p.z); let dy = ty - fy; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  log('   turned round in', (t2 / 60).toFixed(2), 's, facing you within', (Math.abs(dy) * 57.3).toFixed(0) + '°, mode', b.KING.mode);
  if (n === 0) { C.position.copy(you); b.lookAt(p.x, p.y + 1.5, p.z); grab('landed, turned'); }
}
// the fight as it is: 60 s stood 6 m off
let flips = 0, was = ''; const free = { n: 0, idle: 0, s: [] }, modes = {};
b.KING.flipAsk = 0; b.KING.flipOut = 0;
for (let f = 0; f < 60 * 60; f++) {
  const p = u.g.position; const d = Math.hypot(p.x - C.position.x, p.z - C.position.z);
  if (f % 240 === 0 || d > 12) { let vx = b.TMP_X - p.x, vz = b.TMP_Z - p.z; const L = Math.hypot(vx, vz); if (L < 2) { vx = C.position.x - p.x; vz = C.position.z - p.z; } const m = Math.hypot(vx, vz) || 1; C.position.set(p.x + vx / m * 6, C.position.y, p.z + vz / m * 6); }   // (stood still; every 4 s a step back to 6 m)
  b.lookAt(p.x, p.y + 2, p.z); w.__adv(1);
  if (b.KING.mode === 'flip' && was !== 'flip') flips++; was = b.KING.mode;
  { const st = u.st; if (b.KING.mode === 'fight') { free.n++; if (st.atk < 0) { free.idle++; if (free.s.length < 30 && (f % 7 === 0 || b.KING.cd < 0)) free.s.push(`${(f / 60).toFixed(1)}:cd${b.KING.cd.toFixed(1)} d${d.toFixed(1)} st${st.stun > 0 ? 'S' : ''}${st.recoil > 0 ? 'R' : ''}${(st.down || 0) > 0 ? 'D' : ''}${st.roar > 0 ? 'O' : ''}${st.struck ? 'K' : ''}${b.frozen() ? 'F' : ''} hp${(st.hp / 320).toFixed(2)} cl${b.KING.climbs}`); } } modes[b.KING.mode] = (modes[b.KING.mode] || 0) + 1; }
  if (b.state().hp < 3) b.heal();
  if (!u.st.alive) break;
}
log('frames by mode', JSON.stringify(modes), '| fight frames', free.n, 'free of a blow', free.idle, '| samples', free.s.join(' '));
log('60 s of fight, a step back to 6 m every 4 s: flips', flips, '| asked', b.KING.flipAsk, 'refused at the edge', b.KING.flipOut || 0, '| you from the middle', Math.hypot(C.position.x - b.TMP_X, C.position.z - b.TMP_Z).toFixed(1), 'm (the podium', (b.KING_PILLARS ? b.KING_PILLARS.face - 4 : '?'), ')', '| errors', errs.length, errs.slice(0, 3).join(' || '));
if (tiles.length) {
const cols = 4, tw = tiles[0].width, th = tiles[0].height, cv = w.document.createElement('canvas'); cv.width = cols * tw; cv.height = Math.ceil(tiles.length / cols) * th;
const g = cv.getContext('2d'); tiles.forEach((c, i) => g.drawImage(c, (i % cols) * tw, ((i / cols) | 0) * th));
const d = cv.toDataURL('image/jpeg', 0.85).split(',')[1], n = Math.ceil(d.length / 8000);
for (let i = 0; i < n; i++) console.log('[PBIMG]', 'kingfight', i + '/' + n, d.slice(i * 8000, (i + 1) * 8000));
}
log('DONE');
