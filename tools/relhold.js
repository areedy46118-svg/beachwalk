/* THE .44'S HOLD WHILE IT TAKES THE LOADER, TRIED SEVERAL WAYS IN ONE RUN (2026-12-10). `&v=` is a JSON list of
 * [pitch, lift, yaw, roll, push, side] (the reload's own keys, `MAG_REL_KEYS[5..6]`); each is put in, the gun reloaded,
 * and the frames `&fr=` (default 90,97,112 of the reload) kept as v<n>-<frame>. The yaw's sign is the ARM's: + turns the
 * muzzle LEFT. PB_PORT=4227 sh tools/probe.sh 'evalFile&f=/tools/relhold.js&v=[[0.1,0.13,1,-0.6,0.09,-0.6]]' <out> */
for (let i = 0; i < 100 && !b.state().started; i++) { try { b.beginGame(); } catch (e) {} await sleep(150); }
for (let i = 0; i < 300 && !b.state().introDone; i++) await sleep(100);
await sleep(3000);
b.settings.devMode = true;
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text()); w.__clockOn();
const C = b.camera; C.position.set(9, 1.7, -60); b.camBaseY = 1.7; b.look(Math.PI * 0.08, -0.12); w.__adv(30);
const keep = (name) => { const src = b.renderer.domElement, c = w.document.createElement('canvas'); c.width = 560; c.height = Math.round(560 * src.height / src.width); const g = c.getContext('2d'); g.filter = 'brightness(1.5)'; g.drawImage(src, 0, 0, c.width, c.height); const d = c.toDataURL('image/jpeg', 0.85).split(',')[1], n = Math.ceil(d.length / 8000); for (let i = 0; i < n; i++) console.log('[PBIMG]', name, i + '/' + n, d.slice(i * 8000, (i + 1) * 8000)); };
b.addToInventory(b.magnumItem);
if (b.state().equipped !== b.magnumItem.name) b.toggleEquip(b.magnumItem);
w.__adv(60);
const K = b.MAG_REL_KEYS;
const Q = new URLSearchParams(location.search), V = JSON.parse(Q.get('v')), FR = (Q.get('fr') || '90,97,112').split(',').map(Number);
let n = 0;
for (const v of V) {
  K[5][1] = v.slice(); K[6][1] = v.slice();
  b.magAmmo = 0; b.magSpare = 12; w.__adv(20);
  b.magReload();
  for (let f = 0; f < 170; f++) { w.__adv(1); if (FR.includes(f)) keep(`v${n}-${f}`); }
  n++;
}
