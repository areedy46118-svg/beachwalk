/* The samurai's saved moves as the game loads them (assets/samurai-anims.json, no test file): his run swapped and the sword held by its grip.
 * tools/sam_pose.html) in place of assets/samurai-anims.json; in the dojo, his run swapped, playing, and the same as his own.
 *   PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/samswap.js' <out> */

for (let i = 0; i < 80 && !b.state().started; i++) { try { b.beginGame(); } catch (e) {} await sleep(250); }
for (let k = 0; k < 200 && !b.state().introDone; k++) { b.frame(3); await sleep(30); }
const RB = b.ROOM_BACK.dojo; RB.load();
for (let i = 0; i < 160 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
RB.place(); for (let i = 0; i < 60; i += 5) { b.frame(5); await sleep(5); }
const u = (b.mutants || []).find((m) => m.kindName === 'samurai');
for (let i = 0; i < 300 && u && !(u.model && u.mixer && !(u.clipsPending > 0) && u.samSwapped); i++) { b.frame(2); await sleep(50); }
if (!u || !u.model) { log('no samurai'); } else {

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
if (u && u.clips) { const wk = u.clips.walk, c2 = wk && wk.getClip(); log('walk is the owner\'s', !!(c2 && c2._samBaked), '| its length', c2 && c2.duration.toFixed(2), 's | walk2 the same action', u.clips.walk2 ? u.clips.walk2 === wk : 'no walk2', '| back (his walk backwards) the same', u.clips.back ? u.clips.back === wk : 'no back'); }
if (u && u.clips) { const ia = u.clips.idle, c3 = ia && ia.getClip(); log('idle is the owner\'s', !!(c3 && c3._samBaked), '| its length', c3 && c3.duration.toFixed(2), 's | idle2 the same action', u.clips.idle2 ? u.clips.idle2 === ia : 'no idle2', '| its own kept for the sword grip', !!(c3 && c3._samOrig)); }
if (u && u.clips) {
  // as the enemy log plays him: the idle clip alone on its own mixer, nothing hanging the sword in his fist
  const B = {}; u.model.traverse((o) => { if (o.isBone) B[o.name] = o; }); const V = () => new (b.camera.position.constructor)();
  const ia = u.clips.idle, c3 = ia.getClip(); const KB = B['Katana']; const raw = (clip, f) => { const mx = new (u.mixer.constructor)(u.model); const a = mx.clipAction(clip); a.play(); a.time = clip.duration * f; mx.update(0); u.model.updateMatrixWorld(true); const d = KB.getWorldPosition(V()).distanceTo(B['DEF-handR'].getWorldPosition(V())); a.stop(); mx.uncacheRoot(u.model); return d; };
  u.mixer.stopAllAction();
  const mine = [0.1, 0.3, 0.5, 0.7, 0.9].map((f) => raw(c3, f).toFixed(3)), own = c3._samOrig ? [0.1, 0.3, 0.5, 0.7, 0.9].map((f) => raw(c3._samOrig, f).toFixed(3)) : [];
  log('the log\'s idle is the owner\'s', !!c3._samBaked, '| sword off his right hand, the owner\'s idle alone:', mine.join(' '), 'm | his own idle alone:', own.join(' '), 'm');
}
if (u && u.clips) { const bk = u.clips.block, c4 = bk && bk.getClip(); const al = Object.keys(u.clips).filter((k) => u.clips[k] === bk);
  log('block is the owner\'s', !!(c4 && c4._samBaked), '| its length', c4 && c4.duration.toFixed(3), 's (his own', c4 && c4._samOrig ? c4._samOrig.duration.toFixed(3) : '?', ') | timeScale', bk && bk.timeScale, '| names on it', al.join(','), '| sword grip', !!(c4 && c4._samGrip)); }
if (u && u.clips) { const tk = u.clips.taunt, c5 = tk && tk.getClip(); const al = Object.keys(u.clips).filter((k) => u.clips[k] === tk);
  log('taunt is the owner\'s', !!(c5 && c5._samBaked), '| its length', c5 && c5.duration.toFixed(3), 's (his own', c5 && c5._samOrig ? c5._samOrig.duration.toFixed(3) : '?', ') | timeScale', tk && tk.timeScale, '| names on it', al.join(',')); }
if (u && u.clips) { const sw = u.clips.sSwing, c6 = sw && sw.getClip(); const al = Object.keys(u.clips).filter((k) => u.clips[k] === sw);
  log('sSwing is the owner\'s', !!(c6 && c6._samBaked), '| its length', c6 && c6.duration.toFixed(3), 's (his own', c6 && c6._samOrig ? c6._samOrig.duration.toFixed(3) : '?', ') | timeScale', sw && sw.timeScale, '| names on it', al.join(','), '| sword grip', !!(c6 && c6._samGrip)); }
if (u && u.clips) { const sg = u.clips.stagger, c7 = sg && sg.getClip(); const al = Object.keys(u.clips).filter((k) => u.clips[k] === sg);
  log('stagger is the owner\'s', !!(c7 && c7._samBaked), '| its length', c7 && c7.duration.toFixed(3), 's (his own', c7 && c7._samOrig ? c7._samOrig.duration.toFixed(3) : '?', ') | timeScale', sg && sg.timeScale, '| names on it', al.join(','), '| sword grip', !!(c7 && c7._samGrip)); }
log('DONE');
