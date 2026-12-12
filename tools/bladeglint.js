/* THE BLOODY BLADE'S CARRIED HEAVY AND ITS GLINT (2026-12-11, the owner: "the glint on the bloody blades charged left to right swing is
 * glitched also make this move more smooth" and "after i do two light hits then a charge heavy … it should charge from the side the
 * blade is closest too already"). Two light cuts, a hold caught in the second (the carry), held to full and let go; every frame the
 * blade's centre and the glint on the screen, and a sheet of frames. `&n=` light cuts before the hold (2), `&it=blood|katana`.
 *   PB_PORT=4227 PB_WAIT=300 PB_Q='&f=/tools/bladeglint.js' sh tools/probe.sh evalFile <out> */
const Q = new URLSearchParams(location.search);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 600 && !b.state().introDone; i++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text()); w.__clockOn();
b.settings.devMode = true;
const T = b.THREE, C = b.camera, NL = +(Q.get('n') || 2), it = (Q.get('it') || 'blood') === 'katana' ? b.katanaItem : b.bloodItem;
b.addToInventory(it); if (b.state().equipped !== it.name) b.toggleEquip(it);
const place = () => { C.position.set(8, 1.7, -60); b.camBaseY = 1.7; b.look(Math.PI, -0.1); };
for (let i = 0; i < 60; i++) { place(); w.__adv(1); }
const vm = it.viewmodel, box = new T.Box3(), v = new T.Vector3();
const bx = () => { vm.updateMatrixWorld(true); box.setFromObject(vm); box.getCenter(v); v.project(b.vmCamera); return v.x.toFixed(2); };
const gl = () => { const g = b.tipGlint; if (!g.visible) return 'off'; const p = g.position.clone().project(b.vmCamera); return p.x.toFixed(2) + ',' + p.y.toFixed(2) + ' o' + g.material.opacity.toFixed(2) + ' s' + g.scale.x.toFixed(2) + ' r' + g.material.rotation.toFixed(2); };
const grab = (lab) => { const src = b.renderer.domElement, c = w.document.createElement('canvas'); c.width = 260; c.height = Math.round(260 * src.height / src.width); const g = c.getContext('2d'); g.filter = 'brightness(1.3)'; g.drawImage(src, 0, 0, c.width, c.height); g.filter = 'none'; g.fillStyle = '#fff'; g.font = '11px monospace'; g.fillText(lab, 4, 13); return c; };
const sheet = (name, tiles, cols = 6) => { const tw = tiles[0].width, th = tiles[0].height, c = w.document.createElement('canvas'); c.width = cols * tw; c.height = Math.ceil(tiles.length / cols) * th;
  const g = c.getContext('2d'); tiles.forEach((t, i) => g.drawImage(t, (i % cols) * tw, ((i / cols) | 0) * th));
  const d = c.toDataURL('image/jpeg', 0.8).split(',')[1], n = Math.ceil(d.length / 8000); for (let i = 0; i < n; i++) console.log('[PBIMG]', name, i + '/' + n, d.slice(i * 8000, (i + 1) * 8000)); };
const tiles = [];
let f = 0;
const step = (lab, every = 3) => { place(); w.__adv(1); f++; const s = b.state(); log(lab, f, 'blade x', bx(), 'glint', gl(), 'dir', b.slashDir, 'step', b.comboStep); if (f % every === 0 && tiles.length < 60) tiles.push(grab(lab + f)); };
const LF = +(Q.get('lf') || 12);
b.fallbackLook = true;
if (NL > 0) { b.attackAction();
  for (let k = 1; k < NL; k++) { for (let i = 0; i < LF; i++) step('L' + k); b.attackAction(); }
  for (let i = 0; i < +(Q.get('tail') || LF); i++) step('L' + NL); }
log('startWind', b.startWind());
for (let i = 0; i < 80; i++) step('hold', 4);
b.releaseWind();
for (let i = 0; i < 45; i++) step('rel', 2);
sheet('carry', tiles);
