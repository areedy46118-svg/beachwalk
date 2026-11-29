/* "THE FARMERS WITH THE SWORD SOMETIMES HOLD THEM UPSIDE DOWN AND THERE SWING DONT CONNECT WITH THE PLAYER" (2026-11-29). The three at
 * the pavilion's gate (the axe man, the woman in mail with a sword, the elder), provoked, you standing in the sand in front of the gate,
 * healed each frame, 25 s on the game's clock. Per man: blows started, blows that LANDED (`__mutHitLog`'s `hit`), and on every frame of a
 * blow whether the blade points out past his fist along his forearm (right way up) or back past it (upside down).
 *   PB_PORT=4871 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/swordfarm.js' <out> */
const Q = new URLSearchParams(location.search);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = false; b.fallbackLook = true;
const C = b.camera, T = b.THREE, V = (o) => o.getWorldPosition(new T.Vector3());
b.tp(7, 1.7, -455); for (let i = 0; i < 300; i++) { b.frame(1); await sleep(12); }
const G = b.GATE_FARMS; for (let i = 0; i < 300 && !((G.units || []).length === 3 && G.units.every((u) => u.model && u.farmTool)); i++) { b.frame(1); await sleep(16); }
const SX = 6.5, SZ = -471;
C.position.set(SX, 1.7, SZ); b.camBaseY = 1.7; for (let i = 0; i < 20; i++) { b.frame(1); await sleep(10); }
try { b.gateFarmProvokeS(true); } catch (e) { log('provoke', e.message); }
for (let i = 0; i < 20; i++) { b.frame(1); await sleep(10); } try { if (b.endDialogS) b.endDialogS(); } catch (e) {}
w.__clockOn(); w.__mutHitLog = [];
const R = {}; for (const u of G.units) R[u.kindName] = { u, starts: 0, upside: 0, fr: 0, was: false, names: {}, hand: u.model.getObjectByName('mixamorigRightHand_' + u.kind.file), fore: u.model.getObjectByName('mixamorigRightForeArm_' + u.kind.file) };
let lost = 0;
for (let i = 0; i < 60 * 25; i++) {
  C.position.x = SX; C.position.z = SZ; const near = G.units.filter((u) => u.st.alive).sort((a, c) => a.g.position.distanceTo(C.position) - c.g.position.distanceTo(C.position))[0];
  if (near) b.lookAt(near.g.position.x, 1.2, near.g.position.z);
  b.setHp(4); w.__adv(1); if (b.hpS() < 4) lost += 4 - b.hpS();
  for (const k in R) { const r = R[k], u = r.u; if (!u.st.alive) continue;
    const inAtk = u.st.atk >= 0 && !!u.st.swing; if (inAtk && !r.was) { r.starts++; r.names[u.st.swing] = (r.names[u.st.swing] || 0) + 1; } r.was = inAtk;
    if (inAtk && r.hand && r.fore && u.bones && u.bones.tip) { const h = V(r.hand), fa = h.clone().sub(V(r.fore)).normalize(), bl = V(u.bones.tip).sub(h).normalize(); r.fr++; if (bl.dot(fa) < -0.25) r.upside++; } }
}
const hits = {}; for (const e of w.__mutHitLog) if (e.hit) hits[e.k] = (hits[e.k] || 0) + 1;
for (const k in R) { const r = R[k], K = r.u.kind; log(`${k} (${K.file}, ${K.tool}, ${K.wkey}, farm voice ${!!(K.voice && K.voice.farm)}): blows ${r.starts}, LANDED ${hits[k] || 0} | blade back past the fist (a cant by design: the axe man reads ~50 % too) ${r.upside} of ${r.fr} blow frames (${r.fr ? (100 * r.upside / r.fr).toFixed(0) : 0} %) | ${JSON.stringify(r.names)}`); }
log(`hp taken in all ${lost}`);
log('DONE');
