/* WHY IS MYLES RED (2026-12-11, the owner, a still of him at his post with "E Talk to the minotaur", by a wall torch). At the fort's gate
 * 4.5 m from him: his materials, the point lights within 8 m of him (colour, intensity, distance), and stills of him as the game draws
 * him, with those lights off, and with his own glow off.   PB_PORT=4227 PB_WAIT=800 sh tools/probe.sh 'evalFile&f=/tools/mylesred.js' <out> */
w.eval(await (await fetch('/tools/minotaur.js?' + Date.now())).text());
await w.__mnGate(4.5);
w.eval(await (await fetch('/tools/c13shot.js?' + Date.now())).text());
const step = w.__c13Step, M = b.MINO, mu = M.u, T = b.THREE, C = b.camera;
step(30);
const p = mu.g.position;
log('Myles stage', M.stage, 'at', p.x.toFixed(1), p.z.toFixed(1), 'visible', mu.g.visible);
const mats = []; mu.model.traverse((o) => { if (o.isMesh && o.material) for (const m of [].concat(o.material)) if (!mats.includes(m)) mats.push(m); });
for (const m of mats) log(`  mat ${m.name} c${m.color.getHexString()} e${m.emissive.getHexString()}x${m.emissiveIntensity.toFixed(2)} map ${!!m.map} emap ${!!m.emissiveMap} rough ${m.roughness}`);
const L = []; b.scene.traverse((o) => { if (o.isPointLight && o.intensity > 0) { const v = o.getWorldPosition(new T.Vector3()); const d = v.distanceTo(p); if (d < 8) L.push([o, d]); } });
for (const [o, d] of L) log(`  light ${o.name || '?'} #${o.color.getHexString()} i${o.intensity.toFixed(2)} dist ${o.distance} decay ${o.decay} at ${d.toFixed(2)} m, visible ${o.visible}`);
w.requestAnimationFrame = () => 0;
const eye = new T.Vector3(p.x + Math.sin(mu.g.rotation.y) * 3.2, p.y + 1.7, p.z + Math.cos(mu.g.rotation.y) * 3.2);
const snap = (nm) => { C.position.copy(eye); C.lookAt(p.x, p.y + 1.3, p.z); C.updateMatrixWorld(true); b.renderer.render(b.scene, C); shot(nm, 480, 1); };
snap('as_is');
const saved = L.map(([o]) => o.intensity); for (const [o] of L) o.intensity = 0; snap('lights_off'); L.forEach(([o], i) => { o.intensity = saved[i]; });
const se = mats.map((m) => m.emissiveIntensity); mats.forEach((m) => { m.emissiveIntensity = 0; }); snap('glow_off'); mats.forEach((m, i) => { m.emissiveIntensity = se[i]; });
log('DONE');
