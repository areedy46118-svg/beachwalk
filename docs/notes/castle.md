# The castles (XVII and XIII), the farmers, the throne room

Lessons moved out of CLAUDE.md (in the order they were written). Grep before reading the whole file.

**Sand does not crack.** `sfxCastleBreak()` is a soft low give, one of the
recorded sand impacts pitched down under it, a second of granular crumble
closing down as the pile settles (timed to the slump's 70 ms layers), a
few dull lumps landing, and a fine hiss of dry grains sifting off the heap
at the end. The crate's knock was there first and it was wrong: a castle
is damp sand, not boards.

**A GRIP CHANGE BELONGS BEFORE THE STROKE, NOT INSIDE IT.** A light click has
no wind-up, so at the old blend rate the sword was still rotating out of its
low carry and into the line of the cut while the arm was already throwing the
stroke — two rotations at once, which is the definition of a flail and is the
whole of "the move set must be fluid". Going in it snaps in about three
frames; coming out it stays soft, because settling back to the carry is a
recovery and should be seen.

**The sandcastle is a scan, and the break is a triangle-grid fracture.**
`assets/sandcastle.glb` (assetfactory) is welded into ONE geometry in metres
with its base on y = 0 at load, because `breakCastle()` cuts it up by
walking its triangles into 0.28 m cells — each occupied cell becomes a chunk
with its own body. Nothing is sliced; a chunk's ragged edge reads as a
break at this triangle count. Cells are stacked, so the keep comes down as
lumps and the base stays a low ring, and higher chunks are thrown further.
The collider is pushed by the loader, not at module time: a `Box3` of an
empty group is size zero. The break is a SLUMP, not a burst: chunks are
sorted into layers by height and let go top-down, 70 ms apart, each barely
lifting and coming to rest part-buried (rest height under its own
half-height) — the first version threw everything up at once, which is an
explosion, and sand does not explode. It stands at x = 10.4 on the dry
beach with a `makeApron()` bank round its foot, tinted to `sandMat`'s own
family; at x = 4.6 it was inside the swash and sat in the sea half the tide.
The crab running into it and the shovel hitting it both break it.

**A chunk of castle is a LUMP, not its triangles.** Cutting the mesh by cell
and keeping the raw triangles gave each piece a scatter of long thin slivers
— at this triangle count a cell is a handful of big faces and the leftovers
stuck out like spines. Sand does not break into spikes. The cell still says
where a piece is and how big it is; the piece itself is a rounded icosahedron
knocked out of round. It also needs its OWN material: on `castleMat` a
rounded lump's uv samples wherever it happens to land on the scan's baked
atlas — mostly the dark parts — so the heap came out far darker than the
castle it fell off. `castleChunkMat` is the beach's own grain lifted (the map
multiplies) to the tone the castle actually renders at, so the pile matches
the thing that made it and settles into the sand around it.

**THE MARAUDER GETS UP FAST.** His knockdown lies 0.35 s and rises in 0.85
(`knock.lie`, `knock.rise`), `stunK` 0.38 and `recoilK` 0.38.

Measured at the end: a live walk 896 frames at a median 13.3 ms and none
over 25; a live sweep of 700 m in 25 m hops 1798 frames, median 13.3, 99th
15.5, three over 22 (background parses, which BEGIN now waits for); rooms
steady at 1.5-2.5 ms with the first frame behind their black cut; tavern
kills under 12 ms; no GL errors.

**CASTLE XVII STANDS ACROSS THE BEACH BEFORE THE LIGHTHOUSE, AND THE MARAUDER
FIGHTS IN ITS COURTYARD.** (SUPERSEDES the marauder's `UMBRA_Z = LH_Z + 92`:
he waits in the courtyard now, `UMBRA_X/Z` off `FORT_X/Z`.) The owner's
"Castle XVII" (CC-BY-4.0) through `tools/undercroft_pack.py castle
~/Downloads/castle_xvii/scene.gltf assets/castle.glb --tex 1024 --scale 1.5
--yaw -7.37`, which is a new EXACT kind that keeps normals and drops the
land (`acmat_52/53`). It also merges images that are identical by md5 and
materials that are identical in canonical form, then merges the meshes per
material: 27 meshes, 302k triangles, 21.8 MB, and a 46,966-cell walk. The
yaw squares the gate to the walk, and the gate lands at world (10, -1065.85).
- **IT IS ON THE BEACH, NOT IN A ROOM.** `FORT_X/Y/Z` put it there, and
  `inFort` is not a room: `inRoom()` stays false, so the sky, the moon, the
  mood, the gulls and the far-cull all run over it, and the lighthouse stands
  over the roofs. The beach is cut out of its footprint by a MASK built from
  its own walk cells (dilated 3 and eroded 5, stored as an R8 texture,
  `FORT_M`, `fortMaskAt`, `FORT_CUT_GLSL`). The sand, the sea and the dune
  discard inside it. So do `inWater`, `roomSubmersion`, the dig target, cache
  placement (2.6 m clear), and the mist and blown grains. Inside, the fog is
  ×0.55 and the sky clears (`updateMood`).
- **EVERY WALL IS THE SITE MACHINERY** (`FORT_SITE`, the tavern's walk:
  `keepHitsWall` at three heights, `keepWallPush`, `pushOutOfKeep`,
  `tavEscape`, the `TAV_FIX` cap). The wall index covers 300k triangles, so it
  is built in SLICES, 4 ms a frame once you are within 260 m
  (`fortWallsStep`). It is finished at the cut if it has not already been.
  Outside, the castle is a solid thing: a move into the mask, or through its
  stone, is slid along.
- **THE GATE IS WALKED INTO.** It has no prompt from the beach, although E
  works too. It cuts to `FORT_MID`, which was chosen by a SILHOUETTE RENDER
  of the lighthouse from every candidate spot, because a raycast was the wrong
  instrument: FrontSide misses back faces, and the walk grid ignores steep
  roofs. 93 % of the tower's column shows from there.
- **THE BACK DOOR IS BARRED WHILE HE LIVES** ("The door is barred.", bare).
  Once he is dead it puts you on the sand behind the castle (`fortPosternSpot`)
  facing the lighthouse. A POSTERN on the outer back wall (a clone of the back
  door's own mesh) lets you back in, because a castle you can leave only one
  way takes everything before it away. Leaving by the gate mid-fight calms him
  (`fortCalmBoss`).
- **HE IGNORES THE CHASE GRACE.** The gate's checkpoint (`updateFortSave`,
  14 m out) starts the 25 s grace, and it kept him asleep through the whole
  arrival. `fortBody` wakes on `inFort && fortInT > 0.9`, holds him inside the
  walls (`fortClampUnit`), sets his height from the paving, and pushes his
  ragdoll out of the walls.
- **A BRAZIER IS A DISC, NOT A WALL.** Put in the wall index, its bowl ring
  was a pen that a jump could land you inside (0.26 m deep). They are
  `bwGhost` with round colliders (`fortPropPush`), and so are the torches.
- Life: five braziers down the street, wall torches either side of every
  door, pooled lamps with `lpAlways`, and warm windows (`acmat_22`, flickered
  in their own shader). The blade on the walls marches the wall index
  (`fortBladeHit`, 'concrete').
Measured: 28,800 frames walking hands-off in the courtyard, jumping, with 0
off the paving and the worst overlap 0.163 m against a 0.26 m body; 34,000
frames from the beach with 0 inside the footprint; the fight at 65 swings and
63 damage a minute, never in stone; a median frame of 2.6 ms and a worst of
9.1 in the courtyard; 239 draws. `tools/fortwalk.js` holds the harness.
**Teleporting to the castle fires the horde's take** (`mutCut`): step until it
is false first, or every look you set is turned onto them.

**THE CASTLE IS 15 % BIGGER THAN ITS PACK (`FORT_K`), AND IT GREW TOWARD YOU.**
The pack's source is gone, so the scale is put on at LOAD: the root takes
`makeScale(FORT_K)`, the walk grid's `x0`, `z0`, `cell` and every floor and
roof in it are multiplied by it, and every number typed in the castle's own
frame goes through `fk()` — `FORT_GATE`, `FORT_DOOR`, `FORT_MID`,
`FORT_FLOOR`, `FARM_DOOR_SPOTS`, `FARM_SPINE`, `farmCobble`'s band, the
marauder's spot, the torches and the door boxes. What is MEASURED off the
geometry (the farmer doors' islands, the braziers, the postern) scales by
itself. The back wall stays at the headland's foot (z -1126.5), the gate stays
square on the walk at x = 10 and moved nine metres up the beach (z -1056.75),
the cobbles stay at the sand's level (`FORT_Y` follows), and the castle's
trader moved with the gate (`TRADER2_Z` -1040.4; a literal, because it is
declared twenty thousand lines above the castle). Measured: 13 of 13 farmer
doors found, 9,600 courtyard frames with nothing in stone or off the paving,
22,614 frames walking at it from the beach with nothing inside the footprint,
and the farmer fight unchanged at 34.7 damage a minute with three out.
`tools/fortwalk.js` scales its own spots by `__bw.FORT_K`.

**THE MARAUDER WAITS OUTSIDE THE CASTLE NOW (`UMBRA_X/Z` 11.2, -1150, `fortOut`).** On the
sand past the back wall, facing the back door, so leaving the castle is walking into him. The
back door is barred until the FARMERS are done (`fortBackBarred`), he does not wake while you are
inside or before you are past the back wall (`umbraLimZ`), the back wall is a wall to him, going
into the castle calms him (`umbraCalm`), he ignores the chase grace, and a save that killed him
in the courtyard still counts (his old save key is checked).

**FARMERS COME APART (`kind.cutApart`).** Every kill takes one to three more pieces (sometimes
through the middle, never a second piece off an arm already gone or the top half already cut
away), and they fly less far (`ragK` 3.3, `ragVmax` 18.5). `kind.slice` was already taken — it is
the clip windows — and reusing it threw inside `dressMutant` for every farmer.

**THE FARMERS ARE DIRTY NOW (`farmGrit`, their `matMore`).** In the bind
pose's own centimetres: two scales of mottle and a fibre on cloth and skin,
mud from the boots to the knees, soot, and DRIED blood (nearly black — at a
wet red it read as orange paint dots under the fires), seeded per man. All of
it is ONE multiplier applied to the colour AND the emissive lift, because the
lift reads the raw map and would put every stain back on the dark side. The
AO the file ships is pushed to 1.55, the grade is pulled off the cold blue,
and the rim is the fires' warm. The tavern's drinkers are farmer kinds and
get it too. A test render of a farmer belongs in its own scene with
directional lights only (`__farmStudio` in this session's harness): a point
light added from the harness is taken by the lamp pool and lights nothing.

**THE FARMERS ARE A MOB NOW, AND THE CASTLE IS ALIVE.** Three things read as
"AI" and none of them was a single clip:
- **THEY WALKED LIKE MUTANTS.** The knight's `walk` and `run` are the owner's
  "Mutant Walking" / "Mutant Run" — hunched, arms hanging wide — and those were
  the farmers' default gaits. Wong's Male Locomotion Pack is now on them too
  (`mH*` in `FARM_MOCAP`: walk, jog, idle, strafes, side steps; `mDIdle` off the
  drunk pack for the coward), and is the default; only the maniac keeps the
  hunched run. Rendered in a lit studio (`tools/farmlive.js`, `__studio`), which
  is how to judge a clip — the courtyard is too dark to read one in.
- **THEY TURNED AT SEVEN RADIANS A SECOND, TOGETHER.** `turnMax` is 2.6–4.6 by
  temperament, varied per man.
- **THE ONES NOT PRESSING ORBITED YOU ON A RING.** `farmMobHold` (from
  `demonHold`, for `u.farm`) gives each a mind of small beats on his own clock —
  watch, pace, move elsewhere in the crowd, edge in and think better of it, a
  war cry (`farmTaunt`, through `st.flourish`, which now takes
  `flourishRate`), call to the man beside him — and a distance of his own.
  `farmMobReact`: a man cut down flinches the near ones back and sets others
  shouting; a blow on you is cheered. A presser sometimes shouts his turn
  before he comes. Farmers press two at a time until five are out, and up to
  four, five, then six come out (it was three, which meant every man was
  pressing and the mob never existed). Measured over 30 s with four out: the
  holders' time split watch 50 % / pace 28 / move 6 / edge 6 / taunt 5 /
  call 5, seven war cries, 32 damage and 48 swings a minute.

**THE COURTYARD'S AIR (`buildFortDress`, `updateFortAir`).** Off the castle
itself, so nothing stands in stone: banners on the house walls, checked that
the wall is behind their whole width (one hung over a corner and stuck out over
the street), with a cloth sway in the vertex shader (`swayMaterial`,
`FORT_SWAY_U`); lanterns strung across the street on cord (a `TubeGeometry` — a
one-pixel `Line` vanishes at the retro scale), swinging, every other one with a
pooled lamp; and three `makeAirPoints` batches: smoke off every brazier (a
moonlit grey — dark smoke is invisible against the night sky), additive embers
drifting in the wind, and low mist sheets on the cobbles round you.

**CASTLE XIII, THROUGH THE FIRST CASTLE'S BACK DOOR.** gogiart's (CC-BY-4.0),
the same builder as the first, packed EXACT at `--scale 13` (its doors are
0.2 units in the file; at 13 they are 2.76 m, the first castle's own). It
cannot stand where the back door is — the headland starts at the first
castle's back wall — so it stands ON THE BEACH past the tower (`C13_X/Y/Z`,
z -1750), not in a room: the beach's sky, moon, fog and sea, its footprint cut
out of the sand, sea and dune by a SECOND MASK (`C13_M`, `uFortMask2`/`uFortM2`
in `FORT_CUT_GLSL`; `fortMaskAt` asks both). The walk is the first castle's
inside walk on `C13_SITE` (`fortWallsStep` takes a site now; the index is
built in slices on approach or at the cut). The back door (once the farmers
are done) is `startFort(1, 'c13')`: you arrive through the east tower's door
looking down the east court (`C13_SPAWN`, the owner's second screenshot), and
that door behind you (`C13_DOOR`, his third) is "Leave the castle" — back to
the sand behind the first castle. Dressed with `fortDress` (its glass,
`acmat_9`, lit like the first one's shutters via `userData.fortWin`),
braziers in the open courts and torches by the door, solid as discs. No
enemies yet. Measured: 21,600 frames walked from six spots in twelve
directions with jumps, never off the paving, worst overlap with stone
0.26 m against a 0.26 m body (at the narrow way between the courts). The pale
patch low on one wall of the east court is the model's own brick texture.

**CASTLE XIII MOVED ONTO THE BLUFF, AND GREW.** (SUPERSEDES "it stands ON THE
BEACH past the tower, z -1750".) It is `C13_K` (1.5) bigger than its pack,
put on at load exactly the way `FORT_K` is (`ck()` on every number typed in
its frame, the walk grid's `x0`/`z0`/`cell`/floors/roofs scaled), and it
stands on top of the sand cliff behind the first castle
(`C13_X = 18 + ck(37.08)`, `C13_Z = -1131 - ck(20.5)`), so from the farmers'
courtyard it rises over the house roofs with the lighthouse to its left.
The cliff's top only runs about thirty metres inland, so `buildC13Plateau`
lays a grid of the cliff's own material (`aU = 1`, the top of its shading)
from x 45.6 to 210 under it, rolling off past 145.

**A DOOR IN A MODEL MAY BE A PICTURE OF A DOOR.** The arched door between
Castle XIII's two courts (the owner's first screenshot) is a leaf on EACH face
of a wall two metres thick, and the wall carries on between them: brick faces
and the frame's recesses fill the whole thickness, which is why a flood of the
walk found the courts unconnected. Lifting the leaves onto hinges opened
nothing. The passage is CUT (`buildC13Arch`):
- the two leaves are found as the oak and iron triangles (`acmat_1/3`) within
  2.7 m of the door, split by which face they are on, and everything else is
  measured off them — the passage frame (`ax, az, ux, uz, L`), its half-width,
  and a pointed-arch profile from springing to crown;
- every castle material discards inside that profile in its own shader
  (`uC13PassA/B/T`, chained onto `onBeforeCompile`), with the leaves on
  CLONED materials so the cut cannot eat the door;
- the cut is lined (`buildC13PassLining`) in the castle's own brick and
  paving, uv'd at the textures' measured density (brick 0.0456 of the map a
  metre, paving 0.41);
- the faces lying between the wall's two faces and reaching across the
  doorway leave the wall index (`C13_SITE.cutTri`, asked by `fortWallsStep`
  per triangle — a centroid test missed big faces whose middle was beside the
  opening); the lining carries `c13Keep` and stays;
- **the walk had floors inside the wall** a step and a half under the courts
  (3.31 against 3.94), which you could walk down into and never up out of —
  `c13PassGround` writes the court's own paving, read a stride out of each
  face, through every cell of the passage;
- shut, it is refused (`c13PassBlocked`, in the C13 walk's `legal`).
Measured: shut stops you at the leaf; open, walked both ways with the eye
steady and no stall. `__bw.c13Dbg()` reads it.

**THE THRONE ROOM** (`THR_*`, `loadThrone`, `placeInThrone`, `startThrone`;
Uğur Yakışık, CC-BY-4.0, `assets/throne.glb`) is through door 6 of Castle
XIII's west court (the owner's second screenshot, "Go through the door"); its
right-hand lattice door, "Go out to the beach", puts you on the sand behind
the first castle facing the lighthouse (`placeOutOfFort('back')`) and saves.
The model is a stage set: it ends 2.4 m behind where you arrive with nothing
there, and there is nothing behind its two lattice doors. `buildThroneFill`
walls the end in `Wall_Base` along the hall's measured section (straight to
15.6, vaulted to 21.8), copies the left lattice door into it as the door you
came in by (a proper rotation — `(dx, dz) → (dz, -dx)`, or the copy is
mirrored), and puts a dark backing behind both side doors. The stained glass
is lifted at 0.62, not 1.15: hotter, it read as a lamp. A `startThrone(1)`
before the room has loaded only starts the load; the harness has to wait for
`c13Dbg().thrReady` and call it again.

**CASTLE XIII IS A THRIVING TOWN (`c13BuildThrive`).** The eight iron bowls on
tripods in the courts are gone (the owner: "torches on the ground don't look
good"); everything is found off the castle and hung on its walls:
- **Open court = the paving with SKY over it** (`c13Open`: lowest storey at
  `C13_FLOOR` and roof > 40). House interiors are floored at court level too,
  roofed at 17-19 m, so "floored" alone is the whole footprint.
- **Walls** are `keepWallNear` at the height asked from court cells beside an
  edge (`c13WallScan`); a wall is used only where it is flat for the thing's
  width (`c13Flat`: from in front, the nearest wall is straight back on the
  plane), and never near a door or window (`c13FeatNear`, the doors' and
  windows' own vertices on a 0.6 m hash).
- 19 wall **torches** (`c13AddTorch`, merged, flames via `keepFirePoints`, a
  pooled lamp each, plus an instanced warm WASH and SOOT on the stone behind,
  so the wall reads lit even when that lamp is out of the pool of twelve); 12
  long crimson/blue **banners** (`swayMaterial`); **flags** on the tower tops
  (parapet rings at 24.4 m, pole stood on the floor INSIDE the ring); 11
  **bunting** lines with **lanterns** (one instanced batch, swung per frame —
  30 separate lanterns were 120 draws); a **market** of 6 stalls round a
  **fountain** in the west court (drops as points, never a sheet; the owner's
  fountain recording from where it is); **flowers** under every low window,
  measured under the window's wooden FRAME (`acmat_8`), not its glass;
  **chimneys** on the roof ridges (`acmat_5`) with smoke; embers, warm motes,
  low mist; a synthesised **lute** (Karplus-Strong) from beside the fountain;
  a bell now and then. The windows (`acmat_9`, the glass) are 86 % lit
  (`fortLit`), glowing on their own: the glass map is BLUE, and the orange
  lamp multiplied by a blue map comes out grey. Inside, `updateMood` warms the
  air amber and clears the sky.
- **The way through stays clear**: `C13_PATH` (arrival door → arch → throne
  door) keeps 3.4 m clear of stalls. What stands on the floor is solid
  (`c13Solids`, discs and oriented boxes, `c13PushSolids`); nothing goes into
  the wall index.
- **The throne room's door** is measured off its own planks and frame
  (`c13MeasureThroneDoor`, PCA in plan; it is a narrow door on a diagonal in a
  corner) and dressed: torches and banners either side, a crest over it, a red
  carpet across the open stretch in front (the threshold has the lintel over
  it, so "open" starts a metre out), and firelight leaking under it, up both
  edges and in a halo. Its prompt is "Enter the throne room".
- It is built as a JOB in 3-8 ms slices (`c13Jobs`) from the moment the wall
  index is up, which is on the beach. Measured: 53 draw calls for all of it,
  0.6 ms of update; 18,000 frames of walking into everything — never in stone,
  never inside a stall; the route from the arrival door to the throne door in
  1,251 ticks with no stall. `tools/c13shot.js` (`__c13Go`, `__c13Sheet`) and
  `tools/c13walk.js` (`__c13Clip`, `__c13Route`) are the harness.

**A FACE WITH ALL THREE CORNERS ON ONE TEXEL IS A FLAT COLOUR (`fixFlatUV`).**
That was the owner's "untextured castle wall" in Castle XIII's east court: 380
m² of faces (most on the brick) whose uv collapsed to a point. Each is given its
own corners and a planar projection at the material's own measured density
(along-and-up for a wall, plan for a floor). It runs on both castles at load
(33 and 65 ms with the parse). The brick is a tiling texture, so a projection
lands on brick wherever it is.

**THE FLAIL KNIGHT HOLDS CASTLE XIII'S WEST COURT** (`MUT_KINDS.crusader`,
`placeCrusader`, `updateCrusader`, `crusaderChain`). The owner's "Crusader tank"
(`tools/crusader_pack.py` → `assets/crusader.glb`: his own fourteen clips, their
Unity playback rates written into the file as `bw_crusader.rate`) plus Mixamo's
Pro Sword and Shield Pack (`tools/ntar_moves.py -- crusader` →
`assets/crusader-moves.json`). He stands in the open square eighteen metres in
from the arch toward the fountain, facing the arch; he wakes when you come
through it (`crusaderMayWake`), leaving the castle calms him back onto his post,
and the throne room's door is barred while he lives. 66 health, poise 16, a
shield (`block` 0.5) — measured on a still player: 42 swings and 40 damage a
minute, the flail's ball 0.05–0.53 m from your chest on the frame it lands.
- **THE LOADER SHARES ONE TIMES ARRAY between tracks — and between clips of the
  same length.** `crusaderPre` rescaled his clips in place and each was rescaled
  hundreds of times into nothing; every clip gets its own copy now.
- **The hit is the BALL** (`rig.tip: 'ball_on_a_club2'`), and the aim steers it
  only late in the startup (`aimFrom` 0.78, a new kind field): aimed from the
  usual 0.55 the ball was swung into your face during the tell.
- **A blow that lands on your chest is never in the picture** — your chest is
  straight under the camera. `aimDrop` 0.08 aims at your face so the ball comes
  in through the frame; the stops are 1.9 m because the ball is 1–1.6 m out.
- His own clips key the chain; the pack's do not, so `crusaderChain` swings it
  as a Verlet rope while one of those plays and lays the bones along it.
- **CASTLE XIII'S PAVING IS TWO FLOORS ROUND THE THRONE DOOR** (0.30 and 0.69):
  `c13CourtAt` takes the highest near the paving now (`c13PaveAt` for the
  dressing). He stood 0.39 m into the stones, the runner was laid under them,
  and `bunkerFloorAt` asked the FIRST castle's walk for both masks, so a body
  killed there fell to the beach. Each castle answers from its own walk now.
- **Harness:** `tools/crusader.js` (`__crBoot` after setting skipIntro and
  reloading, `__crFight`, `__crPOV`, `__crStrip`, `__crStill`). c13shot's clock
  now creeps on every read: frozen, the boot warm loop (`while (now - t0 < 55)`)
  never ended once a warm step re-queued itself, and the page hung.

**THE CASTLE'S DRESSING IS MADE, NOT GENERATED** (the block headed "MADE, NOT
GENERATED", before `startC13Thrive`). The first pass was right shapes in flat
colours — suns with faces, clip-art crowns, rows of identical sphere apples,
glowing-cube lanterns, bead flowers, a neon outline round the throne door — and
the owner called it corny AI. Cloth is drawn the long way (`c13ClothCanvas`):
a weave with slubs, uneven dye, the sun fading the top, the street in the foot,
tide-line stains, frayed edges and holes, with a weave normal map
(`c13ClothMat`). Arms are period ordinaries in hand-laid paint
(`C13_ARMS`, `c13PaintArms`) in the dyes a town had (`C13_DYE`, deliberately
smoke-dulled). Banners hang in pleats (`c13FoldedPlane`) from iron rods; produce
is heaped in wicker baskets, every item its own lump and shade (`c13Lumpy`);
lanterns are iron straps round horn panes (`c13LanternGeos`); window boxes have
leaf cards, flower heads and trailing ivy; torches are charred rag burning at
the crown (keyed on the cylinder's uv, which survives `bakeStatic` — a local
height does not); the throne door has a worn runner (`c13RunnerTex`), a painted
shield (`c13ShieldTex`) and light only under the sill. The lit windows are
leaded diamond quarries with an uneven room behind them (`C13_WIN_GLSL`). **A
`ShaderMaterial` with no tone-map chunk sRGB-encodes linear values**, so the
fountain's "dark" water came out cyan; it is near-black with the light on it.
Keep lifts low (0.09–0.22): everything here is lit by torches, and a lift that
makes cloth readable at noon makes it a poster at night.

**THE MARAUDER SITS ON THE THRONE NOW, AND STANDS UP TO FIGHT IN THE THRONE
ROOM.** (SUPERSEDES "he waits outside the castle", `fortOut` and `umbraLimZ`,
which are gone.) He is made at module load at the throne's foot
(`UMBRA_SEAT`, room-local (0.05, 3.845, -5.25), a stride in front of the seat:
the model's `Throne.001` has its cushion at 0.71 m over the dais, its front
edge at z -5.48 and its armrests at 1.08) with `kind.thrBody`, seated
(`st.thrSeat`, `sleepIdle: 'uSit'`). He wakes once you are past room-local z
`UMBRA_WAKE_Z` (7.5) on the carpet, or on a blow or a round; the wake is
`uRise` (`UMBRA_RISE_DUR` 2.5 s, the roar the fight opens on, no turning
through it) with a shriek as he straightens, then he comes down the dais.
`thrClampUnit` holds him in the hall's stone and smashes the furniture he walks
into; `updateThroneBoss` (after `updateCrusader`) draws him only in the hall,
eases him onto its floor, and puts him back on the throne whenever you are not
in it — including when a save's `calmChasers` has put him to sleep standing on
the carpet. A save that killed him at either old spot still retires him.
- **THE SIT, THE LEAN AND THE PUSH-UP ARE SOLVED** (`UMBRA_SIT`, `UMBRA_RISE1/2`,
  `tools/umbrasit.js`): coordinate descent on his body-axis angles against joint
  targets measured off the throne, the pelvis 0.62 m back over the cushion.
  `poseRig`'s `build` takes `hipF` now (metres along the body's forward, like
  `hipY`), so the hips sit back on the seat and come forward over his feet as
  he rises, rather than his feet sliding.
- **THE SOLVER'S BASE MUST BE THE STANCE**: stopping every action AND disabling
  it made `poseRig`'s `a.play()` stamp nothing, and the first solve was built on
  his bind pose — measured in the game, the pelvis sat 0.22 m low and the knees
  half a metre out. Stop them and leave them enabled, then check `__usWhere({})`
  against the game's own `uStance` before trusting any number.

**THE THRONE ROOM'S GREAT WINDOW IS THE OWNER'S OWN PICTURE** (`THR_WIN`,
`buildThroneWindow`, `assets/throne-window.jpg` built by `tools/throne_window.js`
from `tools/throne_window_src.jpg`). The window is an APSE, not a pane: five
glass facets up to 16.41 m and a half-dome to 20, plus two front facets that
turn toward you. Its faces are lifted out of `Wall_Base` (uv2 inside the glow
atlas's window rectangle, or anything of the wall inside the apse) and the
picture is projected straight down the hall, so from the carpet it reads flat.
The composite is drawn in that frame (x -4.75..4.85, y 4.05..20.05, 128 px a
metre): the picture, its black frame trimmed, fills the straight part inside a
red band with gold pearls; the dome is a tympanum in its own blue with roundels
cut from its own glass; the front facets are blue diamond quarries drawn
squeezed by `KX` (0.21) because two metres of their depth project into half a
metre of x, and so are their leads, or they come out a hand wide on the glass.
It is unlit at 0.55 linear, which is the old window's level from the carpet,
measured. **The apse opening's reveal was ALSO mapped with the glass** — colour
and glow — so a ring of the old shards stood round the new picture; its jambs
and soffit take the side wall's stone uvs and a black glow texel. A ray that
"hits the new mesh" does not prove the old one is gone: coplanar faces drew the
old glass over the new at the same depth.

**A CASTLE'S WALK HOLDS YOU TO THE COURTS (`siteCrossed`, `siteMainStep`,
`siteOnMain`).** In Castle XIII a narrow alley between two buildings had a
crack in its drawn stone you could be shoved through, onto floor behind the
houses with the sea showing under it. Two rules, at the end of both castles'
walks and in their knockback clamps:
- **a frame's move may not cross a drawn face**, tested at three heights and
  on three parallel lines 5 cm apart. One line slipped through a seam between
  two triangles;
- **and you must stay on the courts' own floor.** That is a walled flood from
  the arrival spot, built in slices on the approach (`S._main`), with a
  one-cell margin. It catches a real diagonal crack that no segment test sees.
Measured: no shove into any wall ends off the courts, and the walk tests are
unchanged (the route reaches all 8 waypoints, 0 frames in stone).

**MOVING BETWEEN THE CASTLES AND THE THRONE ROOM SAVES.** Going in by the
first castle's gate, through its back door into Castle XIII, and into the
throne room are all checkpoints (`fortIn`, `c13In`, `thrIn`); leaving to the
beach saves too. `saveRoom()` answers `fort` / `c13` / `thr`, `ROOM_BACK` can
restore all three, and `clearRoomFlags` puts `inFort` and `inC13` down.

**THE FLAIL KNIGHT HOLDS HIS WEAPONS.** By the file's own bind his shield
hangs 0.57 m off his wrist and the haft 0.46 m off his other hand, so they
floated in every clip. `crusaderSeat` fits both from their own shape:
- the haft goes through the right fist;
- the shield's front is the side its middle sinks away from.
Every clip's tracks on those bones are dropped. `crusaderShieldTick` then
carries the shield upright on his left forearm every frame.

**AND HIS FIGHT IS READABLE.**
- `naturalSwings` was never called for him; `updateCrusader` calls it now.
- Each swing has a held cock (`natHold`, `cockF`), so the flail visibly draws
  back and hangs before it comes.
- Every blow lands at 2.1–2.4 m (`stop`), which keeps the ball in the frame.
  Closer, it landed beside or behind your eye.
- `stepBack` makes him give ground when you crowd him.
- On the wind-up the chain rattles and a glint shows on the ball
  (`sfxFlailTell`).
- On the strike there is a rush of air and a faint trail
  (`sfxFlailRush`, `makeFlailTrail`).
- A ball that comes down near the paving thuds, sparks and throws dust,
  whether or not it found you.
- He is lighter (`emis` 0.24, warm rim, gamma 0.86).

Measured hands-off: 30 swings and 35 damage a minute, about 80 % of contacts
on screen. `tools/crusader.js`'s `__crStrips` and `__crPOV` are the harness.


**THE SLOT BESIDE THE GATE IS WALLED UP (`buildFortNotchWall`, `FORT_NOTCH`).**
Between the gate tower and the round tower east of it the model leaves a
crooked slot a stride wide, open to the beach, with no paving: the dune and
the sea showed in it as a ragged dark-blue floor with loose blue shards over
it (the cliff poking up through the unmasked cells). A curtain of the
castle's own stone (`acmat_8`, uv'd at ~0.3 of the map a metre) closes the
mouth tower face to tower face, 5.45 m with three merlons, and the slot
behind it (a flood from inside it, plus a box for its far end east of the
round tower) goes into `FORT_M`, which also makes it solid from the beach.
The mask cut is kept a whole cell BEHIND the wall's face, or the sand's
ragged cut shows as teeth along its foot. How it was found: a probe of what
the walk's floor is made of (`tools/castlefloor.js`) found nothing; a notch
search on the mask (open beach with mask on two opposite sides within 3 m)
did, and `tools/widestill.js` renders 16:9 stills to match a screenshot.

**THE LOST FARMER (`farmLostTick`, `farmRecall`).** A farmer out and alive
but neither within 8 m nor in line of sight (`keepHitsWall` at his chest)
for 12 s (24 while three or more are out) is sent back indoors and out again
through a door (`farmSendOut(u, true)`, which may use a busy or near door).
The very last man must come within 8 m — hanging back in the dark counts as
lost. And if nobody is out and three sends in a row find no door, every
door's `busy` is cleared and one is forced (a man retired mid-burst never
handed his door back). Measured: a farmer pinned 40 m off came out of a door
at 23 s and was at 1.5 m soon after; a full fight still ends (78 s, 20 kills).
`tools/farmlost.js` plays the fight and logs anyone who goes missing.

**A FARMER YOU KILLED STAYS KILLED (`farmKeepDead`).** The checkpoint a death
loads is the gate's, written as you came in, so every farmer cut down since
came back. Each death is now written straight into the save that is there,
and the last one sets `fortFarm`. (Leaving by the gate always saved the dead
correctly; this is the death-and-reload case.)

**THE THRONE ROOM'S DOOR MOVED (`C13_THR_DOOR` = `ck(-24.93), ck(13.53)`).**
The owner's screenshot: the tall door at the west court's far end under the
keep, seen from local (-34.8, 14.1) looking 2.74 rad. Found by clustering the
oak and iron (`acmat_14/16`) vertices and taking the one dead ahead of that
view; `c13MeasureThroneDoor` measures it as before (it faces (0.84, -0.54)).
`C13_PATH` ends on it, so the fountain (which keeps off the path) moved too —
and with it the knight's post and his save key, so a dead knight is now dead
under ANY `crusader@` key (`placeCrusader` and the restore).
**The overlay's `look` is `lookEuler.y`, and so is `__bw.look(yaw)`:**
forward is (-sin, -cos). `tools/c13look.js` renders 16:9 stills from it.

**LEAVING THE THRONE ROOM COMES OUT INTO THE WEST COURT** (`placeOutOfThrone`),
a stride in front of the door, facing away; turning round shows the door in
the keep. It used to be the sand behind the FIRST castle, whose six-metre back
wall was nothing like the hall you had left. Both the dais door and a new one
at the hall's near end say "Leave the throne room"; the save is `c13In`.

**THE MARKET IS GONE; THE FOUNTAIN STAYS.** No stalls, barrels or crates in
`c13BuildMarket` (the owner: "take out the stands and just have the fountain").

**CASTLE XIII IS LIT (`c13LightsTick`, `C13_LAMP_K`, `c13TorchPools`).** Its
stone is lit mostly by its OWN EMISSIVE MAP (`fortDress`'s night level), so
ambient and lamps barely moved it: inside, the castle's `acmat` materials'
emissive is warmed (×(1.22, 1, 0.8)) and lifted ×1.45, the moon ×2.4, ambient
×2.7, hemisphere ×2.5 (intensities only: `updateMood` owns the colours and
rewrites them every frame), torches ×1.7, all put back on the way out. Each
wall torch throws a warm additive pool on the paving (one instanced draw),
the ground mist is 130 soft sheets at 0.30-0.50 alpha, and the fog is ×0.9
instead of the first castle's ×0.55.

**THE FLAIL WHIRLS (`crusaderChain`, `u.whirl`).** Through every flail blow's
wind-up (not `cBash`/`sKick`), the chain's points are pulled onto a tilted
circle over his flail shoulder, spinning up to 2.1 turns a second with a
swish each half turn, then let go at the strike so the rope's own momentum
carries the ball in. Keyed own clips give up their keys while it whirls and
blend back after. The strike trail is wider and brighter. (The owner: "i cant
even tell he is swinging".) `tools/crlive.js` renders a live swing.

**FARMERS ARE KNOCKED DOWN WHERE THEY STAND, IN PIECES.** `ragK` 1.15,
`ragVmax` 6.5, `ragTravel` 5, `ragLift` 0.45 (from 3.3/18.5/22/1.15: they flew
out of sight), `pieceK` 0.45 on the severed pieces' throw, and two to four
pieces a kill (65 % through the middle on a heavy). The tavern's drinkers
inherit it. Measured: body 0.3 m from where he stood, four pieces off.

**THE MARAUDER, HARDER AGAIN:** hp 115 (80), poise 26, block 0.62 at 0.74 a
block, stun/recoil 0.24, bleed resistance 1.6, knockdown 0.07 every 26 s,
and a hotter rage. Tells untouched.

**THE FLAIL IS A WEAPON NOW, NOT A PENDULUM (`crusaderChain`).** Three things:
- between swings the rope is heavily damped (0.90 a step) so the ball comes to
  hang off the haft in a second instead of orbiting him through the exchange;
  and no link may move more than 0.45 m in a frame, or the rope snaps about;
- the body is SOLID to the chain: every link is pushed out of a capsule round
  him, so a swing let go behind his head no longer comes round through his
  helmet and chest;
- a blow goes where it is aimed. The rope is physics and the aim turns his
  shoulder, which cannot steer a ball on a chain. Through the strike the ball
  is GUIDED on a curve from where it was when the wind-up was let go, up over
  his flail shoulder, down onto your chest on the contact frame, blended in
  over the swing and never further from the haft than the chain is long; the
  links are laid between with a little sag. After the contact the physics has
  it back, so the follow-through is a real swing carrying on.
- **and held in the gold it holds too**: the artifact freezes the mixer and
  the body, and the rope is simulated outside the mixer, so the ball went on
  swinging round a statue. `crusaderChain` returns while `st.immob > 0`.

## The beast on the chain, and the throne room's two takes (2026-10-08)

The owner: put DanteGuy's "Dante Beast FPSC Pack" on a chain round its neck in
the throne room; the marauder cuts the chain and it charges; he watches and
only fights if hit; when it dies he gets up slowly and charges.

- **The file** (`assets/dante.glb`, gltfpack 1024): Biped rig, clips named
  `Dante Beast|dante2_skeleton|Attack1` etc. — `dantePre` keeps the last part,
  lower-cased: idle, walk, run, attack1 (2.7 s, contact f46/81 = 0.568, two
  hands), attack2 (2.23 s, f33/67 = 0.49, right hand), rage, stun, death
  (4.43 s, forward onto its face). Model faces -0.585 rad (`faceFix: 0.585`).
- **`h` is NOT its height here.** Its origin is the PELVIS, and the scale
  comes out as `h / (origin → top)`: at `h: 2.35` it stood 3.44 m. `h: 1.78`
  gives 2.5 m. Measure the box after loading whenever an origin is not at
  the feet.
- **Placement**: `DANTE_SPOT` (-2.30, -1.30) is the hall floor (2.68 over
  `THR_Y`) left of the carpet at the dais' foot; the dais top is 3.85, the
  steps run z -1 → -5. The chain is bolted to an eye on the OUTER FACE OF
  THE THRONE'S RIGHT ARMREST (`DANTE_RING`, y 0.90 over the dais) — a floor
  ring anywhere he could not reach seated made the cut impossible.
- **The collar**: the beast's neck is buried in its shoulders. A torus round
  the neck bone at 0.19 m was entirely inside the mesh (render it red to
  see). 0.30 m at 0.55 of the way neck → head shows as a ring each side of
  the head; the chain hangs from the ring's lowest point (`danteCollarLow`),
  not from inside the neck.
- **Scratch-vector aliasing**: `stepThrChain` held the collar in `_chV` and
  then reused `_chV` for every link's midpoint — the collar was put on the
  last link. A position kept across a loop gets its own vector.
- **The chain** is a Verlet rope (points a link apart, 10 iterations, floor
  from `thrStandY`, pinned at the eye and the collar), links an
  `InstancedMesh` with every other one turned 90°. Iron needs to be LIGHTER
  than the steps (0x8a847a, emissive 0x2e2a24) or it is a black line on black.
- **The cut is SOLVED**: the marauder's blades are separate meshes
  (`Blade1_94` under `Hand1R_95`, tip 0.92 m past the hand, found as the
  blade's farthest vertex). `tools/umbrasit.js`'s `__usWhere` plus a tip
  target solved `uCut`'s top (tip 2.83 over his feet above the right
  shoulder) and its contact (blade middle 0.82 m out at armrest height, tip
  a third of a metre off the dais) — only chest, right arm, hand, clavicle
  differ from `UMBRA_SIT`. Group frame: x his LEFT, y up, z his front.
- **The takes** (`thrCut`, in `frozen()`): the camera is turned, never moved.
  From 14 m down the hall a 26° lens shows nothing; `thrCutFov(target, h)`
  picks the lens that makes h metres fill the frame (8–12° on him, ~20° on
  the beast). `updateWorldSparks` lives in `update()`, which a take stops —
  the take calls it, or the sparks at the snap hang in the air unseen.
- **Phases** (`thrScene.phase`): 0 chained → 1 cut → 2 its fight → 3 dead →
  4 rise → 5 his fight. `throneMayWake` refuses until 5; a blow on him wakes
  him (his own provoke) and the beast's chain goes too; a blow on the
  chained beast starts the cut. A restore with the beast dead is phase 3 and
  the rise plays when you come up the hall.
- **Leaving** through the lattice door now goes OUT TO THE LIGHTHOUSE
  (`startThrone(-1, 'lh')` → `placeOutOfFort('back')`: the beach behind the
  first castle, facing it).

## The beast, second pass (2026-10-08)

- **"He keeps clipping into the player"**: the beast is bent double — head and
  fists a metre ahead of its pelvis-origin — so `body` 1.30 (the shove radius,
  his chest), `lungeStop` 2.35, swing stops 2.25 / 2.45 and reaches 2.75 /
  3.05. Measured after: closest 2.06 m, blows landing at 2.1–2.6 m.
- **Sliding**: `gaitBySpeed` + `velGait` + `rag` naming his toes
  (`Bip01_R_Toe0_094` / `Bip01_L_Toe0_079`) so `measureGaits` reads his own
  strides — walk 1.39 m/s, run 2.86 m/s — and the body is held to them
  (median mismatch 0.05 m/s). And **`kind.planted`**: his attack clips carry
  no travel, so the startup walk-in, the gap-closing `lungeLead` and the
  chained step-in all glided him (10.7 m/s in a smash after you stepped
  back). A planted kind skips all three, caps its lunge (`lungeMax`), and
  DROPS a swing whose target left reach early in the startup and runs after
  you instead — after: ≤0.21 m/s while swinging.
- **Harder / more aggressive**: 80 hp, poise 20, aggr 3.4, press 0.96, chains
  of three, `reacts`, `smart`, a rage at half health (`rageClip: 'rage'`).
  He does NOT circle — his only sideways clip is his walk.
- **The collar** is fitted to the mesh, not the bones (`fitDanteCollar`): the
  neck flesh sits 0.18 m off the neck→head line and there is no neck
  narrower than the skull base; the section there (0.88 of the way) is an
  ELLIPSE ~0.19 × 0.29 m. A tube bent along it, stored in the neck bone's
  frame, follows every clip; the chain hangs from its lowest point.
- **The rise waits for the fall**: the death clip is 4.43 s and starts ~0.4 s
  after the blow; the take now needs the clip finished AND 1.3 s past its
  length. `noTail` skips the warden death's tail thump four metres behind.

**THE BEAST, THIRD PASS (2026-10-09; "his hits never really land, his arms
look twisted").** `aimed: false` — the shoulder correction at aimK 1.6 was
the twist. Reaches set from his hands (smash 2.1 m at chest height, backhand
2.3–2.6 m at hip): dA1 reach 2.45 / stop 2.0, dA2 2.75 / 2.25. `landSlop`
0.22 and `limbR` 0.28: at 0.45 eight blows scored at 2.3–2.9 m with the
hands half a metre short. `plantSlack` 0.2: a planted swing whose target is
beyond reach early in the startup switches to a longer swing it owns (inside
0.2 s) or is dropped with `st.closeIn` 0.5 s, during which he is not "near"
and WALKS in — without it he started and dropped 342 swings in 25 s, because
`near` uses his LONGEST reach. After: contacts at 2.6–2.7 (backhand), hands
on you in the stills.

**THE FARMERS AGAINST THE DOUBLE (2026-10-09).** The owner's damping on them
(`ragK` 1.15, `ragVmax` 6.5, `ragTravel` 5, `ragLift` 0.45, `pieceK` 0.45 —
"they fly too far, it looks like they disappear") stays for blades; a SHOTGUN
kill overrides it per body (creatures.md, `rBL`): thrown 3.6–6.2 m, hips
lifted 0.4–1.4 m, ~0.6–0.9 s in the air, still inside the courtyard's walls.
The crowd numbers are in weapons.md ("THE CROWD").

**A DEATH PUTS THE WHOLE FARMER FIGHT BACK (2026-10-09; the owner: "there's
always less farmers in the castle fight when I reload the checkpoint — it
should fully restart the fight").** `farmKeepDead` no longer writes each
death into the save on disk; it only notes the key in `deadUnitKeys`. A death
loads the gate's checkpoint exactly as it was written (every door full), and
the dead are still in any checkpoint written AFTER them — leaving by the gate,
the west court, the throne room — which is the progress that should keep. The
2026-10-08 "a farmer you killed stays killed" above is reversed by this.

**THE BEAST, FOURTH PASS (2026-10-09; "too slow and clumsy, needs more attack
animations and scary aggression, connect better").**
- **Five swings out of two clips.** `danteMirrorClips` (in `dantePre`) reflects
  the backhand across his own sagittal plane at load → `attack2m`, the other
  arm. The recipe that worked, after three that did not: the plane is the
  CLIP's (hip to hip at its first frame, squared to the spine, through the
  pelvis); the per-bone right-hand factor `G = Rm_bind · F_b` is measured ONCE
  in the SKIN's bind pose (`bindMatrix · inverse(boneInverses[i])`, which is
  a symmetric figure: hips, shoulders, hands and feet on one axis, every
  partner exactly a half turn off its reflection), and holds under any turn
  of the whole animal; locals are re-derived under the mirrored parents;
  quaternions kept on one side of the sphere frame to frame. What failed:
  `S·W·S` with the plane's offset in the right-hand factor (every bone 680
  units off — tore him apart); F measured off the LOADED nodes (a bent, twisted
  idle frame: F ran 144°–178°, and the mirrored beast was hunched and turned);
  the plane from the bind figure (he faces another way in it: mirrored beast
  turned 90°). Verified by stills: the mirrored backhand is the original's
  exact reflection.
- **Rate.** `naturalSwings` takes `A.rate`: the clip plays at that speed,
  startup and recovery alike, still landing on its contact frame. Smash 1.4x
  (wind 1.10 s), backhands 1.5x (0.73), the quick ones 1.9x (0.58). Five
  entries `dA1 dA2 dA2m dA3 dA3m` (dA3/dA3m are the backhands fast), chains
  left-right-left at 0.6–0.82, `chainMax` 4.
- **Numbers:** `speedK` 1.75, rage 2.1; `gaitMax` 1.5 (at 1.25 a sprinting
  player walked away from him); `aggr` 4.2 / rage 4.8; `press` 0.98; `feint`
  0.10; `step` 0.20; `turnMax` 7; `fade` 0.11 (the 0.20 crossfade was the
  "clumsy": every swing began with the arms sliding out of the last pose).
- Measured, standing still at 2.4–2.8 m with health pinned: 12 blows landed
  in 15 s, chains of four, all five swings drawn over 20 s (13 starts).
- Chase, measured: from 9.5 m he is on you (3.2 m) in 2.75 s, running at
  3.6 m/s — faster than your walk (3.4), slower than your sprint (5.7, five
  seconds of it). `gaitMax` 1.5 is the cap; raise it before `speedK` if he
  needs to be quicker, or the feet slide again.

**THE BEAST'S OWN VOICE (2026-10-10, the owner's recordings).** `voice.rec`
on his kind is a map of role → bank: `roar: 'danteChain'` (two screams cut
from the end of a 37 s file — the first 28 s are silence), `hurt`/`tell`:
`danteHit` (one take cut at −28 dB into ten grunts, `DANTE_HIT_N`), `die:
'danteDeath'` (4 s, the length of his fall). `mutVox` with an object `rec`
takes the WHOLE bank as the pool at the clip's own pitch (±2 %), and a role
the map leaves out falls back to the synthesised throat. The chain take plays
scream 1 through `playSampleAt` at him as he rears (`C.raged`), the synth roar
only if the bank has not landed.


## 2026-10-13 — every door names where it goes

XIII's "Leave the castle" sent you through `placeOutOfFort('back')`, the
first castle's back-door EXIT, which the lighthouse island had taken over the
day before, so the owner left XIII for the first castle and stood on the
island. The castles are one road now, and each door names its own
destination (details in `docs/notes/lighthouse.md`, 2026-10-13): fort gate ↔
beach, fort back door → XIII only, XIII "Back to the first castle" →
`startFort(1, 'fromC13')` → inside the fort's back door facing the gate
(`fortBackInside`), XIII arch → throne, throne near door → XIII court, throne
lattice door → island drawbridge, island postern → throne lattice door. The
postern outside the fort's back wall is barred (`bare`). **A placement shared
by two doors is a trap: change it for one and the other goes there too.**
The beach map numbers the four and draws the road between them in red.

## 2026-10-13 (later) — the passage between the castles, XIII's north door

The owner: "make the castles look like they connect from the doors used when
you look from the lighthouse island". The first castle's back door is at
world (21, −1115.3) — its doorway is open in the back wall's outer face
(−1118) at x 20–22 — and XIII put you in at its EAST tower door (122, −1174),
a hundred metres off with nothing between. Measured by raycasting: XIII's
north wall's outer face at z ≈ −1134 for x 28–50 (receding to −1149 at x 20,
the north-west corner), its inner face at −1136.25 (x 39), the wall 16 m tall
(top 20.4); the court just inside is open at x 37–40 (floor 3.94), a tower
fills x 29–36; the bluff between the castles is a plateau at 3.58 → 4.0.
- `buildCastleLink` (called when XIII lands): a covered gallery from
  `CASTLE_LINK.a` (21, −1117.6) to `.b` (39, −1134.5), seven 3.4 m bays
  stepping up the plateau, ashlar walls (`lhAshlarMaps`, `fortDress`) with
  planar uvs (`planarUV`, a block 0.8 m), arrow slits, buttresses, a slate
  roof (`lhSlateMaps`) and a pair of lamps at each end. No colliders: it is
  past `CLIFF_BLOCK_X`, out of reach on foot; walked by the cut.
- `C13_NDOOR` (world 39, −1136.25): a plank door in an ashlar frame on the
  north wall's inner face, "Back to the first castle". `C13_SPAWN` is a
  stride inside it facing into the court (yaw 0), so the fort's back door,
  XIII's restore ('c13In') and its way out all use it. The east tower door is
  only a door now.

## 2026-10-13 — the passage between the castles, in their own stone

The owner: "make the connection of the castles you added blend more too the
textures dont match the castle it just looks like ai slop make it better."

- The first passage used the lighthouse's ashlar (`lhAshlarMaps`) at 0.8 m
  blocks and a slate roof: neither castle's stone. `buildCastleLink` now uses
  the castles' own MATERIAL OBJECTS (`linkCastleMat`): XIII's wall brick
  `acmat_4` and the first castle's rubble `acmat_8` — so the night grade
  (`fortDress`) and the fog are theirs.
- **Their scale, measured off their faces** (median world length per uv unit
  over horizontal / vertical edges): XIII `acmat_4` 11.76 m along a wall,
  23.37 m up it; the first castle's `acmat_8` 5.30 / 3.36. `planarUV2(geo,
  ku, kv)` lays uv by face normal at those. (Both maps repeat; `acmat_4` has
  four material instances in XIII — any one serves.)
- The shape: a battered rubble footing, XIII brick curtain walls both sides
  with a rubble string course, a brick parapet and merlons with rubble caps,
  rubble-dressed slits, a flat walk roof below the parapet, and a square gate
  tower half way (rubble quoins, battlements, a lit window each side). The
  lamps at the ends stay.
- It needs BOTH castles in: `buildCastleLink` returns until `fortReady` and
  XIII's model are both there, and is called from both loaders.

**XIII: IN BY THE EAST COURT AGAIN, AND THE NORTH DOOR IS OUT (2026-10-13; the
owner: "after the farmer fight … the door to XIII needs to spawn you here [the
east court street] then the door with the red carpet leads to the throne room.
take out that door you added. dont change the position of the castles just the
doors").** `C13_SPAWN` is HEAD's again (`ck(28), ck(-8)`, yaw 1.75: down the
east court, the arch ahead) — just inside the north door it put you 4.5 m from
the red-carpet door, past the arch and the knight. `buildC13Doors` is the
invisible proxy at the east tower door (`C13_DOOR`) again, now "Back to the
first castle" → `startFort(1, 'fromC13')` (NOT HEAD's `startFort(-1,
'back')`, the island's exit by now). `C13_NDOOR` and the `c13NorthDoor` frame
are gone; `buildCastleLink`'s gallery stands, as scenery.

**THE THRONE ROOM'S END WALL HAD HOLES (2026-10-13, "THE THRONE ROOM IS MISSING
WALLS").** `buildThroneFill` builds the end wall (the model stops at z 20.96)
from a run of the left wall's bays turned a quarter round — and dropped any
triangle with a corner outside the run. SketchUp fans a wall off far corners, so
the bottom 3 m across the whole width, full-height strips at both sides and the
upper corners were open onto `thrEndBack`'s black (55 wall, 33 window, 30 beam
triangles). Each triangle is now CLIPPED to the run (Sutherland–Hodgman against
z = BAY ± 6.55 and y = 15.75), position, normal and all three uv sets
interpolated on its own plane, so the stone carries on seamlessly; and a plain
`Wall_Base` plane (`thrEndPlain`, the lunette's uv recipe) stands 6 cm behind
the bays, so nothing can show black again. Rendered from mid-hall: the whole end
reads as wall.

**DANTE GOES LIMP AT THE END OF HIS FALL (2026-10-13).** His `rag` map is the
whole biped now (Bip01_* → Character1_*). `updateDante`, on the last frame of
his `death` clip, calls `mutRagdoll(D, 0, 0, 0)` and sets every particle's
previous position to its current one — no throw — so the arms and head settle
onto the flags from the pose the clip ended in. Measured: 22 parts, the body
lying at the floor (hips 0.7 m, hands and feet 0.6 over the hall's 602.2) and
staying there. **The marauder looks at you through the chain cut too**
(`thrHeadToCamera` after the mixer in the `chain` take).

**THE FARMERS LOST THEIR POSTER COLOURS (2026-10-14, "the farmers look too
cartoonish make them match the style better").** `farmGrit`'s map_fragment now
starts by washing the albedo halfway to its own luminance and raising it to
the 1.12 power (1.22 was too dark: the faces went to silhouettes against the
cobbles); the emissive lift gets the same 50 % desaturation before `fgMul`.
Cache key `farmGrit3` — bump it whenever the injected GLSL changes, or the old
program is reused. Judge it in the courtyard (`tools/farmlook.js`,
`__farmLine`), not in a studio: the point is that they match the stone.

**THE MARAUDER'S RISE TAKE NEVER PLAYED.** A hit while he sat on the throne
went through `umbraProvoke`, which woke him straight off the seat and skipped
the take. Now, while `thrSeat` and `thrScene.phase < 5`, a provoke only starts
`startThrCutRise()` (if phase 3, no cut running, `uRiseSlow` loaded) and
otherwise returns. Leaving the throne room mid-take puts phase 4 back to 3
(and 1 back to 0 for the chain take), so it plays in full the next time.
Measured: a hit while seated leaves him seated; after the beast dies the rise
plays (phase 3 → 4, 3.4 s, → 5).

**THE FARMERS HOLD THEIR TOOLS, AND THE FOLDS ARE IN THE LIGHT (2026-10-14, round 3).** Measured from the front and the
side INSIDE a frame (see harness.md — the life layer's curl is undone after the render): every handle lay across the
outside of half-bent fingers, the rake's under the wrist. The handle went through `palm` (62 % wrist → middle
knuckle, the flat of the palm) and the curl was 1.2 a joint. Now `FARM_FIST` 1.5, and `farmSeatTool` closes the right
hand's fingers by it, takes the mean of the four fingers' joints 1-4 (the hole the fist makes) and moves the tool
there, in the hand's frame (`u.farmPalm` is where `farmArm` put it). Detail: `farmGrit` puts the file's AO into the
COLOUR (`texture2D(aoMap, vAoMapUv)`, squared, 60 %) and into the emissive lift — three's aoMap darkens only ambient
light and these men are lit by direct light, so every fold and seam was being thrown away; relief at a 3 mm grain and
in long hanging folds; normalScale 2.1; a roughness floor of 0.58 (0.25 was a plastic sheen). Cache key `farmGrit4`.

**THE MARAUDER WAITED FOR A HIT AFTER DANTE (2026-10-16, "make the marauder attack right after you kill dante, it
waits until you hit right now").** The rise take waited for `fell`: Dante's death clip within 0.03 s of its end. But
`updateDante` hands the body to the ragdoll at 0.04 s from the end and the clip stops there, so `fell` never came true
and only `umbraProvoke` (a blow) started the take. `fell` is also `!!D.rag` now, and the beat on the body is 0.4 s,
not 1.3. Measured: the kill at 0 s, the take at 5.0 s (the 4.4 s fall + the beat), he is up and charging at 11.5 s.
Two end-of-clip tests that differ by a centisecond is a door that never opens.

**THE PALADIN (2026-10-17, the owner's "paintpoly paladin knight").** Comes into the farmers' fight in the first castle
when half the twenty are dead (`palMayCome`, from `updateFarmers`), with a take (`palStartCut` / `updatePalCut`, wall
clock, `palCutRef` in `frozen()` and the lens, declared at the top of the file): the bell's last stroke, a low drone
(`palDrone`), dust where he stands out of the dark beyond the nearest farmer, the farmers stop and turn to him (their
mixers ticked by the take, idle), he walks up dragging his point (sparks when the tip is under 0.45 m), the wide sweep
(`pWide`) takes the man's head off (`palKill` + `finishMutant` by hand: `gunHead` → `burstHead`) with the world
slowed to a fifth for 0.75 s, then he turns to you and roars and the fight is his (`forceSwing` pLeap / pWide).
- **Model:** `tools/paladin_pack.py` rebuilds the Rigify rig onto 52 Mixamo-named bones (twist halves, pelvis,
  breast and palm merged into their chain bones' weights), skins the sword wholly to `RightHand`, hangs
  `paladin_tip` / `paladin_hilt` / `paladin_pommel` empties off the hand, and repaints the storybook lilac as
  blackened steel (the painted light kept as wear), a black-red tabard and dark hide. 1.4 MB. At `h` 2.45.
- **Moves:** `ntar_moves.py -- paladin` (`--partial` writes a set whose clips are still coming). Swings: the owner's
  Mixamo `paladin moves` folder on the Desktop (Standing Melee Attack Downward/Horizontal/Backhand, Combo Ver. 1–3,
  360 Low, Run Jump Attack, Taunt Battlecry, Falling Back Death). Stance, gait, flinches: Great Sword Pack clips the
  orc does NOT use (idle 3–5, impact 3–5, blocking 2, casting, death 2). The sources moved to
  `~/Desktop/BEACHWALK ASSETS`; the set says so (`SRC`).
- **Swings he has no clip for are not thrown** (`kind.clipGated`, in the pick). `hit` comes off the json at author
  time (`authorPaladinClips`) so `natural` times every swing off its own contact frame; `natHold` holds the top.
- **Cleave:** `palCleave` — a farmer whose chest (1.15 m, r 0.5) or head (1.55, r 0.42) the hilt→tip segment passes
  near during a `cleave` swing's strike window dies (`palKill`, head 35 % or when the head was the hit).
- **Heavy guard:** `blockMutant` / `parryMutant` call `palBlockFx` for a `heavyBlock` kind: 44/64 world sparks off
  the point of HIS blade nearest your eye, the deflect lamp, a low `blockMil`, a slam, more shake, hitstop 0.13/0.26,
  and the block's shove ×1.5.
- **The street is not won until he is dead too** (`paladinDone()` gates `farmFight.done`); `farmCalm` → `palCalm`;
  `farmRetireAll` retires him (a save from before he existed, with the street already won).
- **Boss bar:** `palBarShow` / `palBarTick` — the game's first; a DOM bar under the picture, "THE PALADIN".
- Not the beach's ground clamp (`!u.kind.paladin`); `fortBody` gives him the castle's stone (`fortClampUnit`).
- **His entrance spot must be SEEN**: the first try put him on open cobbles round a corner and the take's first six
  seconds were a wall. `palStartCut` now wants a clear line (`keepHitsWall`, FORT_SITE) from your eye to his chest
  and head height, and from him to the victim at knee and chest height, scoring far-and-behind-the-victim. The victim
  is the farmer nearest EIGHT metres off (more than 5): a man at 3 m put the roar on top of the lens.
- **Harness:** `tools/paltest.js` (`__palBoot`, `__palCut`). In a pane that is not focused rAF gives NO frames: drive it
  with `tools/burntest.js`'s fake clock (`__clockOn`, `__adv(n)`); `b.frame(n)` alone advances real time only (a
  thirtieth of a second for thirty frames). The intro waits on wall time: let a few real seconds pass. A still of the
  player's view needs `renderer.setSize(...)` first — the hidden pane's canvas is 0×0. tools/farmfight.js's
  `__unfreeze` spins up to 5,000 frames if the intro never finished: it held the page for minutes.

**THE PALADIN'S MOVES, ROUND 2 (2026-10-17): the EEJANAI slashes, a real grip, and one rest per skeleton.**
- **Sources:** the owner's EEJANAI "Free Sword Animation" (nine slashes, three stances; `~/paladin moves/Assets/
  EEJANAI_Team`), MocapOnline's "TC Sword" free pack (`~/Downloads/TC_Sword_Free_Pack`: ready idle, walk, run, one
  combo), the Great Sword Pack for flinches, strafes and death. EEJANAI's FBXs have the HIPS AS THE ARMATURE OBJECT
  (`EEJANAIBot:Hips` under an `Armature` empty, 0.01 scale) and prefixed bones: `tools/eej_convert.py` re-lays each on a
  plain Mixamo skeleton (Copy Rotation, world→world, per bone — they share rest axes; a Child Of on every bone counted
  each parent twice — and a Child Of with its inverse set at rest for the hips) and bakes to `~/paladin moves/converted`.
  Its three STANCE FBXs are a near T pose (the real stances are Unity humanoid .anim curves): not used.
- **ONE REST PER SKELETON (the owner's "all bunched up and ugly").** `ntarRetarget` aligns the rig once, to the FIRST
  clip it is handed, and plays every clip's delta from that rest. Fed Mixamo, MotusMan and EEJANAI clips together, the
  TC walk and the slashes were played off Mixamo's rest: shin swinging sideways, arms flared. `authorPaladinClips`
  groups clips by rest (rest Hips quaternion + LeftArm rest position) and retargets each with the first of its group;
  `facingRef: 'mixamo'` only for Mixamo's rest (it compares the hips BONE's rest to Mixamo's, meaningless for others).
  After: his walk's bone directions match the source to a hundredth.
- **THE GRIP** (`tools/paladin_pack.py`): the hand is a leaf of the retarget and takes its FOREARM's rest alignment, so
  the blade is seated as the captured swordsman's sat at HIS rest, turned back by the smallest rotation that lays the
  paladin's forearm along his (`Ai`). Read in the hand's own frame on a frame of a SLASH (constant to a hundredth
  through the clip; the stance files hang the sword anyhow, and with the sword empty's own action off it sat a
  quarter-turn wrong), carried to the rest hand, and turned to face −Y off his feet (EEJANAI's bot faces +Y; the same
  foot rule ntar uses, so they agree). Blade ×0.78 (1.5 m model, ~2.1 m at h 2.75).
- **CONTACT IS MEASURED ON HIS BLADE** (`palContact`, at load): after the draw's apex, the fastest frame with the
  blade's middle at a man's height across his front (within ±115°), the active window the span where the point's
  speed is over half that, opened 0.16 s earlier (in the fight the blade went through you before the window, every
  time), the clip's own travel counted. The clip is turned about the vertical (ramped in to the blow, out to the end,
  ≤ 0.9 rad) so the blow crosses his line; his stop is where the blade crosses (≤ 2.6 m); a blow that never crosses his
  front is `skip`ped (slash4, 7, 8) and nothing chains into it; the second slash measured 0/5 and is out of `use`.
  `ring` and `maxReach` are recomputed after. The game's own aimed blow (`blowLands`, `aimK` 2.2) is the hit test:
  `palLands` (blade-through-capsule) was stricter than a held, slowed capture could pass.
- **ROOT MOTION** (`palRootMotion`): swings are played in place by the game; the captured man steps up to 1.8 m into a
  cut, so his feet slid. During a swing his root follows `clipTravelAt` (turned to his heading, never closer than
  body + 0.45 to you, `fortClampUnit`), and `lunge` is 0.15.
- **Heavy:** `h` 2.75, every slash `rate` 0.78, `speedK` 0.76. Measured on a still player: ~40 swings a minute.
- **The take:** spawns off to the farmer's SIDE (`|off| ≈ 1 rad` scores best) — square behind him the farmer stood in
  front of him the whole walk; the kill is `PAL_KILL` (`pS3`); the roar frames 3.4–3.8 m (2.2 was his breastplate).
- **The trail** is faint (×0.22) and fades within 2.6 m of the eye: an additive hilt-to-point sheet across the lens was
  half the picture white.
- **`kind.clipGated`** (in the pick): a swing with no clip, or `skip`, is not thrown.
- **ROUND 3 — HITS THAT CONNECT AND CAN BE READ (the owner: "make sure he feels good to fight and hits connect well
  and read visually like swordfighting").** The hit is HIS BLADE THROUGH YOU again (`palLands`, R 0.42, the blade's
  outer three quarters swept between frames), over the WHOLE CUT: `palContact`'s window opens 0.18 s before the
  point's fast part (never before the draw's apex) and closes three frames after it slows (≤ 0.8 s). Root motion is
  live through the draw and SIDEWAYS ONLY once the cut starts (he does not chase you through it). Measured with
  `tools/paltest.js`: `__palBout(25)` against a man standing still — 6 of 9 blows landed, ~22 swings a minute;
  `__palBout(30, true)`, stepping back 1.6 m as each blow came — 1 of 14. `__palCal` / `__palFair` per swing.
- **His timing was never applied**: `naturalSwings` + the measured windows ran on the creature tick, which is not run
  while he waits underground before the take (and on its first frame his clips were not in, so it set nothing and
  never ran again). They run at the end of `palContact` now (`u.palMeasured`).
- Live swings after measuring: slash 1, 2, 3, 6, 9 (4, 7, 8 cross nothing at a man's height: `skip`).

**THE PALADIN, ROUND 4 (2026-10-17): BAKED IN BLENDER, A REAL FIST, NO ENTRANCE.** The owner: "the paladin fight is
horrible take out the cutscene and just make him join the fight half way. his rig is bad it makes no sense. his moves
look horrible hes not even holding his sword. fingers arent even wrapped around the handle".
- **What was wrong, measured:** the moves file carried 22 bones (no fingers), so his hands were open; the blade was
  seated off one capture's (EEJANAI's) rest and played under TC and Mixamo clips too, so it sat at a different wrong
  angle in each pack. And the model's own sword seat is for a POSED hand — at rest the blade floats across his chest
  nowhere near the palm (rendered in Blender): no rest-relative seat was ever a grip.
- **`tools/paladin_pack.py`** now seats the sword itself: grip across the palm along the knuckles (pinky→index, tipped
  0.3 up the hand), in front of the palm by the grip's radius + 1.6 cm, flat parallel to the palm, the fist just under
  the guard (the guard is the widest section of the blade's profile along its PCA axis; a low-poly grip has vertices
  only at its rings — take the median of the non-zero bins). The blade has its own `Sword` bone (child of RightHand);
  `paladin_tip`/`paladin_hilt` ride it. It saves /tmp/paladin_pack/rest.blend; the maps are cached in /tmp/paladin_pack/tex.
- **`tools/paladin_bake.py`** (Blender) bakes every clip onto his own skeleton and exports assets/paladin.glb with the
  clips in it (NLA tracks → glTF animations by name) plus a small assets/paladin-moves.json ({dur, travel, hipY, mode}).
  World-space retarget off each source's own rest, put upright and turned to his facing (-Y): his bone takes the
  source bone's motion since ITS rest, applied to his bone laid along the source's rest direction (shortest turn);
  the hips and both hands are laid by whole FRAMES (pelvis up + across; hand along + across the knuckles).
  EEJANAI's hips are the armature OBJECT: its rest is its parent's frame with the identity local rotation (checked:
  upright, facing +Y). **The right hand follows the CAPTURED BLADE** (TC's `TonySword_01`, EEJANAI's `Sword` mesh):
  hand = capturedSwordFrame · hisSwordFrame⁻¹ · handRest, the flat's sign picked once per clip nearest the plain
  retarget. Checked every frame: his blade within 1.2° of the capture's. **The fist:** each finger joint turned about
  the grip's axis until its end lands on a cylinder of grip-radius + 1.6 cm (curling IN only), the thumb last, aimed
  over the index's middle joint. `--shots DIR` renders six frames of each clip and of the captured man beside it;
  `--only fist` renders the fist at rest. TRAP: the source sword's `matrix_world` has no facing turn in it — compare it
  against a hand position taken the same way, or the blade's point/pommel flips.
- **The set:** TC ready/walk/run; EEJANAI slashes 1, 2, 3, 4, 7 (5 is a 7 m dash, 6 a leaping spin, 8 a twitch, 9 a
  roll); Great Sword Pack strafes, 180 turn, impact (2) → pHit, impact (3) → pHitBig (impact, (4), (5) are held
  crouches), blocking (2), casting (the rage), both two-handed deaths. The TC string (pCut1–3, pSlam) turns ±170°
  between pieces and is gone with the entrance. Turns: gaits lose drift only; swings unwind their end turn over the
  back half; the turn and the deaths keep theirs. 2.44 MB with every clip (the old pair was 2.6).
- **In the game:** the loader already makes actions of a GLB's clips by name; `authorPaladinClips` no longer
  retargets — it sets `clipTravel`/`clipSpeed` from the moves file × the model's scale (× `PAL_TRAVEL_K` 0.8 for
  swings: a captured lunge scaled to a 2.75 m body covered three metres), then `palContact` as before. Swing `rate`
  0.78 → 0.90, `speedK` 0.85. `palRootMotion` lets 40 % of the forward step through once the cut starts (none of it
  slid his feet). Measured (`__palBout`): standing still 11/11 blows land; a 1.6 m step back still eats ~9 in 10 (he is
  a 2.75 m man with a 2.1 m blade); a 2.6 m retreat escapes 3 in 4. Block and parry are the answer, as in Sekiro.
- **No entrance:** `palMayCome` → `palJoin()`: the bell, a roar, and he is on open paving 9.5–14 m off with a clear
  line to you, to your side or behind rather than in your face, awake. `palStartCut`/`updatePalCut` are kept, unused.
- `ntar_moves.py -- paladin` now exits without writing (it would overwrite the new moves file in the old format);
  `tools/eej_convert.py` and the converted folder are no longer read.
- HARNESS TRAPS: `__palBoot` leaves him `holdAnim` (bind pose, no swings) and dev mode on (no attacks) — a still of a
  live swing needs `u.holdAnim = false; settings.devMode = false`. `__palBout(sec, dodge, far)` takes the retreat now.

**THE PALADIN, ROUND 5 (2026-10-17): BOTH HANDS ON THE HANDLE, A TWO-HANDER'S BLOWS.** The owner: "he holds the sword
too awkward … make him actually hold the sword on the handle"; then "hes holding too high on the handle".
- **Why it was awkward:** a long-handled two-hander in ONE fist, the other arm loose, and in the TC ready/walk/run the
  blade followed a captured curved sabre held out at his right side — his left hand could not have reached the grip
  (1.15–1.24 of his arm). The EEJANAI slashes are a fencer's, one-handed, out of a low side guard.
- **The set now (tools/paladin_bake.py):** guard, walk and run are the Great Sword Pack's idle / walk (2) / run, blade up
  in front in both hands; his blows are its slash → pS1, slash (3) → pS2, slash (4) → pS3, attack (the chop, dmg 2,
  `slam`) → pS4, high spin → pS6, jump attack → pS9 (minDist 3.2). They start and end in the guard he stands in, so
  every join is seamless. (The tavern orc uses the same captures — on a different body, in a different room.)
- **THE LEFT HAND IS PUT ON THE GRIP every frame:** a left fist made like the right (`make_fist(side, hilt, axis)` on a
  grip mirrored across his middle — the rig is symmetric to the millimetre), its seat on the blade the right one's
  mirrored (`seatL`, made proper again with a Z flip), placed `space` (palm width + 3 cm) down the grip from the right,
  and the arm solved two-bone to reach it with the capture's own elbow as the pole. Weighted by reach
  (1 under 0.98 of his arm, 0 over 1.12, eased per frame), so where a cut takes the blade past his left arm the hand
  comes off and goes back on. Logged per clip: "left hand on the grip: reach a..b".
- **Lower on the handle:** the right fist closes 8.2 cm (unscaled) under the guard, not 1.2 — `gripAt` in paladin_pack.
- Measured: standing still 4 of 6 blows land, a 1.6 m step back escapes 7 of 8 (`__palBout`), ~20 blows a minute.
- `gripshots()` in the bake renders the sword hand close at four moments of each clip (`--shots DIR`).

**HE NEVER CAME AFTER A CHECKPOINT (2026-10-17).** The bar was up and the man nowhere: `palMayCome` could fire while a
load was still putting you back (it only asked `frozen()`), and `palJoin` placed him off the spot you stood on before the
restore. It now waits on `restore`, `applyingSave` and `bootHold`, and `palUnitPre` puts him back on the street near you
(`palJoin(true)`, no bell) whenever he is out, alive and more than 30 m off or six under you in the castle.

**THE FARMERS' BLOWS CAN BE READ (2026-10-17, "they just shrug and you get hurt").** (1) They swing at the capture's own
speed (`naturalSwings`, which overwrites `wind`/`clipRate`), a jab in you 0.3 s after it starts: every `ax/hm/rk/fs`
move now has `natHold` (0.22, fists and rake 0.30) at `cockF` 0.55 — drawn back and HELD, then let go. Measured winds
0.8–1.2 s. (2) Out-of-turn swings (`frenzy`) and the pack's man sent to your back hit you from where you were not
looking: `farmInView(u)` (70° of your facing) now gates both `wantSwing` and `demonFrenzyOK` for farmers.

**ROUND 6 (2026-10-17): HIS BLOWS COME AT YOU; THE FARMERS HIT FROM BEHIND AGAIN.** The owner: "the farmers should
still hit you from behind just make their swings better and more readable/visible"; "the paladins hits dont even get
near me … he just swinging randomly and his sword doesnt even touch my player".
- `farmInView` is GONE (both gates): they swing from wherever they stand, as before. What they have instead is a TELL
  ON THE WEAPON — `farmTellTick` (from `updateFarmers`): a warm additive glint (`glowTex`, 0xffcf8a) on each man's weapon
  hand from the start of a swing to its release, one cloned sprite per farmer made on his first swing — with the held
  tops (`natHold`) it is up 0.8–1.2 s. Measured: made on the men who swung, two lit at once in a busy street.
- **`palTrack`** (from `updatePaladin`, after `palRootMotion`): through the draw he turns into you at up to 4.5 rad/s
  and closes or gives ground to `A.tipF × 0.95 − the clip's travel so far` (tipF is measured from where the swing began,
  with the travel in it — `palContact`), at ≤ 3.2 m/s in, 2.2 out, never inside body + 0.5. Once it commits (0.1 s
  before the window) he stops coming on but keeps turning into the cut at 2.4 rad/s (with the turn stopped at the
  commit, nine cuts in twelve went past a man walking round him). A blow begun with you further than the draw can close
  (tipF + max(1.2, wind × 2.6)) is called off in its first 0.2 s unless it is a gap-closer (`minDist`) — the
  "swinging randomly" was chains and picks thrown from 10 m.
- The cut's whole step goes through again (`palRootMotion`'s sideways-only block is out). `aimK` 2.2 → 1.2 (the body
  aims now; `grip` keeps the left hand on the handle under what arm steering is left). rate 0.9 → 1.0, recover × 0.7,
  press 0.95, sizeUp/circle 0.08, stepBack 1.6, turnMax 3.4.
- **`__palNear(sec, mode)`** (tools/paltest.js) — per blow, the closest the blade's outer three quarters came to your
  body's axis over its strike, and whether it hurt. Measured: still 5 of 6 land (blade 0.00–0.24 m off you); walking
  round him at 2 m/s 5 of 10; stepping back 1.6 m as each is drawn, most miss.
- HARNESS: the pane can stop giving the page frames while it is "displayed" (uTime frozen, `document.hidden` false) —
  `__palBoot` then reports `fight: false`; `__clockOn(); __adv(90)` starts it.

**ROUND 7 (2026-10-17): EVERY BLOW VISIBLY THROUGH YOU; THE HIGH SPIN OUT.** The owner: "make all his hits visually
connect to the player some of the spin moves are bad".
- **Why some never touched you (measured per blow, `__palEach(reps, mode)` — forced, three of each):** a captured cut
  meets an opponent the performer's size, so on a 2.75 m body the overheads come through 1.9–2.0 m up — at and over
  your head (your eye is 1.7) — and `palLands` counted steel up to 0.47 m over your eye within 0.42 m: pS3 and pS4
  "hit" with the blade never lower than your eye.
- **Now:** `palLands` counts only steel between knee (feet + 0.35) and crown (eye + 0.15), within 0.34 m of your axis;
  the arm aim pulls the blade down onto you (`aimK` back to 2.2, `aimDrop` 0.6, `aimFrom` 0.5 — `grip` keeps the left
  hand on); `palTrack` closes to `tipF × 0.88`. (`palContact`'s band stays on HIS scale, 0.6–2.4 m with the point
  under 2.9: 0.5–1.6 was tried and threw three of five blows out as never crossing his front.)
- Measured after, standing still and walking round him: every blow's steel passes 0–0.25 m off your axis and lands;
  stepping 1.6 m back as each is drawn, one of thirteen lands.
- `pS6` (the high spin) is out of `use` (its clip is still in the file); pS4 now chains to pS2.

**THE FARMERS, 2026-10-17 (later): NO GLINT; HITS YOU CAN SEE; THE EDGE LEADS.** The owner: "i dont need glints when
fighting the farmers i need there hits to look better and their weapons facing the right way. the hits do not connect
right." `farmTellTick` is gone.
- **Seen, not just counted.** tools/farmhits.js said every counted blow was within 8 cm of you — and a projection said
  the weapon's head was in the picture on 4 of 12: judged at your middle, a blow counts as the weapon goes UNDER the
  lens (you have no body on screen). Now `kind.hitFront` 0.30 judges it that far in front of you towards the man
  swinging (in `blowLands`), `kind.bodyLowArm` 0.85 counts a hand or weapon blow only from the upper chest up (kicks
  keep `bodyLow` 1.5), and `aimDrop` 0.25 → 0.05 aims them at your face. After: 17 of 18 blows land, median 0.15 m.
- **The edge leads the cut** (`farmRollMeasure`, `farmToolRoll`, from the top of `updateFarmers`). The tool is seated
  once at the stance and every swing is a borrowed capture whose wrist turns its own way: averaged over each blow's
  fast part, the face (`FARM_TOOLS[t].bT`) led the head's travel by 0.05 (the rake's thrust −0.78: tines backwards).
  Each swing's roll about the handle is measured ONCE on his own clip and seat at its contact (`A.hit`; along-handle
  thrusts skipped), and applied about the handle's line through the grip, eased in from wind − 0.35 and out through
  the recovery. After: 0.57 mean, every swing positive (0.15–0.96). (Following the head's travel frame by frame was
  tried first and locked onto the draw: −0.8 to −0.95 at contact.) `u.farmToolBase` / `u.farmGrip` keep the seat.
- `natHold` 0.30/0.22 → 0.16/0.12: frozen at the top of every swing.
- TRAP PAID AGAIN: a `//` comment appended inside a one-line `for … { …; …; }` commented out its `}` and took the page
  ("Unexpected end of input"). Put a comment AFTER the closing brace.

## The paladin's spawn, his bar, the late farmer, the farmers thinned (2026-10-18)
- **`palJoin` never in a wall or a house**: a spot is `farmCobble` (the paving, not a house's boards), `siteOnMain`
  (the walkable flood), a metre off any wall (`keepWallNear`), and seen down a line walked a metre at a time
  (`keepHitsWall` only checks the cells round a line's two ENDS — a 14 m "clear line" never saw the walls between).
  Fallback: the farthest passing point on `FARM_SPINE` near 12 m. `palUnitPre` re-places him after 2 s off the paving
  or the flood. Measured from 6 spine positions: every spawn on the street, none near a wall.
- **His bar is everyone's**: `palBarTick` no longer runs (he always had the over-head bar too). `ehpBlocked` now asks
  the fort's walls (`FORT_SITE`) — every bar there showed through walls.
- **The late farmer**: the forced send (`noDoorT`) counted only when nobody was out; now any failed send counts.
  `farmLostTick` runs at 4 Hz on `fortLineClear` (walked) and recalls after 12 s (16.8 with three or more out, was 24).
- **Thinned animation** (`farmMixThin`): a farmer not swinging, over 18 m off or behind you past 6 m, steps his mixer
  every third frame on the summed time. Not re-timed (the pane was throttled).

## Blows that arrive on screen (2026-10-18, "THE FARMERS HITS NEVER VISUALLY CONNECT … THE PALADINS SWORD DOESNT EVEN GET NEAR ME")
Every stand-off and hit test was built round the line UNDER the camera: at FOV 105 a blade at your body is off screen.
- **Paladin**: he stands at the crossing point `+ PAL_STAND` (−0.13; `A.vAdj` per swing, pS2 +0.25), and a blow is
  judged in a 0.40 ring `PAL_VIEW` (0.30) IN FRONT of your eye toward him, chest to brow, the blade point required in
  front of the eye (`palLands`; it stores `u.hitPt`). His cuts `rate` 1.18 and chained as strings (pS2→pS1→pS3→pS4,
  pS1→pS3, pS9→pS1; pS4 the finisher). Measured (`tools/probe.sh paladin`: every swing forced 3x, standing, facing him):
  15/15 land, the landed blade at ndc x −0.36…0.10, y −0.96…0.72 (on screen). Before: 0/15 inside the picture.
- **Farmers**: `stop` = head reach + 0.32 (was −0.06: the head arrived AT the lens); a blow is the tool's segment only
  (the forearm landed it before the head); the "benefit of the doubt" fallback is off for `hitFront` kinds. Measured
  (`tools/probe.sh farmers`, a 40 s natural fight): 17 hurt, all with a tool point; 12 in front on screen (x ±0.2,
  y −0.2…−0.7), 5 from behind (kept: "they should still hit you from behind").
- Headless harness: `tools/probe.sh <scenario>` with `tools/probes.js` (house, toilet, paladin, farmers, wave, bodies).

## The farmers' and the paladin's blows, given weight (2026-10-18, "the farmer and paladin fight is just bad")
Looked at frame by frame from the eye (`sh tools/probe.sh castleSheet` — a paladin cut then a farmer's blow, a still
every 4 frames; `farmSheet` for the farmers alone; stitch with any contact-sheet script).
- **The paladin's sheet was invisible**: 0.22 alpha and faded out inside 1.2–2.6 m, so on a whole cut that reached you
  not one still showed it. 0.45 now, thinned inside 1.8 m, gone at 0.8.
- **Farmers get the same streak** (`farmTrailTick`, `makeSwingTrail`, 12 samples): the outer half of the handle to the
  tool head (`u.bones.tip`), from 0.2 s before the blow to 0.08 after, fading from its tail. Not a glint (the owner did
  not want glints on them). Kicks (`A.limbs` ≥ 2) leave none.
- **The blow stops in you** (`u.st.impF`, 0.085 s, fortBody and paladin kinds): on a landed or guarded blow the man's
  swing clock runs at 6 % and his mixer too (`mutAnim`), then the follow-through — measured on a rake thrust, its clock
  held at 0.48 across eight frames. The paladin's 15 forced blows still all land on screen (`probe.sh paladin`).
- Seen and NOT fixed (needs new animation, not tuning): the paladin's pS1 holds the sword behind his back, turned away,
  for ~0.7 s of the draw; the farmers' borrowed captures throw the tool wide of the face before the aim brings it in.

## The two swordsmen of Castle XIII's west court (2026-10-19) — the flail knight out
The owner: "take out the mace knight in the second section of the castle and add both of these guys … avoid using
anything out of place for these characters because they have no shields … give each character … personality … make all
moves connect … make sure they actually hold their sword normally … make sure their textures blend in with the game".
- **Out**: the crusader is not parsed, not placed (`updateCrusader` no longer called; his code stays). `crusaderAlive()`
  (the throne door's bar) is now `knAlive()`: barred until BOTH are down. Stats count two kills where he was one.
- **Packer** `tools/swordknights_pack.py` (system python): `knight-man.glb` (sanyaork's, an Unreal mannequin: bone
  suffixes stripped so `MUT_KINDS.knight.rag` maps him; 44 maps/330 MB → 28 at 512–1024; metal/rough, specular,
  OCCLUSION (the MR map's red — a dangling `occlusionTexture` made GLTFLoader throw "reading 'extensions'") dropped;
  BLEND → MASK) and `knight-iron.glb` (PONCHIK's, a 20-bone rig renamed to `Character1_*`, his single spine bone as
  Spine2 so the whole torso turn lands on it). Both: the source pose animation and a stray `Icosphere` gone, tangents
  gone, the binary rebuilt with only drawn accessors. 7.3 + 1.8 MB.
- **Blending in**: the man's maps darkened (0.70 plate, 0.78 cloth), a third less saturated, warmed, grimed with low
  noise; the iron knight had NO colour map (flat 0.013 factors and a normal map) — his colour is MADE from his normal
  map (flat plate dark, recesses darker, raised edges worn light, grime). Lighting measured in the court (`probe.sh
  knLight`, 16 px at the chest against the paving before him): a flat emissive on a mapless material is a grey wash
  (iron 5 → 37 with 0.03!), so `matMore` zeroes the lift on parts with no map; man `emis` 0.17 / gamma 0.86 → 22 vs
  paving 24; iron `emis` 0.13 / gamma 0.92 off his new map.
- **The sword in the fist** (`knSeatSword`, the kind's `pre`): every skeleton `pose()`d to its bind first (node TRS is
  the artist's last pose); the iron knight's sword is a loose node that sits in his fist only in the bind — `attach`ed
  to `Character1_RightHand`; the man's is skinned to `hand_r`. `kn_tip`/`kn_hilt` are added as **Bones** (the rig's
  names are looked up among bones: an Object3D was never found) at the vertex farthest from the hand and the hand.
- **Clips** (`KN_CLIPS`): the pack minus the shield's — no blocks, crouch blocks, casts, `sHit` (its left arm shoves
  a shield), `sDraw` (the blade is already out), `sAtkD` (contact behind him), `sSlashB` (a 3.7 s jump-spin to a crouch).
- **The empty left hand** (`knFreeHand`): every clip carries the shield arm raised; after the mixer and the aim the left
  upper arm and forearm are aimed (in the model's frame, +z front, +x his left) to a swordsman's carry, 0.85 standing,
  0.45 in a blow, eased; per kind (`freeHand`: the iron knight's forearm further down).
- **Personalities** (tables `kmCut…kmKick`, `kiChop…kiKick`, each `clip`-aliased; `hit`/`cockF` MEASURED off each man's
  own blade by `tools/swordknights.js` `__knContact` — the frame the tip is fastest, the frame before it furthest away):
  the man fences (rate 1.1–1.2, holds 0.10–0.16, strings of three, `circle` 0.30, `feint` 0.25, `opening` 0.45, hp 34,
  light blows; lunge, leap, spin, kick); the iron knight walks you down (rate 0.92–1.0, holds 0.24–0.42, dmg 2,
  `chainMax` 1, `poise` 18, `opening` 0.9, hp 52; chop, sweep, low spin, charge, kick; roars at half health: `rage`).
- **Gap-closers were never thrown**: the draw runs only at reach, where every `minDist` swing is out of the hat.
  `kind.gapRate` (per second) throws one from the chase when the gap is inside its window — and the turn is taken from a
  holder who is not mid-blow (with two of them the near one held `mutToken` while circling: 11 frames in 1006 free).
- **Trail** (`knSwordTrail`, `makeSwingTrail`): outer half of the blade, 0.24 (iron `trailK` 0.15), thinned from 2.4 m
  and gone at 1.1 — at 0.42 inside 0.7–1.6 his 1.5 m blade drew a white sheet across the picture.
- **Measured** (`sh tools/probe.sh knFight`, 50 s, standing, healed): man 16 thrown 14 landed, iron 8/8, every landed
  blade on screen (ndc x ±0.2); `knKite` (backing off): lunges, leaps and charges thrown and landed. `knDeath`: both
  ragdoll, the door opens, saves carry `knMan@…`/`knIron@…` (retired on restore under ANY key: the court's dressing moves
  their posts). Not parsed at boot: load 10.5 s fresh / 5.6 s checkpoint (unchanged); musictest 5/5.
- Harness: `tools/swordknights.js` (`__knGo`, `__knStrip` in a studio scene via `__bw.knStudio`, `__knContact`), probes
  `knStrips`, `knClose`, `knFreeFront`, `knFight`, `knSheet`, `knKite`, `knMat`, `knLight`, `knDeath`, `glbTest`.

## The dark knight in the paladin's place (2026-10-19)
The owner: "the paladin is awful switch him with this knight but make him the same size roughly. give him all new sword
and shield moves we have and use the animations that come with this character … have the textures blend well. you should
walk in to him killing farmers too". Catholomew's "The Dark Knight - Infinity Blade" — **CC-BY-NC-4.0, not for a sale**.
- `tools/swordknights_pack.py dark` → `assets/dark-knight.glb` (3.5 MB): bone suffixes stripped (MF rig `b_MF_*`), his
  eight strings kept as `dkC0…dkC7` (animation samplers carried in the rebuilt binary), his map graded and LIFTED (`**0.72`
  after ×1.25 — at the first grade his chest read 1 against paving 17: a hole). In-game `emis` 0.30, gamma 0.82, rim 0.075:
  chest 12 vs paving 31 — the darkest thing on the street, readable.
- `MUT_KINDS.darkKnight` (h 2.7, hp 90, `block` 0.45 — he has a shield), `dkSeat`: sword ends off the vertices skinned
  to `b_MF_Weapon_R` (tip = farthest from the hand), `dk_shield` = the centre of `b_MF_Weapon_L`'s. `authorDkClips` lays
  the WHOLE Sword and Shield pack on him (blocks included: they fit him) but `sDraw`.
- **Contacts measured as a body would meet them** (`tools/probes.js dkContacts`/`dkPack`): every frame, the blade's
  nearest pass to a body 1.6/2.0/2.4 m in front of him at chest-to-eye height; the tip-SPEED peaks were useless on these
  (root motion and leaps). His strings land 1–2 times: `dkS0/1/2/7` one contact, `dkS3/5/6` two. `dkC4` reaches nobody: out.
  The long stands before the first blow sliced off (`kind.slice`: dkC0 from 0.9 s, dkC3 1.6, dkC6 3.6, dkC7 1.5).
- **`A.more` — a swing that lands several times**: extra contacts as clip fractions, put on the swing's clock by
  `naturalSwings` (`moreT`, linear before and after the contact — natural, no `natHold`), each its own guarded/parried
  window in the attack tick. General: any kind's natural swing may use it.
- **He takes the paladin's slot** (`paladin.unit` = `makeMutant(..., 'darkKnight')`, park spot → same save key every game;
  `paladinDone()` still gates the back door). Nothing of the paladin's runs on him: `updatePaladin` returns unless
  `kind.paladin`; `palReady` wants `pWalkT`, so `palJoin` never fires. The paladin's glb and moves json are no longer
  fetched (files kept).
- **The entrance** (`dkStage1`, `updateDarkKnight`): when the farmers' fight starts and he is ready, he is put on the
  street's own line (`FARM_SPINE`) ~10.5 m ahead of you, three idle farmers placed round him with `st.foe = him`
  (`farm.victim`, hp ≤ 3) and he on them — he cuts them down (measured: two in eight to twelve seconds). He turns on you
  (`dkTurn`) when they are dead, you come within 5 m, or you strike him; what the farmers took is given back. `palCalm`
  (leaving) still parks him; he is back on the street when you return, without the men already dead (`dk.done1`).
- Measured hands-off (`dkFight`, 45 s, still, healed): 18 swings — his strings and the pack's — 14 landed, all on screen.
- **DEV MODE STOPS A CREATURE SWINGING AT REACH** (`u.st.cool <= 0 && !settings.devMode`): `__palBoot` turns it on — a
  fight probe must turn it off after, or it measures only the gap-closers.

## The castles' frame cost (2026-10-19, "the castle lags very badly fix this in every section of it")
Measured (`tools/probes.js castlePerf`: 150 frames each, `gl.finish` so the GPU counts, info summed over the frame —
`renderer.info` resets per render): the first castle's street 465 draws / 1.12 M tris, Castle XIII's court 470 / 1.08 M.
- **Both castles drawn from inside either**: from 39 spots over XIII's whole court, 8 ways round each, the first castle
  and the sea change NO pixel (`castleVisC13`) → hidden while `inC13`. From the first castle's street XIII and the island
  DO show (14k px), but piece by piece (`castleVisMesh`) only XIII's outer chunks `acmat_4`–`9` and its flags, and part
  of the island: the rest (62 + 35 draws) are hidden for the one render from the first castle (`farMaskBegin/End`).
- **Skinned creatures were drawn everywhere** (their culling is off: a skinned box is the bind pose) — the court's two
  swordsmen through two castles' walls. `cullUnitModels`: a sphere round each creature's height and reach against the
  frustum, `u.model.visible` for the frame (nothing else reads it). The swordsmen are only shown in or within 50 m of XIII.
- **The man-at-arms was 118k triangles** — decimated in Blender (`tools/swordknights_decimate.py`, collapse 0.33 on
  meshes over 1200 faces, BEFORE the armature modifier) → 40k; packed 3.6 MB (was 7.3); same at game resolution.
- XIII's instanced dressing (lanterns, flags, goods, flowers, bunting) given bounds over all instances (+2 m) and culled.
- After: street 360 draws / 868k (median 3.4 → 2.7 ms here), XIII's court 296 / 584k (turned: 98 draws).

## Castle XIII's arch door: only the wood swings (2026-10-19)
The owner: "trim this door better it should just be the door that opens not concrete textures too". The leaves were cut
from two materials: `acmat_3` (the castle's STONE wall — it swung open with the door) and `acmat_1`, the door's map, which
paints the stone surround round the wood in one texture (upside down: the arch is at the bottom of the image). Now only
`acmat_1` is cut; the leaf wears `assets/c13-door-mask.png` (the wood's outline — straight sides, the round end — fitted
off the map by `tools/c13_door_mask.py`) as `alphaMap` + `alphaTest`, and a fixed copy (`c13ArchFrame*`) stays in the
wall wearing the inverse (`c13-door-frame-mask.png`): opened, the painted arch stays round an empty doorway.

## 2026-10-19 — the dark knight's throw; already at it as you come in

- **THE THROW** ("his hits should destroy the farmers and fling them pretty far"): `dkFling` sets `killFling` 1; in
  `mutRagdoll` `rFL` gives the throw (11 + 6·rFL)·(0.55 + 0.45·kw) out and 3.2 + rFL·(2.6 + 1.6h) up (cap 7.5),
  turned ¾ onto the street's line (`FARM_SPINE`, nearer way) — thrown every way from him, one hit a house wall 2 m
  off. Measured 7 m and no further, and it was not the throw: **`RAG_DAMP` 0.990 a substep is 84 % of a body's speed
  gone in one second of AIR**, and `RAG_FRICTION` 0.74 runs every iteration of every substep (36 a frame), so a body
  stopped dead where it first touched. A flung body (`r.slide` 1.8 s) gets 0.998 damping and friction 0.012 → 0.062
  over the window: `dkIntro` measures 12.9–13.0 m, the body skidding the last metre.
- **ALREADY THERE** ("i see them clip in when entering the castle"): `sh tools/probe.sh fortEntry` (an ordinary
  boot, outside the gate, the gate's own cut) — the knight and his three are staged and drawn at frame 28, under the
  black; nothing else appears but the farmers' door bursts (knock, roar, door smashed), off screen or 20 m up.
  Cold (`fortEntryCold`, half a second at the gate) the same: he is warm by then. A CHECKPOINT in the street
  (`fortEntryRestore`) staged him at 2.6 s with the black lifting at 3.1 — luck. `bootStageHold` (a `var` declared by
  `deathWait`, assigned beside `updateDarkKnight`) holds the load's black until he is out, at most
  `BOOT_HOLD_WARM_MAX`.

## 2026-10-19 (later) — the dark knight's feet, his leap, his trail, and the town on him

- **SKATE, MEASURED** (`tools/probes.js dkSkate`: the lower foot, when within 0.345 of the paving and not rising, and
  its speed over the ground). Causes found: `sRunB` in his runs is a run BACKWARDS (−2.34 m) — 9-11 m/s of skate;
  `velGaitAnim` played `anim.back` reversed, and his `sWalkB` already walks backwards (it now plays forwards when the
  clip's own travel is backwards — general, every velGait kind); his running strafes `sStr3/4` (2.9 m/s) at 0.7× under a
  1.8 m/s body; a gap between his walk's top (1.68) and his run's bottom (2.44) (`gaitBands`: run only at a run, else
  walk held to the walk's stride); every swing's 1 m lunge and `lungeLead` 0.30 closing; the chained step-in at
  2.4 m/s and the wind-up glide (`noSkate` — `planted` also gives up a swing thrown from beyond reach + 0.9, which
  killed the leap from range); `stepBack` 2.4. Now `velGait`, `gaitBands`, `smoothMove`, `noSkate`, `lungeMax` 2.0,
  `stepBack` 0.9, `turnMax` 2.8, lunges 0.45, `lungeLead` 0.18. Swings skating: his strings 17-45 % → 18-32 %;
  moving, matched clips at full weight 0.2-1.2 m/s (most of what is left is cross-fades).
- **THE LEAP** ("he slides towards you then hits you"): `dkLeapMeasure` — the clip jumped in place (feet 2.3 m up at
  0.33-1.0 s), landed into a crouch, and the 4 m lunge went on AFTER the landing, on his knees. `dkRootMotion`: the
  four pack blows that step (`dkLeap` sAtk 3.6 m, `dkLunge` sAtkC, `dkTurn` sAtkB, `dkSpin` sSlashD — `dkTravel`) take
  no lunge and walk the clip's own recorded step up to their last contact (`A.rm`), its forward part scaled to what
  is left to his stand-off (×0-1.6), its side halved, nothing after (their recoveries wander sideways). Measured: the
  4 m crossed between take-off and touchdown, then still through the crouch; the blow on the rise, 3 m from you.
- **THE TRAIL** ("a swing where i see no white air effect … cant block it"): it was drawn only round a swing's first
  contact, and his strings land two and three times (`A.more`): the later blades came out of nothing. `knSwordTrail`
  draws through every `moreT` window too. (Against a held guard for a minute — `dkBlock` — nothing got through: the
  blocking was always there; what was missing was the tell.)
- **THE TOWN ON HIM** ("make the farmers also attack the dark knight"): `dkTownFights` — once he has turned on you, up
  to two men out on the street go for him (`st.foe`), nearest him and furthest from you; he answers the nearest one
  hacking at him (< 4.5 m) while you are over 6 m off and have not cut him for 3 s, and throws him (`dkFling`); their
  blows wound him but not below 40 % (`mutLandBlow`). `dkTown`: 2 on him most of the time, 10 thrown in 40 s.

## 2026-10-19 (round 3) — the dark knight: his arm in its own swing, a tight blow, a steadier head

The owner: "only the swing down on the dark knights jump hit should hit not his sword after. make the dark knights
connectivity way more tight hes all over the place and his arm is moving weird on some swings".

- **THE LEAP'S ONE BLOW** is the chop as he lands: `dkLeapMeasure` now logs the tip — down through head and chest height
  2.7 m in front of him at 0.488 of the clip, just before his feet touch; 0.777 was the sword lifted out of the crouch.
  `hit` 0.488 (and `rm`, his travel, ends there); stand-off 2.6.
- **THE ARM** (`dkAimSweep*`, every swing at every stand-off, logging the most the aim bent his shoulder): at `aimK` 2.6
  it was 119° off the clip on nearly every blow — the arm "moving weird"; at 1.0 it sat on the 46° cap. And they
  hit anyway at nearly every stand-off: the BLOW TEST was loose (blade only, judged 0.55 in front of your eye, radius
  0.45 — a blade half a metre short scored). Now `aimK` 0.3 (≤ 14°), `aimFront`/`hitFront` 0.3, `limbR` 0.33 (on a
  farmer `foeLimbR` 0.6: the tight radius had his opening kills taking 19 s), and each swing's stand-off re-swept under
  it (`dkAimSweepK`): the one where its own blade lands nearest the middle of the picture. `dkLunge` (landing at
  alternate stand-offs, low) and `dkKick` (only from 1.4 m) are out of `use`. The pack's held tells shortened
  (`natHold` 0.22 → 0.12; the spin 0.16, the turn 0.10): an arm frozen in the cock read as a fault.
- **THE HEAD**: circle/step/feint/sizeUp to 0.03-0.04, `fidgetK` 0.05, `gapRate` 0.35; `dkTownFights` keeps whoever he
  picks three seconds and only turns from you when you are over 8 m off. `dkBehave` (40 s at 3/6/4.5/8 m): 77 %
  swinging, 21 swings a minute, 14 % side-stepping, 9 % closing, no flips between closing and backing off, 3.5 m kept.
- `dkFight`: 15 of 16 blows landed, all at x ±0.17, y −0.69…+0.19. `dkPoseSheet`: each swing from his side at
  three-quarter wind and contact, drawn in `knStudio` (his street is too dark to read a pose in).

## 2026-10-19 (round 4) — his blows land up close

The owner: "some of the dark nights hits don even land when he swings close to the player". `dkClose` (each swing at its
own stand-off, you at 1.2/1.6/2.0/2.4 m): 6 of 52 missed — he steps back through the wind (`stepBack` 0.9) and did not
always reach his stand-off, and only the blade's last segment was judged, 0.3 in front of your eye, so the end of the
blade went past you while his hilt and forearm went through you (`dkS0` from 1.2 and 1.6, `dkCut` from 1.2).
- `kind.closeBody`: when you are inside the swing's stand-off (by 0.2), the whole chain — shoulder, elbow, hand, blade —
  is tested against your UPPER body where you stand (eye + 0.15 down to eye − 0.85, radius `limbR` + 0.07), and only
  where it is in front of the lens (> 0.12 m ahead): the first cut of it scored hits through your legs and behind your
  head (ndc y −19), a blow you never see land.
- `kind.stopPick` 0.6: a swing is picked by how near its measured stand-off is to where you are (×0.15 floor, gaussian
  of 0.6 m) — up close he reaches for the cut (1.8), not the long strings (2.9).
- After: `dkClose` 48 of 52 (the four: the leap, only ever thrown from 4 m); `dkFightClose` (you at 1.6 m, his own
  choices) 14 of 16 thrown landed, all but one in the picture; `dkFight` at 3 m unchanged.

## The minotaur at the first castle's gate (2026-10-28)
The owner: "add this minotaur to the left of the very first castle door … 'You must be here to kill the king?' … 'Yes'
'No' … if yes … walk to the entrance of the castle and enter … if 'No' … attack the player … fight through the castle
with you up until you kill the two guys before the throne room door … slowly lay down and hold his stomach as blood
increases … breath heavy … 'I tried my best friend, I love you...' … slowly die … as tall as the dark knight … unique in
the way he fights and be strong … cannot be damaged by the player". Toni García Vilche's "Minotaur Low-Poly" (CC-BY-4.0),
`tools/minotaur_pack.py` → `assets/minotaur.glb` (3.9 MB). Code: `MINO_*`, `minoSeat`, `authorMinoClips`,
`minoAuthorOwn`, `MUT_KINDS.minotaur`, `MINO` (the story), `updateMinotaur`, `minoUnitPre`. Harness `tools/minotaur.js`
(`__mnGate`, `__mnStrip`, `__mnContact`); probes `minoRestore`, `minoFort`.
- **Where**: `minoPost` — 3.6 m to the sea side of the gate's outer face, 2.2 m out from it (world 6.4, −1154.55; his
  save key `minotaur@6.4,-1155.0` is off the gate's constants, not the mask search). He watches you come up the beach.
  Made when the fort is ready and you are within 420 m; `assets/minotaur.glb` at reach 980 + BEACH_EXT.
- **Stages** (`MINO.stage`, on the save as `mino: {s, at}`): wait → (yes) toGate → inside → with → down → dying → dead;
  (no, or your blade before you have spoken) hostile. `minoLeave` is the dialogue's `onLeave`; a No goes to a node that
  does not exist, so the box closes on it and he roars (`minoTurn`). Hostile, he goes back to his post whenever you are
  off the sand (`minoCalm`) and turns again within 14 m.
- **THE GATE'S DOORS DO NOT SWING**: walked straight in, he went through the shut planks. He stops at the outer face,
  the gate's groan plays from the gate (`sfxAt` + `sfxFortGate(1)`) and he fades out over 0.7 s (his cloned `u.mats`
  transparent, then put back).
- **WITH YOU**: every change of place (beach / fort / c13 / room) puts him behind your left shoulder on that place's
  floor (`minoJoin`); a room hides him. `minoFollow` walks/runs him there under the castles' own clamps; left behind
  (stuck 1.6 s, or 30 m off) he is put behind you again where you are not looking (`dkInView`). With a foe the creature
  AI runs him (`minoUnitPre` returns false); `minoPickFoe` (nearest to him, within 16 m of you, kept 2.5 s, never changed
  mid-blow) over `minoFoes` (farmers out of their doors, the dark knight, the two swordsmen). `minoDraws`: up to two
  farmers go for him, and one knight turns on him while he is close and you are not. `dkTownFights` answers him like a
  pesting farmer.
- **HIS BLOWS** (`mutLandBlow` → `minoLand`): a farmer is thrown down the street (`dkFling`); a knight or the dark knight
  takes ×4 (`MINO_UNIT_K`) but never below a sixth — THE KILL IS YOURS (the owner: "until you kill the two guys").
  Theirs on him stop at 35 % (`MINO_FLOOR`): he goes down at the end, not in the fight. On you (a no) a cut is one of
  your four and a heavy two (at three, a slam was the bar; measured, two blows killed you).
- **UNTOUCHABLE BY YOU** (`minoAlly`: `MINO.ally`): `hurtMutantCore` refuses a blow with no `from`, `bladeHitMutant`
  refuses, and the blade sweep, the aim sweep, the dig ray, a thrown thing, the revolver's trace, the double's wave and
  `nearestMutant` skip him — the blade passes through. He is also not "something awake near you" (saves, the far
  loading's pause, the music's `mutNearest`, `inCombat`, the token, `calmChasers`, the laughers) and has no enemy bar.
- **THE END**: on XIII's court, `knAlive()` false and his blow finished, 1.4 s later `minoGoDown`: `mnFall` (4.4 s: folds
  over with the left hand to the wound, knees, sits back, onto his back with his head up), both swords baked out of his
  skinned mesh into static meshes that fall and land (`minoDropSwords`, `sfxSwordDrop`), Ben's pool texture spreading
  from under his belly bone over 40 s (`minoPoolStep`, 0.3 → 3.3 m), and the owner's dying-man recording at 0.8× rate
  looped from where he lies, his chest and head driven by its envelope (`updateMinoBreath`, `minoBreathPose`).
  "Talk to the minotaur" (after 4 s) → his line at 70 ms a character, never ending on its own; closing it is
  `minoLetGo`: the last breath (the recording from 6.05 s), `mnDie` (5.2 s) and the lens held on his head
  (`cineHold`, fov 30) until he is still.
- **BEN'S POOL IS FOR THE DARK**: on XIII's torch-warm paving it read as a shadow (measured in a still). His is
  multiplied up (color 2.1, 0.9, 0.9) with a little more red emissive.
- **THE POSES ARE SOLVED, NOT GUESSED** (`MINO_LIE`, `MINO_DEAD`, `MINO_HOLD`): the guessed thighs drove his legs 0.96 m
  into the paving and the hand sat at his mouth. In the pane: hipY bisected so the lowest skinned vertex is 1.5 cm over
  the floor; the left hand searched (coordinate descent on armL/foreL) onto the front of his belly (0.2-0.5 cm), the
  right onto the stone (7 cm). Lying: top 0.99 m, head 0.66; dead: head 0.47.
- Measured: `minoFort` (street, hands off): 11 swings of 8 kinds in 40 s, farmers 20 → 13, the dark knight 90 → 63,
  1–2 farmers on him, his health 150 → 143. Court (pane): the man-at-arms 34 → 6 (his floor) in ten seconds.
  `minoRestore`: saved `{"s":"down"}` with the knights' keys; reloaded, lying at the spot, posed (hips 0.30 m), pool and
  both swords. Musictest 7/7.

## The gargoyles of XIII's east court, and the arch door they keep (2026-10-28)
The owner: "4 of these … grey statue textures as if they are gargoyles … hyper realistic … spread out in the section after
the farmers … sitting hanging off the walls semi high up but noticeable above the fog … make the door to the section with
the fountain be locked. once you try the door you hear the gargoyles drop down behind you … attack you and the minotaur …
semi hard to kill flying around fast biting and striking with their feet … unlocked once the gargoyles are dead"; then
"give them a block of stone they sit on matching the textures on the castle sticking out from the wall". Spinnee's "Flint
Maw" (CC-BY-4.0), `tools/gargoyle_pack.py` → `assets/gargoyle.glb` (1.7 MB). Code: `GARG*`, `gargFindPerches`,
`gargPlinths`, `placeGargoyles`, `gargTryDoor`, `gargUnitPre`, `gargLand`, `gargDied`/`gargDeadStep`, `updateGargoyles`;
harness `tools/minotaur.js` (`__ggBoot`, `__ggShots`); probe `gargFight`.
- **THE STONE IS MADE FROM THE NORMAL MAP** (the iron knight's way): cool limestone grey, folds darker by CURVATURE only —
  the first cut darkened by slope (`1 − n.z`) and came out zebra-striped: a normal map holds slope, not depth — ridges
  worn pale, the flesh map's detail kept as faint tone, mottle, pitting, grime in recesses, a little lichen.
- **ITS EMISSIVE MAP IS A BROWN WASH** with the eyes in it (median 0.10): lit at the waking strength (2.6) it glowed the
  whole stone body flesh-brown in flight. Packed eyes-only (over 0.30, ~1.2k px of 512²). `matMore` takes that map back
  (`dressMutant` puts every emissive on the colour map), dark while stone, lit as it wakes. Grey ×1.5, gamma 0.78, a
  cold rim: at ×1 they were small black shapes five metres up where the torches below do not reach.
- **ITS ONE CLIP IS ONE SLOW WINGBEAT** (8.4 s, off a wingtip): `gPerch` frame 0 (crouched, head out and down, the wings'
  elbows up over its shoulders, wings draped — already a gargoyle), `gWake` 0 → 2.4 s, `gBeat` the upstroke 2.0 ↔ 3.8
  played there and back (`pingClip`), sped up in flight. The head never moves in the file: bite (neck, head, jaw) and
  talons (body reared, legs forward, toes spread) are laid on after the mixer (`gargStrikePose`).
- **WHERE THEY SIT** (`gargFindPerches`, runtime, deterministic): open east-court cells within 14 m of your way in
  (spawn → arch), 16 rays out to a wall face 4.8 m up that is flat a metre either side, goes on 1.6 m higher, has open
  court 2.5/5/7.5 m in front of it (not an alley) and faces your path; the first nearest the arch, the rest farthest-point.
  Their save keys come off fixed spots (`C13_X − 60 − 2i`), not the perches.
- **THE PLINTHS** (`gargPlinths`): a slab with a drip-lip, two stepped courses and a strut tapering into the face, let
  0.15 m into the wall; XIII's own brick (`acmat_4`, the same material object) in world-metre planar UVs at its repeat
  (11.8 along, 23.4 up). The toes stand on the slab's middle: its toes are 0.83 m over its origin and 0.70 behind it in
  the perch (measured, `gargFootH`) — before, it hung a metre over the ledge.
- **THE DOOR**: the arch's "Open the door" is "The door is locked." while `gargLocked()`; trying it rattles it and wakes
  them nearest first, 0.35–0.7 s apart (stone crack, dust, a screech). All dead: the bar's knock, and it opens. Leaving
  XIII mid-fight puts the living back on their walls whole. On the save: `garg: 2` once they are all dead; a save with the
  arch open (from before them) has them retired. Dev mode opens the door like every locked door, and they never wake.
- **IN THE AIR** (`gargUnitPre`, the ground AI never runs them): wake → drop (an arc off the wall to behind their target)
  → circle (4–5.6 m out, 2–3.7 m up, its own clock) → dive (two at most) → strike (0.5 s hanging in front, the blow at
  0.24) → back → circle; struck → reel (a parry stuns longer and lower). Two go for you, two for the minotaur when he is
  with you. Your guard and parry answer them (`blockMutant`/`parryMutant`). hp 12 (your blows are 1–3). Death: back to
  stone in the air, falls, shatters on the paving into stone chips (`gibs`).
- **TWO DIVE FAULTS, MEASURED**: from the wall's side a dive was held off by the stone and struck air — now the stand-off
  point is taken on the OPEN side, and a dive that cannot arrive in 2.4 s pulls out; at a flat 11 m/s it overshot and
  circled its spot (38 % diving, 1 % striking) — now it brakes in (`min(11, 2.5 + 4d)`).
- **THE MINOTAUR AGAINST THINGS IN THE AIR**: his ground blade test never caught one (two took him to his floor in a
  minute). `kind.landFn` → `minoLandsOn`: on a gargoyle the blow lands if it is in front, within his stop + 1.3 and at a
  height he swings at; and as one dives at him he answers with his quickest cut (`minoCounter`, 75 %). His blows on one
  are ×2, not the castle's ×4, and he may kill it.
- Measured (`gargFight`, you 2.6 m out from the door on the EAST side — the passage runs from `arch.ax` along `u` into the
  east court; the first probe stood you in the fountain court and every dive met the wall): all four broken at 74.5 s,
  the door open, you answering every strike at reach; the minotaur 110 → 91 and both of his killed by him. Unanswered,
  they landed 3 blows on you in 10 s. Musictest 7/7.

## The gargoyles break (2026-10-28/29)
The owner: "give these random stone breaking effects on each kill of the gargoyles and have them break into pieces
matching the audio well … a very satisfying break smashing them into pieces with good physics"; then, of the first cut,
"i dont want bullshit claude peices make the model actualy break into its own parts".
- **THE SOUND**: his recording (9.1 s, six breaks) cut at its silences by `tools/stone_break_pack.py` into
  `assets/stone-break1..6.m4a` (110 KB in all), each from 10 ms before its first crack; the packer measures each one's
  `peak` (loudest 5 ms) and `subs` (later 6 dB rises: the debris going again) into `GARG_BREAKS`. One at random a kill,
  never the last one twice. `gargBreakSound` plays it from where it falls with an OFFSET (`playSampleAt` has none).
- **THE SMASH LANDS ON THE IMPACT**: the dead statue falls ballistically, so its landing time is known; the sound starts
  that far ahead of its peak (measured: break 5, peak 0.435, started 0.42 s before the landing) — the crackle in the air,
  the smash on the stone. Killed on the ground: straight into the peak.
- **ITS OWN PARTS, NOT CUT PIECES**: the first version cut the statue into Voronoi chunks with a rough lump inside each
  and threw stone chips and the sand's puffs — the owner rejected all of it. Now every triangle goes with the part its
  dominant bone belongs to (`gargPartOf`: head, jaw, chest, hips, upper arm / forearm / hand-with-fingers-and-membrane a
  wing, thigh / shin / foot a leg, the tail in three); on the stone it splits into its seven limbs and trunk
  (`GARG_LIMBS`), and on each `sub` beat the piece with the most joints left loses its outermost part (a wing's hand,
  then its forearm; a foot; the jaw; the tail's tip). Nothing added: the only extra is a dark unlit dust cloud
  (`gargDust` sprites — at 0.52 grey they glowed white in the torchlight).
- **PHYSICS** (`updateStoneBits`): gravity, spin integrated on a quaternion, the floor met at the piece's own lowest
  point turned with it (14 extreme points a piece), a hard landing bounces 0.26 and puts a twist in it from where it
  struck (r × J), a soft one slides to a stop; the court's walls throw it back; asleep when still for 0.6 s. All of one
  statue's pieces still → merged into one mesh a material (`gargMergeBits`).
- **COST**: baking the skin and cutting it on the LANDING frame was 23 ms; the pose is frozen at death, so `gargBake`
  runs on the death frame (in the statue's own frame) and the landing only transforms and throws: 9–13 ms and 10–18.
- Measured (`gargFight`): all four broken, the door open, no errors; a break's parts at rest in 3 s, the wings snapped at
  the wrist on the beats. Musictest 7/7.
## 2026-10-29 — the owner's playthrough of the minotaur and the gargoyles ("this is unplayable")
- **HIS BODY VANISHED WHEN YOU KILLED HIM (a no)**: `updateMinotaur`'s visibility asked `u.st.alive`; it now reads
  `(alive || stage === 'hostile')`, so the body lies where he fell.
- **HIS BLOWS ON YOU**: `aimDrop 0`, `aimFront 0.35`, `aimK 0.45`, a measured `STOP` per swing (`__mnContact`,
  `minoClose`): the slam lands mid-screen, the slash and sweep near eye level; the chop and kick (whose contact was at
  your shins) are out of his table. A cut is 1, a heavy 2 — two-hit kills before. Harder as a foe: `aggr 3.4`,
  `press 1.0`, `chainMax 3`, almost no circling/feinting.
- **HE AND THE DARK KNIGHT FIGHT**: they ignored each other. `minoFoes` lists the dark knight (+6 score in
  `minoPickFoe`); `dkTownFights` takes him as a pest within 5 m, and a dark knight he strikes turns on him.
- **"THE FARMER FIGHT IS A LAGGY MESS"**: measured (`fortPerf`) with him: median 6 ms, p99 17, nothing over 33 — the
  frames were fine; what read as lag was the camera shake of his throws and slams on every farmer. `dkFling` from him
  throws no impulse shake (0.06 trauma), `minoQuake` 0.2 only within 9 m. And `fade 0.32` between his clips.
- **STANDING WITH YOU** (`minoFollow`): he circled you. Now he holds 3.6–5.5 m off (hysteresis), turns to face you, and
  backs off with `oWalkB` if you walk into him under 2 m.
- **HIS FISTS**: a borrowed (Mixamo) clip has no fingers for him — his `F4` is the wrist — so every finger fell back to
  the file's rest, OPEN, 30–79° off his grip, and the hilts floated in open hands. `authorMinoClips` passes
  `ntarRetarget` a `keep` map of every finger (not `F4`) at his `mIdle`'s first frame (measured after: < 1° off it in
  every clip, rendered closed round the hafts).
- **HIS EYES** ("his eyeballs are just brown"): the visible eyeballs are two 74-vertex hemispheres each (upper, lower;
  both eyes share one mirrored UV layout, bottom left of the Base map) — NOT the cupped 32-vertex shells round them,
  which are the sockets (found by painting test colours on the live map in the pane: the first repaint went on the
  sockets and showed as a white rim round a black eye). `tools/minotaur_pack.py` rasterises the +x eye's normals into UV
  space and paints by angle to a gaze 0.55 out / 0.83 forward: sclera (dimmed toward the lids, a few thin veins), hazel
  iris with fibres and a limbal ring, pupil, a painted catchlight (the 0.85-rough eye has no specular); its normal-map
  texels go flat.
- **LYING DOWN** ("his arm is coming out his stomach … his body should not float … easier to talk to"): measured, the old
  `MINO_LIE` had his back 13–30 cm off the stone (propped on the right arm and his hooves), and the left upper arm ran
  THROUGH his torso so the fist came out of his belly; the fall's in-between keys sank his shins up to 40 cm into the
  floor. Re-solved with `tools/minolie.js` (coordinate descent; the arm-in-body test casts a ray straight up from each
  arm vertex through the rest of him — odd crossings = inside — valid because he lies on his back). Now: back 0.7 cm,
  pelvis 1.9, every vertex over the floor, the fist on the top of his belly; the fall never more than 3 cm under (two
  half-keys at their own height: his legs fold before his hips drop); the death keeps the fist on the wound (a hand
  sliding off was solved too — every path between two keys swung the arm up through him), and the breath's chest lift
  turns his right arm with it (it put the hand 9 cm into the paving). In the court (`minoDown` probe): chest and head
  within 1 cm of the paving under them. The talk box is a wide low one over his chest while he lies; from every side
  you can stand at 1.8 and 3 m, the prompt comes up (`__bw.hoveredS()` reads it).
- **NOTHING THROUGH WALLS**: `minoKeepOut` each frame he is with you: the step is legal only on a floor within half a
  step, inside the court's mask, not a blocked passage, `keepWallNear(0.55)` clear from knee to head and no
  `keepHitsWall` crossing at hip and chest height — else slid along the wall, else put back. The gargoyles fly a 1 m
  grid of the court (`gargGrid`, clearance 0.95 m from 1.6–4.6 m up), route by BFS to the furthest visible cell, and
  every step passes `gargLegal`; an illegal start (a perch, a knock) is allowed to step OUT.
- **THE GARGOYLES**: four new perches, all on the door region's walls, none over a window (picked by rendered
  thumbnails — the far-wall ones were reachable only through a low passage); immune to everything until the door is
  tried (`gargImmune`). Their fight is a cycle, one at a time on you (`gargTurnOf`): ring (circle out of reach) →
  approach → TELL (rear back, wings up, 0.5 s) → LUNGE (bite or feet, 9.5 m/s) → RECOVER (hang in front of you, the
  opening) → back off; a block or parry knocks it to `reel`. Measured (`gargFight`, a guard-and-answer player): all four
  broken in 53 s, 3 hurts on you, the minotaur 110 → 95. Their breaks' bits crumble and are removed after 3.5 s.
- **HE LOOKS DOWN AT YOU** (2026-10-29, "have the minotaurs head tilt down at you as he looks at you to talk or
  follow"): `minoHeadAt` after his clip is sampled — the neck a third, the head the rest, ≤ 0.9 rad off the clip, eased
  — aims his face at a hand under your eyes. His "face" is the stance's forward carried in the head's frame
  (`Head.userData.mnFront`, `minoSeat`); the painted irises measured within a degree of it. Measured, his face's pitch
  in his clips: idle −11…−15°, walk −8°, the borrowed walk-back/idle/run −6…+4° — level over your head. Called in the
  wait branch (within 12 m), the talk (`dialogOpen` at the gate) and `minoFollow` (within 14 m, his body turned to you);
  not in a fight and not lying. In the game at the gate and following: 0.0° off. TRAP: `q.slerpQuaternions(I, q, t)`
  with `q` as both target and argument copies the identity over it first — the turn was always nothing.
- **THE GARGOYLES' PERCHES, ON THE DRAWN STONE** (2026-10-29, "one is floating off the wall the other clipped through the
  wall"): two causes, both measured. (1) The perches were found off XIII's COLLISION walls, and on the door's side the
  drawn wall is elsewhere: a ray from a metre out hit the stone at 0.26 m for perch 0 (a tower's corner 0.74 m in front of
  the face, more stone 0.6 m beside) and 2.64 m for perch 1 (hanging 1.64 m off the wall), and the drawn face there runs
  8–11° off the collision one. Re-found by raycasting the castle's own meshes (every mesh of `c13World` but the corbels):
  flat to 2 cm over ±1.2 m × four metres of height, nothing within 1.5 m of the statue either side, nothing out in front
  or overhead, the face's OWN normal from the hit (`face.normal` → world). Only one stretch of the door-side wall passes
  that (x 31–35); perch 0 is on a 2.4 m face between two corners, its wings ±0.95 m, the corner 1.34 m off. (2) The far
  wall's two were never SEATED: `gargFootH` (the toes' offset in the perch pose) ran only from the unit's own tick, near
  it — until then they stood at the guessed offset, 0.7 m deeper and 0.22 m lower (56 cm of statue inside the stone) with
  their mixers blending four clips. `updateGargoyles` seats every one the moment its model is in. After: all four on the
  stone (rays 1.00 m), nearest vertex 15 cm off the wall.
- **THE LOCKED DOOR, WITH HIM** (2026-10-29, "when you go to open the locked door make the player spin around and enter
  dialog with the minotaur in the angle i provided … 'FUCK its locked...'"): `gargTryDoor` → `minoAtDoor` (him at your
  side in XIII, not mid-blow, within 16 m): a dialog on `MINO_DOOR_NPC` — the target his root raised to YOUR eye height
  less 5 cm (level), `fov 200` so the lens stays at yours (his screenshot: the whole of him, level, not the push-in), no
  head bone so it holds still; the dialogue camera's own slerp is the spin (measured: 148° round in 1.25 s, pitch −1°).
  He stops, plays his idle and turns to you through it (the talk branch of `updateMinotaur` now runs for `with` too).
  The line ends on its own (2.6 s) or a click, and its `onLeave` is `gargWake` — they come down then. Once a game
  (`GARG.told`); without him, the door wakes them at once as before. Probe `gargDoor`.
- **THE DOOR'S CONVERSATION** (2026-10-29, the owner's script, replacing the one line): "FUCK its locked..." → you: "You
  can probably break this door." → "I’m not some savage beast." → you: "You just killed 40 people?" (→ the polite-door
  line) or "Okay, let’s figure out another way" (→ "…smart one human.") → you: "I swear a gargoyle just dropped behind
  you." → "I DON’T HAVE TIME FOR GAMES! …" → (click) the box goes, the gargoyle rises and hangs over him, he turns round
  on it SLOWLY (0.25 → 0.8 rad/s, ~4.5 s for the half turn, his head on it) → "oh" → (click) the rest drop, the fight.
  All in `MINO_NPC.script` (`locked` … `oh`), the one conversation open throughout so the world is held; the scripted
  gargoyle is `gp.mode = 'script'` (immune, the AI skips it) driven by `gargSceneStep` from `updateGargoyles`, which
  runs while frozen. The DROP starts on entering either of his two middle lines (`enter`), 0.9 s in: the closest
  gargoyle to him cracks, falls 1.15 s in an arc and crouches on the paving 2.4 m behind him — OFF to one side of your
  line (`gargSceneSpot` tries ±0.85 rad first): dead behind him his body hid it (measured in the probe's still). Its
  eyes light as it cracks; it watches you over his shoulder. `gargWake` takes it straight into the fight from where it
  is ('ring'); clicked or Escaped through early, every path still ends in `gargWake`. Probe `gargDoor` clicks through
  the whole of it.
- **THE DOOR TALK'S LENS** (2026-10-29, "make the minotaur zoom … be normal like when you talk to him and have him stand a
  little closer … so you dont expect the gargoyle to drop"): `MINO_DOOR_NPC` is the gate's framing again (his head bone,
  `fov 34`), and `minoAtDoor` puts him 2.3 m from you along his line while he is still behind you (a legal floor, no
  stone crossed, `MINO.legal` moved with him). The drop happens out of that frame; the rise and his turn are in it.
- **THE GARGOYLES, ROUND THREE** (same day: "stop spinning there head … harder and more aggressive … flap their wings way
  faster … a smooth fight diving at you … i cant even register if they attack"). Measured causes: `gBeat` is 3.6 s of clip
  a beat (they flapped once every 3 s; now `GARG_BEAT` 5.4–8.6 = 1.5–2.4 beats/s); the strike poses bent Spine1/Spine3/Neck,
  which have NO track in the clip, so each frame's bend stacked on the last — the spin (`gargRest` puts `GARG_FREE` back
  to rest after the mixer, before the pose: measured after, never more than 0.35 rad off rest); its head is 1.85 m and
  its toes 0.75 m over its origin in flight (`GARG_HEAD`/`GARG_TOE`), so the bite now arrives at your eyes and the claws
  at your chest. The attack is a dive: approach to 4.2 m out with its head 1.25 m over yours → `tell` 0.55 s (rears back
  and up, wings HELD at the top of the beat, jaw open, eyes ×2.3, a screech every time) → `lunge` on `gGlide` at 12.5 m/s
  → the blow (`gargLand`: your hit also shakes the view 0.22 and it screams) → `recover` is a pull-up past you on hard
  beats → `back`. `gargBodyMotion`: banks into turns and drift, noses down with speed, the body heaves on its beats (on
  the model). Two on you at once when three or more are left, the second only once the first is diving (`gargTurnOf`).
  hp 12 → 16. Measured (`gargFight`): 16 of their blows landed in 74 s on the probe's player, all four broken.
- **THE KNIGHTS BEFORE THE THRONE ROOM, ROUND TWO** ("actually hard and a good fight … smarter and have different
  personalities. make sure one fights the minotaur first as well unless engaged with"). THE DUELIST (`knMan`): hp 48,
  chains of four, feints, circles, sidesteps your charge on his strafe (`dodgeClip`), small openings, and a second wind
  at 40% (`rageAt`) — faster and closer. THE JUGGERNAUT (`knIron`): hp 72, poise 28, never backs out of your charge
  (`reactK: 0`, new — the react's chance is scaled by it), short stuns, a berserk second wind at half. In `minoDraws`
  one of them is ON the minotaur from the moment they wake (the iron one, or the other if you are on the iron) and
  stays on him; the one you strike is yours for good (`knYours`), and the minotaur picks the one on him first (+8).
  Measured (`knDuel`, a probe player striking light blows between theirs, never blocking): the iron knight on him at
  0.3 s for 57 s, taken by him from 72 to his floor of 12 while he lost 38; the duelist 55 s to kill and landed 30 on a
  player who never blocked. TRAP: dev mode stops every creature starting a swing (`!settings.devMode` in the tick) — a
  fight probe in dev mode measures nothing; turn it off and `heal()` each frame.
- **HIS DEATH SONG AND A SLOWER FALL** (2026-10-29, the owner: "when the minotaur falls too his knees make this play.
  have him fall slowly and natural … dont loop it"; then "dont actually stretch the song"; then "just have it play when
  you notice him dying and if you do the dialog it still plays through"). `assets/minotaur-death.m4a` (his MP3, 13.5 s of
  music + 3 s of silence → 14.6 s, AAC 160k, 288 KB, NOT time-stretched). `startMinoSong` is the end song's pattern: its
  own gain to the output (`minoSongVol`, `MINO_SONG_LEVEL` 3.2 capped at 1 — the file is ~6 dB louder than the end
  song's piece), in `musicGuard`, `musicNote('minotaur song')`, played once. It starts in `minoDownStep` on the FIRST frame
  his head is on your screen (projected inside ±0.85/±0.9 of the view, within 40 m) while he is down or dying — only if
  `MINO.songDue`, which only `minoGoDown` sets, so a restore into his lying there never plays it; a conversation does
  nothing to it. Preloaded (`lazyBuf`) while he is at your side in XIII. Musictest scenario `mino` (into XIII with
  `__ggBoot`, which SUSPENDS the context — resume it after — him down, looked at): PASS. The fall is 9.8 s now:
  folded over the wound (1.1), a sway (1.8), down onto his knees (3.5), held there head hanging to 5.3, sat back (7.2),
  over (8.4), lying (9.8) — the floor-fitted keys spaced out plus two holds that bend only chest and head (the sway's
  hips at −0.04 sank him 4.5 cm: 0.005 now; the whole fall within 3 cm of the floor). Swords leave his hands at 3.3 s,
  as his knees land; the talk prompt waits for the fall to finish.
- **ROUND FOUR (2026-10-29)** — the owner's list after playing:
  - **The door scene's end**: no "oh". He turns round slowly on it (its body, not over its head — "looking up too much":
    look target its origin + 1.0, the hover lower and further back, 1.7 m up and 2.2 m behind him), holds 0.7 s, then a
    double take (`S.stage` 'back': his head led round to you, smoothed at 10/s, his shoulders after at 1.7 rad/s), a
    second of eye contact once he is within 1 rad of you, round again onto it, and the conversation ends itself
    (`endDialog` → `gargWake`).
  - **His step back** ("he looks scared of me"): the orc's guarded walk-back is out; backing off you he walks his own
    `mWalk` backwards, 0.45–0.6 m/s, from under 1.8 m out to 2.6.
  - **Gargoyles break in the air**: `gargDied` bakes and sets `airBreak`; the next frame `gargShatter(u, true)` throws
    the parts from where it was struck, off the line of the killing blow (0.8 of a 4.5 m/s push carried, limbs ×1.35),
    the smash of its recording on that instant.
  - **Their moveset** (Elden Ring's birds, the owner): three moves, each its own tell and cue. TALON DIVE — up and out,
    rears back with its feet drawn up (`GARG_DRAWN`), wings held at the top, screech; dives with both feet thrust out
    (`GARG_THRUST`), rakes them on through and back (`GARG_SWEPT`) as it pulls up past you. RAKE — hovers in to a stride,
    feet cocked (`GARG_COCK`), hiss of beats; a left kick then a right (`GARG_KICK`, 0.2 s each, eased out), each its own
    hit; its kicks keep their own clock (`g.rk`) that only runs once it is within 1.5 m (the first was thrown from 2 m).
    DELAYED BITE — reared and swaying 0.95 s, then a snap. Legs: [thigh, knee] ×2 about the body's left-right, MEASURED in
    the studio (thigh negative = forward, knee negative = straightened ahead, positive = folded up under); they have
    tracks, so they are laid on after the mixer each frame (eased). `gargClawTrails`: the swords' white streak on each
    striking foot, ankle to 2.4× past its toe. Hits judged by `gargStrikes` (toe or head within 1.05 m of you, or the body
    within 1.7 in front of you): measured, the talons reach no further forward than the body, so the dive stands in to
    0.9 m and the rake to 1.0 — before that 9 of 28 reached; after, 24 of 24. hp 20.
  - **Blows between creatures in the street** (`townHits`: every swing the minotaur and the dark knight throw at a man,
    at its contact): 19/21 and 10/14 at first, the dark knight's every miss on the minotaur. Fixed in the creature tick:
    the blade test counts the target's BODY (`lr += body*0.8 − 0.25` on a creature), the stand-off adds its body, a LEAP
    is not held to the stride's cap (9 m/s), a creature on a creature starts its closing 0.42 s out at up to 3.4 m/s, the
    step-back through a wind-up is for blows at YOU only, and a creature on a creature lets go of a swing in its wind-up
    (to 0.7 of it) when its man is dead, thrown, switched, off its line (< 0.55 in front) or further than its closing can
    reach — including the next blow of a string (his first blow THROWS a farmer). The minotaur does not take a man the
    dark knight is mid-swing at. Root-motion swings (`dkRootMotion`) stop at the body too, a leap stretching to 2.4×.
    After: 25/25 and 22/22.
  - **Lying**: his breath's rest pose (`MINO.base`) is read from `mnFall`'s last frame (`minoClipEnd`) — read off the live
    bones it held a stray 0.46 rad in the neck (and the chest, which carries the arms): the back of his head was 14 cm
    into the paving. Now 5.5 cm over it. A finished clip is NOT re-applied by `mixer.update(0)` (it is not running): a
    "clip alone" check that way measures nothing. The swords are thrown 1.7 m/s out to his sides (one landed on his leg).
  - **Myles**: his name on the card; dying, "I thought I could push through" (click on) then "I tried my best friend, I
    love you..."; his head turns to your face while you speak to him and through his dying (0.6 rad, he is on his back),
    eased off after. His breath while he lies is slower and quieter (rate 0.64, level 0.24, the chest's heave halved).
  - **His song** is the owner's longer file (55.8 s, whole), faded in over 3.5 s and out over 5 as he dies
    (`minoSongFade` on 'dead').
  - **Through the arch** (`minoViaArch`): on the other side of the open door from you he walks to its mouth on his side,
    then along the passage and out (measured, `minoArch`: from 4 m off its line he stuck at the wall beside it).
  - **The two knights guard the throne room's door**: 3 m out in front of it, 1.8 either side, facing out across the
    court (`guardOK` asks a 1.1 m clear circle, not the court's 2.6).

**MYLES ON HIS BACK, THE LEFT ARM AT REST (2026-10-29, the owner: "fix the minotaurs arm when hes laying down just make
it normal he doesnt have to hold his stomach its not working").** `MINO_LIE.armL/foreL` were solved with the fist on the
top of his belly; it never read in the game, and `mnDie`'s last breath (the chest lifting, the arm hanging off it) put
that arm 15 cm into him. Re-solved with `__lieRest` in `tools/minolie.js` (probe `minoArm`): the hand 3 cm off the stone
where the right hand is mirrored across his spine, no vertex of the arm in him. The two `lift` keys of `mnDie` carry
their own `armL` now — lifted as it lay, the new hand went 7 cm into the paving. `MINO_HOLD` (the hand on the wound while
he is up and kneeling) is unchanged; the hand comes away as he goes over. Measured across every frame of `mnDie`: arm in
him 0, under the floor 4 mm at most.
- **`__lieShot`'s studio stills come out blank headless** (grey floor, no him) even after aiming with
  `camera.lookAt`; the `minoDown` probe's stills in the court do work (`mnover`, `mnfeet`, `mnside`, `mnside2`).
- **WHERE HE LIES, `minoLieSpot` / `minoLieClear`.** The castle's solids push only on his feet's disc; lying, his head is
  1.6 m BEHIND where he stood. The `minoDown` probe parks you by the throne room knights, which is 5.8 m from the
  fountain: he stood INSIDE its disc (2.4 m from its middle; it is 3.45) and lay under its water — the stills showed the
  basin with bits of him in it. `minoGoDown` now picks the nearest spot (out to 2 m) and the least turn that leaves the
  ground under his whole length clear — the court's floor at his height, no solid, no wall — and `minoDownStep` eases
  him there over the first 1.8 s of the fall (he staggers with the blow). `MINO.spot` is that spot, so the save, the
  swords and the pool all follow it.

**THE DOUBLE TAKE IS HIS HEAD, NOT HIS BODY (2026-10-29, the owner: "when he turn to see the gargoyle make him look back
at you by turning his head more not his body sliding mak his head and neck actually turn look at you then look back real
quick he should only look at you for like a second").** The look back had been his whole root yawed round at 1.7 rad/s
with his feet planted — a slide. Now his body turns to the gargoyle only until it is `MINO_GARG_OFF` (1.15 rad) off his
nose, on the side it was first (`S.sideG`), and stays there; you are then ~2 rad round the other way. `S.backK` (up in
0.32 s on 'back', down in 0.28 s) slides the look's yaw and pitch, in HIS frame, from the gargoyle to you — straight
across his front, never round behind him. `minoLookYaw(u, yaw, pitch, w)` lays it on chest / neck / head
(`MINO_LOOK_CHAIN`: shares 0.3 / 0.5 / 1 of what is left, caps 0.5 / 0.55 / 0.9 rad) as turns about the UPRIGHT, then a
nod at the head alone. One free `setFromUnitVectors` turn onto the aim instead rolled his head on its side, snout down
and a horn flat (probe still). Measured (`gargDoor`): his body turns 0° through it, his head is on you 0.3 s after it
starts, holds 0.9 s (`S.eyeT > 0.9`), and is back on the gargoyle 0.3 s later; the talk closes once `backK` is 0.

**THE CASTLE FIGHTS, REVISED (2026-10-29, the owner: "play through the castle section and improve the combat make the hit
boxes better and make enemies slide around and lag less. any enemy swings that look bad and you can barely see to block
take them out").** (The general fixes and the measurements are in creatures.md "SLIDING, MEASURED".)
- **Cut, as barely visible:** the knights' kicks (`kmKick` 0.49 s from nothing, arriving at the foot of your screen with
  no trail — kicks never get one, `knSwordTrail` skips `limbs ≥ 2`; `kiKick` never landed). The gargoyles' `rake`
  (0.45 s tell, hung a metre off you, two kicks half a second apart from under your view); they choose talon 58%, bite
  42%. Probe `knSee`: every remaining knight swing lands 3/3 and its blade is on screen 65–100% of the 0.4 s before
  contact. Probe `dkSee`: every dark knight contact 100% on screen before it — nothing of his cut (his blade's TIP is
  often off the edge at contact, `dkSwings`, because the blade is 30 cm from your eye).
- **Knights:** `KN_BASE` `noSkate`, `smoothMove`, `lungeMax: 4.5` — no 3.8 m/s glide through a wind-up on a clip that
  stands still, no chained skate, the closing eased and held to a charging stride. `knDuel` still costs you 29 health;
  the iron knight is on the minotaur 0.3 s after waking.
- **Farmers:** `windWalkK: 0.35`, `smoothMove` (their wind-up glide cut to a third). `farmers` probe: 10 blows on you in
  its window (6 on the last commit), all with the tool's point.
- **Gargoyle hit box, `gargStrikes`:** it counted a talon within 1.05 m of one point below your eyes OR its body within
  1.7 m of you — so every dive "hit" from 1.3–1.6 m away with its talons 1.27 m off (probe `gargFight`'s `__ggDbg`;
  with the body rule removed, 0 of 18 landed). Now the talons (jaws) must come within `GARG_REACH` 0.62 m of the upright
  from your shins to your crown; the body counts only within `GARG_ON` 0.85 m AND with the part within 0.92. And the dive
  comes in to strike: talon stand 0.55, bite 0.45, flown at a point half a metre past it (the flight brakes near its
  goal and the 0.65 s clock ran out a stride short), struck on the gargoyle's distance from YOU, clock 0.8 s. Measured:
  20 of 20 strikes land, talons 0.55 m from you, jaws 0.67–0.71.

**HIS BREATHING, CALMER (2026-10-29, the owner: "make the minotaurs breathing less hard and fast until hes dying … his
bodies idle motion of breathing I mean").** The standing idle `mIdle` heaved twice in 2.7 s — a breath every 1.35 s,
the neck 0.22 rad, head 0.16, shoulders 0.10 (probe `minoIdleBreath`). `minoCalmIdle` (end of `minoAuthorOwn`, after
every pose is built on the idle's first frame) stretches it ×2 (`MINO_IDLE_SLOW`) and draws each key 0.42 of the way
back to frame 0 (`MINO_IDLE_K`): a breath every 2.7 s, neck 0.09, head 0.065, shoulders 0.04. Frame 0 is untouched, so
the solved lying poses are the same (`minoDown`: head 5.5 cm over the floor, nothing more than 5 mm under it).
Lying, before he dies: the recording at 0.56 (was 0.64), level 0.14 (was 0.24), muffled under 2.4 kHz
(`MINO_BR_DARK`), and the chest follows it through a slow lag (3/s, was 12: it jerked with every catch in a gasp) at
half the heave. His last breath (`minoLastBreath`) keeps 0.64 / 0.24, `MINO_LAST_RATE` / `MINO_LAST_LEVEL`.

**THE GARGOYLES WERE NEVER ON THEIR STONES (2026-10-29, the owner, with a screenshot: "the gargoyles are not even on their
stone parts their clipped through it").** Probe `gargPerches`: every one's toes 1.75 m UNDER the top of its slab, the body
hung down the wall below it (the same on the last commit). `gargFootH` measured the perch with the model still lifted
1.79 m in its group by the loader; `gargPerch` sets `u.model.position.y = 0` right after, and everything dropped by that.
Measured unlifted, `footH` is −0.96 (the toes under its origin: the perch frame has the legs hanging), and they stand
4 cm over the slab, 0.55 m out on its 1.1. (Tried first and wrong: holding the file's own pose — it is the clip's frame
0.) `gargScenePut` (the one that lands behind him at the door) reads the same number.

**HIS LOOK BACK FROM THE NECK (2026-10-29, the owner: "the way the minotaur turns his head is so bad it should turn from
the neck not the chest … he can move his body a little so he doesnt bend too much").** `MINO_LOOK_CHAIN` is now waist
0.25 / chest 0.08 / neck 0.75 / head 0.75 (caps; shares 0.14 / 0.06 / 0.6 / 1), and his body comes round
`MINO_LOOK_BODY` 0.3 rad with the look (eased on `backK`, 1.2 rad/s). `gargDoor`: body 17° in it, head on you in 0.3 s.

**ON HIS KNEE FIRST (2026-10-29, the owner: "make it so he takes the knee and drops his stuff then when you go to talk to
him while hes kneeled it says you can ask 'What's wrong?' to which he replies 'Im bleeding' make the music slowly fade in
when 'What's wrong?' is shown. after the dialog 'Im bleeding' he should lay down and then continue to the other
dialog").** `minoGoDown` plays `mnKneel` (the fall's first 5.3 s: the swords go at 3.3) and sets `MINO.kneel`; the prompt
comes at 5.4 s. `minoTalk` on his knee opens `hurt` ('...', the choice "What’s wrong?"; its `enter` starts his song) →
`bleed` ("Im bleeding") → `lie` (the box hidden, `minoLieDown`: `mnLie`, kneel to `MINO_LIE` in 4.5 s) → when he is down
(`minoLaidDown`) `minoDownStep` shows the box again on `last` → `last2` → dying as before. Closed on his knee or mid-lie,
`minoLeave` leaves him be (talk again). `mnFall` is kept whole for the restore into him lying (`MINO.t = 60`, kneel off).
The 8.4 s key is `MINO_GOING`, shared. His song no longer starts on sight (`songDue` is never set now): it fades in over
`MINO_SONG_IN` 10 s on an x² curve, from your question. Probes `minoKneel`; musictest `mino` asks him.

**THE THRONE ROOM KNIGHTS, HARDER (2026-10-29: "a little more health too and be harder", and "make the big knight … attack
the minotaur first").** knMan hp 62 (48), aggr 3.4; knIron hp 92 (72), aggr 2.5, poise 34, chainMax 2. `knDuel`: 75 s
(58), 33 health off you (29). `minoDraws` picked the one for him among the AWAKE, so a light knight woken first took him;
now once either is awake the iron one is woken onto him unless he is yours (`knFirst` probe).

**A SAVE AT THE ARCH DOOR (2026-10-29: "make a save point after opening the door after the gargoyle fight").**
`openC13Arch(false)` with `GARG.phase === 2`, not while `applyingSave`: `autosaveNow()` 0.7 s after (position-based, XIII
has no named spot but `c13In`). Probe `gargSave`: reloaded as a death, 0.13 m from where you stood, arch open, the four
retired, him 'with' 2.6 m off, the knights alive.

**HIS HEAD, STEADY, DOWN (2026-10-29, the owner: "his head keeps glitching around during the death scene and dialog fix
this … his arm keeps glitching too").** Probe `minoJitter`: each bone's world turn frame to frame through kneel, talk,
lie, dying, dead. It was 0.6–1.2 rad single-frame jumps of neck and head as he lay down and as he died, and a creep of
0.1–0.15 rad a frame while you spoke to him on his knee; with the look switched off (a debug run) none. Two causes,
both fixed: (1) the look was the one rotation from his face to yours worked out fresh each frame — near 180° (lying,
you behind his face) its axis flips; now `MINO_LOOK_CONE` 1.75 rad (faded out toward its edge, not swung round) and the
turn EASED (`MINO.lookS`, 4/s) in the bone's parent frame. (2) Down, the mixer did not rewrite his neck and head each
frame (a held kneel, a finished lie: a restore-if-unwritten test fired 127 times), so the look stacked on itself and
snapped when the breath took the neck back. `minoSetDownPose` now sets neck and head every frame from his down clips
(`MINO_DOWN_CLIPS`) sampled at their own times, blended by weight, before breath and look. After: nothing over ~0.11
rad in a frame anywhere. (Tried and dropped first: restoring a bone left as the look left it — the base underneath
still jumped.) Arm: in `mnLie` the left arm swept from the wound through his chest as he went flat (`minoArmLie`: 27
vertices up to 34 cm in, at 80%); `MINO_GOING` has it down at his side already. Probe `minoJitterBare` = look off.

**HE BLINKS (2026-10-29: "make him naturally blink as well must look good").** `minoMakeLids`: per eye an upper lid —
the top half of a sphere 8% outside the eyeball, coloured from the map's texels round the socket (×0.72: at their own
average, shut, it read as a pale ring) — on a pivot at the ball's centre in the head bone's frame, built from the
ball's skinned vertices (centre, front-most, top-most; `MINO_EYE_C` from the packer). Hinge −1.15 rad open (tucked up
behind), 1.62 shut. A blink every 2.5–6 s (15% a double), 70 ms down, 50 held, 130 up; dead, they close over 2.2 s.
Probe `minoBlink` (stills open/half/shut, ~5 blinks in 20 s).

**THE SKETCH OF MYLES JR. (2026-10-29, the owner, with a pencil drawing of a calf in a blanket: "make the minotaur hold out
this pic make it be called 'Sketch of Myles Jr.' make it old and worn like the grammy orc picture but don't add any text
… make him hold this out after he says i love you and say Take this. once you take it he should then die").**
`assets/myles-jr.jpg`; the item and its ageing beside the grammy photo's (`mylesCanvas`, `mylesTear`, `mylesGeometry`,
`MYLES_FOLDS`; the back blank paper). `last2` now runs on to `take` ("Take this.", choice "Take it"): `minoOffer` plays
`mnOffer` (from `MINO_LIE`, the right arm up off the stone, `MINO_OFFER`) and hangs a world copy in his right hand
(`F4R`), turned each frame to face you and pinched by its bottom edge (`minoSketchStep`: centred on the fist, the fist
hid it); `minoGiveSketch` puts it in your pack and he dies on `mnDieO` (the death from the arm held out). Closed without
taking it, he waits (`minoLeave`); talk again starts at `take`. In `packByName`. Probe `minoKneel` runs it all.

**SMALLER, SAME DAY.** Gargoyles hp 32 and `stone` (no spray, stain, wound or bleed: the `noBlood` gate round
`hurtMutantCore`; `gargFight`: three of four broken by its steady player in 150 s, all four in ~100 before). Throne
door knights hp 78 / 115. His death song `MINO_SONG_LEVEL` 1.9 (3.2).

**HIM AT A CASTLE CHECKPOINT AT ONCE (2026-10-29: "the minotaur isnt spawning in instantly at my checkpoint in the
castle").** `updateMinotaur` made him only once the FIRST castle was built (`fortReady`), which a checkpoint in XIII
builds last: his unit at 12.7 s, 7.5 s after the black lifted (`c13Load`). A restore with him past the gate (not
'wait'/'killed') in either castle or the throne room places him at once: there at 4.1–4.3 s, before the black lifts
(4.7–5.5).

**FARMERS IN THE WALLS (2026-10-29, the owner, with a screenshot of a man sunk into the foot of the round tower in the
first castle's street: "farmers should not be getting stuck in these walls").** Probe `fortStuck` (the street fight,
60 s, each farmer's body against the wall index and the paving, the longest spell in the stone), `fortDoors` (each door's
burst path traced: `#` stone, `c` cobble). Three causes:
- **Two doors give onto a metre and a half of street under the round tower** (door 0 at castle (7.8, 2.0), door 2 at
  (−4.9, −14.7)); a door's run-out `D.out` was the furthest point out to 3.4 m that was cobble — and the cobble mask runs
  on under the tower — so a burst charged 3.2 m out INTO its wall and the man stood there. Now it is out from the door
  (from 0.6 m, past the frame) until the first stone in the way.
- **`fortClampUnit` moves a body 8 cm a frame at most**, so a chase or a crack held a man in the stone (1.4 s, running at a
  creature). `fortKeepOut` (the minotaur's `minoLegal` way, for every fort unit): the last spot clear of stone from shin
  to head (`fortBodyClear`) and on the paving; a move that ends in stone or crosses a face slides along a clear axis or
  goes back; a man in a door's burst is exempt; one with no clear last spot (out of a door into a wall, a placement) goes
  to the nearest clear spot within 2.3 m.
- **`mutSeparate`'s shove ran after the clamp** (a man pushed into the wall in the narrow strip by door 0, 0.72 s): it
  asks `fortKeepOut` after its push, as it asked the tavern's clamp.
After: nobody in the stone over a second in three runs; the longest spells are 0.17 s, the door frames as they come out.
`townHits` 25/25 and 20/20, `farmers` 10 blows on you, as before.

**2026-10-29, the owner's next list (a screenshot of Myles in the arch's doorway).**
- **"No one spawned in the throne room then I completely froze."** The castles' far-file hold (`bwCastleHeld`, perf.md)
  held `dante.glb` — in no reach table, so it read as the beach's — and `umbra.glb`: neither of the throne room's two
  came, and its scene waited on him. Now `bwCastleOwn(url, reach)`: by name, or any reach ≥ 900 + `BEACH_EXT`. Probe
  `throneIn`: both there, worst frame 46 ms on the way in, 5 ms in it. (The freeze itself was not reproduced headless.)
- **"Myles gets stuck on this door."** `minoArch` (side-on): inside the passage he counted as past its middle, so on your
  side, and walked straight at you — into its side — for ever (and his "left behind" rejoin waits until you look
  away). `minoViaArch`: inside the passage (−0.3 < s < L + 0.3) he makes for its mouth on YOUR side first; and while
  he is in it or at its mouths, his offset from its middle line is eased out (`minoFollow`). `minoArch` and
  `minoArchFar` (16 m straight on): through, 3.3 and 4.6 m off you.
- **The iron knight sat up dead.** His rig's ragdoll has no Spine/Spine1, so his hips' `child` ("Character1_Spine")
  was never built, `turns` was false and his hips never turned: the particles lay flat (≤ 0.21 m) while the trunk he
  died in stood over them, head 0.9 m up (`knDeath`, part heights logged bone/particle). `mutRagdoll` now gives such a
  part `kidAlt`, the nearest part further down its own bones (his Spine2): head 0.21 m.
- **Myles hit you as an ally.** His blow with no live foe (it had fallen mid-swing) went to `blowLands`, which tests
  YOU. `minoLandsOn`: an ally's blow with no live foe lands on nobody.
- **Gargoyle aggro.** `gp.aggro`, set in `hurtMutantAt`: hurt by you → you; by him → him; `gargTargetOf` asks it
  first. (The fight is harder for it: `gargFight`'s player, who strikes every one in reach, had all four on him.)
- **The sketch.** "Please take this."; the water ring gone; his arm aimed at a place between his chest and your eyes
  (`minoOfferAim`, ≤ 1.1 rad on the upper arm over the clip, the elbow eased open) — and his right arm added to
  `minoSetDownPose`'s bones, or the aim would stack frame on frame.
- **No gargoyle blood, at all.** `bleedMutant` (a blow's own bleed: 8 drops a blow) and `addSpurt` were outside the
  `noBlood` gate, and `mutBleedOut`, `bleedProc`, `blastApart`, `burstHead`, `mutSever` now return for `stone`.
  `gargCrawl` probe: 0 drops a blow (8 before). The red that shows in its stills is YOURS, from its bites.
- **Cracking.** `gargCrackStep` (from `hurtMutantAt`): its map copied to a 512 canvas of its own at the first blow, and
  six steps of forked cracks drawn as its health goes (0 → 3 by 14 of 32); grit at every blow. `gargMend` puts the
  maps back for a fight begun again.
- **The one whose wings break.** The first below 45% (`GARG.wingless`): `gargBreakWings` bakes its arms (they ARE the
  wings — upper arm to fingers; at the elbow, the upper arm's skin stayed on its back as two flaps) to stone pieces of
  their own (`gargBake(u, gargWingPart)` → `stoneBody`), collapses `Arm_*` to nothing, and it falls; then
  `gargCrawlStep`: over on its front (`GARG_CRAWL_PITCH` 1.1, `gGlide` held), its ride height measured off its feet,
  jaw and body (not its tail), at you at 5.4 m/s on scuttling legs, a hop-bite inside 1.8 m (`gargStrikes` 'head').
  `u.meleeSpan` puts your blade's test from the stone to a metre up. Probe: down in 0.3 s, 10–12 bites in 8 s, finished.

## 2026-10-29 (later) — the last gargoyle crawls, its key, stone that smacks; the lute out; Myles at the throne door

The owner: "make the last gargoyle do the crawl but make it better the animation was horrible couldnt even tell he was
crawling his head just spun. make the gargoyles drop the key to the locked door and do the octopus ring drop sound. make
the last crawler drop it … more smacking concrete sounds loud stacked … take out the music you have for the fountain fight
the ai music. the minataur doesnt even fight when im attacking the knights guarding the throne he needs to jump in there
more. make him seem better and faster"; then "myles should not join the fight in the throne room just make him better and
attack the knights outfront the throne door when i am too."
- **THE LAST ONE CRAWLS**: `hurtMutantAt` breaks the wings of the one left alive at 70% (was the first below 45%).
- **"HIS HEAD JUST SPUN"**: the crawler is pitched onto its front by `rotation.x` — in three's default XYZ order that is a
  pitch about the WORLD's X whatever way it faces, so turning to you rolled it. `gargBreakWings` sets `rotation.order =
  'YXZ'` (`gargMend` puts XYZ back).
- **IT RODE ON ITS FACE**: probe `gargTail` (bone heights over the floor at pitches 0–1.1): at 1.1 the head was 0.12 m
  off the stone, the hips 0.71, the feet 0.36 in the air (`crawlH` was the lowest of toes, JAW, hips). `GARG_CRAWL_PITCH`
  0.45 (chest over hips, feet down); every frame the lowest of its feet (`u.gFeet`, toes and ankles) is put on the stone
  (its strides make the bob), the tail's root lifted as far as its tip needs, the back swayed about the world's up with
  the tail against it, legs reaching with the knee folded on the way forward, a roll, the jaws working, the head turned so
  the snout (Head → JawTip) points at your eye (≤ 1.6 rad). Head/Jaw/Tail/Neck are put back to rest each frame first.
- Stills in that court: Myles and the knights stand in the probe's camera spot; `crawl_run` hides small meshes near it.
  A `scene.overrideMaterial` (normals) pass drew the skinned gargoyle as nothing — don't use it to look at a pose here.
- **THE KEY** (`gargKeyItem` 'Iron key', `gargDropKey`, `gargKeyStep`, `gargKeyHome`): out of the last one as it breaks
  (`gargDied`), the `ringDrop` sting, falls turning, rings (`sfxRingLand`) and lies in `DROP_SHINE`. `gargLocked` is now
  "not open, not dev, and not (all dead and the key in the pack)"; the door spends it (`keyUsed`). Save `garg` 2 = dead,
  key not taken (it is put back lying in front of the door on the court's side), 3 = taken; it is in the saved-item name
  list. The bar's knock when the last died is gone. Probe `gargCrawl` ends: key lies 0.015 over the stone, door locked,
  taken, door unlocked, save 3.
- **STONE STRUCK** (`sfxGargSmack`, every blow that takes health): the overhead `smash` pitched up, the first 0.3 s of a
  `stoneBreak` slab, a 1.7 kHz-highpassed grit click and a 140→55 Hz knock, scaled by the damage.
- **THE LUTE IS OUT** (`C13_LUTE = false`): the Karplus-Strong minstrel by the fountain — the owner's "ai music".
- **MYLES** quicker: every `mn*` blow ×1.2 rate and its wind-up hold ×0.6; `speedK` 1.3, `aggr` 4.2, `press` 1.2.
  `knDuel` showed him forty seconds on the iron knight at 19 (his blows leave a knight a sixth: `minoLand`) while you
  fought the other alone. `minoSpent`: such a knight scores −30 in `minoPickFoe` and is let go mid-hold; in `minoDraws`
  the knight on him that is spent turns on you (`knYours`) and frees him for the other.
- **THE REAL REASON HE NEVER HELPED YOU**: `minoFoes` asked `k.g.visible`, and the light knight's group had `visible ===
  undefined` (drawn — three hides only `false` — but falsy): he never had the knight you were fighting on his list at all,
  only the iron one sent onto him. Now `visible !== false`. `knDuel` after: on the iron knight to its sixth by 40 s, then
  onto the light one (38 → 14 in 10 s), done at 77 s (100–103 before), 43 health off you (52–59). `__bw.minoPickDbg()`
  prints what he sees. He does not follow you into the throne room (he goes down when the two are dead).

## 2026-10-29 — the dark knight's swings carry him, land where you are, and track to the blow

The owner: "make the darkknight moveset better he misses every hit hes bad and the animations suck hes sliding all over
the place please". Probes in `tools/dkmove.js` (run `sh tools/probe.sh dkMove`, or `'dkx&f=<name>'` for the others):
`dkMove` (his own choices, 30-60 s a mode, you still / strafing at the walk / backing off 1.5 m a quarter second into each
swing / wandering / side-stepping 0.15 s before each contact), `dkClipFeet` (each clip scrubbed: planted-foot travel,
pelvis path, chest yaw), `dkWarp` (each swing forced from its window), `dkTrace` (one swing frame by frame), `dkGait`.
- **What was wrong, measured.** His own strings carry him on the PELVIS and the sliced ones start with it far behind his
  origin (`dkS7` −2.57 m, `dkS3` −2.23, `dkS0` −1.36; his strings' rest is −0.33 against the pack's −0.02): the fade into
  each slid him metres backwards, he turned through the wind-up about a point metres off his body, and every distance the
  AI took was from where he was not. The pack's blows are in place on stepping feet (`sSlash` steps 0.68 m in and back
  out; `sSlashC` 0.74, `sSlashE` 0.43), and `sAtkB`'s recorded travel goes 2.87 m SIDEWAYS where its feet go 3.2 m
  forward. Tracking stopped at 0.8 of the first contact and never ran again for a string's later blows; the model's aim
  yaw was taken off the TIP's bearing, which through an overhead's cock is behind him (`dkS7`'s chop came down 0.7 m to
  his left). His gaits' `clipSpeed` came off the retargeted root (walk 1.34, strafes 0.99/1.10, walk back 1.03) where
  his feet make 1.55 / 1.29 / 1.39 / 1.39 — `measureGaits` had never run on him (no toes; and the first ask came before
  the pack's clips were laid).
- **`dkBuildTravel`** (once, when his clips are in; `dkReady` waits for it): a string's pelvis track is pinned over his
  origin and the path it took becomes `clipTravel` (exactly the same picture, but his root is where his body is); the
  pack's travel is read off the planted foot (the recorded root's through a jump). Then each swing's blade is scrubbed
  round each contact: the furthest it reaches at your height (0.6-1.85 m) and the bearing off his nose — `A.rmStop`
  (reach + 0.2) and `A.rmYaw` per contact; `A.rmFrom`, where it can be thrown from (stand-off + its step ± half the
  ground its feet cover); `maxReach`/`ring` from those. No lunge on any of his swings, `stepBack` 0.
- **`dkWalkSwing`** (the minotaur keeps `dkRootMotion`): every frame of a swing the root walks the clip's own travel;
  toward each contact the forward step gets a share `k` (±`DK_WARP` 0.5; a leap 0.8) of its own length added or taken
  off, spread over all the ground the feet still cover, so the blow arrives at the stand-off from where you will be —
  your walk's velocity led by up to 0.35 s; `u.faceOff` faces him so the BLADE's bearing is on you (`yawK` 0). Both are
  committed `trackT` 0.2 s before each contact: a step in the last fifth of a second still beats it. Early in the
  wind-up, if even the stretched step leaves the blade 0.55 m short of where you really are, he drops the swing and walks.
- Generic, gated: `swingTracks(u, A, t)` (with `kind.trackT`, tracking to that long before EACH contact; without it the
  old 0.8 of the wind), `kind.trackRate`, `kind.warpPick` (weights a swing by `A.rmFrom`), `kind.standTurn` (1.6 rad/s
  turning on the spot), `u.faceOff`. His `gaitToes` are his foot bones.
- **Moveset**: out `dkS5` (5.3 s, its second blow 2.4 s after the first, off the picture) and `dkS6` (steps back into its
  blows: 0.7-1.0 m short at 3.5 m on all four against a man standing). Chains added: `dkS1`→`dkS2` 0.35, `dkS2`→`dkCut`
  0.30, `dkTurn`→`dkRise` 0.35. The long strings (`dkS7`, `dkS3`) are now his gap-closers from 4-7 m.
- **Measured, before → after** (`dkMove`, contacts landed): still 10/10 → 17/18; strafing 5/9 (56 %) → 11/16 (69 %, 71-78 %
  on other runs); backing off 2/9 (22 %) → 5/13-13/16 (38-81 % run to run; the swings he cannot reach are dropped, not
  whiffed — what still misses is a quick cut stepped out of after its commit); wandering 2/9 → 10/13; the late
  side-step 7/10 → 9/18 (it is meant to work). `dkFight` (3 m, hands off) 12 of 14 thrown landed; `dkBlock` nothing
  through a held guard; `dkIntro` the three farmers dead in 6 s. Planted foot in swings 0.95 m/s (36 % of frames over
  0.6) → 0.76 (33 %); moving 2.20 → 1.88 m/s; standing 2.50 → 1.97.
- **Still open**: the feet while he walks and strafes still read 1.9 m/s on a 1.7 m/s body in `dkMove` — mostly the
  0.3 s cross-fades between walk / strafe / idle and the probe's own "lower foot" pick in a strafe, not the rate (matched
  now: e.g. `sStr1` at 1.22 × 1.39 under 1.79); the swing-end fade back to idle moves his feet (the "standing" frames);
  the warp itself slides the planted foot up to half the step. The turn clips `sTurn`/`sTurnB` rotate the body ~100° in
  model space and are not used.

## 2026-10-30 — the key lit, deeper cracks, no crawler; Myles keeps up
- The key's shine (`DROP_SHINE`, strength 5.5, its beacon) from the moment it falls, and `dropShine` when it is taken
  (the beacon column is in the scene, not on the key: it would have stood there after).
- **No crawler** ("take out the crawling one its not working"): nothing calls `gargBreakWings`; the last one still drops
  the key as it breaks.
- Cracks: 12 + 6n strokes a step (7 + 3n), the dark line 2.6–5.2 px + 0.6n wide (1.2–2.8), a pale lit edge 1.4 px off.
- **Myles backing off** ("when im backing up fighting the knights the minatoar can never catch up"): `speedK` 1.75
  (1.3), the leap's weight doubled. `knDuelBack` (you give ground two seconds in five): 52 swings in 109 s, his mean gap
  to his man 2.88 m, 117 of the knights' health his.

## 2026-10-30 — Myles always with you; the dark knight's crouch
The owner: "MYLES DIDNT SHOW UP IN THE CASTLE AFTER TALKING TO HIM … IF YOU SAY YOULL KILL THE KING WITH HIM HE HAS TO
ALWAYS SPAWN WITH YOU IN THE CASTLE. THE DARK KNIGHT KEEPS FLOATING WHILE CROUCHED … MYLES IS INVISIBLE IN THE SCREENSHOT".
Probes in `tools/myles.js`, run as `PB_PORT=4223 sh tools/probe.sh 'myl&f=<name>' <out>`: `allyWalk` / `allyFade` /
`allyAfter` (the real Yes, then you walk in at the gate while he is still walking to it / while he is fading into it /
after he is through; then XIII by the back door, back, out of the gate, in, XIII again — and for `allyWalk` a checkpoint
load and a death's respawn in XIII, back to the first castle under the restored game, and a death's respawn there; each
step asserts his stage `with`, ally, `u.g.visible` and every parent drawn, his model and all 4 skinned meshes shown,
material opacity 1 and not transparent, within 9-12 m, feet on that place's floor), `noMyles`, `dkCrouch`, `dkStills`,
`knFeet`.
- **MYLES SEE-THROUGH (the "invisible" one), root cause**: `minoToGate` fades his cloned `u.mats` over 0.7 s as he goes into
  the gate's planks (`MINO.fade`). Walk in on his heels and the gate's cut starts mid-fade; a cut is `frozen()` so his
  unit tick (where the fade runs) stops, and the move into the fort turns `toGate` into `with` and `minoJoin`s him beside
  you — with the materials left at the fade's opacity, transparent, depth-write off, for good (through both castles,
  the beach, everything until a reload). Measured, `allyFade` before: opacity 0.63 at every one of seven stops (the
  still shows the wall through him); walked in later in the fade it is nearer 0 — nothing there. `minoWhole(u)` puts the
  materials back and clears `MINO.fade`; the fade's own end and every `minoJoin` call it. After: 7/7 at opacity 1.
- Ruled out, measured: the castles' far-file hold (`BW_CASTLE_FILES` has `minotaur`; his packs `orc-moves`,
  `demon-moves`, `crusader-moves` are `bwFetch`, never held), restores (in XIII at 4.1 s, before the black lifts at
  4.5-5.4 s; a death's respawn in the first castle 4.8 s vs 6.7), the collider/warm perf pass (he is in place and drawn at
  every stop). Also: a `toGate`/`inside` Myles now becomes `with` on arriving in XIII as well as the first castle.
- **WITHOUT HIM** (`noMyles`: a No, him hostile and calmed at his post, into XIII by the real cuts): the arch door tried →
  phase 1, the four off their walls (drop/ring) at once, no dialog; and the same after a death's respawn into XIII.
  `gargTryDoor` → `minoAtDoor` is false without him at your side → `gargWake`; it was already so — the see-through Myles
  is what would have opened the door talk with nobody visible. `gargDoor` (with him) unchanged.
- **THE DARK KNIGHT FLOATED, root cause**: `tools/ntar_moves.py` writes `hipY` from each clip's OWN first frame, and the
  Sword and Shield pack starts most clips in a guard (knees bent, hips low). Played at the rig's rest hip height, the bent
  legs hung under him: his lowest point over his root at a clip's best frame — idles 0.22 m, strafes 0.23-0.25, `sBlockI`
  and `sHit` 0.40, `sCBlock` (his `blockC`) 0.84, `sSlashE` 0.82; the walk 0.01 and his own `dk*` strings ~0. Live
  (`dkCrouch`, 40 s of the fight): `sSlashE` 0.77 m mean over the street, strafes 0.25.
  `seatPackClips(u)` (once the clips are in: the dark knight's from `dkBuildTravel` before the blade scrub, the two
  throne-door knights' at the end of `authorKnClips`): each leg bone's (calves, feet, toes) outermost skinned points in
  its own frame, from the bind (weight ≥ 0.75); each `s…` pack clip (not the deaths) sampled at its FIRST frame (what
  `hipY` is measured from; its lowest frame instead lifted the iron knight's spin 0.37 m for one foot through the paving),
  and its pelvis position track moved down/up by that height over the root (where `dressMutant` stood the bind's lowest
  point). 1-20 ms once. After, studio: every pack clip's lowest frame 0 to −0.08 (`sCast` −0.34 at its kneel); live max
  0.05 m; stills `dkStills` (crouch block, guard, rising slash, idle) on the paving. `dkS3` lifts 0.4 m in its own leap.
- **THE TWO KNIGHTS** (same pack, `knFeet`): their idles stood (+0.02 / +0.005) but the walks were 0.09-0.15 into the
  paving and `kmRise` (`sSlashE`) 0.43 over it; seated to the root: idles 0.0, walks −0.01/+0.03 mean.
- Musictest 9/9 after.

## 2026-10-30 — a shotgun threw the gargoyles out of the court (and so no key)

"MAKE SURE SHOOTING THE GARGOYLES STILL BREAKS THEM AND HAS THE KEY DROP THE KEY JUST DIDNT DROP". The gargoyle kind had
no branch in `mutClampX`, so a shotgun's shove (`sgHitFoe` sets `st.flinchPush`, and the generic step runs
`mutClampX` after moving it) went through the BEACH's clamp: one blast and a gargoyle at x 85.5 was at x 14.7 the next
frame — 70 m off, outside the court, alive and unreachable, and the key only falls out of the last one to die. (The
magnum pushes nothing, so it was always fine.) Now `mutClampX` has a `garg` branch: a position `gargLegal` refuses is put
back to the last legal one (`u.gp.legal`). Probe `gargShoot` (`&g=sg|mag`, `&head=1`, `&solo=1` without Myles,
`&trace=1` frame by frame after the first two shots): the real trigger, each shot's damage, then the key — both guns,
with and without Myles, all four broken, the key lying 0.02 over the stone. Harness: `__bw.magAmmo` (get/set);
`__bw.sgCh` is the two barrels' ARRAY (`[1, 1]` loaded, 2 spent) — set it to a number and every shot is a dry click.

## 2026-11-04 — the paladin and the crusader out for good

- Deleted: `assets/paladin.glb`, `assets/paladin-moves.json`, the paladin's whole section of `main.js` (his kind,
  swings `p*`, blade/trail/cleave, the entrance take `palStartCut`/`updatePalCut`/`palCutRef`, `palJoin`/`palMayCome`)
  and the flail knight's (`MUT_KINDS.crusader`, his seat/shield/chain/flail trail, `placeCrusader`/`updateCrusader`,
  his `s*` swing table). Tools gone with them: paladin_pack/bake, paltest, eej_convert, crusader_pack, crusader.js,
  crfight, crlive. Shipped size 429.2 → 426.7 MB.
- KEPT, RENAMED: the Pro Sword and Shield Pack is not the crusader's — the court's swordsmen, the dark knight and the
  minotaur all play it. `assets/crusader-moves.json` → `assets/sword-moves.json`, `crusaderMoves` → `swordMoves`,
  `tools/ntar_moves.py -- crusader` → `-- sword`. The dark knight's slot: `paladin` → `dkSlot` (`unit`, `out`),
  `paladinDone` → `dkDone`, `palCalm` → `dkCalm`, `palBlockFx` → `heavyBlockFx` (a `heavyBlock` kind's block: he never
  had the paladin's blade empties, so it was always the at-your-guard fallback). `crusaderMayWake` → `c13MayWake`;
  the throne door asks `knAlive()` directly. `__bw.palDbg` → `__bw.fortDbg`, `__bw.paladinS` → `__bw.dkSlotS`.
- The castle boot helper the dk/Myles probes use was in paltest.js: now `tools/fortboot.js`, `__fortBoot()`.
- TRAP met doing it: a scratch vector declared in a comma list (`const _pdnH = …, _pdnA = …`) was used by `dkStage1`;
  a check of removed `const NAME` heads missed it. Check every name in a removed multi-declaration, not just the first.

## 2026-11-13 — no leaving the throne room mid fight; the songs
- `thrFightOn()`: from `thrScene.phase` ≥ 1 (the chain's take) while the beast or the marauder is alive, both lift
  doors and the way you came read "The way is barred." (`bare`) and do nothing; before the chain is touched, or with
  both dead, they open. Dev mode opens them. Probe `nov13`: phase 0 open; phase 2 barred; beast down/him up barred;
  both down open.
- The marauder's fight and the farmers' fight have the owner's songs (audio.md, `LOOP_SONGS`).

## 2026-11-14 — Myles keeps the castle; the gargoyles come harder; the dark knight's feet follow his steps
- **Myles stays in** ("myles shouldnt follow me outside of the castle"): a place change to 'beach' no longer
  `minoJoin`s him; with you ('with') and you on the beach, `updateMinotaur` hides him and returns early. Back through a
  gate, the place change joins him at your side as before. (The `myl&f=allyWalk` probe's "out of the gate" step expects
  the old follow.)
- **The gargoyles** ("need to attack more frequent and better they are not aggressive at all"): `GARG_SPD` ring 5.2
  (3.8), approach 9.5 (6.5), lunge 15 (12.5), back 8.5 (6.5); recover 0.4 (0.55); the ring 4.6 m (5.6) and 0.95 rad/s
  (0.6); a turn after 0.15 s in the ring (0.45), back to the ring after 0.55 s (1.0); `gargTurnOf`: two on you from two
  of them up, three from four, the next setting off once the last is past its approach. Measured (`gargFight`, the same
  guard-and-answer player): all four broken in 107 s (129 before), time ringing 12% (18), telling+lunging 37% (29).
- **The dark knight** ("horrible make his move-set better and more fluid"): `axisLock` 0.85 (`velGaitAnim`): this
  frame's step keeps its part along the axis the clip is stepping and 15% of the rest — the fight moved him on a slant and
  the slant went under his feet. `regroup` 0.2 (0.45), `regroupT` 0.6–1.1 (0.9–1.7): his side-steps after a string were
  most of his skate (`dkWhy`: by clip, sStr1/sStr2 75–84%, sWalkB 100%). Measured (`dkMove`, 25 s a mode): swings 42
  (35), every foot 0.92 m/s (1.02), the walk's planted foot 1.23–1.40 m/s (1.62); still mode landed 7/8. STILL OPEN: his
  side-steps and back-step skate on their own (sWalkB 2–2.6 m/s at 100%) — the clips, or the turn while he faces you.

## 2026-11-14 (later) — no trail left hanging; the dark knight harder
The owner (a screenshot of a white blade-sheet over the dead in the street): "the dark knights sword whisps stay forever
sometimes fix this now. make him better and more aggressive too."
- **THE TRAIL OUTLIVED ITS OWNER.** A swing trail (`makeSwingTrail`) fades only while its owner's tick calls it
  (`knSwordTrail`, `farmTrailTick`, the gargoyles') — and the knight killed mid-swing, or any unit no longer ticked (dead,
  culled, put away), left its last sheet up at full strength for good. Every trail is now in `SWING_TRAILS` (declared at
  the top of main.js: frames run before the module is read) and `swingTrailSweep` (every frame, from `updateSkrimMood`)
  fades any visible trail whose geometry nobody wrote this frame (its additive colours scaled down) and hides it within
  0.6 s. Probe `dkTrailLeft`: caught mid-swing with the trail up, then not ticked — gone 33 frames later.
- **Harder**: `aggr` 3.2 (2.4: the wait between swings is divided by it), `press` 0.96, `chainMax` 4, `speedK` 1.0,
  `opening` 0.4 s after a string (0.7), `gapRate` 0.7 a second (0.35), fidgets rarer, `regroup` 0.1 / 0.5–0.9 s.
  Measured (`dkMove`, 25 s a mode): 49 swings (42 the last round, 35 before that); landed still 8/9, strafing 5/8,
  backing off 7/8, wandering 5/8, side-stepping on cue 5/8.
- **LOUDER FIGHT SONGS, QUIETER SURF** (2026-11-15, the owner: "the music i added at the farmers fight and throne room
  should be louder. the wave audio should be lower in the farmer fight"). `LOOP_SONGS.marauder.level` and
  `.farmers.level` 0.3 → 0.6 (+6 dB; `max` 1.0 never binds at the default 50 % × 25 %). The surf: `beachBedK` multiplies
  by `FORT_SURF` (0.35, −9 dB) while `inFort && !farmFight.done` — the fort is not `indoors()`, so the beach's bed was at
  full there; `updateBeachBed`'s 0.45 s glide takes it down and back. After the fight the yard has the full surf again.

## The garrison replaces the farmers (2026-11-16, "replace all the farmers with these make animations and fighing better")
tt-3D's Fab "Low Poly Medieval Europe Starter Pack" (Standard License, marked AI-generated). **The .blend is not what the
listing names**: `Knight`, `Knight_axe`, `assasin` (hooded), `demonking` (an old man), `Knight_Woman` — 770-950 tris on
one 256 px map each (the old farmers were ~7,500 tris with 1024 px maps and normals), one 34-bone rig with a thumb and
ONE finger chain a hand. `tools/garrison_pack.py` (Blender) writes `assets/farmer-{knight,axeknight,hood,elder,woman}.glb`
(~270 KB each, JPEG maps): transforms applied, bones renamed `mixamorig<Name>_<file>` so `FJ` is just
`'mixamorig' + n + '_' + f` (no `FARM_SFX` table any more), unweighted Index1/Ring1/Pinky1 beside Middle1 (the tool seat
reads the knuckle line off them) and HeadTop_End; the old farmers' axe/rake/hammer lifted into every file (they were
CENTIMETRES with no scale node — scaled 0.01; maps to 256, metalness off). No Spine1: the retarget carries world turns,
`farmRag` just leaves it out. `farmGrit` reads `position * 100` (it was written in the old files' centimetres).
`FARM_PARTS` is empty. `tools/farmpose.js` still has the OLD suffix table — stale.
- **Palm** (`tools/garrison.js&m=palm`): right (0.9, 0, -0.42), left (-0.9, 0, -0.42) in the hand frames — not mirror
  images, so `installLife` takes `kind.palmLeft` (new) for the left hand. With [0,0,1] the mitten curled sideways.
- **THE STRIDE WAS SHORT, FOR EVERY FARMER, OLD AND NEW.** `measureGaits` sums the LOWER toe's travel over the whole cycle;
  that counts the swing foot skimming past and a run's flight, and came out 15-20 % under the speed the foot moves at while
  it is planted on a walk or side-step, 40-60 % under on a run (`m=contact`: mHWalk 1.06 vs 1.26, mHRun 2.22 vs 3.11,
  mRunB 2.11 vs 3.37). `kind.gaitContact` (new, opt-in, farmers only): the median speed of a toe within 1.5 cm of its own
  lowest. Plus the dark knight's `axisLock` 0.8 and `gaitBands`. Planted-foot slip on the walks 1.30-1.84 (old farmers,
  HEAD) → 0.83-1.0 m/s; the metric's floor is high (the toe rolls), so read it old against new, not against zero.
- **AND THE PACE IS KEPT** (`kind.runMax` 2.75, new, in `velGaitAnim`'s `capFor`): the short stride had been capping their
  run at 2.6-2.7 m/s; with the true one they ran 3.5-3.9 — a different fight. And the run's rate is taken off the CAPPED
  speed when `runMax` binds (off the asked-for one the feet ran ahead: 1.05x on a body at 0.88x).
- Fight, standing still a minute (`m=fight`): 10-13 hurts (the old 9-14), every one while somebody swings; the tool head
  passes 0.24-0.44 m off your axis (the old went through you, 0.02-0.22; `hitFront` judges 0.30 in front, so the new
  arrive in the picture); hand pops 4-12 a minute against the old 24. Hands, keyed clips (roars, bursts), death pieces:
  stills in `m=hands`, `m=keyed&file=`, `m=kill`. `sh tools/musictest.sh <out> farmers,end` passes.
- Probe traps: `u.g.visible` is false for a man still in his house — set it before a solo still; a man killed by
  `hurtMutant` in a probe can be against a wall (the camera ends inside it).

## The garrison, round 2 (2026-11-16, "the textures … is see through and looks nothing like them in the picture … give them all new weapons … they face the wrong ways and dont reach the player ever")
- **SEE-THROUGH: every body material had its map's ALPHA wired into the shader** (the maps are 1.0 everywhere), so the
  exporter wrote `alphaMode: BLEND` and three drew each man as glass. `tools/garrison_pack.py` cuts the link; the GLBs are
  OPAQUE with JPEG maps (105-126 KB each, the old tools no longer in them). **Read a GLB's `alphaMode` after any pack.**
- **"Nothing like the picture"**: the farmers' look was washing the pack. Gone: the per-man blue-grey `tint` (null in the
  roster's kind), the `mm.color` lerp, the 50 % grey wash in `farmGrit`; mottling 0.70-1.2 → 0.90-1.04, mud 0.82 → 0.45,
  soot 0.6 → 0.25 (cache key `farmGrit5`). Blood kept.
- **WEAPONS ARE BUILT IN CODE** (`farmWeapon`, `FARM_TOOLS`): an arming sword (new key `sword`, the axe's strokes —
  `FARM_MOVES.sword = FARM_MOVES.axe`), a bearded war axe (`axe`), a flanged mace (`hammer`), a 2.1 m spear (`rake`) —
  each along +Y from the butt, edge on +X, one vertex-coloured material, no metalness. Brawlers and maniacs carry swords
  (every man armed). `farmMeasureTool` is unused now.
- **THE EDGE**: `farmToolRoll` turns the weapon about its handle so the edge faces your eye through the draw, and once
  the head is travelling fast (> 1.6 m/s, from 0.16 s before the contact) turns it into that travel (rate 30 during a
  blow). Measured in a natural fight (`m=fight`): edge-leads 0.50-0.82 (1 = edge square to the travel); traced, 0.8-1.0
  in the fast part — the draw-to-strike reversal is the dip no wrist can follow.
- **THE REACH** (`farmReachSet`, run once per man with his roll measure): the raw contact pose is no guide — in play the
  arm's aim swings the chain about the shoulder at your face, so off the raw head a sword came to 0.07 of your eye and a
  mace 0.6 off. The tip can come to |your eye − his shoulder| − |shoulder → tip|; each swing's stop solves that for
  `FARM_REACH_GAP` 0.25 (`FARM_REACH_GAP_CLIP.mCutC` 0.42: the wide slash comes in flatter), kicks off the toe + 0.30,
  never under 0.95; reach = stop + 0.73, then `maxReach`/`ring` re-derived. Measured one weapon at a time
  (`m=duel&tools=…`): sword 16/18 land, head 0.31-0.46 from your eye; axe 14/16, 0.28-0.37; spear 15/16, 0.15-0.23; mace
  10/16, 0.34 on the cut. Natural fight: 18 hurts in 90 s (12 a minute; the farmers were 10-13 — the pace kept).
- **Probe trap**: a duel needs `me.st.foe = null` every frame and the dark knight sunk (`y -= 500`): with him only hidden,
  the chosen man fought him for the whole run and threw nothing at you ("0 blows in 140 s").

## The garrison's weapons, round 3 (2026-11-16: "they arent even holding or swinging them right … the weapons blades face the wrong way … have them in their hands actually")
Probes in `tools/garrison.js`: `m=inhand` (the DRAWN hand — the body's vertices owned by the right hand's bones, skinned —
against the handle's line, sampled on men OUT in the street through a fight), `m=seat` (the seat at the idle and the roll
over each stroke), `m=duel&tools=…` (edge-first signed and "either edge", and "after its first" throw of each stroke),
`m=film`, `m=fingers`.
- **TRAPS IN MEASURING A HAND**: (1) r160's `Mesh.getVertexPosition` already SKINS a SkinnedMesh — calling
  `applyBoneTransform` after it skins twice (a "hand" half a metre wide); (2) a man still in his house is not animated —
  no mixer, no life layer, his fingers never close — so a hand measured there is the bind hand. Measure men who are out.
- **THE TWIRL**: the roll that turned the weapon about its handle every frame to follow the head (and before that to face
  your eye) chased a travel that flips as the stroke reverses: one spear wound ten full turns in a fight, a mace head half
  a turn in one stroke. `farmToolRoll` now turns the wrist ONCE a swing: an angle fixed at the swing's start, eased in
  over the draw, held through the blow, out in the recovery — learned per man and per stroke from the head's travel into
  the contact in PLAY (in the seated frame, so it cannot chase itself; the aim changes the stroke from the clip's). Sword
  and the axe turn at most a quarter turn (axial mean); mace and spear never turn. `farmReachSet` bakes the use-weighted
  axial mean of every stroke's clip travel into the seat as a start.
- **THE AXE IS DOUBLE-BITTED** (`farmWeapon('axe')`): with one bit his forehand and back-hand cuts came in bit-behind
  (0.04-0.05) and only a half-turn flip in the fist could fix them. Now either bit leads.
- **THE FIST CLOSES ON THE HANDLE** (`farmCurlToHandle`): the curl axis came from `kind.palm`, a guess off the thumb;
  now each right-hand finger joint turns about the axis that carries the bone toward the handle's line. And on a mitten
  rig (`kind.mitten`) `farmSeatTool` seats the handle in the curl of the one real chain (Middle2-4), not at the
  placeholder Index1/Ring1/Pinky1 knuckles.
- Measured after: handle 3-4 cm from the drawn hand's middle, fingertips closed to 2-4 cm off it, swinging or not; edge
  (either) first 0.63-0.85 sword, 0.65-0.78 axe, mace 0.64-0.85; natural fight 21 hurts in 90 s (12-18 before).
  **Still open**: the mace's overhead chop comes down low and short, 1 of 6 landing (0.6-0.8 off your eye).
- **TRAP PAID (and caught by the probe, not the owner)**: a module-level `const _ftQ` already existed (line ~16040) and
  the new one was a SyntaxError that stopped main.js loading at all. Grep any `_xx` scratch name before declaring it.

## The farmers' chop; the dark knight's new body (2026-11-16)
- **The chop** (`hmChop`, `axChop`, clip `mChop`): on the garrison's rig the capture's overhead still has the head above
  his own head at 0.744 (`garrison.js&m=chopclip`: z −0.02, level with his face) and only brings it out over the next
  tenth; the mace's landed 1 in 6, 0.6-0.8 off your eye. Contact at 0.84 now, and `FARM_STOP_MIN_CLIP.mChop` 0.80 (the
  overhead comes down in front of your face from over his): mace 6 of 7 land at 0.35 m, axe and sword 2 of 2.
- **THE DARK KNIGHT IS DJMAESEN'S PALADIN** (CC-BY-4.0) — `tools/paladin_pack.py` → `assets/paladin-knight.glb` (1.5 MB):
  his 65-bone FBX rig renamed onto the MF names (`b_MF_*`) so `DK_JOINTS`/`DK_RAG`/`dkSeat`/`gaitToes` all find their
  bones; **the file's scene pose is NOT its rest** (arms crossed holding the sword; the skin is bound in an A-pose) — the
  pose is cleared before anything, or the crossed arms become the rest and every retarget is wrong; fists curled and
  applied as the rest (nothing the game plays turns a finger); the bastard sword measured off its own vertices (guard =
  widest band, grip between it and the pommel, edge = the blade's wide axis), its blade drawn out 1.26x past the guard,
  seated in the right fist and skinned to a new `b_MF_Weapon_R`; maps 1024/512 JPEG, metalness cut; a 0.01 root node
  (so `u.model.scale` reads 136.7 and `knBlade` 0.015 — model units, which is all `knBlade` is used in: culling).
- **His Infinity Blade strings (`dkS*`, clips `dkC*` in the old file) could not come**: out of `use`, `slice` emptied; the
  pack's share up, `dkLunge` back in, `sBlockI` out of his idles (a crouch behind a shield he does not carry).
- **What made him miss, measured** (`tools/dkpick.js` — 40 s, you still at 3 m, every blow's start, stand-off and
  contact distance; `tools/dkwalk.js` — one forced blow frame by frame; `tools/dkblade.js` — blade direction in the fist
  per pose, both bodies; `tools/dkstudio.js` — him alone in his clips):
  1. The blade in the fist already matched the old knight's direction pose by pose; it was SHORTER — 1.64 m hand to
     tip against 2.0 — and every stand-off and step of his fight was tuned round the long one (`rmStop` is measured off
     the blade, so it adapted, but the steps that had to carry him in did not). The blade is drawn out to 2.05.
  2. **The first blow a creature throws is the first key in `use`, undrawn** — and a blow dropped as out of reach never
     counts as thrown. With the short cut first, from 4.6 m he threw it, dropped it, and threw it again, for good (two
     loads in three). `warpPick` kinds draw their first blow too.
  3. A step asked to STRETCH delivers two thirds of the plan at best (from 4.3 m his turn arrived at 3.0 against 2.85).
     `rmFrom`'s far edge is now the stand-off + the step × 0.6 (× 0.8 a hold) + 0.15 — shrunk, never stretched; a blow
     more than 0.15 outside its `rmFrom` is not drawn at all; `A.reach` = `rmFrom[1]` + 0.05, so where nothing lands he
     walks in. Standing still, three loads: 13/15, 12/15, 13/14 (the old knight 9/12).
- `dkMove` after (two runs): still 60-100 %, strafe 89-90, drift 78-88, dodge 57-90; **back 0 %** (the old knight 57 %:
  his long strings carried him 2-3 m onto a man backing off; the pack has nothing that does — open). Feet as before.


## The farmers' voices (2026-11-16, the owner's recordings)

The owner: "MAKE THESE THE FARMERS SWING SOUNDS AND RANDOMIZE THEM THEY DONT NEED TO HAPPEN EVERY SWING … THE ONE LABELED
HITS IS WHEN THEY GET HIT … THE RARE BACKROUND SHOUTS CAN HAPPEN FROM ANY GUY BUT ARE RARE TO HEAR SAME WITH THE RARE DEATH
SOUNDS. BLEND ALL THESE WELL". Four bounces (FARMER SWINGS / HITS / RARE BACKROUND SHOUTS / RARE DEATH SOUNDS .mp3),
every take a voice 0.15-0.8 s long, quiet (-18 to -24 dBFS RMS).
- `tools/farmer_voice_pack.py "<Bounced Files>"` cuts each take at its own silences (-42 dB, 0.18 s), keeps 40 ms before
  and 150 ms after (never into a neighbour), levels each to -18 dBFS RMS under a -1.5 dBFS peak — the same level as the
  Dealer's grunts — and writes mono AAC 96k: 10 swing, 14 hit, 9 shout, 5 die, 452 KB in all.
- `farmVox(role, V, {x, z, dist, muffle, p})` plays them; `FARM_VOX` holds the odds and gaps. ONE MOUTH a man
  (`V.mouth`): a higher `pri` (die 3 > hurt 2 > swing/shout 1) cuts what he was saying with a short fade, a lower one is
  dropped; at most `FARM_VOX_CAP` = 3 farmer voices at once. Each man's takes are pitched by his `V.pitch`
  ((pitch/124)^0.25, clamped 0.93-1.07). Position from `V.unit` (set where the twenty are made), else `sfxPos`, else `dist`.
- Wired: the swing grunt at the strike (`was < A.wind && t >= A.wind`, beside `sfxMutSwing`); hurt in `sfxMutHit`; and
  `mutVox` hands a `V.farm` voice to `farmVoxRole` — die → farmDie, roar → a shout at 0.35, laugh → a shout at 0.12, tell
  and hunger silent. So the synthesised "man" throat is OFF for the farmers (it did not sit beside real voices). Shouts
  share one gap, 8-18 s re-rolled after each (the first may come 6 s in). `farmCrowdTick`: behind a shut door, a muffled
  shout (lowpass 620) at 0.4 per tick where it used to be a synth cry every 2-5 s; with every door empty, a man out
  more than 5 m away at 0.45 every 3-7 s.
- `farm: false` for the woman in mail (`kw` — these are a man's takes; she keeps the synth) and Elvédor, who borrows
  `FARM_BASE.voice`.
- Measured, `tools/farmvox.js&n=5400` (90 s standing in the street, a blow on a man every 2.5 s; the headless audio clock
  is driven by the frames because the context is suspended): grunts on 22 of 69 blows (32 %), cries on 26 of 36 hits,
  death cries on 4 of 7 kills (die at 0.33 then; set to 0.30 after), 5 shouts 13-24 s apart, never more than 3 voices.
  `musictest farmers` PASS.


## The gargoyles' voices and the "drop" (2026-11-16/17, the owner's recordings)

The owner: "DO THE SAME FOR THE GARGOYLES. ADD THAT HUCKLE THAT SAY "DROP" BEHIND MYLES SOUND TO WHEN THE GARGOYLE LANDS
BEHIND MYLES."
- `tools/farmer_voice_pack.py "<Bounced Files>" "GARGOYLE ATTACK SOUNDS=garg-attack" "GARGOYLE DEATH SOUNDS=garg-die"
  "GARGOYLE DROP BEHIND MYLES SOUND=garg-drop"` → 8 attacks (0.75-2.3 s), 9 deaths (0.6-2.05 s), 1 drop; 436 KB. The
  death bounce opens on its first take with no silence before it, and the packer only knew sound as "after a silence's
  end" — it now also keeps a take from 0 to the first silence. Two takes stopped at the -1.5 dBFS peak ceiling short of
  -18 RMS: garg-attack6 (-24.8) and the drop (-24.1), which `playSampleAt` lifts with gain 1.8.
- `GARG_VOX` through `farmVox`, each gargoyle its own voice and mouth (`gargVoice(u)` → `u.gVox`; the four share ONE
  kind, so `kind.voice` would have been one mouth for all four). Every `sfxScpScream` a gargoyle made is gone:
  `attack` at its tell (dive, rake and bite; the rake keeps its wing hiss too) at 0.55, own gap 2.5 s, any-two gap 1 s;
  `cry` (the same bank, pri 2) as it cracks off the wall (still under `GARG.voiceT`), when a blow of its lands on you,
  and its wings breaking (p 1); `die` in `gargDied`, every death, not on a restore. Hits ON a gargoyle stay the stone
  `sfxGargSmack` (no recording for them).
- The "drop": `gargSceneStep`'s fall, the frame it lands behind him (`S.phase` → 'crouch'), beside the slam and knock.
- Measured, `tools/gargvox.js` (the door clicked through as `gargDoor` does, then the fight from the door, healed, a
  9-damage blow every 3 s from 20 s): the drop at 7.90 s and the landing seen 7.92 (the next frame); at 0.65/0.6 s the
  attack bank spoke 28 times in 51 s (every 1.8 s, and its takes run to 2 s) — at 0.55/1.0 18 times, gaps 1.3-3.5 s;
  4 deaths, 4 death cries. `musictest mino` PASS.

- **ONLY THE RARE ONES ARE RARE** (2026-11-17, the owner: "MAKE SURE ONLY RARE DIALOG IS RARE I NEED THE NORMAL ONES A
  LITTLE LOUDER AND WAY MORE FREQUENT"). The swing grunts and hit cries (farmers 0.42/0.75 → 0.9/1, orc 0.5/0.7 → 0.9/1)
  and the gargoyles' attack/cry (0.55/0.85 → 0.9/1) went up to nearly always, gain ×1.3 (+2.3 dB), own gaps 0.25-1 s,
  `FARM_VOX_CAP` 3 → 4. The shouts and the farmers' death cries are untouched. Recounted: farmers' grunts 53/66 blows
  (was 22/69), cries 33/36; shouts 5 in 90 s, deaths 1/6; the orc 7/7 swings, 17/24 hits (the rest blocked); the
  gargoyles' attack bank 40 times in 51 s (was 18). `musictest farmers` and `mino` PASS.

- **"I CANT HEAR THE FARMERS HIT SOUNDS"** (2026-11-17). They were playing (counted) but MEASURED AT THE SPEAKERS
  (`sh tools/farmhitlvl.sh`: the silent frame, the first castle with the fight on, a farmer at 1.6 m, the blade's
  `katHit` + `hurtMutant`, heard with and without the cry): at gain 1.2 the cry reached 0.05-0.06, the street's own
  level before any blow (0.05: the fight's music, the other men), under the blade's impact (~0.075) — buried. Two
  things: `FARM_VOX.hurt.gain` 1.2 → 3.6 (measured 0.10-0.11 alone, twice the street), and the voice cap
  (`FARM_VOX_CAP`) now only drops pri-1 voices (grunts, shouts) — with nine grunts in ten, four men talking at once
  dropped the cry of the man you hit. The swing grunt worked out the same way (0.8 peak × 1.05/(1+1.6/6) × the bus
  0.15·0.8·0.5 ≈ 0.04): 1.05 → 2.0. The bus is linear (no compressor between `sfxBusGain` and `masterGain`), so a
  voice's level at the speakers is take peak × gain/(1+d/ref) × sfxVolume × 0.8 × volume. `musictest farmers` PASS.


## 2026-11-17 — gargoyles back whole on a load, their breaks louder; the paladin bigger; the farmers' weapons canted; voices
- **ONLY ONE GARGOYLE ON A CHECKPOINT** ("ONLY ONE GARGOYLE SPAWNED WHEN LOADING THE CHECKPOINT"): gargoyles carry save
  keys (`gargoyle@x,z`), and a save written with three of them dead listed them in `deadUnits` while `garg` stayed 0 —
  the load stood the fight up with the one. A gargoyle's key is now saved only once all four are dead (`GARG.phase` 2),
  and a load ignores gargoyle keys from a save whose `garg` < 2 (the owner's existing save mends itself). Probe
  `tools/gargmid.js` (three killed, checkpoint, reloaded as a death) and `&old=1` (the save rewritten the old way): 4
  alive on their walls both.
- **BREAKS TURNED UP** (`gargShatter`): pieces thrown ~40 % harder and spun ~45 % faster, dust ×2.2 (+1.2 where it
  broke in the air), `gargChips` (50-70 stone shards through the gibs, landing on `gargFloor`), shake 0.55 out to 18 m
  (was 0.32 to 12), hitstop 0.05 within 7 m. `tools/gargbreak.js`: +105 objects on the break; break frame 30 ms, mean 6.4.
- **THE PALADIN, BIGGER AND MEANER** — numbers in his kind's comment. The trap: `speedK`/`turnMax` up put him at 4.5-5 m
  throwing air (his steps are measured at his pace), and a bigger body moved every blow's ground (`rmFrom`) out past 3.2 m
  so that closer than that NOTHING qualified and the old fallback ("the longest") threw `dkLeap` from 1.3 m, fifteen
  times running. `warpPick` kinds now fall back to the blow whose ground is nearest and never a charge inside its
  `minDist`. `tools/dkpick.js` in threes: run-to-run spread is large (one run of a bad setting can look fine) — always
  three.
- **THE FARMERS' WEAPONS, CANTED** (`FARM_CANT`, `farmArm`): filmed (`garrison.js&m=film&tool=…`, frames 48-54 of a cut),
  every cutting weapon stood straight up out of the fist through the blow — the handle square across the knuckles is
  the fist's line, but a man cutting breaks his wrist so the weapon carries on along the arm at the blow, point forward
  at rest. The handle is turned 45° (sword) / 35° (axe, mace) from the knuckles' line onto the forearm's. Refilmed: the
  sword reaches forward along the arm through the cut. Duels after: sword 9/14 landed, axe 11/14; natural fight 19 hurts
  in 90 s (21 before) — the pace kept. The mace duel printed nothing (unchecked).
- **VOICES**: `PAL_VOX` (the paladin: grunt 0.85 of his blows — counted 14/23, every hit, phrases on his own clock every
  14-30 s at 0.6 — 2 in 60 s, death every time in `finishMutant`, gap 3 so `sfxMutDie` cannot double it; `tools/palvox.js`)
  and `MYLES_VOX` (one bank for his blows and hurts; a talk take on every line of his with words in `showDialogNode` —
  counted 5 for 5 through `minoKneel`; his death in `minoLetGo` in place of the borrowed last breath, his breathing loop
  stopped; `tools/mylesvox.js`). `farmVox`'s shout gap is now the farmers' only (`R.bank === 'farmShout'`).

- **The two knights at the throne room's door** (`knMan`, `knIron`) speak in the farmers' recordings "for now" (the
  owner, 2026-11-17): `voice.farm` (pitch 128 and 104), `u.kind.voice.unit` set in `placeSwordKnights`. Their synthesised
  tell and laugh go quiet with it, their roar becomes a rare farmer shout (`farmVoxRole`). Not counted separately — the
  same path as the farmers'.

- **Round the houses, not into them** (2026-11-17, "MAKE THEM GET STUCK ON THESE BUILDINGS LESS", a screenshot of the
  street). `tools/farmstuck.js&at=0..5` (you standing at six spots, 90 s each; "stuck" = out, wanting you, not busy,
  under 0.25 m a second — it also counts men holding their turn, so read the wall counts beside it). From the middle and
  the tower the wall rule turned nothing back; from north of the houses (`at=5`) it sent 308 moves back and one spot held
  a man 15 s. (1) `fortKeepOut` after its two axis slides now tries the stride turned 30°/57°/80° (his last good side
  first, kept), then 110°/140° on it — 308 sent back → 0; but alone it walked a man up and down a dead end (44 s on one
  spot). (2) `farmUnstick` (in `farmUnitPre`): a man wanting you whose steps were turned or refused 8+ times while he
  made under 0.35 m in 1.2 s walks to the nearest point of `FARM_SPINE` he can see (3 s at most), then fights on. After:
  that spot 12-13 s (the rest of it is men holding their turn next to you), nothing sent back.

## 2026-11-17 — after the second gargoyle, four of the town's men through the door
The owner: "after killing 2 gargoyles you hear a rare phrase from the farmers coming from the door you just came through
and its 4 farmers coming to attack you and myles you shouldnt hear the phrase until they are spawned in coming at you".
`gargRaidStart` from `gargDied` when the second is down in a LIVE fight (`GARG.phase === 1`, never on a restore): roster
0, 3, 1, 7 (axe, sword, rake, axe) as `gargRaid0-3` (`c13Body`, awake), put 1.8-3.2 m inside `C13_DOOR` (the east
tower door you came in by), two on you and two on Myles while he is with you (`MINO.ally`, visible). `minoFoes` lists
them. `updateGargRaid` plays ONE `FARM_VOX.shout` from the doorway on the first frame one of them has his model in and is
visible — `voiced` is only set when `farmVox` actually started it (retried up to 4 s). Leaving the court mid-fight
(`GARG.phase` back to 0) clears them (`gargRaidClear`: retired AND spliced out of `mutants`, which a save otherwise writes
as dead); their keys are kept dead only from a save after the fight (like the gargoyles'). Kill total + 4.
Harness: `tools/minotaur.js` `__ggBoot`; with Myles joined the gargoyles refused `hurtMutant`/`killMutant` from the
harness, so `__bw.gargRaidStart()` was called directly. Measured: four in, the shout voiced, foes you/Myles/…/Myles,
Myles' foe one of them; he killed three in ~6 s (his blows on a farmer are `dkFling`, as in the fort).

## The castles' props (2026-11-17)
"Put these props in the castle only where they actually make sense … all breakable with amazing physics … bodies thrown into
them or the player jumping through them will break them … don't let characters get stuck on them … not too much in the way."
The `CASTLE PROPS` section (`CP`, `CP_KINDS`, `CP_SITE_DEFS`, `CP_SCENES`, `cpBuildSite`/`cpBuildSteps`, `cpBreak`,
`cpFracture`, `cpStep`, `cpTick`, `cpUnitCrush`, `cpPushPlayer`, `cpRagHits`).
- **The kit.** PickledCactusAlan's "Southern Gothic Scene Props" and vmatthew's "Medieval Market Asset Pack" (CC-BY-4.0):
  `arch -x86_64 /usr/bin/python3 tools/gltfpack.py <sg>/scene.gltf assets/castle-props-a.glb --tex 1024 --normal-tex 512
  --drop-mr --nodes '^(SM_Barrell|SM_Barrell4|SM_Crate|SM_Crate1|SM_Crate2|SM_Crate_Roped|SM_Sandbag|SM_Sandbag1|SM_Sandbag2|
  SM_Bucket|SM_Stool|SM_Table|SM_Cart|SM_Cart_Broken|SM_Wheel_Solo)$' --decimate-each 99999 --decimate-for 'SM_Cart=1800'
  --decimate-for 'SM_Crate(1)?_M|SM_Crate_Roped=1200' --decimate-for 'SM_Barrell=1700' --decimate-for 'SM_Bucket=1100'
  --keep-uv` (2.7 MB) and the market pack the same way at `--tex 512 --normal-tex 256 --drop-mr`, its props by name
  (`Handcart=1500`, `Wheel=1000`, `Barrel1=1600`) → castle-props-b.glb (2.5 MB). Left in the download: the modern and
  rocking chairs, fence, decking, shutters, the cross, the shackles, and the market STALL (the owner had XIII's taken out).
  Scales are all over the place between the two packs (the market's are ~2x): every kind is sized to a real height or
  length in `CP_KINDS` (`propSheet` renders them all with their sizes).
- **The vertex clustering turns triangles over** with their normals unchanged; drawn both sides, a keg seen from outside
  was lit from inside — black. `cpWindByNormals` winds every triangle to its normals at bake time.
- **The courts' stone is lit by its own emissive map** (XIII's warmed ~0.23/0.20/0.18 of its map inside), so props lit only
  by lamps stood black against bright stone: their maps are their emissive too (gothic atlas 0x5c4a35, market 0x433628).
- **Placement** (`cpScanSite`, a sliced job): a spot every half metre, on the court you walk (`siteOnMain`), the wall at knee
  height 0.35–0.95 m off, the open street in front of it under the sky, the wall flat for 1.15 m either side, nothing to
  avoid (per castle `avoid`: XIII's `C13_PATH`/`c13FeatNear`/`c13Overlaps`; the first castle's gate (8 m), back door,
  farmers' door middles (2.8 m), braziers, and every door in the farmers' doors' own materials (`cpFortDoorMats`: what most
  of a lifted leaf is, acmat_16/14 — NOT XIII's numbering, which in the first castle hits 2,733 cells); the throne room's
  door end off the runner and the tables). Scenes (`CP_SCENES`) laid in the wall's frame, every prop tested (`cpFits`), then
  singles in what is left. **The first castle's walk calls its arcades and house rooms open too** — from above, half the first
  scenes stood under a roof (`cpTop` renders it): there (`sky: true`) everything stands under the open sky, against a wall in
  reach or at the street's edge where the eaves begin. Result: fort 10 scenes / 33 props, XIII 6 / ~29, throne 4 / 12
  (`cpMap` draws a castle's court, avoid zones, doors and props from above).
- **Breaking.** One `physProps` entry per prop (an invisible proxy box at its middle in the world, `bwGhost`) with
  `onImpact` → `cpBreak` above a material's threshold (`CP_MAT`): the blade (`glassStrike`), `ragSmash`, thrown things, the
  loose stomp (now in both castles). A body in flight is also asked against each prop's own footprint and height
  (`cpRagHits`: `ragSmash`'s sphere round the middle missed a body sliding into a barrel's foot). Creatures smash through
  (`cpUnitCrush` at the top of `fortClampUnit`/`c13ClampUnit`/`thrClampUnit`): a prop is never a wall to them, so nothing is
  ever stuck. You are held off (`cpPushPlayer`, discs for round things, boxes for the rest). Fractures (`cpFracture`, two
  variants a kind, cut once): staves round the axis in two tiers for barrels/buckets, farthest-point seeds for boards,
  shards, a sack's tear, a melon's split. Stacked props drop as one body (`cpDrop`) and break where they land hard;
  produce crates spill their lumps as bodies (`cpLoose`); a sack leaves a grain heap.
- **Pieces** (`cpStep`): a box each, eight corners against the floor, impulse + Coulomb friction at every corner going in
  (scalar inertia 2(hx²+hy²+hz²)/9), the castle's walls pushed out of and bounced off, kicked on by your feet, asleep when
  still, faded after 40 s asleep or when over 150. Draws: intact props are instanced per kind/part per castle — +13–15 draws.
- Probes: `castleProps&site=…`, `castleBreakClose`, `cpInteract` (walk into: held at 0.56 m; jump into: breaks; a farmer
  walked through: breaks; the mace: breaks; a body thrown into a cart: breaks), `cpMap`, `cpTop`, `propSheet`, `cpMatDbg`.

## 2026-11-18 — props only where you fight; weapons carried, not swung by the run
- **Props** ("the breakables in the castle dont have to be inside where the farmers come from only where you fight"):
  `cpMap` showed eight of the fort's in the arcades and house doorways (the walk calls them open). `CP_SITE_DEFS.fort` now
  has `fightOnly`: in `cpFits` the prop's middle must be under open sky, 80 % of the walkable floor round it at 1 and 2 m
  too (a wall behind it is not walkable, so wall-backed street props stay), and each PROP is asked `avoid` (doors were only
  asked of the scene's spot); the farmers' door clearance 2.8 → 4.5 m. "Any roof within 1.4 m" refused all of them: the
  eaves run a strip along every wall. Fort 34 → 20, all on the street. XIII's were all in its open court already.
- **The carry** (`farmCarry`, `farmCarryAll`, `FARM_CARRY`; "they run with their weapons facing all weird directions").
  Between blows the weapon sat at its seat in the fist and went wherever the run's arm-pump put the hand. Measured
  (`farmCarryCheck`, 600 frames of the fort fight, dev mode): axes and maces pointed DOWN 86-94 % of frames and backward
  23 %, the spear down 81 %, the direction wandering ~1°/frame. Now, outside a swing (`st.atk < 0`, not stunned/down/
  recoiling/ragdolled) the weapon eases (5/s in, 16/s out) about the point in his fist to a carry: sword up and forward
  (f .55 u .80), axe and mace upright before the shoulder (f .28 u .93), spear levelled at his foe (f .93 u .30), edge to
  the front. After: never backward or down, 0.1-0.4°/frame. The swings start from the seat, so blows and reach are as
  they were. Runs AFTER `updateMutant` (the mixers), or it lags the arm by a frame.
- **"Forward" is not the root's yaw**: in the strafe clips the hips' +Z stands square to it (`farmFacing`), and a spear
  carried along the root went across his chest. Toward his foe (`mutFoePos`) while awake, else his chest's (Spine2) +Z.
- Also for the four through XIII's door (`gargRaid.units`). `farmCarryState` lists every man out: weapon drawn, carry k.

## 2026-11-18 — the paladin's rage hid him from his own code; his blows from too far; the leap closer; Myles stays on him
- **THE RAGE COPY BROKE EVERY `kind === MUT_KINDS.darkKnight`.** The second wind (`u.kind.rage`, at `rageAt` 0.4 for him)
  replaces `u.kind` with a copy, so from 40 % on: `updateDarkKnight` returned on its first line (his travel, swing tracking,
  foes, phrases — all off), `minoFoes` dropped him (Myles stood idle with the paladin swinging at him: `minoPaladin`, foe
  cleared by `minoPickFoe` at hp 38-42), `dkFling` stopped, and his DEATH CRY could never play (he dies below 40 %). The copy
  now carries `base` (the kind it was) and `kindIs(k, K)` matches either; all 7 dark-knight checks and the one `knIron` use
  it. Raged duel (`dkFightRage` / `dkFightRageOld`): 15/28 landed → 21/24.
- **Myles fights a man who is on him wherever you are**: `minoPickFoe`'s "within 16 m of you" no longer drops a foe whose
  `st.foe` is Myles. After both fixes `minoPaladin`: Myles on the paladin the whole 30 s, 90 → 15 (his 16 % floor: the kill is
  yours).
- **No blow from out of range** (`dkFight`: every blow thrown from 3.7-4.1 m — he counts as `near` inside his LONGEST reach,
  the leap's 6 m — and the warp kind's "nothing fits" fallback handed over the cut/sweep/rise/spin, 0 of 9 landing). When the
  nearest blow's ground is > 0.6 m nearer than he is, he does not swing: `closeIn` 0.5 s (which now un-nears a `warpPick`
  kind as it did a planted one) and draws again. Standing duels after: 13/25, 21/26, 18/25 (17/28 before). The sweep is still
  the weak one (2 of 13 over four runs) — not looked at yet.
- **The leap lands ON you**: its stand-off is the blade tip's reach + 0.2 = 3.22 m (it grazed a man standing still).
  `dkStopSweepLeap`: lands at every stand-off 1.5-3.3. Capped at 2.4: 5/5, dead centre of the picture (`dkSwingsLeap` 12/12
  at 3.22 before, 0.17-0.49 m from the eye). A duel that backs the camera off during the wind-up read 0/14 for EVERY blow —
  a moving camera reads as a dodge; not a measure of anything, removed.
- **The cart's spare wheel** (`CP_SCENES.cart`, `lean`) is not set in the first castle (`fightOnly`): on the open street's
  edge there was no stone to lean on and it stood in the air.

## The paladin goes over (2026-11-19, the owner: "make the paladin fall like the church knight if hit with enough heavies like him")
- `MUT_KINDS.darkKnight`: `knockClip: 'knock'`, `knockAfter: 5`, `knockLapse: 7`, `knock: NTAR_KNOCK` — the church knight's
  rule (heavies that LAND, five inside a stretch, the tally lapsing after seven idle seconds). His move set has no fall,
  so `authorDkClips` retargets `ntar-moves.json`'s `knock` (the motion-captured fall onto the back, rotations undergone)
  onto his rig through `DK_RAG`, as every knockdown here is made. `tools/dkknock.js`: down on the fifth heavy (2.07 s
  left), up again ~3 s later.

## 2026-11-21 — the paladin's fall is the church knight's own
The owner: "the paladins fall is bad". `tools/dkfall.js` (one spawned on the beach, five heavies, his knockdown and death
from the side every 0.15-0.2 s, his hips' and feet's height over the sand logged): with NTAR's `knock` he lay on his back
with his legs STIFF UP IN THE AIR, feet 0.9-1.3 m over the sand, the whole lie — then the rise, which for NTAR's clip is
its fall played backwards, flung them to 2 m and had him standing 0.3 s later. Now `authorDkClips` retargets the church
knight's Mixamo `knockOut` and `getUp` (`knight-moves.json`) through `DK_RAG`, and his kind has the knight's own beats
(`knockClip: 'knockOut'`, `riseClip: 'getUp'`, `knock: { fall 1.27, lie 0.34, rise 1.33, land 0.78 }`). Measured: flat on
his back, feet 0.24 m, a roll to a knee from 0.8 s, standing at 1.5. His death (the ragdoll) was already fine.

## 2026-11-22 — the secret cubby in XIII; the hook bites any castle face
- **The cubby** (the owner, a still from XIII's street at feet 26.51, 0.64, −16.25 looking up past the window with the flower box:
  "put a secret cubby you can hook to up here make the textures match the castle dont put anything in there yet but have it able
  to be walked in"): `buildC13Cubby` (in `loadC13`, before `c13Ready`, so the wall index takes its faces): a bartizan on the
  face over the window (`C13_CUBBY`: c13-local 24.55, −15.40, the face's normal (0.87, −0.49) — measured with level rays, the face
  runs up to ~19 m world before the battlements), floor at local y 9.75 (13.0 world, 5.5 m over the window); inside 2.0 × 1.9 ×
  2.2 m; a doorway 1.12 × 1.9 out to the street, a lip of crenels, three stepped corbels under it. `acmat_4`, uv laid in metres at
  0.065 a metre (measured off the wall's own triangle: 0.043–0.085). Its floor is the site's `extra` with an `inside` test
  (`keepFloorAt` honours `b.inside` now). A pull aimed into it (`HK.toCubby`, set at `hookZipStart` from `c13CubbyHas`) skips the
  castle's own face test on the way and `c13CubbyStep` sets you on its floor when it ends within 6 m. `tools/c13cubby.js` (the view
  and the face), `tools/c13cubby2.js` (thrown from the street 5.5 m out: bites at t 8 inside it, pulled, on its floor; walked into
  the back and both sides: held; out of the doorway: down to the street).
- **The hook bites any castle face** ("i cant hook up … or the castle"): the trace knew XIII by its walking band; `hookThrow` now asks
  the site's face grid (`siteRay`) down the line too.

## 2026-11-23 — the garrison's weapons out of a pack; their grip; the rare knights' shields
"make these the weapons for the farmers. dont use the sheath model. put a shield on rare knights backs … break off if hit from
behind them with good physics grab the puppets break sound too … the farmers are not holding their weapons properly make sure the
handle are actually in their hands and the weapon faces and swings the right way … improve everything about the farmers".
- **THE PACK** (Atakhani, CC-BY-4.0): `tools/weapons_pack.py` → `assets/farm-weapons.glb` (438 KB shipped): 3 swords, 3 axes
  (single-bitted), 3 shields, no sheath; each on `farmWeapon`'s convention (butt at 0, handle +Y, edge +X) with `hi`, `grip`
  (a sword against its guard, an axe 0.11 up the haft), `guard` in its extras; ≤1300 tris; colour maps only, 512 JPEG.
- **ROLE ≠ WEAPON**: `kind.tool` is still the role (strokes, cant, `FARM_CARRY` by what he holds, roll), `kind.wkey` the model —
  swordsmen one of three swords, axemen one of three axes, the mace role the heaviest axe (`Axe_01`), the spear role a sword to
  thrust with (the pack has no spear, no mace). Reach re-derives itself from the new tips (`farmReachSet`). `u.farmW` is the man's
  own weapon; every reader of `FARM_TOOLS[u.kind.tool]` reads it. `farmWeapon(key, role)` falls back to the built ones.
- **`kind.waitFor`** (`makeMutant`): a farmer is dressed only once the weapons file is in. **TRAP PAID**: the first version put the
  wait INSIDE the parse chain (`bwParseLater`) — the weapons file parses on that same one chain, queued behind the very farmers
  waiting for it: 20 men, 0 bodies. The dress now waits outside the chain.
- **TRAP**: three's GLTFLoader sanitizes node names — Blender's `Axe_01.001` arrives as `Axe_01001`: every lookup missed and every
  man held the built weapon (`tools/farmwpn.js` lists each man's wanted model and what he holds).
- **THE WRIST TURNS, NOT THE WEAPON IN THE FIST** (`farmCarry`): the carry turned the weapon about the grip inside a hand the run
  put elsewhere — fingers 11-47° round the handle between blows (180 = wrapped, `garrison.js&m=inhand`). Now the seat→carry turn is
  put on the hand bone (up to `FARM_WRIST_MAX` 100°, the rest in the fist), restored if no clip wrote the hand since (or it winds
  on). After: the handle 1.0-2.5 cm from the hand's middle, fingertips 1.5-3 cm off it, wrapped 52-134° between blows, 113-174° in.
- **ONE BIT LEADS**: the pack's axes have one bit (`two` false): the roll is not axial (`/1`, up to half a turn, fixed at the swing's
  start, eased in through the draw) and each stroke's FIRST throw is seeded from `farmRollMeasure` on his own clip less the seat's
  roll (the learned angle only came from the first throw: 0.10 / −0.15 bit-first on firsts). Duels (`m=duel&tools=…`, one role a
  run — all roles in one run cuts down the others first): sword 12/12 land, head 0.12-0.35 from your eye, either edge 0.63-0.81;
  axe 13/14, bit-first 0.15-0.61; mace role 14/14 0.03-0.65; spear role (sword) 10/12, 0.08-0.20. Natural fight 12 hurts a
  minute (as before), blows 0.18-0.24 from your eye. `tools/garrison.js&m=film&tool=axe|sword` for the strokes.
- **THE SHIELDS** (`farmShield`, `farmShieldTake`): a `kn`/`ka` farmer (9 of 20) carries one with `FARM_SHIELD_P` 0.22 a man, drawn
  once a game (`FARM_SHIELD_ROLL`) — ~2 a fight; on his Spine2, behind his back, face out (the packer's `face`), leaning in, 0.74 m
  tall. A blow from behind (attacker in the back half off his chest's facing, dot < −0.3), yours or a companion's, is spent on it:
  off whole into `gibs` as a level group with the shield turned face-up inside it (so the gib's "lie flat" lays it on its back),
  thrown away from the blow and up, spinning, landing on `keepFloorAt` with a metal knock; `sfxPupBreak`; your hitstop and shake.
  `tools/farmshield.js` (`window.__bwAllShields` gives every knight one): health 4 → 4 from behind, 4 → 3 from the front; stills.

## 2026-11-23 (later) — held at an angle; blows that come in front of your face; the gargoyles alone at the door
"the farmers weapons need to be like they are actually holding them … they dont stick up straight when held … they dont even swing the
blade at you and their moves dont connect to the player". FILMED FROM YOUR EYE first this time: `tools/farmpov.js&tools=<role>&n=<k>`
(one role a run — the others are cut down), crops round him at full resolution, and per landed blow: the blade's share of the screen,
its middle on screen, the tip's distance from your eye, and how far ACROSS your view the blade lies (90° = its whole length, 0 = end-on).
- **WHAT IT SHOWED**: the carry stood swords 55° and axes 70° up off level (a torch); and every blow's POINT was driven at your eye —
  `aimBar` turns the arm about the shoulder so the tip points at the target, `FARM_REACH_GAP` stood him so the tip stopped 0.25 from
  your eye, and a blow counted from 0.85 under your eye up: the blade arrived end-on into the lens (17° across for swords, 28° axes).
- **THE CARRY** (`FARM_CARRY`): a sword in a guard, point at the man in front a little high (f .84 u .46 r −.12, the manuals'
  "plough"); an axe (and the mace role's) haft forward at about 45° (f .66 u .62). The wrist takes it (`farmCarry`, 2026-11-23 above).
- **IN FRONT OF YOUR FACE**: `aimFront` 0.42 (aimed at a point that far toward him from your eye), `hitFront` 0.30 → 0.42 (judged
  there), `FARM_REACH_GAP` 0.25 → 0.40 (`mCutC` 0.42 → 0.55), `bodyLowArm` 0.85 → 0.40 (a hand blow counts only from your neck up).
  After: every role lands 4-8 of its blows in a duel; heads 0.33-0.39 m in front of your eye (were 0.18-0.24); natural fight 14
  hurts a minute (12). The blade at the moment it counts is still mostly end-on (sword 17-23°, axe 28-34°): `aimK` 1.0 sweeps it a
  little more across but the swordsman landed 5 of 8 — kept at 2.0. A blade that crosses your whole view as it lands needs strokes
  made for it (the mocap cuts come in at the body); not done.
- **THE GARGOYLES WITHOUT MYLES** ("if not with myles just have the gargoyles attack when youre near the locked door"): in
  `updateGargoyles`, phase 0, Myles not `with` (or with and still being made): within `GARG_NEAR_DOOR` 5.5 m of the arch door's
  middle they wake (`gargWake`). With him, the door is still tried and his scene plays. `tools/gargdoor.js`: perched at 6.5 m, down at 5.

## 2026-11-23 (night) — the garrison's cuts, laid out for your eye (`farmSwingIK`)
"make new swings" / "THEY HAVE TO FEEL BETTER WHEN FIGHTING" / "TEST IT AS YOU MAKE THEM MAKE SURE THEY ARE SMOOTH".
- **WHY NEW**: every captured cut ended with the weapon's point at your eye (the aim turns the arm about the shoulder so the TIP points
  at the target): 17-28° across your view as it landed — a dot, never a blade going by.
- **THE CUTS** (`FARM_IK`: axCut/hmCut/rkCut a forehand diagonal, …CutD a backhand diagonal, …CutC flat, …Chop overhead): each frame
  of the stroke, a path laid out against where you are — `C` 0.40 m in front of your eye at its height (`FARM_IK_FRONT`), a quadratic
  through it from `FARM_IK_PATH`'s start (a chamber high or wide on one side) to its end (low on the other), in (his right, up, toward
  him); the blade's striking point (62 % of the weapon from the wrist for a sword, 86 % for an axe) on it; the blade square to the
  path's travel and to the line to you, canted toward him (`FARM_IK_CANT` 0.70) so an arm can hold it, the grip end the side nearer his
  shoulder (chosen once a swing); the edge — the axe's bit — leading (a sword's edge chosen ONCE a swing: re-chosen every frame it
  flipped). Two bones put his wrist there (elbow out and down); the hand is turned to hold the weapon so (`B.q`, the seat, is the
  weapon's frame in the hand). Eased in from his clip through the wind (0.15-0.7 of it), the sweep over the strike ±`FARM_IK_LEAD`
  0.09 s (a 0.10 s strike swept two metres in six frames) with `C` at its middle, eased out through the recovery. The stroke's
  timing, footwork, legs, body and left arm are its own; the arm is not aimed (`noAim`); `farmToolRoll` stands aside (`farmIKOn`);
  he stands `FARM_IK_STOP` 1.55 off (1.42 made the men close longer and throw fewer).
- **SMOOTH** (`farmArmSmooth`, last thing in `farmCarryAll` for every armed man out): shoulder, elbow and wrist each turn at most
  `FARM_IK_RATE` 24 rad/s from where they were DRAWN last frame through the blow, `FARM_ARM_RATE` 11 outside it (the captured strokes'
  chambers snapped up at 0.4 m of tip a frame, and their first frames cut in hard from the walk). The blow's test reads the true pose.
- **MEASURED** (`tools/farmpov.js&tools=<role>&n=8`, SWEEP / SMOOTH / SUMMARY): sword 6-8 of 8 land, the blade 62-65° across your
  view as it lands and 79-82° in the quarter-second before; axe 8/8, 53-55° / 63-67°; mace role 7/8, 57° / 64°; the spear role's
  thrusts stay thrusts (26°, as a thrust is). Worst frame: hand 26-31° a frame, tip ≤ 0.56 m (in the strike itself, or the body's own
  lunge and turn). Natural fight (`garrison.js&m=fight`, 60 s): 8-13 hurts, 10-16 blows thrown — the spread run to run is that wide;
  12-14 before. Filmed: the chamber over the shoulder (the tell), out wide, down and across in front of you, through low.

## 2026-11-23 (late) — the owner's combos for the garrison; the rare death on his feet
"use these for the farmers make sure the weapons are held correctly like the screenshot you still have them horrible make the zombie
death animation for them but make it rare and they ragdoll after completing the death animation" (Mixamo "Standing Melee Combo Attack"
Ver. 1/2/3 — a club in the fist in Mixamo's preview — and "Zombie Death", loose in ~/Downloads; Ver. 2-2 is the same take as Ver. 2).
- **THE CUTS WERE A GREAT SWORD'S**: every farmer's cut (`axCut…hmChop`) was the orc's Great Sword Pack — two-handed slashes — on a
  one-handed weapon. Now `wcCombo1-3` (clips `mCombo1-3`, packed into the farmers' own set: `tools/ntar_moves.py -- wong`,
  `NTAR_ONLY=mc1,mc2,mc3,zDie`; `mc1` windowed from frame 24 — its first 0.8 s was a settle before the raise). Every weapon man's cut,
  chop, swipe and the spear role's cuts are combos (`FARM_MOVES`); kicks, spins, leaps, the spear's thrust and lunge as they were, and
  what those chain into is a combo too. The laid-out cuts (`farmSwingIK`) are no longer thrown by anyone with a weapon.
- **EACH BLOW TIMED** (`FARM_COMBO`, measured `tools/farmcombo.js`: the passes of the head through the space in front of him at a man's
  head, fast, most squarely in front): mc1 0.325 (the overhead) + 0.545 (the sweep), mc2 0.25 + 0.575, mc3 0.356 — the first is `hit`,
  the rest `more` (one swing, several contacts). Played at `FARM_COMBO_RATE` 1.25 (at 1.0 a combo was 3-4 s and the street fight fell
  to 5-8 hurts a minute); `aimArmK` 0.35 (the arm's aim a third as strong: the sweeps are the point). The retarget takes only the hips'
  rise and fall, so a clip's "travel" (mc1 3.07 m) never moves him.
- **THE HOLD** filmed against the owner's screenshot (`tools/farmcombo.js &turns=-0.7,0,0.7`, the seat turned in the fist about the
  palm's normal, `farmSeatTurnS`): at the seat as it is the weapon rises straight up out of the raised fist (his left picture) and lies
  level along the arm held out (his right); turned either way it is off the arm or a stick. Kept.
- **MEASURED**: duel (`garrison.js&m=duel`): sword 12/12 land, head 0.36-0.45 m from your eye, edge first 0.68-0.85; axe 12/12, 0.33-0.43,
  0.51-0.70 (bit first). From your eye (`farmpov.js`): the weapon sweeps 0.41-0.51 screen heights across you in the quarter-second
  before it lands, 78° across your view; tip ≤ 0.45 m a frame (in the sweep). Natural fight 3-10 hurts a minute in four runs (the
  spread run to run is that wide); two of the three combos land twice.
- **DYING ON HIS FEET** (`farmZDieRoll`/`Start`/`Step`, `FARM_ZDIE_P` 0.14): in `finishMutant`, a farmer not taken apart by shot, a round
  through the head or the mace — nothing severed, not thrown — plays `mZDie` (2.9 s; his hips held over where he stood, so he falls
  where he was hit, not into you), stepped from the dead branch of `updateMutantUnit`, and at 0.94 of it `mutRagdoll` from that pose,
  barely pushed (0.12). `window.__bwZDieAll` forces it; `tools/farmzdie.js`: the clip from 0.1 s, the ragdoll at 2.62, hips moved 0.00 m.

## 2026-11-24 — the grip like the owner's picture; the death on his feet onto the floor
The owner, with a picture of a low-poly knight (the handle through his closed fist, guard on top, pommel under, the blade rising
forward and up): "the farmers still hold their weapons so wrong … weapons should be in the hands exactly like this". Measured on the
picture: handle ~132° off the forearm, blade ~50° up. `tools/farmgrip.js` (men out in the street, up to two a weapon: rest, guard,
walking in, mid-blow — handle-vs-forearm, blade up, stills) found:
- **The carry turned the weapon INSIDE THE FIST** once the wrist had taken 100°: handle 81–143° off the forearm man to man. Now never
  (`farmCarry`'s "rest in the fist" branch is off). The wrist's turn is split about the forearm's own line (swing–twist): the ROLL
  (forearm and wrist turning together — it never changes the handle's angle in the fist) is free (`FARM_ROLL_MAX` π; at 92° a man
  walking in carried his sword point-down), the BEND off the forearm `FARM_BEND_MAX` 0.75 (43°).
- **The spear role holds a pack sword**, and the spear grip laid its handle along the forearm: 33–38°, blade at the ground. A pack
  weapon is seated by what it is (`spearGrip` only for the built rake; `cantK` the weapon's), and his `rkThrust`/`rkLunge` cock the
  point at whom he drives it (`farmCarry`'s `thrust`: toward the foe, a little high, bend up to `FARM_BEND_THRUST` 54°).
- **THE CANT SIGN TRAP**: positive `FARM_CANT` leans the blade toward the HAND (48° off the forearm, the blade at the ground at rest);
  the big wrist turn had hidden it. −0.47 (the picture's 132° in the seat itself) laid the blade back along the forearm through the
  combos (144–178°): the clips are a club held SQUARE. So the seat is near square (sword −0.12, 101°) and the picture's angle at rest is
  the wrist cocking up in the carry; an axe 0.20 (its head leads the chop — at −0.12 heads passed 0.59 m off your eye and 9/14 blows
  landed in a duel). `FARM_CARRY` sword/axe/hammer f .62 u .77 (50° up; the sword's was 28°).
- **MEASURED AFTER**: rest/guard/walking 45–55° up, handle 99–133° off the forearm; through the blows 90–148° (a fist round a handle);
  the thrust 61–137°. Duels (`garrison.js&m=duel&tools=…`): sword 12/13 land, axe 11/11. `farmpov.js&tools=sword`: blade 84° across
  your view as it lands. One idle holds the hand behind his back — the blade cannot point forward from there without crossing him,
  and stays as it hangs (guard 80° up).
- **DIES ON HIS FEET, INTO THE FLOOR** ("the fall animation for farmers he fell through the floor"): `farmZDieStep` — the capture's
  hips come down further than his body is long: his lowest joint went 0.68–0.94 m under the paving (`tools/castlecut.js&zd=1`). Each
  frame after the clip poses him his hips are lifted by however far the lowest non-finger bone (`u.zBones`) is under his feet + 8 cm.
  After: 0.00–0.07 m.

## 2026-11-24 (later) — the blows with the new grip, edge-first at you
"now that the farmers are holding there weapons right now readjust their hit animations so the blade hits the player and is swung at
the player like that". (The grip as it stands: `FARM_CANT` sword −0.12, axe/hammer 0.20 — not −0.47, see above.)
- **A NEW MEASURE**, `garrison.js&m=duel` "EDGE-FIRST COMING IN": |edge · head's travel square to the handle| over the 0.12 s INTO the
  contact, not counting held frames (`b.hitstop`). The old "edge leads" averaged the whole strike — the freeze's frames (the head moving
  by noise) and the follow-through out of you — and read 0.55-0.66 while the approach was already 0.85-1.0.
- **THE LEARNED ROLL WAS MAKING IT WORSE** (`farmToolRoll`; `trace=1`): a blade that came in 0.85-1.0 edge-first on its first blow (no
  turn yet) came in 0.29-0.95 on the second, with a learned 0.75 rad turn — it learned from the follow-through and the hitstop frames.
  Now it learns only from the approach (`t` in [contact − 0.12, contact + 0.02], not `hitstopFrame`).
- **EACH CUT OF A COMBO HAS ITS OWN EDGE**: contacts `[A.wind, ...A.moreT]`; the cut in play is the one whose midpoint to the next has
  not passed; each learns its own turn (`learn[swing#j]`), the first seeded from `farmRollMeasure` for a one-bit axe; the wrist turns
  from one cut's angle to the next between them.
- **MEASURED** (duels): coming in edge-first sword 0.94-0.95, axe 0.96-0.97, the spear role's cuts 0.91 (its thrust 0.90); heads
  0.29-0.51 m from your eye; landing sword 10/12, axe 13/13, spear role 11/14 (as before, within the run-to-run spread). From your eye
  (`farmpov.js`): the blade 61-69° across your view as it lands, half the screen, centred, the tip 0.5 m off; the axe's chop comes down
  bit-first onto you, the sword's edge first.

## 2026-11-24 — the first castle's breakables: lit like the court, twice as many, put on purpose
"make the breakables look better in the castle and have more of them just put them smart like on purpose". Filmed first
(`probes.js castleProps&site=fort`): 4 scenes / 16 props, black against stone lit by its own map.
- **Lit**: every prop's emissive (its map) raised a third and warmed — gothic atlas 0x5c4a35 → 0x7d6247, market 0x433628 → 0x5f4b36,
  produce 0x3a2a20 → 0x52392a.
- **Anchors** (`CP_SITE_DEFS.fort.anchors` → `fortPropAnchors`, laid in `cpBuildSteps` after the wall scenes): ten spots down the
  street's middle line (`fortStreetAt` t 0.08 + 0.092·i, alternate sides) — BARRICADES (new scene: sandbags in a line, a crate with
  a box on it, a broken cart on its side, a sack) laid ACROSS the street 2.2 m off its middle, so a way round stays open, and
  crates / barrels / sacks / a table 3 m off it facing in; and a STORE (new scene: barrels, a keg, a crate with a box, a sack, a
  bucket) 2.6 m from each fire on the side away from the street's middle. Their own rule (`fortAnchorAvoid`): the gate 8 m, the
  back door 5, a house's doorway 2.6, every other door, the fires 2.0. The wall strip's farmers' doors 4.5 → 3.4 m; fort `max`
  10 → 16 scenes, `singles` 7 → 12.
- Result: 11 scenes / 42 props (from 630 spots; the wall strip's doors and gate still refuse ~450). Creatures still smash through
  any of them (`cpUnitCrush`); you are held off by them (`cpPushPlayer`).

## 2026-11-24 (night) — the garrison reads the fight
"do 7 but dont make the fight easier": enemies that back off a step when badly hurt and come back, flank instead of queuing in front,
flinch or hesitate at a feint, break off or rush when an ally falls. All in `farmMobHold`/`updateDemonPack`'s farmer branch except the
guard read, which is every humanoid with a life layer (`packReadGuard`, from `raiseGuard`). Each pays for itself with a blow that takes
the turn whoever holds it (`packRush`: role 'press', `revengeUntil` +1.8 s, `cool` 0, `wait` 99).
- **Back-off** (`farmBackOff`, in the press branch): a presser at ≤ 40 % of his health, within 1.6 s of the blow that did it, not mid-swing,
  steps back out of reach for 0.6–0.9 s (2 m/s easing, facing you, his velocity gait walking it backwards), once a life (`st.bkDone`),
  then `packRush`.
- **Flank** (`farmPressFlank`): the farmers' pressers (2-3) take slots spread evenly round you from the nearest one's line; each not in a
  blow is walked along the circle toward its slot while it closes (the belly's rule; farmers had been left out by `belly = !A[0].farm`),
  clamped to the castle (`fortClampUnit`).
- **An ally falls** (`packAllyFell`, end of `killMutant`): every awake farmer within 5.5 m — 55 % rush at once (and some roar), the rest
  flinch back from the body (a holder's `flinch` act; a presser a half-step `bkT` 0.45) and rush 0.75 s later (`st.rushAt`).
- **Feint / guard read** (`packReadGuard`): a cut or a held charge left for the guard is a feint: a man in the first 80 % of his wind within
  3.6 m flinches (60 %) and his wind starts over 0.16 s; a guard raised into a wind-up is checked by 30 % (0.10 s).
- `window.__bwNoRead` turns the four off for a probe. **MEASURED** (`tools/fightread.js`, 90 s × 3 each way: you cut at the nearest every
  ~1.3 s, feint a quarter of the time, guard men winding up at you): reading on — hurts taken 3.1 a minute (off 2.0), blows thrown 34.7
  (33.6), your kills 7.6 (8.9), 3-5 back-offs and 7-13 rushes a run, the pressers spread 100-154° round you. Harder, not easier.
- The natural fight with you not fighting back (`garrison.js&m=fight`) is unchanged within its spread: 7 and 7 hurts a minute (8 and 4).

## 2026-11-25 — the breakables after a castle checkpoint
"i reloaded a castle checkpoint and all the breakables were gone". `castle-props-a/b.glb` are asked only when a castle is placed
(`loadCastleProps`), so on a load they ranked as the far rest, and the far rest waits out a fight in a castle: `probes.js
cpAfterLoad` (in through the gate, the death's reload) had 43 props before, the kit still not parsed 30 s after. Now both files
are in `BW_FROM.first` for a save in 'fort', 'c13' or 'thr', and `bootLeft` counts one more while the castle you are in has asked
for its props and its site is not built — built 0.25 s into the fade they popped in. After: built at 3.5 s under full black, the
black lifting at 4 s (it lifted at 3.25 before, with nothing in the street).

## 2026-11-24 (night, later) — the farmers a little harder
"make the farmers a little harder too". `FARM_BASE` only (every farmer kind inherits it), no more damage:
- `windK` 0.96 → 0.87 (their wind-ups ~10 % quicker: an opening is punished sooner), `aggr` 2.2 → 2.4, `chainMax` 2 → 3 (a follow-up more
  often);
- `recoilK` 0.95 → 0.8 (a reel is shorter: fewer free hits after a stagger), `poiseBack` 1.4 → 1.8 (the pool refills sooner);
- `block` 0 → 0.15 (a light blow from the front, while he is ready, is guarded now and then — `dealerBlock`; never the blow that woke him);
- `bursts` 2 → 3, `pressT` 5 → 6 (a presser stays on you for three blows): the guard and the quicker recovery alone cost the fight its
  pressure (blows thrown 31.8 → 30.5 a minute, hurts 2.9 → 2.0).
MEASURED (`tools/fightread.js`, 90 s × 3, you cutting, feinting and guarding): before (with the stumble change) — hurts taken 2.9 a
minute, blows thrown 31.8, your kills 8.2; after — hurts 3.1, blows thrown 35.3 (+11 %), your kills 7.3 (−11 %). The hurts barely move
because the probe's player guards most wind-ups; the run-to-run spread on hurts is wide (0.7-4.7).
- (2026-11-25) "take out the sandbags": `sandbag`/`sandbag1` out of `CP_KINDS` (never built); the `sacks` scene is three sacks,
  the `barricade` two crates (a box on the first), the cart and a sack.

## 2026-11-24 (latest) — the handle IN the fist; axes up the haft and carried; the blade to you
"Make sure the farmers hand is on the handle of the sword … The farmers hand on the axe handle could be a little further up … the sword
is floating by his [hand] … fix farmers hits too the blade rarely touches the player". `tools/farmgrip.js` now frames the fist square to
the handle (`*_square`, `*_square2`, 0.3 m off) — seen that way the old sword showed its whole grip, pommel to guard, with the glove
behind it.
- **THE SEAT IS THE FIST'S SKIN, NOT ITS BONES** (`farmSeatTool`): the garrison's thick mitten curls one finger chain, and the curled
  bones' middle is IN the fingers — a handle put there ran along their outside. The fist's middle is now the centroid of every body
  vertex whose heaviest weight is the hand or a bone under it, posed closed; the handle goes through it (`FARM_SEAT_IN` 1).
- **A sword a fist's width under its guard** (`farmWeaponModel`: `guard − 0.085`, the packer's was −0.06): the mitten closed over the
  cross itself; now the guard sits on top of the fist, the pommel under it.
- **An axe a quarter of the way up its haft** (was the packer's 0.11 m from the heel; a third took so much reach that two combos fell
  short of you) and **seated like the sword** (`FARM_CANT` axe −0.12, not 0.2: leaned to the hand, the wrist could not lift it off a
  hanging arm — two axemen held theirs straight down in guard, −73°). After: every axe 44-54° up in guard and walking in.
- **THE BLADE TO YOU**: aimed 0.22 m in front of your eye (`aimFront`, was 0.42) and each man stood so his head reaches 0.22 from it
  (`FARM_REACH_GAP`, was 0.40); judged where it always was (`hitFront` 0.42 — a head driven in passes it; judged at 0.30 the axe's
  first combo landed 4 of 6); the second combo, which sweeps in short, may stand to 0.72 (`FARM_STOP_MIN_CLIP.mCombo2`).
  MEASURED (duels): head to your eye median 0.50-0.53 → 0.37-0.43 m, nearest 0.21-0.35; landed sword 10/11 → 10/11, axe 8/12 → 9/12
  (the second combo stays the weak one, 1 of 2-3, as it was for the sword before).

## 2026-11-25 — "i got stuck right here" (the first castle, by the round tower): not reproduced; the overlay now says more
His where-am-I: castle, feet 13.90, 1.13, -15.02, look -1.16. His screenshot (`images/6.webp` in the session that got it): rough
stone close on the right, and on the left the beach's sand, the shoreline and a long wall far off — open beach.
- **`tools/fortwalkout.js`** (the fort booted, the farmers put away): stands you on a spot and walks out 24 ways a second each
  through the real update; why a 10 cm step would be refused (floor / mask / a face / crossed / off main / a prop); jumps each way
  and tries to walk out from the landing (`&jump=0` off); walks in from the raised floor beside it and presses into the corner
  (`&arrive=0` off); `&faces=1` every steep face of the wall index near it in plan; `&fmap=x0,x1,z0,z1` the floors; `&top=H` a
  still from straight above; `&views=` / `&exact=1` / `&cands=x,z;…` stills at his eye; the beach's `rockColliders` near it; the
  overlay's text. TRAP: the game is in the probe page's iframe — `w.document`, not `document`.
- What the probe's castle has there: a thin alley between a house's back wall and the curtain wall, where the curtain meets the
  round tower (overhead still). Walls 0.27 m south (the curtain's inner face) and 0.26 m east, a third face 0.49 m west standing
  out from the curtain — a pocket. From it: 11 of 24 ways walk out 1.2-3 m (north, back the way in); into it nothing moves,
  correctly (`keepWallPush` takes the step back — drawn stone is there). No trap after a jump from it, none walking in from the
  1.13 floor beside it. The floor there is 0.94: his 1.13 means he was 0.2 m up — a jump, or the hook's pull.
- What it does NOT have: his view. Rendered at his eye and look (and at every reading of the overlay's pixel digits, and across
  the curtain at 12 spots), it is stone on every side, the castle drawn. Ruled out: `cullCastleUnseen` (it hides only XIII, the
  island, the vista, the rock surf), the fort's placement (fixed, unchanged), the beach's rock push-out after the castle's clamp
  (no `rockColliders` within 25 m), the beach's x clamp (`!inFort`), the hook's pull (it asks `siteRay` and ends in
  `clampPlayerToRoom`). The overlay is written at the START of a frame and the picture at its end, so a frame that ended
  somewhere else shows a picture of there over the numbers of here.
- So `updateWhereAmI` now adds, in a castle, `drawn yes/NO` (`fortWorld.visible`) and any of bunker / deep / c13 / dun / sewer /
  notReady / noWalls that is on — the ways the castle can be hidden while its walls still hold you (`fortWorld.visible` needs
  `!inRoom()`, and `inRoom()` has `inBunker` and `inDeep`, which the overlay's room names never showed). The next screenshot of
  this says which.
- (later) The other session read his pane after: he was on the beach then, the fort hidden (`fortWorld.visible` false), no room
  flag on — the state was gone. Tried next: the hook, the one mover that runs after the castle's walk and in the air (he was
  0.2 m up, and holds it in the shot). `&hook=1`: from the spot and from the corner, jumped and the real throw (`hookThrowS`)
  each of 24 ways at two pitches, a second and a half watched: no frame ended off the castle's courts. Not it, from there.
  Unexplained still; the overlay's `drawn` line is the way to catch it.

## 2026-11-25 — the farmers' combos SWUNG at you (the owner: "the blade never visually connects… you can't even tell you're being attacked")

**Measured first (`tools/farmarc.js`, one role per run: `&tools=sword|axe|rake&tag=before|after`).** For each attack and each of its
contacts (`[A.wind, ...A.moreT]`) it logs the blade's ARC through the 0.6 s into the contact (the angle the hand→tip line swept), its
NEAREST APPROACH to the eye within ±0.06 s of the contact, where he stood, whether it landed, the IK's error and how far its target sat
from his shoulder; and four stills from your eye (wind 40 %, contact −0.15, contact, +0.18). Before: the combos' first cuts swept 34–39°
at 0.38–0.42 m (the capture lifts the blade and drops it beside you); combo 2 swept 133-138° but at 1.1-1.8 m (it cut the air where he
stood, 1.6–1.9 m off). The capture's travel is the actor's, not his, so its cuts reached for you from where he started.

**What changed (`farmSwingIK`, combos only; damage, windows, `A.wind`/`moreT`/`strike` untouched):**
- `FARM_IK_COMBO` lays each combo out as cuts: combo1 chop then flat, combo2 diag then back, combo3 diag. `FARM_IK_PATH_C` holds them
  in HIS SHOULDER's frame (his right, up, toward you), each from a chamber high behind to low on the far side. A chamber laid out from
  the target was 1.3 m off his shoulder, 0.6–0.8 m beyond arm and blade: the arm found the path in the last tenth of a second, a 40° swing.
- Each cut's bezier passes `C` (0.18 m in front of the eye, `FARM_IK_FRONT_C`) ON its contact frame, the sweep `FARM_IK_LEAD_C` 0.16 s
  either side. Between two cuts the blade goes back up over the top to the next chamber, not back through you.
- THE STEP IN: through each cut's wind he closes to `FARM_IK_COMBO_STOP` (1.05 m) at ≤3.6 m/s, also judged by his SHOULDER
  (`FARM_IK_SHO_STOP` 0.78), never nearer than `FARM_IK_COMBO_MIN` (0.8). By the feet alone, combo 2's first cut still fell 0.5 m short:
  its capture leans back into the wind and carried the shoulder 0.4 m further off, with its target 1.2–1.3 m from it.
- `farmReachSet` gives the combos `noAim`, `stop` 1.05, `reach` 1.78. `farmArmSmooth`'s blow window covers every contact.

**After (median arc, nearest to the eye at contact):**

| weapon | attack | contact | arc | nearest | was |
|---|---|---|---|---|---|
| sword | combo 1 | 0 | 105° | 0.12 m | 34°, 0.38 m |
| sword | combo 1 | 1 | 104° | 0.14 m | 141°, 0.98 m |
| sword | combo 2 | 0 | 92° | 0.24 m | 133°, 0.36 m |
| sword | combo 2 | 1 | 115° | 0.34 m | 84°, 0.12 m |
| sword | combo 3 | 0 | 102° | 0.14 m | — |
| axe | combo 1 | 0 | 89° | 0.18 m | 39°, 0.42 m |
| axe | combo 1 | 1 | 118° | 0.20 m | 145°, 0.88 m |
| axe | combo 2 | 0 | 83° | 0.32 m | 138°, 1.08 m |
| axe | combo 2 | 1 | 114° | 0.25 m | 85°, 1.84 m |
| axe | combo 3 | 0 | 82° | 0.17 m | — |
| rake | combo 1 | 0 / 1 | 97° / 101° | 0.10 / 0.20 m | — |
| rake | combo 2 | 0 / 1 | 75° / 87° | 0.34 / 0.15 m | — |
| rake | combo 3 | 0 | 84° | 0.21 m | 89°, 0.40 m |

Every cut landed in the measured runs, and the duels (`garrison.js&m=duel`) landed sword 11/11 and axe 14/14. The camera's near plane is
0.1 m: `C` nearer than ~0.15 puts the blade through the lens. Left as they were: the kicks (no weapon, ~50°, they land with the foot),
and the rake's `rkThrust` (a thrust, ~40–70° of the haft's line but straight at you, 0.15–0.25 m). The sheet is
`tmp-preview/farmer-swings-before-after.jpg`.

## 2026-11-25 (later) — the bit LEADS and faces you (the owner, on the AFTER axe combo 2 contact: "the blade of the axe it turned to the left it should be facing right at the player when swung at him … same with the other axe shots")

**Measured** (`tools/farmarc.js` now logs, per contact, EDGE vs TRAVEL — the angle between the edge (the weapon's local +X, square to
its haft) and the head's motion over three frames, median through contact −0.12 … +0.02 s, hitstop frames left out — and EDGE vs YOUR
EYE on the contact frame, from the middle of the bit). The pack's edge IS local +X on every model (`tools/edgedir.js`: Axe_02/03 one
bit at +X; Axe_01 a bit either side, centroid on the haft; the swords' widest axis X). Before: 30-90° off the travel, and at the
contact the bit faced AWAY from you, 107-147°.

**Why, in order of size:**
1. The laid-out cut passed `C` sweeping ACROSS your face, 30-90° off the line to your eye: a bit along its travel was side-on to you.
   A swing turns about his shoulder, so where it travels at you its reach is square to its travel: `C` is now on the circle over his
   shoulder and your eye (Thales), tilted off the line between them the way the cut falls (`FARM_EDGE_IN`), and the cut is two
   pieces — the APPROACH, round from the chamber with its control on the line in (`FARM_EDGE_INL` behind `C`), gathering speed,
   arriving along it on the contact frame; the FOLLOW-THROUGH from `C` peeled off low past you (pulled 0.12 back off the line, so
   never on through the lens). A fixed tilt instead had the flat cut and the backhand travelling ALONG his reach: missed by 0.45-0.65.
2. The haft: square to the travel AND to you is undefined once a cut comes at you. Now out from his shoulder through the striking
   point, square to the travel, folded off that line (about the travel's square, head up) so the wrist stands `FARM_IK_WRIST_R` 0.5
   off his shoulder.
3. `FARM_IK_RATE` 24 → 60 rad/s inside the blow: at 24 the hand trailed the new cuts 0.4-0.7 m (off: the edge 3-18°, the hand on its
   path to 0.03). Check `farmpov.js` SMOOTH after any change here.
4. `farmEdgeSet` (in `farmCarryAll`, after `farmArmSmooth` — the last thing to move the arm): the weapon is turned about its own haft
   (the grip does not move) until its edge lies along the cut's travel, ≤ `FARM_EDGE_RATE` 45 rad/s; a two-edged blade with the nearer
   edge. Steered by the CUT's line, not the head's measured motion: the arm's catching-up jitters the head 0-68° frame to frame at up to
   25 m/s, and a bit chasing that twitched ±60° a frame. (A blend onto the line to your eye through the last 0.2 s turned it off its
   travel while the cut still curved in: dropped. The cut comes in at you, so along its travel IS at you on the contact.)
5. Axe_01 is double-bitted (`farmTwoBits`: steel > 0.1 m either side of the haft high on the head) — marked one-bit it came in with the
   back bit at you. And an axe strikes with its BIT: `fikLen` 0.86 of the haft for every axe (`farmIsSword`; it had become the sword's
   0.62 the moment Axe_01 went two-edged), and `C` held back by the bit's own reach off the haft (`farmBitW`, ~0.21), so the EDGE stops
   at `FRONT` and not 0.2 m nearer — the edge was at 0.02 m from the eye with the haft at 0.22.
6. The step-in keeps an axe's shoulder a bit's width further off and steps BACK (≤2 m/s) when his shoulder is too near for the cut to
   be folded in (at 0.56 m the hand missed its path by 0.44).

**After (Axe_01, k=10):** edge vs your eye at contact 0-7° on 16 of 18 blows (25°, 86° the two left); edge vs travel median 10-27°;
hand on its path 0.04-0.08 m on most; the bit's edge 0.18-0.29 m from your eye; every cut landed.

## 2026-11-25 (later still) — more health, a little harder; the carry no longer follows you round

**Health and pace** (the owner: "make the farmers and paladin more health and a little harder of a fight" — fight tuning at his word):
`FARM_HP_K` 1.3 on every role's own hp (rounded: 3→4, 4→5, 5→7, 6→8, 8→10); FARM_BASE `windK` 0.87→0.84, `aggr` 2.4→2.6, `block`
0.15→0.2; the paladin (`MUT_KINDS.darkKnight`) hp 90→117, `aggr` 4.2→4.6. Measured, `fightread.js&secs=90` per minute: blows thrown
28.7→30.7, your kills 7.3→4.7, hurts you took 4.7→4.7. The paladin (`dkMove`, 40 s a mode, still/strafe/drift): swings 15/15/17→
18/12/16, landed 1/7/9→12/9/9 (one run each: noisy).

**The carry no longer follows you round** (the owner: "their weapons should [not] be twisting all over when they look different
directions its held how its held"). `farmCarry` held the weapon AT you whenever he was awake: as you moved round him and he looked
about, the wrist wound it round to keep it on you (the weapon never moves IN the fist; the wrist does). Now only a thrust is held at
you; the carry follows his chest's facing, eased (`u.fcyYaw`, dt·6). `tools/farmlook.js` (you circling 60 s, every armed man out of a
swing; `&old=1` puts the old carry back via `window.__bwCarryAtFoe` for the comparison): frames turning > 6° in one 2303→1372; turn
against his chest p90 566→348 °/s, p99 1037→866. What is left is in the full carry while awake (median 62, p90 322 °/s): the run's
arm pump coming through where the wrist's bend is capped (`FARM_BEND_MAX` 0.75 — the grip the owner asked for on 2026-11-24, handle
~132° off the forearm). Tried and reverted: a rate cap on the carry's wrist turn (5 rad/s) — it let the pump through instead of
cancelling it, 218 °/s median against the chest.

**The view cap (same day).** Square to his reach (Thales) put an axe's contact 64° off the line to you — above the picture on a chop,
beside it on a flat cut: it came at your eye from outside the frame. `FARM_EDGE_TILT_COS` caps the tilt. At 32° the cut runs along
his reach again (hand 0.2-0.5 m off its path, arcs 59-73°); at 50° (kept): arcs 68-86°, edge vs travel mostly 9-21°, edge vs your eye
≤ 20° on most contacts but 70-88° on the blows whose hand misses its path by > 0.25 m. The uncapped version measured best (0-7° at
the eye on 16 of 18) but was out of view. OPEN: in the close stills (`tmp-preview/farmer-edges-after.jpg`) some contacts show the
bit's FACE where the probe reads the edge within ~15° of the eye — not yet explained; check the probe's edge (local +X of
`u.farmTool`, measured per model by `tools/edgedir.js`) against a still before trusting either.

**Resolved: the face in the stills (same day, later).** The edge axis was right — the geometry says so for all six (`tools/edgedir.js`
FLAT: each head's / blade's thinnest axis is local Z, so the flat's normal is Z and the edge X). What the stills showed was the HIT'S
HOLD: measured frame by frame (`farmarc.js&frames=1`: flat-to-your-line-of-sight / bit distance / the setter's error / its target's
angle), edge-on (0-10°) up to the contact, then through the ~0.2 s hold (hitstop + the slow) the bit turned 50-85° flat to you. Two
causes, both mine: (1) the follow-through took over on the contact frame with a travel up to 90° off the line the cut came in on, and
the edge follows the travel — now the line in is kept through the hold and eased into the follow-through's (`_fikM.lerp(_fikI, …)`);
(2) 0.22 m from your eye, a bit sliding a few cm on through the hold turns that line 30-60° off your sight — now from the contact the
edge points from where the bit IS to your eye, easing back onto its travel (`kH`). The eye a cut aims at is also held from its
contact (`u.fikEye`): a landed blow knocks your view back. `farmEdgeSet` itself measured exact (0° from its target) throughout.
Also a probe bug: the second blow's stills fired right after the first's follow-through (`L.shDone` now).

**Final (k=10):** at the contact, edge vs your eye — axe 1-19°, sword 0-14° (sword combo 2's second cut 47°, 79° the outlier); the
close stills from your eye, flat to your line of sight: sword 2-8°, axe 13-18° (axe combo 1's second blow 34°). Edge vs travel 9-27°.
Arcs 68-106°; every blow landed. Sheet: `tmp-preview/farmer-edges-after.jpg`.

## 2026-11-25 (night) — the owner's video: Mesh2Motion's Sword_Attack and Idle_Sword on the garrison
"add this move for the farmers make sure they hold their weapons and swing like the video … fix his weapon holding … use the idle too
on farmers … make their skeletons and bodies be exactly like that video". Two Mesh2Motion exports (Mixamo naming, skeleton + animation,
GLB: `~/Downloads/exported-model-2.glb` = Sword_Attack → `swAtk`, `exported-model.glb` = Idle_Sword → `swIdle`) packed into the
farmers' own set (`NTAR_ONLY=swAtk blender -b -P tools/ntar_moves.py -- wong`; the GLB path is in creatures.md). The video was
`~/Downloads/D96A58A1-…mov` (a screen recording can't be read where macOS saves it — the owner moved it).
- `A.wcSwAtk` (clip `mSwAtk`): the axe's, hammer's and sword's `chop`, and the sword's `hook` (the brawler has no chop). Played as
  the capture swings it (NOT in `FARM_IK_COMBO`): the owner asked for the video's swing. `FARM_SWATK.hit` 0.28 — the overhead coming
  down in front at head height, 29 m/s (`tools/farmcombo.js&clips=mSwAtk`; 0.45, a guess, landed 0/8 at 0.52 m off your eye).
  `tools/farmarc.js&tools=axe&only=wcSwAtk`: 8/8 land, nearest 0.03–0.13 m, he stands ~0.9–1.0 m.
- THE BIT: `farmEdgeSet` steers by the HEAD'S OWN TRAVEL for this one (eased, `u.fswVel`) — a clip's arm is smooth; it was the IK's
  catching up that made measured travel jitter. Edge vs travel 6–35° (median per blow). Edge vs your eye at contact stays 47–87°:
  the video's chop comes DOWN past your face, and its bit faces down its stroke. Left so (it is the video's swing).
- THE IDLE: `gaits.idle`, `anim.idle` AND `first` are `mSwIdle` for every armed man — `first` is what a man standing guard plays
  (`mutStartPose`), and FARM_BASE's `first: 'idle'` is the garrison model's OWN idle (1.40 s, 42 tracks), not an alias of anything.
  `farmCarry` is off while it plays (`farmSwClipK` > 0.4): the video's hand holds the weapon, not the carry's wrist turn.
- THE GRIP: with the fist retargeted true, the handle still sat at the owner's 11-24 seat (~132° off the forearm): the axe stood up
  out of the fist at the guard. `farmSwSeat` turns the seat `FARM_SW_SEAT` 0.73 rad about the palm's normal (grip point held) while
  either clip plays (weights of EVERY action on those clips — the idle plays under its alias; the list is redrawn when late clips
  arrive, `u.fswN`), eased at 5/s; every other move keeps the owner's seat. Run for every armed man in `farmCarryAll`, out or not,
  and for XIII's four. Filmed at 0 / ±0.73 beside the video (`farmcombo.js&turns=`): +0.73 nearest on 4 of 6 frames.
- Hidden men (standing guard, not out) are `g.visible = false`: nothing of theirs runs in `farmCarryAll`; the seat turns when shown.
- Probes: `tools/swhand.js` (the fist against the GLB's, pelvis frame), `tools/swidle.js` (who stands in what, the seat, stills).

## 2026-11-25 (later) — every weapon man swings the owner's Mesh2Motion set
"the new swing i added for the farmers is the best yet adjust the other moves accordingly they are horrible". The rest of the owner's
sword set (`~/Downloads/exported-model-3.glb`, split by `tools/glb_split.py` into /tmp/scourge_src) packed into the farmers' own set:
`NTAR_SRC=/tmp/scourge_src NTAR_ONLY=mSwB,mSwC,mSwCombo,mSwDash blender -b -P tools/ntar_moves.py -- wong` (KEEP_YAW for all four).
- `wcSwC` (Sword_Regular_C, hit 0.175), `wcSwCombo` (Sword_Regular_Combo, hit 0.087 + more 0.419), `wcSwDash` (Sword_Dash, 0.206,
  hold/minDist 2.5 like the old leaps), with `wcSwAtk`: every axe/hammer/sword man's cut, string, swipe, spin, leap, punch, jab, hook
  (`FARM_MOVES`), and the spearman's cuts (his thrust and lunge kept). `FARM_SW_SET` gives them the clip-driven edge
  (`farmEdgeSet`, to their LAST contact); `farmSwClipK` the video's grip and no carry. The laid-out combos (`wcCombo1-3`,
  `farmSwingIK`) are no longer thrown. `mSwB` (Sword_Regular_B) is packed, unused: its blade is fastest on its last frame — half a cut.
- Contacts with the grip turned: `tools/farmcombo.js &clips=… &seat=0.73`. Retimed after a live test: Regular_C at 0.40 (low, close)
  landed 0/7 → 0.175 4/6; the combo's third pass (0.963, the clip's end) fell 1.8 m short → dropped.
- Live (`farmarc.js &only=wcSwC,wcSwCombo,wcSwAtk,wcSwDash`): combo 6/6 both cuts (0.07-0.14 m), the big cut 8/8, Regular_C 4/6.
  The dash needs you 2.5 m+ off: not seen in these runs. Natural fight (`fightread.js`): blows 46/min (was ~30: shorter clips),
  hurts 4.0/min (4.7).

## 2026-11-25 (night) — Daniel Vicente's "Medieval Props" in the first castle (`assets/castle-props-c.glb`)
"add the big tree from this prop and maybe one little tree in the first section of the castle. spread the rest of the props around the
castle but make it make sense and be breakable make the old breakable have chemistry with them"; then "make sure trees have their
planters in the castle".
- PACK (`~/Downloads/medieval_props`, CC-BY-4.0, README): `scratchpad/medsplit.py` in Blender — three of its meshes were several props
  (the crate/barrel/pot set, the tub and a pail, bowls and plates): split by loose parts and grouped back by overlapping plan boxes
  (2 cm); and THE TREES ARE THREE PIECES EACH in the pack's own layout — the trunk, its crown (the "willow" is the big tree's hanging
  green, the "bush" the little tree's leaves) and a round planter (the "plates") — joined back as `MP_TreeBigFull`/`MP_TreeSmallFull`.
  `gltfpack.py --tex 512 --normal-tex 256 --drop-mr --keep-uv` then `tools/glb_fixtex.py` (gltfpack left four textures naming the
  dropped metal/roughness images and the transmission's — GLTFLoader: "Cannot read properties of undefined (reading 'uri')"). 2.1 MB.
- KINDS (`CP_KINDS`, src 'c'): mpBarrel/mpCrate/mpPot/mpTub/mpPail/mpBowls/mpPlate/mpDish (wood, clay), mpStall (wood boards), mpWell,
  mpFountain (`stone`, new in `CP_MAT`: brk 7.5, the gargoyles' crack and smack), mpTreeBig (7.5 m) / mpTreeSmall (4.2 m) FIXED: never
  broken, no proxy (the crown would catch swings and throws), you and the men held off the PLANTER's rim (`trunk` 1.57 / 0.82),
  spaced and fitted by it (`cpFits`, `cpUnitCrush`, `cpPushPlayer`), exempt from the street-only roof rule (the crown is over the
  eaves anyway). MATERIAL TRAP: the well's and fountain's came in BLEND (the source's glass water): cut by `alphaTest` to nothing, and
  three loads a BLEND material with `depthWrite` false — drawn behind the paving. Only `leaf` kinds are cut; every 'c' material writes
  depth. A missing third file no longer takes the whole castle's props with it (`cpMakeKinds` skips a kind whose file is absent; the
  kit waits for c or its failure).
- SCENES: `market` (the stall, a full produce crate, melons, the new pot and an old, a box with bowls on it), `well` (pail, tub, an old
  bucket, a barrel), `fountain` (pail, barrel), `treeBig`/`treeSmall`; the new barrel/crate/pail/pot/bowls/plate mixed into the old
  `barrels`, `crates`, `pottery`, `table` picks and the singles. The trees and the fountain are laid FIRST (`A.first`, before the wall
  strip — after it a crate already stood where each would go), each at the first spot down the first stretch clear of the gate, doors
  and fires with open, level paving round its rim (`fortPropAnchors`), in order (big tree, little tree, fountain).
- Result (`tools/cptrees.js`, `castleProps&site=fort&back=8`): 12 scenes / 33 props — both trees in their planters, the fountain, the
  stall, the well. The layout's seeded draws shifted with the new kinds, so the old scenes moved a little too.

## 2026-11-25 — the scan's fixes to the props; bodies against them
- `solid: true` (stall, well, fountain): a walker is pushed round it in `cpUnitCrush` as he is round a tree, instead of
  breaking it by walking into it — the scan's fight had the garrison flatten the market stall and the well on their way to
  you. Only a blow, a kick (wood only — `KICK_PROP` 7.0 against `CP_MAT.stone.brk` 7.5) or a body thrown hard breaks them;
  `cpRagHits` asks the material's own `brk` now and never breaks a `fixed` one.
- THREE MORE THINGS BROKE THE FOUNTAIN, found by `window.__cpWhy` (set it to `[]`: `cpBreak` pushes the kind, the force and its
  callers; `cpRagHits` the body's kind, fling, hips' and joint's speed). (1) A man falling dead beside it: a limb at 5 m/s was
  force 9 against stone's 7.5 — a `solid` prop now asks the BODY's speed, its hips at 7.5 m/s or more (a kick's kill, the dark
  knight's fling, the shot), not a joint's. (2) A man who died at its rim: his joints are put out of it in his first frame and
  that displacement read as 8-18 m/s — nothing counts in a body's first 0.15 s. (3) Any blade: `glassStrike` fed every
  `onImpact` a flat 12 — a castle prop's proxy (`cp: true`) now gets `5 + digPower * 9`, so a click breaks wood, clay and sacks
  and the stone wants a third of a charge; below it the stone answers with `sfxGargSmack`. After, `scan.js &secs=60`: solid
  ones broken none, walkers held against one none.
- One fountain and one well a castle: the strip loop could draw the scene again after `fortPropAnchors` had laid one.
- A RAGDOLL IS HELD OUT OF THEM (`cpS` in `updateMutRagdoll`, the site from `cpSiteOf(r.fort)`): the fixed and solid props
  within 5 m of the hips, found once a frame; each joint pushed out radially — a tree's planter radius (`trunk`) up to 12 % of
  its height and 0.28 of it above (the trunk), a solid prop's `max(hx, hz) * 0.85` to its top. The speed INTO it comes back at
  0.3 and the speed ALONG it is kept at 0.8, so a body slides round a well; the castle's own stone (`keepWallNear`) still turns
  the whole velocity back at 0.3 — left alone, it was measured as it is.
- Farmers asked for a `roar` clip they do not have (`mutIdle`'s flourish; silent no-op, one warning a session): aliased to
  `rBeat` in `FARM_BASE.alias`.

## 2026-11-26 (later) — a man dying on his feet is hit where he is
"i cant hit the knights alot when in there death animation": the armoured farmers' standing death (`farmZDie`) was tested in
`zDieStrike` by `meleeSkin`/`meleeT` — the living's upright capsule on `u.g.position`; folding to his knees and over, he was not in it.
Now the aim line against his big bones as the clip has them (head, chest, hips, arms, hands, legs, feet) at 0.36 + 0.12·P. Measured
(`tools/zdiehit.js`, every kill forced to the standing death): 0.3 s, 0.8 s and 1.4 s in (chest 1.13 → 0.54 m up) — HIT each time.
(The ragdoll's own hit test, `digImpactCore`'s "the dead" by joints, was fine; `tools/knightdead.js`, `r.hitN`.)

## 2026-11-26 (night) — the first castle cleared, boards not spikes, walk through them, planters to stand on
The owner: "the fountain the well and seed bags from the castle first section can go. make the breakables more realistic pieces its
just ai spikeyness right now … move the trees closer to the middle and have it so you can walk on the planters the trees shouldnt
block the lighthouse view when you step in … need better wood breaking sound effects. make it so i walk through any breakable".
- Fort scenes: no `well`, `fountain`, `sacks`; anchors' `sacks` → `crates`; any `/sack/i` kind refused in `cpLayScene` for 'fort'.
- **Wood breaks into BOARDS** (`cpPlanks`): the old pieces were patches of the prop's surface triangles (long triangles across a
  bin made spikes, hollow behind). Now 6-14 boxes the prop's own width/depth/height (staves upright for a barrel), a hand wide, a
  thumb thick, plus 4-7 splinters, each wearing a narrow strip of the prop's own UV span (its wood). `window.__cpShells` for the
  old. Non-wood keeps shells with triangles longer than ~0.55 of the prop's half-size dropped.
- **Sounds**: recorded wood from the owner's library (`/Volumes/T7 BLACK/Drums/sound/physics/wood`, 11 files → `assets/wood-crate-
  break1-5`, `wood-plank-break1-4`, `wood-furniture-break1-2`, ~150 KB): crates/boxes, furniture, everything else planks. NOTE: these
  (and `door-locked`) look like Half-Life 2's sounds — told the owner to check the licence before shipping.
- **Walk through**: `cpPushPlayer` no longer stops you at a breakable — it breaks (7.5) as you walk into it. Trees: their planters
  are a FLOOR (`cpPlanterTop`: the rim's outer ring, measured 0.48 m on the big tree; a step up of ≤ 0.52 is taken) and the trunk
  (0.28 of `trunk`) is what is solid once you are on or stepping up.
- Trees placed further down the street (t 0.42-0.85 / 0.3-0.95) and nearer its middle (1.1-3.0 m off) — out of the view through the
  gate. The small tree found NO spot in that band in the probe (`tools/cpbreaks.js`): only the big one stands. If the owner wants
  it back, widen its band or relax `fortAnchorAvoid` there.

## 2026-11-26 (late) — the braziers; the tree to Castle XIII; wood that lands like wood
Forwarded from the Scourger session (the owner's words): "make these lanterns look way better and be breakable make hitting guys into
these sets them on fire for a sec and does the fire damage have them make a taking damage sound when this hapen too. they can be
kicked in. move the tree near the door to the second part of the church. improve the breakables again as well."
- **Braziers** (`fortBraziers`, `makeBrazier`, `brazierTopple`, `brazierTick`, `brazierBurn`, `brazierStrike`): the five in the
  first castle's street were a flat orange disc on a baked tripod. Each is its own group now (not baked; 25 meshes): a lathed
  hammered bowl with a rolled lip, a stem with a collar, three splayed feet, sixteen coal lumps each with its own emissive heat, its
  own `keepFirePoints` flame and its pooled light (`lamp.base`). Knocked over by your swing (aim line within 0.55 m of its bowl,
  `digImpactCore` before `castleStrike`), a kick (in reach in front), a ragdoll joint through its bowl's height at ≥ 1.2 m/s, or a
  living man DRIVEN into it (a `flinchPush` over 1, a recoil, down, or > 2.6 m/s): it tips about its foot along the push in 0.5 s,
  its flames go out, its coals become `cpAddBody` pieces thrown along and cool, its light fades over 1.5 s, and it stops blocking
  (`prop.r` 0). A living man driven or thrown into a STANDING one burns: `st.burn` 1.5 s (the flaming weapons' own flames and
  trickle), half a point at once, `sfxFlameSear` + his hurt cry (`sfxMutHit`, `farmVox('hurt')`); once per 0.9 s.
  `tools/brazier.js`: kicked → over, light fading; a farmer shoved in → burning, 5.0 → 4.32 hp, the brazier over. Not saved: a
  load stands them up again.
- **The tree** "near the door" is out of the first section (`fortPropAnchors` lays no trees unless `window.__fortTrees`) and is the
  first scene of Castle XIII's court (`CP_SITE_DEFS.c13.scenes`). READ: "the second part of the church" was taken as the castle's
  second section, Castle XIII — if the owner meant the undercroft's church, it is not a props site and needs its own anchor.
- **Wood landing**: pieces knock with the owner's library's recorded plank/box impacts (`woodImpactHard` ×5, `woodImpactSoft` ×2,
  7 files, ~60 KB) in `cpKnock` instead of the synth tick.

## 2026-11-26 (late) — everyone drops lifeless
The owner, again: "bodies need to just die when they die they keep sliding around on the ground fix this now ive asked a million
times and the mutants on the beach fly into the sky sometimes when dying everyone should just drop lifeless". In `mutRagdoll`, after
the blow's spin: an ordinary kill (not shot, fling, mace or a kick's kill) keeps 0.42 of its throw and spin across the ground and
`min(v.y·0.35, 0.6)` up — the SPIN was what sent a tall mutant's head upward; the mace's sideways crush 0.55 and lift ≤ 1.6. No
muscles (`__musNone` default 1) and no staggers (`__bwStag` 0): the hold-and-stumble of the day before is off, by the owner's word.
Down: `dK` 0.8 → 0.05 by 0.33 s; asleep at 0.9 s down. `deathlab.js`: katana kills down in 0.3-0.6 s, 0.6-1.1 m from where they
stood, still by 1.1-1.4 s; nothing rises over standing height. The dead-body hit test widened to 0.55 + 0.2·P ("i cant hit the
farmers in their death animation"). Knocked-down farmers' ankles through the rise 0.02-0.18 m (`tools/knockrise.js`).

## 2026-11-26 (latest) — the braziers made to look like braziers; the stall turned round
- "MAKE THESE BRAZZIERS LOOK WAY BETTER" (a close still of the first rebuild: a flat hoop, flat yellow polygons, a stick): `makeBrazier`
  now — a hammered-iron canvas picture (`bzIronTex`: dents, scale, rust; not metal, there is no env map) on a smooth 28-sided
  LATHE bowl with a rolled lip, a thick band and eight rivets round its waist, a TWISTED stem (a 12-row cylinder turned 9 rad up its
  length — `setX`/`setZ`: three r160 has no `setXZ`, and that one call THREW INSIDE castle.glb's parse and built no braziers at all),
  two collars, three `TubeGeometry` legs curling out to flattened ball feet; a domed coal bed and ten lumps lit by an emissive CRACK
  picture (`bzCoalTex`: black lumps, orange-yellow seams), breathing (`coalMat.emissiveIntensity` in `brazierTick`); and real fire —
  `flameEmit` into `flameWorld` (the flaming weapons' tongues: 70 a second within 14 m, 30 to 32 m, 8 % of them embers), the old
  `keepFirePoints` card kept small (k 0.7). Knocked over, the dome and the fire go and the coals cool. `tools/bzlook.js`.
- "rotate this around so the desk faces the other way": the first castle's market stall (`mpStall`) is laid at `yaw + π`
  (`cpLayScene`, fort only).

## The breakables quieter; the owner's tree and boxes on the first square's left side (2026-11-26)

- **Volume**: every castle breakable's sound (its break, `cpBreakSound`, and its pieces' knocks, `cpKnock`) now goes through a
  fader of its own, `CP_VOL` 0.62 (`cpSnd` sets `cpScope`; `sfxOutBase` hands out `cpBus`, the way footsteps use `stepBus`).
  Tune that one number. The brazier's iron (`metalHeavy`) is not on it.
- **The square's left side** (entering from the gate, walking -z, -x is left): the row of three chained doors at about
  (-16.7, 22.8), (-18.4, 15.6), (-18.2, 19.4) and the fire at (-13.7, 12.5). Its paving was bare because the wall strip keeps
  3.4 m off every farmer's door (`CP_SITE_DEFS.fort.avoid`). Two `crates` anchors at x -14.8, z 20.4 / 17.6, normal +x, now
  stand there. A third at z 14.6 does not take, because it is too near the fire.
- **The big tree** where the owner stood (FEET -11.23, 10.50, LOOK 1.95 rad): the corner he faced is the fire's own spot and is
  about 1 m off the wall at x ≈ -15.7, so the planter (trunk 1.57, `cpFits` asks trunk×1.05 open and keepWallNear trunk×1.1) does
  not fit there. `tools/fortspot.js` maps where a big tree fits (T) and where a crate fits (c) on that side. The anchors try four
  spots within a metre of each other; (-13, 10) is the one that takes, about 1.8 m ahead-right of his feet, 3 m from the fire.
- `tools/fortmap.js` dumps the first castle as text: the street spine, the doors, the fires, every prop laid, a 1.5 m grid of open
  and avoided paving, the anchors' results, and stills from his spot and of the door row. Exports added for it: `cpSiteDefsS`,
  `fortAnchorAvoidS`, `fortGeoS`, `cpFitsS`.
- The position overlay's "castle" frame is FORT_X/FORT_Y/FORT_Z (`whereEl`, ~line 995): his FEET numbers are local to that.

## The owner's brazier model; none clipped in anything; its break sound (2026-11-26)

The owner's words: "use this for the braziers make sure they dont spawn clipped in anything and make them on fire. give them a break
sound too". The model is "Brazier" by Helley (Sketchfab, CC-BY-4.0; README credit). `tools/brazier_pack.py` (Blender, `-b -P`)
turns `scene.gltf` (2048² maps, ~19 MB) into `assets/brazier.glb`: colour 512 JPEG, glow 256 JPEG, normal and metal/rough maps
dropped (metal 0, rough 0.85), feet at y 0, centred, 1.73 m tall, 0.85 m across the legs. Then gzipped like every other .glb
(195 → 116 KB).
- **Swap**: `bzLoadModel` (`bwGlb`, from `buildFortLife`; preloaded with a castle checkpoint) → `bzDress(B)` per brazier. It
  clones the scene with its own material per brazier, so each one's logs cool alone. The material is metal 0, emissive white over
  its own emissive map (only the logs glow), `retroTex` on both maps. The drawn brazier is GONE (the owner: "take out the old claude brazier tho"):
  `makeBrazier` now builds only the group and ten coal lumps, hidden in the cage, that `brazierTopple` throws out. `bzIronTex`,
  the dome and `coalMat` are deleted. Until the model is in, a brazier shows nothing: its flame cards are hidden and
  `brazierTick` emits no fire (`B.model`). The fire is `fireY` 1.34 (on the logs, inside the cage) and
  `fireR` 0.16. The flame cards are lifted to match; the light is at 2.05. `B.logMat` breathes like the coals and joins `B.dying`
  when it goes over. Fire was made fuller (90/36 a second near/far, bigger and longer tongues) so it shows over the bars.
- **Not clipped**: at `buildFortLife` time the castle's walls are NOT indexed (`FORT_SITE.walls` is null), so nothing could ask a
  wall. `bzSettle` runs once from `cpBuildSite('fort')` as soon as `D.ready()`, before any prop is laid. `bzSpotOk` asks for:
  level floor and open sky all round the feet (0.5 m ring), no wall within 0.6 m from 0.1 to 2.2 m up (`keepWallNear`), farmer
  doors ≥ 2.2 m, no door face within 1 m (`cpFeatNear` + `cpFortDoorMats`), the gate's 8 m and the back door's 5 m, and other
  braziers ≥ 4.5 m. A brazier that fails moves to the nearest spot that passes (rings of 0.25 m out to 3.5 m; at each ring, the
  spot nearest the street's middle). `bzMoveTo` moves the group, `F.c`, the lamp, `fortLife.props[i]` and `fortAir.fires[i]`.
  Measured (`tools/bzmodel.js`): four kept, one moved 0.25 m, none stuck. Props are laid after and keep 2 m off them.
- **The tree's anchors keep 3 m off a fire** (2.4 let the willow's crown hang over the flames). So the owner's tree is now at
  about (-13.5, 9), not (-13, 10).
- **Break sound**: `sfxBrazierBreak` layers metalHeavy, metalHit (low), metalRattle (the cage), woodCrateBreak (the logs) and the
  sear. `sfxBrazierLand` plays a low metalHeavy plus a scrape when it hits the paving (tipT crossing 0.5 s). Both go through
  `playSampleAt`, NOT the castle breakables' quieter fader.

## No boxes in the middle of the fight (2026-11-26)

The owner's words, with a still of a crate with a box on it standing in the open paving among the farmers: "take out the boxes in the
middle of the fight".
- That stack (crateRoped + box1 at about (-1.6, 16.0), 1.8 m from the street's middle line) was laid by the WALL STRIP, not by
  the street anchors: the strip found some edge out there. So the rule is on the items. In `cpLayScene`, the first castle refuses
  any `crate|crateRoped|crateOpen|mpCrate|box1-3` whose spot is within 3.2 m of `FARM_SPINE` (`fortMidD`, castle frame). What
  stood on one goes with it, and a scene left with fewer than two is not laid. `produceCrate` (the market's) is not on the list.
- The street's own anchors (`fortPropAnchors` `cyc`) lost their barricades (a crate across the street every few metres) and their
  crate stacks. They keep barrels, a table, and barrels where the 'store' was (a store is a crate with a box on it). The stores
  beside each fire (the other `fortPropAnchors` loop) and the crates by the chained doors stay.
- Measured after (`tools/fortmap.js`, BOXES line, each box's distance off the middle line): nearest a crate stack at (1.4, -4.5),
  3.7 m off the middle against the east houses. Every other box is the market's produce crates or the door-row stacks at 8-10 m.

## 2026-11-27 — you could walk into the big tree's trunk (first castle)
The owner: "MAKE SURE I DONT CLIP THROUGH THE TREE IN THE CASTLE". `tools/treewalk.js` (fortboot; every `mpTree*` prop: the trunk read
off the model, then walked into from 16 ways by the real keys — walk, run, slide, jump — against the drawn trunk).
- **The tree is in the FIRST castle** (`mpTreeBig` at about 7.2, -1186.5), not Castle XIII. In this headless run XIII's court laid
  only singles, and the first castle has a tree. The notes above say otherwise; trust the probe.
- **Cause 1: the trunk is not at the planter's middle.** The collision was a circle of 0.28 × `trunk` (0.44 m) round the PROP's
  origin. The model's trunk stands 0.81 m off that middle (radius 0.29–0.35, three heights), so the old circle covered a sliver and
  you walked into the rest from its far side. Now `cpTrunkLocal` reads the trunk off the model once per kind: the parts that reach
  down near the rim (not the crown's fronds, not the planter), at knee/chest/head bands, each band a circle on its own wood's
  centroid, as wide as its furthest point. `cpTrunkCircles(P)` puts them in the world through `P.yaw` (the same rotation as
  `cpPushPlayer`'s boxes). Checked against the scene: the circle's middle matches the drawn trunk's (6.89, -1185.76) exactly.
- **Cause 2: the per-frame push cap.** `TAV_FIX` (0.09 m) caps a frame's corrections, and a run moves 0.095 m a frame (a slide
  more), so a run crept in: 0.11 m from the old centre. `cpTreeHard` runs AFTER the cap, uncapped, for `K.fixed` kinds only, at
  the three callers that cap (fort, XIII, throne room).
- After: nearest the trunk's middle 0.59 m from all 16 ways in every mode (= trunk radius + `FORT_BODY` 0.26), never inside.
- Not changed: men and ragdolls (`cpUnitCrush`, the ragdoll's `cpS` pass) still use the planter / 0.28 circle round the origin.
  If a body or a farmer is seen inside the trunk, give them `cpPushTrunk` too.

## 2026-11-27 — the push cap never less than your step (`fixCap`)
The cap on a frame's corrections (`TAV_FIX` / `CAT_FIX`, 0.09 m: "a shove, not a snap", against two pushes throwing you 0.7 m) is
now `fixCap(base, move)` = the larger of the cap and 1.2 × the step you just took. A run is 0.095 m a frame and a slide 0.11, so a
correction capped under the step let each frame keep a little of it: anything held only by a push (a tree's trunk, a stall, the
well, the throne room's tables, the castle's life props) could be crept into at a run. Applied at the tavern, first castle, XIII,
throne room, the catacombs and the sea keep's island. A teleport frame (move ≥ 0.5) is still left alone, and a deep overlap still
eases out at the cap.

## The pieces meet each other and the props still standing; they come to rest (2026-11-27, `cpContacts`)

- `cpContacts(dt)` after every `cpTick`: each live piece is a capsule along its longest half-extent (radius the mean of the other
  two, ≥ 2.5 cm; mass its volume × `CP_DENS`). Pairs (not both asleep, same site, AABB reject) are separated by their masses (a
  sleeping piece counts as 1e6), take a normal impulse (restitution only over 1 m/s) and friction, are turned by half the angular
  term (`invI` is per unit mass), and a knock over 0.6 m/s wakes a sleeper. `onBody`: a piece lying on another (normal y > 0.55)
  may sleep like one on the ground. Wood on wood over 1.2 m/s is `cpKnock`ed.
- Against standing props (`site.props`, not dead, not the piece's own `whole`): a cylinder (`hx/hz × 0.85`, a tree's `trunk`), its
  top `P.y + kind.h` or `cpPlanterTop`; on the top it lands (v.y × -0.15), off the side it bounces (×1.3 of the radial). A piece over
  4.5 m/s with mass over 0.03 breaks a breakable (`cpBreak`, not solid, not fixed, not stacked).
- **Nothing ever came to rest** (measured, `tools/cpstack.js &old=1`: 0 of 13 asleep after 4 s, before the contacts too): small
  lumps rock on their corners because the floor's corner impulses put back the spin the damping takes. Two fixes in `cpStep`/
  `cpTick`: rolling resistance under 0.5 m/s, and a piece slow on the ground (middle under 0.35 m/s horizontal, 0.6 vertical) for
  0.6 s is put to sleep however it rocks (`b.slowT`). After: all asleep at 4 s; no pair inside another; none inside a prop.
- Cost: `cpContacts` on a settled heap ~0.005 ms (wall clock).

## 2026-11-27 — no tool held sideways (the owner, of a gate farmer talking: "he hold the axe sideways … also fix this sideways thing with the other farmers ive seen them do this too")

`tools/farmhold.js` (`&where=gate|fort`): every armed man out of a swing, per clip — the haft's elevation and SIDEWAYS (within 35° of
level and across his body, |haft · his right| > 0.6). Before: the gate's two in `rShake` (the talk) −13°, 100% sideways; pacing in
`mHWalk` 12°, 90%. The street 49-54°, 0-9% in every clip the carry holds — except the guard idle `mSwIdle`, 33°, 59%.
1. The gate's two are not the street's (`GATE_FARM.units`): nothing held their tools, which sat wherever the clip put the fist.
   `farmCarryAll` now runs `farmCarry`, `farmEdgeSet` and `farmSwSeat` for them — NOT `farmArmSmooth`, which would damp the talking
   arms `updateGateFarmers` gives them (another session's).
2. The guard idle: `farmSwClipK` no longer counts `mSwIdle` (the video's swings still do), so in the idle the seat is not turned
   square through the fist and the carry holds the tool: square through a fist whose forearm points forward is ACROSS the body.
After: gate `rShake` 53°, 0%; `mHWalk` 51°, 0%; the street's `mSwIdle` 48°, 0%; every clip 0-9% except `bLeap` (the leap out, 49
frames, 27%). Still: `tmp-preview/gate-farmer-axe-held.jpg`.

## Kicked, a brazier breathes fire (2026-11-27, `brazierJet`)
The owner: "make kicking the braziers shoot a flame at enemies whichever direction its kicked". The kick that topples one (`kickStrike`'s
brazier branch) also starts `B.jet`: 0.7 s of flame (`flameEmit` into `flameWorld`, 150/s, 6.5-10 m/s along the kick, a little spread
and rise) out of the bowl's mouth (which sinks as it goes over), `sfxFlameSwing` + the sear + a low `katSwing` roar. Every 0.08 s every
living man ahead of the mouth within the jet's reach (4.2 m, growing over its first 0.25 s) and width (0.42 + 0.22 per metre + his
body) catches: `brazierBurn` (its own 0.9 s rule, the burn, the hurt cry, 0.5 off). Measured (`tools/bzjet.js`): a farmer 2.5 m out
caught, burning. A swing or a body knocking one over does not jet (only the kick).

## 2026-11-27 — the first castle on Jolt (`JPH`, the pilot)
The owner, after asking what Half-Life 2 used (Havok, never released; the Source SDK's movement code is licensed only for Source
mods): "ALL YOU SAID WHERE IT WOULD CLEARLY HELP DO. MAKE PROPS ABLE TO BE PICKED UP AND THROWN AS WELL", then "DO IT AT THE CASTLE
FIRST FARMERS FIGHT".
- **Jolt Physics 1.1.1** (`vendor/jolt/`: `jolt-physics.wasm.js` 0.97 MB + `.wasm` 2.0 MB + LICENSE, MIT; npm `jolt-physics`, the
  author's own JS build). Loaded by `jphLoad()` (a dynamic import, never at boot) when the castle's loading steps run.
- **Loading steps:** `warmStep('castle physics')` loads it and holds the chain (`warmHoldFor`) until it is in, then
  `castle physics mesh` → `jphSiteBuild(FORT_SITE)`.
- **The world:** two object layers (`JPH_STILL` static, `JPH_MOVE`), gravity −9.81, stepped at a fixed 1/60 (≤3 a frame) from
  `cpTick` (`jphTick`). Its origin is the castle (`JPH.o` = FORT_X/Y/Z), so single-precision numbers stay small. Every position in
  and out goes through `jphBody` / `jphRead`.
- **The stone:** ONE static `MeshShape` made of the wall index's own triangles (`FORT_SITE.walls.v`: every wall and every floor with
  ny > 0.55 — not medium slopes, not steep tris shorter than `KEEP_WALL_MIN`). 174,779 triangles in 315-352 ms headless, behind the
  black. Doors are in it as they stand (a body sees a farmers' door as shut).
- **Props** (`jphPropsMake`, once both the site and the mesh are in, wherever you are):
  - `JPH_PICK` kinds are dynamic: a convex hull of the kind's own vertices (`jphHull`, ≤ ~220 points), density per material
    (`JPH_DENS`, hollow: wood 180), laid asleep.
  - The rest are a fixed box (stall, well, fountain, carts, table, leaning wheels). Trees are left to `cpTrunkCircles`.
  - A dynamic prop is drawn from its body (`P.q`, `cpPropMoved`: instances, lumps via `f.L`, proxy, `P.box`).
  - A hard stop breaks it: Δv over `CP_MAT` brk × 1.15 from a speed over brk → `cpBreak(P, Δv × 1.6)`. Δv > 1.2 is a thud.
  - `cpBreak` → `jphPropGone` (the body out, its neighbours within 1.5 m woken). `cpDrop` on a body just wakes it.
- **Picked up / thrown:** each dynamic prop is an interactable ('Pick up barrel' …) on its proxy, through the game's own
  `grab` / `throwHeld`. Held, `jphHoldStep` sets its velocity toward the hold point (×12, ≤14 m/s), so it still meets the walls in
  your hands. Let go, it takes `prop.vel` (thrown, scaled down for tall things) and `angVel`. A held prop is not walked into
  (`cpPushPlayer`). Walking into an unheld one still breaks it (11-26's rule).
- **Pieces:** `cpAddBody` in the fort makes a Jolt box (CCD `LinearCast`); `cpJoltPiece` draws it from its body, knocks
  (`cpKnock`), breaks a dropped whole thing (`b.whole`), fades after 40 s asleep. `cpContacts` skips them.
- **Boards:** the wooden props' boards (`shatterStore` → `debAdd`, the wreck's pool) are Jolt boxes too while you are in the fort
  (`d.jb`, drawn in `updateDebris`, removed in `debRemove`, skipped by the quiet pre-settle).
- **Laid clear of the floor:** a board or piece begun with its middle under the paving was pushed out DOWNWARD (one 0.42 m under
  the court), so each is lifted until its lowest corner is over `floor` / `D.floor`.
- **You:** a kinematic capsule (0.55 half-height, r 0.3) moved to your feet + 0.85 each step, which shoves pieces aside.
- **Bodies:** after `ragCeil`, `ragJolt(r)` rays each joint's move this frame (`r._y0` → now) against the STATIC layer only
  (`jphRayStill`, `SpecifiedObjectLayerFilter(JPH_STILL)`). Crossing stone, the joint goes back to just short of the hit and stops.
- **Measured** (`tools/joltfort.js`):
  - Build 174,779 tris / ~330 ms.
  - 21 dynamic + 1-2 fixed. Still: 0-2 awake, ≤ 1 mm moved in 3 s.
  - Held while turning 90°: ≤ 0.10 m off the hold point. Thrown at a wall 2.1 m off: broke, ~60 boards.
  - A barrel broken: 62 of 63 pieces Jolt, 0 wall crossings, 62 asleep at 5 s.
  - Frame mean ~4.2 ms, worst ~13.7 ms headless.
  - `bodysweep.js &room=fort&n=8`: whole body through a wall 0/8, under a floor 0. The 2 limb crossings were on a scene mesh,
    not the castle's stone.
- **Open:** your own walk is still the old clamps (Jolt's `CharacterVirtual` would move it onto the mesh); the mesh lacks medium
  slopes, short risers and opening doors; only the first castle.
- **(same night) `ragJolt` only for a fast move ACROSS.** Asking every joint's whole move froze joints on the paving: a lying body dips a
  hair into the floor each frame before the floor pass lifts it, so the ray met the floor and the joint was put back and stopped, while
  its neighbours went on and the solver tore the body between them ("the bodies are flying all crazy"). Now it casts only the
  level part of the move, at the joint's current height, and only over max(0.05, 0.35 × radius) a frame; up and down are left
  alone. One ray object (`_jrF.ray`, set in place) instead of three allocations per cast.

## Farmer blows land on the face, the spin on its last slash (2026-11-28)
The owner: "the farmers hits need to be tuned the final bosses animations match up better with connection … one of the farmers spin hits hits me early while he spins it should only be the last slash".
- `tools/farmface.js` (stood in the fight, every swing's weapon — fist to tool tip, 7 points — against the point 0.25 m ahead of the lens): by `blowLands` 13 blows landed with the weapon a median 0.72 m off that point, 5 off screen. **Filter `u.st.foe` swings in any such probe** — the men's blows at each other (and the dark knight's) read as 18 m "landings".
- `farmLands` (FARM_BASE `landFn`): the king's rule on the weapon — within `FARM_FACE_R` 0.42 of the point `FARM_FACE_AHEAD` 0.25 ahead of the lens, ahead > 0.06, on screen. Leg blows (`A.limbs` with an index ≥ 2) and blows at a foe keep `blowLands`. After: landing points 0.20-0.42 m off the face.
- `wcSwCombo` (every weapon's spin / cutC / swipe) is ONE contact now, its last slash (0.419); the 0.087 contact came while he was still turning.

## Castle XIII furnished like the first section (2026-11-28)
The owner: "every section of the castle except the throne room should be furnished like the first section everything near the sides so you can walk through. i like the first castle sections prop placement".
- **Castle XIII never had a scene.** `cpBuildSteps` only advanced `si` (the scene list) on a success, and c13's list starts with `treeBig`, which fits no spot (`c_open_mpTreeBig`): every one of its spots tried the tree, 0 scenes, 9 singles. A scene that misses 12 running now gives way (not in the fort: its layout is left exactly as it lays — 26 props, 10 scenes, checked).
- c13 takes the fort's rules: its scenes and singles, `max` 18 / `singles` 12, `sky` (the street's edge as well as walls), `fightOnly` (never under an arcade or in a doorway); its `avoid` keeps the arrival→throne path clear as before. `tools/probes.js cpMap&site=c13`: 70 props, 18 scenes, all on the edges.

## Player movement on Jolt — the first castle pilot (2026-11-28, `JCHAR`, `jcharStep`)
The owner chose "Player movement first" for the Jolt revamp, and "improve movement where seemed necessary".
- The castle's walk was the tavern's (cells + wall faces; an illegal move turned ±80° or was PUT BACK — a dead stop on nothing). Now, in the fort only (`jcharOn`: `inFort && JPH.cap && !window.__jcharOff`), Jolt's `CharacterVirtual` takes the frame's horizontal move: capsule `JCHAR_R` 0.26, feet to just over the eye (`mShapeOffset`, resized on crouch via `SetShape`), against `JPH_STILL` only (the drawn castle + the doors, which are kinematic on that layer now), `ExtendedUpdate` on the ground (stairs to `FORT_STEP`, stick-to-floor 0.45), `Update` in the air.
- **The vertical stays the game's** — jump arc, hang, landing spring, step ease — the character's height is set from `camBaseY` every frame, and it hands back `groundY` (its ground when supported, else five Jolt rays down). Down a stair it lowers the eye with the body (no string of small falls).
- `fortClampPlayer` (a blow's shove) runs the same step at 1/60. `cpPushPlayer` / `cpTreeHard` still run after (breakables walked through and broken, trunks). `fortMaskAt` is the last word.
- `tools/jcharwalk.js` (same seed both ways, 4,800 frames): eye through stone 0 / 0, dead stops 365 → 275, cost 0.01 ms a frame.

## A kick on a man held in the gold (2026-11-28)
"make it so on a kick causing a death blow on someone immobilized they shatter too even bosses. keep farmers the same". `kickMan`: a farmer (`u.farm`, `u.gf`, a farmer kind) goes to glass on any kick in the gold; anyone else, bosses included, only when `hp <= KICK_DMG`; stone kinds never. `kickShatter`'s cell grows with height (0.22 × h/1.8). `tools/goldkick.js`: farmer at full → glass; dark knight at full → hurt, held; at 1 → glass, dead.

## Frozen flight and braziers (2026-11-28)
- A farmer kicked in the gold (`kickGlassFly`, `glassFlyTick` in `glassTick`; `GLASS_FLY` is a `var`) flies frozen along the kick (7.6 m/s × kick, 4.2 up, more off a jump kick), toppling 1.7 rad/s, held by `st.immobP` each frame, and breaks (`kickShatter`) on the first wall (Jolt ray in the fort, else `worldDrawnHit`) or the ground (`groundUnder`; or the toppled head end after 0.45 s); 2 s at most. `tools/glassfly.js`: 4.2 m, 0.55 m up, broken on landing at ~0.6 s.
- Thrown things topple braziers: in the brazier tick, a Jolt castle prop (`P.jv`) or a hand-thrown `physProps` (`pr.thrown`, `pr.vel`) faster than 2.2 m/s within the rim and the bowl's height → `brazierTopple` + `brazierJet` + an iron ring. `tools/bzthrow.js` (call `__fortBoot()`!): 2 of 3 throws knocked one over (the third broke on the way).

## Castle XIII on Jolt (2026-11-28, `JROOM.c13`)
- The tavern's integration (`jcharMoveCore` + the grid's `ok` + axis slides + `jcharSync`), with its outline (`maskAt(C13_M)`), the arch's pass (`c13PassBlocked`), `cpPushPlayer`/`cpTreeHard`; `c13ClampPlayer` (a shove) runs the same step.
- **The arch to the throne room is cut by a SHADER**, not the mesh: its stone was in Jolt's body. `jroomBuild(key, root, skip, triKeep)` drops any STEEP triangle any part of which (corners, edge middles, interior samples) is inside `c13PassLocal(…, 0.05)` — middles alone left the big wall faces spanning the opening; floors are kept (cut, the sill had a riser and no top).
- **Jolt's stairs would not take the arch's 0.57 m sill** even at a 0.8 step. In the tavern and Castle XIII the capsule's foot is lifted `JROOM_LIFT` 0.62 over yours and moved level (`Update`): Jolt holds the walls from the knee up, the grid owns every step and sill. NOT in the keep: its terrace's low rails and parapets have no storey for the grid to refuse, and lifted you walked over them and fell (keep: through 7, trapped 2) — there `lift` 0 and Jolt's own stairs at `KEEP_STEP`.
- `tools/c13arch.js` (the passage runs along the arch's `u`; `L` its depth, `hw` its half-width): open, 10.37 m through both ways (old 10.4). `tools/jroomwalk.js &room=c13`: through 7 → 0, eye on a face 97 → 0, dead stops 153 → 121, 203 m vs 195.

## 2026-11-28 — the final boss: fewer of the same blow, more health
"final boss does the same move too much and needs more health". Dante's file has two swings, the smash (`attack1`) and the backhand
(`attack2`, mirrored `attack2m`); the backhands chained into each other at 0.60-0.82, so a fight was mostly one backhand and its mirror.
Now every backhand chains only into the smash, at 0.40-0.45; `use` dA1 0.25 → 0.34 (the backhands 0.18/0.18/0.15/0.15); and the `smart`
draw weighs a mirror as the same blow (`clipFam`: the alias's clip less a trailing `m`, ×0.3 after its twin — every smart kind gets
this). `hp` 68 → 92. Not watched in a full fight yet.

## 2026-11-28 — braziers in Castle XIII and the throne room; the green-striped stall turned everywhere
- "put brazziers in the middle and last section of the castle too": each brazier carries its frame (`B.o`) and section (`B.site`); every
  brazier function works off those (no `FORT_X + B.x` left), `brazierTick(dt, false)` runs the other sections' from the frame beside
  `roomEyeGuard`, `allBraziers()` serves the kick, the swing and the model's dressing. `siteBraziersMake` stands them in the world's
  metres (a group shown only in its section, `siteBzVis`) once the section's walls are in (and Castle XIII's props laid): its walk grid
  swept a metre at a time for spots on the commonest floor level, level all round, nothing within 0.9 m and a wall within 2.6 m, in Castle
  XIII's outline and clear of its passes, 1.6 m from props, the throne room 4.5 m from the beast's spot; greedily 7 m apart from a fixed
  order — up to 6 and 4. You are kept out of them (`siteBrazierPush`). `tools/sitebz.js`: 6 stood in Castle XIII (of 620 spots), 3 in
  the throne room (of 15), all lit, stills `bz_c13`, `bz_thr`.
- "the breakable green striped stands need to be flipped around too": the market stall's half-turn (`mpStall`, 2026-11-26) applied in
  every section, not the first castle's only.

## Props shown only once compiled; the scan yields per spot (2026-11-28)

`cpScanSite` checks its 2.5 ms budget at every spot, not once a row. `cpBuildSteps` hides `site.group` after `cpBatch`, queues
`'castle props <id>'` (`warmCompileOwn` of the group from the camera) and `'castle props show <id>'`; `cpTick` shows it anyway past
`site.showBy` (4 s). Without that the first draw compiled M_Props_Trim, Wood_Barrel, Apple1, aiStandardSurface1SG in one 75 ms frame.
`tools/roomcut.js&room=fort`.

## 2026-11-28 (night) — the later sections' braziers on the paving; the fire's look and voice
- "THE BRAZZIERS IN THE CASTLE AFTER THE FIRST SECTION ARE SUNK INTO THE GROUND": `siteBraziersMake` stood each at the walk's LOWEST storey,
  the ground under Castle XIII's paving. Now the highest drawn floor within a metre over it under its foot — `keepDrawnFloor` and the drawn
  meshes (`worldDrawnHit`: Castle XIII's paving is `c13Plateau`, not in the walls' index). `tools/sitebz.js` logs each foot against the
  drawn floor: Castle XIII 0/−0.13/−0.57/−0.57/0/−0.57 → all 0; a still from 0.7 m up shows it standing on the tiles.
- "enhance the flame artifacts flames visually and the brazziers … have sounds for the flames that are good":
  - `fireLoopBuffer()`: one seeded 7 s stereo loop (roar, hiss, resonant crackle clusters, wood pops, crossfaded seam) for the braziers
    (`bzVoiceTick`, the nearest 3 lit within 16 m, panned, `(1 − d/16)^1.7 × 0.34`), the blade (`flameVoice`) and a burning body
    (`startFireCrackle`).
  - Braziers: a glow sprite each (`bzGlowTex`, in `makeBrazier`, flickering, out when it goes over), taller/fuller tongues (big 55 %,
    0.30-0.48 m, buoy 2.0), sparks 1.7/s; the rate 100 near (130 doubled the p95 to 13.6 ms in overdraw; 100: 5.8).
  - The blade: tongues 190 + 860·k a second at 0.025/0.014 m, a denser glow haze, embers 26·k, its lamp 2.4. Not seen in a still yet.

## 2026-11-29 — the spearmen's swords, and the woman's voice (`packSpear`, `FARM_ROSTER.forEach`)
- "the farmers with the sword sometimes hold them upside down and there swing dont connect with the player … the axe farmers are good",
  and of the woman in mail at the pavilion's gate (`gateFarmer1`, castle `farmer5`; her mail hood reads as a hood in a still): "this
  enemy doesnt have the right sound effects i added take out the claude ones now and add the farmers sounds".
- The rake roles (stabber `hd`, coward `kw`) have carried a PACK SWORD since 11-24 (`wkey` Sword_0n) but kept the rake's strokes:
  `rkThrust` is the `mPunch` clip and `rkLunge` `mZPunch2` — punches. A fist driven out with a sword canted in it puts the hilt forward
  and the blade back, and the blow was scored at a punch's reach (plus `reachK` 1.15, `lungeStop` 1.35). Now `packSpear` roles take
  `FARM_MOVES.sword` (the axe's strokes, as every swordsman), `reachK` 1, no `lungeStop`, `spear` 0; their temperament stays.
- Her voice: the roster gave everyone `farm: true` (the owner's recordings, `farmVox`) except `R.f !== 'kw'` — the woman had the
  synthesized throat. `farm: true` for all; with it every role (hurt, die, shout, the swing's grunt) goes to the recordings and
  the synth voice returns early (`mutVox` → `farmVoxRole`). The flesh hit under a blow is the owner's sample and stays.
- `tools/swordfarm.js` (the three at the gate provoked, 25 s, you held still): the woman 5 blows, 4 landed, `wcSwAtk`/`wcSwCombo`, farm
  voice; the axe man 6 / 7 (combos land twice). Its "blade back past the fist" share is NOT a fault measure — the axe man, whom the owner
  calls good, reads 50 % from the forward cant by design.

## 2026-11-29 — braziers hit and shot; the gargoyles' court and the cubby; the raid on a reload; the passage's jar; the paladin's jars
- **Braziers** ("hit with weapons and projectiles too in the direction they are hit … have them do fire damage to whoever catches on
  fire"): `brazierStrike` puts it over the way the BLOW went (a slash across, as `slashDir` marks the sand; an overhead or thrust away)
  and breathes its jet with the iron's ring and sparks; a round (`brazierOnLine` in `magPropHit`: the bowl and stand as an upright
  cylinder on the round's line) puts it over along the round, jet and all. `brazierBurn`: the full `FLAME_BURN.dur` and a bite of 1
  (was 2.2 s and 0.5). `tools/bzhit.js`: a katana cut — over in one, 71° off straight-away, the farmer at its side lit (5 → 3.7); a
  magnum round — over 2° off the round's line, the farmer behind lit (8 → 6.7). Probe trap: a fresh game's magnum is EMPTY
  (`loadGunsTest`).
- **The gargoyles' court**: `siteBraziersMake` takes `D.zones` (n round a point, kept off it by `clear`, `sep` apart, picked before the
  rest); XIII's: four round the arch door's middle (r 12, clear 3, sep 4.5) — measured 6.2, 7.6, 10.2, 10.5 m from it, 4.5 apart.
  A gargoyle flown low through a standing brazier's fire burns (the brazier tick, `u.kind.garg`).
- **The cubby** ("make gargoyles able to attack you in the cubby as well"): every place round you they hang or set off from was inside
  the castle; and the cubby faces the STREET while they fight on the court the far side of its wall, which the court's flying grid
  never crosses. While you are in it (`gargAtCubby`): they hang out in front of its mouth along `C13_CUBBY`'s normal, come by
  `gargCubbyFly` (straight if clear; else up — on up until the line across is clear — over and down), dive in by `gargDiveIn` (only a
  face crossed at the body's middle refuses a step: their 0.75 m clearance does not fit the mouth), one at a time, `GARG_CUBBY_GAP`
  2.2 s between. `tools/gargcubby.js` (25 s in it, never guarding): before 1 dive / 0 hits; stuck in the court corner 6 m off; then
  25 / 20 with three at once; now 7 / 6.
- **The raid on a reload** ("the farmers didnt attack after the gargoyles this should always happen even on a reloaded checkpoint"): it
  started only from a gargoyle's death in a live fight, and no restore puts that back — a checkpoint with the four broken (`garg` 2) and
  the four men not all dead came back with no men, ever. `gargRaidOwedTick` (from `updateGargRaid`): in XIII, the gargoyles done, fewer
  than four `gargRaid*` keys dead: the owed ones come through the east door 1.5 s after you arrive (dead ones stay dead: `retired`).
  `tools/raidowed.js`: 4 in, awake, on you; not sent twice.
- **The passage's jar** ("put a jar where the third screenshot is in the castle"): `buildC13Jar`, `C13_JAR` 2.3 m down the dead-end
  passage from his feet (6.13, 0.69, −6.79), floor 0.70, the end wall at 2.74 (`tools/c13jarspot.js`); saved `c13Jar` (a `var`: the
  save's reader is far above).
- **The paladin's three jars** ("make the paladin drop 3 jars"): thrown out of him at his death (`darkKnight`, beside his death cry),
  never on a restore. `tools/paljars.js`: 3, 2-3 m round him.
- **The marionette in XIII** ("legs go through the ground and he glitched through the wall … when fighting the gargoyles"): in the fight
  the general step let him fall 0.3-0.65 m a frame (its floor is not the castle's for him) and `marPost` lifted half way back — 0.6 m in
  the paving the whole fight. Under the floor he is now SET on it, his fall stopped. `marFloorAt` in XIII takes the higher of the grid
  and a Jolt ray onto the drawn paving; `marWallBlock` refuses a step of his across a castle wall at knee or chest, following
  (`marFollow`) or fighting (`marPost`). `tools/marc13.js` (him following you to the gargoyles' door, the fight on, 40 s): sunk 1626
  frames → 0, walls 0.

## 2026-11-29 — the farmers and the paladin, a little more health
"give the farmers and paladin slightly more health": `FARM_HP_K` 1.3 → 1.5 (each role's own times it, rounded) and the paladin
(`darkKnight`) 117 → 135. Read off a fresh game: the twenty 5-12 (hacker 5 → 6, smith 8 → 9, brawler 7 → 8, maniac/coward 4 → 5,
brute 10 → 12); the pavilion's gate men copy theirs (farmer0/5/2: 6, 5, 9), the raid's too (0/3/1/7: 6, 8, 6, 6).

## 2026-11-29 — the strong knight at the throne room door (`knStrong`)
The owner, with `~/Downloads/STRONG KNIGHT/` (DJMaesen's Sketchfab "Strong Knight", CC-BY-4.0, and two Mesh2Motion exports): "put this
strong knight make him big at the 3rd castle section before the throne room … in the middle of the two other clearly taller … when you
get close to him it zooms in to a standoff … a hyper realistic shot of his eyes looking around and scared breaths … then it zooms back
out to you and the fight begins … scary and hard … his armor … more sparks like he has heavy armor but you can break each piece off of
him … when you exspose under his armor you can bleed him. use jolt"; then "check his rig it looks wrong".
- **THE TWO GLBs ARE THE MESH2MOTION MANNEQUIN, NOT HIM** (rendered: a grey wooden mannequin, UE skeleton). They carry the moves only:
  Two_Handed_Horizontal_Swing, Two_Handed_Overhead_Slam (`exported-model.glb`), Kick_Breach, Spear_Thrust, Walk_Large, Walk_Texting (a
  man looking at his phone — not packed), Weapon_Block, Weapon_Draw (`-2`). No idle. His body is the Sketchfab gltf: the paladin's rig
  under other numbers (the legs numbered the other way, the ankle spelt "anke").
- **PACK**: `tools/strong_pack.py` (the paladin's packer, names by pattern), the maul at `GRIP_T` 0.16 from its butt in the right fist
  on `b_MF_Weapon_R`, the dagger and its case dropped. 1.26 MB. Moves: `glb_split.py --ue` both files, `NTAR_SRC=<that>
  blender -b -P tools/ntar_moves.py -- strong` → `assets/strong-moves.json` (74 KB), with each clip's GRIP LINE (below).
- **HIS LEGS WERE FOLDED** (the owner's "his rig looks wrong"; stills `tmp-preview/strong-knight/rig.jpg`): a knee to his chest in his
  stance, a frog's splay in his walk — the Mesh2Motion takes are measured from Mixamo's bind and the retarget lined his straight legs
  up on the file's rest (the Scourger's trap, `noAlign`). `kind.alignSkip` (new, `ntarRetarget`): the bones whose Mixamo names match
  are not aligned — his legs (`/UpLeg|Leg$|Foot|ToeBase/`); the A-posed rest of him is. Upright since, feet under him.
- **SEATED**: his clips stood him 0.3 m over the paving — `seatPackClips` seats only `/^s[A-Z]/` (the sword pack); `kind.seatRe`.
- **THE MAUL IN BOTH HANDS (`stkGrip`)**: held by the right fist alone its head never once came in front of him (`stkBlows`: beside and
  behind, the thrust straight back) — the retarget carries each arm's turns, not the grip, and his wide pauldrons part fists the
  mannequin's kept together. `ntar_moves.py` writes per frame the take's right-fist→left-fist line and gap (`grip`); after the mixer
  (updateSwordKnights runs after updateMutant), while the take's hands are within ~0.6 m the maul is turned in his fist along it and
  his left hand IK'd onto the haft (`samIK2`, the samurai's) at the gap ×h/1.83. WHICH END THE HEAD IS ON differs by take
  (`STK_GRIP_SIGN`): the sweep's and the slam's right hand is the upper (−1), and the walk, the flinches, the side-steps carry it in
  the stance's grip (`STK_GRIP_CARRY`). The Spear_Thrust holds its haft low across the hip: either end leads, the head stays beside
  or behind him — packed, NOT in his `use`.
- **HIS BLOWS** (`stkBlows` on the maul head, grip on): sweep hit 0.383 (crosses his middle 1.5 m ahead at chest height), slam 0.475
  (down from 3.6 m, through your eye 1.5 m ahead), kick 0.483. dmg 2 / 3 / 1. `stkFight` (a player trading light blows, never blocking,
  healed): ~40 blows to kill in ~110 s; his kick 6/6, the sweep every throw, the slam 7/17 at 0.46 (re-timed after).
- **HIS PLATE (`stkArmorBuild`)**: the body's mesh cut into 11 pieces by the bone each triangle hangs from (seam vertices doubled, a
  `stkPiece` attribute), a piece gone is a bit of a uniform array both materials read (one draw): the plate's vertex shader throws
  that piece out; an UNDER-BODY, the same mesh 3 cm in along its skinned normals in blood-soaked quilting, shows only the gone pieces.
  Where a blow fell: each piece's vertex centre on its main bone, by distance over its size (by bones, a helm blow read as the
  cuirass: the head bones sit at the neck). On plate: a fifth of the damage, 26-50 sparks three ways, `metalHit`/`metalHeavy` at 0.82
  rate, a hitstop; the piece takes the blow (heavy 1.5x, the mace 1.6x, a round 0.6x). Broken (`stkBreak`): sparks, two clangs, the
  piece as it is on him this frame into the world as a `PhysProp` handed to Jolt at once (`jphPropStrike` — measured: on Jolt in the
  court, at rest on the paving); cleared when you leave XIII. On flesh: 1.6x and a bleed (0.8 of it into a pool, max 25, run at
  max(1, 0.18·pool)/s, drips from the open pieces) that cannot itself kill him. `hurtMutantCore` hook; `noBloodKind` stops the cut
  mark on plate. TRAP: `u.kind` is SWAPPED for a rage copy at 45% — find him by `u.knKind`, never `kind ===`.
- **THE STANDOFF (`stkCut`)**: nobody in the court wakes while he lives and it has not played (`c13MayWake` → `stkHoldWake`); within
  9.5 m (from 15 the fountain stood between) the cut: its own camera (`stkCam`, drawn as `_cutCam`), the look, a clear spot 5-7 m off
  his front (`stkStandSpot`: c13Overlaps along the line), the push to his slit — aimed at a POINT eased from his chest to the slit (two
  eased turns drifted him off the frame mid-push) — the slit measured off the bind in the head bone's frame (`face`, `STK_SLIT_H`
  0.66), then the eyes: `stkEyesMake`, a canvas painted at the screen's own resolution (bloodshot, wet, darting saccades, blinks,
  sweat, the helm's slit and rivets, grain), over synthesized scared breaths in the helm and a heartbeat; back out on an arc, he draws
  (`gDraw`), all three wake, an autosave 0.9 s later. `stkSeen` saved; dev mode skips it. `body.stk-cine`: the letterbox and the HUD
  away (the temple's `king-cine` is toggled per frame by the desert). Probes `stkCut`, `stkFight`, `stkBlows`, `stkHold &big=1`,
  `stkPose`; stills `tmp-preview/strong-knight/`.
- The man-at-arms and the iron knight stand 2.5 m either side now (1.8) to leave him room; `mnCourt` (the old knight probes) counts
  three and filters him out.
- **HIS ARMS, AND THE TRUE FIX FOR THE LEGS** (later the same night, the owner: "i can tell his rig is off look at his arms"). Measured
  bone by bone against the mannequin (`tools/probes.js stkArms` beside `scratchpad/sk/refnum.py`: each arm/leg bone's direction in
  key frames of four takes): 20-40° off — and ALL of it one turn of his whole body about the upright, 38-40° in every take; with that
  turn out every bone is within ~5°. Two causes, both fixed: (1) `ntar_moves.py`'s GLB path wrote the bind's ROTATIONS but the
  stance's joint POSITIONS (`restPos`), and the game lines a body up on the positions — for the `strong` set it writes the bind's
  (`alignSkip` on the legs, the first patch, is out again); four line-ups measured, this one best. (2) the 39° turn: Mixamo's bind
  rests turned in its file — `STK_TAKE_YAW` puts it back on his hips' track, in their parent's frame, for these takes only
  (`stkTurnTake`; the sword pack's clips face true). Mean error after: 3-7° a bone. His blows re-measured after it (`stkBlows`): the
  sweep at 0.383 crosses your eye 2.15 m out (stop 1.85), the slam at 0.467 2.4 m out (stop 2.1), the kick at 0.45 (stop 1.3).
- **HIS BLOWS READ AND HEARD** ("make hits connect make fight fun good sound effects", `stkFightFx`): a glint and a ring on the maul
  0.3 s before every contact (the Scourger's `kingTell` rule); his own deep whoosh (`stkWhoosh`) as it comes; the slam strikes the
  paving hit or miss (a boom, sparks, grit, the view shaken by your nearness); a landed blow a thump and a knock; his plate rattling
  as he walks; and a BREATH after every second blow (1.2 s, `openT`: the Scourger's every third) — `stkFight`: one landed blow every
  ~3 s on a player who never guards (was 2.5), your blows 44 in 95 s (36 in 120).
- **THE STANDOFF'S PACE** (the owner: "dramatic and theatrical like an anime", then "dont do any of that anime effect stuff i just meant
  speed of the cutscene and editing style"): no lines, flashes, grading or title card (built and taken out). `STK_T`: a snap onto them
  (0.42 s), the face-off held wide and low to 2.7, a CRASH ZOOM into the slit in 0.35 s (`near` 0.9 m out at 22°: at 0.5 the helm
  overfilled the lens), held trembling, the eyes 3.55-7.55, a hard cut back to the slit, a whip out to you in 0.6 s, he draws; a whoosh
  or a hit (`stkSfxHit`) on each move. His breath in the helm from the slit on ("have him breathing in his helmut able to be heard"):
  2.5x louder (it was near nothing at the owner's 15 % effects), rung by two narrow peaks (880, 2150) and a 4.5 ms comb off the plate.
- **HIS EYES ARE THE OWNER'S, IN HIS SLOT** (2026-11-29 late, `~/Downloads/IMG_7269.mov`: "use this clip for the eyes and make the
  helmet pieces shown in the clip match the model better … make all this fight the games style … zoom in so far it looks like all you
  see is his eyes and a little bit of his helm … trim it to match his eye holes of the helm exactly"). The painted-canvas eyes are gone.
  The band across both eyes cut from the clip, graded down and warm (`assets/strong-eyes.mp4`, 384x128 H.264 baseline, 34 KB), copied a
  frame at a time into a canvas texture (nearest, as every texture: a VideoTexture with no frame yet drew a black bar, and its updates
  ride the page's frame callbacks) on a CURVED STRIP (`stkEyeQuad`: an arc of `STK_EYE_R` 0.15 round his helm's front) set
  `STK_EYE_IN` 1.2 cm behind the slot's lips — the slot is a groove 2.3 cm deep between lips 2.7 cm apart (the file's helm profiled in
  Blender, scaled) — so his own steel trims it to the slot's exact outline; its edges fade to clear where it stands proud of the curve.
  Levelled with the shot (the slot's two ends, taken off the mesh, gave a line 15° off). Shown once it has a frame; loaded in the court.
  The eye shot pushes in to 0.27 m (both eyes and a rim of helm fill the screen) and back out. Probe stills `stk_c5*`.
- **HIS BREATH IS THE OWNER'S** ("New Recording.m4a": "use this for the breaths make it sound like its in the helmut with ambience
  too") — `assets/strong-breath.m4a` (ffmpeg: trimmed, 140 Hz-6.5 kHz, the plate's peaks at 850 and 2100 Hz, a 4-9 ms ring off the
  steel, the court's stone at 70-320 ms; −1 dB peak, 65 KB), from the slit on, gain 1.5, his heart quietly under it.
- **MYLES CHARGES HIM** ("once zoomed out make myles charge him then he gets laid flat … into his laying down to die position. when the
  fight is over make him say his dialog while laying there then die"): `stkMylesCharge` at the standoff's end — he and the strong knight
  each other's foe; the knight's first blow on him (`mutLandBlow` hook; or after 6 s) is `stkLayMylesFlat`: `minoGoDown` without the
  knee — `mnFall` whole at `MINO.fallK` 3 (minoLaidDown and the swords' drop scaled by it), thrown 1.3 m along the blow, blood. He
  lies through the fight, nobody's foe; the talk waits for it (`MINO.flat`, saved as `fl`); 1.6 s after the last of them dies, within
  14 m, his song and his 'last' words start on their own (`stkMylesFlatStep`), and he dies as he always has. Probe `stkCut`: laid
  flat ~2 s after the cut, his words 1.6 s after the fight. TRAP FIXED: his old going-down asked `knUnits.length === 2` — three at the
  door since the strong knight, it never fired (`>= 2`). The creature warm (`compileAsync`) now gives up after 4 s: three's ready-poll
  threw on a material whose program was being rebuilt and the promise never settled.
- **THE FEEL OF HIM** (the owner: "make sure the strong knight looks good has good swing and personality. make it satisfying to knock off
  the armor pieces then satisfying to cut him"):
  - PLATE SHOWS WHAT IT TOOK: two more uniform arrays on his plate's shader (`stkWear`, `stkFlash`, a `vStkPiece` varying): a struck piece
    comes up scuffed-lighter as its strength goes (×1.35 at most, 0.55 of the way) and glints warm for a tenth of a second on each blow
    (0.16 emissive; at 0.55 and ×1.9 it read as cream paint on the cuirass — stills `stk_worn_*`).
  - THE TEAR-OFF: sparks every way (110/60/60/40), the strap's scrape under two clangs, three clinks of bits ringing down after
    (0.28-0.61 s), hitstop 0.15, the plate thrown harder and spinning (4.6 m/s out, 3.2-5 up), and HIM rocked: his poise broken by the
    same blow (the stagger, his stun clip), a heavy `mutFlinch`, and a shout.
  - A CUT INTO HIM: the wet weight (`fleshHit` at 0.62), a gout along the edge's way and a stain, a short hitstop, a flinch round the blow,
    and his voice ("hurt") as often as not.
  - HIS BREATH-BEAT (`stkBreathBeat`, in the breath after his second blow): 45 % he lifts and brings the maul round in front of him
    (`gDraw` at 1.35x, a scrape), 35 % you hear him breathe in his helm (the owner's recording, a slice of it, low); bare, he growls.
  - `stkFight` after: ~43 of your light blows in 85 s, 27 of his landed (the probe never guards), the cuirass off at 13.
- **HIS FISTS AND HIS HOLD** (the owner: "make sure his hands are wrapped on the weapon correctly … hes holding the weapon all wrong …
  his fingers are messed up too … the fingers need to be like this around the weapon", with pictures of a fist round a grip and of
  knights holding great hammers):
  - THE FINGERS: this rig's fingertip bones' TAILS POINT NOWHERE (R_middle3's runs off 1.3 m; its leaf sits at the origin), and the
    paladin's curl took the fingertip's way from its tail — every fingertip of both hands bent out about a junk axis, the fingers hung
    under the haft. `tools/strong_pack.py` now carries the middle bone's line on for the tip; each joint curls toward the palm (the
    THUMB's side — not "toward the thigh"), 70/92/68°, round a haft; the thumb turns toward the middle knuckle. And the haft is seated
    where a grip is — the centre of the arc each curled finger's knuckle, middle joint and tip lie on, averaged (the mean of the joints
    sat out on the knuckles: the haft ran across the backs of his fingers). Stills `scratchpad/sk/fistR.jpg`.
  - THE RIGHT FIST TURNS WITH THE MAUL (`stkGrip`): the grip line turned the maul inside his fist — the haft came out of his hand at an
    angle; now his wrist turns (`stkTurnWorld` on Hand_R) and the haft stays through the fist.
  - THE LEFT FIST ON THE HAFT: IK'd, then its knuckle line turned onto the haft and the middle of the fist (not the wrist) set on it.
  - THE HOLD (`STK_HOLD`): standing, walking, stepping, flinching — the haft across his chest, butt low by his right hip, head up by his
    left shoulder ({r: [0.26 right, -0.12, 0.52 ahead], dir [0.9 left, 0.85 up, 0.3 ahead], left fist 0.58 up it}; 0.55/1.0 stood it
    near upright beside him), both arms IK'd there (`samIK2`), eased against the take's grip line by the weights of the clips in the
    mix (`stkCarryW`, `G.c` vs `G.k`). Blows unchanged after (`stkBlows`, `stkFight`). Stills `tmp-preview/strong-knight/`.
- **TWO HANDS THROUGH EVERY MOVE, AND THE PALADIN'S FIST** (the owner, with a picture of a knight holding a warhammer two-handed in a
  low guard: "he should be two handing the weapon with the moves i gave you"; then "check how the paladins fingers are wrapped around
  his weapon for ref"):
  - The kick joins the hold (`STK_GRIP_CARRY`): the take lets the left hand go; he keeps both on the haft across his chest and kicks
    under it. His rage, roar and between-blows flourish are the BLOCK (two-handed, the haft up across him) — the one-handed draw is
    left only to the standoff's draw. Contacts re-traced after: unchanged.
  - The fist: rendered beside the paladin's from six angles (`tmp-preview/strong-knight/fist.jpg`). With the fingertip axis fixed (above),
    the PALADIN'S OWN rule is right on him too — the grip at the mean of the curled joints, curled 72/95/65 — the haft between palm and
    fingers, the fingers round its far side; the arcs' centre (the try before) put it outside the curl (`SK_HOLE=arc` keeps it).

## The strong knight's grip is Mesh2Motion's (2026-11-30)

The owner: "this is where i got the strong knights move … use the props on website for example of finger and arm placement fix his
rig to be like those now" (app.mesh2motion.org — Explore, the Human rig, the Props button, e.g. a Sledgehammer in the right hand).

- **How the site holds a prop** (its bundle, `compute_grip_frame` / `attach_prop`): the prop is parented to the hand bone, its +Y (the
  haft, head up) along the hand's **bind-pose forward** (world +Z at the bind, in the hand's local frame), its X along forward x up
  (the head's faces: for a T-posed hand that is the bone's own +Y, toward the fingers), placed 0.09 m along the bone and 0.035 m
  under the palm (bind world down). The bind is the SKIN's (inverse bind matrices): the export's node rests are a pose, not the
  bind — measured off them the haft came out 20-40 degrees wrong. The sledgehammer (`props/hammer_A.glb`) is gripped 35% up from its butt.
- **Both his two-handed blows are authored round that haft**: both fists' hafts agree to ~1 degree and the left fist's grip point
  sits on the right's haft line within 1 cm, 0.13 m below it (mannequin metres) — fists stacked, both thumbs toward the head. The
  wrist-to-wrist line the game used to turn the maul along was 25 degrees off it. The block holds the left fist 0.35 m toward the
  head; the walk, draw and kick do not hold the haft in the left (median off > 5 cm).
- **The fist is a fixed grip in his moves**: every finger 55/70/50 degrees at its three joints, the thumb 15/25/30, about each
  bone's local X, the same on every frame. The paladin's 72/95/65 he was packed with was clenched past shut.
- **What does it now**: `tools/strong_pack.py` aims each of his finger and thumb segments at the site's posed directions in the
  hand's own frame (L wrist to the middle root knuckle, K the knuckle line square to it, P = L x K — the same landmarks both rigs
  have) and seats the maul by the site's mount in that frame (`M2M`, scaled by his wrist-to-knuckle length, `SK_GRIP` 0.3).
  `tools/m2m_haft.py` writes `haft` per clip into `assets/strong-moves.json` ([head way, left along, off, faces way]), turned about
  Y onto the file's own `grip` line (0.0 degrees error). `stkGrip` turns his right fist fully onto it (the haft AND the faces —
  his A-posed bind leaves the retargeted fist a steady 46-48 degrees off the site's, `tools/probes.js stkHaft`), and puts his left
  fist's grip (`STK_M2M_L`) exactly on the haft: turn, then reach the WRIST to where that turned fist's grip lands, then lay the
  turn on again (0.00 m off on every probed frame but the slam's overhead 0.25, where the arm cannot reach).
- **The sweep is dipped to your eye at its contact** (`stkSweepAim`): the site's flat sweep crosses at the mannequin's chest, 2.5 m up
  on him — over your head, and `mutLimbNear` would have counted it a miss where the old wrong line landed. The head now crosses at
  your eye 1.8 m ahead at 0.383; the slam (1.63 m up, 2.2 ahead) and the kick are as they were.
- Stills: `tmp-preview/strong-knight/m2m-vs-game.jpg` (the site's frame 14 beside his), `grip-blows.jpg`. Probes: `stkHaft`,
  `stkHold&mid=1[&near=1]`, `stkBlows` (now logs the head AT the set hit).

## The strong knight's arms out of his chest, his flow, his plate's ring, and a poser (2026-11-30)

The owner: "fix the strong knights arms they are in his chest make him more fluid too more impact on the metal armor hits", then
"look at his model from sketchfab how his arms are", then "show me a 3d model diagram i can drag the knights joints to where i want them".

- **Measured, not looked at** (`tools/probes.js stkChest`): every arm vertex (weighted > 0.6 to an upper arm, forearm, hand or finger)
  against his torso's own skinned surface — its radius about the pelvis-to-neck line, 20 slices by 18 bearings. Before: 1,120
  arm vertices inside him in the sweep's wind, 0.46 m deep; 483 at its contact. After: 93 and 55, nearly all of them the top of
  the upper arm where it meets the shoulder (the block, which is near his own pose, scores 6-12 there). The kick and the stand
  still put a forearm a little in.
- **The fix** (`stkArmsClear`): the same torso table built once at the grip's first run (`stkTorso`), his forearms (4 points each)
  and fists tried against it each frame, and the whole grip carried out — the right arm reached to its wrist moved on (the fist's
  turn kept), the left put back on the haft — along the depth-weighted way out of every point that is in (the deepest point alone
  swapped forearms between frames), and that push eased in his own frame over a tenth of a second (`G.pushM`).
- **His Sketchfab file's own idle** (`idle1`, in the gltf — the game never used it) hangs the upper arms 21-22 degrees out from his
  sides, elbows bent 25-33; the retargeted takes hold them at ~7 and across him to -19. `stkElbowOut` swings the right elbow
  about the shoulder-wrist line toward out/down/back, half way, the wrist and the fist's turn kept (so the maul and the hits are
  where they were), faded out under 30 degrees of bend (a straight arm's swing flips). The left's IK pole is out/down too.
- **Fluid** (`tools/probes.js stkFlow`: a 40 s fight, the maul head, fists, elbows, head and hips in his own frame, every frame whose
  acceleration is 12x the fight's median, with the mix and the bones that turned most). Found and fixed: the left fist's turn
  onto the haft from the take's own fist each frame flipped 179 degrees when it passed the far side (now carried on from last
  frame's, drawn to the take's only while not the far way round — and the right fist the same, `G.qL`/`G.qR`); the grip's
  blow/hold weights eased at 14/10 per second swung his left arm 40-49 degrees in a frame (now 7/6); the blow's haft and the
  hold's were summed and two near-opposite ways passed through nothing (now turned one into the other); when the blow's clip
  faded out the haft fell back to straight up while his fists were still on it (`G.lineM`, the last line held); his crossfades
  0.14 s -> `fade: 0.26`. Worst jerk 6,350 -> ~1,500 m/s2, the maul's median 100 -> 40. The head "pop" of ~24 cm that is left
  is the hit flinch (`mutFlinch`, thrown on the frame a blow lands, on purpose) — it goes with `nolife=1`.
- **The plate's impact** (`stkArmorTake`, not a break): sparks 40+40P in three fans, a white blink (`deflectLamp`), the clang in
  layers (metalHeavy 0.74, metalHit on top) and `stkPlateRing` — a low thud and four inharmonic sine partials (1, 2.32, 4.25, 6.8
  x ~120-150 Hz) dying over about a second; hitstop 0.075+0.05P, trauma 0.11+0.08P, fovKick, and your arm thrown back
  (`vmImpulse`, not for a round). Damage and timing untouched.
- **The poser**: `tools/stk_pose.html` (served by serve.py; `.claude/launch.json` "stk-pose" on 4230). Drag a fist or foot
  (two-bone IK), an elbow or knee (swung about the limb's line), the head / chest / shoulder (the bone above turns); click and
  A/D W/S Q/E to turn; mirror either side; "Copy pose" or `window.stkPose()` gives every bone's local turn and each joint's
  place off his pelvis in his frame at 3.45 m (right, up, ahead).

## The owner's slam in the game (2026-11-30)

The owner: "keep this for now add it in game for this move", "at whatever speed you think". His slam from `tools/stk_pose.html`
is now the game's `gSlam`.

- **Export.** In the poser, `window.__stkExport(60)` takes the move exactly as the poser plays it (`animPose(t)`: the bake plus the
  playback's foot plant, left fist and untwist): every bone's local quaternion and the pelvis's position at 61 moments over the
  clip. POSTed to `tools/poses/stk_slam_baked.json`, copied to `assets/strong-slam.json` (72 KB; since folded into `assets/strong-anims.json`, below; in the manifest beside
  `strong-moves.json`). Re-export after he reshapes it: open the poser on Slam, run
  `fetch('poses/stk_slam_baked.json', {method:'POST', body: JSON.stringify(__stkExport(60))})`, then copy that file over the asset.
- **Laid in place of the take's** (`stkSlamSwap`, in `authorStkClips`'s `finish` after `stkIdle`, before the aliases, so `stkSlam`
  resolves to the new action). The new clip keeps the take's track list and its 1.633 s length; tracks the export has replace the
  take's, the rest are cloned. It is NOT turned by `stkTurnTake` (the frames the poser started from were exported from the game
  already turned) and `_seat = 0` stops `seatPackClips` re-seating it (they were seated too). The timing is unchanged:
  `MUT_ATTACKS.stkSlam` (contact 0.467, cock 0.80, hold 0.50, rate 0.90) is the same.
- **The grip.** The baked arms already hold the maul. `stkGripD.gSlam` is deleted so the take's haft never enters the grip's line,
  and `stkGrip` (now a wrapper round `stkGripRun`) turns the seven grip bones (weapon, both arms and hands) to the baked clip's own
  quaternions at its time, read with each track's `createInterpolant()`, by the slam's effective weight.
  - Blending to the MIX's arms instead (what the mixer wrote) gave a 37° left forearm pop as the slam came in: at 10% slam weight
    the mix's arms are the block's raw take, off the haft.
  - So did leaving the take's haft in the grip.
  Both were measured with `stkFlow &only=stkSlam`.
- **Measured (headless).**
  - Contact: at 0.467 the head is 0.57 right, 1.96 up, 2.35 ahead (`stkBlows`). The slam still lands.
  - Hands: the in-game gap between his hands is 0.36–0.42 m, up from the take's 0.25–0.29. The poser's own ratio is the same
    (0.216 against 0.164, both ×1.32), so this is his shaping, not drift.
  - Flow, slam only, 40 s: 296 jerks, against the take's 294.
    - The one large spike (f127, the whole body at the first slam's end, pelvis 2.76) is in the take's run too, larger.
    - f4–f11 is the court starting.
  - Fight (`stkFight` ×2): over at 97.5 and 93.6 s, he landed 34 and 32. Earlier runs were 92.9–96.4 s and 31–33.
- **Probe options added.**
  - `stkFlow &only=<blow>`: every blow he starts becomes that one. Replacing `u.atk` instead broke his AI; he only blocked.
  - `stkFlow &oldslam=1`: sets `window.__stkSlamOff` before he loads, so he swings the take's own slam.

## The owner's hold is his default (2026-11-30)

The owner: "i screenshotted him holding it different", then "make the screenshot his default hold in game and on the animator".

- **The screenshot was not what the game showed.** `STK_HOLD`'s IK reach (its fist place, haft direction and elbow poles) was taken
  from his pose. Stacked with the take's idle under it, the arm clearing and the elbow push, it stood the haft steeper, with the
  head up by his helm and the right fist at his chest. His pose has the fist low by the belt, the haft at about 40°, and the head out
  past his left shoulder. Front stills of both: `tools/probes.js stkHold &front=1`.
- **The pose itself is now used**, not a reach fitted to it.
  - Where it is kept: `stkPoseOwner1` in the poser's localStorage, now also at `tools/poses/stk_hold_owner.json`, and copied to
    `assets/strong-hold.json` (in the manifest).
  - His stand: `stkIdle` builds `gIdle` from it, every bone. The take's breath is laid on top for Spine_01/03, Neck and the
    clavicles (`STK_HEAVE`): each frame's turn off the take's first frame. `seatPackClips` seats it as before.
  - Everything he carries it through (walk, steps, flinches, kick: `STK_HOLD_SET`): `stkGrip` turns the clavicles, arms, fists and
    weapon bone to his pose after the grip runs, by `G.c / max(1, G.k + G.c)`. Then the baked slam's own arms go over that by the
    slam's weight.
  - `window.__stkHoldOff` before he loads gives the old reach.
- **Measured.** The exported in-game Hold equals his bones to 4 places (`stkExportAnim`). Contacts are unchanged:
  - sweep 0.38/1.64/2.01
  - slam 0.57/1.91/2.34
  - kick -0.16/1.56/1.63

  Fight: 90.3 s, he landed 29.
- **The poser.**
  - His hold is the start pose when there is no last pose. Reset (now "Your hold") puts him in it, and it is first in the menu.
  - "His hold" (the animation) and the two "His hold" presets were re-exported from the game.
  - Only those were replaced in `stk_game_anims.json` / `stk_game_poses.json`. The slam's entry must stay the game's own: it is the
    BASE his shaping is applied over, and re-exporting it now would apply his shaping twice.

## Every move in the poser, saved to the game from there (2026-11-30)

The owner: "put me back in the animator and show me all his animations let me bend them have a save button where i can save what i want
i changed to each one".

- **All 18 of his clips are in the poser's menu.** The aliases are left out. `tools/probes.js stkExportAll` exports them with
  `__stkAnimsOff` (the game's own moves, which the poser shapes over) and the hold on. Only new entries were added to
  `tools/poses/stk_game_anims.json`; Slam, Sweep, Kick and Hold were kept as they were. Names come from `STK_MOVE_NAMES`.
  - The poser's moves and their clips: Slam gSlam, Sweep gSwing, Kick gKick, Hold gIdle, Thrust gThrust, Walk gWalk, Block gBlock,
    Draw gDraw.
  - The sword pack's: Stand sIdle, Flinch sHitB, Big flinch sHitC, Death sDie, Death (backward) sDieB, Step right sStr1, Step left
    sStr2, Back off sWalkB.
  - The knight pack's: Knocked down knockOut, Get up getUp.
- **Each move has its own locks.** Both live in `localStorage` `stkLocksBy`, keyed by move; the old global `stkLocks` was taken
  for Slam.
  - The left fist stays on the haft except in Draw, the deaths and the fall.
  - The right foot is planted only in Slam. A planted foot on the walk would be wrong.
- **Save to the game / Use the game's own** (`gamePut`): writes the move as it plays (`__stkExport`, about 36 frames a second) into
  `assets/strong-anims.json` `{ clips: { <clip>: … } }`. `serve.py` lets localhost POST that one file (16 MB cap) beside
  `tools/poses/*.json`. The menu marks saved moves "✓ saved in the game". The game picks a save up on its next load.
  - The pose server must be restarted after a `serve.py` change; the old process kept refusing the new path.
- **The game** (`stkAnimsSwap`, after `stkIdle`): every saved clip replaces that clip's action, its haft is dropped from
  `stkGripD`, and `u.stkBakedA` lists them.
  - `stkGrip`, after the grip and the owner's hold: each baked clip's own arms (the clavicles, arms, fists and weapon bone) are slerped
    in by its weight, as a running weighted mean (`acc` starts at 1 − Σ baked weights).
  - `strong-slam.json` is folded in as `clips.gSlam` and the file removed.
  - `window.__stkAnimsUrl` / `stkFlow &anims=<file>` load another set.
- **Measured.**
  - Contacts are unchanged.
  - A test set (the slam plus the walk and stand saved unchanged from the base frames) flowed like the plain run: 403 jerks against
    378 over 40 s, with the same spikes. The walk's hip spikes at its footfalls are there either way.

## His sweep, shaped by what the slam taught (2026-11-30)

The owner: "use what you learned from me changing the other hits and fix his sweep", then "hes swinging kind of low angle it up a little
more and make sure his left arm isnt clipping inside his chest", "his left hand is flipping around fix this", "keep how it is for now".
The default is `ANIM.adj.Sweep` in `tools/stk_pose.html`, kept as he left it (also in `tools/poses/stk_anim_adj.json`). His own left-elbow
pole for the Sweep (`stk_anim_poles.json`) was set while this was worked. Saved to the game as `clips.gSwing` in `assets/strong-anims.json`.

**What was measured** (the poser's maul head from the `maul` mesh's farthest vertex in `b_MF_Weapon_R`'s frame; arm bend from the
shoulder, elbow and wrist; `torsoIn` with pad 0 for in-the-chest):
- The take's sweep has both arms dead straight from the wind-up to the end, 2° of bend.
- Through contact the head passes at pelvis height. That is your eye in the game: the base frames carry `stkSweepAim`'s dip.
- In the guard it ends in (0.65 to 1.0), the left forearm is 5–8 cm inside his chest, in the take itself.

**New poser steps** (`ANIM.adj` entries, any move):
- `reach` (`armsIn`): brings the grip toward whichever shoulder holds it at full stretch until both arms reach no more than `reach` of
  their length. This is the slam's left-arm lesson for both arms.
- `clearArms` now swings bent elbows out first while `armsIn` wants them bent. Pushing the grip forward undid every bend: 85° back to 2.
- `hold` (`holdIn`): carries the right fist and the maul to the owner's hold, measured in his chest's frame, by the fist's shortest
  turn. Turning each arm bone toward the hold instead looped the head down through the floor.
  - The left fist slides up the haft to the hold's place 3× sooner, and turns toward the hold's left fist (in `leftOnHaft`).
- The bake works the last 48 moments first (`bakeStep`, warm). Otherwise the left fist's carried-on turn started fresh at the loop's
  first moment: 23° in a frame at the join.
- The Slam's `elbowDown` was tried on the follow-through. It turned the right forearm into his belly, and the clearing then
  straightened that arm, so the follow-through rises instead.

**The sweep now:**
- **Wind-up:** wound 18 cm further back, arms bent 60–100°.
- **Contact:** arms 10° up through the contact.
- **Follow-through:** carried round and up, with the arms bent.
- **Ends:** in the owner's hold, and starts in it too: the second `hold` entry at t 0 covers the take's own seam.
- **Clipping:** 1–2 cm of left elbow remains in the follow-through (0.47–0.62) as he kept it.

## A teleport to Castle XIII and the strong knight (2026-11-30)

The owner: "make a teleport to castle section 3 so i can fight this guy and test".

- **The button:** "Teleport to Castle XIII — the strong knight (dev)" in the menu, under the temple's (`#m-c13`,
  `devTeleportC13`).
- **What it does first:** leaves any room (`devLeaveRooms`), marks the walk's once-only events passed as the lighthouse teleport
  does, and moves the first castle and XIII to the front of the fetch queue.
- **While XIII loads:** holds the black on the sand at the castle merchant (`devC13Wait`, minded at the top of `updateFort`;
  40 s at most) until `c13Ready`.
- **Then:** builds XIII's walls whole and puts you in by `placeInC13`.
- **Once he stands at his post:** sets you 16 m out in front of him on a bearing whose straight line in to him crosses nothing.
  Straight in front, the fountain hid him. You face him. If he isn't at his post within 15 s, you stay at XIII's door.
- **No save is written.** The standoff plays when you walk in (`STK_CUT_R` 9.5 m).
- **Tested:** `tools/probes.js c13Teleport` presses the button from a fresh game. In 2 s he is 16.0 m off with no cut, and a
  still is written.
- **His sweep's aim, on the baked sweep (`stkSweepAimBaked`, run at the end of `stkGrip`).** The saved sweep crossed at 2.04 m,
  over your head, and landed 3 of 12 in `stkFight`. The runtime aim the take had (`stkSweepAim`) never reached a baked clip's arms.
  - What it does now: dips the haft about his right fist to your eye through the strike, over the same window as the take's aim.
    His left fist is put back on the haft at the same place along it (`stkLeftOnHaft`).
  - Contact is back to 0.53 right, 1.73 up, 1.98 ahead, "in your band".
  - Fights: 11 thrown / 8 landed, then 4 / 4. The second fight ended at 35.8 s, which is probe spread.
- **The two beside him are out for now** (`KN_SIDES = false`, the owner: "take out the two other npcs in front of the throne room
  for now"). Only knStrong is placed. Myles's "down after the knights" check is `knUnits.length >= 1` (was `>= 2`).
  - `stkCourt` in probes waits for `K.length >= 1`.
  - Myles's music test passed with him alone.

## Under his plate, his head, XIII cold and misty, heavier hits (2026-11-30)

The owner:
- "whats under his armor should look better its corny right now just make it seamless black cloth ... i still see it its just red now"
- "make this his head and face when his helmet is knocked off" (with Fred Drabble's "Joe realistic male face", CC-BY 4.0)
- "give this section of the castle a more misty beachwalk feel. more cold blue spooky tint like the beach"
- "make the metal hits more impactful too. this scene should feel like bloodborne"
- "perfectly blend this face in"
- "use as much neck and chest you need"
- "make the mist more artistic in a boss battle way"

**Cloth.**
- `stkClothTex` replaces the red quilted flesh: near-black (#0d0d10), a 2-px weave, long soft folds wrapped across the edge so the
  128 px canvas tiles.
- The material is roughness 0.95 with emissive #07070a. His blood still runs from bare places (`stkBleedTick`).

**Head** (`stkFaceWant` / `stkFaceFit`, `assets/strong-face.glb`, 174 KB).
- **The packer** (`tools/face/strong_face_pack.py`, run by Blender headless; args: src, out, preview, head png, eye png, cut z):
  - The model arrives as TWO halves split at glTF's 65,535-vertex limit, each full of holes on its own. Rendered one alone, it
    looked like black tattoo stripes. They are joined and welded (`remove_doubles` keeps per-loop UVs, so it is safe).
  - Cut at z 14 (under the collarbones), decimated to 4,500 triangles; the eyes to 120 each.
  - The normal map's creases are multiplied into the colour at 1024 then shrunk to 512 (PIL, `cavity = 1 - (1 - nz) * 1.6`).
    The normal and roughness maps are dropped.
- **Fitted on the Head bone**, in the bone's bind frame (the helm's vertices, as the standoff's slit point is found):
  - eyes at the slit's height (`STK_SLIT_H`);
  - crown 3.5 cm under the helm's top, nose 3.5 cm behind the helm's front at that height;
  - scale from eyes-to-crown.
  - Basis: x = up × forward, y = up, z = forward. The glTF faces +Z with +Y up.
- **Material:** MeshStandard, flat-shaded, colour #8c8690 (pale, cold), emissive from its own map at 0.045. That is the plate's
  faint night lift; #a49ea6 read too pink and bright in the court.
- **Shown** while `gone[0]`. The cloth's own helm-shaped hood is thrown out then (`stkNoHelm` in the under-body's shader). Without
  that it sat 3 cm inside the helm, over his face.
- Stills: `tools/probes.js stkFaceShot &break=0,4,1`. Wait about 2.5 s after `stkBreakS` before shooting: the broken plate is still
  flying in front of his head for the first frames.

**XIII's air.**
- The warm amber `FOG_TINT` in `inC13` (2026-10) is now cold: T × (0.56, 0.66, 0.86).
- `scene.fog.density` × `C13_AIR_MIST` 1.3 (was 0.9).
- The low mist is 200 points (was 130), colour [0.40, 0.47, 0.60] (was a warm grey [0.56, 0.50, 0.50]), alpha 0.26–0.44, up to
  1.65 m.
- Tuning: the first try (× 0.78/0.88/1.06 and 1.7) was a pale wall that hid him at 16 m; × 0.50/0.60/0.80 at 1.1 lost the haze.
- Name clash: `C13_MIST` was taken (the mist point count), so the fog factor is `C13_AIR_MIST`.

**The boss's mist** (`updateC13Air`).
- When he is up (awake, his standoff begun, or `window.__c13BossMist`) and you are within 40 m, 85% of new puffs are born in a ring
  4–18 m round him. They turn slowly about him, one way, fainter near him: an arena of fog with the fight clear in its eye.
- `c13MistBurst(x, y, z, n, sp)` blows a ring out along the floor:
  - his slam on the stone: 30 at 5.5 m/s;
  - a piece of plate torn off: 16 at 3.2 m/s.
- Stills: `stkMistView` (from the teleport's spot, him at his post).
- `stkMistShot` (him awake) is useless for stills: he fights and walks, and the camera ends up in walls.

**Hits.**
- On plate:
  - sparks 60+60P (were 40+40P);
  - the blink 38+24P for 0.14 s;
  - `metalHeavy` gain 1.05+0.4P at rate 0.70;
  - hitstop 0.10+0.06P, trauma 0.16+0.10P, fovKick 2+2P;
  - `stkPlateRing` adds a falling 70→34 Hz boom.
- A break: hitstop 0.18, trauma 0.38, fov 3.2, and the ring at P 1.6.

**Teleport.** It now sets you 12 m out (was 16), so the haze doesn't hide him.

## Gaps filled, head blended, hits aimed, walk feet (2026-11-30)

The owner (with a still of him falling, seen from above, the court through his middle):
- "make is head and neck blend better also make his current hits line up more the sweep swings too high"
- "fill in any invisible gaps you can see through with black fabric"
- "his right leg faces weird when walking"

**Cloth under all of him.** The under-body is drawn under EVERY piece now (only the helm's hood still goes once his head is out:
`stkNoHelm`), DoubleSide. Any hole or seam in the plate shows black cloth. One draw, as before. `stkGapShot` (stills from above):
no gaps.

**Neck into the collar.** Vertex colours on the head: from under the jaw (1.15 × eye-to-crown below the eyes) down to the cut,
`0.04 + 0.96·k²`. The skin goes to black at the collar, with no edge on the cloth.

**Hits aimed** (`stkAimBaked`, after the baked arms).
- **Sweep:** dipped from 0.26 of the clip before its contact to 0.34 after, to 0.35 under your eye. Contact 2.04 → 1.73 → 1.61 m.
- **Slam:** dipped from 0.14 before to 0.16 after, to 0.12 under your eye. Contact 1.93 → 1.62 m.
- Fights: 88.8 s, he landed 27; 86.6 s, he landed 24. Before any of this: 89–91 s, 27–30.

**The walk's feet** (`stkFootTwistFix`, on the clip, after `stkAnimsSwap`).
- In gWalk and sWalkB each foot's local quaternion carries a turn about the shin the stance doesn't: y −0.51 right, −0.33 left,
  against ±0.02 standing. The right boot turned out in its swing.
- The fix: each frame against `gIdle`'s first-frame foot, split into swing and twist about the shin (the foot's position in the calf
  frame, carried into the stance foot's frame); only the swing is kept. `stkWalkShots` before/after: the boots point ahead.
- **Dead ends:**
  - Swing-twist against the walk's OWN first frame did nothing: that frame is already twisted.
  - Turning the whole leg about the hip put the feet ahead and the knees 51–65° in.
  - Turning each foot by its projected "length-way" in the world overcorrected. The foot bone's axes tilt 40° up, and the
    foot→toe line (−50/+60 standing) is not the boot's way either, so neither angle is a reliable measure.

## The raid's men drawn at once, gargoyles thrown, the sweep's arms, the walk's legs (2026-11-30)

The owner:
- "make the gargoyles react to hits more they should fly and bang into each other this fight should be more engaging"
- "the ambush of farmers does not load in after this as well check it"
- "fix the arms of the strong knight when he does his sweep they twist and bend weird"
- "make the strong knights walk better his legs and feet dont look straight"

**The raid** (`gargRaidStart`, the four through the east door after the second gargoyle).
- Measured, it came every way:
  - a live fight (`tools/raidlive.js`);
  - a reload (`raidowed.js`);
  - after the XIII teleport (`raidtp.js`).
- But its men are made with the town's model, five motion packs and the weapons file at the back of the download and parse
  queues. After a checkpoint or the teleport, with nothing of the town's men asked for yet, that's ninety files deep, so they could
  be on you invisible for seconds.
- The fix:
  - `gargRaidWarm` (at `gargWake`, and when an owed raid is due) asks for all of it at the front: `bwFetchSoon` the GLB, the
    packs, `farm-weapons.glb`, `farmWeaponsLoad`.
  - The raid kinds are `urgentBody` (the near parse chain).
  - After a cold teleport, all four are drawn the frame the raid starts.
- Harness trap: `b.frame(1)` in a tight loop advances no game time. Fake `performance.now` as `c13look.js` does (16.7 ms a
  frame), or every timer stalls. The gargoyles sat in 'wake'/'drop' (immune) for 12 s that way and looked like a bug.

**Gargoyles thrown** (`gargStep`'s struck block, `gargReelStep`, `gargImpact`, `gargChip`).
- A blow throws one at 5.5 + 3.2·pow m/s (was 3.2), pow from the damage (`gp.lastHit`, written in `hurtMutant`'s gargoyle
  branch) and P. It rolls out of control (`rollAmp` on `model.rotation.z`, dying away).
- Its own flight while thrown: drag, a little gravity, the floor.
  - **Stone:** a crash, a bounce (an axis slide or a reverse) and `gargChip` (hp down, never under 1, with a crack).
  - **Another gargoyle within 1.7 m with closing speed ≥ 1.2:** that one is thrown on along the line between them at 0.85 of it,
    this one bounces back, both crack. Once a pair per 0.5 s.
  - **Effects:** the crack, the smack, `smash`, dust, and a jolt and short hitstop by distance.
  - No sparks: one close to the eye drew as a white square. (A pale block in a still was its wing membrane in the fog.)
- `tools/gargfly.js` (12 blows, each from behind one toward its nearest): thrown 1.4–4.1 m; crashes: stone 3–4, each other 9–12.

**The sweep's arms.** The baked sweep's aim (`stkAimBaked`) tipped the haft about the right fist and re-reached the left arm: the
left went dead straight (5°) through and after the strike. It now leans his waist toward you (Spine_01, about the axis across the
line to the maul's head, `atan2(dy, horizontal)` ≤ 0.45 rad, by the window).
- Left arm 89–101° in the wind-up, 15 at contact, 18–29 after (the poser's 16 / 43–55).
- Sweep contact 1.38 m at a drop of 0.35, eased to 0.22; slam 1.58.
- Wrist twist measured against the forearm (`stkSwingShots`): the hold's right is 2°, but every shaped blow, the owner's approved
  slam included, carries 80–170°. Left as shaped.

**The walk's legs** (`stkLegsIn`, before the grip, gWalk/sWalkB by weight). Each foot's sideways reach off the pelvis goes to
`STK_LEG_IN` 0.62 of the take's (at least 0.12 × his height), height and step kept, the leg IK'd (`samIK2`) with the knee ahead,
the foot's world turn kept. `stkWalkShots &fs=…` (front, 3/4, side): the wide bowed straddle is gone.

## The poser's Bones switch (2026-11-30)
The owner: "make a turn off bones view where its just the model shown i can turn off or on in the top right to get a beterr view".
`#bonesBtn` sits fixed in the top right of `tools/stk_pose.html` (and so of the samurai's `sam_pose.html`, which is made from it); B
does the same. While off, the dots and bone lines are hidden and `nearest()` returns nothing, so nothing is grabbed by accident;
the view still turns, slides and zooms. Remembered per page (`stkBonesOff` / `samBonesOff`).

## The knight's poser shows his moves as the game plays them (2026-11-30)

The owner: "fix how hes holding the weapon in the ones i didnt chnage his rig is so off … his arms might be rigged opposite … show
the updated moves too in the poser".

- `tools/poses/stk_game_anims.json` was mostly an old `stkExportAll`, from before the game's grip fixes; only the Hold had been
  re-exported. Worse, the poser laid its own fix-ups for the raw takes on top. Those were the left fist on the haft (`LOCK.leftHaft`
  on by default), `untwist`, `armsIn` and `clearArms`. Measured (`tools/stkposecheck.js`, PB_PAGE=stk_pose.html, `?run=` added to
  the page): his arms were 30-50 degrees off the game's frames on average, 166 at worst. The draw, the deaths and the fall were
  close (3-8), because they are the moves without the haft lock.
- **Re-recorded:** `stkExportAll` takes `&saved=1`, which keeps the owner's saved slam and sweep in (`__stkAnimsOff` off). Seventeen
  moves were replaced from it. "Stand (between steps)" was kept as it was, because the owner holds two of its parts. The old file is
  in the session scratchpad.
- **`STK_BASE_SAVED`** (in `tools/stk_pose.html`): with the moves now the game's, these no longer run:
  - the slam's and the sweep's default adjustments, and the overhead put at the slam's cock (all are in the saved frames already);
  - `armsIn`, `clearArms`, `untwist` (bake and `animPose`), and the default haft and foot locks.
  - The stored locks and adjustments were set aside once: `stkLocksBeforeGameBase`, `stkAdjBeforeGameBase`.
- **Now:** arms within 0.4-1.5 degrees mean of the game on every move. The worst readings are at the loop joins of the one-shot
  moves (draw 60, deaths 44-47).
- **The stand (between steps) squared to the front** ("his right leg isnt right no its turned his foot should be flat on the ground and
  aromor facing straight at player … both feet more flat on ground facing forward").
  - Measured (`tools/stkleg.js`): in the game's own sIdle his hips faced ~59 degrees off his front and his chest 35-41. His right knee
    pointed 100 degrees out and the foot 118 (left 34/37). The hold is square: knees -7/8, feet -20/25.
  - Rebuilt by `tools/stkstand.js`, each moment:
    - the hold's hips and legs at the same point of its loop;
    - the body above the waist where the stand had it, then turned about the vertical until the chest's forward axis matches the
      hold's;
    - each foot turned 85% of its splay toward ahead, rolled flat, then tipped until its toe rests as low as the hold's. Two signs
      were measured wrong first and flipped.
  - Result: knees -7/8, feet -13/14, toes 4.1/2.6 cm (the hold's 4.1/2.5), chest -4 to 0. It is in the poser's moves
    (`tools/poses/stk_stand_fixed.json` merged) and saved to the game as `sIdle` in `assets/strong-anims.json`
    (`tools/stksavestand.js`; backup in the session scratchpad).
  - `stkStandCheck` (probes.js): the game plays it, 3.80 s, and its arms are in `stkBakedA`.
  - The owner's two holds on the stand in his poser (left forearm 25 moments, Spine_01 8) are left as they were. They are not in
    the saved game version.
- **W/S about the part's own X or Y** ("give me the option to twist his wrist x and y with w and s keys"). In `tools/stk_pose.html`,
  so it reaches the samurai's and the crawler's posers by their makers. A "W/S" button cycles through tilt as you look (as before),
  the part's own X, and its own Y (`WS_MODE`, localStorage `stkWsMode` / `samWsMode` / `crlWsMode`). `turnOwn` turns the picked
  part's bone about that local axis, 6 degrees a press (2 with Shift), and it is kept as a change (`animEdit`).
  - `tools/wskeys.js` (sam_pose, real clicks and key presses): three W presses turned his wrist 18.2 degrees about its own X, and
    three S presses 22.9 degrees about its own -Y. Both were kept as a change.
  - TRAP: the button setup first sat above `WS_TXT`'s declaration. That was a dead-zone crash that stopped the whole page from
    loading, caught headless before his tab reloaded.
- **The samurai's poser is built from the knight's page**, and `make_sam_pose.py` now undoes the knight-only `STK_BASE_SAVED`
  edits before its own replacements: the samurai's moves are his file's own and keep their fix-ups. A new knight-only edit there
  needs an undo line in the maker, or the maker's anchors break, as they did with `LOCK_DEF`.
- **Changes for just their moment, smooth, by default** (2026-11-30). The owner: "make sure all my moves when i move then pause it
  save it for that instant and make it smooth". Asked, he chose "just that instant" over the whole move or until the next change.
  It is in `tools/stk_pose.html`, so all three posers have it.
  - A change made with "Changes: just this moment" (now the default; the button still goes to "whole move") is marked on its key
    (`k.mb[bone]`).
  - `animTracks` keeps those apart (`animTracks.M`): each is the turn from what the move and the part's carried changes
    (`carriedD`, the old Catmull curve as a function) have at that moment onto what he left it at.
  - `animPoseRaw` lays each on with a half-cosine over `momentSpan` (0.35 s of the move, 5-20% of it) either side. Two of a part's
    changes nearer than twice that run from one to the other (smoothstep).
  - Old keys without the mark stay carried, as before. In the samurai's maker a finger is pinned for the whole move only in
    whole-move mode.
  - `tools/momentcheck.js` (real click and W presses, sam_pose): exact at its moment (24 degrees, 1.2 off what was left, the
    unsmoothed owner bone); 12.5 at half the reach; 1.0 past it; the biggest step round the loop 2.1 degrees per 1/240.
- **"IT KEEPS REVERTING ANYTHING I DO IN THAT EXACT MOMENT … ADJUST EACH FRAME IN REAL TIME"** (2026-11-30). In the knight's poser
  five things took a change back, found on his own sweep (`tools/stklastwins.js`, with his state copied in from the tab;
  `tools/stkonepress.js` press by press):
  1. **The sweep's old adjustments came back.** On screen they were cleared to [], but storage kept all 5 and they returned on
     the next load. Their 'hold' entry at 0 (w 0.12) pulled his arms into the hold right where he worked. Now they are cleared
     and saved, always.
  2. **`keyHere` took any change within 0.02 of the moment as the same change.** Working frame by frame, a change at 0.13 went
     into his key at 0.111 and was stored at 0.111 with 0.13's pose: 56 degrees off at 0.13. Now it is the same frame only
     (0.5 / BAKE_N), and a paused edit is snapped onto the bake's own frame (a 480th of the move at most).
  3. **The bake smoothed his parts.** Each change was measured against the smoothed display and blurred again, losing 2-3
     degrees and more with each press. `stkOwnHas` now leaves the parts he has touched unsmoothed, since the knight's moves are
     the game's, already smooth. In `make_sam_pose.py` it is undone, because the samurai has `samOwnSet`. The "kept as the turn
     you gave it, laid on the raw move" path (`eSeen`) runs only in a poser with neither.
  4. **A part held as it played overrode later changes.** Now its held moments within the change's reach are dropped.
  5. **An elbow placement re-swung the arm.** Now turning that arm's clavicle, upper arm or forearm lets that side's placement go.
  - **Result:** four W presses of 6 degrees end 1.7 degrees off (raw, bake and screen agree), and a forearm drag 2.3 degrees.
    It was 9-56 degrees. The samurai's `momentcheck.js` is unchanged at 1.2.
- **The sweep saved smooth, to your eye, and his right elbow unwrung** (2026-11-30: "SAVE THIS BUT MAKE EVERYTHING LAG AND GLITCH
  AROUND LESS SMOOTH IT OUT. MAKE THE SWING REACH PLAYER EYESIGHT TOO"; "MAKE HIS RIGHT ELBOW NOT AS SKINNY AND TWISTED TOO BUT
  KEEP ANIMATION EXACTLY THE SAME").
  - **Smooth:** his 31 frame-by-frame changes left the left hand jumping 44.5 degrees in a 240th, with a jerk of 40. The parts he
    touched are now smoothed lightly in the knight's poser (`stkSmoothTrack`, sigma `STK_OWN_SIG` 5 moments, defined on the
    `stkOwnHas` line so the samurai maker's regex takes it out with it). Steps are 4.6 degrees at most and jerk 0.5. His changes
    stay within 3.7 degrees median and 12.8 at the 90th percentile; the jagged left-hand ones at 0.33-0.38 are rounded off by up
    to 43. Saved to the game (gSwing 17:58). Backup in the scratchpad.
  - **To your eye:** `stkAimBaked` takes `raise` and lifts as well as lowers (up to 20 degrees back at the waist). The sweep's drop
    went 0.22 → 0. `stkBlows`: the head at the hit went 1.46 → 1.70 m, your eye being 1.70 over his feet.
  - **Elbow:** `stkElbowUntwist(u)` runs after `stkGrip`. It takes 80% of the right forearm's roll about its own length (off the
    bind, read from the skeleton's `boneInverses`) out of it and turns the hand back to its world turn.
    - `stkElbowCheck`: wrung 149 → 30 on the sweep, 39 → 8 on the slam, 30 → 6 on the thrust. His fist moved 0.00 cm and turned
      0.6 degrees at most.
    - The poser does the same on display (`stkElbowPose`, `restQ`), so a save carries it and the game takes the remainder.
  - `stkFight`: over at 87.9 s, 28 of his blows landing, 68 health lost (84.8 s, 24 and 56 the last run): his swings at your eye
    land a little more.
- **His slam saved again** ("SAVE THIS SO FAR", 2026-11-30 18:09): his 22 changes, through the poser's Save. Backup in the scratchpad.
  `stkBlows`: the head at the hit is now -0.05 right, 1.58 up, 2.46 ahead (it was 0.56 right), square on you. The sweep is
  still at 1.70, your eye.
- **Back to the slam just saved; all his edits in the game** ("REVERT BACK TO THE ONE I JUST SAVED. PUT ALL HIS NEW MOVES AND EDITS
  TODAY IN GAME", 2026-11-30).
  - The saved gSlam (18:09) is now the poser's Slam base (`stk_game_anims.json`). His Slam changes were cleared, so they are not laid on
    twice; a backup is in his browser as `stkBackup.beforeSlamRevert`. The poser's slam is within 0.8 degrees mean of the saved one.
  - His one Walk change was saved too (gWalk, 1.4 s). `stkStandCheck`: the game swaps in gSlam, gSwing, sIdle and gWalk. The game-side
    work of the day (elbow untwist, the sweep's aim to the eye) is in main.js.
- **A heel, and A/D twisting a leg at the knee** (2026-11-30: "I NEED A HEEL JOINT"; "MAKE IT SO I CAN TWISTE WHOLE LEG AT THE KNEE
  JOINT WITH A AND D"). In `tools/stk_pose.html`, so all three posers have them.
  - **Heel dots** (`heel:R` / `heel:L`, `heelAt`: a third of the ankle-to-ball run behind the ankle, at the sole). Dragging up or down
    rocks the foot about it, and across turns it on it. The ankle is placed by turning it about the heel, and the leg is solved to it
    (`plantFoot`, also in the frame loop while dragging). On letting go, Thigh, Calf, Foot, Ball and Toe are kept as changes.
  - `tools/heelcheck.js`: the foot rocked 23 degrees and was kept within 0.1 (samurai) or 1.9 (knight). The heel point moved 5-6 cm,
    partly because `heelAt` is re-measured on the turned foot.
  - **A/D** with a leg's dot picked (knee, leg, shin; `legSideOf`) turn the thigh about the hip-ankle line (`twistLeg`), 6 degrees a
    press. Three presses swung the knee 4.5-4.9 cm with the ankle fixed (0.00-0.68 cm).
- **His kick's right foot steadied, then saved** (2026-11-30, "Make his right leg foot not wiggle like that then save this"). The kick
  had 21 changes on the right leg.
  - Measured with `tools/kickfoot.js`, his state copied in: the foot's path stopped and started 3 times, as in the game's kick, and it
    barely turned back and forth (2/1/0 against 3/0/0). The toe tip bobbed 3 times against 1.
  - Tried and dropped:
    - Catmull through runs of moment changes (kept: it is smoother in general) changed nothing here.
    - Smoothing his leg parts at 12 made the foot swing sideways 4 times.
    - Smoothing only his changes off the game's move (`stkSmoothDelta`, in the page but unused) swung it 9 times.
  - Kept: Ball and Toe at 12, the rest at 5. The foot's path goes back and forth as the game's kick does, and his changes hold to 2.5
    degrees median.
  - Saved as gKick 18:30 (backup in the scratchpad).
- **His thrust saved, and further out by a lunge** (2026-11-30, "save this for now make him thrust it further out it should look more
  like a thrust keep animation the same"). His 17 changes were saved first (gThrust 18:36).
  - At the hit (0.29) the maul points straight ahead, his left arm is straight (99% of its length) and his right is bent 90 degrees.
    Turning arms, shoulders or spine about any axis mostly moved the head up or down (`tools/thrustreach.js`). The reach has to come
    from the body.
  - `stkLunge` (an adjustment with `lunge` and `drop`) drives the hips that far along his front and down, eased about its moment like
    `applyAdj`, with both feet re-planted (`plantFoot`).
  - Tried: 0.30 with a 0.08 dip slid the feet 10 cm; 0.25 with a 0.20 dip slid them 1.4 cm and pushed the head 0.25 further out, with
    nothing changing away from the hit. That one is set as `ANIM.adj.Thrust` and saved (gThrust 18:38; the pelvis track carries it
    into the game).
  - `stkBlows`: the thrust's head at its hit is 0.24, 1.88, 2.62 (right, up, ahead). It was 0.22, 2.18, 2.19 on the game's own take:
    0.43 m further out and 0.30 lower, nearer your eye.
- **All his changed moves in the game** ("put the thrust and other moves in game for now", 2026-11-30 18:4x): every move with a
  change, hold, pin, elbow or adjustment was exported at once: Sweep, Kick, Thrust, Walk and the Stand; the Slam stays as saved.
  The Stand now carries the owner's two old holds (left forearm, Spine_01), and the Spine_01 hold turns his chest up to 19 degrees
  off front in places (it was 0-4).
- **His voice deeper** (2026-11-30, "pitch the strong knights voice down more"). His voice is the farmers' recordings (`farmVox`),
  played at `clamp((pitch/124)^0.25, 0.93, 1.07)`; his `pitch` 84 already sat on the 0.93 floor. `voice.rate` now overrides that,
  his at 0.80 (four semitones down), and his synthesised growls' `f` went 0.55 → 0.48. `stkVoiceCheck`: hit, his growls play at
  0.31-0.39. Music test 23/23.
- **His walk straight** (2026-11-30, "make his toes point forward and make is feet glitch around less they should stay straight on
  the walk then save this to game"). On his walk (26 changes, the right thigh, calf, ball and toe held) the toes swung -27 to +27, the
  right knee was out 15-58, and the foot jitter was 0.6.
  - `tools/stkwalkfix.js` rebuilt it from his state, each of 240 moments:
    - each leg twisted about the hip-ankle line to a knee of -8/+8, by how bent it is;
    - each foot turned on its ankle to -4/+4;
    - the legs smoothed (sigma 3).
  - That is the walk's base in the poser now; his walk changes were cleared, with a backup in his browser (`stkBackup.beforeWalkFix`).
  - Saved as gWalk. TRAP: `stkFootTwistFix` rewrote the saved walk's foot twist to the hold's at load and turned the toes 26-96 out
    in the game. It now skips `_stkBaked` clips.
  - `stkWalkFeetGame`: toes -4/+4, knees -8 and 4-10 in the game (`tools/stkwalkfeet.js` the same in the poser, jitter 0.18).

## The strong knight's court and scene, rebuilt (2026-12-01)

The owner asked for: no fountain; his court bluer, darker and more sinister than the first; him in mist that clears as you come; a scene
where he draws, takes the owner's hold, zooms to his eyes, then charges and kicks you through a green-and-white stall; on your back, a
blurred, muffled sky with the lighthouse beam over you, clearing as you turn to him; Myles (if he came in with you) charging and slammed
flat; no marionette; armour that clanks as he moves and dents until plates pop; and his voice far deeper.

- **The court**
  - **No fountain:** `c13BuildMarket` keeps its spot as `c13Thrive.mid`, which `placeSwordKnights` uses for his facing. Its warm lamp is
    gone too.
  - **The west court's own light:** `c13WestK()` eases 0 → 1 over the ten metres past the arch. Through it the tint goes x0.66/0.80/1.04,
    the fog x1.45, the moon x0.62, ambient x0.55, the hemisphere cold (0x141c30), the stone's emissive from warm to `_c13Cold` and
    x0.6, and the lamps x0.55.
  - **The shroud:** until `stkSeen`, 90% of the mist puffs are born round him (radius 0-3.2 m, height 0.2-3.4). Their alpha is x
    smoothstep(distance, 10, 24), so they are gone by 10 m and the cut starts at 9.5.
- **The cut**
  - `STK_T` is longer for the draw (`out` at 9.05). `gDraw` plays from `look + 0.1`, then `gIdle` (the owner's hold).
  - TRAP: his mixer never ran in the cut, because `frozen()` stops `updateMutantUnit`. `stkCutTick` now steps `u.mixer`, `stkGrip`
    and `stkElbowUntwist` itself, with slow motion through `C.slow`.
  - After `out`, `stkCutAct` runs these phases:
    - **charge:** `gWalk` x2.5 at 6.8 m/s with plate steps; at 4.2 m `gKick` x1.25, timed to land at 1.45 m.
    - **fly:** 0.78 s back into the stall, the view wheeling up.
    - **lie:** 3.9 s. Blur and lowpass come from `stkSenses` (the canvas CSS filter and the deep's `uwLP`). `stkSkyBeam` is a clone of
      the lighthouse beam 260 m out and 85 m up, timed to pass over you 2 s in. He walks up to 4.6 m from you.
    - **turn:** 2.2 s, clearing.
    - **myles:** only if `MINO.stage === 'with'`. Myles is set 3.2 m behind you and `oRun`s in at 8 m/s, with `MINO.cutHeld` holding
      his own update off. `gSlam` is timed so its hit (0.467) meets him. Then: `stkLayMylesFlat`, slow motion 0.9 s, a mist burst, blood,
      and a 0.62 s arc 3.8 m back, angled 0.9 rad off you.
    - **stand:** up to your eye at the wreck. `stkCutEnd` puts you there (`C.endAt`), clears the filter and the lowpass, brings the
      marionette back (hidden through the cut, `marJoin`), and charges Myles only if the cut did not.
  - TRAP: `cullUnitModels` culls by YOUR camera's frustum, which hid Myles in the cut's shot. It does not cull during `stkCut`.
- **The stall** (`stkStallPlace`, lazily from `stkTick`): `c13Stall` with `c13AwningTex('green','chalk')`, about 14.5 m from his post
  toward the arch and off to one side. It is built after the castle's lanterns are instanced, so its lantern is never drawn; its point
  light (which lit him white) is set to 0. `stkStallBreak` throws every piece (`stkDebris`) and drops its solid. On a reload with
  `stkSeen` it is laid in pieces at once.
- **Armour**
  - **Dents** (`stkDent`, `stkDentsTick`): ten per body, each in the frame of the piece's bone, set on the body's `stkDentP` /
    `stkDentD` every frame. The vertex shader presses the skin in along its normal after skinning (smoothstep over the radius) and
    `vStkDent` darkens the hollow. Each blow deepens a dent within 12 cm of it.
  - **Steps:** each foot coming down (its height over its running minimum, lifted 0.11·s then down to 0.035·s) plays a clink, a thud and,
    every other step, a rattle. Turning faster than 1.6 rad/s plays a scrape.
- **Voice:** rate 0.66, f 0.40.
- **Checked:**
  - `stkKickCut` (and `&solo=1`, read from the probe page's own `location`) runs the whole cut: Myles at the knight, slammed and thrown;
    the screen filter cleared after.
  - `stkFight`: 95 s, 44 and 29 blows (one 41 s run was chance).
  - Music test 23/23.
- **"the sweep move doesnt look like the one i edited"** (2026-12-01). Two things:
  1. His poser had lost his sweep: 0 changes, the old base. His edited sweep was only in the game (gSwing 2026-11-30 18:39). "Go back to
     this save" put it back as the poser's sweep (`stkBase`, 0.36 degrees from the game's).
  2. In the game, the aim at your eye (`stkAimBaked` with `raise`) chased the maul's head frame by frame and rocked his waist 11 degrees
     forward then 8 back within a tenth of the sweep (`stkSweepAim`). Raising now takes the lean the hit needs at the hit (`c._aimHitTh`,
     cached on the clip) and eases it in and out with `k`. It runs 0, -1.9, -6.5, -7.5 (hit), -7.5, -6.0, -1.7; the head at the hit is
     still 1.70 m.
- **Feet flat on the ground** (2026-12-01, "look how his right leg looks during the kick his toes and foot should be straight flat on the
  ground … make me able to shape his feet more"). On the kick his planted right foot was rolled onto its edge (roll 42-48 degrees; flat
  reads about 13).
  - New in the knight's poser (STKONLY): **Flatten this foot** (the picked leg's foot, ball and toes set flat and 4 degrees out, kept as a
    change at this moment) and **Feet flat on the ground** (per move, `lockOf().flatFeet`; `stkFeetFlat` in the bake, eased off as a foot
    rises from 3% to 8% of his height). A flat foot is the hold's first moment with its heading taken off (`stkFlatRef`).
  - The poser's kick had lost his changes, like the sweep (0 changes; the cause is not found, his own storage). His last save was taken
    back, flat feet turned on, and it was saved as gKick 22:40. Right foot on the ground: roll 14-17, toes 5-9 out.
- **His walk's right foot flat again** (2026-12-01, "fix his right leg again on his walk"). Knees and toes were still straight, but the
  right foot rolled onto its edge on the ground: 27-32 in the game, where flat is about 13 (`stkWalkFeetGame` now reports roll, and roll
  on the ground). "Feet flat on the ground" was turned on for the walk and it was saved (gWalk 22:44). In the game the right foot on the
  ground is now 13-14, the left -14 to -8, the toes 4-5 / -9 to -3, the knees unchanged.

### Undo last edit in the knight's poser (2026-12-01)

The owner: "make an undo last edit in the poser". Undo was there (Cmd+Z, the Undo button) but seemed to do nothing, measured
(`tools/stkundocheck.js`): a CLICK on a dot that moved nothing went through `endDrag` and kept the part as it already was at that
moment, a real change (`{t, bones:{Forearm_L:…}, mb}`) and an undo step each time, so after a few clicks Undo took off clicks, not his
last edit, and the part was quietly pinned there. Now a press-and-release under 2.5 px (`downAt`, `drag.moved`; Q/E/W/A/S/D while held
count as moving) changes nothing, unless a hold was recorded while it played (`drag.wrote`). A step is kept only when the move differs
from the last one (`animSame`, `snapEq`), and a move's step (`animState`) now holds the eased turns (`ANIM.adj`), the locks (feet flat,
left fist, right foot — `LOCKS`, the toggles mark first) and a "Go back" to a save (`STKBASE[c]` and the move's `frames`, by reference:
both are replaced, never changed in place). "Your hold" and the poses menu mark first too. The button reads "Undo last edit"; the
message says how many steps are left. Saving to the game is not undone (the save history's "Go back" is for that).
`__stkDbg().undoStacks()` shows the stacks. The samurai's and the crawler's posers get the same (built from this one).

### The draw's feet flat (2026-12-01)

The owner: "make his feet flat on the ground toes pointed towards the player on the draw animation". "Feet flat on the ground" turned on
for the Draw and saved. At first it only partly applied: the flattening was full only up to 3% of his height above his origin, and
in the draw his planted feet sit 4-4.3% up (poser `H` ~2: lows 0.04-0.086), so the left was left 9 degrees and the right 11 off flat.
Now it is full to 5% and gone by 10% (`stkFeetFlat`). The game (`PB_Q='&clip=gDraw&series=1' sh tools/probe.sh stkWalkFeetGame`,
the probe now takes any clip): roll -14..-13 / 13..14 every frame (that is flat for this rig: the walk's planted feet read the
same), toes 4 degrees out each way, i.e. pointing at you. The walk and kick were saved under the old band; they change only if
saved again.

### The strong knight's plate: worn by the piece you aim at, glancing, and his shoulder-hit fall (2026-12-01)

The owner, with `~/Downloads/Shoulder Hit And Fall.fbx`: "add this shoulder grab fall when breaking off his chest piece put it in poser
so i can adjust. make each piece wear down as they are hit ... depending on which you swing at it should do damage to that peice. make
weapons sort of deflect off the armor so you can tell its there but you can tell you are breaking it. once it breaks that part should
have no deflection in that area." Probe: `tools/probes.js stkPlate` (the katana swung for real at each piece, then at the cuirass
until it comes off, the fall watched; Myles out of it, he is kept from swinging back and alive).

- **THE FALL** (`shFall`): a Mixamo take, so into the KNIGHT pack, built alone: `NTAR_ONLY=shFall blender -b -P tools/ntar_moves.py
  -- knight` (the other 30 clips byte-identical after). 3.17 s, 3.06 m of travel straight back, ends flat (`az.endH` 1.0). Loaded with
  his knockOut/getUp (`authorStkClips` `knock`). `mutKnockdown(u, { clip, K, yaw })` now takes a reel of its own for one knockdown
  (`u.st.knockClip`/`u.st.knockK`, read by `knockClipOf`/`knockOf`, let go when he is up). `stkBreak` on the cuirass: `fall`
  `dur/1.05`, `lie` 0.5, his own `rise`, `land` 0.56; any other piece is the stagger as before.
  - TRAP — HE FELL ON THE SPOT: the reel's travel is walked from `hitFrom` and the room's clamp folded back into it; in the throne-room
    door (his post) `keepWallPush` undid every step (a trace in `c13ClampUnit`: the wall push equal to the step, every frame). The court
    mask and `c13Overlaps` both said open. `stkFallYaw` picks the heading: straight back from you first, else the least turn (to a
    full half-turn: in the door only the way toward you is open) whose 3 m pass the court, the mask, the props AND the clamp's own
    `pushOutOfKeep`/`keepWallPush`. Measured: 2.7 m travelled (was 0.0-0.2).
  - In the poser: "Shoulder hit fall" (`STK_MOVE_NAMES`, merged alone into `tools/poses/stk_game_anims.json` from a `stkExportAll`
    run). A save from the poser swaps in: `stkAnimsSwap` runs in `finish`, after the knockdown clips are in.
- **WHICH PIECE**: the edge's first touch was the piece hit, and a horizontal arc meets his left side first: a cut aimed at his helm
  or chest took his LEFT PAULDRON (`stkPlate`). Now a blow of yours is judged by the crosshair's line on his skin (`stkAimPiece`:
  `cutTrisNear` + `cutRayHit`, the bone that triangle hangs from → `stkPieceOfBone`); off him, the edge's contact as before; Myles's
  blows (`from`) as before. Measured: helm → helm, left pauldron → pauldronL, thigh → cuisseL, shin → greaveR; at the right pauldron
  from the front the cuirass is in the way; a chest cut takes his left forearm when it is across his chest.
- **THE GLANCE**: `swallStart(surface, P, pose, k)` — `k` scales the throw-back (`swallTrack`'s kick, the arm's impulse, the guard
  shock, the trauma); 1 off a wall. On plate `k = 0.3 + 0.8 x` how whole the piece was: 1.10 fresh, 0.42 at 92 % worn. The blow that
  breaks a piece returns before it (cuts through); the cloth where a piece was never glances. The plate's own arm-throw halved and
  scaled the same way (it and `SWALL` together).
- **THE WEAR**: scratches scored through the paint (`STK_SCR_DECL` `stkScr`: lines on the plate's REST surface, `vStkRest = position
  * stkScrK`, so they stay put as he moves; more and longer with wear, a second deeper set past 55 %); 16 dents (`STK_DENT_N`, was
  10 shared by eleven pieces); a worn piece lifts off him on its straps (`stkLoose`, along its normals, up to 2.2 cm from 45 % worn:
  a gap opens at its seams) and rattles half a second after a blow (`A.jig`); its ring drops and dulls (`metalHit` rate 0.92 → 0.68,
  `stkPlateRing` softer) and past 45 % the straps grind (`metalScrape`) and a bit chinks off after. The first scratch pass (bright
  0.5 grey, dense) read as white lace over the cuirass; at 0.3 it vanished in the court's dark; 0.40 x 0.8, emissive 0.036.
- `stkFight` after it (the probe swings by piece mid, never chases): the cuirass off at 24 blows (13 before: chest-aimed blows meet
  his forearm now, and the probe stands still through his 2.7 m stagger and get-up); 120 s cap reached, him at 46 hp. Music test 23/23.

### His falls on the floor, not through it (2026-12-01)

The owner, the poser on "Shoulder hit fall" at 1.8 s: "make sure hes not falling through the ground". Probe `stkFallFloor` (the lowest
point of his SKIN against his floor: the clip alone, then a real knockdown off his cuirass, every frame).
- The take drops his hips 1.8 m: the clip alone put him **1.75 m** under the paving. The game's `downFloorKeep` reads JOINTS (+0.05)
  and only from half way down the fall; on him the soles are 0.2 m+ under the ankles and the plate far outside the spine.
- `stkSeatClip(u, name)` (in `authorStkClips` `finish`, after `stkAnimsSwap`, so a poser save is seated too): every frame of the clip
  played on him, ~1800 skinned vertices, the hips lifted (or lowered) to put the lowest on the floor + 2 cm, eased over five frames
  but never below what that frame needs. shFall, knockOut and getUp (they sank 1.75, 0.37 and 0.22 m).
- `u.dfSeated` → `downFloorKeep` keeps his SKIN (`dfSkinLow`, ~600 vertices) on the floor, lift only — it had pulled him 0.3 m
  down as he stood (the joints' rule with `settle`). TRAP: measure after `u.g.updateMatrixWorld(true)`, not the model's: the group's
  own move this frame was missed and the lift fed on itself (0.43 m floating).
- TRAP: `updateSwordKnights` eases a knight's y to the court floor every frame and ate the lift (the fall blending into the rise dipped
  him 0.1 m): down, it eases to floor + `dfLift`; and the keep runs once more after `stkGrip`/`stkElbowUntwist` (they bend him after).
- After: lowest point 0.01-0.12 m through fall, lie and rise; deepest -0.019 (a coat hem, one frame).
- The poser: `tools/poses/stk_game_anims.json` shFall re-exported, knockOut/getUp's hips from the seated clip. The poser's own
  smoothing runs ROUND THE LOOP after the bake (a fall's lying end blended into its standing start: -0.11 at both ends, -0.05 in the
  drop), so `stkFloorKeep` (each bake moment) and `stkFloorKeepBaked` (each finished frame, after the smoothing) lift his hips by
  whatever skin is under the ground. All his moves 0.013 and over; a bake ~45 ms. Knight-only (STKONLY); the other posers rebuilt.

### The plate that comes off is the plate that was on him (2026-12-01)

The owner: "save the shoulder hit fall. make the models of armor that get broken off 1:1 replicas of his real armor pieces." The fall
saved from the poser (his 27 changes; `stkFallFloor`: `_stkBaked` true). Probe `stkDropLook` (his material and the drop's; two
pieces worn off by blows aimed at them, filmed on the paving worn and with the wear zeroed).
- His body (`Object_9`, 6760 verts) is a `MeshPhysicalMaterial` "knight": map, NORMAL MAP, emissive map 0.3, smooth, front side, with
  `reexpose`'s gamma 0.82 and rim from his kind. The drop was a plain `MeshStandardMaterial`: no normal map, `flatShading` and
  `computeVertexNormals` (faceted), no lift, no wear, no dents.
- `stkDropMat`: his material CLONED (`onBeforeCompile` is not copied by `clone` — `reexpose` set again from his kind, `u.knKind`
  not the rage copy), double-sided with the inside at 0.35, and the wear in attributes (`stkW`, `stkPc` the piece for its own
  scratch pattern, `stkRest` = bind position x `A.scrK` as on him, `stkDentV`). `stkDrop`: SKINNED normals (`stkSkinNormal`,
  `applyBoneTransform`'s way for a direction), every uv set, its dents pressed in along those normals in the body's frame (as
  `stkDentsTick` lays them) and darkened as on him.
- Its wear is what it showed the moment BEFORE the breaking blow (`A.wearShown`): the blow sets 1.0, and fully worn the scratches
  (every cell, long segments) made a piece a white WIRE CAGE on the floor. The heaviest scratching is sparser on him too now
  (`w x 0.55`, segments `0.25 + 0.2w`, the deep set x0.3).
- Floor, again: `stkSeatClip` each frame exactly (the five-frame ease, kept never below each frame's need, held the fall's end 9 cm
  up), and while he is down his skin is kept ON the floor both ways (the fall blending into the rise floated him 0.25 m). After:
  lying 0.01-0.04 m, deepest -0.05 for a frame as he finishes standing.

### The gargoyles after the teleport; the teleport at his court's arch; his get-up eased; the marks of the blows (2026-12-02)

- "gargoyeles should not attack when i teleport to strong knight": they wake on DISTANCE alone (`GARG_NEAR_DOOR` 5.5 m of the locked
  arch's middle) and the teleport sets you on the knight's side of that arch. `devC13Quiet` (set by `devTeleportC13`, dropped on
  leaving XIII): no wake by distance or by the door (`gargTryDoor`), no raid owed (`gargRaidOwedTick`); a fight already on is put
  back on the walls. `c13Teleport`: 20 s at 1.8 m from the arch, all four still `perch`, no raid.
- "make the teleport before the cutscene ... then i can walk into the start of it": `devC13Tick` puts you 3.6 m into the street past
  the arch, facing him (41 m off), the mist and the cold ahead. TRAP: `c13Arch`'s passage runs ALONG `u` (`ux, uz`, `L` its length
  through the wall), not across it — set along the across-direction you stood against a wall. Walked in, his scene starts at 9.5 m.
- "he lagged bad standing up from the shoulder hit he was floating laying for a sec": frame cost while down = standing (4 ms); the
  stutter was the skin floor-keep's height jumping up to 0.12 m a frame as the lowest point passed from one part of him to another.
  Eased (`u.dfT`): up at 24/s, down at 15/s. After: 0.04 m a frame at most, lying 0.01-0.07 m. A ~50 ms frame once, the first time
  the cuirass comes off (with or without his fall: the piece landing — first use), not at the get-up.
- "THE MARKs and dents on his armor look horrible", with ArtStation damaged-plate studies (gouges with torn bright lips, dents).
  The all-over scratch lines (`stkScr`) and the vertex dents (lumps on a low-poly plate) are gone from his plate. `stkMark`: each
  blow's own mark where it fell, in the plate's REST space through the bone of its piece (`body.matrixWorld x bindMatrixInverse x
  bone.matrixWorld x boneInverse x bindMatrix`, inverted, x `scrK`; measured 1-5 cm off the rest surface): an edge a GOUGE along
  `BLOW.d` (0.17-0.30 m, 2-3 cm wide, tapered, its edge rippled by sines — a HASH of floor() made square blocks, a pixel checker
  under his helm), a dark crease and bright lips; a mace, a round, Myles or a heavy blunt blow a DENT (a bowl dark toward the light,
  lit on the far lip). Uniforms `stkMkA/B[24]` (`STK_MARK_DECL`), a mark near one already there deepens both; a gone piece's marks
  leave him and go with its drop (`stkDropMat(u, B0, marks)`: a material per drop, the program shared). The per-piece wear tint
  kept, lighter (x0.35). TRAP for stills: `__c13Step` puts the camera back at your eye height — set it and `renderer.render` by hand
  (`stkMarkCheck`).

### His one-shot moves no longer loop: the fall on the floor, the draw into the hold (2026-12-02)

- **"his fall down he floats in the air"** (`tools/probes.js stkFallSide`: the cuirass broken off, his hips/chest/head and the skin under
  his hips over the paving every frame, filmed side-on with the mist off). He went down and lay at hips 0.40 m, then at 2.6 s — the
  last 0.07 s of `shFall` — rose to hips 1.23, chest 1.75, head 2.36 with 0.85 m of AIR under his hips, and the fall clip, clamped,
  held that frame through his whole lie (0.5 s), then the get-up. The lowest point of his skin stayed on the floor throughout (a heel),
  so `stkFallFloor` never saw it. CAUSE: the poser (`tools/stk_pose.html`) smooths every move ROUND THE LOOP (Gaussian, `BAKE_N` 240
  moments, sigma 2.5-5, toes 12), interpolates moment 239 into moment 0, and `__stkExport` takes its last frame at t 0.99999 — i.e.
  the FIRST pose. A move that does not loop had its last ~4 frames blended back into its start (shFall's pelvis 24.8 → 30 → 43 → 61 →
  78.7 = frame 0) and its first ~3 frames into its end (78.7, 91, 98, 99.6).
- **"the way he spins his hammer after the draw it flips unnatural"** (`tools/probes.js stkDrawHold`: his scene started in front of
  him; the haft's way (hilt→head) in his frame every frame, its turn and roll, the draw's and the hold's weights). Three things:
  1. the draw's wrapped end: 18, 38, 36 degrees in three frames at 2.00-2.05 s, the maul thrown back toward the draw's start (on his back);
  2. then the kind's 0.22 s crossfade into the hold, 95 degrees at up to 16 a frame;
  3. at the draw's START a 77-degree pop for one frame: `stkGrip` ran TWICE a frame in the scene — in `stkCutTick` after the mixer,
     and again in `updateSwordKnights`, AFTER `stkCutTick` had started the draw with `mutPlay`: `getEffectiveWeight` is stale until
     the next mixer step (a reset action keeps its last weight, 1), so the baked-arms pass laid the draw's first frame on him.
- Fixes:
  - `STK_ONCE` (gDraw, shFall, knockOut, getUp) + `stkUnwrapEnds` in `stkAnimsSwap`: a saved move WITHOUT `once` has each end held at
    the last frame the seam does not reach (`M` poser moments: pelvis 5, toes/ball 20, the rest 9 — about 1.8 sigma). shFall now lies
    at hips 0.39, 3 cm under them, to the get-up.
  - The poser: the same `STK_ONCE`; `moveOnce()` → the Gaussians clamp at the ends (`bakeIx`), playback does not interpolate 239→0,
    the bake warms on moment 0 not the loop's end, carried changes (`carriedD`) and just-this-moment changes and held stretches
    (`REC_FEATHER`) never reach across the seam, and `__stkExport` writes `once: true` — the game then leaves the ends alone. Headless:
    `PB_PAGE=stk_pose.html PB_Q='&run=/tools/stkoncecheck.js' sh tools/probe.sh x` (pelvis at each end: the fall 101 → 24.7, the draw
    steady, the slam — a loop — unchanged). A RE-SAVE of the Draw / Shoulder hit fall from the poser gives the clean ends exactly.
  - `stkCutTick`: the draw played out, gDraw and gIdle eased one into the other by smoothstep over `STK_HOLD_IN` 0.9 s (weights set
    by hand before the mixer step, `C.holdIn`). The haft now: up in his right fist → upright in front of him → across him in both, at
    most 3.1 degrees a frame (was 38). `updateSwordKnights` skips `stkGrip` for the scene's unit.
  - STILL THERE (not asked for): before the scene he holds the maul across him, and the draw starts with it on his back, so the
    draw's fade-in (0.57-0.77 s) swings it from his hands to his back at 12-20 degrees a frame. Standing him with it on his back
    until the scene would make the draw read as a draw.

### His court lighter; no brazier at his way in; his stall the castle's own (2026-12-02)

- "make it a little more illuminated in the fight with strong knights section": `C13_WEST_DIM` 0.55 scales every light's drop in his
  court (`c13WestL()`: moon, ambient, hemisphere, the stone's emissive, the lamps) and the tint's; the cold colour and the thicker
  fog are as they were. Declared up by `C13_AIR_MIST` (the mood's tint reads it).
- "take out the brazier closets to the door when you walk in to his fight put it somewhere else there near a wall": the four round
  the gargoyles' arch door (`BZ_SITES.c13.zones`) are picked within 12 m of the door on EITHER side; one stood 6.6 m inside his side,
  against the wall of the way in (local 0.0, -0.6). `BZ_SITES.c13.moveOut` + its pass in `siteBraziersMake`: every pick as before,
  and one on his side within 18 m of the arch moved to the first candidate by a wall on his side, 18 m+ from the arch, 8-30 m from
  his post, 4.5 m+ off the post→arch line his stall stands on, 6 m from the others. It went to local (-8.1, 12.9). A zone's `ok`
  filter also exists (unused). Keeping the ring east-only instead gave the gargoyles' court two more braziers (one 4 m from its
  door) and the general pass a new one 11 m into his way in. `tools/probes.js stkCourtLook` (every brazier's side, distance to the
  arch and to him; stills from inside the arch and of his stall). Castle XIII stands 10 braziers either way.
- "make the stand look like a normal one": his stall was `c13Stall` (Castle XIII's market stall) with its own chalk-and-green awning;
  the green-striped stands everywhere else are the props pack's `mpStall`. `stkStallPlace` now builds `CP.kinds.mpStall`'s parts as
  meshes (turned as `cpLayScene` turns a stall, +PI), waits for the pack (`CP.ready`), a `c13Solid` its size; `stkStallBreak` sends it
  to boards the way `cpBreak` does a wooden prop (`shatterStore('crate', …)` with its own skins, world coords off the group — the
  castle's frame is local — the court's floor, `still` on a reload: laid, quiet). `stkKickCut`: through it into boards, the scene whole.

### The poser's lag (2026-12-05)

"FIX THE LAG ITS HORRIBLE NOW": a bake (every edit) was 65 ms — the floor keep skinned 700 points of him at every one of 240 moments,
before the smoothing and again after. Now once, after the smoothing (`stkFloorKeepBaked`), at every 4th moment, 360 points, the lift
between eased and laid along each sampled moment's own up (`ups`): 8-12 ms a bake, every move still on the floor (worst -4 mm).
The owner's edits of that session were thrown away at his word ("RESET THE POSER DONT SAVE WHAT I DID"): the five
`tools/poses/stk_anim_*.json` back to the pushed commit and the page's localStorage written from them (a copy of what he did kept in
the session scratchpad); the game's moves were not touched.

## The "with Myles" teleport (2026-12-07)

The owner: "have a 'spawn with myles' for the strong man fight so i can see that cutscene". The menu's DEV ONLY section has
**Teleport to the strong knight with Myles (dev)** (`#m-c13m`), which calls `devTeleportC13(true)`. It is the same teleport as
`#m-c13`, plus three things:
- **Myles is made early.** If he was never made (`!MINO.u`), `MINO.restored = { s: 'with' }`. This is the restore's way of
  making him at once in XIII (`updateMinotaur`'s `early`), rather than waiting for the first castle within 420 m.
- **The black holds until he is joined.** `devC13Tick` holds the black (and returns true, so you stand still) until
  `devC13MylesJoin()` finds him made and his restore applied. That sets stage 'with', ally, answer 'yes', place, and
  `minoJoin`s him 2.6 m behind you. It gives up after 25 s.
- **The standoff plays even in dev mode, once** (`stkDevCut`). Both `stkHoldWake` and the cut's start check read
  `!settings.devMode || stkDevCut`. `stkCutEnd` clears it. If he was seen but never woke, `stkSeen` is reset so a second
  press still shows it.

After the scene in a game (knight awake, stall broken, Myles 'down'), the scene does not play again; reload for another
look. Myles is left lying (`down`, `dying` and `dead` are not stood back up).

`tools/stkmyles.js`: `PB_PORT=4243 PB_WAIT=500 PB_Q='&f=/tools/stkmyles.js' sh tools/probe.sh evalFile <out>`, with
`&dev=0` and `&twice=1`. It presses the real button and holds W into the court. The scene's stills must be drawn through
`b.stkCamS()`, not the player's camera: through the player's camera the court is empty and level, because the scene is on
its own camera.

Measured, both dev on and off: Myles at 2.6 m when the black lifts, the cut at 9.4 m after 8.3 s of walking, the phases
intro → charge → fly → lie → turn → myles (slam, hit, fly) → stand, and then Myles 'down', flat, the knight awake.

## The strong knight: balance, bigger blows (2026-12-07, partly measured)

The owner asked: "make the big knights health and armor more balanced it takes a bit. make his moves more exaggerated and fluid".

**Balance.**
- `hp` went from 170 to 125.
- Each `STK_PIECES` hp is about two thirds of what it was (the cuirass 26 → 16, 8 light blows).
- `STK_PLATE_K` went from 0.2 to 0.33.
- By arithmetic, a player who works the chest needs ~29 light blows, against 43 before.
- `stkFight` (its blows aimed at each piece's middle) took 50 blows in 82 s. The cuirass needed 23 blows because blows meant for it
  landed on the left arm first (`gone` 00000100000 at 15 blows).
- Not yet compared with `__stkNoExag` on. The compare run (`tools/stkexag.js&p=stkFight&noexag=1`) was stopped by the owner.

**Bigger blows (`stkExaggerate`, after `stkAnimsSwap`).**
- Each of gSwing/gSlam/gThrust/gKick has its upper body (and, for the kick, the right leg) carried further from its turn on the
  contact frame, by `STK_EXAG`.
- The envelope (`stkExagEnv`) is nothing at the start, full at the cock (`cockF`), nothing at the contact and nothing at the end.
  The follow-through is grown only `STK_EXAG_AFTER` (0.6) as much.
- `window.__stkNoExag` turns it off.
- `stkBlows` showed the maul head at every set contact unchanged (to 0.01 m). The swing's fastest went 21.8 → 30.8 m/s. At the
  first settings (slam 0.45, no `AFTER`) the slam's head rose to 4.28 m (was 2.86), and `stkFlow`'s worst maul-head jerk in the
  recovery went 1,578 → 2,388 m/s². It was turned down to slam 0.35 and `AFTER` 0.6, which has not been re-measured.
- `fade` went from 0.26 to 0.34.

## The final boss's backswing held (2026-12-09, `MUT_ATTACKS.dA*`)

The owner asked: "make the final boss animations feel better and look better to fight. his backswing is too fast to read too".

`tools/dantewind.js` samples Dante's clips with his fists in his own frame, then runs a 40 s live fight (`&live=0` skips it). Its
static "as played" lines read `u.atk` before the natural pass has run, so they show the OLD wind. Trust the live lines.

**Before:** each clip played whole at its `rate`, with no hold.
- The smash: the fists up over his head in 0.80 s, then down 0.30 s later.
- The backhand: the fists thrown 3.4 m back in 0.55 s, then through in 0.18 s.
- The quick backhand (dA3, rate 1.9): 0.44 s, then 0.14 s.

**The furthest back, measured** (the frame where the fists are furthest from where they are at the contact): `cockF` is 0.73 for
the smash (frame 0.417 of 0.568) and 0.75 for the backhand (0.367 of 0.49).

**Now** they use `natHold` + `fluid` + `holdT` + `strikeRate`.
- The smash draws up in 0.85 s, holds 0.28 s, then strikes at 1.4x.
- The backhand draws back in 0.62 s, holds 0.22 s, then strikes at 1.5x.
- The quick one draws in 0.48 s, holds 0.10 s, then strikes at 1.9x.
- Live: holds of 0.27 / 0.20 / 0.13 s. CORRECTION: that first run went through the `ease` path and NOT the hold. His kind has no
  `fluid`, and `mutAttackTable` took every swing's `fluid` from the kind; the "holds" were that path's slow ease into the cock. Fixed
  the same day (a swing with `holdT` keeps its own `fluid`). Re-measured live: 0.28 / 0.22 / 0.12 s, and he still lands his blows.
- The contact still lands on `A.wind` (the clip shows exactly `hit` there), and the reaches and damage are unchanged.
- Stills at the hold: the smash's arms up over his head, the backhand's arm wound across his body.

## His court is his (2026-12-10)
The owner: "the atmosphere and scenery of the strong knight fight dont seem good enough" → "Build all four", and "maybe a pile of
dead knights or farmers exxageratingly high". Stills (`tools/probes.js stkCourtMood`, `&tag=`): it was the market square re-lit cold.
- **The festival down, his court only** (west of `C13_ARCH`): `c13BuildBunting` drops the lines whose middle is west (picked as
  before, so the east's lines are unchanged); the window boxes there keep boards and earth, no leaves, blooms or ivy (instances
  zeroed); two in three of the wall torches are built `out` (`c13AddTorch` returns before the flame/wash/lamp; no pool).
- **The beam keeps turning** (`stkCourtTick`): after the scene, while you are in his court, `stkSkyBeam` is aimed over the heap
  and turns at `LH_BEAM_RATE` (one pass every 11.4 s); `stkCourtGlow` (0..1, a gaussian on its angle) lifts the moon x2.5,
  the ambient x1.9 and the stone's emissive x1.55 in `c13LightsTick` for the second it is over you.
- **The storm is over his court while he lives** (`stkStormOn`): `updateLightning` strikes anywhere round, near, every 9-23 s;
  his death or leaving gives it back to the sea. Uses the existing `boltStrike` (no light added: `boltLight`/`boltAmb` wait at 0).
- **The heap** (`stkPileBuild`, `stkPileSpot`, `stkDeadGeos`, `stkLimp`): 9.6 m high, 5.2 m radius at the foot, slumped and
  uneven (`stkPileR`). The five garrison models (`FARM_FILE`, 774-950 triangles, already downloaded for the castles) each
  posed limp six ways by their own joints, baked out of the skin, laid along +Z on back or face, then 46 of each placed on the
  slope (more low than high) and merged: 230 men in five draws, ~200k triangles, on a dark lumpy core (no paving seen through),
  22 swords standing in it and round it, a stain under it. Lit off their own colour at 0.34 (`c13Lift`): at 0.09 and darkened it
  was a black bush. Solid (`c13Solids`, r 0.78 R). Placed off your way in and his charge line (beside/behind his post).
  The far detail (`lodTick`) takes it at range.
- **His slam marks the court** (`stkCourtSlam` from `stkFightFx`'s slam): `stkCrack` (a pool of 16 decals: crater, branching
  cracks, pale dust and lit lips — dark-only cracks did not read on dark paving) and `stkGutter` (c13 braziers within 9 m:
  flames out, lamp to a fifth, back over 1.3 s; never toppled).
- **Light level kept**: with two torches in three out the court read darker; the west dimming on the ambient/hemisphere was
  eased (0.45 → 0.36, 0.40 → 0.32). Mean luma at the views, before → after: mid 19.3 → 20.5, him 22.9 → 27.0, wide 19.9 → 21.8.
- **Checked**: `stkFight` before 77 s / after 94 s, his swings ~15 a minute both (timing is chance-heavy run to run); `stkKickCut`
  plays through (Myles flat, filter cleared, seen). No console errors. `__bw.stkCourtS()`: `info`, `beamPeak`, `beamOff`,
  `flash`, `crack(x, z)`.

## 2026-12-11 — Myles not red, thrown as a ragdoll, talks on E; the heap real and solid
- **Red**: nothing had changed on him; his hide's red-brown was lifted by its own glow (`emis` 0.22, the map lit by itself) and the gate's
  torch. His kind's `matMore` takes Minotaur_Base/Hair to (0.58, 0.72, 0.86) linear, colour and emissive: torso (25,19,19) → (21,18,18).
  `tools/mylesred.js` (at his post: materials, lights within 8 m, stills with lights/glow off).
- **Thrown**: `stkLayMylesFlat(sk, mu, away)` throws him with `kickRagStart(mu, …, 2.2)` and `kickRag.onDown = minoRagLie` (a new hook in
  `kickRagStep` — default still `kickRagRise`). `minoRagLie`: the fall's last frame turned so his head lies the ragdoll's way, set on its
  hips, `ragOut` eases the joints in; `MINO.spot` is there, `MINO.t` past the fall. `minoDownStep` waits while `u.kickRag`. In the scene
  ('myles' phase) the ragdoll is stepped by the scene (`M.rag`, slowed with it) and the camera follows its middle (`M.rc`); the old arc
  is the fallback. Measured: ~6 m, landed, flat. The talk target (`MINO.prox`) is his length on the floor while he lies.
- **Talks on E only**: `stkMylesFlatStep` no longer starts the talk; `minoFlatTalk` (the prox's E) starts his song with it.
  `tools/stkmyles.js &look=1`: 300 frames after the knights die, no talk; E aimed at him lying → the talk.
- **The heap**: 66 men of each model (330), a third of them a layer down half into the core, and the core painted as men deeper in
  (`stkPileCoreTex`: limbs of mail, tabard red, leather and skin, lit at 0.22) — no black between them. Solid to its outline: 20 discs
  round `stkPileR(0, a)` beside the old one; walked at from six sides you stop 4.9–7.2 m from its middle (was 4.32 everywhere, a metre
  and a half into the bodies). `tools/probes.js stkPile` (`&tag=`).

## The entrance with the man in his fist; the fog over the heap; the court's gore; a little harder (2026-12-11)
The owner: "make when you enter the strong knights fight he is facing the other way closer to the body pile. make him turn his head back
while holding something you cant see in front and then it zooms in on the eyes improve the eyes clip in the helmut too. when it zooms out
a little he should turn around to reveal hes holding another farmer by the neck … squirming in pain and kicking to be loose. have the
strongknight then throw the knight into the pile with insane force use the half life sounds we have too … also have the fog cover the body
pile and strong knight … slowly revealed also have the castle covered in blood and farmers body parts scattered all over … make strong
knight a little harder of a fight."
- **Where he stands** (`stkTableau`, from `stkTick` while `!stkSeen`): on the heap→arch line, `R+1.3`..`R+3.4` from the heap's middle,
  facing it; his post (`u.knPost`, shared with `KN_POSTS`) is MOVED there — knCalm and the stall use it — and the old door post is kept in
  `stkVic.post0`: the scene also starts within 6 m of it (you may walk to the throne door first). `__stkOldEntry` = the old face-off.
- **The man** (`stkVic`, kind `stkVictim` = farmer1 + c13Body): a real unit (`makeMutant`) flagged `u.stkHeld`; `updateMutantUnit` hands
  him to `stkVicStep` before anything of the fight (so a frozen court still moves him). Held: the town's `rShake` looped at 1.6x and laid
  over it `stkVicStruggle` (legs kicking on uneven beats, knees snapping, hands up at the fist, writhing, head back), his voice's 'hurt'
  every 0.8-1.7 s; `stkVicAttach` moves the whole of him so his neck bone is at `stkGripPoint` (16 cm past the knight's right hand along
  the forearm) and turns him with the knight, so he faces where the knight faces. Killed in the fist by you: let go, an ordinary death.
- **The knight's hold** (`stkHoldPose`, world-space aims `stkAimW`/`stkTwistW` after the mixer and `stkGrip`): right arm out at the
  shoulder, forearm a little up, `lift` raising both; `look` turns spine 0.14 / spine 0.22 / neck 0.30 / head 0.34 of it about world up;
  `swing` 0..1 the throw (wound back and up to 0.45, then out along the heap). Before the draw his maul is ON HIS BACK where the draw takes
  it from (`stkMaulOnBack`: `Weapon_R` put at its place against `Spine_03` in `gDraw`'s first frame, sampled once on a throwaway mixer,
  `stkMaulBackRel`) and his left arm hangs. Outside the scene the same three run in `updateSwordKnights` after `stkGrip`.
- **The scene** (`stkCutTickVic`, `STK_T`; old `STK_T0`): look 0.45 / back 2.4 (behind him, head coming round) / crash 2.75 / slit 3.15 /
  eyes 6.4 / pull 7.1 (out a little) / turn 8.7 (he turns round the way his head went; camera to 6 m off his front) / hold 10.2 (in on the
  man, lifted) / throw 10.75 (round hard at the heap, let go at 0.9 of the swing) / fly 11.4 / after 12.1 (he turns back to you) / draw
  14.4 (squared up, `gDraw`) / out 15.0 (the whip; `stkCutAct`'s charge as before). The wide shot is off the him→heap line on your side.
- **The throw** (`stkVicThrow`): 23 m/s at 0.42 of the heap's height, the lob solved for its flight time, tumbling 7-11 rad/s; his
  'die' cry and a whoosh. Hits when inside `stkPileR` at his height (`stkVicHit`): laid limp on the slope head-down (skeleton posed, his
  joints let go at random), dead, and every impact the game has at once and low — `kickHit` 0.62, `fleshHit` 0.55, `woodImpactHard` 0.7
  (the owner's library, Half-Life's physics sounds), `metalHeavy`, `bleedBurst`, `metalRattle`, `sfxKillThud` — blood both ways, a mist
  burst round the heap's foot, trauma, the scene's shake. ("the half life sounds we have": taken to be the owner's library's wood/body
  impacts already in `assets/`; the drive they came from was not mounted.)
- **Fog** (`updateC13Air`): the shroud is also laid over the heap (55% of its puffs, up to 1.05·H, bigger) — `C13_MIST` 200 → 280; its
  strength `0.3 + 0.7·smoothstep(9.5, 34)` of your distance (never quite gone before the scene) and through the scene fading to nothing
  by `STK_T.turn + 0.6`.
- **Gore** (`stkGoreBuild`, `stkGoreSpots`: 240 level open spots west of the arch): 110 pools/spatters, drag marks to the heap, ~44 wall
  splashes found with `c13WallAlong`, 52 limbs (`limbsTpl`, lifted 0.2) each on a pool, and 4 whole dead of each of the five models
  (`stkGoreMen`, from the heap's loader). One 512x256 canvas of eight marks (`stkGoreTex`). `__stkGoreOff`.
- **Harder** (`MUT_KINDS.knStrong`): hp 125 → 150, speedK 0.9, aggr 3.35, opening 0.46, gapRate 1.12, rage from 0.5 (aggr 3.9, speed 1.1,
  wind 0.8). Damage per blow unchanged.
- Probe: `tools/stkentry.js` (`&old=1`, `&solo=1`): stills `e0_arch`, `e1_mid`, `s1`…`s18`.

### Later the same day (2026-12-11): the spot, the hold that never posed, the throw shot, the dead laid down, the blood redone
- **He stands on the heap's door side** (the owner: "make the strong knight be stand on the other side of the pile more towards the door
  hes too close to the wall"): `stkTableau` scores spots round the heap's `C13_THR_DOOR` side — open room (`c13Clear` + `c13Overlaps`
  out to 4 m) x1.2, toward the door x1.5, near R+1.9 — and found (-37.8, 15.0) local, ~4 m clear. On the heap->arch line he had stood a
  metre off the north wall. `tools/stkmap.js` prints the court from above (a metre a character: K him, k his old post, P heap, D door).
- **TRAP, `stkAimW` read its `dir` AFTER overwriting it**: every caller passes `_svB`, and the function's own
  `child.getWorldPosition(_svB)` came first — so every aim through it (the hold, the struggle, the maul's back pose, the hanging arm) was a
  silent no-op; the man hung at the knight's waist. It copies `dir` into `_svD` first now. Measured: hand 2.17 -> 2.98 m (shoulder 2.76).
- Shots: the back beat is a CUT to straight behind him (`V.backP`, 5.2 m back along his facing) so his body hides the man; the pull-out
  stops at 1.55 m (helm and shoulders only); the throw is seen from well off to his side (`V.wideP`, 3.4 back x 4.4 aside, 2.5 up), so the
  man is seen leaving the fist. The throw is 14 m/s at 0.2 of the heap's height — at 23 m/s high up it, dark on dark, he was never seen.
- **The dead lie as bodies do** (the owner: "make sure the bodies look like they actually are weighted laying flush with what they are on
  not just random hard poses"): `drapeBody(root, drapeFind(bones), N, P0, u1, r)` — a skeleton turned onto its back or face is draped on a
  plane in world space (hips set at 0.115 m, spine and neck laid along it, each limb swung about its joint until the joint below rests at
  the limb's thickness: arms flung by side/out/over the head, elbows giving toward him, one now and then across him at chest height,
  knees straight or fallen out, feet out (back) or toes dug in (face), head rolled onto a cheek). `stkDeadGeos` bakes them so (the
  lowest 1.5 % of the body is the floor, what is under it pressed flat) — the heap's men and the court's; `stkVicHit` drapes the thrown
  man on the heap's slope. `__stkLimpOld` the old random joints.
- **The blood** (the owner: "not just random circles", then "more natural and real all different have it all over the walls too", with a
  still of red ink splatters): 64 marks in `assets/blood-atlas.webp` (2048, 8x8, 281 KB), drawn by `tools/bloodatlas_gen.js` and baked by
  `sh tools/bloodatlas.sh` (re-run it to change them; the game only loads the picture). Families in `STK_BLOOD`: splats (a lobed body, a
  crown of tapered spikes, drops flung round — the look of his picture), pools, thrown, cast-off arcs, drags, boot prints, hands, wall
  runs, old stains. Placed by `stkGoreBuild` (402 floor quads, 230 on the walls, each turned and mirrored at random, most near the heap:
  spots sorted by distance and picked by `r()^1.7`). The walls were empty at first: `c13WallAlong` takes WORLD x/z/y and was handed the
  court's local ones. Material: MeshStandard, roughness 0.78 (0.32 glinted pink-white by a torch), `c13Lift` 0.22.

- **Myles dirtier** (2026-12-11 later: "make myles a little more dirty and blend into the game more his deisgn is kinda bland"):
  `mylesGrit(mm, u)` from his kind's `matMore` on Minotaur_Base/Hair/Extras, the farmers' noise (`FARM_GRIT_GLSL`) on his bind pose
  (metres, 2.1 tall): the hide 40 % toward its own grey and ×0.88, mud up the hooves and shins, dust blotches, dried blood on the forearms,
  muzzle and in runs down the front, rust and grime on his iron and cleavers, his glow greyed the same. `__mylesClean` the old.
  `tools/mylesdirt.js` (`&w___mylesClean=1&tag=before`).

**XIII, 2026-12-11 (later): the raid after a load, the blood on the drawn stone, the veil, his scene from the heap's front.**
- **"FARMERS DIDNT ATTACK AFTER GARGOYLES WHEN I LOADED THAT CHECKPOINT".** The raid WAS started after the load
  (`gargRaidOwedTick`): four men, alive, awake, at the east door — with no bodies, for ever. A farmer with a `tool` is
  dressed only once `farm-weapons.glb` is in (`waitFor`), and that file was not in `BW_CASTLE_FILES`: asked for at boot
  by a far farmer, it sat on the FAR chain and was HELD while you stood in a castle after a load (`bwHoldHere`).
  `tools/raidload.js&when=door`: 45 s, `models 0`, `parsing` stuck at 43. Fixed twice over: the weapons and Wong's and
  the drunk's motion packs are castle files now, and `bwUnitNeeds(url)` also answers for the weapons file when a bodiless
  `kind.tool` man is within 100 m. After: bodies at ~10 s after the reload, closing at 2.7 m/s. **A unit's body can wait
  on a SECOND file — when adding a hold list, grep `waitFor`.**
- **The same hold is what broke his scene after a load**: the man in his fist is a farmer kind, so he never got a body,
  `C.vic` was false and the old face-off played with the knight posed for the new one (arm out holding nothing, maul on
  his back, drawing at the heap). The scene now waits up to 5 s for the man's body (`vicWait` in `stkTick`), and if he
  truly cannot be had the knight is turned to you, the man's unit retired, and the hold pose is not laid on him.
- **Blood only in HIS court** (`stkGoreSpots`: west of `C13_ARCH.x - 1.5`), and **laid by rays on the drawn faces**
  (`siteRayHit(S, O, D, far)` → `{t, point, n, mat}`, the new sibling of `siteRay`). `c13WallAlong` marches the WALK's
  wall test, which is not where the drawn wall is: quads stood 20 cm proud, turned to the ray and not to the wall, and
  hung in the air past corners. A mark must have six more rays meet the same plane within 2.5 cm (3 cm on a wall), is
  tried at 62 % and 38 % size, then dropped (`STK_GORE.nSkip`, 53 of ~680). `renderOrder` −2, UNDER the mist points
  (they are 2): at 2 the red was painted over the fog at forty metres and swapped places with drifting puffs — the
  "glitching in and out".
- **Whole dead men** go on `stkGoreManSpots()`: 1.3 m of open paving all round, no `c13Solids` within 1.25 m, the drawn
  floor level under 1 m all round, no drawn face within 1.15 m at knee height, 2.4 m apart. Fewer if there is no room.
- **The veil** (`stkVeil`, `STK_VEIL_D` 0.10, `stkVeilTick`): until his scene the court's fog is 0.10 from 7 m short of
  the arch — nothing at 20 m, shapes at 14, him at the scene's 9.5 — lifting between `STK_T.eyes` and `turn + 1.4`.
  **The air points are not fogged by three**: `makeAirPoints` has `uFogD` now (0 by default); without it his shroud of
  mist was a pale pillar at 30 m with him dark in it. Also in `makeAirPoints`: a shaped blob is faded to nothing at its
  point's own edge — a stretched one was cut square (pale boxes in any mist).
- **Where he stands**: on the heap→ARCH line, `R + 1.9` off its middle, back to you (`stkTableau`; `tools/stkmap.js`
  prints the court a metre a character). "Towards the door" was the door you come in by, not the throne room's.
- **His head only** (`stkHoldPose`: 0.12 chest, 0.40 neck, 0.48 head of a 1.9 rad look); the pull-out comes round behind
  his shoulder toward where you stand so the man stays hidden until the turn; the throw is a backhand sling without
  looking (body 58 % of the way round, helm kept on you).
- **A GLSL comment inside a template literal must not hold a backtick** — it ended the string and blanked the game for
  ten minutes (2026-12-11). Syntax-check BEFORE starting a probe, not in the same command.

## 2026-12-11/12 — the castles' and the throne room's furniture on Jolt (the furniture's one rule: docs/notes/items.md)
- **XIII and the throne room's castle props are bodies too** (`cpRoomJolt`): made the first time you are in the room with its `JROOM`
  mesh ready (`c13`, `thr` are never released), held (`jphHoldStep`) and drawn (`cpJoltProps`, the loop out of `jphTick`) as the first
  castle's. `site.jMade` per site; `JPH.propsMade` still the fort's.
- **Tables and stools (`JPH_FURN`) are dynamic** wherever they stand; a table is not picked up (only `JPH_PICK` kinds get "Pick up").
  `P.furn`: the blade by `cpFurnHit`, a hard stop by `FURN_HP` (a table goes over whole), a kick knocks it over (`cpFurnKnock`) rather
  than breaking it. The first castle's random layout placed no table or stool in the probe run (its `table` scene can fail to fit).
- **The throne room's tables and chairs (`thrFurn`) are `PhysProp`s** (`thrFurnBody`): each put under a group in the scene (`F.W`, its
  visibility copied from `thrWorld`), a hull of its pieces on a 2 cm grid, onto `JROOM.thr` when knocked. A chair is picked up
  (`furnCarry`); a table spills its cups and wine once it leans past ~28° (`thrFurnSpill`). The break reads where each piece IS now
  (`thrPieceBox`: its indexed corners — `Box3.setFromObject` on a piece sharing the room's whole position attribute is the room's box).
  **`F.floor` is NOT its feet**: it was read off the walk grid over the table's top, 0.58 m above its legs. The feet are `F.feetY`, from
  the pieces (`thrFurnBox` before building). `pushOutOfThrFurn` and `thrClampUnit` skip one in your hands.
- **The throne room's Jolt tables (2026-12-12)**: they sank and "tipped" from a click. It was not the floor (rays met it at their feet;
  one-way faces and mirrored meshes were checked and ruled out): \`jphPropTake\` made a 6.3 m table a half-metre ball (\`jMaxExt\`, notes in
  items.md). With its hull it rests (0.1 mm) and a click carries it 18 cm with no tilt. \`tools/probes.js\` thrKnock prints a table's body
  frame by frame after a push.

## 2026-12-11 (later) — the toss harder, the heap a mound, the pack's swords in it, the maul off his face
- "make him toss the farmers harder too": `stkVicThrow` 14 → 22 m/s, spin 7–11 → 12–17 rad/s; the strike's blood 60 → 90 drops, its
  shake 0.09 → 0.13, trauma up.
- "improve the look of the body pile as well": a 9.6 m straight cone to a point read as a tree of men. `stkPileR` is a mound now —
  full flanks, a rounded top (`(1 - t^1.8)^0.7 · (1 - 0.12t)`), 7.2 m, its outline bulging at different heights — and `stkPileSlope`
  gives the face's lie (out of it, down it) to the men (`stkPileBuild`), the thrown man (`stkVicHit`) and anything laid on it. The men
  spread more evenly up it (`t = rnd^1.15`), each a little off the face's lie, and the last seven of each file lie on the paving round its
  foot, along it (not out from it: the solids ring stops you at its edge).
- "the swords stuck in the ground have no textures and look fake use a good model": the heap's 22 swords are the farmers' own three out
  of `farm-weapons.glb` (`farmWeaponsLoad`), point down (the pack lies pommel at 0, point at `ex.hi` up +y: turned over, a tenth sunk);
  `stkSwordGeo`'s boxes only if that file never comes.
- "his weapon blocks his eyes in the cutscene of him turning around … just angle the weapon so it doesn't do this in the moment": on his
  back the maul's upper end stood past the shoulder he looks back over, across the slit through the crash, eyes and pull. `stkMaulOnBack(u,
  tilt, drop)` rolls it across his back about his front through its middle (`stkMaulBackAt`) and lowers it 0.3 m. The roll is picked
  per frame by the scene's own camera (`stkMaulClear`: of 0, ±0.5, ±0.9, ±1.3 rad, the one whose haft — 7 points tip to hilt nearer than
  his eyes — is furthest by angle at `stkCam` off the line to his eyes; it changes only for one 0.02 rad better, and is eased at 2.5 rad/s),
  in with the head turn, held to the turn, out over it. Measured (`tools/stkdraw.js &cam=1`, `window.__mclDbg` logs the scores): his body
  faces away there, his head turned back, so the maul on his back is BETWEEN them — 0.5 rad clears the line in the crash, the slit and the
  eyes, 1.3 in the pull; the stills show the slit clear.
  TRAP: the first two tries did nothing at all. `stkMaulClear` and `stkMaulBackAt` need `u.stkGrip.tip`/`.hilt`; the grip is made by the
  fight's `stkGrip`, which has not run in his scene, and `stkGripInit` never returned `hilt`. Both early-returned on every frame. The
  scene now makes the grip itself and `stkGripInit` returns `hilt`.
- "the strong knight isn't holding his weapon or drawing it properly like he used too": under the scene's pose his mixer had been running
  the hold (the maul in both fists); the frame the draw began the kind's crossfade showed that hold under `gDraw` (at 12.3 s gDraw weight
  0.31). Now every other action is stopped and `gDraw` set to weight 1 that frame. After the throw his empty right arm no longer
  returns to the hold: `stkArmsHang` lays it down by his side (weight 1 - follow), and both arms ease from hanging into the draw over
  0.3 s. Side stills (`tools/stkdraw.js`): arm down at 11.6, up over the shoulder 12.6–12.9, the maul out overhead 13.3, in both hands
  14.8, gDraw at weight 1.00 from its first frame.

### The maul in his hands again; his hand on the man's neck; the heap's bodies; his fight; a photographed crater (2026-12-11)

- "it looks nothing like those his weapon isnt even in his hands": NONE of his moves places the maul's bone (`b_MF_Weapon_R`, a child
  of `Hand_R`) — the retargeted takes carry no weapon bone (22 bones), his saved ones only turn it — so it stayed wherever it was last
  put, and `stkMaulOnBack` (the scene with the man) put it on his back and nothing put it back. `stkWbHome` (its place in his fist, at
  load), `stkMaulHome` every fight frame not of the tableau, and through the scene's draw it leaves his back at `stkDrawGrabT` (the
  draw's moment his hand is nearest the back mount — 0: the draw starts with his hand on it). Measured (`c13Teleport`, the scene
  played whole): 1.0-1.3 m from his fist before the draw, 0.20 (home) from the draw on, through the charge, the kick and the fight.
  TRAP for probes: `b.frame` runs on the real clock (a few ms a step) — a scene of 25 s took ~8,000 steps; give the loop room.
- "his hand should look better around the neck of the farmer": it was his maul FIST held in front of the throat, the neck hung 16 cm
  past the knuckles. `stkChokeHand`: each right-hand finger joint let back from the fist toward its bind by `STK_CHOKE` (0.50, thumb
  0.42) — a C — and the neck hung from inside it (the fingers' middle joints and the thumb's). Fingertips to the neck 0.19-0.21 →
  0.06-0.08 m (`stkNeckGrip`, a 30-degree lens: at the game's 105 the close-ups were tiny).
- "THE BODIES ARE FLOATNG": the heap's men were laid 0.07 R + 0.12 + up to 0.22 m out from the core they lie on, nothing reading
  their own limbs. At build each posed body is read against the core (`stkPileR` x 0.9) and moved in along the face until its nearest
  point rests on it; the spilled ones set on the stone; the ones a layer down left. `stkHeapLook` stills.
- "THE STRONG KNIGHT MISSES ALOT ... MORE INTENSE": `stkDodgeFight` (a man circling him at a walk; `&dodge=1` sidestepping or backing
  off a quarter second into each blow) — he landed 94-100% either way: the misses the owner saw were the maul off his hands. Made a
  better fighter anyway: the thrust (never chosen before) in his `use`, strings to 3 (4 raging), slam → sweep and thrust → slam chains,
  `opening` 0.46 → 0.30, `gapRate` 1.12 → 1.45, `aggr` 3.35 → 3.9, `press` 1.0 → 1.2, `speedK` 0.9 → 0.98, `turnMax` 3 → 4,
  `lungeLead` 0.3 → 0.42, the blows' rates up 5-9 %. Damage as it was. His starts stayed ~18 a minute (something else paces them).
- "the slam marks he leaves in the ground look way too fake and ai generated find one from the internet": the canvas crater (nine
  black strokes, rings, specks, unlit) is gone. ambientCG "Tiles130" (CC0, a photographed broken pavement; the 1K-JPG zip, 4.4 MB)
  → `tools/make_stk_crater.py` → `assets/stk-crater.webp` (55 KB) + `stk-crater-n.webp`: the photo's own gaps (height < 0.58 or AO
  < 0.8) for the cracks, the middle crushed, the slabs round it shaded as lifted, the edge where whole slabs end; lit
  (`MeshStandardMaterial`, its normal map). Credited in README. No CC0 crater DECAL exists on ambientCG (searched decal, impact,
  crater, rubble, broken).
- A suite's Chrome can outlive its suite (parent pid 1, its check "took longer than 300 s"): it holds the one headless slot forever.

## 2026-12-11 (night) — his scene, rebuilt again: the hurl seen, the kick watched, Myles stomped, the court lit like a film
The owner: "make when he kicks you you are looking at him while flying into the wood. make you see the impact of the farmers body into
the pile … make him hit with visual impact with his bones cracking he just disappears now. improve the strong knights cutscene animations
too the way he throws. have myles be reaching out to you after getting hit to which the strong knight walks over and brutally stomps his
head into pieces make it as graphic and real as you can. take out myles dialog and song that plays when he dies. after that the fight
starts. have a better view of myles and the scene too. make the lighting at this section feel more cinematic the whole scene is stale".
- **Why the man "disappeared"** (measured, `tools/stkcine.js`): let go 1-2 m off the heap's foot at 22 m/s toward 0.2 of its height, he
  was in its outline 0.13 s after the release (t 10.70 → 10.83) and snapped onto the slope — two frames of a wide shot, dark on dark.
- **The scene's own clock** (`stkCutTick`): `C.ts` scales everything the scene moves — his mixer, the man (`stkVicStep` reads it), the
  beats, the lens — eased to `C.tsWant` (0.3 while the man flies, 0.35 for 0.9 s after the boot) and pinned at 0.02 through `C.hold`
  (a held frame on a hit, real seconds). Sound and screen flashes stay on real time.
- **The hurl** (`STK_T.wind` 10.95, `throw` 11.2; the beats after it +0.45 s): coil (body round the other way 0.28 of the turn to the
  heap, leaning back, `stkHoldPose`'s wind-up now up and back over the shoulder), then the whip (to 0.92 of the turn past square, a
  0.42 m step into it, leaning through: `V.lean` on `Spine_01/03` about his right — a POSITIVE turn about his right is BACK), let go at
  half the whip. His helm stays on you. `stkVicThrow` aims at 0.66 of the heap's height, 0.55 of its radius in, 15 m/s along the ground.
- **The hit** (`stkVicHit`): held 0.12 s, then up to speed over ~1 s; `sfxBoneCrack` (made: short bandpassed noise snaps over a knock)
  twice; `stkVicBreak` bends two or three limbs past their joints and turns the neck too far; `stkVicSlide` takes him 0.3 s down the
  slope; `bloodCloud`; a bolt behind the heap from the lens (`boltStrike`); the lens punched a third of the way in and narrowed to 30°.
- **The kick** (`stkCutAct` 'fly'): the view stays on his chest and helm all the way into the stall; no roll (the owner took camera roll
  out of the game earlier).
- **Myles** (`stkMylesStomp`, from the 'myles' phase once his ragdoll has landed): thrown 0.75 rad off you at `far` 1.25 (was 0.9 and
  2.2: six metres, out of the shot behind the stall's boards). His arm comes up toward your eyes (`mnOffer` + `minoReachAt`, shaking),
  his head turned to you, grunting. The knight walks (1.75 m/s) to the far side of his head from his chest (`M.K`, tried round ±1.4 rad
  for open paving), lifts the right boot over it (`stkLegIK`: two-bone, knee forward, ankle to a target) 0.7 s, holds, stomps in 0.09 s.
  `stkMylesHeadSmash`: `stkHeadPieces` cuts every triangle hanging from his head bone's subtree (skinned as posed, `skinDom`) into
  8.5 cm cells in his own materials darkened and wet, thrown low and out (28 % crushed flat where they are) as `gibs` with `restAt`
  the court's floor; 26 skull/meat gibs; six sprays, a blood cloud, six `stampBlood`, a spurt from the neck 6 s; the head bone scaled to
  nothing (`MINO.headGone`, saved as `hg`, `minoHeadGone` every frame). Grind 0.95 s (a second crack), lift, he turns to you and
  shouts, you get up, the fight. Myles is `stage 'dead'` at the boot — no talk, no song. Laid flat OUTSIDE the scene (`stkMylesChargeStep`,
  the fallback) the blow kills him (`MINO.killed` → dead once down).
- **The view**: in the 'myles' phase you come up on your elbows (+0.5 m) and the lens closes to 0.48-0.62 of yours, aimed by beat.
- **The light** (`stkPyreBuild`, `stkCineK`, `#stk-grade`): four fires on the spilled men at the heap's foot on the arch side
  (`keepFirePoints`, k 1.15-1.6) and a 15-strong orange light (22 m, `lpAlways` 48) breathing with them; through the scene the moon
  ×1.55, the ambient and the stone's own glow ×0.66-0.68 (0.4 of that in the fight after); a vignette and grain (CSS, animated only
  under `body.stk-cine`); bolts at the reveal, the heap and the boot.
- **Found probing it** (`tools/stkcine.js`, seven runs):
  - Myles stood up headless with his arms out after the boot: `mnOffer` (the reach) had been crossfaded in over his held
    `mnFall`, and fading it out left NO action — the bind pose — which `dead` holds. Put back onto `mnFall`'s held end instead (and a restore of
    `hg` does the same).
  - His two dropped swords hung in the air where his hands let go, upright, in front of the lens through the whole thing: `minoSwordsStep`
    runs from his own tick, which `MINO.cutHeld` holds. The scene steps them. And `minoDropSwords`' fixed quarter turn laid a blade down only
    when it hung from his fist: a blade dropped level from the ragdoll was stood on its point. Now its long axis (the vertex farthest from
    its middle) is turned onto the ground and it rests on its lowest point.
  - The pyre built no fires: the heap is one of `c13Solids`, so every spot at its foot overlapped it. The heap is left out of that check.
    Two fires find room on the arch side.
  - A `const` read before its line in the same block (`Hb`) threw every frame — the probe's page-error list did not catch it (only the
    console's "Uncaught" did) and the lens simply stopped moving. Grep chrome.err for `Uncaught` after every probe.
  - The ragdoll lands him differently each run (feet toward you, or across); the lens moves 0.7 m to whichever open side is farther
    from his hips (`M.side`), and you get up there.
  - With the upper arm alone turned (`minoReachAt`) the elbow stayed bent and the fist came to his chest; the forearm is straightened
    along the same aim, and it is the arm nearer you. The reach has 2.3 s of its own before the knight moves.

## 2026-12-12 — his own voice, harder armour, his hammer yours
The owner, with seven bounces ("STRONG KNIGHT …", labeled): "use these sounds for the strong knight … the cutscene one at 10 secs
should be the throw into the pile the laugh after then when running to kick. the last sound in that file should be when he stomps
myles. he should do the full armor phrases kinda frequent. once the first piece of armor comes off he never does that file again he
does the other when armor comes off. add his hammer as a weapon you can weild after he dies and drops with octopus ring sound. make it
the same moveset as the mace but hit way harder" · "replace his old sounds with these new ones" · "'strong knights rare phrases' only
go when he has full armor on make his armor a little harder to knock off too".
- **Voice** (`STK_VOX`, `tools/stk_voice_pack.py`; audio.md has the cuts): the kind's `voice.vox`, `rate: 1` (his recordings as
  recorded; the borrowed farmers' voice at 0.66 is gone). `shout` = RARE PHRASES, closed by `when: stkVoxWhole` once any `A.gone[i]`
  (`farmVox` now honours a role's `when`); said on `stkPhraseTick` every 7-12 s while he fights, and by the creature code's roar/laugh.
  `off` in `stkBreak` every piece (force). `die` from `finishMutant` beside the paladin's (`u.knKind === 'knStrong'`). `kill` from
  `playerDied` (in his court, him alive, within 40 m), the reload held to 4.4 s for it. His helm breath (`STK_BREATH`) stays — his own.
- **The scene's lines** (`stkCutVoxTick`, run from `stkCutTick` each frame, once each): open at `look`, reveal at `turn`, throw at
  `wind − 0.1`, laugh 0.55 s (real) after the man strikes the heap, kick on `charge`, walk on Myles's `walk`, stomp on `raise`. Each
  cuts the last (`V.mouth.pri = 0`). The two borrowed shouts that were there (the whip, the stomp's look) are out.
- **Armour** ×1.3 a piece (`STK_PIECES`: helm 12, cuirass 21, faulds 10, pauldrons/cuisses 9, arms/greaves 8). His health untouched.
- **The hammer** (`hammerItem`, `STK_HAMMER`): the mesh is his model's `Maul` (a plain Mesh, not skinned), turned into the mace's frame
  (long axis +Y, head — the end whose last fifth is wider — down at -0.21; `HAMMER_LEN` 1.18, grip 0.54 up). `slam: true` and the
  mace's timings, so the whole moveset is the mace's; damage 4 / 8 / 34 (the mace 1.5 / 3 / 14), and `maceShockwave` now reads the
  equipped weapon's `dmgSlam`. Dropped 0.45 s after he dies (`stkHammerTick` from `stkTick`): out of his Weapon_R bone, turning over a
  stride toward you, `ringDrop`, `DROP_SHINE`; lying at his own scale (1.58 m measured). Saved `stkHam`/`stkHamAt` (0 his, 1 floor, 2
  yours); with no live model the mesh comes out of `assets/strong-knight.glb` on demand (`stkHammerEnsure`). In `packByName`,
  `STAT_WEAPONS`, the crush gore (`killMace`). `tools/stkhammer.js` kills him and takes it.
- **Myles's sketch** ("make myles drop the picture still when he dies"): the dying words that handed it over (`minoOffer` →
  `minoGiveSketch`) were cut from the strong knight's scene, so nothing gave it. `minoSketchDrop` (called from `stkMylesHeadSmash` and
  from the restore of a stomped Myles, `minoApplyRestore`) lets it fall from his hand `F4R`, swaying and turning over, 0.35 m out from
  the hand, face up, `MYLES_SK_SCALE` 1.7; then the drop glow and "Take the sketch of Myles Jr." (`sfxPaperRustle`). Stepped by
  `minoSketchFall` from `minoSwordsStep`. Not saved: on a load it is laid again unless `mylesItem` is in the pack.

## 2026-12-12 — "add the castle props where are they": they are there in a test game; more singles in the first castle
The owner's still (a long street with lanterns strung over it, farmers coming) had no props, after a checkpoint load. Not reproduced
headless, every way tried: `tools/cpcheckload.js&cp=fortIn|c13In` (a save made as the save point makes it, the page reloaded into it as
a checkpoint, dev off) — the first castle 24-27 props built and shown ~16 s in, 17 of them within 40 m ahead of its spawn (`&shot=1`
lists them; its still came out black — read the list, not the still); Castle XIII 70-73, shown. `tools/cpfight.js` (the first castle's
fight, 90 s): 3 of 24 broken. Saves carry no broken props (`P.dead` is never saved). The Jolt props wait for the whole castle mesh
(`JPH.site` is set only once every slab is in), so the paced slabs (dee964a) cannot drop them through the floor.
- **The first castle is sparse by its own rules** (`tools/cpavoid.js`, `cpMap&site=fort`): 630 wall-strip spots, ~430-490 refused by
  `avoid`; of the open court's cells the gate takes 495, the farmers' doors 334, the back door 105, the rest (the door wood within
  1.5 m at 0.3-2.3 m, `cpFeatNear`, and the braziers) 426. `tools/cpdoorwood.js`: the "door" materials (acmat_14/16) are also every
  window frame and shutter — 133k of 160k vertices at 1.5-2.5 m over the cobbles. Narrowing that test to the wood at the cobbles
  (FORT_FLOOR + 0.05..0.85) was tried and REFUSED MORE (avoid 489, 19 props): put back.
- **Singles** `singles` 36 (was 12), `singleGap` 2.2 (was 3.0, new on the def, `cpBuildSteps`): on a checkpoint load 24 → 27 props.
- `[cprops] features of fort` is 636 walked in, 1283-1330 by `loadFort` + `placeInFort`: the same door mats, more of the castle in
  the world when the set is built. Neither changes the count much.

## 2026-12-13 — the guns on the strong knight's plate

The owner: "the gun shouldnt hurt the strong knight as much when his armors on", "both guns". Both guns come through `stkArmorTake`
like a blade (`gunRound` set around their `hurtMutant`), and the plate let the same third (`STK_PLATE_K`) of every hit through and
wore at x0.6 for a gun. A .44 round is `MAG_DMG` 16 and a close sawn-off charge ~38 against a katana heavy's 3, so a plated .44 took
5.3 of him and one close charge took ANY piece off (wear ~23 against pieces of 8-21), after which the next charge went into flesh at
x1.6 — 61. Now `STK_PLATE_GUN_K` 0.12 through a standing piece for a gun and `STK_PLATE_GUN_WEAR` 0.3 off it. Bare flesh unchanged.
`probes.js stkGun` (through `__bw.gunHitS`, the game's own gun door):

| | before | now |
|---|---|---|
| .44 on plate, health lost | 5.3 | 1.92 |
| close charge on plate | 12.5 | 4.56 |
| .44s to take the cuirass (21) / helm (12) | 3 / 2 | 5 / 3 |
| close charges to take the cuirass / a 10-hp piece | 1 / 1 | 2 / 1 |
| .44 / charge on bare flesh | 25.6 / 60.8 | 25.6 / 60.8 |

(A katana heavy on plate: 0.99, unchanged. The probe's first .44 after the katana read 0 — a hit straight after another in the same
frame is refused; not the gun.)

## 2026-12-13 — the gargoyles run away less
- The owner: "make the gargoyles run away less when fighting". The wheel between strikes (`ring`) is a spot R from YOU, so
  walking at one moved its spot away as fast as you came. Now: the wheel 3.4 m / 2.6 up (was 4.6 / 3.1, `GARG_RING_R/H`), the
  climb-off after a strike 3.8 m / 2.8 up for 0.35 s (was 5.6 / 3.4 / 0.55, `GARG_BACK_*`), and within `GARG_HOLD_D` 3 m of one
  on you it stops wheeling and hangs where it is, down to `GARG_HOLD_H` 2 m over the floor, until its turn or you step back.
  Strikes, turns, damage unchanged.
- Measured (`gargFightChase`: `gargFight` with a player who walks at the nearest one hanging back, 4.5 m/s): within 2.6 m of it
  2 % → 17 % of frames; your blows 14 → 26; the fight 104 s → 59 s; their hurts on you 3 → 3. The standing `gargFight` barely
  moves (mean range 3.45 → 3.47 m): a player who stands still never saw them run.

## 2026-12-13 — the farmers' fingers round the handle (`fistSetup` / `fistApply`)
The owner: "make sure the farmers (knights 1-5) hold their weapons actually in their hands better in the pose and in game too".
- **What was wrong**: the handle was seated at the palm (`farmArm`, 1.6-2.2 cm off the palm-to-handle line) but every clip left the
  right hand's fingers as the take had them — flat and open, the handle lying along the side of the hand (`tools/elogfist.js`).
- **The fix**: `fistSetup(model, farmTool)` once at arming (`u.fist`); `fistApply(F)` first thing in `farmCarry` each frame, and on the
  Enemy Log's copy in `elogDress` (`S.fist`). Each finger's three joints (and the thumb's, less: `FIST_THUMB`) are turned about the
  handle's long axis (the tool's longest bbox axis, read in the world each frame), toward the handle. WHICH WAY and HOW FAR are found
  on the live pose, every third frame: the curl laid on each way at 0.15 steps to 1.4× `FIST_CURL` and the tip read where it lands;
  the nearest to the handle's line that is not inside it (`hR`: half the handle + 1.2 cm skin) wins; eased 0.25 a frame; never
  flipped mid-curl. Undo-before-apply (`rec`: if nothing wrote the bone since our turn, our turn is taken off) so it never winds on
  when no clip writes a finger.
- **TRAP — the sign by the second joint lies**: the first try took the way round from the middle joint's side of the handle — the
  middle joint sits BESIDE the handle, so it could not tell; fingers bent back. And a fixed bigger curl made it worse (6.1 → 6.9 cm):
  the finger swings round its own knuckle, not round the handle, so past the nearest point more curl carries the tip away again.
  Measure the tip, choose the curl.
- Measured: log close-ups (farm_ka/ol/kw/hd/kn), middle tip to the handle's line 8.4 → 3.4, 8.0 → 4.2, 7.9 → 2.9 cm, hd 4.3, kn 4.9
  (thin sword grips: the fingers meet each other first). In game (`tools/farmhold.js&where=fort`, which now logs FIST; `&fistoff=1`
  for the clips' own): 5.7 → 3.3 cm mean over ~14,000 frames each; the haft's hold (elevation, sideways) unchanged.

## 2026-12-13 — the farmers stand flat-footed in the game (`farmFeet`)
- "add new knights feet in game and log": `tools/farmfeet.js` measured every clip on a farmer: the standing ones lift the toes
  15-30° off the rest stance (heel-to-ball `mSwIdle` -24..-29°, `mIdle`/`mHIdle`/`mIdleK` -40°, the bind -46..-62° — the Foot bone
  is the ankle, high over the ball); walks, runs and swings flex -88..0 and are right. So `farmFeet` (first in each of
  `farmCarryAll`'s loops) acts only while a man STANDS (alive, up, not swinging, < 0.35 m/s), eased (`u.ffW`, in at 4/s, out at
  12/s): each foot turned about the ankle to its rest pitch, and his hips set so the lower ankle is at its rest height
  (`feetRest`: bind ankle over the lowest bound vertex, scaled by foot length) + `FARM_FEET_UP` 2 cm. A clip that does not write
  the hips is not wound on (`ffWrote`). `__farmFeetOff`.
- `tools/farmfeetgame.js` (the street, calm 15 s + fight 25 s): standing, pitch off rest 18.8/21.7° → 0.2°; body's lowest point
  over his floor median -1.7 → -0.4..-0.8 cm (without the 2 cm, -2.1..-2.5).
- TRAP: a `Vector2` holding (x, z) has no `.z` — the speed read NaN, every man counted as moving and nothing happened.

## 2026-12-13 — weapons fall out of dead hands, on Jolt
"weapons can fall out of enemies hands when they die", then (a still of a sword stood on its point in the court) "the weapons should
fall flat like the heavy objects they are use jolt". A man who carries his tool as a mesh in his fist (`farmArm`: farmers, the
garrison, the gate's watch, the tavern's lookout — every unit with `u.farmTool`, all in `mutants`) lets go 0.12–0.42 s after he dies
(`wpnDropTick`, beside `gunWoundTick`): `scene.attach` keeps it where it is, `u.farmTool = null` (his carry, IK and trail leave it be;
`bones.tip` becomes his hand). Where there is Jolt — the first castle's site, a room's world (`jroomHere`: XIII, the throne room, the
tavern …), the beach's dry sand patch (`jbsHere`/`jbsEnsure`) — it is a Jolt box of its mesh's own bounds at his scale (~2 kg whatever
the box, friction 0.85, restitution 0.06, angular damping 0.6, swept), started clear of the floor, with the hand's speed, a little
sideways and hardly any toss; the bodies, boards and props are in the same world. Counted in `JBS.boards` off the castle so the world
steps. Asleep (or 8 s, or its world gone: out of the castle/room, the patch moved) the body is removed and the mesh stays as it lies.
Elsewhere (the surf) a stick of three contact points with a tip toward flat — a stick stood on its end has no torque to topple it.
Only for a man seen alive with it (a body laid by a load keeps his), removed with him, hidden when he is. Not takeable.
`tools/cliffsink.js` (four at the sand wall): Jolt beach, resting, lying at 0–18°, within ~8 cm of the slope; `tools/wpndrop.js` (the
street). `__wpnDropOff`, `__wpnJoltOff`.

## 2026-12-14 — the strong knight's toss, the stomp's foot, his laugh, harder
- **THE TOSS** (the owner: "you should see the impact like he really threw a ragdoll it skips and the body isnt seen in air or impact"):
  painted red in the probe (`stkcine.js &red=1`), he was in frame the whole flight but went in among the heap's own men — same model,
  same dark — for 0.2 s of scene time; then on the strike he was put on the slope, draped and broken in ONE frame and the lens jumped
  44° -> 30°. Now: a high lob (9.5 m/s, `T` ≥ 0.72 s, aimed at 0.84 of the heap's height) that clears the heap's skin and goes over its
  shoulder against the wall; the hit where its outer men are (`stkPileR` × 1.1, not 0.98); the throw's lens side-on and low (1.15 m,
  side candidates first); a warm pooled lamp riding him (`stkVic.lamp`, `lpAlways`), fading out after he lies; on the strike the pose
  he hit in is kept and crumpled into the drape over 0.24 s with a 0.16 m rebound off the men (`stkVicLand`) after the held frame;
  the fov in with the lens's own ease (`V.punch`, 4.5/s). Flight 11.09 -> 11.87 (was 11.10 -> 11.31).
- **THE STOMP'S FOOT** ("the strong knights foot was spinning"): `stkLegIK` aims thigh and calf by the shortest arc, leaving the calf's
  roll free; the foot rode it. The foot's world turn from before the IK is put back after it (`_lgQ0`, slerped by `k`).
- **HIS LAUGH AFTER "SQUISHY"**: `c_laugh2` (bank `stkCutLaugh`), said by `stkCutVoxTick` once the stomp's line has run out (its sample's
  duration + 0.15 s).
- **HARDER** (the owner): `knStrong` hp 150 -> 190; every `STK_PIECES` hp ×1.35 (cuirass 21 -> 28); `STK_BARE_K` 1.6 -> 1.3.
  Also Umbra 115 -> 150 and Dante 92 -> 120 ("make umbra and dante more health too").

## The strong knight's scene, second pass (2026-12-14)

- **The stomp foot spun because it was KEPT, not SET.** `tools/stkcine.js &foot=1` measured 17°/frame through the lift and 32°/frame
  through the grind. His clip does not put `Foot_R` back each frame, so "the foot's world turn before the leg is bent" (`_lgQ0`) was last
  frame's, and every frame's calf bend was added on again. `stkLegIK(…, footQ)` now sets the foot outright from `M.footQ` (its turn in his
  own frame, taken once when the boot is first lifted): worst 6.9° off, which is the grind's own wiggle. Any IK on a bone a clip may not
  track must set it from a fixed reference, never from its current value.
- **Myles's neck**: scaling the head bone to 1e-4 pulls every vertex weighted partly to the head into its pivot, which makes a crinkled grey
  twist of skin. `stkNeckStump` (called from `minoHeadGone`, so a load puts it back) measures the neck's width from the posed skin
  (vertices 25–75 % head-weighted), and puts a ragged wet-meat lump that wide over the twist, with a spine stub and skin flaps, attached to
  the neck bone.
- **The throw is one shot.** He is aimed at the heap's NEAR face at `STK_VIC_HT` 0.42 (at 0.84, over its shoulder, he was lost among a
  hundred men like him). The camera orbits round the knight to beside the throw as he winds up (`V.relP`, the side picked by `c13Open` at
  four points), rides 3.5 m beside the man through the flight, and turns three-quarters onto the face as he goes down it. A thrown man's
  group origin is his FEET, so aim at the middle between it and his head. `stkVicSlide` takes him down the face to its foot (about 1.5 s;
  `STK_T.after` 13.0 → 14.3). His lamp stays lit until he stops. `stkLooseSpawn` knocks two of the heap's own posed men (`STK_CT.loose`,
  kept from the build) down with him. His scream (`farmVox 'die'`) is cut off on the strike through `voice.mouth`.
- **Camera moves round a body, not through it**: `stkOrbit(out, centre, A, B, s, avoidAngle)` eases the angle and the distance around
  the centre, taking the far way when the short way crosses `avoidAngle` (the heap). Two straight-line lerps went through the knight.
  The intro's hard cut from your eye to behind him is now a dolly (`V.backArc` lifts it over him if he is in the way).
- **Lying there**: 1.9 s on your back at the sky, then your head comes down to the stone toward him. He walks at 2.0 m/s (was 1.3). Each
  step shakes you, and `stkHeart` beats faster and louder as he nears. The lens narrows to 0.65 of yours: at 105° he was a distant figure
  in the fog even at 4.6 m. `C.fovM` hands that lens on to the Myles shot without a jump. His walk stops at `kd > 4.62`: exactly at 4.6 he
  went on playing the walk on the spot.
- **Myles fights back**: at 2.45 m he swings (`sSlash`, else `oChop`, ×1.25). On the blow: sparks, ringing steel, and the knight rocked back
  (`M.recoil`, a spine turn about his right). 0.1 s later the knight's slam starts. **The beat**: `look` now waits for the laugh to run out
  (`stkLaughOver`: `voice.mouth.end`, 7 s cap), then `beat` holds 1.6 s on Myles's chest, silent, before you stand.

### The strong knight's scene, third pass (2026-12-14)

The owner: "his limbs are lagging around after death", "the throw is still bad it should be fast and impactfull the body should ragdoll and
contort to the pile as it hits dont slo mo it", "have the bodies on the pile not be these stiff models … stacked flush together … with
weight on eachother", "when he kicks [me] its too the side make it more straight back", "improve the neck part of myle", "a subtle zoom
on the pic he dropped".

- **Dead limbs**: `knFreeHand` / `stkMaulHome` / `stkGrip` / `stkElbowUntwist` ran on every VISIBLE knight, dead or not, bending a
  ragdoll's arms back toward the maul each frame. Now gated on `u.st.alive && !u.rag` (`updateSwordKnights`).
- **The throw is a ragdoll** (`stkVicThrow`): released limp at 15 m/s (T ≥ 0.26 s, aimed with Jolt's 9.81, not RAG_G) via
  `mutRagdoll(v, …, 0)`; the court's ragdolls are Jolt (`r.jr`), so each segment gets the throw + a tumble (`jphVel`) and
  **`jr.thrown = true` must be set** or `jragStep`'s first pass overwrites every velocity with the kill's seeds (he dropped short).
  The heap is solid for it while it settles: `stkHeapBody` (the outline `stkPileR*0.97+0.22` as a two-sided Jolt mesh, removed 6 s after
  `stkCutEnd`). A Verlet body gets `r.heap` (floors from `stkHeapTopAt`). The strike (`stkVicStrike`) fires when his middle
  (`stkVicCentre`: the hips bone for Jolt) loses half its top speed or meets the heap/stone, ≤ 1 s; measured ~10 m/s, struck at 0.27 s.
  No slow motion (`C.tsWant = 1`), beats back to after 12.9 / draw 15.1 / out 15.7. Camera: the wide side shot holds and turns with
  him, then a 0.55 s push in to 3/4 on the face (`V.hitCam`).
- **The heap, stacked** (`stkPileStack`; `__stkPileOld` the old six-poses way): all five files loaded, then 330 men laid from the foot
  up, each posed IN PLACE in heap metres: hips set on whatever is there (`stkSetDown`), every bone swung about its joint until its child
  rests on what is under it (`stkAimSd`, bisection on the out-of-surface component), limbs biased down the slope by steepness. "What is
  there" is `stkSd`: the core's face, the paving, and every man already laid as capsules (`STK_CAP`, hashed at 0.6 m; 4290 for 330).
  Baked by hand-rolled skinning (bone matrix × bindMatrix, 4 weights), merged per file, spread at 6 ms a slice. `stkDeadGeos` is still
  run per file for the loose men and the court's singles.
- **Kick straight back**: along his kick, 6→2.8 m where `c13Open`/`c13Overlaps` allow, clear of `STK_GORE.men` (1.4 m) and Myles
  (2 m — the lens landed at his feet looking up his trousers); the stall only if it stands within 0.55 rad of that line.
- **Neck stump** (`stkNeckStump`): detail-2 flattened torn meat, a darker core, spine + disc, windpipe, 11 rim flaps of his own skin and
  bone chips.
- **The picture**: in 'beat' the look drifts to `MINO.skDrop.w` from 0.7 s (80 %), fw 0.5 → 0.33; the beat holds 3 s when it exists.
- Probes: `tools/stkcine.js` (logs `heap` and `viclog`: `__stkVicLog` per-frame centre), `tools/probes.js stkPile` for the heap stills.

## 2026-12-14 (later) — the stall where the kick lands, harder, the neck, the laugh, Myles's picture, the checkpoint at the laugh
The owner: "i still want to slam into the wood stand when kicked by strong knight just put it in the spot i am kicked now" · "make hm a
little harder and less likely to be knocked down" · "make sure his neck is flush with the suit when his helmuts off" · "make sure myles
weapon doesn't cover when you look at his picture after he dies" · "make the last laugh the strong knight does in the cutscene his
[body] moves like hes laughing" · "make armor harder to hit off and give him a little more health" · "sometimes when he killls me his
body folds backwards way too much" · "make the knight he throws not have a sword either" · "the checkpoint should start at his last
laugh in the cutscene exactly how it is then you fight him again" · "when i respawn the checkpoint this blood stain is here floating".
- **The stall on the kick's line** (`stkStallToKick`): as the kick lands (you facing him, it behind you) the stall is carried straight
  back along his kick, 4.6 m first (5.2, 4.0, 5.8, 3.4), its whole footprint open (`c13Footprint`, pad 0.25), off the court's dead
  (`STK_GORE.men`) and Myles, its front to you; its `c13Solids` entry moved with it. The straight-back flight then finds it inside the
  0.55 rad cone and you go into it as before. A reload still places it at `stkStallPlace`'s spot and lays it broken there.
- **Harder**: hp 190 → 225; every `STK_PIECES` hp ×1.25 (cuirass 28 → 35); `knockAfter` 7 → 10 heavies, `knockLapse` 9 → 7;
  poise 60 → 80; aggr 3.9 → 4.2, press 1.2 → 1.3, opening 0.30 → 0.26, gapRate 1.45 → 1.55. Damage untouched. Your kicks already
  count him a boss (`kickBoss`: 3 %, 8 % airborne).
- **The thrown man empty-handed**: `stkVicKind` sets `tool: null, wkey: null`; `farmArm` hangs nothing (every `u.farmTool` reader
  already checks for none).
- **His laugh in his body** (`stkLaughBody`, from `look` and `beat` in `stkMylesStomp`): while `c_laugh2` plays (`stkLaughOver`), the
  trunk thrown back in jolts (`|sin 8.2t|^0.6`, spine 0.10-0.17 rad split 0.4/0.6 over Spine_01/03), neck and head after it, a little
  side to side; eased in over 0.3 s, out over 0.5 s in the beat. Twists about his right (`-cos yaw, 0, sin yaw`: positive is back).
- **Myles's picture clear of his blades**: `minoDropSwords` keeps each blade's length and lying direction on its `q1` (`half`, `dir`);
  `minoSwordRest` gives where each will lie (a falling one where its arc meets its floor). `minoSketchDrop` keeps 0.55 m from every
  blade's segment: the outward spot first, then turned either way and further out (0.35/0.6/0.85 m from his hand).
- **The neck into his plate** (`stkFaceFit` `flare`): the helm piece takes the Neck bone's plate with it, leaving his thin neck in a
  wide black ring. `face.ring` (the helm's bottom rim in the head bone frame: height, reach along `sl`/`fl`) is brought into the face's
  own frame; from half way down the neck to the rim the neck is widened (≤ 1.35×) and centred onto the rim, and the skin's fade to black
  reaches black by the rim. Filled to the rim whole (2.6×) it was a broad brown plate over his shoulders: the rim spreads that far.
- **The checkpoint at the laugh** (`stkLaughSnapTake` as the boot comes off → `stkLaughSnap`, saved as `stkLaugh`; `stkLaughTry` from
  `stkTick` on a load): with him alive, `MINO.killed`, and you within 3.5 m of where the scene left you (a later save elsewhere in the court
  does not replay), a `stkCut` is built at `ph 'myles'`, `my.ph2 'look'`, every earlier line marked said, `laugh2In` 0.45: he turns to
  you and laughs, the beat on Myles and his picture, you stand, `stkCutEnd(true)` wakes the court and saves again. `stkLaughTry.why`
  (and `__bw.stkLaughWantS()`) says what it is waiting for. Probe: `tools/stklaughload.js` (the scene played, the save, the reload).
- **The floating streak on a checkpoint load** was Myles's blades: `minoDropSwords` skins each blade off his skeleton, and on a load
  (`minoApplyRestore`) he is moved and posed with no frame drawn — his bones' world matrices were where he had stood, so a blade
  weighted across two bones baked as a long red streak from the wall to the paving. `u.g.updateMatrixWorld(true)` first.
- **The fold when he kills you**: dying stops every creature's update, so he held the frame of the killing blow for the 4.4 s of his
  line. `tools/stkposes.js` (each blow alone through its clip): swing −5° at contact, thrust −3°, slam −9° at contact but 30° back in
  its wind-up, kick 27° back at contact, 39° at its worst. `stkDeathEase` (set in `playerDied`'s strong-knight branch) fades the blow
  into `gIdle` over 0.5 s, his mixer alone run on from the top of `update()` while `dying`.
- Probes: `tools/stkkillme.js` (one run per page — after a death the page stays dying; `&moves=` does NOT pick his blow, `kind.use`
  is not what he chooses from there), `tools/stkposes.js`, `tools/stklaughload.js`.

### Strong knight: harder, and what floats after him (2026-12-14, later)

- The owner: "make him harder to knock down and give the strong knight more health". `hp` 225 → 290, `poise` 80 → 100, `knockAfter`
  10 → 15 heavies in a push, `knockLapse` 7 → 5 s (the tally resets after 5 idle seconds). His damage untouched.
- "make sure nothing is floating after killing him" (his screenshot: a dark arm and a long haft off the floor by his body). Probed as a
  game, `tools/stkkillfloat.js`: the menu's "with Myles" scene, dev off, then the fight landed piece by piece (`stkFight`'s way) and
  him finished; a survey of every visible mesh within 10 m whose lowest point is ≥ 12 cm off the floor, his highest bones, every skinned
  mesh's highest vertex, stills round the body. Traps: the player has to be healed through the 8 s before the fight too — a death reloads
  the page (`reloadInto`) and the probe's `b` is then the dead window's (`window.__bw` undefined inside `lookAt`). `stkHead` (his own
  bare head, a separate Sketchfab model shown once the helm is off) sits 2.6-3.1 m up while he stands: that is his height, not a float.
- `jragFree` (any ragdoll's Jolt bodies taken away — a frozen one when the list is full, a room left, one fallen out of the world) now
  wakes everything Jolt holds within 0.6 m of its bones' box first (`keepWakeNear`, which now wakes `JPROP.list` props too). His plate,
  `stkDrop`, is a Jolt prop that can come to rest on his ragdoll and sleep; nothing woke it when the ragdoll's bodies went. Killed with
  the helm on (`stkkillfloat.js`, 33 blows) nothing of his was off the floor at 3 s or 9 s; his body's highest vertex 0.9 m, the hammer
  on the floor. The owner's exact case — many pieces off — is not reproduced; the wake is the fix for the one way it can happen.

### His hammer where you see it (2026-12-14)

- The owner: "make his hammer swings seem more accurate and connect better visually to do damage". `tools/probes.js stkHitLook` (you
  hold 2.6 m off him for 60-90 s; per landed blow what part of the maul was judged, the head's distance to your eye and body, whether
  the head was in the picture; per thrown blow, the nearest the haft came to the judged point in its window). Before: every slam that
  landed came down 0.26 m from your eye OFF THE PICTURE (ndc 0.8-1.0, 0.7 — beside your head), and the sweep was scored on its haft with
  the head 0.7 m past you. His stand-offs were 0.3 m inside where the head crosses (sweep 2.15 m ahead of him, slam 2.4).
- Now: `aimFront: 0.32` (his aim a hand in front of your face, like the other knights), `hitOnScreen: true` (a blow counts only where
  it is in the picture), stand-offs `stkSwing` 1.85 → 2.4, `stkSlam` 2.1 → 2.65 (the head lands 0.3-0.4 m in front of your eye, where
  `hitFront` judges). After: slams landed 0.28-0.31 m from the eye, in the picture, lower left. In the same kiting test the old values
  landed 2 of 24 thrown, the new 5-6 of 27 — most misses in both are the probe backing off as he closes.
- Probe trap: probes.js scenarios that read `w.location.search` never see the probe URL's own flags (`&dist=`, `&old=`) — that is the
  game frame's URL. Read `location.search` too.

## 2026-12-14 (late) — more aggressive; nothing on Myles's picture

- **"MAKE STRONG KNIGHT MORE AGGRESSIVE"**: aggr 4.2 → 5.2, press 1.3 → 1.55, speedK 0.98 → 1.08, chainMax 3 → 4 (rage 4 → 5),
  opening 0.26 → 0.21, gapRate 1.55 → 1.9, circle 0.03 → 0.012, sizeUp 0.05 → 0.02, rage from 0.6 of his life (was 0.5) with
  aggr 5.6, press 1.55, windK 0.72. Damage untouched.
- **"MAKE SURE NO DEBRIS COVERS MYLES PICTURE IN THE CUTSCENE TOO"**: `minoSketchClear`, every frame the dropped sketch is shown
  (from `minoSketchFall`): anything low over the sheet (a gib, a Jolt gib, a `JPROP` prop — his head's pieces, a plate off the
  knight) is moved just past its edge (a loose one set there, a body slid off with a push). The sheet's size is measured once it
  lies flat (`S.r`); falling it counts as 0.3 m. `tools/stkcine.js` logs what lies on it and takes `sketch_top`.

## Myles's neck, and the strong knight's pace measured (2026-12-14)

- "ALSO TAKE GREY MATTER ON HIS NECK OFF WHEN HE DIES IT LOOKS BAD": `stkNeckStump` drew its spine, disc and one chip in four in
  `SKULL_MAT` (0xb4a894), which in the court's light read as grey matter. The spine is `GIB_MAT_DK`, the disc and a chip in three
  `GIB_MAT_WET`, and the neck's skin flaps are tinted a deep red (0.48, 0.11, 0.09, emissive ×0.12; was a grey-pink). Stills:
  `tools/stkcine.js&neck=1` (n_side, n_other, n_end).
- `minoSketchClear`'s radius came from a Box3 of the whole sheet group, which takes in its glow and hit proxy: 4.86 m. Now only
  the sheet's own non-additive faces, clamped 0.12–0.5 (measured 0.26).
- `tools/stkpace.js`: Castle XIII as a game, you drifting side to side and back at 6 m, 40 s; his swings, the gaps, time near.
  HEAD 14 swings (mean gap 2.68 s); the aggression numbers alone 15 (2.49); with speedK 1.2, windK 0.88, opening 0.12, gapRate 2.8:
  17 (2.37). A baseline run of the committed code is a scratch folder of symlinks to the repo with `git show HEAD:main.js` as its
  main.js, served on another port by its own `tools/probe.sh` (the script `cd`s to its own parent, and `serve.py` serves its own).
