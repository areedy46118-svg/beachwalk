/* HIS KNOCKDOWN AS THE GAME PLAYS IT (2026-12-11, the owner: "make sure the knockdown and get up hes not clipping through the ground"):
 * the dev teleport, the fight on, `mutKnockdown` on him, and every frame of the game's own clock till he is up: his skinned body's
 * lowest point (every 3rd vertex) and the axe's against the floor under him (cm, minus = under it), what clip he plays. `&torn=1`: the
 * hook's tearing-down instead (`kingTornStart`). */
b.settings.devMode = true;
for (let i = 0; i < 300 && !b.state; i++) await sleep(50);
b.devTeleportTemple();
for (let i = 0; i < 900 && !(b.KING.u && b.KING.u.ready && b.KING.u.kgMeasured); i++) { b.frame(1); await sleep(50); }
const u = b.KING.u, M = u.model, T = b.THREE, TORN = new URLSearchParams(location.search).get('torn') === '1';
b.KING.mode = 'fight'; u.st.alive = true; u.g.visible = true;
for (let f = 0; f < 60; f++) { b.frame(1); if (f % 20 === 0) await sleep(10); }
const body = [], axe = []; M.traverse((o) => { if (o.isSkinnedMesh) body.push(o); else if (o.isMesh && /axe/i.test(o.name)) axe.push(o); });
const v = new T.Vector3();
const lowBy = (list) => { const R = {}; for (const o of list) { const n = o.geometry.attributes.position.count, si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight, bs = o.skeleton.bones;
  for (let i = 0; i < n; i += 3) { o.getVertexPosition(i, v); v.applyMatrix4(o.matrixWorld); let bj = 0, bw = -1; for (let c = 0; c < 4; c++) { const w = sw.getComponent(i, c); if (w > bw) { bw = w; bj = si.getComponent(i, c); } }
    const g = (bs[bj] ? bs[bj].name : '?').replace('Character1_', '').replace(/(Wing|Feathers|Tail|IndexFinger|MFinger|Pinky|SubPinky|Thumb|Toe).*/, '$1'); if (!(g in R) || v.y < R[g]) R[g] = v.y; } } return R; };
const low = (list, sk) => { let m = Infinity; for (const o of list) { const n = o.geometry.attributes.position.count; for (let i = 0; i < n; i += 3) { if (sk) o.getVertexPosition(i, v); else v.fromBufferAttribute(o.geometry.attributes.position, i); v.applyMatrix4(o.matrixWorld); if (v.y < m) m = v.y; } } return m; };
const PC = u.kind.postClip, TM = []; u.kind.postClip = (uu, sv) => { const t0 = performance.now(); PC(uu, sv); if ((uu.st.down || 0) > 0 || b.KING.mode === 'torn') TM.push(performance.now() - t0); };
if (TORN) b.kingTornStart(u); else { b.KING.mode = 'fight'; u.st.atk = -1; b.mutKnockdownS(u); }
let WORST = null, EST = null; const out = [], X = [], C = []; let lowest = 1e9, at = -1, axeLow = 1e9;
for (let f = 0; f < 240; f++) { b.frame(1);
  if (f % 3 === 0) { M.updateMatrixWorld(true); for (const o of body) o.skeleton.update(); const fl = b.kFloorS(u.g.position.x, u.g.position.z);
    const bl = Math.round((low(body, true) - fl) * 100), al = Math.round((low(axe, false) - fl) * 100); out.push(bl); X.push(al);
    if (bl < lowest) { lowest = bl; at = f; const fl2 = fl, R = lowBy(body); const D = u.kdf; EST = D ? D.chains.map((C) => { let m = 1e9, nm = ''; for (const [bb, vv] of C[0].pts) { const y = v.copy(vv).applyMatrix4(bb.matrixWorld).y; if (y < m) { m = y; nm = bb.name; } } return C[0].b.name + ' ' + Math.round((m - fl2) * 100) + ' (' + nm + ')'; }).join(', ') : '-'; WORST = Object.entries(R).map(([k, y]) => [k, Math.round((y - fl2) * 100)]).sort((x, y) => x[1] - y[1]).slice(0, 8); } axeLow = Math.min(axeLow, al); const cn = u.cur ? u.cur.getClip().name : '-'; if (C[C.length - 1] !== cn) C.push(cn); }
  if (f % 30 === 0) await sleep(5);
  if (!TORN && !((u.st.down || 0) > 0) && f > 30) break; }
log(TORN ? 'torn down' : 'knocked down', '| body cm off the floor every 3 frames:', out.join(' '));
log('axe:', X.join(' '));
log('at his lowest, each part\'s lowest (cm):', JSON.stringify(WORST), '| what the fix sees:', EST); TM.sort((x, y) => x - y); log('his layers while down: ms a frame median', (TM[TM.length >> 1] || 0).toFixed(2), '| worst', (TM[TM.length - 1] || 0).toFixed(2), '| frames', TM.length, '| first (reads his skin once)', (TM.length ? Math.max(...TM.slice(0, 2)) : 0).toFixed(1)); u.kind.postClip = PC; log('lowest body', lowest, 'cm at frame', at, '| axe lowest', axeLow, '| clips', C.join(' > '), '| model y', M.position.y.toFixed(3));
