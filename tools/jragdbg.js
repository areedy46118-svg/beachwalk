/* THE JOLT RAGDOLL, BODY AGAINST BONE (2026-11-28). The first castle; one farmer stood 1.8 m off you and kicked dead toward the nearest wall.
 * Each 4th frame for 2 s: is he a Jolt ragdoll; the hips' BODY (Jolt) and the hips BONE (drawn) and how far apart; the head's the same;
 * the hips body's speed; and whether the body's own path crossed the castle's mesh (a Jolt ray, last frame to this).
 *   PB_PORT=4294 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/jragdbg.js' <out> */
const ev = async (f) => w.eval(await (await fetch(f + '?' + Date.now())).text());
await ev('/tools/burntest.js'); await ev('/tools/fortboot.js');
log('boot', JSON.stringify(await w.__fortBoot()));
w.farmFightOff = true; try { b.farmCalm && b.farmCalm(); } catch (e) {}
for (let i = 0; i < 1500 && !(b.JPH && b.JPH.site); i++) { b.frame(1); await sleep(20); }
w.__clockOn();
const T = b.THREE, C = b.camera;
const fx = C.position.x, fz = C.position.z, feet = b.camBaseY - 1.7;
const u = b.mutSpawnTest(fx, fz - 1.8, 'farmer1', feet);
for (let i = 0; i < 600 && !(u.model && u.mixer); i++) { w.__adv(1); await sleep(8); }
for (let i = 0; i < 20; i++) w.__adv(1);
u.st.awake = true; u.st.cool = 99; u.st.hp = 1; u.lastHitMine = true;
b.lookAt(fx, feet + 1.0, fz - 1.8); for (let i = 0; i < 4; i++) w.__adv(1);
b.KICK.cd = 0; b.stamina = 1; b.startKick();
for (let i = 0; i < 30 && !u.rag; i++) w.__adv(1);
const r = u.rag; log('rag', !!r, 'jolt', !!(r && r.jr), r && r.jr ? 'segs ' + r.jr.segs.length + ' cons ' + r.jr.cons.length : '');
if (!r || !r.jr) { log('DONE'); throw 0; }
const J = b.JPH, seg = (re) => r.jr.segs.find((s) => re.test(s.q.name));
const H = seg(/Hips$/), Hd = seg(/Head$/);
const bp = new T.Vector3(), bq = new T.Quaternion(), bone = new T.Vector3(), last = new T.Vector3(); let lastOk = false;
const read = (s) => { const p = s.body.GetPosition(); bp.set(p.GetX() + J.o.x, p.GetY() + J.o.y, p.GetZ() + J.o.z); return bp; };
for (let f = 0; f < 120; f++) {
  w.__adv(1);
  if (f % 4) continue;
  const hb = read(H).clone(); H.q.bone.getWorldPosition(bone); const dh = hb.distanceTo(bone);
  const v = H.body.GetLinearVelocity(), sp = Math.hypot(v.GetX(), v.GetY(), v.GetZ());
  let cross = '';
  if (lastOk) { const d = new T.Vector3().subVectors(hb, last), L = d.length(); if (L > 0.01) { d.multiplyScalar(1 / L); const h = b.worldDrawnHit(last, d, L, 0.0); if (h) cross = ' BODY CROSSED ' + (h.hit.object.name || ''); } }
  last.copy(hb); lastOk = true;
  const hd = Hd ? read(Hd).clone() : null; const hbn = Hd ? Hd.q.bone.getWorldPosition(new T.Vector3()) : null;
  log(`f${f} hips body (${hb.x.toFixed(2)}, ${hb.y.toFixed(2)}, ${hb.z.toFixed(2)}) bone (${bone.x.toFixed(2)}, ${bone.y.toFixed(2)}, ${bone.z.toFixed(2)}) apart ${dh.toFixed(2)} | head body-bone ${hd ? hd.distanceTo(hbn).toFixed(2) : '-'} | hips speed ${sp.toFixed(1)} | active ${J.bi.IsActive(H.body.GetID())}${cross}`);
}
log('DONE');
