/* THE SEWER LAMP UNDER GRAVITY (2026-12-13, the owner: "make it all have weight and gravity and make sense", and "the player has to
 * press Q and use the actual kick"). The going lamp in the branch is let go as you come to it and falls as a body (`sewP.body`) on its
 * cord (`sewP.cord`); you kick it with the boot. This walks the lot frame by frame: the fall (its path, its spin, where it lies, how
 * deep any point of it is in the walk), the cord (its lowest point, how far any link is inside a solid), then a Q kick from the wall
 * side toward the water (the path, the splash, `sewLL` 2, the shock), a Q kick along the walk (it stays on the walk), and a restore
 * with it down and with it in (settled, still). Sheets: the fall and the kick from across the channel under a work light, and the
 * kick from your own eyes. Run: PB_PORT=4231 PB_WAIT=500 sh tools/probe.sh 'evalFile&f=/tools/sewlampfall.js' <out>  (&shots=0) */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
const Q = new URLSearchParams(location.search), SHOTS = Q.get('shots') !== '0';
b.settings.devMode = true;
for (let i = 0; i < 300 && !b.state().started; i++) { b.frame(1); await sleep(30); }
b.introDone = true; b.started = true; b.loadSewer();
for (let i = 0; i < 900 && !b.sewS().ready; i++) { b.frame(1); await sleep(40); }
for (const e of ['overlay', 'blackout']) { const el = w.document.getElementById(e); if (el) { el.style.transition = 'none'; el.style.opacity = '0'; } }
const G = b.sewG(), S = G.SEW, P = G.P, T = b.THREE, X = G.SEW_X, Y = G.SEW_Y, Z = G.SEW_Z;
const mon = () => { const m = b.sewMon && b.sewMon(); if (m && m.g) m.g.visible = false; };
const key = (code, on) => w.dispatchEvent(new w.KeyboardEvent(on ? 'keydown' : 'keyup', { code, key: code.replace('Key', '').toLowerCase() }));
const grab = (gain = 1.0, W0 = 360) => { const src = b.renderer.domElement, c = w.document.createElement('canvas'); c.width = W0; c.height = Math.round(W0 * src.height / src.width); const g = c.getContext('2d'); g.filter = `brightness(${gain})`; g.drawImage(src, 0, 0, c.width, c.height); return c; };
const sheet = (name, tiles, cols = 6) => {
  if (!tiles.length) return;
  const tw = tiles[0].width, th = tiles[0].height, c = w.document.createElement('canvas'); c.width = cols * tw; c.height = Math.ceil(tiles.length / cols) * th;
  const g = c.getContext('2d'); tiles.forEach((t, i) => g.drawImage(t, (i % cols) * tw, ((i / cols) | 0) * th));
  const d = c.toDataURL('image/jpeg', 0.8).split(',')[1], n = Math.ceil(d.length / 8000);
  for (let i = 0; i < n; i++) console.log('[PBIMG]', name, i + '/' + n, d.slice(i * 8000, (i + 1) * 8000));
};
// how deep the lamp's lowest point and the cord's links are in the branch's solids (the same floor the sim uses, measured apart)
const floorAt = (x, z) => Math.abs(z - S.T_Z) < S.LIP ? -1.47 : S.WALK;
const lampLow = () => { const H = P.fallLamp.hold; H.updateMatrixWorld(true); const bb = new T.Box3(); H.traverse((o) => { if (o.isMesh && o.visible) bb.expandByObject(o, true); }); const cz = (bb.min.z + bb.max.z) / 2 - Z, cx = (bb.min.x + bb.max.x) / 2 - X; return { low: +(bb.min.y - Y).toFixed(3), floor: floorAt(cx, cz), x: +cx.toFixed(2), z: +cz.toFixed(2) }; };
const cordS = () => { const C = P.cord; if (!C) return null; let lo = 9, inn = 0, wet = 0; const N = C.X.length / 3;
  for (let i = 1; i < N - 1; i++) { const x = C.X[i * 3], y = C.X[i * 3 + 1], z = C.X[i * 3 + 2]; lo = Math.min(lo, y); inn = Math.max(inn, floorAt(x, z) - y); if (y < S.WATER) wet++; }
  return { lo: +lo.toFixed(3), inside: +inn.toFixed(3), wet, len: +C.len.toFixed(2), sleep: C.sleep }; };
const chainS = () => { const K = P.chn; if (!K) return null; let lo = 9, inn = 0, hi = -9; const N = K.X.length / 3;
  for (let i = 1; i < N; i++) { const x = K.X[i * 3], y = K.X[i * 3 + 1], z = K.X[i * 3 + 2]; lo = Math.min(lo, y); hi = Math.max(hi, y); inn = Math.max(inn, floorAt(x, z) - y); }
  return { lo: +lo.toFixed(3), hi: +hi.toFixed(3), inside: +inn.toFixed(3), sleep: K.sleep, shown: P.chainMesh.visible }; };
const st = () => b.sewLampS();
const fmt = (o) => JSON.stringify(o);
const work = new T.AmbientLight(0xffffff, 1.5);
let sideX = 15.2;
const side = () => { b.sewSet(sideX + 2.4, S.T_Z + 2.3, 0, 0); b.lookAt(sideX + X, -0.95 + Y, S.T_Z - 0.9 + Z); };   // (across the channel on the north walk, looking back down at it)

// ---- THE FALL
b.sewRestore({ lv: 15, ll: 0 }); b.placeInSewer(); mon();
w.__clockOn();
for (let i = 0; i < 30; i++) { b.sewSet(10.0, S.T_Z - 1.85, -Math.PI / 2, 0.1); w.__adv(1); }
log('dims', fmt({ h: P.fallLamp.dim && P.fallLamp.dim.h }), 'before: ll', st().ll, 'lamp', fmt(lampLow()), 'home', P.fallLamp.home.toArray().map((v) => +v.toFixed(2)).join(','));
let f0 = -1, tiles = [], t0 = performance.now(), frames = 0, maxV = 0;
for (let f = 0; f < 420; f++) {
  if (f0 < 0) b.sewSet(10.0, S.T_Z - 1.85, -Math.PI / 2, 0.1); else side();
  if (f0 < 0 && P.body && P.body.falling) { f0 = f; b.scene.add(work); log('let go at frame', f); }
  const a = performance.now(); w.__adv(1); frames += performance.now() - a;
  mon();
  if (P.body) maxV = Math.max(maxV, P.body.V.length());
  if (f0 >= 0 && (f - f0) % 5 === 0 && f - f0 <= 150) { const B = P.body; log('fall', f - f0, 'P', B.P.x.toFixed(2), B.P.y.toFixed(2), B.P.z.toFixed(2), '|V|', B.V.length().toFixed(2), '|W|', B.W.length().toFixed(2), 'll', st().ll, 'sleep', B.sleep, 'cord', fmt(cordS())); }
  if (SHOTS && f0 >= 0 && (f - f0) % 4 === 0 && f - f0 <= 92) tiles.push(grab(1.0));
  if (f0 >= 0 && P.body.sleep && P.cord && P.cord.sleep && f - f0 > 60) { log('all still at', f - f0, 'frames after the let-go'); break; }
}
b.scene.remove(work);
sheet('fall', tiles); tiles = [];
{ const D = P.fallLamp.dim; log('DIMS h', D.h.toFixed(3), 'w', D.w.toFixed(3), 'chain', D.cl.toFixed(3), D.cw.toFixed(3), 'chain mesh', !!D.chain, D.chain && D.chain.visible, 'links', P.chainMesh.visible); }
log('AT REST: ll', st().ll, 'lamp', fmt(lampLow()), 'cord', fmt(cordS()), 'chain', fmt(chainS()), 'max speed', maxV.toFixed(2));
// a still of where it lies and how the cord lies, close
// close, from two sides: how it lies, its chain, its cable
if (SHOTS) { b.scene.add(work); const Bp = P.body.P, shots = [];
  for (const [ox, oz] of [[-1.1, 0.55], [1.0, 0.6]]) {
    const sx = Bp.x + ox, sz = Math.max(S.T_Z - 2.5, Math.min(S.T_Z - 1.25, Bp.z + oz));
    for (let k = 0; k < 2; k++) { b.sewSet(sx, sz, 0, 0); b.camera.position.y = Y + S.WALK + 1.0; b.lookAt(Bp.x + X, Bp.y + Y - 0.05, Bp.z + Z); b.camera.position.y = Y + S.WALK + 1.0; w.__adv(1); }
    b.camera.position.y = Y + S.WALK + 1.0; b.renderer.render(b.scene, b.camera); shots.push(grab(1.0, 640)); }
  sheet('rest', shots, 2); b.scene.remove(work); }
log('phys ms (worst, the fall)', (P.physMs || 0).toFixed(3));

// ---- MORE FALLS (&falls=N): where it comes to rest each time — it must never roll off the walk into the water by itself
for (let t = 0, NF = +(Q.get('falls') || 0); t < NF; t++) {
  b.sewRestore({ lv: 15, ll: 0 }); b.placeInSewer(); mon();
  let f = 0; for (; f < 700; f++) { b.sewSet(10.0, S.T_Z - 1.85, -Math.PI / 2, 0.1); w.__adv(1); if (P.body && P.body.sleep && st().ll && f > 80) break; }
  const B = P.body; log('FALL', t, 'rests at', B.P.x.toFixed(2), B.P.y.toFixed(2), B.P.z.toFixed(2), '| off the lip by', (Math.abs(B.P.z - S.T_Z) - S.LIP).toFixed(2), 'm | ll', st().ll, 'frames', f, st().ll !== 1 ? 'WENT IN BY ITSELF' : '');
}
// ---- THE KICK, Q, from the wall side toward the water — from your own eyes, then from across
// (stood off its -x side, a little toward the wall if there is room, facing `dir` (a heading, 0 = along +x, + toward the water) and looking down)
const kickFrom = async (dir, lab, film) => {
  const B = P.body, sx = B.P.x - 0.85, sz = Math.max(S.T_Z - 2.4, Math.min(S.T_Z - 1.3, B.P.z - 0.15)), fx = Math.cos(dir), fz = Math.sin(dir);
  b.sewSet(sx, sz, Math.atan2(-fx, -fz), -0.5); w.__adv(1);
  // (the wall pushes you off a spot too near it: aim from where you really stand, the lamp kept 40° inside the kick's 60° cone)
  const ax = b.camera.position.x - X, az = b.camera.position.z - Z, la = Math.atan2(B.P.z - az, B.P.x - ax), hd = Math.max(la - 0.7, Math.min(la + 0.7, dir));
  b.sewSet(ax, az, Math.atan2(-Math.cos(hd), -Math.sin(hd)), -0.5); w.__adv(1);
  const p0 = B.P.clone(), shock0 = P.shockT || 0, cam = b.camera.position.clone(), q = b.camera.quaternion.clone();
  key('KeyQ', true); w.__adv(1); key('KeyQ', false);
  { const c = b.camera.position, lx = c.x - X, lz = c.z - Z, D = b.camera.getWorldDirection(new T.Vector3()); D.y = 0; D.normalize();
    const dx = B.P.x - lx, dz = B.P.z - lz, d = Math.hypot(dx, dz), K = b.kickS();
    log(lab, 'at the press: stand', lx.toFixed(2), lz.toFixed(2), 'wanted', sx.toFixed(2), sz.toFixed(2), 'lamp', B.P.x.toFixed(2), B.P.y.toFixed(2), B.P.z.toFixed(2), 'd', d.toFixed(2), 'dot', ((dx * D.x + dz * D.z) / d).toFixed(2), 'feet', (c.y - Y - b.playerEyeS()).toFixed(2), 'kick on', K.on, 'cd', (+K.cd).toFixed(2)); }
  let hitF = -1, wetF = -1, shocked = false, out = [];
  for (let f = 0; f < 300; f++) {
    if (film === 'eye') { b.camera.position.copy(cam); b.camera.quaternion.copy(q); } else if (film === 'side' && f > 8) side();
    w.__adv(1); mon();
    if (hitF < 0 && !B.sleep) { hitF = f; log(lab, 'the boot met it at frame', f, 'V', B.V.x.toFixed(2), B.V.y.toFixed(2), B.V.z.toFixed(2), '|W|', B.W.length().toFixed(2)); }
    if (wetF < 0 && st().ll === 2) wetF = f;
    if ((P.shockT || 0) > shock0 + 0.01) shocked = true;
    if (hitF >= 0 && f % 6 === 0 && f - hitF < 120) log(lab, 'f', f, 'P', B.P.x.toFixed(2), B.P.y.toFixed(2), B.P.z.toFixed(2), '|V|', B.V.length().toFixed(2), 'll', st().ll, 'cord', fmt(cordS()));
    if (film && SHOTS && f % 3 === 0 && f < 75) out.push(grab(1.0));
    if (hitF >= 0 && B.sleep && P.cord.sleep && f > hitF + 30) break;
  }
  log(lab, 'RESULT: hit', hitF >= 0, 'into the water at frame', wetF, 'll', st().ll, 'shock', shocked, 'moved', p0.distanceTo(B.P).toFixed(2), 'lies', fmt(lampLow()), 'cord', fmt(cordS()), 'chain', fmt(chainS()));
  log(lab, 'phys ms (worst)', (P.physMs || 0).toFixed(3)); P.physMs = 0;
  return out;
};

const L0 = P.body.P.clone(); sideX = L0.x;
log('gen on', b.sewS().gen);
b.scene.add(work);
sheet('kickEye', await kickFrom(0.9, 'EYE', 'eye'));
b.scene.remove(work);

// again from across, on a fresh one put down by a restore (the stored pose, settled)
b.sewRestore({ lv: 15, ll: 1 }); b.placeInSewer(); mon(); for (let i = 0; i < 20; i++) w.__adv(1);
log('RESTORED ll 1: lamp', fmt(lampLow()), 'body', fmt(st().body), 'cord', fmt(cordS())); sideX = P.body.P.x;
b.scene.add(work);
sheet('kickSide', await kickFrom(0.9, 'SIDE', 'side'));
b.scene.remove(work);
// along the walk: it should skid and stay on the walk (kick it again to get it in)
b.sewRestore({ lv: 15, ll: 1 }); b.placeInSewer(); mon(); for (let i = 0; i < 20; i++) w.__adv(1);
await kickFrom(0, 'ALONG', null);
// what the lamp's frame costs while it moves, on the real clock: a fresh one kicked, its physics stepped alone
{ b.sewRestore({ lv: 15, ll: 1 }); b.placeInSewer(); mon(); for (let i = 0; i < 10; i++) w.__adv(1);
  const B = P.body; B.sleep = false; B.V.set(1.6, 1.2, 2.4); B.W.set(3, 1, 2); for (const R of [P.cord, P.chn]) if (R) R.sleep = false;
  const now = w.__realNow || (() => performance.now()); let sum = 0, worst = 0, n = 0;
  for (let i = 0; i < 150; i++) { const a = now(); b.sewLampPhysS(1 / 60); const d = now() - a; sum += d; worst = Math.max(worst, d); n++; }
  log('PHYS COST per frame while it moves: mean', (sum / n).toFixed(3), 'ms, worst', worst.toFixed(3), 'ms over', n, 'frames; asleep after', B.sleep, P.cord.sleep, P.chn.sleep); }
// and a restore with it in the water
b.sewRestore({ lv: 15, ll: 2 }); b.placeInSewer(); mon(); for (let i = 0; i < 60; i++) w.__adv(1);
log('RESTORED ll 2: lamp', fmt(lampLow()), 'body', fmt(st().body), 'cord', fmt(cordS()), 'chain', fmt(chainS()));
log('frame ms over the fall (mean)', (frames / Math.max(1, f0 + 1)).toFixed(2));
b.settings.devMode = false;
