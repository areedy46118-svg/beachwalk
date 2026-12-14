/* THE JAR AFTER A DRAIN, CENTRED (2026-12-13, the owner: "after i inspect then drain a horshoe it should show up center screen", his
 * shot of the jar on the right with no pack beside it). His steps: the pack open, the crab inspected from it (the view set off to the
 * right of the sheet held aside), put away, then the drain and the jar. `IV.cx` is the view's offset from the middle in px.
 *   PB_PORT=4247 PB_WAIT=200 sh tools/probe.sh 'evalFile&f=/tools/jarcentre.js' <out> */
for (let i = 0; i < 80 && !b.state().started; i++) { try { b.beginGame(); } catch (e) { /* */ } await sleep(250); }
for (let i = 0; i < 60; i++) { b.frame(1); await sleep(20); }
b.addToInventory(b.syringeItem); b.crabItem.count = 1; b.addToInventory(b.crabItem);
b.openPack();
for (let i = 0; i < 300 && !b.ivS().ph; i++) { b.frame(1); await sleep(20); }
log('pack open, sheet held', b.ivS().ph);
b.inspectFromPack(b.crabItem);
for (let i = 0; i < 40; i++) { b.frame(1); await sleep(15); }
log('the crab inspected from the pack', JSON.stringify(b.ivS()));
b.closeInspect();
for (let i = 0; i < 40; i++) { b.frame(1); await sleep(15); }
b.closePack();
for (let i = 0; i < 40; i++) { b.frame(1); await sleep(15); }
b.startExtraction();
for (let i = 0; i < 10; i++) { b.frame(1); await sleep(15); }
log('the draw', JSON.stringify(b.ivS()));
for (let i = 0; i < 400 && b.ivS().extracting; i++) { b.frame(1); await sleep(15); }
for (let i = 0; i < 10; i++) { b.frame(1); await sleep(15); }
log('the jar', JSON.stringify(b.ivS()));
