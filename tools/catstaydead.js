/* THE CATACOMBS' HUNTER STAYS DEAD (2026-12-11, the owner: "if catacombs monster is killed he shouldnt come back"). Down into the catacombs,
 * a checkpoint written with him alive (as the fall in writes one), then he is killed; the stored checkpoint read back (his key in its dead?),
 * and the page reloaded as a death's respawn reloads it: is he there, alive, after the load?
 *   PB_PORT=4227 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/catstaydead.js' <out> */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.fallbackLook = true;
for (let i = 0; i < 300 && !b.catWalk; i++) { b.frame(1); await sleep(30); }
b.placeInCatacombs(); for (let i = 0; i < 120; i++) { b.frame(1); await sleep(15); }
b.saveCheckpoint();
const u = b.crawlerUnit, key = u.saveKey;
const sv0 = JSON.parse(w.localStorage.getItem('beachwalk.save'));
log('in the catacombs: room', sv0 && sv0.room, '| his key', key, '| in the save\'s dead before', !!(sv0.flags.deadUnits || []).includes(key));
for (let i = 0; i < 12 && u.st.alive && !u.catDead; i++) { b.hurtMutantS(u, 60, 1); for (let k = 0; k < 8; k++) { b.frame(1); await sleep(10); } }
log('killed: catDead', !!u.catDead, '| mode', u.cat && u.cat.mode);
const sv1 = JSON.parse(w.localStorage.getItem('beachwalk.save'));
log('the stored checkpoint now: his key in its dead', !!(sv1.flags.deadUnits || []).includes(key), '| in its kills', !!(sv1.flags.stats && sv1.flags.stats.kill.includes(key)), '| pos unchanged', JSON.stringify(sv0.pos) === JSON.stringify(sv1.pos));
w.sessionStorage.setItem('beachwalk.load', 'checkpoint'); w.sessionStorage.setItem('beachwalk.skipIntro', '1');
const f = document.getElementById('g'); f.contentWindow.location.reload();
await sleep(1500);
let w2 = null; for (let i = 0; i < 600; i++) { await sleep(100); try { w2 = f.contentWindow; if (w2.__bw && w2.__bw.crawlerUnit && w2.__bw.state) break; } catch (e) { } }
const b2 = w2.__bw; try { await b2.audioCtx.suspend(); } catch (e) { }
for (let i = 0; i < 300; i++) { await sleep(50); if (!b2.state().restoring && b2.state().introDone) break; }
for (let i = 0; i < 60; i++) { b2.frame(1); await sleep(15); }
const u2 = b2.crawlerUnit;
log('after the reload: in the catacombs', b2.state().inCat ?? '?', '| hunter retired', !!u2.retired, '| alive', u2.st.alive, '| catDead', !!u2.catDead, '| visible', u2.g.visible);
log(u2.retired ? 'STAYS DEAD: ok' : 'CAME BACK');
log('DONE');
