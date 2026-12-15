/* WHEN HE KILLS YOU (2026-12-14, the owner: "sometimes when he killls me his body folds backwards way too much like a glitch"). Castle XIII
 * as a game (dev off), his scene marked seen, you stood `&d` m in front of him at 1 health, still; he wakes and kills you. From the blow
 * on, every frame: how far his trunk leans back (pelvis to neck against up, + is back), his neck and head over that, the clip with the
 * most weight, his swing and whether he is a ragdoll; stills at the worst lean. `&n` runs (a new one stands you again).
 *   PB_PORT=4266 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/stkkillme.js' <out> */
const Q = new URLSearchParams(location.search);
const grab = (name, W = 480) => {
  const src = b.renderer.domElement, c = document.createElement('canvas'); c.width = W; c.height = Math.round(W * src.height / src.width);
  const g = c.getContext('2d'); g.drawImage(src, 0, 0, c.width, c.height);
  const d = c.toDataURL('image/jpeg', 0.8).split(',')[1], n = Math.ceil(d.length / 8000);
  for (let i = 0; i < n; i++) console.log('[PBIMG]', name, i + '/' + n, d.slice(i * 8000, (i + 1) * 8000));
};
w.eval(await (await fetch('/tools/minotaur.js?' + Date.now())).text());
await w.__mnGate(4.5);
w.eval(await (await fetch('/tools/c13shot.js?' + Date.now())).text());
for (let i = 0; i < 120 && !b.c13State().ready; i++) { await sleep(300); w.__c13Step(2); }
b.skipTakes(); await w.__c13Go(); b.skipTakes();
b.settings.devMode = false;
const ready = () => { const K = b.knUnitsS(); return K.length >= 1 && K.every((k) => k.model && !(k.clipsPending > 0) && k.natDone) && b.stkS().arm; };
for (let i = 0; i < 1500 && !ready(); i++) { w.__c13Step(1); if (i % 4 === 0) await sleep(30); }
const u = b.stkS().u, P = u.g.position, cam = b.camera.position, TB = b.TB3;
b.stkSeenSet(true);
const bn = (n) => { let r = null; u.model.traverse((o) => { if (!r && o.isBone && o.name.endsWith(n)) r = o; }); return r; };
const B = { pel: bn('Pelvis'), sp3: bn('Spine_03'), neck: bn('Neck'), head: bn('Head') };
const v0 = new TB.Vector3(), v1 = new TB.Vector3(), v2 = new TB.Vector3(), v3 = new TB.Vector3();
const lean = (a, c) => { const fx = Math.sin(u.g.rotation.y), fz = Math.cos(u.g.rotation.y); const dx = c.x - a.x, dy = c.y - a.y, dz = c.z - a.z; return Math.atan2(-(dx * fx + dz * fz), dy) * 180 / Math.PI; };
const top = () => { let best = null, wt = 0; for (const k in u.clips || {}) { const a = u.clips[k], e = a.getEffectiveWeight(); if (a.isRunning() && e > wt) { wt = e; best = k; } } return best ? best + ' ' + wt.toFixed(2) : '-'; };
const runs = +(Q.get('n') || 1), D = +(Q.get('d') || 2.6), MOVES = (Q.get('moves') || '').split(',').filter(Boolean);
const use0 = Object.assign({}, u.kind.use);
for (let r = 0; r < runs; r++) {
  const fx = Math.sin(u.g.rotation.y), fz = Math.cos(u.g.rotation.y);
  cam.set(P.x + fx * D, P.y + 1.7, P.z + fz * D); b.camBaseY = P.y + 1.7; b.lookAt(P.x, P.y + 1.6, P.z);
  if (MOVES.length) { const m = MOVES[r % MOVES.length]; for (const k in u.kind.use) u.kind.use[k] = k === m ? 1 : 0; log('run', r, 'only', m); }
  b.setHp(1);
  let dead = -1, worst = { l: -99 }, log1 = [], pre = [];
  for (let f = 0; f < 60 * 40; f++) {
    w.__c13Step(1); if (f % 6 === 0) await sleep(4);
    if (dead < 0) { u.model.updateMatrixWorld(true); B.pel.getWorldPosition(v0); B.neck.getWorldPosition(v1); B.head.getWorldPosition(v3); pre.push([lean(v0, v1), lean(v1, v3), u.st.swing, +(u.st.atk ?? -1).toFixed(2)]); if (pre.length > 90) pre.shift();
      b.lookAt(P.x, P.y + 1.6, P.z); if (b.state().hp <= 0 || b.state().dying) { dead = f; const pm = pre.reduce((a, c) => (c[0] > a[0] ? c : a), [-99]); log('run', r, 'the 1.5 s before: worst back lean', pm[0].toFixed(0) + '°, neck', (pm[1] || 0).toFixed(0) + '°,', pm[2], 'atk', pm[3], '| at the blow', pre.length ? pre[pre.length - 1].map((x) => (typeof x === 'number' ? x.toFixed(0) : x)).join(' ') : '-'); log('run', r, 'you died at', (f / 60).toFixed(2), 's, his swing', u.st.swing, 'atk', (u.st.atk || 0).toFixed(2), 'clip', top()); } continue; }
    const k = f - dead; if (k > 200) break;
    u.model.updateMatrixWorld(true);
    B.pel.getWorldPosition(v0); B.neck.getWorldPosition(v1); B.sp3.getWorldPosition(v2); B.head.getWorldPosition(v3);
    const lt = lean(v0, v1), ln = lean(v1, v3);
    if (lt > worst.l) worst = { l: lt, ln, k, clip: top(), sw: u.st.swing, atk: u.st.atk, rag: !!u.rag, down: u.st.down };
    if (k % 6 === 0) log1.push(`${(k / 60).toFixed(2)} trunk ${lt.toFixed(0)} neck ${ln.toFixed(0)} ${top()} atk ${(u.st.atk ?? -1).toFixed(2)} ${u.st.swing || ''}${u.rag ? ' RAG' : ''}${u.st.down > 0 ? ' DOWN' : ''}`);
    if (k === 30 || k === 90) grab('r' + r + '_k' + k);
  }
  log('run', r, 'after you fell, every 0.1 s:', log1.join(' | '));
  log('run', r, 'worst back lean', worst.l.toFixed(0) + '°', 'neck over it', (worst.ln || 0).toFixed(0) + '°', 'at', ((worst.k || 0) / 60).toFixed(2), 's, clip', worst.clip, 'swing', worst.sw, 'atk', worst.atk, 'rag', worst.rag, 'down', worst.down);
}
for (const k in use0) u.kind.use[k] = use0[k];
log('errors', JSON.stringify((w.__pbErrs || []).slice(0, 5)));
log('DONE');
