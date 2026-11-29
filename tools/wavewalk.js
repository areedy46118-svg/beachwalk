/* "THE WAVES ARE VERY LOUD NEAR ELVEDORS MAKE THE WAVE SOUNDS BALANCED THE WHOLE GAME" (2026-11-29). A game (dev off) walked from the
 * beach to his house, the way a player goes: at each stop, after 1.5 s to settle, the wave bus's level (`audioMix.wave`, the slider
 * and every place factor in it) and its low-pass, against the open beach's.   PB_PORT=4895 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/wavewalk.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = false; b.fallbackLook = true;
try { const c = typeof b.audioCtx === 'function' ? b.audioCtx() : b.audioCtx; if (c) await c.resume(); } catch (e) {}
const C = b.camera, rows = [];
const at = async (tag, x, z, n = 90) => { const m = b.audioMix; rows.push(`${tag} (${x}, ${z}): wave ${m.wave === null ? '-' : m.wave.toFixed(3)} bed ${m.bedK}`); };
const walkTo = async (x, z) => { for (let i = 0; i < 1200; i++) { const dx = x - C.position.x, dz = z - C.position.z, d = Math.hypot(dx, dz); if (d < 0.05) break; const st = Math.min(0.08, d); C.position.x += dx / d * st; C.position.z += dz / d * st; b.frame(1); if (i % 25 === 0) await sleep(1); } for (let i = 0; i < 90; i++) { b.frame(1); if (i % 10 === 0) await sleep(8); } };
for (const [tag, x, z] of [['beach', 9, -300], ['beach by the water', 1.5, -300], ['beach', 9, -500]]) { b.tp(x, 1.7, z); for (let i = 0; i < 120; i++) { b.frame(1); if (i % 10 === 0) await sleep(8); } await at(tag, x, z); }
for (let zz = -520; zz >= -640; zz -= 8) { b.tp(9, 1.7, zz); for (let i = 0; i < 6; i++) b.frame(1); await sleep(5); }
for (let i = 0; i < 90; i++) { b.frame(1); if (i % 10 === 0) await sleep(8); } await at('by Elvedor', 9, -640);
for (let zz = -648; zz >= -700; zz -= 8) { b.tp(9.4, 1.7, zz); for (let i = 0; i < 6; i++) b.frame(1); await sleep(5); }
C.position.set(9.4, 1.7, -702); b.camBaseY = 1.7; for (let i = 0; i < 90; i++) { b.frame(1); if (i % 10 === 0) await sleep(8); } await at('the gully mouth', 9.4, -702);
for (const [tag, x, z] of [['up the gully', 15.7, -704.3], ['the yard gate', 23.8, -709.8], ['the porch', 29.6, -711.05], ['in the house', 34.5, -711.6]]) { await walkTo(x, z); await at(tag, x, z); }
for (const r of rows) log(r);
log('DONE');
