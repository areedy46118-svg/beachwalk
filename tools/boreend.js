/* WHAT LIGHTS THE BORE'S BLIND END (2026-12-12, the owner: "put this back to how it was with the tunnel" — a pale stepped opening with
 * shafts behind the jars and the ring). Comes in as he does (the keep, then the hall's door); from 4 m short of the ring, looking down
 * the bore: everything the line meets past the jars (ghosts too), and stills with each suspect group hidden in turn.
 *   PB_PORT=4243 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/boreend.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = true; b.fallbackLook = true;
{ const R0 = b.ROOM_BACK.keep; R0.load(); for (let i = 0; i < 1500 && !R0.ready(); i++) { b.frame(1); await sleep(30); }
  b.clearRoomFlags(); R0.place(); for (let i = 0; i < 120; i++) { b.frame(1); await sleep(16); }
  b.startTavern(1); for (let i = 0; i < 600 && !b.scene.getObjectByName('tavOutside'); i++) { b.frame(1); await sleep(16); }
  for (let i = 0; i < 400; i++) { b.frame(1); await sleep(16); } }
const T = b.THREE, C = b.camera, TX = -6000, TY = 800 + 7.52, TZ = 12000;
w.requestAnimationFrame = () => 0;
const eye = new T.Vector3(TX - 12.75, TY + 7.25 + 1.6, TZ - 19.8);
const chain = (o) => { const s = []; for (let a = o, k = 0; a && k < 4; a = a.parent, k++) s.push(a.name || a.type); return s.join(' < '); };
const vis = (o) => { for (let a = o; a; a = a.parent) if (!a.visible) return false; return true; };
for (const [tag, dy, dx] of [['ahead', -0.15, 0], ['ahead-up', 0.15, 0], ['ahead-left', -0.1, -0.25], ['ahead-right', -0.1, 0.25]]) {
  const d = new T.Vector3(dx, dy, -1).normalize(), rc = new T.Raycaster(); rc.set(eye, d); rc.far = 40; const hits = [];
  b.scene.traverse((o) => { if ((o.isMesh || o.isInstancedMesh) && o.geometry) { try { const arr = []; o.updateMatrixWorld(true); T.Mesh.prototype.raycast.call(o, rc, arr); for (const h of arr) { h.object = o; hits.push(h); } } catch (e) {} } });
  hits.sort((a, c) => a.distance - c.distance); const seen = new Set(); const rows = [];
  for (const h of hits) { const o = h.object; if (seen.has(o.uuid)) continue; seen.add(o.uuid); if (seen.size > 10) break;
    const m = Array.isArray(o.material) ? o.material[0] : o.material;
    rows.push(`${h.distance.toFixed(2)} (${(h.point.x - TX).toFixed(2)},${(h.point.y - TY).toFixed(2)},${(h.point.z - TZ).toFixed(2)}) ${chain(o)} ${m && (m.name || m.type)} side ${m && m.side} shown ${vis(o)} ghost ${!!o.userData.bwGhost} ro ${o.renderOrder}`); }
  log(tag + '\n  ' + rows.join('\n  '));
}
const lights = []; b.scene.traverse((o) => { if (o.isLight && o.intensity > 0 && o.position) { const p = o.getWorldPosition(new T.Vector3()); if (Math.abs(p.x - TX) < 60 && Math.abs(p.z - TZ) < 60) lights.push(`${o.type} ${o.name} I ${o.intensity.toFixed(2)} at ${(p.x - TX).toFixed(1)},${(p.y - TY).toFixed(1)},${(p.z - TZ).toFixed(1)}`); } });
log('LIGHTS near\n  ' + lights.join('\n  '));
const snap = (nm) => { C.position.copy(eye); C.lookAt(TX - 12.75, TY + 7.6, TZ - 23.6); C.updateMatrixWorld(true); b.renderer.render(b.scene, C); shot(nm, 900, 1.0); };
snap('end_all');
{ const near = []; b.scene.traverse((o) => { if (!(o.isSprite || o.renderOrder === 11 || o.renderOrder === 12)) return; const p = o.getWorldPosition(new T.Vector3()); if (Math.abs(p.x - TX + 12.75) < 3 && p.z - TZ < -21 && p.z - TZ > -26) near.push(o); });
  const jars = []; b.scene.traverse((o) => { if (o.name === 'bloodJar' || o.name === 'ThinRing') { const p = o.getWorldPosition(new T.Vector3()); if (Math.abs(p.x - TX + 12.75) < 3 && p.z - TZ < -21) jars.push(o.name + ' at ' + (p.x - TX).toFixed(2) + ',' + (p.y - TY).toFixed(3) + ',' + (p.z - TZ).toFixed(2)); } });
  const rc = new T.Raycaster(); rc.set(new T.Vector3(TX - 12.75, TY + 9, TZ - 23.4), new T.Vector3(0, -1, 0)); rc.far = 4; const fh = []; b.scene.traverse((o) => { if (o.isMesh && o.parent && o.parent.name === 'bw_tavern') { const arr = []; T.Mesh.prototype.raycast.call(o, rc, arr); for (const h of arr) fh.push(h.point.y - TY); } });
  log('items', JSON.stringify(jars), '| bore floor under them', JSON.stringify(fh.map((v) => +v.toFixed(3))), '| shine bits', near.length);
  const close = () => { C.position.set(TX - 12.75, TY + 7.25 + 1.6, TZ - 21.2); C.lookAt(TX - 12.75, TY + 7.5, TZ - 23.8); C.updateMatrixWorld(true); b.renderer.render(b.scene, C); };
  close(); shot('end_close', 900, 1.0);
  for (const o of near) o.userData.v0 = o.visible, o.visible = false; close(); shot('end_close_noshine', 900, 1.0); for (const o of near) o.visible = o.userData.v0;
  for (const o of near) { const m = o.material, im = m.map && m.map.image; log('bit', o.type, 'ro', o.renderOrder, 'scale', o.scale.x.toFixed(2), 'op', (+m.opacity).toFixed(2), 'col', m.color && m.color.getHexString(), 'fog', m.fog, 'dt', m.depthTest, 'blend', m.blending, 'map', !!m.map, im ? (im.width + 'x' + im.height + ' ' + (im.constructor && im.constructor.name)) : '-', 'tm', m.toneMapped, 'alphaT', m.alphaTest, 'premul', m.premultipliedAlpha, 'mapfmt', m.map && m.map.format, 'cs', m.map && m.map.colorSpace); }
  const kinds = { glint: (o) => o.isSprite && o.renderOrder !== 12, ghost: (o) => o.isSprite && o.renderOrder === 12, col: (o) => !o.isSprite };
  for (const [k, f] of Object.entries(kinds)) { for (const o of near) if (f(o)) o.userData.v0 = o.visible, o.visible = false; close(); shot('end_close_no_' + k, 700, 1.0); for (const o of near) if (f(o)) o.visible = o.userData.v0; }
  { const sp = near.find((o) => o.isSprite && o.renderOrder !== 12); const cv = sp.material.map.image, g = cv.getContext('2d'); const px = (x, y) => Array.from(g.getImageData(x, y, 1, 1).data).join('/');
    log('glowTex px corner', px(0, 0), 'edge-mid', px(0, 64), 'r48', px(64 + 48, 64), 'centre', px(64, 64), '| same as other sprites', near.filter((o) => o.isSprite).every((o) => o.material.map.image === cv), '| map props', sp.material.map.premultiplyAlpha, sp.material.map.flipY, sp.material.map.minFilter, sp.material.map.magFilter, sp.material.map.generateMipmaps, 'tex version', sp.material.map.version);
    const fresh = makeFresh(); const old = sp.material.map; for (const o of near) if (o.isSprite) o.material.map = fresh, o.material.needsUpdate = true; close(); shot('end_close_freshmap', 700, 1.0); for (const o of near) if (o.isSprite) o.material.map = old, o.material.needsUpdate = true;
    function makeFresh() { const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'), gr = q.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,244,224,0.7)'); gr.addColorStop(0.6, 'rgba(255,236,205,0.18)'); gr.addColorStop(1, 'rgba(255,236,205,0)'); q.fillStyle = gr; q.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); } }
  { const sp = near.find((o) => o.isSprite && o.renderOrder !== 12), m = sp.material;
    log('glint obc', String(m.onBeforeCompile).slice(0, 300).replace(/\s+/g, ' '), '| defines', JSON.stringify(m.defines || null), '| ckey', String(m.customProgramCacheKey).slice(0, 120).replace(/\s+/g, ' '), '| ud', JSON.stringify(Object.keys(m.userData || {})));
    const gl = b.renderer.getContext(); const pr = b.renderer.properties.get(m); const prog = pr && pr.currentProgram;
    if (prog) { const fs = gl.getShaderSource(prog.fragmentShader); const i = fs.indexOf('void main'); log('glint FS main', fs.slice(i, i + 2500).replace(/\s+/g, ' ')); }
    for (const o of near) if (o.isSprite || o.renderOrder === 11) { o.material.userData.f0 = o.material.fog; o.material.fog = false; o.material.needsUpdate = true; }
    close(); shot('end_close_nofog', 700, 1.0);
    for (const o of near) if (o.isSprite || o.renderOrder === 11) { o.material.fog = o.material.userData.f0; o.material.needsUpdate = true; } }
  log('scene fog', b.scene.fog && b.scene.fog.color.getHexString(), b.scene.fog && b.scene.fog.density);
  }
for (const g of ['tavMoon', 'tavKeepOutside', 'tavOutside', 'tavVista']) { const o = b.scene.getObjectByName(g); if (!o) { log('no', g); continue; } const v = o.visible; o.visible = false; snap('end_no_' + g); o.visible = v; }
log('DONE');
