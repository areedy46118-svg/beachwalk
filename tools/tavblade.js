/* (2026-12-13) the tavern's blade rule, called as the swing calls it (`onImpact(12, 'blade')`): a chair goes in one, a table does not */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
const RB = b.ROOM_BACK.tav; RB.load(); for (let i = 0; i < 500 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
b.clearRoomFlags(); RB.place(); for (let i = 0; i < 160; i++) { b.frame(1); await sleep(20); }
const c = b.tavChairs.find((x) => !x.dead && !x.seat), t = b.tavTables.find((x) => !x.dead);
c.prop.onImpact(12, 'blade'); for (let i = 0; i < 5; i++) { b.frame(1); await sleep(10); }
log('TAV chair after one blow: dead', c.dead);
await sleep(200);
const tp = b.physProps ? b.physProps.find((p) => p.mesh === t.grp || (p.tab === t)) : null;
log('TAV table prop found', !!tp, 'hp before', t.hp);
if (tp && tp.onImpact) { tp.onImpact(12, 'blade'); for (let i = 0; i < 5; i++) { b.frame(1); await sleep(10); } }
log('TAV table after one blow: dead', t.dead, 'hp', t.hp);
log('DONE');
