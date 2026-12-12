/* The Scourger's shaped moves in the game (`scgAnimsSwap`): a move saved from tools/scourge_pose.html laid over his clip before his blows
 * are measured. `&real=1` leaves the real assets/scourger-anims.json in place (empty: nothing laid, the fight measured as before);
 * otherwise tools/poses/scg_check_export.json (his idle with a wing turned, `tools/scgposecheck.js`) is handed in as the saved file.
 *   PB_PORT=4266 PB_WAIT=400 sh tools/probe.sh 'evalFile&f=/tools/scgswap.js' <out> */
const Q = new URLSearchParams(location.search), REAL = Q.get('real') === '1';
b.settings.devMode = true;
for (let i = 0; i < 300 && !b.state; i++) await sleep(50);
let X = null;
if (!REAL) { X = await (await fetch('/tools/poses/scg_check_export.json?' + Date.now())).json(); b.setScgAnimsS({ clips: { idle: X } }); }
b.devTeleportTemple();
let i = 0; for (; i < 900 && !(b.KING.u && b.KING.u.ready && b.KING.u.kgMeasured); i++) { b.frame(1); await sleep(50); }
const u = b.KING.u, S = b.scgAnimsS();
log('measured', !!(u && u.kgMeasured), 'after', i, 'frames | swapped', S.swapped, '| laid', S.laid, '| blows', b.KING.blows ? Object.keys(b.KING.blows).length : '?');
const a = u.clips.idle, c = a.getClip();
log('idle is the owner\'s:', !!c._scgBaked, '| aliases on it:', Object.keys(u.clips).filter((k) => u.clips[k] === a).join(','), '| tracks', c.tracks.length, 'of', c._scgOrig ? c._scgOrig.tracks.length : '-');
log('his own moves laid from the save:', Object.keys(u.clips).filter((n) => u.clips[n].getClip()._scgBaked).join(',') || 'none');
if (X) {
  const all = [...new Set(Object.values(u.clips))];
  for (const x of all) { x.enabled = false; x.setEffectiveWeight(0); } a.play(); a.enabled = true; a.setEffectiveWeight(1); a.time = 0.3 * c.duration;
  for (const bd of u.mixer._bindings) { bd.buffer.fill(0, bd.valueSize, bd.valueSize * 2); bd.buffer.fill(1, bd.valueSize * 2, bd.valueSize * 3); }
  u.mixer.rawUpdate(0);
  const w = u.model.getObjectByName('Wing1_L').quaternion, k = 18, q = new b.THREE.Quaternion().fromArray(X.q.Wing1_L.slice(k * 4, k * 4 + 4));
  log('the wing at 0.3 off the saved move by', (2 * Math.acos(Math.min(1, Math.abs(w.dot(q)))) * 180 / Math.PI).toFixed(2), '°');
}
// the fight on for 6 s: he still moves and swings
b.KING.mode = 'fight'; u.st.alive = true; u.g.visible = true; let errs = 0; const oe = window.onerror; window.onerror = () => { errs++; };
const p0 = u.g.position.clone(), seen = new Set(); for (let f = 0; f < 360; f++) { b.frame(1); if (u.cur) seen.add(u.cur.getClip().name); if (f % 30 === 0) await sleep(10); }
window.onerror = oe;
log('6 s on: moved', u.g.position.distanceTo(p0).toFixed(2), 'm | clips played', [...seen].join(','), '| errors', errs, '| mode', b.KING.mode);
log('DONE');
