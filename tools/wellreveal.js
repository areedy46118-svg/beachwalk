/* THE WELL MAN'S REVEAL, FRAME BY FRAME (2026-12-14, the owner: "the well guy cutscene need to be zoomed on his face only that frame
 * the camera is zoomed lower when you first see him then it glitches up fix it"). As a game (dev off): stood at the well's east
 * side, looking in, `wellLookStart(false)` (the E press), the black, the reveal. From the frame the black lifts: the lens's pitch
 * and field of view, the head's height, his feet's height against the ground under them, and where the lens points against his
 * head on screen. Stills at frames 0, 1, 3, 10, 40 (`&shots=0`). Run:
 * PB_PORT=4247 PB_WAIT=300 sh tools/probe.sh 'evalFile&f=/tools/wellreveal.js' <out> */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
const Q = new URLSearchParams(location.search), SHOTS = +(Q.get('shots') ?? 1);
b.settings.devMode = !!+(Q.get('dev') ?? 1);   // (dev ON across the jump: a jump past the crab pack's trigger starts its swim-in, whose lens (52) outranks this one — docs/notes/beach.md)
for (let i = 0; i < 400 && !b.state().started; i++) { b.frame(1); await sleep(30); }
const C = b.camera, T = b.THREE;
C.position.set(b.WELL_X + 6, 1.7, b.WELL_Z); b.camBaseY = 1.7;
for (let i = 0; i < 2500; i++) { b.frame(1); await sleep(15); const u = b.wellU(); if (u && u.model && u.mixer && i > 60) break; }
const U = b.wellU(); log('the well man:', !!U, U && !!U.model);
C.position.set(b.WELL_X + 1.4, 1.7, b.WELL_Z); b.camBaseY = 1.7; b.lookAt(b.WELL_X, 1.0, b.WELL_Z);
for (let i = 0; i < 10; i++) { b.frame(1); await sleep(5); }
b.settings.devMode = false;
w.__clockOn();
if (Q.get('crouch')) log('crouched: eye', b.crouchSetS(true));
if (!Q.get('full')) b.setWellPhase(1); b.wellLookStart(false);
log('look started:', JSON.stringify({ on: b.wellLook.on, phase: b.wellLook.phase, hold: b.wellLook.holdFor }));
if (!Q.get('full')) { b.wellLook.on = true; b.wellLook.phase = 'black'; b.wellLook.t = 1.85; b.wellLook.to.copy(C.position); }   // (straight to the black's end, as probes.js's well stare does; `&full=1` the climb too)
const head = U.model.getObjectByName('head_014_16'), hp = new T.Vector3(), v = new T.Vector3();
const tiles = [];
const grab = (lab) => { b.renderer.render(b.scene, b.camera); const src = b.renderer.domElement, c = w.document.createElement('canvas'); c.width = 400; c.height = Math.round(400 * src.height / src.width); const g = c.getContext('2d'); g.drawImage(src, 0, 0, c.width, c.height); g.fillStyle = '#ff0'; g.font = '12px monospace'; g.fillText(lab, 6, 14); tiles.push(c); };
let shown = -1;
for (let i = 0; i < 60 * 45; i++) {
  w.__adv(1);
  const vis = U.g.visible && (b.wellLookS ? b.wellLookS().phase === 'reveal' : true);
  if (shown < 0 && b.state().dialogOpen && i % 20 === 0) {   // (the voice: "Let him up", then whatever follows clicked through)
    const bs = [...w.document.querySelectorAll('button.choice')].filter((x) => x.offsetParent !== null);
    const up = bs.find((x) => /Let him up/.test(x.textContent));
    if (up) up.click(); else if (b.wellLook.phase === 'hold' && i > 60 * 12) { b.wellLetUp(); b.endDialogS(); log('  (let him up, by the choice\'s own act)'); }
  }
  if (shown < 0 && i % 120 === 0) log('  look', b.wellLook.phase, b.wellLook.t.toFixed(1), 'dialog', b.state().dialogOpen);
  if (shown < 0 && U.g.visible) shown = i;
  if (shown < 0) continue;
  const k = i - shown;
  if (k > 140) break;
  head.getWorldPosition(hp); v.copy(hp).project(C);
  const e = new T.Euler().setFromQuaternion(C.quaternion, 'YXZ');
  const gy = b.beachGroundAtS ? b.beachGroundAtS(U.g.position.x, U.g.position.z) : 0;
  if (k < 4 || (k >= 16 && k < 30) || k % 10 === 0) log('f', k, 'fov', C.fov.toFixed(1), 'pitch', (e.x * 57.3).toFixed(1), 'head y', hp.y.toFixed(3), 'on screen', v.x.toFixed(2) + ',' + v.y.toFixed(2), '| feet', U.g.position.y.toFixed(3), 'ground', gy.toFixed(3), '| cam y', C.position.y.toFixed(2), '| black', w.document.getElementById('blackout').style.opacity, '|', k % 10 === 0 || k < 2 ? JSON.stringify(b.lensPartsS()) : '');
  if (SHOTS && [0, 18, 20, 24, 40, 120].includes(k)) grab('f ' + k + ' fov ' + C.fov.toFixed(0));
}
if (tiles.length) {
  const cols = 3, tw = 400, th = tiles[0].height, c = w.document.createElement('canvas'); c.width = cols * tw; c.height = Math.ceil(tiles.length / cols) * th;
  const g = c.getContext('2d'); tiles.forEach((t, i) => g.drawImage(t, (i % cols) * tw, Math.floor(i / cols) * th));
  const d = c.toDataURL('image/jpeg', 0.8), n = Math.ceil(d.length / 8000);
  for (let i = 0; i < n; i++) console.log('[PBIMG]', 'wellreveal', i + '/' + n, d.slice(i * 8000, (i + 1) * 8000));
}
try { const B = w.__bw; log('the lair scare (lairRat) played:', (B.sampleLogS ? B.sampleLogS() : []).filter((n) => n === 'lairRat').length, 'time(s) | last samples', (B.sampleLogS ? B.sampleLogS() : []).slice(-8).join(' ')); } catch (e) { log('sample log', e.message); }
log('DONE');
