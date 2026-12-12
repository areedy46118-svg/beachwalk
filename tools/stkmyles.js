/* THE "TELEPORT TO THE STRONG KNIGHT WITH MYLES" BUTTON, AS A GAME (2026-12-07, the owner: "have a 'spawn with myles' for the strong man
 * fight so i can see that cutscene"). A fresh game, the menu's button clicked (`#m-c13m`), the black waited out, Myles looked for at
 * your side, then W held toward the knight until his standoff begins, and the scene run through: its phases, Myles in the 'myles'
 * phase (charged, slammed, flat), and what is left after. `&dev=0` plays it with dev mode off (default on, as the owner uses the
 * teleports); `&twice=1` presses the button again after and checks it plays once more.
 *   PB_PORT=4243 PB_WAIT=500 PB_Q='&f=/tools/stkmyles.js' sh tools/probe.sh evalFile <out> */
const Q = new URLSearchParams(location.search), dev = Q.get('dev') !== '0';
b.settings.devMode = dev; b.fallbackLook = true;
for (let i = 0; i < 300 && !b.state().started; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) { b.introDone = true; b.frame(2); await sleep(20); }
w.eval(await (await fetch('/tools/c13shot.js?' + Date.now())).text());
const step = w.__c13Step, cam = b.camera.position, M = b.MINO, black = () => +w.document.getElementById('blackout').style.opacity;
// (the scene draws through a camera of its own, `stkCam`: a still taken through the player's would show the empty court)
const grab = (name, W = 560) => { const cc = b.stkS().cut && b.stkCamS() ? b.stkCamS() : b.camera; b.renderer.render(b.scene, cc); const src = b.renderer.domElement, c = document.createElement('canvas'); c.width = W; c.height = Math.round(W * src.height / src.width); const g = c.getContext('2d'); g.filter = src.style.filter || 'none'; g.drawImage(src, 0, 0, c.width, c.height); const d = c.toDataURL('image/jpeg', 0.85).split(',')[1], n = Math.ceil(d.length / 8000); for (let i = 0; i < n; i++) console.log('[PBIMG]', name, i + '/' + n, d.slice(i * 8000, (i + 1) * 8000)); };
w.__stkRagLog = [];
const run = async (pass) => {
  log(`--- pass ${pass}: dev ${dev} | Myles before: stage ${M.stage}, made ${!!M.u}`);
  w.document.getElementById('m-c13m').click();
  let f = 0; for (; f < 60 * 90 && !(f > 5 && black() === 0); f++) { step(1); if (f % 4 === 0) await sleep(15); }
  const u = b.stkS().u, P = u && u.g.position;
  log(`black lifted after ${(f / 60).toFixed(1)} s | in XIII ${b.c13State().inC13 ?? '?'} | knight ${!!u} awake ${u && u.st.awake}`, P ? `| him ${Math.hypot(P.x - cam.x, P.z - cam.z).toFixed(1)} m off` : '');
  const mu = M.u;
  log(`Myles: stage ${M.stage} ally ${M.ally} place ${M.place}`, mu ? `| ${Math.hypot(mu.g.position.x - cam.x, mu.g.position.z - cam.z).toFixed(1)} m from you, visible ${mu.g.visible}, alive ${mu.st.alive}` : '| NOT MADE');
  if (!u) return;
  b.lookAt(P.x, P.y + 1.8, P.z); step(2); grab(`p${pass}_0_arrived`, 640, 1);
  // Myles at your side, seen: turned to him
  if (mu) { const save = [cam.x, cam.z]; b.lookAt(mu.g.position.x, mu.g.position.y + 1.6, mu.g.position.z); step(1); grab(`p${pass}_1_myles_beside`, 640, 1); b.lookAt(P.x, P.y + 1.8, P.z); }
  // walk in, W held
  f = 0; b.keys.KeyW = true;
  for (; f < 60 * 25 && !b.stkS().cut; f++) { b.lookAt(P.x, P.y + 1.8, P.z); step(1); if (f % 4 === 0) await sleep(10); }
  b.keys.KeyW = false;
  const C0 = b.stkS().cut;
  log('standoff', C0 ? `began after ${(f / 60).toFixed(1)} s of walking, ${Math.hypot(P.x - cam.x, P.z - cam.z).toFixed(1)} m off` : 'NEVER BEGAN', '| frozen?', JSON.stringify(w.__frozenWhy()));
  if (!C0) return;
  let mi = 0, last = '', t0 = 0, slam = false, shots = 0;
  while (b.stkS().cut && mi < 60 * 50) {
    step(1); mi++; if (mi % 3 === 0) await sleep(6);
    const C = b.stkS().cut; if (!C) break;
    const ph = C.ph || 'intro';
    if (ph !== last) { log(`  ${C.t.toFixed(2)}s ${ph}`, mu ? `| Myles ${mu.g.position.x.toFixed(1)},${mu.g.position.z.toFixed(1)} stage ${M.stage}` : ''); last = ph; t0 = C.t;
      if (shots < 8) { grab(`p${pass}_${2 + shots++}_${ph}`, 560, 1); } }
    if (ph === 'myles' && C.my) { if (C.my.slam) slam = true;
      if (mi % 20 === 0) log(`    myles +${(C.t - t0).toFixed(2)} slam ${!!C.my.slam} hit ${!!C.my.hit} fly ${!!C.my.fly}`);
      if (C.my.rag && Q.get('look') === '1' && (C.my._rs = (C.my._rs || 0) + 1) % 18 === 0 && C.my._rs < 120) grab(`rag_${C.my._rs}`, 560, 1);
      if (C.my.hit && shots < 10 && !C.my._shot) { C.my._shot = 1; grab(`p${pass}_${2 + shots++}_myles_hit`, 560, 1); } }
  }
  const S = b.stkS();
  log(`scene over after ${(mi / 60).toFixed(1)} s | slammed ${slam} | Myles stage ${M.stage} flat ${M.flat} | seen ${S.seen} | knight awake ${u.st.awake} | black ${black()}`);
  for (let i = 0; i < 120; i++) step(1);
  grab(`p${pass}_z_after`, 560, 1);
};
await run(1);
if (Q.get('twice') === '1') await run(2);
/* `&look=1` (2026-12-11, the owner: "why is myles red", "make myles ragdoll into him laying down", "have myles talk when you walk up and
 * hit e on him while hes laying down not automatically"): after the scene, Myles looked at from 3 m — his materials' colour and glow, how
 * flat he lies (his head's height over his hips), and a still; then the knights killed and 4 s waited 3 m off: does he talk unasked. */
if (Q.get('look') === '1' && M.u) {
  const mu = M.u, mp = mu.g.position, T = b.THREE;
  const mats = []; mu.model.traverse((o) => { if (o.isMesh && o.material) for (const m of [].concat(o.material)) if (!mats.includes(m)) mats.push(m); });
  log('Myles mats', mats.length, mats.slice(0, 6).map((m) => `${m.name || '?'} c${m.color ? m.color.getHexString() : '-'} e${m.emissive ? m.emissive.getHexString() : '-'}x${(m.emissiveIntensity ?? 0).toFixed(2)} ${m.type}`).join(' | '));
  const bone = (n) => { let r = null; mu.model.traverse((o) => { if (!r && o.isBone && o.name.toLowerCase().includes(n)) r = o; }); return r; };
  const hb = bone('head'), hip = bone('hips') || bone('pelvis'); mu.model.updateMatrixWorld(true);
  const hv = hb ? hb.getWorldPosition(new T.Vector3()) : null, pv = hip ? hip.getWorldPosition(new T.Vector3()) : null;
  log('Myles lying: flat', M.flat, 'stage', M.stage, hv && pv ? `head y ${(hv.y - mp.y).toFixed(2)} hips y ${(pv.y - mp.y).toFixed(2)} over his feet` : 'no bones');
  log('ragdoll middle', w.__stkRagLog.filter((_, i) => i % 10 === 0).join(' '));
  log('Myles thrown: ragFly', M.ragFly, 'at', mp.x.toFixed(2), mp.z.toFixed(2));
  for (let i = 0; i < 30; i++) step(1);
  cam.set(mp.x + 2.4, mp.y + 1.7, mp.z + 2.4); b.lookAt(mp.x, mp.y + 0.6, mp.z); step(1); grab('look_myles', 640, 1);
  for (const k of b.knUnitsS ? b.knUnitsS() : []) { try { b.killMutant ? b.killMutant(k) : (k.st.hp = 0); } catch (e) { } }
  let talked = false; for (let i = 0; i < 300; i++) { cam.set(mp.x + 2.4, mp.y + 1.7, mp.z + 2.4); b.lookAt(mp.x, mp.y + 0.6, mp.z); step(1); if (b.state().dialogOpen) { talked = true; break; } if (i % 5 === 0) await sleep(5); }
  log('knights alive', b.knAlive()); log('after the knights: talked unasked', talked, '| flatTalked', M.flatTalked, '| hovered', b.hoveredS ? b.hoveredS() && b.hoveredS().label : '?');
  { let talked2 = false; const ch = mu.model.getObjectByProperty('isBone', true); cam.set(mp.x + 1.6, mp.y + 1.7, mp.z + 1.6); b.lookAt(mp.x, mp.y + 0.35, mp.z); step(2);
    const hv = b.hoveredS && b.hoveredS(); log('aimed at him lying: hovered', hv && (hv.label || hv)); if (hv) { b.primaryActionS(); step(5); talked2 = b.state().dialogOpen; }
    log('E on him: talks', talked2, 'flatTalked', M.flatTalked); }
}
log('DONE');
