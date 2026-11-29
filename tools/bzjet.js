/* KICKED, THE BRAZIER BREATHES FIRE (2026-11-27, `brazierJet`): in the first castle, a farmer stood 2.5 m past a brazier, the brazier
 * kicked over toward him (`brazierJetS`: the topple and the jet, as the kick does): who caught (`__jetDbg`), his burn, every error;
 * stills from the side at 0.15 and 0.4 s.
 *   PB_PORT=4243 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/bzjet.js' <out> */
const ev = async (f) => w.eval(await (await fetch(f + '?' + Date.now())).text());
await ev('/tools/burntest.js'); await ev('/tools/fortboot.js');
log('boot', JSON.stringify(await w.__fortBoot()));
for (let i = 0; i < 600 && !(b.bzLogS().model); i++) { b.frame(1); await sleep(20); }
w.__clockOn(); b.settings.devMode = true;
const T = b.THREE, C = b.camera, G = b.fortGeoS(), BZ = b.fortBraziersS(), B = BZ[2];
const bx = G.X + B.x, bz = G.Z + B.z, by = b.FORT_SITE.Y + B.g.position.y;
const u = b.mutants.find((x) => x.st.alive && x.kind.fortBody && x.model);
const D = new T.Vector3(1, 0, 0.3).normalize();
const put = () => { u.g.position.set(bx + D.x * 2.5, by, bz + D.z * 2.5); u.st.awake = false; u.st.atk = -1; };
put(); w.__adv(2);
const cam = () => { C.position.set(bx + D.x * 1.2 - D.z * 4.2, by + 1.7, bz + D.z * 1.2 + D.x * 4.2); b.camBaseY = C.position.y; b.lookAt(bx + D.x * 1.6, by + 1.0, bz + D.z * 1.6); };
cam(); w.__adv(2);
w.__jetDbg = [];
b.brazierJetS(B, D.x, D.z);
w.requestAnimationFrame = () => 0;
for (let f = 0; f < 60; f++) { put(); cam(); w.__adv(1); if (f === 9 || f === 24) { b.renderer.render(b.scene, C); shot('jet_' + f, 560, 1.0); } }
log('caught', JSON.stringify(w.__jetDbg.slice(0, 6)), '| his burn', u.st.burn ? u.st.burn.t.toFixed(2) : 'none', '| hp', u.st.hp.toFixed(2), '| errors', JSON.stringify((w.__fortErrs || []).slice(0, 3)));
log('DONE');
