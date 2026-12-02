"""tools/sam_pose.html, the samurai's poser, made from tools/stk_pose.html (the strong knight's) — 2026-11-30, the owner: "in poser show
me the samurais run animation and let me form it better". Run again after changing the knight's poser:  python3 tools/make_sam_pose.py
What changes: his model (assets/samurai.glb, gzipped: inflated in the page), his Rigify bones mapped onto the poser's joints, his moves
sampled straight out of his own file at 30 frames a second (what the game's mixer plays), his own storage ('sam…' keys, tools/poses/
sam_*.json), Save to the game into assets/samurai-anims.json (main.js `samAnimsSwap`), and the knight's maul, left fist, foot plant
and hold off."""
import re, sys
src = open('tools/stk_pose.html').read()
# (the knight's page as the samurai's builds on it: its changes for the knight's moves taken from his game — `STK_BASE_SAVED`, 2026-11-30
# — undone here, back to the text the edits below were written against; the samurai's moves are his file's own and keep their fix-ups)
import re as _re
def _undo(s, a, b, n=1):
    assert s.count(a) == n, ('knight page changed: ' + a[:70])
    return s.replace(a, b)
src = _re.sub(r"/\* \(2026-11-30, the owner: \"show the updated moves too in the poser\".*?\nconst STK_BASE_SAVED = true;\nif \(STK_BASE_SAVED\) \{[^\n]*\n", "", src, count=1, flags=_re.S)
src = _undo(src, "if (!STK_BASE_SAVED && !ANIM.adj.Slam.some(", "if (!ANIM.adj.Slam.some(")
src = _undo(src, "    if (!STK_BASE_SAVED && P && !(ANIM.keys.Slam && ANIM.keys.Slam.length)) {", "    if (P && !(ANIM.keys.Slam && ANIM.keys.Slam.length)) {")
src = _undo(src, "  if (!STK_BASE_SAVED) { untwist('R'); untwist('L'); }\n  // (each elbow", "  untwist('R'); untwist('L');\n  // (each elbow")
src = _undo(src, "    if (!STK_BASE_SAVED) armsIn(s / BAKE_N);   // (the fix-ups below were for the raw takes; on the game's grip they turned his arms 30-50 degrees off it)\n", "    armsIn(s / BAKE_N);\n")
src = _undo(src, "    if (!STK_BASE_SAVED) { untwist('R'); untwist('L'); }\n    applyPole", "    untwist('R'); untwist('L');\n    applyPole")
src = _undo(src, "    if (!STK_BASE_SAVED) { clearArms(); untwist('L'); untwist('R'); }", "    clearArms();\n    untwist('L'); untwist('R');")
src = _undo(src, "const LOCK_DEF = (n) => ({ leftHaft: STK_BASE_SAVED ? false : !/^(Draw|Death|Knocked|Get up)/.test(n || ''), plantR: !STK_BASE_SAVED && (n === 'Slam' || n === 'Sweep') });   // (the game's moves have the game's grip and feet already)", "const LOCK_DEF = (n) => ({ leftHaft: !/^(Draw|Death|Knocked|Get up)/.test(n || ''), plantR: n === 'Slam' || n === 'Sweep' });")
src = _re.sub(r"  /\* \(once, onto the game's moves: the holds set for the raw takes let go[^\n]*\n  if \(STK_BASE_SAVED[^\n]*\n", "", src, count=1)
src = _undo(src, "if (/[?&]run=/.test(location.search)) setTimeout(() => import(new URLSearchParams(location.search).get('run')), 500);   // (a probe's: headless only)\nwindow.__stkDrag = { cam: () => camera, dots: () => dots, get drag() { return drag; }, BAKE_N: () => BAKE_N };   // (a probe's)\n", "")
assert 'STK_BASE_SAVED' not in src, 'STK_BASE_SAVED left in'
src = _re.sub(r"\n[ \t]*/\*STKONLY\*/.*?/\*/STKONLY\*/", "", src, flags=_re.S)   # (the knight's page's own: its save history — whole lines)
src = _re.sub(r"\n[ \t]*<!--STKONLY-->.*?<!--/STKONLY-->", "", src, flags=_re.S)
src = _re.sub(r"// \(the knight's moves are the game's, smooth already[^\n]*\nfunction stkOwnHas\(n\) \{[^\n]*\n", "", src, count=1)
src = _re.sub(r"function stkSmoothDelta\(name, R, kk\) \{[^\n]*\n", "", src, count=1)
src = _undo(src, "    if (stkOwnHas(o.name)) return [o, stkSmoothTrack(raw[k], kernel(/_(Ball|Toe)_[LR]$/.test(o.name) ? 12 : STK_OWN_SIG))];   // (yours: smoothed lightly — \"SMOOTH IT OUT\"; a leg more: \"Make his right leg foot not wiggle like that\")\n", "")
assert 'stkOwnHas(o.name)' not in src
t = src
def rep(a, b, n=1):
    global t
    c = t.count(a)
    if c != n: sys.exit(f'expected {n} of {a[:70]!r}, found {c}')
    t = t.replace(a, b)
# storage and files: his own
t = re.sub(r"\('stk([A-Za-z0-9_]*)'", r"('sam\1'", t)
t = t.replace("'poses/stk_", "'poses/sam_").replace("post('stk_", "post('sam_")
t = t.replace("Strong Knight Poser", "Samurai Poser")
rep("fetch('../assets/strong-anims.json?' + Date.now())", "fetch('../assets/samurai-anims.json?' + Date.now())")
rep("fetch('../assets/strong-anims.json', {", "fetch('../assets/samurai-anims.json', {")
t = t.replace("the strong knight\\'s moves as the owner shaped them in tools/stk_pose.html", "the samurai\\'s moves as the owner shaped them in tools/sam_pose.html")
t = t.replace('"the strong knight\'s moves as the owner shaped them in tools/stk_pose.html"', '"the samurai\'s moves as the owner shaped them in tools/sam_pose.html"')
# his model, inflated, his bones mapped
rep("new GLTFLoader().load('../assets/strong-knight.glb', (g) => {", """/* (HIS FILE IS GZIPPED, as the game ships it: inflated here, then parsed; his Rigify DEF bones — named as three names them, the dots
 * gone: 'DEF-upper_arm.L' is 'DEF-upper_armL' — mapped onto the poser's joints; the twist halves (…001) ride with them) */
const SAM_MAP = { 'DEF-spine': 'Pelvis', 'DEF-spine001': 'Spine_01', 'DEF-spine003': 'Spine_03', 'DEF-spine005': 'Neck', 'DEF-spine006': 'Head',
  'DEF-shoulderL': 'Clavicle_L', 'DEF-upper_armL': 'UpperArm_L', 'DEF-forearmL': 'Forearm_L', 'DEF-handL': 'Hand_L',
  'DEF-shoulderR': 'Clavicle_R', 'DEF-upper_armR': 'UpperArm_R', 'DEF-forearmR': 'Forearm_R', 'DEF-handR': 'Hand_R',
  'DEF-thighL': 'Thigh_L', 'DEF-shinL': 'Calf_L', 'DEF-footL': 'Foot_L', 'DEF-toeL': 'Ball_L',
  'DEF-thighR': 'Thigh_R', 'DEF-shinR': 'Calf_R', 'DEF-footR': 'Foot_R', 'DEF-toeR': 'Ball_R' };
let samGltf = null;
function samLoad(url, done, fail) {
  fetch(url).then((r) => r.arrayBuffer()).then((buf) => { const u = new Uint8Array(buf); return u[0] === 0x1f && u[1] === 0x8b ? new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : buf; })
    .then((buf) => new GLTFLoader().parse(buf, '../assets/', (g) => { samGltf = g; done(g); }, fail)).catch(fail);
}
samLoad('../assets/samurai.glb', (g) => {""")
rep("      if (o.name.startsWith('b_MF_')) B[o.name.slice(5)] = o;\n      const m = /^([LR])_(middle|thumb|point|ring|pink)(\\d)/.exec(o.name); if (m) B[m[1] + '_' + m[2] + m[3]] = o;",
    "      if (SAM_MAP[o.name]) B[SAM_MAP[o.name]] = o;\n      const m = /^DEF-(f_middle|thumb|f_index|f_ring|f_pinky)0(\\d)([LR])$/.exec(o.name); if (m) B[m[3] + '_' + ({ f_middle: 'middle', thumb: 'thumb', f_index: 'point', f_ring: 'ring', f_pinky: 'pink' })[m[1]] + m[2]] = o;")
rep("  const pairs = []; for (const n in B) { const p = B[n].parent; if (p && p.isBone && p.name.startsWith('b_MF_') && B[n].name.startsWith('b_MF_') && !/Weapon/.test(n)) pairs.push([p, B[n]]); }",
    "  const pairs = [], mapped = new Set(Object.keys(SAM_MAP).map((k) => B[SAM_MAP[k]]).filter(Boolean));\n  for (const o of mapped) { let p = o.parent; while (p && p.isBone && !mapped.has(p)) p = p.parent; if (p && p.isBone) pairs.push([p, o]); }")
t = t.replace("if (!B[n].name.startsWith('b_MF_')) continue; ", "")
# the knight's own: off
rep("const LOCK_DEF = (n) => ({ leftHaft: !/^(Draw|Death|Knocked|Get up)/.test(n || ''), plantR: n === 'Slam' || n === 'Sweep' });", "const LOCK_DEF = (n) => ({ leftHaft: false, plantR: false });   // (the knight's maul and his planted foot: not the samurai's)")
# his moves: out of his own file, not the game's export
rep("fetch('poses/sam_game_anims.json?' + Date.now()).then((r) => r.json()).then((d) => {", """/* HIS MOVES, OUT OF HIS OWN FILE: every clip in samurai.glb played on him and sampled 30 times a second — each bone's turn, his hips'
 * place (DEF-spine), and any bone the clip moves as well as turns (`pos`) — what the game's mixer plays before its own touches
 * (`samArmLife`, `samTwoHand`), which it lays on whatever plays, yours included. */
const SAM_HIDE = new Set([]);   // ("take out rsing cut", the owner, 2026-11-30: off his list — the game does not use it either)
const SAM_NAME = { run: 'Run', walk: 'Walk', idle: 'Idle', block: 'Block', die: 'Die', taunt: 'Taunt', stagger: 'Stagger', sDown: 'Cut down', sRise: 'Rising cut', sSide: 'Side cut', sSpin: 'Spin kick', sStab: 'Stab', sSwing: 'Swing' };
const samAnimsP = new Promise((res) => { const go = () => { if (!samGltf || !model) return setTimeout(go, 100);
  const mixer = new THREE.AnimationMixer(model), anims = [], bonesAll = []; model.traverse((o) => { if (o.isBone) bonesAll.push(o); });
  const order = ['run', 'walk', 'idle', 'block', 'taunt', 'stagger', 'sDown', 'sRise', 'sSide', 'sSpin', 'sStab', 'sSwing', 'die'];
  const clips = samGltf.animations.filter((c) => !SAM_HIDE.has(c.name)).sort((a, b) => (order.indexOf(a.name) + 99 * (order.indexOf(a.name) < 0)) - (order.indexOf(b.name) + 99 * (order.indexOf(b.name) < 0)));
  for (const c of clips) {
    const moved = new Set(c.tracks.filter((x) => x.name.endsWith('.position')).map((x) => x.name.slice(0, -9)));
    const a = mixer.clipAction(c); mixer.stopAllAction(); a.reset().play();
    const N = Math.max(8, Math.round(c.duration * 30)), frames = [];
    for (let i = 0; i <= N; i++) {
      a.time = c.duration * i / N; mixer.update(0); model.updateMatrixWorld(true);
      const bones = {}, pos = {}; for (const o of bonesAll) { bones[o.name] = o.quaternion.toArray().map((x) => +x.toFixed(5)); if (moved.has(o.name) && o !== pelvis) pos[o.name] = o.position.toArray().map((x) => +x.toFixed(5)); }
      frames.push({ f: +(i / N).toFixed(4), bones, pos, pelvisPos: pelvis.position.toArray().map((x) => +x.toFixed(5)) });
    }
    a.stop(); anims.push({ name: SAM_NAME[c.name] || c.name, clip: c.name, dur: +c.duration.toFixed(3), hit: null, frames });
  }
  mixer.stopAllAction(); mixer.uncacheRoot(model);
  for (const [o, q] of restQ) o.quaternion.copy(q); pelvis.position.copy(restPel); model.updateMatrixWorld(true);
  res({ anims });
}; go(); });
samAnimsP.then((d) => {""")
# the bones a clip moves as well as turns
rep("  if (F0.pelvisPos && F1.pelvisPos) pelvis.position.fromArray(F0.pelvisPos).lerp(_v.fromArray(F1.pelvisPos), f);",
    "  if (F0.pelvisPos && F1.pelvisPos) pelvis.position.fromArray(F0.pelvisPos).lerp(_v.fromArray(F1.pelvisPos), f);\n  if (F0.pos) for (const n in F0.pos) { const o = byName[n]; if (o && F1.pos && F1.pos[n]) o.position.fromArray(F0.pos[n]).lerp(_v.fromArray(F1.pos[n]), f); }")
# HIS LOOSE BONES FOLLOW WHAT THEY BELONG TO, AND HIS SWORD STAYS IN HIS FIST (the owner: "make his weapon in his hand and dont stretch
# his neck like this"). Rigify's deform export hangs his shoulders, upper arms, breasts, thighs and the swords straight off the rig, not
# off his chest or hips (main.js `SAM_FOREST`): his clips carry them frame by frame, but a change to his chest left them where they
# were — his collar stayed while his chest and head went on, the neck drawn out. Every change is followed by them now (each moved by
# exactly what its own bone moved by, the shoulders before the arms), their places baked with the move, and exported; the katana is
# hung in his right fist every frame by the clip's own grip, as the game's `pinSamuraiSword` does.
rep("let samGltf = null;", """let samGltf = null;
const SAM_FOREST = { 'DEF-thighL': 'DEF-spine', 'DEF-thighR': 'DEF-spine', 'DEF-pelvisL': 'DEF-spine', 'DEF-pelvisR': 'DEF-spine', 'Wakizashi': 'DEF-spine',
  'DEF-breastL': 'DEF-spine003', 'DEF-breastR': 'DEF-spine003', 'DEF-shoulderL': 'DEF-spine003', 'DEF-shoulderR': 'DEF-spine003',
  'DEF-upper_armL': 'DEF-shoulderL', 'DEF-upper_armR': 'DEF-shoulderR' };
const FOREST = [];   // [root, the bone it belongs to], shoulders before arms
let samKat = null, samKatOff = null;
function samForestInit() {
  if (FOREST.length || !model) return;
  const nb = {}; model.traverse((o) => { if (o.isBone || o.name === 'Katana') nb[o.name] = o; });
  for (const r in SAM_FOREST) if (nb[r] && nb[SAM_FOREST[r]]) FOREST.push([nb[r], nb[SAM_FOREST[r]]]);
  FOREST.sort((a, b) => (/upper_arm/.test(a[0].name) ? 1 : 0) - (/upper_arm/.test(b[0].name) ? 1 : 0));
  samKat = nb.Katana || null;
}
const _sfM = new THREE.Matrix4(), _sfN = new THREE.Matrix4();
function samSnap() { samForestInit(); model.updateMatrixWorld(true); return FOREST.map(([o, vp]) => vp.matrixWorld.clone()); }
function samCarry(snap) {
  if (!snap) return;
  FOREST.forEach(([o, vp], i) => {
    vp.updateWorldMatrix(true, false);
    _sfM.copy(snap[i]).invert().premultiply(vp.matrixWorld);   // (what the bone it belongs to has moved by)
    o.updateWorldMatrix(true, false);
    _sfN.copy(o.matrixWorld).premultiply(_sfM).premultiply(_sfM.copy(o.parent.matrixWorld).invert());
    const sc = o.scale.clone(); _sfN.decompose(o.position, o.quaternion, o.scale); o.scale.copy(sc);
    o.updateMatrixWorld(true);
  });
}
// their places through the move, as the bake left them (`samPosRec`), for its playback and its export
const SAMPOS = { key: '', arr: null };
function samPosRec(s, n) {
  const key = ANIM.cur + '|' + keysVer;
  if (SAMPOS.key !== key) { SAMPOS.key = key; SAMPOS.arr = FOREST.map(() => new Float32Array(n * 3)); }
  FOREST.forEach(([o], i) => SAMPOS.arr[i].set([o.position.x, o.position.y, o.position.z], s * 3));
}
function samPosApply(t, n) {
  if (!SAMPOS.arr || SAMPOS.key !== ANIM.cur + '|' + keysVer) return;
  const x = (((t % 1) + 1) % 1) * n, i = Math.floor(x) % n, j = (i + 1) % n, f = x - Math.floor(x);
  FOREST.forEach(([o], k) => { const P = SAMPOS.arr[k]; o.position.set(P[i * 3] + (P[j * 3] - P[i * 3]) * f, P[i * 3 + 1] + (P[j * 3 + 1] - P[i * 3 + 1]) * f, P[i * 3 + 2] + (P[j * 3 + 2] - P[i * 3 + 2]) * f); });
  model.updateMatrixWorld(true);
}
function samPinKatana() {
  if (!samKat || !samKatOff || !B.Hand_R) return;
  B.Hand_R.updateWorldMatrix(true, false);
  _sfN.multiplyMatrices(B.Hand_R.matrixWorld, samKatOff).premultiply(_sfM.copy(samKat.parent.matrixWorld).invert());
  _sfN.decompose(samKat.position, samKat.quaternion, samKat.scale); samKat.updateMatrixWorld(true);
}""")
# the katana's grip: off his idle at 0.3, the clip's own (as the game takes it)
rep("  mixer.stopAllAction(); mixer.uncacheRoot(model);", """  { const idle = clips.find((c) => c.name === 'idle'); samForestInit();
    if (idle && samKat && B.Hand_R) { const a = mixer.clipAction(idle); mixer.stopAllAction(); a.reset().play(); a.time = 0.3; mixer.update(0); model.updateMatrixWorld(true); samKatOff = B.Hand_R.matrixWorld.clone().invert().multiply(samKat.matrixWorld); a.stop(); } }
  mixer.stopAllAction(); mixer.uncacheRoot(model);""")
# raw pose: snap after the clip, carry after the changes
rep("  if (F0.pos) for (const n in F0.pos) { const o = byName[n]; if (o && F1.pos && F1.pos[n]) o.position.fromArray(F0.pos[n]).lerp(_v.fromArray(F1.pos[n]), f); }",
    "  if (F0.pos) for (const n in F0.pos) { const o = byName[n]; if (o && F1.pos && F1.pos[n]) o.position.fromArray(F0.pos[n]).lerp(_v.fromArray(F1.pos[n]), f); }\n  const samS = samSnap();")
rep("  for (const n in PN) { const o = byName[n]; if (o) o.quaternion.fromArray(PN[n]); }\n  model.updateMatrixWorld(true);\n}",
    "  for (const n in PN) { const o = byName[n]; if (o) o.quaternion.fromArray(PN[n]); }\n  model.updateMatrixWorld(true);\n  samCarry(samS);\n}")
# the bake: snap after the raw pose, carry after its own changes, keep their places
rep("  function bakeStep(s, warm) {\n    animPoseRaw(s / BAKE_N);", "  function bakeStep(s, warm) {\n    animPoseRaw(s / BAKE_N);\n    const samS2 = samSnap();")
rep("    if (window.__bakeDbg) window.__bakeDbg(s, 'post');", "    samCarry(samS2);\n    if (window.__bakeDbg) window.__bakeDbg(s, 'post');")
rep("    if (warm) return;\n    pel.set(", "    if (warm) return;\n    samPosRec(s, BAKE_N);\n    pel.set(")
# playback: their places; the sword in his fist
rep("  if (LOCK.leftHaft) leftOnHaft(null, { fistOnly: true });", "  samPosApply(t, BAKE_N);\n  if (LOCK.leftHaft) leftOnHaft(null, { fistOnly: true });")
rep("    if (!drag) animPose(ANIM.t);", "    const samS3 = drag ? (animPose(ANIM.t), samSnap()) : null;\n    if (!drag) animPose(ANIM.t);")
t = t.replace("    else if (drag.pole) { animPose(ANIM.t); swingElbow(drag.pole, drag.target, 1); model.updateMatrixWorld(true); }", "    else if (drag.pole) { swingElbow(drag.pole, drag.target, 1); model.updateMatrixWorld(true); }")
rep("      animPose(ANIM.t); if (drag.local) { drag.turns.quaternion.copy(drag.local); model.updateMatrixWorld(true); }", "      if (drag.local) { drag.turns.quaternion.copy(drag.local); model.updateMatrixWorld(true); }")
rep("    $('time').value = String(ANIM.t);", "    if (samS3) samCarry(samS3);\n    $('time').value = String(ANIM.t);")
rep("  if (model) {\n    maulHold();", "  if (model) {\n    samPinKatana();\n    maulHold();")
# the export: their places too (the game lays them in place of the clip's: `samAnimsSwap`)
rep("  const t0 = ANIM.t, names = [], q = {}, pel = [];", "  const t0 = ANIM.t, names = [], q = {}, pel = [], P = {};")
rep("    pel.push(...pelvis.position.toArray().map((x) => +x.toFixed(4)));", "    pel.push(...pelvis.position.toArray().map((x) => +x.toFixed(4)));\n    for (const [o] of FOREST) (P[o.name] || (P[o.name] = [])).push(...o.position.toArray().map((x) => +x.toFixed(5)));\n    if (samKat) (P.Katana || (P.Katana = [])).push(...samKat.position.toArray().map((x) => +x.toFixed(5)));   // (and where the sword hangs, for a copy of him not hung every frame: the enemy log)")
t = t.replace("clip: A.clip, dur: A.dur, hit: A.hit, n, names, q, pel };", "clip: A.clip, dur: A.dur, hit: A.hit, n, names, q, pel, p: P };")
t = t.replace("the strong knight\\'s ' + ANIM.cur.toLowerCase() + ' as the owner shaped it in tools/stk_pose.html", "the samurai\\'s ' + ANIM.cur.toLowerCase() + ' as the owner shaped it in tools/sam_pose.html")
# HIS SWORD AND HIS FINGERS YOURS TO MOVE (the owner: "let me tweak his animations make it so i can move the sword and his fingers too").
# The katana hangs off a grip joint of its own in his right fist (`SamKatGrip`, set where his idle's grip has it): the blue dot at its
# tip turns it in his hand (Q/E twist it), and its turn is a bone of the move like any other — kept, baked, exported, and the game holds
# the sword by it while that move plays (`pinSamuraiSword`). Every finger has two dots (the knuckle, the middle joint).
rep("  ['Maul head', 'Weapon_R', 'Weapon_R', 'maul'],\n];", """  ['Maul head', 'Weapon_R', 'Weapon_R', 'maul'],
  ['Sword — drag its tip to turn it in his hand (Q/E twist it)', 'SwordTip', 'SwordGrip'],
];
for (const [s, side] of [['R', 'Right'], ['L', 'Left']]) for (const [f, fn] of [['point', 'index'], ['middle', 'middle'], ['ring', 'ring'], ['pink', 'little'], ['thumb', 'thumb']]) {
  DOTS.push([side + ' ' + fn + ' finger — curl it at the knuckle', s + '_' + f + '2', s + '_' + f + '1'], [side + ' ' + fn + ' finger — curl its tip', s + '_' + f + '3', s + '_' + f + '2']);
}""")
rep("function dotColour(name, off) { return off === 'grip' || off === 'maul' ? 0x4aa8f0 :", "function dotColour(name, off) { return off === 'grip' || off === 'maul' || /^Sword/.test(name) ? 0x4aa8f0 : /finger/.test(name) ? 0xff8fb3 :")
rep("  pelvis = B.Pelvis; restPel = pelvis.position.clone(); if (B.Weapon_R) restWP = B.Weapon_R.position.clone();", """  pelvis = B.Pelvis; restPel = pelvis.position.clone(); if (B.Weapon_R) restWP = B.Weapon_R.position.clone();
  /* (his sword's grip joint, in his right fist where his idle's grip has the katana at 0.3 s — the game takes the same: `pinSamuraiSword`) */
  { let kat = null, tip = null; model.traverse((o) => { if (o.name === 'Katana') kat = o; if (o.name === 'DEF-katana_tip') tip = o; });
    const idle = g.animations.find((c) => c.name === 'idle');
    if (kat && idle && B.Hand_R) {
      const mx = new THREE.AnimationMixer(model), a = mx.clipAction(idle); a.play(); a.time = 0.3; mx.update(0); model.updateMatrixWorld(true);
      const off = B.Hand_R.matrixWorld.clone().invert().multiply(kat.matrixWorld);
      a.stop(); mx.stopAllAction(); mx.uncacheRoot(model);
      for (const [o, q] of restQ) o.quaternion.copy(q); model.updateMatrixWorld(true);
      const gb = new THREE.Bone(); gb.name = 'SamKatGrip'; off.decompose(gb.position, gb.quaternion, gb.scale); B.Hand_R.add(gb); gb.updateMatrixWorld(true);
      restQ.set(gb, gb.quaternion.clone()); B.SwordGrip = gb; if (tip) B.SwordTip = tip;
    }
  }""")
rep("""function samPinKatana() {
  if (!samKat || !samKatOff || !B.Hand_R) return;
  B.Hand_R.updateWorldMatrix(true, false);
  _sfN.multiplyMatrices(B.Hand_R.matrixWorld, samKatOff).premultiply(_sfM.copy(samKat.parent.matrixWorld).invert());""", """function samPinKatana() {
  if (!samKat || !B.SwordGrip) return;
  B.SwordGrip.updateWorldMatrix(true, false);
  _sfN.copy(B.SwordGrip.matrixWorld).premultiply(_sfM.copy(samKat.parent.matrixWorld).invert());""")
rep("  samCarry(samS);\n}", "  samCarry(samS);\n  samPinKatana();\n}")
# AND THE HANDLE (the owner: "make it so i can adjust the handle too"): a dot on the sword's grip that slides the sword in his fist — up
# and down the handle, in and out of his hand — kept per move (a place in his hand's frame, within 30 cm of the clip's), saved, exported
# (`gp`), and the game holds the sword there while that move plays (`pinSamuraiSword`).
rep("  ['Sword — drag its tip to turn it in his hand (Q/E twist it)', 'SwordTip', 'SwordGrip'],", "  ['Sword — drag its tip to turn it in his hand (Q/E twist it)', 'SwordTip', 'SwordGrip'],\n  ['Sword handle — drag to slide the sword in his hand', 'SwordGrip', 'SwordGrip', 'handle'],")
rep("let samKat = null, samKatOff = null;", """let samKat = null, samKatOff = null, samRestGP = null;
let SAMGP = {}; try { SAMGP = JSON.parse(localStorage.getItem('samGripPos') || '{}') || {}; } catch (e) { SAMGP = {}; }
const _gpv = new THREE.Vector3();""")
rep("      restQ.set(gb, gb.quaternion.clone()); B.SwordGrip = gb; if (tip) B.SwordTip = tip;", "      restQ.set(gb, gb.quaternion.clone()); B.SwordGrip = gb; samRestGP = gb.position.clone(); if (tip) B.SwordTip = tip;")
rep("""function samPinKatana() {
  if (!samKat || !B.SwordGrip) return;""", """function samPinKatana() {
  if (!samKat || !B.SwordGrip) return;
  if (samRestGP) { const gp = SAMGP[(typeof ANIM !== 'undefined' && ANIM.cur) || '_pose']; B.SwordGrip.position.copy(gp ? _gpv.fromArray(gp) : samRestGP); }""")
rep("""  const d = e.button === 0 ? nearest(e) : null;""", """  const d = e.button === 0 ? nearest(e) : null;
  if (d && d.userData.off === 'handle' && B.SwordGrip) {   // (the sword's handle, slid in his fist: `samPinKatana`)
    pick(d); const p = dotPos(d, new THREE.Vector3());
    plane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(new THREE.Vector3()).negate(), p);
    const t0 = new THREE.Vector3(); if (!pointerOn(e, t0)) t0.copy(p);
    drag = { d, handle: true, t0, w0: B.SwordGrip.getWorldPosition(new THREE.Vector3()) };
    return;
  }""")
rep("""renderer.domElement.addEventListener('pointermove', (e) => {""", """renderer.domElement.addEventListener('pointermove', (e) => {
  if (drag && drag.handle) {
    const t = new THREE.Vector3(); if (!pointerOn(e, t)) return;
    const loc = B.Hand_R.worldToLocal(drag.w0.clone().add(t.sub(drag.t0))), max = 0.3 / (B.Hand_R.getWorldScale(new THREE.Vector3()).x || 1);
    if (loc.distanceTo(samRestGP) > max) loc.sub(samRestGP).setLength(max).add(samRestGP);
    SAMGP[ANIM.cur || '_pose'] = loc.toArray().map((x) => +x.toFixed(5));
    B.SwordGrip.position.copy(loc); B.SwordGrip.updateMatrixWorld(true); samPinKatana(); showTip(e, drag.d.userData.name);
    return;
  }""")
rep("""const endDrag = () => {""", """const endDrag = () => {
  if (drag && drag.handle) {
    try { localStorage.setItem('samGripPos', JSON.stringify(SAMGP)); } catch (e) { /* */ }
    fetch('poses/sam_grip_pos.json', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(SAMGP) }).catch(() => {});
    msg(ANIM.cur ? 'The sword sits there in his hand all through his ' + ANIM.cur.toLowerCase() + '.' : 'The sword sits there in his hand.');
    drag = null; orbit = null; tip.style.display = 'none'; return;
  }""")
t = t.replace("clip: A.clip, dur: A.dur, hit: A.hit, n, names, q, pel, p: P };", "clip: A.clip, dur: A.dur, hit: A.hit, n, names, q, pel, p: P, gp: SAMGP[ANIM.cur] || null };")
# THE SWORD TURNED ANY WAY (the owner: "make it so i can rotate the sword anyway i want"): its tip dot always spins it — the drag tumbles
# it about the view's up (sideways) and across (up and down), the knight's "spin it any way" — and Q/E twist it about its own length
t = t.replace("  ['Sword — drag its tip to turn it in his hand (Q/E twist it)', 'SwordTip', 'SwordGrip'],", "  ['Sword — drag to turn it any way in his hand (Q/E twist the blade)', 'SwordTip', 'SwordGrip'],")
rep("  if (d && SPIN && !(d.userData.off === 'grip' || (d.userData.off === 'maul' && !ANIM.cur && !M.follow))) {", "  if (d && (SPIN || /^Sword — drag to turn/.test(d.userData.name)) && !(d.userData.off === 'grip' || d.userData.off === 'handle' || (d.userData.off === 'maul' && !ANIM.cur && !M.follow))) {")
# HIS LEFT HAND ON THE HANDLE (the owner: "make the left hand stay on the handle too. keep what we have so far too"): as the game's
# `samGripL` puts it — the left wrist a hand's width (`SAM_GRIP_GAP`, 0.165 m at his 2.45) down the handle from the right one, the
# elbow down along the blade's back and a little out to his left — after the sword is in his right fist; in the raw pose, the bake
# and the playback, so it holds through any turn of the sword, when "Left hand on handle" is on for a move.
# (2026-11-30, the owner, right after: "no go back to how i had it" — so it starts OFF on every move, his left arm as he shaped it; the
# button turns it on for a move)
t = t.replace("$('lockL').textContent = 'Left fist on haft: '", "$('lockL').textContent = 'Left hand on handle: '")
t = t.replace("msg(LOCK.leftHaft ? 'His left fist holds the haft again.' : 'His left arm is yours: shape it any way.')", "msg(LOCK.leftHaft ? 'His left hand holds the handle again.' : 'His left arm is yours: shape it any way.')")
rep("function gripInReach() {\n  const M = leftMount(); if (!M || !LOCK.leftHaft) return;", "function gripInReach() {\n  if (!B.Weapon_R) return;   // (the knight's maul: the samurai's left hand is `samLeftOnHandle`'s)\n  const M = leftMount(); if (!M || !LOCK.leftHaft) return;")
rep("function samPinKatana() {", """const SAM_GRIP_GAP = 0.165, SAM_H = 2.45;
function samLeftOnHandle() {
  if (!LOCK.leftHaft || !samKat || !B.SwordTip || !B.Hand_L || !B.Hand_R) return;
  model.updateMatrixWorld(true);
  const kat = samKat.getWorldPosition(new THREE.Vector3()), tp = B.SwordTip.getWorldPosition(new THREE.Vector3());
  const back = kat.clone().sub(tp).normalize();   // (down the handle, toward the pommel)
  const tgt = B.Hand_R.getWorldPosition(new THREE.Vector3()).addScaledVector(back, SAM_GRIP_GAP * H / SAM_H);
  reachArm('L', tgt);
  // the elbow down along the blade's back and a little out to his left
  model.updateMatrixWorld(true);
  const left = new THREE.Vector3(1, 0, 0).applyQuaternion(model.getWorldQuaternion(new THREE.Quaternion()));
  const pole = back.clone().negate().multiplyScalar(0.6); pole.y -= 0.6; pole.addScaledVector(left, 0.5); pole.normalize();
  const el = B.Forearm_L.getWorldPosition(new THREE.Vector3());
  swingElbow('L', el.addScaledVector(pole, 0.25 * H / SAM_H), 1);
  model.updateMatrixWorld(true);
}
function samPinKatana() {""")
# after the sword is in his fist: the raw pose, the bake's moments, the playback, and every drawn frame
rep("  samCarry(samS);\n  samPinKatana();\n}", "  samCarry(samS);\n  samPinKatana();\n  samLeftOnHandle();\n}")
rep("    samCarry(samS2);\n    if (window.__bakeDbg) window.__bakeDbg(s, 'post');", "    samCarry(samS2);\n    samPinKatana(); samLeftOnHandle();\n    if (window.__bakeDbg) window.__bakeDbg(s, 'post');")
rep("  if (model) {\n    samPinKatana();\n    maulHold();", "  if (model) {\n    samPinKatana(); samLeftOnHandle();\n    maulHold();")
SMOOTH_JS = "let samGltf = null;\nlet SAMSMOOTH = { Run: 1.6 }; try { Object.assign(SAMSMOOTH, JSON.parse(localStorage.getItem('samSmooth') || '{}')); } catch (e) { /* */ }\nfunction samSmoothK() { return (typeof ANIM !== 'undefined' && ANIM.cur && SAMSMOOTH[ANIM.cur]) || 1; }\nfunction samPosSmooth(kk) {   // (the loose bones' places through the move, the same Gaussian round the loop)\n  if (!SAMPOS.arr) return;\n  const n = SAMPOS.arr[0] ? SAMPOS.arr[0].length / 3 : 0; if (!n) return;\n  SAMPOS.arr = SAMPOS.arr.map((R) => { const S = new Float32Array(R.length); for (let s = 0; s < n; s++) for (let c = 0; c < 3; c++) { let v = 0; for (let d = -kk.K; d <= kk.K; d++) v += R[(((s + d) % n + n) % n) * 3 + c] * kk.w[d + kk.K]; S[s * 3 + c] = v / kk.s; } return S; });\n}"
SLIDER = '<label style="flex:1;color:var(--dim)">smooth <input id="smooth" type="range" min="1" max="3" step="0.1" value="1" style="width:100%" title="How smooth this move plays: more evens out its jitter, its shape kept"></label>'
SMOOTH_IN = "$('smooth').oninput = () => { if (!ANIM.cur) return; SAMSMOOTH[ANIM.cur] = +$('smooth').value; try { localStorage.setItem('samSmooth', JSON.stringify(SAMSMOOTH)); } catch (e) { /* */ } keysVer++; msg('His ' + ANIM.cur.toLowerCase() + ' smoothed x' + SAMSMOOTH[ANIM.cur].toFixed(1) + '.'); };"
# SMOOTHER, NOT CHANGED (the owner: "smooth this animation out a little dont change it"): a smoothing strength per move (`SAMSMOOTH`,
# the "smooth" slider beside the speed; his run at 1.6) multiplies the bake's own smoothing over time — every bone's turn, his hips'
# place, and the loose bones' places (smoothed now too: they were taken raw).
rep("  const k0 = kernel(BAKE_SIGMA), K = k0.K, wts = k0.w, ws = k0.s;", "  const SK = samSmoothK();\n  const k0 = kernel(BAKE_SIGMA * SK), K = k0.K, wts = k0.w, ws = k0.s;")
rep("    const kk = kernel(BAKE_SIGMA_OF(o.name)), K = kk.K, wts = kk.w;", "    const kk = kernel(BAKE_SIGMA_OF(o.name) * (/SamKatGrip|DEF-hand[LR]$|DEF-forearm[LR]/.test(o.name) ? 1 : SK)), K = kk.K, wts = kk.w;   // (the sword, its fist and forearm at their own smoothing: smoothed more, the blade's quick turns were rounded off, its tip 15 cm off the move)")
rep("  baked = { cur: ANIM.cur, ver: keysVer, tracks, pel: P, plant };", "  samPosSmooth(kernel(5 * SK));\n  baked = { cur: ANIM.cur, ver: keysVer, tracks, pel: P, plant };")
rep("let samGltf = null;", SMOOTH_JS)
rep('<label style="flex:1;color:var(--dim)">speed <input id="speed"', SLIDER + '<label style="flex:1;color:var(--dim)">speed <input id="speed"')
rep("$('speed').oninput = () => {", SMOOTH_IN + "\n$('speed').oninput = () => {")
rep("  marks(); lockText(); gameText(); $('anim').blur();", "  marks(); lockText(); gameText(); $('smooth').value = String(samSmoothK()); $('anim').blur();")
WRIST_JS = '/* HIS LEFT WRIST TURNED TO GRIP THE HANDLE (2026-11-30, the owner: "using only his wrist make it grip the blade better from where we\n * have it keep this still … left arm wrist"). Measured on the run: his left wrist 2-18 cm off the handle\'s line, the middle of his fist\n * 3-26 cm off it, his knuckles 31-48 degrees across it. Only the wrist turns — the hand where it is, the arm, the sword and all the rest\n * still: first the fist (the middle of its curled fingers) aimed at the nearest point of the handle, then rolled about that line until\n * its knuckles lie along the handle. After the sword is hung (`samPinKatana`), in the raw pose, the bake, the playback and every frame;\n * "Left wrist to the handle" turns it off for a move. */\nconst _lwA = new THREE.Vector3(), _lwB = new THREE.Vector3(), _lwC = new THREE.Vector3(), _lwD = new THREE.Vector3(), _lwQ = new THREE.Quaternion(), _lwR = new THREE.Quaternion();\nfunction samLeftWrist() {\n  if (!LOCK.leftWrist || !samKat || !B.SwordTip || !B.Hand_L || !B.L_point1 || !B.L_pink1) return;\n  model.updateMatrixWorld(true);\n  const kat = samKat.getWorldPosition(_lwA), ax = B.SwordTip.getWorldPosition(_lwB).sub(kat).normalize();\n  const W = B.Hand_L.getWorldPosition(new THREE.Vector3());\n  const hole = () => { const h = new THREE.Vector3(); for (const f of [\'point\', \'middle\', \'ring\', \'pink\']) for (const k of [1, 2, 3]) h.add(B[\'L_\' + f + k].getWorldPosition(_lwD)); return h.divideScalar(12); };\n  // the nearest point of the handle\'s line to the fist as it is\n  const H0 = hole(), P = kat.clone().addScaledVector(ax, H0.clone().sub(kat).dot(ax));\n  // 1: the fist aimed at it, about the wrist\n  const from = H0.sub(W).normalize(), to = P.clone().sub(W).normalize();\n  const hq = B.Hand_L.getWorldQuaternion(new THREE.Quaternion());\n  _lwQ.setFromUnitVectors(from, to); setWorldQ(B.Hand_L, _lwQ.clone().multiply(hq)); model.updateMatrixWorld(true);\n  // 2: rolled about that line until the knuckles lie along the handle, the index finger toward the blade\n  const kn = B.L_pink1.getWorldPosition(_lwC).sub(B.L_point1.getWorldPosition(_lwD)).normalize();\n  const k2 = kn.clone().addScaledVector(to, -kn.dot(to)), a2 = ax.clone().addScaledVector(to, -ax.dot(to));\n  if (k2.lengthSq() > 1e-6 && a2.lengthSq() > 1e-6) {\n    const a2l = a2.length(); k2.normalize(); a2.normalize(); a2.negate();   // (index finger toward the blade, always: "whichever way is nearer" spun the fist 171 degrees when his forearm moved 16 — the owner: "why is his left wrist flipping like that")\n    let ang = Math.acos(THREE.MathUtils.clamp(k2.dot(a2), -1, 1)); if (new THREE.Vector3().crossVectors(k2, a2).dot(to) < 0) ang = -ang;\n    ang *= Math.min(1, a2l / 0.6);   // (eased off where his fist points down the handle and the roll has no clear answer: it snapped 31 degrees there)\n    _lwR.setFromAxisAngle(to, ang); setWorldQ(B.Hand_L, _lwR.multiply(B.Hand_L.getWorldQuaternion(new THREE.Quaternion())));\n  }\n  model.updateMatrixWorld(true);\n}'
# HIS LEFT WRIST TO THE HANDLE (the owner: "using only his wrist make it grip the blade better from where we have it keep this still",
# "left arm wrist"): `samLeftWrist` (see its comment), its own switch, on for every move but his death
rep("function samPinKatana() {", WRIST_JS + "\nfunction samPinKatana() {")
rep("const LOCK_DEF = (n) => ({ leftHaft: false, plantR: false });", "const LOCK_DEF = (n) => ({ leftHaft: false, plantR: false, leftWrist: n !== 'Die' });")
rep("set plantR(v) { lockOf().plantR = v; } };", "set plantR(v) { lockOf().plantR = v; }, get leftWrist() { return lockOf().leftWrist !== false; }, set leftWrist(v) { lockOf().leftWrist = v; } };")
rep('<button id="lockF">Right foot planted: on</button></div>', '<button id="lockF">Right foot planted: on</button></div>\n    <div class="row"><button id="lockW">Left wrist to the handle: on</button></div>')
t = t.replace("function lockText() { $('lockL').textContent = ", "function lockText() { if ($('lockW')) $('lockW').textContent = 'Left wrist to the handle: ' + (LOCK.leftWrist ? 'on' : 'off'); $('lockL').textContent = ", 1)
rep("$('lockL').onclick = () => {", "$('lockW').onclick = () => { LOCK.leftWrist = !LOCK.leftWrist; lockSave(); keysVer++; lockText(); msg(LOCK.leftWrist ? 'His left wrist turns his fist onto the handle.' : 'His left wrist is yours: shape it any way.'); };\n$('lockL').onclick = () => {")
# after the sword is hung: the raw pose, the bake, every drawn frame, and the playback (which the export reads)
rep("  samCarry(samS);\n  samPinKatana();\n  samLeftOnHandle();\n}", "  samCarry(samS);\n  samPinKatana();\n  samLeftOnHandle();\n  samLeftWrist();\n}")
rep("    samPinKatana(); samLeftOnHandle();\n    if (window.__bakeDbg)", "    samPinKatana(); samLeftOnHandle(); samLeftWrist();\n    if (window.__bakeDbg)")
rep("    samPinKatana(); samLeftOnHandle();\n    maulHold();", "    samPinKatana(); samLeftOnHandle(); samLeftWrist();\n    maulHold();")
rep("  if (LOCK.leftHaft) leftOnHaft(null, { fistOnly: true });\n  untwist('R'); untwist('L');\n  // (each elbow", "  if (LOCK.leftHaft) leftOnHaft(null, { fistOnly: true });\n  untwist('R'); untwist('L');\n  samPinKatana(); samLeftWrist();   // (after the untwist, which turns the hand)\n  // (each elbow")
HOLD_JS = '/* HIS LEFT HAND HELD WHERE THE OWNER PUT IT ON THE HANDLE (2026-11-30, the owner, with a still of it: "it keeps sliding around keep it\n * like this on the handle"). Turned only at the wrist, the fist slid up and down the handle with wherever his arm took his wrist.\n * Now his left hand\'s place and turn IN THE SWORD\'S OWN FRAME are kept per move (`SAMLH`, taken from the frame he chose — the run\'s\n * at 0.25 s), and every moment his left arm reaches to that spot on the handle and the hand takes that turn: the same grip all\n * through, wherever the sword goes. "Hold left hand here" takes it again from the moment on screen; "Let go" frees it. */\nlet SAMLH = {}; try { SAMLH = JSON.parse(localStorage.getItem(\'samLeftHold\') || \'{}\') || {}; } catch (e) { SAMLH = {}; }\nconst _lhP = new THREE.Vector3(), _lhQ = new THREE.Quaternion();\nfunction samLeftHold() {\n  const H = (typeof ANIM !== \'undefined\' && ANIM.cur) ? SAMLH[ANIM.cur] : null;\n  if (!H || !samKat || !B.Hand_L) return false;\n  model.updateMatrixWorld(true);\n  _lhP.fromArray(H.p).applyMatrix4(samKat.matrixWorld);\n  _lhQ.fromArray(H.q); const kq = samKat.getWorldQuaternion(new THREE.Quaternion()), want = kq.multiply(_lhQ);\n  reachArm(\'L\', _lhP.clone());\n  setWorldQ(B.Hand_L, want); model.updateMatrixWorld(true);\n  return true;\n}\nfunction samLeftHoldTake() {\n  if (!ANIM.cur || !samKat || !B.Hand_L) return;\n  model.updateMatrixWorld(true);\n  const rel = samKat.matrixWorld.clone().invert().multiply(B.Hand_L.matrixWorld), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); rel.decompose(p, q, s);\n  SAMLH[ANIM.cur] = { p: p.toArray().map((x) => +x.toFixed(6)), q: q.toArray().map((x) => +x.toFixed(6)), t: +ANIM.t.toFixed(3) };\n  samLeftHoldSave();\n}\nfunction samLeftHoldSave() {\n  try { localStorage.setItem(\'samLeftHold\', JSON.stringify(SAMLH)); } catch (e) { /* */ }\n  fetch(\'poses/sam_left_hold.json\', { method: \'POST\', headers: { \'Content-Type\': \'application/json\' }, body: JSON.stringify(SAMLH) }).catch(() => {});\n  keysVer++;\n}'
rep("function samLeftWrist() {\n  if (!LOCK.leftWrist", HOLD_JS + "\nfunction samLeftWrist() {\n  if (samLeftHold()) return;   // (held where the owner put it: `samLeftHold`)\n  if (!LOCK.leftWrist")
rep('<div class="row"><button id="lockW">Left wrist to the handle: on</button></div>', '<div class="row"><button id="lockW">Left wrist to the handle: on</button></div>\n    <div class="row"><button id="lhHold" title="Keep his left hand where it is on the handle now, all through this move">Hold left hand here</button><button id="lhFree">Let go</button></div>')
rep("$('lockW').onclick = () => {", "$('lhHold').onclick = () => { if (!ANIM.cur) { msg('Pick a move first.'); return; } samLeftHoldTake(); msg('His left hand stays there on the handle all through his ' + ANIM.cur.toLowerCase() + '.'); };\n$('lhFree').onclick = () => { if (!ANIM.cur) return; delete SAMLH[ANIM.cur]; samLeftHoldSave(); msg('His left hand is free again in his ' + ANIM.cur.toLowerCase() + '.'); };\n$('lockW').onclick = () => {")
HEAD_JS = '/* HIS HEAD STEADIER (2026-11-30, the owner: "make his head jerk less jarring"). Measured on the run: his head\'s own motion is smooth\n * frame to frame, but it is thrown about — 25 degrees against his chest each stride, and most of its turning is his body\'s. A runner\n * holds his head steady: after the bake\'s smoothing, each moment his head is turned part of the way (`SAMHEAD`, the "steady head"\n * slider; his run at 0.5) back toward its average facing over the move — half the turn taken in his neck, the rest in his head — and\n * nothing else of him moves. */\nlet SAMHEAD = { Run: 0.5 }; try { Object.assign(SAMHEAD, JSON.parse(localStorage.getItem(\'samHead\') || \'{}\')); } catch (e) { /* */ }\nfunction samHeadK() { return (typeof ANIM !== \'undefined\' && ANIM.cur && SAMHEAD[ANIM.cur]) || 0; }\nfunction samSteadyHead(tracks) {\n  const k = samHeadK(); if (k <= 0 || !B.Neck || !B.Head) return;\n  const T = new Map(tracks), chain = []; { let o = B.Head; while (o && o.isBone) { chain.unshift(o); o = o.parent; } }\n  const N = BAKE_N, QN = T.get(B.Neck), QH = T.get(B.Head); if (!QN || !QH) return;\n  const setAt = (s) => { for (const o of chain) { const Q = T.get(o); if (Q) o.quaternion.set(Q[s * 4], Q[s * 4 + 1], Q[s * 4 + 2], Q[s * 4 + 3]); } model.updateMatrixWorld(true); };\n  const qs = []; for (let s = 0; s < N; s++) { setAt(s); qs.push(B.Head.getWorldQuaternion(new THREE.Quaternion())); }\n  const r0 = qs[0]; let mx = 0, my = 0, mz = 0, mw = 0;\n  for (const x of qs) { const sg = x.x * r0.x + x.y * r0.y + x.z * r0.z + x.w * r0.w < 0 ? -1 : 1; mx += x.x * sg; my += x.y * sg; mz += x.z * sg; mw += x.w * sg; }\n  const avg = new THREE.Quaternion(mx, my, mz, mw).normalize(), id = new THREE.Quaternion();\n  for (let s = 0; s < N; s++) {\n    setAt(s);\n    const want = qs[s].clone().slerp(avg, k), c = want.clone().multiply(qs[s].clone().invert());\n    setWorldQ(B.Neck, id.clone().slerp(c, 0.5).multiply(B.Neck.getWorldQuaternion(new THREE.Quaternion()))); model.updateMatrixWorld(true);\n    setWorldQ(B.Head, want); model.updateMatrixWorld(true);\n    QN.set([B.Neck.quaternion.x, B.Neck.quaternion.y, B.Neck.quaternion.z, B.Neck.quaternion.w], s * 4);\n    QH.set([B.Head.quaternion.x, B.Head.quaternion.y, B.Head.quaternion.z, B.Head.quaternion.w], s * 4);\n  }\n}'
HEAD_SLIDER = '<label style="flex:1;color:var(--dim)">steady head <input id="steadyHead" type="range" min="0" max="1" step="0.05" value="0" style="width:100%" title="Hold his head steadier through this move: 0 as the move has it"></label>'
HEAD_IN = "$('steadyHead').oninput = () => { if (!ANIM.cur) return; SAMHEAD[ANIM.cur] = +$('steadyHead').value; try { localStorage.setItem('samHead', JSON.stringify(SAMHEAD)); } catch (e) { /* */ } keysVer++; msg('His head ' + (SAMHEAD[ANIM.cur] > 0 ? 'held ' + Math.round(SAMHEAD[ANIM.cur] * 100) + '% steadier' : 'as the move has it') + ' in his ' + ANIM.cur.toLowerCase() + '.'); };"
rep("let samGltf = null;", "let samGltf = null;\n" + HEAD_JS)
rep("  samPosSmooth(kernel(5 * SK));", "  samSteadyHead(tracks);\n  samPosSmooth(kernel(5 * SK));")
rep('<label style="flex:1;color:var(--dim)">smooth <input id="smooth"', HEAD_SLIDER + '<label style="flex:1;color:var(--dim)">smooth <input id="smooth"')
rep("$('smooth').oninput = () => {", HEAD_IN + "\n$('smooth').oninput = () => {")
rep("$('smooth').value = String(samSmoothK());", "$('smooth').value = String(samSmoothK()); $('steadyHead').value = String(samHeadK());")
GUARD_JS = '/* HIS GUARD, AS THE GAME PUTS IT ON HIM IN A FIGHT (2026-11-30, the owner: "show me his guard … in poser") — a preview, not part of\n * the move: what main.js\'s `samTwoHand` does between his cuts (standing, walking, circling; never at a run or mid-cut). His sword fist\n * a forearm in front of his belly, square to his torso (`SAM_GUARD_OUT` 0.46 of his 2.45 m, between his navel and chest), the elbow\n * down along him and a little out; the blade turned at you — your chest, 3 m in front of him, within a cone of his front; his left wrist\n * a hand\'s width down the handle, its elbow down and out. Shown with "His guard (in a fight)"; never baked or saved. */\nlet SAM_GUARD_SHOW = false;\nconst SAM_GUARD_OUT = 0.46;\nfunction samGuard() {\n  if (!SAM_GUARD_SHOW || !samKat || !B.SwordTip || !B.Hand_R || !B.Hand_L) return;\n  model.updateMatrixWorld(true);\n  const k = H / SAM_H, V3 = () => new THREE.Vector3();\n  const mq = model.getWorldQuaternion(new THREE.Quaternion()), F = V3().set(0, 0, 1).applyQuaternion(mq), L = V3().set(1, 0, 0).applyQuaternion(mq);\n  const by = (n) => { let o = null; model.traverse((x) => { if (!o && x.name === n) o = x; }); return o; };\n  const hip = B.Pelvis, neck = by(\'DEF-spine004\'), navel = by(\'DEF-spine002\'), chest = B.Spine_03; if (!neck || !navel) return;\n  const A = hip.getWorldPosition(V3()), N = neck.getWorldPosition(V3()).sub(A).normalize();\n  const U = F.clone().addScaledVector(N, -F.dot(N)).normalize();\n  const G = navel.getWorldPosition(V3()).lerp(chest.getWorldPosition(V3()), 0.35).addScaledVector(U, SAM_GUARD_OUT * k);\n  // (no nearer his core than 0.30 of him: pushed out of his front)\n  { const off = G.clone().sub(A), along = off.dot(N), rad = off.clone().addScaledVector(N, -along); const min = 0.30 * k; if (rad.length() < min) G.addScaledVector(U, min - rad.length()); }\n  reachArm(\'R\', G);\n  { const pole = N.clone().multiplyScalar(-0.6); pole.y -= 0.6; pole.addScaledVector(L, -0.5); pole.normalize(); const el = B.Forearm_R.getWorldPosition(V3()); swingElbow(\'R\', el.addScaledVector(pole, 0.25 * k), 1); }\n  model.updateMatrixWorld(true); samPinKatana();\n  // the blade at you: from his sword fist to your chest, held within his front (55 degrees across, 35 up or down)\n  const kat = samKat.getWorldPosition(V3()), cur = B.SwordTip.getWorldPosition(V3()).sub(kat).normalize();\n  const hr = B.Hand_R.getWorldPosition(V3()), feet = Math.min(B.Foot_L.getWorldPosition(V3()).y, B.Foot_R.getWorldPosition(V3()).y);\n  const you = A.clone().addScaledVector(F, 3.0 * k); you.y = feet + (1.7 - 0.45) * k;\n  let v = you.sub(hr); if (v.lengthSq() < 1e-6) v = F.clone();\n  { const hz = Math.hypot(v.x, v.z) || 1e-4, yaw = Math.atan2(v.x, v.z), fy = Math.atan2(F.x, F.z); let dy = Math.atan2(Math.sin(yaw - fy), Math.cos(yaw - fy)); dy = THREE.MathUtils.clamp(dy, -0.96, 0.96);\n    const pt = THREE.MathUtils.clamp(Math.atan2(v.y, hz), -0.61, 0.61), y2 = fy + dy; v = V3().set(Math.sin(y2) * Math.cos(pt), Math.sin(pt), Math.cos(y2) * Math.cos(pt)); }\n  const turn = new THREE.Quaternion().setFromUnitVectors(cur, v.normalize());\n  setWorldQ(B.Hand_R, turn.multiply(B.Hand_R.getWorldQuaternion(new THREE.Quaternion()))); model.updateMatrixWorld(true); samPinKatana();\n  // his left wrist a hand\'s width down the handle\n  const k2 = samKat.getWorldPosition(V3()), tp = B.SwordTip.getWorldPosition(V3()), blade = tp.clone().sub(k2).normalize();\n  const tgt = B.Hand_R.getWorldPosition(V3()).addScaledVector(blade, -SAM_GRIP_GAP * k);\n  reachArm(\'L\', tgt);\n  { const pole = blade.clone().multiplyScalar(-0.6); pole.y -= 0.6; pole.addScaledVector(L, 0.5); pole.normalize(); const el = B.Forearm_L.getWorldPosition(V3()); swingElbow(\'L\', el.addScaledVector(pole, 0.25 * k), 1); }\n  model.updateMatrixWorld(true);\n}'
rep("function samPinKatana() {", GUARD_JS + "\nfunction samPinKatana() {")
# (removed 2026-11-30: the guard preview button and sliders — the owner: "i dont need sliders let me drag it again": the guard is a move now)
# (removed 2026-11-30: the guard preview button and sliders — the owner: "i dont need sliders let me drag it again": the guard is a move now)
# (removed 2026-11-30: the guard preview button and sliders — the owner: "i dont need sliders let me drag it again": the guard is a move now)
GSET_JS = '/* HIS GUARD SHAPED (2026-11-30, the owner: "let me adjust the guard"): the guard\'s own numbers on sliders — the fist out from him, up\n * his body, to his side; the blade\'s aim up/down and across; his left hand down the handle; each elbow in or out — live on the preview,\n * kept here (`samGuardSet`), and "Save guard to the game" writes them beside his moves (`.guard` in assets/samurai-anims.json), which\n * the game\'s `samTwoHand` reads. "Guard as it was" puts the game\'s own numbers back. */\nconst SAMGD_DEF = { out: 0.46, up: 0.35, side: 0, aimUp: -0.45, aimSide: 0, gap: 0.165, elbowR: -0.5, elbowL: 0.5 };\nlet SAMGD = Object.assign({}, SAMGD_DEF); let samGdLocal = false;\ntry { const s = localStorage.getItem(\'samGuardSet\'); if (s) { Object.assign(SAMGD, JSON.parse(s)); samGdLocal = true; } } catch (e) { /* */ }\nconst SAMGD_UI = [[\'out\', \'fist out from him\', 0.15, 0.9, 0.01], [\'up\', \'fist up his body\', -0.6, 1.6, 0.01], [\'side\', \'fist to his left / right\', -0.45, 0.45, 0.01],\n  [\'aimUp\', \'blade aimed up / down\', -1.6, 0.9, 0.01], [\'aimSide\', \'blade aimed left / right\', -1.0, 1.0, 0.01], [\'gap\', \'left hand down the handle\', 0.05, 0.35, 0.005],\n  [\'elbowR\', \'right elbow in / out\', -1.6, 1.6, 0.05], [\'elbowL\', \'left elbow in / out\', -1.6, 1.6, 0.05]];\nfunction samGdSave() { try { localStorage.setItem(\'samGuardSet\', JSON.stringify(SAMGD)); } catch (e) { /* */ } }\nfunction samGdSync() { for (const [k] of SAMGD_UI) { const el = document.getElementById(\'gd_\' + k); if (el) el.value = String(SAMGD[k]); } }'
GSET_UI = '{ const box = $(\'guardUI\'); const rows = SAMGD_UI.map(([k, lab, a, b, st]) => `<label style="display:block;color:var(--dim);font-size:11px;margin-top:3px">${lab}<input id="gd_${k}" type="range" min="${a}" max="${b}" step="${st}" value="${SAMGD[k]}" style="width:100%"></label>`).join(\'\');\n  box.innerHTML = \'<p style="margin:2px 0 4px"><b>Shape his guard</b> — live on him; saved with his moves when you press the button.</p>\' + rows +\n    \'<div class="row" style="margin-top:6px"><button id="gdSave">Save guard to the game</button><button id="gdReset">Guard as it was</button></div>\';\n  for (const [k] of SAMGD_UI) $(\'gd_\' + k).oninput = (e) => { SAMGD[k] = +e.target.value; samGdLocal = true; samGdSave(); };\n  $(\'gdReset\').onclick = () => { Object.assign(SAMGD, SAMGD_DEF); samGdSave(); samGdSync(); msg(\'His guard as the game had it (press Save guard to the game to put it back there too).\'); };\n  $(\'gdSave\').onclick = async () => {\n    const d = await fetch(\'../assets/samurai-anims.json?\' + Date.now()).then((r) => (r.ok ? r.json() : null)).catch(() => null) || { clips: {} };\n    d.guard = Object.fromEntries(Object.keys(SAMGD_DEF).map((k) => [k, +(+SAMGD[k]).toFixed(4)]));\n    const r = await fetch(\'../assets/samurai-anims.json\', { method: \'POST\', headers: { \'Content-Type\': \'application/json\' }, body: JSON.stringify(d) }).catch(() => null);\n    msg(r && r.ok ? \'Saved — his guard in the game is this one now. Reload the game to see it.\' : \'Could not save the guard to the game.\');\n  }; }'
rep("let SAM_GUARD_SHOW = false;", GSET_JS + "\nlet SAM_GUARD_SHOW = false;")
# the guard reads them
rep("const G = navel.getWorldPosition(V3()).lerp(chest.getWorldPosition(V3()), 0.35).addScaledVector(U, SAM_GUARD_OUT * k);", "const G = navel.getWorldPosition(V3()).lerp(chest.getWorldPosition(V3()), SAMGD.up).addScaledVector(U, SAMGD.out * k).addScaledVector(L, SAMGD.side * k);")
rep("  { const pole = N.clone().multiplyScalar(-0.6); pole.y -= 0.6; pole.addScaledVector(L, -0.5);", "  { const pole = N.clone().multiplyScalar(-0.6); pole.y -= 0.6; pole.addScaledVector(L, SAMGD.elbowR);")
rep("  const you = A.clone().addScaledVector(F, 3.0 * k); you.y = feet + (1.7 - 0.45) * k;", "  const you = A.clone().addScaledVector(F, 3.0 * k); you.y = feet + (1.7 + SAMGD.aimUp) * k;")
rep("const pt = THREE.MathUtils.clamp(Math.atan2(v.y, hz), -0.61, 0.61), y2 = fy + dy;", "const pt = THREE.MathUtils.clamp(Math.atan2(v.y, hz), -0.61, 0.61), y2 = fy + dy + SAMGD.aimSide;")
rep("  const tgt = B.Hand_R.getWorldPosition(V3()).addScaledVector(blade, -SAM_GRIP_GAP * k);", "  const tgt = B.Hand_R.getWorldPosition(V3()).addScaledVector(blade, -SAMGD.gap * k);")
rep("  { const pole = blade.clone().multiplyScalar(-0.6); pole.y -= 0.6; pole.addScaledVector(L, 0.5);", "  { const pole = blade.clone().multiplyScalar(-0.6); pole.y -= 0.6; pole.addScaledVector(L, SAMGD.elbowL);")
# the panel: sliders under the guard's button
# (removed 2026-11-30: the guard preview button and sliders — the owner: "i dont need sliders let me drag it again": the guard is a move now)
# (removed 2026-11-30: the guard preview button and sliders — the owner: "i dont need sliders let me drag it again": the guard is a move now)
# the game's saved guard, when this browser has none of its own
rep("    GAME = d && d.clips ? d : {", "    if (d && d.guard && !samGdLocal) { Object.assign(SAMGD, d.guard); samGdSync(); }\n    GAME = d && d.clips ? d : {")
GEXP_JS = "// the guard for the game: the arms against his chest (roots) or their parents (the rest), the fingers, the sword in his fist\nconst SAM_GUARD_ROOTS = ['DEF-shoulderL', 'DEF-shoulderR', 'DEF-upper_armL', 'DEF-upper_armR'];\nfunction samGuardExport() {\n  animPose(0.25); samPinKatana(); model.updateMatrixWorld(true);\n  const chest = B.Spine_03, ci = chest.matrixWorld.clone().invert(), rel = {}, local = {};\n  for (const n of SAM_GUARD_ROOTS) { let o = null; model.traverse((x) => { if (!o && x.name === n) o = x; }); if (!o) continue;\n    const m = ci.clone().multiply(o.matrixWorld), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); m.decompose(p, q, s);\n    rel[n] = { p: p.toArray().map((x) => +x.toFixed(6)), q: q.toArray().map((x) => +x.toFixed(6)) }; }\n  model.traverse((o) => { if (o.isBone && /^DEF-(upper_arm[LR]001|forearm[LR](001)?|hand[LR]|f_|thumb|palm)/.test(o.name)) local[o.name] = o.quaternion.toArray().map((x) => +x.toFixed(6)); });\n  const g = B.SwordGrip;\n  return { what: 'his guard as the owner shaped it in tools/sam_pose.html', clip: '_guard', kind: 'guard', rel, local,\n    grip: { p: g.position.toArray().map((x) => +x.toFixed(6)), q: g.quaternion.toArray().map((x) => +x.toFixed(6)) } };\n}"
# HIS GUARD AS A MOVE YOU SHAPE (the owner: "i dont need sliders let me drag it again it keeps reverting start with his orinigal guard let
# me shape whatever i want"). "His guard" in the menu: built once from his idle's first frame with the game's ORIGINAL guard laid on
# (`samGuard` at the game's own numbers) — then it is a move like the others, two frames of the one pose: every dot drags it, nothing
# puts it back. Its "Save to the game" writes it (`samGuardExport`): his shoulders and upper arms as they stand against his CHEST (they
# hang off the rig, so the game carries them on whatever his body does), the rest of both arms and the fingers as they turn off their
# parents, and the sword in his fist; the game's guard (`samTwoHand`) lays it on him in place of its own, by the guard's weight.
GSET_JS2 = GSET_JS.replace("let SAMGD = Object.assign({}, SAMGD_DEF); let samGdLocal = false;\ntry { const s = localStorage.getItem('samGuardSet'); if (s) { Object.assign(SAMGD, JSON.parse(s)); samGdLocal = true; } } catch (e) { /* */ }", "let SAMGD = Object.assign({}, SAMGD_DEF); let samGdLocal = true;   // (the game's own guard: the starting point for the guard move)")
t = t.replace(GSET_JS, GSET_JS2)
rep("  mixer.stopAllAction(); mixer.uncacheRoot(model);\n  for (const [o, q] of restQ) o.quaternion.copy(q); pelvis.position.copy(restPel); model.updateMatrixWorld(true);\n  res({ anims });",
"""  mixer.stopAllAction(); mixer.uncacheRoot(model);
  { const idle = anims.find((a) => a.clip === 'idle');
    if (idle && B.SwordGrip) {
      const F0 = idle.frames[0];
      for (const o of bonesAll) { if (F0.bones[o.name]) o.quaternion.fromArray(F0.bones[o.name]); if (F0.pos && F0.pos[o.name]) o.position.fromArray(F0.pos[o.name]); }
      pelvis.position.fromArray(F0.pelvisPos); model.updateMatrixWorld(true);
      samPinKatana(); SAM_GUARD_SHOW = true; samGuard(); SAM_GUARD_SHOW = false; samPinKatana(); model.updateMatrixWorld(true);
      const bones = {}, pos = {}; for (const o of bonesAll) { bones[o.name] = o.quaternion.toArray().map((x) => +x.toFixed(5)); if (F0.pos && F0.pos[o.name]) pos[o.name] = o.position.toArray().map((x) => +x.toFixed(5)); }
      for (const [o] of FOREST) pos[o.name] = o.position.toArray().map((x) => +x.toFixed(5));
      const G = { f: 0, bones, pos, pelvisPos: pelvis.position.toArray().map((x) => +x.toFixed(5)) };
      anims.splice(anims.indexOf(idle) + 1, 0, { name: 'Guard', clip: '_guard', dur: 1.6, hit: null, frames: [G, Object.assign({}, G, { f: 1 })] });
    }
  }
  for (const [o, q] of restQ) o.quaternion.copy(q); pelvis.position.copy(restPel); model.updateMatrixWorld(true);
  res({ anims });""")
rep("let SAM_GUARD_SHOW = false;", GEXP_JS + "\nlet SAM_GUARD_SHOW = false;")
rep("$('saveGame').onclick = () => gamePut((C, A) => { const X = window.__stkExport(Math.max(30, Math.round(A.dur * 36)));", "$('saveGame').onclick = () => gamePut((C, A) => { const X = A.clip === '_guard' ? samGuardExport() : window.__stkExport(Math.max(30, Math.round(A.dur * 36)));")
rep("function samGuardExport() {", "window.__samGuardExport = () => samGuardExport();   // (a probe's)\nfunction samGuardExport() {")
# a probe's way in (headless only: `?run=<script>` loads one after the page; nothing here runs without it)
rep("window.__samGuardExport = () => samGuardExport();", "window.__samIn = () => ({ B, LOCK, ANIM, model, kat: () => samKat, animPose, samLeftWrist, setWorldQ, THREE });\nif (/[?&]run=/.test(location.search)) setTimeout(() => import(new URLSearchParams(location.search).get('run')), 500);\nwindow.__samGuardExport = () => samGuardExport();")
# BACK TO WHAT'S IN THE GAME (2026-11-30, the owner: "his arm is moving weird on his idle go back to what i saved"): the move as he last
# saved it to the game becomes the move here (its frames, every bone of every moment), with none of the changes made since: his changes,
# held parts, elbows, smoothing and steady head all go (they are in the save already), and the grip goes back to the saved one. Kept in
# this browser (`samBase`), so a reload starts from it too; anything shaped after it is a change on top, like any move.
rep('<button id="unsaveGame">Use the game\'s own</button></div>', '<button id="unsaveGame">Use the game\'s own</button></div>\n      <div class="row"><button id="fromGame">Back to what\'s in the game</button></div>')
FROM_JS = """
let SAMBASE = {}; try { SAMBASE = JSON.parse(localStorage.getItem('samBase') || '{}') || {}; } catch (e) { SAMBASE = {}; }
function samBaseFrames(C) {
  const frames = [];
  for (let i = 0; i <= C.n; i++) {
    const bones = {}, pos = {};
    for (const nm of C.names) { const Q = C.q[nm]; if (Q) bones[nm] = Q.slice(i * 4, i * 4 + 4); }
    for (const nm in C.p || {}) { if (nm !== 'Katana') pos[nm] = C.p[nm].slice(i * 3, i * 3 + 3); }
    frames.push({ f: i / C.n, bones, pos, pelvisPos: C.pel.slice(i * 3, i * 3 + 3) });
  }
  return frames;
}
function samBaseApply(name) { const A = ANIM.data[name], C = SAMBASE[name]; if (A && C && C.q) { A.frames = samBaseFrames(C); A.fromGame = C.saved || 1; } }
async function samFromGame() {
  const name = ANIM.cur, A = ANIM.data[name]; if (!A) return;
  await gameLoad(); const C = GAME && GAME.clips[A.clip];
  if (!C || !C.q) { msg('His ' + name.toLowerCase() + ' has nothing saved in the game to go back to.'); return; }
  SAMBASE[name] = C; try { localStorage.setItem('samBase', JSON.stringify(SAMBASE)); } catch (e) { msg('Could not keep it in this browser (full?)'); }
  samBaseApply(name);
  for (const k of ['keys', 'pins', 'rec', 'adj', 'poles']) delete ANIM[k][name];
  SAMHEAD[name] = 0; SAMSMOOTH[name] = 0.001;
  try { localStorage.setItem('samHead', JSON.stringify(SAMHEAD)); localStorage.setItem('samSmooth', JSON.stringify(SAMSMOOTH)); } catch (e) { /* */ }
  if (C.gp) SAMGP[name] = C.gp; else delete SAMGP[name];
  try { localStorage.setItem('samGripPos', JSON.stringify(SAMGP)); } catch (e) { /* */ }
  if (SAMLH[name]) { delete SAMLH[name]; samLeftHoldSave(); }
  LOCK.leftWrist = false; lockSave(); lockText();   // (the saved grip is in the move: turned again on top of it, his left hand came 6.6 degrees off what was saved)
  baked = null; animSave();
  if ($('steadyHead')) $('steadyHead').value = '0';
  if ($('smooth')) $('smooth').value = '1';
  msg('His ' + name.toLowerCase() + ' is back to what you saved to the game' + (C.saved ? ' (' + new Date(C.saved).toLocaleTimeString() + ')' : '') + '. Shape on from here.');
}
$('fromGame').onclick = () => samFromGame();
window.__samFromGame = () => samFromGame();
"""
rep("$('unsaveGame').onclick = ", FROM_JS + "\n$('unsaveGame').onclick = ")
rep("  for (const a of d.anims || []) { ANIM.data[a.name] = a; const o = document.createElement('option'); o.value = a.name; o.textContent = 'His ' + a.name.toLowerCase(); $('anim').appendChild(o); }\n  gameLoad();",
    "  for (const a of d.anims || []) { ANIM.data[a.name] = a; const o = document.createElement('option'); o.value = a.name; o.textContent = 'His ' + a.name.toLowerCase(); $('anim').appendChild(o); }\n  for (const n in SAMBASE) samBaseApply(n);   // (a move put back to what's in the game)\n  gameLoad();")
# HIS FINGERS STAY WHERE YOU LEAVE THEM (2026-11-30, the owner: "make his fingers stop where they are when i adjust"): a finger's change
# was a turn laid on the move's own, so a finger the move curls kept curling under it, and one grabbed as the move played was written only
# for the moments held and eased back either side. A finger (DEF-f_*, DEF-thumb*) moved any way is now pinned: held at exactly the turn
# you left it, all through the move (`ANIM.pins`, laid on after the changes; its held moments and changes cleared, which would undo it).
rep("function animEdit(bone, before) {\n  if (!ANIM.cur || !bone || bone === B.Weapon_R || !before) return;\n  const n = bone.name, after = bone.quaternion.clone(), L = ANIM.keys[ANIM.cur] || (ANIM.keys[ANIM.cur] = []);",
"""const samIsFinger = (o) => !!(o && /^DEF-(f_|thumb)/.test(o.name));
function samPinFinger(bone, q) {
  const n = bone.name; (ANIM.pins[ANIM.cur] || (ANIM.pins[ANIM.cur] = {}))[n] = q.toArray().map((x) => +x.toFixed(5));
  if (ANIM.rec[ANIM.cur]) delete ANIM.rec[ANIM.cur][n];
  for (const k of ANIM.keys[ANIM.cur] || []) delete k.bones[n];
  if (ANIM.keys[ANIM.cur]) ANIM.keys[ANIM.cur] = ANIM.keys[ANIM.cur].filter((k) => Object.keys(k.bones).length);
}
function animEdit(bone, before) {
  if (!ANIM.cur || !bone || bone === B.Weapon_R || !before) return;
  if (samIsFinger(bone) && mode !== 'moment') { samPinFinger(bone, bone.quaternion); animSave(); return; }   // (pinned all through only when changes are for the whole move)
  const n = bone.name, after = bone.quaternion.clone(), L = ANIM.keys[ANIM.cur] || (ANIM.keys[ANIM.cur] = []);""")
rep("function recordHold(bone, q, d) {\n", "function recordHold(bone, q, d) {\n  if (samIsFinger(bone)) { samPinFinger(bone, q); d.wrote = true; const now = performance.now(); if (now - recSaveT > 1000) { recSaveT = now; animSaveNoBake(); } return; }\n")
rep("    if (drag.wrote) { animSave(); msg('Held through '", "    if (drag.wrote && samIsFinger(drag.turns)) { animSave(); msg('That finger stays there all through the move — saved.'); }\n    else if (drag.wrote) { animSave(); msg('Held through '")
rep("window.__samIn = () => ({", "window.__samAnimEdit = (b, q) => animEdit(b, q); window.__samRecordHold = (b, q, d) => recordHold(b, q, d); window.__samBump = () => { keysVer++; };   // (probes')\nwindow.__samIn = () => ({")
# NOTHING YOU MOVE DRIFTS BACK (2026-11-30, the owner: "make nothing drift back … no joint i move … make the left hand not drift back
# either i should be able to move anything freely"). Measured (`tools/samdrift.js`): a joint turned and let go stayed exactly, but his
# left hand was turned 14-22 degrees back onto the handle by the wrist grip (`samLeftWrist`) or pulled back by the left-hand hold
# (`samLeftHold`); a joint held as the move played was 3-10 degrees off at the held moments (the bake's smoothing) and went back to
# the move's own motion after them. Now: (1) while you drag any part of his left arm neither turns it, and once you have moved one
# in a move the hold is let go for that move, and the wrist grip too if it was his hand ("Hold left hand here" / "Left wrist to the
# handle" put them back); (2) the held moments are laid on exactly after the smoothing; (3) let go, a hold carries on as a change to
# the whole move — the turn you gave it at the last moment you held it, laid on all through, as a change let go does — so the part
# keeps its motion with your change in it instead of going back.
rep("function samLeftWrist() {\n  if (samLeftHold()) return;", "const samIsLeftArm = (o) => !!(o && /^DEF-(shoulder|upper_arm|forearm|hand)L/.test(o.name));\nfunction samLeftWrist() {\n  if (typeof drag !== 'undefined' && drag && samIsLeftArm(drag.turns)) return;   // (his left arm yours while you move it)\n  if (samLeftHold()) return;")
rep("function animEdit(bone, before) {\n  if (!ANIM.cur || !bone || bone === B.Weapon_R || !before) return;\n",
"""function samLeftFree(bone) {   // (a part of his left arm you moved: nothing pulls it back)
  if (!ANIM.cur || !samIsLeftArm(bone)) return;
  let said = [];
  if (SAMLH[ANIM.cur]) { delete SAMLH[ANIM.cur]; samLeftHoldSave(); said.push('the hold on the handle'); }
  if (/^DEF-handL/.test(bone.name) && LOCK.leftWrist) { LOCK.leftWrist = false; lockSave(); lockText(); said.push('the wrist grip'); }
  if (said.length) setTimeout(() => msg('His left arm is yours in this move — let go of ' + said.join(' and ') + '.'), 50);
}
function samHoldToShift(o, s) {   // (a hold let go carries on as a change to the whole move)
  const R = ANIM.rec[ANIM.cur] && ANIM.rec[ANIM.cur][o.name]; if (!R || !R[s]) return;
  const t0 = ANIM.t; animPoseRaw(s / BAKE_N);
  const before = o.quaternion.clone(), after = new THREE.Quaternion().fromArray(R[s]), n = o.name, L = ANIM.keys[ANIM.cur] || (ANIM.keys[ANIM.cur] = []);
  const e = before.clone().invert().multiply(after); let any = false;
  for (const k of L) if (k.bones[n]) { k.bones[n] = new THREE.Quaternion().fromArray(k.bones[n]).multiply(e).toArray().map((x) => +x.toFixed(5)); any = true; }
  if (!any) { const tt = +(s / BAKE_N).toFixed(4); let k = L.find((q) => Math.abs(q.t - tt) < 0.002); if (!k) { k = { t: tt, bones: {} }; L.push(k); L.sort((a, b) => a.t - b.t); } k.bones[n] = after.toArray().map((x) => +x.toFixed(5)); }
  ANIM.t = t0;
}
function animEdit(bone, before) {
  if (!ANIM.cur || !bone || bone === B.Weapon_R || !before) return;
  samLeftFree(bone);
""")
rep("    else if (drag.wrote) { animSave(); msg('Held through '", "    else if (drag.wrote) { samLeftFree(drag.turns); samHoldToShift(drag.turns, drag.lastS); animSave(); msg('Held through '")
rep("  samSteadyHead(tracks);\n", """  { const RC2 = ANIM.rec[ANIM.cur] || {};   // (the moments you held a part: exactly as you held them, after the smoothing)
    for (const [o, S] of tracks) { const H = RC2[o.name]; if (!H) continue; for (const key in H) { const s = +key; if (s >= 0 && s < BAKE_N) S.set(H[key], s * 4); } } }
  samSteadyHead(tracks);
""")
rep("window.__samAnimEdit = (b, q) => animEdit(b, q);", "window.__samAnimEdit = (b, q) => animEdit(b, q); window.__samHoldToShift = (o, s) => samHoldToShift(o, s); window.__samLeftFree = (b) => samLeftFree(b); window.__samLeftHoldTake = () => samLeftHoldTake();")
# HELD ON THE LOOP, HELD ALL ROUND IT (2026-11-30, the owner: "his joints need to stay where i hold them on a loop and save exactly like
# that they should not be moving back how many time do i have to say it"). A part held as the move played was written for the moments
# held and eased back to the move's own motion either side (`REC_FEATHER`), then carried on as a change (`samHoldToShift`): it still
# moved back. Now a part you have held keeps your turns all round the loop: at the moments held, exactly what you held; between them,
# from the last held turn to the next held turn (one hold: that turn all through) — never the move's own. After the smoothing too.
rep("""    for (const n in RC) {   // (what you held there as it played — at full weight on the moments held, eased off either side of them)
      const o = byName[n]; if (!o) continue; const H = RC[n];
      if (H[s]) { o.quaternion.fromArray(H[s]); continue; }""", """    for (const n in RC) {   // (what you held there as it played: your turns all round the loop, `samRecAt`)
      const o = byName[n]; if (!o) continue; const H = RC[n];
      if (samRecAt(H, s, o.quaternion)) continue;""")
rep("const REC_FEATHER = 7;", """const REC_FEATHER = 7;
function samRecAt(H, s, out) {   // (a held part's turn at moment s: what you held there, or from the last held turn to the next)
  if (H[s]) { out.fromArray(H[s]); return true; }
  let p = -1, q = -1;
  for (let d = 1; d < BAKE_N; d++) { const k = (s - d + BAKE_N) % BAKE_N; if (H[k]) { p = k; break; } }
  if (p < 0) return false;
  for (let d = 1; d < BAKE_N; d++) { const k = (s + d) % BAKE_N; if (H[k]) { q = k; break; } }
  if (q === p) { out.fromArray(H[p]); return true; }
  const gap = (q - p + BAKE_N) % BAKE_N, u = ((s - p + BAKE_N) % BAKE_N) / gap;
  out.slerpQuaternions(new THREE.Quaternion().fromArray(H[p]), new THREE.Quaternion().fromArray(H[q]), u); return true;
}""")
rep("""    for (const [o, S] of tracks) { const H = RC2[o.name]; if (!H) continue; for (const key in H) { const s = +key; if (s >= 0 && s < BAKE_N) S.set(H[key], s * 4); } } }""",
"""    const qq = new THREE.Quaternion();
    for (const [o, S] of tracks) { const H = RC2[o.name]; if (!H || !Object.keys(H).length) continue; for (let s = 0; s < BAKE_N; s++) if (samRecAt(H, s, qq)) S.set([qq.x, qq.y, qq.z, qq.w], s * 4); } }""")
rep("samLeftFree(drag.turns); samHoldToShift(drag.turns, drag.lastS); animSave();", "samLeftFree(drag.turns); animSave();")
# (your holds win over the steady head too: laid on after it — his run's neck, held, was 4.6 degrees off what was held)
rep("""  samSteadyHead(tracks);
  samPosSmooth(kernel(5 * SK));""", """  samSteadyHead(tracks);
  { const RC3 = ANIM.rec[ANIM.cur] || {}, q3 = new THREE.Quaternion();
    for (const [o, S] of tracks) { const H = RC3[o.name]; if (!H || !Object.keys(H).length) continue; for (let s = 0; s < BAKE_N; s++) if (samRecAt(H, s, q3)) S.set([q3.x, q3.y, q3.z, q3.w], s * 4); } }
  samPosSmooth(kernel(5 * SK));""")
# (the guard saved as it is ON SCREEN — the owner: "save that gaurd right there": it was taken at 0.25 s of the move while he looked at
# 0.44, a finger 24.5 degrees apart)
rep("function samGuardExport() {\n  animPose(0.25);", "function samGuardExport() {\n  animPose(ANIM.t);")
# WHAT YOU TOUCH IS YOURS (2026-11-30, the owner: "it keeps reverting what im doing fix this forever i should be able to move things
# easier without push back"). Measured (`tools/samdrift2.js`, every joint about each of its three axes, 30 and 70 degrees, on seven
# moves): 50 of 1260 changes were pushed back over a degree — a forearm's twist undone 34-51 degrees on every move (`untwist`), the
# guard's upper arm 27 (`clearArms`), the run's forearm 94, the run's neck 3.6 (the steady head). Now every part you have changed,
# pinned or held in a move (and each arm whose elbow you placed, as the elbow left it) is kept exactly as you made it: the move's
# fix-ups (untwist, arms in and out of his chest, elbows down, the wrist grip, the steady head) and the smoothing all pass it by.
rep("""function bake() {
  const parts = new Set(); const A = ANIM.data[ANIM.cur];""", """function samOwnSet() {   // (every part you have touched in this move)
  const S = new Set(), c = ANIM.cur;
  for (const k of ANIM.keys[c] || []) for (const n in k.bones) S.add(n);
  for (const n in ANIM.pins[c] || {}) S.add(n);
  for (const n in ANIM.rec[c] || {}) S.add(n);
  for (const s of ['L', 'R']) if ((ANIM.poles[c] || {})[s]) for (const b of [B['UpperArm_' + s], B['Forearm_' + s]]) if (b) S.add(b.name);
  S.delete('SamKatGrip');   // (the sword's own: `samPinKatana` hangs it)
  return S;
}
function bake() {
  const OWNSET = samOwnSet();
  const parts = new Set(); const A = ANIM.data[ANIM.cur];""")
rep("    applyAdj(s / BAKE_N);", "    const OWN = []; for (const n of OWNSET) { const o = byName[n]; if (o) OWN.push([o, o.quaternion.clone()]); }   // (yours, as you made it)\n    applyAdj(s / BAKE_N);")
rep("""    untwist('R'); untwist('L');
    applyPole('R'); applyPole('L');""", """    untwist('R'); untwist('L');
    applyPole('R'); applyPole('L');
    for (const sd of ['L', 'R']) if ((ANIM.poles[ANIM.cur] || {})[sd]) for (const b of [B['UpperArm_' + sd], B['Forearm_' + sd]]) { const e = OWN.find((x) => x[0] === b); if (e) e[1].copy(b.quaternion); }   // (an elbow you placed: the arm as it put it)""")
rep("""    samPinKatana(); samLeftOnHandle(); samLeftWrist();
    if (window.__bakeDbg) window.__bakeDbg(s, 'post');""", """    const ownPut = () => { for (const [o, q] of OWN) o.quaternion.copy(q); model.updateMatrixWorld(true); };
    ownPut(); samPinKatana(); samLeftOnHandle(); samLeftWrist(); ownPut(); samPinKatana();
    if (window.__bakeDbg) window.__bakeDbg(s, 'post');""")
rep("  const tracks = list.map((o, k) => {", "  const tracks = list.map((o, k) => {\n    if (OWNSET.has(o.name)) return [o, Float32Array.from(raw[k])];   // (yours: not smoothed)")
rep("""  samSteadyHead(tracks);
  { const RC3""", """  samSteadyHead(tracks);
  { const TM = new Map(tracks); list.forEach((o, k) => { if (OWNSET.has(o.name) && TM.get(o)) TM.get(o).set(raw[k]); }); }   // (yours: not steadied)
  { const RC3""")
rep("  baked = { cur: ANIM.cur, ver: keysVer, tracks, pel: P, plant };", "  baked = { cur: ANIM.cur, ver: keysVer, tracks, pel: P, plant, own: OWNSET };")
rep("""  untwist('R'); untwist('L');
  samPinKatana(); samLeftWrist();   // (after the untwist""", """  untwist('R'); untwist('L');
  if (baked.own && baked.own.size) { for (const [o, Q] of baked.tracks) if (baked.own.has(o.name)) { const a = i * 4, b = j * 4; _qa.set(Q[a], Q[a + 1], Q[a + 2], Q[a + 3]); _qb.set(Q[b], Q[b + 1], Q[b + 2], Q[b + 3]); o.quaternion.slerpQuaternions(_qa, _qb, f); } model.updateMatrixWorld(true); }   // (yours: not untwisted)
  samPinKatana(); samLeftWrist();   // (after the untwist""")
# YOURS, SMOOTHED BUT EXACT WHERE YOU SET IT (2026-11-30, the owner on his swing: "can you fix this aniamtion please smooth it out and
# make his left are grab the handle too"). Kept out of the smoothing, the parts he had changed jerked (his right hand's turn changing
# 77.5 degrees between 1/120s of the swing). Now they are smoothed with the move's smoothing like the rest of him — and then turned back
# onto exactly what he set at each moment he changed them, the correction eased from one of his moments to the next round the loop,
# so his changes stand exactly and the motion between them is smooth.
rep("    if (OWNSET.has(o.name)) return [o, Float32Array.from(raw[k])];   // (yours: not smoothed)", """    if (OWNSET.has(o.name)) { const S = samOwnSmooth(o, raw[k], kernel(BAKE_SIGMA * SK)); OWNSM.set(o, S.slice()); return [o, S]; }   // (yours: smoothed, exact where you set it)""")
rep("  const tracks = list.map((o, k) => {\n    if (OWNSET", "  const OWNSM = new Map();\n  const tracks = list.map((o, k) => {\n    if (OWNSET")
rep("  { const TM = new Map(tracks); list.forEach((o, k) => { if (OWNSET.has(o.name) && TM.get(o)) TM.get(o).set(raw[k]); }); }   // (yours: not steadied)",
    "  { const TM = new Map(tracks); for (const [o, S] of OWNSM) if (TM.get(o)) TM.get(o).set(S); }   // (yours: not steadied)")
rep("function bake() {\n  const OWNSET = samOwnSet();", """function samOwnSmooth(o, R, kk) {
  const K = kk.K, wts = kk.w, S = new Float32Array(BAKE_N * 4), N = BAKE_N;
  for (let s = 0; s < N; s++) {
    let x = 0, y = 0, z = 0, w = 0; const rx = R[s * 4], ry = R[s * 4 + 1], rz = R[s * 4 + 2], rw = R[s * 4 + 3];
    for (let d = -K; d <= K; d++) { const m = ((s + d) % N + N) % N, g = wts[d + K]; let qx = R[m * 4], qy = R[m * 4 + 1], qz = R[m * 4 + 2], qw = R[m * 4 + 3];
      if (qx * rx + qy * ry + qz * rz + qw * rw < 0) { qx = -qx; qy = -qy; qz = -qz; qw = -qw; }
      x += qx * g; y += qy * g; z += qz * g; w += qw * g; }
    const l = Math.hypot(x, y, z, w) || 1; S.set([x / l, y / l, z / l, w / l], s * 4);
  }
  // exact again at each moment you changed it: the turn from the smoothed onto yours there, eased from one of your moments to the next
  const KS = [...new Set((ANIM.keys[ANIM.cur] || []).filter((k) => k.bones[o.name]).map((k) => Math.round(k.t * N) % N))].sort((a, b) => a - b);
  if (!KS.length) return S;
  const q = (A, s) => new THREE.Quaternion(A[s * 4], A[s * 4 + 1], A[s * 4 + 2], A[s * 4 + 3]);
  const C = KS.map((s) => q(R, s).multiply(q(S, s).invert()));
  const out = new Float32Array(S.length), c = new THREE.Quaternion();
  for (let s = 0; s < N; s++) {
    let i = KS.length - 1; for (let k = 0; k < KS.length; k++) if (KS[k] <= s) i = k;
    const a = KS[i], b = KS[(i + 1) % KS.length], gap = ((b - a + N) % N) || N, u = ((s - a + N) % N) / gap;
    const e = u * u * (3 - 2 * u);   // (eased out of one of your moments and into the next)
    c.slerpQuaternions(C[i], C[(i + 1) % KS.length], KS.length === 1 ? 0 : e);
    const r = c.clone().multiply(q(S, s)); out.set([r.x, r.y, r.z, r.w], s * 4);
  }
  return out;
}
function bake() {
  const OWNSET = samOwnSet();""")
# the left hand on the handle wins over the left arm you shaped: your arm as the start, the grip as the end; your elbow kept if you placed it
rep("""  reachArm('L', tgt);
  // the elbow down along the blade's back and a little out to his left
  model.updateMatrixWorld(true);""", """  reachArm('L', tgt);
  if ((ANIM.cur && (ANIM.poles[ANIM.cur] || {}).L)) { applyPole('L'); reachArm('L', tgt); model.updateMatrixWorld(true); return; }   // (your elbow, where you put it)
  // the elbow down along the blade's back and a little out to his left
  model.updateMatrixWorld(true);""")
rep("    ownPut(); samPinKatana(); samLeftOnHandle(); samLeftWrist(); ownPut(); samPinKatana();",
    "    ownPut(); samPinKatana(); samLeftOnHandle(); samLeftWrist(); ownPut(LOCK.leftHaft); samPinKatana(); samLeftOnHandle(); samLeftWrist();")
rep("    const ownPut = () => { for (const [o, q] of OWN) o.quaternion.copy(q); model.updateMatrixWorld(true); };",
    "    const ownPut = (gripL) => { for (const [o, q] of OWN) { if (gripL && samIsLeftArm(o)) continue; o.quaternion.copy(q); } model.updateMatrixWorld(true); };   // (his left arm the grip's, when his left hand holds the handle)")
# (a held left-arm part gives way to the grip too)
rep("    for (const [o, S] of tracks) { const H = RC2[o.name]; if (!H || !Object.keys(H).length) continue; for (let s = 0;",
    "    for (const [o, S] of tracks) { const H = RC2[o.name]; if (!H || !Object.keys(H).length || (LOCK.leftHaft && samIsLeftArm(o))) continue; for (let s = 0;")
rep("    for (const [o, S] of tracks) { const H = RC3[o.name]; if (!H || !Object.keys(H).length) continue;",
    "    for (const [o, S] of tracks) { const H = RC3[o.name]; if (!H || !Object.keys(H).length || (LOCK.leftHaft && samIsLeftArm(o))) continue;")
rep("    for (const n in RC) {   // (what you held there as it played: your turns all round the loop, `samRecAt`)\n      const o = byName[n]; if (!o) continue; const H = RC[n];",
    "    for (const n in RC) {   // (what you held there as it played: your turns all round the loop, `samRecAt`)\n      const o = byName[n]; if (!o) continue; const H = RC[n];")
rep("""  samPinKatana(); samLeftWrist();   // (after the untwist""", """  samPinKatana(); samLeftOnHandle(); samLeftWrist();   // (after the untwist; and his left hand on the handle if it holds it, so a save has it there too)""")
# (a soft reach for the left hand on the handle — on the swing his arm locked dead straight while the handle was out of its reach and
# snapped 2 -> 22 degrees bent in one 1/240 as it came back, the elbow jolting 5-9 cm: now the reach eases toward his arm's full
# length and never gets there, so the bend comes and goes smoothly and the fist keeps within a few cm of the handle)
rep("""  const tgt = B.Hand_R.getWorldPosition(new THREE.Vector3()).addScaledVector(back, SAM_GRIP_GAP * H / SAM_H);
  reachArm('L', tgt);""", """  const tgt = B.Hand_R.getWorldPosition(new THREE.Vector3()).addScaledVector(back, SAM_GRIP_GAP * H / SAM_H);
  { const sh = B.UpperArm_L.getWorldPosition(new THREE.Vector3()), el = B.Forearm_L.getWorldPosition(new THREE.Vector3()), wr = B.Hand_L.getWorldPosition(new THREE.Vector3());
    const L = sh.distanceTo(el) + el.distanceTo(wr), d = sh.distanceTo(tgt), k0 = 0.86 * L;
    if (d > k0) { const ds = k0 + (0.985 * L - k0) * (1 - Math.exp(-(d - k0) / (0.985 * L - k0))); tgt.sub(sh).setLength(ds).add(sh); } }
  reachArm('L', tgt);""")
# A DOT ON TOP OF HIS HEAD THAT SLIDES IT OVER (2026-11-30, the owner: "make a joint at the very top of his head i can slide his whole
# head over"). Dragged, the base of his neck (DEF-spine004) tilts so the top of his head goes where you drag it, and his head keeps the
# way it faces (DEF-spine006 turned back to its turn in the world as it was grabbed): the head slides, it does not nod. Both are kept as
# your changes (let go: a change each; held as it plays: both held).
rep("'DEF-spine003': 'Spine_03', 'DEF-spine005': 'Neck',", "'DEF-spine003': 'Spine_03', 'DEF-spine004': 'Neck4', 'DEF-spine005': 'Neck',")
rep("  ['Head (nod)', 'Head', 'Head', [0, 0.95, 0.35]],  // the top of the helm, out front: turns the head", "  ['Head (nod)', 'Head', 'Head', [0, 0.95, 0.35]],  // the top of the helm, out front: turns the head\n  ['Head top — drag to slide his whole head over', 'Head', 'Neck4', [0, 1.12, 0.02]],  // the very top: slides the head (`slide`)")
rep("""  } else if (d) {
    pick(d); remember();
    const turns = B[d.userData.turns], pivot""", """  } else if (d && /^Head top/.test(d.userData.name) && B.Neck4 && B.Head) {
    pick(d); remember();
    const turns = B.Neck4, pivot = turns.getWorldPosition(new THREE.Vector3()), p = dotPos(d, new THREE.Vector3());
    plane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(new THREE.Vector3()).negate(), p);
    const t0 = new THREE.Vector3(); if (!pointerOn(e, t0)) t0.copy(p);
    drag = { d, turns, slide: true, pivot, from: p.clone().sub(pivot).normalize(), q0: turns.getWorldQuaternion(new THREE.Quaternion()), off: p.clone().sub(t0),
      hw0: B.Head.getWorldQuaternion(new THREE.Quaternion()), headBefore: B.Head.quaternion.clone(), headLocal: B.Head.quaternion.clone(), headRec: { lastS: -1 } };
  } else if (d) {
    pick(d); remember();
    const turns = B[d.userData.turns], pivot""")
rep("""  } else if (drag) {
    const t = new THREE.Vector3(); if (!pointerOn(e, t)) return;
    t.add(drag.off);""", """  } else if (drag && drag.slide) {
    const t = new THREE.Vector3(); if (!pointerOn(e, t)) return;
    t.add(drag.off);
    const to = t.sub(drag.turns.getWorldPosition(new THREE.Vector3())); if (to.lengthSq() < 1e-8) return;
    setWorldQ(drag.turns, new THREE.Quaternion().setFromUnitVectors(drag.from, to.normalize()).multiply(drag.q0));
    model.updateMatrixWorld(true); setWorldQ(B.Head, drag.hw0);   // (the head keeps the way it faces: it slides)
    drag.local = drag.turns.quaternion.clone(); drag.headLocal = B.Head.quaternion.clone();
    showTip(e, 'Head slid over');
  } else if (drag) {
    const t = new THREE.Vector3(); if (!pointerOn(e, t)) return;
    t.add(drag.off);""")
rep("""      if (drag.local) { drag.turns.quaternion.copy(drag.local); model.updateMatrixWorld(true); }""", """      if (drag.local) { drag.turns.quaternion.copy(drag.local); if (drag.slide && drag.headLocal) B.Head.quaternion.copy(drag.headLocal); model.updateMatrixWorld(true); }
      if (drag.slide && drag.rec && drag.local) { recordHold(drag.turns, drag.local, drag); recordHold(B.Head, drag.headLocal, drag.headRec); }""")
rep("      } else if (drag.rec && drag.local && drag.turns !== B.Weapon_R) recordHold(drag.turns, drag.local, drag);", "      } else if (drag.rec && drag.local && drag.turns !== B.Weapon_R && !drag.slide) recordHold(drag.turns, drag.local, drag);")
rep("""const endDrag = () => {
""", """const endDrag = () => {
  if (drag && drag.slide && ANIM.cur) {   // (the head slid: the neck's base and the head, both yours)
    if (drag.wrote) { animSave(); msg('His head held there as it played — saved.'); }
    else if (drag.local) { animPose(ANIM.t); const n1 = drag.turns.quaternion.clone(), n2 = B.Head.quaternion.clone(); drag.turns.quaternion.copy(drag.local); B.Head.quaternion.copy(drag.headLocal); model.updateMatrixWorld(true); animEdit(drag.turns, n1); animEdit(B.Head, n2); msg('His head slid over — kept all through the move.'); }
    save(); drag = null; orbit = null; tip.style.display = 'none'; return;
  }
""")
rep("window.__samAnimEdit = (b, q) => animEdit(b, q);", "window.__samAnimEdit = (b, q) => animEdit(b, q); window.__samDrag = { cam: () => camera, dots: () => dots, get drag() { return drag; } };")
# MOVEMENT, A SLIDER (2026-11-30, the owner on the catacombs monster: "let me shape catacombs monsters idle without it moving make a
# slider for the movement"): per move, how much of its motion plays — 0 holds him in the move's first moment (your changes on top), so a
# pose can be shaped still; 1 is the move as it is. Laid on under your changes, so it is saved with the move.
rep(""" style="width:100%" title="How smooth this move plays: more evens out its jitter, its shape kept"></label>""", """ style="width:100%" title="How smooth this move plays: more evens out its jitter, its shape kept"></label><label style="flex:1;color:var(--dim)">movement <input id="moveAmt" type="range" min="0" max="1" step="0.05" value="1" style="width:100%" title="How much he moves in this move: 0 holds him still in its first moment so you can shape him; 1 is all of it"></label>""")
rep("let SAMHEAD = { Run: 0.5 };", "let SAMMOVE = {}; try { SAMMOVE = JSON.parse(localStorage.getItem('samMove') || '{}') || {}; } catch (e) { SAMMOVE = {}; }\nfunction samMoveK() { return (typeof ANIM !== 'undefined' && ANIM.cur && SAMMOVE[ANIM.cur] !== undefined) ? SAMMOVE[ANIM.cur] : 1; }\nlet SAMHEAD = { Run: 0.5 };")
rep("""  const samS = samSnap();
  /* YOUR CHANGES STICK""", """  { const mk = samMoveK(); if (mk < 0.999) {   // (the movement slider: toward the move's first moment)
      const R0 = A.frames[0];
      for (const n in R0.bones) { const o = byName[n]; if (o) o.quaternion.slerp(_qb.fromArray(R0.bones[n]), 1 - mk); }
      if (R0.pelvisPos) pelvis.position.lerp(_v.fromArray(R0.pelvisPos), 1 - mk);
      if (R0.pos) for (const n in R0.pos) { const o = byName[n]; if (o) o.position.lerp(_v.fromArray(R0.pos[n]), 1 - mk); } } }
  const samS = samSnap();
  /* YOUR CHANGES STICK""")
rep("$('smooth').value = String(samSmoothK()); $('steadyHead').value = String(samHeadK());", "$('smooth').value = String(samSmoothK()); $('steadyHead').value = String(samHeadK()); if ($('moveAmt')) $('moveAmt').value = String(samMoveK());")
rep("$('steadyHead').oninput = () => {", """$('moveAmt').oninput = () => { if (!ANIM.cur) return; SAMMOVE[ANIM.cur] = +$('moveAmt').value; try { localStorage.setItem('samMove', JSON.stringify(SAMMOVE)); } catch (e) { /* */ } keysVer++; msg(SAMMOVE[ANIM.cur] <= 0.001 ? 'He holds still in it now: shape him.' : 'He moves ' + Math.round(SAMMOVE[ANIM.cur] * 100) + '% of this move.'); };
$('steadyHead').oninput = () => {""")
# REVERT TO WHAT'S IN THE GAME (2026-11-30, "revert what i did to his idle make a revert to whats in game button"): with no saved
# clip of its own in the game, the move goes back to the game's — every change, hold, pin, elbow, slider and lock of it cleared.
rep("""  if (!C || !C.q) { msg('His ' + name.toLowerCase() + ' has nothing saved in the game to go back to.'); return; }""", """  if (!C || !C.q) { samClearMove(name); return; }""")
rep("async function samFromGame() {", """function samClearMove(name) {
  animMark();
  for (const k of ['keys', 'pins', 'rec', 'adj', 'poles']) delete ANIM[k][name];
  delete SAMHEAD[name]; delete SAMSMOOTH[name]; delete SAMMOVE[name]; delete SAMGP[name];
  try { localStorage.setItem('samHead', JSON.stringify(SAMHEAD)); localStorage.setItem('samSmooth', JSON.stringify(SAMSMOOTH)); localStorage.setItem('samMove', JSON.stringify(SAMMOVE)); localStorage.setItem('samGripPos', JSON.stringify(SAMGP)); } catch (e) { /* */ }   // (each written by its own name: the crawler's page renames them)
  if (SAMLH[name]) { delete SAMLH[name]; samLeftHoldSave(); }
  delete LOCKS[name]; lockSave(); lockText();
  const wasBase = !!SAMBASE[name]; if (wasBase) { delete SAMBASE[name]; try { localStorage.setItem('samBase', JSON.stringify(SAMBASE)); } catch (e) { /* */ } }
  baked = null; animSave();
  $('smooth').value = String(samSmoothK()); $('steadyHead').value = String(samHeadK()); $('moveAmt').value = String(samMoveK());
  msg('His ' + name.toLowerCase() + ' is what is in the game again — everything you did to it cleared.' + (wasBase ? ' (Reload the page to see it.)' : ''));
}
window.__samClearMove = (n) => samClearMove(n || ANIM.cur);
async function samFromGame() {""")
open('tools/sam_pose.html', 'w').write(t)
print('tools/sam_pose.html', len(t))
