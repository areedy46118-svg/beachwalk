/* THE KEEP'S STORES AS THE CASTLE'S (2026-11-28): the keep loaded; how many were lifted and stood in; stills of the pier from the
 * spawn (before); then each kicked by the real kick from 1.2 m (`startKick`) — broken or not, boards made — and a still after.
 *   PB_PORT=4300 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/keepstoretest.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
const R = b.ROOM_BACK.keep; R.load(); for (let i = 0; i < 1500 && !R.ready(); i++) { b.frame(1); await sleep(30); } b.clearRoomFlags(); R.place(); for (let i = 0; i < 200; i++) { b.frame(1); await sleep(20); }
for (let i = 0; i < 200 && !b.keepStoresS().every((S) => S.mesh || S.dead); i++) { b.frame(1); await sleep(50); }
w.__clockOn(); const C = b.camera, T = b.THREE;
const L = b.keepStoresS(); log('stores lifted', L.length, 'stood in', L.filter((S) => S.mesh).length, L.map((S) => S.D.id + ':' + (S.kind && S.kind.name) + ' scale ' + (S.scale ? S.scale.x.toFixed(2) + '/' + S.scale.y.toFixed(2) : '-')).join(', '));
const p0 = C.position.clone();
const still = (nm, from, at) => { C.position.copy(from); b.camBaseY = from.y; b.lookAt(at.x, at.y, at.z); w.__adv(2); C.position.copy(from); b.lookAt(at.x, at.y, at.z); C.updateMatrixWorld(true); b.renderer.render(b.scene, C); shot(nm, 480, 1.0); };
still('ks_spawn_before', p0, new T.Vector3(-6003.0, 800.6, 6031.5));
still('ks_far_before', new T.Vector3(-6001.5, p0.y + 0.3, 6022), new T.Vector3(-6001.5, 800.8, 6015));
let broke = 0;
for (const S of L) {
  if (S.dead || !S.mesh) continue;
  const mid = S.box.getCenter(new T.Vector3());
  // stand 1.2 m off it on the side nearest the spawn's line, at the deck
  const dx = p0.x - mid.x, dz = p0.z - mid.z, dl = Math.hypot(dx, dz) || 1;
  const n0 = b.shBoardsS.length;
  C.position.set(mid.x + dx / dl * 1.3, S.box.min.y + 1.6, mid.z + dz / dl * 1.3); b.camBaseY = C.position.y; b.lookAt(mid.x, S.box.min.y + 0.4, mid.z);
  for (let i = 0; i < 6; i++) w.__adv(1);
  b.KICK.cd = 0; b.stamina = 1; b.startKick(); for (let i = 0; i < 30; i++) w.__adv(1);
  if (S.dead) broke++;
  log(`  ${S.D.id} ${S.kind.name}: ${S.dead ? 'BROKE' : 'stood'} | boards ${b.shBoardsS.length - n0}`);
}
for (const S of L) if (!S.dead && S.mesh) b.smashKeepStoreS(S, 8);
{ const st0 = b.spliffState ? b.spliffState() : null; C.position.set(-6004.03 + 1.3, 801.9, 6032.70 + 0.4); b.camBaseY = C.position.y; b.lookAt(-6004.03, 800.4, 6032.70); for (let i = 0; i < 6; i++) w.__adv(1); const n0 = b.shBoardsS.length; b.KICK.cd = 0; b.stamina = 1; b.startKick(); for (let i = 0; i < 30; i++) w.__adv(1); const st1 = b.spliffState ? b.spliffState() : null; log('keep crate: broken before', st0 && st0.crateBroken, 'after', st1 && st1.crateBroken, 'boards', b.shBoardsS.length - n0); }
for (let i = 0; i < 90; i++) w.__adv(1);
still('ks_spawn_after', p0, new T.Vector3(-6003.0, 800.6, 6031.5));
log('kicked broke', broke, 'of', L.length, '| gone', L.filter((S) => S.dead).length, 'errors', JSON.stringify((w.__errs || []).slice(0, 3)));
log('DONE');
