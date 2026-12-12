/* every glass-like mesh in Elvédor's house and the cellar, and whether it breaks (2026-12-11). PB_PORT=4227 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/elvglass.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = true; b.fallbackLook = true;
const C = b.camera, X = 37.37, Y = 4.19 + 1.7, Z = -712.34;
for (let z = -560; z >= -700; z -= 8) { b.tp(9.4, 1.7, z); for (let i = 0; i < 8; i++) { b.frame(1); await sleep(8); } }
const walkTo = async (x, z) => { for (let i = 0; i < 900; i++) { const dx = x - C.position.x, dz = z - C.position.z, d = Math.hypot(dx, dz); if (d < 0.05) break; const st = Math.min(0.06, d); C.position.x += dx / d * st; C.position.z += dz / d * st; b.frame(1); if (i % 20 === 0) await sleep(1); } };
C.position.set(9.4, 1.7, -702); b.camBaseY = 1.7; for (let i = 0; i < 30; i++) b.frame(1);
for (const [x, z] of [[12.2, -702.6], [14.2, -703.4], [15.7, -704.3], [17.2, -705.5], [18.8, -706.8], [20.4, -707.9], [22.0, -708.9], [23.8, -709.8], [27.0, -711.05], [29.6, -711.05], [32.0, -711.05], [34.5, -711.6], [X, Z]]) await walkTo(x, z);
for (let i = 0; i < 900 && !(b.HP && b.HP.tv); i++) { b.frame(1); await sleep(10); }
const P = b.elvPanesS ? b.elvPanesS() : []; log('panes that break', P.length);
const T3 = b.THREE, seen = new Map();
b.scene.traverse((o) => {
  if (!o.isMesh || !o.material) return; const m = Array.isArray(o.material) ? o.material[0] : o.material;
  if (!/glass|window|pane|vitr|win/i.test((m.name || '') + ' ' + (o.name || '')) && !(m.transparent && m.opacity < 0.7 && m.opacity > 0.05)) return;
  const bx = new T3.Box3().setFromObject(o), c = bx.getCenter(new T3.Vector3()), s = bx.getSize(new T3.Vector3());
  if (Math.hypot(c.x - 37, c.z + 712) > 40) return;
  const k = (m.name || '?') + '|' + (o.name || '?');
  const brk = P.some((p) => p.m === o);
  const L = seen.get(k) || []; L.push(`(${c.x.toFixed(1)},${c.y.toFixed(1)},${c.z.toFixed(1)} ${s.x.toFixed(2)}x${s.y.toFixed(2)}x${s.z.toFixed(2)}${brk ? ' BREAKS' : ''})`); seen.set(k, L);
});
for (const [k, L] of seen) log(k, L.length, L.slice(0, 8).join(' '));
log('DONE');
