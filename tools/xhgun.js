/* THE GUN'S CROSSHAIR (2026-12-13, the owner's still of a pistol's mark: four ticks round a gap and a dot). On the beach: the
 * plain dot with nothing in hand; the .44 drawn: the four ticks and the dot, their boxes read off the page; a shot: the gap
 * opened and closed again; the sights up: faded; the shotgun: its wider gap. A crop of the middle of the screen, three times
 * up, with the page's own boxes drawn over the game's picture as the browser would.
 *   PB_PORT=4247 PB_WAIT=300 sh tools/probe.sh 'evalFile&f=/tools/xhgun.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
b.settings.devMode = true;
for (let i = 0; i < 90 * 60 && !b.state().introDone; i++) { b.frame(1); if (i % 20 === 0) await sleep(1); }
const D = w.document, X = D.getElementById('crosshair');
const read = (tag) => {
  const r = (el) => { const q = el.getBoundingClientRect(); return [q.x, q.y, q.width, q.height]; };
  const cs = w.getComputedStyle(X), ticks = [...X.querySelectorAll('.xt')].map((t) => (w.getComputedStyle(t).display === 'none' ? null : r(t)));
  const c = r(X), cx = c[0] + c[2] / 2, cy = c[1] + c[3] / 2;
  const gap = ticks[0] ? (cy - (ticks[0][1] + ticks[0][3])).toFixed(1) : '-';
  log(tag, '| body.xh-gun', D.body.classList.contains('xh-gun'), '| dot', c[2].toFixed(1) + 'x' + c[3].toFixed(1), cs.backgroundColor, '| opacity', cs.opacity,
    '| ticks', ticks.filter(Boolean).length, ticks.filter(Boolean).map((t) => t[2].toFixed(0) + 'x' + t[3].toFixed(0)).join(' '), '| gap from the middle', gap, 'px');
  return { c, ticks, cs };
};
const crop = (name, R) => {
  b.renderer.render(b.scene, b.camera);
  const src = b.renderer.domElement, W = w.innerWidth, H = w.innerHeight, K = 4, S = 60;
  const c = D.createElement('canvas'); c.width = S * 2 * K; c.height = S * 2 * K; const g = c.getContext('2d');
  g.imageSmoothingEnabled = false; g.filter = 'brightness(1.5)';
  g.drawImage(src, (W / 2 - S) * src.width / W, (H / 2 - S) * src.height / H, 2 * S * src.width / W, 2 * S * src.height / H, 0, 0, c.width, c.height); g.filter = 'none';
  const op = +R.cs.opacity;
  const box = (q, col) => { const x = (q[0] - (W / 2 - S)) * K, y = (q[1] - (H / 2 - S)) * K; g.fillStyle = 'rgba(0,0,0,' + 0.38 * op + ')'; g.fillRect(x - K, y - K, q[2] * K + 2 * K, q[3] * K + 2 * K); g.fillStyle = col; g.globalAlpha = op; g.fillRect(x, y, q[2] * K, q[3] * K); g.globalAlpha = 1; };
  for (const t of R.ticks) if (t) box(t, 'rgba(240,244,250,0.92)');
  box(R.c, R.cs.backgroundColor);
  const d = c.toDataURL('image/jpeg', 0.9).split(',')[1], n = Math.ceil(d.length / 8000);
  for (let i = 0; i < n; i++) console.log('[PBIMG]', name, i + '/' + n, d.slice(i * 8000, (i + 1) * 8000));
};
b.look(0.6, -0.12); for (let i = 0; i < 6; i++) b.frame(1);
crop('xh_bare', read('nothing in hand'));
const it = b.magnumItem; b.addToInventory(it); if (b.state().equipped !== it.name) b.toggleEquip(it);
for (let i = 0; i < 40; i++) b.frame(1);
crop('xh_44', read('.44 at the hip'));
b.magAmmo = 6; b.magFire(); b.frame(1); crop('xh_44shot', read('.44, the frame of a shot'));
for (let i = 0; i < 6; i++) b.frame(1); read('.44, 0.1 s after');
for (let i = 0; i < 40; i++) b.frame(1); read('.44, 0.75 s after');
b.mouseBtnsSet ? b.mouseBtnsSet(2) : null; b.magAiming = true;
const sg = b.shotgunItem || b.sawnoffItem;
if (sg) { b.addToInventory(sg); b.toggleEquip(sg); for (let i = 0; i < 60; i++) b.frame(1); crop('xh_sg', read('shotgun at the hip')); }
else log('no shotgun item on __bw');
b.toggleEquip(sg || it); for (let i = 0; i < 20; i++) b.frame(1); read('put away');
log('DONE');
