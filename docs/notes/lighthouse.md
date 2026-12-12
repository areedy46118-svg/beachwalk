# The lighthouse and the headland

Lessons moved out of CLAUDE.md (in the order they were written). Grep before reading the whole file.

**The lantern is built to a photograph of a real one.** A drum lens on a
steel column — a glass cylinder banded with the horizontal prism rings that
bend the light into a sheet, panel astragals, a brass crown — not a glowing
sphere inside three hoops, which read as a light bulb in a greenhouse. Round
it: a rusted sill ring where the glazing beds into the deck (the only warm
colour up there), twelve heavy astragals with foot castings rather than
sixteen thin ones, a cornice, and a black roof with its ribs showing, a
ventilator cowl, a finial and a ball. `lampCore` is still the small burner
inside the drum, because `updateTower()` flashes it.

**The lighthouse openings are cut on vertex lines.** `buildShaft()` samples
the shaft as a grid whose angle list includes every opening's edge angles on
that surface (as `ringYs` includes its top and bottom), so quads inside an
opening drop along vertex lines and the cut is square by construction. The
old `carve()` dropped whole lathe triangles by centroid, and at 30 segments a
triangle is 12° — nearly a metre on the outer face — which put a sawtooth of
half-triangles round the door: the "spikes". Openings are parallel-sided in
world space, so an edge is at a different angle on the bore than on the outer
face (`edgeAng()`); the reveals are generated from those same angles, inner
and outer edges on the arcs, so they meet the wall exactly. There is no
corbel under the deck any more: a second ring read as another floor.

The **ship's wheel** (`shipWheel`) has three detents; `shipWheel.position` is
−1 / 0 / +1 and the hover label carries the state. Nothing reads it yet — it's
there for a puzzle.

**THE GATE HUNG ITS LEAVES THE WRONG WAY, AND THAT WAS "WIDE OPEN".**
`leaf.position.x = side * leafW / 2` put each leaf OUTWARD from its post,
over the panel beside it, and the gateway itself was empty: two frames
either side of a hole with the tower in it. `-side`, so they meet in the
middle — and they are steel PLATE now with ribs and bars over it, because
chain-link on a leaf is drawn faint by design and a gate you can see
through does not read as shut.

**THE LEAVES ARE MESH AGAIN, BARRED.** Plate hid the lighthouse; the owner
wants the gate fence like the rest of it and the tower seen through it, so
chain-link with three ribs and a bar every three quarters of a metre, and
they meet in the middle (the `-side` fix).

**AND THE STEEL IS DRAWN.** Flat colours on fourteen metres of post read as
plastic. `grimeTex`: a cold base, speckle, rust running DOWN out of every
joint, a band of grime toward the foot, scuffs, quantised and nearest-
filtered like the game's own canvases, and every fence material is lifted
off its own map. The witness stands ON THE LANE now (`LH_X + pathBend`) so
he is in line with the door when you look back at the tower, and the
creature he becomes asks `headlandAt` for his feet every frame in
`updateNtar` — he walked the ridge at his spawn height before.

**Declaration order matters.** `main.js` is one long top-to-bottom module of
`const`s, so anything that *calls* `addInteractable` or pushes to a shared
array must appear **after** that array is declared, or you get a temporal
dead zone error at load. The lighthouse door and the pickup-shine helper both
had to be moved for this reason.

**The lighthouse is generated, not imported.** Two profile functions at the
top of `main.js` define it and everything else is hung off them: `lhOuterAt(y)`
is the outer face (a splayed base course, then a concave taper r4.35 → r2.45
at `LH_TOP`) and `lhBoreAt(y)` is the clear inside (r2.55 → r1.90). The shaft
is two `LatheGeometry` revolutions of those profiles; the gallery, lantern
room and roof sit on top of them. If you move a wall, move the profile — do
not hand-place a radius, or the deck and the stair will drift off it again.

**Inside it is built to a photograph, not to a scan.** The interior is a
BRICK shaft (`makeBrickTexture()`, on the bore lathe via `texture.repeat` —
LatheGeometry hands out u round and v up) with a slim red cast-iron stair
wound round a central STEEL POLE (`LH_POLE_R`), standing free of the wall
with air between: thin wedge treads (`ExtrudeGeometry` of a sector, one
shared geometry, rotated per tread, top at the stepped height) from the pole
out to `LH_TREAD_R`, a deeper red nose under each leading edge, a baluster on
every tread, and one continuous red `TubeGeometry` handrail on the OUTSIDE at
`LH_RAIL_R`. `updateTower()` clamps on both sides while you are on the stair:
the pole inward (`LH_POLE_R + PLAYER_R * 0.7`), and outward the smaller of
the bore and `LH_RAIL_R + 0.25` — your centre may pass the rail line a
little, which reads as leaning on it. Outside it is whitewashed render
(`shaftOutMat`) with a black lantern — the brightest thing on the headland.

**`LH_RAIL_R` must be INSIDE `LH_TREAD_R`.** At 1.50 against a 1.42 tread the
balusters stood eight centimetres off the end of every step and the whole
handrail floated in the air beside the stair. 1.36 puts them on the tread.

**Nothing may stand within 7 m of the tower's axis.** The footing skirt runs
out to 6.6 m, so anything inside that is growing through masonry or standing
on it — which is how grass ended up in the doorway and a fence post ended up
on the stair. `onRidge()` in the dressing and `rockSpotClear()` both carry
the keep-out; so does the fence loop, at `LH_OUTER + 1.1`.

**Walk it after touching any of this.** The test that matters is the one in
the preview harness: open the door, enter, spiral the camera at r ≈ 1.05 for
seven turns, and check `groundY` reaches `HL_CREST + LH_TOP`. A wall-to-well
version with an inner "well" clamp shipped for an hour and could not be
climbed — the walkable band at the top was 27 cm wide.

Two things learned building it: warm lamps on red iron in a brick tube go
monochrome red, so the brick's tint is COOL (`0x8892a4`) and the lamps are
nearer white than amber; and treads that reach the wall read as a spiral of
red paddles the width of the room — the reference stair is small and the
brick shows all round it.

A Hirtshals interior scan (Daniel Olaizola's, CC-BY-SA) was tried in Sep 2026
and dropped: it is an inside-out photogrammetry shell — whitewash, gaps where
the windows were, 338k noisy triangles, treads fused into wedges — nothing a
player could climb and not the red-iron-and-brick the references show. Same
lesson as below: don't reintroduce a scan for the tower.

A scanned tower (jonnysniper41's) used to stand here and was dropped in
Sep 2026. It was a closed 20-sided post with no lantern and no openings, so
every added part had to be guessed against a shape we didn't control, and the
door, the corbel and the lantern floor each ended up slightly wrong. Building
it made all three exact. Don't reintroduce a scan for the tower.

**Openings are cut, not modelled.** `OPENINGS` lists the door and the four
stair windows in the *game's* angle convention (`atan2(x, z)`, measured from
+Z — the same one `updateTower()` measures the player in), and `carve()` drops
the triangles whose centroid falls inside one. Note the lathe rings are seeded
on every opening edge so the cuts come out square. Window angles are stored in
the cos/sin convention on `lhWindows`, hence the `Math.PI / 2 - w.ang` when
they cross over; get that backwards and the holes appear on the wrong side.

**The wall is thick.** 1.9 m at the foot, 0.55 m under the lantern, so every
hole needs a lined reveal (jambs, soffit, sill) or you see straight through
the cut edge. The door additionally has a projecting stone surround outside.

**AND NOTHING GROWS UPSTAIRS.** Grass had seeded along the room's sill five
metres up. Sand and glass get in up there; grass does not. Ground level
only, and less of it — a crack in a slab holds a tuft, not a border.

**THE SHAFT IS WALLED THE WHOLE WAY UP.** It used to stop at `DISH_Y0` and
leave the last two metres of the climb standing in the open inside the flare
of the dish — from the room you looked down on the top third of the stair
hanging in mid-air. It is one tube from the platform to the room floor now;
the door is a gap in the bottom of it and its top edge is the lip of the
well, flush with the floor.

**THE HEADLAND'S SCANNED ROCKS AND GRASS ARE OUT** (`stones.glb`,
`grass-patch.glb`, and the headland's planting of `grass-clumps.glb`), on the
owner's word, for the download: 3.9 MB. The ridge, the lane, its fence and
its slabs are all built and stay. `grass-clumps.glb` stays for the
pavilion's cracks. Do not put the headland dressing back.

**The tower is bedded into the headland by a footing.** `lhOuterAt(0)` is
4.62 and `headlandAt()` has already dropped about 1.2 m at that radius, so
the base course hung in the air on every downhill side and you could see
under the building. A skirt swept round the tower from its own face out to
6.6 m, every outer vertex dropped to the ground there and a little under it,
beds it in whichever way the ridge falls. It has to be built in the headland
section, NOT up with the masonry: `headlandAt()` reads `pathBend`, which is
declared much further down, and calling it during module evaluation is a
temporal dead zone crash that takes the whole page. It caught this on the
first try.

**Nothing on the lane may stand inside the tower.** The path starts at the
threshold, so the fence's first shoulder posts were landing inside the
tower's own footprint — one stood on the stair. The loop skips any post
within `LH_OUTER + 1.1` of the axis and breaks the wire run there too.

**The headland scatter respects `onPath()`.** Rocks and grass re-roll their
position until they're clear of the lane to the door; if you add more props
out there, ask `onPath()` first or they'll grow through the path.

**AND THE STAIR IS TWO CRATES, ON THE PILE ALREADY THERE.** Nine were built
and the owner's word was one or two; what makes two enough is that the file
already stacks hex crates in front of the barrel rack's left end (tops at
1.15, 1.44 and 1.72, measured) and the rack's own top is a standable storey a
crate short of the tunnel. One crate on the big hex crate's END (its two
little boxes end up inside it, so its other end and the 1.44 box beside it
stay clear), one on the rack — and the way onto the pile is the STOOL beside
it (0.58), because a 1.15 m box cannot be jumped onto from the flags: the
sweep runs from `TAV_STEP` + 0.04 over the feet, and at the apex of a
0.62 m jump that is 1.08, seven centimetres under the box's own top face.
Measured, every step by the walk's own questions: flags, the stool 0.58, the
1.44 box, the crate at 2.21, the rack's top 3.53, the crate at 4.59, the
tunnel 5.27 — the tallest jump 1.32 against a catch of `TAV_AIR` 0.72 — and
the lying barrel that crossed the crate row goes to the flags by the rack's
other end (`moveTavBarrel`, a piece lifted the way a table is). A crate must
not overhang the box you climb it from: the prune takes away the 1.15 top
under it, correctly, and the route is gone.

**AND THE RIPS ARE CUT ON VERTEX LINES** — the lighthouse's own rule.
Subdivide the panel and drop the quads whose middle falls inside a hole, so
the edge is square by construction and nothing has to be sliced. Only the
climb's bay has them, and the coils are left off it, so the route reads from
the sand before you have taken a step: the fence is broken HERE.

**THE STAIR IN THE PAVILION CUT YOUR LEGS, AND IT WAS `Math.floor`.**
`models/` lays tread i CENTRED on angle `A0 - i*stepA`, its wedge spanning
half a step either side and its top face at `PLAT_TOP + i*STEP`; the walk
turned the same angle into a continuous tread index and took the FLOOR of it.
Over the first half of every wedge those agree and over the second half they
do not — you are standing on tread i+1 and the floor under you is still tread
i's, a whole STEP (sixteen centimetres) below your feet. That is the stair
cutting your legs and the low view walking down, and it was true of every
tread in both directions.

`Math.round` — the tread you are on is the NEAREST one — and the height is
the tread's own top face rather than that plus a fudge. The ease came up with
it: a step is a footfall, and at a fifty-millisecond time constant a
continuous descent never catches up and rides half a step under the stair the
whole way. Measured by raycasting the drawn tread under the player at every
station from the room down to the platform: the feet land on the timber
**0.00 off, all thirty treads**.

**AND THE CREDENZA STOOD THROUGH THE GLASS, WHICH IS THE OTHER HALF OF A RULE
THIS FILE ALREADY HAD.** For a wedge whose centreline is its local +X — a
stair tread — `rotation.y = a - PI/2` is what sends that centreline radially
outward, and there is a note here saying so, written when the pavilion's
stair came out mirrored. **A CREDENZA IS THE OTHER SHAPE.** It is 1.90 along
its X and 0.46 through its Z and it has to stand ALONG a wall, so what must
point radially is its DEPTH: `rotation.y = a` sends local +Z to (sin a,
cos a), which is the game's own radial direction, and leaves +X on the
tangent. Turned the tread's way instead, the metre-ninety ran radially —
measured, from 4.30 out to **5.75 against a glass line at 5.60**, so fifteen
centimetres of it stood outside the building with the sea behind it. After:
4.30 to 5.15, clear by 45 cm. Ask which of a box's own axes is meant to point
at the wall before reaching for either rotation.

**AND A BOX NOBODY LOOKS IN IS A BOX NOBODY FINDS.** The first jewellery case
was 26 cm of dark rosewood with a dark lining, standing on dark teak, in a
room with no lamps in it — four dark browns at one level, and the one thing
in the pavilion worth crossing the floor for was the least visible thing in
it. It is 36 cm now, the lid stands nearly UPRIGHT so the open box is a
silhouette rather than a slab, there is a brass rim and a satin cushion, and
what actually carries it from the head of the stair is **the inside of the
lid**: the one surface in that room the moon cannot reach, angled back at
you, and the only one allowed to be bright. Measured from the stair head at
5.2 m it is the only warm thing on that side of the room.

**MOOD IS WHERE YOU ARE, AND THE SKY CLEARS AT THE TOWER.** `MOOD_PLACES`
(the wreck, the body bag, the dock, the tall one, the pavilion, the mutants,
the portal, the catacombs' door, the marauder) pull the fog's tint and
density toward their own within about 80 m of each; near the lighthouse
`clear` thins the fog and takes the clouds and the veil out of the sky
(`uSqB.w`), so reaching it is the one clear night on the walk.

**THE INTRO HAS NO LIGHTHOUSE BEAM.** One was built (a screen-blended CSS shaft
reading `beamPivot`) and taken out on the owner's word: the intro is his waves,
his song and the name, and nothing else. Do not put it back.

**THE MOON AND THE LIGHTHOUSE HAVE RAYS ON THE BEACH.** The keep's
screen-space march was refactored into `shafts(p, R, T, N)` in the sharpen
pass with a second source (`uRay2`); `beachRays` drives both on the beach:
the moon (cold, `BEACH_RAY_MOON` 0.9, radius a third of the screen) and the
lantern (warm, `BEACH_RAY_LAMP` 1.3, brightening when the beam sweeps toward
you). Off in rooms and before the intro. They are drawn only where there is a
bright source on screen, so they cost nothing looking the other way.

**THE LIGHTHOUSE THROWS ONE BEAM.** Two back to back read as two rays crossing
the sky whenever the lamp was seen side-on. The second is gone, the beam turns
at 0.55 rad/s (past you every 11.4 s), its flash on the lantern is one-sided
(`max(0, dot)`), and `beachRays`' sweep reads the beam's own -Z direction.

**WHAT IS LEFT FOR NEXT TIME:** the lighthouse's spiral stair is 397 separate
meshes drawn whenever the tower is in view (about 400 of the ~770 draw calls in
Castle XIII's east court) — flagged as its own task.


## THE TOWER AND THE HEADLAND, REDONE (2026-10-09; the owner: "everything about the lighthouse looks like AI slop … make it the best moment in the game")

**What was wrong**, rendered from the castle's back door: a smooth untextured
cone (flat colour + vertex weathering) on a smooth sand lump, eighty metres
from two photoscanned castles. Nothing on it was drawn.

**The skin** (`lhWallMaps`, 1024×1536, u round / v up, made behind the title
card by `warmStep('lhskin maps')` — the name is OFF the reach table so it runs
first; ~2 M pixels of noise is not for module time): coursed rubble under
lime render that has flaked off low down, under the sills and under the
gallery drains; rust run from the twelve astragals, grey-green under the
windows, algae and damp round the foot, salt-bleach up top, lichen, cracks,
and the bitumen band round the base. Colour + height→normal + roughness.
Lessons: the courses showing through the render at 0.2 of the stone relief
read as painted bricks — 0.06 is "faintly"; bare stone drawn at 118 grey
read as holes at night — 152 and fewer patches; `artCanvas` is a const
declared at the end of the module, so the texture code has its own
`lhCanvas`; `vertexColors` weathering kept but softened (0.74–1.0).
**Dressings** (`lhdress` section, all `ashlar`, box UVs scaled to the box via
`boxUV`/`boxUVi`): window sills, jambs, lintels and iron bars; a date stone;
two steps; 22 corbels and a moulding under the gallery; the string courses
and the footing in ashlar. The door's OWN surround (jambs, lintel, hood,
further down the file near `lhDoor`) was the dark navy frame in every shot —
it is ashlar now too; my duplicate jambs were inside it and are gone.
**The headland** (`headlandAt`): a level top (|x| ≤ 5.5 sea / 8.5 land), a
SCARP on the sea side (0.85 power over 6 m), a gentler land fall (10.5 m), the
back slope the lane climbs (z 14–50), the point broken off beyond the tower
(z −9 to −30), knuckles of rock in the height on the scarps. `headlandSlope`
(gradient) is a vertex attribute `aS`; the ridge shader picks sand (toe) /
heath / rock by height and slope, sampling `hlGrassMaps` and `hlRockMaps` in
WORLD metres (1×1 DataTextures until the warm lands). The rock's cellular
pattern at 2.3 m read as a honeycomb — 1.25 m, 9 points, cracks broken by
noise, and rock only past slope 0.46. Heath under moonlight wants to be dark
and cool (tint 0.68/0.76/0.90), not lawn green.
**Dressing** (in `lhDress`, far-culled at 320 m): 64 mossy rocks (the
wreck's, already shipped — `onMossyRocks` via `queueMicrotask`, the `let` is
declared later) sunk into the scarps, the point and the toe; ~800 grass
clumps (`grass-clumps.glb`, a second `bwGlb` — the fetch is cached) with a
much higher emissive than the pavilion's: a card in the open at night is a
black spike otherwise. The lane: 29 stone treads on the steep stretch (one
wherever the ground has dropped a riser), flags on the top, iron stanchions
and a sagging chain down both shoulders; the path runs on across the sand to
the castle's back door (`PATH_LEN` 76, `pathBend` swings 10.4 m toward it).
**The keeper's cottage** (`hl_cottage`): stone, slate, chimney, quoins, a
plank door and ONE lit window, facing the lane (−x of its own frame — the
first build faced the castle). Walls carried down on a plinth to the ground
at every corner. In `lhDress`; solid by three cylinders in `rockColliders`
(pushed from a microtask: declared later).
**The arrival** (`lhBeamFind` / `lhBeamStep`): coming out of the castle's
back door (`placeOutOfFort('back')`) the beam comes round at 1 rad/s, holds
on you for 3.8 s brighter, and goes on turning from there. Measured: on you
at 2.0 s, released at 6.2 s.
**Harness**: `tools/lhshot.js` — `__lhSetup()`, `__lhSheet([[x, y|null, z,
lookX, lookY, lookZ, fov, label]…])`; y null = eye height over `headlandAt`.
A camera BELOW the ground is inside the grass, and the grass fills the lens
as "floating black shapes" — three of the first sheet's faults were that.


## THE LIGHTHOUSE IS AN ISLAND NOW (2026-10-12; the owner: "use this model to replace the lighthouse completely … dont treat this like a diorama")

Jake.Hatt's "Lighthouse Diorama" (`assets/lighthouse-isle.glb`, 9.4 MB) is the
lighthouse; the generated tower, its headland, lane and cottage are retired.
Section "The lighthouse island" (near the well's). Harness: `tools/isleshot.js`
(`__isle.boot()`, `__isle.sheet(views)`, `__isle.goto(x, z, secs)`), and
`__bw.isleS()`, `isleReset()`, `placeOnIsle()`, `isleStartCut('up'|'down')`.
- **Placement**: the model at 0.15, turned half round (`isleW(mx, my, mz)` =
  (ISLE_X − mx, ISLE_Y + my, ISLE_Z − mz)), ISLE (−1, 22, −1164): terrace toward
  the first castle, stair and jetty to the sea, jetty deck 1 m over the swell,
  terrace ~19.5, top deck ~26.9, gallery 41.0. Castle XIII's walls are east of
  it (x ≥ 14). Left out: water, ring, fish, flying birds, and ONE tree
  (`OptimizedTree__12_`) that stood between every good terrace spot and the tower.
- **The old tower's light is kept and moved** (`isleMoveLight`): the burner,
  glow, halo, lamp, beam pivot and the "put your hand on the light" proxy stay
  in the `lighthouse` group, which is moved so they sit in this lantern; every
  other child is REMOVED (hidden ones came back: the fog cull splits the group
  into units and shows a unit in range), `lhLights` removed, its far-props
  dropped, and every interactable under the group but the proxy taken off.
  `lhBeamStep` aims from `lighthouse.position`. `headlandAt` returns 0;
  `updateTower` is not called — `updateIsle` replaces it and MUST reset
  `groundY = 0` first (the old walk did, every frame, and everything after only
  raises it).
- **The tower's profile was measured about the LANTERN's axis**, not the
  shaft's vertex centroid (a window's extra vertices drag that 0.36 m off; the
  first profile read 1.98 and the brick stood OUTSIDE the skin): foot 2.58 →
  2.02, a ledge, 1.61 up to the cap, inner face 1.33. Bore = outer − 0.30, so
  1.31 up the shaft: tread 1.22, rail 1.14, pole 0.07, and the body inside is
  `ISLE_BODY_R` 0.25 (the beach's 0.4 left 55 cm to climb in).
- **The doorway is cut by subdivision** (`isleCutGeo`): every triangle near
  the opening split on its longest edge to 10 cm, then those with middles
  inside dropped; the model's inner shell is stripped (r < outer − 0.15). A
  stone frame and a plank door over it; the door's leaf is `bwGhost` (the wall
  index is built with it shut — it was a permanent wall).
- **The floor is the deck, not the flare**: the boards round the tower are at
  model 4.88; the flare's foot is 0.9 m lower under them.
- **Inside**: lathe of the bore (left open at the door), COOL brick 0x8f98a8
  and near-white lamps (warm went one red, as the old notes said), instanced
  treads and balusters, one tube rail, a ladder from the top tread (2.15 m
  under the ceiling) to a lit hatch. "Climb up to the light" / "Climb back
  down" are cuts (`isleStartCut`): the model's lantern is a metre across and
  full of lamp. The gallery is the model's disc widened by a grating ring to
  2.6 m with an iron rail, clamped r 1.37–2.28.
- **The walk is a SITE** (`ISLE_SITE`) like the castles': floors rasterised
  from upward faces at load (`isleBuildCells`, 20 cm, rock cells written empty
  = walls), walls from drawn faces (`fortWallsStep`). Traps found:
  - a crack between planks is a row of floorless cells = an invisible wall; a
    hole whose opposite neighbours have floors is filled, and the boardwalk
    has a hidden walk slab;
  - the model's cliff stair has 1 m risers at this scale: its footprint is a
    RAMP in the plan (`ISLE_RAMPS`) and every triangle OVERLAPPING it (not
    centroid — a beam across the flight had its middle outside) is cut from the
    walls (`cutTri`); the island's step is 0.62;
  - the cut down the ladder sets the walk's last spot on the stair: leaving by
    the door resets it to the doorstep, or the walk snapped you back inside.
- **(The boardwalk from the sand is gone — 2026-10-13, see below.)**
- **Arrival** (2026-10-12): `placeOnIsle()` at `ISLE_SPAWN` (model −5, −9.5),
  found by raycasting the terrace for: the lamp at the stair head clear, canopy
  overhead, the tower clear over the shoulder. Superseded on 10-13: the
  throne room's lattice door puts you on the drawbridge (`ISLE_ARRIVE`).
- **Saves**: a position on the island restores through `isleRestoreAt` (the
  stair and the gallery too); before the model lands it is held (`isleHold`).
- The music cues within 7 m of the door at deck height (`doorHeard`).
- Rock: its map is pale; with the scans' lift it read as ice from the sea —
  colour 0.62 and no lift.


## 2026-10-13 — one road, the drawbridge, and a walk made for a hill

The owner: "i left the second half of the castle to go back to the first and
ended up at the light house … it should go the first castle with the farmer
fight, then to the x111 part of the castle, to the throne room, then to the
lighthouse this should never change … the same in reverse order … the
lighthouse sections is insanely laggy i fall through the floor and when
changing elevations i stutter like the catacombs did … the stone stairs …
very laggy … dont make the water cover that pier section … remove the
lantern from the well".

- **WHY XIII LED TO THE ISLAND.** XIII's way out was `startFort(-1, 'back')`
  → `placeOutOfFort('back')`, the first castle's back-door EXIT — and on
  10-12 that exit was given to the island. One placement shared by two doors
  changed both. **Every door now names its own destination**:
  fort gate ↔ beach; fort back door → `startFort(1, 'c13')` only (c13Ready);
  XIII "Back to the first castle" → `startFort(1, 'fromC13')` →
  `placeInFort(fortBackInside())`; XIII's arch → throne; throne near door →
  XIII court (`placeOutOfThrone`, its !c13Ready fallback is the fort's back
  door now); throne lattice door → `startThrone(-1, 'lh')` →
  `placeOutOfThroneToLighthouse()` → `placeOnIsle()` (the black HOLDS while
  `!isleReady`, re-pinning `thrT`); island postern → `startThrone(1, 'isle')`
  → `placeInThrone(true)` at `THR_EXIT` − 1.7 m, facing down the hall.
  `placeOutOfFort('back')` has no caller; the postern outside the fort's back
  wall is "The door is barred from inside." (`bare`), so nothing on the
  beach goes round the castles.
- **THE DRAWBRIDGE** (`ISLE_BR`, `isleBridge`): the boardwalk from the sand is
  gone; the island's only link is a deck from the terrace lip (x 6.7, the
  rock there 20.0–20.4) to XIII's west tower face — measured by raycasting
  XIII from the island: a flat face x 18.3–19.0 across z −1155.5 … −1151.3,
  4 → 26 m high — at y 20.05, z −1153.4. Planks, stringers, posts and two
  rails; raking struts to the rock's lip (x 10.55, y 17.1); braces into the
  wall; two chains from eyes 4.7 m up the tower to the fourth posts; a stone
  postern (frame `rotation.y` −π/2, local +Z → −x) with a plank door and a
  caged lantern (point light 5.5 / 9 m + glow sprite). The walk reads only
  its hidden slab (`BR.slab`); the rails and the closed door are walls; past
  the slab's end there is no floor, so the tower face needs no collider.
- **THE FALL THROUGH THE FLOOR was two things.** (1) The walk allowed any
  drop under 2.6 m (`ledge`), and a cell in a crack between boards over the
  rock was NOT empty — the rock was in it — so the old fill (empty cells only)
  never touched it and the walk read the rock a metre or two down as a step
  you may take. Now a stride may only go `ISLE_FALL` (1.1 m) below the LAST
  floor stood on (`isleLastFloor`, not the feet — mid-jump the feet are high),
  and the fill tests the TOP floor: a cell lower by > 0.25 than both of its
  neighbours across it (1 or 2 cells away, agreeing within 0.35) gets their
  floor, three passes. (2) The wall index was built 5 ms a frame AFTER you
  arrived, and until it existed the walk held your floor and let you walk
  anywhere — off the rock into the air. `placeOnIsle` and `isleRestoreAt`
  finish it behind the black (`while (!fortWallsStep(1e9, ISLE_SITE))`).
  The beach exit (`toBeach`) and the beach-side step-on are gone too.
- **THE STUTTER** was the catacombs' (`docs/notes/perf.md`, "THE SLOPES SHOOK
  BECAUSE THE GRID IS TREADS"): `isleFloorSmooth` blends the cell toward its
  x, z AND diagonal neighbours (true bilinear, so a slope across the grid is a
  plane), only toward one within a step; legality reads the raw cell. In
  `update()`, `onIsle` joins the whale and the keep: on the ground going down
  ≤ 0.7 m the eye is EASED down (snap under 8 cm, else 16/s with a 2.4 m/s
  floor), and a step up over 8 cm is eased at 16/s. The cliff stair (a 51°
  ramp, 15 m over 12) is walked at `1.12/√(1+g²)` of the stride (≥ 0.55) when
  the blended rise over the stride is > 0.5.
  Measured on the fake clock (`__isle.track`): bridge → terrace → walkway →
  tower door: frame-to-frame change in the eye's vertical speed max 4.9 cm,
  0 over 7; down the stair to the jetty: two over 7 cm, both the 0.7 m step
  off the stair's side onto the jetty. 36 random walks, 9,927 frames: no
  fall over 0.9 m, never off the island, 13 frames over 7 cm (all eased
  ledges, worst 19 cm).
- **"LAGGY" WAS NOT THE FRAME.** Measured with `Date.now` (the harness fakes
  `performance.now` — 16.7 ms a `__cadv` whatever happens): the walk ≤ 0.9 ms
  a frame; the render 6.7 ms in the pane with 588k triangles / 226 calls, of
  which the island 2.6 ms and the two castles behind it 3.4. It was the walk.
- **A TREE IS ITS TRUNK** (`isleFindTrunks`, `isleTrunkPush`): `Bark` is
  skipped by the wall index. The terrace's big tree spread body-height boughs
  2 m round it, and its leaning, half-cut trunk was a ring with gaps — the
  test walker went INSIDE it and could not leave. Trunks are discs: bark
  triangles whose lowest point is within 0.5 m of the floor and which reach
  0.9 over it, their vertices under 1.1 m clustered at 0.9 m, the radius
  holding 80 % (0.12–0.55). 11 found; the big tree is two discs.
- **THE JETTY STAYS DRY** (`ISLE_LEE`, read by `waveHeightJS` and spliced
  into `waveGLSL` as numbers — it is declared at line ~2900, long before the
  island's constants): the swell × 0.10 within 22 m of (−15, −1150), all of
  it by 52. Over 200 s of swell the water at five jetty points peaked at
  −0.07 against boards at 0.41–0.73; out at sea 1.8–1.9.
- **THE ROOMS' FLOOR IN A CUT.** `updateIsle` zeroed `groundY` every frame,
  and the throne room's walk skips the frames its door's black comes down
  (`thrBusy && !thrCutDone`), so the eye sank 2 m through the hall floor as
  the screen went dark. The zero is only applied out on the beach now
  (`!inRoom() && !inFort && !inC13`): measured 0.004 after.
- `loadIsle` now logs a load failure: `bwGlb` swallows a throw in its
  callback unless it is given an `onError`, and the island simply never
  became ready.

## 2026-10-13 (later) — the lift, the passage, the stair as a corridor

- **"USE LIFT".** The throne room's way out is both lattice doors either side
  of the dais (x ±6.45, z −2), labelled "Use Lift"; the island's postern says
  it too. The cut is longer for the lift (`thrTo` 'lh' / 'isle': HOLD 1.9 s,
  197 frames in all) under `sfxLift(up)` — the gate dragged, the cage's
  lurch, chain over a sheave with the drum's grind rising or falling, the
  clunk, the gate. Back from the island you come out of the marauder's
  RIGHT-hand door (x −4.5) — unless the beast still stands chained on that
  side (`danteAlive()`), then the other. NOTE for tests: arriving with the
  beast alive starts his chain cut (`thrCut`), and `startThrone` refuses while
  it plays (`frozen()`) — 225 frames; that is the scene, not a bug.
- **THE STAIR IS A CORRIDOR.** The owner's two screenshots were taken from
  BESIDE the flight: the rock either side climbs at 40° (0.8 slope) on the
  jetty side, under the step of 0.62 a cell, so you walked up next to the
  stair and looked at its side or into it. Three things:
  - `isleBuildCells`: within 3 m of the flight, ground more than 0.8 m below
    the stair at the same z (and over 1.2, so the jetty stays) is written as
    rock, not floor;
  - `flank(x, z)` in the walk: on the ramp you stay 0.25 inside its edges, off
    it you cannot come onto it over a side — only at its foot (z1 − 0.35) and
    head (z0 + 0.35); checked after the push-out too;
  - `ISLE_MAX_SLOPE` 1.15 (~49°), measured over the 0.8 m ahead, up or down,
    the ramp exempt: the step alone let you up 70° faces. The rock path from
    the terrace to the stair head runs at up to 0.75 and still walks.
  Measured: bridge → terrace → stair head → down → jetty; "beside L" stops
  on the jetty; stepping off the flight's sides is held at x −15.35/−17.85;
  up again; max frame-to-frame change in the eye's vertical speed 3.6 cm.
- **`placeOnIsle` hung the page** when called before the island had loaded:
  `fortWallsStep` returns false for ever on a site that is not `ready`, and
  the wall loop spun. Both loops are guarded by `ISLE_SITE.ready`.

## 2026-10-13 (third pass) — the stair's own treads, solid trees, the drawbridge on stone

The owner: "you ruined the steps to the jetty very badly i just want them
functional and not be able to clip through them … i got stuck on them. i
should[n't] clip through the trees on the lighthouse section either … make
the drawbridge look better too the bridge support doesn't even connect to the
land its floating."

- **THE STAIR RAMP WAS A GUESS, AND WRONG AT THE TOP.** Raycast straight down
  the flight (x −16.6): fifteen treads of 1.01 m over 0.70–0.80 m, tops 0.80,
  1.81 … 14.94, the landing 15.65 with its nose at z −1148.05; the flight is
  x −18.0 … −15.2. The old ramp ran 0.75 → 15.65 over z −1137.3 … −1149.3,
  so at the landing's nose it was 1.86 m UNDER the landing (the eye in its
  stone) and carried on 1.25 m beneath it, where the step up was three times
  a step: the walker was stuck at the head. `ISLE_STAIR_NOSE` holds the
  measured noses; `ISLE_STAIR_PROF` runs through each tread's middle 0.3 over
  its top (`isleRampY`), so the feet are at most ~0.23 under the next tread at
  its nose and never in it.
- **ON THE FLIGHT YOU ARE SLID, NOT STOPPED** (`rampHold`): the old `flank`
  refused any stride ending within 0.25 of an edge, so a body that came on at
  the foot near a side could not move at all. Now on the ramp x is clamped to
  0.32 inside its edges; `flank` only stops you coming ON over a side. The
  slope pace floor is 0.72 (0.55 was a crawl).
  Measured: up and down the middle, both edges, pushes sideways held at
  −15.52/−17.68; max frame change in eye speed 5.1 cm, 0 over 7.
- **BARK IS ITS OWN GRID** (`isleFindBark`, `isleBarkPush`). The trunk discs
  covered 11 trunks; 105 cells of bark between knee and head height had no
  collider (a fallen trunk, low boughs, leaning trunks). Every bark face is
  sampled every 12 cm and a 20 cm cell is marked where a sample is 0.3–1.85
  over `ISLE_M.floorAt` (≥ 2 samples, the stair and the drawbridge left
  clear): 588 cells. A body is pushed out from the NEAREST marked cell's centre
  to r + 0.1, three passes — round, so it slides along a row and never
  catches (the wall index still skips Bark: its twigs trapped the walker).
  Walked into eight trees: held 0.34–0.36 off; bridge → terrace → stair head
  → jetty and → the tower door still walk; 10 random walks, none trapped.
- **THE DRAWBRIDGE'S SUPPORT** (`ISLE_BR_PIER`): the struts ran to
  (10.55, 17.1) and the island's east face is a near-sheer wall at x 9.3–11.5
  from the deck down to 9 m (further out to the north; horizontal raycasts at
  dz −1.6 … +1.6) — 0.75 m of air. Now a buttress of XIII's brick
  (`acmat_4` at XIII's own scale) is extruded under the rock end: top 19.63
  under the cross beams, back x 7.6 buried in the rock, front 11.3 battered
  back to a knee (11.0, 17.6) and on to its foot (9.0, 10.5), inside the
  face. The struts land on its face (`strutTo(y)`, a hair inside it) on iron
  shoes; the tower end sits on a two-step stone corbel. The frame (stringers,
  cross beams, posts, rails, struts) is older timber, half the boards'
  colour, heavier rails; the chains are links (a torus every 7.8 cm,
  alternate ones turned, a slight sag), not rods.

## 2026-10-13 (fourth pass) — the end of the road, lit; the crate; the posts

The owner: "make the lighthouse scene way more breathtaking its the end of the
game so it should look magical the view from the top should be a spectacle …
take out the crate on the jetty steps and make sure the light posts aren't
floating either."

- **`updateIsleMagic`** (called first thing in `updateIsle`) eases
  `isleMagicK` to 1 over ~4 s while `onIsle` (or high over the rock), and
  `isleTopK` on the gallery (0.25 in the tower). Both are declared up by
  `moodTint` because the mood reads them: `clearW` takes `isleMagicK` (the
  cloud goes), the fog × (1 − 0.62 k − 0.28 top), the tone a little brighter
  and colder (kept small — at +26 % blue the rock read as ice), the beam's
  `uI` × (1 + 0.55 k).
- **`isleMagicG`** (one group, compiled with the boot chain by a top-level
  `warmStep('isle magic')`, all additive, no lights, `fog: false`):
  - a dome r 3000 on the camera, `renderOrder` −1: horizon airglow; the
    Milky Way (a great circle, normal (0.42, 0.40, 0.81), clumps and dust
    lanes off `imF`, a warm core); fine stars (a hash per cell of d × 380,
    denser in the band, each twinkling); the aurora — three `curtain`
    layers over the sea (masked ±1.85 rad round west, az = −π/2), feet at
    sin-elevation 0.05–0.20 wandering by ±0.08, folds, soft rays, green at
    the foot to violet up, thinning unevenly going up, and the sky under it
    lit green. FIRST PASS LESSONS: a narrow foot (0.016) and full-contrast
    rays read as a hard line with bars; the violet at 0.55/0.16/0.85 was a
    wall of purple.
  - a halo sprite (glowTex, 1400) on the moon's direction.
  - Points (`isleMagicPoints`, size in metres off `projectionMatrix[1][1]`):
    150 fireflies anchored on `isleTrunks` and every ninth bark cell, 520
    sparks on the water 14–164 m round the axis (`waterSurfaceAt` each frame,
    dropped where `ISLE_M.floorAt` or `!inWater` — east of the rock is the
    beach), 210 lanterns over the sea to the west (45 % within 26–156 m,
    rising 0.9–2.2 m/s from the water, gone by 420 m, respawned). Lanterns at
    first were 1.1 m and a 1.5 px floor: five dim pixels; now 3.0 m, 5 px
    floor, a bright paper body.
  - a falling star (a two-point Line, every 5–14 s, faster from the top).
  - the wind at the top: looped brown noise through a wandering band-pass,
    gain 0.55 × top × gusts, on `sfxOut()`.
- **The sea goes glass** (`oceanUniforms.uCalm` = k): crests × 0.15, the
  steep facets × 0.3 (from forty metres up they were blots once the fog
  thinned), the water × 0.72, and at a grazing angle it holds the aurora's
  green to the west.
- **`isleTidyPlan`** runs on the model's pieces before the merge: drops the
  crate on the stair-head landing (−17.0, −1150.0; it stood 0.23 off the
  stone) and the one buried in the flight's side (−18.2, −1139.5), and sets
  every lamp post (a `props` piece over 3 m tall and under 0.45 across) with
  its foot and its glass down onto the floor raycast under it (0.24 m at the
  stair head, 0.59 on the terrace path, 0.09 by the house) — never up.

## 2026-10-13 (fifth pass) — the postern is the throne room's door, on the real wall

The owner: "fix the door to the drawbridge make it match the throne room exit
door please and its clipped through the wall fix it."

- **XIII's west tower face is 9.4° off the bridge** (horizontal raycasts at
  seven heights: x 18.36 at z −1151.2 → 19.09 at −1155.6). The postern, the
  chain eyes, the corbel and the tower braces were all square to the bridge,
  so the frame stood inside the stone on one side and off it on the other.
  `ISLE_WALL`, `isleWallX(z)`, `ISLE_WALL_N` (out of the face) and
  `ISLE_WALL_YAW` place them on the face; the deck now ends at x 18.15
  (`ISLE_BR.x1`), the postern's step.
- **`isleFitThroneDoor`**: the throne model's `Doors.001` triangles of its
  +x lattice door (centroids x 5.6–7.0, y 2.4–6.4, z −3.4 … −0.5 of the hall;
  the door itself x 6.10–6.51, y 2.68–6.05, z −2.99 … −0.96), baked through
  `matrixWorld`, moved to its back/foot/middle (6.51, 2.68, −1.975),
  rotated +90° about y (the hall's −x → the postern's +Z) and 4 cm into the
  stone, on the hall's own material. The bridge's stone surround
  (`BR.surround`) is hidden then; the lantern, its light and its glow sprite
  move out 0.2 and up 0.6 past the door's post.
- `loadIsle` now calls `loadThrone()` so the door is in before you can see it
  (and a checkpoint's black waits for it). TRAP: `isleWorld.userData` is
  REASSIGNED a few lines after the bridge is built — anything stored on it
  before that is lost; `BR` is in the object literal.
- Walked: the deck stops you at x 18.20, "Use Lift" in reach.

## 2026-10-13 (sixth pass) — mist and rays at the lighthouse

The owner: "make the lighting more misty and gorgeous with rays of light at
the lighthouse it should be incredible."

- **Sea mist: the keep's own layer** (`FOG_KEEP`/`FOG_KEEP2`,
  `bwMistDepth`/`bwMistCol` in the fog chunk) laid on the sea at the island:
  `FOG_KEEP.w = isleMagicK × ISLE_MIST.on`, the moon's direction, the sea's
  height, scale height `ISLE_MIST.h` 4.2 m, density `ISLE_MIST.d` 0.020
  (breathing ±25 %). The keep's branch now sets `FOG_KEEP2.z/w` back to its
  own 2.9/0.13 — the island writes them. The keep's lit-fog glow toward its
  moon was on at full whenever `w > 0`; it is × `min(w, 1)` now (the keep is
  1, unchanged), or it popped in on the first frame of the island's fade.
  First try (5.5 m, 0.032) with the rays at full blew the look up the stair
  toward the moon to white.
- **Haze back in the air**: the island's fog factor is
  1 − 0.30 k − 0.12 top (was 0.62 / 0.28 — the owner wanted it misty).
- **The screen's own shafts** (`beachRays` in the sharpen pass: the moon and
  the lantern): at the island the moon's × (1 + 1.3 k), radius + 0.06 H,
  threshold −0.02, silver; the lantern's × (1 + 0.8 k), radius + 0.04 H,
  threshold −0.08, warm. (2.4 / 0.22 H washed the frame.)
- **The beam**: `uI` × (1 + 1.25 k); the beam's shader takes `uT`/`uPow` and
  a slow drifting "dust" along it; a second cone, `beamPivot.userData.haze`
  (r 1.2 → 190, `uPow` 1.1, cool white, `uI` 0.055 k), so it stands in a sheet
  of lit air.
- **Lamp halos**: a 5.5 m glow sprite on every island lamp
  (`isleLampHalos`), 0.20 k.
- **Moonbeams** (`isleBeams`, 10): open cones r 7 → 15, 190 m, leaning 24–37°
  toward the moon, standing on the sea 70–450 m round the rock (mostly west
  and the moon's side); soft at their silhouettes (|N·V|^1.7), fading into
  the sky above and the mist below, dust in them, faded out within 45 m of
  you; each breathes in and out over 22–48 s and stands somewhere else.
  Strength 0.09–0.17: at 0.02–0.04 they did not show at all.
- `tools/isleshot2.js` → `__isle.sheetPost`: the sheet with `sharpenFrame()`
  run after each view — the rays are in that pass, a bare render has none.

## 2026-10-13 (seventh pass) — the Great Crab Call and what it calls

The owner: "make him drop this exact model … call it 'The Great Crab Call' …
blown on top of the lighthouse instead of touching the light … a giant
horseshoe crab (use our model) and have its shell slowly emerge from the water
… so big that its crazy and spectacular … cut to black and … 'Walk Again'".

- The horn: the museum's scan (1.07 M verts) → `gltfpack.py --decimate 12000
  --keep-uv --tex 1024 --drop-mr` → `tools/glbcompact.py` (NEW: the decimate
  leaves the merged vertex arrays whole — 125k verts for 24k used, 4.4 MB →
  1.1 MB). Laid along X, 0.34 m. `hornItem` (`onPull` → `blowCrabCall`).
  `hornState` 0/1/2 + `hornAt` on the save; `hornThroneTick` (from
  `updateThroneScene`) drops it 1.4 s after he dies off his ragdoll's hips
  with `playSample('ringDrop')`, or lays it quietly by the throne for a save
  that killed him. Dev mode now grants it and `pavKeyItem` (not the katana or
  the skull key).
- The lamp's interactable: "Blow the Great Crab Call" with it, else "Put your
  hand on the light" → a line, no ending.
- `startCrabCut` / `updateCrabCut` (in `animateFrame` and `__bw.step`, beside
  the throne's): `crabCut` is in `frozen()`, its FOV in the camera's chain,
  the held horn hidden after the horn shot. `update()` stops under a take, so
  the cut ticks `updateIsleMagic` itself (`isleMagicTicked`, so never twice a
  frame). Timeline `CRAB_T`: the horn (`sfxCrabHorn`, 3.4 s, your look easing
  out to sea) → black → the gallery shot (long lens) → the jetty, low → over
  the lantern → hard black at 28 s with `crabSoundStop` → `showEnd({ bare })`
  ("Walk Again" only; `#end.bare`).
- The giant: `hcrabSrcScene` (the limule as loaded) cloned, scaled to
  `CRAB_W` 720 m across, its crown at the group's origin, head toward the
  island, 1150 m west; risen from 30 m under to `CRAB_TOP` 150 m over the sea
  (smootherstep, 5 → 21.5 s). A foam ring (`crabFoam`) at the waterline's
  radius on the dome, 1400 spray points falling from where the shell stands
  out of the water. The fog is held at 0.00062 for the take (the island's
  would make a kilometre of grey). `sfxCrabRise`: 31/43.5/62 Hz groan and a
  brown roar opening up.
- The marauder's head in the rise take: `thrHeadToCamera` after the clip has
  posed him — the head's face axis measured once off the bind pose
  (`skel.pose()`, restored), the head turned by the smallest rotation onto
  the camera, the neck a third of it.
- The well man's key now lands to the octopus ring's sting too.

**THE ISLAND'S LIGHTS DO NOT POP ON (2026-10-13; the owner: "the lighthouse
lights should always be on not blinking as i get close").** Two things read as
blinking. (1) `lampReach` scores a lamp 0 once the camera is past its falloff,
so each lamp post's pool of light (9 m), the postern lantern, the tower door
lamp and the lantern's own `lampLight` (14 m) snapped on as you came within
reach. They carry `lpAlways = ISLE_LAMP_ALWAYS` (90) now (`lampLight` a literal
90: it is built at line ~4650, long before the constant). (2) The burner's
flash — `lampCore` swelling and the glow jumping whenever the beam faces you —
sweeps past you fast and near under the tower; it is scaled by
`1 - lhSteady` (`isleMagicK × 1.6`), and on the island the glow rests a little
brighter instead.

**THE CALL, THE SEA AND THE MUSIC (2026-10-13; the owner: "make the scene of
the great horsehoe crab look more real and have the sea on the horizon look
endless … make the splashes look more real … lighthouse music play only after
the horn is blown … horn … anywhere at the very top … better more majestic
lighting … breathtaking").**
- **The sea does not end**: `oceanFar`, a ring (1–4.7 km) that is a CHILD of the
  ocean tile with the SAME material — the wave is taken from local position +
  `uOffset`, so a child is the same water — 0.2 m under it; visible on/near the
  island and in the take. From the crane (360 m up) the true horizon is under the
  eye, so a wall (`oceanFar.userData.skirt`) stands at the ring's edge from the
  sea to the eye's height, shaded from the far sea's blue to the sky's horizon
  colour. **The frame's grade takes ~20 levels off the dark end**: the wall's
  colours sit that much over the colours they land on (measured off the frame:
  sea 12/30/68, sky 5/33/50); at the fog's own colour it read as a black band.
- **The shell**: roughness 0.24, its own map through a 0.22 cold lift (it was a
  0.55 blue glow over the whole of it), and a Fresnel rim of the aurora's colour
  (pow 5, 0.55). A pow-2.6 rim at 1.1 turned the whole low-angle view white.
- **The water off it**: `crabSprayPoints` (2600, alpha-blended clumps of drops,
  moonlit, per-drop size 4–20 m, fogged) and `crabMistSprites` (46 billows
  rising off the waterline and thinning); the foam ring alpha, not additive.
- **Light**: `crabCut.lightK` brings `moonLight` ×2 and `skyHemi` ×1.35 up over
  the rise, and `beachRays` adds 1.6× to the moon's shafts.
- **Music**: the tower-door cue (both the old tower's and the island's) is gone;
  `startLighthouseTrack()` runs when the horn has sounded (`CRAB_T.horn`).
- **The horn at the top**: `atLighthouseTop()` = `isleOnGallery` or feet over
  `ISLE_GALLERY − 1.4`; `hornItem.pullLabel` says "Blow the Great Crab Call"
  there ("Blow the horn" elsewhere) — the held prompt used to read "Pull the key
  out of his mouth" (an `onPull` default).

**THE STEPS' SEA-SIDE ENDS HAD NO STONE (2026-10-13).** The model maps the
jetty flight from its front, so its side faces (x −18.11) had one uv constant —
a single texel smeared over each. `isleStairSideUV` (on the merged, non-indexed
walkway) adds the run along the flight (z × 0.023, the risers' density) to the
dead coordinate for side triangles whose u or v span is under 0.003.

## 2026-10-14 — the stair's land side, the house's floor, two pockets, the shafts, the view

- **THE JETTY FLIGHT HAD NO LAND-SIDE FACE**: rays from inside the flight
  left through x −15.2 to rock 1.5–3.2 m off at every height, and at the foot
  the jetty runs on under the treads (the owner stuck there, and saw through
  the steps from the top). `isleStairWall(walkway)`: a stringer, one block per
  tread from 0.4 under the jetty to that tread's top, 0.18 thick, along the
  landing too; its stone a tile cut out of the walkway atlas (u 0.183–0.249,
  v 0.805–0.841, glTF maps are not flipped), mirrored. **A clone of an island
  material drops its compile hook (the lift) — copy `onBeforeCompile` and the
  cache key or it renders black.** In `isleBuildCells` the wall's cells
  (x1 … x1 + 0.2) are rock and so is any floor in x1 … x1 + 2.6 more than
  1.6 m under the tread over it. The wall index takes the wall (it is in
  `isleWorld` before the walls build).
- **THE HOUSE (`isle_house`) floor is single-sided and half holes** (a 0.4 m
  probe for board at 26.34 found it under barely half the footprint), and the
  rock falls two metres under its front. Its footprint: a ~9.4 m square turned
  −0.237 about (−6.9, −1166.95) (`ISLE_HOUSE`). `isleHouseFloor`: a plank slab
  (top 26.31, into `floorMeshes`) and a skirt of boards on all four sides from
  26.0 down to 21 (the wall index makes it solid). Planks at the pale posts'
  colour (0xc4ad92): darker read as a black hole under the house.
- **TRAP SCAN**: stand a body on every floor cell at 1.5 m and press forward
  four ways for 12 frames; < 0.25 m in all four is trapped. Found two:
  outside the ramp's handrail at x 2.0 (deck to x 3.2, posts, a 2 m drop) and
  a 0.8 m ledge on the house's east side 1 m over the ramp. `ISLE_NOWALK`
  boxes write them as rock (the first from x 1.95, or a 0.2 m sliver by the
  rail stays).
- **THE SHAFTS**: `uRayT` on the beach 0.34 + 0.30 · `isleMagicK` (was
  0.16 − 0.02 · im). The pass gathers every pixel over the threshold near the
  moon's screen place, and the moonlit ground was over it — "moonlight
  through the ground".
- **THE VIEW** (`buildVista`/`updateVista`, built the first time the camera
  is south of `VISTA_Z` −1050, shown only there): the island's air drowns
  anything past ~200 m (fog ~0.008 at the top, FogExp2), so the near is
  geometry and the far is light: a hamlet at x 14–44, z −1215 … −1300 (eight
  cottages, some of two storeys, lit windows with glow points, lamps, boats
  on the sand, a fire with its own pooled light, a jetty at z −1300 with two
  boats riding the swell and a green harbour light), dunes and 230 pines
  (x 38–72 behind it, and along XIII's plateau's south edge); past the fog, a
  town's lights down the shore, boats' lights at sea, a lighthouse at
  (28, 32, −2750) flashing every six seconds. Cottages carry colliders.

## The morning after the call (2026-10-14) — `startWakeCut`, `updateWakeCut`, `buildWakeSet`
The owner: after the Great Crab scene's cut to black, wake up on an empty beach in the day, on your back
under blue sky and clouds, everything blurred; lift your head, look round, and as the blur lifts find a
syringe and a pale horseshoe crab beside you; fade to black; the end. Never stand up.
- `updateCrabCut`'s black branch builds the set at `T.cut + 0.2` and calls `startWakeCut` at `T.card`
  (where `showEnd` was); the wake's end (`WAKE_T.card`, 26.6 s) calls `showEnd({ bare: true })`.
  `crabCut` stays set the whole time, so `frozen()` holds `update` and `blackGuard` exempts it.
- A SCENE OF ITS OWN (`wakeScene`, `wakeCam`), drawn in `animateFrame` in place of the world (before
  the inspect branch; no viewmodel, no blood-jar corner, no `sharpenFrame` — its moon shafts). Nothing
  of the night (lights, fogs, recentring tiles, ocean shader) can reach it.
- The set: sky dome (gradient, FBM cumulus drifting, sun at `WAKE_SUN`), sand plane (falls to the sea on
  −x, dunes, a cliff at x > 42 capped at 16 m — uncapped it was hundreds of metres and filled the sky
  shot), a shader sea (glitter, foam edge, rolling lines), driftwood, a weed line; the crab is
  `makeCrabRelic` through `bleedPale` at U 1, seated by its box 0.12 into the sand (on its legs it
  floated), and a blob shadow under it and the syringe (full sun, no shadows otherwise).
- You lie head at the origin, feet toward −z: pitch +88° (top of view past your head), then the head
  comes up (eye 0.15 → 0.44, `WAKE_EYE_TOP`), left 62° and down onto the crab, right 115° along the beach.
- Eyes: `blackoutEl` opens over 2.6 s with one blink; the blur is a CSS filter on the canvas (16 px,
  brightness up to 1.55) that clears exactly as the crab comes into view (`left0`→`left1`); cleared at the end.
- Sound: surf (looped brown noise through a lowpass, slow swell) and a ringing that fades in 9 s; the
  lighthouse track is faded out. HUD hidden by `body.wake-cine` (index.html).
- `tools/wakeshot.js`: `__wakeBoot()`, `__wakeSheet([t…])` draws the take with its blur and black.
- (same day) The black between the crab's last shot and the morning is 3.0 s (`CRAB_T.card` 31.0, was
  29.4 = 1.4 s) — the owner: "a little longer". Measured on the fake clock: black from 28.01, wake at 31.00.
- (same day) The morning's crab "should not be floating": set down by its box it stood on its legs and
  tail, the shell's rim 7 cm up on average with daylight under it. Now level (no tilt) and seated by the
  RIM — every vertex past 55% of its radius; that set's lower third 1 cm into the sand (measured after:
  rim 5/33/50/90 % at −0.05/−0.01/0.01/0.06 m), the legs under.

**THE HORN BLOWS FROM ANYWHERE ON THE TOP (2026-10-14).** In `primaryAction`,
after `canWearHeld`: `atLighthouseTop() && inventory.includes(hornItem) && !ended`
→ `startCrabCut()`, with no need to aim at the lamp. `updateHover` shows
"E Blow the Great Crab Call" in the same situation, unless the held item has an
`onPull`.

**A SAVE ON THE JETTY RESTORES ON THE JETTY (2026-10-14).** `isleRestoreAt` returned at once for feet under
2 m — the beach-height guard — and the jetty's deck is 0.41, so a checkpoint there stood you on the beach at
WADE_X. The jetty's own box (x -27..-21.5, z -1161.6..-1139.5, feet > 0.2) is let through; it is out at sea.
Henry stands at its sea end once he is out of the dungeon (pavilion.md, "Henry on the jetty").
A harness teleport onto the isle must go through it too: `isleReset()`, set the camera, `isleRestoreAt(x, y, z)`
— a bare camera move is undone by the walk (a stride in a tick) or, off the isle, clamped to WADE_X.

**THE CALL ANSWERED IS NOT A CUTSCENE (2026-10-14, "make me see the great horseshoe crab from on top of the lighthouse
when it emerges dont make it a cutscene … black for 5 seconds instead of 3").** `CRAB_T` is now horn 3.4, black 4.0
(the fog cleared, the rise's sound), rise0 5, rise1 21.5, cut 28, card 33. Until `cut` the game is yours:
`frozen()` holds only once `crabCut.t >= CRAB_T.cut`, the lens chain and the view-model's hide likewise, the start
no longer hides the crosshair or zeroes you, and the three shots (gallery long lens, the jetty, the crane) and the
horn's turn of the head are gone. The shake is `trauma` (0.42 at its height): the camera IS the player now, and the
old jitter of `camera.position` would have walked you. At `cut` the black, the crosshair off, the look re-read from
the camera; five seconds; `startWakeCut`. Measured: walked 1.2 m mid-rise; the shell seen from the gallery; black
28.4 → 32.9, the morning at 33.07.

## 2026-10-14 — stuck beside the house (`ISLE_BLOCK`)
The owner's readout: feet (−0.44, 24.28, −1165.16), on the ramp's left edge beside the house. The ledge on the house's
east side (x −1.0 … −0.15, ~1 m over the ramp) overhangs the ramp, and the grid has ramp under it; a body there was
inside the ledge's face at chest height and `keepWallPush` threw it west and back down the ramp (−0.04, +0.04 … −0.09,
+0.15 a frame) as fast as it walked up — seven of twelve headings went nowhere. `ISLE_BLOCK` (x −1.1 … −0.12, z −1167.7
… −1164.1, feet 23–26.2) is refused in the walk's `legal` and after the pushes, and a body already in it is put back out
at its east edge first. Measured: twelve headings all move (0.75–2.5 m in 0.67 s); walks up the ramp from x −0.3, 0.3
and 1.2 all climb 16 m to z −1179 with no backward frame.

## The gulls, the walls a blade meets, the light on the map (2026-10-14)

- **Gulls**: the diorama's sitting gulls are 372-vertex islands merged into `isle_props`. `isleBirdsExtract` (in the
  isle loader after `isleMoveLight`) welds vertices by position, flood-fills (union-find), lifts each 372 into its own
  `isle_gull` mesh and collapses those triangles in the merged mesh — 12 birds. `isleBirdStrike(P)` (first thing in
  `digImpactCore`, only `onIsle`) hides the one the aim line passes near and bursts 34–48 white feathers
  (`featherBurst`/`updateFeathers`, one 140-instance pool) with a gull cry. The feathers need emissive c4c4c8 × 0.62
  or at night they read grey. One sits on the jetty's post at (-25.98, 2.49, -1160.64), handy for a test.
- **Blade on any wall**: `nearestSolidHit` now walks the aim ray through each active site's `S.walls` grid
  (`siteBladeHit`, Möller–Trumbore) — keep, tavern, catacombs, throne room, dungeon, C13, and the island when on it
  or within 90 m. `siteSurface(materialName)` gives wood/metal/rock (glass → metal, soft → wood). Probed: the
  stuck-spot stair answers wood at 0.3–1.2 m, the island floor rock, the jetty wood.
- **On the map**: the tower at `ISLE_AXIS` (tapered, red bands, lantern, rays, the island's rock with water lines),
  no word on it.

## The shed, the crates, the roof: free to climb and to jump down (2026-10-15)

"i should freely be able to jump on the crates near the lighthouse shed and jump on top of the shed to hit the seagulls
then jump off the shed wherever i want … without getting stuck or falling off the island." Measured heights (top
storeys): deck 26.3, crates 26.9 / 27.1 / the stack 28.0 (−6, −1164), the shed's roof 29.0 (eave, z −1165) – 29.7,
the house behind it 30.6–32.2. Three rules changed in the island walk:
- **`nextTo`**: a floor up to `ISLE_LEAP` 4.0 under the last one is a fall you may take, if it is over 1.5 (never the
  sea's level; the island's outer rock is ~20 m over the sea, so its rim still holds). It was `ISLE_FALL` 1.1 —
  every roof and stack edge was a wall.
- **`steep`**: only UP a face (a drop is `nextTo`'s to judge).
- **Mantle** (`ISLE_MANTLE` 1.2): in the air, a flat top within 1.2 over your feet, with the walls asked from ITS
  height (0.35 / 1.0 / 1.6 over it), is climbed onto; `update`'s step-up eases the eye. The shed's wall runs to its
  eave, so a jump from the stack met stone at the knee and fell back.
Measured with real keys: deck → crate (27.11) → stack (27.99) → roof (29.61), along the roof, off the back to the
deck (26.34), off the side to the rock (25.88). 25 random walks with random jumps: lowest 21.7 (never off the
island). Stops left standing are real: the deck's 3.5 m stone edge from the rock below, a 6 m rock face over the
stair-head landing, the chasm to the sea at (−12, −1159). NB a scripted walk must jump from ON the stack — walking
toward the roof it steps off the 0.8 m stack first.

## The gulls can be shot, and a hit sounds like one (2026-10-15)

The owner: "make the seagulls that poof shootable as well and have a hit sound as well". `isleBirdStrike` was split:
`isleBirdOnRay(O, D, far, slack)` finds the nearest visible gull on a line, and `isleBirdPoof(B, n)` hides it, bursts the
feathers and plays the sounds. The blade asks with its old slack (0.18 + P·0.15, still only `onIsle`); `magTrace` asks
along every round with slack 0.06 out to `MAG_RANGE` whenever the island's birds exist and you are not in a room, and
returns kind `'gull'` — `magFire` poofs it (46 feathers), `sgFire` collects the gulls its pellets found into a Set and
poofs each once (52). `sfxBirdHit(c)`: the `fleshHit` sample through `playSampleAt` pitched to 1.42 (falls off to 90 m),
a 0.42 s bandpassed noise flurry chopped by a slowing flutter (wings), and a soft low knock up close — it replaced the
near-silent `sfxThud(0.02)`; `sfxGull` now gets the real distance. Measured: revolver from 14 m and 30 m (below, up at
the rock's birds) bursts them, a shot 1.2 m wide of one leaves it, a shotgun from 12 m bursts one; no console errors.
Harness: the sawn-off starts with empty barrels (`__bw.sgCh` is `[0,0]` — set both to 1), and with the skip-intro reload
a teleport out to the island got reset to the start on the next frames; place the camera and fire in the same call.

## The Seagull Slayer (2026-10-15)

"use this sound and make it an xbox achievement pop up when you kill all the seagulls at the lighthouse only the ones
on the actual island that you can reach. make it say Rare achievement unlocked 50 - Seagull Slayer". `isleBirdReach(B)`
is the nearest eye you can stand at to a bird: flat floors of `ISLE_SITE` within 3 m round it (non-steep, ≤ 4.5 m under
it) and the lantern gallery's ring. Measured: eleven of the twelve sit 0.4–1.6 m from an eye (the deck, the shed and its
chimney, the gallery and the lantern's cap, the flight, the jetty post); bird 7 sits on a rock in the sea at y 0.1,
46.6 m from any floor. `GULL_REACH` 3.0 decides; `gullTally()` (from `isleBirdPoof`, so blade, revolver and shotgun all
count) fires `showAchievement` 0.7 s after the last one. Saved: `flags.gullsDown` (bird indices — the extraction order
is the mesh's, the same every load; held in `isleBirdsDown` until the birds exist) and `flags.gullSlayer` (once a game).
No autosave on the kill: a save calls `calmChasers`. The toast is `#ach` in index.html (see ui.md), the chime
`assets/achievement-rare.m4a` (the owner's clip, 1.0–7.4 s cut, 82 KB) as sample `achievement`.
`__bw.isleBirds`, `isleBirdReach`, `isleBirdPoof`, `showAchievement`, `gullSlayer`.
**Two gulls taken out** (same day, the owner, of that contact sheet: "the seagulls from screenshot 0 and 7 can go
away"): `ISLE_NO_GULL` (world centres: the deck rail at the tower's foot -9.0, 31.9, -1180.3 and the sea rock -7.1, 0.1,
-1196.0) marks them `B.gone` and hidden at extraction — kept in `isleBirds` so saved indices do not shift; never drawn,
hit or counted. The Seagull Slayer is now ten birds (measured: fires on the tenth).
- The toast now comes on the blow that kills the last gull (was 0.7 s after); the badge pops at once and the pill opens at 0.3 s (was 0.03/0.42).

## Off the stair's side onto the jetty; the lagging toast; the horn's fade (2026-10-15)

- "i should be able to jump or walk off the stairs on to the jetty right here" (feet 2.76 at x −17.68, z −1138.65):
  `rampHold` lets go over a side where `isleJettyBox` (x −27.5…−13, z −1162…−1135.5) has a floor 0.45 m out lower than
  your feet by 0.25…`ISLE_LEAP`; `nextTo(st, x, z)` takes a drop under 1.5 m inside that box (the jetty's boards are
  the one sea-height floor that is a floor). Probed: west of the flight at z −1138.65 the deck is 0.63; east, nothing.
  Measured: off the west side from the third tread → on the deck at 0.64; east held at −15.52; west at z −1142.6
  (water below) held at −17.68; the flight still walks down (→ 0.76) and up (→ 15.64).
- "it lagged when the achievement showed up": the kill, tally and toast cost 1.6 ms of JS and 0.1 ms of layout; the
  toast animated its WIDTH (a repaint a frame, under a 24 px blurred shadow, over the canvas) and was `display: none`
  until then (built on the spot). Now the bar is a full-width pill SLID out from behind the badge inside a fixed
  clipped frame (transform), the badge scales, the text fades — compositor-only, `will-change` — and `#ach` is laid out
  from the start (`visibility: hidden`). Same look, rendered.
- "make the water fade to the new color after the horn is blown": `updateCrabCut` cut the fog to 0.00062 in one frame
  at `CRAB_T.black` (4 s). Eased in log density over 4.5 s from what it was (`C.fog0`): 0.0099 at 4.0 → 0.0006 at 8.5.

**`ISLE_LEAP` 6.5 (2026-10-16, "let me jump off the tall part of the shed")**: the house behind the shed is 30.6–32.2
over the deck's 26.3. Drops over 0.7 fall freely (the eye's hold is only for small steps).
**The gulls can be shot (2026-10-16).** They could in code, but the island's wall index holds the gulls' own faces
and `magTrace` measures a gull at its centre — so a round square into one met its breast as "solid" first. A solid
within the gull's radius + 0.25 no longer beats it, and the gull ray's slack is 0.14.
**Not found (2026-10-16): "in the screenshot let me walk freely down here."** Mapped the area (grid floor vs. drawn
surface): the hillside east of the cliff stair drops 12 m to the landing in one cell, the slope north of the landing
(x −9..−2, z ez(−1131..−1129)) carries on drawn where the grid stops, and a sea-level drawn cove sits at x 0..9, z
ez(−1139..−1135). Could not tell which spot the picture is: ask for the P overlay readout there. NB `__bw.step` with
`keys.KeyW` gave the same distances at every island spot, the open jetty included — the island walk was not being
driven by it; do not trust that harness there.

**NO GOING OVER THE RAILINGS (2026-10-18, the owner, stuck between a railing and the house: "I SHOULD NOT FALL OR JUMP
OVER FENCES AT THE LIGHTHOUSE ISLAND").** `ISLE_SITE.wallMin` 0.03 (`fortWallsStep` reads `S.wallMin ?? KEEP_WALL_MIN`):
a tube rail's faces are walls now; `hits` also asks at feet+0.45 and +1.0; a raised floor with no floor at its own height
on both sides across one axis (`narrow`: a rail top, a post cap) cannot be stepped, jumped or mantled onto. The
un-stick: `isleGood` (on the ground, not narrow, no wall within a body) and `isleStuck` — pushing for 1.5 s without
moving 0.35 m while squeezed against a face or on a narrow top puts you back on the last good spot. Not walked in the
pane (the owner was playing); re-run the 2026-10-14 flood test.

## 2026-10-18 (second round) — the island's own gulls again, heads alive

The owner: "go back to the old seaguls at the lighthouse those models arent working just make their heads move a little
bit". The skinned wreck gull that sat on each (`isleGullBuild`, `gullSrc`) is gone; the diorama's birds draw again.
`isleGullHead(B)` finds each bird's head in its own geometry — the vertices within 0.26–0.46 of the bird's length of
its highest point (the crown), weight 1 → 0 by that distance, none below the neck (crown lerped 0.42 toward the box
centre) — about 100 of the 372. `isleGullsTick` turns them about the neck by world yaw (±0.7) and tip (−0.1…+0.25),
weighted, so the neck bends rather than tears; a new look every 0.8–2.8 s, eased at 8/s, and the position buffer is
only written while it moves (within 60 m). World → the bird's local through its own inverse `matrixWorld` (the island's
statics are frozen: geometry is what moves). Stills: `sh tools/probe.sh isleGulls` (three looks of three birds).

## 2026-10-18 — the gap before the tower door

The owner: "i keep falling in the gap before the lighthouse door". Mapped (`sh tools/probe.sh isleDoorGap`: the walk's
floor in front of the door, rows out from the axis, columns across the door's line): pockets 0.9–1.05 m under the deck
across the whole doorway from r 2.0 to 2.8 — the grid's cells there held the flare's stone under the boards, not the
threshold drawn over it. Walked (`isleDoorWalk`, W held, five lines across the door, in and out): on the left of the
door you dropped 1.08 m and stuck at r 2.44 with the eye 0.74 over the deck. `isleFillThreshold()` (run once, right
after `isleBuildCells`) gives every cell of the doorway's sector (r 1.85–3.05, within `ISLE_DOOR_W` + 0.55 of the line)
whose highest floor within a step of the deck is more than 0.3 under it the deck's own floor (18 cells). After: no line
drops more than 6 cm, in or out; the outer lines stop on the jambs, as walls.

## 2026-10-18 — the gulls' beaks turn with their heads

The owner: "fix the beaks of the seagulls at the lighthouse since the heads move it looks weird now". `isleGullHead`
chose the head by distance from the crown (0.26–0.46 of the bird's length), and the beak's tip is the far end of the
head from the crown: measured (`sh tools/probe.sh gullBeak`, vertices along the bird's front from the neck), the four
front-most vertices of every bird had no weight, so the beak stretched and sheared as the head turned. Now the head is
chosen by HEIGHT over the neck — weight 1 from 0.055 of the length under the neck up, fading to 0 at 0.12 under it (the
throat into the shoulders), and only within 0.6 of the length of the crown across the ground — so the whole beak is
rigid with the head (all front vertices weight 1, nothing under the throat taken).

## 2026-10-19 — two sea-level pockets in the jetty's box; the boards' ragged rim

The owner's screenshot, deep in the sea mist with the jetty's lamp at the edge of it: "i fell and got stuck like this
at the lighthouse". (First guess, under the drawbridge's land end, was wrong: `isleUnderBr` mapped that pocket, 1.1–3
m under the deck, and every floor of it walks back out. **The mist was the clue** — `ISLE_MIST` only lies within 4.2 m
of the sea.)

- **`nextTo` took ANY floor in `isleJettyBox`** (x −27.5…−13), not just the boards: the rock at the sea's own level
  beside the stair's foot (x −18…−16.5, z −1153…−1154) and under the cliff (x −14.5…−14, z −1155.5…−1157).
  `sh tools/probe.sh isleJettyTraps` stands a body on every low floor in the box and walks it out eight ways with
  jumps: ten traps, best height reached 0.23 (the boards are 0.41). The ISLE_FALL clause chained small drops down to
  them too. Now under 1.5 m the walk takes only `isleBoards` (the walkway x −27.2…−21.3, z −1161.8…−1139, and the
  landing x −27.2…−12.5, z −1140.2…−1135) and nothing under 0.2 there. A body already down there (an older session)
  is put back on `isleGood`, which never records a low spot off the boards. `isleJettyFix`: 808 walks with jumps from
  every floor within 7 m of the old traps, none ended low; the rescue lands on the boards.
- **THE BOARDS' RIM IS RAGGED**: a fringe a cell wide at 0.2–0.37 (x −22.2…−22.0 on the walkway's east side) that
  ends in corners. A body sliding up the edge ran into one (x −22.004, z −1151.404 — the cell's very corner) with
  nothing ahead or beside it, and every slide was a part-stride too short to get round; the wide slides (±0.7…1.4)
  then ran it straight back along the rim into the corner, so it dithered there pushing W. Cutting the fringe out by
  height just made new corners. Now the slide is: ±0.35, then the NOTCH SIDESTEP (square to the way you go, or up to
  0.6 rad back from square — in a cell's corner the square step still drifts forward off it — by 60 % of the stride,
  taken only when a sidestep of up to 0.9 m, all of it ground, opens ground 0.25 on the way you were going, that
  stride asked FROM the sidestep or its wall ray runs through what is being rounded, and clear of `keepWallNear`),
  then the wide slides. A search that found nothing is not repeated from the same spot and heading (`isleSlipNo`):
  measured, pushing into the jetty's side costs the same 1.3–1.4 ms a frame as walking the boards.
- Not fixed, and older: the walkway's rim POSTS (x −22.6…−22.3 at z −1144.5, −1148, −1152, −1156, −1160.5) stand
  0.2 inside the edge, too tight to pass outboard; a body hugging the rim walks into one and stops — the step into it
  is legal and `keepWallPush` shoves it back, so the sidestep never runs. You steer round it.
- Probes: `isleJettyTraps`, `isleJettyFix`, `isleJettyRescue`, `isleJettyWays` (flight ↔ landing ↔ walkway ↔ sea end,
  off the flight's west side), `isleEdgeWhy` / `islePostWhy` (the walk's own tests each way, through
  `window.__isleDbg = {}`), `isleEdgeCost`. `__bw.isleSetLast(x, z, f)` stands the walk on a floor (without it a body
  set down is snapped back to its last spot); `isleLast()`. `PB_WAIT=900 sh tools/probe.sh …` for a scan past 300 s.

## 2026-10-19 (later) — the shelf under the landing

The owner's screenshot again (its own readout: feet 9.85 at x −19.53, z −1148.40): off the landing's west side, the
flight's head ("the first part of the lighthouse dock where the 2 seagulls sit"), onto a shelf of the cliff 4-6 m
down. `isleBoxTraps` (every floor over 1.5 in `isleJettyBox` that is not the flight, the landing or the boards, walked
out eight ways with jumps; then every edge of the landing and the flight walked off eight ways): 15 traps, x
−19.5…−18, z −1148.5…−1150, 9.9-11.6, and the landing's west edge dropped you straight into them. The 1.5 m floor rule
let them by. Now in the jetty's box a fall of more than `ISLE_FALL` lands only on the flight (`isleRampAt`) or the
boards. After: nothing walked off the landing ends under 14 (the rock path round it, none of it a trap); the jetty's
ways walk as before.

## 2026-11-13 — a handrail down the flight to Henry's jetty
"add a handrail down the steps to henry at the lighthouse people keep missing those steps make the textures real wood".
`isleStairRail(walkway material)`, added beside the drawbridge: on the flight's open WEST edge (the rock is its east;
`ISLE_RAIL_X` −17.94, the model's sea-side face is at −18.11, the walk keeps you to −17.68): posts on the foot tread, every
other tread and the landing's nose (newels 0.11, the rest 0.085), a top rail 0.92 m over the pitch and a middle one
0.47 under it. The wood is the walkway's own (the stair and the jetty are one material, `walkway`, a 2048 atlas with a
normal map): its plank panel (the atlas's top-left, x 0.08–0.54, y 0.10–0.55 of the image) cut into a 512 tile of its own,
colour and normal, repeating, the grain laid along each member (`member`: v down its length). **The clone must carry the
island's compile hook** (`onBeforeCompile`, `customProgramCacheKey`) — without it the rail came out black, the stringer
wall's lesson again. One draw, `bwGhost`, no raycast. Probes `isleStairShots` (stills from the jetty, the landing, the
foot, the sea side, close), `isleStairMat` (what the treads are made of, and the atlas dumped with a grid).

## 2026-11-22 — the marionette to the jetty; "Bring lil crusty to the lighthouse."
- "the marionette got stuck going to the lighthouse peir": on the island `marPlace` said 'beach' — he walked straight at you (not
  your trail), on the BEACH's sand height, and the beach's clamp held him at the waterline (the jetty is past it, "at sea").
  `marPlace` is 'isle' there now: he walks your trail on `isleFloorAt`; a step onto no floor or over a 1 m ledge takes the trail's
  own height or is not taken. `tools/marisle.js`: bridge → terrace → stair head → down → jetty → along it, 1.4 m behind at every leg.
- The achievement (`crustyLight`, `marCrustyCheck`): him with you, alive and shown, on the island past `ISLE_BR.x0` (the
  drawbridge's land end) — "50 - Bring lil crusty to the lighthouse."; on the save, in `RARE_ACHIEVEMENTS`. (Harness trap: a
  getter put on `__bw` through `Object.assign` is read ONCE — use a function.)

## 2026-11-23 — the marionette's goodbye at the top
The owner's script: at the top with him — he is in sight on the gallery looking over the water, turns his head: "Wow, I never
thought I’d see the tall light. Thank you." → "Sure" / "Let’s keep going" → "Sorry, but I can’t leave. The beach is and always
will be home, plus I want to start surfing classes." → "K" ("K? I’ll just get going.") / "That’s amazing bud" ("Thank you") →
he leaves down the lighthouse; the achievement then; the crow call only after.
- `MAR_LH` (by the marionette's code): `marCrustyCheck` no longer gives the achievement on the drawbridge — it starts the scene
  (`marLhBegin`) the first frame `atLighthouseTop()` with him `'with'`. The ladder is a cut, so he is PUT there: on the ring at
  `MAR_LH_R` 2.3, `MAR_LH_OFF` 0.62 rad round from you on the side your look leans, facing straight out; your look turned to
  within 0.32 rad of him and tipped to −0.2 so all of him is at the rail (measured 32° off your look, 1.7 m).
- `marLhStep`: 'look' (1.1 s out over the water, then his head round onto you, `marLook`), 'talk' at 1.75 s (`startDialog('lh',
  MAR_LH_NPC)`), 'leave' on the talk's close however it closes (`onLeave` → `marLhBye`: `MAR.lhDone`, the achievement): round
  the gallery away from you to behind the lantern (> 2.5 rad round from you, ~3 s) → `marLhGone` → `marRestore('swing')`, home.
- **THE GALLERY IS NO FLOOR OF THE ISLAND'S WALK**: `marPost` put him back on `MAR.legal` every frame — he "walked" in place. The
  scene keeps `MAR.legal` with him.
- **THE HORN WAITS**: `crowCallFromTop` returns while `marLhHold()` (him `'with'`, on the isle, not dead, scene not done — even
  while he is still being made after a load). Covers all three ways it is blown up top.
- Saved: `marLh` (`MAR.lhDone`) beside `crustyLight`. `tools/marlh.js` (&ans=k|amazing, &shots=1): the placing, each line and
  answer, the horn refused before and during, the achievement, the walk off, home, the horn after.

## 2026-11-28 — the island lit (`isleLookApply`, `ISLE_LOOK`)
The owner, with a still of the tower's door: "this whole lighthouse area needs to be updated it is so primitive and looks so
dark compared to the rest of the game."
- Measured (`isleLook`, probes.js: six stills, each frame's mean luma 0-255). Before: door 26, deck 17, arrival 29, inside the
  tower 3.7, gallery 29. The scene's six pooled point lights were spent on the posts' lamps (`lpAlways`); the stair's lamps
  got none, and nothing reached the walls between.
- Every standard material under `isleWorld` (40 of them, the trader's too) gets an `onBeforeCompile` chained onto any it had,
  cache key `|isleLook`:
  - LAMPS IN THE SHADER, not the pool. The island's 13 bulbs, each added once within 0.6 m:
    - the posts' heads: 1.6, R 11, warm;
    - the stair's point lights inside: 1.2, R 7.5, NEAR WHITE (0.96, 0.92, 0.88), because warm on the red stair in the brick
      goes all one red;
    - the lift's lantern: 1.2, R 8;
    - the lantern at the top: 1.5, R 14. At 2.6 / R 18 the gallery's grating went flat white.
    Each falls off as (1 − d/R)² / (1 + 0.18 d²), with WRAPPED diffuse (0.72 ndl + 0.28) so a wall beside a lamp is lit
    round its corner. View space throughout: `viewMatrix * lamp` against `-vViewPosition`. `isleLookTick` (from `updateIsle`)
    sends the nearest 12 each frame, with a small flicker.
  - THE NIGHT'S FILL: `indirectDiffuse += albedo × mix(ground (0.07, 0.075, 0.09), sky (0.30, 0.44, 0.48), n.y) × 0.55`
    while within 320 m of the axis and not in a room.
  - WEATHER: albedo × mix(1.08, 0.80) by a warped two-scale noise in world space. World position is
    `cameraPosition + (vec4(−vViewPosition, 0) * viewMatrix).xyz`, the transpose rotation (three's
    `inverseTransformDirection` normalises).
- After: door 60, deck 32, arrival 44, inside 22, gallery 38. The tower shows its white and blue bands and the house its red;
  the door and deck are lit warm; the stair's brick is visible. 6.3 ms a frame at the door (p95 13), headless 1600×1000.

## 2026-11-29 — the owner's seagull on every perch, and a real burst of feathers
The owner: "use this one and have them poof in a bunch of feathers when you kill them" ("Seagull" by Bwinji Shamutete,
CC-BY-4.0, a standing gull with its wings folded, 6,484 vertices, no rig).
- `tools/seagull_pack.py` → `assets/seagull.glb` (666 KB): the mesh as it came, colour 1024 px and normal map 512 px
  JPEGs, the metallic-roughness/occlusion PNG dropped (metalness 0, roughness 0.85). Credited in README.
- `isleGullSwap`, asked from `isleBirdsExtract`. For each of the 12 diorama birds: its feet (box floor), height and facing
  (middle → crown; a standing gull's head is its highest point) are measured where it sits. The scanned gull, measured the
  same way in its own frame (node matrices taken in), is stood there as tall × 1.08, turned to match ± 0.17 rad.
  - `B.m` BECOMES the new mesh. Everything that asks a bird asks it: hits, the hook's tight test, the head turn
    (`isleGullHead` found 1,630 head vertices of 6,484), the Seagull Slayer, a save's fallen ones. `B.c` and `B.r` are
    measured again; the old mesh is hidden as `B.old`.
  - PARENTED UNDER THE OLD BIRD'S PARENT (`isle_props`), with its matrix set by hand (the island's statics are frozen). Under
    `isleWorld` directly, the fog cull shows and hides each child by distance, and a gull's `visible` IS whether it is
    alive: a killed one would come back.
  - `isleLookApply` takes its material, so the island's lamps and night light it.
- THE BURST (`isleBirdPoof`): two `featherBurst`s out of the body's volume (`spread` = 0.7 and 0.9 × `B.r`) rather than a
  point. Big ones (n), then a cloud of down (0.8 n at 0.55 size, 0.6 speed). n is 90-120 by the blade, 90-100 by rounds, 100
  by the shotgun (was 30-52). `FEATHER_N` is 480 (was 140). Each feather is a vane cut out of its quad by an alpha-tested
  canvas map: widest a third along, tapering, barbs ragged at the edge, a darker quill and a grey tip. The plain white
  quads read as torn paper.
- Probe `isleGulls`: three looks of three birds, then one killed, five moments of its burst. `&poofOnly=1` for the burst
  alone. The island at the door: 6.8 ms a frame (was 6.3), headless 1600×1000.

## 2026-11-29 — a walk round it, and relief on its surfaces
The owner: "walk around the lighthouse area and see for yourself what needs to be worked on and updated". `isleWalk`
(probes.js) is a still at each stop: the drawbridge arrival, the terrace and its view back, the stair's head and foot, the
jetty and out to sea, the deck's seaward side, the house's side. `&only=a,b` picks some.
- What it showed: THE ROCK was the most primitive thing in nearly every view, one smooth pale lump with its 2048 map
  stretched thin (it read as ice under the night's fill). The stair down to the jetty and the jetty deck were flat grey
  slabs. Paths and ground were smeared.
- `isleLookApply` now gives each material a relief profile by name:
  - `Island`: strength 1.0, scale 0.75 /m, lichen;
  - walkway/stair/rail/doors/lambert: 0.5, 2.4 /m;
  - leaves: none;
  - the rest: 0.22, 3.2 /m.
  `isleRelief` is ridged noise (1 − |2n − 1|) plus a finer octave, in world space. It darkens the cracks (× 0.62-1.04) and
  BUMPS THE NORMAL by its own screen-space slope (a surface gradient from `dFdx`/`dFdy`, no tangents). On the rock it also
  lays strata bands (sin of height, wandered by noise), lichen in the hollows (× (0.78, 0.86, 0.62) at 0.6) and darkens the
  stone overall (× (0.86, 0.85, 0.82)). The cache key carries the profile.
- Still to do, as seen on the walk: the stair's treads are blocks of one plain material (they want real steps, edges and
  wear); the jetty's deck is one slab (it wants planks); the terrace grass is a smeared map; the castle walls seen from the
  terrace are untouched by any of this.

## 2026-11-29 (later) — gulls seated by their feet and alive; surf round the rock; moon shadows; lamps behind walls
The owner: "some are floating not even on a structure … they look lifeless … walk the lighthouse land and look for gaps …
make the whole area a beautiful and cinematic moment", then "real cinematic lighting … make sure all shadows make sense".
- FLOATING GULLS, MEASURED BY THEIR TOES (`isleGullSeat`: the lowest 2 % of each bird's vertices, a ray down from each). Box
  middle onto box middle (the first swap) left the toes BESIDE every thin perch: the flag pole's top (130 of 130 toes over
  nothing), the gallery's lip (130/130), the jetty post (1.5 m of air), and sunk 5-15 cm into the roofs. Now `isleToes` (the
  scan's toes' middle) goes onto the old bird's toes, a ray down from there (and ±3 cm) stands them on the perch's top within
  30 cm, and the birds are capped at 0.82 m tall (the jetty post's and the sea rock's old birds were 1.22 m giants).
  After: every bird on its perch, none sunk; the pole's and the finial's toes partly over air because the perch is thinner
  than a foot (fine to the eye).
- THE CASTLE CULL BROUGHT OLD BIRDS BACK: `cullCastleUnseen` keys meshes by name|verts|middle and shows them again on the way
  out. The old `isle_gull` meshes matched; a swap made while hidden in there took the bird for dead. The old mesh is renamed
  `isle_gull_old` and taken off `castleHid`.
- ALIVE: the head turns in the VERTEX SHADER (`aHeadW` on the one shared geometry, `uHeadQ` per bird's own material clone,
  pivot at the neck, normals turned too; was 1,600 vertices a bird moved on the CPU, normals left behind). `isleGullLifeTick`
  moves the whole bird by its matrix about its toes: breathing, a shuffle round on two hops every 6-20 s (±0.55 rad from its
  own facing), a feather shake every 10-32 s, and every 14-40 s one within 40 m throws its head back (tip −0.75, beak up) and
  calls (`sfxGull`). Probe `isleGulls` forces looks l/c/r/up.
- THE WALK (`isleTour`: farthest-point stops over every floor cell — mostly cliff faces nobody stands on, not useful;
  `isleRoute`: the player's route — bridge, terrace, path, flight, jetty, a ring of the deck, the house, inside, the gallery;
  `&cams=name:x,y,z,lx,ly,lz;…` for any eye). `isleFloaters`: every welded piece of every island mesh rayed down from its
  lowest points, and a 0.1 m height map from above searched for pits in flat floors. Found: leaves/bark over the cliff edge
  and the bridge's chains (fine), life rings hung on the rail (fine), the house's corner posts and a walkway stilt "floating"
  — inside the rock, not hanging (rays start inside it). Holes: only the drawbridge's plank gaps and 1-3 px seams. The jetty's
  pilings (`lambert2`, no map, 0x3a332c) read as black boxes → 0x6e5c49.
- SURF ROUND THE ROCK (`isleSurf`): the island's rock cut at OCEAN_Y + 0.12 (every crossing edge, world), a spot every 1.7 m,
  0.45 m in toward the middle, r 1.05, into `addSurfSpots` (34 spots), and the pilings as piles (10). `buildRockSurf`'s beach
  box (x −30..12) lets `isle: true` spots through. Spray bursts against the rock as a big wave strikes near you.
- MOON SHADOWS (the game's first shadow map in the main scene): `renderer.shadowMap.enabled` from boot (a later switch
  recompiles every program), PCF, `autoUpdate` off; `moonLight.castShadow` 2048². `isleShadowFit` fits the ortho frustum round
  the island's box IN THE LIGHT'S VIEW without moving the target (other rooms set `moonLight.position` assuming a target at
  the origin): off-centre left/right/top/bottom, near plane behind the light (negative, fine for ortho). `isleShadowTick` asks
  for the map every frame within 220 m. Only island meshes cast/receive (`isleShadowSetup`; not transparent/additive/fog-less).
  Cost: door 6.6 ms median before and after (headless 1600×1000); no new programs; `glcheck=1` clean.
  The moon is 7° up and the player walks TOWARD it, so its direct light falls on faces turned away from you: the shadows are
  right but quiet. In `isleLookApply`: the moon as key (+1.15 × its light on faces turned to it, shadowed), a RIM on edges
  against the moon when you face it (silver silhouettes — the part that reads), indirect ×0.9 and the night fill ×0.85 in
  shadow. Probe hooks: `window.__bwNoIsleSh`, `window.__bwIsleKeyK`.
- LAMPS BEHIND WALLS: the in-shader lamps were wrapped 28 % onto faces turned away (light through walls). Now 20 % wrap that
  dies behind, and `isleInTower` (the tower's radius by height, `ISLE_TOWER_R` − 0.12) keeps the inside's lamps inside and
  the outside's out. Interior lamps 1.2 → 2.4 and the fill 0.55 → 0.62 put the light back: door 62, deck 31, arrive 40,
  inside 21.5, gallery 37 (was 60/32/44/22/38).
- LAMP SHADOWS (same day, later): each island lamp's shadow baked once into a 256² RGBA cube (`isleLShBuild` / `isleLShBake`,
  one lamp a frame within 220 m; the island's meshes copied by matrix into a scene of their own, no gulls, no door leaf;
  geometry within 0.45 m of the lamp discarded so its own glass does not black it out). The four nearest lamps sample theirs in
  `isleLookApply` (`isleLampSh`, 4 taps; `isleUnpack` because three's `unpackRGBAToDepth` is declared after `<common>`). The
  island's pooled point lights drop to 0.35 while baked lamps are on (unshadowed, through walls); lamp heads 1.6 → 2.3.
  Cost: none measurable (door 6.4-6.5 ms with, 6.5-6.7 without, two runs each). Stills with/without are artifact-free but the
  difference is subtle at these views. `window.__bwNoIsleLSh` turns them off for a probe; `__bw.isleLookS()` lists the lamps.
- BUG FOUND: the lantern's in-shader lamp sat at y 13.6 (the old tower group's origin, inside the rock under the deck), not
  41.8. Now taken from `lampCore`. And the interior-lamp boost is only for lamps inside the tower (`ISLE_TOWER_R`).

## 2026-11-29 (night) — the island's surfaces, trails, the house to scale, the climb, the top gull
The owner, with screenshots: the rock "plastic and fake", "not as steep and … a path to each spot (lighthouse and dock)",
"geometry and collision … structures connect … use the wood textures i gave you", the red building more to scale, the
stairs up the tower "more detailed … lighting … triumphant … a railing on the end", the top gull off-centre.
- `isle_Island` is 1,284 triangles with a 512 px map over ~60 m. `isleLookApply` now lays REAL SURFACES by world position,
  triplanar (`R.k`): rock = the headland's basalt (`hlRockMaps`, procedural cells and lichen) at 0.30 and 0.083 /m, its
  cracks into `isleRelief` (the bump); wood (walkway/stair/rail/doors/lambert) = the owner's boards (`assets/dock-board.jpg`)
  on what faces up and the wreck's timber (`wreck-wood.jpg`) on the rest; house = the shed's ox-red boards (`dock-wall.jpg`)
  only where the house's own colour is red (`r - max(g,b)`): the white trim stays. `isleLookMaps` loads them once.
- THE WAYS (probe `isleMap`: the walk's floors from above, red where a stride steps > 0.35 m; `isleGrid &box=`): the
  lighthouse is reached by the timber ramp up the house's east side (x 0–1.9, z −1262…−1270, ~22°), the dock by the flight
  down the west face — but from the terrace both were open rock, and west of the ramp the rock climbs to the house at ~36°.
  `isleTrails`: two trails of split-log treads (0.62 m apart, a stake each side every third) laid on the ground by rays, in
  the walkway's material, in the walk's floors: terrace → ramp foot, terrace → flight head.
- THE HOUSE TO SCALE (`isleSquashHouse`, `ISLE_HOUSE_K` 0.82): height only, above the deck's floor, inside its footprint —
  the house mesh and the merged props there (the roof's old birds). Footprint, floor, stilts and deck unmoved. Before the
  walk's plan and before the gulls are measured: the roof gulls re-seat on the lower roof (toes on, 0 sunk).
- THE TOP GULL: on the finial its toes go on the finial's tip — the highest vertex of the LIGHTHOUSE meshes within 0.9 m
  (not the merged props: the old birds' collapsed triangles keep their vertices there, and the first try stood it 0.4 m up
  on them; and not filtered by mesh origin: every island mesh has its origin at the island's middle).
- THE CLIMB (`isleBuildInterior`): the rail runs on round the landing for two treads' sweep past the last, balusters, a
  capped newel (and one at the foot); a stringer under the treads' edge and a nosing on each tread; six lamps (`LAMPS`),
  cool white at the door to pale gold under the lantern, each stronger (`isleK` 1.8→3.4, `isleC` to the in-shader lamps);
  a shaft of warm light down from the hatch (an open cone, additive, edge-weighted) with 90 motes turning in it.
- Wreck: `wreckStuck`'s one trap (hold 3.7, −3.3) was `chair_2` across the mouth of the corner between the mess table and
  the quarters' partition; moved to the table's end (3.62, −3.05): 0 traps.
- THE OWNER'S PHOTOGRAPH TEXTURES ARE DARK: `dock-board.jpg` 0.033, `wreck-wood.jpg` 0.036, `dock-wall.jpg` 0.044 mean linear
  luminance (the pier lights them with an emissive night tint). Laid on the island at ×2 they dimmed it: wood ×5, house
  boards ×4, the basalt `rk / 0.105`. The stair's iron is the wreck's rusted steel (`wreck-steel.jpg` + normal) under its red
  (0xe0584a / 0x9a3a30), the stair lamps `isleK` 2.3→4.2. After: door 62, inside 20.6, gallery 37 (as before); deck 27 and
  arrive 36 stay ~10 % under the earlier 31/40 (the lower house shows less lit wall; the rock change did not move them).
  Island 4.0 ms a frame at the door, desert 2.8 ms at the landing/crest/ring (headless 1600×1000).
- `trailWalk` (tools/probes.js): both trails walked by the real keys, up and back: every waypoint reached, 0 stalls, the
  biggest drop in a frame 0.07 m.

## 2026-11-30 — a real flight to the jetty, the jetty planked, turf on the terrace, spray kept out, the night lifted
The owner: "do all of the next suggestions".
- THE FLIGHT climbs 14.9 m in 10.9 m (~54°, a ship's stair) and the walk takes it as the ramp `ISLE_RAMPS[0]`. `isleJettyFlight`:
  the model's sixteen 1 m blocks are collapsed out of `isle_walkway` (156 triangles, middles over the footprint above 0.95 m),
  and a timber flight built ON THE WALK'S LINE (`isleRampY`): 68 board treads (~0.22 m rise, a nosing over the next), open
  risers, two stringers. The walk is untouched (the ramp's footprint overrides the cells).
- THE JETTY: 107 boards across it, each row from deck edge to deck edge found by rays into the walkway/pilings (hits over 1 m
  are posts, not deck), laid 1.7 cm proud. Visual only.
- TURF: in the rock's profile, where it lies flat (`nG.y` 0.78→0.93), the headland's turf (`hlGrassMaps`) from above in
  noise patches, ×2.6.
- SPRAY: `WFX_DRY` 4 → 12 boxes; `isleDryBoxes` fills 3-6: the house's box, the tower's base, the flight's footprint, and
  under the jetty's boards (the piles' spray coming up through them).
- NIGHT: the island's fill 0.62 → 0.74. Door 66, deck 29, arrive 41, inside 21.7, gallery 37.6.
- `trailWalk` now walks the flight too (landing → jetty → its sea end and back): all waypoints, 0 stalls, ≤ 0.08 m a frame.

## 2026-11-30 (night) — paths, the flight, the tower's windows, the wall by the door, the lantern

The owner's batch ("good start on the stair but … weird geometry and gaps … make it so you cant see through it", "path steps go
through the ground all the way to the dock", "create a dirt path texture … to each place on the island", "move the tree out of
the paths way", "flattened … so it connects better with the bridge", "windows on the outside of the lighthouse but … inside they
are not there", "walked through a wall of the lighthouse", "the ai light above the door … use the lantern model that was on the
rowboat", then "put metal bars to block the player from trying to get out").
- **The timber trail steps are gone** (`isleTrails` is no longer called): they were boxes laid on rays and read as steps through
  the ground. **Dirt paths in the rock's shader** instead (`ISLE_PATHS`, segments `[x0, z0, x1, z1]`, `isleSegD` in
  `isleLookApply`'s rock branch, after the turf): packed earth, paler down the worn middle, a ragged noisy edge, grit and small
  stones by noise threshold (never circles), only where `nG.y > 0.5`. The first colour (linear 0.20) read as a dark smear under
  the night; 0.36 reads as a trodden way.
- **The jetty flight** (`isleJettyFlight`): treads to the full width, a closed riser under every nosing, a 0.95 m skirt board down
  each side over the stringers, and the model's patchy stone `isle_stairWall` hidden (its walk cells stay — it is still solid).
- **The tower's windows** (`ISLE_WINS`, `ISLE_WIN_A0` 4.074, `ISLE_WIN_W` 0.322 rad, measured by rays from outside in — probes
  `isleWin`/`isleWin2`: sills/heads 3.70–5.56, 7.12–8.75, 10.60–12.16 over the deck; the model's shaft is ONE skin, no inner face).
  The bore lathe is cut through cleanly: its profile carries a point at every sill and head, and its segment count is chosen so
  seven segments span a window exactly from `ISLE_WIN_A0` (`nSeg = round(2π / (W/7))`), the quads inside dropped. A stone reveal
  (sill, head, radial jambs; 0x8a8984 read chalk-white under the stair lamps, 0x4e4a46 sits with the brick) and four iron bars
  with a rail top and bottom in each. The inside walk is a radius clamp, so the bars are the visible reason you cannot climb out.
- **The wall beside the door** (`isleFillThreshold`): the doorstep fill (the 2026-10-18 fix for falling at the door) gave the
  deck's floor to a strip 2.2 m across from r 1.85 to 3.05 — through the masonry either side of a 1.1 m door. Inside the wall's
  outer face it is the door's own width now. `towerPush` walks at the axis from 72 bearings with the door shut and open: 0 through
  the wall (the one that gets in with the door open crosses r 2.4 at 0.30 m off the door's middle — it slid into the doorway).
- The gallery's walk (r 1.37–2.28) clears the lantern's glass (~0.8) and its low curb ring at 1.75 (probe `galSkin`).
- **The rowboat's lantern hangs over the tower door** (`isleBuildDoor`, from `assets/rowboat.glb`'s `lantern`/`glass`;
  `ROWBOAT_LANT_OFF` takes it off her: meshes hidden, her lamp's light 0, halo off, `uLampP[3]` sent away, the bob guarded). The
  keep's boat is a `clone()` of her and keeps the hidden meshes hidden.
- `isleFlattenBridgeEnd` lets the rock round the drawbridge's island end down to its deck; `isleMoveTree` moves the tree off the
  way up 2.7 m east and onto the ground; `isleJoinPieces` (a crib and a step) puts the ramp's foot on the grass.
- The red house is back at its own height (`ISLE_HOUSE_K` 1.0: "upscale the red house to better fit the player scale").

## 2026-11-30 (late) — the paths' ends, their earth, the lantern on the wall, the invisible walls, the flight's sides, the sea at the jetty, the rail at the top

The owner, with screenshots: "make sure the paths actually connect to the different areas … make the dirt path texture better and
more detailed … the lantern on the lighthouse door just floating above the door … random invisible walls on the lighthouse island
that stop the player from moving around freely … the stairs have these gaps in the side where you can see through the mesh …
make sure the waves dont go through or over the dock at the lighthouse … make the dock geometry make more sense … a railing or
something up here at the top of the lighthouse so the player doesnt walk off the top of the stairs".
- **Measure the layout from above** (probes `isleAtlas` — a telephoto straight down through the game's own camera, since the probe
  page's `shot` always draws through it; run with `&fw=900&fh=1100` — and `isleWood`, ASCII height maps of the walked timber and the
  rock). The dock's boardwalk is LEVEL at 15.6 from the flight's head east to x −7, flush with the rock there; the lighthouse ramp's
  foot is z −1263.6 (its step at −1262.4); the red house stands on a platform level with the tower's deck (reached from there).
  `ISLE_PATHS` now: drawbridge → junction (3.4, −1254.1) → the ramp's step; junction → the boardwalk's east end (−6.95, −1249.55).
- **The earth** is a texture (`isleDirtTex`, 256² for 2 m, every noise on a lattice dividing the tile so it wraps): trodden earth,
  damp hollows, grit, stones lit and shadowed by their own relief, dry cracks; alpha the relief. Laid at two sizes turned against
  each other, blended by a broad noise; a third edge noise lets grass tufts bite the margin.
- **The lantern** was set off the door FRAME's plane; the tower narrows above the door, so at its height the wall was 0.39 m behind
  the bracket. Set off the wall now (`wz(y)` = `ISLE_TOWER_R` at that height − the frame's radius): a plate leaning with the stone,
  an arm out, a brace back into the wall, the lantern clear above the lintel.
- **The invisible walls**: `isleAtlas` walks a stride from every metre of level ground in four directions and asks the walk's own
  judges why one is refused (`__isleDbg.f`). 106 refused at first; with the trees' collision off, 59 — **the bark grid was most of
  them**: two samples made a 20 cm cell solid, so every twig and thin bough between knee and head was a wall in the air. Solid now
  only where the wood is thick (`ISLE_BARK_THICK` 14 samples), the push the body's own width. And the jetty arm's east end
  (x −12.5 … −9.7, wood at 0.6) was outside `isleBoards`/`isleJettyBox`, "the sea's level", refused: both run to x −9.6 now. What is
  left (84, at a 1 m lattice) is the tower, the deck's and the ramp's rails, the house's walls, the bridge's rails, rock faces, the
  dock's posts, the trader, and the flight's closed sides.
- **The flight's sides**: last night's cut of the model's stair blocks was widened 0.2 m — which took the model's own SIDE faces —
  and `isle_stairWall` (the game's stepped wall on its land side) was hidden as "patchy stone"; the skirts put on instead could not
  cover a steep flight's sawtooth and ran past its foot onto the dock. The cut is back to inside the edges, the stair wall shows, the
  skirts are gone, and the sea side gets a stepped wall of its own (a block of timber under every tread down to the deck).
- **The sea at the jetty**: the swell is already a tenth there (`ISLE_LEE`); the BREAKERS were not — `brkCalm` and `brkCalmJS` take
  them to 8 % within 24–52 m of the island's z. Measured (`isleTopWalk`): the sea's top at the dock's edges −0.08 … −0.13 over 10 s
  against a deck at 0.4–0.8.
- **The rail across the top landing**: past the top the walk wound on round at the landing's height, out over the flight. What you
  wind past the top is the landing (`stairOver`, reset at the door, the hatch and a restore); at `ISLE_LANDING_T` (1.6 treads) the
  stride is refused; winding back unwinds it before you descend. Drawn: a top rail, a mid rail and two balusters from the guard's
  newel to the pole. `isleTopWalk`: 3.206 turns to the top (feet 38.31), held there, 2.30 turns after walking back 2 s.

## 2026-12-07 — stuck on the grass between the ramp and the red house (`ISLE_SITE.slice`)
The owner's still: on the strip of rock and grass between the lighthouse ramp's west edge and the red house, readout feet
−0.36, 25.87, −1269.10 (the screenshot reads 23.87 — a blurred 5; the walk's floors there are 25.6–26.0). "i get stuck right
here … make it so i can walk over this and not clip through the building there either."
- **The cause: the ramp's own west side.** `isle_walkway`'s side under the deck is a few long slanting triangles, 8 m from foot
  to head and 23.3 … 26.5 high (x −0.62 … −0.06). The island's walls were tested by each face's WHOLE outline from above
  (`keepWallNear` without `slice`), so a face that reaches knee height only at the ramp's head was a wall the strip's length at
  x ≈ −0.5, and `keepWallPush` threw you back onto the boards from anywhere beside it. No drawn mesh is there at body height:
  rays from the strip east at 26.3/26.8/27.3 meet nothing. `ISLE_SITE.slice = true` (the faces cut to the body's band,
  `wallSlice`, as the house behind the dune does). `isleAtlas`: refused strides onto level ground 14 → 8 (the two on the strip
  gone; what is left is the trees, the house's walls and two near the house's platform).
- `tools/islestuck.js` (as a game, his feet, a fan of headings, why each stop: the walk's judges via `__isleDbg.f`, and the
  pushes' trace `__isleDbg.tr` — legal → wall → trunk → bark → holds → after; plus the wall grid round him at r 0.06 and the
  drawn faces under/west of him). After: 0 of 24 headings stuck from his spot; the stops after 1.3–2.4 m are the house's walls
  and the ramp's rail.
- `ISLE_BLOCK` (2026-10-14) still stands at y 23–26.2 — those numbers were measured on the island as it was then; the house was
  squashed and put back since. It no longer covers his spot (z −1267.7 … −1264.1).
- PROBE TRAP: `placeOnIsle` with dev OFF crosses the pack's line on the way: the swim-in (`packCut`, `mutCut`) freezes the walk
  and every heading reads 0 m with all the judges passing. Cross with dev on, set dev off at the spot (`__frozenWhy()` names
  the freeze). And `b.fallbackLook = true`, or `canMove` is false.

## The joins again, from the owner's feet (2026-12-04)

Seven screenshots in one sitting: the path at the ramp's foot and at the drawbridge "still not connected right", the dock stairs
"arent connected right", the ramp's foot from beside it "messed up", a crate "cutting through the ground and platform is
floating" on the red house's porch, the tower-top rail not joined to the stair, the gull on the finial standing off it.

- **Reproduce his view first**: `isleSpots` takes `&cams=name:x:feetY:z:yaw:pitch;...` straight off the HUD (FEET + LOOK), adds
  the eye, and renders; `&hit=1` a 7×5 grid of what each screen point hits, `&pts=x,y;...` every hit under given NDC points
  (name, material, point, face normal), `&map=x0,x1,z0,z1,step,yTop` the top surface from above lettered by mesh, `&gull=1` the
  finial's tip vs the bird's feet. HUD yaw: 0 looks −z, +π/2 looks −x. The probe's rays need `rc.camera = C` (sprites).
- **The ramp's foot**: the crib and step (`isleJoinPieces`) stood a metre out from the ramp and lower than the rock there — half
  buried, read as a triangle of plank from beside. Gone. The rock is graded UP to the wood instead (`isleGradeRock`, raise only):
  a finger under the ramp's last metre, then down the slope at 0.42/m, falling away east with the hill (a flat shelf beside the
  old slope left a crease), then eased (`isleSmoothRock`: neighbour averaging in a box, clamped under the boards). The ramp is
  x 0–2.8 (boards 0–2.0, an east strip and the lamp post to 2.8), its lowest board z −1263.3 at 23.72 (`ISLE_RAMP_FOOT`).
- **The drawbridge's end**: the rock dipped to 19.4–19.9 just where the deck (20.05) begins; graded up across its width.
- **The paths** run their last two metres straight down the middle of what they meet (bridge axis z −1253.4; ramp x 1.0).
- **The rock's inside was a wall**: walking the path onto the ramp every stride was slid sideways a metre short. The scan's
  island is a shell stitched through by long slivers (one from the underside, y −3.4, to a vertex under the ramp, 24.0); steep,
  so in the wall index, and `keepWallNear` reads a face by its footprint — a diagonal line across the path. `isleFindInnerRock`:
  a steep rock triangle ≥ 2.5 m tall with rock on BOTH sides (a point 0.35 m off each face; the first flat-ish rock straight up,
  skipping other seams, seen from under it) is a seam → `ISLE_INNER`, skipped by `ISLE_SITE.cutTri`. 123 of them; a cliff has
  air on one side and stays. A first try ("top corner on the ground, the others buried") found 21, then too few when tightened;
  "first hit up is ground from below" found 1 (the seams themselves are hit first). The isleAtlas refusals went to 14.
  Debugging a slide: log, per frame, the judges for the straight stride (`__isleDbg.f`) — all passing means a PUSH moved you
  (`keepWallPush`, `isleTrunkPush`, `isleBarkPush`), then list the steep faces in the cells there.
- **The dock flight's land-side wall** still climbed in the model's sixteen 1 m blocks beside the 0.22 m treads (teeth over the
  treads, the old blocks' sides showing between); then one block a tread, whose small faces each caught the light like a stone
  set on the wall. Now one slope a string's height over the treads' backs (`yAt(z) + 0.13`), from `isleStairTreads()` (the
  flight's treads, shared with `isleJettyFlight`). The cut takes every model triangle over the deck across both cheeks
  (`R.x0 − 0.3 … R.x1 + 0.3`). The rail's posts stand on the new treads.
- **The porch**: south of the house the timber walk stands a metre over the porch (27.25 on 26.31) and ended in a face with no way
  up; the crate (in `isle_props`) straddled that edge. `isleHouseSteps`: five risers across the walk's width from its measured
  edge (z −1271.66, rays), the crate's vertices set down on the porch beside their foot. Walked both ways.
- **The tower's top landing**: the guard ran two treads past the last tread over nothing (the walk lets you round to it). An iron
  plate at the last tread's height from under it to past the newel, a lip tube and three joists (`isleTopLanding`).
- **The finial gull**: `isleToes` took the lowest 2% of points — one foot's toes, mm under the pad — so a random turn put the
  feet 6–20 cm off the tip. It takes every point within 3% of the height of the lowest now: both feet, centred to 1 mm.

## The paths in gravel, laid along their curves (2026-12-05)

The owner sent a gravel path set ("make the path at the lighthouse line up better and use these textures for it"): slls666's
"Gravel_path Texture", CC-BY-4.0 (credited in README), 4096² diffuse/normal/occlusion PNGs, 70 MB. `tools/graveltile.swift` bakes
the occlusion into the diffuse (×0.5–1.0) and scales it to one 512² JPG, `assets/isle-gravel.jpg` (154 KB); it wraps as it is (a
2×2 preview shows no seam; one white pebble repeats). Its tyre-worn stripes run down v, so it is laid ALONG each way:
- `ISLE_PATH_WAYS`: three point lists out of `ISLE_JUNCTION` (3.4, −1254.1) — to the bridge's axis, the ramp's middle, and the
  dock boardwalk's middle (z −1249.5, end x −7.0, measured with `isleWood`; the old last leg came in at 30°). Each is a Catmull-Rom
  curve cut into ~0.7 m pieces; `ISLE_PATHS` holds the pieces as [ax, az, bx, bz, s0], s0 the distance along its way.
- The rock shader, per piece (unrolled at compile): nearest piece's distance `pd`, along `pa = s0 + t·L`, signed across `pc`;
  gravel at uv (pc/1.7 + 0.5, pa/1.7). Within ~2 m of the junction, where three ways' `pa` meet, it fades to a world-flat sample.
  Edge noise a third of the old earth's (gravel is laid), the path 1.5 m wide. Colour ×1.1, warm tint: at ×1.35 it read as snow
  under the moon. Relief from its brightness. `isleDirtTex` (the drawn earth) is gone.

## The joins cut fine (2026-12-10)

"its more like these parts where a structure meets the path here where it doesnt line up. make sure they connect smoothly and all
the collision makes sense" — from beside the ramp's foot (2.34, 22.18, −1261.46) and south of the bridge's start (6.93, 19.20).
- The vertex grading of 12-04 could not do it: the island's rock is 1,284 triangles, metres across round the ramp's foot; graded
  by their corners (and eased) the ground stood 23.2-23.3 at the ramp's lip, 0.4-0.5 under its last board — its edge and shadow
  over the gravel. `isleRefineRock` now splits every UPWARD rock face (normal y > 0.3; the seams inside the rock left alone)
  touching two boxes round the joins to 30 cm edges (`isleCutGeo`, longest-edge bisection: a shared edge is halved the same way
  from both sides, so no T-cracks inside the boxes; the shaping fades to nothing well inside them) — 1,284 → 11,141 triangles.
- Then `isleGradeJoins` shapes exactly (`isleGradeRock(…, lower = true)`): under the ramp's last 1.7 m a finger under its boards
  (never through them); from its lip level with the board and easing back to the hillside over 2.6 m (a lerp to the original by
  `smoothstep(0, 2.6, u)`), falling away east 0.55/m beyond its width (level out there it stood as a hump); round the bridge a
  bank at deck − 0.08 either side, never over the boards' ends, the rock under the deck from 0.2 past its lip let down 0.45 under
  its stringers (wider than the boards it showed as a black pit by the first rail post).
- The smoothing pass (`isleSmoothRock`) is gone. Walked: onto the ramp and off, onto the bridge and off, the bank south of the bridge
  onto its corner, the rails stop you from the side; `isleAtlas` still 14 refusals.

## 2026-12-12 — the whale's tail, the stair's foot, the house on its bank, the gulls
- **The whale under the water has a tail** (`underMask` kind 2): seen from above, flippers and flukes.
- **The dock stair's foot**: `isleJettyFlight`'s sea-side blocks went down to 0.42 and showed teeth over the water; base −1.1 now.
- **The land up to the house** (`ISLE_HOUSE_OVER`: the overhang's u/v box and its underside 25.78). `isleGradeHouse` raises the
  rock's TOP only: a column max per 15 cm cell first, then a vertex is moved only if it is within 0.3 m of its column's top —
  raising every vertex under the box folded a thin pale "blade" of rock up through the bank. `isleRefineRock` gets the extra box first
  so there are vertices to move. Walk cells under the overhang are not floor below `under + 0.1`, and `isleUnderHouse`/`isleHouseOut`
  push a body out from under it (the ramp's edge let the head clip in). Walked: 30 from the ramp, none ends inside; the ramp still
  takes you in at 26.34.
- **The gulls**: the finial bird stands centred on the axis — its plan middle over the axis, its toes on the cap read by rays, and
  the finial's rod taken down (vertices above cap + 4 mm within 9 cm of the axis, once). The sill birds on the lantern's gallery
  ring r 1.775 at −106.7° and −52.7° (54° apart), feet along the tangent, facing out; their turn clamp 0.25 (`L.turnMax`).
