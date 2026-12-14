/* SANDBOX MODE from the title (2026-12-13): waits for START GAME, checks SANDBOX MODE sits under it (smaller), opens its menu,
 * counts what it offers, ticks everything (too many without the Bigger Pack: START refused), then `&pick=all|some`, starts, and
 * reads what you hold. `&mode=normal` presses START GAME instead (nothing handed over).
 *   PB_PORT=4247 PB_WAIT=240 sh tools/probe.sh 'evalFile&f=/tools/sandbox.js&mode=sandbox' <out> */
const Q = new URLSearchParams(location.search), MODE = Q.get('mode') || 'sandbox', PICK = Q.get('pick') || 'all';
const D = w.document, ov = D.getElementById('overlay'), st = ov.querySelector('.start'), sb = ov.querySelector('.sandbox'), M = D.getElementById('sandbox');
for (let i = 0; i < 900 && st.classList.contains('loading'); i++) await sleep(100);
const r1 = st.getBoundingClientRect(), r2 = sb.getBoundingClientRect(), fs = (e) => parseFloat(w.getComputedStyle(e).fontSize);
log('title: start', JSON.stringify(st.textContent), 'sandbox shown', !sb.hidden, JSON.stringify(sb.textContent), '| under it', r2.top > r1.bottom - 2, '| font', fs(st).toFixed(0), 'vs', fs(sb).toFixed(0), '| centred', Math.abs((r1.left + r1.right) / 2 - (r2.left + r2.right) / 2).toFixed(0) + 'px off');
if (MODE === 'normal') { st.click(); }
else {
  log('before click: started', b.state().started, 'introDone', b.state().introDone);
  // the question first (2026-12-13): No goes back to the title, Yes opens the list
  const vis = (e) => !!e && w.getComputedStyle(e).display !== 'none' && !M.hidden;
  sb.click(); await sleep(100);
  log('asked:', vis(M.querySelector('.sb-ask')), JSON.stringify(M.querySelector('.sb-askq').textContent), '| buttons', [...M.querySelectorAll('.sb-ask button')].map((x) => x.textContent).join('/'), '| list shown', vis(M.querySelector('.sb-main')), '| focus', D.activeElement && D.activeElement.textContent);
  if (Q.get('still')) { const a = M.querySelector('.sb-ask').getBoundingClientRect(); log('question card', a.width.toFixed(0) + 'x' + a.height.toFixed(0), 'at', a.left.toFixed(0) + ',' + a.top.toFixed(0), 'of', w.innerWidth + 'x' + w.innerHeight); }
  M.querySelector('.sb-no').click(); await sleep(50);
  log('No: menu hidden', M.hidden, '| title buttons back', w.getComputedStyle(sb).opacity, '| started', b.state().started);
  sb.click(); await sleep(50); M.querySelector('.sb-yes').click(); await sleep(100);
  log('Yes: question hidden', !vis(M.querySelector('.sb-ask')), '| list shown', vis(M.querySelector('.sb-main')));
  log('opened with', M.querySelectorAll('.sb-tile.sel').length, 'ticked');
  const boxes = [...M.querySelectorAll('.sb-tile')], groups = [...M.querySelectorAll('.sb-group')].map((g) => g.querySelector('h3').textContent + ' ' + g.querySelectorAll('.sb-tile').length);
  await sleep(4000);
  log('pictures', boxes.filter((t) => t.querySelector('img').src).length, 'of', boxes.length, '| scans', boxes.filter((t) => t.querySelector('img').dataset.scan).length, '| no picture:', boxes.filter((t) => !t.querySelector('img').src).map((t) => t.textContent).join(', '));
  const kat = M.querySelector('.sb-tile[data-k=katana]'); kat.click(); await sleep(50);
  log('katana clicked: picked', kat.classList.contains('sel'), '| panel', JSON.stringify(M.querySelector('.sb-desc h4').textContent), JSON.stringify(M.querySelector('.sb-desc p').textContent.slice(0, 80)), '| big picture', !!M.querySelector('.sb-dimg img'), JSON.stringify(M.querySelector('.sb-dstate').textContent));
  const up = M.querySelector('.sb-tile[data-k=jumpUp]'); up.click(); await sleep(50);
  log('jump clicked: panel', JSON.stringify(M.querySelector('.sb-desc h4').textContent), JSON.stringify(M.querySelector('.sb-desc p').textContent.slice(0, 80)));
  { const rb = sb.getBoundingClientRect(); log('sandbox button: right', (w.innerWidth - rb.right).toFixed(0), 'bottom', (w.innerHeight - rb.bottom).toFixed(0), 'font', w.getComputedStyle(sb).fontSize); }
  log('menu open', !M.hidden, '| heading', JSON.stringify(M.querySelector('h2').textContent), '|', groups.join(', '), '| total', boxes.length);
  log('  names', boxes.map((t) => t.textContent.replace('\u2713', '')).join(' / '));
  M.querySelector('.sb-all').click(); await sleep(20);
  const pack = M.querySelector('.sb-tile[data-k=packSpace]'); if (pack.classList.contains('sel')) pack.click();
  log('all but the Bigger Pack:', JSON.stringify(M.querySelector('.sb-note').textContent), 'start disabled', M.querySelector('.sb-go').disabled);
  if (PICK === 'all') pack.click();
  else { M.querySelector('.sb-none').click(); for (const k of ['katana', 'magnum', 'oldring', 'shockring', 'gemring', 'flameArt', 'jumpUp']) M.querySelector(`.sb-tile[data-k=${k}]`).click(); }
  // the guns' ammo (2026-12-13): a slider under a picked gun's words, 0-30 spare; &mag=/&sg= what to set
  if (PICK !== 'all') {
    const row = () => M.querySelector('.sb-ammo'), shown = () => !!row() && !row().hidden && w.getComputedStyle(row()).display !== 'none';
    M.querySelector('.sb-tile[data-k=katana]').click(); M.querySelector('.sb-tile[data-k=katana]').click(); await sleep(20);
    log('ammo: katana looked at, slider shown', shown());
    const mg = M.querySelector('.sb-tile[data-k=magnum]'); mg.click(); mg.click(); await sleep(20);
    const r = row().querySelector('input');
    log('ammo: .44 picked, slider shown', shown(), JSON.stringify(row().querySelector('label').textContent), 'min', r.min, 'max', r.max, 'value', r.value);
    r.value = Q.get('mag') || '30'; r.dispatchEvent(new w.Event('input', { bubbles: true })); r.value = '99'; r.dispatchEvent(new w.Event('input', { bubbles: true }));
    log('ammo: .44 slider pushed past the end ->', r.value, JSON.stringify(row().querySelector('b').textContent));
    const sg = M.querySelector('.sb-tile[data-k=shotgun]'); sg.click(); await sleep(20);
    r.value = Q.get('sg') || '17'; r.dispatchEvent(new w.Event('input', { bubbles: true }));
    log('ammo: shotgun picked,', JSON.stringify(row().querySelector('label').textContent), '| set', JSON.stringify(b.sbAmmoS()));
    sg.click(); await sleep(20); log('ammo: shotgun put back, slider shown', shown()); sg.click(); await sleep(20);
    log('ammo: shotgun picked again, slider value', r.value);
  }
  log('picked', PICK, JSON.stringify(M.querySelector('.sb-note').textContent), 'start disabled', M.querySelector('.sb-go').disabled);
  M.querySelector('.sb-go').click();
}
await sleep(300);
const s = b.state();
log('started', s.started, 'introStarted', !!(w.__sbGranted || s.started), '| granted', JSON.stringify(w.__sbGranted || null), '| sessionStorage', w.sessionStorage.getItem('beachwalk.sandbox') ? w.sessionStorage.getItem('beachwalk.sandbox').length + ' chars' : 'none');
const inv = b.inventory || [], R = b.rings || [];
log('pack', inv.length, inv.map((i) => i && i.name).join(' / '));
log('worn', R.map((i) => i && i.name).join(' / '), '| hotbar', b.packSlotsS().slice(0, 5).map((i) => i ? i.name : '-').join(' / '), '| state', JSON.stringify(b.sandboxS()));
log('trader', JSON.stringify(b.TRADER_STOCK || null));
log('set in weapons', inv.filter((i) => i && i.artifact).map((i) => i.name + ' <- ' + i.artifact.name).join(' / ') || 'none');
// a checkpoint written now (this headless Chrome's own storage): what it carries
if (MODE !== 'normal' && b.saveCheckpoint) { for (let i = 0; i < 60; i++) { b.frame(1); await sleep(20); } try { b.saveCheckpoint(); } catch (e) { log('save failed', e.message); }
  const d = JSON.parse(w.localStorage.getItem('beachwalk.save') || 'null');
  if (d) log('checkpoint: pack', (d.pack || []).join(' / '), '| worn', JSON.stringify(d.worn || (d.flags && d.flags.worn)), '| invMax', d.invMax ?? (d.flags && d.flags.invMax), 'ringSlots', d.ringSlots ?? (d.flags && d.flags.ringSlots), '| artOn', d.flags && d.flags.artOn, 'flameOn', d.flags && d.flags.flameOn, 'seaRelicOn', d.flags && d.flags.seaRelicOn, '| trader', JSON.stringify(d.trader || (d.flags && d.flags.trader)));
  else log('no checkpoint written'); }
log('DONE');
