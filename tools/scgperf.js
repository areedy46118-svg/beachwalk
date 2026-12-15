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

/* WHERE THE SCOURGER'S FIGHT SPENDS ITS FRAME (2026-12-14, the owner: "i dropped frames very bad in this fight fix it"). Each view
 * rendered 20 times, the GPU waited for (a pixel read back), the median ms; then the same with each of the fight's own things hidden.
 * Update (CPU) ms on its own from `b.step`. Run at the owner's window size: PB_WIN=2000,840. */
const gl = b.renderer.getContext(), px = new Uint8Array(4);
const rms = () => { const a = []; for (let i = 0; i < 20; i++) { const t = performance.now(); b.renderer.render(b.scene, b.camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); a.push(performance.now() - t); } a.sort((x, y) => x - y); return a[10]; };
const ums = () => { const a = []; for (let i = 0; i < 30; i++) { const t = performance.now(); b.step(1 / 60); a.push(performance.now() - t); } a.sort((x, y) => x - y); return [a[15], a[29]]; };
const views = { centre: () => { C.position.set(X, Y + F + 1.7, Z + 4); b.lookAt(u.g.position.x, u.g.position.y + 2, u.g.position.z); },
  wallOut: () => { C.position.set(X + b.KINF.R - 2.5, Y + F + 1.7, Z); b.lookAt(X + 40, Y + F + 3, Z); },
  across: () => { C.position.set(X - b.KINF.R + 3, Y + F + 1.7, Z); b.lookAt(X + 30, Y + F + 2, Z + 5); },
  up: () => { C.position.set(X, Y + F + 1.7, Z); b.lookAt(X + 5, Y + F + 12, Z); } };
const parts = () => ({ fire: b.KINF.mesh, smoke: b.KINF.smoke });
const measure = (lab) => {
  const out = [];
  for (const [vn, set] of Object.entries(views)) {
    set(); b.camBaseY = C.position.y; b.renderer.render(b.scene, b.camera);
    const info = b.renderer.info.render; const all = rms(), calls = info.calls, tris = info.triangles;
    let row = `${vn} ${all.toFixed(1)} ms (${calls} calls, ${(tris / 1000).toFixed(0)}k tris)`;
    for (const [pn, m] of Object.entries(parts())) { if (!m || !m.visible) continue; m.visible = false; const t = rms(); m.visible = true; row += ` | -${pn} ${t.toFixed(1)}`; }
    { const was = b.scene.children.filter((o) => o.visible && o.isPoints || /flame|spark|smoke|ember/i.test(o.name || '')); was.forEach((o) => { o.userData._v = o.visible; o.visible = false; }); const t = rms(); was.forEach((o) => { o.visible = o.userData._v; }); row += ` | -pools(${was.length}) ${t.toFixed(1)}`; }
    out.push(row);
  }
  const [um, uw] = ums();
  log(lab, '| update median', um.toFixed(1), 'worst', uw.toFixed(1), 'ms\n    ' + out.join('\n    '));
};
log('canvas', b.renderer.domElement.width + 'x' + b.renderer.domElement.height);
measure('the fight, no fire');
u.g.position.set(X + 5, u.g.position.y, Z + 1); b.kingInfernoLight(u, u.g.position);
for (let i = 0; i < 150; i++) { F1(); if (i % 10 === 0) await sleep(5); }
measure('the ring lit');
// the biggest things drawn, by name, in the 'wallOut' view
views.wallOut(); const big = []; b.scene.traverse((o) => { if (o.isMesh && o.visible && o.geometry && o.geometry.attributes.position) big.push([o.geometry.attributes.position.count * (o.count || o.geometry.instanceCount || 1), (o.name || o.type) + '<' + ((o.parent && o.parent.name) || '')]); });
big.sort((a, c) => c[0] - a[0]); log('heaviest meshes (verts x instances):', big.slice(0, 15).map((r) => r[1] + ' ' + r[0]).join(', '));
log('DONE');
