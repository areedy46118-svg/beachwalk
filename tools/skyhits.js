/* WHAT STOPS THE HOOK IN THE OPEN SKY (2026-11-28, the owner, with a still of the hook and its water burst high over the first
 * castle's court: "IT HITS INVISIBLE STUFF ALL THE TIME … I NEED THESE INVISIBLE THINGS THE PROJECTILES HIT GONE EVERYWHERE").
 * From 5 spots in the court, the hook's own target-finding (`hookThrowS`) at 16 bearings x 5 pitches up (20-80°). Each catch: what
 * answered (its kind, the object and its material), how far, and whether a VISIBLE OPAQUE face is within 0.5 m of the catch point
 * (asked by a three Raycaster over the scene, skipping the castle's own sea/sky materials). Tallied by object/material. Then a
 * still from above the court with every catch drawn: RED = a catch on nothing you can see, GREEN = on a drawn face.
 *   PB_PORT=4302 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/skyhits.js' <out>   (&at=beach for the beach) */
const Q = new URLSearchParams(location.search), AT = Q.get('at') || 'fort';
const ev = async (f) => w.eval(await (await fetch(f + '?' + Date.now())).text());
if (AT === 'fort') { await ev('/tools/fortboot.js'); log('boot', JSON.stringify(await w.__fortBoot())); w.farmFightOff = true; try { b.farmCalm && b.farmCalm(); } catch (e) {} }
else { for (let i = 0; i < 100 && !b.state().started; i++) { try { b.beginGame(); } catch (e) {} await sleep(150); } for (let i = 0; i < 300 && !b.state().introDone; i++) await sleep(100); }
await ev('/tools/burntest.js');
b.settings.devMode = true;
b.addToInventory(b.hookItem); if (b.state().equipped !== b.hookItem.name) b.toggleEquip(b.hookItem);
for (let i = 0; i < 80; i++) { b.frame(1); await sleep(40); }
w.__clockOn(); w.__adv(30);
for (let i = 0; i < 60 && !b.hookThrowS(1); i++) { b.HK.st = 'idle'; w.__adv(2); await sleep(100); } b.HK.st = 'idle';
const C = b.camera, T = b.THREE, S0 = C.position.clone();
const rc = new T.Raycaster(); rc.camera = C;
const vis = (o) => { for (let a = o; a; a = a.parent) { if (!a.visible) return false; if (a === b.scene) return true; } return false; };
const mname = (o, f) => { const m = Array.isArray(o.material) ? o.material[f && f.materialIndex || 0] : o.material; return m ? (m.name || m.type) : '-'; };
const near = (P) => { // a visible opaque face within 0.5 m of P: rays out 14 ways
  for (let k = 0; k < 14; k++) { const d = k < 12 ? new T.Vector3(Math.sin(k / 12 * 6.283), 0, Math.cos(k / 12 * 6.283)) : new T.Vector3(0, k === 12 ? 1 : -1, 0);
    rc.set(P.clone().addScaledVector(d, -0.5), d); rc.far = 1.0;
    for (const h of rc.intersectObjects(b.scene.children, true)) { const o = h.object; if (!o.isMesh || !vis(o) || o.name === 'hitProxy') continue; const m = Array.isArray(o.material) ? o.material[0] : o.material; if (!m || m.visible === false || (m.transparent && m.opacity < 0.5)) continue; if (/^acmat_5[23]$/.test(m.name || '')) continue; return true; } }
  return false; };
const tally = {}, marks = []; let n = 0, ghost = 0;
const spots = AT === 'fort' ? [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]] : [[0, 0], [6, 0], [0, -8]];
for (const [dx, dz] of spots) for (let a = 0; a < 16; a++) for (const el of [20, 35, 50, 65, 80]) {
  C.position.set(S0.x + dx, S0.y, S0.z + dz); b.camBaseY = C.position.y;
  b.look(a / 16 * Math.PI * 2, el * Math.PI / 180); C.updateMatrixWorld(true);
  b.HK.st = 'idle'; b.HK.cd = 0; b.HK.armT = -1;
  if (!b.hookThrowS(1)) continue;
  const to = b.HK.to; b.HK.st = 'idle'; if (b.HK.links) b.HK.links.visible = false;
  n++;
  if (!to || !to.point) continue;
  const o = to.hit && to.hit.object, key = `${to.kind}${to.surface ? '/' + to.surface : ''} ${o ? (o.name || o.type) + '[' + mname(o, to.hit.face) + ']<' + ((o.parent && o.parent.name) || '') : '(no object: grid/index)'}`;
  if (o && !w.__told && !o.name) { w.__told = 1; const m = Array.isArray(o.material) ? o.material[0] : o.material; o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
    const chain = []; for (let a = o; a; a = a.parent) chain.push((a.name || a.type) + (a.visible ? '' : '(hidden)'));
    log('THE MESH:', o.geometry.type, 'verts', o.geometry.attributes.position.count, 'box', bb.min.toArray().map((v) => v.toFixed(1)).join(','), '->', bb.max.toArray().map((v) => v.toFixed(1)).join(','),
      '| mat', m.type, 'name', m.name, 'col', m.color && m.color.getHexString(), 'opacity', m.opacity, 'transparent', m.transparent, 'colorWrite', m.colorWrite, 'visible', m.visible, 'side', m.side, 'map', !!m.map,
      '| layers', o.layers.mask, 'frustumCulled', o.frustumCulled, 'renderOrder', o.renderOrder, '| ud', JSON.stringify(Object.keys(o.userData)), '| chain', chain.join('<'), '| inst', !!o.isInstancedMesh, o.count); }
  const real = near(to.point) && !(AT === 'fort' && o && o.geometry && o.geometry.type === 'PlaneGeometry' && o.parent === b.scene);   // (the beach's own planes inside a castle are not what you see there)
  if (!real) ghost++;
  const e = tally[key] || (tally[key] = { n: 0, ghost: 0, y: [] }); e.n++; if (!real) { e.ghost++; e.y.push(+(to.point.y - S0.y).toFixed(1)); }
  marks.push([to.point.clone(), real]);
}
log(`THROWS ${n}, catches ${marks.length}, on NOTHING you can see ${ghost}`);
// THE WATER BALL, thrown the same ways from the middle spot: where each burst, on what
{ const SB = b.seaBallS(); let bn = 0, bg = 0; const bt = {};
  for (let a = 0; a < 16; a++) for (const el of [20, 40, 60, 80]) {
    C.position.copy(S0); b.camBaseY = S0.y; b.look(a / 16 * Math.PI * 2, el * Math.PI / 180); C.updateMatrixWorld(true);
    SB.cd = 0; SB.lastHit = null; try { b.seaBallFireS(); } catch (e) { log('fire', String(e)); break; }
    for (let i = 0; i < 400 && SB.balls.length; i++) { C.position.copy(S0); w.__adv(1); }
    const L = SB.lastHit; bn++; if (!L || !L.at) { (bt.faded = (bt.faded || 0) + 1); continue; }
    const P = new T.Vector3(...L.at), real = near(P) && !(AT === 'fort' && /^(Mesh|PlaneGeometry)<?$/.test(L.obj || '')); if (!real) bg++;
    const k = `${L.kind}${L.surface ? '/' + L.surface : ''} ${L.obj || ''}`; bt[k] = bt[k] || [0, 0]; bt[k][0]++; if (!real) bt[k][1]++;
    marks.push([P, real]);
  }
  log(`WATER BALLS ${bn}, burst on NOTHING you can see ${bg}`); for (const [k, v] of Object.entries(bt)) log('   ', Array.isArray(v) ? `${v[1]}/${v[0]} ghost ${k}` : `${v} ${k}`); }
for (const [k, e] of Object.entries(tally).sort((a, c) => c[1].ghost - a[1].ghost)) log(`   ${e.ghost}/${e.n} ghost  ${k}${e.ghost ? ' | heights over the eye ' + e.y.slice(0, 8).join(' ') : ''}`);
// the still: from above and behind the spots, every catch a ball
const balls = []; for (const [p, real] of marks) { const m = new T.Mesh(new T.SphereGeometry(0.28, 8, 6), new T.MeshBasicMaterial({ color: real ? 0x33ff66 : 0xff2222, depthTest: false })); m.renderOrder = 999; m.position.copy(p); b.scene.add(m); balls.push(m); }
w.requestAnimationFrame = () => 0;
C.position.set(S0.x + 14, S0.y + 9, S0.z + 14); C.lookAt(S0.x, S0.y + 6, S0.z); C.updateMatrixWorld(true); b.renderer.render(b.scene, C); shot('skyhits_' + AT, 900, 0.9);
log('DONE');
