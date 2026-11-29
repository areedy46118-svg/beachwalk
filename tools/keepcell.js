/* (the cells where barrel b2 stood, after the pier's stores break the way a load breaks them: every storey [floor, ?, roof] and what
 * the walk's `keepStandable` answers from the deck's height — 2026-11-28, the drop at (−2.4, 32.2)) */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
const R0 = b.ROOM_BACK.keep; R0.load(); for (let i = 0; i < 1500 && !R0.ready(); i++) { b.frame(1); await sleep(30); }
b.clearRoomFlags(); R0.place(); for (let i = 0; i < 200; i++) { b.frame(1); await sleep(20); }
for (let i = 0; i < 300 && !(b.keepStoresS().length && b.keepStoresS().every((S) => S.mesh || S.dead)); i++) { b.frame(1); await sleep(30); }
const show = (tag) => { for (const z of [32.0, 32.2, 32.4, 32.6, 32.8, 33.0]) { let r = tag + ' z ' + z.toFixed(1) + ':'; for (const x of [-3.2, -2.8, -2.4, -2.2, -2.0, -1.8]) { const c = b.keepCellAtS(-6000 + x, 6000 + z), st = b.keepStandableS(-6000 + x, 6000 + z, 799.75, 0.5); r += ` x${x}=${c ? JSON.stringify(c.map((v) => +(+v).toFixed(2))) : '-'}${st ? '→' + (st.f - 800).toFixed(2) : '→none'}`; } log(r); } };
show('BEFORE');
for (const S of b.keepStoresS()) if (!S.dead) b.smashKeepStoreS(S, 0, true);
show('AFTER');
log('DONE');
