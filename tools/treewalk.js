/* WALKING INTO THE CASTLE'S TREE (2026-11-27, the owner: "MAKE SURE I DONT CLIP THROUGH THE TREE IN THE CASTLE"). Castle XIII's court
 * (the tree stands there: castle.md), every tree in its props:
 *   1  the trunk as drawn: its radius at body heights (the model's own vertices, the planter and the crown left out) against what
 *      `cpPushPlayer` holds you off at (0.28 of `trunk` + your body);
 *   2  walked into, by the real keys, from 16 ways round, walking, running, a slide and a jump: how near the eye came to the trunk's
 *      middle, against the drawn trunk's radius.
 *   PB_PORT=4275 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/treewalk.js' <out> */
const ev = async (f) => w.eval(await (await fetch(f + '?' + Date.now())).text());
await ev('/tools/burntest.js'); await ev('/tools/fortboot.js');
log('boot', JSON.stringify(await w.__fortBoot()));
b.fallbackLook = true;
for (let i = 0; i < 1500 && !(b.CP.sites.fort && b.CP.sites.fort.built); i++) { b.frame(1); await sleep(20); }
w.farmFightOff = true; try { b.farmCalm && b.farmCalm(); } catch (e) {}
w.__clockOn();
const C = b.camera, key = (code, on) => w.dispatchEvent(new w.KeyboardEvent(on ? 'keydown' : 'keyup', { code, key: code }));
const sites = ['fort', 'c13'].map((id) => b.CP.sites[id]).filter((s) => s && s.built);
for (const s of sites) { const n = {}; for (const P of s.props) n[P.kind.name] = (n[P.kind.name] || 0) + 1; log('site', s.id, JSON.stringify(n)); }
const trees = []; for (const s of sites) for (const P of s.props) if (/^mpTree/.test(P.kind.name) && !P.dead) trees.push(P);
log('sites', sites.map((s) => s.id).join(','), '| trees', trees.length, trees.map((P) => P.kind.name + '@' + P.site + ' ' + P.x.toFixed(1) + ',' + P.z.toFixed(1)).join(' '));
const out = [];
for (const P of trees) {
  const k = P.kind, top = b.cpPlanterTop ? b.cpPlanterTop(P) - P.y : 0.48;
  // 1: the drawn trunk, by height band, from the model's vertices inside the planter's rim
  const bands = [];
  k.parts.forEach((part, pi) => {
    const A = part.geo.attributes.position, mn = (part.mat && (part.mat.name || (part.mat.map && part.mat.map.name))) || '?';
    const per = [];
    for (const [y0, y1] of [[0.0, 0.6], [0.6, 1.2], [1.2, 1.8], [1.8, 2.4]]) {
      let rmax = 0, rmin = 99, n = 0; const R = k.K.trunk * 0.8;
      for (let i = 0; i < A.count; i++) { const x = A.getX(i), y = A.getY(i) - top, z = A.getZ(i), d = Math.hypot(x, z); if (y < y0 || y > y1 || d > R) continue; if (d > rmax) rmax = d; if (d < rmin) rmin = d; n++; }
      per.push(n ? `${y0}-${y1}: ${rmin.toFixed(2)}..${rmax.toFixed(2)} (${n})` : `${y0}-${y1}: -`);
    }
    bands.push(`part ${pi} [${mn}, ${A.count} verts]: ${per.join(', ')}`);
  });
  const held = k.K.trunk * 0.28;
  out.push(`${k.name} at ${P.site}: rim ${top.toFixed(2)} m up, planter ${k.K.trunk} |\n    ${bands.join('\n    ')}\n    held off at ${held.toFixed(2)} + your body`);
  // 2: into it, by the keys
  const TC = b.cpTrunkCircles(P).map((t) => ({ ...t })); out.push('  the drawn trunk, three circles (m from the planter middle, radius): ' + JSON.stringify(b.cpTrunkLocal(P)) );
  const T0 = TC[1] || TC[0];
  const floorY = () => b.camBaseY;
  // (and the circle is where the drawn wood is: the meshes the scene draws with this kind's trunk geometry, their vertices at body height
  // put through the mesh's own matrixWorld (an instance's too) — their middle, against the circle's)
  { const geos = new Set(k.parts.map((q) => q.geo)), found = []; const v = new b.THREE.Vector3(), M = new b.THREE.Matrix4(), top = b.cpPlanterTop(P);
    b.scene.updateMatrixWorld(true);
    b.scene.traverse((o) => { if (!o.isMesh || !geos.has(o.geometry)) return; const n = o.isInstancedMesh ? o.count : 1;
      for (let ii = 0; ii < n; ii++) { M.copy(o.matrixWorld); if (o.isInstancedMesh) { const Mi = new b.THREE.Matrix4(); o.getMatrixAt(ii, Mi); M.multiply(Mi); }
        let sx = 0, sz = 0, cnt = 0; const A = o.geometry.attributes.position, R = k.K.trunk * 0.8;
        for (let q = 0; q < A.count; q++) { if (Math.hypot(A.getX(q), A.getZ(q)) > R) continue; v.fromBufferAttribute(A, q).applyMatrix4(M); if (v.y < top + 0.85 || v.y > top + 1.35) continue; sx += v.x; sz += v.z; cnt++; }
        if (cnt) found.push(`${o.name || 'mesh'}${o.isInstancedMesh ? '#' + ii : ''}: wood at (${(sx / cnt).toFixed(2)}, ${(sz / cnt).toFixed(2)}) n ${cnt}`); } });
    out.push(`  the circle's middle (${T0.x.toFixed(2)}, ${T0.z.toFixed(2)}) | drawn: ${found.join('; ') || 'NO MESH FOUND'}`); }
  const rows = [];
  for (const mode of ['walk', 'run', 'slide', 'jump']) {
    let worst = 99, worstA = 0, deepest = -9;
    for (let j = 0; j < 16; j++) {
      const a = j / 16 * Math.PI * 2, D = 3.2;
      ['KeyW', 'ShiftLeft', 'KeyC', 'Space'].forEach((c) => key(c, false)); for (let i = 0; i < 4; i++) w.__adv(1);
      if (b.state().crouching) { key('KeyC', true); w.__adv(2); key('KeyC', false); w.__adv(8); }
      C.position.set(T0.x + Math.sin(a) * D, P.y + 1.7, T0.z + Math.cos(a) * D); b.camBaseY = C.position.y; b.velocity && b.velocity.set(0, 0, 0);
      for (let i = 0; i < 6; i++) { b.lookAt(T0.x, C.position.y, T0.z); w.__adv(1); }
      key('KeyW', true); if (mode !== 'walk') key('ShiftLeft', true);
      for (let i = 0; i < 120; i++) {
        b.lookAt(T0.x, C.position.y, T0.z);
        if (mode === 'slide' && i === 14) { key('KeyC', true); } if (mode === 'slide' && i === 16) key('KeyC', false);
        if (mode === 'jump' && i === 10) key('Space', true); if (mode === 'jump' && i === 13) key('Space', false);
        w.__adv(1);
        let inside = -9; for (const t of TC) inside = Math.max(inside, t.r + b.FORT_BODY - Math.hypot(C.position.x - t.x, C.position.z - t.z));
        const d = Math.hypot(C.position.x - T0.x, C.position.z - T0.z);
        if (d < worst) { worst = d; worstA = a; }
        if (inside > deepest) deepest = inside;
      }
    }
    ['KeyW', 'ShiftLeft', 'KeyC', 'Space'].forEach((c) => key(c, false));
    rows.push(`${mode} nearest the trunk's middle ${worst.toFixed(2)} m (from ${(worstA * 57.3).toFixed(0)}°), deepest into the drawn trunk (with your body) ${Math.max(0, deepest).toFixed(3)} m`);
  }
  out.push(`  walked into it, 16 ways each: ${rows.join(' | ')}`);
}
for (const r of out) log(r);
log('DONE');
