/* ELVÉDOR'S NEW IDLE (2026-11-28, "make this elvedors new idle stance", Mixamo "Neutral Idle" → `mElvIdle`): one made on the sand,
 * standing — which clip plays, that it is retargeted and moving, the marionette's and the puppets' kinds untouched; and a still.
 *   PB_PORT=4760 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/elvidle.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = true; b.tp(9, 1.7, -60); for (let i = 0; i < 60; i++) { b.frame(1); await sleep(16); }
const K = b.MUT_KINDS || {}; log(`kinds: elvedor idle ${K.elvedor && K.elvedor.anim.idle} | cmar ${K.cmar && K.cmar.anim.idle} | cpup ${K.cpup && K.cpup.anim.idle}`);
const u = b.mutSpawnTest(9, -63.5, 'elvedor', b.groundUnderS(9, -63.5));
for (let i = 0; i < 1200 && !(u.model && u.mixer && u.clips); i++) { b.frame(1); await sleep(8); }
for (let i = 0; i < 240; i++) { b.lookAt(u.g.position.x, u.g.position.y + 1.2, u.g.position.z); b.frame(1); await sleep(8); }
const acts = Object.entries(u.clips || {}).filter(([, a]) => a.isRunning() && a.getEffectiveWeight() > 0.05).map(([k, a]) => k + ' ' + a.getEffectiveWeight().toFixed(2));
log(`elvedor: has mElvIdle ${!!(u.clips && u.clips.mElvIdle)} (${u.clips && u.clips.mElvIdle ? u.clips.mElvIdle.getClip().duration.toFixed(1) + ' s' : '-'}) | playing ${acts.join(', ')} | awake ${u.st && u.st.awake}`);
b.camera.position.set(9, b.groundUnderS(9, -60) + 1.6, -60); b.camBaseY = b.camera.position.y; b.lookAt(u.g.position.x, u.g.position.y + 1.0, u.g.position.z);
await shot('elv_idle_a', 640, 2.2); for (let i = 0; i < 60; i++) { b.frame(1); await sleep(16); } await shot('elv_idle_b', 640, 2.2);
log('DONE');
