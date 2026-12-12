/* THE HAMMER THROUGH A CHECKPOINT LOAD (2026-12-12, the owner: "the hammer went invisible when loading the checkpoint for well man make
 * this never happen for any weapon at any checkpoint if you have it"). Dev mode hands it over (`devGrantWeapons`), it is put in hand,
 * a checkpoint is written by the well (a kilometre from his court, whose file it is built out of), the reload the way a death or the
 * menu does it, and 1, 3, 6 and 12 s after: is it in hand, built, and is there anything drawn in the hand.
 *   PB_PORT=4243 PB_WAIT=400 sh tools/probe.sh 'evalFile&f=/tools/hamckpt.js' <out> */
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) {} b.frame(3); await sleep(30); }
b.camera.position.set(b.WELL_X - 3, 1.7, b.WELL_Z_S() + 4); b.camBaseY = 1.7;
b.settings.devMode = true; b.devGrantWeapons(); for (let i = 0; i < 5; i++) b.frame(1);
const H0 = b.hammerItem; if (b.equippedS() !== H0) b.toggleEquip(H0);
for (let i = 0; i < 150 && !b.STK_HAMMER.built; i++) { b.frame(1); await sleep(60); }
const meshes = (B) => { let n = 0; B.hammerItem.viewmodel.traverse((o) => { if (o.isMesh) n++; }); return n; };
log('before: built', b.STK_HAMMER.built, 'held', b.equippedS() && b.equippedS().name, 'meshes in hand', meshes(b));
b.saveCheckpoint();
let sv = null; try { sv = JSON.parse(localStorage.getItem('beachwalk.save')); } catch (e) { /* */ }
log('SAVE pack has it', !!(sv && (sv.pack || []).includes(H0.name)), 'equipped', sv && sv.equipped, 'pos', JSON.stringify(sv && sv.pos));
const fr = document.querySelector('iframe');
sessionStorage.setItem('beachwalk.load', 'checkpoint'); sessionStorage.setItem('beachwalk.skipIntro', '1');
fr.contentWindow.location.reload(); await sleep(1500);
let w2 = null; for (let i = 0; i < 300; i++) { await sleep(100); try { w2 = fr.contentWindow; if (w2.__bw && w2.__bw.hammerItem) break; } catch (e) {} }
const B = w2.__bw; let last = 0;
/* (and the card over it — "also need to fix this loading here its bad": its text, its opacity and the black's, every 100 ms) */
{ const d2 = fr.contentDocument, seen = []; let prev = '';
  for (let i = 0; i < 160; i++) { const lp = d2.getElementById('loadpct'), bo = d2.getElementById('blackout') || d2.querySelector('[id*=black]');
    const st = (lp ? lp.textContent + ' op' + (+w2.getComputedStyle(lp).opacity).toFixed(2) : '-') + ' | black ' + (bo ? (+w2.getComputedStyle(bo).opacity).toFixed(2) : '?');
    if (st !== prev) { seen.push((i / 10).toFixed(1) + 's ' + st); prev = st; } await sleep(100); }
  log('CARD', seen.slice(0, 40).join(' ; ')); last = 16; }
for (const t of [17, 20]) {
  await sleep((t - last) * 1000); last = t;
  log('after', t + ' s', '| in pack', B.invHasS(B.hammerItem), '| held', B.equippedS() && B.equippedS().name, '| built', B.STK_HAMMER.built, 'loading', B.STK_HAMMER.loading, '| meshes in hand', meshes(B), '| vm visible', B.hammerItem.viewmodel.visible);
}
log('DONE');
