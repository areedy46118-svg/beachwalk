/* THE CASTLE'S PROPS ON A CHECKPOINT LOAD, never having walked in (2026-12-12, the owner: "i never been in there yet and they didnt
 * show up … so i can reload checkpoint and see them there"). A save made the way the castle's own save point makes it (`&cp=c13In`,
 * `fortIn`, `thrIn`), the page reloaded into it as a checkpoint load (dev OFF after), and every half second for 40 s: the kit, each
 * site built / props / instances drawn / its group and every ancestor shown, where you are, the black.
 *   PB_PORT=4266 PB_WAIT=400 sh tools/probe.sh 'evalFile&f=/tools/cpcheckload.js&cp=c13In' <out> */
const Q = new URLSearchParams(location.search), CPN = Q.get('cp') || 'c13In', site = { c13In: 'c13', fortIn: 'fort', thrIn: 'thr' }[CPN];
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) {} b.frame(3); await sleep(30); }
b.settings.devMode = true; b.loadFort();
if (site !== 'fort') b.loadC13();
if (site === 'thr') b.loadThrone && b.loadThrone();
for (let i = 0; i < 1500 && !(site === 'fort' ? b.fortState().ready : site === 'c13' ? b.c13State().ready : b.c13Dbg().thrReady); i++) { b.frame(1); await sleep(30); }
if (b.devLeaveRooms) b.devLeaveRooms();
({ fort: () => b.placeInFort(), c13: () => b.placeInC13(), thr: () => b.placeInThrone(false) })[site]();
for (let i = 0; i < 3; i++) b.frame(1);
b.saveCheckpoint(CPN);
const sv = JSON.parse(w.localStorage.getItem('beachwalk.save') || 'null');
log('saved', CPN, 'room', sv && sv.room, 'spot', sv && sv.spot);
const f = document.querySelector('iframe');
sessionStorage.setItem('beachwalk.load', 'checkpoint'); sessionStorage.setItem('beachwalk.skipIntro', '1');
f.contentWindow.sessionStorage.setItem('beachwalk.load', 'checkpoint');
f.contentWindow.location.reload(); await sleep(1500);
let w2 = null; for (let i = 0; i < 300; i++) { await sleep(100); try { w2 = f.contentWindow; if (w2.__bw && w2.__bw.CP) break; } catch (e) {} }
const B = w2.__bw;
const tell = (t) => {
  const parts = [];
  for (const id of ['fort', 'c13', 'thr']) {
    const S = B.CP.sites[id]; if (!S) { parts.push(id + ' -'); continue; }
    let drawn = 0; if (S.group) S.group.traverse((o) => { if (o.isInstancedMesh && o.visible) drawn += o.count; });
    let gv = !!S.group; for (let o = S.group; o; o = o.parent) if (!o.visible) gv = false;
    parts.push(id + ' built ' + !!S.built + (S.phase ? '/' + S.phase : '') + ' props ' + S.props.length + ' inst ' + drawn + ' shown ' + gv + ' inScene ' + !!(S.group && S.group.parent));
  }
  const r = B.roomFlags ? B.roomFlags() : {};
  log('t', t.toFixed(1), '| asked', B.CP.asked, 'kit', B.CP.ready, '|', parts.join(' | '), '| in fort/c13/thr', !!r.inFort, !!r.inC13, !!r.inThrone, '| black', (+w2.getComputedStyle(w2.document.getElementById('blackout')).opacity).toFixed(2), 'boot', B.bootLeft().n);
};
for (let s = 1; s <= 80; s++) { await sleep(500); if (s % 4 === 0 || s < 8) tell(s / 2); }
// a still from where the load put you, as you face (`&shot=1`), and the props in front of you within 40 m
if (Q.get('shot')) {
  const C = B.camera, fw = new C.position.constructor(); C.getWorldDirection(fw);
  const S = B.CP.sites[site]; const ahead = S ? S.props.filter((P) => !P.dead).map((P) => { const dx = P.x - C.position.x, dz = P.z - C.position.z, d = Math.hypot(dx, dz); return [d, (dx * fw.x + dz * fw.z) / Math.max(1e-3, d), P.kind.name]; }).filter((q) => q[0] < 40 && q[1] > 0.5).sort((a, c) => a[0] - c[0]) : [];
  log('you at', C.position.x.toFixed(1), C.position.y.toFixed(1), C.position.z.toFixed(1), 'facing', fw.x.toFixed(2), fw.z.toFixed(2), '| props ahead within 40 m', ahead.length, ahead.slice(0, 12).map((q) => q[2] + ' ' + q[0].toFixed(1)).join(', '));
  w2.requestAnimationFrame = () => 0; B.renderer.render(B.scene, C);
  const src = B.renderer.domElement, cv = w2.document.createElement('canvas'); cv.width = 800; cv.height = Math.round(800 * src.height / src.width);
  const g2 = cv.getContext('2d'); g2.filter = src.style.filter || 'none'; g2.drawImage(src, 0, 0, cv.width, cv.height);
  const d = cv.toDataURL('image/jpeg', 0.8).split(',')[1], n = Math.ceil(d.length / 8000); for (let i = 0; i < n; i++) console.log('[PBIMG]', 'load_' + site, i + '/' + n, d.slice(i * 8000, (i + 1) * 8000));
}
log('DONE');
