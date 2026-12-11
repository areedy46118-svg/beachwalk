/* POSES HELD STILL FOR A BLADE (2026-12-11): each `&set=` [label, pose] held, a tile of it, and the tip and the hand on the screen.
 * `&it=blood|katana`.   PB_PORT=4227 PB_WAIT=300 PB_Q='&f=/tools/katgrid.js&set=…' sh tools/probe.sh evalFile <out> */
const Q = new URLSearchParams(location.search);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 600 && !b.state().introDone; i++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text()); w.__clockOn();
b.settings.devMode = true;
const T = b.THREE, C = b.camera, it = (Q.get('it') || 'blood') === 'katana' ? b.katanaItem : b.bloodItem;
b.addToInventory(it); if (b.state().equipped !== it.name) b.toggleEquip(it);
const place = () => { C.position.set(8, 1.7, -60); b.camBaseY = 1.7; b.look(Math.PI, -0.1); };
for (let i = 0; i < 60; i++) { place(); w.__adv(1); }
const set = JSON.parse(Q.get('set'));
const tiles = [], tip = b.trailTip, v = new T.Vector3();
const pj = (o, y) => { v.set(0, 0, 0); o.localToWorld(v); v.project(b.vmCamera); return v.x.toFixed(2) + ',' + v.y.toFixed(2); };
for (const [lab, pose] of set) {
  w.__bwPose = pose; for (let i = 0; i < 3; i++) { place(); w.__adv(1); }
  const src = b.renderer.domElement, c = w.document.createElement('canvas'); c.width = 320; c.height = Math.round(320 * src.height / src.width);
  const g = c.getContext('2d'); g.filter = 'brightness(1.4)'; g.drawImage(src, 0, 0, c.width, c.height); g.filter = 'none'; g.fillStyle = '#fff'; g.font = '11px monospace'; g.fillText(lab, 4, 13);
  tiles.push(c); log(lab, 'tip', tip ? pj(tip) : '?', 'glint', b.tipGlint.visible ? pj(b.tipGlint) : 'off');
}
w.__bwPose = null;
const cols = 4, tw = tiles[0].width, th = tiles[0].height, cv = w.document.createElement('canvas'); cv.width = cols * tw; cv.height = Math.ceil(tiles.length / cols) * th;
const g = cv.getContext('2d'); tiles.forEach((t, i) => g.drawImage(t, (i % cols) * tw, ((i / cols) | 0) * th));
const d = cv.toDataURL('image/jpeg', 0.82).split(',')[1], n = Math.ceil(d.length / 8000); for (let i = 0; i < n; i++) console.log('[PBIMG]', 'grid', i + '/' + n, d.slice(i * 8000, (i + 1) * 8000));
