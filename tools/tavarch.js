/* THE TAVERN WINDOW'S ARCH, ITS INNER FACES (2026-11-27, "the open wall textures need fixing"): every face of the hall's own meshes in
 * the arch's reveal (beside and over the opening, from the railing's line to the cut, facing across the opening or down) — per mesh
 * and material: how many, and how stretched their texture is (texels per metre against the wall's 0.326 uv a metre, each way).
 *   PB_PORT=4243 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/tavarch.js' <out> */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
const RB = b.ROOM_BACK.tav; RB.load(); for (let i = 0; i < 400 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
b.clearRoomFlags(); RB.place(); for (let i = 0; i < 90; i++) { b.frame(1); await sleep(20); }
const T = b.THREE, W = b.TAV_WINS, X = -6000, Z = 12000, TW = b.scene.getObjectByName('tavWindowSill').parent;
TW.updateMatrixWorld(true);
const fl = b.tavInfoS().floor(X - 1.4, Z - 10, 810); const F = typeof fl === 'number' ? fl : fl.f;
const A = new T.Vector3(), B = new T.Vector3(), Cc = new T.Vector3(), n = new T.Vector3(), e1 = new T.Vector3(), e2 = new T.Vector3();
const rows = {};
TW.traverse((o) => {
  if (!o.isMesh || !o.geometry || !o.geometry.attributes.position || /tavWindow|tavOut|tavKeep|tavVista/.test(o.name) || o.userData.bwGhost) return;
  const G = o.geometry, P = G.attributes.position, U = G.attributes.uv, I = G.index, nf = (I ? I.count : P.count) / 3;
  for (let t = 0; t < nf; t++) {
    const ia = I ? I.getX(t * 3) : t * 3, ib = I ? I.getX(t * 3 + 1) : t * 3 + 1, ic = I ? I.getX(t * 3 + 2) : t * 3 + 2;
    A.fromBufferAttribute(P, ia).applyMatrix4(o.matrixWorld); B.fromBufferAttribute(P, ib).applyMatrix4(o.matrixWorld); Cc.fromBufferAttribute(P, ic).applyMatrix4(o.matrixWorld);
    const lx = (A.x + B.x + Cc.x) / 3 - X, ly = (A.y + B.y + Cc.y) / 3 - F, lz = (A.z + B.z + Cc.z) / 3 - Z;
    if (lz > -12.2 || lz < -13.7 || ly < -0.1 || ly > W.y1 + 1.2 || lx < W.x0 - 1.0 || lx > W.x1 + 1.0) continue;
    e1.subVectors(B, A); e2.subVectors(Cc, A); n.crossVectors(e1, e2); const area = n.length() / 2; if (area < 1e-5) continue; n.normalize();
    if (Math.abs(n.z) > 0.6) continue;                                   // (a face of the wall's front, not of its depth)
    let st = -1; if (U) { const ua = U.getX(ia), va = U.getY(ia), ub = U.getX(ib), vb = U.getY(ib), uc = U.getX(ic), vc = U.getY(ic); const uvA = Math.abs((ub - ua) * (vc - va) - (uc - ua) * (vb - va)) / 2; st = Math.sqrt(uvA / area) / 0.326; }
    const k = o.name + '|' + ((o.material && o.material.name) || '?');
    const R = rows[k] || (rows[k] = { n: 0, area: 0, st: [], ex: [] }); R.n++; R.area += area; if (st >= 0) R.st.push(st); if (R.ex.length < 3) R.ex.push([lx.toFixed(2), ly.toFixed(2), lz.toFixed(2), n.x.toFixed(1), n.y.toFixed(1)].join(','));
  }
});
for (const [k, R] of Object.entries(rows)) { R.st.sort((a, c) => a - c); log('REVEAL', k, '| faces', R.n, '| area', R.area.toFixed(2), 'm2 | uv density vs wall: median', (R.st[R.st.length >> 1] || 0).toFixed(3), 'min', (R.st[0] || 0).toFixed(3), '| e.g.', R.ex.join(' ; ')); }
log('DONE');
