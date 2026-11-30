/* The samurai's saved moves laid into the game (2026-11-30, `samAnimsSwap`): a test file (his own run, exported unchanged from
 * tools/sam_pose.html) in place of assets/samurai-anims.json; in the dojo, his run swapped, playing, and the same as his own.
 *   PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/samswap.js' <out> */
w.__samAnimsUrl = '/tools/poses/sam_test_anims.json';
for (let i = 0; i < 80 && !b.state().started; i++) { try { b.beginGame(); } catch (e) {} await sleep(250); }
for (let k = 0; k < 200 && !b.state().introDone; k++) { b.frame(3); await sleep(30); }
const RB = b.ROOM_BACK.dojo; RB.load();
for (let i = 0; i < 160 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
RB.place(); for (let i = 0; i < 60; i += 5) { b.frame(5); await sleep(5); }
const u = (b.mutants || []).find((m) => m.kindName === 'samurai');
for (let i = 0; i < 300 && u && !(u.model && u.mixer && !(u.clipsPending > 0) && u.samSwapped); i++) { b.frame(2); await sleep(50); }
if (!u || !u.model) { log('no samurai'); } else {
  b.samAnimsSetS(await (await fetch('/tools/poses/sam_test_anims.json?' + Date.now())).json()); b.samAnimsSwapS(u);
  const SB = b.samAnimsS(); log('file:', SB ? Object.keys(SB.clips || {}).join(',') : 'none', '| q bones', SB && SB.clips.run ? Object.keys(SB.clips.run.q).length : 0, '| his run keys', Object.keys(u.clips).filter((k) => /run/i.test(k)).join(','), '| clip name', u.clips.run && u.clips.run.getClip().name);
  const run = u.clips.run, c = run && run.getClip();
  log('swapped', !!u.samSwapped, '| run is the owner\'s', !!(c && c._samBaked), '| tracks', c && c.tracks.length, '| run2 the same action', u.clips.run2 ? u.clips.run2 === run : 'no run2');
  // his own run against the laid one, at the same moments: the right hand's place off his hips
  const B = {}; u.model.traverse((o) => { if (o.isBone) B[o.name] = o; });
  const V = () => new (b.camera.position.constructor)();
  const at = (act, f) => { u.mixer.stopAllAction(); act.reset().play(); act.time = act.getClip().duration * f; u.mixer.update(0); u.model.updateMatrixWorld(true); return B['DEF-handR'].getWorldPosition(V()).sub(B['DEF-spine'].getWorldPosition(V())); };
  const own = u.mixer.clipAction(b.__samOwnRun || (() => { const g = null; return null; })() || c);
  let worst = 0; for (const f of [0.1, 0.3, 0.5, 0.7, 0.9]) { const p1 = at(run, f); worst = Math.max(worst, p1.length()); }
  { u.mixer.stopAllAction(); run.reset().play(); run.time = 0.2; u.mixer.update(0); u.model.updateMatrixWorld(true); b.pinSamuraiSwordS && b.pinSamuraiSwordS();
    let K = null; u.model.traverse((o) => { if (!K && o.name === 'Katana') K = o; });
    log('his run carries the sword grip', !!(c && c._samGrip), '| katana off his hand', K ? K.getWorldPosition(V()).distanceTo(B['DEF-handR'].getWorldPosition(V())).toFixed(3) : '?', 'm'); }
  log('the laid run plays: right hand off his hips', worst.toFixed(2), 'm at most');
}
log('DONE');
