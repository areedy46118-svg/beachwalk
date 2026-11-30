/* The samurai's cuts, each played alone: the katana tip's height off his hips through the strike (from the wind-up's end through the
 * hit to a little after), to tell which of them swings UP (the owner, 2026-11-30: "take out rising cut … from the game").
 *   PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/samcuts.js' <out> */
for (let i = 0; i < 80 && !b.state().started; i++) { try { b.beginGame(); } catch (e) {} await sleep(250); }
for (let k = 0; k < 200 && !b.state().introDone; k++) { b.frame(3); await sleep(30); }
const RB = b.ROOM_BACK.dojo; RB.load();
for (let i = 0; i < 160 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
RB.place(); for (let i = 0; i < 60; i += 5) { b.frame(5); await sleep(5); }
const u = (b.mutants || []).find((m) => m.kindName === 'samurai');
for (let i = 0; i < 300 && u && !(u.model && u.mixer && !(u.clipsPending > 0)); i++) { b.frame(2); await sleep(50); }
const B = {}; u.model.traverse((o) => { if (o.isBone) B[o.name] = o; });
const V = () => new (b.camera.position.constructor)();
const atk = Object.assign({}, b.MUT_ATTACKS || {}), use = u.kind.use || {};
for (const nm of Object.keys(use)) {
  const A = (u.atk && u.atk[nm]) || atk[nm]; const clip = (A && A.clip) || nm; const a = u.clips[clip] || u.clips[nm]; if (!a) { log(nm, 'no clip'); continue; }
  const dur = a.getClip().duration, hit = A && A.hit ? A.hit : 0.5, row = [];
  for (const df of [-0.25, -0.15, -0.08, 0, 0.06, 0.12]) {
    const f = Math.min(1, Math.max(0, hit + df));
    u.mixer.stopAllAction(); a.reset().play(); a.time = dur * f; u.mixer.update(0); u.model.updateMatrixWorld(true); b.pinSamuraiSwordS && b.pinSamuraiSwordS();
    const tip = B['DEF-katana_tip'] ? B['DEF-katana_tip'].getWorldPosition(V()) : V(), hip = B['DEF-spine'].getWorldPosition(V());
    const inv = u.g.matrixWorld.clone().invert(), lp = tip.clone().applyMatrix4(inv), lh = hip.clone().applyMatrix4(inv);
    row.push((df >= 0 ? '+' : '') + df.toFixed(2) + ':' + (lp.y - lh.y).toFixed(2) + '/' + lp.x.toFixed(2));
  }
  log(nm, '(weight ' + use[nm] + ', clip ' + a.getClip().name + ') tip height off his hips / sideways, around the hit:', row.join('  '));
}
log('DONE');
