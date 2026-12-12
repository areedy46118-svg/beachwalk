/* THE SHED'S HANGING LANTERN, LOOKED AT (2026-12-07, the owner, under it: "fix this light"): stills from under it and beside it,
 * at night, the far cull and the loop held.   PB_PORT=4241 PB_WAIT=500 PB_Q='&f=/tools/shedlamp.js' sh tools/probe.sh evalFile <out> */
b.settings.devMode = true;
for (let i = 0; i < 300 && !b.state().started; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) { b.introDone = true; b.frame(2); await sleep(20); }
const C = b.camera, T = b.THREE;
const G = b.scene.getObjectByName('pier.lglass') || b.scene.getObjectByName('pier.flame');
log('lantern glass mesh', G && G.name);
// the shed's lamp is the lowest of the three, inside: find it from the glass geometry's three clusters
let lamp = null;
{ const P = G.geometry.attributes.position, pts = []; for (let i = 0; i < P.count; i++) pts.push([P.getX(i), P.getY(i), P.getZ(i)]);
  const cs = []; for (const p of pts) { let c = cs.find((q) => Math.hypot(q.x - p[0], q.z - p[2]) < 0.5); if (!c) { c = { x: p[0], z: p[2], y0: 1e9, y1: -1e9, n: 0, sx: 0, sz: 0 }; cs.push(c); } c.n++; c.sx += p[0]; c.sz += p[2]; c.y0 = Math.min(c.y0, p[1]); c.y1 = Math.max(c.y1, p[1]); }
  for (const c of cs) { c.x = c.sx / c.n; c.z = c.sz / c.n; log('lantern at', c.x.toFixed(2), ((c.y0 + c.y1) / 2).toFixed(2), c.z.toFixed(2)); }
  const wh = new URLSearchParams(location.search).get('which') || 'inside'; lamp = (wh === 'post' ? cs.find((c) => c.x < 0) : wh === 'door' ? cs.find((c) => c.x > 6 && c.x < 7) : cs.find((c) => c.x > 7 && c.x < 10.5)) || cs[0]; }
const L = new T.Vector3(lamp.x, (lamp.y0 + lamp.y1) / 2, lamp.z);
C.position.set(L.x + 0.6, L.y - 1.0, L.z + 0.5); b.camBaseY = C.position.y; for (let i = 0; i < 90; i++) { b.frame(1); await sleep(10); }
w.requestAnimationFrame = () => 0;
b.scene.traverse((o) => { if (/^pier/.test(o.name) && o.isMesh) o.visible = true; });
for (const [nm, dx, dy, dz, ly] of [['under', 0.5, -1.05, 0.45, 0], ['below_close', 0.25, -0.55, 0.2, 0], ['side', 0.9, -0.3, 0.6, 0], ['room', 1.8, -1.0, 1.4, 0.1]]) {
  C.position.set(L.x + dx, L.y + dy, L.z + dz); C.lookAt(L.x, L.y + ly, L.z); C.updateMatrixWorld(true);
  b.renderer.render(b.scene, C); shot('lamp_' + nm, 640, 1.2);
}
log('DONE');
