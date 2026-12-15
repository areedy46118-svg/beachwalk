/* HIS KNOCKDOWN, FLOAT AND LAG (2026-12-14, the owner: "his knock down is not right he keeps floating and lagging fix it so its perfect").
 * The dev teleport, the fight on, `mutKnockdown` on him, and every frame of the game's clock till he is up and 1 s more: his group's
 * height over the floor under him (cm), `dfLift`, his skin's lowest point over it (cm), his hips' move that frame (cm — a stutter is a
 * spike), the clip with the most weight, the game ms of the frame; then the worst of each. `&far=1` knocks him on the podium's slope.
 *   PB_PORT=4266 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/scgknock2.js' <out> */
b.settings.devMode = true; { const ow = w.console.warn.bind(w.console), oe = w.console.error.bind(w.console); w.console.warn = (...a) => { console.log('[PB] WARN', ...a.map(String)); ow(...a); }; w.console.error = (...a) => { console.log('[PB] ERR', ...a.map(String)); oe(...a); }; w.addEventListener('error', (e) => console.log('[PB] ERR', e.message)); }
for (let i = 0; i < 300 && !b.state; i++) await sleep(50);
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.devTeleportTemple();
for (let i = 0; i < 900 && !(b.KING.u && b.KING.u.ready && b.KING.u.kgMeasured); i++) { b.frame(1); await sleep(50); }
w.__clockOn(); const F1 = (n = 1) => w.__adv(n); b.introDone = true;
const u = b.KING.u, M = u.model, T = b.THREE;
b.KING.mode = 'fight'; u.st.alive = true; u.g.visible = true;
for (let f = 0; f < 60; f++) { F1(); if (f % 20 === 0) await sleep(10); }
const body = []; M.traverse((o) => { if (o.isSkinnedMesh) body.push(o); });
const v = new T.Vector3(), hp = new T.Vector3(), hp0 = new T.Vector3();
const low = () => { let m = Infinity; for (const o of body) { o.skeleton.update(); const n = o.geometry.attributes.position.count; for (let i = 0; i < n; i += 7) { o.getVertexPosition(i, v); v.applyMatrix4(o.matrixWorld); if (v.y < m) m = v.y; } } return m; };
const hips = M.getObjectByName('Character1_Hips');
const top = () => { let best = '-', wt = 0; for (const k in u.clips || {}) { const a = u.clips[k], e = a.getEffectiveWeight(); if (a.isRunning() && e > wt) { wt = e; best = k; } } return best + ' ' + wt.toFixed(2); };
const runs = (new URLSearchParams(location.search).get('runs') || '0,1,2').split(',').map(Number);
const gp0 = new T.Vector3();
for (const r of runs) {
  w.__kingDownOld = r === 0;
  if (r === 2) { const p = u.g.position; p.x += 6; p.z += 4; }
  { const p = u.g.position, C = b.camera, a = u.g.rotation.y; C.position.set(p.x + Math.sin(a) * 4, p.y + 1.7, p.z + Math.cos(a) * 4); b.camBaseY = C.position.y; b.lookAt(p.x, p.y + 2, p.z); }
  for (let f = 0; f < 40; f++) { b.KING.mode = 'fight'; u.st.down = 0; u.st.puppet = false; F1(); if (f % 20 === 0) await sleep(5); }
  b.KING.mode = 'fight'; u.st.puppet = false; u.st.atk = -1; u.st.stun = 0; u.st.recoil = 0; b.mutKnockdownS(u);
  const rows = []; let worst = { up: -1e9, dn: 1e9, jump: 0, ms: 0 }, upF = -1; hips.getWorldPosition(hp0);
  for (let f = 0; f < 400; f++) {
    const t0 = performance.now(); F1(); const ms = performance.now() - t0;
    M.updateMatrixWorld(true); const p = u.g.position, fl = b.kFloorS(p.x, p.z), gy = Math.round((p.y - fl) * 100), lo = Math.round((low() - fl) * 100);
    hips.getWorldPosition(hp); const j = Math.round(hp.distanceTo(hp0) * 100); hp0.copy(hp);
    const gj = Math.round(u.g.position.distanceTo(gp0) * 100); gp0.copy(u.g.position);
    if (j > 20 && f > 1) { const ak = u.clips && u.clips.sKnock, ar = u.clips && u.clips.sRise; log('    JUMP f' + f, 'hips', j, 'cm, group', gj, 'cm | sKnock t', ak ? ak.time.toFixed(3) + '/' + ak.getClip().duration.toFixed(3) + ' w' + ak.getEffectiveWeight().toFixed(2) : '-', '| sRise t', ar ? ar.time.toFixed(3) + ' w' + ar.getEffectiveWeight().toFixed(2) : '-', '| model y', u.model.position.y.toFixed(2), 'hips local', hips.position.toArray().map((x) => x.toFixed(1)).join(','), '| mode', b.KING.mode, 'down', (u.st.down || 0).toFixed(3)); }
    rows.push(`${f}:${gy}/${(u.dfLift || 0).toFixed(2)}/${lo}/${j}/${top().split(' ')[0]}/${b.KING.mode}/${(u.st.down || 0).toFixed(2)}`);
    if (lo > worst.up && (u.st.down || 0) > 0) worst.up = lo; if (lo < worst.dn) worst.dn = lo; if (j > worst.jump && f > 1) { worst.jump = j; worst.jf = f; } if (ms > worst.ms) worst.ms = ms;
    if (f % 30 === 0) await sleep(5);
    if (!((u.st.down || 0) > 0)) { if (upF < 0) upF = f; if (f - upF > 60) break; }
  }
  log('run', r, r === 0 ? '(THE OLD WAY)' : r === 2 ? '(moved 7 m)' : '(new)', '| frame: group cm over floor / dfLift / skin low cm / hips move cm / clip');
  for (let i = 0; i < Math.min(rows.length, 230); i += 3) if (i < 200 || i % 12 === 0) log('  ', rows.slice(i, i + 3).join(' '));
  log('run', r, 'worst: skin highest while down', worst.up, 'cm | lowest', worst.dn, 'cm | hips jump', worst.jump, 'cm at frame', worst.jf, '| frame ms', worst.ms.toFixed(1), '| up at frame', upF);
}
log('DONE');
