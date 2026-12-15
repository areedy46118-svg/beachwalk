/* the Dealer's left thumb (2026-12-13, the owner: "make his left thumb not stick out ... in the fight his thumb should be down"):
 * the log's copy in his stand and in a few fight clips; the angle between the thumb's line and the index finger's, and a close
 * still of the hand from his front and his left. `&off=1` sets `__dlrThumbOff` first (the clips as they were).
 *   PB_PORT=4247 PB_WAIT=150 sh tools/probe.sh 'evalFile&f=/tools/dlrthumb.js' <out> */
const Q = new URLSearchParams(location.search); if (Q.get('off')) w.__dlrThumbOff = true;
const E = b.elogS, T = b.THREE, k = 'dealer';
let u = null;
for (let i = 0; i < 500 && !E.snap(k); i++) { E.ensure(k); const p = E.pend(k); if (p && typeof p === 'object') u = p; b.frame(1); await sleep(60); }
const S = E.snap(k); if (!S || !u) { log('no dealer'); } else {
  const root = S.root, find = (re) => { let x = null; root.traverse((o) => { if (!x && o.isBone && re.test(o.name)) x = o; }); return x; };
  const hand = find(/LeftHand_\d+$/), t1 = find(/LeftHandThumb1_\d+$/), t3 = find(/LeftHandThumb(4|3)_\d+$/), i1 = find(/LeftHandIndex1_\d+$/), i3 = find(/LeftHandIndex(4|3)_\d+$/);
  const R = b.renderer, SC = new T.Scene(); SC.background = new T.Color(0x1b1d22);
  SC.add(new T.HemisphereLight(0xdfe6ff, 0x3a3028, 2.6)); const dl = new T.DirectionalLight(0xffffff, 2.4); dl.position.set(2, 4, 5); SC.add(dl);
  const W = 260, H = 260; R.setPixelRatio(1); R.setSize(W, H, false);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g2 = cv.getContext('2d');
  SC.add(root); root.visible = true;
  const tgt = root.children[0] && root.type === 'Group' && root.children.length === 1 ? root.children[0] : root;
  for (const [nm, t] of [['idleSrc', 0.5], ['idleSrc', 1.3], ['attackSide', 0.6], ['walk', 0.4], ['attackDown', 0.8]]) {
    const clip = u.clips[nm] && u.clips[nm].getClip(); if (!clip) { log('no', nm); continue; }
    const m = new T.AnimationMixer(tgt); m.clipAction(clip).play(); m.update(t); root.updateMatrixWorld(true);
    const wp = (o) => o.getWorldPosition(new T.Vector3());
    const ang = wp(t3).sub(wp(t1)).normalize().angleTo(wp(i3).sub(wp(i1)).normalize()) * 57.3;
    log(nm, t, 'thumb to index', ang.toFixed(1), 'deg');
    const hp = wp(hand), side = [[0, 0.15, 1.3], [1.3, 0.15, 0]];
    for (let s = 0; s < 2; s++) {
      const cam = new T.PerspectiveCamera(32, 1, 0.01, 50); cam.position.set(hp.x + side[s][0], hp.y + side[s][1], hp.z + side[s][2]); cam.lookAt(hp); cam.updateMatrixWorld(true);
      R.render(SC, cam); g2.drawImage(R.domElement, 0, 0, R.domElement.width, R.domElement.height, 0, 0, W, H);
      const d = cv.toDataURL('image/jpeg', 0.88).split(',')[1], n = Math.ceil(d.length / 6000);
      for (let i = 0; i < n; i++) log('[IMG] ' + nm + '_' + t + '_' + s + ' ' + i + '/' + n + ' ' + d.slice(i * 6000, (i + 1) * 6000));
    }
    m.stopAllAction(); m.uncacheRoot(tgt);
  }
}
