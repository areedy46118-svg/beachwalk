/* WHAT STANDS BETWEEN YOU AND THE RING AT THE BACK OF THE TAVERN'S BORE (2026-11-28, the owner, a still down the bore: "remove this
 * texture blocking the ring now"). The tavern set up, the ring and jars waited for, the eye put where the bore starts and at stations
 * down it, looking at the ring: every drawn thing a ray from the eye to the ring passes (name, parent, material, side, opacity, visible,
 * where). A still from the bore's mouth.
 *   PB_PORT=4318 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/borering.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/tavdrink.js?' + Date.now())).text()); log('tav setup', JSON.stringify(await w.__tavSetup()));
b.settings.devMode = true; b.fallbackLook = true;
const T = b.THREE, C = b.camera, TX = -6000, TY = 800 + 7.52, TZ = 12000;
let ring = null; for (let i = 0; i < 200 && !ring; i++) { b.scene.traverse((o) => { if (!ring && o.isMesh && /ring|Ring|diamond|Diamond/.test((o.parent && o.parent.name) + o.name) && Math.abs(o.getWorldPosition(new T.Vector3()).x - TX) < 40) ring = o; }); if (!ring) { b.frame(2); await sleep(50); } }
if (!ring) { log('no ring'); } else {
  const rp = ring.getWorldPosition(new T.Vector3());
  log('ring at (tavern frame)', (rp.x - TX).toFixed(2), (rp.y - TY).toFixed(2), (rp.z - TZ).toFixed(2), ring.name, ring.parent && ring.parent.name);
  const rc = new T.Raycaster();
  for (const z of [-11.8, -14, -17, -20]) {
    const eye = new T.Vector3(TX + -12.65, TY + 7.6 + 1.6, TZ + z), d = rp.clone().sub(eye), L = d.length(); d.normalize();
    rc.set(eye, d); rc.far = L - 0.05;
    const hits = []; b.scene.traverse((o) => { if (o.isMesh && o.geometry && o !== ring) { try { for (const h of rc.intersectObject(o, false)) hits.push(h); } catch (e) {} } });
    hits.sort((a, c) => a.distance - c.distance);
    log(`from z ${z}: ${L.toFixed(2)} m to the ring, ${hits.length} faces between`);
    const seen = new Set();
    for (const h of hits) { const o = h.object, m = Array.isArray(o.material) ? o.material[0] : o.material; const k = o.uuid; if (seen.has(k)) continue; seen.add(k);
      let vis = true; for (let a = o; a; a = a.parent) if (!a.visible) vis = false;
      log(`   ${h.distance.toFixed(2)} m: ${o.name || o.type} < ${(o.parent && (o.parent.name || o.parent.type)) || ''} < ${(o.parent && o.parent.parent && (o.parent.parent.name || o.parent.parent.type)) || ''} | mat ${m && m.name} side ${m && m.side} opacity ${m && m.opacity} transparent ${m && m.transparent} | drawn ${vis} ghost ${!!o.userData.bwGhost} | at (${(h.point.x - TX).toFixed(2)}, ${(h.point.y - TY).toFixed(2)}, ${(h.point.z - TZ).toFixed(2)})`); }
  }
  // and what is BEHIND it: a ray on from the eye through the ring, 6 m on
  { const eye = new T.Vector3(TX - 12.65, TY + 7.6 + 1.6, TZ - 14), d = rp.clone().sub(eye).normalize(); rc.set(rp.clone().addScaledVector(d, 0.05), d); rc.far = 400;
    const hits = []; b.scene.traverse((o) => { if (o.isMesh && o.geometry && o !== ring) { try { for (const h of rc.intersectObject(o, false)) hits.push(h); } catch (e) {} } });
    hits.sort((a, c) => a.distance - c.distance);
    for (const h of hits.slice(0, 6)) { const o = h.object, m = Array.isArray(o.material) ? o.material[0] : o.material; let vis = true; for (let a = o; a; a = a.parent) if (!a.visible) vis = false;
      log(`   behind ${h.distance.toFixed(2)} m: ${o.name || o.type} < ${(o.parent && (o.parent.name || o.parent.type)) || ''} | mat ${m && m.name} type ${m && m.type} side ${m && m.side} depthTest ${m && m.depthTest} order ${o.renderOrder} | drawn ${vis} | at (${(h.point.x - TX).toFixed(2)}, ${(h.point.y - TY).toFixed(2)}, ${(h.point.z - TZ).toFixed(2)})`); } }
  w.requestAnimationFrame = () => 0;
  C.position.set(TX - 12.65, TY + 7.6 + 1.6, TZ - 14); b.lookAt(rp.x, rp.y, rp.z); b.renderer.render(b.scene, C); shot('bore', 900, 1.8);
  C.position.set(TX - 12.65, TY + 7.6 + 1.6, TZ - 20.5); b.lookAt(rp.x, rp.y, rp.z); b.renderer.render(b.scene, C); shot('bore2', 900, 1.0);
}
log('DONE');
