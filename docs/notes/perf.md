# Performance, loading, warming and draw calls

Lessons moved out of CLAUDE.md (in the order they were written). Grep before reading the whole file.

**Turning round used to hitch for a quarter second.** The structure is
frustum-culled until it first enters the view, and that frame pays for
compiling every shader program *and* uploading ~400 geometries.
`renderer.compile()` only does the programs, so `warmDrain()` renders the
whole thing into an 8×8 offscreen target on the first animate frame, while
the title card still covers the screen; and `bakeScatter()` merges the
decorative scatter by material (`BufferGeometryUtils.mergeGeometries`,
now in the import map). 263 ms → ~36 ms. `bakeScatter` has to normalise
first — polyhedra come out non-indexed, boxes indexed, and the hand-built
channel strips carry no uv, and the merge refuses a mixed batch.

**THE LAG SPIKE WALKING TO THE TUNNEL WAS A LIGHT ENTERING THE SCENE.** Three
separate costs were all being paid on the stretch of beach the player walks:
the hall's seven-megabyte parse, the creature's 2.7 MB parse, and — the one
that actually hurt — `warmShrine` showing the hall, rendering it and hiding it
again, which toggled three point lights in and out and so RECOMPILED EVERY
MATERIAL IN THE GAME, twice, mid-stride. The pavilion has the same scar and
its answer was to have no lights at all; the answer here is that the lights
live in a group that is NEVER HIDDEN, three thousand metres away with a 95 m
falloff, so `NUM_POINT_LIGHTS` is fixed for the life of the page and hiding
the hall's meshes is free. The saucer's own lamp had the identical problem
through `farProps`. Everything else moved to boot: the fetch, the parse, the
warm (on the chain in `animate()` behind the title card) and the creature,
which is BUILT hidden and asleep and only revealed on the touch. Measured over
680 frames of that stretch, cold: median 6 ms, p95 7.6, and not one frame over
40. Before, the same walk had eight frames over 50 ms.

**AND ONE LOOK IS NOT ENOUGH TO WARM A ROUND ROOM.** A drum has a far wall, a
near wall, a floor and a dome, and what has not been SUBMITTED has not been
compiled however hard frustum culling is switched off — a single 60-degree
view from the middle left fifty programs for the reveal. Six views cover it.
What is left on entering the hall is the BEACH's own far-culled lamps going
out as you teleport three thousand metres away, which is inherent to being
somewhere else and lands behind the beam and the flash.

**"IT LAGS" IS A BLOCKED MAIN THREAD, AND NEITHER OBVIOUS INSTRUMENT WORKS
HERE.** rAF deltas measure whatever the host pane feels like throttling to —
this file has read 5682 ms "frames" off a game that was fine — and
`PerformanceObserver({entryTypes:['longtask']})`, which is the right answer in
a real tab, reports NOTHING inside the preview's iframe: long tasks are
delivered only to the top-level document. Verified by burning 220 ms in a loop
and getting zero entries back. So the work times ITSELF: `bwSpan(tag, fn)` is
wrapped round the two places where every long block in this game happens — a
FRAME and an ASSET'S LOADER CALLBACK, the latter by wrapping
`GLTFLoader.prototype.load` and `.parse` once so a load added later is measured
without anybody remembering to — and `__bw.lag()` reads them back worst first.
Every number below came out of it. **And measure with the pane VISIBLE**: a
hidden one does not run rAF at all (so no warm ever completes, and
`warmMush` reads `warmed: false` for ever) and Chrome deprioritises its
network besides, which inflates every load time by seconds.

**AND THE PARSES TAKE A FRAME EACH.** `GLTFLoader.parse` is one blocking call
— the bunker's is 127 ms and the hall's 278 — so two landing on the same frame
is a third of a second of nothing. There is ONE chain now (the creatures' own
queue and the crab's were separate, and two queues that each politely yield a
frame will still put a creature and a building on the same frame as each
other) with a turn of the event loop between each. **And `setTimeout` is not a
turn**: a background tab clamps timers to a second, so a fallback written as
`setTimeout(go, 50)` turned twenty-three parses into twenty-three SECONDS the
moment the window lost focus. A `MessageChannel` message is a task and is not
clamped, so whichever of it and the frame arrives first wins — the frame in a
visible tab, which is what puts one parse on each frame, and the message in a
hidden one, which simply gets on with it because there are no frames.

**A WARM IS SEVERAL FULL RENDERS OF A ROOM AND IT MUST NOT BE ONE FRAME.**
Measured per step: the hall's was 780 ms in a single block, the drain's 409,
the pavilion's 293 — and THE BUNKER'S WAS 2329, four hundred meshes and
seventeen megabytes compiled, decoded and uploaded on the one frame it is
first drawn. That is the right idea in the wrong shape: the whole point of a
warm is to move a cost off the frame the player would otherwise feel it on,
and a cost is not moved by being put somewhere else ALL AT ONCE. Three
changes, and the order they were found in is the lesson:

- **Steps.** `warmStep` / `warmRunStep`: one view a frame, drained by
  `animateFrame` before it considers starting the next room, so the chain
  cannot run two rooms at once either. And `loadShrine` was calling
  `warmShrine()` inline, which put six full renders on the same frame as the
  parse and the dressing — the longest single block in the whole load.
  `animateFrame` had asked for it since the day it was written.
- **Slices.** A view may be a `[k, n]` slice that shows every n-th mesh, so
  the bunker uploads a sixteenth of itself at a time.
- **But slicing only helps where the cost is the UPLOAD.** Sixteen slices took
  the bunker's worst frame from 2329 ms to 1206 and no further, because the
  cost is the shader COMPILE and whichever slice first reaches a material pays
  for it whole. `renderer.compileAsync` hands that to the driver
  (KHR_parallel_shader_compile) and the slices that follow are uploads only:
  2329 → 383. It is fired and forgotten — `compile` collects the materials
  synchronously, so the room may go straight back to being hidden — and where
  the extension is missing it is exactly the `compile` that was always there.

**AND A ROOM WANTS WARMING IN THE LIGHTING STATE IT WILL BE ENTERED IN —
WHICH IS A TRAP EVERYWHERE BUT ONE PLACE.** The frame you arrive in the hall
cost 402 ms and compiled fifty-five programs even though the hall had been
warmed at boot, because `updateFarProps` switches every landmark off by your Z
the moment you are three thousand metres away and a warm taken standing on the
beach compiled them all for the wrong light count. `warmAtZ` moves the
player's Z for the length of the warm draw and fixes it: 402 ms → 47. Then it
was given to the drain, the pavilion, the bunker and the saucer as well, and
the boot produced TWO FRAMES OF TWELVE AND A HALF SECONDS — because moving the
Z changes which far props are visible, a far prop with a lamp in it changes
NUM_POINT_LIGHTS, and that recompiles every material in the game, forty times
over, each time with more of the world visible to recompile. The hall is the
one place it pays, and the reason is that the hall's Z is three thousand
metres from everything: every far prop is OFF, which is the cheapest scene
there is to compile, and it is the exact configuration the take hands you.

**AND THE TWO THINGS A CUTSCENE REVEALS WERE THE TWO THAT WERE NEVER WARMED.**
Every room in this game is warmed and the saucer and the witness — which exist
only to be seen in a take — were not. The saucer compiled fifty-eight programs
on the frame the black lifts; the Character Creator alien is ten materials
(skin, eyelashes, two tearlines, a tongue, teeth, two eyes) and twelve of the
crash's thirty programs were his face. Both are warmed now, the saucer in four
slices from underneath and the witness once from in front while he stands
hidden on the sand through a fight that lasts minutes. **And the order of the
warm chain matters**: `warmShrineBoss` WAITS — it wants the whole cast dressed
and the drones built, and until it has them it returns without setting its
flag — so anything behind it waits with it, which is how the saucer ended up
never warmed at all. Anything conditional goes last.

Measured end to end, with the pane visible and the real loop running: boot is
3.8 s of blocking spread over 39 frames behind the title card (worst 434 ms,
four frames over 250) and every asset is in by 8.3 s; the abduction take has
NO frame over 24 ms; and the death, the crash and the hand-back have one, at
338 ms, with two new programs where there were thirty.

**"IT LAGS, ESPECIALLY ON WINDOWS" WAS THREE COSTS, AND NONE OF THEM WAS THE
TRIANGLES.** Measured standing still at the spawn, doing nothing: **1123 draw
calls, 506k triangles, 497 shader programs and 46 point lights in every
shader.** A Mac absorbs all of that — Metal will take a thousand draws a frame
and say nothing, which is why every one of these had been walked past. Windows
runs WebGL through ANGLE onto D3D11, where a draw call is a validated API call
costing several times what it costs on Metal, and where every shader program
must first be TRANSLATED to HLSL and compiled by the D3D compiler. So the three
things that were nearly free here are the three things that are not there.

- **SIX HUNDRED AND SIXTY DRAWS WERE SPENT PAST THE FOG.** `FogExp2` at 0.014
  leaves under one per cent of a surface at 153 m; the camera's far plane is
  five thousand. 821 of the 1123 draws, carrying 230k triangles, were beyond
  that line — the lighthouse's masonry from a kilometre and a quarter, the
  bunker forty metres underground, every cache down the whole walk.
  `farProps` is the hand-kept version of this idea and it works; what it
  cannot do is cover what nobody remembered to register, and by the time the
  walk was a kilometre long that was most of the world. `cullBeyondFog` takes
  it by the SCENE instead of by the list: the highest subtree with nothing
  un-cullable in it is a unit, measured once for its own radius and culled
  against `DRAW_FAR`. The list's own distances — 260, 300, 320, 340, every one
  of them at least ninety metres past the point where there is nothing left to
  see — are clamped to the same number.
- **AND FOG HIDES A THING BUT IT DOES NOT HIDE A HOLE IN THE SKY.** That is
  the one place the reasoning above is wrong and it took a pixel diff to find:
  rendering with and without the cull, everything that still showed a
  difference at 920 m was 27 to 93 metres across. Fully fogged, a landform is
  not gone — it is a shape of fog colour standing in front of a brighter
  horizon and in front of the moon, and culling it does not remove a dim
  object, it opens a hole. Anything bigger than `SKYLINE_R` keeps whatever
  `farProps` already said about it: 43 units out of 595, which costs nothing,
  because the draw calls were never in the big things (the median culled unit
  is 0.7 m across). What is left is 2 to 9 pixels of moon where a speck at
  700–1000 m used to cross it.
- **FORTY-SIX POINT LIGHTS WERE IN EVERY SHADER AND NONE OF THEM REACHED
  YOU.** `NUM_POINT_LIGHTS` is a #define, so a fragment of sand on an empty
  beach ran the point-light loop forty-six times and every draw bound
  forty-six lights' worth of uniforms. They are all in the scene for ever
  because this file learned early that a light ENTERING OR LEAVING recompiles
  every material in the game — true, and the price of obeying it had quietly
  become the whole problem. So the lights are VIRTUALISED: twelve real
  `PointLight`s are added at boot and are the only ones the camera ever sees,
  and every other point light in the game stays exactly where it is, keeps its
  name and its parent and its intensity, goes on being animated by whatever
  owns it, and is moved to a layer the camera does not watch (three gathers a
  light only if `layers.test(camera.layers)` passes, and unlike `visible` that
  is not something anything else in this file reads). Each frame the twelve are
  pointed at the twelve that actually reach you. **Twelve is measured**:
  sampling every light's own position and the whole walk, the most that are
  ever within 1 % of the brightest at one spot is NINE, under the lighthouse's
  lantern. Verified by rendering the same frame both ways at sixteen light
  clusters — pixel-identical. Programs went 497 → 114, which is the load-time
  bill on Windows cut by four fifths. **And the side effect is worth as much as
  the saving: hiding a lamp is FREE now**, so `farProps` may cull a group with
  lights in it and the hall's lamps need no longer be kept alive in a group
  that is never hidden.
- **A BUILDING MADE OF SIX HUNDRED LITTLE MESHES IS SIX HUNDRED DRAW CALLS,
  AND THE TRIANGLES ARE NOT THE POINT.** The pavilion is 583 objects — every
  astragal, every pane, every rib of the gills — and together they are under
  ten thousand triangles: twenty-two triangles a draw. This file has already
  argued once that the pavilion's six hundred meshes were not its cost, and on
  a Mac that was true. `bakeStatic` is `bakeScatter` with the nesting handled
  (a pavilion is a tree, a scatter is a flat list): merged by material, in the
  root's frame, skipping anything that moves on its own, carries children, is
  instanced or skinned, or is NAMED — a name means somebody holds it. The gate
  is kept out by hand because it swings. Pavilion 563 → 41, drain 122 → 27,
  and the two decorative horseshoe crabs — 86 meshes and 49,000 triangles each
  for a prop the size of a dinner plate — 172 → 18, the beach copy merged from
  a CLONE so the one in your hand and on the examine screen stays whole.
  Merging gives up per-mesh frustum culling, which is the right trade for a
  building and the wrong one for things scattered over a kilometre, so this is
  called on BUILDINGS.
- **AND THE INVISIBLE RAYCAST PROXIES WERE BEING DRAWN.** All 34 `hitProxy`
  spheres are transparent at opacity 0, and every one was a draw call and a
  place in the depth-sorted transparent pass. `Raycaster` tests `layers` and
  never `.visible` (`intersectObject` in three r160 is two lines and there is
  no visibility check in either of them), so a proxy can be `visible = false`
  and stay hoverable. Everything that reads them already excluded them by
  name.
- **AND THIRTY THOUSAND TRIANGLES AN INSTANCE IS A DISTANCE, NOT A BUDGET.**
  The headland's dense grass is twelve instances of Pasha's blade patch —
  368,640 triangles, more than half of everything in the frame at the fence,
  for blades a quarter of a metre high rendered at 0.42 of the screen, where
  every one of them is a fraction of a pixel. It is the body bag's ropes
  again. It lines the last twenty metres of the lane, so it gets thirty
  metres and nothing further.

Measured over the walk after, at fifteen stations from the spawn to the
lighthouse: **draws 1123 → 336 at the spawn and 235 on average, worst 663 at
the fence** (which stays in pieces because it is destructible), **programs
497 → 114, point lights 46 → 12, and the render call 2.69 ms → 1.00 ms.** The
place that gained most is the pavilion, 1100 draws and 4.48 ms → 157 and
0.70. Nothing in the walk changed by more than 0.014 % of the frame.

**AND A THING THAT FOLLOWS YOU IS CULLED BY WHERE IT IS.** Every `farProps`
entry is scenery keyed to the Z it was built at, which is right for a pier
and catastrophic for a creature that chases: run two hundred metres and he
was switched off at his spawn's distance and kept coming, invisible. `live`
reads the object instead.

**A DISTANCE CONSTRAINT HOLDS A SKELETON'S LENGTHS AND NOTHING HOLDS ITS
VOLUME.** Arms folded through the chest, thighs through the belly, and a
corpse settled into a puddle with a man's proportions only on paper — the
owner's "deflated balloons", and half of it was self-inflicted, because
doubling the kick and raising gravity gave a solver that was already only
just converging much more to do. Three things, and they are the difference
between a ragdoll and a bag: every pair among the six trunk joints braced at
FULL stiffness (a box with only its edges is a hinge — the DIAGONALS are what
make it a truss); twelve iterations over three substeps instead of seven over
two, because an unconverged distance constraint IS a stretched limb; and
SELF-COLLISION, every pair of parts that is not joined pushing apart at the
sum of their radii, worked out once per body and pruned of any pair already
inside itself at rest, because a collision that fights the skeleton shakes
the body apart. Measured from the frame of death to rest, every segment now
holds within 1.2 %.

**AND A TELL WANTS A DIRECTION, NOT A MOMENT.** Both arms lifted straight
over the mask was one shape with nothing in it to read but timing, and it
came down the middle so there was nowhere to move. What a man with a crowbar
does when he means it is COIL — bar back over the shoulder like a bat, back
half turned, then through horizontally with the hips leading and the bar
last. It is legible in silhouette from across the room, it has a side you can
move away from, and it crosses the frame instead of arriving at a point. The
head has to counter the coil or he spends the whole tell looking at the wall,
and a man not looking at you is not about to hit you.

**MOTION IS FLUID WHEN IT DOES NOT ALL ARRIVE AT ONCE.** Every joint in an
authored pose ran off one number, so shoulders, elbow, hips and head started
together, crossed together and stopped together — which is the single thing
that makes pose-to-pose animation read as a mannequin being posed. `drag`
shifts the driving time for the arms so the body leads and the hand is last;
`follow` carries a limb past its stop and brings it back, one soft decaying
bounce. It costs nothing but the shift.

**A skinned mesh cannot be `clone()`d.** The clone shares the skeleton and
every copy then walks in lockstep, and SkeletonUtils is not vendored here —
so the .glb is fetched ONCE and `GLTFLoader.parse()` is run per crab off the
same buffer. Four parses, one download.

**AND THE PAVILION'S LAMPS WERE THE LAG.** Five point lights in the room,
and the owner's word for the result was "lagging horribly". Measured, once
warm, the room renders in 4.1 ms and the lamps account for 0.14 of it — so
it was never the drawing, and it was never the six hundred meshes either.
EVERY LIGHT IN A SCENE IS A SHADER DEFINE. Five point lights entering
changes `NUM_POINT_LIGHTS` for every material in the game and three
recompiles all of them: 193 ms in the room, 312 on the beach, and again on
the way back out — at 320 m, in the middle of a walk, which is exactly what
"random" lag is. Warming only moves the bill; it does not cancel it, and it
cannot cover the reverse transition at all.

The answer is the one the rocks and the creatures and the tall one already
use, and that this file says twice about textures: DO IT IN THE MAP, NOT
WITH A LAMP. Every material in the room carries its own emissive off its
own map, hard enough to read under a quarter moon, and the pavilion adds no
lights at all. First draw went from 214 ms and 33 new programs to 60 ms and
7 — its own materials, nothing else's — and a walk straight through the
far-cull line has no frame over 7.9 ms. **Before adding a light to anything
that far-culls, price the recompile, not the render.**

**A DRUM OF WINDOWS DOES NOT WANT A BACK.** Six bays on the cliff side were
papered over from the inside — bullseye paper, big and warm, with the
furniture that wants a wall standing against it — and it was the wrong idea
in a building whose whole argument is a band of glass on a column. The
owner asked for it off, and he was right: a round room with a horizon in
every direction wants everything in it kept BELOW THE SILL, so the glass
runs unbroken over the top of the furniture and the sea is visible from
anywhere you stand. Nothing in there is over 0.75 m now but the lamp, the
palm and what hangs from the ceiling.

**BOXES ON A CURVE INTERPENETRATE.** The sofa was five boxes turned to the
tangent and laid round the arc, and adjacent boxes rotated 22 degrees apart
bury each other's corners — every joint had one unit inside the next and
the shading tore along the seam. That is what "the couch textures are
lagging into each other" was, and it is not a texture problem at all. A
round room takes a curved sofa: arcs of the drum, the same `arcBand` and
`ringArc` the building itself is made of, with the modules read as gaps
between the cushions. **And a sofa is a box with a BACK**: the first
curved one was a plinth with flat plates on it and read as a red shelf.
The back stands half a metre over the seat and there are arms, which is
most of what tells the eye how big a piece of furniture is.

**THE RANDOM LAG WAS THE LIGHT COUNT, AND IT IS MEASURABLE.** Showing the
pavilion for the first time cost 214 ms and compiled 33 new shader
programs; showing it again cost 6. It is not the geometry — three point
lights entering the scene changes `NUM_POINT_LIGHTS` for every material in
the game, and three recompiles all of them. `warmMush()` pays it on an
early frame under the title card, the way the drain and the bunker are
warmed, and the bunker's rule holds: THROUGH THE CANVAS with a four-pixel
scissor, never into a render target, because a target has its own output
colour space and three compiles a different program for every material.
First show: 214 ms became 7.8, with zero new programs. **And the warm chain
runs one per frame, so it never fires in the preview pane** — rAF there
ticks 0 in 600 ms, which is why `warmMush` read `warmed: false` for a long
time and looked broken. Call it off `__bw` to test it.

**A ROOM WITH NO LIGHT IN IT IS NOT A ROOM.** The whole seventies interior
was built and could not be seen: one directional moon outside a band of
glass leaves an interior that renders as a black drum, and no amount of
colour on a sofa survives that. Four cold lamps under the ceiling and one
warm one over the credenza — they are the moon through the missing panes
bouncing off a pale dish, which is what it would actually do. **Three, not
ten**: every light in a scene is a shader define, and a far-culled group
that switches ten of them on as you walk up to it recompiles every material
in the game at the worst moment.

**THE OCTOPUS RING IS THE SKETCHFAB FILE, UNTOUCHED.** Every earlier build
took this model apart: first ONE of its seven chunks as if the split were an
LOD chain (7,165 of 400,540 triangles, a cloud of specks), then
`--decimate 45000`, which welds rather than shreds and is still not the
model — vertex clustering keeps positions and indices, so it threw the
NORMALS away, and with no normals and no uv the metal had to be invented:
Poly Haven's rust on a triplanar projection, with a level nobody could judge
because there had never been a surface to judge it on. The owner's word was
to scrap all of it. So it ships whole — 400,540 triangles across its own
seven meshes, its own per-vertex normals, and its own material. **There was
never anything to project onto**: measured on the source, no images, no
textures, no TEXCOORD and no COLOR_0, one material at metallic 0 roughness
0.6. The rust was a liberty taken to fill a gap the decimation had made.
12.3 MB, at the back of `ASSET_REACH`. **And it is cheap to draw**: with the
whole octopus filling the screen at 25 cm the frame carries 430,496
triangles against 29,956 and the render call goes 0.69 ms to 0.95 — a
quarter of a millisecond, in seven draws. Triangles were never this game's
problem; draw calls and shader programs were.

**AND "THE RIGHT TEXTURE, LIKE THE SKETCHFAB MODEL" WAS THE MATERIAL.**
Checked twice, in two copies of the download (the zip in ~/Downloads and the
`octopus_ring.glb` on the Desktop): no images, no textures, no TEXCOORD, no
COLOR_0, one material at metallic 0 and roughness 0.6, and the base colour
left at white. So the viewer is showing a plain white PBR material on a scan
of a pale resin print, and matching it means matching THAT — near-white, not
the 0x6f6a63 under an orange lift the previous pass graded it to, which came
out as tan batter. The Poly Haven rust beside it in that folder is what an
earlier build reached for when the decimation left the model with no uv; it
was never part of the asset.

**AND A WARM IS ONLY MOVED IF IT IS SPREAD — the bunker's lesson, unlearnt
twice.** `warmView` has taken a `[k, n]` SLICE since the bunker's 2329 ms
frame, and two rooms built after it never used one: the undercroft's first
view was **397 ms in a single frame** (a church, a cave and a hundred and
forty metres of bore uploaded together) and the drain's inner view 117. Six
slices and eight. Measured: the worst frame of the whole boot went 412 → 161
ms. What is left is `cave.glb` at 465 ms, which is the undercroft module's
own build — the skin fit, the carve and the ray walk — and is not a warm.

**AND THE OCEAN'S GRADED GRID WAS BUILT, MEASURED AND REVERTED.** It is
115,200 triangles, a quarter of the frame, at one uniform 9.2 m facet whether
it is under your boots or eleven hundred metres out; and the plane snaps onto
the player in 8 m steps, so warping the rows toward the middle gives finer
water close up out of a third of the vertices. It rendered identically on the
clock and it cost the HORIZON: the sea's far edge stands against the sky as a
line whatever the fog does, the rim rows are what draw it, and at 2 m facets
in the middle the rim goes to 47 m and that line becomes a staircase you can
count. The number that settles it was measured first and ignored anyway —
hiding EVERY mesh over 8,000 triangles in the frame is worth 0.35 ms of 1.23.
**TRIANGLES WERE NEVER THIS GAME'S PROBLEM. Draw calls and shader programs
were**, and a saving that does not show on the clock is not worth a pixel of
the sea.

Measured over sixteen stations, spawn to fence: **draw calls 310 → 188 on
average and 489 → 330 at the worst, the render call 1.13 → 0.82 ms, and the
worst frame of the boot 412 → 161 ms.** The way to find any of this again is
the one used here: freeze rAF, put the camera at a station, `step` it a few
frames so the far-cull runs, then hide each scene child in turn and read the
draw count back.

**AND THE GRIP GOES IN THE PALM, NOT AT THE WRIST.** The pin offset is the
artist's own, taken from a frame of the shipped `Swing` where the
COPY_TRANSFORMS is baked in — and it puts the Katana bone's head on
`DEF-hand.R`'s head, which is the WRIST JOINT. A fist closes five to eight
centimetres further along, so once the fingers finally curled shut the tsuka
was landing behind the palm and the hand closed BESIDE it. The palm is measured
rather than nudged — the midpoint of the wrist and the middle finger's first
knuckle — and the bone head goes there; the ROTATION is untouched, because that
is the angle the artist held it at and it reads. 0.057 units, and the fist
closes round the handle.

**AND A THING THAT BREAKS WHEN YOU TOUCH IT MUST NOT ALSO BE A WALL.** The
coat stand has said so since it went in; the tavern's tables and chairs were
in the wall index anyway. `bwGhost` on a mesh means drawn and never walked
into, and `buildKeepWalls` skips it. The tables' tops come out of the packed
grid at build as well — because the storey repair reads a table top as a
ROOF over the flags and deletes THOSE, so when the table broke the cell it
stood in had no floor at all and the walk called it a wall. Measured across
the table at (-17, 3.15) after breaking it: nine cells of open flagstones
reading `null`. That is the whole of "I still run into their colliders after
breaking". Now the flags read 7.55 straight across, before and after, with
no wall either way, and the hall's own arena grew from 1,272 walkable cells
to 1,465.

**AND NOTHING YOU CAN WALK THROUGH MAY HAVE A CEILING.** Taking the tables
out of the wall index and out of the grid's floors was only two thirds of
it: the packer also wrote a table's UNDERSIDE as the ROOF over the flags it
stands on, and the walk ducks the camera under whatever roof a cell carries.
Measured across the table at (-0.37, 6.01) — floor 7.55 the whole way,
correctly, and roof **8.51**, which is 0.99 m over the flags. So walking at
a table put the eye at knee height and wedged you there, which is the whole
of "the tables made me crouch and get stuck". `clearTavGhostRoofs` runs
AFTER the storey repair, because the repair hands a rebuilt cell whatever
roof its neighbours have and half of those are under the table.

**AND THE BARREL PILE AND THE FLAT CRATES ARE OUT, FOR GOOD.** The owner's
word, on a pile of barrels lying in rows and a low chamfered crate: remove both
and any replicas of them in the tavern. There is one barrel pile in the file —
it had been lifted out and moved to the flags to clear the climb, and cloned
once more as the first rung of it — and three of the crate. All of them go,
TRIANGLES AND STOREYS BOTH, because a thing that is not drawn and is still in
the walk grid is an invisible wall: measured at all five spots afterwards, the
walk answers the flags. They are found by SHAPE, since this file has no names,
and the triangles are dropped out of the source index the way a table's are.
The climb to the gallery starts on the file's own stool again.

**LONGER ARMS, A TRUNK CARRIED HIGH, AND HE GETS UP ON HIS HIND LEGS.** The
owner's three, in one message: front arms longer with the upper back and
neck up, "more human-like but still crawling"; a few standing attacks where
he rears and swings; and taller while crawling. What each cost:

- **A BONE SCALED CARRIES ITS SUBTREE, and a clip that carries no scale track
  lets it stand.** `bones: { 'DEF-upper_armL/R': 1.28 }` on the kind — the
  mutants' own trick — and every clip he plays is a retarget or an authored
  quaternion set, so nothing stamps a 1.0 back over it.
- **THE POSTURE IS COMPOSED, NOT RE-AUTHORED.** Every clip he fights with is
  built on the crawl's first frame, so raising the trunk is one offset in
  one place: `kind.posture` (waist, chest reared; the arms turned back down
  by nearly the same so the hands stay planted on their longer reach) goes
  through the life layer on the same gate as the face lift — every clip but
  the kneel, and not a swing marked `stand`. The numbers were GRID-SEARCHED
  in the pane: six crawl frames, the lowest hand held to 0.05 m in the sand,
  the highest shoulder preferred — 108 combinations, and the answer was the
  most reared trunk with the arms brought most under it (waist -0.40, chest
  -0.50, arms 0.70; shoulders 1.47 m over hips at 1.0). At the first guess
  (-0.20 / -0.30 / 0.50) the hands were 0.25 m under the sand.
- **AND THE FACE LIFT CAME DOWN WITH IT.** 0.62 rad on a level trunk was a
  face on you; on a reared one it was a face on the sky. 0.25.
- **THE STAND IS THE CRAWL'S FRAME STOOD UP** (`CRAWL_STAND`): hips lifted
  0.55, trunk 1.25 rad back, the legs grid-searched so the feet land under
  the hips — the right to 0.01 m, the left no nearer than 0.19, because the
  crawl folds it about an axis these keys do not turn — the head brought back
  down. Crown at 3.03 m, hands at 3.8 thrown up. `zRear` rises INTO the tell
  (the rise is the wind-up, the hang at the top is what you read) and slams
  both arms down; `zStandSwipe` rises with one arm cocked high and takes it
  across at chest height — MEASURED, because the first version crossed at
  2.7 m, over your head, and the fix was the arm's absolute angle at the
  contact key (-0.35 -> +0.55: on a trunk reared 1.25 rad an arm at zero
  already points up). Both take two of your four and both are slow enough to
  step. `stand` on the table entry is what keeps the posture off them.
- **AND `right` HAS TO EXIST BEFORE IT IS USED.** The posture block was first
  pasted above the line that derives the body's right axis and took the page
  down with a TDZ error on the first frame the life layer ran. Read the
  function's own order before inserting into it.
Measured after, pinned at five and a half metres over a minute: **26 swings
and 45 damage a minute** (slower and heavier than the crawl-only fight — the
standing blows are long and two of them take two of your four), every swing in
the draw used, contact medians 0.35–0.98 m with the bite back to 0.89 from
1.82 once `flat` dropped the posture for it, zero yaw spikes. A frozen frame of
the rear: fully upright over the lens, both claws coming down, jaws open.

**AND THEN THE WHOLE GAME WAS PROFILED AGAIN, ROOM BY ROOM.** The owner's
word: a lot has been added, make it run smooth, only improve. The method is
the one this file already carries — put the camera at a station, let the
far-cull run, then hide each top-level scene child in turn and read
`renderer.info.render.calls` back — and the instrument that keeps it honest
is the PIXEL DIFF: render the frame twice, once with the cull and once with
everything it hid put back, and count the pixels that differ. Every cut
below measures **0.00 % of the frame**.

- **FIVE HUNDRED AND NINETY-ONE MESHES WERE DRAWN INSIDE A SEALED ROOM FORTY
  METRES UNDER THE SAND.** The hatch's home is hidden while you are not in
  it and has been since it went in — but everything it was FURNISHED with
  was added to the scene beside it rather than under it: the props, the
  bottles, the desk, the camera, the case, the Dealer. Measured standing on
  the beach at z = -180: twenty-six top-level groups, every one of them
  visible, a third of the frame's draw calls. `bunkerTenantry` is the hall's
  own hide inverted, and who lives in the room is a question about WHERE A
  THING IS — the room's own box, asked when you leave — so nothing has to be
  registered at the twenty places these are made. Measured: **-149 draw
  calls at z = -240, and a pixel diff of zero standing on the hatch looking
  straight down at it.**
- **AND THE BEACH WAS DRAWN FROM INSIDE IT.** The same rule the other way,
  which every room three thousand metres out has had since the saucer went
  in and the one forty metres down never got, because the hall's test is a
  DISTANCE and this room is close. Measured on the control room's floor:
  **272 draw calls and 287k triangles became 128 and 67k.**
- **A PACKED SCAN IS ALL NAMES, SO `bakeStatic` HAD NEVER LOOKED AT ONE.**
  `Object_413` is not somebody holding a mesh, it is the exporter counting.
  The catacombs are 747 meshes in a handful of materials: measured standing
  in the crypt, **257 draw calls of which the room was 243** — the most
  expensive thing in the game. Merged by material in world space (so the
  grime shader, the wall index and every floor probe see the same
  triangles): **27**. The walk is unchanged — flooded from the landing it
  reaches 16,881 cells and comes within 0.78 m of the barred door.
- **AND THE TAVERN HALL WAS TWO HUNDRED AND TWENTY OF THEM.** 221 meshes,
  nineteen materials, twenty thousand triangles — ninety triangles a draw.
  It is the DEFAULT bake, so the eighteen meshes the module holds by name
  and the sixty-three `bwGhost` tables and chairs are left exactly where
  they are, and it runs LAST, after the tables have been lifted out of the
  mesh, the chairs built, the crates copied and the door cut. **354 → 216**,
  and the hall still floods to its own walls.
- **AND A UNIT BIGGER THAN THE SKYLINE WAS EXEMPTED WHEN IT SHOULD HAVE BEEN
  SPLIT.** `cullBeyondFog` measures a unit's reach from its own ORIGIN, and
  for a catch-all group parked at (0, 0, 0) that is the distance to the far
  side of the beach: measured, a group of fifty-one meshes whose children run
  from z = -35 to z = -640 reported a reach of 652 and was therefore never
  culled, anywhere, for the whole walk. A group is not a landform because its
  contents are spread out — it is asked about its CHILDREN instead, and only
  a single drawn mesh genuinely bigger than `SKYLINE_R` keeps the exemption.
  Measured as an A/B in one page, the same frame with the cull and with
  everything it hid restored:

| z | with | without | saved |
|---|---|---|---|
| 0 | 83 | 102 | 19 |
| -180 | 264 | 321 | 57 |
| -240 | 269 | 404 | 135 |
| -420 | 148 | 359 | 211 |
| -700 | 98 | 393 | 295 |

  and 100–290k triangles with it. Thirteen stations, forward and backward,
  pixel diff **0.000–0.003 %**.

**AND WHAT WAS MEASURED AND LEFT ALONE IS WORTH WRITING DOWN TOO.** The
undercroft draws eleven calls from anywhere inside it and the sea keep
twenty-four: both were merged by their packer and there is nothing there to
win. The wreck is ninety meshes and twenty-four materials, and the biggest
mergeable run of twenty-two sits under a `noBake` group somebody set on
purpose — 93 draw calls is what the game's biggest set piece costs inside
the fog's own 170 m, and that is the design. And the walk is not CPU-bound
at all: `update()` is **0.41 ms** a frame and the render call 0.64–1.10 ms,
measured at four stations. What these cuts buy is the Windows frame, where
a draw call is a validated D3D11 call — which is the whole reason this file
counts draws and not triangles.

**THE BAKE THAT SAVED 230 DRAW CALLS TOOK EVERY WALL OUT OF TWO ROOMS, AND
THE PIXEL DIFF COULD NOT SEE IT.** `bakeStatic` takes every geometry to
non-indexed before it merges, and `buildKeepWalls` skipped any mesh with no
`index` — so the round that baked the catacombs and the tavern hall for
their draw calls left both with `S.walls.steep.length === 0`: `keepHitsWall`
never hit, `keepWallNear` answered null, the hunter's segment revert never
fired and his wall pushes pushed nothing, and the graph's 0.40 m clearance
threw nothing away. That is most of "make the creature clip through walls
less" — the walls were not there to clip. A triangle is three positions
whether or not an index names them; the index reads both now (92,777 faces
in the catacombs). **A pixel diff approves a picture; a walk approves a
room. Bake nothing without flooding the walk after it.**

**THE WAY OUT IS LIT THROUGH THE BARS.** The door has a barred window and
the glow, the lamp and the shaft all hung above the LINTEL. Where the
window is was measured by raycasting the leaf from inside on a 10 cm grid:
the gaps between the bars run 1.7–2.2 m over the sill and from a hand left
of the door's centre to half a metre right of it. A bright unlit plate a
hand BEHIND the leaf draws the bars black against the light (drawn only
where the leaf is not, which the depth buffer does for free), a glow sits
in the opening, the lamp just inside it, and the shaft is a trapezoid from
the opening down to a pool on the flags. **A gradient down a shaft alone
is a paper cut-out** — it needs to die across as well as down, and an
edge-on quad for the side view drew as a hard line down the middle.

**THE FOG CULL'S STAMP SURVIVED THE WARM, AND THAT PUT THE HALL'S CAST IN
THE MIDDLE OF THE ROOM.** "The ufo enemies are seen in the middle upon being
abducted" — the three guards and the beast, standing at their build spot at
the centre of the hall before any wave had been summoned. Traced with a
setter on `visible`: every one of them was switched on by `cullBeyondFog`,
whose restore branch reads `bwCulled` — "I hid this, so I may show it". The
stamp was put there by the WARM: `warmView` and `warmCompile` switch the
groups they are warming on, `warmAtZ` then runs `updateFarProps` for the
pass, and from the beach a creature parked three thousand metres away is
beyond the fog — so the cull hid it and stamped it, the warm restored
`visible = false`, and the stamp stayed. Arrive in the hall, the unit is in
range, the cull "restores" it. `snapCullStamp` / `restoreCullStamp` carry
`bwCulled` through both warms beside the visibility. **Anything a warm
toggles, it has to put back in FULL — the cull's own bookkeeping included.**
Measured after: the abduction lands with all nine hidden and no stamps; the
summon still reveals the three across the room.

**THE SLOPES SHOOK BECAUSE THE GRID IS TREADS.** "A slight lag and camera
shake walking up slanted corridors in the catacombs": the walk grid is a
plan of 0.2 m cells each carrying ONE floor height, so a slanted corridor is
a staircase of twenty-centimetre treads however smooth the stone drawn over
it, and the camera followed the treads — snapped up a riser every fifth of a
metre going up, dropped one under gravity coming down. Measured on a
hands-off walk from the landing to the door: 87 ticks with the camera moving
more than 4.5 cm in a tick and 19 over 9 cm, worst 24 cm. `catFloorSmooth`
blends the cell under the player toward its neighbours by where inside the
cell the player stands — a linear ramp through the cell centres — and only
toward a neighbour whose floor is within a step, so a real ledge stays a
ledge; the roof rides the same blend, or the duck under it stair-steps up a
ramp. It is the floor the CAMERA follows; every legality test still reads
the raw cell. After: 0 ticks over 9 cm, worst 8 cm, and the rate itself
changes by more than 3 cm on 8 ticks in 3000.

**A ROOF UNDER YOUR OWN FEET IS NOT A ROOF, AND IT WAS THROWING YOU OFF THE
CARPETS.** "When I walk on top of the curtains to jump across them, when I get
near the edge I lag off" is one line at the bottom of `update()`. Every
storeyed room ducks the camera under a low ceiling, and every one of them asks
for that ceiling at `groundY` — the floor you are STANDING on, or the one you
are FALLING TO. The frame the body leaves the catwalk, `groundY` stops being
the carpet and becomes the hall floor four and a half metres down, whose roof
is the carpet you were just standing on; the duck then reads that as a low
ceiling and slams the camera **2.08 m down through it in a single frame**
(measured: feet 4.446 → 2.37 between two ticks, with `vy` nowhere near it).
That is the "lag off" — and it also ate every jump ACROSS the 2.4 m gap,
because the duck fires in the air as well: traced, the arc was cut dead the
instant the body passed the carpet's end. A roof has to be over your head to
be one, so all four rooms now ask it of the FEET with a body's slack
(`duckOver`), never of the floor. Measured after: the gait clears the carpet's
end and the arc runs on over the gap.

**FIVE MORE OF THEM, PAST THE DOOR, AND NOT ONE NEW ASSET.** One mesh, one
skeleton, one download, and five silhouettes you can tell apart across a dark
beach: `bones` scales named bones on each parsed copy BEFORE it is measured,
so the game still stands each one on its feet at the right height. The hulk
(three metres, arms and chest a third again, a head three quarters the size),
the spindle (shins and forearms half again as long on a body that is barely
there), the runt (half your height, wider than it is tall, a head a third too
big), the crooked one (the left arm half again as long as the right, so the
side you circle to decides how far its swing reaches) and the bloated one
(a skull twice the size with every flap of it thrown wide). `solo` keeps them
out of the horde's take — that is a cutscene about three creatures nine
hundred metres up the beach — and `wakeAt` is what they get instead, because
nothing on this beach ever woke on its own. Measured: they wake a few at a
time as you come down the walk, and they swing at exactly the rate the
shipped pack does under the same harness.

**AND NOTICEABLE IS A DIFFERENT NUMBER UNDERGROUND.** The stock takeable
shine is tuned for a beach under a quarter moon and this stone reads at
0.03: twice the sprite, a stronger lift, and its own small cold lamp on the
flags, which costs nothing because since the Windows pass every point light
in this game is virtual and only the twelve nearest are ever in a shader.
**And no `through` ghost down there** — it is what finds a thing behind a
pier, and in a corridor there is nothing in front of it, so what it draws
against a wall a metre away is a soft grey RECTANGLE.

**AND THE THING THAT MAKES A PROP EXPENSIVE IS HOW MANY MESHES IT IS, NOT
HOW BIG IT IS.** Profiled the way this file always does it — put the camera
at a station, let the far-cull run, then hide each scene child in turn and
read the draw count back — and the three worst offenders on the walk were
all hand props built out of little boxes, every one of which is taken apart
by NOBODY:

- **A CRATE IS TWENTY-FIVE SLATS AND TWENTY-FIVE DRAW CALLS.** Sixteen
  boards, four lid planks, four battens and a strap, on a thing the size of
  a footstool — and `breakCrate` removes the GROUP and throws eighteen fresh
  splinters, so not one of those meshes is ever moved, hidden or thrown on
  its own. Merged by material it is two.
- **A MOUND IS SIXTEEN LUMPS.** Two domes and fourteen clods, and
  `revealMoundNear` removes the whole group. Three. Measured mid-walk, three
  mounds in view at once for forty-eight draws.
- **A BOTTLE OF WATER IS TWENTY-SIX MESHES.** Five. `bakeStatic` keeps
  anything NAMED, which is exactly the `water` mesh `setFill` drives and the
  hit proxy the crosshair reads, and the copy in your hand is its own
  `makeWaterBottle()` and is untouched.

The bake has to come BEFORE `addItemShine`, which lifts every material it
finds. Measured over ten stations from the spawn to the fence line: **draw
calls 192 on average and 303 at the worst became 143 and 250**, programs
116, `update()` 0.53 ms and the render call 1.19 ms at the wreck. Nothing
about any of the three changed on screen — the crate is still slatted, the
mound is still clods.

**THE RENDER TARGET'S ALPHA IS THE SILHOUETTE, AND IT IS EXACT.** The target
is cleared to alpha 0, so the pixels that came back with any alpha in them
ARE the object. `measure()` walks the buffer for the bbox, the second moments
and the elongation; the fit then corrects the scale and the offset from that.
It runs TWICE, because the lens is a perspective one — scaling about the
object's own origin and translating changes its foreshortening, so the
correction is a linear guess at a mildly non-linear thing and one pass leaves
a few per cent behind (worst 0.043 of the tile, and 0.006 after the second).
Measured over the fifteen named items: **worst miss 0.111 of the tile → 0.006
on both axes, and the fill 0.324-0.656 → 0.777-0.801.** The tile's own lift
and shadow follow the silhouette too — a pool of shadow at a fixed point is a
shadow the object is standing beside.

**AND `bw.lag()` IS A TOP-N LIST, NOT A LOG.** Half an hour went on "only
three of forty-three GLBs have parsed" — it keeps the WORST spans and nothing
else, so an absence from it means fast, not missing. And **`startCaveIn` in
dev mode sets `caveDone` on its first call whether or not the room is ready**,
so a harness that teleports into the band before `catReady` burns the trigger
and nothing ever puts you in the catacombs; call `placeInCatacombs()` yourself
once `catWalk` is up.

**AND A HEAP OF RUBBLE IS ONE DRAW CALL PER MATERIAL, NOT ONE PER LUMP.** The
front door's spill went in as thirty-five separate meshes and the apse's would
have been forty-eight more — eighty-three draws, in a room whose whole church
is a hundred and forty, for stones the size of a fist. They are all the same
icosahedron under the same material with a matrix each, which is what an
`InstancedMesh` is for. **83 meshes -> 3 draws.**

**AND THE PAVILION'S WARM WAS 1313 ms IN ONE FRAME.** `warmView` has taken a
`[k, n]` SLICE since the bunker's 2329 ms; the drain takes sixteen, the hall
six, the saucer four, the lighthouse's stair six — and the pavilion, which is
five hundred and eighty-three objects, took NONE. Six hundred meshes compiled,
decoded and uploaded on the single frame it was first drawn. Measured at boot
it was the worst block left in the whole load and three times the next thing.
Twelve slices a view. **1315 ms -> the pavilion is off the list entirely, and
the worst frame in the boot is 176 ms.** The undercroft's own six slices then
became the worst named block at 169 ms — *a slice is only as good as the frame
it leaves behind* — so it takes sixteen.

Measured over the walk after all of it, at five stations from the spawn to the
cave mouth: **draw calls 107-235, the render call 0.69-0.94 ms, `update()`
0.40-0.42 ms**, and the worst named block anywhere in the boot is `cave.glb`
at 209 ms, which is the undercroft module's own build — down from 465 ms,
because the exit is now a tenth of the model it was. The heaviest VIEW in the
game is the nave looking at the apse: 196 draws, 640k triangles, 1.69 ms.

**THE LAG LOADING FROM A CHECKPOINT WAS THE BOOT, WITH NOTHING OVER IT.** The
warm chain is about two seconds of compiling and uploading spread a step to a
frame, and on a normal start every bit of it happens behind the title card,
which is the whole argument for having one. A checkpoint load deliberately
skips that card — "a checkpoint does not ask" — so the same work lands on a
player who is standing on the beach looking at it. Measured at the pavilion:
a **681 ms frame two seconds in** (the lighthouse stair's first upload
slice), 196 ms of the undercroft's own build, and a dozen more over 50.

`bootHold` holds the black until the chain has drained: a load screen, at the
one moment a player expects one, rather than a hitch a second after they have
their hands. Measured after: everything over 130 ms is inside the hold and
the worst frame once the black lifts is 99 ms. Two things it needed:

- **THE DEADLINE IS THE WALL CLOCK, NOT ACCUMULATED FRAME TIME.** The chain
  drains a step a FRAME, so a tab that is not being drawn drains it at one
  step a second — and a cap counted in `dt` then waits eighty real seconds
  for its four. Measured in the pane: the black never lifted. A load screen's
  cap is four seconds of somebody's life.
- **AND IT IS CAPPED AT ALL BECAUSE A LATE DOWNLOAD REFILLS THE CHAIN.** The
  undercroft's warm arrives at thirteen seconds; the hold must never wait for
  one.

**AND A SLICE IS NOT A CURE FOR A COMPILE.** The stair's first slice is
499 ms and SIX NEW PROGRAMS — measured by counting `renderer.info.programs`
across each warm step — and slicing it four times finer changed that number
by nothing at all, because whichever slice first reaches a material pays for
it whole. `compileAsync` is meant to be the answer and it is fired and
forgotten, so the chain ran its first upload slice on the very next frame
while the driver was still linking; `warmHoldFor` now holds the chain on that
promise. Six programs at eighty-odd milliseconds each is what is left, and it
is behind a card either way. **Count the programs before slicing further: a
slice is only as good as the frame it leaves behind, and it can only ever
divide the UPLOADS.**

**THE FOG CULL NEVER RAN UNDER THE TITLE CARD, AND THE FIRST SECONDS OF EVERY
GAME COST TWO AND A HALF TIMES WHAT THEY SHOULD.** `cullBeyondFog` measures a
unit's reach with `setFromObject`, which walks every geometry in the subtree,
so it is budgeted to six a frame — and with about six hundred units that is a
hundred frames before the beach is culled at all. Worse, `updateFarProps` sits
deep inside `update`, PAST its own early return, so before `introDone` it
never ran once. Measured from the frame the game hands over: **683 draw calls,
settling to 271 only by frame 120.** And the budget is counted in FRAMES, so
the slower the machine the longer the wait — the game is heaviest exactly where
it is least able to afford it, which is exactly backwards.

The title card shows the LIVE beach, so `animateFrame` runs the cull behind it
now with a budget of 64, and the backlog drains in about a dozen frames long
before anybody presses a key. Measured after: **271 draw calls on frame zero**,
already settled. And a radius taken before a model landed is TOO SMALL, which
over-culls — so `cullReach` records the child count it measured at and
`cullBeyondFog` throws the measurement away if the subtree has grown since,
which also un-sticks a group that measured EMPTY and cached -1 meaning "never
cull this" for the rest of the game. Verified by restoring every culled object
at twelve stations and diffing the frame: **at most ONE pixel anywhere.**

Measured over the walk, before and after everything above: draw calls **151 →
140 on average and 298 → 266 at worst**, the render call **0.99 → 1.00 ms**,
`update()` 0.46 ms, and 0.07 % of pixels blown anywhere on the beach.

**THE PACK'S SWIM-IN HITCHED BECAUSE EVERY CRAB UPLOADED ITS OWN COPY OF THE
SAME FOUR TEXTURES.** A skinned mesh cannot be cloned, so each crab is its own
`GLTFLoader.parse` of `crab.glb`, and each parse makes its own Texture objects
from the same images — which the GPU took as four fresh uploads on the first
frame that crab was drawn. Measured on the take: 171, 139 and 139 ms render
frames, each exactly one crab surfacing (`renderer.info.memory.textures` +4,
no new programs). `dressCrab` keeps the first crab's maps per material name,
uploads them at once with `renderer.initTexture` (on the boot parse chain,
behind the title), and gives every later crab the same objects — the tint is
the material's colour, not its map. Worst render frame through the whole take
after: 2.2 ms. The way to find this class of hitch: hook `onBeforeRender` on
every mesh, render the take, and name whatever draws for the first time on
the slow frame.

**THE OPENING MUSIC IS A DECODED BUFFER**, fetched at module load and decoded when the audio starts (`musicBuffer`): the `<audio>` element underran while forty downloads and the warm chain fought it. **A checkpoint calms whatever is chasing you** (`calmChasers`, and `chaseGraceUntil`: 25 s after a save or a load nothing wakes on distance beyond 5 m). **A ragdoll's travel is capped** at `RAG_TRAVEL` (11 m) from where it died, and the tip-over nudge stops at 3.4 s (it used to push a propped body across the beach for fourteen). **The held glowstick is 4.6** and its casing dimmer; **the catacombs torches** breathe a few per cent and gutter once a minute or so, not every few seconds. **The view models' programs are compiled at boot** (`warmStep('view models')`): taking the glowstick compiled four on the frame it came into your hand. **A worn ring in the pack is a selection** (`packRingSel`): its details on the right, and Take off is a button there.

**NO TEXTURE WAITS FOR ITS FIRST DRAW.** The lag past Bradly was the dock
house coming into range — 72 textures uploaded on the one frame it was first
drawn (40 ms) — and the one before the tall man the same thing (59 ms). A
far-culled landmark is never drawn early, so `updateTexUpload` walks the scene
every 1.8 s for any texture not yet on the card and puts it there with
`renderer.initTexture`, three a frame, skipping anything already uploaded.
**And the rooms past the stones parse at BOOT** (`bootRoomsAsked`): the dojo
used to be asked for within 45 m of the portal and its build (79 ms) landed
mid-walk. Measured over the whole walk from the spawn to the portal, 1667
frames: 2 over 16.7 ms, both at cutscene triggers (was repeated 40–60 ms
spikes). Profile a walk with an ASYNC loop — a MessageChannel tick between
frames, so the parse chain can land — and time each `b.frame(1)`; a
synchronous loop never lets a download finish and finds nothing.

**SHE HAS NO NAME ON HER, THE SET IN HER IS A REAL SET, AND `bakeStatic` HAD
EATEN THE DOOR.** Four things the owner asked for on the wreck, and the one
that matters most is the one he did not ask for.

**THE TEXTURE UPLOADER HAS A MILLISECOND BUDGET, NOT A COUNT.** Three a frame
was three 2048 maps now and then: 5-14 ms a frame for half a second after
arriving in the tavern. One always goes; more only under 1.5 ms.

**BEGIN WAITS FOR THE BOOT.** It reads "Loading n%" until the download queue,
the parses and the warm steps are all empty for a second (or 30 s): a player
who presses it early used to walk into the last of the compiles. The total is
everything ever queued, not the biggest queue — a room's warm is only queued
once its parse lands, and against its own peak the bar went 99 % then 12 %.

**AND IT WAITS FOR THE FIRST STRETCH, NOT THE WHOLE GAME.** Waiting for
everything was 7.6 s on a warm local cache and most of the 282 MB on a real
connection. Only what is within `BOOT_NEAR` (100 m) of the spawn counts now
— 28 MB — and the rest downloads, parses and warms while you walk to it,
nearest first (`warmRunStep` picks the lowest reach). A job's reach is its
`ASSET_REACH`; a warm step's is `WARM_REACH` by the first word of its name,
because most rooms queue their warm OUTSIDE the parse callback, where the
parse's own reach (`bwCurReach`) cannot reach it — measured, the undercroft's
161 steps, the bunker's and the lighthouse stair's all counted as "near"
until they were named. Ready at about 6 s locally; what is left is the hall
and the saucer, which are the take behind the spawn and so are near.

**PERFORMANCE PASS.** Measured by instrumenting every call in `animateFrame`
and `update` in a throwaway copy of main.js (`prof.html` importing
`prof_main.js` with each `updateX(...)` wrapped in a timer), then GPU with
`EXT_disjoint_timer_query_webgl2` — take the MIN over twenty renders, because
the pane shares the GPU with the compositor and a median swings ±1 ms.
- the castle break was a 15 ms frame: it walked the scan's triangles into
  cells and built a fresh lump per cell on the hit. The cells are worked out
  once at load (`castleCells`) and the pieces are eight shared lumps
  (`castleLump`, `geometry.userData.shared` so a gib does not dispose them).
- every sleeping creature ticked its mixer every frame wherever it was —
  0.5 ms once the rooms had loaded. An unwoken one more than 250 m off is
  skipped (nothing wakes from past ~75 m and no room is 100 m across).
- `cullBeyondFog` read `getWorldPosition` (a parent-chain refresh) on 600
  units a frame; it reads last frame's `matrixWorld` now. 0.2 → 0.05 ms.
- THE CATACOMBS' STONE ASKED ALL 107 TORCHES PER PIXEL. `buildCatTorchGrid`
  cuts the room into 4 m cells once, each listing the torches whose reach
  touches it (a float texture, `texelFetch`); a pixel loops over its own
  cell's list — 4.5 on average, 39 at worst, cap 48 (`CAT_CELL_K`). Exact.
  A per-camera "nearest 24" was tried first and dropped: 47 torches
  typically qualify, so any cap there takes real light away.
Non-render CPU on the beach went from ~0.55 ms a frame to ~0.15, and a walk
from the spawn to -740 has no frame over 10 ms.

**"IT ALWAYS LAGS AROUND HERE" (THE CRATE BY BRADLY) WAS DRAW CALLS AND
SAFARI.** Measured in Chrome the spot was fine (CPU 3 ms, GPU 2 ms), so the
lag is what Safari pays that Chrome does not. Three things:
- **THE WRECK WAS 112 DRAWS FROM 115 M AWAY.** What the merge cannot take is
  everything somebody holds, and most of it is bolts, spokes and fittings under
  half a metre. `collectDetail` (run with the wreck merge) takes every UNNAMED
  mesh under 0.6 m and 400 triangles and `updateDetail` draws it only inside
  70 x its radius + 10 m of the camera. Measured at the crate: 279 → 135 draws.
- **A BROKEN CRATE WAS NINETY-THREE MESHES FOR FORTY-FIVE SECONDS.** A settled
  gib that cannot move again (not meat, not a bone, dry or in a room) is folded
  into THE RUBBLE (`sleepGib` / `updateRubble`): one merged mesh per material
  per 48 m patch, rebuilt at most four times a second, as a NEW mesh each time
  because the fog cull caches a unit's reach by the object. After a crate:
  285 → 151.
- **SAFARI DECODES AN IMAGE ON THE FRAME IT IS UPLOADED.** Its GLTFLoader path
  hands three an `HTMLImageElement` (no ImageBitmap), so every one of the four
  hundred textures `updateTexUpload` puts on the card was a main-thread JPEG
  decode, one a frame, for the first minute of the walk — which is exactly the
  stretch from the spawn to Bradly. It calls `img.decode()` first and uploads
  when that resolves.

**THE INTRO IS NEVER LAGGED BY THE BOOT (this reverses "BEGIN NO LONGER
WAITS").** Thirty seconds of song was meant to hide the boot, and instead
the boot showed through it: parses of 100-400 ms, the mound relics' warm,
the cave's build and four hundred texture uploads all landed on the first
seconds of the waves. So:
- **START GAME waits for ALL of it** (`updateStartGate`, `startLeft`): every
  download, parse, warm step and texture upload queued, idle for a second,
  capped at forty seconds. (SUPERSEDED: there is no "Loading n%" — the button
  is hidden until ready and a hairline shows the load; see the end of this file.) It read "Loading n%" (`.start.loading`) until
  then, and `beginGame` refuses a real start before it. Measured: ready at
  about 8 s after load.
- **and while the intro plays, anything left is HELD** (`introQuiet`, on from
  the press to `finish`): the parse chain waits in `bwTurn`, the warm chain
  and the texture uploads are skipped, and the world — which nothing can see
  behind the intro — is not drawn, which leaves the GPU to the video. What
  was held runs in the black at the end, which the reveal already waits on.
Measured through the whole intro and the reveal: worst frame 19.6 ms, no
dropped video frames, and every long block in the log is before the press.
A harness that starts the real intro has to wait for the button too.

**A FIRE IS NOT A SHAPE (the tribe's bonfire).** One teardrop sprite on five
sticks over a black disc is clip-art. `buildTribeFire` is now what a fire is
made of: flames that are NOISE (`fireSheetMaterial` — fbm scrolled up through a
body wide at the base and torn into tongues that break off, a temperature ramp
from dark red to a near-white heart, three sheets at different depths turning
about the vertical to face you), logs with bark (`makeBarkTexture`) that are
charred where the fire is and glow in thin VEINS (`emberWood`: ridged noise in
the fire's own frame, strongest low and inside), a bed of crusted coals (one
InstancedMesh), a soft ashy scorch (`makeScorchTexture`) instead of a disc, thin
smoke lit warm from under and leaning with `airGust`, and sparks that zig-zag
up. `FIRE_NOISE_GLSL` is shared. Noise inputs are taken RELATIVE to the fire
(`fd`), never world metres: `sin` of a number in the tens of thousands is noise
of a different kind on a GPU. It is built and its programs compiled behind the
boot warm chain (`warmStep('catacombs fire')`), so walking up to it compiles
nothing.

**THE LOAD WAS COUNTED TWICE, SO IT IS NOT COUNTED ON SCREEN.** "Loading n%"
was `1 - left / total` with `total` growing as the texture uploads and room
warms join the queue, so it ran to the nineties, fell back to forty and ran up
again. The START button is invisible (`.start.loading`, opacity 0) until the
game is ready, and `#bootbar` — one hairline along the foot of the black —
shows the load, eased and forward-only, and fades when it is done. And the
load itself is faster: before `introStarted` nobody is playing, so the warm
chain runs flat out (26 ms of steps a frame), the uploader takes 14 ms a frame
and rescans every 350 ms. Measured: ready at 6.3 s (was about 8), the bar never
moving backwards.

**A DISCARD ANYWHERE IN A SHADER IS PAID FOR EVERYWHERE IT DRAWS
(`splitDiscards`, models/undercroft.js).** Every material down there went
through `grime`, and `grime` carries three discards: the low clip, the high clip
and the apse's cut. A program that may discard loses the GPU's early rejection
(Apple's tile deferral, everyone's early-Z), so the rock, the skin behind it and
the water were all fully shaded. At the end of the build each mesh is split
once:
- triangles wholly past a clip are dropped (27,457 of them; they never drew);
- triangles that cross a clip line or the apse cut keep the discarding
  material;
- the rest go to a clone flagged `bwNoDisc`, whose program has no discard at
  all.

A material no clip can touch is simply flagged. The clone's `userData` is a
SHALLOW copy, so the fade vectors stay shared, and it is added to `S.mats` and
`S.exitMats`. `grime`'s `onBeforeCompile` reads `this`, not the closure's
`mat`, because a clone runs the same function. Measured, the exit view went
1.31 → 1.16 ms on this Mac. Rendered against the unsplit build, the four views
across both breaks match to under one level of brightness on average. **Do not
re-run `doorBlend` after it**: the skin sleeves are built after the last blend
and have never had a band, and a re-run lights the exit bore's skin at the
doorway's level.

**A CHECKPOINT IN A ROOM HOLDS THE BLACK UNTIL THE ROOM IS WARM.** The save at
the church's tunnel exit came back with the black lifting at the boot hold's
1.6 s cap. Three things then landed in front of the player, as frames of 80,
80 and 267 ms:
- the room's own first compile;
- the boot's big room warms (the drain, the pavilion, the bunker, the hall,
  the saucer, the church, the boss);
- the knight's first draw.

The fixes, in order:
- `startRoomWarm` renders the room from where you stand in six directions,
  one a frame, then puts its textures on the card. It renders rather than
  compiles, because `renderer.compileAsync(group, …)` builds programs for a
  state the real frame does not have.
- `updateBootHold` waits for that, and for `warmOwed()` (the chain and the big
  warms), to `BOOT_HOLD_WARM_MAX` (6.5 s). The chain runs flat out while the
  black is up (`animateFrame`'s 55 ms loop takes `bootHold > 0` as well as
  `!introStarted`).
- `dressMutant` now `compileAsync`s the skinned body itself, not just the
  severed-limb variant, so a creature dressed while you stand in its room does
  not compile on its first draw.

Measured: the black lifts at about 5.1 s instead of 3.9. Nothing after it goes
over 80 ms, and those frames are single background loads (a parse, the saucer
hall's warm step). On a warm page the climb-out itself never went over 24 ms.
It measured the same before and after, and the owner's lag was the church
behind him.

**`renderer.info.programs` IS THE ORDER THINGS COMPILED IN**, and the program
names are the material names. When a hitch compiles something, a hook on
`renderer.render` that logs `programs.slice(p0)` names the culprit in one line.

**THE OPTIMISATION PASS: WHAT THE GPU WAS DOING, AND A RESOLUTION THAT
FOLLOWS THE MACHINE.** Measured with `tools/perf.js` (GPU timer queries, the
JS self-profiler, frame-gap walks). On this Mac, warmed, the CPU is 1.2-1.4 ms
a frame on the beach and the GPU the rest — and the GPU is what a Windows
laptop's integrated graphics has five to ten times less of. Four things:

- **THE GROUND MIST WAS HALF THE SCENE.** `bwGroundMist` marched six steps of
  eight hashed noises each — about two hundred `sin` hashes on every fogged
  fragment, overdraw included: 3.36 ms of scene at z -600, 1.47 without it.
  It reads `fogNoise` now (`FOG_NOISE`, one 256² R8 field shared through
  `UniformsLib.fog`, `bwGN` = one fetch, smoothed the same way), and a step
  more than 2.4 m over the sand skips its noise. The keep's mist is untouched.
- **THE SKY AND THE CLOUD SHADOWS RAN FIFTY AND TWENTY-FOUR NOISES A PIXEL.**
  `SKY_CLOUDS` / `CLOUD_SHADE_GLSL` stay as they were (hashed); `_T` variants
  (`SK_NOISE_TEX`) read the same texture and are used by the four shaders with
  the most pixels — the sky, the sand (so the berm and the wreck's bed), the
  dune and the sea. A shader using `_T` must be handed `bwSkyTex`
  (`BW_NOISE_U`). **NOT `bwNoise`**: that is already a noise FUNCTION in the
  sand and sea shaders, and the first build failed to compile four programs on
  the redefinition — which ALSO made those surfaces cheap, so check
  `renderer.info.programs[i].diagnostics.runnable` before believing a speed-up.
  Result: scene GPU at z -600 3.36 → 1.2 ms, at z -200 1.71 → 0.77; the whole
  frame (view model and post included) ~2.4-2.5 → 1.45-1.76 ms at 1080p
  over four stations. The clouds keep their character.
- **DYNAMIC RESOLUTION (`drs`, `drsTick`, from `animate`).** Every 1.5 s of
  play the delivered frame intervals are read; if the 75th percentile is over
  `DRS_BUDGET` (19.5 ms) while our own CPU work is under 55 % of it — GPU-bound
  — the pixel ratio steps down ×0.9 toward `DRS_MIN` (0.38); three windows of
  a solid 60 step it up ×1.06, never above `RETRO_SCALE`, and never back to a
  level that just failed for 30 s. Not while loading, frozen, in a cut or in
  hitstop. Remembered in `localStorage['beachwalk.drs']`. The stars' point size
  reads `PIXEL_RATIO_U`, which follows it. **A slow display is not a slow GPU
  and a slow frame is not a slow display**: the first build learnt the refresh
  rate off the delivered intervals, so sustained slowness became "a 30 Hz
  screen" and it stepped back UP — the budget is a fixed sixty now.
- **HITCHES ON THE WALK, FOUND BY WALKING IT.**
  - the headland grass compiled on the frame it came into range (23 ms near
    the pavilion): `warmBeachAll` compiles every hidden beach group once, the
    moment the last model has parsed, behind the loading screen (36 ms);
  - `fitCatSandDoor` cast 77 rays at the whole cliff loft (66 ms at the
    stones): `raySlice(root, z0, z1)` copies the triangles in a z band into
    small proxies with the source's matrix, same answers;
  - the sea keep's 2048 maps were uploaded mid-walk past the wreck (8-22 ms
    each) because it downloads on the approach to the dock: once the game has
    begun, `updateTexUpload` leaves any hidden group thousands of metres off
    (or forty down) to its own warm, which runs under the sail's black.
  After: spawn to lighthouse with no frame over 20 ms once loaded, apart from
  the keep's 22 ms parse near the dock and the cut-covered cave-in.

What was measured and left alone: the 12-lamp point-light pool (removing it
entirely changed nothing, 1.05 vs 1.07 ms); the post passes (~0.4 ms); the
rooms (0.4-1.4 ms GPU, 48-85 draws); draw calls on the beach (100-280).
**`serve.py` sends `Document-Policy: js-profiling`** so `new Profiler()` works
in the dev page; it is what named every hitch above. And **never leave
`performance.now` stubbed** — a frozen clock makes every frame dt 0 and the
GPU read several times too high, which cost an hour here.

**AND THE DYNAMIC RESOLUTION NEEDS A WITNESS.** It stepped down on "long frame
intervals while our CPU work is small", which is also a parse between frames,
a GC, a compile or a browser pacing at 30 — and on this Mac the tavern is
1.5 ms of GPU and the keep 1.4, so any drop there was a false one, and it was
REMEMBERED. Now: where `EXT_disjoint_timer_query_webgl2` exists (desktop
Chrome and Edge, i.e. Windows) a timer is wrapped round every fourth frame and
it steps down only on the GPU's own time (`DRS_GPU_HI` 13.5 ms, and up under
`DRS_GPU_OK` 9); without it the old reading must hold three windows running
with no stall over 60 ms. Floor 0.5, and the old `beachwalk.drs` value is
deleted (`beachwalk.drs2` now).

**NOTHING COMPILES ON THE FRAME IT COMES INTO YOUR HAND (`updateHeldWarm`).**
A held copy is built lazily (`userData.build`) with materials of its own, so
the first scroll onto each weapon compiled and uploaded mid-frame — measured
10 ms (Military Shovel), 15 (Bloody Blade), 13 (peg), 29 (syringe). Anything
in the pack whose model has landed is built, `compileAsync`ed in the view-
model scene with only it showing, then rendered once into four pixels for the
uploads, one a pass, every 400 ms. After: 0 programs on every first equip. And
`toggleEquip` no longer rebuilds the SHUT pack on every notch of the wheel.

**A HIDDEN TOP-LEVEL GROUP IS NOT WALKED EVERY FRAME (`scene.updateMatrixWorld`,
right after `new THREE.Scene()`).** three recomputes the world matrix of every
object before each render, hidden or not, and 5,800 of the game's 7,000
objects are in rooms you are not in: 0.67 ms a frame against 0.08 for what is
visible. A hidden top-level child keeps only its OWN matrix (a `worldToLocal`
on a room, a `Box3.setFromObject` down from it and the fog cull all read it);
its subtree is brought up to date the frame it is shown, before it is drawn.
`updateMatrixWorld(true)` still does everything. The fog cull reads a
top-level unit's `position`, not its stale `matrixWorld`. **If anything ever
reads a descendant's `matrixWorld` inside a HIDDEN room, call
`updateMatrixWorld(true)` on that room first** — the file's old lesson that
"only a render writes `matrixWorld`" is now "only a render of something
visible does".

**THE KNIGHT'S "DEATH-BLOW LAG" WAS THE RING HE DROPS.** The octopus ring is
400,540 triangles. Its first draw cost 165 ms on the frame it came off him,
and then `updateHover` raycast every one of its triangles every frame you
looked at it: 33 ms a frame. `addInteractable` now drops any mesh over 20k
triangles from the list when a `hitProxy` is there to stand in for it, and
`warmRing` uploads the ring behind the black of the cut into the church (and
again at the idol, in case it had not downloaded yet). After: 3 ms and 2.5.


**PERF TOUR, 2026-10-02 (`tools/perftour.js`, one area per reload, 1920x1080,
GPU synced each frame, a full turn while timing).** Median / p95 / max ms:
beach 4.6/6.1/33, tavern 6.6/10/28, fort 8.2/10.5/17 (482 draws, the most),
C13 8.9/14.6/40, throne 6.1/9/27, dojo 5.9/7.6/13, whale 5.3/7.6/26,
catacombs 11.9/14.2/28, keep 5.1/7.1/26, undercroft 4.2/5.3/19, bunker
4.8/7/28. The farmer fight with gore: 13/19/37. `ROOM_BACK` and
`clearRoomFlags` are on `__bw` for it. Canvases that are read back
(`getImageData`) are made `willReadFrequently`.

**THE SHOT THAT KILLS FOUR (2026-10-09).** Profiled by exporting the inner
functions on a temporary `window.__sgProf`: one blast kill was ~25 ms, of
which `sfxMutSever` ×6 was ~14 (noise buffers, audio.md), `bakeLimb` ×7 ~7.6,
`sfxSgGore` 4. Gib meshes now share one unit `GIB_ICO` (scaled; flagged
`shared` so `updateGibs`/`sleepGib` never dispose it) instead of 40–60 new
geometries and GPU buffers a body. 4 kills: ~30 ms in `sgFire` once warm, the
render after it 16 ms; the very first blast kill of a session ~65 ms (JIT).

## 2026-10-13 — a checkpoint comes back only when the world is built

The owner: "the lag between loading checkpoints needs to be smoother. i
shouldnt be playing if it needs to load things … i keep seeing things
generate and lag before my eyes when loading back in".

- `updateBootHold` lifted the black at 1.6 s (6.5 s for the rooms' warms)
  whatever was still queued, and never asked about downloads, parses or the
  texture uploads at all. Now it holds until: `startLeft()` (the whole boot
  queue START waits for on a first load) and `roomRestore`, `restore`,
  `warmBlock` have been empty for 0.5 s; `warmOwed()` is false; `roomWarm`
  is done; then once, `updateFarProps()` and `startLookWarm()` (six looks
  round from where you stand drawn under the black, and every texture within
  260 m put on the card); then thirty frames in a row under 34 ms. Capped at
  `BOOT_HOLD_ALL_MAX` 30 s of wall clock (a warning names what was left).
- While it holds: a hairline progress bar on the black (forward-only),
  `canMove` is false, and `chaseGraceUntil` is pushed on so the creatures'
  grace starts when you can see. `BOOT_FADE` 0.6 (was 0.3): the world comes
  up out of the black.

## 2026-10-14 — nothing is built on the walk ("i see the light house island spawn in when walking to the first merchant and it lags")
- **The island was asked for at z -700** (`updateIsle`), 430 m off and on the skyline at the trader's stretch: its
  9.4 MB parsed (410 ms span) and built on a frame of the walk and it appeared in front of you. Now it, `loadKeep`,
  `loadTavern`, `loadDungeon`, `loadThrone` and `loadJettyHenry` (Henry's jetty copy and the crow that takes him (the eagle until 2026-11-15); hidden until he
  is out) are asked for in the `bootRoomsAsked` block with the dojo and the catacombs. `startLeft` counts the whole
  queue, so START — and a checkpoint's black — waits for them. The old distance triggers stay as fallbacks.
- **The castle's torches were an 85 ms frame at z -837**, found with the JS sampling profiler (below): the wall index
  is sliced a frame at a time as you approach, and the frame it completed `buildFortTorches` → `fortWallAlong`
  walked each torch's wall in 5 cm steps of `keepWallNear`. `loadFort` queues `warmStep('castle walls', …)`: the
  whole index, then the torches and the dressing, behind the loading screen.
- Measured after, frames driven by hand (the pane was hidden): START ready at 12.7–15 s with the queue empty; the walk
  spawn → z -1088 in 2 m steps, NO frame over 35 ms (it was 91 ms at -837 and once 152 at -320); the castle's
  courtyard and the island, a full turn each: none over 35 ms.
- **Profiling a one-off spike in the pane:** `new Profiler({ sampleInterval: 1, maxBufferSize: 400000 })` round the
  loop (serve.py sends the policy header), keep each slow frame's start and length, then count the trace's samples
  inside that window by every frame name up their stack — the top of the list (after `update`/`animateFrame`/
  `frame`) is the culprit. `__bw.bootLeft()` says what START is still waiting on (queue, parses, warm steps, uploads).

## THE HIDDEN-ROOM SKIP NEVER RAN (2026-10-15)

"reduce lag everywhere too without changing the game." Profiled (`new Profiler`, 400 frames, GPU synced): the biggest
CPU item everywhere was `updateMatrixWorld` — `scene.updateMatrixWorld` measured **1.57 ms a frame** over 11,300
objects, 9,100 of them under hidden top-level groups. The custom `scene.updateMatrixWorld` (by `const scene`) was meant
to skip those, but the scene's own `matrixAutoUpdate` recomposed its matrix every frame, which marks it changed, which
set `force`, which walked every hidden room anyway. `scene.matrixAutoUpdate = false` (the scene never moves): **0.06
ms**. Frame medians (`tools/perftour.js`, 1080p, synced): beach -150 7.0 → 4.5, -450 6.9 → 4.3, -850 (the tree) 10.0
→ 7.8, -1000 8.2 → 5.8; fort 8.6 → 7.0, c13 8.1 → 6.5, dungeon 6.0 → 2.8, tavern 5.8 → 3.1, keep 6.2 → 3.1.
CONSEQUENCE, now real: a hidden top-level group's DESCENDANTS keep last frame's matrixWorld until it is shown. Anything
that reads matrixWorld/localToWorld/worldToLocal/raycasts inside a hidden room must `updateMatrixWorld(true)` first
(the CLAUDE.md rule; `fortWallsStep` does). Left alone: the farmers' animation at 120 m and the tree's 770k
triangles (changing either changes the game); `siteMainStep` is a one-off budgeted flood-fill.
Audited the same day (every matrixWorld/raycast/localToWorld read that could hit a hidden room): nothing broken —
builders refresh first, readers are gated on the room or read a top-level group's own matrix (the skip keeps that
current). Fragile spots noted: `cullBeyondFog`/`cullReach` read nested units' matrixWorld (worst case one frame of
pop-in, or a too-big cached reach = less culling); the C13 jobs and `fortWallsStep` slice static meshes over frames;
the bunker's props raycast its hidden model — now an unconditional `g.updateMatrixWorld(true)` in its onLoad.

## Eleven files the game never loaded, out (2026-10-15)

"is there anything we can take out to make space but not change the game at all". Every git-tracked file under
assets/ was matched against main.js, index.html and models/ — by name, and by numbered stem built in code
(`cat-breath${i}`, `'snork-laugh' +`). Eleven matched nothing: dojo.glb 10.7 MB (the Scorched Dojo, replaced by
courtyard.glb on 2026-09-17), tex/grass.png + grass-tall.png + grass.json, fisherman.JPG (the game uses .png),
eyes.glb (it uses eyes.png), rust-diff.jpg, and the cut-out tools' source photos (snorkeler.jpg, snorkeler-head.png,
raw-billy-idle.png, raw-billy-talk.webp). Moved to `incoming/unused-2026-10-15/` (gitignored; `tools/snorkeler_body.py`
and `tools/billy_frames.py` read them from there now). 441.1 → 429.2 MB. Verified on a fresh load without them: the
beach at seven stations and all eleven rooms toured, 278 asset requests, no status ≥ 400, none of the eleven asked
for, no console errors.
Lossless squeezing inside the GLBs was measured and is not worth it: jpegtran-optimised JPEGs (pixels and markers
kept) 0.4 MB, duplicate images 0.5 MB, uint32 indices that fit uint16 0 MB, unreferenced accessors 0.03 MB, UV sets
no texture reads 0.4 MB. 194 MB of the 362 MB of GLB is geometry; the rest would need visible changes.
The README's dojo credit went with dojo.glb; courtyard.glb's source/licence is NOT recorded anywhere (README flags it).

## The rings and the skull key, smaller and the same (2026-10-15)

"shrink the rings and skull key without changing how they look". octopus-ring 12.0 → 7.6 MB, skull-key 8.5 → 6.0,
gem-ring 6.8 → 4.8 (−9.0 MB; the game 429.2 → 420.9). `tools/glbquant.py`: normals (and the skull key's uvs) as
normalized int16 across their own range (`extras.bwQ`), POSITIONS LEFT FLOAT, the gem ring's two 2048² PNG colour maps
as lossless WebP (`EXT_texture_webp`, `exact`, verified pixel for pixel in the tool), then the whole file gzipped.
In the game: `bwFetch` → `bwGunzip` (sniffs 1f 8b, the browser's `DecompressionStream`), `bwGlb` → `bwDequant` (back to
Float32 before any onLoad, so bounds / `ringCavity` / the gold's model-space noise read floats as before). The model
viewer does the same. A plain .glb passes through both untouched.
Proof: the three rendered with the game's own materials (envMap, worn gold) from four angles in a fixed light, before
and after, pixel-compared: gem ring identical; octopus ring 298 of 589,824 pixels differ, by 1/255; skull key 1,730,
by 1/255. (Quantizing POSITION as well saved 1.9 MB more and tipped ~100 glints a view on the octopus ring, up to
218/255 — `ringCavity` divides neighbour differences by the edge length and multiplies by nine. Not shipped.)
Originals: incoming/originals-2026-10-15/.

## The intro video: only its unseen tail could go (2026-10-15)

"make it smaller with no quality loss". `assets/intro-waves.mp4` is 1080p H.264 High, 31 s, 11.6 Mbit/s, no audio,
shown full screen (`object-fit: cover`, scale 1.09). Re-encoding cannot be lossless: x264 veryslow at CRF 17/19/21
came out 98/83/71 MB (BIGGER — the waves are all fine detail), and two-pass at 9/7.5/6 Mbit/s scored VMAF 83/75/67
against it (33/28/22 MB) — the water's sparkle is what goes. What CAN go is what is never shown: the intro starts the
video with the song, fades it out from song 22.3 s over 7 s (`INTRO_CUE.wavesOut`), black by ~29.3 s. Cut at the
keyframe at 30.067 s by stream copy (`-c copy -frames:v 902 -movflags +faststart`): every one of the 902 kept frames
is bit-identical (framemd5 of both files compared), 42.8 → 41.6 MB, and the index is at the front now. Keyframes near
the end: 28.10, 29.07, 30.07 — 29.07 would have been inside the last breath of the fade. Original in
incoming/originals-2026-10-15/.
**And then shorter (same day): THE VIDEO WAS ALREADY A LOOP.** "is there a way to shorten the video file but loop it
sooner…". Frames 258 apart (8.60 s) differ by 2.4 grey levels on average (max 2.9 — compression noise), against ~10
between neighbouring frames, and a period one frame either way jumps to 9–13: the 31 s file is one 8.6 s clip of waves
repeated three and a half times. So the file is now ONE cycle, stream-copied from the keyframe at 8.23 s: frames
247–504, every one bit-identical to the original's (framemd5), 12.4 MB (from 41.6). It loops with the element's own
`loop` (it already had it); the seam 504 → 247 is a change of 9.9, smaller than the natural step there (10.6). New: the
browser now actually LOOPS it, three times in the visible 29 s — a browser that hitches a frame at a loop would show it.
(Playback could not be timed in the pane: the app window was not drawing video. If a hitch shows, two cycles — 17.2 s,
~25 MB — loop once.)

## The lag before the whale: Castle XIII loading in, and the well (2026-10-15)

"there is a lag right before the whale … as the castle loads in. optimize what we have so far but do not change
anything about the game." Measured on the real clock (`tools/perf.js` `__probe`, a fresh tab): frames of 92, 59, 86,
53, 41 and 48 ms from z −900 on, all Castle XIII getting ready while you walk past it. Every fix below moves WHEN work
happens, never what it makes:
 - **One background allowance a frame** (`BG_MS` 5, `bgLeft`/`bgRun`/`bgHas`): the first castle's and Castle XIII's
   walls and flood fills, XIII's dressing and its showing, and the isle's walls each had their own budget and from
   −900 all ran at once. Out on the walk they share 5 ms; standing in the place, its own budget as before. A step that
   cannot stop part way (a dressing job's slice) waits for a frame with ≥ 1 ms left (`bgHas`).
 - **`repairKeepStoreys(S, budget)` is resumable** (`S._rk`, an iterator over its cells); `fortWallsStep` and the
   isle's loops keep calling while `S._rk` is set.
 - **The dressing is built hidden and shown warm** (`c13ShowDressing`): `renderer.compile` a few objects a frame,
   then `compileAsync`, then `initTexture` one a frame, then visible. Its canvas textures are painted a step each
   (banners, the flag, the crest and runner memoized as `C13_SHIELD_T`/`C13_RUNNER_T`, `c13MarketMatsSteps`), and the
   cloths' wear is a job of its own (`c13ClothWear`, yielding every 8 rows past 2 ms).
 - **The flail knight (crusader.glb)** is parsed at boot behind the loading screen (`mutPreParse`, its maps uploaded
   there), his `kind.pre` runs on its own turn, his fourteen clips are authored one a turn (`u.clipsPending`; the
   mixer, natural swings and start pose wait for the last), and he is only made visible once his textures are up and
   `compileAsync` has answered. Spans: dress 227 → < 16 ms.
 - **The dressing's generator slices** (found by tagging every `yield` with its line number in a throwaway copy and
   logging each `next()`): `c13Features` 7.6 ms (now `c13FeaturesSteps`, published only when whole), the torches'
   bake 8.7 (`bakeStaticSteps`: `bakeStatic` is that generator run without a yield, the subtree touched only at the
   end in the same order; its scratch matrices are locals now because two paused bakes must not share them), the
   windows' vertex walk and clustering 4.4 + 9.8, the flower boxes 16.2 (four windows a slice, each scanning every
   frame vertex twice), the chimneys 5.5 — all now yield after ~2 ms.
   PROOF THE DRESSING IS THE SAME: a fingerprint of every mesh under it (vertex count, weighted position sum,
   instance matrices, material) old build vs new: 46 of 50 identical; the four that differ are the fountain's drops
   (they move) and the lanterns (a `Math.random()` phase each).
 - **The well (z −318, a 20 ms update in `updateWell`)**: `wellA()` drew the reverb's 4.6 s stereo tail in JS
   (8–12 ms) and set it on a ConvolverNode, which readies it synchronously (7–10 ms), on the frame the drone first
   sounded; the drone's own 8 s of noise is 2–3 ms more. Now `wellPrepStep` draws the same tail (`wellIRSteps`, a
   yield every 16k samples) out of the background allowance as soon as there is an audio context, and makes the node
   on a frame of its own; `wellA` asked first still does it all at once.
Result, the walk −30 → −1150 (the cave-in skipped): the worst update near the castle 8–12 ms, against 28–51 before.
The castle's own walls are still 4–5 ms a frame for ~30 frames (budgeted, by design).

- **`tools/gltfpack.py --decimate-each` on a skinned file (2026-10-16):** it dropped the inverse-bind-matrix and
  animation accessors (the puppet's bones collapsed). Fixed (`carry(ai)`), and `--decimate-for REGEX=N` gives a
  per-mesh triangle budget (the face 5000, fingers 160…). Blender's own export of the puppet also collapsed its
  bones — pack the original gltf instead.

**THE START GATE HUNG ON `img.decode()` (2026-10-14).** In the preview pane
six images' `decode()` never settled, so `texUp.wait` never drained and Start
always waited out its 40 s cap. Each decode now has a 1.5 s timeout behind it
(`updateTexUpload`); the gate opened at 32.8 s with nothing left. And a
zero-size pane (`camera.aspect` null) fakes everything: NaN rays made
`updateHover` cost 19 ms and renders read as 1-2 s stalls — resize the pane
and check `aspect` before measuring anything. With a real viewport the walk
measured avg 8.3 ms, p95 9.5, p99 11.4.

**THE START-OF-WALK HITCHES WERE FIRST DRAWS, NOT FIRST COMPILES
(2026-10-14).** Measured from the spawn after the intro, 1280x760, a copy of
main.js with every call in `update`/`animateFrame` timed and every GL call
wrapped (scratch only, never the repo): 73 ms on frame 0, 112 on frame 3,
116 at z -5, 193 at z -26, 219 at z -45. Every render hitch was ONE call,
`getProgramInfoLog`, 37 to 170 ms — three's `onFirstUse` of a program that
`compileAsync` had built and nothing had ever drawn with (the driver finishes
it there, and the first draw builds its pipeline). `notReady` was 0 each
time: "compiled" and "ready to draw" are not the same thing on this driver.
- z -5 was the GULLS, drawn the moment the wreck is inside `GULL.FAR`; z -45
  the well (bucket, rope, wheel, roof), the moment it came into range. The
  texture pre-uploader (`texUp`) does not cover meshes or programs.
- `warmBeachAll` only ever saw TOP-LEVEL hidden groups; a landmark the fog
  cull had switched off inside a visible group was never compiled at all.
  Now `warmBeachDrawCompile` + `warmBeachDraw` (`BEACH_DRAW_SLICES` = 8)
  switch on every subtree of everything on the beach that is not a room
  (`beachShown`, culling off), compile it off-thread, then DRAW it into the
  four-pixel scissor a slice at a time. A light that was hidden under a
  hidden group is held OFF while its group is shown (a light entering the
  scene recompiles every material). ~1.5 s, behind START GAME, after the
  last parse — so Start opens ~1.5 s later (35-36 s measured).
- Frames 0 and 3 were `updateHeldWarm`, which only started at `introDone` and
  only for what was in the pack: the starting syringe was built on frame 0
  (+18 MB) and drawn on frame 3. It now runs from the title on, Start waits
  for it (`heldWarmLeft`), and it takes every view model on `toolMount`; one
  not carried is built for the warm and keeps its builder, so equipping it
  later still takes a fresh copy (`vm.userData.item` lets it check the model
  has landed).
- The gulls also have their own draw warm ('gulls draw', after 'gulls').
After, clean build: intro no frame over 40 ms; spawn to z -84 avg 8.8 ms,
p95 9.9, p99 13.3, max 26.

**THE PLAYTHROUGH'S OWN FINDINGS (2026-10-14), each measured in the pane.**
- `updateLightning` took 60 ms on the frame a thunderclap arrived: five to
  nine seconds of rumble written sample by sample at the context's rate.
  Now `thunderData` is made in the warm chain at `RUMBLE_SR` (11025 — it is
  all under 260 Hz) with the 48 kHz integrator's corner and spread matched
  (`RUMBLE_P`, `RUMBLE_STEP`), four distances, the nearest picked and pitched
  ±8 %. The crab pack's surge (`sfxPackSurge`) the same way.
- "Restart game" (and a death with no checkpoint) reloads with `skipIntro`,
  and `beginGame` let `skipIntro` past the loading gate: Start took you onto
  the beach with the whole boot still to run, 600-800 ms frames in the first
  minute. Only `instantStart` (a checkpoint load, whose black hold pays for
  what is left) skips the gate now.
- `heldWarmList` taking every view model was right behind the loading screen
  and wrong in play: a model landing after Start was built and drawn on the
  walk every 400 ms (120-490 ms frames, measured climbing her ladder). In
  play it is what you carry, as it was. A view model with nothing in it is
  marked warmed, or `heldWarmLeft` would hold Start to its cap.
- The beach draw waited for the LAST parse and, on a slow load, ran into the
  40 s cap; it is two passes now (`beachDrawn`): at 25 s or all-parsed, then
  whatever landed after.
- Still open: the walk allocates 35-55 MB/s of short-lived garbage (minor
  GCs every ~18 frames). The per-call `usedJSHeapSize` deltas are too coarse
  to attribute it (they land on whichever call is running when the counter
  ticks — `vcSync`, which allocates nothing, "allocated" 4 MB/s); it needs a
  real allocation profile, not this pane.

**THE LOAD, REBUILT AROUND THE INTRO (2026-10-15).** The owner: "long time
to load and freezing at start of game when loading world". Measured by
driving the real boot -> Start -> intro -> play at 60 fps and logging every
wall-clock gap over 100 ms (scratch `__bootm.js`, labelled from `__bw.lag()`
and the timed copy): Start at 33-38 s, the title frozen 13-17 s of it (65-105
freezes, worst 0.9 s), the intro HOLDING all loading for 30 s, a 285-554 ms
freeze as the walk began. Three causes, three changes:
- **The creatures and crabs blocked the parse chain.** They joined the ONE
  chain when built and waited in it for their own downloads, which go out
  nearest-first — so the castle's farmers, the whale's demons and every
  mutant held it, and the opening's models queued behind them. Now a parse
  joins only when its download has landed (`bwParseLater`), on one of two
  chains: the first `BOOT_NEAR` metres', and the rest, which waits for the
  opening to be in (`bwNearClear`). Far warm steps and the rooms' whole warms
  wait for it too (`warmRunStep`, `bwNearPending`). The beach draw, the
  gulls, the thunder and the pack surge have `WARM_REACH` past the opening.
- **Start waited for the whole game.** Now `startGateLeft` is the opening
  (`bootLeft`) — a restart with no intro still waits for everything — and
  the parse chain, warm chain, uploads and held-item warms keep running UNDER
  the intro (nothing of the world is drawn there; the song is on the audio
  thread, the waves a video on the compositor), held only in a quiet window
  from 2.2 s before to 0.3 s after each cue (`introHoldNow`: the drop, the
  name going, the waves going) — a far model's parse runs to 2.2 s (a castle
  farmer), so a narrower window let one start just before a cue. The intro's last black waits for everything
  (`loadOwed`, capped at `REVEAL_WAIT_MAX` 20 s). Measured: the title lands
  7.43 s after the waves come up (7.39 wanted), the name goes at 19.65 (19.6).
- **`dressCrab` uploaded its maps with `initTexture`** on an undecoded image:
  420-484 ms on the title. The uploader decodes off the thread; now 91 ms.
After: Start at 13.3-13.6 s from the page (8.2 s after the world is built),
the title frozen 4.2 s of that (28 freezes, worst 334 ms — the crab model
parsed once per copy, ~330 ms each, because SkeletonUtils is not vendored),
the intro ends on time with everything loaded, and the first 10 s of the walk
has no frame over 100 ms. The module itself still takes ~5 s to build the
world before anything can run (`BUILDING THIS WORLD`), which is the next thing.

**THE GULL FIGHT, RE-MEASURED (2026-10-15).** GPU by timer query over a
2,040-frame deck fight at 634×476: median 12.7 ms, p95 17, none over 25.
CPU frame (update + render submit) avg 8-11 ms. No live gull was inside
solid geometry on any frame (`gullSolidAt` checked after every frame). The
remaining long frames were all inside `renderer.render` with nothing
compiled or uploaded, and in a hidden pane — see harness.md before chasing
them. The live JS heap is about 1 GB, which makes any major GC long; the
game allocates 60-100 KB a frame (most of it in render), not the 35-55 MB/s
the spin-yield harness suggested.
- **OPEN LEAD, the first stun.** First-draw hooks on every world and view-model
  mesh (re-hooked each frame for meshes made mid-fight) through a first deck
  fight: the 277 ms frame at the FIRST STUN was the frame four unnamed
  `MeshBasicMaterial` meshes were drawn for the first time — almost
  certainly `gullFeathers`' burst, which neither 'gulls' nor 'gulls draw'
  warms (they draw only the birds and their shadows). Next step: show a
  feather burst in the 'gulls draw' warm, rerun a first fight, and confirm the
  stun frame goes. The other first-fight spikes had no first draw on them.

**FIGHTS RE-MEASURED AFTER THE DRAIN AND WRECK PASS (2026-10-16).** A walk
from the start to the wreck: 1,558 frames, avg 9.7 ms, p95 11.8, the only
long frames the intro's background warm (and one 265 ms frame at z -63 that a
profiled rerun did not reproduce). A whole deck fight with the peg, walked up
to (three gulls killed), under the JS self-profiler: no frame over 45 ms;
frames avg 9-11 ms. **A teleport into the hold and back up onto the deck
gave a 1.4 s frame on the first frame of a fight** — a harness artefact; a
player never arrives that way. The first-stun lead above did not show.

## A checkpoint load, measured (2026-10-18, "the load times are too long")
Silent iframe (tools/silentframe.js), beach checkpoint, focused pane: the card's Restart lit at 12.7-13.3 s — 2.3 s
building the world, ~8 s of parses (one per turn), ~2 s of texture uploads. `bwLag`: 7.98 s blocked, of which "frame"
4.95 s — 67 frames of 40-500 ms drawing the whole world under an opaque black; `rocks.glb`'s onLoad 1.05 s; `warm
mound relics` 0.30. Tried: three parse chains side by side under the black — no change (13.3/12.9 s): the parses are
CPU, not waiting. Kept: under a checkpoint's black the world is drawn one frame in eight (the title cover's rule)
until `startLookWarm` begins, and never while the save is being put back (that reads matrices only a render writes);
`updateTexUpload` gets the cover's 34 ms budget there (the full draws were uploading textures by the way). NOT
measured after: the pane was throttled to 1-3 rAF a second (unfocused/occluded) for the rest of the session — re-time
it with the pane in front. Next levers: `rocks.glb`'s 1 s onLoad; the far rooms' warms owed on every load.

## A checkpoint load, 13.3 s → 6.9 s (2026-10-18, the owner: "I NEED THE LOADING SCREEN TIMES AS FAST AS POSSIBLE")
**Measure it with `sh tools/loadtime.sh [runs]`**: a headless Chrome of its own (its own profile and save, Metal GPU,
"ANGLE Metal Renderer: Apple M4 Pro") against a throwaway server on 4211 — never the owner's pane. It starts the game,
saves on the beach, reloads into it the way a death does (card up, Restart clicked at once) and prints `[LT]` lines.
- Before: playable at 13.3 s (module 2.4 s; near part in at ~6 s; everything at ~11.6; then the tails).
- **The hold waits for the near part only on a checkpoint load** (`fastLoad` = `instantStart && BW_FROM`): `bootLeft()`
  (reach from the SAVE), the restore, `roomWarm`, `warmBlock`, the look warm; 150 ms idle (was 500) and 12 settled frames
  (was 30). → 6.8-7.0 s.
- **The far rest is paced from the moment the near part is in** (`bgLoadMode`, `bgLoadOk`, `bwBgGate` on the far parse
  chain and the warm driver): one step at least 150 ms after the last, none while anything awake is within 30 m.
  Started only at the reveal it ran flat out under the black and the settled frames never came. Measured after the
  reveal: all of it in 44.8 s, 65 spans over 16 ms, the worst 54 ms.
- Two starvation bugs on the way: the warm driver stamped `bgLoadLast` every frame a held compile said "alive"
  (`warmRan` now says when a step really ran), and `warmBunker` — asked every frame until the bunker's model is in —
  stamped it too, holding the gate shut on the very parse it waited for. Stamp only what happened.
- Tried and dropped: three parse chains side by side (no change: the parses are CPU), drawing 1 in 8 under the black
  (kept, but the frames are mostly the warms' own 4x4 scene draws, not the world's).
- A first load is unchanged: START and the intro's black wait for everything.

## The load, profiled (2026-10-18, the owner: "FULLY OPTIMIZE ... DO NOT CHANGE ANYTHING ABOUT THE GAME ... THINK OF WORSE
SYSTEMS ... AND WINDOWS")
**How**: a CPU profile of a whole headless run — Chrome's own startup trace, JSON:
`--trace-startup=disabled-by-default-v8.cpu_profiler,v8.execute --trace-startup-format=json --trace-startup-duration=40
--trace-startup-file=…` on `tools/loadtime.html`, then the ProfileChunk samples summed, each charged to the nearest
game function up its stack (the scratch `agg2.py`; ~25 lines). It names what no span can: the cost inside three.
Found and fixed, each measured equal before/after where it computes anything:
- **The warm chain SPUN.** Under a black, `animateFrame` ran warm steps flat out for 55 ms a frame — and a step held on
  its async compile (`warmBlock`) answers "alive" without running anything, so the loop spun on it: 1.35 s of
  `warmRunStep` self time + 0.33 s of `performance.now`. The loop stops while `warmBlock` is set.
- **`fillRockGaps` cast ~5,500 rays at every load**, each testing every triangle of its rock (1.0 s). `vRayTop` asks a
  per-mesh grid of upward faces (0.5 m cells): the same highest FrontSide hit within the same reach. Checked point by
  point against the Raycaster (probes `rockRays`): 0 mismatches of 5,471, |dy| ≤ 1e-12; 117 fills, as before.
- **The pavilion's clutter placement** did a full ray test of every room mesh per rim point per try (0.3 s): `onFloor`
  uses `vRayTop` too (probes `mushRays`: 0 mismatches of 3,000).
- **`normalFrom`** (mushroom-house.js): wrap indices per row/column and `Math.sqrt` for `Math.hypot` — 0.37 → ~0.2 s.
- **`renderer.debug.checkShaderErrors = false`**: three's first-use status/info-log reads are a sync wait per program
  (0.53 s here; ANGLE on Windows pays far more) and only ever logged.
Measured (loadtime.sh): Start ready on a first load 16.4 → 11.1 s; module 2.4 → 1.8 s; a checkpoint 6.9 → 5.3 s.
What is left is mostly the uploads themselves (`texSubImage2D` ~1.7 s per load) — the textures, which are the game.
Frame times (probes `tour`, 1080p synced, this Mac): 3.4–7.9 ms medians everywhere; the busiest draw lists are the
tavern (~470: its breakable furniture, kept apart on purpose — the bake notes above) and the fort (~450).

## The castles hold the far rest (2026-10-29, the owner: "make the load times in the castle as fast as possible and
eliminate any lag")
Probe `c13Load` (a checkpoint in XIII reloaded as a death, twice; the black, him, the files, then ten seconds of real
frames and `__bw.lag()`): page boot ~2.1 s, black lifted 4.7–5.5 s. After it, a 330 ms freeze three seconds in — the
lighthouse island's file parsed in one frame (155 ms) plus the frame round it — and 70–120 ms others. In the castles
and the throne room (`bwInCastle`) a far file that is not the section's own (`BW_CASTLE_FILES`) is set aside at its
turn on the far chain (`bwCastleHeld`, asked when it would parse, not when it arrived: a checkpoint's files are in
before the restore puts you in a castle) and fed back in once you are out. After: no frame over 50 ms in one run
(worst 46), two of ~70 in the other (the first castle's own `castle.glb` and its wall warm, allowed).

## 2026-10-30 — the whale's load, timed (`sh tools/loadtime.sh N <out> whale`)
`tools/loadtime.html?at=whale`: in through the real cut (`startWhale(1)`), each thing's arrival after the trigger and
the frames through it, then checkpoint loads saved in the belly. M4 Pro, headless: a checkpoint in the whale is playable
at 5.0–5.25 s (module 2.3), Skrim in at 2.7 s — a beach checkpoint is 5.5–5.65. Through the cut: the whale built and
compiled in the black (one ~360–490 ms frame, unseen), but Skrim placed, his chains made and the six heaps built on the
first frame the world ran again, 5.45 s, the fade already over — an 82 ms frame in sight, him not there till then, and
frozen through the fade. `skrimWarmIn` (from `placeInWhale`, before its compile) does all of it in the black: placed and
chained at 1.07 s, no frame over 50 ms after the black. He digs through the fade (`updateSkrimLife` runs while
`whaleBusy`); his song starts as the fade begins. Beach warms (relics, the beach's draw, driftwood) still run during a
whale checkpoint load (~0.8 s of the main thread) — they count toward the start gate, so holding them would delay it.

## 2026-10-30 — whole-game performance pass
The owner: "make sure the whole game is running smooth as possible and no lag with fastest load times. do not change
anything about the game just improve performance please." Measured first (probes `tour` / `tourProf`, `tools/loadtime.sh`,
a CPU trace of a load), then the biggest things, each checked equal to what it replaced. M4 Pro, headless Chrome, Metal.
**Baseline for an A/B:** a scratch directory of symlinks to the repo with `git show HEAD:main.js` as its main.js — serve.py
serves its own directory (`abspath`, not `realpath`), so `sh <that dir>/tools/probe.sh …` runs the old game beside the new.

**1. `colNear` — the colliders by cell (`rockGroundAt`, `pushOutOfSolids` and its `blocker`, `headroomClear`).** The
profile's top game function in EVERY area was the props' `PhysProp.step`: 25-30 % of the CPU frame (beach, tavern,
fort, XIII, catacombs, whale), and with inlining off (`--js-flags=--no-turbo-inlining`) two thirds of it was
`pushOutOfSolids` + `rockGroundAt` walking all ~473 `rockColliders` 2-4 times per body per frame (117 bodies on the beach,
157 with the tavern's; most never sleep). Now a 4 m grid of each collider's footprint grown by `COL_GMAX` 2 m, each cell's
list in the list's own order, so a loop sees every collider that could answer, in the same order (ties go to the earlier
one, as before). `rockColliders` is a `ColliderList` (an Array whose `push` files the newcomers and `splice` rebuilds; its
species is plain Array, so `filter` is untouched); the pavilion gate marks it when it moves its colliders in place;
`colIdxCheck` (first line of `animateFrame`) compares every entry to what was filed, for anything else that ever does. A
grow over 2 m, a non-finite point, a NaN or a collider over 256 m: the whole list, as before. **Proof:** 14,190 points
round every collider after loading seven rooms, nine grows (0 … 2.5, so the fall-back is exercised), three heads —
`rockGroundAt` and `pushOutOfSolids` (hit and the moved x, z) compared bit for bit with the index off: 0 mismatches.
All props' `step` per frame: 720 µs → 30 µs on the beach, 87 µs in the tavern.

**2. `PhysProp.setShape` in one flat pass.** A cloned Vector3 per vertex and 98 walks over them; the driftwood made it
120 ms of the NEAR part of every load. Now a Float64Array, every direction scored in one walk in vertex order with the same
strict `>`, the same dot, the same min/max box. Compared with the old code on all 13 shaped bodies at the spawn (470,823
vertices): 0 mismatches in points, box and flat axis; 500 → 100 ms. `driftwood.glb`'s span 200 → 140 ms.
(A bounding prefilter on top of it was tried and gave nothing — the pieces are long and thin — and was taken out.)

**3. The first warm compiles before it draws (`'mound relics'` → `warmCompile`, then `'mound relics draw'`).** A CPU
trace of a checkpoint load: 523 ms of the main thread inside `getProgramParameter` (three's `onFirstUse` waiting on the
driver's link), 255 of it under this one step's render — the first draw of the whole visible beach. Same view, same scene,
handed to `compileAsync` first; the parses run while the driver links. Span 281-343 ms → 67 + 24. **4. `warmViewFx`
the same way** (60-75 ms of links): shown, `compileAsync`ed, hidden; drawn when it answers (`vmFxPend`; once begun it
finishes even if the intro ends between). Programs per area identical before and after (`tour`'s `programs`, every area).

**Frames, CPU (update / whole frame with its draws issued, median ms; `b.step` and `b.frame` timed, 400 each):**
beach -150 0.90/2.50 → 0.20/1.90 · beach -1000 1.20/3.60 → 0.30/2.90 · tavern 1.30/3.60 → 0.30/2.90 · fort 1.20/3.40 →
0.70/3.30 · XIII 0.90/2.40 → 0.20/1.70 · whale 0.80/2.20 → 0.10/1.50 · catacombs 1.30/2.60 → 0.50/1.70 · keep 0.80/1.60
→ 0.20/0.90 · throne 0.90/2.00 → 0.20/1.70. The whale's own probe (`skrimPerf`): update step 0.95 → 0.25-0.32 ms; the
real loop beside him 60 fps both, no span over 16 ms.
**Frames, GPU-synced tour (median/p95/max ms, before → after):** beach -150 5.0/10.4/11.8 → 4.5/8.5/10.8; -450
5.5/8.7/11.6 → 5.2/7.8/10.4; -850 6.6/10.9/22.4 → 7.1/10.0/13.8; -1000 8.8/14/25 → 7.1/9.6/22.1; tavern 4.4/7.1/10.6 →
3.9/5.9/9.3; fort 6.2/9.8/18.3 → 5.8/9.4/19; XIII 5.6/12/15.2 → 4.7/8.1/19.6; throne 4.6/6.4/8 → 3.8/6.2/8.4; dojo
3.7/8.8/10.9 → 3.0/4.5/5.0; whale 4.1/9/12.3 → 4.3/6.5/8.2; catacombs 7.1/8.9/11.6 → 7.2/8.6/10.3; undercroft 2.7/6.4/7
→ 3.1/6.4/8; bunker 3.5/5.4/7.4 → 3.1/6.3/7.8; dungeon 3.0/4.3/5.9 → 2.2/5.5/6.5; sewer 2.9/6/6.7 → 3.3/6/7.4; keep
2.6/3.7/5.2 → 2.1-3.9 (three runs). None over 33 ms before or after. These are GPU-bound on this machine and move ±30 %
run to run (the keep read 2.1, 3.9 and 3.1 on three runs of the same build) — the CPU table above is the one to trust;
on a slower CPU the 0.6-1 ms a frame saved is three to five times that.
**Loads (`loadtime.sh 3`, the old and new builds back to back):** beach checkpoint playable 5.52/5.45/5.41 → 5.30/5.26/
5.32 s (module built 1.96 → 1.71); whale checkpoint 5.51/5.22/5.25 → 4.90/5.09/5.77 (an earlier pair 4.58/4.50), Skrim
in 2.72 → 2.56 s; a first load's Start ready 11.5 → 11.2 s (9.9 once). The whale's cut: unchanged (one ~500 ms frame in
the black, then p95 18 ms). Spans over 16 ms after a checkpoint's black: 16-22 → 7-21, worst ~33 both (the paced far rest).

**Found, not changed (and why):**
- The checkpoint black lifts ~1 s after the near part is in (`bootGateS`, on `__bw` now, logs the gate): the FAR warms
  (beach draw 150 m, gulls 152, the wreck's paint 155, pavilion, bunker) run flat out under the black and each held
  compile (`warmBlock`) resets the 150 ms idle, and the drain's warm (near) is only queued once the chain empties. Letting
  the black go first would move ~60 warm steps (≤ 30 ms each) to after the reveal and could put a first-draw hitch on the
  gulls in sight of the spawn — a load-time-for-smoothness trade the owner should make, not a pure speed-up.
- The tavern's bottles (and anything transparent + DoubleSide) are drawn twice by three, which sets `needsUpdate` each
  pass: ~66 `getProgram` cache-key builds a frame in the tavern (~0.2 ms). Fixing it means patching vendored three.
- Walking the beach (`tools/probes.js` `evalFile` with a 14 m/s real-loop walk, everything loaded first): 755 ms at
  z -858 is `startCaveIn` in DEV MODE (no cut: the catacombs build in the open) — a real game builds them under the
  cave-in's black. 75 ms at -600 (`buildElvField`/`buildElvDressing`) and 66-107 ms at -629 (`puppet-house.glb` parse,
  `warm house compile`, the house's `fortWallsStep`) are Elvédor's stretch built on the walk; building it earlier would
  change from how far away the gully and the house can be seen.
- `rebuildCullUnits` walks the whole scene (11-12k objects) every 90 frames: 0.33 ms once every 1.5 s.
- The fort/XIII flood fills (`siteMainStep` → `keepHitsWall`) show in tours that start before they finish: a budgeted
  one-off, by design.

## 2026-10-30 — the whale's way in, spread over the black

Work done at a cut can go one piece a frame under the black (`whaleJobs` in `placeInWhale` / `updateWhaleCut`, see
whale.md). The trap: `renderer.compileAsync` only sees what `traverseVisible` reaches, so the group must be visible at
the call — show it, call, hide it again, and show it when the promise resolves. Otherwise the first frame that draws
it compiles every program synchronously (it was the 493 ms frame).

## 2026-10-30 — no far rest in the whale's belly

"it still lags when i walk up to skrim fix any lag for good in here". A FRESH walk up to him was clean (`skrimWalkUp`
probe: max 21 ms) and so was the draw (`skrimPerf`: 3–6 ms). The lag was a CHECKPOINT in the belly — every death to
Skrim is one: playable in ~5 s, then the whole world's far rest (`bgLoadMode`) parsed and warmed for 48 s while you
walked to him, 52 frames over 33 ms, worst 307. Now the castles' hold covers the belly too (`bwHoldHere`,
`bwHoldOwn` with `BW_WHALE_FILES`): far parses are set aside in `bwCastleHeld` and released by the 400 ms interval once
you are out, and `animateFrame` runs no warm step while `bgLoadMode && inWhale`. Measured: 80 s in the belly after the
load, 4912 frames, none over 33 ms, max 23; out of it the rest resumes (113 → 91 left in 12 s). Cost: the far rest
now comes in on the beach after you leave, paced as after any checkpoint.
`tools/loadtime.html` (whale) now watches until the far rest is in (`&hold=` iterations of 50 ms), counts frames over
33/50/100 ms after playable, and `&leave=1` steps out; `LT_Q` and `LT_WAIT` in `tools/loadtime.sh` pass them.

## 2026-11-13 — every checkpoint timed (`tools/loadall.sh`)
The owner: "make sure all load times are fast as possible check every checkpoint". **`sh tools/loadall.sh [runs] [out]
[names]`** (own headless Chrome, own profile, server 4212): for the beach at -60/-300/-600/-900/-1000 and every
`ROOM_BACK` room at its door's spot (bunker, uc, ucFar, sewer, dun, dojo, cat, whale, keep, keepDoor, tav, fort, c13,
thr, deep — the deep driven through the real snap), a fresh start, the room's own `load`/`place`, `saveCheckpoint(spot)`,
then a death's reload; prints playable time, frames after (`&after=` ms; p95, max, >50, >100), the named spans after,
the gate's timeline when slow (`&tl=1`), long gaps with the warm/parse in hand, and the programs built in the 1.5 s
after. "Playable" counts an open dialogue (the Dealer greets you: the bunker read "NEVER" before that). `LT_Q`,
`LT_WAIT` as loadtime.sh. Traps in it: `__bw.lag()` is SORTED by length (slice `lagTime` by time instead); the
long-animation-frame API reports nothing in this headless Chrome; a harness's own `const` used inside the first rAF
callback is a dead zone.
**Found and fixed, M4 Pro headless:**
- **`cave.glb`'s 237-290 ms frame** after every checkpoint not in the undercroft: the undercroft's `composeInner` ran in
  one go when its last file landed on the paced far rest. Now async, stopping at nine seams (`uSlice`: after the next
  frame is drawn, a 60 ms timer if frames are stopped); `S.composing` counted by `startLeft`/`bootLeft`. Worst piece ~45
  ms (the carve). The span is 27-31 ms now.
- **Room warms' compile walked every material in the scene** (`compile(scene)`), 80-106 ms frames: `warmCompileOwn`
  (twenty room warms) gives three a stand-in traversing the warm's groups + whatever is shown, target the scene (lights
  identical). A/B probe `warmAB&ls=bw.warmAll:1|0` (`&ls=` in probe.html sets storage before boot): programs built on
  entering each room after a full load — the same everywhere but the dojo (15 → 5) and the sewer (27 → 28); 925 → 667
  programs by the end of the tour (the old way compiled ~300 nobody draws); no compile span over 20 ms.
- **The deep** ranked its pliosaur first (`BW_FROM` room 'deep'): 6.5 → 3.7-4.8 s.
- **A room save's black waited on the beach's warms**: `warmStep` in a cut-room save (`WARM_ROOM_OWN`) ranks only that
  room's own (and `icon`/`view`) near; and a far step's held compile no longer resets the gate's idle on a fast load
  (`warmRanNear`, `nearBlock`). No far warm step runs while `bgLoadMode` in any cut room (they ran the frame the black
  lifted: the drain's, 237 ms, in the tavern) — they come in on the beach after, paced.
- Long texture uploads are named (`tex WxH name` spans).
**Result, playable s (before → after, one run each, ±0.4 run to run):** beach-60 4.89 → 4.28 · -300 5.17 → 4.25 · -600
4.14 → 3.05 · -900 4.81 → 4.25 · -1000 4.53 → 3.92 · uc 5.36 → 5.11 · ucFar 5.66 → 5.04 · sewer 5.06 → 4.63 · dun 4.45 →
4.24 · dojo 4.75 → 4.13 · cat 5.66 → 5.05 · whale 4.33 → 4.56 · keep 5.88 → 5.73-6.2 · keepDoor 5.96 → 5.89 · tav 7.77 →
6.5-6.8 (HEAD 7.2-8.1 the same day) · fort 5.54 → 5.35 · c13 4.46 → 4.37 · thr — → 4.45 · bunker (black lifted ~4.4) ·
deep (new) 3.7-4.8. Worst frame in the 8 s after: was 250-290 on beach/sewer/dun/cat, now ≤ 137 everywhere, most ≤ 40.
First load's Start ready 9.4 s (`loadtime.sh`).
**Left:** the tavern's first frame after its black, ~240 ms in 2 of 3 loads, in HEAD too — no named span inside it, no
program built, not GC (a trace with `disabled-by-default-v8.gc` shows nothing in it); a v8 sample once put it in
`updateTexUpload`'s `texSubImage2D` (a GPU-process stall?). And `dress skrim.glb` (84-126 ms) / `beach draw 1` (123)
on the paced far rest.

## 2026-11-16 — a checkpoint in the sewer
- `tools/loadtime.html` takes `?at=sewer` now (loads the sewer, levers down, lair door open, saves there) and logs the boot
  gate (`bootGateS`: roomRestore, warmBlock, roomWarm, look, smooth) every few frames. Phases on a sewer checkpoint: the near
  files in by ~3.0 s, the room's restore (waits for the sewer's build) to ~3.5, the room warm ~0.9 s, the 0.6 s fade.
- Against the last commit, run from a `git archive HEAD` copy with the same tool (3 runs each): 4.92 s average then; 5.31 s
  with the lair, the key, the ring and the arcs; 5.14 s after the lair's dressing became a warm step (`lair dress`: not in
  any room's `WARM_ROOM_OWN` list, so on a room checkpoint it runs after the black, paced). The spans that grew: the sewer's
  build (the last glb's callback, ~+12 ms) and `warm sewer compile` (~+10 ms, the new materials).
- A deferred build must not use the room's `bake`: its buckets were merged when the room was built. `lairDress` batches its
  own (`dBuckets`) and adds them itself; baked into the old buckets, the heap and the rags were never drawn.
- The biggest single block in a sewer checkpoint's load is not the sewer's: `driftwood.glb` (~130 ms parse).

## 2026-11-15 — performance pass ("no lag at any moment … strictly performance")
The owner: "optimize performance and load times of the entire game. i want no lag at any moment and the best
performance possible. do this but do not change any gameplay or the look of anything strictly performance pass."
Measured first, M4 Pro headless: **`tools/perfwalk.js`** (new; `sh tools/probe.sh 'evalFile&f=/tools/perfwalk.js'`, `&z0=`
`&z1=` `&v=` `&over=` `&prof=z0,z1`): boots, waits for the far rest, walks the beach spawn → castle merchant on the real
clock in dev mode and logs every frame over 25 ms with the programs compiled, textures and geometries uploaded in it
and the named spans; `&prof` runs the JS sampler over a stretch and reports the functions inside the slow frames.
**`tools/loadall.html &prof=1`** (new, via `LT_Q`) does the same for the 8 s after each checkpoint's black.
- **`fortWallsStep` ignored its budget.** The clock was read once per 1024 triangles, and a triangle files itself into
  up to 400 one-metre cells: a "3 ms" step over the puppet house's big wall/floor triangles was 69 ms. Now each triangle
  and each cell filed counts as work and the clock is read every 384 — same triangles, same order, only where a step
  stops moves. (The castles', XIII's and the island's `bgRun` steps go through it too.)
- **The puppeteer's stretch was the last thing built on the walk.** `buildElvField` (z −600: 3 programs, 75 meshes on
  first draw, 69 ms) and `loadHouse` (−629: 11 programs, 369 meshes, 42 ms). Both are in the boot's room list now
  (`loadHouse`, `buildElvField` after `loadJettyHenry`), warmed (`elv compile` + 4 `elv` views, `house` 8 views after its
  compile, `house dressing` compile + 4 views when the decals are made; `WARM_REACH` house/elv 590 + ext·0.4 so they are far
  steps) and HIDDEN until the old lines: `elvFieldShow` at ELV.z + 40 (pushes the far-prop entry then), `houseSeen` at
  −628.5 gates `houseWorld.visible`. Probe `elvShow`: gully first drawn at z −600.5, house at −629 (as before).
- **`ntarRetarget`'s frame loop** (every Mixamo-retargeted creature's clips, at every dress): six to eight Map lookups
  per bone per frame that never change in a clip, hoisted into flat per-bone arrays; the arithmetic and its order
  untouched. Checked by running the old function beside it over a whole boot plus six fresh dresses (probe `ntarCheck`,
  the old copy and its `bw.ntarCheck` hook since removed): 549 clips, 11,134,202 values, 0 differ. `dress skrim.glb`
  60 → 22 ms alone; the knight's and the farmers' under 16.
- **The bunker's props on three frames** (`buildBunkerProps`, `S._propStage`): the work table and its desk carve, the
  tripod, then the spots' rays down the scan — it was 71–126 ms on one frame of the paced far rest.
- **The undercroft's corridor fit yields** (`fitCorridor` async, `await`ed, a `uSlice` every ~10 ms of probes): 63–66 ms
  pieces of `composeInner` on the far rest.
- `makeMutant` is on `__bw` (probe `dressProf&k=…` profiles a fresh dress).
**Result.** The walk (spawn → castle merchant, 8 m/s, everything loaded): frames over 33 ms 4 → 1, over 50 3 → 1, p99
8.6 → 8.5 ms; the one left is z −858 in dev mode only (the catacombs placed at once; in a real game the 0.7 s build is
fully under the cave-in's black — probe `caveInPerf`: the frame at black 1.00). Checkpoints (`loadall.sh`, one run each,
before → after): playable the same within the run-to-run ±0.4 s (beach-600 3.30 → 3.13, beach-1000 4.35 → 4.04, whale
6.72 → 4.73; tav 7.09 → 7.30); worst frame in the 8 s after: beach-60 113 → 79, beach-900 156 → 85, ucFar 131 → 84, dojo
148 → 52, tav 258 → 56 (that one varies run to run, see 2026-11-13), sewer 92 → 75, dun 93 → 80; frames over 100 ms in
all 19 loads 6 → 2. Music test 14/14.
**Left (and why):** the crab's three 4096² maps (`crab.glb`, the only 4096 maps in the game) go up 88–95 ms each on the
far rest after a keep/tavern checkpoint — one `texImage2D` each; splitting it means uploading under three's texture
handling, and holding them risks the upload landing on the crabs' first frame in the fight. `dress skrim.glb` still reads
66–78 ms under the probe's load (22 alone) and the farmers' 24–66; Elvédor himself at z −530 is 31 ms (a unit with a
saved death: not moved to boot). The tavern's first frame after its black is the 2026-11-13 "Left" item.

## The boot rooms wait for the module (2026-11-17)
`animate()` is kicked at module time (~line 111000) and the boot rooms fire on the first frame past 3 s of page time.
After the merge of 2026-11-17 the module took longer than that to evaluate, so the boot rooms ran on that FIRST,
synchronous call — before `houseWorld` / `elvFieldMesh` (~114000) were declared: a dead-zone error swallowed by the
try/catch, and the puppeteer's house and gully never built at boot. `moduleDone` (set on the module's last line) gates it.
A check that only passes because evaluation happens to finish in time is a race.

## 2026-11-18 — inside a castle, nothing outside it that its walls hide (`cullCastleUnseen`, `CASTLE_UNSEEN`)
The owner: "fix castle performance now. certain sections do not have to load if they cant be seen yet". The castles stand
on the beach, so `cullWorldInHall` never touched them: in the first castle's street all of Castle XIII (102 meshes, 307k
tris), the lighthouse island (109), the vista and the cliff's rock were drawn; in XIII the island, vista and rock.
- Whole groups CAN be seen (`tools/probes.js castleSeen`, each group toggled, pixels compared): from the fort street XIII
  0.86 % of pixels (its towers over the wall), the island 0.5 %. So per MESH: `castleSeenIds` draws every mesh in its own
  flat colour (everything else black, depth kept, no fog, `outputColorSpace` linear and no tone mapping or the ids come
  back scrambled — the first run read ZERO seen), from 17 spots spread over each castle's walk at 1.65 and 4.5 m, 8 yaws x 3
  pitches, every pixel. Never-seen meshes are keyed `group|name|vertices|world middle to 0.5 m` (names repeat) and hidden
  while `inFort` / `inC13`, put back on leaving; cprops and aim spheres are left out (they come and go). A stale key hides
  nothing. Re-run `castleSeenIds` after changing either castle, the island or the vista and paste its KEYS.
- `castleCullCheck`: fort 91 hidden, draws 369 → 340, 11 pixels of 8.5 M changed over 24 views; XIII 113 hidden, draws
  233 → 195, 0 pixels changed. (The fort itself is already hidden in XIII.)
- Fewer props too: the fort's breakables are only on the open street now (34 → 20; castle.md).
- 7.6 MB of never-fetched models moved to `incoming/unused-2026-11-18/` (dark-knight.glb, farmer-farmman/-woodman/-workman.glb).
- **A spinnable crab on the loading screen was tried and taken out** (2026-11-18, the owner: "if it makes the loading screen
  longer dont do it. dont have it for the very start loading screen"). Its own small WebGL renderer over a checkpoint load's
  black, the crab GLB parsed again for it. `tools/loadtime.sh 3`: playable at 5.29 / 4.91 / 4.85 s with it, 5.02 / 4.99 /
  4.52 without — about 0.2 s slower on average (inside the run-to-run spread, but on the wrong side), so it went. Anything
  shown on a load must not parse or upload on the main thread while the load does.

## 2026-11-21 — 123 MB off by gzip, inflated in workers; the opening's stutters; the castles' boot steps
The owner: "can you optimize what we have so far so it runs best as possible make sure nothing changes but better
performance also see if we can get some more space but make sure nothing changes visually or gameplay wise".
- **Measured first** (M4 Pro headless, 1920x1080, GPU-synced): tours `beach:-150` 5.5/7.9/10.3 ms (med/p95/max), `tmp` 2.9,
  `whale` 5.0, `fort` 7.3/9.8/20.1 — none over 33; the CPU share of a frame a fraction of a ms. The king's fight
  (`tools/kingperf.js &parts=1`, the air held at full): 3.6-4.1 ms, and each of its parts (ground mist, ash, shafts, the
  B&W filter, beam/cloud) inside the run-to-run noise when off. GPU-bound and already cheap: the steady frames were left.
- **SPACE: every .glb and moves .json stored gzipped** (`tools/gz_assets.py --write`; 112 files, 359.2 → 235.8 MB; the
  shipped game 450.7 → 326.4 MB by du). Byte for byte the same inside: each compressed at 9 with mtime 0, inflated and
  compared before it was written. Every read of them goes through `bwFetch` → `bwGunzip` (and `bedroom.glb`'s, and the
  dead's `bwGot` path, and `models/viewer.html`'s own gunzip); NOT gzipped: `assets/intro/cut.json` and
  `assets/hud/pipe-hand.json` (read with `fetch(...).json()`). Tools that read them back: `tools/bwio.py`
  (`read_json`/`write_json`, gz-aware, write gzipped); `ntar_moves.py`'s merge and `king_bike_loop.py` use it. **Any
  other packer that reads an asset .glb/.json must inflate it first** (`gzip -dc`, or `bwio.read_bytes`).
- **THE TRAP: the browser inflates one stream at a time.** `tools/gzbench.js`: ~450 MB/s, four at once four times as long;
  the first gzipped build came up 0.9 s LATER at a beach checkpoint (playable 4.71-5.10 → 5.70-5.85). `bwGunzip` now hands
  each file (transferred) to a pool of 2-4 workers (`BW_GZ_N`, `bwGzWorkers`), each its own DecompressionStream; the stream
  on the main thread only if no worker can be made. After: playable 4.60-4.73 s, worst frame after it 35-39 ms (was 21-91),
  none over 50 (`tools/loadtime.sh 3`).
- **THE OPENING STUTTERED 250 FRAMES OVER 25 MS** (`tools/callhitch.js`: START on the real clock to 8 s into the waves; the
  same on HEAD 5561974, a `git worktree` beside it): three stretches — 9-15 s (the world's boot under the call), 39-47 and
  57-69 s (10 a second, steady). `tools/callprof.js &a=&b=` (the sampler inside the slow frames only):
  1. **`icSleeveOut` (mine, 2026-11-20) read four edge lines back off the paint canvas with `getImageData` on every redraw
     of the paint — a GPU canvas: each read a stall.** At the read the paint holds one draw, his frame (`icBlit` returns
     it, `bp`); the same draw is made into one-pixel CPU canvases (`icScanLine`, the transform shifted onto the line) and
     read there. `IC.scanCheck` compares the old read beside it over a whole call: the runs' ends the same in 95 % of reads,
     one device pixel over in the rest, the colour within 1/255 — under the band's 1.2 px blur. (A GPU line canvas differs
     the same way: a one-pixel canvas samples the frame a hair differently from a screen-sized one. Not bit-exact; nothing
     to see.) The 39-47 and 57-69 s stretches: gone.
  2. **`buildFortTorches` → `fortWallAlong` → `keepWallNear`: 475 ms** — eight torches walking 5 cm steps along 4.5 m,
     each step scanning every face in nine cells of the castle's index. `keepWallNear(…, band)`: each cell's faces that can
     answer the band (steep, reaching into lo..hi) filtered once, in the cell's order — the loop sees exactly what it kept.
  3. **`buildFortMask` / `buildC13Mask`'s `morph`: 277 + 179 ms** — a 3x3 square grown and shrunk by a nine-neighbour
     loop. Now rows then columns (a square's max is the max of its rows' maxes; outside the grid still empty). Checked: the
     old and new beside each other on 481 random grids through the same eight passes, 0 cells differ.
  Proved on the game (`tools/fortcheck.js`, this build against HEAD's worktree): the castle mask's checksum over every
  cell and all eight torch lights to 1e-5 m — identical. After: 257 → 65-71 frames over 25 ms through the opening, all of
  them now in 9-15 s (model parses, dresses, texture uploads of the boot: its design, not changed). Worst still ~250 ms.
- **The king's arrival**: one 28 ms frame as his descent began — 32 textures uploading on his first draw. `kingTick`
  hands them to `renderer.initTexture` one a frame from when he is made (`KING.texQ`), while you walk up. `tools/kinghitch.js`
  (his whole descent and 12 s of fight on the real clock): 0 frames over 25 ms.
- Also: Skrim's hook into the beach's SAND WALL (`hookThrow`: the cliff's own mesh down the throw, `surface: 'sand'` —
  a thump and its sand, no clang; whale.md/weapons.md). `tools/hookcliff.js`: thrown at it from 5 m, stopped at 6.8 m.

## 2026-11-21: nothing loads under the call

"intro cutscene lags bad when starting fix this now nothing shhould ever lag": START GAME lit with the near beach in
(`bootLeft`) and the far rest (the lighthouse island, castles, driftwood, throne, their textures and warms) loaded behind the call
from its eighth second — 77 frames over 25 ms, worst 286 (`tools/callhitch.js &spans=1` names them). The title's gate is now
`startLeft` (everything; ~5.5 s more on this machine: near at 10.6 s, all at 16.1) and `icHoldNow` holds for the whole call.
After: 1 frame over 25 ms (29, after the call). Checkpoint loads (`instantStart`) keep the near gate.

## 2026-11-22 — the cellar checkpoint (see beach.md): room 'cel' ranks only its own files near; far rest held while `inCel`
`loadall.sh cel`: 4.6-4.8 → 3.84 s playable; 8 s after, max frame 145 → 20 ms.

## 2026-11-22 — "run perfectly on all computers" (no quality settings: the owner turned that down)

The owner: "do all those except 2 do not ruin the game … i just want it to run well on everything not have to choose
quality settings". So nothing here is a setting and nothing changes the look.
- **Room checkpoint loads**: a checkpoint in a cut room (`BW_CUT_ROOMS`: keep tav uc dojo cat bunker whale deep cel tmp sewer
  dun thr) ranks every file not in its `ROOM_FILES`/`PACK_FILES` at ≥ `BOOT_NEAR + 1`, so the room's own files and the pack's
  come first, and `bwInCutRoom()` joins `bwHoldHere` — the far rest waits while you are in that room (`bwUnitNeeds(url)` lets a
  file through when a unit within 100 m is still waiting for its model). Before → after, s playable (`loadall.sh`):
  sewer 5.19→3.93, dun 4.97→3.52, cat 5.46→4.56, keep 6.47→5.72, dojo 4.69→4.05, whale 4.83→4.26, thr 4.81→4.33,
  tav 7.53→7.20, bunker 7.26→7.01 (those two are near files + look-warm + settle; see their `LT_Q='&tl=1'` timelines).
- **People already there** ("I HATE SEEING THE PEOPLE SPAWN IN"): `castGateHere(r)` after every walk-in placement holds the
  cut's black (`castGate`, up to `CAST_WAIT_MAX` 5 s) until `castLoading(x, z, r)` says every unit in reach has its model and
  clips, then fades 0.35 s; the tavern and the fort/C13 also pre-place (`castHold`). `tools/castrooms.js`: every room whole
  in 0.03-0.80 s (fort 3.1 s on a fresh game).
- **Texture cap** `TEX_CAP = 2048` (`bwCapTextures` in `bwGlb`): a map bigger than that is redrawn at 2048 — at 0.62 retro
  scale no texel of a 4k map is ever seen.
- **Draws** (`tools/trisdeep.js &w=45000&dep=3`: in-frustum meshes by top group and name path; `tools/mushdraws.js`: a group's
  draws by material). One scene render at beach −600 was 278 calls / 552k tris: the pavilion 138 of them (90 materials, one draw
  each after its bake, but the gate's 24 bars and 19 crack decals unmerged — the gate pivot is kept out of the bake for its
  swing, the cracks were added after it) and the bunker hatch 61 (rivets, bolts, slabs, never baked). Now `bakeStatic` on the
  gate's leaf, on `crackG` (renderOrder 1 put back on the merged mesh), on `hatchLid` and on `hatch` round the lid:
  **185 calls**, same triangles. Each prop that swings is baked IN its pivot, never across it.
- **Rooms** (`tools/drawsat.js &rooms=tav,thr&zs=-300`; note `clearRoomFlags` in a probe does NOT hide the room it leaves, so a
  room visited earlier shows in the next one's count — not so in the game, where every exit hides its world):
  - the tavern's two doors were 126 + 60 draws (every plank, strap and nail): `bakeStatic(G, …, { named, ghost, like })`
    in each door's own frame — `opts.like` gives the merged mesh the pieces' name / `frustumCulled` / ghost, `opts.ghost`
    lets a `bwGhost` leaf be baked (the store door's hinge is a ghost so the wall index never holds it);
  - breakables (`tavPiece`: pieces are index subsets over one source mesh's shared attributes) — `furnWhole(grp, pieces)`
    draws each standing thing as ONE extra geometry over the same buffers with the pieces' indices end to end (nothing
    copied), hides the pieces (the smash reads their geometry and boxes, never `visible`; a ray still finds them, the whole
    has a no-op `raycast`), and the whole leaves with the group when it breaks. Tavern tables, throne-room chairs, tables
    and what stands on them (`F.items`).
  Tavern 463 → 278 calls, throne room 293 → 145. `tools/furnwhole.js`: a table and a chair whole, then smashed — 91 gibs as
  before, the group gone, stills alike.
- **Animation is not the cost**: `tools/mixcost.js` timed every `AnimationMixer.update` — 0.01-0.25 ms a frame anywhere (beach
  −900 the worst, five mixers). A half-rate rule for far units would save a tenth of a millisecond and make them step; not done.
  The bone work is in the render (skeleton update), and `cullUnitModels` already hides every mutant outside the view.
- **Memory — the decoded images** (`imgRel`, the biggest thing there was for a small machine). `tools/memexp.js` with `ps` on
  the headless Chrome's processes (the sampler loop: `ps -axo rss,command | grep "$OUT/prof"`, `--type=renderer` and
  `--type=gpu-process` summed, a `MARK` logged at each stage): at the beach after the far rest the PAGE was 5.2 GB (JS heap
  only 1.0), GPU 2.2; with every room 6.8 + 2.9. Every GLB map's ImageBitmap stays whole in the page after three uploads it:
  closing them took the page 5.2 → 3.1 GB. Closing outright is unsafe — readers of a model's map after load
  (`gargCrackStep`, `minoMakeLids`, `tmpMapMean`, `buildKeepLights` on the sail over, the game's `texReady`) and any second
  upload (a clone with other filters, a `needsUpdate`) would get a dead bitmap and draw black. So `bwCapTextures` registers
  each ImageBitmap map ≥ `IMG_REL_MIN` (512) and chains `onUpdate` to stamp its first upload; `imgRelTick` (in `animate`,
  ≤ 2 in flight, every 250 ms) swaps it `IMG_REL_WAIT` (20 s) after that for a HALF-size copy made by `createImageBitmap`'s
  resize (off the main thread) and closes the full one. The GPU copy is untouched — nothing drawn changes; a reader gets a
  real image (they all shrink to ≤ 512 anyway); a re-upload would be half as sharp, never black, and is counted
  (`imgRel.reup`). The keep's 'Fortress' map is exempt (`IMG_REL_KEEP`). Every other reader runs inside its model's own
  load, before any upload (`thrGrade`, the isle's stairs, the well). `tools/memrel.js`, every room: 824 swapped, 2.2 GB
  freed, reup 0, no WebGL error; page 6.8 → 3.9 GB, GPU 2.9 → 1.95 (the crab's cap too). `tools/relfps.js`: real rAF
  through the swaps, 0 frames over 50 ms, max 17 — the same as with it off (`&off=1`, `__bw.imgRelOn(false)`).
- **The crab's maps were 4096** (`crab.glb` parses outside `bwGlb`, so it skipped the cap; the mutants' own parses too).
  Both cap now: 270 MB of GPU for one crab. `tools/bigtex.js` lists anything still over `TEX_CAP`.
- `bwGot` (every downloaded GLB, inflated, kept for re-parses: crabs, mutants, limule copies) is 365 MB over 108 files.
  Letting it go saves 0.4 GB, but a unit spawned later would download again under the room holds — left as it is.
- Two headless runs died ~20 s in with no log of their own (one a context loss → `reloadInto` after 4 s); the same probe
  then ran clean twice, and the swap ran cleanly on its own for 87 s (`tools/relrun.js`). If it recurs, look there first.
- A WebGL `glDrawElementsInstanced: Vertex buffer is not big enough` fires twice at every boot, from before any of this
  (in the first probe of the day): some InstancedMesh's `count` is past its buffer. Not chased.
- Checkpoint loads after all of it (`loadall.sh`): beach-60 4.98, -300 4.56, -600 4.39, -900 4.48, -1000 4.82, bunker 7.08,
  uc 5.28, sewer 3.58, dun 4.02, dojo 4.10, cat 4.72, whale 4.17, keep 5.78, tav 7.10, fort 5.79, c13 4.65, thr 4.34, deep
  4.98, tmp 4.25, cel 3.95. Every held room: 0 frames over 50 ms in the 8 s after; the beach still has its far parses
  (beach-900: 7 over 50 — dressing skrim.glb 61 ms, church.glb 47).

- **The pool ranks a lamp from `LP_SEE` (3) times its range** (2026-11-22, "ANY LIGHT THATS ON SHOULD NOT CHANGE WHEN GETTING
  CLOSER TO IT"): it scored 0 until the camera was INSIDE its range, so any lamp without `lpAlways` lit up as you crossed that
  line. Still ranked by reach on you (nearest win where they crowd); the ease in/out is `LP_FADE` 0.6 s (was 0.25). A place with
  more lamps than slots should hand them to its own shaders: `FOG_LAMPS` (the sewer) or `catTorchU` (the catacombs).
- **TRAP, 2026-11-22: a backtick in a comment INSIDE a GLSL template literal ends the template** — "// from `FOG_LAMPS`" in
  `fog_fragment` was a SyntaxError that took the whole module: a black screen on every load (the owner's "reload from my
  checkpoint … black screen"). After touching a shader string, load the page headless (`tools/bootok.js`) before anything else.

## 2026-11-23 — the call lagged again: the image release ran under it
"the cutscene lags bad when clicking start fix this". `tools/callhitch.js &list=1`: 114-130 frames over 25 ms through the call, worst
59, every 0.25-0.27 s like a clock from ~11 s and solidly from 26 s, none compiling or uploading anything. It was `imgRelTick` (the
2026-11-22 memory pass): twenty seconds after the title's uploads it began swapping each released map's ImageBitmap for a half-size
copy, two every 250 ms — and `createImageBitmap(bitmap, {resizeWidth…})` of a 2048 map costs the main thread 25-48 ms. Held under the
call: 2 frames over 25 ms. Now `imgRelQuiet()`: on the title (`!started`: at once, 1.5 s after the upload, every 120 ms), behind a full
black (`blackoutEl` ≥ 0.98), with the pack or a menu open; never under the call or the intro (`introHoldNow`) or in play. After: 1 frame
over 25 ms through the call and the waves. On the title 109 maps released (191 MB) before START lights; the rest (not drawn yet) wait
for a black or a menu once they are — the memory saved comes a little later in play than it did, the frames do not pay for it.
`tools/imgrelq.js` counts them. NOTE for the next memory pass: anything done to a bitmap on the main thread is a frame.

## The call's "thousand sketches" (2026-11-23, "level the thousands sketches again it still seems loud that phrase")
Word times rebuilt (`SpeechTranscriber`, the Swift in beach.md's call notes): "Dude, I have like a 1000 sketches right here." is
57.6-60.1 s of `assets/intro/call.m4a` — the 2026-11-22 cut (−4.5 dB) was at 44-51 s, which is "a few more days … until Friday", not it.
That line measured −22.8 dB active, peak −4.1 dBFS, the loudest of the call (his others −25.3/−27.3, the caller's −23.7…−28). Shaped by
word (ffmpeg `volume` eval=frame, a piecewise-linear dB curve with ~0.1 s ramps): "Dude" −3, "I have like a 1000" −5, "sketches right
here" −2 → −26.6 dB, peak −9.0; everything else within 0.1 dB; sample-aligned (0 offset); AAC 128k.

## 2026-11-23 — Low graphics, the dynamic resolution on a slow Mac, `?fps`
The owner's game "ran awful" on a 2018 Mac mini (Intel UHD Graphics 630, Chrome or Safari from a GitHub clone) — a GPU
about a twentieth of this M4 Pro. Measured here with `sh tools/probe.sh gpuCost` (`PB_WIN=1940,1120`,
`PB_Q='&fw=1920&fh=1080&ks=0.62,0.42,0.3&modes=high,low&zs=-60,-200,-600&who=1'`): whole frames each waited out with a
one-pixel `readPixels`, against `b.frame(1)` alone for the CPU.
- On the beach a frame is ~4-8 ms: 1.2-4.5 ms ours on the CPU, ~2-3 ms GPU; 160-320 draws and **400-800k triangles**
  (the wreck 131k at z -60, the isle 78k from everywhere — a skyline, kept — a 183k group at z -600, the fort 304k and
  the fish tree 100k near z -1000). Shadows are off; the camera's far plane is 5000.
- **The render scale is only about a third of the GPU.** 0.62 → 0.42 saved 0.7-0.8 ms; 0.3 a little more. Low (0.42 and
  no ground mist) took the GPU share from 2.8 to 1.7 ms at z -600. What is left is mostly vertices.
- **THE DYNAMIC RESOLUTION NEVER MOVED ON A SLOW MAC.** Without `EXT_disjoint_timer_query_webgl2` (Chrome on macOS has none)
  a window only counted as slow with no frame over 60 ms in it — and at fifteen a second every frame is over 60 ms. Now a
  window whose MEDIAN interval is over budget counts as well (a stall moves the worst, not the median).
- **Low graphics** (`gfxLow`, the menu's "Low graphics mode", `beachwalk.gfx` in localStorage, per
  machine, never in `beachwalk.settings`): start at `GFX_LOW_K` 0.42, floor `GFX_LOW_MIN` 0.3, the ground mist's march
  skipped (`FOG_GROUND.w` 0). NEVER on by itself (2026-11-23, the owner: "dont have it automatically on" — it used to pick
  itself where the GPU's name said Intel / SwiftShader / llvmpipe / software; `gfxWeakGPU` is gone). `drsFloor()` / `drsCeil()` replace DRS_MIN / RETRO_SCALE in `drsTick`.
- **`?fps` on the address** puts fps, the frame's median and worst, our CPU share, the scale and buffer size, the setting
  and the GPU's name in the top-left corner. It is how a reading comes back from a machine that is not this one.
- Next, if Low is still not enough there: the triangles (a LOD or a shorter draw for the big scans on Low), not the pixels.

## 2026-11-23 — the potato pass: far detail (LOD) and the hover's near pass
The owner sent a devlog ("Optimizing my Game so it Runs on a Potato", Bloodthief, Godot) and asked for the same here. What
each of its points is in THIS game, so the next pass does not redo the mapping:
- occlusion culling → `cullBeyondFog`, `farProps`, `cullWorldInHall`, `cullCastleUnseen`, `cullUnitModels` (all there);
- baked lighting → no shadows, 6 pooled point lights, emissive-lit scans, `bakeStatic` merges (there);
- enemy path/animation throttles → measured cheap here (`mixcost.js`: mixers 0.01-0.25 ms; off-view mutants hidden);
- shader compilation → the warm system (`warmCompile`, `warmBeachDrawCompile`, `updateHeldWarm`) — there, and the hard part;
- graphics API → WebGL on ANGLE/Metal; `gfxLow` is the menu's "Low graphics mode", off unless ticked (the parent pass, above);
- threaded loading, render-resolution setting, SSAO off → `bgRun` budgets / `texUp` / parse-later, DRS + Low (there).
So the two things done were the two not covered:
- **FAR DETAIL** (`lodTick`, "FAR DETAIL" banner before `bakeStatic`). Big static meshes (≥ `LOD_MIN_TRIS` 3000, not
  skinned/instanced/ShaderMaterial, not the recentring tiles) get vertex-clustered levels at cells `LOD_CELLS`
  (0.06 → 4.8 m), built in a Blob WORKER only when something visible wants one, kept only if a third smaller than the finer
  level; a level is drawn where its cell is under 1 px (2 on Low) from the nearest point of the mesh's box, so DRS dropping
  makes things coarse sooner. **The coarse geometry is on the mesh ONLY between `lodBegin()` and `lodEnd()` round the one
  `renderer.render` in `animateFrame`** — the castles, keep, catacombs and island build their wall indexes from the meshes'
  geometry from 250 m out (`fortWallsStep`), so a lasting swap would have given them walls of blocks. A still taken with
  `renderer.render` outside the frame draws the whole shapes; wrap it in `__bw.lodBegin()/lodEnd()`. Measured
  (`tools/lodcost.js`, 1920x1080, M4 Pro): triangles z -60 558 → 459k, -450 732 → 586k, -600 607 → 399k, -900 781 → 622k;
  on Low at scale 0.3: 559 → 406k, 733 → 552k, 608 → 387k, 781 → 573k. ~190 meshes found, 38-94 levels kept, built in
  0.5-1.1 s per stretch, no frame over 33 ms while building (worst 27-28 ms, once). Stills on/off differ only where the surf
  moved between them. The M4's GPU time does not move (it was never vertex-bound) — the saving is for the Intel GPUs the
  Low graphics pass found vertex-bound. `?lod=0` / `__bw.lodOn(false)` for an A/B; `__bw.lodS()` for the counts.
- **The sea is NOT coarsened on Low**, deliberately: its 115k triangles are the biggest single mesh, but a coarser grid was
  built and reverted once already (its horizon becomes a staircase), and the owner's look comes first.
- **The hover's near pass** (`hoverNearScan`, before `updateHover`): the crosshair ray was cast at every interactable in the
  game every frame (~8 % of our CPU at z -300). Now every 8 frames, or at once on a 2 m camera jump, each is marked `_far`
  when no mesh of it comes within its reach + 3 m; instanced/skinned meshes are always asked. `tools/hovernear.js` (A/B with
  `&off=1`): 95 placements, the same hover at 93, the other two a mirrored pair = run-to-run noise (a filter can only remove a
  hover). After: `updateHover` is out of the profile's top 40.
- Left: steady-state CPU is now mostly three's per-draw cost (`renderObject`/`setProgram` 30-45 % of samples) — draw calls,
  which the earlier merges already cut; the next lever there is more merging, not throttles.

**Nothing circular in `userData` (2026-11-23, "i cant pick up a shell").** The far-detail pass marked each mesh on its list
with `userData.lodE` = its entry, which points back at the mesh. `Object3D.clone` copies userData through
`JSON.parse(JSON.stringify())`, so cloning any such mesh threw "Converting circular structure to JSON" — and the pickup
hand (`handGrabGhost`) clones what it takes, so the reach died mid-frame and nothing the walk had registered could be
picked up (no prompt problem: the hover still said "Take the shell"). The list now lives in a WeakSet (`lodReg`). Rule:
anything bookkeeping keeps about a mesh goes in a WeakMap/WeakSet, never in its userData. `tools/shellpick.js` takes
the beach's shells headless; the frame error shows in `chrome.err` as `[bw] threw inside frame`.

## 2026-11-24 — lag in the castle fight (`tools/fightlag.js`)
The owner: "look for any lag too and eliminate it in this fight". The garrison's natural fight with you killing a man every 0.7-2 s
(real katana swings, mostly heavies), every frame timed on the OUTER clock (the probe's `__clockOn` fakes the game's `performance.now`)
and the JS sampler (`new w.Profiler`, the dev server's `Document-Policy: js-profiling`) over the run.
- **No frame over 25 ms in 75 s** on this machine; the game's JS is ~1 ms of a 4-5 ms frame (render the rest). `updateSpray` is the top
  self entry (~0.16-0.2 ms a frame) — small. The other session's `blowSurface`/`cutTris` (~0.4 ms a kill), `ragThroeStep` (inside
  `updateMutRagdoll`, ~0.05 ms a frame) and `worldDrawnHit` (not seen) do not show as spikes.
- **WHAT GREW: THE DRAWS.** `renderer.info` with `autoReset` off (a frame is several renders; the last is a 1-call pass): ~410 draws at
  the start, ~490 after 16 kills, and the 95th-percentile frame went 4.6 → 9.4 ms over the minute. Every chunk of meat and bone stayed a
  mesh of its own for its whole life: the rubble (`sleepGib`) only took pieces with `bleed === false`. Now settled gore folds in too after
  a second at rest (not a crypt's crumbling bone), and the rubble is keyed by how a material LOOKS (`rubbleMatKey`: type, colours, maps,
  finish), not its uuid — each gore piece carries its own copy of the same meat, so keyed by uuid every chunk was still a rubble mesh of
  its own (83 after 12 kills). After: loose gore pieces 79 → 2-5, the 95th percentile 6.0-6.6 ms over the same minute.
- Left: the castle props' broken pieces (`cpAddBody`, capped at `CP_MAX_BODIES`, kickable on purpose) are each a draw.

## 2026-11-25 — `worldDrawnHit` cheap: the water ball's lag
"the water ball lags the game when shot". `tools/sealag.js` (real time per frame from the probe page, the game's clock fake): one
`worldDrawnHit` was 12 ms on the beach and 39 ms in the first castle — it raycast the whole scene and dropped the sea and the sand
AFTER testing every triangle of them; the free ball asks it every frame (frames 2-5 → 18-45 ms, a first throw's worst 106), and the
hook's throw three or four times. The castle's three big meshes (118k/54k/28k triangles) and a 115k shader sheet were 35 ms. Now
`wdCandidates` (the shown, drawn, still meshes, swept every 0.5 s or on a change of place; never the sea, sand, creatures, what
you hold), a bounds test first, and any mesh of `WD_BIG` (6000) triangles or more asked through its own world-space triangle grid
(`wdGrid`, built once, rebuilt if it moved; `wdGridHit` marches the line half a cell at a time, Möller–Trumbore with three's side
rule, the face's local normal and material handed back as three's would be, for `stampScar`). Grids built under a black
(`wdWarmGrids` from `cpTick`: the boot, a castle's cut). After: the call 0.01 ms on the beach, 2 ms in the castle; a flying ball's
frame 3 ms (beach) and 8 ms (castle) against 2.5 and 4.6 with none. `hookghost.js &at=fort&walls=1`: the same answers (1 of 1264;
0 short, 0 through).

## 2026-11-25 — "glDrawElementsInstanced: Vertex buffer is not big enough" was the warm-up's
Twice a session in the console. The shader warm-up (`walk` in the warm pass) shows every mesh once and gives an InstancedMesh
with `count` 0 a count of 1 so it compiles; a batch BUILT for no instances (`instanceMatrix.count` 0) has no first instance and
the driver refused the draw. It asks only one whose buffer has room now. `tools/glerr.js`: 0 refused draws after. To find WHICH
draw a GL error belongs to, set `localStorage.bwGlDbg` before the load: every `renderBufferDirect` is followed by
`gl.getError()` and the offenders land in `window.__glErrs` (slow — a probe's switch only).

## 2026-11-26 (night) — far detail goes coarse half as soon on a textured mesh
"i see the textures of this cave spawning in": a coarse LOD level averages its merged vertices' UVs, so a painted surface smears,
and walking up the finer levels came in one by one — the texture visibly arriving. A mesh with a `map`/`emissiveMap` is measured at
half its distance (`e.tex`), so its levels change where a cell is under half a pixel. NOT confirmed on the owner's cave (which mesh
it is was not identified); `?lod=0` in his pane is the A/B if it is still seen.

## One program for a whole building, and the harness's paced stalls (2026-11-27)

The rebuilt pier first had a program per kind of surface and every lamp's visibility traced inside the pooled-lights
loop (inlined 6 x 4 times). Walking onto the deck under the harness's stepped pacing (`__adv` with a `sleep` every 60
frames) gave 300-450 ms frames — no new programs, no warm steps pending, GPU 0.7 ms a frame stationary. Bisected: hiding
the pier OR the sand removed them, and so did switching off ANY ONE part of the pier shader. Two fixes made it light
anyway: one `customProgramCacheKey` for every pier/boat material with the differences as a per-material uniform
(`uKind`), and each lamp traced once a fragment before the lights run, asking only what can stand in its way. BUT the
honest measure is the game's own rAF loop (`dockRaf`): there it is a flat 16.7 ms all the way in and through the shed,
identical to the old build — the stepped spikes were the pacing meeting a heavy frame, as the harness note warns.

## 2026-11-27 — the effects budget (`FX_Q`, `setFxLevel`, `fxBudgetTick`)

The owner: "optimize all of it to run good on all computers", after a day that added the live water (`WSIM`), 40 moon
casters out to 240 m, the breakers, and spray sprites up to 220 px. Those scale by ONE level, `FX_LEVELS`:
- **high** (the look): field 512² / 0.2 m / 60 steps a second; casters 40 to 240 m; spray all, biggest sprite 220 px;
  breakers on; the wreck's hold mist 12 steps.
- **mid**: field 256² / 0.4 m / 30 a second (the same 102 m; the step's C², damping and foam decay rescaled by its dt); 18
  casters to 160 m; 60 % of the spray, each a little bigger, sprites to 120 px; breakers on; mist 7.
- **low**: field off (`addRipple`'s analytic rings take every push, as before the field); 8 casters to 110 m; 35 %
  spray, 70 px; breakers off; mist 4.
- The menu's Low graphics mode sets 'low' (`setGfx`). Otherwise it starts 'high' and `fxBudgetTick` (from `drsTick`'s
  1.5 s window) steps it DOWN only when the dynamic resolution is already at its floor and two windows in a row are
  slow, and back UP one after eight easy windows at the scale's ceiling, never within a minute of a step down. The
  render scale and the Low graphics mode are untouched by it (the owner said Low must not turn itself on).
- **The field's loops are gated**: a texel tests the splash list and the wall list only inside each list's bounding box
  this step (`uSB0`, `uOB0`), and breaks at the live counts (`uNS`, `uNO`) — most of the field skips both.
- `rowboatLines` re-lays her lines four times a second at most (each is a new tube).
- Measured (`fxCost`, 1920x1080, M4 Pro, whole frames with a 1-px readPixels): surf 8.3 / 9.2 / 8.2 ms, jetty
  6.9 / 7.4 / 6.5, wreck 11.6 / 11.7 / 10.4, her hold 9.7 / 8.2 / 7.3 — on this GPU it hardly matters. Under SwiftShader
  (`--use-angle=swiftshader`, a stand-in for a weak machine: copy probe.sh with the flag) at 1280x720 / 0.42: surf
  210 / 184 / 178, jetty 223 / 191 / 161, wreck 346 / 324 / 292, hold 355 / 319 / 297 — low takes 15-28 % off the
  frame. **SwiftShader drifts ±20 % run to run, so it cannot rank single knobs** (`fxKnobs` tried: order effects swamp
  it); use it for whole levels only. `fxAuto` checks the stepping; `wadeSim&fx=mid|low` the look of each.

## A browser's frame cap is not a slow GPU (2026-11-28)

The owner's M5 in Chrome sat at exactly 33.3 ms a frame with 5 ms of game work: Chrome's Energy Saver caps a page at 30
fps. A Mac has no `EXT_disjoint_timer_query_webgl2`, so the fallback reading ("long frames, little CPU") called it GPU-bound,
stepped the scale to 0.45 and remembered it, and at the floor the effects budget would have followed. Now, with no GPU
timer, every step down is a TRIAL (`drs.trial`): the next window must be 8 % quicker. If it is not, one window at the floor
is tried (frames come in whole refreshes: a 24 ms GPU stays at 33.3 after one 10 % step and only makes 16.7 two steps
down). If the floor is no quicker either, the step is undone and that interval is the browser's pace (`drs.paced`). While
frames sit at the pace nothing steps down, and a step up that keeps them there counts as room, so a level lost to the cap
comes back. The pace is forgotten when frames get 15 % under it, or after 5 min. `?fps` shows "browser caps at N fps".
`drsCap` (tools/probes.js) feeds synthetic frames. Results: a cap from 0.62 stays at 0.62 / high; a cap from a remembered
0.45 climbs back to 0.62 in about 35 s; a 24 ms GPU settles at 0.51 (60 fps); a 60 ms GPU goes to 0.42 with effects low;
60 fps never moves. Probe trap: reset `drs.t0` between synthetic runs, or the window never closes until the old time passes.

## 2026-11-28 — the near sea's fine strip (`oceanFine`) costs nothing measurable
66k triangles whose vertex shader runs the coarse sea's facet (4 × `oceanWave`), two breaker fronts and a field fetch, drawn
with the sea's own fragment shader where the coarse sea now discards. `waterRaf` (real rAF loop, headless): rocks, jetty and
wreck all 16.7 ms median, worst 17 — as before. One more program (the `OCEAN_FINE` variant), compiled at boot with the sea.

### Cutscene hitches: the whale's farewell (2026-11-28)
The owner: "it was super laggy during the whale cutscene. and other cutscenes fix it to run better."
- `whaleRaf` (probes.js) runs a cutscene in REAL time (&cut=crow for the crow's flight; &dev=0 so nothing is skipped):
  - frame intervals every 2 s;
  - each frame's own cost with the GPU folded in (`renderer.render` patched to `gl.finish()` after it, read off `drs.rec`);
  - every frame over 25 ms split into render+GPU and update;
  - a JS Self-Profiling trace (`new w.Profiler`) cut to each heavy frame. `serve.py` now sends `Document-Policy: js-profiling` for
    `/tools/probe.html` too. Effective sampling on this Mac is about 10-16 ms, so a 60 ms frame gets 3-5 samples, and
    inlined callees fold into their caller (it named `cpScanSite` for what was `cpFeatNear`);
  - `bwLag` spans at 8 ms and over.
- On the owner's M5, headless at 1600×1000: about 5 ms of work a frame through the farewell and 3 ms through the crow's flight.
  The lag is HITCHES, not a slow average. Found and fixed:
  1. A 58-66 ms update at farewell t ≈ 8.7 s: `cpTick` → `cpBuildSite('fort')` → `bzSettle`, run whole on the frame the
     castle's props were first ready. Inside it, the first `cpFeatNear(fortWorld)` built its set from every vertex of the
     doors' meshes. Now `bzSettleSteps` is a generator sliced 3 ms a frame (`bzSettleSlice`, a yield per brazier and per ring
     of its search). It builds the set first with `cpFeatStep`, 4000 vertices a step. `cpFeatNear` still builds whole if it is
     asked first. Same result: features 636, fort 9 scenes / 24 props.
  2. Four 26-38 ms renders at t ≈ 13 s: the castles' prop batches (`castleProps_fort`, `_c13`) were compiled on the frame they
     first came into view (`WebGLUniforms` / `onFirstUse` in the trace). `cpBuildSteps` now calls
     `renderer.compileAsync(site.group, camera, scene)` right after `cpBatch`. three's `compile` takes materials from
     `scene.traverse`, so a hidden group is compiled too.
  3. The court scan (`cpScanSite`) checks its 2.5 ms budget inside each row as well as between rows. A row is up to 200 spots.
- What is left: the 63 ms at t 2.67 is `wfPlaceOut` and its `renderer.compile`, under the black, where it is meant to be.
  There are single 30 ms frames at 8.9 s (a tribe unit's `hitLodWarm`/`measureGaits`) and 18.2 s (a buffer and texture upload).
- `cpBuildSite` records a slice over 12 ms in `bwLag` as `cpBuild <id> <phase>`.

## 2026-11-26 (night) — every checkpoint's load: what a black waits on that is not where you are
The owner: "do an over all performance pass now with everything new. make load times as short as poissible all checkpoints".
`tools/loadall.sh` (23 checkpoints) before and after, playable s (one run each, ±0.4 run to run): **c13 12.12 → 4.97**,
**beach-900 8.42 → 4.31** (worst frame after 202 → 43), beach-300 4.76 → 3.85, beach-60 5.24 → 4.93, tav 6.52 → 6.89 (its
256 ms first frame after the black → 40: the route grid, tavern.md), the rest unchanged within noise (bunker 6.9 — its black
lifts ~4.2, then the Dealer's greeting; fort 7.1, keep 5.5). The gate's timeline now says WHY: `bootGateS()` gives `owedWhy`
(which warm), `here` (the camera, each warm's distance, `warmOwedHere`'s answer) and `castWho` (who the cast gate waits on and
for what: `nomodel`, `parLate`, `clipsN`); `tools/loadall.html` prints them in `&tl=1` timelines (`O[…]`, `cast[…]`).
- **A CHECKPOINT WAITED ON WARMS A KILOMETRE AWAY.** `warmOwed()` holds the black until the drain's, the pavilion's, the bunker's
  and the undercroft's warms are done — Castle XIII and the beach at -900 sat on the BUNKER's (its model ~100 files down the parse
  queue). `warmOwedHere()` (checkpoint loads only, `instantStart`): each holds only within `WARM_NEAR_R` 280 m of you (the bunker
  also when `inBunker`, the undercroft within 400 m of `UC_X/UC_Z`); a first load from the title still waits for all.
- **THE CAST GATE WAITED ON THE FAR CHAIN.** `castBootOwed` holds the black (to `CAST_WAIT_MAX` 10 s) until everyone within 45 m is
  whole; `castLoading`'s `bwSoon` moved their DOWNLOADS up but their PARSES stayed at the back of the far chain. `makeMutant`: a
  body made within 60 m (a square, as the gate asks) of the save's spot (`BW_FROM.pos`, new) is `urgent` — parsed on the near
  chain — and a farmer's five mocap packs (`FARM_MOCAP`) are `bwFetchSoon`'d. A unit made at one place and stood at another says
  where it will stand: `mutMakeAt` (the gargoyles are made 60 m off for their save keys, then perched).
- **Tried and backed out**: holding the far parse chain while the black counts its settled frames. The look round needs the
  castles' files, which are ranked far while being in view — c13 went 8.2 → 13.3 s.
- **Left**: the fort's last ~1.5 s is the castle props' site build (`CP.sites.fort.built` in `bootLeft`) after their near files
  are in; the tavern's ~1 s is the drinkers' bodies (`tavCastOwed`).

## 2026-11-27 — the Windows lag at Elvedor's: 500-600 draws a frame, the glass churning its program

The owner, on a Windows PC: "there was some lag especially near the cellar walking from the swing at elevedors". Probes:
`tools/elvwalk.js` (up the gully ON FOOT — the lot refuses a camera put into it: `elvInLand` clamps it back to the last spot,
so a probe that teleports measures the beach under the cliff; `&prof=1` the JS profile; per stretch the median frame, the
frame's REAL draw calls (`renderer.info.autoReset = false` and `reset()` before the frame — with autoReset the last render is the
dither pass, "1 call"), triangles), `tools/drawwho.js` (what the calls are, by top-level group), `tools/housewhy.js` (what kept a
house mesh out of the bake), `tools/matchurn.js` (materials whose `version` moves every frame, the stacks that move it, and every
transparent double-sided material), `tools/housestill.js` (stills, walked in).
- **Draws**: 500-600 a frame across the lot against ~95 on the beach; the house alone 376 (its GLB is hundreds of little NAMED meshes,
  which `bakeStatic` skips by default). On Windows WebGL runs through ANGLE to Direct3D, where a draw costs the CPU several times
  what it does on a Mac. Now `bakeStatic(root, keep, { named: true })` as a warm step after the doors/panes/props (kept out: glass,
  the toilet `name0001`, the cupboard `name38`, the doors `name22`/`name56006`): the house's model 247 → 95 meshes. And the puppet on
  the upstairs back bed (~120 parts, drawn through the walls) is skipped outside the house further than 6.5 m (his parts' `visible`,
  never his root's, which is `elvStage`'s). The walk now: 130-320 calls (was 500-600).
- **THE TWO-PASS TRAP**: three draws a material that is `transparent` and `DoubleSide` (and not `forceSinglePass`) TWICE, setting
  `side` and `needsUpdate` around each pass — every draw re-derives the program (`getParameters`, `getProgram`). The house's window
  glass did it 40 times a frame, its floor decal 30. Flat things look the same in one pass: the house's transparent double-sided
  materials get `forceSinglePass`. Profile after: `setProgram` ~23 % → under 2 % of the frame, `getParameters` halved. 110 materials
  in the whole game are in that trap (bottles, jars, syringes — closed volumes, where the two passes are wanted, drawn only near):
  left as they are; `tools/matchurn.js` lists them.
- **First-draw compiles**: the house and the bed puppet are shown only once their programs are in (`warmStep('house shown')` /
  `'house puppet shown'` after their `warmCompileOwn`; 4 s at most). Headless Chrome compiles synchronously however it is asked, so
  the 46 ms frame at the gully's foot where the puppet's GLB arrives (`dress puppet.glb` 18 ms + its 8 programs) still shows in a
  probe; on Chrome with `KHR_parallel_shader_compile` (Windows ANGLE has it) `compileAsync` no longer blocks — not measurable here.
- Frame on this Mac along the walk: median 8.0-8.3 ms either way (it is not CPU-bound here); the gain is what a weak CPU and ANGLE pay.
- Low graphics stays opt-in (the owner, 2026-11-23); the dynamic resolution steps down on ANY slow GPU, not only a Mac's.

## The VFX pass: first-trigger costs (2026-11-27)

`tools/fxhitch.js` (`&only=` list) triggers each effect twice on the open beach in front of a farmer, with the loop frozen. It
reports the trigger call's own time, the worst of the next 13 frames on the real clock, and programs / textures / geometries
added. Headless frames run ~2 ms there, so anything over ~8 ms is a stutter.
- **`renderer.compile` in r160 compiles HIDDEN objects too.** Its material loop is `scene.traverse`, not `traverseVisible`
  (only the lights are gathered from visible objects). A warm that compiles a group while its effects are `visible = false`
  is NOT wasted: the whale farewell's `renderer.compile(scene, camera)` and the temple's `renderer.compile(tmpWorld)` do cover
  their hidden effects. What a compile does not do is upload geometry or textures (`renderer.initTexture`).
- **A disposed material frees its program** when it was the program's last user. Immobilize made its three shell materials
  per hold and disposed them on release, so EVERY cast compiled 6 programs (14-20 ms). They are pooled now (`artMatsFree` /
  `artMatsTake`; `artWarm`'s warmed set is the first one handed out): the second cast adds 0. Anything made and thrown away
  per use with a material of its own has the same trap.
- `kickShatter` posed every triangle corner through `getVertexPosition` (a 4-bone skin each time), with 3 new vectors per
  triangle and a string key. Now each vertex is posed once into a Float32Array and cells are keyed by number, counted from
  the body's middle so far-off rooms don't overflow the key. The kick itself measures 6-10 ms. `glassWarmFor(u)` compiles the
  shards' two-sided clones when the gold takes hold (held is the only way to be kicked to glass); +0 programs on the kick.
- The king's light ball (canvas, texture, sprite material) is made in `kingDeath` while he falls (`kingBallMake`), with the
  texture uploaded then, instead of on the burst's frame under ten severs and 46 gibs.
- Everything else measured costs nothing (+0 programs, frames at baseline): sparks, SKSP, zaps (pool already present after
  the first; its 48 meshes reuse one program), mace ring, trader flash, the CSS flashes.

## The castle fight on the real loop, watched (2026-11-27, `tools/autoplay.js`)
The owner, having played the first castle on Jolt: "its laggy as hell the bodies are flying all crazy … they glitched when immobilized it
felt sloppy … tune this for way better performance". `tools/autoplay.js` plays the farmers' fight on the REAL loop in a tab of its own
origin (`http://127.0.0.1:4173`: its own localStorage, so never the owner's save; muted). It runs at the nearest man, kicks, jump-kicks,
swings if armed, puts one in the gold every 14 s and kicks him, and picks up and throws a prop every 15 s. A corner readout shows the
frame; every frame over 33 ms goes in `__ap.log`.
- **Booting it in a real tab:**
  - `beginGame` may reload the page (into the game, with `beachwalk.skipIntro`), so it is offered once every 2 s.
  - Placing yourself in the castle before the load has finished (`bootLeft().parsing` 0 and not `frozen()`) held the black for
    good. The far parses never came. The autopilot waits for both.
- **Before** (80 s, 8 kills): mean 10.2 ms, worst 321 ms, 7 frames over 33.
  - 321 ms came 0.34 s after the gold on a farmer: his outline's programs on his own skinned meshes, plus his shards' two-sided
    clones (`glassWarmFor`, `compileAsync`), compiled then. A browser without parallel compile (Safari?) blocks on it.
  - 258 ms came when a thrown melon broke: its fracture cut (`cpFracture`, once a kind) plus its pieces' programs (a plain mesh in
    the prop's own material is not the instanced program).
- **Fixes:**
  - `dressMutant` queues `warmStep('castle gold <kind>')` once per castle kind (`fxWarmedKinds`). `fxWarmUnit` builds his shells
    (`artOutline`), compiles them and his glass synchronously (`glassWarmFor(u, true)`), and puts them back in the pool.
  - `cpBuildSteps` queues `warmStep('castle breaks <site>')` → `cpBreakWarm`: every standing kind's fracture cut both ways, and a
    plain mesh in each of its materials compiled.
- **After** (80 s, 8 kills, 6 golds, 2 throws): mean 10.1 ms, worst 75 ms, 3 frames over 33. Two are at the fight's first 1.5 s
  (the doors), the third is 40 ms. No stall on any gold or break.
- `sh tools/loadtime.sh 1 <out>` with `LT_Q='&at=fort'`: playable at 6.50 s, the loading screen up from 0.23 s.

## 2026-11-28 — the far rest held off the cutscene's first seconds (`introHoldUntil`)
"fix the lag when pressing start game and the cutscene starts". Headless (`tools/startlag.js`, START pressed on the real loop the moment
it lights): 0 frames over 33 ms in 8 s, worst 19-22 ms — the boot was done. His own tab's record (`lagTime`) showed the far rest's parses
and warms (keep.glb 81 ms, driftwood 130, the wreck's physics mesh 167, a 358 ms frame) in the seconds START is pressed in. For 5 s after
START (`INTRO_HOLD_MS`, not on a checkpoint's `skipIntro`) every far parse waits in `bwCastleHeld` (released by its 400 ms interval) and far
warm steps wait in `warmRunStep`. Not measured on his machine.

## The playthrough pass (2026-11-28, the owner: "PLAY THROUGH THE GAME AND ELIMINATE ALL LAG")

- **Elvédor's trail at the pavilion (z −486), 276 ms → none over 37 ms.** `buildElvTrail` did its rays, its per-vertex floors and its
  128×1024 mask in one frame. `queueElvTrail()` now queues them as warm steps: the mask (`elvTrailMaskStart` — the footprints;
  `elvTrailMaskRows` four bands of 256 rows; `elvTrailMaskEnd` — the texture), the rows ten at a time (`elvTrailRows` into
  `_elvTrailRow`), then `'elv trail build'`, which only makes the geometry, material and mesh. The mask draws the same seeded
  `mulberry32(70221)` values in the same order (the noise's cells are drawn lazily in the pixel loop, row by row), so it is the same mask;
  `elvTrailMaskWhole()` is the old one-frame path for a build that arrives without the queue. `tools/perfwalk.js&z1=-760`: max 36.8 ms,
  2 frames over 33 in 11,633.
- **The sail into the keep: the cut's frame 3.3 s → 0.87 s** (the black held ~4 s against its 1.6 s). `buildKeepLift` measured the jetty
  under the car with 280 `Raycaster` rays against every mesh of the island, unaccelerated: 2.3 s. They are `keepDrawnFloor` on the walls'
  own triangles now (the same drawn surface, steep faces left out) — the same jetty top to the micron (802.6923 both ways). And the weld
  is cached per position buffer: the eight stores and the crate share Object_14's 63,536 vertices and each welded them all again
  (~15 ms apiece). `tools/keepsail.js` (the real sail, frames against the black).
- **The castle after a cut or a checkpoint: 40–75 ms frames in its first second.** Two causes. `cpScanSite` asked the clock once a ROW
  (a thousand spots of wall queries across a castle) — now at every spot. And the props' batches went up the frame the job finished and
  compiled four programs on first draw — now hidden, compiled by a warm step (`'castle props <id>'`, which holds the chain until the
  driver has them), then shown by the next step, four seconds at most (`site.showBy`, `cpTick`). Two ~50 ms frames are left in the first
  second, ~10 ms of script in them: the GPU. `tools/roomcut.js&room=<keep|dojo|bunker|whale|fort|sewer|deep>[&prof=1]` — every
  `ROOM_BACK` room's cut on the real loop: the place's own ms, slow frames under the black and after it, new programs after it.
  All the others: nothing slow after the black.
- **The tavern's door: the black holds 2.65 s** for `buildTavern`'s ~0.95 s frame (torches' wall rays ~280 ms, the window's cut
  ~270, the keep's outside ~180, the view's capture ~140). The rays' `seen` Set is a stamp on the index now (`wallStamp`) and the window
  skips meshes whose box misses every region it asks about — both exact, and worth only ~80 ms: the cost is the triangle tests. It is
  an ordered pipeline (each step reads what the one before rewrote), so it was not moved ahead of the door. Nothing slow after the black.
  `tools/tavcut.js` (in and out, the real cut).
- The castle draw warm (`'castle draw k'`, six scissor slices) and the units' texture warm (`'unittex <kind>'`) did not change the
  dev-mode walk's z −858 hitch at the fort gate (819 ms, limbs.glb's programs): a real game reaches the gate by its cut.
- The JS self-profiler's samples here come ~10 ms apart whatever `sampleInterval` asks: count samples × 10 for ms.

## 2026-11-28 (night) — every place on Jolt, and what props rest on (`JROOM_MORE`, `jroomMoreTick`, `jroomRelease`, `jphPropFloor`)
"DO 1 AND 2". 1: the dojo, the bunker, the sewer, the church (`uc`), the temple, the whale's belly, the puppeteer's house, the lighthouse
island and the pavilion (`pav`, added for "FARMERS … CLIP THROUGH WHEN KICKED") build a `JROOM` the first time you are there
(`jroomMoreTick` from `jphTick`), through `jroomBuild`'s new `meshKeep` (`jroomMoreKeep`: no shader/points/line/depth-less/see-through
material, nothing named water/fluid/sea/sky/fog/mist/shaft/beam/glow/flame/fire/smoke/cloud/bubble/plank/halo/ray/dust/spark/drip), and let
it go 8 s after you leave (`jroomRelease`: its ragdolls freed as they lie, its boards (`d.jbRoomKey`) off Jolt, the build cancelled if
mid-way). Everything asking `JROOM` (`jphSolidIds` → the throw sweep, `magJoltSolid`) works there. Measured: cuts into the dojo (41k
triangles, 82 ms), bunker (105k, 208), sewer (252k, 533), whale (355k, 678 ms) — all under the black, nothing slow after it
(`tools/roomcut.js`); heap free after the whale 94.6 → 99.6 MB once let go (`&leave=1`). Throws through a drawn face
(`tools/joltuse.js&part=throw&room=…`): sewer 29 → 2 of 29, dojo 5 → 2, bunker ~same (its cupboard doors). Bodies in those rooms are still
the old ragdoll (`jroomHere` unchanged) — not measured yet. The pavilion's shut gate is a body of its own while shut (`jroomPavGate`).
2: `PhysProp.step`'s room floor (`bunkerFloorAt`) defers to Jolt's drawn floor under the body (`jphPropFloor`, past steep faces): never
lifted up through a ledge by a grid storey over it, and onto a drawn rug/board up to 0.3 over the grid. Tavern throws through a face
11-13 of 32 either way (noise): its effect is on resting, not on those.

## 2026-11-28 (night) — doors on Jolt, the bunker's cupboards, Castle XIII's ground (not needed)
- `JDOORS` / `jdoorsTick`: the tavern's door and storeroom door, the dungeon's gate, the dungeon's door in the pavilion's yard (`pav`), the
  island's door — each a body of its own from where its leaf stands, made after two still checks, dropped while it moves or is hidden,
  in its room's `bodies` (so `jphSolidIds` and `jroomRelease` know it). `tools/jdoortest.js &room=tav|dun|pav [&off=1]` throws at each
  door from 8 ways and counts crossings of the door's OWN faces (the first measure, "ended past its middle", counted glances and the
  open doorway): 0 either way at the tavern's (it was already a hand-added body), 0 at the dungeon gate and the yard door.
  The generic "anything named door/gate/pivot" search found a character's rig bone (`CC_Base_Pivot`) and missed the keep's door (drawn
  in its model): doors are listed by the game's own names.
- The bunker builds with its own `moving` (`JROOM_MORE.bunker.moving`): its cupboards' `DoorsVents` never open — throws through a face
  15 → 10 of 36; what is left is stones creeping into cabinet bottoms at rest (under the sweep's 2 m/s).
- Castle XIII's plateau is cut away by the fort mask exactly where its courts are, and the paving there is the castle model's, which
  `JROOM.c13` holds: the "throws through the ground" there were the probe's ray meeting a plateau that is not drawn. Nothing added.
- Bodies: bunker on Jolt, whole bodies through stone 0 (two flagged were a hand through another farmer and a foot through a blood jar);
  the Dealer's opening line froze every kick until `endDialogS()` (`frozenWhyS()` names what holds the world). The temple's sweep finds
  no wall from its open-desert spots and its one fighter is a boss (never on Jolt): not measured.

## 2026-11-28 (late) — what Jolt costs, piece by piece, and what was cut (`tools/jperf.js`, `jpt`/`jperf`)
The owner: "check all the jolt additions are working properly and to there full potential … optimize what we have so far i dont want
frames dropping and lag." Every Jolt piece is timed when `window.__jperf = {}` is set (`jpt()` / `jperf(name, t0)`, on the REAL clock —
`window.__realNow`, the probe's clock is fixed). `tools/jperf.js &scene=idle|beach|tav|keep|fort [&again=N]` prints frames (median, p95,
worst), each piece's calls/total/worst, and the three longest frames with what of Jolt's was in each. What was found and done:
- **Idle.** The tavern asked Jolt for the floor under 37 resting props every frame, and a store-room door's body that would not build was
  retried every frame. Floor answers are cached per prop until it moves (`_jfC`); `jdoorsTick` runs every 4th frame and remembers a
  failure until the leaf moves; `jphSolidIds` is keyed by a number (with `JPH.solidVer`); `jphFloatStep` asks the wave only for what is
  near the sea and skips what is asleep and dry.
- **The sand patch** (`jbsEnsure`) was 7.5-9 ms on the frame of the first kill or the first stone to land: a 6,272-triangle mesh, of which
  Jolt's own weld-and-tree was 6-7 ms (`tools/jbstime.js`: heights 0.5, triangles 0.1). It is a Jolt HEIGHT FIELD now (`jbsField`, 64
  samples a side over the same 28 m): 0.9 ms (2.5 the first). Checked once with five rays that it lies where the heights say; the mesh
  stays as the fallback (`JPH.hfBad`, `__jhfOff`). Bodies settle the same on both (`tools/jragblow.js &men=7`).
- **Triangles go straight into Jolt's heap** (`jphTriFill`: nine floats at a measured stride, 44 bytes; read back once through the
  binding) instead of 13 binding calls a triangle. About 1 ms of a 6,000-triangle build — Jolt's own build dominates, so this is small.
- **The first thrown body paid for the rest**: the step after the first kick was 12 ms, the same kick again 4 (`&again=3`) — the browser
  readies wasm code the first time it runs. `jphWarmRag` (warm step `'wreck physics bodies'`, 9 ms under the load) throws a jointed
  chain, two boards and a hull at a floor and a wall 700 m under the sea and removes them. First tavern step now 8.7; none of the three
  longest frames is Jolt's.
- **Steps on a slow frame**: at most 2.5 frames owed (`JPH_ACC_MAX`), and after a step over 5 ms (`JPH_STEP_SLOW`) the rest of what is
  owed is dropped. With all 8 keep stores broken at once (257 boards) that cut 67 steps; no frame over 16.7.
- **Nothing awake is nothing to step** (`jbsStep`: `GetNumActiveBodies`): the world was stepped every frame while one body lay anywhere.
  Tavern scene: 759 steps → 385. And a body no part of which is over 12 cm/s for a second is put to sleep (`jragStep`, not in water):
  1 man in 7 on sand never slept on his own in 6 s, and kept the world stepping.
- **A body asleep is left as it lies** (`jragStep`'s `restN`): no bone posing, no joint writes. The part→joint lookup is cached (`q._jseg`).
- **The fire's loop** (`fireLoopBuffer`, 336,000 stereo samples) was 25 ms in one frame at the first brazier or blade flame. It is a
  generator (`fireLoopGen`) run 1 ms a frame from the intro's end (`fireLoopSlice`); longest slice 2.3 ms (`tools/fireloop.js`).
- **The places with no cut** (`JROOM_MORE`'s `seen`: pav, house, isle; `tools/jwalkin.js`). Their mesh was made in sight as a room's is
  behind black: pavilion = a 26 ms gather + 50,000-triangle slabs of up to 80 ms, AND let go 8 s after you left its 45 m, so made again
  each time you walked back. Now: gather across frames at 3 ms (`jphMeshTrisG`, a generator; plain float positions read straight from the
  array), slabs of 2,500 by even count a frame apart (`JROOM_SEEN`), kept once made (~5 MB of the 128 for all three). Pavilion: worst
  frame 29.9 → 9.5 ms, slab 80 → 2.3. Rooms behind a cut still build big slabs under the black (sewer 193 ms hidden; shown frames 0 slow).
- **Measured after** (headless, fixed clock, ms): beach fight median 3.9/1.9, worst Jolt step 4.9; tavern 6.4/3.5, worst step 9.0; keep
  with 257 boards 9.1/1.6, worst step 10.6; fort 5.1/3.5. No frame over 33 anywhere; the only frames over 16.7 are each run's first
  (not Jolt's). Idle: beach 1.6, keep 0.3, tavern 2.7.
- Still open: the dojo — about 2 kicked bodies in 10 get a joint through a thin face for a few frames (`tools/bodysweep.js &room=dojo
  &n=10`; the same with every change of this pass switched off, so not from it). Temple bodies not measured.

## 2026-11-28 (night) — plants and flames not solid; the gather inside big meshes; the gait cache; the size check
- `JROOM_PLANT` / `jroomPlant`: every place's Jolt copy leaves out a cut-out, two-sided material NAMED for a plant or a flame (the
  catacombs' lilies and candle flames: 248,104 → 236,945 triangles; the island's leaves and the pavilion's pots were already out by their
  skip lists). The blanket rule (`jroomLeaf`) is the dojo's only: the keep's and tavern's whole stone atlas and the tavern's chairs are
  drawn that way (`tools/leafscan.js`).
- `jphMeshTrisG` yields inside a mesh every 24,000 corners (the island's biggest was a 9 ms gather step).
- The 18–20 ms first frame of every fight scene was `measureGaits` per man → `GAIT_CACHE` (creatures.md): ~4 ms.
- Size (item 6): 389.9 MB; every asset is referenced; what is left to shrink is lossy (textures, audio) or the whale tooth's
  `scene.bin` (29.8 MB raw → 18.5 gzipped, byte-identical when inflated — but the code there says "never gzip those files" for its
  no-derivatives licence, so it is the owner's call).

## 2026-11-28 (night) — "High memory usage 4.9 GB": the release in play, on a worker; downloads let go (`imgRelWorker`, `BW_BYTES_KEEP`)
The owner's Chrome tab read "Beach Walk - High memory usage - 4.9 GB" on the title. `tools/memtitle.js` (`memReportS`: the JS heap,
decoded audio, the scene's arrays, its textures by kind — released / uploaded-and-held / never uploaded / canvas — Jolt's heap; the
renderer's RSS sampled from outside with `ps`): page 3.8-5.2 GB (the peak while parsing), of it 2.56 GB maps already on the card and
held — the release (`imgRelTick`) only ran under a menu, the pack, a black or the title (`imgRelQuiet`), its main-thread resize costing
25-48 ms a frame, and the probe page starts the game at once, so in play it never ran (575 queued, nothing done in a minute). JS heap
1.17 GB, decoded audio 154 MB (every sample, `sampleBanks`), Jolt 134 MB, scene arrays 271 MB.
- **The resize is a Worker's** (`imgRelWorker`, a blob worker: the ImageBitmap TRANSFERRED to it, `createImageBitmap` resize there, the
  copy transferred back; the frame only posts). So it runs in play: two in flight every `IMG_REL_PLAY` 150 ms, 20 s after a map is up;
  never under the call/intro (`introHoldNow`). `tools/relfps.js`: frames identical on and off (max 17 ms, 0 over 50 ms) with ~500
  swaps in 40 s. `__imgRelMain` = the old main-thread way (quiet moments only).
- **The copy kept is smaller**: `imgRelK` — half up to 1024, 512 on the long side above it (every reader draws a map into ≤ 512).
- **Downloads let go**: `bwGlb` drops a parsed model's entry from `bwGot` (74 of 117 at the title) unless `BW_BYTES_KEEP` (the creatures',
  parsed again; their loaders hold their own bytes anyway). A later ask downloads it again. `__bwKeepBytes` = the old way.
- **The fireplace's map** (`firePlace_mat`) is uploaded again after it is up: added to `IMG_REL_KEEP` (`tools/memrel.js` now reports
  `reupList` — which maps came back from their small copy; 2 → 0).
- After: the page 3.9 → 1.66 GB in play (2.29 with the worker alone), JS heap 1.17 → 0.83 GB; every room (`memrel.js`): 827 released,
  2.33 GB freed, reup 0, errors 0. The load's peak (parsing) is still ~3.2-3.9 GB: the release follows the uploads.
- **The real-Chrome run** (`tools/chromerun.js`, loaded into a visible tab by the Claude in Chrome extension: `await import(...)`, then
  `__crRun('start'|'walk'|'fight'|'tavern'|'keep'|'boss')`; calls time out at 45 s, so run the list inside the page and read
  `__crRes`). The owner's display is 3440×1440 at 100 Hz. Title ready 13 s after the page opened. Every scene a steady 100 fps (median
  10.0 ms): beach fight worst 11, tavern 11, keep with every store broken 30, the final boss's descent and fight 11 — 0 frames over 33 ms.
  The hitches left: the first 20 s after Start (13 over 33 ms, worst 179) and running down the beach (2 over 50, worst 110 — things
  loading as you go). Maps held fell 3.08 → 1.18 GB over the run as the worker released them.
- **The start's hitch was the call's frame being remade every frame** (`tbSize` from `icFrame` while `TB.boxK` eases the picture into its
  16:9 box over 1.6 s): every `setSize` threw away the canvas's buffer and both targets, the HalfFloat one ~2600×1080 on the owner's
  3440×1440 — 37-146 ms frames there, none at 1280×720 (`tools/calljank.js` with `PB_WIN`/`&fw=&fh=`, `&prof=3` profiles the first
  seconds: `tbSize` under `icFrame`). While settling, the buffers are remade only on a 6 % change (the page stretches the rest), exactly
  once settled (`TB._sz`, `TB.resizes`). After at 3440×1440: the whole call 0 frames over 50 ms, 0 long callbacks (was 4 over 100).
  `tools/chromehitch.js` (in a real tab: long-animation-frame entries with their script, the game's `bwSpan` log, new programs) found it.
- **The glide made once** (same night, after the 6 % step still left a 231 ms and two 56 ms frames in real Chrome): while settling,
  `tbSize` sizes the buffers to the box's FINAL size (`dims(Wb, Hb, 1)`) the moment START is pressed and the camera draws at the BOX's
  current shape (`TB.cam.aspect = W / H`) into them — the page stretches it back to the box. `TB.resizes`: 2 in the whole call (the
  title's, Start's). `calljank.js` at 3440×1440: 0 over 50 ms. `__tbSizeOld` = the 6 % way.
- **The title's load** (`tools/titleload.js` with `PB_Q='&title=1'`, RSS from outside): START lit at ~14 s headless (main thread: frames
  4.9 s, parses 1.0, warms 1.2); the owner's 35-40 s was with the suite running beside it. The page peaked at 5.8 GB at 12 s — every map
  decoded before the release caught up. On the title or behind a black, with the worker, the release now takes six in flight every
  30 ms, 0.3 s after a map is up (`cap`): peak 4.3 GB, all 616 released within 5 s of START lighting, the page ~1.6 GB after.
- **The beach run in real Chrome** (`chromerun.js` walk, the tab visible — `__vis` records when Chrome hid it): 0 frames over 33 ms. A
  hidden tab's rAF stops (a 30-40 s "frame"): read `visibilitychange` before trusting a real-tab run.
- The whale tooth's `scene.bin` is stored gzipped (29.8 → 18.5 MB, the owner's call, byte-identical when inflated: `tools/toothload.js`).
- `pavkick.js` at 180° (the gate) counts a body leaning on the bars as "inside" (its line is the wall's 5.55; the bars stand at 5.08-
  5.16): one run of four showed 1/7 with the hips at 5.26 and the deepest joint outside the bars. A known flake of the check.

## 2026-11-30 — tonight's additions off the boot: three's shadow maps off, the tuna slimmed

"the game is taking a while to load can we optimize these new additions". `sh tools/loadtime.sh 3` against the last commit
(`git archive HEAD` into the scratchpad, its own `tools/loadtime.sh`): playable 9.4/9.4/13.3 s there, 14.0/11.1/10.0 here, the
module built 3.3–3.8 → 3.6–4.3 s.
- **`renderer.shadowMap.enabled` + `moonLight.castShadow` from boot** (for the lighthouse island's moon shadow, 2026-11-29) put
  the shadow-map code into EVERY lit program in the game — compiled one by one in the load's warming, and paid on every lit pixel
  after. Off; the island draws its own moon depth (`ISLE_SH`: an ortho camera fitted round its box, its casters copied by matrix
  into a scene of their own with alpha-cut variants, a 2048² `DepthTexture` drawn ONCE — the island and the moon are still —
  and read only in `isleLookApply`, five taps). `isleShDiff` (with it / without, 6–10 % of a view's pixels shadowed) and the
  stills match the old look. **A global renderer switch for one place's look is a cost on every program; keep it in that place's
  own shader.**
- **`assets/tuna.glb` 1.10 → 0.31 MB** (`tools/tuna_slim.py`): the rig, both clips, the joints/weights, the tangents and the
  second UV set were dead weight (the crate takes the fish in their rest pose from the raw geometry); body maps 1024 → 512 and
  512 → 256. (The first try kept the old accessor list beside the remapped primitives: "Invalid typed array length" and an empty
  crate — reassign `g['accessors']`.)
- After: playable 9.5/10.4/10.2 s, the module built 3.0–3.3 s — the last commit's again.
## 2026-11-29 — "I LOST FRAMES ON THIS MACHINE OPTIMIZE BETTER FOR WINDOWS" (the Windows PC: Ryzen + RX 7800 XT, 1080p at 119 Hz)
Measured in the Claude app's browser pane on that PC (Chromium 156, ANGLE D3D11, the GPU read as the RX 7800 XT), real frames, 4 s a spot,
CPU = our own time a frame (`drsRecS`), GPU = the timer query (`drsGpuS`):
- At the pane's 967x837 and EMULATED 2560x1440 (canvas 1587x892 at 0.62): 120 fps everywhere measured — beach -60/-300/-600/-900, the first
  castle, the tavern; CPU 2.4-3.3 ms, GPU 1.3-3.3 ms. A run -40 -> -760 at 9 m/s: 9,494 frames, median 8.3 ms, 26 over 20 ms (a cluster
  of 33 ms frames at z -487…-490, the pavilion's walk-in; one of 83 ms at -638; two of 50 at -751), 2 over 50.
- The first measurement after a fresh start read the castle at CPU 11.4 ms and the beach with 4-6 ms updates — the far rest still loading
  behind you; a minute later the same spots were 3 ms. A/B against the pre-merge `main.js` (f9f448d, served over the same files by a
  throwaway server) showed no difference standing on the beach once both had settled.
- One draw call through ANGLE costs ~7 µs of CPU here (castle: 556 draws, 4.1 ms of `renderer.render`).
- **The likely cause is not the game: the PC has TWO GPUs** — the RX 7800 XT and the Ryzen's own "AMD Radeon(TM) Graphics" — and
  Windows has no GPU preference saved for Chrome (HKCU `Software/Microsoft/DirectX/UserGpuPreferences`), so Chrome may draw on the
  integrated one. The pane (which reported the RX 7800 XT) cannot show that. `?fps` names the GPU the page is on; `chrome://gpu` too.
- PROBE TRAPS: `location.reload()` without `beachwalk.skipIntro` plays the intro, and `introDone` stays false through it; replacing
  `requestAnimationFrame` to hold the loop KILLS the game's own rAF chain (restoring the function does not restart it) — take every
  real-loop reading first, then hold the loop for the update/render split.
## 2026-11-29 — Windows: the first jar, the tavern's rebuilds, the castle street's gargoyles, which GPU Chrome got
The owner played on Windows (Chrome, a Ryzen 7 7800X3D, 32 GB, "Multiple GPUs installed") and lost frames in the castle and on the first
jar out of the first mound. On Windows WebGL goes through ANGLE to Direct3D: a draw costs the CPU several times a Mac's and every new
program is an HLSL translation — a compile you see.
- **Which GPU** (`gpuNoteTick`, `GPU_IGPU`, `GPU_SOFT`): with a CPU's own Radeon and a card in one box, Windows can give Chrome the small
  one whatever `powerPreference` says. Once a browser (`localStorage['bw.gpuNoted']` holds the name), when the WebGL renderer reads as a
  CPU's built-in graphics on Windows ("AMD Radeon(TM) Graphics", Intel UHD/HD/Iris — not RX/Arc/GeForce/RTX) or as software drawing
  (SwiftShader, Basic Render), a line on screen says where to change it. `[gpu]` in the console names it.
- **The first jar** was the first draw of the corner's own scene (`hudScene`, three lights of its own): its glass and blood compiled on that
  frame. Warmed with the load's icons now (`warmStep('icon hud jar')`). `tools/firstjar.js`: 0 programs on the jar's frame, frames 2-4 ms.
- **The tavern's 35 ms frames** (today's furniture on Jolt): each table or chair that broke rebuilt the hall's whole walls index
  (`tavWallsDirty` → `buildKeepWalls`), found with `tools/jperf.js&scene=tav&profslow=1` (new: the 11 s profiled, the samples inside the
  frames over 25 ms told apart; `progNames` in the worst frames). `buildKeepWalls` keeps any piece's faces by `userData.wallPiece` (on
  it or a parent; every tagged piece known, even one with no faces) and `wallsStrike(S, name)` takes them out; the tables and chairs are
  tagged where they are made. The fight: 3 frames of 34-67 ms → none over 16.7, worst 12.
- **The castle street's draws** (`tools/castledraws.js`: calls by top-level group and by unit; `cpropProxy` counts there are free —
  their material is `visible: false`, three never draws them): 475 a frame at worst, ~200 of them Castle XIII, its gargoyles and the
  island seen from inside. `tools/fortunseen.js` (48 views, each hidden in turn, pixels changed): XIII up to 5 % of the screen, the island
  3 % — both seen; the gargoyles 0. Off the camera's layers in the street more than 15 m from the back door (`GARG_FORT_LAYER`; by layer:
  `visible` is set back by the units' own passes): 477 → 454. The castles' models are not baked: the first castle is 238 meshes over
  120 materials, XIII 124 over 100 — a merge would save little and break `CASTLE_UNSEEN`'s per-mesh keys. Left.
- `tools/musictest.js`'s tavern waits for `tavState().built` now: the hall is built a step a frame, and under a loaded machine the
  listening began before it was done (the merged suite's one music failure).

## 2026-12-11 — the optimization pass over the day's additions (the wreck's props, the keep's look and landing, Billy)
"do an optimization pass". `sh tools/loadtime.sh 3` against the last commit (`git archive HEAD` into the scratchpad, run with its
own `tools/loadtime.sh`): playable 10.8 / 13.9 / 10.4 s there. Three things the day had added to the load, found in "blocked ms by span":
- **`warm wreck physics mesh` 244 → 453 ms**: `jphShipBuild` bakes every drawn triangle aboard into her Jolt mesh, and the owner's
  buckets, coils and life ring (`shipModel` groups, ~23k triangles of detail) were in it once their files had landed (132,709 →
  155,582 triangles). Left out by name, as `shipBladeHit`'s index already did (`SHIP_DYN`); the coils are walked over and the stove's
  bucket has its walk box. Back to 228 ms, 131,973 triangles.
- **`keep.glb` 47–173 → ~300 ms, on a frame AFTER playable** (the keep's file comes in the far rest): ~250 ms of it was
  `keepLookU` drawing the headland's procedural rock and grass (`hlRockMaps`, `hlGrassMaps`) on the spot. Now a 1×1 grey stands in
  (the keep's shader divides each by its own mean, so flat is "no grain") and a warm step (`keep look maps`) draws them, paced with
  the far rest. And `hlRockMaps`' cellular field searches the 5 × 5 cells round each pixel, not all 81 points: identical output
  (checked pixel for pixel in the pane, both ways), 177 → 41 ms. `levelKeepLanding` skips any 'Fortress' mesh whose world box
  misses the stage's (25 ms, logged).
- Billy's photos are squared and composed once (`billyStraighten`, `billyComposeFrames`, ~0.1–0.2 s) when they land, early in the
  boot under the title; left there.
- TRAP: two of the first four runs of the new build hung in the headless Chrome — warm chain held (`warmBlock` true, "near 84 all
  135" for minutes, no console error) — and the pane's checkpoint load of the same build came up normally. With the fixes in, 3/3
  runs and the rerun were clean; whether it was the build or the headless GPU was not settled. If `loadtime.sh` sits on one "near"
  count, look at the `[jolt]` and `[keep]` lines for how far it got before blaming the game.
## 2026-12-07 — "running awful ever since i pulled my partners stuff": measured before and after the pull
The owner: "i drop frames alot … i need no lag or hitches … load times as fast as can be … keep the game how it is". A/B on this
Mac (M4 Pro, headless Chrome, ANGLE Metal): the tree before the pull (`git archive 8034ae2` into the scratchpad, its own
`tools/`) against now (49b8c43 + the uncommitted work).
- **Load** (`sh tools/loadtime.sh 3`): playable 7.88/8.00/8.05 s before, 7.89/7.99/7.89 after; the module built 2.8–3.3 s both.
- **Standing** (`tools/framecost2.js` — new: framecost's tour plus the lighthouse island, the keep, the temple, the beach at
  z −1100; per spot our CPU a frame, the GPU's, and the real loop's frame-to-frame gaps): every spot 2–8 ms CPU, 2–4 ms GPU,
  no gap over 25 ms but one at z −900 (and 3 on the island BEFORE the pull). No regression.
- **Walking** (`perfwalk.js&z1=-1150`, 8 m/s, dev): median 8.2 → 8.7 ms, over 33 ms 24 → 20, over 50 9 → 7 — the same hitches
  in the same places both sides: the pavilion's walk-in (z −487, Elvédor's trail warm), the puppet's dress (z −751: 7 programs,
  headless compiles them synchronously — real Chrome with KHR_parallel_shader_compile does not), the dev walk's fort gate (z −858:
  a real game reaches it by its cut).
- **Fixed: the trail's warm at z −487** — a dozen 34–45 ms frames. `queueElvTrail`: the mask in bands of 64 rows (was 256), the
  strip's rows 3 at a time (was 10); the same work in the same order. After: none over 33 ms there (`perfwalk&z0=-440&z1=-560`).
- Left: a 41 ms frame at z −547 (no span over 16 ms inside it; the profiler's one sample there in `warmView` — splitting the
  house dressing's view into eighths did NOT move it, reverted) and a 25 ms texture upload at z −530.
- If the owner still drops frames, it is his machine or the pane, not tonight's pull: ask for `?fps` (names the GPU) at the spot.
- `perfwalk.js&spanms=` lowers the span threshold the GAP lines name (16 by default; `bwLag` keeps only ≥ 16 ms spans).

- **A held file can starve a unit of its body (2026-12-11).** `bwHoldHere()` holds the far chain in a castle after a
  load; `farm-weapons.glb` was not on `BW_CASTLE_FILES`, and every farmer with a tool waits on it (`kind.waitFor`), so
  the raid's four and the strong knight's victim stood bodiless. `bwUnitNeeds` now also lets the weapons through for a
  bodiless `kind.tool` unit near you. See castle.md, same date.

## 2026-12-12 — before the playtest: the stalls after the black lifts
The owner: "i am having a playtester play soon make sure performance is up to par". Measured headless (M4 Pro): standing
(`framecost2.js`) every spot 2–7 ms CPU, no gap over 25 ms; the walk (`perfwalk.js&z1=-1150`) median 8.6 ms, over 33 ms 10
(was 20 on 12-07), over 50 4 (was 7). Load A/B against HEAD (`git show HEAD:main.js` into a symlinked copy of the tree,
`sh <copy>/tools/loadtime.sh 3`): the same, median ~9.5 s playable both. But every load had TWO 220–270 ms frames in the
first seconds after you could move — older than the day's work. `LT_Q='&prof=1' sh tools/loadall.sh 1 <out> beach-60,…`
named each; all were one-off jobs run whole as ONE warm step after playable. Each is now a slice a frame (the same work in
the same order; a direct call still finishes it whole, from wherever the paced one got to):
- **The wreck's Jolt mesh** (`jphShipBuild`, ~300 ms at +1.1 s): `jphShipBuildG` passes `jphMeshTrisG`'s own stops through;
  the warm step `jphShipStep` re-queues itself. `JPH.shipG` is the one in-progress build.
- **The headland's rock and grass maps** (`hlRockMaps`/`hlGrassMaps`, ~200 ms at +2 s, the keep's look maps): generators
  `hlRockGen`/`hlGrassGen`, 32 rows a step.
- **The farmers dressed together when `farm-weapons.glb` lands** (`kind.waitFor`; 212–392 ms after a load at −600): each
  dress now waits its turn on `farmDressQ` (a `bwTurn` apart). The tavern's kind has a `waitFor` too and goes through it.
- **The castle's wall index** (`'castle walls'`, 283 ms on a −600 load where the castle is the far rest): `fortWallsStep(10)`
  a step, then the torches, then the dressing, each its own step. Behind the black the warm chains 55 ms of steps a frame,
  so a load is no slower. `'castle physics mesh'` re-queues itself until the walls and torches are in (it read
  `FORT_SITE.walls` on the spot and would have skipped the site).
- **The castle's Jolt slabs** (100–213 ms each, pumped back to back by `setTimeout(0)`): `JPH_SITE_SLAB` 15,000 (was the
  shared 50,000) and a frame apart once you are playing (`introDone && !bootHold`); behind the black, as fast as before.
After: the start (`loadtime.sh 3`) 8.8–9.7 s, 0 frames over 100 ms, max 50–69 (was 2 at 220–270 every run); beach-60 max 49;
beach-600 worst 392 → 184 (the rest is `undercroft.js` composing its corridor, `fitCorridor`'s `probe`: next).
- **The castle's checkpoint (`fort`) is 15–35 s playable** in HEAD too (5.8–7.1 in November). The gate timeline shows
  the black waiting first on six farmers with no model (`cast[farmer0..5:nomodel]`, to ~17 s) and then, on some loads, on
  far warm steps (`unittex red` first) that never run — the black held to `BOOT_HOLD_ALL_MAX` (30 s). `__bw.warmDbgS()`
  (new) and `loadall.html &dbgAt=<s>` print the queue, its reaches, `bwNearPending`'s parts and the held files then.
- **The castle loads, fixed (2026-12-12): `fort` 23–35 s → 14.6–15.2 s, `c13` 21–23 → 11.6–12.7 s.** Two causes:
  1. **The island's build was ~12 s of one job on the near chain.** `isleJettyFlight` laid the jetty's boards with ~16,000
     `Raycaster`s straight down onto the deck, and `isleHouseSteps` ~2,000 more onto the walkway, every one testing every triangle
     (log timestamps: `[isle] the flight's blocks out` → `the flight: … boards` 10 s apart). The isle (z −1164) ranks near on a
     castle checkpoint, so the black waited on it — and a game walking past −700 paid it too. Now `vRayDownY(meshes, x, y, z, far)`:
     each mesh's world triangles bucketed in half-metre xz cells once (`vRayGrid`, a WeakMap, rebuilt when the position attribute's
     `version` moves), the raycaster's side culling (front/back by the xz signed area × the matrix's determinant sign) and
     nearest-first order. `index.html?isleRayCheck` runs the old raycasts beside it: 10,120 rays, 0 differing, the same 107 boards
     (`tools/loadall.html&game=isleRayCheck` passes a query to the game). The isle's near job: 8.8 s → 1.7 s; what is left is
     `isleFindInnerRock`'s upward rays (~1.4 s, it reads face normals — not converted).
  2. **A warm step queued outside any parse got reach 0 — near — wherever its thing stood.** `unittex`, `castle gold` per creature
     and `castle props` per castle: on a castle checkpoint twenty creatures and three castles' props, each new one resetting
     `bootLeft`. `warmStepAt(name, fn, x, z)` ranks them by their distance from you on a checkpoint (`BOOT_NEAR + d` past 100 m).
  Instruments: `warmDbgS().nearRun` (`bwNearRun`: the near parse running and for how long) and a console line `slow near job
  <file> <ms>` for any near job over 400 ms. Tried and reverted: ranking a castle load's non-castle files far (no clear gain).
- `loadtime.sh` does NOT wait for another headless Chrome (probe.sh does): chain them behind `pgrep -qf -- "--headless=ne[w]"`
  (the bracket keeps the pattern from matching its own command line).

## 2026-12-13 — the full optimisation pass ("slim down anything … do not make things look much different at all")

- **404.0 → 386.5 MB shipped**, nothing drawn differently:
  - `tools/gz_assets.py --write`: 11 models added since the last pass stored gzipped (coal 8.5 → 5.7, fossil-shell 4.6 → 2.9,
    seagull, tuna, the props …), −4.9 MB, byte for byte the same once `bwGunzip` inflates them. Its SKIP list now names every file
    read WITHOUT `bwFetch`: the log's shadows/names and the HUD hands (plain `fetch().json()`), the posers' anims files
    (`*-anims.json`, `strong-hold.json` — tools/*_pose.html read them raw and "Save to the game" writes them raw: gzipped, a
    poser would load nothing and could save its defaults over the owner's moves) and `strong-knight.glb` (stk_pose loads it raw).
    `tools/fossilview.html` now inflates its file.
  - `tools/glb_texslim.py --write` (new): every PNG inside a model → LOSSLESS WebP (`EXT_texture_webp`, as gem-ring already was),
    every JPEG through `jpegtran -optimize -copy all` (baseline still: a progressive one decodes slower). Each picture decoded and
    compared pixel for pixel (alpha too) before it is kept; PNGs with a colour profile/gamma and non-8-bit ones left. −12.6 MB
    (courtyard −3.5, umbra −2.0, keep −0.9, crawler −0.8, the isle −0.7, minotaur −0.6 …); nearly every JPEG was already optimal.
  - TRIED, NOT DONE: the intro video (1080p, 11.5 Mbps) re-encoded at CRF 16/18/20 came out 39/33/27 MB (the glitter needs the
    bits); the music is ~160 kbps AAC already (the owner's, left); normals as int16 (`glbquant.py --only=NORMAL`) saves ~15 % of a
    big scene model (castle 8.3 → 7.0) but every quantized model must be turned back into floats in JS at its parse (`bwDequant`,
    only on `bwGlb`'s path) — load time traded for bytes, so not done.
- **`isleFindInnerRock`'s upward rays by the grid** (`vRayUpHits`, beside `vRayDownY`): the island's near job's last big piece
  (~1.4 s of every first START and castle checkpoint). `?isleRayCheck` (`loadall.html&game=isleRayCheck`) runs both: 1,851 rays,
  0 differing, the same 729 slivers.

## 2026-12-13 — the castle's checkpoint 34 s → 10 s: near warms under the black are not paced
`loadall.sh` of every checkpoint after the texture slim: 22 of 23 playable in 5.5–9.5 s, the castle street (`fort`) 34.3–34.5 s.
`&dbgAt=10,20,28` (`warmDbgS`): 14–17 NEAR steps at the head of the queue (`unittex farmerN@0`, `castle gold farmerN@0` — the
garrison dressed after the black's first pass), nothing pending (`nearPend` false), no block, `bg: true`. The far-rest pacing
(`bgLoadMode`, set the moment the black's first look is done) runs a step only when `bgLoadOk()` — no awake man within 30 m — and the
street is full of them; the black waits for the near steps (`bootLeft`), so both waited for the 30 s cap. Now the warm gate lets a
near step at the head of the queue run while the black is still fully up (`bootHold >= 1`): behind it nobody is fighting.
After: `fort` 10.1–10.3 s, nothing over 50 ms in the 8 s after.
Every checkpoint after the slim (one run each, `loadall.sh`, s playable): beach-60 7.66, -300 6.52, -600 7.71, -900 6.59, -1000 7.35,
bunker 8.25, uc 7.45, ucFar 6.58, sewer 5.76, dun 5.47, dojo 6.02, cat 6.67, whale 6.68, keep 6.99, keepDoor 7.21, tav 9.48,
fort 34.46 → 10.1–10.3 (above), c13 8.72, thr 7.29, deep 7.85, tmp 7.14, tmpKing 6.83, cel 6.78. No console error, no 404, no
"did not load" in any (the slimmed WebP textures all decode). TRAP: `loadall` reads main.js fresh for every page — an edit that is
briefly a syntax error mid-run kills the next checkpoint (`[LA] FAILED … reading 'devRoom'`): rerun the rest with `only=`.

## 2026-12-15 — a room you have left gives the card back its copies (`roomFreeTick`, `roomFree`, `RFREE`)
The owner, after the final fight once ran ten times slow with every room loaded (temple.md, `scgreal.js`): "do it make sure its
good". `tools/memleave.js` (every room visited as a game, back on the beach, each room's own bytes; `&off=1` without the free):
on the beach before any room, JS heap 858 MB, scene arrays 281 MB, textures ~1.08 GB; with every room visited, heap 1.43 GB, arrays
496 MB, textures ~1.46 GB, 5,200 geometries, 1,412 textures, 873 programs. Each room's OWN (nothing shared): 233 MB of geometry
and 405 MB of maps in all (tavern 31+97, Castle XIII 43+45, throne 4+73, church 13+59, first castle 39+11, sewer 26+22, catacombs
14+28, keep 36+2, bunker 5+34, whale 15+8, dungeon 6+14, dojo 2+9, cellar 1+5). Most of the page is the beach and what is shared:
freeing rooms is NOT the big lever on memory.
- What it does: a room in `RFREE_IDS` (the cut-entered ones — never the castles walked into, the temple, the deep) that you have
  been IN (`RFREE.been`), hidden and over 1 km away for 12 s, has its geometries and its WHOLE maps `dispose()`d — three keeps the
  arrays and images and uploads them again on the next draw, which is its door's black (its `place` warms it). Never let go: a map
  `imgRel` swapped or will swap for its half copy (`imgRel.seen` — a re-upload would come back at half), a render target, a video,
  anything the rest of the scene also draws (one walk of the scene), `userData.shared` geometry, an attribute without its array.
- It walks the scene (~9-17 ms), so it waits for `imgRelQuiet()` — a black, the pack, a menu, the title — never a frame of play
  (`__roomFreeAny` lets it run anywhere, for probes; `__roomFreeOff` turns it off).
- Measured (before the `been` and quiet rules, so on every hidden room): 15 frees, 146 MB of geometry and ~116 MB of maps given back;
  back into the catacombs, whale and bunker afterwards: all drawn (29/335/408 meshes shown), gl error 0, the whale's first frames
  back 138 ms (its re-upload — under its black), the others 17-26 ms.
- Not shown: that this cures the owner's slow fight — it was never reproduced twice. What a whole session holds is ~1.5 GB of heap
  whatever is freed on the card.
