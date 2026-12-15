/* IS ALL OF HER INSIDE DRY (2026-12-14, the owner: "water splashes should not clip into the boat that makes no sense" — spray
 * drops drawn inside her). The spray's shader hides a drop inside her outline (`wfxDry`); this walks a grid through everything
 * inside her planking (`SN.halfAtY`, keel to deck) and her deckhouse (`BR_*`), asks a JS twin of that test, and reports how much
 * of her inside it leaves wet, and where. Pure geometry: no splash is thrown.
 *   PB_PORT=4266 PB_WAIT=200 sh tools/probe.sh 'evalFile&f=/tools/wreckdry.js' <out> */
for (let i = 0; i < 400 && !(b.state && b.state().started); i++) { b.frame(1); await sleep(30); }
let N = null, U = null;
b.scene.traverse((o) => {
  if (!N && o.userData && o.userData.nav && o.userData.nav.halfAtY) N = o.userData.nav;
  const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
  for (const m of ms) if (!U && m.uniforms && m.uniforms.uShipHW && m.uniforms.uDryA) U = m.uniforms;
});
if (!N || !U) { log('NOT FOUND nav', !!N, 'spray uniforms', !!U); log('DONE'); }
else {
  const half = U.uShipHalf.value, C = U.uShipC.value, HW = U.uShipHW.value, HW2 = U.uShipHW2 ? U.uShipHW2.value : null, HY = U.uShipHY ? U.uShipHY.value : null, HYy = U.uShipHYy ? U.uShipHYy.value : null;
  // the JS twin of the shader's test (kept in step with `wfxDry` in main.js)
  function dry(x, y, z) {
    if (!(half > 0) || y >= 6.8) return false;
    const lx = x - C.x; if (Math.abs(lx) >= half + 0.6) return false;
    const t = Math.min(1, Math.max(0, (lx + half) / (2 * half))) * 16, i0 = Math.floor(t), f = t - i0, i1 = Math.min(i0 + 1, 16);
    let w = (HW[i0] + (HW[i1] - HW[i0]) * f) * 1.12 + 0.35;
    if (HY && y > 0) { const a = HY[i0], c = HY[i1], h = [0, 1, 2, 3].map((r) => a.getComponent(r) + (c.getComponent(r) - a.getComponent(r)) * f);
      const q = Math.min(3, Math.max(0, (y - HYy.x) / HYy.y)), r = Math.min(2, Math.floor(q)); w = Math.max(w, h[r] + (h[r + 1] - h[r]) * (q - r) + 0.15); }
    return Math.abs(z - C.y) < w;
  }
  log('nav', 'HALF', half.toFixed(2), 'KEEL_Y', N.KEEL_Y, 'DECK_Y', N.DECK_Y, 'BR', N.BR_X0, N.BR_X1, N.BR_HZ, N.BR_STEP, N.BR_H, 'ship', C.x.toFixed(1), C.y.toFixed(1), 'HY', !!HY);
  let tot = 0, wet = 0; const bands = {};
  for (let lx = -half + 0.1; lx < half; lx += 0.25)
    for (let y = N.KEEL_Y + 0.05; y <= N.DECK_Y + 0.05; y += 0.15) {
      const h = N.halfAtY(lx, y); if (!(h > 0.1)) continue;
      for (let dz = 0; dz < h - 0.05; dz += 0.1) for (const s of [-1, 1]) {
        tot++; if (!dry(C.x + lx, y, C.y + s * dz)) { wet++; const k = 'lx ' + (Math.round(lx / 2) * 2) + ' y ' + y.toFixed(0); bands[k] = (bands[k] || 0) + 1; }
      }
    }
  log('hold: inside points', tot, 'left wet', wet, (100 * wet / Math.max(1, tot)).toFixed(1) + '%');
  { let o = 0, od = 0; for (let lx = -half + 0.1; lx < half; lx += 0.25) for (let y = 0.05; y <= N.DECK_Y; y += 0.15) { const h = N.halfAtY(lx, y); if (!(h > 0.1)) continue;
      for (let e = 0.25; e <= 1.0; e += 0.25) for (const s of [-1, 1]) { o++; if (dry(C.x + lx, y, C.y + s * (h + e))) od++; } }
    log('outside her planking, 0.25-1 m out, waterline to deck: points', o, 'hidden', od, (100 * od / Math.max(1, o)).toFixed(1) + '%'); }
  log('wet bands (lx 2 m, y 1 m)', JSON.stringify(Object.entries(bands).sort((a, c) => c[1] - a[1]).slice(0, 14)));
  // the widest she is at each section against what the test covers there
  const rows = [];
  for (let lx = -half + 0.5; lx < half; lx += 2) {
    let mx = 0, my = 0; for (let y = N.KEEL_Y; y <= N.DECK_Y; y += 0.1) { const h = N.halfAtY(lx, y); if (h > mx) { mx = h; my = y; } }
    let cov = 0; for (let dz = 0; dz < 12; dz += 0.02) { if (!dry(C.x + lx, my, C.y + dz)) break; cov = dz; }
    rows.push(lx.toFixed(1) + ': widest ' + mx.toFixed(2) + ' at y ' + my.toFixed(1) + ', dry to ' + cov.toFixed(2));
  }
  log('sections', rows.join(' | '));
  if (N.BR_X0 !== undefined) {
    let bt = 0, bw = 0;
    for (let x = N.BR_X0 + 0.1; x < N.BR_X1; x += 0.2) for (let y = N.DECK_Y + 0.1; y < N.DECK_Y + (N.BR_STEP || 0) + (N.BR_H || 2.2); y += 0.2)
      for (let dz = -N.BR_HZ + 0.1; dz < N.BR_HZ; dz += 0.2) { bt++; if (!dry(C.x + x, y, C.y + dz)) bw++; }
    log('deckhouse: inside points', bt, 'left wet', bw);
  }
  log('DONE');
}
