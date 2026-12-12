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
const u = b.stkS().u, P = u.g.position, cam = b.camera.position;
log('ready', ready(), 'knight at', P.x.toFixed(1), P.z.toFixed(1));
b.stkSeenSet(true);
// stand 4 m off him, toward the arch, and look
{ const A = b.C13_ARCH, ax = b.C13_X + A.x, az = b.C13_Z + A.z, dx = ax - P.x, dz = az - P.z, L = Math.hypot(dx, dz);
  cam.set(P.x + dx / L * 4, P.y + 1.7, P.z + dz / L * 4); b.camBaseY = P.y + 1.7; b.lookAt(P.x, P.y + 1.5, P.z); }
for (let i = 0; i < 20; i++) w.__c13Step(1);
// the ring's drop, counted
let drops = 0; const ps = b.playSampleS || null;
const origPS = w.__bwPlaySampleHook; w.__ringDrops = 0;
const H = b.STK_HAMMER;
log('before: state', H.state, 'maul mesh', (() => { let n = null; u.model.traverse((o) => { if (/maul/i.test(o.name)) n = o.name + (o.isSkinnedMesh ? '(skinned)' : ''); }); return n; })());
log('armour hp', JSON.stringify(b.STK_PIECES_S()), 'voice rate', u.kind.voice.rate, 'vox is STK', !!(u.kind.voice.vox && u.kind.voice.vox.off));
log('whole', b.stkVoxWholeS());
b.stkBreakS(3); w.__c13Step(2);
log('a piece off: whole', b.stkVoxWholeS(), 'phrase said (first try: only the gate can refuse it)', b.stkVoxTryS('shout'));
b.killMutant(u, P.x - 1, P.z);
let t = 0; for (; t < 240 && !(H.state === 1 && H.obj && !H.fall); t++) { w.__c13Step(1); if (t === 30) grab('h1_falling'); if (t % 4 === 0) await sleep(10); }
log('after death: frames', t, 'state', H.state, 'built', H.built, 'worldLen', H.worldLen.toFixed(2), 'obj', !!H.obj, 'at', JSON.stringify(H.at && H.at.map((v) => +v.toFixed(2))), 'maul hidden', u.stkMaulHid);
if (H.obj) {
  const o = H.obj.position; b.lookAt(o.x, o.y, o.z); for (let i = 0; i < 10; i++) w.__c13Step(1);
  grab('h2_floor');
  if (Q.get('top')) { const hid = u.g.visible; u.g.visible = false; const c0 = cam.clone(); cam.set(o.x + 0.9, o.y + 1.5, o.z + 0.9); b.lookAt(o.x, o.y, o.z); for (let i = 0; i < 6; i++) w.__c13Step(1); grab('h2b_top', 640); cam.copy(c0); u.g.visible = hid; }
  // walk up to it
  { let best = null; for (let k = 0; k < 16 && !best; k++) { const a = k / 16 * Math.PI * 2, x = o.x + Math.cos(a) * 1.4, z = o.z + Math.sin(a) * 1.4;
      if (b.c13CourtAt(x, z) !== null && !b.c13OverlapsS(x - b.C13_X, z - b.C13_Z, 0.4)) best = [x, z]; }
    if (best) { cam.x = best[0]; cam.z = best[1]; } else { const dx = o.x - cam.x, dz = o.z - cam.z, L = Math.hypot(dx, dz); cam.x = o.x - dx / L * 1.4; cam.z = o.z - dz / L * 1.4; } }
  b.lookAt(o.x, o.y + 0.1, o.z); for (let i = 0; i < 10; i++) w.__c13Step(1);
  grab('h3_close');
  const hv = b.hoverNowS(); log('hover', JSON.stringify(hv));
  if (hv && /Hammer/.test(hv.label)) { b.primaryActionS(); for (let i = 0; i < 30; i++) w.__c13Step(1); }
  log('taken: state', H.state, 'in pack', b.invHasS(b.hammerItem), 'equipped', b.equippedS() && b.equippedS().name, 'vm children', b.hammerItem.viewmodel.children[0].children.length);
  b.lookAt(cam.x + 3, cam.y, cam.z); for (let i = 0; i < 20; i++) w.__c13Step(1);
  grab('h4_hand', 640);
  const vb = new b.TB3.Box3().setFromObject(b.hammerItem.viewmodel); log('vm box', vb.min.toArray().map((v) => v.toFixed(2)).join(','), vb.max.toArray().map((v) => v.toFixed(2)).join(','));
}
try { b.saveCheckpoint && b.saveCheckpoint(); const s = JSON.parse(localStorage.getItem('beachwalk.save') || '{}'); const f = s.flags || s.f || s; log('save stkHam', JSON.stringify(f.stkHam), JSON.stringify(f.stkHamAt), 'pack has it', JSON.stringify(s).includes("Strong Knight's Hammer")); } catch (e) { log('save err', e.message); }
const errs = (w.__pbErrs || []).slice(0, 5); log('errors', JSON.stringify(errs));
log('DONE');
