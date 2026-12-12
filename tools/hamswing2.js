/* THE HAMMER'S SWING, MEASURED STRAIGHT (2026-12-12, "make it a straight swing it moves all erratic too much. the glint is also wrong").
 * A real charge (`startWind`, held to full, `releaseWind`) level and overhead (Shift held), and a click: per frame the head's place on
 * the screen, the haft's angle on the screen (head minus butt) — a twist is that angle jumping — and while the charge is held where the
 * glint stands against the head. Strips of stills.   PB_PORT=4243 PB_WAIT=1500 PB_Q='&it=hammer' sh tools/probe.sh 'evalFile&f=/tools/hamswing2.js' <out> */
const Q = new URLSearchParams(location.search);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 600 && !b.state().introDone; i++) await sleep(100);
await sleep(800);
b.settings.devMode = true;
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text()); w.__clockOn();
const T = b.THREE, C = b.camera;
const it = Q.get('it') === 'mace' ? b.maceItem : b.hammerItem, tag = it === b.maceItem ? 'mace' : 'ham';
if (it === b.hammerItem) { b.stkHammerEnsureS(); for (let i = 0; i < 100 && !b.STK_HAMMER.built; i++) await sleep(100); }
const place = () => { C.position.set(6, 1.7, -60); b.camBaseY = 1.7; b.look(0, -0.08); };
b.addToInventory(it); if (b.state().equipped !== it.name) b.toggleEquip(it);
for (let i = 0; i < 60; i++) { place(); w.__adv(1); }
const M = it.gripModel, P2 = (y) => { M.updateMatrixWorld(true); const v = new T.Vector3(0, y, 0); M.localToWorld(v); v.project(b.vmCamera); return v; };
const butt = it === b.hammerItem ? -0.21 + 1.30 : 0.8;
const W0 = 200, tile = (lab) => { const src = b.renderer.domElement, c = document.createElement('canvas'); c.width = W0; c.height = Math.round(W0 * src.height / src.width);
  const g = c.getContext('2d'); g.filter = 'brightness(1.5)'; g.drawImage(src, 0, 0, c.width, c.height); g.filter = 'none'; g.fillStyle = '#ff0'; g.font = '10px monospace'; g.fillText(lab, 3, 11); return c; };
const sheet = (name, tiles, cols) => { const tw = tiles[0].width, th = tiles[0].height, c = document.createElement('canvas'); c.width = cols * tw; c.height = Math.ceil(tiles.length / cols) * th;
  const g = c.getContext('2d'); tiles.forEach((t, i) => g.drawImage(t, (i % cols) * tw, ((i / cols) | 0) * th));
  const d = c.toDataURL('image/jpeg', 0.8).split(',')[1], n = Math.ceil(d.length / 8000); for (let i = 0; i < n; i++) console.log('[PBIMG]', name, i + '/' + n, d.slice(i * 8000, (i + 1) * 8000)); };
const step = +(Q.get('step') || 4);
for (const kind of (Q.get('kinds') || 'click,heavy,slam').split(',')) {
  for (let i = 0; i < 60; i++) { place(); w.__adv(1); }
  const tiles = [], path = [], ang = []; let maxJump = 0, prevA = null, glint = [];
  const rec = (f) => { const h = P2(-0.21), bt = P2(butt); path.push(h.x.toFixed(2) + ',' + h.y.toFixed(2)); const a = Math.atan2(h.y - bt.y, h.x - bt.x) * 57.3;
    if (prevA !== null) { let d = Math.abs(a - prevA); if (d > 180) d = 360 - d; maxJump = Math.max(maxJump, d); } prevA = a; ang.push(a.toFixed(0)); };
  if (kind !== 'click') {
    if (kind === 'slam') b.keys['ShiftLeft'] = true;
    b.startWind();
    for (let f = 0; f < 150; f++) { place(); w.__adv(1); if (f % 10 === 0) { rec(f); const g = b.tipGlint; if (g && g.visible) { const v = g.getWorldPosition(new T.Vector3()).project(b.vmCamera), h = P2(-0.21); glint.push((Math.hypot(v.x - h.x, v.y - h.y)).toFixed(2)); } } if (f % (step * 3) === 0) tiles.push(tile(tag + ' ' + kind + ' hold ' + f)); }
    log(tag, kind, 'HOLD head', path.slice(-1)[0], 'glint-to-head (screen) while held', glint.join(' '));
    path.length = 0; ang.length = 0; prevA = null;
    b.releaseWind(); delete b.keys['ShiftLeft'];
  } else b.startDig(0);
  const t0 = performance.now();
  for (let f = 1; f < 220; f++) { place(); w.__adv(1); rec(f); if (f % step === 0) tiles.push(tile(tag + ' ' + kind + ' f' + f)); if (!(b.digT > 0) && f > 10) { log(tag, kind, 'swing frames', f); break; } }
  log(tag, kind, 'head', path.filter((_, i) => i % 3 === 0).join(' '));
  log(tag, kind, 'haft angle', ang.filter((_, i) => i % 3 === 0).join(' '), 'MAX per-frame turn', maxJump.toFixed(1));
  sheet(tag + '_' + kind, tiles, 7);
}
log('errors', JSON.stringify((w.__pbErrs || []).slice(0, 4)));
log('DONE');
