/* HIS BLOWS' LEANS (2026-12-14, the owner: "sometimes when he killls me his body folds backwards way too much like a glitch"). Dying stops
 * every update: he holds the pose of the blow that killed you for the 4.4 s of his line. Each of his blows played alone through its clip,
 * his trunk's lean back (pelvis to neck) and the neck's over it at every 1/30 s, the worst and the lean at its contact; a still of each
 * blow at its contact from where you would lie.
 *   PB_PORT=4266 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/stkposes.js' <out> */
const Q = new URLSearchParams(location.search);
const grab = (name, W = 480) => {
  const src = b.renderer.domElement, c = document.createElement('canvas'); c.width = W; c.height = Math.round(W * src.height / src.width);
  const g = c.getContext('2d'); g.drawImage(src, 0, 0, c.width, c.height);
  const d = c.toDataURL('image/jpeg', 0.8).split(',')[1], n = Math.ceil(d.length / 8000);
  for (let i = 0; i < n; i++) console.log('[PBIMG]', name, i + '/' + n, d.slice(i * 8000, (i + 1) * 8000));
};
w.eval(await (await fetch('/tools/minotaur.js?' + Date.now())).text());
await w.__mnGate(4.5);
w.eval(await (await fetch('/tools/c13shot.js?' + Date.now())).text());
for (let i = 0; i < 120 && !b.c13State().ready; i++) { await sleep(300); w.__c13Step(2); }
b.skipTakes(); await w.__c13Go(); b.skipTakes();
b.settings.devMode = false;
const ready = () => { const K = b.knUnitsS(); return K.length >= 1 && K.every((k) => k.model && !(k.clipsPending > 0) && k.natDone) && b.stkS().arm; };
for (let i = 0; i < 1500 && !ready(); i++) { w.__c13Step(1); if (i % 4 === 0) await sleep(30); }
const u = b.stkS().u, P = u.g.position, cam = b.camera.position, TB = b.TB3;
b.stkSeenSet(true);
const bn = (n) => { let r = null; u.model.traverse((o) => { if (!r && o.isBone && o.name.endsWith(n)) r = o; }); return r; };
const B = { pel: bn('Pelvis'), sp3: bn('Spine_03'), neck: bn('Neck'), head: bn('Head') };
const v0 = new TB.Vector3(), v1 = new TB.Vector3(), v2 = new TB.Vector3(), v3 = new TB.Vector3();
const lean = (a, c) => { const fx = Math.sin(u.g.rotation.y), fz = Math.cos(u.g.rotation.y); const dx = c.x - a.x, dy = c.y - a.y, dz = c.z - a.z; return Math.atan2(-(dx * fx + dz * fz), dy) * 180 / Math.PI; };
const top = () => { let best = null, wt = 0; for (const k in u.clips || {}) { const a = u.clips[k], e = a.getEffectiveWeight(); if (a.isRunning() && e > wt) { wt = e; best = k; } } return best ? best + ' ' + wt.toFixed(2) : '-'; };
const out = [];
u.st.awake = false; u.holdAnim = true;
for (const k in u.atk) {
  const A = u.atk[k], name = k, a = u.clips[k];
  if (!a) { out.push(k + ' no clip'); continue; }
  u.mixer.stopAllAction(); a.reset(); a.setEffectiveWeight(1); a.play(); a.paused = true;
  const dur = a.getClip().duration; let worst = -99, wt = 0, wn = 0, at = null;
  const hitT = (A.wind ?? 0) * (a.timeScale || 1);
  for (let t = 0; t <= dur; t += 1 / 30) { a.time = t; u.mixer.update(0); u.model.updateMatrixWorld(true); B.pel.getWorldPosition(v0); B.neck.getWorldPosition(v1); B.head.getWorldPosition(v3);
    const L = lean(v0, v1), N = lean(v1, v3); if (L > worst) { worst = L; wt = t; wn = N; } if (at === null && t >= Math.min(dur, A.wind ?? 0)) at = [L, N, t]; }
  out.push(`${k} (${name}, ${dur.toFixed(2)} s, wind ${(A.wind ?? -1).toFixed(2)}): worst back ${worst.toFixed(0)}° at ${wt.toFixed(2)} s (neck ${wn.toFixed(0)}°) | at contact ${at ? at[0].toFixed(0) + '° neck ' + at[1].toFixed(0) + '°' : '-'}`);
  a.time = Math.min(dur, A.wind ?? 0); u.mixer.update(0); u.model.updateMatrixWorld(true);
  const fx = Math.sin(u.g.rotation.y), fz = Math.cos(u.g.rotation.y);
  cam.set(P.x + fx * 2.2, P.y + 0.35, P.z + fz * 2.2); b.lookAt(P.x, P.y + 1.9, P.z); w.__c13Step(1); a.time = Math.min(dur, A.wind ?? 0); u.mixer.update(0); b.renderer.render(b.scene, b.camera); grab('contact_' + k);
  a.time = wt; u.mixer.update(0); b.renderer.render(b.scene, b.camera); grab('worst_' + k);
  a.stop();
}
log('blows', Object.keys(u.atk).join(','));
for (const s of out) log(s);
log('DONE');
