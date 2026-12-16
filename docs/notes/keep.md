# The sea keep

Lessons moved out of CLAUDE.md (in the order they were written). Grep before reading the whole file.

**A DEAD MAN'S JOINTS STILL ONLY GO WHERE JOINTS GO.** The bend limits
let a knee close to a third of its reach and an elbow to less, and nothing
at all stopped the thighs folding up onto the chest — so a corpse arrived
on the floor as a parcel, the owner's "they fold up too much, it looks
fake". `RAG_BEND` holds the knee at about ninety degrees (0.72 of the
chain), the elbow a little past (0.62), the neck barely (0.86), and two new
chains keep the TRUNK off the shins (`Spine2–Hips–Leg`, 0.66) and the
forearm off the chest (`Spine2–Arm–ForeArm`, 0.50). Self-collision runs at
0.92 of the summed radii. And it LANDS: a quarter of the fall coming back
up as bounce and half the slide surviving every contact read as something
light — `RAG_BOUNCE` 0.10, `RAG_FRICTION` 0.74, `RAG_G` 17.5, and less lift
in the kick, so it goes over and down rather than up first. Measured at
rest: knees 92–153°, elbows 147–159°, hips 83–107°, asleep in under four
seconds, thrown 4.5 m.

**HE DIGS IN AT HALF HEALTH, AND THE MASK STAYS ON.** A boss with one move
set is solved once. Halfway through his health he stops, roars through the
mask and comes back harder — `aggr` 2.85, more feints, longer chains — so
the fight you have learned turns out to have been the first half of it. It is
an OPENING, not a cutscene: he is stopped and his guard is down for a second
and a half and you keep your hands the whole time, which makes it the prize
for getting him to half rather than the game stopping the fight to show you
something. His STARTUPS are untouched: the tells are what keep him fair and
this file has already paid once for making them readable.

**THE FISHERMAN'S BOAT SAILS, AND WHERE IT GOES IS JESSEL'S SEA KEEP.**
Stand on the boat tied up at the sea end of his pier and the crosshair says
`E Set Sail`; the screen goes black to a mooring line creaking and the water
taking her, and you are standing at the end of a long timber pier under
"Fantasy Sea Keep" (CC-BY-4.0, `assets/keep.glb`), with the same boat moored
alongside — look at it from the pier and E brings you home. The owner's
word was a PERFECT REPLICA, so `tools/undercroft_pack.py keep` is the first
EXACT kind: nothing decimated, the NORMALS carried through the bake (a
smooth stylised build under a normal map is not a scan, and flat-shading it
is a different object), a reflection in the node chain caught by the
determinant and the winding flipped back, every material extension left in
the file for three to honour, and the one liberty the 4096 normal maps
resized to 2048. 168,477 triangles in seven draws; 15.6 MB, of which 2.3 is
the walk. It stands eight kilometres off like the dojo (`KEEP_X/Y/Z`), the
beach's sand and sea and sky stay put while you are there (the undercroft's
arrangement), and the night's five lights, the fog and the sky dome are
SWAPPED for a sunset at the cut and back at the return — colour and
intensity are free; a light entering or leaving is not.

- **THE PINK SKY WAS NEVER IN THE FILE.** The sphere ships as transmissive
  clearcoat glass with a strip of blue clouds in its emissive map, and what
  Sketchfab shows THROUGH it is its own HDR environment. Painted here on the
  sphere's own geometry, by height over the sea (pink at the waterline,
  violet overhead, teal under the line) with the file's cloud strip laid over
  as luminance; its normals point INWARD, so it is FrontSide from where you
  stand. The sea is the one material rewritten — a transmission plane whose
  whole look is what a refracting renderer puts through it — as translucent
  turquoise over the file's own caustic seabed; the seabed shipped with a
  violet emissive at strength ten, which was the one thing in the file that
  could not have been meant. Every material ships as BLEND (the bunker's
  lamp housings again): opaque with a cutout for the rock and the timber.
- **THE WALK IS STOREYED.** A keep has a ground floor, a hall over it and a
  roof walk over that, and its pier stands over open water — one floor per
  cell cannot say any of it. Every cell carries EVERY floor it has, as
  `[floor, solid, roof]` triples, and `keepStandAt` answers the floor
  nearest under your feet: no more than a step above (0.62, the cave's own),
  no more than a drop below (1.3). A cell with no floor at your level is a
  wall or the pier's edge — the move keeps whichever axis is clear or
  reverts — so nothing here can drop you into the sea. The island has an
  UNDERSIDE, so `--floor-min` throws away every sample under the sea before
  a floor is chosen; and a stair that turns back under itself has the flight
  above for a roof, so the roof rides in the triple and the camera ducks
  under it the way the tunnel's does.
- **THE MODEL'S WAY UP IS STAIRS AND LADDERS, AND A LADDER IS A VERB.**
  Measured at the east stair: the lower flight ends at 2.0 m, the landing
  above is at 4.4, and between them the only geometry is a face at eighty
  degrees. The tower's levels are joined the same way, by two, four and five
  and a half metres at a time — a minimax over the grid put the cheapest
  route to the plateau at a 5.98 m rise, so no step allowance and no jump
  reaches it. Face a free storey within `KEEP_CLIMB` above you (or a drop
  beyond `KEEP_DROP`) and the crosshair says `E Climb`; the camera rides the
  height at a climber's pace with a rung underfoot every half second and
  goes over onto the ledge last. It is offered at the rock's ledges too,
  because the island is a thing you climb about on as much as walk.
- **AND THE BODY IS THE BUNKER'S.** At the beach's 0.40 a flood over the
  grid reached 9,604 cells and 10.8 m — a stylised stair is a body's width
  between its walls; at `KEEP_BODY` 0.26 it reaches 41,864 and the plateau.
  Measured hands-off with the game's own movement: the pier's end to the
  crow's nest at 31.8 m in 5,048 ticks, ZERO stalls, 46 climbs.
- The moored boat is a CLONE of the dock's Boat mesh, so it is the same boat
  by construction — with its own material, because the beach copy's night
  lift rendered white under a sunset. `Material.clone` drops the lift, which
  is exactly what was wanted.
- The pack: `tools/undercroft_pack.py keep "$HOME/Desktop/BEACHWALK ASSETS/fantasy_sea_keep/scene.gltf"
  assets/keep.glb --tex 2048 --scale 0.1 --floor-min -1.75 --headroom 0.95`
  (PIL in a venv, as for the church). 0.1 is measured off the model: a
  45-unit pier, stair rises of one to two and a half units, a 377-unit tower
  — 4.5 m, 10–25 cm and 38 m.

**AND THEN THE CLIMB VERB CAME OFF AND THE ISLAND HAD TO BE WALKED.** The
owner's six: Set Sail from the DOCK when you are near the boat, no `E Climb`
at all — things you jump onto and ledges you walk off — the moored boat not
awash, night at the keep, a lever under the timber hoist that drops the
counterweight and takes you to the second level, and the whole island walked
round with ease.

- **THE STEP ALLOWANCE DEPENDS ON WHERE YOU ARE, AND THAT IS THE WHOLE
  VOCABULARY.** With the climb gone there are three numbers and no verbs:
  `KEEP_STEP` 0.62 is a lip you walk up, `KEEP_AIR` 0.35 is what your feet
  catch in the air — so a jump gets you onto about a metre, which is what
  "jumped on if high enough" means as a measurement — and `KEEP_OUT` 2.4 is
  what you climb out of the sea, because the shelf is 1.95 under the beach
  and at a walking step a wade could never be ended. A drop is simply a
  drop: you walk off a ledge and fall to whatever is under you.
- **A HOLE IN A WALK GRID READS AS A WALL, AND THAT IS AN INVISIBLE FENCE.**
  The packer writes a cell's floor from the triangles that land in it, and on
  a big low-poly shore it now and then lands none at ground level — the cell
  keeps only its high storeys, and "no floor at or under my feet" is the
  game's own definition of a wall. Measured: a flood from the pier reached
  9,808 of 56,714 cells. `repairKeepGround()` runs at load over the cells'
  own bounding box — three passes, a cheap four-neighbour median as a
  pre-test and then a 5×5 median — and **A REPAIR MAY ONLY EVER ADD A FLOOR
  UNDERNEATH**: added above a cell's own lowest storey it hangs a shelf
  inside a cliff, and `if (med4 > fl[0] - 0.3) continue;` is the whole
  guard. A "local gap under 2.5 m" guard was tried first and regressed the
  flood, because it rejected exactly the case that matters (a cell whose own
  floor is 4.89 over neighbours at 0.07). Patched 1,909 cells, added 1,778,
  68 ms.
- **AND `--floor-min` THROWS SAMPLES AWAY.** At -0.9 the shore's own dips (to
  -1.1) were discarded at pack time, so a two-metre band of the beach came
  out with only its 2.0 and 8.0 storeys — a wall you could see the sand
  through. Repacked at -1.75.
- **AND THE WALK AND THE PUSH-OUT HAVE TO ASK THE SAME QUESTION.** The pier's
  own lesson on an island, and the last invisible fence. `keepFloorAt`
  answers "what is the ground here" and answers with a floor even where the
  packer marked the BODY BAND over it as full; `pushOutOfKeep` calls exactly
  those cells solid. So a cell with the band set was one the walk let you
  stand on and the push-out shoved you off, on the same frame, for ever:
  measured on the east shore, a two-frame limit cycle six centimetres wide
  that pinned the body on ground with nothing drawn on it. `keepStandable`
  is the one question the walk asks now. It costs 2,380 of 46,687 reachable
  cells — the ones your shoulders were inside anyway — and every one of the
  36 bearings round the island is still walked.
- **A COUNTERWEIGHT WAS THE MECHANISM, AND IT WAS BUILT AND THEN DELETED** —
  four posts, a drum, a hanging weight and a gangway. See the round below:
  the model already has a hoist and the owner's word was to use it.
- **A BOX FLOOR IS READ BY THE SAME LOOKUP AS THE MODEL'S OWN GRID.** The
  boat, the lift platform and the gangway are planks the game laid after the
  pack, so the walk grid knows nothing about them; `keepBoatBox`,
  `keepLiftBox` and `keepGangBox` win inside the floor lookup when they are
  higher and in range.
- **THE MOORED BOAT WAS HUNG OFF THE PIER DECK, NOT OFF THE SEA.** It sat at
  deck height less its own height, which on a hull deeper than the pier is
  high stands it under the water. It floats on `KEEP_SEA` now.
- **AND THE PROMPT COMES OFF THE HULL'S OWN BOX.** `boatHail` is a reach
  measured from the boat's bounding box rather than from a point, so "E Set
  Sail" reads standing ON her and standing on the dock BESIDE her — measured
  at 2.6 m and at 4.4.
- **AND THE SKY IS PAINTED, SO NIGHT IS PAINTED.** The sphere ships as glass
  and what Sketchfab shows through it is its own HDR environment, so there
  was never a sunset in the file to turn off: the fragment is rewritten to a
  deep blue by height over the sea with a moon disc and a halo at
  `normalize(vec3(-0.62, 0.36, 0.70))`, hash stars thinning at the horizon,
  and the file's own cloud strip laid over at low weight. The five lights,
  the fog, the sea and the windows come down with it — colour and intensity
  are free, a light entering or leaving is not.

Measured at the end: 44,307 cells reachable from the pier spawn with a full
body disc and the game's own standability test, **all 36 bearings round the
island** at radii 16–40 m, and every one of twelve ring stations routes to
the next. Hands-off with the real movement code, the 454 m loop from the
pier, round the island and back walks in **7,128 ticks (114 s) with 9 % of
frames stalled and fifteen jumps** — and the two places it needs help are
both two-storey shelves where the harness's own route carries no storey, not
walls: standing on the terrace instead of the shelf under it, the same
ground walks straight through. **A ROUTE OVER A GRID OF STOREYS MUST CARRY
THE STOREY**; an (x, z) waypoint is not a place on an island with an
overhang on it.

**AND THE HOIST WAS ALREADY IN THE MODEL — TAKE OUT THE ONE YOU BUILT.** The
owner's word on the timber lift of the round before: take it out and make
the one that is already there work, use the assets in the model, and — the
part that says what it is FOR — *I need to reach that height*. He is right,
and it is the undercroft's rule a second time: MAKE THIS BETTER IS NOT BUILD
YOUR OWN. JesseL drew a cargo hoist against the cliff — a planked car with
rails and a crate on it, two guide frames eight metres tall, a head beam
with pulley blocks at 21.8, and a timber jetty under it at the shore — and
beside a real one anything hand-built is a stack of boxes.

- **AND THE HEIGHT IS THE POINT, WHICH IS A MEASUREMENT.** Flooded with the
  body disc and the game's own standability test, the walk from the pier
  reaches **4.87 m and no higher**; the hoist's car as drawn sits at 14.10
  and its jetty at 2.3. So the one thing on this island a body cannot do is
  exactly the thing the hoist is for, and nothing had to be invented to find
  that out. **AND ZERO IS WHERE THE MODEL DRAWS THE CAR, NOT WHERE IT
  STOPS.** Parked at its own drawn height the car lands on a 13.8 shelf two
  metres under the only floor up there worth having: the terrace outside the
  keep's DOOR reads 16.1 all the way from the well to the threshold. The
  travel runs either side of the drawn position — down to a hand over the
  jetty and UP PAST ITS OWN HOME to 16.15 — and the car's deck arrives flush
  with the flagstones. Measured: ride up, walk off, and you are at the door
  at 16.11 without a step in between.
- **THE PACKER BAKES EVERY NODE INTO WORLD SPACE, SO THE CAR IS NOT AN
  OBJECT.** It is triangles inside three 44,000-triangle meshes, and the
  source `scene.gltf` is no help — twenty-five nodes, not one of them named
  for a part. It comes out the way the bunker's tripod camera came out of
  its merged mesh: WELD BY POSITION, FLOOD THE ISLANDS, AND SORT THEM. A box
  test on triangles alone tears the bottom metre off both guide frames,
  which stand ON the car's deck and pass through its plan. A piece SHARES
  its source's attributes and carries only its own index — no vertices are
  copied, the uv is the scan's own, and nothing that moves can come out a
  different colour from the frame it hangs in. 152 ms at load, on the beach,
  long before you sail.
- **AND THERE ARE THREE KINDS OF ISLAND IN THERE, NOT ONE.** The DECK is
  every island inside the car's box that is THIN IN SOME AXIS, because each
  piece of it is a plank, a bearer, a stanchion or a rail. The CARGO is the
  islands inside that box that are thick in every axis — the model stands a
  CANNON and its crates on the deck, and the owner's word is that the hoist
  should be the platform and nothing else, so they come out of the model
  rather than ride up and down on it. The smallest side of the box is the
  whole discriminator: a plank is 0.2 through, a cannon is 1.0.
- **AND THE ROPES STRETCH; THEY DO NOT TRAVEL.** Four falls leave the deck
  at 14.03 and run up to the head beam at 22, and left in the fixed mesh
  they hang in the air pointing at a car that is no longer there. They are
  their own pieces, each in a group pivoted at its own top and scaled in y
  so the bottom sits on the deck at any height. Each is CUT a hand under its
  own top — the island carries the hanging fall AND the run along the head
  beam, and scaling that run with it sags the whole thing by a third of a
  metre — and the pivot is exactly the cut, so there is no seam anywhere.
  What they are is worth knowing: the island has vertices at y 14.03 and at
  y 21.9 and NOTHING in between, which is what a rope drawn as one long
  section looks like and is why scaling it reads as rope paying out.
- **`matrixWorld` IS ONLY WRITTEN BY A RENDER** — this file's oldest trap,
  and it bit again: run in the loader, every mesh measures in its own space,
  nothing intersects the car's box and the whole thing silently finds
  nothing. And **a proxy hung under the keep's own group is in the keep's
  frame**: the island stands at (-6000, 800, 6000), so a world position
  written straight into `position` lands twice as far out and the crosshair
  finds nothing at all.
- **TAKING A SURFACE AWAY DOES NOT TAKE AWAY WHAT THE GRID REMEMBERS OF IT.**
  The desk's own lesson: the car's storeys come out of the cells under its
  plan, or the walk goes on offering a floor at 14.44 where there is now
  nothing. Three ways to get that wrong, all measured: written as a loop over
  METRES it runs a cell wide on every side and takes the KEEP'S OWN TERRACE
  with it — a half-metre moat round the car at the top; written to the car's
  own timber, the half of each cleared CELL that sticks out past the timber
  is a 20 cm slot you fall fourteen metres through; and the model draws the
  car inside a well with a finger's clearance all round that never had a
  floor in it either. The plan is the cells the car took ground from, the
  car's own measured box, and a hand's width over.
- **AND WHERE DOWN IS, IS MEASURED ON THE FLOOR THE FEET USE.** The jetty is
  a RAMP — its walk runs 2.70 at the landward end to 1.94 at the seaward one,
  and a corner of the car's plan clips the rock the hoist is bolted to at
  3.42. Parked over the highest of those the car is a metre in the air;
  parked a step over the middle of the ramp it is a 0.68 m climb from the far
  end, over the 0.62 the walk allows — measured, you stroll straight past it
  and off the other side instead of stepping aboard. It rests a hand over the
  MEDIAN of the floors under its own plan, so it is a quarter of a step up
  from one end and a third of one down from the other, and a drop is free.
- **AND THE CONTROL IS THE HOIST, NOT A LEVER SOMEBODY ADDED.** Two invisible
  proxies — the file's own way of giving a crosshair something to find — one
  standing on the jetty under it so you can call it down, and one riding the
  car so you can send yourself up once you are aboard. `E Lower the hoist` /
  `E Raise the hoist`, under the crosshair.

**THE DRAWN WALLS ARE THE WALLS NOW, AND A STOREY YOU CAN SEE IS A STOREY
YOU STAND ON.** "I should not be clipping through anything that's visible in
the sea keep" and "make the textures actually act as they are seen" are one
job with two halves, and the walk grid can only ever answer half of it: it
is a plan of FLOORS, so a wall between two cells both of which have a floor
is not in it at all — you walked through the keep's own studded door.

- **A WALL IS A BOUNDARY, NOT A PLACE.** The obvious repair is to rasterise
  every steep face into the grid and call those cells solid, and it is
  wrong by construction: a cell containing a wall is also the cell you are
  STANDING on, on one side of it or the other. Measured, band-marking
  collapsed the island's flood from 44,454 cells to 14,126 and its 36
  bearings to 21 — most of the shore became unreachable — and it still let
  you through the door, because the door's own cell was the one you were
  standing in. Abandoned.
- **THE SEGMENT IS THE TEST, AND ITS HEIGHT IS THE FILTER.** `keepHitsWall`
  is Möller–Trumbore of the frame's own movement, swept at CHEST height
  (feet + 0.95), against a one-metre grid of the drawn triangles
  (`buildKeepWalls`: 135,457 faces, 60,900 of them steep). A kerb you are
  meant to step over is under the segment and is never met; a wall is.
  `updateKeep` tries the full move, then each axis alone, then reverts —
  the undercroft's own slide.
- **AND THE FACE-HEIGHT FILTER THREW AWAY THE DOOR.** `KEEP_WALL_MIN` was
  0.70 on the reasoning that anything shorter is a lip; a stylised model
  draws a studded door as a course of small quads and not one of them is
  0.70 tall, so the one wall the owner photographed was the one wall left
  out. 0.12, and the chest-height segment is what keeps the kerbs walkable.
  The sea and the sky (`material`, `material_5`) are skipped, and so is any
  triangle spanning more than 400 cells — the island's own base is one face
  the size of the model and it would otherwise be in every bucket.
- **A HOLE IN AN UPPER STOREY IS A FLOOR YOU FALL THROUGH**, which is
  `repairKeepGround`'s invisible fence wearing the other coat: the packer
  writes a cell's storeys from the triangles that land in it, and on a
  stylised interior it lands none often enough that a doorway threshold has
  no floor at hall level and drops you to the ground floor. Two topological
  rules were tried and both failed on that threshold — a ≥6-of-8 majority
  (the gap is a two-cell slot, so its cells have three neighbours at that
  level) and a flood-and-enclose (574 ms, and the slot opens into the
  interior so it is never enclosed). **ASK THE GEOMETRY.** A level carried
  by three of the eight neighbours is proposed, and `keepDrawnFloor` — a
  barycentric plan test against the non-steep faces in that cell — says
  whether anything is actually drawn there to stand on. 28,618 storeys put
  back of 51,155 asked, in 95 ms.

Measured after: walls crossed on 5 of 56 hands-off walks (four of them from
one interior start) against a baseline where the door could be walked
straight through; the island's flood ROSE to 51,956 cells with all 36
bearings; the 401 m ring loop still completes hands-off in 8,455 ticks; the
keep's loader frame went 152 → 266 ms.

**A CROSSING TEST HAS NO THICKNESS, AND THE BODY BAND IS HALF A METRE WIDE —
THE TWO FAULTS THAT MADE THE KEEP UNPLAYABLE.** The round before put the
drawn faces in the walk as a swept segment and measured 5 of 56 hands-off
walks still crossing one; the owner played it and walked through rocks,
walls and brick. Both halves were wrong and they are opposite mistakes.

- **A SEGMENT ONLY EVER ASKED WHETHER THE FRAME'S OWN MOVEMENT CROSSED A
  FACE, AND A FRAME'S MOVEMENT IS TEN CENTIMETRES.** Creep at a wall, be
  nudged into it by the grid's own push-out, or arrive on a frame that
  hitched, and you finish a few centimetres PAST the face — and from in
  there every later segment is on the far side and crosses nothing at all,
  so the wall is behind you for good. A body has a WIDTH. `keepWallNear` is
  the nearest steep triangle's own footprint in PLAN (a wall is vertical,
  so the plan distance is the distance), and `keepWallPush` ejects the body
  out of the DEEPEST one and asks again — never the sum, because a wall is
  thirty coplanar triangles all pushing the same way and summing those
  throws a body across the island. The sweep stays as the safety net for a
  frame long enough to jump the band, at THREE heights: at the chest alone
  a handrail is a bar that passes clean over the segment with its posts to
  either side, which is the whole of "I walk through the railings".
- **AND THE Y BAND IS WHAT KEEPS A STEP A STEP.** It starts a lip's height
  over your feet (`KEEP_STEP + 0.04`) and ends at the crown, so a riser you
  are meant to walk up is under the body entirely and only what stands
  between your knee and your head is a wall. A floor slab's own edge — a
  steep face two metres deep — is below the band of anyone standing on it.
- **AND A FACE IS A FLOOR OR A WALL, NOTHING BETWEEN.** `KEEP_WALL_NY` was
  0.35, about seventy degrees, so a rounded boulder's flank at sixty was
  neither: not a floor you could stand on and not a wall that stopped you.
  0.55 is the same number `isFloor` uses, so the two partition every face
  the grid keeps.
- **AND THE PACKER'S BODY BAND IS HALF A METRE WIDE.** It marks a cell full
  if ANY triangle stands in it, so a handrail post ten centimetres thick
  refuses the whole cell — and a row of them, a pier, a doorway's jamb, is
  a scatter of half-metre squares across a floor you are looking straight
  at. Measured on the terrace outside the keep's door: **nineteen cells of
  it**, every one drawn, every one a hole you walk into and fall sixteen
  metres down. That is the whole of "I should be able to walk around the
  second floor". The walk no longer reads the band at all — what is in the
  way is asked of the drawn faces, a quarter of a metre from a real
  triangle rather than a whole cell from the middle of one — so the grid is
  left to answer the one question it is good at: WHERE IS THERE GROUND.
  `keepStandable` is `keepFloorAt` now, and `pushOutOfKeep` ejects only
  from cells with no floor at your level at all.
- **AND A LONE HOLE IN A FLOOR IS A SAMPLING GAP, NOT AN OPENING.** The
  geometry probe answers a doorway's threshold; what it cannot answer is a
  cell in the middle of a terrace where the packer landed no triangle and
  nothing is drawn at the probe points either. The undercroft's own rule:
  fill it only if it is ENCLOSED, which here is six of its eight neighbours
  carrying the level. The hoist's shaft is twenty cells across, so no cell
  in it ever has six and a hole you are MEANT to fall down stays. 1,348
  filled. **And the centre of a cell is not the cell** — a threshold is a
  slot narrower than the grid, so the drawn-floor probe takes five points
  over the cell rather than one down its middle.

Measured after. Thirty-six hands-off walks straight at the keep from three
rings, 14,400 frames: **8 frames with the body touching a drawn wall at all
(0.06 %) and a worst overlap of 0.187 m against a 0.26 m body — never
inside one**, against a baseline where the keep's own studded door could be
walked straight through. The terrace outside that door has **no floorless
cell anywhere** over an 11 × 9 m sweep at 25 cm (nineteen before), and
walked from a spot clear of the hoist's shaft, 9 of 12 headings stay on it
at 16.1 and the three that do not go down the shaft itself, with 1 grazing
frame in 1,560. The island still floods to 81,043 cells with **all 36
bearings**, and it now TERMINATES — before the walls it leaked through the
rock and out over the sea and never closed. The tick is 0.365 ms (worst
4.0) and the keep's storey repair 97 → 209 ms at load.

**WHAT IS NOT VERIFIED:** the full ring loop round the island. A harness
that follows a route over the walk grid stalls on the shore under the
overhangs, and at every spot it stalls the measurement says the way is
clear — floor in all eight directions, no face crossed at any of the three
heights, nothing within the body — so it is the steering and not the new
collision. It was not chased further this round.

**AND THE ISLAND IS BUILT AT THE CUT, BEHIND THE BLACK.** The sea keep's walk
faces, its two grid repairs, its hoist and its moored boat are half a second
of blocking between them (147,541 faces 200 ms, the storeys 188, the ground
81) and they ran in the keep's own LOADER CALLBACK — which fires the moment
you come within loading distance of the DOCK. One six-hundred-millisecond
frame in the middle of a walk, for a place you may not sail to for another
minute, or ever. `startSail` already blacks the screen and already waits on
`keepReady`, and behind a black card half a second costs nothing: the crash
kit's own argument, and the drain's, and the bunker's. `buildKeepIsland` is
called there and from `placeInKeep`, so a restore or the harness cannot
arrive on an island with no walls. Measured: nothing at load, 381 ms at the
cut, and the clip walk after it is unchanged at 0 frames of 3,600 with the
body in a wall.

**THE TAVERN IS BEHIND THE KEEP'S DOOR, AND IT IS THE KEEP'S OWN MACHINERY ON
A SECOND SITE.** Katydid's "Medieval Tavern" (CC-BY-4.0, `assets/tavern.glb`,
`tools/undercroft_pack.py tavern … --scale 0.8`): a SketchUp hall, baked and
UNLIT — every material ships `KHR_materials_unlit`, three honours that as
`MeshBasicMaterial`, so the room draws exactly what the file draws whatever
the lamps do, and it is `toneMapped = false` because ACES over an already-lit
texture is a second exposure. E on the studded door at the top of the hoist
(`KEEP_DOOR`, measured off the car's own axis: its face is at keep-local z 8.3
straight down it), black, and you are standing in Katydid's own thumbnail
(`TAV_SPAWN`, matched in the pane: bottle rack and barrel front-left, hex
crate front-centre, pedestal table front-right, the arch right of centre).
What it cost:

- **THE FILE STANDS ITSELF UP.** Its root node carries the Z-up turn, the
  0.01 and an offset, so a `--pitch` (added for the next SketchUp export
  that does not) applied on top folded the hall onto its side and the scale
  came out a hundred times too small. Read the node matrices before
  correcting a file's frame. And its `BackSide_0` — 16,594 triangles — wears
  a 32×16 texture that is entirely alpha zero: SketchUp draws every face
  twice and the back copy is invisible, so the packer drops it.
- **EVERY WALK FUNCTION THE KEEP HAD TAKES A SITE NOW.** `buildKeepWalls`,
  `keepWallNear`, `keepWallPush`, `keepHitsWall`, `keepDrawnFloor`,
  `pushOutOfKeep`, `keepFloorAt` and the two repairs read `KEEP_SITE` by
  default and `TAV_SITE` when handed it — the same drawn-face index, the
  same body push, the same three-height sweep, the same storeyed grid — so
  every wall, cabinet, rail and crate in the hall is solid by construction
  and a crate top is a storey you jump onto. A site says which materials are
  drawn and never walked, which floors were laid after the pack, and what a
  cell that was never written MEANS: the sea at the keep, a wall indoors.
- **AND IT IS AT POSITIVE Z, LIKE EVERY OTHER ROOM.** Every trigger on the
  walk is "z less than a line"; parked at z = -6000 the abduction took you
  the frame you walked in and set you down by the shrine — the undercroft's
  own lesson, learned again at twelve kilometres. `TAV_Z` is 12000.
- **A TABLE IS LIFTED OUT OF THE MESH THE WALLS ARE READ FROM.** The packer
  bakes every node into one mesh per material and the file has no names, so
  a table is found, not named: a top is a thin disc in the table-top material,
  the discs at one spot are one table, and every island whose whole box
  stands inside that table's plan between the flags and the top is that
  table (the hoist's own weld-flood-and-box). **AND ONE MESH IS SPLIT ONCE,
  FOR EVERY TABLE TOGETHER**: the islands are read off a mesh's index and the
  index SHRINKS when a table's triangles are lifted out, so a second table
  read off the same island table took the wrong triangles and the first
  table stayed drawn in place. Decide every island's owner first, rewrite
  the index once. The pieces share the source's attributes and carry only
  their own index, so a piece cannot come out a different colour from the
  hall it came off; `Box3.setFromObject` on one measures the whole room,
  which is the price of that. An iron leg is an ANGLE — thin one way, 0.6 m
  the other, a metre tall — so it is a leg by its thinnest side, not its
  widest.
- **AND IT BREAKS THROUGH THE ONE DOOR.** Each table is a `physProps` entry
  with an `onImpact` — the desk's own — so the blade, a thrown body and a
  landing all find it; a round top comes apart in quarters about its own
  axis, the legs turn onto X so they lie down, legs first and the top a beat
  after. Its storeys come out of the grid and the drawn-face index is
  rebuilt on the next frame (`tavWallsDirty`; 16k triangles is nothing).
- **THE CHAIRS ARE BUILT, in the tables' own timber**, three to a table,
  stood only where the walk has flags and the drawn faces leave a body's
  room, each turned in at its table; they are in the wall index like
  everything else and come apart into seat, legs, posts and slats. **The
  seat sits OVER the step band**: at 0.46 a seat sat exactly on the band's
  lower edge (feet + `TAV_STEP` + 0.04) and a chair was a thing you walked
  into up to its back. 0.50.
- **THE WAY UP TO THE TUNNEL IS CRATES, AND THEY ARE THE FILE'S OWN CRATE.**
  Over the covered stall at the back runs a vaulted passage with its floor
  5.3 m over the flags, and the file's own crate stack stands INSIDE the
  stall under its roof. Measured: a jump lifts the feet 0.62 and the walk
  catches a floor `TAV_AIR` (0.50) over that, so one crate (1.06) is one
  jump; stacks of three, two and one run out from the stall's front along
  the one strip of clear floor beside it (x -9.5..-8.4, measured by
  raycasting the strip with the game's own crates hidden: a stool stands at
  x -10.6..-10.2, a valance hangs under the roof's edge out to x -9.4, and
  the file's own small crate at x -9.5..-8.8 ends up wholly INSIDE the last
  stack's bottom crate), two three-high
  stacks run to the roof's edge — the roof begins half a metre behind the
  last of them (the cells between carry nothing but the flags, measured
  after a first stair stopped one stack short), so the last step is a short
  jump, half a metre across and 0.39 up — and one more crate on the open
  part of that roof puts the tunnel a jump away. Each is a COPY of
  the file's crate — same triangles, same map — written into the grid as a
  storey and into the wall index like anything drawn — **and a copy made
  the gib way has no index, which the wall index reads and nothing else**:
  the first stacks were floors on top and open air from the side, and the
  face count said so (12,782 with ten crates and without).
- **A PROMPT CANNOT BE READ FROM THE HARNESS WITHOUT A LOOK IN CHARGE.**
  `updateHover` returns nothing unless the pointer is locked or the drag
  fallback is on; `__bw.fallbackLook = true` first, or every door reads
  `null`. And a hidden pane paints nothing: a screenshot after a change that
  demonstrably happened showed the old frame until the tab was fronted.

**THE HOIST'S ROPES CONNECT, AND ITS PLATFORM IS EMPTY.** Two faults, both
in how the falls were told apart from everything else round them.

- **A ROPE IS KNOWN BY ITS FOOT.** The old test asked for a tall thin island
  whose bottom sat within 0.35 m of the deck and whose x lay in a band — and
  never asked about z at all. Measured, that took the two falls that hang at
  z 9.9, a metre and a half in FRONT of the car over open rock, and dragged
  them up and down after a car they are not attached to; and it MISSED all
  four real falls, whose feet are at 14.56–14.69 against a 14.10 deck. Those
  four hung from the head beam and ended in mid-air the moment the car left
  home. Every island's foot is averaged now (the vertices within a hand of
  its own lowest) and a fall is one whose foot is over the car's own plan.
- **AND A ROPE IS TAKEN WHOLE.** It used to be cut a hand under its top so a
  run along the head beam would not sag — and this model draws a rope as ONE
  LONG SECTION, vertices at the deck and at the beam and nothing between, so
  a triangle spanning the cut failed the all-three-below test, stayed in the
  static mesh, and left a collar riding the car with seven metres of rope
  standing still above it. Pivoted at its own top the whole island scales:
  the head never moves and the foot is on the deck at every height. The
  price is a little dip in a run lying along the beam at the bottom of the
  travel, and a rope that ALWAYS reaches is worth more than one that never
  dips. Measured at three heights: every fall's bottom is 0.07 m under the
  car's deck at 16.15, 8.81 and 2.34.
- **AND A ROPE THAT IS NOT THE CAR'S STILL HAS TO REACH SOMETHING.** The two
  at z 9.9 stop dead at 14.37 with three metres of air and then rock under
  them, because the model drew them for a car parked at home. They are paid
  out ONCE at build, down to whatever `keepDrawnFloor` says is beneath their
  own foot.
- **AND CARGO IS WHAT STANDS ON THE PLANKS.** The old test kept anything
  thin in some axis, and a coil is a flat disc and a crate is a box — so the
  car went up and down with crates, coils, two posts and a small ladder on
  it. What separates cargo from structure is that the DECK BEGINS BELOW THE
  PLANK TOP (that is what holding a deck up means) and cargo's own bottom is
  AT it, with a footprint one man could have put there. Plus the carve's own
  lesson upward: whatever stands on a piece of cargo is cargo, or taking the
  post away leaves the rings on it hanging in the air.

**AND THE WALL YOU ARRIVE THROUGH IS THE DOOR YOU CAME IN BY.** The spawn
faces down the hall with a flat stone wall at your back and the keep's
terrace on the other side of it, so what is drawn there is the keep's OWN
studded door, lifted out of that model triangle for triangle with its
voussoir arch and stood in the tavern's wall (measured: the wall's face is at
x = -20.4). Two things it takes. **A UV IS ONLY GOOD ON ITS OWN MAP** — the
first lift took every triangle in the box whatever mesh it came off and gave
the lot the masonry's texture, so the cliff's faces sampled the masonry atlas
with the cliff's uvs and came out as ragged black spikes round the arch; the
doorway is the keep's `Fortress` material and nothing else. And the material
has to be REMADE: the keep is lit and this room is a baked picture with no
lights in it at all, so the keep's own standard material renders as a black
hole in the wall. The map goes on unlit, graded — swept in the pane, at
0xc9ced6 the oak of the leaves came out pale enough to read as more stone,
and 0x9aa0a9 is the level where timber is still timber.

**THE DOOR IS BUILT, NOT LIFTED.** The first version cut the keep's own
doorway out of that model triangle by triangle — and a box through a scan
cuts its stones in half, so what came over was the door and a ring of ragged
black shards where the jambs had been sawn through. The lighthouse's rule on
a door: building it is the only way to make it exact. Two leaves of studded
oak under a round-arched voussoir surround, all boxes and two canvases,
unlit like the rest of the room. **The arch comes free from the planks**: a
plank's own height is the springing plus the height of the circle over its
middle, so the tops describe the arc by construction rather than being cut
out of a sheet. Both greys are swept rather than chosen — at 0xc9ced6 the
oak read as more stone.

**AND A CHECKPOINT AT THE TOP OF THE HOIST, WHICH IS A SAVE IN A ROOM.**
Everything past it — the terrace, the keep's door, the tavern, the two men
in it — is behind a sail, a walk round an island and a ride, and none of it
is worth doing twice. It is written the moment the car arrives with you ON
it (inside `keepLiftBox` and standing at its deck), once a game.

**"I KEEP LAGGING ACROSS THE ROOM IN THE TAVERN" WAS THREE PUSHES AND NONE OF
THEM WAS THE FRAME RATE.** Measured first, before anything was touched: 219
draw calls, 431k triangles, `update()` 0.49 ms and the render call 1.43 ms —
the room is not slow. What it was is the oldest failure in this file wearing a
third coat: a correction that argues with the input. Measured over 240 walks,
four directions from every part of the floor, **19.7 % stalled frames, 2603
reversals of direction and a worst single step of 0.667 m**. Four things:

- **A PUSH MAY STOP YOU; IT MAY NOT SEND YOU BACKWARDS.** Traced frame by
  frame at the south wall: the input moved the body 0.02 m, a push moved it
  0.02 back, and the next frame did it again — sixty times a second, growing
  to 0.09 as the two disagreed harder. The church's rule one step further: if
  what the frame's corrections leave is motion OPPOSITE to the motion the
  frame asked for, the frame is worth nothing and the body stays where it
  was. Walking square into a wall and not moving is simply correct.
- **AND A CORRECTION IS A LEAN, NEVER A JUMP** — the knight's own cap, which
  the player never had in here. From a standing start beside the furniture
  the three pushes between them moved the body **1.074 m on one frame**,
  which is sixty-five metres a second. `TAV_FIX` clamps the frame's whole
  correction to 0.09 m and the rest is paid next frame, so being ejected from
  a barrel is eight frames of being shouldered aside. It is skipped after a
  frame that was itself a teleport, where a big correction is the honest
  answer.
- **AND `pushOutOfKeep` TOOK THE SUM.** `keepWallPush` has known since the
  island went in that a wall is thirty coplanar triangles all pushing the same
  way and that summing those throws a body across the island; this one is the
  same wall drawn as CELLS and kept taking the resultant. At a 0.2 m cell a
  0.26 m body overlaps nine of them, so a straight edge of floorless ground
  pushed six times harder than it had to. Deepest first, ask again, four
  passes.
- **AND `tavEscape` IS A LAST RESORT, WHICH MEANS IT WAITS.** At a depth of
  0.20 on a 0.26 m body it fired whenever a shoulder was NEAR a wall — which,
  walking along one, is every frame — and walked you 0.14 m sideways each
  time. A body genuinely inside something is inside it by most of its own
  width and stays that way for a third of a second; a shoulder brushing a
  chair does not.

Measured after, the same 308 walks: **worst step 1.082 → 0.146 m (the cap plus
a stride), and of 72 reversals in 13,860 frames 68 are under 2 cm** — a
walking stride is 5.7 — against 2603 before. Standing still on 248 clear
spots the mean drift is 0.0066 m and the worst 0.10; the two spots that drift
further are the harness dropping the body inside a table, and it is walked
out. Both bodies dropped inside geometry still get out. The catacombs walk is
unchanged (zero stalls, worst step 0.079).

**AND THE SEA AT THE KEEP IS NOT A PLACE.** `updateKeep`'s `legal` refuses any
step onto a floor under the water (the shelf, or `S.sea()` where the grid was
never written), so the waterline is where the walk ends, the pier's edge is a
wall, and a jump off it lands back on the boards. Only a body already in the
water may move through it, so it can always climb out. Measured: west, east and
seaward off the pier all stop at the edge; boarding the boat still works; the
jetty under the hoist is still reached dry.

**AND THE HOIST WAITS AT THE BOTTOM.** It is built down, and arriving by sail
(and a restore at the pier, `keepIn`) parks it down; only the tavern's spots
and the keep's door park it at the top, because you came up it.

**THE KEEP'S FENCES ARE WHERE THE OWNER POINTED, AND THE P OVERLAY IS HOW.**
Two screenshots with no crosshair in them cost an hour of matching renders
and never found the second spot; one screenshot each with dev mode's P
readout (`feet`, `look`, `aim`) found both exactly — rebuild the camera from
`feet + playerEye()`, the look yaw and a pitch at `aim`, and the centre ray
lands on the aim to the centimetre. `KEEP_FENCES` is data in the island's own
frame: rock to hay bales, the bales to the waterline, rock to the hoist.
Their ends were found by walking out from the aim with the walk's own rules;
the hoist end stops a hand OUTSIDE the car's plan (a post inside it stands in
the shaft). They wear the island's own `Fortress` material with every uv laid
into the strip a pier plank samples (read off a raycast into the deck), posts
sunk 0.34 m with a lean and a heap of the beach's sand at each foot, and they
are built in `buildKeepIsland` BEFORE the wall index, so the rails are walls.
Two things that were not enough on their own: **a fence that ends at hay bales
0.74 m tall is a fence you walk round** — the walk steps onto the bales, and
standing on them your wall band is over the top rail — so the fence carries on
to the water and `KEEP_BLOCKS` refuses every fence line, and the line across
the bales, as a LINE in `updateKeep`'s `legal`, whatever height you are at;
and **an end post must take its height from the walk's floor**, not a ray from
above, or it stands on the top of the rock it meets and drags its rails up at
forty-five degrees. Measured: 56 walks from both sides of every line, jumping
every half second, 0 crossings; the hoist landing is still reached.

**THE SEA KEEP HAS AN INTRO.** The owner's `sea keep intro.wav` (8.2 s) is `assets/keep-intro.m4a` (`afconvert -f m4af -d aac -b 192000`), fetched and DECODED when you set sail (`loadKeepIntro`) and started on the frame the cut sets you on the pier (`playKeepIntro`, in `updateSailCut`) — a buffer rather than an `<audio>` element, because an element has to buffer before it can play and this starts under the black. It is on the music slider at `KEEP_INTRO_LEVEL` (2.0: the file is mastered about 11 dB under the other tracks) and sailing home fades it. Its `let`s live beside `lhEl` at the top: `applySettings` runs at module load and reads them — declared by the function, they were a dead-zone crash that took the page.

**THE KEEP BY NIGHT (`buildKeepLights`, at the end of `buildKeepIsland`).**
The moon key is silver and stronger, the rose rim sits BEHIND the tower as
seen from the pier (it lit faces you never see from where you land). The lit
WINDOWS are found by sampling the Fortress emissive map at every face and
clustering the bright ones: a halo and a warm pooled lamp each. LANTERNS on
posts step down the pier from the spawn toward the rock at alternating edges
(the walk grid's own boards), two more flank the keep's door (placed by a
wall ray, or they end up inside the recess). Soft MOONBEAM cones slant down
onto the tower, the terrace and the water; a moonlit MIST ring lies on the
swell round the island; and every lamp and window is REFLECTED in the sea —
the light mirrored across the sea plane and a shimmering streak drawn where
the eye's line to that reflection meets the surface, depth-tested so land
hides it. All additive, all `bwGhost`, nothing enters or leaves the scene.

**THE HOIST SHOVED YOU BECAUSE ITS CAR WAS STILL A WALL WHERE THE MODEL DRAWS
IT.** `buildKeepWalls` runs before `buildKeepLift` has lifted the car out of
the merged mesh, so the planks, bearers and rails (and the cargo taken off
it) stayed in the wall index at their drawn height, 13.5-15.2 m. Riding up,
the body band met that ghost as the car passed y 12 and the push threw you a
quarter of a metre sideways in one frame — "laggy while riding up". The car
and the falls are `bwGhost` now and the index is taken again after the lift
is built. Two more things came with it: a RIDER GOES WITH THE CAR
(`updateKeepLift` moves the camera by exactly what the deck moved, so the way
down is no longer a string of little falls — it trailed the deck by 14 cm),
and while riding any wall push is capped at 1.5 cm a frame, because the
static guide posts slide past a body standing at the car's corner. Measured
at nine spots on the car, up and down: worst sideways step 0.015 m (was
0.24), eye to deck 1.700 ± 0.005 the whole way. **And never put
`performance.now` back to the real clock after running a fake one ahead of
it**: time runs backwards on the next frame, and a NaN reaches the camera and
the audio params — that was every "NaN camera" in this round's harness.

**THE KEEP'S GULLS GO ROUND IT.** Every wheel there is centred ON the island
at 52-85 m (`KEEP_BIRD_R`), the flush off the pier goes out over the water,
and a flushed gull joins a wheel round the island through where it is.
Measured over ninety seconds: none nearer the island's centre than 52 m once
the flush is done. And the fisherman answers the chest key: "Looks like an
old chest key." The wedding ring is 4% a jar (was 6).

**THE HOIST'S CAR RESTS ON ITS LANDING, NOT IN IT.** The model draws a timber
landing under the shaft, sloped 2.5 → 1.9 m and the car's own size, and the
car was parked with its plank top a hand over the median of that slope — so
its framing, which hangs 0.53 m under the planks, stood down through the
landing on a diagonal. The car's underside is measured off its own triangles,
the landing's highest plank under its plan by raycast, and it stops level a
finger over the high end. Three things came with it: the car box carries
`stepUp` 0.82 (the step from the landing's high end is 0.74, over the walk's
0.62) and `keepFloorAt` honours it; the car is SOLID to a body under its deck
(`underCar` in `updateKeep`'s `legal`); and a step over a fifth of a metre at
the keep is eased over a few frames instead of snapping the eye up. A car
coming down on somebody standing on the landing lifts them onto the deck.
Measured: boarded from the high end, ridden to 16.15, eye glued to the deck.

**THE CRATE ON THE KEEP'S PIER** is the model's own, lifted out of the merged
`Fortress` mesh (`extractKeepCrate`, before the wall index is taken) and hung on
the breakables' door. Four things it cost, all general:
- **Read a piece's world matrix BEFORE you take it off its parent.** The first
  break removed the piece and then threw its sides from `matrixWorld`, which
  without a parent is the island's LOCAL frame: every board landed six km away.
- **A triangle belongs to the side of the box it is NEAREST, not the way it
  faces.** A slat's inner face points the same way as the opposite side's outer
  face; grouped by normal, each "side" was the size of the whole crate.
- **A side built standing lands standing** — the gib rule — so each is laid flat
  in its own geometry with the quarter turn put back on the mesh; and the boards
  are one-sided cut-outs, so the pieces get a DOUBLE-SIDED clone of the material
  (with `onBeforeCompile` copied: a clone drops it).
- **The deck under it is measured, not looked up.** The crate stands sunk a third
  of a metre into the planking, so the grid under it carries the crate's own
  bottom as a floor: the spliff went under the pier. A ray onto the drawn boards
  is the deck, the crate's storeys above it come out of the grid, and the deck is
  written back into its footprint (`deckKeepStoreys`) so there is no hole.
`keepCrate` / `keepSpliff` on the save. The keep already answers `bunkerFloorAt`
(`keepGroundAt`, while `inKeep`); **a harness's copy of `bunkerFloorAt` is a
snapshot of the first no-op** and always reads null.


**A FLOOR THAT IS DRAWN IS A FLOOR; NOTHING UP THERE IS A DROP BUT THE SHAFT (2026-10-14).** The owner fell
through "next to the entry door" (his screenshot: the terrace at the top of the hoist). Mapped at 16.1, 0.1 m
cells round `KEEP_DOOR` (drawn non-steep face within a step of the feet vs the grid's floor): a strip of planking
beside the door and slivers on the terrace's far edge were DRAWN at 15.7–16.1 over a grid floor ten metres down
(271 such cells) — `repairKeepStoreys` only puts back a level its neighbours carry. Two rules:
- `keepFloorAt` asks `keepDrawnFloor` whenever the grid's answer is more than 0.6 m under the feet (or absent),
  and a drawn face within a step wins. Every caller (the walk's `legal`, the push-out, gibs) sees the same floor.
  After: 1 such cell; 16 hands-off walks from the door, 4 s each, never lower than 15.96. The tavern shares it
  (`TAV_SITE`); 16 walks from its spawn by the entry door never dropped at all.
- `updateKeep`'s `dropBad`: on the ground and above `KEEP_Y + 12`, a move onto a floor more than a metre under
  the feet is refused unless it is the hoist's shaft (`keepLiftBox` ± 0.5), and a wall push that ends over one
  is undone (to the post-move spot, else `_preMove`). The island's rocks below drop you as before.
- The audit is in this session's harness only: `keepDrawnFloor(x, z, feet - 0.6, feet + 0.35)` against
  `keepFloorAt(x, z, feet + 0.05, 0.35)` over a grid; note the walls only exist after `buildKeepIsland`, which
  needs `keepWalk` — call `placeInKeep()` again once `keepState().walk`.

**`trustDrawn` — the drawn-floor rule is the keep's and the tavern's ONLY.** `keepFloorAt` is also the island's, the
castles', the catacombs', the throne room's and the dungeon's floor, and the rule went into all of them; it is now
behind `S.trustDrawn`, set on `KEEP_SITE` and `TAV_SITE`.

## The sea comes up round the sides, and a line under it (2026-10-16)

"make the water be raised slightly on the sides of the tavern up the beach so you cant walk around the back … its too
laggy back there and i lagged through the tavern again." (The owner calls the island "the outside of the tavern".)
Flooded from the pier with the walk's rules (`keepFloorAt` with a jump's 0.97, the three `keepHitsWall` heights,
`KEEP_BLOCKS`, a wall-near radius): with ANY body width (0.15 m) nothing reaches the back; with a POINT — which is what
the push-outs let you be, a frame at a time — there were three ways: up the east side over a rubble of rock 2–4 m high,
north from the bales and over the rocks at z 4.5 into the keep's open BASE at (−6.6, 2.1) and out of its far side
(the "through the tavern"), and the base the other way. A point squeezing past rock is exactly where the pushes fight,
which is the lag.
- `KEEP_TIDES`: two necks (east z −1.5 from the rock out to sea, west z 1 north of the bales) where the sea stands
  higher — 1.25 / 0.80 m, full across the middle half, easing out along it and seaward. `keepTideAt(lx, lz)` is asked
  by the walk's `wet` (ground under it is the sea, like the waterline), `keepWading` and `roomSubmersion`.
  Drawn by `buildKeepTides`: a patch per tide hung from `keepWater`, in its frame, with the island water's shader and
  its SHARED uniforms (one clock, one field); where the rise is 0 the patch sits 0.10 under the sea. The shore foam,
  which reads the field's old shoreline, is swapped for foam off each vertex's depth over the sand (`aDepth`).
- `KEEP_BACK_CUT`: one refused polyline west sea → along the west tide → down the side of the base → along the east
  tide → east sea, pushed onto `KEEP_BLOCKS` with a `top` (6.5): `keepBlockCrossed(…, feet)` skips it for feet over
  `KEEP_Y + top`, so the terrace and the storeys are untouched. The push-out may not carry you over a line either.
- The base is not reachable by any legitimate walk (0.15 m flood: 0 cells in it), so the cut costs nobody a place.
- Measured with the real walk (`setFallbackLook(true)`, `keys.KeyW`, `step`, a jump every 37–45 ticks, 900 ticks
  each) from 18 starts along both sides: 0 crossings, worst step 0.15 m. The tide is subtle on screen, as asked — it
  covers the low sand at the necks; the rocks still stand out of it.

## 2026-11-21: the hoist by hand, and his sound

"give the tavern lift the left hand animation also the item sound when used take out the claude sound": the hoist ("Raise /
Lower the hoist", `pullKeepLever`) is on the hand's reach (`HG_USE` 'hoist'); its synthesised lever clack and rope run-out
(`sfxKeepLever`), the creaks on the way (`sfxKeepCreak`) and the thud at the stop (`sfxKeepThud`) are no longer called —
`doorPick()` (his pickup sound) once, on the use, as every door and lift. `tools/keephoist.js`: hand out, the hoist going at
0.3 s, the only recording over the ride `pickup`.

## The pier's barrels and crates are the castle's (2026-11-28, `KEEP_STORES`, `extractKeepStores`, `keepStandIn`, `smashKeepStore`)
The owner: "change every crate and barrel … the ones outside the tavern to the ones from the castle and make them breakable with the same sounds".
- Found in the merged `Fortress` mesh by middle + triangle count (`tools/keepstores.js &pier=25`: barrels are 270-triangle islands, crates 108). Size alone is useless there: 580 "crate-sized" islands, nearly all masonry and roofing high up.
- Each is lifted out (`tavPiece`) and kept INVISIBLE in `keepWorld`: `buildKeepWalls` reads every mesh drawn or not, so the walls and storeys stay. A castle kind (`barrel2` / `crate`, `CP.kinds`, loaded here by `loadCastleProps`) stands in, sized to the box. The spliff crate (`keepCrate`) gets the castle crate too; its `prop.mesh` MUST be the stand-in, or a kick meets the visible stand-in as a plain wall and never breaks it.
- Break: `keepStandInBreak` (`shatterStore` with the castle prop's own skins + `cpBreakSound`), then the keep crate's grid work (`clearKeepStoreys` / `deckKeepStoreys`, walls rebuilt); a store stacked on it goes too. Saved as `keepStores` ids.
- `tools/keepstoretest.js`, `tools/keepkick2.js`: 8 lifted, 8 stood in, every one breaks to the real kick from an open side (70-180 boards each).
- NOT done yet: the beach crate (`buildCrate`), the wreck's stores (already break, own sounds), the lighthouse isle's, the sewer's, the drain room's, and the tavern's own crates (climb rungs to the gallery: replacing them breaks the route).

## The keep and the tavern on Jolt (2026-11-28, `JROOM`, `jroomBuild`, `jcharMoveCore`, `jcharSync`)
"The tavern and keep" (after the first castle and the beach). Each room's drawn model is a Jolt body the first time you are in it (`jroomBuild(key, root, skip)`: slabs on a timer, the fort's way) less what moves or breaks (`JROOM_MOVING`: door/gate/pivot/leaf/hatch/boat/lift/hoist/keepStore/keepCrate/hitProxy/shutter/window, by any ancestor's name; `bwGhost`; the site's `skip` materials). The tavern's door back to the keep (`tavKeepDoor`, in the scene, not the hall) is added as its own body. The keep's stores stand as a Jolt box each while they stand (`keepStoreBox`, removed in `smashKeepStore` / `smashKeepCrate`). Jolt's character takes the move (`jcharMoveCore(dt, stepUp)`); the walk's GRID still says where a body may stand — storey height, wet (the pier's edge into the sea is a wall by design), the hoist car's underside, block lines, the drop — keeping whichever axis it allows, else back (`jcharSync`). Riding the hoist is the old walk. Keep: keep a returned storey, not a boolean (`ok` in the tavern returned `true` and `groundY` went undefined: you fell through the floor).
- `jphMeshTris` rules learned the hard way: skip a mesh under a HIDDEN group (not only `o.visible`); make a face two-sided only if its material is not `FrontSide` (a one-sided face seen from behind is not drawn, and doubled it was a wall of nothing on the pier). The castle still passes `bodysweep` with that rule (0/9).
- `tools/jroomwalk.js &room=tav|keep [&at=door] [&only=jolt]` (needs `fallbackLook`; the tavern is entered by `tavdrink.js`'s `__tavSetup`, `ROOM_BACK.tav` dropped the probe from the sky): tavern eye-on-a-face 10 → 0, dead stops 860 → 656; keep pier 34 m → 115 m walked, eye-on-a-face 60 → 0; keep terrace by the tavern door dead stops 932 → 627, through 1 → 0, TRAPPED (no way out in 8 directions) 0 either way. Pier stops are almost all `wet` (by design).
- `tools/keepstorewalk.js`: the broken stores' footprints walked across; a probe ray that counts back faces (`jphRayStill` collides with backfaces) reports one-sided faces your movement ignores — not a wall.

## The rooms on Jolt so far (2026-11-28) — and the modes
- On Jolt: the first castle (`jcharStep`, Jolt's floor), the beach's rock masses (`JBEACH`), the keep (`lift` 0, Jolt's stairs at `KEEP_STEP`), the tavern, Castle XIII, the throne room, the catacombs, the dungeon (`lift` `JROOM_LIFT` 0.62: the grid owns every step). Each: `jroomBuild` once, `jcharMoveCore(dt, stepUp, lift)`, the room's own `ok` (the grid + its doors/bars/passes/outline), axis slides, `jcharSync`, its own `…LastFloor`/`…LastSpot`/`groundY`; its `…ClampPlayer` (a shove) runs the same step.
- Not yet: the cellar (its joists and stairwell ceiling lower the EYE — a capsule to the crown would bump them: give it a shorter capsule first), the lighthouse island and Elvédor's land (their own slope/steep/flank rules), the undercroft, bunker, dojo, whale, sewer, temple, drain, the wreck (its own Jolt eye guard), the dock.
- `tools/jroomwalk.js &room=…` (same seed old vs Jolt; THROUGH / eye-on-a-face / dead stops / TRAPPED in 8 ways): throne 2/12/301/2 → 0/0/170/0; catacombs 0/0/497/0 → 0/0/226/0; dungeon dead stops 293 → 204; keep terrace 1/0/932 → 0/0/606; tavern 0/10/493 → 0/0/473; Castle XIII 7/97/153 → 0/0/121.
- The owner's "going inside the tavern is just a black screen" and "im stuck again" came from a page loaded mid-edit (the tavern's `ok` returning a boolean → `groundY` undefined → under the floor; the stand-in crate in the keep's mesh; hidden groups' meshes; one-sided faces doubled). `tools/tavdoor.js` walks in through the door: black for ~1 s, then the hall.

## Closer to the sand wall; the well's zoom (2026-11-28)
- `playerCliffX`: the player's own clamp goes past `CLIFF_BLOCK_X` (kept for 50-odd other users) to the drawn face less 0.3-0.4 m at knee/chest/eye (`cliffFaceX`), `cliffTalusY` lifts `groundY` up the sand slope. `tools/cliffwalk.js`: x 14.7-15.4 (was 14.2), feet 0.3-0.48 up the slope, the eye never within 0.13 m of the face.
- A `cineWalkAway` zoom (the well man's stare) lets go on any movement key once you can move, not only after 0.7 m (`tools/wellwalkoff.js`; the reveal itself freezes you).

## 2026-11-28 (late) — falls on the pier and by the tavern's door
- "i fall through the ground here" (under the pier where barrel b2 stood) and "i still fall through the walls near the tavern door"
  (14 m down in the rock). A fresh load's floor round the stores was right (`tools/keephole.js &quiet=1` maps it before and after a
  load-style break); what was wrong:
  - beside b2 the pier's edge had grid cells with NO storey that the barrel stood in front of: `keepFillHoles` gives cells within 0.35 m
    of a broken store's box a storey at its floor ONLY where they have none (widening `deckKeepStoreys` itself laid a second floor into
    cells that had their own and trapped the walk 128 times of 133);
  - a push after the walk's step (`pushOutOfKeep`, `keepWallPush`, `roomEyeGuard`) could end over no storey, which sets the ground to
    `KEEP_WADE`: undone now (out of the water) in `updateKeep`, and `roomEyeGuard` keeps a push only over the room's own floor within 0.5 m;
  - `dropBad` held a step off a ledge only on the ground and only over 12 m: now in the air too, against the floor last STOOD on
    (`keepStoodF`), over 5.5 m (the terrace's lower levels by the door are at ~11).
  - Tried and dropped: refusing any push into the water (the walk trapped 24 of 50 at the pier).
- `tools/jroomwalk.js` gained `&at=pierend` (stores broken, at b2), a fall count (1.5 m in half a second) with the frames before it.
  Its trapped-spot test teleports the body round and puts it back with `camBaseY` only — the remaining "falls" it logs at the door
  begin in the air and may be that test's own; not settled.
- (2026-11-28, later) "BREAKING THESE CRATES AND WALKING IS GLITCHING ME OUT" (a still of the pier's end in boards): each store's break
  rebuilt every wall of the island (`buildKeepWalls`, 30-60 ms, more for a stack) and left ~80 loose boards (640 for the eight). Now the
  index keeps each lifted store's triangle ids by name (`byPiece`) and a break strikes them (`keepWallsStrike`: out of every height band),
  the keep crate's too; and the pier's stores break into four in ten of their pieces, each broken less (`shatterStore`'s `share`).
  `tools/keeplag.js`: all eight broken in 18 ms (was 259), 250 boards (was 640), walking through them worst 4 ms.
  `tools/keepcell.js` dumps the storeys where b2 stood before and after: deck height throughout; the only floorless cells are the pier's
  raised edge at x −2.0, as before.
- (later still) "I THINK ITS THE COLLIDERS OF THE PEICES OF THE BOXES …": nothing of the boards ever stopped the walk (only `updateDebris` reads `shBoards`), but walking through them kicked every one; the pier's stores' boards are `noKick` now — they fall where they fall and lie there.

## The hoist's jetty measured on the walls, not by raycast (2026-11-28)

`buildKeepLift`'s `jetTop` (the landing's highest plank under the car) was 280 `THREE.Raycaster` rays against every island mesh: 2.3 s
of the sail's cut frame. It is `keepDrawnFloor(x, z, landY − 1.05, landY + 0.75)` now, the same grid of points — the walls index is
built before the lift (and the car is 12 m over that band anyway), and its steep faces are left out, so the guide posts' sides never
count. Measured the same, 802.6923. The weld (`rep`) is cached per position attribute inside the call. `tools/keepsail.js`.

## 2026-11-28 — the keep's sea holds up what falls in (`jphFloatStep`, `JFLOAT`, `jphFloatFx`)
"DO 3". Before each Jolt step out of the castle (`jbsStep`), in the keep, every Jolt ragdoll part of a keep body and every room board
within 0.6 m of the water (`keepWaterAt`, the swell as drawn) gets Jolt's own `Body.ApplyBuoyancyImpulse` (a man 1.15, a board 2.0;
drag 0.9 / 0.12): `jr.wet` / `d.jWet`, and `jroomCatch` / the board catch never take one the water is holding. A splash and ripples where
a body goes in (over 1.5 m/s), a smaller one for a board. `tools/joltuse.js &room=keep&part=float` (`__jflOff`): kicked off the pier's
end — old, sank to 1.72 m under and was let go; now 0.36-0.41 m under while down, never let go. The beach's surf is still the old
ragdoll's and the gibs' floating (`jbsHere` keeps Jolt off wet sand).

## 2026-11-28 (night) — the pier's stores, all of it (`tools/keepstoresall.js`)
"THE NEW CRATES AND BARRELS OUTSIDE THE TAVERN HAVE BEEN CUASING ENDLESS ISSUES FIX EVERYTHING IVE SAID ABOUT THEM". One probe for all he
said: per store CLIMB (walk-up and run-up jumps from up to 3 sides), BUMP (a run into it), KICK (the real kick until it breaks); then the
boards 4 s on and a walk across every footprint both ways. Found and fixed:
- Boards hanging up to 0.66 m over the deck: a store's Jolt box (`keepStoreBox`) is the solid while it stands; boards of the store broken
  beside it slept on it, and its removal woke nothing. `keepWakeNear(box)` wakes every Jolt board and ragdoll part within 0.6 m as a
  store's or the spliff crate's box goes. (The stand-ins themselves were already out of Jolt's keep mesh — `keepStoreCP_*`, `keepCrateCP`
  match `JROOM_MOVING`; the group is also named `cpropKeepStandIn` from birth now.)
- The spliff crate broke when jumped onto or beside: `stompBreakables` skips `noStomp`, which the eight stores had and it did not.
- Climbing the barrels: `KEEP_AIR` (0.35) catches a floor that near the feet in the air, and a barrel's top is 1.1-1.25 m over the deck.
  `storeUp(x, z)` in `updateKeep`: over a standing store, in the air, its top is caught from `KEEP_STORE_AIR` 0.75 under it — and every ask
  AFTER the step uses it too (the push-out checks with the plain reach put you straight back off the top: the first try changed nothing).
  b0 0 → 4 of 18 tries, b2 3 → 7; b4's sides only reach 1.04 of its 1.4 (the floor round it), c0's 0 is the probe's run carrying past it.
- The first break was a 113 ms frame: `keepStoreSkins(kind)` works a kind's board skins out once, and `keepStoresPlace` queues
  `'keep stores <kind>'` warm steps that `debWarm` their boards' programs. Kick frames now worst ~22 ms.
- Not the stores: the stops and drops logged round b0 are a raised rock beside it (0.6-0.8 m over the deck, walk and drawn agree:
  `tools/keepfootprint.js &id=b0` maps the walk's floor against the drawn one before and after a break — the footprint is deck either way).

## 2026-11-28 (night) — out of the sea onto the pier is a climb, not a pop
"FROM RIGHT HERE WALK FORWARD AND SEE HOW IT GLITCHES" — wading west of the pier (feet −0.51 → the shelf at −1.95). `KEEP_OUT` lets you out of
the water onto a bank up to 2.4 m, and the frame's ease of a rise (`camBaseY` toward `floorLimit`) covered only rises under 1.0 m in the
keep: the pier's deck is 1.71 over the shelf, so the eye snapped up in one frame. In the keep the ease now covers up to `KEEP_OUT`, a
rise over a metre at `max(d·7·dt, 3.2·dt)` — about a third of a second, walking on. `tools/keepwalkfwd.js` (`&x&z&yaw`, `&fy` the feet,
`&run`, `&whole`): straight at the pier's side, 0.10-0.21 m a frame over ~15 frames, then on across the deck. `tools/keeppiermap.js`
maps the walk's storeys against the drawn floor (`#` agree, `o` drawn with no storey near, `~` sea, `^` storey with nothing drawn).

## 2026-11-29 — "you glitch into crouch and go through the peri" (the pier's west edge; `headOk` in `updateKeep`'s `legal`)
- His still at the pier's end (readout feet −4.57, −0.05, 11.70, look −2.79). `tools/keeppierend.js` (a fan or `&full=1` circle of
  headings from his feet, `&modes=walk,run,jump,slide`, every frame checked for the eye squashed or the feet under the deck): walking
  or running back-left to x ≈ −10, z ≈ 11.2, the feet went to −0.38 … −0.83 with the walk's own floor 0.09 the whole time (a debug hook,
  `window.__kgDbg`, at the end of `updateKeep`, says what the step stood you on).
- The cause: the model is drawn 1.0-1.4 m over the boards there (rays down: faces at 1.12-1.53 over the deck, the grid's storey roofs
  1.17-1.72) — an overhang whose underside is flat, so `hits` (steep faces at three heights) never met it and the walk let you in
  standing; then the frame's roof duck (`if (inKeep && keepWalk)` beside the undercroft's) put the eye at the roof less 0.22, 1.2 m
  over the deck. Your eye was in the boards and looked like a crouch.
- Now `legal` also asks `headOk`: the storey's own height (roof less its FLOOR, not your feet, so a jump through a doorway is never
  refused) must be at least `playerEye() − 0.03`, or at least the room you have now (so you always walk out from under one). Crouched,
  the eye is 0.85, so you can still crawl in. `__keepHeadOff` the old rule.
- Measured: from his spot 0 of 48 runs under (was 3; the one left is a jump down into the moored boat, whose floor is under the deck);
  `tools/jroomwalk.js &room=keep&only=old` with `&headoff=1` against without: falls 0 → 0, through a face 1 → 1 (the Boat, both),
  dead stops 459 → 421, walked 161 → 168 m, trapped 0 → 0.

## 2026-11-30 — the storm over the tavern's island; its torches; its dock song; the hoist's ropes

"change the tavern island to not be so happy and bright … a dark brooding island with storm clouds above it with the moon still out
and in the same place … casting an ominous light that cascades over the top of the tavern … not too dark … shadows make sense",
"make sure the torches … provide realistic light and it scatters correctly", "the rope hoist animation is horrible. the rope
texture just like spreads". (The owner's "tavern island" is the sea keep.)
- **The grade**: `KEEP_FOG` violet 0x2a1335 → slate 0x151b23 (0.017). `keepEnter`: the key over your shoulder grey and low (1.55),
  the MOON (`rakeLight` at `KEEP_MOON`, unchanged) the strongest light, cold silver 3.4 over the tower's crown; ambient/hemi slate.
  The sea (`makeKeepWater`) slate, its crest pale grey; `bwMistCol` (the keep's fog colour, `KEEP_MIST_GLSL`) a cold grey, ×1.75
  (×2.3 washed the whole island pale); the cloud banks, the mist banks, the mist ring and the wisps all off violet/pink/green.
- **The sky** (`makeKeepSky`): no aurora, no shooting stars, the milky way and stars only in the breaks; a heavy three-octave deck
  with a ragged BREAK round the moon (noise on the break's edge at two scales — a smooth one read as an eye), its torn edge silver,
  and sheet lightning far off in it (a 7.3 s slot, two flickers, one bearing of the deck — sky only, nothing lit on the island).
- **The moonbeams** run along `KEEP_MOON` now (they ran from the key light's position, over your shoulder), so they come over the
  top of the rock and the tower and down toward the pier; a fourth onto the water by the pier.
- **The torches** (`buildKeepLights`): there are no torches in the model — the cressets on the pier and the brands at the door are
  the game's. Their pooled light 0xff7a30 ×7.5, range 13, `lpAlways` 26; and a wide dim halo of the flame's own orange in the mist
  round each (`keepGlowPoints`, 3.6, k 0.18). Measured in `keepLook` (`&cams=torch:…`): the boards and the rock beside a torch lit
  in a warm pool that falls off to the grey.
- **The ropes** (`buildKeepLift`, `ropeLayMat`): each fall was the model's own section scaled in height, its map stretched four
  times at the bottom of the travel. It is a hemp cylinder of its own now (the model's foot, thickness clamped 1.4–3.4 cm, head),
  three strands whose lay is drawn in metres from the FOOT (`uv.y` = metres up from the foot, × the group's own y-scale in the
  vertex shader), so the line pays out through the head at its own size. `__bw.setKeepLift(k)` and `keepLook&hoist=1` for stills.
- **The dock song**: `LOOP_SONGS.keepDock` (see audio.md).

## 2026-11-30 (later) — the storm again, the owner's way: the game's moon, layered cloud, lightning over the island, fog, the squeak

"it should be a dark and strange place … storm clouds over top with a skybox where the clouds hold depth and there is lightning
in the sky … get rid of that bright light in the sky and do the moon like how it is in game and have the light coming from that.
it should be ominous and somewhat scary", "have a nice fog to the island too but not too much to where you cant see anything",
"add this sound effect to the rope pulley".
- **`makeKeepSky` rebuilt**: the BEACH's moon (its screen-space disc at `MOON_ANG_R`, the moon map, the terminator; placed per
  frame by the sky mesh's own `onBeforeRender` from `KEEP_MOON` into `KEEP_SKY_MOON`) with only its close halo — the wide bloom,
  the torn bright break in the cloud and its silver edge were "that bright light". Three decks at their own heights and paces
  (the desert's method), bellies near black, a thin moonlit edge only right round the moon (`pow(md, 24)`), drifting across it.
- **The lightning is the beach's** (`updateLightning` on with `inKeep`; strikes all round the island, nearer, every 12–32 s;
  `boltLight` ×4.2 and `boltAmb` ×2.0 there; its thunder as on the beach): the keep sky reads `skyUniforms.uBolt`/`uBoltLine`/
  `uBoltSeed` — the cloud round a strike lit from inside (×1.8 over the first try), the stroke drawn as the beach draws it. Probe
  `keepLook&bolt=1` (`__bw.boltStrike(dir, dist, thunderIn)`, drawn on the first pulse): from the side the storm behind the rock
  goes white and the island stands black against it. (The stroke is under a pixel wide at a 640 px still — it is the beach's.)
- **The grade**: the light over your shoulder a faint fill (0.75); the moon (`rakeLight` 3.6) THE light; ambient, hemi and the
  cliff fill with a cold green-grey cast; `KEEP_FOG` 0x121a1c. The far cloud banks were dark shapes cut out of the sky: fog-
  coloured now at 0.58. The sea's moon glitter threw whole white facets under the dark: spec ×0.3, the foam a grey.
- **The fog**: `KEEP_MIST_H` 4.6 m and `KEEP_MIST_D` 0.17 (the sea mist's scale height and density, were 2.9/0.13 in
  `animateFrame`), the haze 0.020; `bwMistCol` ×1.3. The island's foot in it, the tower plain from the pier's end.
- **The pulley's squeak** (`keepRopeSqueak` from `pullKeepLever`): see audio.md. Probe `keepRope`: ride 0 starts the 19.22 s
  buffer at 0.40, ride 1 at 9.80, each with the pickup sound.

## 2026-11-30 (late) — the whole dome, and the clouds alive

"make sure the whole skybox above the island is detailed and have depth", "make sure all the skyboxes move and the clouds move
through the sky in a seamless cycle … real … depth and life". Overhead the decks thinned to black and their bellies were the sky's
own black; and they only slid. Now: the deck scale doubled (overhead one mass had filled the dome), the threshold falls with
elevation (fuller overhead), four octaves of billow, every deck lit on its side toward the moon (a cold grey away from it, silver
close) over bellies dark but not black, the low decks hazed toward the horizon (and their fine octaves dropped low down — stretched
there they fanned out like rays), a ragged thin patch round the moon so its disc shows, veiled now and then. Each deck WARPED by a
slower field of its own drifting the other way (the beach sky's `skCloudRaw` trick), the low deck quickest. The clocks are
`performance.now()` — they never wrap, so there is no loop to see. `keepLook&motion=1`: the same views at 0/20/40 s of the sky's
clock. Frames 2.2–2.3 ms at the pier.

## 2026-12-10 — the surf, the island in the game's hand, the crossing rowed

**The surf** ("make sure the water at the tavern island also has the realistic physics just like the normal beach"). The swell
went flat into the rock with a painted foam band. `keepSurf` (GLSL, in `keepWaveGLSL`) / `keepSurfJS`: fronts whose phase is the
distance to land (`uField`'s blurred dl) so they run parallel to any coast, 8.5 m apart at 2.3 m/s (`KEEP_SURF`), a wobble along
the shore; each front its own size (a hash of its index); it shoals (×2.4 from 14 m in), its face steepening, breaks at
2.6 + 3.6·size m out and runs on as a foaming bore; a lace of foam lies in the surf zone. `vFoam` torn by noise in the fragment.
`keepWaveJS` adds it (the boat's bob asks with `noSurf`), so buoyancy and wading follow it. The water's grid went 84 → 230 (0.74 m
facets). Spray: `keepSurfSpray` — break-line points read once off the field (4-7 m from land, a texel in four, each with its way
in), a crash as a big front's crest reaches one at its breaking depth: ~1 a second near you (121 in 10 s at first — too many).
`tools/probes.js keepSurf` (&bright, &near=1&pi, &line, &spray).

**The textures** ("update all the textures of the island to make it match with the rest of the game"; taken as the tavern island,
the sentence's own). `keepLookMat`, at load before anything is uploaded: every map nearest-magnified, nearest-mip blended (the
game's `retroTex` look); 'Environment' (rock and ground) takes the headland's basalt triplanar (~3 m a tile), the heath where the
paint is green and level, the beach's own sand photograph where it is warm and level — as LUMINANCE only, each over its own
smallest mip (its mean), so the painter's colours stay; 'Fortress' a 35 % veil of the basalt's grain. Two traps: **a material
hooked once per mesh that wears it declares everything twice and does not compile — silently, because
`renderer.debug.checkShaderErrors` is off unless `&glcheck=1`**: the only sign is "WebGL: INVALID_OPERATION: useProgram: program not
valid" in the log (guard: `m.userData.keepLook`). And **the scan's ground is wound both ways** (a hit's world normal −0.9 on
level sand): level is `abs(n.y)`; sand is told from rock by hue (warm), not brightness (its dim parts were taken for rock).

**The crossing rowed** ("create a short animation and cutscene for when you set sail … a good scene of you on the water … with
the player rowing"; asked: first person, ~10 s, any key skips, open water; then "eerie with the grey clouds, sky, and moon … fog
on the water … the light/lamp back to the front of the ship … realistic … cinematic and movie like"; "make the music for the
island start fading in during the cutscene then when you actually land is when the beat kicks in with the drums").
- `updateSailCut` is three stages now: the black down; the crossing (`startRowCut` / `updateRowCut` / `endRowCut`, its own black
  at each end); the landing (`landSail`, as the old cut), its black lifting. Going out, the island is entered behind the first
  black (`placeInKeep`), so the crossing is rowed on ITS sea, under its storm sky, moon and fog, ~70 m out (`ROW.out`/`ROW.home`,
  inside the detailed water's 84 m).
- Drawn through `rowCam` (`_cutCam`; 72° — the game's 105 bent the boat round you); the water's `uCamPos` reads it. The island's
  walk keeps running while frozen and moves the main camera, so the crossing never drives `camera`.
- The boat: the keep's moored boat cloned INSIDE a carrier (resetting the clone's own turn put her length on x: half beam 2.57);
  her shipped oars cut out of her fittings' copy (485 triangles, the pack's band); measured: bow by her lantern, sole by the
  first ray down, gunwale AMIDSHIPS (her box's top is her stem post: the grips went over your eyes). Oars of the wreck timber in
  three groups (yaw at the lock, dip, feather); the stroke 2.55 s, drive 40 %; the rower faces aft, leans; forearms (wrist to
  elbow only — run to the shoulder they were planks across the view) and fists on the grips; the eye 1.25 over her floor.
- Going out, the last 3.4 s look over the shoulder at the island and the moon. Splash and `sfxOarDip` at each catch, drips and a
  creak at the release; one far `boltStrike`.
- The lantern lit: the beach boat's own idle `l4` light (virtual, pooled: moved and lit, nothing added), glass flickering, a
  halo, the keep's reflection streak for one moving lamp, its warmth in the fog. The fog: three drifting noise discs on the swell
  round the boat, thin at your gunwale and far off. **`hallKeep`**: `cullWorldInHall` hides, once on entering a room, any scene
  child whose ORIGIN is 1.5 km from the camera — the fog group and the streak stood at the world origin and were never seen.
- Letterbox bars (11 vh) and the HUD hidden (`body.bw-cine`). Any key or a click skips (`rowSkip`).
- The music: `loopSongPlay` takes `L.sync = { drop, at }` — the file's `drop` falls at context time `at`: begun that far in, faded
  up over the time left. `KEEP_DOCK_DROP` 23.79 s (the island song's drums: its low band 3k → 17k, measured off an afconvert WAV).
  And the landing's hold is what is left of the song to the drums (`sailHoldNow`, 0.6-2.8 s): frames are not the audio clock.
  `tools/musictest.js keepSail`: mid-crossing playing, at the landing's first light 23.84 s. `tools/probes.js keepRow`
  (&home, &at, &skip).
- Refined the same day ("there is water that appears in the boat while sailing … the animations arent smooth … get rid of the hand
  and arm models"): the keep water discards inside her plan (`uBoatA`/`uBoatB`, a tapered ellipse, set each frame, off at the end);
  her height follows the swell at rate 9 (it trailed at 3.2 and a crest came through her floor). The stroke is one smooth phase
  `u = p + 0.6(1 − cos 2πp)/2π` (drive a third), the sweep a cosine, dip/feather smoothsteps of a sine, run and lean the same curve.
  The arms and fists are gone. And a comment written mid-line had swallowed `rowCam.updateProjectionMatrix()` — the 72° lens was
  never applied. `keepRow` logs SMOOTH (second differences of the eye, its turn and an oar): eye p99 5.9 m/s², oar max 9 rad/s²,
  no spikes over p99.
- Longer ("make the scene play out longer and have the music play through til the drums kick in in the actual song"): going out the
  crossing is the song's own first 23.8 s — `ROW.out.D` = 23.79 − 1.4, the song begun from 0 with it (`sync.fade` 6 s up), the
  landing's hold the 1.4 s left to the drums (`sailHoldNow`). Home 15 s. She is rowed on an ARC round the island (`rowArc`: angle
  and radius from → to, r 74 → 59, inside the detailed water; a straight pull that long ran into the rocks), her pace the arc over
  its time (~1.7 m/s); the head turns to the island's middle (`ROW.*.look`: half way, 0.65 of the turn; going out, over the
  shoulder for the last 4.2 s). musictest keepSail: 6.23 s of the song at 6 s in, 23.84 s at the landing's first light.
- Smoother and the fog wall ("make all the scenes animations smoother and more cinematic. i want there to be a wall of fog that parts
  to unveil the island when you look back"): the boat feels the swell averaged over her hull (six samples), pitch/roll at rate 1.8;
  the camera FOLLOWS the boat and the head through a damped spring (place 1−e^(−10dt), turn slerp 1−e^(−6dt)); head turns on a
  smootherstep over 2.4 s. Measured: turn acceleration p99 3.2 → 1.7 rad/s². The wall: a ring of fog r 49 round the island
  (`buildRowFx` `wall`, a 60 m open cylinder, billowing noise in arc-metres and height, thinning to nothing by 58 m), its gap at the
  angle she ends going out (`uPartA`) opening over the last look (`uPart`, smootherstep over 3 s from end − 3.6 s), the torn edges lit;
  coming home it stands open where she sets off and closes from 6.5 s. Seen edge-on it fades (`|n·v|`): the ring's outline drew a
  ruled vertical line down the sky.
- The pier's stores by the moored boat (b2, b3, c0) are carried to the pier's west edge (`KEEP_STORES[].to`, `moveKeepStore`: the
  old footprint made plain deck as a break leaves it, the lifted piece — still their wall — and the box moved). The spliff crate
  (`keepCrate`, x −4.5..−3.5, z 32-33) is its own thing and is where it was.
- The water ("still very pixelated and dont flow like real waves. the water looks plastic"): every facet was lit flat off its own
  triangle (`dFdx` normals) with highlights drawn as hard strokes — that was the plastic. Now: the slope off the wave field itself in the
  vertex shader (`keepH` ±0.25 m, smooth `vN`), each point slid toward its crest (Gerstner-like, `g·1.1/(1+2.5|g|)`), eight short
  wind waves' exact slopes on top in the fragment (`keepRipple`, faded out by 70 m before they shimmer), a Fresnel mix of a dark body
  (lit 0.55-1.1) with the reflected storm sky and the moon (`uMoonSky` = `KEEP_MOON`; its sharp glint only past 14 m), light through
  a crest's back toward the moon, a soft broad sheen; the shore's fizz is torn noise, not crossed sines.
- 2026-12-11, with photographs of islands in mist ("the fog currently just looked like a white cloudy wall and not like fog … dynamic and
  reveal itself cinematically"; "make sure things read as natural with no real refined or human made shape"): the ring is gone. Fog is
  150 soft BANKS (`buildRowFx` `wall`, instanced billboards, wide and low, churning value noise faded at the rim, thinning into the water
  and near the eye), mostly low; on the reveal the ones near the line of sight move out and aside and thin (the high first), leaving the
  mist lying at the island's foot. The low discs round the boat thinned (seen low they lay as pale puddles).
- The keep's water: the wave slope per PIXEL (`keepHF` ±0.12 m in the fragment, inside 150 m): a per-vertex normal drew the triangles.
  The keep's sand (`keepLookMat` Environment): wet and glassy up to 0.85 m over the sea, a swash edge that comes and goes with lace on it.
- The pier's stores sat on the walk grid's floor and floated: now on the DRAWN deck (`keepDeckDrawn`, rays through the island's boards at
  the middle and four corners, the median), kept as far over it as over the deck they came from, x −6.05. The spliff crate went too
  (`KEEP_CRATE_TO`, `moveKeepThing`, its cx/cz/top moved with it).

## 2026-12-11 — the landing stage level, the crossing a reveal, the song played out, no lost frames

The owner: "these two parts arent level with eachother so the player gets stuck on it" · "look left first into the ocean then around
at the island which then the fog will start to part and you will see the tower of the tavern looming and the dock will be revealed" ·
"when you go back on the ship have the player watching the island as it disappear back into the fog" · "no loss of frames between
transitions" · "let [the start before the drums] play out in the scene for the whole time and sync it so when the drums come in you
are on the dock".

- **The landing stage was five tilted, sagging deck sections** (keep-local z 31.55–35.3, x −7..−2), −0.15 to −0.40 against the pier's
  −0.064: a 32 cm riser at the join that `keepHitsWall` read as a wall (`ny <= 0.55`, `hi − lo >= KEEP_WALL_MIN`), and a 9 cm step at
  z 33.1. `levelKeepLanding(root)` (in `loadKeep`'s callback, right after `keepWorld.add(root)` — so BEFORE the walk field, the walls
  and `extractKeepStores` read the mesh) welds the 'Fortress' mesh's vertices in the box into pieces (union-find on shared positions),
  calls a piece a DECK when it is long in x (> 3.5), thin in y (< 0.25 — at 0.45 a 0.39 m brace was taken for a deck and poked up
  14 cm) and has ≥ 40 vertices, and lifts each deck by `keepLandY(z)` minus a linear fit of its own top: the stage runs −0.075 at the
  join to −0.13 at the boat end, one plane. The braces and posts under a deck ride with it, weighted by height (`smoothstep(y,
  −1.1, −0.6)`), and any of them left above the new deck is clamped 3 cm under it; the pier side is untouched. Normals are NOT
  recomputed — shared vertices would round every hard edge — only the bounds. The walk cells over it are given `keepLandY` too.
  Measured: walk floor −0.121 → −0.06 with no step, and `keepDockStep`'s `WALK up` lanes pass at x −6.5 and −5.4 (the spawn lane);
  the walls it still reports at x −4.6/−3.8/−3.1/−2.5 are the stores on the stage. The stores were re-seated on the new deck.
- **The crossing out is 28 s and cued** (`ROW.out.cues`, eased with smootherstep, `R.lookK` holds the cue): aft, then the SEA
  (aft − side·1.3: `side` is the island's hand, so the sea is the other — left going out), then the island, the TOWER
  (`ROW_TOWER`, the crown measured at keep-local (0.2, 82.1, −0.2); pitch clamped to 0.5), then the DOCK (`ROW_DOCK`). The banks part
  from t 14.5 over 7 s (`ROW.out.part`), the high banks first (the tower comes out of them looming) and the low after (the dock).
- **Home (20 s) watches the island the whole way** (tower → island) while the banks close, the low first, and from t 9 THICKEN
  (`WU.uK` × up to 2.5) and come down onto the water (`uLow`: the shader's height fade drops by 1.5 m), and the island's own fog goes
  0.020 → 0.058 exp2 and half-way to the banks' grey (`_rowFogGrey`). At the keep's near-black fog colour the fogged island read as a
  black cut-out against lit banks — it has to go INTO the banks' colour to vanish. `updateMood` steps aside in rooms, so this is read;
  `keepLeave` restores the beach's fog at the landing.
- **The song**: `LOOP_SONGS.keepDock.sync = { drop: KEEP_DOCK_DROP, at: now + D + SAIL_LAND_HOLD + SAIL_IN + SAIL_DRUM_ON }`, so its
  intro begins ~6.5 s into the crossing and plays whole; the drums land `SAIL_DRUM_ON` (0.5 s) after the landing's black has gone.
  `sailHoldNow` re-measures the song at the landing (0.4–2.8 s) and absorbs small slips. `tools/musictest.js` `keepSail` checks the song
  at t 10 (was t 6, now before its first note) and wants 23.79 − SAIL_IN − SAIL_DRUM_ON at the first light (`__bw.sailTimesS`).
  NB a local named `want` in that scenario is a TDZ crash — the scenario already has a `want` map.
- **No lost frames.** `buildKeepIsland()` was 1,012 ms on the frame the crossing began (stores 324, storeys 172, boat 117, hoist 114,
  crate 105, ground 59, fences 43, walls 31+27, lights 20). The loop caps dt at 0.05, so the crossing's clock fell a second behind the
  audio clock and the drums would have come early. Now `KEEP_BUILD` is a list of steps and `buildKeepIsland(true)` runs one per frame
  under the sail's full black; `placeInKeep` gets a frame of its own; then `warmRowSet()` compiles the boat, mist, reflection, halo
  and banks with `compileAsync` (black held ≤ 1.5 s until it lands; the first crossing of a page pays it — home too, after a load on
  the island). Only then `startRowCut`, which sets the song's sync. AND because `placeInKeep` now comes frames before the row, the
  song's trigger (`kdOn`, inKeep) would start it UNSYNCED on that frame — 6 s early — so `kdOn` is false under the black until the row
  or the landing has begun. Measured in the pane (real rAF): out, every frame > 25 ms under full black; the row ≤ 39 ms (two single
  dropped frames, one with the random far flash); the landing ≤ 20; home, the black, row, landing and beach all ≤ 23 ms.
## 2026-12-07 — the invisible wall at the pier's rubble, the spliff on the pile (`KEEP_SEA_OPEN`, `spliffPileTop`)
The owner's still at the spliff crate's boards west of the pier, readout KEEP feet −9.11, −0.31, 33.23: "walk from right here i
told you to fix this i hit something invisible. fix every glitch involving these crates", and "make this spliff seen in the
rubble it should be shown over it".
- **His spot is IN THE SEA** west of the pier (the drawn sea's top −1.07, the shelf −1.95), and every invisible stop there was
  the walk's `wet` rule: a stride from dry to wet was refused, so the pier's edge was a wall you could not see. `legal` and the
  Jolt `ok` both read `(wasWet || KEEP_SEA_OPEN || !wet(s, x, z))` now; `var KEEP_SEA_OPEN = true` (after `keepStoodF`).
  After: no invisible stops from his spot (`tools/keepinvis.js`: the keep placed dev off, the crate broken by the real path,
  his floors mapped through Jolt and the drawn meshes, a fan walked, each stop with `__kwWhy`'s reason — 'no storey' / 'wet' /
  'wall sweep' / 'block line' / 'under car' / 'drop' / 'head room' — and what Jolt meets ahead at knee/waist/chest). The
  walk's param is `&secs` — `&s` is probe.html's own (`s=evalFile`) and ran every walk 0 frames.
- **The spliff lands ON the boards.** `smashKeepCrate` pushes `spliffRests` ({w, floor, t}); `spliffPileTop(w, floor)` asks
  `boardTopAt` (a ray down through each `shBoards` box, d.pos/d.q/d.h) at the middle and ±9 cm along the spliff's yaw, and for
  4 s each rest eases y to the pile's top; `updateSpliffPops` lands the pop on it.
- `keepstoresall` (dev off): every store breaks on a kick; b4's climb 0/18; 84 "blocked stops", mostly b0 beside the standing b1
  and the rock; 42 boards "floating" near b0 sit on the raised rock (fine); kick worst 60 ms. Seven falls over 1 m — off the
  pier into the sea now that it is open.

## 2026-12-11 — the invisible thing on the dock, the plants walked through, the torches
- **The dock's invisible hit** was a struck wall piece: `wallsStrike` sets a piece's ylo/yhi to −1e9 and some readers tested only the
  footprint. `wallGone(W, id)` (yhi < −1e8, declared before `wallsStrike`) is skipped in `siteBladeHit`, `siteRay`, `tavFloorMat`,
  `siteFloorSurface`, `keepDrawnFloor` and `tavRayAny`. `tools/keepbroke.js`.
- **The plants**: their cards are on the keep's stone atlas (alpha-tested, two-sided), so the name rule could not drop them.
  `cutTriMask(o)` reads the map's alpha (`cutTexAlpha`, a 512 px readback, cached) and masks a triangle out where two of its three
  corners are cut away; used by `jphMeshTrisG` and `buildKeepWalls`. TRAP: the Jolt copy was built the frame you arrived, before the
  atlas decoded — every leaf solid. `jroomBuild` now waits (`_jrWait`, up to 6 s) while a visible alpha-tested map has no image.
  `_cutStat` counts (`__bw.cutStatS()`): 5,997 jolt / 11,996 wall triangles masked. What still stops you there is a stall's real beams.
  `tools/keepplants.js`, `tools/keepinvis.js`.
- **The torches** ("they look ai"): `torchSheets(fires, smokeK)` — per fire three torn flame sheets and a smoke sheet, billboarded,
  merged, on `KEEP_GLOW_U.uTime` with a gust. `keepFirePoints` now draws every fire of k ≥ 0.5 with them (its old point flame kept for
  candles, `keepFirePoints0`), so the castles', the throne room's and the braziers' fires changed too. The pier cressets rebuilt as forged
  cages (`cressetBar` tubes, rings, coals and billets on `emberWood`); the door brands with a back plate, nails, arm, scroll and ring.
  `tools/keeptorch.js` (stills `kt*`). The door brand's rag head was still pale in the last still — check before calling it done.

- **The invisible wall walking forward on the pier by the boat** (2026-12-11 later, readout KEEP feet −3.72, −0.31, 33.03, look −1.57: "walk
  forward on the dock there is an invisible fucking wall ... ive said take this out so many prompts"). `__kwWhy` said **'head room'**: the
  packer baked the pier's barrels into the walk grid, and with barrel b2 broken the deck's storeys round it still carried its ROOF (0.82-0.87
  m over the boards, cells up to 0.2 m outside its box) — so `headOk` refused every step. `liftKeepRoofs(box, floorY, topY)` (called by
  `smashKeepStore` and `smashKeepCrate` beside `clearKeepStoreys`, so a restore's breaks do it too) lifts any roof no higher than the store's
  top within its footprint + 0.45 m to the storey above (or 99). From his spot (`tools/keepinvis.js&x=-3.72&z=33.03&fy=-0.31&break=all`, which
  now also prints the cells along +x): 0.02 m walked -> 10.4; a full fan of 16, 0 stops.

## 2026-12-11 — the crossing on the audio clock (after the merge)
After merging main (the keep's torches, the castle, the Scourger's poser) `musictest keepSail` went out of step: at the landing's first
light the song stood at 23.4-23.9 s, wanted 22.54. Nothing hitched (`__bw.lag()` during the sail: nothing over 34 ms); the frames were
just slower with the far rest coming in behind the crossing, and a frame's dt is capped, so `rowCut.t` fell behind the song — more than
the landing's hold (0.4-2.8 s, `sailHoldNow`) can give back. First fix, dt straight off `audioCtx.currentTime`: in step, but it JOLTED
(`keepRow` SMOOTH eye p99 201 m/s², was 5.9 — `currentTime` moves in bursts, and the probe's fake clock doesn't follow it at all).
Now `updateRowCut` keeps the frames' dt and, only while it has fallen behind the song (`R.a0`/`R.ta0`), runs up to half again faster in
proportion to the lag (lag / 0.6 s): smooth (p99 4.2-4.7), and keepSail 22.58 s, PASS. (The same suite's `kingEnd` and the three `scourger` scenarios fail on origin/main by itself — c9ccb42's
— with the king left in `fight` and the Scourger in `descend`: not this merge's.)

## 2026-12-11 — the waterline the beach's way, the oars in her rowlocks, the song begun sooner
- **The waterline** ("make sure the water at the island has the same type of look as the one on the actual beach. especially on the
  water edge", with a still of a pale flat sheet cut straight against the sand). The keep sea's shore was an even foam colour over the
  last 1.6 m (`band`·`fizz`) and its bore (`vFoam`) painted white up to 0.92: a pale ribbon. Ported the ocean's NOT A RIBBON
  (beach.md 2026-12-11): the bed in the shallows with drifting light (`clearK`, mixed into `body` under the sky); water heaped near the
  shore or foaming (`faceK` from `vH` and `vFoam`) dark, green through it, streaked down the slope, its share wandering along the shore;
  the white torn into it in rags; the last 3.2 m the bed through thin water in patches with torn lace. The noise is laid in the
  SHORE'S frame (`sq`: along it and out from it, off `uField`'s gradient) — round blotches read as cow print until then. `kVn` is the
  shader's own 2D value noise. The tides' patches swap one line, `float shD = ds;` → `vDepth * 5.0` (their old `band`/`lace` replaces
  are gone with those lines). `tools/probes.js keepSurf` with `cams=` from the surf points (`p + dir·8`, looking along the shore).
- **The oars in her rowlocks** ("the oars arent even in the oar holes that are provided in the boat model"). `rowboat.glb` is GZIPPED
  (read it with `gzip.decompress`). Her fittings' welded pieces (`tools`-less: components by index + position weld) show ONE pair of
  ring rowlocks on the gunwale, x 0.35-0.58, the ring y 0.78-0.93, z ±0.93-0.98, and thwart knees at x ±0.72. The lock was a guess
  (0.86 × half beam, under the gunwale, 0.3 m abaft her middle — 0.7 m aft of the real ones). Now `yawG` is the ring's middle
  (0.455, 0.855, ±0.955) through `fit.matrixWorld`, the oarsman on the thwart at x 0.72 (`seatZ`), the inboard length her beam at the
  locks less 0.17 m. `keepRow &side=1` adds a still from outboard of the near lock at each `&at=`.
- **The song sooner** ("have the music start to fade in quicker in the cutscene but keep it so the beat drops when you get on the
  dock"). The crossing (28 s) outlasted the song's way to its drums (23.79 − hold 1.0 − black 0.75 − beat 0.5), so it was held back
  6.5 s in silence. `ROW.out.D` 22.5 (cues and `part` ×0.80): begun ~1 s in as the opening black lifts, `sync.fade` 2.5 s. musictest
  keepSail now also wants ≥ 8 s of it played 10 s in: 9.05 s, landing 22.59 s, PASS.

## 2026-12-12 — the dock's invisible boxes, the lines in the textures, prints, wading, the crossing's fog, the lag
- **Stuck on invisible boxes on the dock.** `moveKeepThing` moved a piece's mesh but not its `tavPiece` matrix (`matrixAutoUpdate =
  false`), and left the old `keepWalls` index: the walls stood where the thing USED to be. Now it premultiplies `T.piece.matrix` by
  the move (`_mkMove`) and drops `keepWalls` so it is rebuilt. Ask both whenever a keep thing is moved after load.
- **Lines on every texture (trees, rocks, dock).** The procedural look maps tiled a narrow strip at an angle; `keepGrainMap()` (its own
  seed, `mulberry32(7711)`) is made in the warm step 'keep look maps'. Checked: `uKRock` 256², `uKGrass` 512².
- **The island song only on arrival** (not again out of the tavern): the loop-song line `L.spent = false` is not reset for
  `keepDock` while `inKeep || inTavern`. musictest `keepDock` checks "out of the tavern again".
- **Footprints on the island's sand** (`keepPrint`): `buildKeepWalls` records each Environment floor face's uvs (`env`); 
  `keepIsSand(x, z, feet, reach)` reads the ground's map on the CPU (`keepGroundTexel`, a 256² copy, sRGB→linear, flipY) at the
  point and runs the shader's own sandy-by-hue formula. **The material named 'Sand' is NOT the beach** — it is the hidden seabed
  caustic sheet (`visible = false` in loadKeep) and still in the walls index: skip it. Prints: an InstancedMesh of 64 under
  `keepWorld`, a NEUTRAL grey copy of the foot map with alpha ×2 (the beach's own map read faint and bluish on this sand).
- **Wading a foot deep and no more** (`KEEP_WADE_MAX` 0.32 under the sea's mean; `keepWaterDepth`; 'too deep' in `legal`, the Jolt
  `ok` and `__kwWhy`). **Every splash in every room had been culled**: the waterFx Points sits at the origin, and `cullWorldInHall`
  hides anything 1.5 km off — `userData.hallKeep = true` now. And `uMoonK` was 0.15 in any room: 0.7 in the keep.
- **…and it leaked** (the owner, the same day, with a still at the waterline: "put an invisible wall like you did for the actual beach
  walk"). `tooDeep` refused a step past the limit only when it went >1 cm deeper than the frame before — a walking frame on the
  island's gentle sand goes down less than that, so you crept out a centimetre at a time. **A tolerance against the LAST frame is a
  ratchet, not a wall.** Now past `KEEP_WADE_MAX` only a SHALLOWER step is let through, and the pushes after the step (`pushOutOfKeep`,
  `keepWallPush`) are asked too (undone to the step, else to where you stood). Measured by walking out (straight, ±40°, sprinting)
  from 24 points round the island: `tools/keepwade.js`.
- **…and the real leak was the floor, not the step.** Off the grid's sand the island's ground is its drawn seabed — the HIDDEN 'Sand'
  sheet (−1.26 down to −4.13; the bed under the shallows, not only the caustic layer) — over the shelf the grid calls the sea
  (`S.sea()`, `KEEP_WADE` −1.95, `sea: true`). `keepFloorAt` asked the drawn faces only while the grid's floor lay more than 0.6 m
  under the feet: wading down the bed to −1.35 the shelf came within 0.6 m, the rescue switched off, and the body DROPPED onto the
  shelf where it stood (no step taken, so no wall asked) — chest deep, then free to wade the shelf. Now over the sea's fallback the drawn
  bed is always asked (`best.sea ||`, and no 0.3 m margin there). After: 96 walks (24 points × straight, ±40°, sprinting), the deepest
  0.32 m. **`__kgDbg` (the floor the walk itself stood you on) is the truth — a probe's own `keepStandableS` with a guessed feet height
  read 0.88 m where the walk stood you on 0.2.** And a probe's hooks go on the GAME's window (`w.__kgDbg`), not the probe page's.
  `__bw.keepDiagS()`: inKeep, the walk grid, Jolt, wading, the lift.
- **The crossing's fog against the water** ("too plastic … they just cut in and out of each other"). The keep sea has a wind chop now
  (`keepChop`, six waves of 4-14 m, faded out past 120-260 m) and glints (`pow(dot(n,h),700)`, a noise mask, near only); the sheen
  0.35 → 0.28. The mist sheets: thinned to nothing near water (`kwH`) and near land (`uField`), out to 34 m not 66 (past that a
  level sheet met the rocks in a ruled line), and **gone where seen edge-on** (`|vW.y − uCam.y| / d` under 0.035-0.16): from the low
  boat a level sheet near eye height is a hard pale line across everything behind it — the banks are the fog at that range.
  `tools/probes.js keepRow &hide=1` re-renders each shot without each of mist / wall / halo / refl / sea (`row_<t>_no<name>.jpg`).
- **The island's lag was its sky** ("lagging very bad on the island"). At the owner's 3440×1440 (0.62 → 2132×892 buffer) the storm
  dome cost 5.4-11.5 ms of GPU a frame of 12-19 (interleaved on/off, `readPixels` sync): three decks of ~13 five-octave HASH noises a
  pixel, drawn FIRST under everything. Now: the beach sky's texture noise (`SKY_CLOUDS_T`, `bwSkyTex: BW_NOISE_U`), `skF3` (three
  octaves) for the warp and the masses' low terms and the rim's offset sample, the fine detail only above y 0.06, the strike's term only
  while a bolt is lit; and the dome on the far plane (`z = w·0.99999`) drawn LAST of the solid things (`renderOrder 1e6`) so covered
  pixels are thrown away. 1.6-3.1 ms (`tools/keepgpu.js`). The look: the same decks, a little softer streaks. The tavern's draw at that size 7-12 ms;
  its brawl (every patron, heavy blows, 45 s ×3) had no game frame over 50 ms.
- **The sound cutting out mid-fight: not reproduced.** The brawl listened to (`audiowatch`, real time, null sink, 40-60 s, ×4): the
  context running in every sample, master never silent, no non-finite params, 129-143 nodes/s (the old cut-out was ~1,500 in 0.7 s),
  the tavern's tune playing to the end (`tools/tavaudio.js`). Next time ask for `__bw.audioDog()` from his own tab.

## 2026-12-14 — the spliff crate off the post ("this carte should not be clipped through this post on the dock")
- At `KEEP_CRATE_TO` (−6.05, 27.15) one of the island's own posts (in the merged `Fortress` mesh, x −6.2..−5.7, z 26.7..27.2) stood up
  through the crate to 0.87 over its 0.74 top. `tools/keepcratepost.js`: the island's drawn vertices inside a footprint over the deck,
  then spots round it that are clear, on boards at all four corners within 0.12 of flat, and off the stores. Moved to (−6.05, 25.90),
  1.25 m south on the same west-edge line (0.13 m from the post).

## 2026-12-14 — spray only off the rock, the oars in the water, the sea fog, the high fog lifting, the lightning seen
- **Splashes in open water** ("random splashes happening like the waves are hitting something in the water which makes no sense … the
  water should be splashing on these rocks sometimes when the waves hit them"). `keepSurfSpray` burst a `waterCrash` on a break line
  4-7 m out from land, in open water. Now only off ROCK in the sea (`keepRockFind`, once, off the walls index): every steep
  'Environment' face that crosses the sea's level (its `ylo` under sea − 0.15, `yhi` over sea + 0.35), its waterline sampled every
  ~1.3 m (deduped on a 1.3 m grid), the way out to sea off the face's own normal (the side the land's distance grows on — the scan is
  wound both ways), dropped where there is no open sea in front (a cleft). A point fires when a surf front's crest reaches the water a
  metre out (`keepSurfJS`: a new `k`, `e` 0..0.9), the bigger fronts (`s` ≥ 0.68), nine in twenty, and a budget (`KSPR`: 1.6 a second,
  4 banked) — the crash thrown INTO the face (`-out`), up it and back. `keepSurfJS` sets nothing past the surf's reach: clear `_kso.e`
  before each ask or the last point's answer is read. `__bw.keepRockFindS()`.
- **The oars** ("make the splashes from the oars in the water better and more natural looking"): a ring of drops at the catch and a
  smaller one at the release is gone. `oarWater(O, dt, inW, bvx, bvz)` per oar per frame off `inW` (the stroke's own blade-in-water
  curve): the CATCH a chuck of drops up and toward her stern and a low lip of white; the DRIVE a boil behind the blade (slow drops, low
  white spreading every 0.09 s); the RELEASE a curtain of drops off the blade along its way out, a sheet, and the PUDDLE (three wide flat
  whites spreading, 1.1-1.7 s); the RECOVERY drips off the tip for 0.9 s, fewer as it dries, with the blade's way on them. The plunk and
  the drip sounds once for both oars. `startRowCut` clears each oar's memory (`lp`, `inW`, `dry`): the last crossing's blade position
  read as a 60 m/s throw.
- **The sea fog** ("a low fog across all the water around the island … as you look out over the ocean there is a cinematic low fog"):
  `keepLife.seaFog`, 300 low wide banks (20-70 m wide, a fifth as tall) on open water only (`keepFieldAt`) from 22 to 340 m out (`r = 22 + rnd^1.5 · 320`: more near — uniform in r they lay as one pale band on the horizon), turned
  to you about the vertical only (they keep level whatever the pitch), faded at their foot (no line where the swell cuts one), in from
  14-34 m, out into the haze by 470 m, moonlit on top, lit toward a strike (`uBolt`). Shown with the island's life (`updateKeepLife`),
  not in the tavern; `hallKeep`.
- **The high fog lifts as you come in** ("make sure the higher fog somewhat lifts as the player gets closer to reveal the island"):
  the crossing's banks take `uLift` (`buildRowFx` `WU`): every bank over 1.5-9 m rises 6-14 m and thins to 28 % as she closes — out,
  over the last three quarters of her way; home, it comes back down over the first half. The low banks stay on the water.
- **The lightning was never seen** ("make sure you can see lightning in the skybox around the island also make sure its cinematic"):
  the island's strikes (every 12-32 s) drew their stroke in `makeKeepSky` BEFORE the sea mist laid over the horizon — and a stroke is
  all in the lowest 17° — and 0.14° wide, under a pixel at `RETRO_SCALE`. Now the stroke is drawn over the mist (fading only into the
  sea's last degree), a core ~0.5° wide with a glow and a wide halo, two forks off it, the haze round its foot lit; on the island it
  re-lights at every restrike (`updateLightning`: `line` = the max of the pulses). Strikes every 7-18 s, 60 % within 55° of where you
  look; one in four in the cloud alone (`bolt.noLine`, high, no stroke). The beach's own storm is as it was.
- **The rope crate on the pier** ("move this box so its not colliding with the dock model", a still from (−5.65, 26.2)): the spliff
  crate (`keepCrate`, moved to the west edge on 2026-12-11) stood over a fitting of the pier's own model — `Object_14`, 30 cm square,
  top 0.87 over the crate's 0.74, at x −6.1..−5.8, z 26.8..27.1 — which came up through its middle, and the stand-in crate `c0` began
  a hand off its back. `KEEP_CRATE_TO` (−6.05, 27.15) → (−5.85, 25.6), 1.55 m south on the same edge. `tools/keepcrate.js` maps what
  stands over the deck round it (rays down through the drawn meshes) and takes stills from the owner's spot and the side.
- **The fog made wispy** (later the same day: "make the fog around the island more wispy and real looking … wispy like a cloud … i
  like how you did the lower fog just needs to be refined and to blend with the higher fog on the island"). Photographs of night sea
  fog: long low layers, tops torn into plumes and drawn out in threads, water seen through holes, rocks looming out of it, banks
  wrapped round the feet of stacks. `KEEP_WISP_GLSL` (top of the file, beside `KEEP_MIST_GLSL`): `kwWisp(p, H, seed, t)` — four-octave
  fBm stretched along the water, warped twice by itself, a top that wanders (plumes up to the card's top), clumps along it with clear
  sea between, threads above the body, eroded by the fine noise — and `kwCol` (the low fog's grey, dark under, silver on its crown,
  toward the moon). Used by the sea fog AND the mist banks round the rock (they were cotton of another kind, `skF`, in
  `bwMistCol`'s colour), so the two read as one fog piling toward the island; the high cloud banks' flat base is torn and thinned so
  they melt down into it. A third set (`SFNEAR` 110): small low banks between the rocks round her foot, each only as wide as its gap
  (`keepFieldAt` ≥ 2.5 + 0.45 × width, a seed past 100 so it drifts a metre, not five) — the open sea's keep 14 m off land, so no rock
  stood IN fog before. Traps: `bwMistCol` at `KEEP_FOG.color` is near BLACK (0x121a1c is ~0.008 linear) — the fog vanished in it;
  the far cards overlap at the horizon into one white stripe — thinned to 42 % past 130-360 m. `tools/keepviews.js &alone=1` draws
  the fog cards alone over black and counts them by range (`&views=0`, `&bolts=0` skip the rest).
- **The reveal as a curtain** ("the tower being revealed by the fog doesn't read as that but rather reads as it just turning white as
  you go away or come closer … like the fog wants you to see the island"). Coming in, the crossing's banks before the island THINNED
  where they stood (to 8 %, and the lift took the high ones to 28 %), so the tower came out of a fading white veil; going home the
  island's own fog was thickened ×2.9 and half way to grey, so the island went to a flat pale cut-out on the dark sky. Now
  `kwCurtain` (`KEEP_CURTAIN_GLSL`, top of the file): every bank on the line from the eye to the island is pushed ASIDE, out to the
  window's edge plus its own dense half, so the fog draws back both ways and stays thick at the window's edges — the window a cone
  from the eye, the high banks first and widest (the crown), the low ones later and less (mist round the foot till the pier shows).
  Banks fade only 25 %, the lift 30 %. The island's OWN fog on the water (the sea fog, the mist banks round the rock) draws aside with
  it (`KEEP_CURTAIN.uPart`, the crossing's while she is rowed, 0 otherwise — set in `updateKeepLife`): without that the tower stood
  behind a grey veil they made even with the crossing's banks gone. Home: the island's air is left alone; the curtain closing hides
  it. TRAP: a bank's side taken off the line from the MOVING eye flips as she passes it (40 m in a frame — "that fog keeps clipping in
  and out"): its side is fixed per crossing off her place half way through the parting (`KEEP_CURTAIN.uRef`, `startRowCut`), and
  the push stays continuous across the eye's line.
- **The fog on the swell** ("when it interacts with the water it is just clipping through the water reading bubble like"): the sea fog
  and the mist banks were cards from a level line (sea + 0.25, sea − 0.6) and the island's swell runs ±2 m: every crest cut a hard
  moving line through them. Their height is now read off the sea under each pixel (`kfWater`: `keepWave` + `keepSurf` on the water's
  clock `oceanUniforms.uTime` — NOT the sky's, which the fog's own drift runs on — and the shore field), the density is laid from
  that, thinning to nothing over the last 0.9 m, and the cards reach 2.2 m under the mean so no level edge shows over a trough. As the
  crossing's banks have done since 2026-12-12.

## 2026-12-15 — the dead tree through the hoist fence: removed
The owner, at feet (0.36, 17.62) looking 2.76 rad: "make sure this tree doesnt go through the fence like this". A dead trunk baked into
the island (`Object_16`, Environment, one welded run of 192 tris, box -4.08,-0.43,17.9 .. 2.52,0.55,22.5) lay across the gap the
rock-to-hoist fence closes, its top 0.51 m where it crossed, through the last span's bottom rail. First that rail was left off; the owner:
"no just get rid of the branch or whatever it is entirely". So `removeKeepTrunk()` (a `KEEP_BUILD` step before the fence and the walls)
finds it by triangle count and box middle (`KEEP_TRUNK`, the stores' way, `meshIslands`) and drops it from the index. The walk grid was
baked WITH it (its top was a floor), so under every cell it lay over (rayed against the lifted piece at the middle and four corners) the
storeys between the drawn ground left there (+0.12) and its top go, and the ground is laid as a floor if the cell has none: 144 cells,
143 storeys dropped; stand height along where it lay now matches the drawn sand within 0.01. Don't dispose a `tavPiece`: its buffers
are the island's own. A piece never added to the scene has no parent, so give it the source's `matrixWorld` directly before raying it.
A cast down each rail's band to find clashes was tried: it found the trunk, and also grass and the rock's foot at three rails of the
fence to the hay. `tools/keeptree.js` names every piece in a view (`&x &z &yaw &pitch`); `&walk=1` reads drawn vs stand heights along
where the trunk lay; `&cross=1` measured its height under the fence line (only while it still exists).

## 2026-12-15 — the moored boat was invisible at the island
The owner: "when you are on the island the boat is not near the dock it is invisible and the player cant see it". `ensureKeepBoat`
clones the beach boat (`rowboatG`), which is a far prop (`farProps`, hidden past its draw distance) — so in any game that reaches the
island other than by rowing from right beside her (a checkpoint, a load), the clone was made with the root's `visible` false and nothing
ever showed it: in the right place (keep-local x -2..0.1, z 27.7..33.5), 0 of 4 meshes drawn. The clone's root is set visible. Lantern
and glass stay as the beach boat has them (hidden; the crossing's boat shows its own). A clone copies `visible`: anything copied from a
culled thing must set it. `tools/keepboatseen.js` reports her box, the visible chain, and how many meshes draw, and renders her from
the deck (&trap=1 logs whatever flips the beach boat's `visible`).
