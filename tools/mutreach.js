/* THE MUTANTS' BLOWS AGAINST WHERE THEIR HANDS ARE (2026-11-27, the owner: "THE MUTANTS HIT ME WHEN THEY ARE FAR AS HELL AWAY MAKE THIR
 * HITS CONNECT MORE VISUALLY"). On the open beach, the loop on a fixed clock, dev mode off and healed every frame: one beach kind at a
 * time (`&k=` list) awake and fighting you as you stand still for `&sec=` s. The game's own probe log (`window.__mutHitLog`, written
 * at every frame of a blow's active window): per blow that LANDED, how far his root was from you and how near his striking limb came
 * to your body (`mutLimbNear`); per blow that missed, the nearest its limb came in its window.
 *   PB_PORT=4287 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/mutreach.js&k=pale,red,hulk,runt&sec=18' <out> */
const Q = new URLSearchParams(location.search), KS = (Q.get('k') || 'pale,red,dark,hulk,spindle,runt,crooked,bloat').split(','), SEC = +(Q.get('sec') || 18);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 600 && !b.state().introDone; i++) await sleep(100);
await sleep(1200);
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = false; w.__clockOn();
const C = b.camera; let Z = -60;
for (let z = -60; z > -400; z -= 3) { let ok = true; for (let dx = -4; dx <= 4 && ok; dx += 0.5) for (let dz = -6; dz <= 6 && ok; dz += 0.5) if (b.beachGroundAt(8 + dx, z + dz) > 0.002) ok = false; if (ok) { Z = z; break; } }
const X = 8; let prev = null;
const med = (a) => { if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
const fmt = (a) => a.length ? `${Math.min(...a).toFixed(2)} / ${med(a).toFixed(2)} / ${Math.max(...a).toFixed(2)}` : '-';
for (const K of KS) {
  if (prev) { prev.g.visible = false; prev.st.alive = false; if (prev.rag) for (const q of prev.rag.parts) { q.p.y -= 300; q.pp.y -= 300; } }
  let u = null; try { u = b.mutSpawnTest(X, Z - 3.2, K, 0); } catch (e) { log(K, 'spawn failed', e.message); continue; }
  prev = u;
  for (let i = 0; i < 900 && !(u.model && u.mixer); i++) { C.position.set(X, 1.7, Z); b.camBaseY = 1.7; w.__adv(1); if (i % 10 === 0) await sleep(10); }
  if (!u.model) { log(K, 'no model'); continue; }
  u.st.hp = 9999; u.st.awake = true; u.st.cool = 0.5;
  w.__mutHitLog = [];
  for (let f = 0; f < SEC * 60; f++) { C.position.set(X, 1.7, Z); b.camBaseY = 1.7; b.lookAt(u.g.position.x, 1.2, u.g.position.z); b.heal && b.heal(); u.st.hp = 9999; w.__adv(1); if (f % 30 === 0) await sleep(4); }
  const L = w.__mutHitLog; w.__mutHitLog = null;
  // group into windows: a run of frames with the same swing; a window ends at its hit or when the swing changes / a gap
  const wins = []; let cur = null;
  for (const e of L) { if (!cur || e.s !== cur.s || e.ph <= cur.lastPh) { cur = { s: e.s, near: Infinity, hit: null, dist0: e.dist, lastPh: -1 }; wins.push(cur); } cur.near = Math.min(cur.near, e.near); cur.lastPh = e.ph; if (e.hit && !cur.hit) cur.hit = e; }
  const hits = wins.filter((x) => x.hit), miss = wins.filter((x) => !x.hit);
  log(`${K}: blows ${wins.length}, landed ${hits.length} | LANDED: root from you ${fmt(hits.map((x) => x.hit.dist))} m (min/median/max), limb from your body at the hit ${fmt(hits.map((x) => x.hit.near))} m, and the nearest it came in that window ${fmt(hits.map((x) => x.near))} | MISSED: root ${fmt(miss.map((x) => x.dist0))}, limb nearest ${fmt(miss.map((x) => x.near))}`);
  const bySw = {}; for (const x of hits) { (bySw[x.s] = bySw[x.s] || []).push(`${x.hit.dist}@${x.hit.near}`); } log('   landed by swing (root dist @ limb near):', JSON.stringify(bySw));
}
log('DONE');
