/* WHAT STOPS YOU AT THE PIER'S RUBBLE (2026-12-07, the owner's still: two barrels standing behind the spliff crate's boards, a rowboat
 * left, readout feet −9.11, −0.31, 33.23, look −2.31, aim −8.15, 0.46, 33.20: "walk from right here i told you to fix this i hit something
 * invisible. fix every glitch involving these crates"). As a game (dev off): the keep placed, the spliff crate broken by the real path
 * (`&break=crate` the default; `all` every store; `none`), 4 s for its boards; then a map of what is round his feet, and from his spot a
 * fan of `&n` headings walked `&secs` seconds each: every stop with W held, with what Jolt's rays at knee/waist/chest meet ahead and how far.
 *   PB_PORT=4241 PB_WAIT=700 PB_Q='&f=/tools/keepinvis.js' sh tools/probe.sh evalFile <out> */
const Q = new URLSearchParams(location.search);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = Q.get('dev') === '1'; b.fallbackLook = true;
const R0 = b.ROOM_BACK.keep; R0.load(); for (let i = 0; i < 1500 && !R0.ready(); i++) { b.frame(1); await sleep(30); }
b.clearRoomFlags(); R0.place(); for (let i = 0; i < 200; i++) { b.frame(1); await sleep(20); }
for (let i = 0; i < 300 && !(b.keepStoresS().length && b.keepStoresS().every((S) => S.mesh || S.dead)); i++) { b.frame(1); await sleep(30); }
w.__clockOn();
const KX = -6000, KY = 800, KZ = 6000, C = b.camera, T = b.THREE || b.TB3;
const fx = +(Q.get('x') || -9.11), fz = +(Q.get('z') || 33.23), fy = +(Q.get('fy') || -0.31);
const K = b.keepCrateS();
log('spliff crate', K ? `at ${(K.cx - KX).toFixed(2)},${(K.cz - KZ).toFixed(2)} top ${(K.top - KY).toFixed(2)} dead ${!!K.dead}` : 'none');
for (const S of (b.keepStoresS ? b.keepStoresS() : [])) { const bx = S.box || (S.mesh && new T.Box3().setFromObject(S.mesh)); log('store', S.D && S.D.id, S.D && S.D.kind, bx ? `x ${(bx.min.x - KX).toFixed(2)}..${(bx.max.x - KX).toFixed(2)} z ${(bx.min.z - KZ).toFixed(2)}..${(bx.max.z - KZ).toFixed(2)} y ${(bx.min.y - KY).toFixed(2)}..${(bx.max.y - KY).toFixed(2)}` : '?', 'dead', !!S.dead, 'jb', !!S.jb); }
const brk = Q.get('break') || 'crate';
if (brk === 'all') for (const S of (b.keepStoresS ? b.keepStoresS() : [])) if (!S.dead) b.smashKeepStoreS(S, 6);
if ((brk === 'crate' || brk === 'all') && K && !K.dead) b.smashKeepCrate(6);
for (let i = 0; i < 260; i++) w.__adv(1);
log('boards', b.shBoardsS.length, 'spliff', JSON.stringify(b.spliffState && b.spliffState()));
// what is under his feet: Jolt straight down, the walk's cell
const down = (x, z) => { const a = new T.Vector3(KX + x, KY + 3, KZ + z); const d = b.jphRayStillS(a, new T.Vector3(0, -1, 0), 8); return d === null ? 'none' : `${(3 - d).toFixed(2)} ${b.jphRayWhoS()}`; };
log('under his feet (Jolt, keep y):', down(fx, fz), '| cell', JSON.stringify((b.keepCellAtS(KX + fx, KZ + fz) || []).map((v) => +(+v - (v > 100 ? KY : 0)).toFixed(2))));
{ log('Jolt floor round him, x −1.5..+1.5 by 0.5 (keep y):'); for (let dz = -1.5; dz <= 1.51; dz += 0.5) { const r = []; for (let dx = -1.5; dx <= 1.51; dx += 0.5) r.push(down(fx + dx, fz + dz).split(' ')[0]); log(`  z ${(fz + dz).toFixed(1)}: ` + r.join(' ')); } }
// what is DRAWN under him: a three.js ray down through the keep's visible meshes, named by their nearest named ancestor
{ const rc = new T.Raycaster(), W = b.keepWorld; const nm = (o) => { let q = o; while (q && !q.name) q = q.parent; return q ? q.name : '?'; };
  for (const [dx, dz] of [[0, 0], [0.5, 0], [1, 0], [0, 0.5], [0, -0.5], [-0.5, 0]]) {
    rc.set(new T.Vector3(KX + fx + dx, KY + 4, KZ + fz + dz), new T.Vector3(0, -1, 0)); rc.far = 10;
    let hs0 = []; try { hs0 = rc.intersectObject(W, true); } catch (e) { hs0 = []; log('ray failed', e.message); } const hs = hs0.filter((h) => h.object.visible && h.object.name !== 'hitProxy').slice(0, 4);
    log(`drawn under +${dx},+${dz}:`, hs.map((h) => `${(h.point.y - KY).toFixed(2)} ${nm(h.object)}${h.object.isInstancedMesh ? '(inst)' : ''}`).join(' | ') || 'nothing'); } }
// the walk's cells and its floor answer along +X from his spot (2026-12-11: 'head room' at the dock)
{ const fe = KY + fy; for (let dx = 0; dx <= 2.01; dx += 0.1) { const x = KX + fx + dx, z = KZ + fz, c = b.keepCellAtS(x, z), st = b.keepStandAtS(x, z, fe, 0.5);
  log(`  +${dx.toFixed(1)} cell`, JSON.stringify((c || []).map((v) => +(+v).toFixed(2))), 'floor', st ? `f ${(st.f - KY).toFixed(2)} c ${(st.c - KY).toFixed(2)}` : 'null', 'stores', b.keepStoresS().filter((S) => !S.dead).length); } }
// where the lifted pieces are (their drawn mesh, invisible) against where their boxes say
{ const wb = (o) => { o.updateMatrixWorld(true); const bb = new T.Box3(), v = new T.Vector3(), g = o.geometry, ix = g.index, ps = g.attributes.position; for (let i = 0; i < ix.count; i++) bb.expandByPoint(v.fromBufferAttribute(ps, ix.getX(i)).applyMatrix4(o.matrixWorld)); return `x ${(bb.min.x - KX).toFixed(2)}..${(bb.max.x - KX).toFixed(2)} z ${(bb.min.z - KZ).toFixed(2)}..${(bb.max.z - KZ).toFixed(2)}`; };
  const KC = b.keepCrateS(); if (KC && KC.piece) log('PIECE keepCrate', wb(KC.piece), 'parent', KC.piece.parent && KC.piece.parent.name, 'inWorld', b.keepWorld === KC.piece.parent, 'pos', KC.piece.position.toArray().map((v) => v.toFixed(2)).join(','));
  for (const S of (b.keepStoresS ? b.keepStoresS() : [])) if (S.piece) log('PIECE', S.D.id, wb(S.piece), 'parent', S.piece.parent && S.piece.parent.name, 'to', JSON.stringify(S.D.to || null)); }
// the faces the wall push meets round his feet
{ const fe = KY + fy; log('WALLS near', b.keepWallWhoS(KX + fx, KZ + fz + 0.25, 0.6, fe + 0.3, fe + 1.75)); }
// the fan
const n = +(Q.get('n') || 16), secs = +(Q.get('secs') || 1.6), eye = () => (b.playerEyeS ? b.playerEyeS() : 1.7);
const ahead = (yaw, h) => { const f = b.camBaseY - eye(); const a = new T.Vector3(C.position.x, f + h, C.position.z); const d = new T.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)); const t = b.jphRayStillS(a, d, 1.2); return t === null ? '-' : `${t.toFixed(2)} ${b.jphRayWhoS()}`; };
let stops = 0;
{ const S = b.state(); log('state', JSON.stringify({ dying: S.dying, menu: S.menuOpen, dialog: S.dialogOpen, note: S.noteOpen, insp: S.inspecting, started: S.started, intro: S.introDone, hp: S.hp, ground: S.onGround })); }
for (let k = 0; k < n; k++) {
  const y0 = Q.get('y0') !== null ? +Q.get('y0') : -Math.PI, y1 = Q.get('y1') !== null ? +Q.get('y1') : Math.PI, yaw = y0 + ((y1 - y0) * k) / (Q.get('y0') !== null ? Math.max(1, n - 1) : n);
  C.position.set(KX + fx, KY + fy + eye(), KZ + fz); b.camBaseY = C.position.y; b.look(yaw, -0.2);
  for (let i = 0; i < 12; i++) { C.position.x = KX + fx; C.position.z = KZ + fz; b.keys.KeyW = false; w.__adv(1); }
  let px = C.position.x, pz = C.position.z, walked = 0; const ev = [];
  for (let i = 0; i < Math.round(secs * 60); i++) {
    b.look(yaw, -0.2); b.keys.KeyW = true; w.__lastWhy = null; w.__kwWhy = (r, o) => { w.__lastWhy = r + ' ' + JSON.stringify(o); }; w.__kpDbg = (o) => { w.__lastWhy = (w.__lastWhy ? w.__lastWhy + ' ' : '') + 'push out ' + o.out.map((v) => v.toFixed(3)).join(',') + ' wall ' + o.wall.map((v) => v.toFixed(3)).join(',') + ' by ' + (o.why || '-'); }; w.__adv(1); w.__kwWhy = null; w.__kpDbg = null;
    const mv = Math.hypot(C.position.x - px, C.position.z - pz); walked += mv;
    if (mv < 0.004 && ev.length < 3) ev.push(`[${w.__lastWhy || 'no refusal'}] ` + `stop@${i} at ${(C.position.x - KX).toFixed(2)},${(C.position.z - KZ).toFixed(2)} f ${(b.camBaseY - eye() - KY).toFixed(2)} ahead knee ${ahead(yaw, 0.35)} | waist ${ahead(yaw, 0.9)} | chest ${ahead(yaw, 1.4)}`);
    px = C.position.x; pz = C.position.z;
  }
  b.keys.KeyW = false;
  if (ev.length) stops++;
  log(`yaw ${yaw.toFixed(2)}: walked ${walked.toFixed(2)} m, from feet ${fy} to ${(b.camBaseY - eye() - KY).toFixed(2)}`); for (const e of ev) log('    ' + e);
}
log('headings with a stop', stops, 'of', n);
if (b.cutStatS) log('leaf cards left out', JSON.stringify(b.cutStatS()));
