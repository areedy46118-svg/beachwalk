/* THE RAID AFTER A REAL CHECKPOINT LOAD (2026-12-11, the owner: "FARMERS DIDNT ATTACK AFTER GARGOYLES WHEN I LOADED THAT CHECKPOINT IT
 * SHOULD ALWAYS HAPPEN"). XIII with Myles, the four gargoyles killed in a live fight; `&kill=N` of the raid's four killed (their keys go
 * into the stored checkpoint, `saveMarkDead`); then `&when=door` the door opened (its checkpoint) or `&when=death` a death (back to the
 * last checkpoint); reloaded as a death does, and for 12 s after: the raid, its men, awake, on you.
 *   PB_PORT=4227 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/raidload.js&kill=0&when=door' <out> */
const Q = new URLSearchParams(location.search), KILL = +(Q.get('kill') || 0), WHEN = Q.get('when') || 'door';
w.eval(await (await fetch('/tools/minotaur.js?' + Date.now())).text());
w.__ggBoot(); for (let i = 0; i < 120 && !w.__ggBooted; i++) await sleep(1000);
const G = b.GARG, M = b.MINO, cam = b.camera.position, A = b.c13Dbg().arch, f = w.frameElement;
M.stage = 'with'; M.ally = true; M.place = '?';
const home = [b.C13_X + A.ax + A.ux * (A.L + 2.0), b.C13_Z + A.az + A.uz * (A.L + 2.0)];
cam.set(home[0], cam.y, home[1]); for (let i = 0; i < 120; i++) { cam.x = home[0]; cam.z = home[1]; w.__c13Step(1); }
const sv0 = JSON.parse(localStorage.getItem('beachwalk.save') || 'null');
log('the checkpoint before: garg', sv0 && sv0.flags.garg, 'room', sv0 && sv0.room);
G.phase = 1; for (const u of G.units) { u.gp.mode = 'recover'; b.hurtMutantTest(u, 999); }
for (let i = 0; i < 240 && G.phase !== 2; i++) { cam.x = home[0]; cam.z = home[1]; w.__c13Step(1); b.heal && b.heal(); }
for (let i = 0; i < 200 && !(b.gargRaidS() && b.gargRaidS().units.every((u) => u.model)); i++) { w.__c13Step(1); b.heal && b.heal(); }
const R = b.gargRaidS();
log('live: phase', G.phase, 'raid', !!R, 'men', R ? R.units.length : 0);
if (R) for (const u of R.units.slice(0, KILL)) { b.hurtMutantTest(u, 999, 1); for (let i = 0; i < 20; i++) w.__c13Step(1); }
log('killed', R ? R.units.filter((u) => !u.st.alive).length : 0, '| keys in the stored save', (JSON.parse(localStorage.getItem('beachwalk.save') || '{}').flags || { deadUnits: [] }).deadUnits.filter((k) => /gargRaid/.test(k)).length);
if (WHEN === 'door') { localStorage.removeItem('beachwalk.save'); b.openC13Arch(false); await sleep(1500); w.__c13Step(2); }
const sv = JSON.parse(localStorage.getItem('beachwalk.save') || 'null');
log('the save loaded: garg', sv && sv.flags.garg, 'raid keys dead', sv && sv.flags.deadUnits.filter((k) => /gargRaid/.test(k)).length, 'room', sv && sv.room);
sessionStorage.setItem('beachwalk.load', 'checkpoint'); sessionStorage.setItem('beachwalk.skipIntro', '1'); sessionStorage.setItem('beachwalk.died', '1');
f.contentWindow.location.reload(); await sleep(1500);
let w2 = null; for (let i = 0; i < 200; i++) { await sleep(100); try { w2 = f.contentWindow; if (w2.__bw && w2.__bw.state) break; } catch (e) {} }
const B = w2.__bw, btn = w2.document.querySelector('.dc-restart'); if (btn) btn.click();
for (let i = 0; i < 400 && (B.frozen() || !B.state().introDone); i++) await sleep(100);
try { await B.audioCtx.suspend(); } catch (e) { /* */ }
B.settings.devMode = false;
for (let s = 1; s <= +(Q.get('secs') || 12); s++) {
  await sleep(1000);
  const R2 = B.gargRaidS(), U = R2 ? R2.units : [], c = B.camera.position;
  log(`${s} s: inC13 ${B.state().inC13} garg ${B.GARG.phase} | raid ${!!R2} men ${U.length} alive ${U.filter((u) => u.st.alive && !u.retired).length} awake ${U.filter((u) => u.st.awake).length} visible ${U.filter((u) => u.g.visible).length} | from me ${U.filter((u) => u.st.alive).map((u) => Math.hypot(u.g.position.x - c.x, u.g.position.z - c.z).toFixed(1)).join(',')} | frozen ${B.frozen()} | models ${U.filter((u) => u.model).length} mixers ${U.filter((u) => u.mixer).length} | boot ${JSON.stringify(B.bootLeft ? B.bootLeft() : null)}`);
}
{ const R2 = B.gargRaidS(); if (R2) for (const u of R2.units) log('man', u.saveKey, 'mine', u.st.mine, 'foe', u.st.foe ? (u.st.foe.kind && u.st.foe.kind.name) : null, 'awake', u.st.awake, 'cool', (u.st.cool || 0).toFixed(2), 'mode', u.mode || u.st.mode, 'moving', u.moving, 'clips', !!u.mixer, 'cur', u.cur && u.cur.getClip().name, 'frozenU', u.frozen, 'hold', u.hold, 'stun', u.st.stun, 'scr', u.scripted || u.script, 'vis', u.g.visible, 'atk', u.st.atk);
  log('time', B.state().time || '-', 'c13Ready', B.c13Dbg && B.c13Dbg().ready, 'devQuiet', B.devC13QuietS ? B.devC13QuietS() : '?', 'inC13', B.inC13S ? B.inC13S() : '?', 'MINO', B.MINO.stage, 'cam', B.camera.position.x.toFixed(1), B.camera.position.z.toFixed(1)); }
{ const V = B.stkVicS ? B.stkVicS() : null; log('his man after the load:', V && V.u ? (V.u.retired ? 'retired' : V.u.model ? 'BODY IN' : 'no body') : 'none', '| placed', V && V.placed); }
log('DONE');
