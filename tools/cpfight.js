/* THE FIRST CASTLE'S PROPS THROUGH ITS FIGHT (2026-12-12, the owner: "add the castle props where are they", his still mid-fight with
 * the street bare). Walked in through the gate as a game, the fight started (`startFort(1)`), you stood and turned to the nearest man
 * (`&dev=1` so you cannot die), and every 5 s: props standing of all, and how many each cause took (`cpBreak`'s callers, by a wrapped
 * `cpBreakS` is not the game's — so the count is by what was standing before and after, with the farmers' alive count).
 *   PB_PORT=4266 PB_WAIT=300 sh tools/probe.sh 'evalFile&f=/tools/cpfight.js&secs=90' <out> */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
const Q = new URLSearchParams(location.search), SECS = +(Q.get('secs') || 90);
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) {} b.frame(3); await sleep(30); }
b.settings.devMode = !!+(Q.get('dev') || 1); b.loadFort();
for (let i = 0; i < 160 && !(b.fortRdy() && b.fortWallsReady()); i++) { b.frame(1); await sleep(250); }
b.skipTakes(); b.placeOutOfFort('gate'); for (let i = 0; i < 30; i++) { b.frame(1); await sleep(100); }
b.skipTakes(); b.startFort(1); for (let i = 0; i < 40; i++) { b.frame(1); await sleep(60); }
for (let i = 0; i < 300 && !(b.CP.sites.fort && b.CP.sites.fort.built); i++) { b.frame(1); await sleep(50); }
const S = b.CP.sites.fort, n0 = S.props.length;
w.__clockOn();
const tell = (t) => { const alive = S.props.filter((P) => !P.dead).length; const us = (b.mutantsS() || []).filter((u) => u.st && u.st.alive).length; log('t', t, 's standing', alive, 'of', n0, '| men alive', us); };
tell(0);
for (let s = 1; s <= SECS; s++) { for (let f = 0; f < 60; f++) w.__adv(1); if (s % 5 === 0) tell(s); }
log('DONE');
