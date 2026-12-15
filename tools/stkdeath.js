/* THE STRONG KNIGHT'S HAMMER (2026-12-12): Castle XIII, his scene taken as seen, him killed where he stands; his maul out of his fist
 * with the ring's drop sound (`ringDrop` counted), on the paving with its glow; aimed at and taken; in your hand; a swing's damage; and a
 * checkpoint's record of it.   PB_PORT=4243 PB_WAIT=1500 sh tools/probe.sh 'evalFile&f=/tools/stkhammer.js' <out> */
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
/* (2026-12-14, the owner: "his limbs are lagging around after death fix this" — the strong knight killed where he stands, his body watched
 * eight seconds: the ragdoll's kind, each limb's speed and its reach off his hips, and stills from 3.5 m) */
const u = b.stkS().u, P = u.g.position, cam = b.camera.position, TB = b.TB3;
b.stkSeenSet(true);
{ const A = b.C13_ARCH, ax = b.C13_X + A.x, az = b.C13_Z + A.z, dx = ax - P.x, dz = az - P.z, L = Math.hypot(dx, dz);
  cam.set(P.x + dx / L * 4.5, P.y + 1.9, P.z + dz / L * 4.5); b.camBaseY = P.y + 1.9; b.lookAt(P.x, P.y + 0.6, P.z); }
for (let i = 0; i < 20; i++) w.__c13Step(1);
if (Q.get('armour') !== '1') for (let k = 0; k < 8; k++) try { b.stkBreakS(k); } catch (e) { /* */ }
w.__c13Step(2);
b.killMutant(u, P.x - 1, P.z);
const bn = (n) => { let r = null; u.model.traverse((o) => { if (!r && o.isBone && o.name.endsWith(n)) r = o; }); return r; };
const names = ['Hips', 'Head', 'Hand_L', 'Hand_R', 'Foot_L', 'Foot_R', 'Forearm_L', 'Forearm_R', 'Calf_L', 'Calf_R'];
const B = {}; for (const n of names) B[n] = bn(n);
log('bones', names.filter((n) => !B[n]).join(',') || 'all', 'rag', !!u.rag, u.rag && Object.keys(u.rag).slice(0, 14).join(','));
const prev = {};
for (let f = 0; f < 60 * 8; f++) {
  w.__c13Step(1); if (f % 4 === 0) await sleep(8);
  u.model.updateMatrixWorld(true);
  const hp = B.Hips ? B.Hips.getWorldPosition(new TB.Vector3()) : P.clone();
  let row = [], mx = 0;
  for (const n of names) { const o = B[n]; if (!o) continue; const v = o.getWorldPosition(new TB.Vector3()); const sp = prev[n] ? v.distanceTo(prev[n]) * 60 : 0; prev[n] = v; mx = Math.max(mx, sp);
    if (f % 15 === 0) row.push(n + ' ' + sp.toFixed(2) + '/' + v.distanceTo(hp).toFixed(2)); }
  if (f % 15 === 0) { const R = u.rag; let rp = ''; if (R && R.parts) { let ms = 0; for (const q of R.parts) if (q.p && q.op) ms = Math.max(ms, q.p.distanceTo(q.op) * 60); rp = 'parts ' + R.parts.length + ' maxv ' + ms.toFixed(2); }
    log('t', (f / 60).toFixed(2), 'max limb m/s', mx.toFixed(2), rp, 'jolt', !!(R && (R.jolt || R.jb || R.J)), '|', row.join(' | ')); }
  if ([20, 45, 90, 180, 300, 470].includes(f)) grab('d' + f);
}
const errs = (w.__pbErrs || []).slice(0, 5); log('errors', JSON.stringify(errs));
log('DONE');
