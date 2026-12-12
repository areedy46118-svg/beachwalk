/* THE TAVERN'S CHAIRS IN YOUR HANDS, AND THE MEN AGAINST THE FURNITURE (2026-12-11, the owner: "make the chairs in the tavern able to be
 * picked up and thrown too. make sure enemies dont clip through chairs or tables they should collide"). In the hall: aimed at the
 * nearest chair, what the hover says; picked up and carried a second (where it is held); thrown at a drinker (its flight, what it
 * hits); another put down. Then every man in the hall woken and walked through the room for 8 s: the deepest any of them gets into a
 * standing table's disc or a chair's footprint.   PB_PORT=4227 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/tavchairs.js' <out> */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
const RB = b.ROOM_BACK.tav; RB.load(); for (let i = 0; i < 400 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
b.clearRoomFlags(); RB.place(); for (let i = 0; i < 120; i++) { b.frame(1); await sleep(20); }
b.settings.devMode = true; b.fallbackLook = true; w.__clockOn();
for (let i = 0; i < 90; i++) w.__adv(1);
const C = b.camera, T = b.THREE, ch = b.tavChairsL, tb = b.tavTablesL;
log('chairs', ch.length, 'tables', tb.length, 'TAVF made', b.TAVF.made, 'bodies', b.TAVF.n);
const v = new T.Vector3();
const feetAt = (c) => c.y0;
// 1. aim at a chair with nobody in it
const c0 = ch.find((c) => !c.dead && !c.seat) || ch[0];
C.position.set(c0.x + 1.3, c0.y0 + 1.7, c0.z); b.camBaseY = C.position.y; b.lookAt(c0.x, c0.y0 + 0.4, c0.z);
for (let i = 0; i < 6; i++) w.__adv(1);
{ const h = b.hoveredS(); log('hover:', h ? (h.label + ' kind ' + h.kind + ' keys ' + Object.keys(h).join(',')) : 'none', 'prompt', (document.getElementById('prompt') || {}).textContent); }
b.grab(c0.prop);
for (let i = 0; i < 40; i++) w.__adv(1);
{ const yaw0 = Math.atan2(-(c0.x - C.position.x), -(c0.z - C.position.z)); b.look(yaw0 + 1.2, -0.12); for (let i = 0; i < 20; i++) w.__adv(1); b.renderer.render(b.scene, b.camera); shot('held', 640, 1.4);
  b.look(yaw0 + 1.2, 0.25); for (let i = 0; i < 20; i++) w.__adv(1); b.renderer.render(b.scene, b.camera); shot('heldUp', 640, 1.4); }
c0.grp.getWorldPosition(v);
log('held: chair at', (v.x - C.position.x).toFixed(2), (v.y - C.position.y).toFixed(2), (v.z - C.position.z).toFixed(2), 'from the eye; carried', c0.carried, 'body', !!c0.jb);
// 2. thrown at a drinker
const ppl = b.tavPeopleS().filter((u) => u && u.st && u.st.alive && u.g);
const tgt = ppl.sort((a, b2) => a.g.position.distanceTo(C.position) - b2.g.position.distanceTo(C.position))[0];
const hp0 = tgt ? tgt.st.hp : 0;
if (tgt) { C.position.set(tgt.g.position.x + 3.2, tgt.g.position.y + 1.7, tgt.g.position.z); b.camBaseY = C.position.y; b.lookAt(tgt.g.position.x, tgt.g.position.y + 1.0, tgt.g.position.z); }
for (let i = 0; i < 6; i++) w.__adv(1);
b.throwHeld();
const tr = [];
for (let f = 0; f < 90; f++) { w.__adv(1); if (c0.dead) { tr.push('f' + f + ' BROKE'); break; } if (f % 6 === 0) { c0.grp.getWorldPosition(v); tr.push(`f${f} ${(v.x - C.position.x).toFixed(1)},${(v.y - (tgt ? tgt.g.position.y : 0)).toFixed(1)},${(v.z - C.position.z).toFixed(1)} v${c0.prop.vel.length().toFixed(1)} th${c0.prop.thrown ? 1 : 0}`); } }
log('throw:', tr.join(' | '));
log('target', tgt ? tgt.kind.name || tgt.kind.id : '-', 'hp', hp0, '->', tgt ? tgt.st.hp : '-', 'awake', tgt ? tgt.st.awake : '-');
// 3. another put down
const c1 = ch.find((c) => !c.dead && !c.seat && c !== c0);
if (c1) { C.position.set(c1.x + 1.3, c1.y0 + 1.7, c1.z); b.camBaseY = C.position.y; b.lookAt(c1.x, c1.y0 + 0.4, c1.z); for (let i = 0; i < 4; i++) w.__adv(1);
  b.grab(c1.prop); for (let i = 0; i < 20; i++) w.__adv(1); b.dropHeld(); const pd = [];
  for (let i = 0; i < 120; i++) { w.__adv(1); if (c1.dead) { pd.push('f' + i + ' BROKE'); break; } if (i % 10 === 0) { c1.grp.getWorldPosition(v); pd.push(`f${i} y${(v.y - 800).toFixed(2)} x${(v.x + 6000).toFixed(2)} z${(v.z - 12000).toFixed(2)} ${c1.jb ? 'jb' : 'nob'} aw${c1.jAwake ? 1 : 0}`); } }
  log('drop:', pd.join(' | '));
  c1.grp.getWorldPosition(v); const up = new T.Vector3(0, 1, 0).applyQuaternion(c1.grp.quaternion);
  log('put down: feet', (v.y - c1.y0).toFixed(2), 'over its y0; up', up.y.toFixed(2), 'dead', c1.dead, 'awake body', c1.jAwake); }
// 4. men against the furniture
C.position.set(-6000 - 2, (tb[0] ? tb[0].top : 800) + 1.2, 12000 - 2); b.camBaseY = C.position.y;
for (const u of ppl) { try { if (!u.st.awake) b.tavDrinkerProvoke ? b.tavDrinkerProvoke(u, null) : (u.st.awake = true); } catch (e) { u.st.awake = true; } }
let worstT = 0, worstC = 0, n = 0;
for (let f = 0; f < 480; f++) { w.__adv(1);
  for (const u of b.tavPeopleS()) { if (!u || !u.st || !u.st.alive || !u.st.awake || u.dead) continue; const p = u.g.position, r = Math.min(0.75, u.kind.body || 0.45);
    for (const t of tb) { if (t.dead || t.tipped || p.y > t.top - 0.12) continue; const pen = t.r + r * 0.5 - Math.hypot(p.x - t.cx, p.z - t.cz); if (f > 30 && pen > worstT) worstT = pen; if (pen > 0.1 && f > 30 && (f % 20 === 0)) log('  f', f, u.kind.name || u.kind.id || '?', 'pen', pen.toFixed(2), 'feet-top', (p.y - t.top).toFixed(2), 'rag', !!u.rag, 'st', u.st.atk, u.st.stun, u.st.recoil, 'jb', !!t.jb, 'tAwake', t.jAwake, 'sit', !!u.seated, 'mode', u.mode || u.st.mode || '-'); }
    for (const c of ch) { if (c.dead || c.carried || c.y0 > p.y + 0.4 || c.y0 < p.y - 0.6) continue; const pen = 0.26 + r * 0.5 - Math.hypot(p.x - c.x, p.z - c.z); if (f > 30 && pen > worstC) worstC = pen; }
    n++; } }
log('men frames', n, 'deepest into a table', worstT.toFixed(3), 'm, into a chair', worstC.toFixed(3), 'm; tables dead', tb.filter((t) => t.dead).length, 'chairs dead', ch.filter((c) => c.dead).length);
log('DONE');
