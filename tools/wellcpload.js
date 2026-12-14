/* THE WELL MAN'S STARE AS A CHECKPOINT LOAD BRINGS IT BACK (2026-12-14, the owner: "the well guy cutscene need to be zoomed on his
 * face only that frame the camera is zoomed lower when you first see him then it glitches up"). The stare as a game makes it
 * (dev ON across the jump so the crab pack's swim-in does not start, then OFF; `wellReveal()` writes the checkpoint), the page
 * reloaded into it as a checkpoint load, and every frame of the load (a hook on the page's own requestAnimationFrame): the
 * black's opacity, the field of view, his head on screen, the lens's pitch, his feet, whether he is shown — logged from the
 * first frame the black is under 0.995 for 150 frames. Run:
 *   PB_PORT=4247 PB_WAIT=300 sh tools/probe.sh 'evalFile&f=/tools/wellcpload.js' <out> */
const Q = new URLSearchParams(location.search);
b.settings.devMode = true;
for (let i = 0; i < 400 && !b.state().started; i++) { b.frame(1); await sleep(30); }
const C = b.camera;
C.position.set(b.WELL_X + 6, 1.7, b.WELL_Z); b.camBaseY = 1.7;
for (let i = 0; i < 2500; i++) { b.frame(1); await sleep(15); const u = b.wellU(); if (u && u.model && u.mixer && i > 60) break; }
b.settings.devMode = false;
b.setWellPhase(2); b.wellReveal();
for (let i = 0; i < 20; i++) { b.frame(1); await sleep(20); }
const sv = JSON.parse(w.localStorage.getItem('beachwalk.save') || 'null');
log('saved: wellStare', sv && sv.flags && sv.flags.wellStare, '| keys', sv ? Object.keys(sv).slice(0, 12).join(',') : 'none');
const f = document.querySelector('iframe');
f.contentWindow.sessionStorage.setItem('beachwalk.load', 'checkpoint'); f.contentWindow.sessionStorage.setItem('beachwalk.skipIntro', '1');
f.contentWindow.location.reload(); await sleep(400);
let w2 = null; for (let i = 0; i < 600; i++) { await sleep(20); try { w2 = f.contentWindow; if (w2.__bw && w2.__bw.camera && w2.__bw.wellU) break; } catch (e) {} }
const B = w2.__bw, rows = [];
let on = -1, fr = 0;
const raf0 = w2.requestAnimationFrame.bind(w2);
const tick = () => {
  fr++;
  try {
    const u = B.wellU(), C2 = B.camera, bo = +w2.getComputedStyle(w2.document.getElementById('blackout')).opacity;
    if (on < 0 && bo < 0.995 && u && u.g.visible) on = fr;
    if (on >= 0 && fr - on < 150) {
      const T = B.THREE, hp = new T.Vector3(), v = new T.Vector3(), head = u.model && u.model.getObjectByName('head_014_16');
      if (head) head.getWorldPosition(hp); v.copy(hp).project(C2);
      const e = new T.Euler().setFromQuaternion(C2.quaternion, 'YXZ');
      rows.push([fr - on, bo.toFixed(2), C2.fov.toFixed(1), (e.x * 57.3).toFixed(1), (e.y * 57.3).toFixed(1), v.x.toFixed(2) + ',' + v.y.toFixed(2), hp.y.toFixed(2), u.g.position.y.toFixed(2), C2.position.y.toFixed(2), u.g.visible ? 1 : 0, B.lensPartsS().cineHold ? 1 : 0].join(' '));
    }
  } catch (e) { rows.push('err ' + e.message); }
  raf0(tick);
};
raf0(tick);
for (let s = 0; s < 60 && !(on >= 0 && fr - on >= 150); s++) await sleep(500);
log('load: first frame the black lifts', on, '| frames', fr);
log('cols: k black fov pitch yaw headOnScreen headY feetY camY shown cineHold');
for (let i = 0; i < rows.length; i++) if (i < 40 || i % 10 === 0) log('  ', rows[i]);
try { const B = w.__bw; log('the lair scare (lairRat) played:', (B.sampleLogS ? B.sampleLogS() : []).filter((n) => n === 'lairRat').length, 'time(s) | last samples', (B.sampleLogS ? B.sampleLogS() : []).slice(-8).join(' ')); } catch (e) { log('sample log', e.message); }
log('DONE');
