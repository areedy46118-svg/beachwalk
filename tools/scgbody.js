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

/* HOW WIDE THE SCOURGER IS (2026-12-14, the owner: "have him stop clipping into the player"): his skin's vertices that hang from his trunk,
 * hips and legs (not wings, tail, axe), between knee and head height, as far out from his root as they go — ahead, to the sides, behind —
 * in his idle and his stalk. And the player's shove radius he has (`kind.body`). */
const T = b.THREE, v = new T.Vector3(), P = u.g.position;
const meshes = []; u.model.traverse((o) => { if (o.isSkinnedMesh) meshes.push(o); });
const meas = (lab) => {
  u.model.updateMatrixWorld(true); const yaw = u.g.rotation.y, fx = Math.sin(yaw), fz = Math.cos(yaw);
  const r = { ahead: [], side: [], behind: [], all: [] };
  for (const m of meshes) { const g = m.geometry, Pa = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, bs = m.skeleton.bones;
    for (let i = 0; i < Pa.count; i += 3) {
      let best = 0, bw = 0; for (let k = 0; k < 4; k++) { const w2 = SW.getComponent(i, k); if (w2 > bw) { bw = w2; best = SI.getComponent(i, k); } }
      const bn = bs[best] ? bs[best].name : ''; if (/wing|tail|axe|weapon|finger|hand|forearm|thumb|index|middle|ring|pinky/i.test(bn)) continue;
      v.fromBufferAttribute(Pa, i); m.applyBoneTransform(i, v); v.applyMatrix4(m.matrixWorld);
      const hy = v.y - P.y; if (hy < 0.5 || hy > 2.6) continue;
      const dx = v.x - P.x, dz = v.z - P.z, d = Math.hypot(dx, dz), a = (dx * fx + dz * fz) / (d || 1);
      r.all.push(d); (a > 0.7 ? r.ahead : a < -0.7 ? r.behind : r.side).push(d);
    } }
  const q = (a, p) => { a.sort((x, y) => x - y); return a.length ? a[Math.min(a.length - 1, Math.floor(a.length * p))].toFixed(2) : '-'; };
  log(lab, '| his trunk out from his root (p90 / max): ahead', q(r.ahead, 0.9), '/', q(r.ahead, 1), '| sides', q(r.side, 0.9), '/', q(r.side, 1), '| behind', q(r.behind, 0.9), '/', q(r.behind, 1), '| kind.body', u.kind.body, 'lungeStop', u.kind.lungeStop);
};
meas('in the fight, ' + b.KING.mode);
b.kingStalkStart(u); for (let i = 0; i < 40; i++) F1(); meas('stalking');
for (let i = 0; i < 120; i++) F1(); meas('later, ' + b.KING.mode);
// WALKED INTO: you walk straight at his middle at a run for 2 s, in his stalk and in the fight — how near his root you get
for (const md of ['stalk', 'fight']) {
  if (md === 'stalk') b.kingStalkStart(u); else b.kingBackToFightS ? b.kingBackToFightS(u) : null;
  let mn = 9; const yawEnd = [];
  for (let i = 0; i < 120; i++) { const p = u.g.position, dx = p.x - C.position.x, dz = p.z - C.position.z, d = Math.hypot(dx, dz);
    if (d > 0.05) { C.position.x += dx / d * 5.5 / 60; C.position.z += dz / d * 5.5 / 60; }
    b.lookAt(p.x, p.y + 2, p.z); F1(); b.heal(); const d2 = Math.hypot(u.g.position.x - C.position.x, u.g.position.z - C.position.z); if (d2 < mn) mn = d2; }
  log('walked into him in', md, '(' + b.KING.mode + '): nearest his root', mn.toFixed(2), 'm (his skin reaches 1.2-1.5 ahead; shoveR', u.kind.shoveR, ')');
  C.position.set(X - 6, C.position.y, Z); for (let i = 0; i < 30; i++) F1();
}
// frame cost at your size: the canvas doubled each way, the sky / fire / smoke each hidden in turn
const gl = b.renderer.getContext(), px = new Uint8Array(4);
const rms = () => { const a = []; for (let i = 0; i < 16; i++) { const t = performance.now(); b.renderer.render(b.scene, b.camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); a.push(performance.now() - t); } a.sort((x, y) => x - y); return a[8].toFixed(1); };
u.g.position.set(X + 5, u.g.position.y, Z + 1); b.kingInfernoLight(u, u.g.position); for (let i = 0; i < 150; i++) F1();
const pr0 = b.renderer.getPixelRatio();
for (const k of [1, 2]) {
  b.renderer.setPixelRatio(pr0 * k); const cv = b.renderer.domElement;
  for (const [vn, set] of [['at him', () => { C.position.set(X, Y + F + 1.7, Z + 4); b.lookAt(u.g.position.x, u.g.position.y + 2, u.g.position.z); }], ['by the fire', () => { C.position.set(X + b.KINF.R - 2.5, Y + F + 1.7, Z); b.lookAt(X + 40, Y + F + 3, Z + 8); }], ['up', () => { C.position.set(X, Y + F + 1.7, Z); b.lookAt(X + 5, Y + F + 30, Z); }]]) {
    set(); let row = vn + ' ' + rms();
    for (const [pn, o] of [['sky', b.tmpSkyS ? b.tmpSkyS() : null], ['fire', b.KINF.mesh], ['smoke', b.KINF.smoke]]) { if (!o) continue; o.visible = false; row += ' | -' + pn + ' ' + rms(); o.visible = true; }
    log('canvas', cv.width + 'x' + cv.height, '|', row);
  }
}
b.renderer.setPixelRatio(pr0);
log('DONE');
