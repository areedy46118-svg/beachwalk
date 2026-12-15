/* THE SCOURGER'S RING OF FIRE AND HIS EYES (2026-12-14, the owner: "when he jumps off the pillars and slams make a huge ring of fire ignite
 * around the circle of the area and his weapons blade becomes inflamed also darken the sky" · "make his walk when hes sizing you up his
 * head should always be looking at you"). The temple (dev on: nothing ends the run), his descent skipped with Enter, the fight; his
 * pillar run forced (`kingRunStart`) and every half second his mode, the fire's state, the sky's dark, the frame's game ms; stills as the
 * ring catches and once it is lit (from you, and from over the ring); then he is made to circle you (`kingStalkStart`) and every frame
 * the gap between his eyes' aim and you (`KING.eyeErr`, rad) and his turn's rate, stills from you as he goes round.
 *   PB_PORT=4266 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/scgfire.js' <out> */
const grab = (name, W = 560) => { b.renderer.render(b.scene, b.camera); const src = b.renderer.domElement, c = document.createElement('canvas'); c.width = W; c.height = Math.round(W * src.height / src.width);
  const g = c.getContext('2d'); g.filter = getComputedStyle(src).filter; g.drawImage(src, 0, 0, c.width, c.height); const d = c.toDataURL('image/jpeg', 0.8).split(',')[1], n = Math.ceil(d.length / 8000); for (let i = 0; i < n; i++) console.log('[PBIMG]', name, i + '/' + n, d.slice(i * 8000, (i + 1) * 8000)); };
b.settings.devMode = true; { const ow = w.console.warn.bind(w.console), oe = w.console.error.bind(w.console); w.console.warn = (...a) => { console.log('[PB] WARN', ...a.map(String)); ow(...a); }; w.console.error = (...a) => { console.log('[PB] ERR', ...a.map(String)); oe(...a); }; w.addEventListener('error', (e) => console.log('[PB] ERR', e.message)); }
for (let i = 0; i < 300 && !b.state; i++) await sleep(50);
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.devTeleportTemple();
for (let i = 0; i < 900 && !(b.KING.u && b.KING.u.ready); i++) { b.frame(1); await sleep(50); }
w.__clockOn(); const F1 = (n = 1) => w.__adv(n); b.introDone = true;
const u = b.KING.u, C = b.camera, X = b.TMP_X, Y = b.TMP_Y, Z = b.TMP_Z, F = b.tmpFloorAt(0, 0);
C.position.set(X - 12, Y + F + 1.7, Z); b.camBaseY = C.position.y; b.lookAt(X, Y + F + 2, Z);
for (let i = 0; i < 600 && b.KING.mode === 'wait'; i++) { F1(); if (i % 10 === 0) await sleep(5); }
for (let i = 0; i < 30; i++) F1();
w.dispatchEvent(new w.KeyboardEvent('keydown', { code: 'Enter', key: 'Enter' }));
for (let i = 0; i < 120; i++) { F1(); if (i % 10 === 0) await sleep(5); }
log('fight on: mode', b.KING.mode, '| sky dark', b.KFX.dark.toFixed(2));
const ms = []; const msBy = (lab) => { const a = ms.splice(0); a.sort((x, y) => x - y); return lab + ' median ' + (a[a.length >> 1] || 0).toFixed(1) + ' worst ' + (a[a.length - 1] || 0).toFixed(1); };
for (let i = 0; i < 60; i++) { const t = performance.now(); F1(); ms.push(performance.now() - t); }
const before = msBy('frame ms before');
if (new URLSearchParams(location.search).get('real') === '1') b.kingRunStart(u); else { u.g.position.set(C.position.x + 5, u.g.position.y, C.position.z + 1); b.kingInfernoLight(u, u.g.position); }
let last = '', shots = 0, f = 0, lit = -1;
for (; f < 60 * 60; f++) {
  const t = performance.now(); F1(); ms.push(performance.now() - t);
  const m = b.KING.mode;
  if (m !== last) { log(`  ${(f / 60).toFixed(2)} s ${m} | fire ${b.KINF.on} glow ${b.KINF.glow.toFixed(2)} | dark ${b.KFX.dark.toFixed(2)} | axe ${b.KAF.on}`); last = m; }
  if (b.KINF.on && lit < 0) lit = f;
  if (lit >= 0 && (f - lit === 12 || f - lit === 50)) { b.lookAt(u.g.position.x, u.g.position.y + 2, u.g.position.z); grab('ring_' + (f - lit)); }
  if (lit >= 0 && f - lit === 150) break;
  if (f % 8 === 0) await sleep(4);
}
log('after the slam: fire', b.KINF.on, 'glow', b.KINF.glow.toFixed(2), 'dark', b.KFX.dark.toFixed(2), 'axe fire', b.KAF.on, b.KAF.k.toFixed(2), '|', before, '|', msBy('frame ms with the fire'));
// the sky in his fire: looking out over the flames, and up into the vortex
{ const sv0 = C.position.clone(); C.position.set(X - 6, Y + F + 1.7, Z); b.camBaseY = C.position.y; b.lookAt(X + 40, Y + F + 14, Z + 10); for (let i = 0; i < 4; i++) F1(); grab('sky_out', 640);
  b.lookAt(X - 4, Y + F + 60, Z + 2); F1(); grab('sky_up', 640); C.position.copy(sv0); b.camBaseY = sv0.y; log('sky: rage', b.tmpSkyRageS ? b.tmpSkyRageS() : '?'); }
// from over the ring, and close on his axe
const sv = C.position.clone();
C.position.set(X - 30, Y + F + 16, Z + 18); b.lookAt(X, Y + F, Z); grab('ring_high', 640);
const H = u.kAxeHold && u.kAxeHold.axe; if (H) { const ap = H.getWorldPosition(new b.THREE.Vector3()); C.position.set(ap.x + 2.5, ap.y + 0.8, ap.z + 2.5); b.lookAt(ap.x, ap.y, ap.z); grab('axe', 560); }
C.position.copy(sv); b.camBaseY = sv.y;
// the ring burns you
{ const hp0 = b.state().hp; const R = b.KINF.R; C.position.set(X + R - 0.2, sv.y, Z); b.camBaseY = sv.y; for (let i = 0; i < 40; i++) F1(); const hp1 = b.state().hp; log('one touch: hp', hp0, '->', hp1); C.position.set(X + R - 0.2, sv.y, Z); for (let i = 0; i < 40; i++) F1();
  log('stood in the fire: hp', hp0, '->', b.state().hp, '| pushed to r', Math.hypot(C.position.x - X, C.position.z - Z).toFixed(2), 'from', (R - 0.2).toFixed(2), '(the flames at', (R + 0.35).toFixed(2) + ')'); }
C.position.set(X - 6, sv.y, Z + 2); b.camBaseY = sv.y; for (let i = 0; i < 40; i++) F1();
// his eyes as he circles
const P = u.g.position;
let errs = [], yawA = [], pv = u.g.rotation.y, pvv = 0, n = 0;
for (let rep = 0; rep < 3; rep++) {
  for (let k = 0; k < 40 && b.KING.mode !== 'fight'; k++) F1();
  u.g.position.set(C.position.x + 5.5, P.y, C.position.z); b.kingStalkStart(u, 4);
  for (let k = 0; k < 220 && b.KING.mode === 'stalk'; k++) {
    F1(); n++;
    const yv = Math.atan2(Math.sin(u.g.rotation.y - pv), Math.cos(u.g.rotation.y - pv)) * 60; yawA.push(Math.abs(yv - pvv) * 60); pvv = yv; pv = u.g.rotation.y;
    if (b.KING.eyeErr != null && k > 30) errs.push(b.KING.eyeErr);
    if (rep === 0 && (k === 45 || k === 110 || k === 170)) { b.lookAt(P.x, P.y + 2.6, P.z); grab('stalk_' + k); }
    if (k % 10 === 0) await sleep(4);
  }
}
errs.sort((a, c) => a - c); yawA.sort((a, c) => a - c);
log('stalking', n, 'frames | his eyes off you (deg): median', (errs[errs.length >> 1] * 57.3 || 0).toFixed(1), 'p90', (errs[Math.floor(errs.length * 0.9)] * 57.3 || 0).toFixed(1), 'worst', (errs[errs.length - 1] * 57.3 || 0).toFixed(1),
  '| turn accel rad/s² median', (yawA[yawA.length >> 1] || 0).toFixed(1), 'p99', (yawA[Math.floor(yawA.length * 0.99)] || 0).toFixed(1));
log('errors', JSON.stringify((w.__pbErrs || []).slice(0, 5)));
log('DONE');
