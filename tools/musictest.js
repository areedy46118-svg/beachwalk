/* EVERY PIECE OF THE OWNER'S MUSIC, THROUGH ITS REAL TRIGGER, MEASURED AT THE SPEAKERS — SILENTLY. Not part of the game.
 * Open /README.md in the pane (no game on it), then:
 *   await import('/tools/silentframe.js'); await import('/tools/musictest.js');
 *   await __mtRun('samurai')       // one scenario (each well under the tool's 45 s): 'restart', 'checkpoint' (a respawn: silent), 'load', 'loadTavern', 'loadDeep',
 *                                  // 'samurai', 'samuraiBack', 'church', 'end', 'mino'  -> { scenario, pass, peak, who, note }
 * Each loads the game fresh in the silent iframe, drives the moment the way a player reaches it (the sword taken
 * off its stand, the crawl out behind the altar, the morning after the horn, a death's card clicked …) and reads the
 * analyser on whatever connected to the speakers for that track. PASS is a peak over 0.004 within the window.
 * Run it after ANY change that touches audio, a trigger, the boot or the restore. It backs up and puts back the
 * owner's checkpoint (`beachwalk.save`) itself. */
(function () {
  const W = window, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const want = { call: 'go', restart: 'startMusic', checkpoint: 'startMusic', load: 'startMusic', loadTavern: 'startMusic', loadDeep: 'startMusic', marauder: 'startMarauderFight', farmers: 'startFarmersFight', tavern: 'startTavernSong', cellar: 'startCellarSong', keepDock: 'startKeepDockSong', keepSail: 'startKeepDockSong', cellarLoad: 'startCellarSong', scourgerLoad: 'startScourgerFight', scourgerFull: 'startScourgerFight', samurai: 'startSamScore', samuraiBack: 'startSamScore', church: 'startPassing', end: 'startEndSong', kingEnd: 'startEndSong', erasing: 'startEraseSong', scourger: 'startScourgerFight', mino: 'startMinoSong', skrim: 'startSkrimSong', skrimFight: 'startSkrimFightMusic' };
  /* (2026-10-24, the owner: the opening song plays on the first load into the game and NOT on a respawn) — 'checkpoint'
   * is a death's respawn and passes SILENT; 'load' is a checkpoint loaded without a death and must play it */
  /* (2026-11-14, the owner: "the very first spawn music in the game should not play when reloading any checkpoint ever only
   * at that start spawn") — every checkpoint load is silent now: 'load', 'loadTavern' and 'loadDeep' with 'checkpoint';
   * 'restart' (a game from the start) is the one that must play it */
  const silent = { checkpoint: true, load: true, loadTavern: true, loadDeep: true };
  async function boot(setup) {
    await W.__sfLoad(setup);
    for (let i = 0; i < 60; i++) { await sleep(250); const w = W.__sfW(); if (w && w.__bw) break; }
    const w = W.__sfW(), b = w.__bw;
    for (let i = 0; i < 80 && !b.state().started; i++) { try { b.beginGame(); } catch (e) { /* not ready */ } await sleep(250); }
    return { w, b };
  }
  async function listen(who, ms) {
    let peak = 0; const t0 = performance.now();
    while (performance.now() - t0 < ms) {
      for (const d of W.__sfDests) if (d.who === who) peak = Math.max(peak, W.__sfLvl(d.an));
      if (peak > (W.__mtFloor || 0.004)) break;
      await sleep(40);
    }
    return +peak.toFixed(4);
  }
  const drive = async (b, frames, every = 5) => { for (let i = 0; i < frames; i += every) { b.frame(every); await sleep(5); } };
  W.__mtRun = async (sc) => {
    const bak = localStorage.getItem('beachwalk.save');
    let note = '', peak = 0;
    try {
      if (sc === 'restart') {
        const { b } = await boot(() => sessionStorage.setItem('beachwalk.skipIntro', '1'));
        await drive(b, 30); peak = await listen(want[sc], 8000);
      } else if (sc === 'call') {
        /* (2026-11-19, the owner: "after clicking start this audio should play") — START at the bedroom plays his recording
         * at the desk (`IC`, `icStartAudio`'s `go`); and the room's storm is heard under the title (`tbBus`) */
        await W.__sfLoad(() => {});
        let w = null; for (let i = 0; i < 60; i++) { await sleep(250); w = W.__sfW(); if (w && w.__bw) break; }
        const b = w.__bw;
        for (let i = 0; i < 600 && !(b.icCanRun && b.icCanRun()); i++) await sleep(100);
        const st = w.document.querySelector('#overlay .start');
        for (let i = 0; i < 900 && st.classList.contains('loading'); i++) await sleep(100);
        try { await b.audioCtx.resume(); } catch (e) { /* */ }
        const storm = await listen('tbBus', 6000);
        note = 'can run ' + b.icCanRun() + ', the storm under the title ' + storm;
        st.click();
        peak = await listen(want[sc], 9000);
        note += ', at ' + (b.icNow ? b.icNow().toFixed(1) : '?') + ' s of it';
      } else if (sc === 'checkpoint') {
        if (!bak) return { scenario: sc, pass: false, note: 'no checkpoint saved to load' };
        const { w, b } = await boot(() => { sessionStorage.setItem('beachwalk.load', 'checkpoint'); sessionStorage.setItem('beachwalk.skipIntro', '1'); sessionStorage.setItem('beachwalk.died', '1'); });
        const btn = w.document.querySelector('.dc-restart');
        for (let i = 0; i < 240 && btn.classList.contains('loading'); i++) { b.frame(4); await sleep(20); }
        note = btn.classList.contains('loading') ? 'card never lit' : 'card lit';
        btn.click(); await drive(b, 120); peak = await listen(want[sc], 8000);
      } else if (sc === 'load') {
        if (!bak) return { scenario: sc, pass: false, note: 'no checkpoint saved to load' };
        const { b } = await boot(() => { sessionStorage.setItem('beachwalk.load', 'checkpoint'); sessionStorage.setItem('beachwalk.skipIntro', '1'); });
        // (a checkpoint comes in behind the black for 15-20 s: wait for it to lift, as the respawn waits for its card)
        for (let i = 0; i < 900 && !(b.restoreS && b.restoreS().bootHold <= 0); i++) { b.frame(4); await sleep(20); }
        note = 'a checkpoint loaded, no death' + (b.restoreS && b.restoreS().bootHold <= 0 ? '' : ', BLACK NEVER LIFTED');
        await drive(b, 120); peak = await listen(want[sc], 9000);
      } else if (sc === 'loadDojo') {
        // (2026-11-28, not in the suite: the owner's "these paths that were blocked should always be blocked … on reload of a checkpoint" —
        // a checkpoint in the dojo loaded; are the stair heaps' stones laid? `dojoHeapS`)
        { const { b } = await boot(() => sessionStorage.setItem('beachwalk.skipIntro', '1'));
          const RB = b.ROOM_BACK.dojo; RB.load();
          for (let i = 0; i < 300 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
          if (!RB.ready()) return { scenario: sc, pass: false, note: 'the dojo never loaded' };
          RB.place(); await drive(b, 60); b.saveCheckpoint(); await sleep(300);
          try { await b.audioCtx.close(); } catch (e) { /* */ } }
        const { b } = await boot(() => { sessionStorage.setItem('beachwalk.load', 'checkpoint'); sessionStorage.setItem('beachwalk.skipIntro', '1'); });
        for (let i = 0; i < 900 && !(b.restoreS && b.restoreS().bootHold <= 0); i++) { b.frame(4); await sleep(20); }
        await drive(b, 600);
        const H = b.dojoHeapS ? b.dojoHeapS() : null;
        return { scenario: sc, pass: !!(H && H.laid), note: 'dojo heaps after a checkpoint load: ' + JSON.stringify(H) };
      } else if (sc === 'loadTavern') {
        // (2026-11-09, the owner: "MAKE SURE ALL MUSIC PLAYS THE TAVERN MUSIC DIDNT"): a checkpoint written IN a room (the
        // tavern) and loaded without a death plays the opening song like any other load
        { const { b } = await boot(() => sessionStorage.setItem('beachwalk.skipIntro', '1'));
          const RB = b.ROOM_BACK.tav; RB.load();
          for (let i = 0; i < 200 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
          if (!RB.ready()) return { scenario: sc, pass: false, note: 'the tavern never loaded' };
          RB.place(); await drive(b, 60);
          if (!b.tavState().inTavern) return { scenario: sc, pass: false, note: 'not in the tavern' };
          b.saveCheckpoint(); await sleep(300);
          try { await b.audioCtx.close(); } catch (e) { /* */ } }
        const { b } = await boot(() => { sessionStorage.setItem('beachwalk.load', 'checkpoint'); sessionStorage.setItem('beachwalk.skipIntro', '1'); });
        for (let i = 0; i < 900 && !(b.restoreS && b.restoreS().bootHold <= 0); i++) { b.frame(4); await sleep(20); }
        note = 'a checkpoint in the tavern loaded, no death' + (b.restoreS && b.restoreS().bootHold <= 0 ? '' : ', BLACK NEVER LIFTED') + (b.tavState().inTavern ? ', in it' : ', NOT IN IT');
        await drive(b, 120); peak = await listen(want[sc], 9000);
      } else if (sc === 'loadDeep') {
        // (2026-11-13, the owner: "add checkpoint when the fishing rod snaps in the water too"): the checkpoint the snap
        // writes, loaded without a death, plays the opening song like any other load (under the water's low-pass)
        { const { w, b } = await boot(() => sessionStorage.setItem('beachwalk.skipIntro', '1'));
          for (let i = 0; i < 100 && !b.state().introDone; i++) await sleep(100);
          if (!b.inventory.includes(b.fishingRodItem)) b.addToInventory(b.fishingRodItem);
          b.startDeepHook(); const D = b.deepS(), plio = b.plioS();
          for (let i = 0; i < 400 && !plio.ready; i++) { b.frame(1); await sleep(25); }
          D.ph = 'plunge'; D.t = 0.3; D.plY = b.camera.position.y;
          for (let i = 0; i < 30 && D.ph !== 'descent'; i++) b.frame(1);
          D.t = 8.6; localStorage.removeItem('beachwalk.save');
          for (let i = 0; i < 300 && !D.snapped; i++) { b.frame(1); await sleep(16); }
          const sv = JSON.parse(localStorage.getItem('beachwalk.save') || 'null');
          if (!sv || sv.room !== 'deep') return { scenario: sc, pass: false, note: 'the snap wrote no deep checkpoint' };
          try { await b.audioCtx.close(); } catch (e) { /* */ } }
        const { b } = await boot(() => { sessionStorage.setItem('beachwalk.load', 'checkpoint'); sessionStorage.setItem('beachwalk.skipIntro', '1'); });
        for (let i = 0; i < 900 && !(b.restoreS && b.restoreS().bootHold <= 0); i++) { b.frame(4); await sleep(20); }
        note = 'the snap\'s checkpoint loaded, no death' + (b.restoreS && b.restoreS().bootHold <= 0 ? '' : ', BLACK NEVER LIFTED') + (b.deepFlags.inDeep ? ', in the deep' : ', NOT IN IT');
        await drive(b, 120); peak = await listen(want[sc], 9000);
      } else if (sc === 'marauder') {
        // (2026-11-13, the owner's "real boss battle": "add this first audio to when the marauder stands up to fight you
        // make it loop") — in the throne room with the beast down and his take begun (`thrScene.phase` 4)
        const { w, b } = await boot(() => sessionStorage.setItem('beachwalk.skipIntro', '1'));
        try { await b.audioCtx.resume(); } catch (e) { /* the boot helper suspends it */ }
        b.settings.devMode = true;
        const RB = b.ROOM_BACK.thr; RB.load();
        for (let i = 0; i < 300 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
        if (!RB.ready()) return { scenario: sc, pass: false, note: 'the throne room never loaded' };
        b.clearRoomFlags(); RB.place(); await drive(b, 30);
        const U = b.umbraU(); if (!U || !U.st.alive) return { scenario: sc, pass: false, note: 'no marauder' };
        b.thrSceneS().phase = 5; U.st.awake = true;
        note = 'in the throne room, his fight';
        await drive(b, 60); peak = await listen(want[sc], 9000);
      } else if (sc === 'farmers') {
        // (2026-11-13, the owner's "madeinabyss": "make this second audio fade in when you enter the castle first for the
        // farmers fight") — through the first castle's gate; the fight starts 0.8 s in
        const { w, b } = await boot(() => sessionStorage.setItem('beachwalk.skipIntro', '1'));
        try { await b.audioCtx.resume(); } catch (e) { /* the boot helper suspends it */ }
        b.settings.devMode = true;
        const RB = b.ROOM_BACK.fort; RB.load();
        for (let i = 0; i < 300 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
        if (!RB.ready()) return { scenario: sc, pass: false, note: 'the castle never loaded' };
        b.clearRoomFlags(); RB.place();
        for (let i = 0; i < 120 && !b.farmFightS().started; i++) { b.frame(2); await sleep(20); }
        note = 'in the castle, fight started ' + b.farmFightS().started;
        W.__mtFloor = 0.0008;
        await drive(b, 60); peak = await listen(want[sc], 12000);
      } else if (sc === 'tavern') {
        // (2026-11-17, the owner's "tavern music": "add this to the tavern when you walk in make it loop. have it subtle
        // but heard") — placed in the tavern; it comes up a 2.5 s curve, low
        const { b } = await boot(() => sessionStorage.setItem('beachwalk.skipIntro', '1'));
        try { await b.audioCtx.resume(); } catch (e) { /* the boot helper suspends it */ }
        const RB = b.ROOM_BACK.tav; RB.load();
        for (let i = 0; i < 300 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
        if (!RB.ready()) return { scenario: sc, pass: false, note: 'the tavern never loaded' };
        b.clearRoomFlags(); RB.place(); await drive(b, 30);
        // (the hall is built a step a frame now, 2026-11-29: under a loaded machine it was not done when the listening began — wait for it)
        for (let i = 0; i < 200 && !b.tavState().built; i++) { b.frame(2); await sleep(50); }
        note = (b.tavState().inTavern ? 'in the tavern' : 'NOT IN THE TAVERN') + (b.tavState().built ? '' : ', NOT BUILT');
        W.__mtFloor = 0.0008;
        await drive(b, 60); peak = await listen(want[sc], 12000);
      } else if (sc === 'keepDock') {
        // (2026-11-30, the owner's "Self Imposed": faint from the tavern island's dock, shut off the moment you are in the tavern)
        // — put on the keep's pier (no sail, so no landing sting), it comes up its 9 s curve; then into the tavern and it must stop
        const { b } = await boot(() => sessionStorage.setItem('beachwalk.skipIntro', '1'));
        try { await b.audioCtx.resume(); } catch (e) { /* the boot helper suspends it */ }
        b.settings.devMode = true; const RK = b.ROOM_BACK.keep; RK.load();
        for (let i = 0; i < 600 && !RK.ready(); i++) { b.frame(2); await sleep(30); }
        if (!RK.ready()) return { scenario: sc, pass: false, note: 'the keep never loaded' };
        b.placeInKeep(); await drive(b, 30);
        W.__mtFloor = 0.0008;
        await drive(b, 90); peak = await listen(want[sc], 14000);
        const on = !!b.LOOP_SONGS.keepDock.cur;
        const RB = b.ROOM_BACK.tav; RB.load();
        for (let i = 0; i < 300 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
        b.clearRoomFlags(); RB.place(); await drive(b, 20);
        const after = !!b.LOOP_SONGS.keepDock.cur;
        note = 'on the pier, playing ' + on + '; in the tavern ' + (b.tavState().inTavern ? 'yes' : 'NO') + ', still playing ' + after;
        if (after) return { scenario: sc, pass: false, peak, note: note + ' — NOT SHUT OFF IN THE TAVERN' };
        // (2026-12-12, the owner: "the island music doesnt need to play when you exit the tavern just when you arrive": out of its door, silence)
        b.clearRoomFlags(); RK.place(); await drive(b, 120);
        const back = !!b.LOOP_SONGS.keepDock.cur; note += '; out of the tavern again, playing ' + back;
        if (back) return { scenario: sc, pass: false, peak, note: note + ' — STARTED AGAIN OUT OF THE TAVERN' };
      } else if (sc === 'keepSail') {
        // (2026-12-10, the owner: "make the music for the island start fading in during the cutscene then when you actually land is
        // when the beat kicks in with the drums") — set sail from the beach's boat, the crossing rowed in real time: the island's song
        // must be under way during the crossing, and where it is when the landing's black begins to lift must be its drums (23.79 s)
        const { b } = await boot(() => sessionStorage.setItem('beachwalk.skipIntro', '1'));
        try { await b.audioCtx.resume(); } catch (e) { /* the boot helper suspends it */ }
        b.settings.devMode = true; const RK = b.ROOM_BACK.keep; RK.load();
        for (let i = 0; i < 600 && !RK.ready(); i++) { b.frame(2); await sleep(30); }
        if (!RK.ready()) return { scenario: sc, pass: false, note: 'the keep never loaded' };
        b.camera.position.set(0.15, 1.8, -218.05); b.camBaseY = 1.8; await drive(b, 20);
        b.startSail(1);
        let midOn = null, landPos = null, t0 = performance.now();
        W.__mtFloor = 0.0004;
        while (performance.now() - t0 < 50000) {   // (the crossing is the song's way to its drums now: 22.5 s, the song begun a second in)
          b.frame(1); await sleep(16);
          const R = b.rowS(), S = b.sailS();
          if (R && R.t > 10 && midOn === null) midOn = { on: !!b.LOOP_SONGS.keepDock.cur, at: b.keepDockPosS() };
          if (!R && S.cut && landPos === null && parseFloat(S.black) < 0.995) landPos = b.keepDockPosS();
          if (!S.busy && landPos !== null) break;
        }
        peak = await listen(want[sc], 6000);
        // (2026-12-11, the owner: "let it play out in the scene for the whole time and sync it so when the drums come in you are on the dock":
        // the black lifts over SAIL_IN and the drums come SAIL_DRUM_ON after it has gone — at the first light the song is that far short of them)
        const TT = b.sailTimesS ? b.sailTimesS() : { fadeIn: 0.75, drumOn: 0.5, drop: 23.79 }, wantAt = TT.drop - TT.fadeIn - TT.drumOn;
        // (2026-12-11, the owner: "have the music start to fade in quicker in the cutscene": begun as the opening black lifts — 10 s in, 8 s or more of it played)
        const ok = midOn && midOn.on && midOn.at >= 8 && landPos !== null && Math.abs(landPos - wantAt) < 0.4;
        note = 'mid-crossing playing ' + (midOn && midOn.on) + ' at ' + (midOn && midOn.at) + ' s; at the landing\'s first light the song is at ' + landPos + ' s (want ' + wantAt.toFixed(2) + ': the drums ' + TT.drop + ' come ' + TT.drumOn + ' s after the black has lifted)';
        if (!ok) return { scenario: sc, pass: false, peak, note: note + ' — OUT OF STEP' };
      } else if (sc === 'cellar') {
        // (2026-11-29, the owner's "cellar puppet scene.mp3": it starts faintly as you turn and see the puppets down there, and
        // loops until the injection or you leave) — placed in the cellar facing away, then turned onto the nearest puppet
        const { b } = await boot(() => sessionStorage.setItem('beachwalk.skipIntro', '1'));
        try { await b.audioCtx.resume(); } catch (e) { /* the boot helper suspends it */ }
        // (entered the cellar's own way, as `tools/pupfight.js` does: on his land by the house, the cellar made, its door's cut)
        b.settings.devMode = true; b.elvLandSet(true); b.camera.position.set(b.HOUSE_X + 7.5, b.HOUSE_Y + 1.9, b.HOUSE_Z); b.camBaseY = b.camera.position.y;
        for (let i = 0; i < 1200; i++) { b.frame(1); if (i % 4 === 0) await sleep(10); const s = b.celS(), p = b.cpS(); if (s.out && s.ready && p.models === 8 && p.ready === 8 && i > 60) break; }
        if (!b.celS().ready) return { scenario: sc, pass: false, note: 'the cellar never loaded' };
        b.startCellar(1);
        for (let i = 0; i < 400 && (b.celS().celBusy || !b.celS().inCel); i++) { b.frame(1); await sleep(10); }
        if (!b.celS().inCel) return { scenario: sc, pass: false, note: 'never in the cellar' };
        b.settings.devMode = false; await drive(b, 30);
        for (let i = 0; i < 200 && !b.cpUnitsS().some((u) => u.model); i++) { b.frame(2); await sleep(30); }
        // (down in the workshop, by the bench, as `tools/pupfight.js` stands: from the stairs' top the puppets are behind the stairwell's wall)
        { const x = b.CEL_X - 0.4, z = b.CEL_Z + 1.0; b.camera.position.set(x, b.CEL_Y + 1.7, z); b.camBaseY = b.camera.position.y; if (b.setCelLast) b.setCelLast(x, z, b.CEL_Y);
          const ps = b.cpUnitsS().filter((u) => u.model); let mx = 0, mz = 0; for (const u of ps) { mx += u.g.position.x; mz += u.g.position.z; } mx /= Math.max(1, ps.length); mz /= Math.max(1, ps.length);
          for (let i = 0; i < 10; i++) { b.lookAt(x - (mx - x), b.CEL_Y + 1.5, z - (mz - z)); b.frame(1); await sleep(5); } }
        const c = b.camera.position, us = b.cpUnitsS().filter((u) => u.model && u.g.visible && !u.cpHidden).sort((p, q) => p.g.position.distanceTo(c) - q.g.position.distanceTo(c));
        if (!us.length) return { scenario: sc, pass: false, note: 'no puppet to see' };
        const u = us[0];
        for (let i = 0; i < 20; i++) { b.lookAt(c.x - (u.g.position.x - c.x), c.y, c.z - (u.g.position.z - c.z)); b.frame(1); await sleep(5); }
        const before = b.celPupMusicS();
        for (let i = 0; i < 40; i++) { b.lookAt(u.g.position.x, u.g.position.y + 0.9, u.g.position.z); b.frame(2); await sleep(10); }
        note = `facing away: ${before.on ? 'PLAYING' : 'quiet'}; turned to a puppet ${u.g.position.distanceTo(c).toFixed(1)} m off: seen ${b.celPupMusicS().seen}`;
        note += ' eye off the cellar ' + [c.x - b.CEL_X, c.y - b.CEL_Y, c.z - b.CEL_Z].map((v) => v.toFixed(2)).join(',') + ' puppet ' + [u.g.position.x - b.CEL_X, u.g.position.y - b.CEL_Y, u.g.position.z - b.CEL_Z].map((v) => v.toFixed(2)).join(',');
        W.__mtFloor = 0.0005;
        peak = await listen(want[sc], 12000);
      } else if (sc === 'samurai') {
        const { b } = await boot(() => sessionStorage.setItem('beachwalk.skipIntro', '1'));
        b.settings.devMode = true;
        const RB = b.ROOM_BACK.dojo; RB.load();
        for (let i = 0; i < 160 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
        RB.place(); await drive(b, 60);
        const it = b.interactables.find((x) => /Take the katana/.test(typeof x.label === 'function' ? x.label() : x.label));
        if (!it) return { scenario: sc, pass: false, note: 'no "Take the katana" on the stand' };
        it.onActivate(); note = 'sword taken';
        await drive(b, 40); peak = await listen(want[sc], 12000);
      } else if (sc === 'samuraiBack') {
        // (2026-10-21, "my music isnt playing at the samurai"): the sword taken, out of the dojo mid-fight, and back in to
        // him still on his feet — the score has to come back with the fight, not only on his line
        const { b } = await boot(() => sessionStorage.setItem('beachwalk.skipIntro', '1'));
        b.settings.devMode = true;
        const RB = b.ROOM_BACK.dojo; RB.load();
        for (let i = 0; i < 160 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
        RB.place(); await drive(b, 60);
        const it = b.interactables.find((x) => /Take the katana/.test(typeof x.label === 'function' ? x.label() : x.label));
        if (!it) return { scenario: sc, pass: false, note: 'no "Take the katana" on the stand' };
        it.onActivate(); await drive(b, 120);
        b.placeBackAtPortal(); await drive(b, 200);
        const away = W.__sfDests.filter((d) => d.who === want[sc]).reduce((m, d) => Math.max(m, W.__sfLvl(d.an)), 0);
        const sam = b.samurai; note = 'out (score ' + away.toFixed(4) + ') and back, he is ' + (sam && sam.st.awake ? 'awake' : 'asleep');
        RB.place(); await drive(b, 60); peak = await listen(want[sc], 12000);
      } else if (sc === 'church') {
        const { b } = await boot(() => sessionStorage.setItem('beachwalk.skipIntro', '1'));
        const RB = b.ROOM_BACK.uc; RB.load();
        for (let i = 0; i < 160 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
        RB.place(); await drive(b, 60);
        b.leaveUndercroft('far'); note = 'crawled out the far end';
        await drive(b, 300); peak = await listen(want[sc], 10000);
      } else if (sc === 'end') {
        const { w, b } = await boot(() => sessionStorage.setItem('beachwalk.skipIntro', '1'));
        // the cut runs on the wall clock: a fake one in the frame, a 60th of a second a frame
        const real = w.performance.now.bind(w.performance), base = real(); let off = 0;
        w.performance.now = () => base + off + (performance.now() - base) * 0;
        b.startWakeCut(); note = 'the morning after the horn';
        for (let i = 0; i < 3000 && !b.state().ended; i++) { off += 16.7; b.frame(1); if (!(i % 20)) await sleep(2); }
        w.performance.now = () => real() + off;
        note += b.state().ended ? ', stats up' : ', NEVER ENDED';
        peak = await listen(want[sc], 8000);
      } else if (sc === 'kingEnd') {
        // (2026-11-20, the owner: "have the final boss explosion start the beachwalk stats music"): the king killed, the burst
        const { w, b } = await boot(() => sessionStorage.setItem('beachwalk.skipIntro', '1'));
        b.settings.devMode = false; b.devTeleportTemple();
        for (let i = 0; i < 900 && !(b.KING.u && b.KING.u.ready); i++) { b.frame(1); await sleep(40); }
        const u = b.KING.u; b.setKingDown(true); for (let i = 0; i < 30; i++) { b.frame(1); await sleep(5); }
        b.KING.mode = 'fight'; u.st.awake = true; u.st.puppet = false; b.hurtMutantTest(u, 9999);
        for (let i = 0; i < 900 && b.KING.mode !== 'gone'; i++) { b.frame(1); if (!(i % 10)) await sleep(2); }
        note = 'the king burst: mode ' + b.KING.mode;
        peak = await listen(want[sc], 8000);
      } else if (sc === 'erasing') {
        // (2026-11-28, the owner's "erasing": fading in as the crow takes you off its stump)
        const { w, b } = await boot(() => sessionStorage.setItem('beachwalk.skipIntro', '1'));
        try { await b.audioCtx.resume(); } catch (e) { /* the boot helper suspends it */ }
        b.settings.devMode = true;
        for (let i = 0; i < 600 && !(b.tmpS().ready && b.TC.crow); i++) { b.loadTemple(); b.frame(1); await sleep(40); }
        if (!b.TC.crow) return { scenario: sc, pass: false, note: 'the crow never came' };
        const P = b.TC.crow.position, C = b.camera.position;
        for (let i = 0; i < 20; i++) { C.set(P.x - 0.8, 1.7, P.z + 3.2); b.lookAt(P.x, 1.2, P.z); b.frame(1); await sleep(5); }
        b.startTempleFlight(); note = 'the flight begun';
        for (let i = 0; i < 400 && b.tmpS().cut < b.TMP_T.grab + 0.4; i++) { b.frame(1); await sleep(16); }
        note += ', taken at cut ' + b.tmpS().cut + (b.ERASE.want ? ', song wanted' : ', NOT WANTED');
        for (let i = 0; i < 60; i++) { b.frame(1); await sleep(16); }
        peak = await listen(want[sc], 8000);
        note += ', at ' + (b.eraseTime() >= 0 ? b.eraseTime().toFixed(1) : '?') + ' s of it';
      } else if (sc === 'scourger') {
        /* (2026-11-27, the owner's "SCORE 1 idea Benpay": "add this to the final boss fight when the fight starts") — into the
         * temple, walked inside the ring so he comes down (`kingBeginDescent`), the descent skipped by Enter as a player can,
         * and the fight's song heard from `kingFightOn`. It must be silent while he is still coming down. */
        const { w, b } = await boot(() => sessionStorage.setItem('beachwalk.skipIntro', '1'));
        b.settings.devMode = false; b.devTeleportTemple();
        for (let i = 0; i < 900 && !(b.tmpS().ready && b.KING.u && b.KING.u.ready); i++) { b.frame(1); await sleep(40); }
        const C = b.camera, X = b.TMP_X, Y = b.TMP_Y, Z = b.TMP_Z, F = b.tmpFloorAt(0, 0);
        C.position.set(X - b.KING_TRIGGER * 0.9, Y + F + 1.7, Z); b.camBaseY = C.position.y; b.lookAt(X, Y + F + 2, Z);
        for (let i = 0; i < 400 && b.KING.mode === 'wait'; i++) { b.frame(1); if (!(i % 10)) await sleep(2); }
        for (let i = 0; i < 40; i++) { b.frame(1); await sleep(5); }
        /* (2026-12-14, the owner: "have the music for him play as soon as you see him coming out the sky": silent while the sky is
         * empty, his song from the first of him through the cloud — `KING.seen` — and on through Enter into the fight) */
        const before = await listen(want[sc], 1200);
        note = 'he comes down: mode ' + b.KING.mode + ', seen ' + !!b.KING.seen + ', the song before he shows ' + before.toFixed(4);
        for (let i = 0; i < 900 && !b.KING.seen; i++) { b.frame(1); if (!(i % 6)) await sleep(8); }
        const seenAt = await listen(want[sc], 6000);
        note += ', seen ' + !!b.KING.seen + ' (mode ' + b.KING.mode + '): the song ' + seenAt.toFixed(4);
        w.dispatchEvent(new w.KeyboardEvent('keydown', { code: 'Enter', key: 'Enter' }));
        for (let i = 0; i < 30; i++) { b.frame(1); await sleep(5); }
        note += ', Enter: mode ' + b.KING.mode;
        peak = await listen(want[sc], 6000);
        if (!b.KING.seen && before > (W.__mtFloor || 0.004)) { note += ' — PLAYED BEFORE HE SHOWED'; peak = 0; }
        if (!(seenAt > (W.__mtFloor || 0.004))) { note += ' — SILENT WHILE HE CAME DOWN IN SIGHT'; peak = 0; }
      } else if (sc === 'scourgerFull') {
        // (2026-11-29, the owner: the final boss's music failed in "Fresh fight") — a first visit: walked into the ring, his whole descent
        // watched to his landing (no Enter), then his song must come with the fight
        const { w, b } = await boot(() => sessionStorage.setItem('beachwalk.skipIntro', '1'));
        b.settings.devMode = false; b.devTeleportTemple();
        for (let i = 0; i < 900 && !(b.tmpS().ready && b.KING.u && b.KING.u.ready); i++) { b.frame(1); await sleep(40); }
        const C = b.camera, X = b.TMP_X, Y = b.TMP_Y, Z = b.TMP_Z, F = b.tmpFloorAt(0, 0);
        C.position.set(X - b.KING_TRIGGER * 0.9, Y + F + 1.7, Z); b.camBaseY = C.position.y; b.lookAt(X, Y + F + 2, Z);
        for (let i = 0; i < 400 && b.KING.mode === 'wait'; i++) { b.frame(1); if (!(i % 10)) await sleep(2); }
        let fr = 0; const t0 = performance.now(); for (; performance.now() - t0 < 45000 && /^(wait|descend)$/.test(b.KING.mode); fr++) { b.frame(1); await sleep(12); }
        fr = (performance.now() - t0) / 1000 * 60;
        note = 'descent watched ' + (fr / 60).toFixed(1) + ' s: mode ' + b.KING.mode + ', him down ' + JSON.stringify(b.kingDownS ? b.kingDownS() : '?') + ', cut ' + !!b.kingCutS;
        peak = await listen(want[sc], 9000);
        if (!(peak > 0.004)) { const L = b.loopSongsS ? b.loopSongsS() : null; note += ' | songs ' + JSON.stringify(L); }
      } else if (sc === 'scourgerLoad') {
        /* (2026-11-29, the owner: "the music didnt load work for the cellar or the final boss it has to always work") — died in his
         * fight: the checkpoint his landing writes (`kingLand` → `autosaveNow`) loaded AS A DEATH, and walked back up to him; his song
         * must come with the fight (`KING.mode` 'ready' → `kingFightOn`) */
        { const { w, b } = await boot(() => sessionStorage.setItem('beachwalk.skipIntro', '1'));
          b.settings.devMode = false; b.devTeleportTemple();
          for (let i = 0; i < 900 && !(b.tmpS().ready && b.KING.u && b.KING.u.ready); i++) { b.frame(1); await sleep(40); }
          const C = b.camera, X = b.TMP_X, Y = b.TMP_Y, Z = b.TMP_Z, F = b.tmpFloorAt(0, 0);
          C.position.set(X - b.KING_TRIGGER * 0.9, Y + F + 1.7, Z); b.camBaseY = C.position.y; b.lookAt(X, Y + F + 2, Z);
          for (let i = 0; i < 400 && b.KING.mode === 'wait'; i++) { b.frame(1); if (!(i % 10)) await sleep(2); }
          for (let i = 0; i < 40; i++) { b.frame(1); await sleep(5); }
          w.dispatchEvent(new w.KeyboardEvent('keydown', { code: 'Enter', key: 'Enter' }));
          for (let i = 0; i < 60; i++) { b.frame(1); await sleep(5); }
          await sleep(800);
          const sv = JSON.parse(localStorage.getItem('beachwalk.save') || 'null');
          note = 'landed (mode ' + b.KING.mode + '), saved with him down ' + !!(sv && sv.flags && sv.flags.kingDown);
          try { await b.audioCtx.close(); } catch (e) { /* */ } }
        const { w: w2, b } = await boot(() => { sessionStorage.setItem('beachwalk.load', 'checkpoint'); sessionStorage.setItem('beachwalk.skipIntro', '1'); sessionStorage.setItem('beachwalk.died', '1'); });
        { const btn = w2.document.querySelector('.dc-restart'); for (let i = 0; i < 1500 && btn && btn.classList.contains('loading'); i++) { b.frame(4); await sleep(20); } if (btn) btn.click(); }   // (the death card, clicked as a player does)
        for (let i = 0; i < 3000 && !(b.restoreS && b.restoreS().bootHold <= 0); i++) { b.frame(4); await sleep(20); }
        note += ' (black up: ' + (b.restoreS && b.restoreS().bootHold <= 0) + ' ' + JSON.stringify(b.restoreS ? b.restoreS() : {}).slice(0, 400) + ' left ' + JSON.stringify(b.bootLeft ? b.bootLeft() : {}).slice(0, 300) + ')';
        try { await b.audioCtx.resume(); } catch (e) { /* */ }
        for (let i = 0; i < 900 && !(b.KING.u && b.KING.u.ready); i++) { b.frame(1); if (!(i % 5)) await sleep(20); }
        note += '; loaded as a death: mode ' + b.KING.mode;
        const C = b.camera;
        for (let i = 0; i < 900 && /^(ready|wait)$/.test(b.KING.mode) && b.KING.u; i++) {
          const P = b.KING.u.g.position, d = Math.hypot(P.x - C.position.x, P.z - C.position.z);
          if (d > 2) { C.position.x += (P.x - C.position.x) / d * 3 / 60; C.position.z += (P.z - C.position.z) / d * 3 / 60; }
          b.lookAt(P.x, P.y + 2, P.z); b.frame(1); if (!(i % 10)) await sleep(5);
        }
        { const P = b.KING.u ? b.KING.u.g.position : null; note += ', walked up to him: mode ' + b.KING.mode + ', ' + (P ? Math.hypot(P.x - C.position.x, P.z - C.position.z).toFixed(1) + ' m' : 'no him') + ', frozen by ' + JSON.stringify(b.frozenWhyS ? b.frozenWhyS() : '?') + ', in temple ' + (b.tmpS && JSON.stringify(b.tmpS()).slice(0, 120)); }
        peak = await listen(want[sc], 9000);
      } else if (sc === 'cellarLoad') {
        // (the same day, the same words) — the cellar's own checkpoint loaded, then turned onto the nearest puppet
        { const { b } = await boot(() => sessionStorage.setItem('beachwalk.skipIntro', '1'));
          b.settings.devMode = true; b.elvLandSet(true); b.camera.position.set(b.HOUSE_X + 7.5, b.HOUSE_Y + 1.9, b.HOUSE_Z); b.camBaseY = b.camera.position.y;
          for (let i = 0; i < 3000; i++) { b.frame(1); if (i % 4 === 0) await sleep(10); const s = b.celS(), p = b.cpS(); if (s.out && s.ready && p.models === 8 && p.ready === 8 && i > 60) break; }
          if (!b.celS().ready) return { scenario: sc, pass: false, note: 'the cellar never loaded' };
          b.startCellar(1);
          for (let i = 0; i < 400 && (b.celS().celBusy || !b.celS().inCel); i++) { b.frame(1); await sleep(10); }
          b.settings.devMode = false; await drive(b, 30);
          b.saveCheckpoint(); await sleep(300);
          const sv = JSON.parse(localStorage.getItem('beachwalk.save') || 'null'); note = 'saved in the cellar: room ' + (sv && sv.room);
          try { await b.audioCtx.close(); } catch (e) { /* */ } }
        const { b } = await boot(() => { sessionStorage.setItem('beachwalk.load', 'checkpoint'); sessionStorage.setItem('beachwalk.skipIntro', '1'); });
        for (let i = 0; i < 3000 && !(b.restoreS && b.restoreS().bootHold <= 0); i++) { b.frame(4); await sleep(20); }
        note += ' (black up: ' + (b.restoreS && b.restoreS().bootHold <= 0) + ')';
        try { await b.audioCtx.resume(); } catch (e) { /* */ }
        note += '; loaded: in the cellar ' + b.celS().inCel;
        for (let i = 0; i < 300 && !b.cpUnitsS().some((u) => u.model); i++) { b.frame(2); await sleep(30); }
        // (walked down: down the stairs to the bench, a step a frame, as a player comes — set once, the load's own spot took it back)
        { const x = b.CEL_X - 0.4, z = b.CEL_Z + 1.0, c0 = b.camera.position.clone(); for (let k = 0; k <= 40; k++) { const f = k / 40; b.camera.position.set(c0.x + (x - c0.x) * f, c0.y + (b.CEL_Y + 1.7 - c0.y) * f, c0.z + (z - c0.z) * f); b.camBaseY = b.camera.position.y; if (b.setCelLast) b.setCelLast(b.camera.position.x, b.camera.position.z, b.CEL_Y); b.lookAt(b.CEL_X, b.CEL_Y + 1.0, b.CEL_Z + 4); b.frame(1); await sleep(5); } }
        const c = b.camera.position, us = b.cpUnitsS().filter((u) => u.model && u.g.visible && !u.cpHidden).sort((p, q) => p.g.position.distanceTo(c) - q.g.position.distanceTo(c));
        if (!us.length) return { scenario: sc, pass: false, note: note + ', no puppet to see' };
        const u = us[0];
        for (let i = 0; i < 40; i++) { b.lookAt(u.g.position.x, u.g.position.y + 0.9, u.g.position.z); b.frame(2); await sleep(10); }
        note += ', turned to a puppet: seen ' + b.celPupMusicS().seen + ' [' + b.celPupMusicDbg() + '] eye off the cellar ' + [c.x - b.CEL_X, c.y - b.CEL_Y, c.z - b.CEL_Z].map((v) => v.toFixed(2)).join(',') + ' puppet ' + [u.g.position.x - b.CEL_X, u.g.position.y - b.CEL_Y, u.g.position.z - b.CEL_Z].map((v) => v.toFixed(2)).join(',');
        W.__mtFloor = 0.0005;
        peak = await listen(want[sc], 12000);
      } else if (sc === 'mino') {
        // (2026-10-29, the owner's "minotaur death music": once — now when you ask him "What's wrong?" on his knee, fading in)
        const { w, b } = await boot(() => sessionStorage.setItem('beachwalk.skipIntro', '1'));
        w.eval(await (await fetch('/tools/minotaur.js?' + Date.now())).text());
        w.__ggBoot(); for (let i = 0; i < 180 && !w.__ggBooted; i++) await sleep(1000);
        try { await b.audioCtx.resume(); } catch (e) { /* the boot helper suspends it */ }
        const M = b.MINO, u = M.u;
        if (!u || !w.__ggBooted) return { scenario: sc, pass: false, note: 'never got into XIII with him' };
        M.stage = 'with'; M.ally = true; M.place = '?';
        for (let i = 0; i < 20; i++) w.__c13Step(1);
        b.minoGoDown(u); note = 'he goes down';
        const look = () => b.lookAt(u.g.position.x, u.g.position.y + 1.2, u.g.position.z);
        for (let i = 0; i < 360; i++) { look(); w.__c13Step(1); if (i % 40 === 0) await sleep(5); }
        note += M.kneel ? ', on his knee' : ', NOT KNEELING';
        b.minoTalk(); note += b.state().dialogOpen ? ', asked' : ', NO TALK';
        peak = await listen(want[sc], 8000);
      } else if (sc === 'skrimFight') {
        // (2026-10-30, the owner's "skrim fight": looped through his fight, not loud)
        const { w, b } = await boot(() => sessionStorage.setItem('beachwalk.skipIntro', '1'));
        try { await b.audioCtx.resume(); } catch (e) { /* the boot helper suspends it */ }
        b.placeInWhale(); const S = b.SKRIM;
        for (let i = 0; i < 240 && !(S.u && S.u.model && S.placed && !(S.u.clipsPending > 0)); i++) { b.frame(1); await sleep(40); }
        if (!S.u || !S.u.model) return { scenario: sc, pass: false, note: 'he never came in' };
        b.skrimFight(); note = 'in the whale, fighting him: ' + S.stage;
        W.__mtFloor = 0.00025;
        for (let i = 0; i < 60; i++) { b.frame(1); if (i % 20 === 0) await sleep(10); }
        peak = await listen(want[sc], 8000);
      } else if (sc === 'skrim') {
        W.__mtFloor = 0.0012;
        // (2026-10-30, the owner's "skrim spotting": once, as you first walk up on him digging in the whale)
        const { w, b } = await boot(() => sessionStorage.setItem('beachwalk.skipIntro', '1'));
        try { await b.audioCtx.resume(); } catch (e) { /* the boot helper suspends it */ }
        b.placeInWhale();
        const S = b.SKRIM;
        for (let i = 0; i < 240 && !(S.u && S.u.model && S.placed && !(S.u.clipsPending > 0)); i++) { b.frame(1); await sleep(40); }
        if (!S.u || !S.u.model) return { scenario: sc, pass: false, note: 'he never came in' };
        note = 'in the whale, him placed';
        const P = S.u.g.position, cam = b.camera.position, y = S.u.g.rotation.y;
        cam.set(P.x + Math.sin(y + 0.6) * 15, cam.y, P.z + Math.cos(y + 0.6) * 15);
        for (let i = 0; i < 120; i++) { b.lookAt(P.x, P.y + 0.8, P.z); b.frame(1); if (i % 20 === 0) await sleep(10); }
        note += S.songDone ? ', seen' : ', NOT SEEN';
        peak = await listen(want[sc], 8000);
      } else return { scenario: sc, pass: false, note: 'unknown scenario' };
    } catch (e) { note += ' THREW ' + e; }
    finally {
      W.__mtFloor = 0;
      try { const w = W.__sfW(); if (w && w.__bw && w.__bw.audioCtx) await w.__bw.audioCtx.close(); } catch (e) { /* */ }
      if (bak) localStorage.setItem('beachwalk.save', bak);
      for (const k of ['beachwalk.load', 'beachwalk.skipIntro', 'beachwalk.died']) sessionStorage.removeItem(k);
    }
    const others = W.__sfDests.map((d) => d.who).filter((v, i, a) => a.indexOf(v) === i).join(',');
    const floor = { skrim: 0.0012, skrimFight: 0.00025, farmers: 0.0008, tavern: 0.0008, cellar: 0.0004, cellarLoad: 0.0004, keepDock: 0.0008, keepSail: 0.0004 }[sc] || 0.004;   // (the tavern's is low by the owner's word, and up a 2.5 s curve)   // (the farmers' comes up an 8 s curve: 0.0008 is it under way)   // (his fight's music is low and comes in over 7 s)   // (his song is played low by the owner's word: 0.55, not 1.9)
    return { scenario: sc, pass: silent[sc] ? peak <= 0.004 : peak > floor, peak, who: want[sc], note: note + (silent[sc] ? ' (wants silence)' : ''), heard: others };
  };
})();
