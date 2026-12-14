/* THE BABY BEAST AND ITS LEG, CLOSE (2026-12-13, the owner: "make it look like he holds the leg right and biting it everythings clipped
 * through eachother"). The Enemy Log's likeness (`elogS.snap('crawlerBaby')`, dressed: `babyHoldLeg`) in `babyEat` at `&t=` (s), shot
 * close on its head and hands from the front, both sides and above; the head/jaw/hand bones and the leg's ends logged.
 *   PB_PORT=4247 PB_WAIT=300 sh tools/probe.sh 'evalFile&f=/tools/babyleg.js&t=0.6,1.6' <out> */
const Q = new URLSearchParams(location.search), E = b.elogS, T = b.THREE, k = 'crawlerBaby';
const ts = (Q.get('t') || '0.6').split(',').map(Number);
if (Q.get('old')) w.__babyLegOld = true;
w.__babyDbg = {};
for (let i = 0; i < 600 && !E.snap(k); i++) { E.ensure(k); b.frame(1); await sleep(40); }
const S = E.snap(k); if (!S) { log('NO SNAP'); throw new Error('no snap'); }
const root = S.root, R = b.renderer, SC = new T.Scene(); SC.background = new T.Color(0x1b1d22);
SC.add(new T.HemisphereLight(0xdfe6ff, 0x3a3028, 2.4)); const dl = new T.DirectionalLight(0xffffff, 2.2); dl.position.set(2, 4, 5); SC.add(dl);
SC.add(root); root.visible = true;
const tgt = root.children.length === 1 && root.children[0].type !== 'SkinnedMesh' ? root.children[0] : root;
const m = new T.AnimationMixer(tgt); const a = m.clipAction(S.clip); a.play();
const bones = {}; root.traverse((o) => { if (o.isBone) bones[o.name] = o; });
log('mouth bones', S.legU && S.legU.baby.mouth ? S.legU.baby.mouth.length : 0, 'fingers', S.legU && S.legU.fingers ? S.legU.fingers.length : 0, '| clip', S.clip.name, S.clip.duration.toFixed(2), '| head-ish bones', Object.keys(bones).filter((n) => /head|jaw|neck|spine\.00[56]|chin|teeth|tongue|lip/i.test(n)).join(' '));
const W = 420, H = 420; R.setPixelRatio(1); R.setSize(W, H, false);
const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g2 = cv.getContext('2d');
const pic = (name) => { g2.drawImage(R.domElement, 0, 0, R.domElement.width, R.domElement.height, 0, 0, W, H); const d = cv.toDataURL('image/jpeg', 0.86).split(',')[1], n = Math.ceil(d.length / 6000);
  for (let i = 0; i < n; i++) log('[IMG] ' + name + ' ' + i + '/' + n + ' ' + d.slice(i * 6000, (i + 1) * 6000)); };
const wp = (o) => o.getWorldPosition(new T.Vector3());
const f = (v) => v.x.toFixed(3) + ',' + v.y.toFixed(3) + ',' + v.z.toFixed(3);
let prev = 0;
for (const t of ts) {
  m.update(t - prev); prev = t; E.dress(S); root.updateMatrixWorld(true);
  const leg = S.legU && S.legU.baby && S.legU.baby.leg;
  const head = bones['DEF-spine.006'] || bones['ORG-spine.006'] || Object.values(bones).find((o) => /head/i.test(o.name));
  const jaw = Object.values(bones).find((o) => /jaw/i.test(o.name));
  const hp = head ? wp(head) : new T.Vector3();
  const lb = leg ? new T.Box3().setFromObject(leg) : null;
  log('t', t, '| head', head && head.name, f(hp), '| jaw', jaw ? jaw.name + ' ' + f(wp(jaw)) : '-', '| palmL', bones['DEF-palm02L'] ? f(wp(bones['DEF-palm02L'])) : '-', 'palmR', bones['DEF-palm02R'] ? f(wp(bones['DEF-palm02R'])) : '-',
    '| leg box', lb ? f(lb.min) + ' → ' + f(lb.max) : '-');
  { const D = w.__babyDbg, r3 = (a) => a ? a.map((x) => x.toFixed(3)).join(',') : '-'; log('  hold: mouth', r3(D.mouth), 'hands mid', r3(D.mid), 'D', r3(D.D), 'F', r3(D.F), 'yaw', D.yaw && D.yaw.toFixed(2));
    const ht = bones['DEF-spine.006'] || bones['DEF-spine.005'] || bones['DEF-neck'] ; const nk = Object.values(bones).find((o) => /neck|spine\.004/i.test(o.name)); log('  neck', nk && nk.name, nk && f(wp(nk)), '| model fwd (jaw - neck, flat)', nk && jaw ? f(wp(jaw).sub(wp(nk)).setY(0).normalize()) : '-'); }
  const bb = new T.Box3().setFromObject(root), c = bb.getCenter(new T.Vector3()), sz = bb.getSize(new T.Vector3());
  const look = hp.clone().lerp(c, 0.25), r = Math.max(sz.x, sz.y, sz.z) * 0.75;
  const fw = new T.Vector3(0, 0, 1).applyQuaternion(root.getWorldQuaternion(new T.Quaternion())); fw.y = 0; fw.normalize();
  const sd = new T.Vector3(fw.z, 0, -fw.x);
  for (const [nm, d, rr] of [['front', fw, r], ['left', sd, r], ['right', sd.clone().negate(), r], ['top', new T.Vector3(fw.x * 0.3, 1, fw.z * 0.3).normalize(), r], ['fq', fw.clone().add(sd).normalize(), r], ['wideF', fw.clone().add(sd.clone().multiplyScalar(-0.5)).normalize(), r * 2.4], ['wideS', sd.clone().add(new T.Vector3(0, 0.25, 0)).normalize(), r * 2.4]]) {
    const cam = new T.PerspectiveCamera(34, 1, 0.005, 50); cam.position.copy(look).addScaledVector(d, rr); cam.lookAt(look); cam.updateMatrixWorld(true);
    R.render(SC, cam); pic('bl_' + t + '_' + nm);
  }
}
log('DONE');
