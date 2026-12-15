/* HOW THE FARMERS HOLD THEIR TOOLS OUTSIDE A SWING, CLIP BY CLIP (2026-11-27, the owner: "he hold the axe sideways … also fix this
 * sideways thing with the other farmers ive seen them do this too"). Every armed man, every frame, out of a swing: the clip he is in
 * (the heaviest action), the haft's elevation (° above level: a man holds an axe or sword up, not across) and how far it lies ACROSS
 * him (|haft · his right|). SIDEWAYS = within 35° of level and more across him than not. Per clip: frames, median elevation, % sideways.
 *   &where=gate — the two at the pavilion's gate, walked up to until they ask (the talk), 20 s
 *   &where=fort — the castle's street, calm 20 s then the fight 40 s (devMode)
 *   PB_PORT=4243 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/farmhold.js&where=gate' <out> */
const Q = new URLSearchParams(location.search), WH = Q.get('where') || 'gate', TAG = Q.get('tag') || 'x';
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
const V3 = b.camera.position.constructor, Qt = b.camera.quaternion.constructor, C = b.camera;
const R = {}, FT = { n: 0, sum: 0, far: 0 };
if (Q.get('fistoff')) w.__fistOff = true;   // (2026-12-13: the fingers as the clips left them, for the before)
// how far the middle fingertip sits from the handle's line (`fistApply`'s measure), every armed man out of a swing
const tipRead = (u) => {
  const F = u.fist; if (!F || !u.farmTool) return;
  const f = F.fingers.find((x) => x.bones[0] && /Middle/.test(x.bones[0].name)); if (!f) return;
  u.farmTool.updateWorldMatrix(true, false);
  const aw = F.ax.clone().transformDirection(u.farmTool.matrixWorld), c = F.ctr.clone().applyMatrix4(u.farmTool.matrixWorld);
  const L = f.tipB || f.bones[f.bones.length - 1]; const t = L.getWorldPosition(new V3()).sub(c), d = t.addScaledVector(aw, -t.dot(aw)).length();
  FT.n++; FT.sum += d; if (d > F.hR + 0.03) FT.far++;
};
const clipOf = (u) => { let best = null, bw = 0; for (const a of u.mixer._actions) { const wt = a.getEffectiveWeight(); if (wt > bw) { bw = wt; best = a.getClip().name; } } return best || '-'; };
const read = (u, phase) => {
  if (!u.farmTool || !u.st.alive || u.rag || !u.g.visible || u.st.atk >= 0) return;
  u.farmTool.updateWorldMatrix(true, false);
  const q = u.farmTool.getWorldQuaternion(new Qt()), ax = new V3(0, 1, 0).applyQuaternion(q);
  const yaw = u.g.rotation.y + ((u.model && u.model.rotation.y) || 0), right = new V3(-Math.cos(yaw), 0, Math.sin(yaw));
  const el = Math.asin(Math.max(-1, Math.min(1, ax.y))) * 57.3, across = Math.abs(ax.dot(right));
  const k = phase + ' ' + (u.kindName || '').replace(/\d+$/, '') + ' ' + clipOf(u), r = R[k] || (R[k] = { n: 0, side: 0, el: [] });
  r.n++; r.el.push(el); if (Math.abs(el) < 35 && across > 0.6) r.side++;
  tipRead(u);
};
const report = () => { if (FT.n) log(TAG, 'FIST middle fingertip to handle line, mean', (FT.sum / FT.n * 100).toFixed(1), 'cm over', FT.n, 'frames; more than 3 cm off the handle', (100 * FT.far / FT.n).toFixed(0) + '%'); for (const k of Object.keys(R).sort()) { const r = R[k]; if (r.n < 20) continue; const e = r.el.slice().sort((x, y) => x - y);
  log(TAG, 'HOLD', k.padEnd(34), 'frames', String(r.n).padStart(5), '| haft elevation median', e[e.length >> 1].toFixed(0) + '°', '| SIDEWAYS', (100 * r.side / r.n).toFixed(0) + '%'); } };
if (WH === 'gate') {
  for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
  for (let i = 0; i < 300 && !b.state().started; i++) { b.frame(1); await sleep(30); }
  b.settings.devMode = true; for (let i = 0; i < 300 && !b.state().introDone; i++) { try { b.skipTakes && b.skipTakes(); } catch (e) {} b.introDone = true; b.frame(2); await sleep(20); }
  w.__clockOn();
  const G = b.GATE_FARMS; let z = -440; C.position.set(8.0, 1.7, z); b.camBaseY = 1.7;
  for (let i = 0; i < 600 && !(G.units.length === 2 && G.units.every((u) => u.model && u.clips)); i++) { C.position.set(8.0, 1.7, z); b.look(Math.PI, 0); w.__adv(1); if (i % 20 === 0) await sleep(30); }
  for (let f = 0; f < 60 * 12; f++) { z = Math.max(-476.5, z - 4 / 60); C.position.set(8.0, 1.7, z); b.look(Math.PI, -0.05); w.__adv(1); for (const u of G.units) read(u, b.state().dialogOpen ? 'talk' : 'pace'); }
  for (let f = 0; f < 60 * 20; f++) { C.position.set(8.0, 1.7, z); b.look(Math.PI, -0.05); w.__adv(1); for (const u of G.units) read(u, b.state().dialogOpen ? 'talk' : 'pace'); }
  const u0 = G.units[0]; if (u0) { C.position.set(u0.g.position.x - 2.2, 1.6, u0.g.position.z - 0.6); b.lookAt(u0.g.position.x, 1.35, u0.g.position.z); w.__adv(1); C.updateMatrixWorld(true); b.renderer.render(b.scene, C); shot(TAG + '_gate', 640, 1.2); }
} else {
  await w.eval(await (await fetch('/tools/fortboot.js?' + Date.now())).text()); log('boot', JSON.stringify(await w.__fortBoot())); w.__clockOn();
  const units = () => b.farmUnitsS();
  for (let i = 0; i < 400 && !(units().filter((x) => x.model).length >= 18); i++) { w.__adv(2); await sleep(30); }
  b.settings.devMode = true;
  for (let f = 0; f < 60 * 20; f++) { w.__adv(1); for (const u of units()) read(u, u.st.awake ? 'fight' : 'calm'); if (f % 600 === 0) await sleep(1); }
  for (const u of units()) if (u.farm && u.farm.out) u.st.awake = true;
  for (let f = 0; f < 60 * 40; f++) { w.__adv(1); b.heal(); for (const u of units()) read(u, u.st.awake ? 'fight' : 'calm'); if (f % 600 === 0) await sleep(1); }
}
report();
