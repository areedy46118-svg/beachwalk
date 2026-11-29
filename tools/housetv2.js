/* THE HOUSE TV'S SECOND CHANNEL (2026-11-29, the owner: "have the beach scene with elvedor and his puppets if you interact with the tv
 * with him at his show a second time"). Stood where his still was (feet 37.37, 4.19, -712.34), facing the set: E → his stage show, E →
 * the day beach off the cellar's tape on this set, E → off, E → his show again. Each step's state, the tape's own picture read back
 * (its mean colour: day is bright), and a still of the set on the beach channel.
 *   PB_PORT=4881 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/housetv2.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = true; b.fallbackLook = true;
const C = b.camera, X = 37.37, Y = 4.19 + 1.7, Z = -712.34;
for (let z = -560; z >= -700; z -= 8) { b.tp(9.4, 1.7, z); for (let i = 0; i < 8; i++) { b.frame(1); await sleep(8); } }
const walkTo = async (x, z) => { for (let i = 0; i < 900; i++) { const dx = x - C.position.x, dz = z - C.position.z, d = Math.hypot(dx, dz); if (d < 0.05) break; const st = Math.min(0.06, d); C.position.x += dx / d * st; C.position.z += dz / d * st; b.frame(1); if (i % 20 === 0) await sleep(1); } };
C.position.set(9.4, 1.7, -702); b.camBaseY = 1.7; for (let i = 0; i < 30; i++) b.frame(1);
for (const [x, z] of [[12.2, -702.6], [14.2, -703.4], [15.7, -704.3], [17.2, -705.5], [18.8, -706.8], [20.4, -707.9], [22.0, -708.9], [23.8, -709.8], [27.0, -711.05], [29.6, -711.05], [32.0, -711.05], [34.5, -711.6], [X, Z]]) await walkTo(x, z);
for (let i = 0; i < 900 && !(b.HP && b.HP.tv); i++) { b.frame(1); await sleep(10); }
log(`walked in: (${C.position.x.toFixed(2)}, feet ${(b.camBaseY - 1.7).toFixed(2)}, ${C.position.z.toFixed(2)}) | land ${b.elvCarryDbg ? b.elvCarryDbg().land : '?'}`);
const put = () => { b.lookAt(39.43, 5.6, -711.13); };
const ok = []; const V = b.HP.tv, st = (tag) => ok.push(`${+V.on}${+V.tape}`) &&  log(`${tag}: on ${V.on} | show ${!!(b.tvShowS ? (b.tvShowS() && b.tvShowS().on) : 'no hook')} | tape ${V.tape} | screen ${V.scr.material === V.crt ? 'the tape' : V.scr.material === V.scr0 ? 'its own' : 'other'}`);
b.hpTvToggle(); for (let i = 0; i < 90; i++) { put(); b.frame(1); await sleep(12); } st('E once');
b.hpTvToggle(); for (let i = 0; i < 420; i++) { put(); b.frame(1); await sleep(12); } st('E twice');
let mean = '?';
try { const T = b.celTapeS ? b.celTapeS() : null; if (T && T.rt) { const px = new Uint8Array(4 * 320 * 240); b.renderer.readRenderTargetPixels(T.rt, 0, 0, 320, 240, px); let r = 0, g = 0, bl = 0; for (let i = 0; i < px.length; i += 4) { r += px[i]; g += px[i + 1]; bl += px[i + 2]; } const n = px.length / 4; mean = `${(r / n).toFixed(0)}, ${(g / n).toFixed(0)}, ${(bl / n).toFixed(0)} | man ${!!T.man} pups ${T.pups.length}`; } else mean = 'no celTapeS hook'; } catch (e) { mean = 'err ' + e.message; }
log('the tape\'s picture, mean colour: ' + mean);
{ w.requestAnimationFrame = () => 0; C.updateMatrixWorld(true); b.renderer.render(b.scene, C); shot('tv_beach', 640, 1.4); await sleep(50); w.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 16); b.animate && b.animate(); }
b.hpTvToggle(); for (let i = 0; i < 30; i++) { put(); b.frame(1); await sleep(12); } st('E three times');
b.hpTvToggle(); for (let i = 0; i < 60; i++) { put(); b.frame(1); await sleep(12); } st('E four times');
log(`TV CHANNELS: ${ok.join(' ') === '10 11 00 10' && /^(1[5-9]\d|2\d\d)/.test(mean) ? 'ok' : 'WRONG ' + ok.join(' ')}`);
log('DONE');
