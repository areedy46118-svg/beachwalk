/* STANDING IN THE TAVERN'S WINDOW (2026-11-27, the owner: "standing on the edge of the window is laggy and you fall through the floor
 * fix this and the open wall textures need fixing too"). A bay broken; you walked out onto the sill and held there 4 s: your feet
 * over the hall's floor, `tavOut`, and the frame's real time (each frame rendered); back into the hall; then off the lip (dev mode puts
 * you back). Stills from the sill: left and right along the opening's cut sides, up at its head, out, down.
 *   PB_PORT=4243 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/tavsill.js' <out> */
{ const Q0 = new URLSearchParams(location.search); if (Q0.get('noclip')) w.__tavNoClip = 1; }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
const RB = b.ROOM_BACK.tav; RB.load(); for (let i = 0; i < 400 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
b.clearRoomFlags(); RB.place(); for (let i = 0; i < 90; i++) { b.frame(1); await sleep(20); }
for (let i = 0; i < 600 && !b.TAV_YARDS.on; i++) { b.frame(1); await sleep(40); }
b.settings.devMode = true; w.__clockOn();
const T = b.THREE, C = b.camera, X = -6000, Y = 800, Z = 12000, W = b.TAV_WINS, fl0 = b.tavInfoS().floor(X - 1.4, Z - 10, Y + 10), fl = typeof fl0 === 'number' ? fl0 : fl0.f;
const errs = []; w.addEventListener('error', (e) => errs.push(String(e.message).slice(0, 140)));
const R = b.renderer, gl = R.getContext(), px = new Uint8Array(4), now = w.__realNow || performance.now.bind(performance);
const frameMs = () => { const t0 = now(); w.__adv(1); R.render(b.scene, C); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return now() - t0; };
const rail = b.tavRailS(); const bi = rail ? rail.bays.findIndex((B) => B.x0 < W.cx && B.x1 > W.cx) : -1;
let GX = -2.4; b.tavOutResetS(); if (rail) rail.bays[0].dead = true;   // (bay 0, as tools/tavfall.js does it)
for (let i = 0; i < 90; i++) w.__adv(1);
log('GAP at', GX.toFixed(2), b.tavRailGapS(GX), '| floor cells at z -12.8/-12.9/-13.0/-13.2:', [-12.8, -12.9, -13.0, -13.2].map((z) => { const r = b.tavFloorAtS(X + GX, Z + z, fl); return r ? (typeof r === 'number' ? r - fl : (r.f !== undefined ? r.f - fl : 'y')).toString().slice(0, 5) : 'none'; }).join(' '));
log('WALLS between -12.70 and -12.85 at feet+0.8/1.25/1.68:', [0.8, 1.25, 1.68].map((h) => b.tavWallHitS(X + GX, Z - 12.70, X + GX, Z - 12.85, fl + h)).join(','), '| -12.85 to -13.2:', [0.8, 1.25, 1.68].map((h) => b.tavWallHitS(X + GX, Z - 12.85, X + GX, Z - 13.2, fl + h)).join(','));
log('bays dead', rail ? rail.bays.map((B) => B.dead ? 1 : 0).join('') : '-', '| sill', W.sill, 'lip', W.edge);
// walk out: the position stepped each frame as a walk would, the game clamping it
const feet = () => (b.camBaseS() - 1.7 - fl);
C.position.set(X + GX, fl + 1.7, Z - 12.2); b.camBaseY = C.position.y; b.look(0, -0.1);
{ const tr = []; for (let f = 0; f < 60; f++) { C.position.z = Math.max(C.position.z - 0.05, Z - 13.35); b.look(0, -0.1); w.__adv(1); if (f % 3 === 0) tr.push(f + ':' + (C.position.x - X).toFixed(2) + ',' + (C.position.z - Z).toFixed(2) + ' f' + feet().toFixed(2) + (b.tavOutS() ? ' OUT' : '') + (b.state().inTavern === false ? ' notav' : '')); } log('WALK', tr.join(' | ')); }
log('ON THE SILL: local z', (C.position.z - Z).toFixed(2), '| feet over the floor', feet().toFixed(2), '| tavOut', !!b.tavOutS());
let worst = 0, sum = 0, n = 0, minFeet = 9;
for (let f = 0; f < 240; f++) { b.look(Math.sin(f / 40) * 0.8, -0.3 + Math.sin(f / 23) * 0.3); const ms = frameMs(); worst = Math.max(worst, ms); sum += ms; n++; minFeet = Math.min(minFeet, feet()); }
log('HELD 4 s: local z', (C.position.z - Z).toFixed(2), '| lowest feet', minFeet.toFixed(2), '| frame mean', (sum / n).toFixed(1), 'ms worst', worst.toFixed(1), 'ms');
// the same in the hall a step back, for comparison
C.position.set(X + GX, fl + 1.7, Z - 11.5); b.camBaseY = C.position.y; for (let i = 0; i < 20; i++) w.__adv(1);
{ let wv = 0, sv = 0; for (let f = 0; f < 120; f++) { b.look(Math.sin(f / 40) * 0.8, -0.3); const ms = frameMs(); wv = Math.max(wv, ms); sv += ms; } log('IN THE HALL: frame mean', (sv / 120).toFixed(1), 'ms worst', wv.toFixed(1)); }
// back onto the sill, the stills
C.position.set(X + GX, fl + 1.7, Z - 12.2); b.camBaseY = C.position.y; for (let f = 0; f < 60; f++) { C.position.z = Math.max(C.position.z - 0.05, Z - 13.3); w.__adv(1); }
const shotAt = (nm, yaw, pitch) => { for (let i = 0; i < 3; i++) { b.look(yaw, pitch); w.__adv(1); } C.updateMatrixWorld(true); R.render(b.scene, C); shot(nm, 560, 1.0); };
{ const rc = new T.Raycaster(); for (const [nm, yaw, pitch, sx] of [['left', 1.35, 0, 0], ['left_mid', 1.35, 0, 0.25], ['up', 0, 1.1, 0], ['up_l', 0, 1.1, -0.4]]) { b.look(yaw, pitch); w.__adv(1); C.updateMatrixWorld(true); rc.setFromCamera(new T.Vector2(sx, 0), C); rc.far = 12;
  const hs = rc.intersectObject(b.scene, true).filter((h) => h.object.visible && h.object.isMesh && !/hitProxy/.test(h.object.name)).slice(0, 3);
  log('RAY', nm, hs.map((h) => (h.object.name || '?') + '/' + ((h.object.material && h.object.material.name) || (h.object.material && h.object.material.type)) + ' d' + h.distance.toFixed(2) + ' at ' + (h.point.x - X).toFixed(2) + ',' + (h.point.y - fl).toFixed(2) + ',' + (h.point.z - Z).toFixed(2) + (h.face ? ' n' + h.face.normal.toArray().map((v) => v.toFixed(1)).join(',') : '')).join(' | ')); } }
{ const KO = b.TAV_YARDS.G, TO = b.scene.getObjectByName('tavOutside');
  if (KO) { KO.visible = false; shotAt('nokeep_left', 1.35, 0); shotAt('nokeep_up', 0, 1.1); KO.visible = true; }
  if (TO) { TO.visible = false; shotAt('noout_left', 1.35, 0); shotAt('noout_up', 0, 1.1); TO.visible = true; } }
shotAt('sill_left', 1.35, 0);
{ const sv = C.position.clone(); C.position.set(X - 1.4, fl + 1.7, Z - 10.6); b.camBaseY = C.position.y; for (let i = 0; i < 3; i++) { b.look(0, 0.05); w.__adv(1); } C.updateMatrixWorld(true); R.render(b.scene, C); shot('hall_window', 560, 1.0); C.position.set(X - 3.0, fl + 1.7, Z - 12.4); for (let i = 0; i < 3; i++) { b.look(-0.6, 0.1); w.__adv(1); } C.updateMatrixWorld(true); R.render(b.scene, C); shot('hall_jambL', 560, 1.0); C.position.copy(sv); b.camBaseY = sv.y; w.__adv(1); } shotAt('sill_right', -1.35, 0); shotAt('sill_up', 0, 1.1); shotAt('sill_out', 0, -0.1); shotAt('sill_down', 0, -1.2); shotAt('sill_backL', 2.3, 0.1);
// back in
for (let f = 0; f < 60; f++) { C.position.z += 0.05; b.look(Math.PI, 0); w.__adv(1); }
log('BACK IN: local z', (C.position.z - Z).toFixed(2), '| feet', feet().toFixed(2), '| tavOut', !!b.tavOutS());
// off the lip
C.position.set(X + GX, fl + 1.7, Z - 12.2); b.camBaseY = C.position.y; { const tr = []; for (let f = 0; f < 90; f++) { C.position.z -= 0.05; b.look(0, -0.3); w.__adv(1); if (f % 4 === 0) tr.push(f + ':' + (C.position.z - Z).toFixed(2) + ' f' + feet().toFixed(2) + (b.tavOutS() ? ' OUT' : '')); } log('LIP WALK', tr.join(' | ')); }
let low = 9; for (let f = 0; f < 120; f++) { w.__adv(1); low = Math.min(low, feet()); }
log('OFF THE LIP: lowest feet', low.toFixed(1), '| tavOut', !!b.tavOutS(), '| errors', JSON.stringify(errs.slice(0, 3)));
log('DONE');
