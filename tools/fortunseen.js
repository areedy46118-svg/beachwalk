/* WHAT OF CASTLE XIII, ITS GARGOYLES AND THE LIGHTHOUSE ISLAND SHOWS FROM INSIDE THE FIRST CASTLE (2026-11-29, Windows frames: from the
 * street ~200 of 475 draw calls are theirs). Along the street from the gate to the back door, 8 ways round at each of 6 spots: the
 * frame drawn as it is, then with each hidden; how many pixels change (out of the frame's). A group that changes nothing from anywhere
 * in the street can be left undrawn there.   PB_PORT=4995 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/fortunseen.js' <out> */
const ev = async (f) => w.eval(await (await fetch(f + '?' + Date.now())).text());
await ev('/tools/burntest.js'); await ev('/tools/fortboot.js'); log('boot', JSON.stringify(await w.__fortBoot()));
b.settings.devMode = true; w.__clockOn(); w.farmFightOff = true;
for (let i = 0; i < 120; i++) w.__adv(1);
const C = b.camera, gl = b.renderer.getContext(), cv = b.renderer.domElement;
const named = (n) => { let g = null; for (const o of b.scene.children) if (o.name === n) g = o; return g; };
const groups = { castle13: named('castle13'), isle: named('isle'), gargoyles: { set visible(v) { for (const u of b.GARG.units) u.g.visible = v && u._gv; }, get visible() { return true; } } };
for (const u of b.GARG.units) u._gv = u.g.visible;
log('groups found: ' + Object.entries(groups).map(([k, g]) => k + ' ' + !!g).join(', '));
const read = () => { const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; };
const diff = (a, c) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - c[i]) + Math.abs(a[i + 1] - c[i + 1]) + Math.abs(a[i + 2] - c[i + 2]) > 12) n++; return n; };
w.requestAnimationFrame = () => 0;
const D = b.dkSlotS ? null : null;
const start = C.position.clone(), path = b.fortPathS ? b.fortPathS() : null;
const spots = []; for (let k = 0; k < 6; k++) spots.push([start.x + (k - 1) * 1.5, start.z - k * 6]);
const tot = { castle13: 0, isle: 0, gargoyles: 0 }, worst = { castle13: 0, isle: 0, gargoyles: 0 }; let frames = 0, pix = 0;
for (const [x, z] of spots) for (let a = 0; a < 8; a++) {
  C.position.set(x, start.y, z); b.look(a / 8 * Math.PI * 2, 0.05); C.updateMatrixWorld(true);
  b.renderer.render(b.scene, C); const base = read(); frames++; pix = base.length / 4;
  for (const k in groups) { const g = groups[k]; if (!g) continue; const was = g.visible; g.visible = false; b.renderer.render(b.scene, C); const n = diff(base, read()); g.visible = was; tot[k] += n; worst[k] = Math.max(worst[k], n); }
}
for (const k in tot) log(`${k}: pixels changed by hiding it, worst view ${worst[k]} of ${pix} (${(100 * worst[k] / pix).toFixed(2)} %), all ${frames} views ${tot[k]}`);
log('DONE');
