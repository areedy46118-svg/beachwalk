/* Brutus (knStrong) in the Enemy Log: which clip his likeness stands in, and is it the owner's sIdle (2026-12-13)
 *   PB_PORT=4247 PB_WAIT=120 sh tools/probe.sh 'evalFile&f=/tools/elogbrutus.js' <out> */
const E = b.elogS, k = 'knStrong';
let u = null;
for (let i = 0; i < 400 && !E.snap(k); i++) { E.ensure(k); const p = E.pend(k); if (p && typeof p === 'object') u = p; b.frame(1); await sleep(60); }
const S = E.snap(k);
if (u) log('stand-in clips', Object.keys(u.clips || {}).join(' '), '| anim.idle', u.kind.anim && u.kind.anim.idle, '| alias idle', u.kind.alias && u.kind.alias.idle, '| baked', (u.stkBakedA || []).join(' '));
log('snap', !!S, 'clip', S && S.clip && S.clip.name, 'baked', S && S.clip && !!S.clip._stkBaked, 'dur', S && S.clip && S.clip.duration.toFixed(2));
// and stills of the log's likeness in each stand he has: the owner's sIdle (the log's now), gIdle (his hold, the game's idle)
function Q0() { return new URLSearchParams(location.search).get('pics'); }
if (u && S && Q0()) {
  const T = b.THREE;
  const R = b.renderer, SC = new T.Scene(); SC.background = new T.Color(0x1b1d22);
  SC.add(new T.HemisphereLight(0xdfe6ff, 0x3a3028, 2.2)); const dl = new T.DirectionalLight(0xffffff, 2.4); dl.position.set(2, 4, 5); SC.add(dl);
  const W = 330, H = 390; R.setPixelRatio(1); R.setSize(W, H, false);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g2 = cv.getContext('2d');
  for (const [nm, clip] of [['sIdle', S.clip], ['gIdle', u.clips.gIdle.getClip()]]) {
    for (const t of [0.4, 1.9]) {
      const root = S.root; SC.add(root); root.visible = true;
      const m = new T.AnimationMixer(root.children[0] && root.type === 'Group' && root.children.length === 1 ? root.children[0] : root); m.clipAction(clip).play(); m.update(t);
      root.updateMatrixWorld(true);
      const bb = new T.Box3().setFromObject(root), c = bb.getCenter(new T.Vector3()), sz = bb.getSize(new T.Vector3()), r = Math.max(sz.y, sz.x, sz.z) * 0.62 + 0.05;
      const cam = new T.PerspectiveCamera(32, W / H, 0.01, 500); cam.position.set(c.x + r * 0.9, c.y + r * 0.35, c.z + r * 2.9); cam.lookAt(c); cam.updateMatrixWorld(true);
      R.render(SC, cam); g2.drawImage(R.domElement, 0, 0, R.domElement.width, R.domElement.height, 0, 0, W, H);
      const d = cv.toDataURL('image/jpeg', 0.86).split(',')[1], n = Math.ceil(d.length / 6000);
      for (let i = 0; i < n; i++) log('[IMG] ' + nm + '_' + t + ' ' + i + '/' + n + ' ' + d.slice(i * 6000, (i + 1) * 6000));
      m.stopAllAction(); SC.remove(root);
    }
  }
}
