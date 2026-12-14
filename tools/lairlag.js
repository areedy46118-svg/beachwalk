/* THE BONE MACE DOOR'S HITCH (2026-12-14, the owner: "make sure it doesnt lag when you open the bone mace door"). In the sewer with
 * the steel door shut and its key in hand: the door unlocked by its own interactable, left to swing, then you walk through the
 * passage to the lair's threshold (the rat's scare). Every frame timed (`b.frame(1)`: update and render, compiles included) — the
 * worst frames and when, and the programs three has built (`renderer.info.programs`) before and after each part.
 *   PB_PORT=4247 PB_WAIT=400 sh tools/probe.sh 'evalFile&f=/tools/lairlag.js' <out> */
const Q = new URLSearchParams(location.search);
b.settings.devMode = true;
for (let i = 0; i < 300 && !b.state().started; i++) { b.frame(1); await sleep(30); }
b.introDone = true; b.started = true;
b.loadSewer();
for (let i = 0; i < 900 && !b.sewS().ready; i++) { b.frame(1); await sleep(40); }
const ov = w.document.getElementById('overlay'); if (ov) { ov.style.transition = 'none'; ov.style.opacity = '0'; }
b.sewRestore({ lv: 15, d2: 0, kt: 1 }); b.placeInSewer(); for (let i = 0; i < 30; i++) b.frame(1);
for (let i = 0; i < 300 && !(b.sewG().P.remains); i++) { b.frame(1); await sleep(30); }
if (b.sewKeyItem) b.addToInventory(b.sewKeyItem);
b.settings.devMode = false;
// stand at the door, facing it, and let everything settle (the warms, the parses)
const R = b.renderer, progs = () => (R.info.programs || []).length;
b.sewSet(12.6, -30.6, 0, -0.1);
const run = async (lab, n, each) => {
  const ts = [], p0 = progs();
  for (let i = 0; i < n; i++) { if (each) each(i); const t0 = performance.now(); b.frame(1); ts.push([performance.now() - t0, i]); await sleep(12); }   // (the idle a real frame has between: the driver's compiles and uploads finish there)
  const s = ts.map((x) => x[0]).sort((a, c) => c - a), worst = ts.slice().sort((a, c) => c[0] - a[0]).slice(0, 4).map((x) => x[0].toFixed(0) + 'ms@' + x[1]).join(' ');
  const P1 = R.info.programs || []; if (P1.length > p0) { const nw = P1.slice(p0); const who = [];
    b.scene.traverse((o) => { if (!o.material) return; for (const m of [].concat(o.material)) { const pr = R.properties.get(m); if (pr && nw.includes(pr.currentProgram)) { { const wp = new o.position.constructor(); o.getWorldPosition(wp); let ch = '', q = o.parent; for (let k = 0; k < 4 && q; k++, q = q.parent) ch += '/' + (q.name || q.type) + (q.visible ? '' : '!'); who.push(wp.x.toFixed(1) + ',' + wp.y.toFixed(1) + ',' + wp.z.toFixed(1) + ' ' + ch + ' ' + (o.layers.mask) + ' '); }
                  who.push((o.name || o.type) + (m.vertexColors ? ' VC' : '') + (m.flatShading ? ' FLAT' : '') + '<' + (o.parent && (o.parent.name || o.parent.type)) + '> ' + m.type + ' ' + (m.name || '') + (m.map ? ' map' : '') + (m.transparent ? ' tr' : '') + (o.visible ? '' : ' HID')); } } });
    log('   new programs used by:', who.slice(0, 8).join(' || ')); const ck = nw.map((q) => String(q.cacheKey)); const old = P1.slice(0, p0).find((q) => q.name === nw[0].name && String(q.cacheKey).length === ck[0].length); if (old) { const a = String(old.cacheKey).split(','), c = ck[0].split(','); log('   key diff vs an old one:', a.map((x, i) => x !== c[i] ? i + ':' + x + '->' + c[i] : '').filter(Boolean).join(' ')); } }
  log(lab, '| frames', n, 'median', s[Math.floor(n / 2)].toFixed(1), 'ms | worst', worst, '| programs', p0, '->', progs());
};
await run('settling at the shut door (the dressing lands here)', 400);
await run('standing at the shut door', 60);
const it = b.interactables.find((x) => { try { return /steel door/i.test(typeof x.label === 'function' ? x.label() : x.label); } catch (e) { return false; } });
log('the door interactable:', !!it, it && (typeof it.label === 'function' ? it.label() : it.label));
let t0 = performance.now(); if (it && it.data && it.data.onActivate) it.data.onActivate(); else if (it && it.onActivate) it.onActivate(); log('unlock call', (performance.now() - t0).toFixed(1), 'ms | open', b.sewS().d2 ?? '?');
await run('the door swinging', 120);
log('lair warmed at the swing:', !!b.sewG().P.lairWarm);
await run('walking the passage', 90, (i) => b.sewSet(12.6, -30.8 - i * 0.015, 0, -0.1));
await run('the threshold: the rat', 90, (i) => b.sewSet(12.6, -32.15, 0.1, -0.2));
log('scare happened', !!b.sewG().P.scare || '(done)');
log('DONE');
