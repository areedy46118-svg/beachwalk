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

/* THE SCOURGER'S FIGHT, FRAME BY FRAME (2026-12-14, the owner: "i dropped frames very bad in this fight fix it i need great performance").
 * His real fight for `secs` (you at him, your blows landing every 0.7 s within reach, dev on so you live): every frame's whole ms
 * (update + render, the GPU waited for), and any frame over 20 ms with what was new in it — shader programs built that frame (a compile
 * hitch), his mode and swing, textures and geometries added. */
const gl = b.renderer.getContext(), px = new Uint8Array(4), I = b.renderer.info;
const secs = +(new URLSearchParams(location.search).get('secs') || 150);
const all = [], spikes = []; let cd = 0, blows = 0;
let pr = (I.programs || []).length, tx = I.memory.textures, ge = I.memory.geometries;
for (let f = 0; f < 60 * secs; f++) {
  const p = u.g.position, d = Math.hypot(p.x - C.position.x, p.z - C.position.z);
  if (d > 3.2 && b.KING.mode !== 'dying') { const k = Math.min(1, 4 / 60 / (d - 3)); C.position.x += (p.x - C.position.x) * k * 0.5; C.position.z += (p.z - C.position.z) * k * 0.5; }
  b.lookAt(p.x, p.y + 2.2, p.z);
  cd -= 1 / 60; if (cd <= 0 && d < 3.6 && u.st.alive) { try { b.hurtMutantTest(u, 3, 0.3); } catch (e) { } cd = 0.7; blows++; }
  const t = performance.now(); F1(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const ms = performance.now() - t; all.push(ms);
  const pr2 = (I.programs || []).length, tx2 = I.memory.textures, ge2 = I.memory.geometries;
  if (ms > 20) spikes.push(`${(f / 60).toFixed(1)}s ${ms.toFixed(0)}ms mode ${b.KING.mode} swing ${u.st.swing || '-'} atk ${u.st.atk} | programs +${pr2 - pr} tex +${tx2 - tx} geo +${ge2 - ge} | fire ${b.KINF.on} axe ${b.KAF.on} | hp ${u.st.hp | 0}`);
  pr = pr2; tx = tx2; ge = ge2;
  if (!u.st.alive && b.KING.mode === 'gone') break;
  if (f % 30 === 0) await sleep(2);
}
all.sort((x, y) => x - y);
log('frames', all.length, '| median', all[all.length >> 1].toFixed(1), 'p99', all[Math.floor(all.length * 0.99)].toFixed(1), 'worst', all[all.length - 1].toFixed(1), 'ms | over 20 ms:', spikes.length, '| over 33:', all.filter((x) => x > 33).length, '| your blows', blows, '| his hp', u.st.hp | 0, 'mode', b.KING.mode);
spikes.slice(0, 60).forEach((s) => log('  ', s));
log('DONE');
