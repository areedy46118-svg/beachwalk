"""The Scourger's poser (the desert temple's final boss): tools/scourge_pose.html, made from tools/sam_pose.html (run
tools/make_sam_pose.py first). His moves come from tools/poses/scg_game_moves.json — each one as his mixer plays it before the game's
own layers, sampled off the game by tools/scgcap.js (all 24: his own idle, walk, plunge and rear, the owner's kept sprint, climb and
death, and the pack's blows, dodges, flights and landing). His bones (`Character1_*`, wings, tail) mapped onto the poser's joints;
"Save to the game" writes assets/scourger-anims.json, which the game lays over his clips (`scgAnimsSwap`). Everything the poser keeps
is under its own names (localStorage `scg*`, tools/poses/scg_*.json), apart from the samurai's.
    python3 tools/make_scourge_pose.py"""
import re
t = open('tools/sam_pose.html').read()
def rep(a, b, n=1):
    global t
    assert t.count(a) >= 1, a[:80]
    t = t.replace(a, b) if n == 0 else t.replace(a, b, n)
rep('<title>Samurai Poser</title>', '<title>Scourger Poser</title>')
rep('<h1>Samurai Poser ', '<h1>Scourger Poser ')
rep("samLoad('../assets/samurai.glb',", "samLoad('../assets/scourger.glb',")
# his file is packed as the game ships it (`tools/glbquant.py`: positions, normals and uvs as int16 across the range in each primitive's
# extras, `bwQ`): unpacked here before anything reads it, exactly as the game's `bwDequant` does
rep("samLoad('../assets/scourger.glb', (g) => {\n  model = g.scene;", """function bwDequant(root) {
  root.traverse((o) => {
    const g = o.geometry, Q = g && g.userData && g.userData.bwQ;
    if (!Q) return;
    for (const name in Q) {
      const key = name === 'POSITION' ? 'position' : name === 'NORMAL' ? 'normal' : name === 'TEXCOORD_0' ? 'uv' : 'uv' + name.slice(9);
      const A = g.attributes[key]; if (!A) continue;
      const n = A.itemSize, R = Q[name], out = new Float32Array(A.count * n);
      for (let i = 0; i < A.count; i++) for (let c = 0; c < n; c++) {
        const v = c === 0 ? A.getX(i) : c === 1 ? A.getY(i) : c === 2 ? A.getZ(i) : A.getW(i);
        out[i * n + c] = R[c] + (v + 1) * 0.5 * (R[n + c] - R[c]);
      }
      g.setAttribute(key, new THREE.BufferAttribute(out, n));
    }
    delete g.userData.bwQ;
    g.computeBoundingBox(); g.computeBoundingSphere();
  });
}
samLoad('../assets/scourger.glb', (g) => {
  bwDequant(g.scene);
  model = g.scene;""")
# his own storage, apart from the samurai's
t = t.replace("localStorage.getItem('sam", "localStorage.getItem('scg").replace("localStorage.setItem('sam", "localStorage.setItem('scg")
t = t.replace("'poses/sam_", "'poses/scg_").replace("'sam_anim_", "'scg_anim_")
t = t.replace("'../assets/samurai-anims.json", "'../assets/scourger-anims.json")
t = t.replace("the samurai\\'s moves as the owner shaped them in tools/sam_pose.html", "the Scourger\\'s moves as the owner shaped them in tools/scourge_pose.html")
t = t.replace("\"the samurai's moves as the owner shaped them in tools/sam_pose.html\"", "\"the Scourger's moves as the owner shaped them in tools/scourge_pose.html\"")
t = t.replace("'the samurai\\'s ' + ANIM.cur.toLowerCase() + ' as the owner shaped it in tools/sam_pose.html", "'the Scourger\\'s ' + ANIM.cur.toLowerCase() + ' as the owner shaped it in tools/scourge_pose.html")
# his bones onto the poser's joints. His arm hangs Arm -> Elbow (the joint, 0.45 m down) -> ForeArm (6 cm on) -> Hand; his leg
# LegBase -> UpLeg (the hip) -> Main_Knee (0.48 m down) -> Leg (6 cm on) -> Foot -> ToeBase; four fingers and a thumb a hand
m = re.search(r"const SAM_MAP = \{[\s\S]*?\};", t); assert m
t = t[:m.start()] + """const SAM_MAP = { 'Character1_Hips': 'Pelvis', 'Character1_Spine': 'Spine_01', 'Character1_Spine2': 'Spine_03', 'Neck2': 'Neck4', 'Character1_Neck': 'Neck', 'Character1_Head': 'Head',
  'Character1_LeftShoulder': 'Clavicle_L', 'Character1_LeftArm': 'UpperArm_L', 'Elbow_L': 'Forearm_L', 'Character1_LeftHand': 'Hand_L',
  'Character1_RightShoulder': 'Clavicle_R', 'Character1_RightArm': 'UpperArm_R', 'Elbow_R': 'Forearm_R', 'Character1_RightHand': 'Hand_R',
  'Character1_LeftUpLeg': 'Thigh_L', 'Main_Knee_L': 'Calf_L', 'Character1_LeftFoot': 'Foot_L', 'Character1_LeftToeBase': 'Ball_L', 'Toe1_L': 'Toe_L',
  'Character1_RightUpLeg': 'Thigh_R', 'Main_Knee_R': 'Calf_R', 'Character1_RightFoot': 'Foot_R', 'Character1_RightToeBase': 'Ball_R', 'Toe1_R': 'Toe_R',
  'Wing1_L': 'Wing1_L', 'Wing2_L': 'Wing2_L', 'Feathers1_L': 'Feathers1_L', 'Feathers2_L': 'Feathers2_L', 'Feathers3_L': 'Feathers3_L',
  'Wing1_R': 'Wing1_R', 'Wing2_R': 'Wing2_R', 'Feathers1_R': 'Feathers1_R', 'Feathers2_R': 'Feathers2_R', 'Feathers3_R': 'Feathers3_R',
  'TailBase': 'TailBase', 'Tail_003': 'Tail_003', 'Tail_004': 'Tail_004', 'Tail_007': 'Tail_007', 'Tail_008': 'Tail_008', 'Tail_011': 'Tail_011', 'Tail_012': 'Tail_012', 'Tail': 'Tail',
  'Jaw': 'Jaw', 'Tongue3': 'Tongue3' };""" + t[m.end():]
rep("      const m = /^DEF-(f_middle|thumb|f_index|f_ring|f_pinky)0(\\d)([LR])$/.exec(o.name); if (m) B[m[3] + '_' + ({ f_middle: 'middle', thumb: 'thumb', f_index: 'point', f_ring: 'ring', f_pinky: 'pink' })[m[1]] + m[2]] = o;",
    "      const m = /^(IndexFinger|MFinger|Pinky|SubPinky|Thumb)(\\d)_([LR])$/.exec(o.name); if (m) B[m[3] + '_' + ({ IndexFinger: 'point', MFinger: 'middle', Pinky: 'ring', SubPinky: 'pink', Thumb: 'thumb' })[m[1]] + m[2]] = o;")
# no loose bones on him: one tree
m = re.search(r"const SAM_FOREST = \{[\s\S]*?\};", t); assert m
t = t[:m.start()] + "const SAM_FOREST = {};   // (the Scourger is one tree: nothing hangs loose off his rig)" + t[m.end():]
# his wings, his tail, his jaw: dots of their own
rep("for (const [s, side] of [['R', 'Right'], ['L', 'Left']]) for (const [f, fn] of [['point', 'index']",
    """// (the Scourger's own: his wings, his tail, his jaw)
DOTS.push(
  ['Right wing — swing it at his back', 'Wing2_R', 'Wing1_R'], ['Left wing — swing it at his back', 'Wing2_L', 'Wing1_L'],
  ['Right wing — fold or open it at the bend', 'Feathers3_R', 'Wing2_R'], ['Left wing — fold or open it at the bend', 'Feathers3_L', 'Wing2_L'],
  ['Right wing — its inner feathers', 'Feathers1_R', 'Feathers1_R'], ['Left wing — its inner feathers', 'Feathers1_L', 'Feathers1_L'],
  ['Tail — swing it at its root', 'Tail_004', 'TailBase'], ['Tail — bend it at the middle', 'Tail_008', 'Tail_004'],
  ['Tail — bend it toward the end', 'Tail_012', 'Tail_008'], ['Tail — its tip', 'Tail', 'Tail_012'],
  ['Jaw — open his mouth', 'Tongue3', 'Jaw']);
for (const [s, side] of [['R', 'Right'], ['L', 'Left']]) for (const [f, fn] of [['point', 'index']""")
# his skin may be cut out (an opacity map), not a blend
rep("for (const m of [].concat(o.material)) { if (m.metalness !== undefined) m.metalness = 0; } }",
    "for (const m of [].concat(o.material)) { if (m.metalness !== undefined) m.metalness = 0; if (m.alphaMap || (m.transparent && m.map)) { m.alphaTest = 0.5; m.transparent = false; m.depthWrite = true; } } }")
# his moves: from the game (his file holds only four of them, and the game's mixer plays them retimed and re-held)
rep("const samAnimsP = new Promise((res) => { const go = () => { if (!samGltf || !model) return setTimeout(go, 100);",
    """const samAnimsP = new Promise((res) => { const go = () => { if (!samGltf || !model) return setTimeout(go, 100);
  {   // (the Scourger: his moves as the game's mixer plays them, `tools/scgcap.js`)
    fetch('poses/scg_game_moves.json?' + Date.now()).then((r) => r.json()).then(async (d) => {
      for (const n in d.scales || {}) { const o = model.getObjectByName(n); if (o) o.scale.fromArray(d.scales[n]); }
      model.updateMatrixWorld(true);
      d.anims = d.anims || [];
      for (const L of d.list || []) { try { d.anims.push(await (await fetch('poses/' + L.file + '?' + Date.now())).json()); } catch (e) { /* */ } }   // (one file a move)
      { const F0 = d.anims && d.anims[0] && d.anims[0].frames[0];   // (framed on him as he stands in his idle, not on his bind)
        if (F0) { const keep = []; model.traverse((o) => { if (o.isBone) { keep.push([o, o.quaternion.clone()]); if (F0.bones[o.name]) o.quaternion.fromArray(F0.bones[o.name]); } });
          const pp = pelvis.position.clone(); if (F0.pelvisPos) pelvis.position.fromArray(F0.pelvisPos); model.updateMatrixWorld(true);
          const bx = new THREE.Box3(), v = new THREE.Vector3(); model.traverse((o) => { if (o.isBone && !/^(Wing|Feathers|Tail)/.test(o.name)) bx.expandByPoint(o.getWorldPosition(v)); });
          const c = bx.getCenter(new THREE.Vector3()), s = bx.getSize(new THREE.Vector3());
          view.tgt.copy(c); view.r = Math.max(s.x, s.y, s.z) * 2.8; placeCam();
          // (the floor under his feet as he stands in his idle: his rig's ground is not y = 0)
          let lo = Infinity; model.traverse((o) => { if (o.isBone && /Toe|Foot/.test(o.name)) lo = Math.min(lo, o.getWorldPosition(v).y); });
          if (Number.isFinite(lo)) { grid.position.y = lo + 0.001; fine.position.y = lo; }
          for (const [o, q] of keep) o.quaternion.copy(q); pelvis.position.copy(pp); model.updateMatrixWorld(true); } }
      try { if (!localStorage.getItem('scgAnimCur')) localStorage.setItem('scgAnimCur', 'Idle'); } catch (e) { /* */ }
      res({ anims: d.anims || [] });
    }).catch(() => res({ anims: [] }));
    return;
  }""")
rep('  const C = KS.map((s) => q(R, s).multiply(q(S, s).invert()));\n  const out = new Float32Array(S.length), c = new THREE.Quaternion();', '  // (the owner, of the Scourger\'s block: "make his weapon glitch around less" — eased into and out of every key, eight elbow keys in a\n  // fifth of a second stopped his arm eight times and the axe on it jerked; one curve through them now, still exact at each, and keys\n  // a frame or two apart, which snapped, taken as one)\n  const G = []; for (const k of KS) { const g = G[G.length - 1]; if (g && k - g[g.length - 1] <= 2) g.push(k); else G.push([k]); }\n  const qLog = (c) => { if (c.w < 0) c.set(-c.x, -c.y, -c.z, -c.w); const sn = Math.hypot(c.x, c.y, c.z), an = 2 * Math.atan2(sn, c.w); return sn < 1e-9 ? [0, 0, 0] : [c.x / sn * an, c.y / sn * an, c.z / sn * an]; };\n  const qExp = (v) => { const an = Math.hypot(v[0], v[1], v[2]); if (an < 1e-9) return new THREE.Quaternion(); const k = Math.sin(an / 2) / an; return new THREE.Quaternion(v[0] * k, v[1] * k, v[2] * k, Math.cos(an / 2)); };\n  const P = G.map((g) => { const v = [0, 0, 0]; for (const k of g) { const l = qLog(q(R, k).multiply(q(S, k).invert())); for (let x = 0; x < 3; x++) v[x] += l[x] / g.length; } return v; });\n  const TM = G.map((g) => g.reduce((x, y) => x + y, 0) / g.length), n = P.length;\n  const MT = P.map((_, i) => { const a = (i - 1 + n) % n, b = (i + 1) % n, dt = ((TM[b] - TM[a] + N) % N) || N; return [0, 1, 2].map((x) => (P[b][x] - P[a][x]) / dt); });\n  const out = new Float32Array(S.length);')
rep('    let i = KS.length - 1; for (let k = 0; k < KS.length; k++) if (KS[k] <= s) i = k;\n    const a = KS[i], b = KS[(i + 1) % KS.length], gap = ((b - a + N) % N) || N, u = ((s - a + N) % N) / gap;\n    const e = u * u * (3 - 2 * u);   // (eased out of one of your moments and into the next)\n    c.slerpQuaternions(C[i], C[(i + 1) % KS.length], KS.length === 1 ? 0 : e);\n    const r = c.clone().multiply(q(S, s)); out.set([r.x, r.y, r.z, r.w], s * 4);', '    let i = n - 1; for (let k = 0; k < n; k++) if (TM[k] <= s) i = k;\n    const j = (i + 1) % n, a = TM[i], b = TM[j], gap = ((b - a + N) % N) || N, u = ((s - a + N) % N) / gap, u2 = u * u, u3 = u2 * u;\n    const h0 = 2 * u3 - 3 * u2 + 1, h1 = (u3 - 2 * u2 + u) * gap, h2 = -2 * u3 + 3 * u2, h3 = (u3 - u2) * gap;\n    const v = n === 1 ? P[0] : [0, 1, 2].map((x) => h0 * P[i][x] + h1 * MT[i][x] + h2 * P[j][x] + h3 * MT[j][x]);\n    const r = qExp(v).multiply(q(S, s)); out.set([r.x, r.y, r.z, r.w], s * 4);')
# his weapon is an axe, not the knight's maul: only the words he reads change
for a, b in [('>The maul<', '>The axe<'), ('>Maul: loose<', '>Axe: loose<'), ('>Maul: in his fist<', '>Axe: in his fist<'),
             ('>Hide maul<', '>Hide axe<'), ("'Hide maul'", "'Hide axe'"), ("'Show maul'", "'Show axe'"),
             ("'Maul grip'", "'Axe grip'"), ("'Maul head'", "'Axe head'"), ("'Maul: '", "'Axe: '"),
             ("'The maul follows his fist again", "'The axe follows his fist again"),
             ("'The maul is loose:", "'The axe is loose:"),
             ("'The maul is back in his grip", "'The axe is back in his grip")]:
    rep(a, b, 0)
open('tools/scourge_pose.html', 'w').write(t)
print('tools/scourge_pose.html', len(t), '| sam left:', len(re.findall(r"'sam[A-Z]", t)), len(re.findall(r'samurai', t)))
