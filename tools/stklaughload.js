/* THE CHECKPOINT AFTER THE STRONG KNIGHT'S SCENE (2026-12-14, the owner: "the checkpoint should start at his last laugh in the cutscene
 * exactly how it is then you fight him again. also when i respawn the checkpoint this blood stain is here floating"). The menu's "with
 * Myles" teleport, dev OFF, W held to him, the whole scene played; the save it makes after; the page reloaded into that checkpoint. Then:
 * the replay's phases (ph, ph2, the laugh said, the lens), stills through it, and once you stand, four stills round you and every loose
 * board within 14 m that rests off the stone (its lowest point over the court's floor there), with its tilt.
 *   PB_PORT=4266 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/stklaughload.js' <out> */
const Q = new URLSearchParams(location.search);
b.settings.devMode = false; b.fallbackLook = true;
for (let i = 0; i < 300 && !b.state().started; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) { b.introDone = true; b.frame(2); await sleep(20); }
w.eval(await (await fetch('/tools/c13shot.js?' + Date.now())).text());
const step = w.__c13Step, cam = b.camera.position, black = (W) => +W.document.getElementById('blackout').style.opacity;
const grabW = (B, W, name, Wd = 480) => { const cc = B.stkS().cut && B.stkCamS() ? B.stkCamS() : B.camera; B.renderer.render(B.scene, cc); const src = B.renderer.domElement, c = W.document.createElement('canvas'); c.width = Wd; c.height = Math.round(Wd * src.height / src.width);
  const g = c.getContext('2d'); g.drawImage(src, 0, 0, c.width, c.height); const d = c.toDataURL('image/jpeg', 0.8).split(',')[1], n = Math.ceil(d.length / 8000); for (let i = 0; i < n; i++) console.log('[PBIMG]', name, i + '/' + n, d.slice(i * 8000, (i + 1) * 8000)); };
w.document.getElementById('m-c13m').click();
let f = 0; for (; f < 60 * 90 && !(f > 5 && black(w) === 0); f++) { step(1); if (f % 4 === 0) await sleep(15); }
const u = b.stkS().u, P = u && u.g.position;
if (!u) { log('no knight'); log('DONE'); }
else {
  f = 0; b.keys.KeyW = true;
  for (; f < 60 * 25 && !b.stkS().cut; f++) { b.lookAt(P.x, P.y + 1.8, P.z); step(1); if (f % 4 === 0) await sleep(10); }
  b.keys.KeyW = false;
  log('scene', b.stkS().cut ? 'began' : 'NEVER BEGAN');
  let mi = 0; while (b.stkS().cut && mi < 60 * 60) { step(1); mi++; if (mi % 3 === 0) await sleep(6); }
  log('scene over after', (mi / 60).toFixed(1), 's; Myles killed', b.MINO.killed, '| snapshot', JSON.stringify(b.stkLaughSnapS ? b.stkLaughSnapS() : null));
  for (let i = 0; i < 150; i++) { step(1); if (i % 4 === 0) await sleep(10); }
  const sv = JSON.parse(w.localStorage.getItem('beachwalk.save') || 'null');
  log('saved: room', sv && sv.room, '| stkSeen', sv && sv.flags && sv.flags.stkSeen, '| stkLaugh', !!(sv && sv.flags && sv.flags.stkLaugh), '| keys', sv ? Object.keys(sv).slice(0, 12).join(',') : '-');
  const fr = document.querySelector('iframe');
  fr.contentWindow.sessionStorage.setItem('beachwalk.load', 'checkpoint');
  fr.contentWindow.location.reload(); await sleep(1500);
  let w2 = null; for (let i = 0; i < 400; i++) { await sleep(100); try { w2 = fr.contentWindow; if (w2.__bw && w2.__bw.stkS) break; } catch (e) { } }
  const B = w2.__bw;
  let last = '', shots = 0, t0 = performance.now(), stood = false;
  for (let s = 0; s < 900; s++) {
    await sleep(100); if (s % 50 === 0) log('  t', (s / 10).toFixed(0), 'want', B.stkLaughWantS ? B.stkLaughWantS() : '?', '| cut', !!B.stkS().cut);
    const C = B.stkS().cut, ph = C ? (C.ph || 'intro') + '/' + ((C.my && C.my.ph2) || '') + (C.vox && C.vox.laugh2 ? ' laugh2' : '') : 'none';
    if (ph !== last) { log(((performance.now() - t0) / 1000).toFixed(1), 's', ph, '| black', black(w2).toFixed(2), '| replay', !!(C && C.replay), '| want', B.stkLaughWantS ? B.stkLaughWantS() : '?'); last = ph;
      if (shots < 8) grabW(B, w2, 'load_' + shots++); }
    if (C && C.replay && s % 15 === 0 && shots < 8) grabW(B, w2, 'load_' + shots++);
    if (!C && B.stkS().seen && black(w2) < 0.05 && (performance.now() - t0) > 40000 && (last === 'none') && s > 80) { stood = true; break; }
  }
  // round you once you stand
  const C2 = B.camera, T = B.THREE || B.TB3; const cp = C2.position.clone();
  for (let k = 0; k < 4; k++) { B.look(k * Math.PI / 2, -0.15); await sleep(200); grabW(B, w2, 'round_' + k); }
  const boards = []; const bb = new T.Box3();
  B.scene.traverse((o) => { if (!o.isMesh || !o.visible) return; const p = o.getWorldPosition(new T.Vector3()); if (Math.hypot(p.x - cp.x, p.z - cp.z) > 14) return;
    if (!/board|plank|shatter|deb|stall|gib|piece/i.test((o.name || '') + ' ' + ((o.parent && o.parent.name) || ''))) return;
    bb.setFromObject(o); const fl = B.c13CourtAtS ? B.c13CourtAtS(p.x, p.z) : null; const sz = bb.getSize(new T.Vector3());
    boards.push([o.name || (o.parent && o.parent.name) || '?', +(bb.min.y - (fl ?? bb.min.y)).toFixed(2), +sz.y.toFixed(2), +Math.max(sz.x, sz.z).toFixed(2), +p.x.toFixed(1), +p.z.toFixed(1)]); });
  boards.sort((a, c) => c[1] - a[1]);
  log('stood', stood, 'at', cp.x.toFixed(1), cp.y.toFixed(1), cp.z.toFixed(1), '| loose pieces within 14 m', boards.length, '| highest off the floor (name, lift, height, length, x, z):', JSON.stringify(boards.slice(0, 12)));
  log('Myles blades', JSON.stringify((B.MINO.swords || []).map((q) => { q.m.geometry.computeBoundingBox(); const z = q.m.geometry.boundingBox.getSize(new T.Vector3()); return [+z.x.toFixed(2), +z.y.toFixed(2), +z.z.toFixed(2), +q.m.position.y.toFixed(2), q.floor.toFixed(2)]; })));
  log('errors', JSON.stringify((w2.__pbErrs || []).slice(0, 5)));
  log('DONE');
}
