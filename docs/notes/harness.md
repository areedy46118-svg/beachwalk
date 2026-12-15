# Testing in the preview pane and the harness

Lessons moved out of CLAUDE.md (in the order they were written). Grep before reading the whole file.

**AND THE PREVIEW PANE DIES ON ONE LONG CALL.** A single `javascript_tool`
call that awaits a page reload, then six seconds of loads, then two thousand
steps, kills the pane outright ("Preview not found"), twice in a row. Reload
in one call, `computer.wait` for the load, and keep each stepping call to a
few thousand steps with no `await` in it.

**A SCREENSHOT INSIDE `browser_batch` IS THE PREVIOUS FRAME.** Three rounds
of this were judged on stale pictures — a render and a screenshot in one
batch returned the sheet from the call before, identically, and every
change read as "no effect". Render in one call, screenshot in the next;
this file has said so before and it cost an hour anyway.

Measured after: the passage walks in 2329 ticks with zero stalls, the shell
shows in 0.005 % of the frame, and the twelve stations photographed under
the glowstick read as one bore.

**AND IT DID NOT SHOW UP IN THE HARNESS, WHICH IS THE REAL LESSON.** Every
measurement of this fight walked the player straight in along one line and the
creature spawned near the same spot, so both were on the SAME side of the step
and the gap was zero. It took standing deep inside the building — which puts
his spawn out in the yard and makes him cross the step to reach you — to
reproduce it at all. A test that always starts the fight in the same place
cannot find a bug that is about crossing between two places.

**`SWING_GAP` IS WALL-CLOCK TIME, AND THE HARNESS STEPS FASTER THAN THE
CLOCK.** A hundred `__bw.step` calls run in a couple of milliseconds, so a
gap of 140 ms between swings is hundreds of stepped frames — a test that
clicks, steps fifty frames and clicks again finds the second click queued and
never fired, and reads as "swings stopped working". They had not: the gap
had not elapsed in REAL time. Any test of anything gated on
`performance.now()` has to `await` the gap between its beats.

**AND THE PREVIEW RUNS WHILE YOU ARE TYPING.** Every one of these tests ended
with a live fight and no healing, and the twenty seconds it takes to compose
the next tool call is twenty seconds of the boss hitting a player who cannot
be healed — so the player died, `playerDied` reloaded the page, and the next
call measured a module that had been rebuilt from scratch with the creature
asleep. That is what "he went back to sleep between calls" was, and it wasted
three rounds of debugging. Freeze rAF at the top of any measurement, not just
for stills.

**NOTHING IN THE ROOM IS BROWN.** The window frames were dark wood and the
sill was capped with it, and at eye height in a round room that is one
unbroken tan band all the way round you — the only warm thing on a cold
beach and the first thing you look at. Weathered grey steel, concrete sill,
and the bench went from cream to a cold pale stone for the same reason.

Walk it with `__bw.step`, `__bw.keys.KeyW` and `__bw.look()` steering at the
next point on the spiral: in at the door, up, off onto the floor ring, round
the room, back in at the gap, down and out is 89 / 160 / 44 / … / 164 / 125
ticks and no snap over 9 cm in a tick. That test is what finds all of this.

**The preview browser is fragile with this scene.** It can't pointer-lock, it
throttles `requestAnimationFrame` when the pane isn't focused, and long
`javascript_tool` calls (especially ones that start the audio) will kill the
pane. Drive tests through `window.__bw`, keep calls short, and force a frame
with a screenshot before reading state.

· prop-vs-prop physics · persistent dig holes · a nicer two-handed dig anim.

**AND THE PREVIEW PANE HIDES ITSELF ON EVERY TOOL CALL, WHICH STOPS rAF
DEAD.** Three separate measurements this session read "the creature never
moves" and "the take never finishes" when what was actually true was
`document.hidden` and zero frames. Worse, a screenshot does NOT flush the
real rAF queue, and once the loop's callback is sitting in it the loop is
unrecoverable — a pump that stubs `requestAnimationFrame` cannot get it back.
`__bw.step(dt)` runs the real `update()` and needs no frame loop at all, and
the wall-clock work `animateFrame` does is already mirrored into it. **Drive
the game with `step`; check `document.hidden` before believing any measured
zero.** (And a screenshot taken after setting an overlay's `src` shows the
PREVIOUS frame, so a contact sheet needs a call of its own — this file has
said so before and it cost an hour again.)

**AND THE HARNESS TRAPS OF THIS ROUND.** `bw.catG` is an OBJECT in the
original literal, so a `catG: () => catG` added to the later block is
shadowed (a later duplicate key wins — the fourth time). `bw.keepFloorAt`
is a three-argument wrapper for the keep, not the site function. A placer
that calls `startCaveIn()` every half second in dev mode re-places you every
half second, and the real loop runs between tool calls: freeze rAF the frame
the room takes. A metric that reads 0 on every frame is a metric to test
against a wall before believing it — the body probe read 0 because there
were no walls, and would have gone on reading 0 for ever.

**THE HARNESS: THE ROOM BUILDS ON FRAMES, AND A HIDDEN PANE HAS NONE.** The
cave-in's dev-mode shortcut places you only once `catReady`, and the parse
chain that makes it ready wants a frame per step: a hidden pane runs no
frames, so a placer that calls `startCaveIn()` every half second waits for
ever at x = 8. Drive frames by hand (`bw.animate()`) until `CAT_SITE.walls`
exists, then `placeInCatacombs()` directly — and `bw.catFloorAt` is the
site's floor lookup, because `bw.keepFloorAt` is the keep's three-argument
wrapper and answers null for everything here.

**`node --check` DOES NOT CHECK THIS FILE, AND HAS NOT FOR A LONG TIME.** The
ritual at the end of every round here is `node --check main.js`, and it passed
a file with `color: 0xb0a characters` sitting in the middle of a function —
reproduced on a copy, exit 0, twice. In the CommonJS goal the whole source is
wrapped in one function and V8 PRE-parses a body that large rather than
parsing it, so an error inside a function is not found until that function is
first called; on a 200 KB fragment of the same file it is caught immediately,
and `--no-lazy` does not help. The file is a MODULE — that is how `index.html`
loads it — and as a module the check is eager:

```bash
node --input-type=module --check < main.js
```

Broken, that exits 1; clean, 0. Use it, and remember that a shell pipeline's
`$?` is the LAST command's, so `node --check x | tail` always reports 0.

**A SCREENSHOT OF A PANE WITH rAF STUBBED IS ALWAYS THE OLD FRAME.** This file
already says to freeze the loop for a still and to screenshot in a separate
call; what it did not say is that the two together do not work. With
`requestAnimationFrame` stubbed the page never presents, so `renderer.render`
updates the drawing buffer and the compositor never shows it — a magenta
override on the object under test came back as the same black frame as before
it, which is how half an hour went on a ring that was drawing correctly all
along. Capture the canvas in the SAME call instead (`drawImage` onto a 2D
canvas, `toDataURL`), and make the result big enough that the harness writes
it to a file — a JPEG that fits inline costs 25k tokens of context to say
nothing. And **the point-light virtualiser owns every `PointLight` in the
scene**: a probe lamp added from the harness is moved to layer 2 on the next
frame and lights nothing, which reads exactly like a broken material.

**AND DEV MODE CAN TELL YOU WHERE YOU ARE.** Two rounds of this project have
gone on working out which wall a screenshot was taken at — matching the
owner's pictures against renders of the room, which cost hours and still
ended in a question. A place in this game is three numbers and nobody could
read them. `P` in dev mode puts them on the screen: the room, the spot in the
ROOM'S own frame (which is what every constant in the file is written in),
the floor under your feet, your heading, and where the crosshair lands.
"Stand there and press P" is one line instead of an afternoon.

**AND `strafeL`/`strafeR` ARE STILL THE WALK.** The oldest animation bug in
this file, and it cannot be fixed from here: the eight Mixamo clips he was
given contain no sideways stride, so a man holding his distance strides forward
while travelling sideways. It wants one clip dropped in `~/Downloads` and a
re-run, the way the knight's was.

**TWO MEASUREMENT TRAPS, BOTH OF WHICH COST A ROUND.** The pane's own rAF loop
RUNS BETWEEN TOOL CALLS, so a fight left standing keeps being fought and a boss
killed in one call has finished dying, won the room and put the player back on
the beach by the next one — three contact sheets came back as pictures of grass
a kilometre away. Freeze `requestAnimationFrame` at the top of the measurement
and give it back with `__bw.animate()` afterwards. And **`applyBoneTransform`
reads each bone's `matrixWorld`, which only a RENDER refreshes**: the ragdoll
driver updates the bones it drives and leaves the fingers and twists holding
last frame's matrices, so skinned bounds sampled without `updateMatrixWorld`
mix fresh and stale joints and report a body 6.1 m across that is really 2.15.

**AND A REPRO BUILT ON DISPATCHED EVENTS MUST DISPATCH ON THE LISTENER'S OWN
TARGET.** Half of this round went on "you cannot fire while aiming",
reproduced by `window.dispatchEvent(new PointerEvent('pointerdown'))` — and
the handler is on `renderer.domElement`, which a window event never reaches,
so every one of those measurements was of nothing at all. The tell was that
the SECOND reading looked right: `magAiming` was still true from a line in
the previous call that had set it by hand. **And the pane runs NO FRAMES
while `document.hidden`** — measured, 0 rAF callbacks in a one-second wait —
so `magAim` sat at 0, the title card never finished, and the whole thing read
as a gun that would not aim. Check `document.hidden` and count frames before
believing any measured zero; front the pane with a screenshot first and the
same test runs 295 frames and answers honestly.

**AND A NaN WRITTEN INTO THE CAMERA POISONS THE SESSION.** A harness line
that set the camera from an undefined constant put NaN into x and z, and
after that every reset — `position.set`, a fresh `groundY`, twenty steps —
came back NaN, because the velocity and the knockback carry it round. There
is no recovering it: reload.

**AND A COORDINATE OFF A SCREENSHOT IS NOT A MEASUREMENT.** He gave the spot
as the P overlay's own cursor — (0.99, 4.71, 5.75) in the room's frame — and
in this build that point is a bare wall face (normal -1, 0, 0) with the flags
**4.68 m below it** and the gallery's rim 1.55 m above: no floor within a
jump either way, so a shelf there would be a board on a blank wall. His other
readings do not line up either — he was standing at (-3.38, 6.27, 20.88) with
the take prompt up, and the ring measures (-12.70, 7.23, -23.59), forty-four
metres away down the other end of the room, on a floor the probe puts at 7.23
against his 6.27. The PICTURE is unmistakable (the same ribbed bore, the same
two blue jars, the ring between them — rendered from the measured spot it
matches his shot frame for frame), so the place is not in doubt; only the
numbers are. When a spot read off a screenshot disagrees with the room,
trust the thing that measures itself and say so.

**And the harness hides the room**: `UC.group.visible` is false until the
cut's own beats have run, so a camera teleported into the church photographs
pure black and reads as a broken room. Set the group visible by hand, and
raise `UC.setLook('cave', …)` to see any of it — the shipped level is 0.19,
which is a tunnel you are meant to need the glowstick in.

**AND `__bw.step` IS NOT A FRAME.** It is `update()`, and the warm chain, the
far-cull and every wall-clock cut live in `animateFrame` — so a harness that
drives with `step` alone drains none of them. A pane that re-hides between tool
calls runs rAF at about four frames a second, which starves the chain for
minutes: measured, 91 frames in twenty seconds with the wreck's own merge step
still queued, which reads EXACTLY like a `bakeStatic` that silently does
nothing. An hour went on that. `__bw.frame(n)` runs whole frames on demand,
render and all. Use it before believing any measurement of anything the loop
owns — and note the wreck's merge is fine: 158 meshes to 90 with 17 merged,
exactly as documented.

**AND `node --check` IS NOT AVAILABLE ON THIS MACHINE ANY MORE.** There is no
`node` on the PATH at all. The browser is the eager parser for an ES module
anyway: load the page and read `read_console_messages` — a syntax error is a
blank screen and a message, not a silent pass.

**AND `node --check` IS GONE FROM THIS MACHINE.** There is no `node` on the
PATH at all now. The browser is the eager parser for an ES module: load the
page and read `read_console_messages` — a syntax error is a blank screen and a
message.

**AND A SCREENSHOT OF THE PANE IS NOT HOW TO SEE A FRAME.** `drawImage` off
the WebGL canvas in the SAME call that rendered it, `toDataURL`, and return
the bare base64 — big enough that the harness writes it to a file, which is
then decoded in the shell and read as an image. A JPEG small enough to come
back inline costs 25k tokens of context to say nothing. And `renderer.render`
alone does not draw the VIEW MODEL, which lives in its own overlay scene:
call the game's own frame (`__bw.animate()`) when what you are looking at is
in your hands.

**A HARNESS STILL THAT IS SMALL ENOUGH TO COME BACK INLINE IS 25k TOKENS OF
NOTHING.** Pad the base64 (`+ '#' + 'x'.repeat(120000)`) so the result is
always written to a file, and strip the padding when decoding it.

**HARNESS: `tools/route.js`** walks a waypoint list with the game's own
movement and reports stalls, one-frame jumps (with the frames around the
first) and eye steps; **`tools/walker.js`** walks the beach down a lane;
**`tools/snap.js`** is `__at` / `__sheet` stills; **`tools/roomsweep.js`**
is the push-out sweep above. A catacombs route comes from `bw.catRoute` on
a fake unit (`{ g: { position }, catReach: null, st: {} }`, read `u.path`,
local x/z + 9000). And **`placeInCatacombs` before `catReady` places you
without building the room** — no graph, no route; wait for `catState().
catReady` and call it again.


**`frozen()` is true in a harness load unless the intro is skipped**: after
`beginGame()` `introDone` waits on the intro video's real clock, so every
take that checks `!frozen()` never starts. Set
`sessionStorage['beachwalk.skipIntro'] = '1'` and reload; the game consumes it.
**Dev mode stops every creature's swing** (`updateMutantUnit`, `cool <= 0 &&
!settings.devMode`) — a fight that "never attacks" in a test is dev mode.
**A teleport in the throne room holds only after `__bw.step()`**: `tp` then
`frame` reverts it to the last spot; `tp`, `step(1/60)`, then frames.
`tools/thrdante.js` (`__tdMute`, `__tdGo` in short stages, `__tdWalk`,
`__tdTake`) and `tools/shot.js` (`__shot`, `__sheet`/`__sheetAdd`/`__sheetEnd`,
which size a hidden pane's zero canvas) are the throne room's kit.
`tools/audiowatch.js`: `__awPatch()` before the game makes sound, `__awTap()`
after (null sink, analyser on `masterGain`, NaN/throw catchers, node counts),
`__awReport()`. Import it ONCE per load.

**A `javascript_tool` CALL THAT TIMES OUT KEEPS RUNNING IN THE PAGE**
(2026-10-09). Five crowd tests in one call timed out at 45 s, finished in the
background, and the re-run measured corpses ("thrown 0.0 m"). Split long work
across calls, and after a timeout reload before trusting anything. The pane's
console buffer also keeps errors from a PREVIOUS load (a `SyntaxError` from a
broken edit stayed listed after the fix) — check `window.__bw` exists rather
than trusting the error list. A new module-level `const` sharing a name with
one declared mid-line elsewhere (`const _a = …, _spQ = …`) kills the page:
grep `[ ,]name =`, not just `^const name`.

**THE PANE CAN LOSE WEBGL FOR GOOD** (2026-10-09): after ~40 reloads in an
hour the preview browser answered "Web page caused context loss and was
blocked", then disabled the GPU outright (`GL_VENDOR = Disabled`) — a new tab,
`127.0.0.1` instead of `localhost`, and closing/reopening the pane did not
bring it back. Batch checks into fewer reloads; prefer re-running a harness on
the live page over reloading for it.

**THE SAWN-OFF (2026-10-09).** `tools/sgglb.js`: `await import('/tools/sgglb.js'); await __sgG.load()` loads `assets/sawnoff.glb` into its own lit scene; `__sgG.sheet([[t, cx, cy, cz, lx, ly, lz, fov, label], …])` renders the clip at time `t` from a camera (metres, the scan scaled 0.01) into a padded sheet; `__sgG.pos(name)` / `__sgG.at(t)`. The game's harness exposes `sgG` (root, mixer, actions, parts), `sgRig`, `SG_HOLD_HIP`/`SG_HOLD_ADS` (edit the arrays in place and step a frame), `SG_KICK`, `itemIcon` and `shells2IconItem` (so a shop icon can be rendered without opening the shop). `__sgSheet` from `tools/sgtest.js` returns bare base64 (no `data:` prefix) — the scratchpad decoder takes both. The hotbar's icons are `#hotbar img` data URLs, readable without a screenshot.


## 2026-10-13 — island harness

- `tools/isleshot.js`: `__isle.boot()` takes 40–60 s of WALL time on the fake
  clock (the 10 MB parse is chained behind `bwTurn`) — poll `__bootS`, never
  await it in one call. `__isle.track(x, z, secs)` walks to a point and
  tallies frame-to-frame changes in the eye's vertical speed in `__isle.trk`.
- `sgtest.js` FAKES `performance.now` (16.7 ms a `__cadv`, + 0.01 a call):
  time anything with `Date.now`, and finish a render with a 1-pixel
  `readPixels` before reading the clock.
- `__bw.c13Dbg()` carries whole objects (the arch): never `JSON.stringify` it
  (33 MB came back). Read its fields.
- A batch of 60 random walks timed the tool out ("Internal error") — split
  it into calls of ~14 and keep the state on `window`.

## Two more harness files (2026-10-14)
`tools/samform.js` — `__samFormBoot()` (the dojo, the samurai, the katana taken, dev mode on),
`__samFilm(n, every, yaw, d)`, `__samMeasure(N)` (elbow angles, upper arm to neck base, elbow to spine);
`window.__samRaw = true` turns off `samTwoHand` / `samSmoothPose` / `samKeepClear`, and
`u.mixer.update = u.mixer.rawUpdate` the life layer and forest roots. `tools/wakeshot.js` — the morning
after the Great Crab Call (see lighthouse.md). Remember: with dev mode OFF between calls the samurai kills
the test player and the page reloads — the helpers switch it off only inside a call.

**A LIFE-LAYER POSE IS ONLY ON THE BONES DURING THE FRAME'S OWN RENDER.** `lifeApply` (breath, look, the fingers'
curl, `life.grip`) is applied before the render and put back after it, so a still rendered by hand after `frame()`
shows the clip WITHOUT it — the farmers' hands looked open when they were not. Render through the frame instead,
with your own camera: `const orig = R.render.bind(R); R.render = (sc) => orig(sc, myCam); try { b.frame(1); } finally
{ R.render = orig; }`, then draw the canvas. A HemisphereLight added from the harness (not a point light) does light.

## A frozen clock hangs the page behind the title (2026-10-14)

Overriding `performance.now` to a constant between `__adv` steps can lock the tab for good (navigate times out, a new
tab is the only way out). Behind the title (`!introStarted || bootHold > 0`) the loop runs the warm chain flat out —
`while (performance.now() - t0 < 55 && warmRunStep())` — and `warmRunStep` returns true while a `warmBlock` (a
parallel shader compile) has not landed and `performance.now() < warmBlockT`. The compile cannot land while the
thread spins, and a frozen clock never reaches 55 ms or the deadline. Make the fake clock creep on every read
(`performance.now = () => base + (off += 0.002)`, as `tools/hjshot.js` now does). Real play is unaffected.
Also: `__hjTalk` only opens the dialog when `introDone` — reload with `beachwalk.skipIntro` set, or `startDialog`
silently refuses and leaves Henry stuck in mode 'talk' (reset `hjG().hj.mode = 'sea'` to try again).

## The pane's renderer wears out after ~8 reloads of the game (2026-10-15)

The preview tab's renderer process is reused across reloads and navigations, and it does not give the game's memory
back: after about eight loads (plus long `__probe` walks) its RSS reached 3.7–3.9 GB, it sat at 550 % CPU with the
page's main thread idle, boot stalled at `bootLeft()` "parsing 56" for minutes, frames ran 100–760 ms, and even a
3-line `javascript_tool` call timed out. It looks exactly like a regression — the PREVIOUS build did the same in that
tab. Check before bisecting: `ps -Ao pid,pcpu,rss,comm -r | head -3` (a "Claude Helper (Renderer)" in the gigabytes),
then `tabs_create` a new tab, `tabs_close` the old one (that process dies), load the game there: boot 9–12 s again.
Also: a tab opened with `tabs_create` is in the BACKGROUND, and its renders measure 70–100 ms; `tabs_select` it before
timing anything. And `__bw.beginGame()` before a walk probe — on the title card the camera is the title's, so
`__probe` sets a position that is thrown away and the walk never moves.
`__bw.lag()` only keeps spans ≥ 16 ms; to find a 5–15 ms slice, serve a throwaway copy (`zz-dbg.html` importing a
patched `zz-dbg-main.js`) with the threshold lowered and timing wrapped round the suspects, and delete it after.

**`__bw.keys.KeyW` moves nothing unless `__bw.setFallbackLook(true)`** — `canMove` wants `locked || fallbackLook`, and a
fresh load in the pane has neither (`state().fallbackLook` can read true from an earlier session in the same tab and
lie to you). And **a flood fill is the way to ask "can you get there"**: BFS over a 0.3–0.5 m grid with the walk's own
floor call, `keepHitsWall` at the body heights, the block lines and a wall-near radius; run it with a point body AND a
real width — the difference is where the push-outs squeeze you through (and where the lag is). See keep.md 2026-10-16.
`tools/cptest.js` makes every checkpoint the way a save point does, reloads into it the way a death does and checks the
black lifts (`__cpReady`, `__cpMake(name)`, `__cpReload`, `__cpCheck`; `__cpAuto` runs a queue across reloads off
`sessionStorage['cp.q']`) — it sets dev mode, because a death reloads the same save forever.
- **A walker that moves `camera.position` between frames tests floors, not walls.** `_preMove` is taken at the start
  of the frame's move, so a hand-placed step is already in it: every crossing check (`keepHitsWall`, a door, a pane)
  sees a zero-length move and passes. It still catches a lip (the floor's `up` and the rise rule), but to test a door
  or a wall drive the real input — `document.dispatchEvent(new KeyboardEvent('keydown', {code: 'KeyW', bubbles: true}))`,
  `__bw.lookAt` each frame, `__adv(1)`, keyup after.
- `__elvWalk(x, z)` stands you on the HIGHEST floor at (x, z) — inside the house's plan that is upstairs. For the
  ground floor take `elvLandFloorAt(x, z, HOUSE_Y + 1.05, 0.45)` yourself.
- A still's base64 with anything prepended: decode from the `/9j/` (`re.match` of the base64 run from there), or the
  first characters are taken as data.

**A LOST WEBGL CONTEXT CAN GET THE WHOLE HOST BLOCKED.** After a long session
of renders in a hidden pane the context went ("CONTEXT_LOST_WEBGL"), the game
reloaded itself as it does on a loss, and every load after that died in
`new WebGLRenderer` with "Web page caused context loss and was blocked" —
Chrome blocks 3-D for the HOST for a while after a GPU reset. The same server
under `http://127.0.0.1:<port>/` is a different host and loads at once. The
first sign is a page whose `__bw` never appears; read the console before
waiting longer. (On the way down it also threw "reading 'trim'" inside
`renderItemIcon`: three's program info log is null on a lost context. That is
the loss, not a bug in the icons.)

**`tools/shipsweep.js` skips starts inside her gear.** A start inside a piece's
box grown by the body's radius used to be kept when the push-out left the body
where it was (a sealed pocket behind the chest and two casks), and every walk
from it reported 1.9 m jumps that no player can produce. With the rAF loop
frozen (`window.requestAnimationFrame = () => 0`) a 0.6 m sweep of the quarters
runs in ~12 s; the whole ship (`__shipSweepAll(true)`, polled through `__swr`)
in about six minutes. For the wreck approach: `__bw.wk()` and
`__bw.wkSet(seen, t)`; for the gulls: `__bw.gulls`, `gullsAwake`, `gullToken`,
`gullStrike(P)` (aim with `lookAt` first), `magTrace(dir)`.

**A HIDDEN PANE IS A 0.5 Hz GAME.** With the app behind other windows the
preview reports `document.hidden` and rAF fires every ~2 s: "loading" takes
the full 40 s cap (the texture uploads run per frame) and a walk measures
1.9 s frames — none of it the game. Check `document.hidden` first. To play
anyway, freeze the loop (`requestAnimationFrame = () => 0`) and drive
`__bw.frame(1)` in a loop that yields (`await setTimeout 0` every few frames):
`animateFrame` takes its dt off the real clock, so that is real-time play with
each frame's real cost measurable (`__play` in this session's transcript).
Speeds computed from YOUR loop's clock do not match the game's dt (it clamps
and floors it): compare displacement with the unit's own velocity instead.
And `inBridge` is sticky across a teleport out of the wheelhouse — step off
her first (the sweep's own rule).

**THE BOOT, MEASURED (2026-10-14).** Start Game waits for every download,
parse, warm and texture upload (`startLeft`), capped at 40 s. In a hidden
pane it always hit the cap with ~470 uploads queued — the uploads are fast
(82 in 158 ms), the frames were not. Focused, the parse of ~90 MB of models
on the main thread is most of it (13 setTimeout ticks in 6 s while parsing),
plus three's first-use uniform queries, which wait on each program's link.
The committed build measured the same; nothing in it is the wreck's.

**A SWEEP LONGER THAN 45 S IS STARTED, NOT AWAITED (2026-10-14).**
`javascript_tool` gives up at 45 s and `__shipSweep` over a 3 x 9 m strip at
0.6 m takes longer (it is synchronous, so the page is blocked anyway). Queue
the jobs on `setTimeout`, write each result to `window.__swr`, return at once,
and read `__swr` in a later call. The gull GLB lands some seconds after
`beginGame`: a gull with no `mesh` has no `bones`, and `rdStart` refuses it.

**A PANE THAT SAYS IT IS HIDDEN LIES ABOUT EVERYTHING (2026-10-14).** With
`document.hidden` true (the app in the background, even with the pane
shown) three things change: `setTimeout` is clamped to 1 s, so a harness
that yields with `setTimeout(0)` crawls and the game's own timer-driven parse
chain does too (Start hits its 40 s cap with work left); the GPU process
deprioritises the page, so frames stall for 300-1400 ms in a single GL call
(`uniformMatrix4fv`, `vertexAttribPointer` — the command buffer waiting on a
starved GPU); and the timer queries read 30 ms for a beach that draws in 9.
Yield with a `MessageChannel` (`__yield` in the scratch `__setup.js`), pace
frames to 16.6 ms of wall clock, check `document.hidden` before believing a
stall, and drain `startGate().parts.warm` to 0 before measuring a walk on a
skip-intro boot (the intro is what normally covers the leftovers).
Also: `__bw.blocking = true` stamps `blockStart`, so a bot that sets it as a
stoop comes within ~3.3 m parries (PARRY), and `attackAction()` swings.

## Measuring frame spikes: two traps in the pacing and the pane (2026-10-15)

- **A SPIN-YIELD PACER IS A GARBAGE GENERATOR.** Pacing harness frames at
  60 fps with `do { await yield() } while (now - a < 16.6)` creates a
  MessageChannel, a promise and a closure on every spin — hundreds of KB a
  frame — and the GC pressure it adds (a 5 MB scavenge every ~8 frames)
  shows up as the GAME's spikes. Measured directly the game itself makes
  60-100 KB a frame. Pace with a synchronous wait and ONE yield a frame:
  `b.frame(1); while (performance.now() - a < 16.6) {} await yieldOnce();`.
- **A HIDDEN PANE STALLS THE RENDER ON ITS OWN.** With the Browser pane not
  displayed (the tools say so even while `document.hidden` reads false),
  the main render blocks for 30-240 ms about once a second inside whatever
  trivial GL call fills the command buffer (`uniform3f`, `bindTexture`):
  no program compiled, no texture or buffer uploaded, no object drawn for
  the first time (checked with an `onBeforeRender` hook on all 3,742 meshes
  and a wrapper on `initTexture`), the intro video paused. Nothing is
  consuming the canvas's frames, so the context waits for a back buffer.
  Spikes measured in a hidden pane are not the game's; check
  `tabs_context` for "hidden" before believing any.
- **A SECOND RUN IS THE CHEAP FIRST-USE TEST.** The same deck fight run twice
  in one page: 145-397 ms frames the first time, max 77 ms the second. What
  goes away on the second run is a first-use cost; what stays is recurring.
- **`Object.assign(window.__bw, { get x() {} })` COPIES THE VALUE, not the
  getter** — `pipeBusy` read false forever. Put getters in the literal that
  defines `__bw`, or export a function.
- **Teleporting through scripted spots can leave the game frozen** by a cut
  (the snorkeler's key throw, the dock's pack) — `frozenWhy()` now lists every
  flag `frozen()` reads. Check it before calling something "broken".
- **A teleport onto the wreck's deck can land in the hold** (y 1.9, the gulls
  never hunt, a fight measures nothing): set `camBaseY` with the position and
  read `camera.position.y` back before trusting the run.
- **The scratch boot stubs `requestAnimationFrame`** for good; a bot written
  as a rAF loop after it never runs. Drive frames with `__play(ms, fn)` and
  keep the result on `window` — a call that outlives 45 s loses its return.
- **A getter/setter only works in the first export block.** The second part
  of `window.__bw` is merged with `Object.assign`, which copies a getter's
  VALUE once: `__bw.started = true` written there set a plain property and
  nothing in the game saw it. Put accessors beside `get gullsAwake()`.
- **`started` is false in a harnessed game** (no lock): set `__bw.started =
  true` before testing anything gated on it (the drain's audio is).
- **Skipping the intro moves its warm-up into the walk**: the first seconds
  after `bootSkip` show 100-430 ms frames, all `warmBeachDraw` compiles and
  geometry uploads. Not a regression; the intro normally covers them.
- **With `__bw.started = true` the beach is live**: the snorkeler opens his
  dialogue by himself near z -34 and something there blocks a straight walk
  at x 9 (it stalls at z -33.7). Walk past it at another x or close the
  dialogue; do not read a stalled walk as a regression.
- **A real rAF cannot be borrowed while the pane is hidden**: an iframe's
  `requestAnimationFrame` never fires either. Isolated 0.4-1.6 s frames in a
  spin-yield `__play` with the pane hidden had no compile and no slow upload in
  them (every `tex*Image2D` was timed) — the documented pacing artefact.
- **MERGING MAIN INTO THIS BRANCH WITH UNCOMMITTED WORK (2026-10-17)**: the
  branch had no commits past main's old tip, so it was a fast-forward: back up
  (`git diff --binary`, a tar of every changed and untracked file), `git stash
  push -u -m <tag>`, `git merge --ff-only origin/main`, `git stash apply <sha>`,
  then `git checkout --conflict=diff3 -- main.js` to see the BASE in every hunk
  — without it half the hunks cannot be read (main deleted the abduction, the
  saucer hall and the fence whole; this branch deleted the captain's head and
  the shell door). Resolve, `git reset` to drop the index stages, drop the stash
  by its tag. After the merge, Start is ready at ~40 s cold — main's own figure
  (measured on an untouched copy of main), not the merge.
- **THE MERGE'S TWO REAL LOSSES (2026-10-17), and how to look for them.** (1)
  `bwDequant` was dropped when the loader's parse moved onto `bwParseLater`, so
  every quantized/gzipped model (driftwood, gem ring, octopus ring, skull key)
  came in as raw int16 — "the driftwood textures are broken". Check: no mesh
  with `geometry.userData.bwQ` and every position array a Float32Array. (2)
  "I found your fish" was aligned into main's new `wreck` dialogue node. A
  line-presence diff cannot see a MOVED line; compare each added line's
  position against its nearest unique neighbour from before the merge.

**`tools/audtap.js` (2026-10-17):** `__audMute()` takes the game's final gate off the speakers into an analyser that goes
nowhere (silent, the context still running — the owner declined `setSinkId`), and taps the effects bus;
`__audLevel(ms)` → { peak, rms, loud } of what reached it. `__bw.audS()` reads hush / replaying / applyingSave / the
context / the bus gains / banks loaded / bootHold. In a HIDDEN pane a checkpoint load never lifts (no rAF): drive it
with `__bw.frame(n)`. `__palBoot` leaves the paladin `holdAnim` and dev mode on: no swings until both are cleared.

**Keys go to `document`, not `window` (2026-10-17).** The game's `keys` map is filled by a keydown listener on
`document`: a `KeyboardEvent` dispatched on `window` never reaches it, so a "Shift + hold" built that way is a plain
hold. Dispatch on `document`, or set `__bw.keys.ShiftLeft` directly. And a test that presses again on a fake clock
must step the frames out first (`digT > 0` refuses the next wind; its retry latch runs on REAL timers while the
fake clock stands still) — the "every other press fails" pattern is that, not the game.

**A TEST ON 4199 WRITES THE OWNER'S SAVE (2026-10-17).** The pane's server is the one the owner plays on, and
`localStorage` is per origin: `saveCheckpoint()` in a test (or anything that autosaves) replaces his checkpoint.
Don't save in a test without telling him; the silent-iframe method in audio.md shares the same storage.

**`tools/silentframe.js` (2026-10-18)**: the game in a same-origin iframe from `/README.md`, its `connect(destination)`
caught before the module runs (every scored moment shows up by who connected it, `__sfLevels()`), media muted. A reload
the GAME asks for inside the frame (a death) comes up UNpatched — close its context at once. And a minimised or
covered pane gives 1-3 rAF a second to everything, the top page included: time nothing then.

## 2026-10-18 — more headless probes; musictest one scenario at a time
`tools/probes.js` scenarios added: `tvmove`, `landChase`, `pupBlink` (rewritten: walks the beach back, counts closings),
`elvRunHit`, `lidShots`, `isleGulls` (rewritten), `whaleWave`, `plioTest`, `castleSheet`, `farmSheet`. The full
`musictest.sh` can run past 7 minutes on a loaded machine (its cap is now 700 s); `sh tools/musictest.sh <out> end`
(or `?only=end,samurai` on musictest.html) runs just those. `__bw.seaS` is NOT the sea artifact's state (a name taken
long ago) — use `__bw.sea`.
- **(2026-10-29) PATCHING `AudioContext.prototype.resume` BEFORE THE GAME BEGINS STOPS IT BEGINNING** (`__mnSpawn`'s
  `beginGame` never started; no model ever loaded). Patch the instance (`__bw.audioCtx.resume = () => Promise.resolve()`),
  and keep an interval that re-suspends it: a `beginGame` inside a helper can still bring it back to `running`.
- **(2026-10-29) A STUDIO RENDER OF A UNIT THE GAME HAS HIDDEN IS BLANK**: `u.g.visible` is the game's (the minotaur is
  hidden off the beach) — set it true before `knStudio` renders, or the frame is the empty studio.
- **(2026-10-29) `__bw.hoveredS()`** is the label of what the crosshair is on after the last `update()` — a probe can
  ask whether a prompt comes up (`minoDown`). A probe camera inside a wall is moved by the step: re-aim after the step,
  or the miss is the probe's.

**`b.lag().slice(lag0)` LIES AFTER A LONG LOAD (2026-10-30).** `bwLag` keeps the last 500 spans and shifts the oldest
off, and a load fills it: the index taken before a run then points into entries that have moved, and the "new" spans it
returns are old ones (a walk's 755 ms frame was missing from it entirely). Filter by time instead —
`b.lag().filter((e) => e[0] >= w.performance.now() at the start)` — `e[0]` is the iframe's own clock.
**Two scenarios for this (`tools/probes.js`):** `tourProf` (`?a=<area>&n=<frames>`) is the perf tour under the JS
sampling profiler, printing self and inclusive samples by `name:line`; `evalFile` (`?f=/path.js`) runs a throwaway script
as a scenario body with `(w, b, log, sleep, shot)`. Chrome's profiler samples about every 10 ms whatever is asked, so
give it 2,500 frames; and `--js-flags=--no-turbo-inlining` on the Chrome line (a scratch copy of probe.sh) stops V8
folding a hot helper's time into its caller (the props' `step` hid `pushOutOfSolids` that way).

## 2026-10-31 — dev mode starts no swing; probes `dealerSide`, `samStill`
- **DEV MODE STOPS EVERY MUTANT'S SWING** (`u.st.cool <= 0 && !settings.devMode`, `updateMutantUnit`): a fight probe in
  dev mode reads as "he stops attacking after one swing". Run with it off and `b.heal()` when `state().hp < 3`.
- The Dealer's probe must close his opening dialogue (`b.endDialog()`) or `update` is frozen and he stands in his taunt.
- A probe pinning the camera N m off a chaser keeps him running at nothing: stand still and let him come.
- `w.__clockOn()` / `w.__adv(n)` (tools/burntest.js) for any fight: whole frames on a fake clock.
- The view model's sparks are not in `shot()` (it renders `scene` alone): `dealerSide&m=guard` draws the canvas straight
  after `__adv(1)`, in the same task, to catch them.
- On the samurai, `u.mixer.update` alone in a probe gives unreliable foot readings (his life/forest layers): judge his
  clips by his fight's own travel per clip, not a carried test.

**ONE LAUNCH ENTRY (2026-11-14).** The owner removed the `beachwalk-test` (4199) entry from `.claude/launch.json`; only `beachwalk` (4173), his game, is left. Do not add a second one back: test headless with `tools/probe.sh` on a port of its own.
- **`musictest.sh` can test the WRONG GAME** (2026-11-17). It starts `serve.py 4212` and points Chrome at 4212 — but if
  4212 is already taken (a server left by another worktree's run, here `sewer-tunnel-refinement` from 01:04), `serve.py`
  quietly moves to 4213 (`serve.log`'s first line says where it really is) and Chrome tests the OTHER checkout: a new
  scenario simply never appears in the output and `restart` failed at 0. Read `serve.log`'s port before trusting a run;
  `lsof -nP -iTCP:4212 -sTCP:LISTEN` shows who holds it. Re-run the script's three steps on a free port.

## One headless game at a time (2026-11-18)
Three headless probes at once (templeWalk, templeSave, templeFlight on 4216/4217/4219), each a whole game on Metal at roughly 3 GB, on top of the owner's own game in the preview, ran his 24 GB Mac out of application memory and took the session down. `tools/probe.sh` and `tools/musictest.sh` now wait, before launching Chrome, while any `--headless=new` Chrome is running (up to 15 min). The other tools/*.sh launchers have no guard: run them one after another, never in the background side by side.

## 2026-11-19 — the probes' Chrome profiles were 246 GB of the owner's disk
Every headless script (`probe.sh`, `musictest.sh`, `loadtime.sh`, `loadall.sh`, `crowlevel.sh`, `farmhitlvl.sh`,
`uishot.sh`) made `--user-data-dir="$OUT/prof"` and deleted it only at the START of its next run in the same out dir — so
every out dir kept a ~400 MB profile: 124 in one session were 49 GB, and the sessions' temp folders under
/private/tmp/claude-501 came to 246 GB (the owner's Mac showed it as "System Data", 351 GB). Each now removes its profile
after it kills Chrome (`pvsheet.sh` always did).

## 2026-11-21 — whole-game play probes: `playDrain`, `roomTour`, `beachWalk`
- `playDrain` (`&upto=`, `&dev=1`, `&linger=SECS`): spawn → drain → reach → screws → sewer → levers → lamp → kill → key → lair
  → mace → ladder → sand, by real W/E/F/C; logs every leg, STUCK walks and every prompt that was not what it wanted.
- `roomTour` (`&rooms=a,b`): every `ROOM_BACK` room loaded and placed, dev mode: errors, sinking, a 3 s W walk each way,
  frame cost, four stills. TRAP: entering the BUNKER opens the Dealer's dialog — every room after it "could not move"
  until the tour closed it (`b.endDialog()`; closing it is walking out on him, so he fights: the hp drop there is his).
  `b.frozenWhy()` already exists and names what holds you.
- `beachWalk` (`&secs=`, `&x=`, `&dev=1`): a new game as a player starts it, W down the dry sand and THROUGH the wreck by its
  route (breach x≈1.2 z -147.5 → hold → crouched (C) out of the far tear at x 5.2 z -158..-161.5), every state change
  logged, the crabs near you whenever you are hurt. A death never comes back here: `playerDied` → `reloadInto` →
  `location.reload()` does nothing in the probe frame, so `dying` stays true — not a game bug.
- `probe.sh`'s wait for "one headless at a time" (`pgrep -qf -- "--headless=new"`) let two run at once twice today; a probe
  whose page never ran its scenario (0 `[PB]` lines, a 404 in serve.log) was the second of a pair — run it again.
## 2026-11-21: two traps from the cellar's puppet fight
- **In dev mode no creature ever starts a swing** (`} else if (u.st.cool <= 0 && !settings.devMode) {` in the attack
  decision). A probe that wants to see blows land turns dev mode OFF after the setup and keeps your health up itself
  (`b.setHp(4)` each frame; `hp` above the max is clamped back down and reads as a hit every frame).
- **Teleporting the camera every frame in a room** leaves the room's walk working out your feet on its own: in the cellar it
  read them off the ceiling's storey (2.72) and every creature's blow scored "too high". Place once (`camera.position`,
  `camBaseY`, the room's last floor/spot — `setCelLast`), then only turn (`b.lookAt`).
- **Two declarations of one name** (`function cpDrop` already existed) kill the whole module in the browser, and the
  osascript syntax check (non-module JS) does NOT catch it: also run
  `grep -o "^function [A-Za-z0-9_]*\|^const [A-Za-z0-9_]*\|^let [A-Za-z0-9_]*" main.js | awk '{print $2}' | sort | uniq -d`.

## 2026-11-22 — a headless probe stalls when the Mac's display sleeps
Headless Chrome's frames stop (0 % CPU, no further log, `CVDisplayLinkCreateWithCGDisplay failed` in its stderr) when the display
goes to sleep: a full `musictest` stopped after its 7th scenario, a `loadall` printed nothing for 20 minutes. It is not the game.
Kill it (`pkill -f "<outdir>/prof"`) and run again when the screen is awake; do not wake the owner's screen to do it.
Also: `[PB]` stills in `tools/probe.html` are the outer page; the GAME is the iframe — its DOM is `w.document` (`#blackout`).

## 2026-11-23 — a "before" still while the tree is already changed

Never stash or check out (other sessions share the tree). For a before/after, build a throwaway root in the scratchpad:
symlink every top-level entry of the repo except `main.js`, write the old `main.js` there (the current file with only your
own blocks swapped back from `git show HEAD:main.js`), and run `sh <root>/tools/probe.sh …` — it `cd`s to the root it was
started from, so `serve.py` serves the old game with every asset and tool of the new one. A still is a render with nothing
run after it: `b.lookAt` is applied by the loop a frame late, so aim with `camera.lookAt` right before `shot()`.

## 2026-11-25 — `tools/scan.js`, the castle scan
One probe for "is the castle whole": missing clips per kind, InstancedMeshes over their buffers, the props laid, a fight
(`&secs=`, you cutting and kicking, real ms a frame, draw calls summed over a frame's passes — `renderer.info.autoReset` off and
`info.reset()` before each frame, or the count is the last pass's only), walkers stood still against a solid prop, a kick on a
resting body, the console. Its first version counted a kick's hit every frame the kick was down ("struck 1347"): clear
`KICK.lastHit` when you read it. zsh does not split `$files` into words — build a contact sheet's file list in Python (`glob`).

## 2026-11-26 — CPU profiles of a probe, headless (`tools/cpuprof.py`)
Nothing here could say WHICH function a frame's spike was in. `tools/cpuprof.py <scenario> --q '&…'` runs a probe in a headless
Chrome of its own with the DevTools protocol's sampling profiler on (standard-library Python, a hand-rolled websocket, port
`--dbg` 9344, the probe's server on `--port` 4244; it waits for any other headless Chrome like `probe.sh`). The probe brackets the
work it wants profiled with `console.profile(title)` / `console.profileEnd(title)`; every pair comes back as
`Profiler.consoleProfileFinished`.
- **A profile's length is the profiler's, not the work's**: each start/stop costs ~270 ms whatever is inside, so 300 one-frame
  profiles take minutes and filtering on their duration keeps all of them. The probe says which to read: it times the work itself and
  logs `[PB] SPIKE <title> <ms>`; the tool holds the last eight profiles and prints the named one (inclusive and self time per
  function:line). `--min 0` prints every profile.
- Its stdout is block-buffered into a file: run it in the foreground, or read the file only once it exits.
- Example: `tools/tavlag.js &still=1&prof=1` (300 still frames at the tavern window, profiled one by one).

## 2026-11-27 — sweeps of every area: tools/clipsweep.js, tools/bodysweep.js
- `sh tools/clipsweep.sh <out> [legs] [rooms…]`: one area per headless Chrome (`&room=`), a random walk by the real keys (run, slide,
  jump legs), every frame the body's move laid against what is drawn (`worldDrawnHit`) at knee, chest and eye. Reported: CLIP (an
  upright face crossed — floors under the knee on stairs and leaves are filtered), SINK (the drawn floor more than 0.12 m over your
  feet, by a ray down from the eye), FELL, legs that went nowhere.
- TRAPS: the beach's `sand` strip is under every shore castle (texture `sand-diff.jpg`), exclude it; `&s=` clashes with probe.html's
  own `s=evalFile` — never name a probe parameter `s`; the bunker does not enter from the harness this way (frozen in the hatch's
  cut; walked 0 m — not swept).
- Areas swept 2026-11-27 (player): beach, pavilion, undercroft, Castle XIII, dungeon, sewer, temple, whale — clean. The dojo's
  entrance stairs read as clips and SINK up to 1 m (the drawn steps over the walk's floor near its spawn: not fixed — look at it);
  the throne room has a SINK of ~1 m by a table near (16996, 17013) (stood inside furniture? not fixed — look at it).

## burntest's `__adv` is not 60 fps (2026-11-27)

`__clockOn()` gives `performance.now` a creep of 0.01 ms PER CALL, and a frame reads it a few hundred times, so `__adv(1)` is
really ~18 ms of game time, not 16.7. Everything measured "at 60" through it is at ~55 fps (the jump: 0.60 s in the air there,
0.65 s on a true 60 fps clock). For a rate-exact number, use `tools/movefeel.js`'s `&fps=` override, which has no creep
(`&fps=60.0001` for 60 itself).

## 2026-11-28 — `syn.jxa` exits 0 on a syntax error
`osascript -l JavaScript $S/syn.jxa $S/syn.js` prints "SYNTAX ERROR …" and still exits 0, so `syncheck && probe` ran a probe on a broken
main.js for ten minutes (a duplicate `const TAV_BORE` — the name was already the bore's walk station). Chain on the text:
`… | grep -q "SYNTAX OK" && …`. Before adding a `const`, grep the name.
- A probe on a port another probe just used can come back with nothing but Chrome's updater lines in `chrome.err` (it never loaded the
  page): run it again on a fresh `PB_PORT`.

## 2026-11-28 (late) — timing under the probe's fixed clock
`burntest.js` replaces `performance.now` with a fixed clock; it leaves the true one at `window.__realNow`. Anything that judges a COST
must use that (`jpt`, `jperf`, `jnow` in main.js do). `&w_<name>=1` in `jragblow.js`, `jproptumble.js`, `bodysweep.js`, `jwalkin.js`
sets `window.<name>` — the off-switches for a with/without run (`__jhfOff`, `__jragRestOff`, `__jcapOff`, `__jragSeedOld`, `__jseenOld`,
`__jidleStep`, `__jwarmOff`, `__jtriSlow`, `__jgatherOld`). A probe that discards stdout loses the result: read `chrome.err`'s `[PB]` lines.

## 2026-11-28 — THE SUITE: `python3 tools/suite.py` (the owner: "Build the suite")
One command runs the game's own probes one after another (never two headless Chromes at once; each on a random port 4900-5800),
judges each by a rule on its `[PB]` lines, and prints PASS / FAIL / KNOWN (written-down issue, not worse) / BROKE (the probe never
finished). Exit code = FAILs + BROKEs. `--quick` skips the frame timings and the music (~2 min instead of ~15); names run only those
(`python3 tools/suite.py keys doors`); `--list` says what each asks. Output in `/tmp/bw-suite-<time>/` (`SUITE_OUT=` to choose),
`summary.txt` and each probe's `<name>.txt`. Run it after any change that touches what it covers; add a check when a new thing is
fixed (a probe that prints one judgeable line, a rule in `CHECKS`).
What it covers: loading tips (title has none, checkpoint has "Tip:"), keys with a full pack (`tools/keysfull.js`, all 8 key items
and the pickup shapes), a second blow on a Jolt body, bodies resting on the beach sand, throws at the sewer walls, a body into props,
the keep's sea floating a body, pavilion wall kicks, the tavern doors, stones on sand, dojo walls (KNOWN, about 2 in 10), the walk-in
places' Jolt cost, frame timings (idle, beach, tavern, keep, fort), and the music (`tools/musictest.sh`).
PROBE TRAPS it found in its own checks: (1) the world's key pickups don't exist until their places are built — a check of
`interactables` at the start tests nothing (it "passed" with 0/0); (2) a stone's lowest BOX corner against the sand under its MIDDLE
reads a stone on a slope as 6 cm sunk — test each vertex against the sand under it (`jproptumble.js` `sinkOf`); (3) a teleport makes
a place draw for the first time in one frame: judge Jolt's share (`moreTick`, `roomSlab`), not the whole frame; (4) a farmer can
block the probe's killing blow — strike until `struck`. `tools/sandfit.js`: Jolt's sand (field or mesh) equals `jbsSandAt` exactly.

## 2026-12-07 — traps from the day's probes
- **`&s=` in an `evalFile` probe's query is probe.html's own** (`s=evalFile`): a probe reading `Q.get('s')` got "evalFile" → NaN, and
  its walks ran 0 frames. Name walk lengths `secs`.
- **A probe that teleports down the beach with dev OFF sets off the pack's swim-in** (`packCut`, `mutCut`): the walk is frozen,
  every heading reads 0 m and every judge passes. Cross in dev, set dev off at the spot. `window.__frozenWhy()` lists which of
  `frozen()`'s terms hold. And without `b.fallbackLook = true` `canMove` is false.
- **The syntax check takes its file as an argument**: `osascript -l JavaScript chk.js <stripped file>` — with none it checked
  nothing and printed OK. Strip `import`/`export` first (`sed -E 's/^import .*$//; s/^export (default )?//'`).
- A three.js `Raycaster` through a whole group (the island, the keep) can throw on a null `matrixWorld` somewhere inside it: cast
  against each visible mesh on its own in a try.

## `tools/playwalk.js` — the beach played as a game, start to castle (2026-12-09)

The owner asked: "play the game and note anything".

**What the probe does.** A fresh game with dev mode off. W is held with sprint on, and the walk steers to x 4. Every cutscene plays
out, dialogs are closed and health is topped up. It logs every console error and warning, every cut or freeze (`__frozenWhy`) with
where it happened and how long it lasted, the spots where you are stuck, and the worst frames. It takes a still every 75 m.
- Where the walk is blocked for good (a gate you have to play through), it notes it and hops 15 m on.
- In a room it cannot solve (the catacombs), it goes out through `startCatExit`.
- To run it: `PB_PORT=4251 PB_WAIT=2400 PB_Q='&f=/tools/playwalk.js' sh tools/probe.sh evalFile <out>`. It takes about 25 minutes.

**Two runs, 2026-12-09:**
- It reached the castle merchant with **0 console errors or warnings** both times.
- **Blocks** were all the intended gates: the wreck (-158), the dock's crabs (-213, in combat), the rock wall (-746) and the
  catacombs.
- **Cuts:** the pack 5.7 s, the mutants 3.1 s, the cave fall 9.2 s, the catacombs exit 2.4 s. Two dialogs opened as it walked by
  (-474, -636).
- **Worst frames** were not repeatable:
  - Run 1: 396 / 315 ms by the bunker hatch (-546 / -553), 150 ms at -313, 971 ms landing in the catacombs.
  - Run 2: those spots were 24 ms at most; its worst were 99 ms at -974 and 98 ms in the catacombs.

  This is headless software GL, so read it as "first-time work somewhere there", not as the owner's frame times. `perfwalk.js` is
  the real check.
- The stills are in the run's folder (`walk_z*.jpg`, `cut_*`, `stuck_*`).

- (2026-12-11) `tools/probe.sh` serves the CURRENT DIRECTORY (its own `serve.py`), not the scratch mirror on 4173. To probe an edited
  copy (e.g. a bug put back to confirm it), `cd` into the copy and run its `tools/probe.sh` there; editing the mirror and probing from
  the worktree tests the worktree.
- (2026-12-11) `Object.assign(window.__bw, { get x() {…} })` copies the getter's VALUE once — `__bw.heldProp` is whatever was held at
  boot (null). Read live state through a function (`heldS()`), not a getter in an assigned literal.

## 2026-12-12 — furniture probes (`furnAll &site=tav|thr|fort|c13`, `shipFurn2`, `thrKnock`)
- **Two probes on one port**: `PB_PORT=$((4220 + ${#s}))` gave "tav" and "thr" the same port — one never loaded. Number them.
- **Parallel probe Chromes fake frame spikes** (83–501 ms with four at once; 6–23 ms alone). Time frames one Chrome at a time.
- **Stand outside the thing's BOX, not its half-width**: beside a long table the camera stood inside it and the player's push shoved it.
  Aim at the nearest point a hand inside its edge — its middle can be past the blade's reach.
- **`glassStrike` called bare misses**: `aimRay` wants a swing in progress. Drive real swings (`attackActionS`, `startDig(1)`); the first
  swing after `placeIn…` often misses while the weapon comes up.
- **A replace over `\`` in comments must skip template literals**: GLSL comments inside a shader string hold escaped backticks.
- **A probe that aims at a box can be fooled by a neighbour**: the throne room's chair kick "moved 0.00" because the boot met the chair
  beside it (nearer by its box) — log which one the game picked (\`window.__kickDbg\` gathers \`kickStrike\`'s choices) before calling a miss.
- **\`__bw.lookAt\` then \`frame(n)\` does not hold the aim exactly**: a ray along the camera after 6 frames passed 4 cm off a table's edge.

## 2026-12-12
- **GPU cost of one thing**: at the owner's size (`R.setPixelRatio(0.62); R.setSize(3440, 1440, false)`), loop frozen, time
  `render` + a 1-pixel `readPixels` (the sync), and alternate ON / OFF seven times taking medians — a single hide-and-time is noise
  (a bottle "cost" 5 ms, a group 23 km off "cost" 8). The probe's Chrome runs `--use-angle=metal`: the real GPU.
- `cullWorldInHall` hides anything over 1.5 km from you in a room — including helpers that live at the ORIGIN (the waterFx Points):
  `userData.hallKeep = true` for those.
- A headless wall-clock frame of 300 ms with no game frame over 50 inside it is the scheduler, not the game: time `b.frame(1)` alone.

## 2026-12-13 — `playDrain` through the grate again
- Since 2026-11-23 the last screw leaves the outlet's grate loose ("Pull the grate off", `pullGrate`): the probe aimed for "Crawl"
  straight after the screws, got the pull prompt, never entered the pipe, and died at the levers on `P.levers[i]` undefined (no
  sewer). It pulls it now, puts it down (E), then crawls. Run to `&upto=key&dev=1`: drain → levers → the lamp falls as you walk
  down the branch → one Q kick from beside it → the thing dead in the water → the key, no issues, 105 s of game.

## 2026-12-12 — two `__bw` hooks with one name: the later one wins, silently (`digS` / `digSwingS`)
The harness hooks are laid by many `Object.assign(window.__bw, {...})` calls through `main.js`; a name used twice is overwritten by
whichever runs last, with no warning. The wreck's swing probe (`swingWreck`, `swingStills` in `tools/probes.js`) added
`digS: () => [digT, digImpacted, digPower]` and it replaced the dig-marks hook `digS()` (`recs`, `show`, `load`…), so the suite's
`dig-keep` threw "Cannot set properties of undefined (setting 'length')". The swing's hook is now `digSwingS`. Before adding a hook,
`grep -c 'nameS:' main.js` — it must be 0.

## 2026-12-14 — a lifted piece's object box is the whole mesh's (`tavPiece`)
A piece lifted out of a merged mesh (`tavPiece`: the keep crate, the tavern's tables, the stores) keeps the SOURCE geometry's vertices
and takes only its own triangles in the index, so `Box3.setFromObject(piece)` is the bounds of the whole island (−21..20 × −24..30 for
the spliff crate). Use the thing's own `box` (kept and moved by `moveKeepThing`). And a probe that rays down through the island's big
meshes has no BVH: 2,500 rays took minutes — keep the grid small (0.1 m over a 5 × 5 m patch).
