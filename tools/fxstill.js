/* THE VFX PASS, SEEN (2026-11-27). On the beach at night, a farmer stood 2.5 m off, the loop on a fixed clock: the world's sparks off
 * him at 0.02 / 0.06 / 0.12 / 0.25 s, then the Shock Ring's bolt down him and its flash at 0.01 / 0.03 / 0.06 / 0.10 s (its own
 * rAF ticker, run here off the same clock). One sheet, 4 across: `fx`.
 *   PB_PORT=4282 PB_WAIT=400 sh tools/probe.sh 'evalFile&f=/tools/fxstill.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 600 && !b.state().introDone; i++) await sleep(100);
await sleep(1500);
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true;
w.__clockOn();
const raf = []; w.requestAnimationFrame = (cb) => { raf.push(cb); return raf.length; };
const step = (n = 1) => { for (let i = 0; i < n; i++) { w.__adv(1); const q = raf.splice(0); for (const cb of q) cb(w.performance.now()); } };
const T = b.THREE, C = b.camera, F = b.fxS, X = 8, Z = -120, W = 400;
const u = b.mutSpawnTest(X, Z, 'farmer1', 0);
for (let i = 0; i < 600 && !(u.model && u.mixer); i++) { step(1); await sleep(10); }
u.st.awake = false;
const put = () => { C.position.set(X + 2.5, 1.6, Z + 0.4); b.camBaseY = 1.6; b.lookAt(X, 1.1, Z); };
for (let i = 0; i < 60; i++) { put(); step(1); }
const tiles = [];
const grab = (lab) => { const src = b.renderer.domElement, c = w.document.createElement('canvas'); c.width = W; c.height = Math.round(W * src.height / src.width); const g = c.getContext('2d'); g.drawImage(src, 0, 0, c.width, c.height); g.fillStyle = '#f55'; g.font = '12px monospace'; g.fillText(lab, 6, 14); tiles.push(c); };
const at = (secs) => { const f = Math.max(1, Math.round(secs * 60)); return f; };
// the sparks
F.worldSparks(new T.Vector3(X + 0.3, 1.3, Z + 0.1), 24, 0.6, 0.1); let done = 0;
for (const s of [0.02, 0.06, 0.12, 0.25]) { const f = at(s); put(); step(f - done); done = f; grab(`sparks ${s}s`); }
for (let i = 0; i < 60; i++) { put(); step(1); }
// the bolt
F.zapArc(new T.Vector3(X, 2.4, Z), new T.Vector3(X + 0.1, 0.9, Z + 0.2), 0.014, 0.24); F.zapFlash(new T.Vector3(X, 1.1, Z), 1); done = 0;
for (const s of [0.01, 0.03, 0.06, 0.10]) { const f = at(s); put(); step(f - done); done = f; grab(`bolt ${s}s`); }
{
  const cols = 4, tw = tiles[0].width, th = tiles[0].height, cv = w.document.createElement('canvas'); cv.width = cols * tw; cv.height = Math.ceil(tiles.length / cols) * th;
  const g = cv.getContext('2d'); tiles.forEach((c, i) => g.drawImage(c, (i % cols) * tw, ((i / cols) | 0) * th));
  const d = cv.toDataURL('image/jpeg', 0.85).split(',')[1], n = Math.ceil(d.length / 8000);
  for (let i = 0; i < n; i++) console.log('[PBIMG]', 'fx', i + '/' + n, d.slice(i * 8000, (i + 1) * 8000));
}
log('DONE');
