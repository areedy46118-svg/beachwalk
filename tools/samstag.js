/* The samurai's stagger in the game against what the owner saved: his left arm after each layer (the mixer + arm life, the two-hand
 * grip, the smoothing), while he reels from blows. PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/samstag.js' <out> */
for (let i = 0; i < 80 && !b.state().started; i++) { try { b.beginGame(); } catch (e) {} await sleep(250); }
for (let k = 0; k < 200 && !b.state().introDone; k++) { b.frame(3); await sleep(30); }
const RB = b.ROOM_BACK.dojo; RB.load();
for (let i = 0; i < 160 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
RB.place(); for (let i = 0; i < 60; i += 5) { b.frame(5); await sleep(5); }
const u = (b.mutants || []).find((m) => m.kindName === 'samurai');
for (let i = 0; i < 300 && u && !(u.model && u.mixer && !(u.clipsPending > 0) && u.samSwapped); i++) { b.frame(2); await sleep(50); }
const SB = b.samAnimsS(), C = SB && SB.clips.stagger; const V = new (b.camera.quaternion.constructor)();
const Bn = {}; u.model.traverse((o) => { if (o.isBone) Bn[o.name] = o; });
const arm = ['DEF-upper_armL', 'DEF-forearmL', 'DEF-handL'];
const want = (n, t) => { const i = Math.round(t / C.dur * C.n); return V.clone().fromArray(C.q[n], Math.min(C.n, Math.max(0, i)) * 4); };
const ang = (a, q) => 2 * Math.acos(Math.min(1, Math.abs(a.dot(q)))) * 180 / Math.PI;
const rows = { mut: [], two: [], smooth: [], final: [], raw: [] };
window.__samDbg = (stage) => { if (!rows[stage] || !u.cur || u.cur !== u.clips.stagger) return; const t = u.cur.time; rows[stage].push(arm.map((n) => ang(Bn[n].quaternion, want(n, t)))); };
log('stagger is the owner\'s', !!(u.clips.stagger && u.clips.stagger.getClip()._samBaked), '| n', C && C.n);
u.st.awake = true;
window.requestAnimationFrame = () => 0; const real = performance.now.bind(performance), base = real(); let off = 0, creep = 0; performance.now = () => base + off + (creep += 0.01);
const adv = (n = 1) => { for (let i = 0; i < n; i++) { off += 16.7; b.frame(1); } };
const seen = {}; const per = [];
{ const P = new (b.camera.position.constructor)(); u.g.getWorldPosition(P); const m0 = u.mixer.time; adv(30); log('debug: cam to him', P.distanceTo(b.camera.position).toFixed(1), 'm | awake', u.st.awake, '| alive', u.st.alive, '| visible', u.g.visible, '| mixer time', m0.toFixed(2), '->', u.mixer.time.toFixed(2), '| state', JSON.stringify(b.state()).slice(0, 200)); }
for (let k = 0; k < 3; k++) {
  // in his guard first, as in a fight between blows
  const id = u.clips.idle; for (const n in u.clips) if (u.clips[n] !== id) u.clips[n].stop(); id.reset().play(); u.cur = id; u.st.recoil = 0; u.st.atk = -1;
  for (let i = 0; i < 60; i++) { adv(1); if (i % 10 === 0) await sleep(1); }
  const g0 = u.samIK ? u.samIK.g : -1;
  // then the blow lands: the stagger, as a hit plays it
  const a = u.clips.stagger; for (const n in u.clips) if (u.clips[n] !== a) u.clips[n].stop(); a.reset(); a.setEffectiveWeight(1); a.play(); u.cur = a; u.st.recoil = 0.7;
  for (let i = 0; i < 40; i++) { adv(1); if (u.cur !== a) break; const t2 = a.time; const d = arm.map((n) => ang(Bn[n].quaternion, want(n, t2))); per[i] = per[i] || []; per[i].push({ t: t2, d, g: u.samIK ? u.samIK.g : -1, k: u.samIK ? u.samIK.k : -1 }); }
  log('cycle', k, '| guard weight before the blow', g0.toFixed(2));
}
for (let i = 0; i < per.length; i += 3) { const r = per[i] && per[i][0]; if (r) log('  t', r.t.toFixed(2), 's | guard', r.g.toFixed(2), '| left arm off what he saved', r.d.map((x) => x.toFixed(0)).join('/')); }
window.__samDbg = null;
window.__samRaw = false;
for (const s of []) { const R = rows[s]; const mx = arm.map((_, j) => Math.max(0, ...R.map((r) => r[j]))), mean = arm.map((_, j) => R.length ? R.reduce((a, r) => a + r[j], 0) / R.length : 0);
  log('after', s, '| frames in the stagger', R.length, '| left arm off what he saved (upper arm, forearm, hand): mean', mean.map((x) => x.toFixed(1)).join('/'), '| worst', mx.map((x) => x.toFixed(1)).join('/')); }
log('DONE');
