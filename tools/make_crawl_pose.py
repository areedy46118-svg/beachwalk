"""The catacombs monster's poser: tools/crawl_pose.html, made from tools/sam_pose.html (run tools/make_sam_pose.py first).
His file ships no clip -- the game builds his moves -- so his moves come from tools/poses/crl_game_moves.json, sampled off the game
as it draws him (tools/crawlcap.js: after the mixer and the life layer, his upper arms at the game's 1.28). Everything the poser
keeps is under its own names (localStorage `crl*`, tools/poses/crl_*.json), apart from the samurai's.
    python3 tools/make_crawl_pose.py"""
import re
t = open('tools/sam_pose.html').read()
def rep(a, b, n=1):
    global t
    assert t.count(a) >= 1, a[:80]
    t = t.replace(a, b) if n == 0 else t.replace(a, b, n)
rep('<title>Samurai Poser</title>', '<title>Crawler Poser</title>')
rep('<h1>Samurai Poser ', '<h1>Crawler Poser ')
rep("samLoad('../assets/samurai.glb',", "samLoad('../assets/crawler.glb',")
# his own storage, apart from the samurai's
t = t.replace("localStorage.getItem('sam", "localStorage.getItem('crl").replace("localStorage.setItem('sam", "localStorage.setItem('crl")
t = t.replace("'poses/sam_", "'poses/crl_").replace("'sam_anim_", "'crl_anim_")
t = t.replace("'../assets/samurai-anims.json", "'../assets/crawler-anims.json")
# his skin is a cut-out (an opacity map), not a blend
rep("for (const m of [].concat(o.material)) { if (m.metalness !== undefined) m.metalness = 0; } }",
    "for (const m of [].concat(o.material)) { if (m.metalness !== undefined) m.metalness = 0; if (m.transparent || m.alphaMap || (m.map && m.map.format === THREE.RGBAFormat)) { m.alphaTest = 0.5; m.transparent = false; m.depthWrite = true; } } }")
# his moves: from the game, not his file
rep("const samAnimsP = new Promise((res) => { const go = () => { if (!samGltf || !model) return setTimeout(go, 100);",
    """const samAnimsP = new Promise((res) => { const go = () => { if (!samGltf || !model) return setTimeout(go, 100);
  if (!samGltf.animations.length) {   // (the crawler: his moves as the game draws them, `tools/crawlcap.js`)
    fetch('poses/crl_game_moves.json?' + Date.now()).then((r) => r.json()).then(async (d) => {
      for (const n in d.scales || {}) { const o = model.getObjectByName(n); if (o) o.scale.fromArray(d.scales[n]); }
      model.updateMatrixWorld(true);
      d.anims = d.anims || [];
      for (const L of d.list || []) { try { d.anims.push(await (await fetch('poses/' + L.file + '?' + Date.now())).json()); } catch (e) { /* */ } }   // (one file a move)
      { const F0 = d.anims && d.anims[0] && d.anims[0].frames[0];   // (framed on him as he stands in his idle, not on his bind)
        if (F0) { const keep = []; model.traverse((o) => { if (o.isBone) { keep.push([o, o.quaternion.clone()]); if (F0.bones[o.name]) o.quaternion.fromArray(F0.bones[o.name]); } });
          const pp = pelvis.position.clone(); if (F0.pelvisPos) pelvis.position.fromArray(F0.pelvisPos); model.updateMatrixWorld(true);
          const bx = new THREE.Box3(), v = new THREE.Vector3(); model.traverse((o) => { if (o.isBone) bx.expandByPoint(o.getWorldPosition(v)); });
          const c = bx.getCenter(new THREE.Vector3()), s = bx.getSize(new THREE.Vector3());
          view.tgt.copy(c); view.r = Math.max(s.x, s.y, s.z) * 1.9; placeCam();
          for (const [o, q] of keep) o.quaternion.copy(q); pelvis.position.copy(pp); model.updateMatrixWorld(true); } }
      try { if (!localStorage.getItem('crlAnimCur')) localStorage.setItem('crlAnimCur', 'Idle'); } catch (e) { /* */ }
      res({ anims: d.anims || [] });
    }).catch(() => res({ anims: [] }));
    return;
  }""")
# his page: one button back to the game's (nothing of his is saved into the game yet)
rep('<button id="fromGame">Back to what\'s in the game</button>', '<button id="fromGame">Revert to what\'s in the game</button>')
rep('<div class="row"><button id="saveGame">Save to the game</button><button id="unsaveGame">Use the game\'s own</button></div>', '<div class="row" style="display:none"><button id="saveGame">Save to the game</button><button id="unsaveGame">Use the game\'s own</button></div>')
open('tools/crawl_pose.html', 'w').write(t)
print('tools/crawl_pose.html', len(t))
