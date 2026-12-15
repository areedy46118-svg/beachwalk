/* THE DEALER'S BODY (2026-12-14, the owner's screenshot: him folded upright on his knees after the kill — "check the dealers ragdoll he
 * fell all weird" … "put him onjolt"). Into the bunker as `bodysweep.js` enters it, the Jolt room waited for, him stood in its open middle
 * (the bleeding rig's 7.5 m of floor, `dealerfly.js`), killed from 1.6 m with a blow of power `&p=` (0.6), 4 s on the fake clock: which
 * ragdoll he got, how far and high his hips went, how he lies (his trunk's tilt off level, his hips and head over the floor, any joint
 * under it), and stills round him. `&old=1`: the old ragdoll, as before.
 *   PB_PORT=4266 PB_WAIT=500 sh tools/probe.sh 'evalFile&f=/tools/dealerrag.js&p=0.6' <out> */
const Q = new URLSearchParams(location.search), PW = +(Q.get('p') || 0.6);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true; b.fallbackLook = true;
const waitFor = async (f, cap = 1500) => { for (let i = 0; i < cap; i++) { let ok = false; try { ok = f(); } catch (e) {} if (ok) return true; b.frame(1); await sleep(30); } return false; };
const R = b.ROOM_BACK.bunker; R.load(); await waitFor(() => R.ready()); b.clearRoomFlags(); R.place();
for (let i = 0; i < 200; i++) { b.frame(1); await sleep(15); }
const jr = await waitFor(() => b.JROOMS().bunker && b.JROOMS().bunker.ready, 900); log('jolt room bunker', jr);
const d = b.mutants.find((x) => x.kind && x.kind.glb === 'assets/dealer.glb'); if (!d) { log('no dealer'); log('DONE'); }
else {
  if (Q.get('old')) d.kind = Object.assign({}, d.kind, { joltRag: false });
  w.__clockOn(); const F = (n = 1) => w.__adv(n);
  const T = b.THREE, RG = b.bleedRigG().R, gx = RG.position.x + 0.35 + (+Q.get('dx') || 0), gz = RG.position.z - 5.62, gy = d.g.position.y;
  d.g.position.set(gx, gy, gz + 2.0); d.st.atk = -1; d.g.rotation.y = +(Q.get('yaw') || 0);
  b.camera.position.set(gx, gy + 1.6, gz + 3.6); b.camBaseY = gy + 1.6; b.look(0, 0); F(2);
  const bone = (re) => { let h = null; d.model.traverse((o) => { if (o.isBone && !h && re.test(o.name)) h = o; }); return h; };
  const hip = bone(/hips|pelvis/i), head = bone(/head$/i) || bone(/head/i), neck = bone(/neck/i) || bone(/spine2/i);
  const p0 = hip.getWorldPosition(new T.Vector3());
  d.st.killP = PW; d.st.killOh = false; d.st.hpBefore = 1; d.st.hp = 1; b.killMutant(d);
  let mx = 0, up = 0; for (let i = 0; i < 240; i++) { F(1); const p = hip.getWorldPosition(new T.Vector3()); mx = Math.max(mx, Math.hypot(p.x - p0.x, p.z - p0.z)); up = Math.max(up, p.y - p0.y); if (i % 20 === 0) await sleep(5); }
  d.model.updateMatrixWorld(true);
  const fl = (v) => { const f = b.bunkerFloorAt ? b.bunkerFloorAt(v.x, v.z) : null; return f == null ? gy : f; };
  const H = hip.getWorldPosition(new T.Vector3()), N = neck.getWorldPosition(new T.Vector3()), Hd = head.getWorldPosition(new T.Vector3());
  const tilt = Math.asin(Math.min(1, Math.abs(N.y - H.y) / (N.distanceTo(H) || 1))) * 57.3;
  let under = 0, low = 9, lowN = ''; d.model.traverse((o) => { if (!o.isBone) return; const v = o.getWorldPosition(new T.Vector3()), g = v.y - fl(v); if (g < low) { low = g; lowN = o.name + ' (room floor ' + (v.y - gy).toFixed(2) + ', its floor ' + fl(v).toFixed(2) + ' vs ' + gy.toFixed(2) + ')'; } if (g < -0.05 && v.y - gy < -0.05) under++; });
  log('ragdoll', d.rag && d.rag.jr ? (d.rag.jr.frozen ? 'JOLT (frozen)' : 'JOLT') : d.rag ? 'old' : 'none', '| hips went', Math.hypot(H.x - p0.x, H.z - p0.z).toFixed(2), 'm (max', mx.toFixed(2) + ', up', up.toFixed(2) + ')',
    '| trunk tilt from level', tilt.toFixed(0) + '°', '| hips over floor', (H.y - fl(H)).toFixed(2), 'head', (Hd.y - fl(Hd)).toFixed(2), '| joints under the room floor', under, 'lowest', lowN, low.toFixed(2));
  { let mn = 9, n = 0, tot = 0; const v = new T.Vector3(), byB = {}; d.model.traverse((o) => { if (!o.isSkinnedMesh || !o.visible) return; const P = o.geometry.attributes.position;
      for (let i = 0; i < P.count; i += 2) { v.fromBufferAttribute(P, i); o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld); const g = v.y - gy; tot++; if (g < mn) mn = g; if (g < -0.04) { n++; let bw = 0, bi = 0; for (let k = 0; k < 4; k++) { const ww = o.geometry.attributes.skinWeight.getComponent(i, k); if (ww > bw) { bw = ww; bi = o.geometry.attributes.skinIndex.getComponent(i, k); } } const bn = o.skeleton.bones[bi].name; byB[bn] = Math.min(byB[bn] || 0, g); } } });
    const r3 = d.model.getObjectByName('mixamorigRightHandRing3_049') || null; let fr = ''; d.model.traverse((o) => { if (o.isBone && /RightHandRing[34]|RightHand$/.test(o.name)) fr += o.name + ' ' + (o.getWorldPosition(v).y - gy).toFixed(2) + ' s' + o.getWorldScale(new T.Vector3()).x.toFixed(2) + ' | '; });
    log('his skin: lowest vertex', mn.toFixed(2), 'm off the room floor;', n, 'of', tot, 'under it by 4 cm+ | ', fr, '| by bone:', Object.entries(byB).sort((a, c) => a[1] - c[1]).slice(0, 8).map((e) => e[0] + ' ' + e[1].toFixed(2)).join(', ')); }
  const C = b.camera, src = b.renderer.domElement;
  const grab = (name) => { b.renderer.render(b.scene, C); const c = w.document.createElement('canvas'); c.width = 420; c.height = Math.round(420 * src.height / src.width); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
    const s = c.toDataURL('image/jpeg', 0.8).split(',')[1], n = Math.ceil(s.length / 8000); for (let i = 0; i < n; i++) console.log('[PBIMG]', name, i + '/' + n, s.slice(i * 8000, (i + 1) * 8000)); };
  window.requestAnimationFrame = () => 0;
  for (const [k, a] of [[0, 0.6], [1, 2.2], [2, 3.8], [3, 5.4]]) { C.position.set(H.x + Math.sin(a) * 2.4, fl(H) + 1.5, H.z + Math.cos(a) * 2.4); b.lookAt(H.x, fl(H) + 0.3, H.z); F(1); grab('dr_' + k); }
  log('DONE');
}
