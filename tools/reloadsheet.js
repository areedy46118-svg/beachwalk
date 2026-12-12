/* THE TWO RELOADS AS YOU SEE THEM (2026-12-10, the owner: "make the reload better, the bullets during a reload look like
 * ai generated"). The .44 from empty with twelve spare, and the sawn-off with both chambers spent, each reloaded through
 * the game's own frame (the hands' scene and all), a frame kept every `&every=` (default 10 = 1/6 s) as `<tag>-mag-NN` /
 * `<tag>-sg-NN`. PB_PORT=4227 PB_WAIT=400 sh tools/probe.sh 'evalFile&f=/tools/reloadsheet.js&tag=before' <out> */
const Q = new URLSearchParams(location.search), TAG = Q.get('tag') || 'rl', EVERY = +(Q.get('every') || 10), WID = +(Q.get('wid') || 480);
for (let i = 0; i < 100 && !b.state().started; i++) { try { b.beginGame(); } catch (e) {} await sleep(150); }
for (let i = 0; i < 300 && !b.state().introDone; i++) await sleep(100);
await sleep(3000);
b.settings.devMode = true;
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text()); w.__clockOn();
const C = b.camera;
C.position.set(9, 1.7, -60); b.camBaseY = 1.7; b.look(Math.PI * 0.08, -0.12); w.__adv(30);
const keep = (name) => { const src = b.renderer.domElement, c = w.document.createElement('canvas'); c.width = WID; c.height = Math.round(WID * src.height / src.width); const g = c.getContext('2d'); g.filter = 'brightness(1.6)'; g.drawImage(src, 0, 0, c.width, c.height); const d = c.toDataURL('image/jpeg', 0.85).split(',')[1], n = Math.ceil(d.length / 8000); for (let i = 0; i < n; i++) console.log('[PBIMG]', name, i + '/' + n, d.slice(i * 8000, (i + 1) * 8000)); };
const ONLY = Q.get('only'), F0 = +(Q.get('f0') || 0), F1 = +(Q.get('f1') || 999);   // (&only=mag|sg, &f0=&f1=: the frames kept)
// the .44
b.addToInventory(b.magnumItem); b.magAmmo = 0; b.magSpare = 12;
if (b.state().equipped !== b.magnumItem.name) b.toggleEquip(b.magnumItem);
w.__adv(60);
b.magReload();
for (let f = 0, k = 0; f < 175 && ONLY !== 'sg'; f++) { w.__adv(1); if (f % EVERY === 0 && f >= F0 && f <= F1) keep(`${TAG}-mag-${String(k++).padStart(2, '0')}`); }
log('mag after', b.magAmmo, 'spare', b.magSpare);
// the sawn-off
b.addToInventory(b.shotgunItem); b.sgCh = [2, 2]; b.sgSpare = 12;   // (both spent: 1 is live, 2 a fired hull)
if (b.state().equipped !== b.shotgunItem.name) b.toggleEquip(b.shotgunItem);
w.__adv(60);
b.sgReload();
for (let f = 0, k = 0; f < 200 && ONLY !== 'mag'; f++) { w.__adv(1); if (f % EVERY === 0 && f >= F0 && f <= F1) keep(`${TAG}-sg-${String(k++).padStart(2, '0')}`); }
log('rec', JSON.stringify(b.gfRecS()));
log('sg after', b.sgCh.join(','), 'spare', b.sgSpare);
