/* the farmers' feet in the castle (2026-12-13, "add new knights feet in game and log"): the street calm 15 s then the fight 25 s
 * (devMode, `fortboot`). Every armed man standing (`u.ffW` > 0.9, or by the same test with `&off=1` = `__farmFeetOff`): each foot's
 * heel-to-ball pitch off its rest pitch, and every 20th frame the lowest point of his body over his floor. Then a still of one.
 *   PB_PORT=4247 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/farmfeetgame.js' <out> */
const Q = new URLSearchParams(location.search), OFF = !!Q.get('off');
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
await w.eval(await (await fetch('/tools/fortboot.js?' + Date.now())).text()); log('boot', JSON.stringify(await w.__fortBoot())); w.__clockOn();
if (OFF) w.__farmFeetOff = true;
const T = b.THREE, units = () => b.farmUnitsS(), wp = (o) => o.getWorldPosition(new T.Vector3());
for (let i = 0; i < 400 && !(units().filter((x) => x.model).length >= 18); i++) { w.__adv(2); await sleep(30); }
b.settings.devMode = true;
{ for (let i = 0; i < 30; i++) w.__adv(1); const us = units().filter((x) => x.farmTool && x.model); log('armed', us.length, 'ffR', us.filter((x) => x.ffR).length, 'ffR null', us.filter((x) => x.ffR === null).length, 'ffW', us.filter((x) => x.ffR).map((x) => String(x.ffW) + ':' + (x.ffR.L ? x.ffR.L.length : '-') + ':' + (x.ffR.L && x.ffR.L[0].ankH0)).join(','), 'feetOff', w.__farmFeetOff, 'why', us.filter((x) => x.ffR).slice(0, 4).map((x) => [x.st.alive, !!x.rag, !!x.kickRag, x.st.atk, x.st.down, x.st.vault, x.ffP && (Math.hypot(x.g.position.x - x.ffP.x, x.g.position.z - x.ffP.y) * 60).toFixed(2)].join('/')).join(' '), 'visible', us.filter((x) => x.g.visible).length, 'rest', JSON.stringify(b.feetRestS(us[0].model) && b.feetRestS(us[0].model).L.map((f) => [f.pitch0.toFixed(2), f.ankH0.toFixed(3), f.len0.toFixed(3)]))); }
const A = { calm: { n: 0, pe: 0, low: [], walkN: 0 }, fight: { n: 0, pe: 0, low: [], walkN: 0 } };
const bones = new Map();
const B = (u) => { if (!bones.has(u)) { const f = (re) => { let x = null; u.model.traverse((o) => { if (!x && o.isBone && re.test(o.name)) x = o; }); return x; };
  const R = b.feetRestS ? b.feetRestS(u.model) : null; bones.set(u, { L: [[f(/LeftFoot(_|$)/), f(/LeftToeBase(_|$)/)], [f(/RightFoot(_|$)/), f(/RightToeBase(_|$)/)]], R }); } return bones.get(u); };
let fr = 0;
const read = (phase) => {
  fr++;
  for (const u of units()) {
    if (!u.farmTool || !u.model || !u.st.alive || u.rag || !u.g.visible) continue;
    const st = u.st; const p = u.g.position;
    const stood = OFF ? (!(st.atk >= 0) && !((st.down || 0) > 0) && (u._pp ? Math.hypot(p.x - u._pp.x, p.z - u._pp.z) * 60 < 0.35 : false)) : (u.ffW || 0) > 0.9;
    u._pp = { x: p.x, z: p.z };
    if (!stood) { A[phase].walkN++; continue; }
    const bb = B(u); if (!bb.R) continue;
    const r = A[phase]; r.n++;
    bb.L.forEach(([f, t], i) => { const d = wp(t).sub(wp(f)); r.pe += Math.abs(Math.atan2(d.y, Math.hypot(d.x, d.z)) - bb.R.L[i].pitch0) * 57.3 / 2; });
    if (fr % 20 === 0) { const bx = new T.Box3().setFromObject(u.model, true); r.low.push((bx.min.y - p.y) * 100); }
  }
};
for (let f = 0; f < 60 * 15; f++) { w.__adv(1); read('calm'); if (f % 300 === 0) await sleep(1); }
for (const u of units()) if (u.farm && u.farm.out) u.st.awake = true;
for (let f = 0; f < 60 * 25; f++) { w.__adv(1); b.heal(); read('fight'); if (f % 300 === 0) await sleep(1); }
for (const [k, r] of Object.entries(A)) { const L = r.low.sort((x, y) => x - y);
  log(OFF ? 'OFF' : 'ON', k, 'standing frames', r.n, '(moving or busy', r.walkN + ')', '| foot pitch off rest, mean', r.n ? (r.pe / r.n).toFixed(1) + '°' : '-',
    '| body lowest point over his floor cm: median', L.length ? L[L.length >> 1].toFixed(1) : '-', 'p10', L.length ? L[Math.floor(L.length * 0.1)].toFixed(1) : '-', 'p90', L.length ? L[Math.floor(L.length * 0.9)].toFixed(1) : '-'); }
// stills: the nearest armed man standing, from his side at his feet, the fix on and off on the same frame
{ let u = null;
  for (let i = 0; i < 600 && !u; i++) { w.__adv(1); u = units().find((x) => x.farmTool && x.st.alive && x.model && x.g.visible && (x.ffW || 0) > 0.95 && x.st.atk < 0); }
  if (u) { const C = b.camera, p = u.g.position; C.position.set(p.x + 2.5, p.y + 1.7, p.z + 2.5); b.camBaseY = C.position.y; for (let i = 0; i < 3; i++) w.__adv(1);
    w.requestAnimationFrame = () => 0; const R = b.renderer, yaw = u.g.rotation.y;
    const cam = new T.PerspectiveCamera(40, 1, 0.02, 60); cam.position.set(p.x + Math.cos(yaw) * 1.4, p.y + 0.35, p.z - Math.sin(yaw) * 1.4); cam.lookAt(p.x, p.y + 0.25, p.z); cam.updateMatrixWorld(true);
    const hl = new T.HemisphereLight(0xdfe6ff, 0x3a3028, 2.2); b.scene.add(hl);
    const cv = document.createElement('canvas'); cv.width = 360; cv.height = 360;
    const shot = (nm) => { u.model.traverse((o) => { if (o.isMesh) o.frustumCulled = false; }); R.render(b.scene, cam); cv.getContext('2d').drawImage(R.domElement, 0, 0, R.domElement.width, R.domElement.height, 0, 0, 360, 360);
      const d = cv.toDataURL('image/jpeg', 0.86).split(',')[1], n = Math.ceil(d.length / 6000); for (let i = 0; i < n; i++) log('[IMG] ' + nm + ' ' + i + '/' + n + ' ' + d.slice(i * 6000, (i + 1) * 6000)); };
    shot('ffg_on');
    // the same frame as the clip left it: its own mixer again, without the feet
    u.mixer.update(0); u.model.updateMatrixWorld(true); shot('ffg_off');
    b.scene.remove(hl); log('still of', u.kindName, 'ffW', u.ffW.toFixed(2));
  } else log('no standing man for a still'); }
log('DONE');
