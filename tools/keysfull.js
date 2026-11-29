/* KEYS WITH A FULL PACK (2026-11-28; the owner, earlier: "KEYS SHOULD NOT TAKE UP INVENTORY SPACE … IT SHOULD NEVER SAY INVENTORY FULL
 * WHEN PICKING UP A KEY"). The pack filled to its last slot with copies of a real item, then: every pickup in the world that is a key
 * must not be refused (`packFullFor`), every key item taken goes on the chain without a slot (`addToInventory`, `packCount` the same),
 * nothing says "Inventory Full" — and a pickup that is NOT a key IS refused (the gate still works).
 *   PB_PORT=4720 PB_WAIT=300 sh tools/probe.sh 'evalFile&f=/tools/keysfull.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
for (let i = 0; i < 60; i++) { b.frame(1); await sleep(16); }
const K = b.keysTestS(), D = w.document, base = b.jarItem || b.crabItem || b.syringeItem;
let n = 0; while (K.packCount() < K.max && n < 40) { const f = Object.assign(Object.create(Object.getPrototypeOf(base)), base, { id: 'fill' + n, name: 'Filler ' + n }); K.inventory.push(f); n++; }
log(`pack ${K.packCount()}/${K.max} (${n} fillers)`);
/* (the world's key pickups are made with their places, most of them far off and not built at the start: the game's own pickups' shapes,
 * as their places make them — a label with "key" in it, `gives` the key, or the key handed over by `onTake` — stand in beside any built) */
const shapes = [['Take the key', null], ['Take the spare fancy house gate key', null], ['Take the castle door key', 'gives'], ["Take Henry's cell key", null], ['Take the fancy house gate key', null], ['Take the tavern storage key', 'gives'], [() => 'Take the Steel Door Key', null]];
const synth = shapes.map(([label, how], i) => ({ kind: 'inventory', label, gives: how ? K.keys[(i * 3) % K.keys.length] : undefined, root: null, data: {} }));
const keyPicks = K.interactables.filter((it) => K.pickupIsKey(it)).concat(synth.filter((it) => K.pickupIsKey(it))), other = K.interactables.filter((it) => it.kind === 'inventory' && !K.pickupIsKey(it));
const refusedKeys = keyPicks.filter((it) => K.packFullFor(it)).map((it) => { try { return typeof it.label === 'function' ? it.label() : it.label; } catch (e) { return '?'; } });
const refusedOther = other.filter((it) => K.packFullFor(it)).length;
log(`pickup shapes taken for keys ${synth.filter((it) => K.pickupIsKey(it)).length}/${synth.length} | key pickups in the world and stand-ins: ${keyPicks.length}, refused with the pack full ${refusedKeys.length} ${JSON.stringify(refusedKeys)} | other pickups refused ${refusedOther}/${other.length}`);
// every key item the world gives, taken with the pack full
const items = new Set(K.keys); for (const it of keyPicks) { let g = it.gives; try { if (typeof g === 'function') g = g(); } catch (e) { g = null; } if (g && g.isKey) items.add(g); if (it.data && it.data.item && it.data.item.isKey) items.add(it.data.item); }
const c0 = K.packCount(), k0 = K.keyChain().length, full = D.getElementById('fullmsg'); full.classList.remove('show');
let took = 0, notTaken = []; for (const g of items) { if (K.inventory.includes(g)) continue; if (K.addToInventory(g)) took++; else notTaken.push(g.name); }
log(`key items taken: ${took}/${items.size} | pack ${c0} → ${K.packCount()} | on the chain ${k0} → ${K.keyChain().length} | "Inventory Full" shown ${full.classList.contains('show')} | not taken ${JSON.stringify(notTaken)}`);
const ok = keyPicks.length >= synth.length && items.size >= 8 && refusedKeys.length === 0 && notTaken.length === 0 && K.packCount() === c0 && !full.classList.contains('show') && (other.length === 0 || refusedOther > 0);
log(`KEYS WITH A FULL PACK: ${ok ? 'ok' : 'WRONG'}`);
log('DONE');
