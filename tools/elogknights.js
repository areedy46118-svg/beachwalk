/* the knights in the Enemy Log (2026-12-13, the owner, three "???" rows: "IT SHOULD SAY KNIGHT 1 … KNIGHT 5 FOR EACH DIFFERENT MODEL.
 * HAVE THE LOG INSTANTLY REFRESH AFTER A KILL"). &at=gate (default): walked down to the pavilion's gate, the log open, its watchmen
 * killed through `killMutant`, each row read at once; &at=fort: the castle street's five files. Then each likeness's feet off rest.
 *   PB_PORT=4247 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/elogknights.js' <out> */
const Q = new URLSearchParams(w.parent.location.search), AT = Q.get('at') || 'gate', T = b.THREE, C = b.camera, D = w.document;
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
let units;
if (AT === 'fort') {
  await w.eval(await (await fetch('/tools/fortboot.js?' + Date.now())).text()); log('boot', JSON.stringify(await w.__fortBoot())); w.__clockOn();
  for (let i = 0; i < 400 && !(b.farmUnitsS().filter((x) => x.model).length >= 18); i++) { w.__adv(2); await sleep(30); }
  units = b.farmUnitsS();
} else {
  for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
  for (let i = 0; i < 300 && !b.state().started; i++) { b.frame(1); await sleep(30); }
  b.settings.devMode = true; for (let i = 0; i < 300 && !b.state().introDone; i++) { try { b.skipTakes && b.skipTakes(); } catch (e) {} b.introDone = true; b.frame(2); await sleep(20); }
  w.__clockOn(); const G = b.GATE_FARMS;
  for (let i = 0; i < 900 && !(G.units.length >= 2 && G.units.every((u) => u.model && u.clips)); i++) { C.position.set(8.0, 1.7, -440); b.look(Math.PI, 0); w.__adv(1); if (i % 20 === 0) await sleep(30); }
  units = G.units; log('gate units', units.map((u) => u.kindName + ':' + u.kind.file).join(' '));
}
const row = (k) => { const R = b.elogS.roster(), i = R.indexOf(k); const r = D.querySelectorAll('#invpanel .elog-row')[i]; return r ? r.textContent : 'no row ' + k; };
if (!b.state().invOpen) w.dispatchEvent(new w.KeyboardEvent('keydown', { code: 'Tab', key: 'Tab', bubbles: true }));
await sleep(100); D.querySelector('#invpanel .pk-tab[data-tab=log]').click(); await sleep(200);
log('log open', D.getElementById('invpanel').classList.contains('log'), '| roster', b.elogS.roster().length, '| any ??? kinds', b.elogS.roster().filter((k) => b.elogS.name(k) === '???').join(','));
const seen = new Set(), keys = [];
for (const u of units) {
  if (!u.model || !u.st || !u.st.alive) continue;
  const k = b.elogS.kindKey(u.elogKey || u.kindName); if (AT === 'fort' && seen.has(k)) continue; seen.add(k); keys.push(k);
  u.lastHitMine = true; b.killMutant(u);
  log('killed', u.kindName, '->', k, '| row at once', JSON.stringify(row(k)), '| title', JSON.stringify((D.querySelector('.elog-name') || {}).textContent));
}
// the likenesses' feet: heel->tip pitch against the bind's rest pitch, at the log's moment
for (const k of [...new Set(keys)]) {
  for (let i = 0; i < 300 && !b.elogS.snap(k); i++) { w.__adv(1); await sleep(40); }
  const S = b.elogS.snap(k); if (!S) { log(k, 'no likeness'); continue; }
  for (let i = 0; i < 30; i++) w.__adv(1);
  const root = S.root; root.updateMatrixWorld(true);
  const bone = (re) => { let x = null; root.traverse((o) => { if (!x && o.isBone && re.test(o.name)) x = o; }); return x; };
  const wp = (o) => o.getWorldPosition(new T.Vector3());
  const out = [];
  for (const [i, s] of [[0, 'Left'], [1, 'Right']]) {
    const f = bone(new RegExp(s + 'Foot(_|$)')), te = bone(new RegExp(s + 'Toe_End(_|$)')) || bone(new RegExp(s + 'ToeBase(_|$)'));
    if (!f || !te) { out.push(s + ' -'); continue; }
    const a = wp(f), c = wp(te), p = Math.atan2(c.y - a.y, Math.hypot(c.x - a.x, c.z - a.z)) * 180 / Math.PI;
    const rest = S.feet && S.feet[i] ? S.feet[i].pitch0 * 180 / Math.PI : NaN;
    out.push(`${s} pitch ${p.toFixed(0)}° (rest ${rest.toFixed(0)}°, heel ${(a.y * 100).toFixed(1)} tip ${(c.y * 100).toFixed(1)} cm)`);
  }
  const bx = new T.Box3().setFromObject(root, true);
  log('likeness', k, b.elogS.name(k), '| feet set up', !!S.feet, '|', out.join(' | '), '| box min', (bx.min.y * 100).toFixed(1));
}
log('DONE');
