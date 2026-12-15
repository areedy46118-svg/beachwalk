/* What the cellar's materials ask of the GPU (2026-12-14, the cellar's lag): every visible material by type, with transmission,
 * clearcoat, sheen, iridescence, anisotropy, transparency; the lights in the scene; and the render with each costly kind turned off.
 *   PB_PORT=4266 PB_WAIT=400 sh tools/probe.sh 'evalFile&f=/tools/celmats.js' <out> */
const C = b.camera;
for (let i = 0; i < 100 && !b.state().started; i++) { try { b.beginGame(); } catch (e) {} await sleep(150); }
for (let i = 0; i < 300 && !b.state().introDone; i++) await sleep(100);
b.settings.devMode = false; C.position.set(10, 1.7, -690); b.camBaseY = 1.7; await sleep(6000);
b.placeInCellar(); await sleep(4000);
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text()); w.__clockOn(); w.__adv(5);
const seen = new Map(), lights = [];
b.scene.traverse((o) => { if (o.isLight && o.visible) lights.push(o.type + (o.intensity ? ' ' + o.intensity.toFixed(1) : '') + (o.castShadow ? ' SHADOW' : ''));
  if (!o.isMesh || !o.material) return; for (let q = o; q; q = q.parent) if (!q.visible) return;
  for (const m of (Array.isArray(o.material) ? o.material : [o.material])) { const e = seen.get(m) || { m, n: 0, names: new Set() }; e.n++; let t = o; while (t.parent && t.parent !== b.scene) t = t.parent; e.names.add(t.name || t.type); seen.set(m, e); } });
const cost = []; for (const { m, n, names } of seen.values()) { const f = [];
  if (m.transmission > 0) f.push('TRANSMISSION ' + m.transmission); if (m.clearcoat > 0) f.push('clearcoat'); if (m.sheen > 0) f.push('sheen'); if (m.iridescence > 0) f.push('irid'); if (m.anisotropy > 0) f.push('aniso'); if (m.thickness > 0) f.push('thick'); if (m.transparent) f.push('T'); if (m.envMap) f.push('env');
  if (m.isMeshPhysicalMaterial || f.length > 1) cost.push(m.type + ' ' + (m.name || '?') + ' ×' + n + ' [' + f.join(',') + '] in ' + [...names].slice(0, 3).join('/')); }
log('lights:', lights.length, lights.join(' | '));
log('physical / costly materials:', cost.length, '\n  ' + cost.slice(0, 40).join('\n  '));
const gl = b.renderer.getContext(), px = new Uint8Array(4);
const rms = () => { const a = []; for (let i = 0; i < 40; i++) { b.look(i * 0.157, -0.08); const t = performance.now(); w.__adv(1); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); a.push(performance.now() - t); } a.sort((x, y) => x - y); return a[20].toFixed(1); };
log('frame median now', rms());
const tr = [...seen.keys()].filter((m) => m.transmission > 0); tr.forEach((m) => { m.userData._tr = m.transmission; m.transmission = 0; m.needsUpdate = true; }); w.__adv(3);
log('with transmission off on', tr.length, 'materials:', rms());
const ph = [...seen.keys()].filter((m) => m.isMeshPhysicalMaterial); const sw = new Map(); b.scene.traverse((o) => { if (o.isMesh && ph.includes(o.material)) { sw.set(o, o.material); const s = new b.THREE.MeshStandardMaterial(); b.THREE.MeshStandardMaterial.prototype.copy.call(s, o.material); o.material = s; } }); w.__adv(3);
log('with every physical as standard (', sw.size, 'meshes):', rms());
{ const R = b.renderer, orig = R.render.bind(R); let rn = 0; const a1 = [], a2 = [];
  R.render = () => { rn++; }; for (let i = 0; i < 60; i++) { const t = performance.now(); w.__adv(1); a1.push(performance.now() - t); } R.render = orig;
  for (let i = 0; i < 60; i++) { b.look(i * 0.1, -0.08); w.__adv(0); const t = performance.now(); R.render(b.scene, b.camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); a2.push(performance.now() - t); }
  a1.sort((x, y) => x - y); a2.sort((x, y) => x - y);
  log('a frame WITHOUT drawing (update, Jolt, everything):', a1[30].toFixed(1), 'ms (renders a frame', (rn / 60).toFixed(1) + ') | one render of the scene alone:', a2[30].toFixed(1), 'ms');
  let jb = '?'; try { jb = b.JPH.ps.GetNumBodies() + ' active ' + b.JPH.ps.GetNumActiveBodies(b.JPH.J.EBodyType_RigidBody); } catch (e) {} log('jolt bodies', jb, '| spans', b.lag(4).slice(0, 10).map((s2) => s2[2] + ' ' + s2[1]).join(' | ')); }
{ const R = b.renderer, orig = R.render.bind(R), rows = {};
  R.render = (sc, cam) => { const rt = R.getRenderTarget(); const k = (sc.name || sc.type) + '/' + (sc === b.scene ? 'MAIN' : 'other') + ' cam ' + (cam.name || cam.type) + ' -> ' + (rt ? 'RT ' + rt.width + 'x' + rt.height : 'canvas') + ' children ' + sc.children.length;
    const t = performance.now(); orig(sc, cam); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const d = performance.now() - t; const e = rows[k] || (rows[k] = [0, 0, R.info.render.calls]); e[0]++; e[1] += d; e[2] = R.info.render.calls; };
  for (let i = 0; i < 30; i++) { b.look(i * 0.2, -0.08); w.__adv(1); } R.render = orig;
  log('renders in a frame (30 frames):\n  ' + Object.entries(rows).map(([k, v]) => k + ': ' + v[0] + ' calls, ' + (v[1] / v[0]).toFixed(2) + ' ms each, draw calls ' + v[2]).join('\n  ')); }
log('renderer: shadowMap', b.renderer.shadowMap.enabled, '| pixel ratio', b.renderer.getPixelRatio(), '| programs', b.renderer.info.programs.length);
log('DONE');
