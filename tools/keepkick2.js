/* (the keep's b3 and the spliff crate, kicked from 8 sides each until one breaks it; where the eye ended up each time, 2026-11-28) */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
const R = b.ROOM_BACK.keep; R.load(); for (let i = 0; i < 1500 && !R.ready(); i++) { b.frame(1); await sleep(30); } b.clearRoomFlags(); R.place(); for (let i = 0; i < 200; i++) { b.frame(1); await sleep(20); }
for (let i = 0; i < 200 && !b.keepStoresS().every((S) => S.mesh || S.dead); i++) { b.frame(1); await sleep(50); }
w.__clockOn(); const C = b.camera, T = b.THREE;
const tgts = [['b3', () => b.keepStoresS().find((S) => S.D.id === 'b3'), (o) => o.dead, (o) => o.box], ['crate', () => b.spliffState(), (o) => o.crateBroken, () => new T.Box3(new T.Vector3(-6004.65, 799.6, 6032.05), new T.Vector3(-6003.4, 800.6, 6033.4))]];
for (const [nm, get, gone, box] of tgts) {
  let done = false;
  for (let k = 0; k < 8 && !done; k++) {
    const B = box(get()), mid = B.getCenter(new T.Vector3()), a = k * Math.PI / 4, fx = Math.sin(a), fz = Math.cos(a);
    const want = new T.Vector3(mid.x + fx * 1.35, 0, mid.z + fz * 1.35), st = b.keepStandAtS(want.x, want.z, B.min.y + 1.0, 0.5);
    if (!st) { log(nm, k, 'no floor there'); continue; }
    C.position.set(want.x, st.f + 1.7, want.z); b.camBaseY = C.position.y; b.lookAt(mid.x, st.f + 0.4, mid.z);
    for (let i = 0; i < 6; i++) { w.__adv(1); }
    const moved = Math.hypot(C.position.x - want.x, C.position.z - want.z);
    b.lookAt(mid.x, st.f + 0.4, mid.z); b.KICK.cd = 0; b.stamina = 1; b.startKick(); for (let i = 0; i < 30; i++) w.__adv(1);
    done = !!gone(get());
    log(nm, 'side', k, 'floor', st.f.toFixed(2), 'eye pushed', moved.toFixed(2), 'm | broke', done, '| last world hit', JSON.stringify(b.KICK.lastWorld));
  }
}
log('DONE');
