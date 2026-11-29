/* WHICH MATERIALS ARE MARKED CHANGED EVERY FRAME (2026-11-27): three re-derives a material's program parameters (`getParameters`,
 * `getProgram`) on any frame its `version` moved. At `&at=x,z,yaw` (default Elvedor's lot), every material's version before and after
 * 30 frames; those that moved, with how many times, their names and an owner.
 *   PB_PORT=4243 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/matchurn.js' <out> */
const q = new URLSearchParams(location.search), AT = (q.get('at') || '30,-706,-1.57').split(',').map(Number);
b.settings.devMode = true;
for (let i = 0; i < 300 && !b.state().started; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) { b.introDone = true; b.frame(2); await sleep(20); }
const C = b.camera;
for (let i = 0; i < 300; i++) { C.position.set(AT[0], 0, AT[1]); b.camBaseY = 1.7; b.look(AT[2], -0.05); b.frame(1); await sleep(5); }
w.requestAnimationFrame = () => 0;
const mats = new Map();
b.scene.traverse((o) => { const L = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []; for (const m of L) if (!mats.has(m)) mats.set(m, { v: m.version, o }); });
for (let i = 0; i < 30; i++) { C.position.set(AT[0], 0, AT[1]); b.look(AT[2], -0.05); b.frame(1); await sleep(2); }
const moved = [];
for (const [m, r] of mats) { const d = m.version - r.v; if (d > 0) { let top = r.o; const path = []; while (top && top !== b.scene) { path.push(top.name || top.type); top = top.parent; } moved.push([d, m.type, m.name || '', path.slice(0, 4).join('<')]); } }
moved.sort((a, c) => c[0] - a[0]);
log('materials', mats.size, '| moved in 30 frames', moved.length);
log('MOVED\n' + moved.slice(0, 25).map((r) => r.join(' | ')).join('\n'));
const RI = b.renderer.info; log('programs', RI.programs.length);
// who: a trap on the churned materials' version, the stacks that move it
const stacks = new Map();
for (const [m] of mats) { const r = mats.get(m); if (m.version - r.v > 0) { let v = m.version; Object.defineProperty(m, 'version', { configurable: true, get() { return v; }, set(n) { v = n; const st = (new Error().stack || '').split('\n').slice(2, 6).map((l) => l.trim().replace(/https?:\/\/[^ ]*\//, '')).join(' < '); const k = (m.name || m.type) + ' :: ' + st; stacks.set(k, (stacks.get(k) || 0) + 1); } }); } }
for (let i = 0; i < 5; i++) { b.frame(1); await sleep(2); }
log('WHO\n' + [...stacks.entries()].sort((a, c) => c[1] - a[1]).slice(0, 8).map(([k, n]) => n + ' x ' + k).join('\n'));
// every transparent double-sided material drawn here (the two-pass trap), and what wears it
const tds = new Map(); b.scene.traverse((o) => { const L = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []; for (const m of L) if (m.transparent && m.side === 2 && !m.forceSinglePass) { const r = tds.get(m) || { n: 0, ex: [] }; r.n++; if (r.ex.length < 2) { const g = o.geometry; r.ex.push((o.name || o.type) + '<' + ((o.parent && (o.parent.name || o.parent.type)) || '') + ' v' + (g && g.attributes && g.attributes.position ? g.attributes.position.count : '?') + ' vis' + (o.visible ? 1 : 0)); } tds.set(m, r); } });
log('TWO-PASS materials', tds.size, '\n' + [...tds.entries()].sort((a, c) => c[1].n - a[1].n).slice(0, 30).map(([m, r]) => r.n + ' x ' + m.type + ' "' + (m.name || '') + '" ' + r.ex.join(' ; ')).join('\n'));
log('DONE');
