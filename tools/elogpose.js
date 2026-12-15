/* an Enemy Log likeness in each of its stands (2026-12-13, the owner: "give the dark knight a better pose in the log too"):
 * the stand-in built as the log builds it, its clips listed and the one the log took named, then stills of the likeness in
 * the log's clip and in each of `&clips=` at `&t=` (seconds, default 0.4).
 *   PB_PORT=4247 PB_WAIT=150 sh tools/probe.sh 'evalFile&f=/tools/elogpose.js&k=darkKnight&clips=a,b' <out> */
const Q = new URLSearchParams(location.search), k = Q.get('k') || 'darkKnight', E = b.elogS, T = b.THREE;
const ts = (Q.get('t') || '0.4').split(',').map(Number);
let u = null;
for (let i = 0; i < 500 && !E.snap(k); i++) { E.ensure(k); const p = E.pend(k); if (p && typeof p === 'object') u = p; b.frame(1); await sleep(60); }
const S = E.snap(k);
if (u && u.dlrThumbTurn !== undefined) log('thumb turn deg', (u.dlrThumbTurn * 57.3).toFixed(1));
if (u) log('clips', Object.keys(u.clips || {}).map((n) => n + ':' + (u.clips[n].getClip ? u.clips[n].getClip().duration.toFixed(1) : '?')).join(' '), '| anim.idle', u.kind.anim && u.kind.anim.idle, '| alias', JSON.stringify(u.kind.alias || {}).slice(0, 200));
log('snap', !!S, 'clip', S && S.clip && S.clip.name);
if (S) {
  const R = b.renderer, SC = new T.Scene(); SC.background = new T.Color(0x1b1d22);
  SC.add(new T.HemisphereLight(0xdfe6ff, 0x3a3028, 2.2)); const dl = new T.DirectionalLight(0xffffff, 2.4); dl.position.set(2, 4, 5); SC.add(dl);
  const W = 300, H = 360; R.setPixelRatio(1); R.setSize(W, H, false);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g2 = cv.getContext('2d');
  const want = [['log', S.clip], ...(Q.get('clips') || '').split(',').filter(Boolean).map((n) => [n, u && u.clips[n] && u.clips[n].getClip()])];
  for (const [nm, clip] of want) for (const t of ts) {
    if (!clip && nm !== 'log') { log('no clip', nm); continue; }
    const root = S.root; SC.add(root); root.visible = true;
    const tgt = root.children[0] && root.type === 'Group' && root.children.length === 1 ? root.children[0] : root;
    const m = new T.AnimationMixer(tgt); if (clip) { m.clipAction(clip).play(); m.update(t); } if (E.dress) E.dress(S);
    root.updateMatrixWorld(true);
    const bb = new T.Box3().setFromObject(root, true), c = bb.getCenter(new T.Vector3()), sz = bb.getSize(new T.Vector3()), r = Math.max(sz.y, sz.x, sz.z) * 0.62 + 0.05;
    const cam = new T.PerspectiveCamera(32, W / H, 0.01, 500); cam.position.set(c.x + r * 0.9, c.y + r * 0.35, c.z + r * 2.9); cam.lookAt(c); cam.updateMatrixWorld(true);
    R.render(SC, cam); g2.drawImage(R.domElement, 0, 0, R.domElement.width, R.domElement.height, 0, 0, W, H);
    const d = cv.toDataURL('image/jpeg', 0.86).split(',')[1], n = Math.ceil(d.length / 6000);
    for (let i = 0; i < n; i++) log('[IMG] ' + nm + '_' + t + ' ' + i + '/' + n + ' ' + d.slice(i * 6000, (i + 1) * 6000));
    m.stopAllAction(); m.uncacheRoot(tgt); SC.remove(root);
  }
}
