# The wreck (the Limulus)

Lessons moved out of CLAUDE.md (in the order they were written). Grep before reading the whole file.

**An interactable's `when()` gates it on the WORLD.** `updateHover()`
raycasts only an interactable's own meshes, so nothing in this game is
occluded by walls — the fisherman was hailable straight through a shut
door. Anything that should only exist under some condition needs `when`.

**Anything flat stuck to the wreck's hull is built from `hullPt()`.** The
plating flares and tumbles home, so a plane hung at one beam floats off the
plate within a metre; `hullQuad()` puts all four corners on the loft. The
porthole streaks and the name on the bows go through it, and they are
`noBake` so `bakeGroup()` leaves their materials alone. `hullQuad()` is a
GRID, not a quad: the hull is convex both ways, and a flat quad between two
points on it is a chord whose middle lies inside the plate — the name was
drawn that way first and only its two ends showed.

**The hold's inner walls are an inner skin on the same loft.** They were
flat slabs 2.8 m off the centreline the whole way down, and below the
porthole line the section tumbles home to ~2.3 m — so along the length of
the hold the inner wall stood PROUD of the plating and, from the beach, the
lower half of her was one black slab with a hard straight top edge. That
was the wreck's "it looks like slop" from the day it was built, and no
amount of texture fixed it. If the lower hull ever reads as a black band
again, raycast into the side: the first hit must be `M.hull`.

**Flicker is always coplanar faces.** The two that bit: the door frame's
back face sat exactly on the wall's front face, and the threshold slab's
top was exactly level with both the bore invert and the room floor.

**The wreck.** `models/shipwreck.js` → `makeShipwreck()`, the **Limulus** — an
old horseshoe-crabbing boat, which is why her gear is aboard and why the catch
is still in the hold. She lies across the beach at `SHIP_X` / `SHIP_Z` and
blocks the walk; you get past it by going through it.

The hull is a loft with `beamAt` (fined stem, rounded transom), `flareAt` (bow
flare), `rakeAt` (the stem leans forward as it rises) and **`sheerAt`** (the
deck line lifts to both ends). Sheer is the one that stops a hull reading as a
shoebox — and because the plating follows it, `shipFloorAt()` has to as well
via `deckYAt(lx)`, or you float over the bow and sink at midships. Collision is a **floor lookup**, not a solid: `shipFloorAt(lx, lz,
feet)` returns the highest walkable surface at or just below your feet, so the
hold floor and the deck can sit at the same (x, z) without fighting — the deck
is only selectable once the stair has actually lifted you. Anywhere inside the
hull with no floor is solid and pushes you back out.

Two things that had to be got right, both found by walking it:

- **Which lateral clamp applies is decided by *where* you are, not by how high
  the floor is.** Keying the hold's walls off "below deck level" made them
  apply to the exit ramp too, and they shoved you back up it every time.
- **Holes in the deck must not sit across the route.** The stair well was
  originally on the far side, which left a 0.4 m ledge between it and the
  bulwark — not a path. The stair is now on the side you come in, so climbing
  it leaves you on open deck with a clear run to the ramp.

**HER GEAR WAS THE WALL, AND THE WAIST IS ONLY 1.70 m WIDE.** The route
through her is breach → hold → stair → deck → wheelhouse → back down → shell
door, and the only way from the stair head to the wheelhouse door is down one
side of the house. The wheelhouse is 2.35 m off the centreline and the rail
is at 4.31, so a waist is 1.70 m of walkable deck — and a stowed basket stack
is 0.8 m, which with a body's radius round it is 1.32 of that. So gear in a
waist is not clutter, it is a 0.38 m slot at the rail: measured, walking +x
from every station across her, NOTHING got past the wheelhouse's forward
corner, and the wheelhouse — the wheel, the star, the head, the key, the way
off her — could not be reached at all. Three separate things were doing it
and each looked like scenery:

- a basket stack and a barrel in the starboard waist, which is the route;
- **her own hatch boards**, four 6 cm planks laid flat beside the coaming and
  given a full-height collider. 26 cm of stacked timber is a thing you step
  over, and as a wall it closed the port waist a hand's breadth from the
  coaming. The beach's rocks have carried this rule since they went in:
  anything whose crown lands under a step gets no collider at all;
- **the davit**, whose king post stood `HATCH_HZ + 0.75` off the centreline —
  0.75 m from the coaming, less than a body with the coaming's own margin
  either side. Out at the rail (`+ 1.75`) it leaves 0.92 m inboard and 1.03
  outboard, and a davit swings a load over the SIDE anyway; the boom is
  parametric, so it simply gets longer.

Gear goes forward of the stair and aft of the house now, which is where a
working boat would stow it. Measured after: the whole deck walks — stair head
to the door in one leg, and round her bow, both waists and the afterdeck
without a single leg stalling.

**The body bag.** `CORPSE_X/Z/YAW`, thirty metres short of the wreck — the
whole point of it is the approach, so everything about the placement serves
being seen from a long way down the beach:

- **It has to be clear of the water, and that is a hard number.**
  `shoreLine()` = tide(±3) + swash(±3.6) + wobble(±2), so the waterline can
  reach x = 8.6 and the sand plane discards a further metre seaward of it. Put
  the bag below that and the surf draws over the sand under it and it sits on
  the water like a raft. At `CORPSE_X` = 9.6 the body spans 8.9 to 10.3 and is
  never wet — measured, not guessed: sampling `shoreLineJS(-126, t)` over an
  hour of game time peaks at 8.13.
- It is skewed off the shore line with the head end nearest you, tipped onto
  one side, and settled into a `makeApron()` drift. That drift is kept **low**
  (0.085) — at the height it started at, its own shaded flank drew a dark halo
  round the bag.
- Four cylinders in `rockColliders[]` down its length make it solid. You walk
  round a body; you do not walk through one.
- The crosshair gets an **invisible box proxy**, not the model. The ropes are
  235k triangles and `updateHover()` raycasts every interactable every frame.
  Its label is `bare: true` — there is nothing to do here, which is the point.

**AND SHE WAS DRAWN AND NOBODY COULD SEE IT.** Everything below was on her
already — eighteen strakes, frames, fastenings, rust running out of every
one of them — and from the sand she was a smooth brown wall. Four faults,
and only the last is about the drawing:

- **`map` AND `emissiveMap` WERE SEPARATE CALLS.** `hullTex()` draws with
  `Math.random`, so `map: hullTex(...), emissiveMap: hullTex(...)` is TWO
  DIFFERENT HULLS — the lift never landed on the marks it was lifting, and
  half of what was drawn was cancelled by a highlight somewhere else. They
  are cached and shared now (`hullSet`), which is also two fewer 512s.
- **ANISOTROPY 1 ON A 28-METRE HULL.** `retroTex`'s nearest-and-no-aniso is
  right for a 256 canvas on a flat prop and catastrophic on something you
  walk the length of: at a glancing angle three picks the mip level off the
  worst derivative and averages the whole map away. Sixteen, and linear
  mips, on anything long.
- **AND NO NORMAL MAP AT ALL.** She is lit by one low moon, so a seam that
  is only DARK is a picture of a seam and a picture does not move when the
  light does. Every hull surface now draws its colour and its HEIGHT in the
  same pass — so the seam that is dark and the seam that is deep are the
  same seam — and `heightToNormal` differentiates it. This is the wreck's
  version of the lesson the Dealer's head taught: relief is what separates
  a surface from a picture of a surface.
- **THIRTY STRAKES OVER FIVE METRES IS UNDER A PIXEL.** 17 cm a plank down a
  28 m hull is gone at any distance; eighteen strakes at 28 cm is a real
  plank on a boat this size and survives being looked at from the sand. The
  pavilion's rule about patterns, on a bigger object.

**AND SHE WAS THE DARKEST PLACE IN THE GAME.** Measured as mean screen
luminance: the open beach reads 19, her hold read 12.5 and HER DECK READ
10.7. You climb aboard a wreck and find the darkest ground on the walk, and
the hold — which is where the captain's head, the catch and the way through
all are — was a black box you felt your way across. **One global multiplier
cannot fix it**: at the factor that brings the hold up the deck is still
dark, and at the factor that brings the deck up the hold goes flat. The
lifts are per material — the interior most, her deck next, her side least,
because her side was the one surface already catching the moon. Hold 12.5 →
17.4, deck 10.7 → 14.

**The hull had no UVs until Sep 2026.** `hullGeo()` and the deck plating set
only `position`, so `map: hullMap` sampled one texel and the wreck drew as a
single flat brown — the whole "it looks like slop" complaint was a texture
that had never rendered. Both write `uv` now (u along her length, v keel to
rail), the hull is smooth-shaded (a 44-station loft under flat shading is a
row of slabs), the map repeats ONCE up the hull so the weed line at the sand
appears once, and she is lifted off her own map like everything else on the
beach. If a wreck detail looks flat, check the geometry has `uv` before
touching the material.

**AND THEN IT COMES DOWN, IN FRONT OF YOU.** The take used to end with a
black card and the player back on the sand — you killed the thing in the ship
and the ship simply stopped being part of the story. The hall lets go, you are
set down on the beach UNDERNEATH the saucer still hovering where it took you,
and it comes apart over your head and goes into the sand twenty metres away.
Four beats on one clock (`CRASH`), each cue fired once, the camera TURNED and
never moved so every clamp still agrees and the hand-back is exact. What it
cost:

- **YOU MUST NOT BE STANDING WHERE IT IS GOING TO LAND.** `placeBackOnBeach`
  put you ten metres short of the saucer, which is inside the crash site's own
  collider — so the hull came down on top of you and the push-out then
  squeezed you across the beach and left you jammed against `CLIFF_BLOCK_X`
  for good. Twenty-seven metres back is where the whole of a twenty-six metre
  disc is in frame with seven metres of sand still in front of it.
- **`spawnPuffs` PICKS THE BIG CLODS OFF `i % 3`,** so a call with n = 1 is
  always i = 0 and always the FINE grain. The impact threw ninety separate
  single puffs and not one clod, and from twenty metres the sand curtain was
  invisible. Thirty calls of three.
- **A BALL AND A RING OVER A BLACK SKY READ AS TWO GREY SMOKE RINGS,** at any
  opacity, because additive pale-blue over nothing IS grey. What says
  "explosion" is the FRAME going white for a moment — the eye reads the whole
  picture, not the object — so the boom drives `flashEl`, the abduction's own
  card, and the fireball is small, briefly white and cooling to orange rather
  than big and pale.
- **The kit is built AT THE CUT, behind the black.** A fireball, a shockwave
  and forty shards of hull is a few milliseconds of geometry and the one
  moment in this take when a few milliseconds cost nothing is the one where
  the screen is already covered. The drain, the bunker and the pavilion are
  all warmed on exactly that argument.
- **The wreck STAYS.** A ship that blows up in front of you and is not on the
  sand afterwards is a video, not a thing that happened: the hull is parked
  driven in edge first, bedded into a `makeApron` drift in the beach's OWN
  `sandMat`, its lights out and one warm ember lamp in it, its meshes given
  their frustum culling back (they carried `frustumCulled = false` for the
  take), and one 10.4 m collider under it. A 26 m disc across a 16.6 m beach
  is a WALL — which is fine, because the abduction site is the dead end behind
  spawn and there is nothing past it. Getting inside it is a separate job and
  is deliberately not here.
- **And a downed ship stays down.** `crashDone` is on the save and is also
  inferred from `shrineWon`, the shell door's own rule — and because the model
  lands over the network long after the save is read, it is the LOADER that
  puts the hull on the sand when the flag is already set. Park it in the sky
  only if it is still up there.

**`farProps` IS FOR LANDMARKS, AND A CUTSCENE PROP IS NOT ONE.** Moving the
saucer's load to boot put it in `farProps`, which sets `visible` from your
distance down the walk every frame — right for the wreck and the dock, which
are always there, and exactly wrong for a thing that must be seen ONCE and
never otherwise. At the spawn the ship is 72 m away, comfortably inside the
320 m cull, so the list switched it on at the start of the game: a twenty-six
metre saucer standing on the sand in front of the player before they had taken
a step, AND at the world ORIGIN, because a group nobody has positioned yet
sits at (0, 0, 0). Two rules out of one bug — visibility for a cutscene prop
belongs to the cutscene, and anything loaded early must be PARKED where it
belongs at load rather than left at the origin waiting for its first update.

**AN ABDUCTION IS FOUR EVENTS, NOT A SLIDE.** The first take was a ship
descending on a smooth curve, a cone, and one steady hum switched on at the
trigger — nothing else in the frame moved, so it read as a picture with a
drone behind it. What it is now: the ship DECELERATES (a cubed ease, so two
hundred and sixty metres come down fast and the last thirty barely arrive) and
then never quite holds still, on a decaying wobble, because a thing that stops
dead has no mass; the beam PULSES and has grit turning over inside it, seeded
across the whole cone rather than emitted from the bottom, which is what makes
a shape into a force; the beach answers with sand off the ground and a lens
that shakes harder the closer it gets; and the sound is four one-shots on four
beats — something enormous coming down, the moment it stops, the beam taking
hold, and the moment it has you — every one of them low, because at the ear
any broadband hiss is a radio.

**THE SEA DOES NOT REACH THE SHIP.** The drain and the bunker are holes in this
beach and still belong to it, so they duck the surf and leave a little; the
hall is not on this planet and `shrineMix` takes the wave bus and the wind to
NOTHING. But silence is an absence, not an ambience, so the hall has a bed and
three things that happen on it — a hull groan on inharmonic partials (a bolted
shell is not a string), a distant knock with the room answering it, and the
orb's own two-sine beat, which swells as you close on it so the light is
audible before it is reachable. NOTHING ABOVE 240 Hz LIVES IN ANY OF IT: the
bunker paid for that when a CRT whine turned out to be tinnitus.

**THE FIGHT IN THE SHIP IS THREE FIGHTS.** One boss in an empty room is one
fight learned once. Touching the light now runs three waves, and the reason
they are three DIFFERENT things rather than more of one is that each takes a
different answer out of the same four inputs: three REPTILIANS who are a
crowd, flank, and DODGE a charge, so the heavy has to be bought; three DRONES
who are in the air and cannot be reached at all until they come down, so the
fight is a shot you sidestep and a swing you save; and the BEAST, ten points,
two enormous slow attacks, no way through but the parry. The first and third
are `MUT_KINDS` entries and are therefore almost nothing — the tell, the
commit, the poise, the parry, the riposte, the chain, the feint and the token
all come with the table. The drones are the only new behaviour, because
nothing else in this game flies.

**A DECIMATE RATIO IS OF TRIANGLES, NOT OF FACES.** The beast's body ships as
QUADS, so a ratio worked out against the face count comes out at twice the
budget the moment `use_collapse_triangulate` splits them: 15,000 asked for and
30,000 shipped, on the biggest asset here.

**READ EVERY MAP IN THE FOLDER BEFORE DECIDING WHICH ONES THE MODEL NEEDS.**
The alien animal shipped SEVEN and the first build used two. Measured, the
three that were left on the floor were not all worth having and the way to
tell was to look at their statistics:

- **the GLOSS map** (mean 119, stddev 28) is real surface variation, and
  without it the creature went out at one flat roughness over its whole body
  with nothing on it reading as wet. Gloss is the inverse of roughness, which
  is the whole conversion. It is the map that made its mouth and teeth read.
- **the EYE map**, while the 772-vertex eye mesh — which has its own UVs —
  was wearing the BODY's skin. Giving every mesh one material is the kind of
  mistake that survives a look at the silhouette and not a look at the face.
- **the METALLIC map** is deliberately not used. It ships at mean 98 stddev
  59, which is not the near-black a real metalness map for an organic
  creature would be; and METALNESS IS A TRAP here, for the third time — a
  metal has no diffuse term and this game has no environment map, so any of
  it renders as a dark shape with a couple of pinpoints on it.
- the 8K normal is the sculpt's source, baked down into the 4K one the body
  actually uses; and `Base-Diffuse` is a darker, lower-contrast twin of
  `Base-Color`, which is the albedo.

**AND BLENDER SHIPS A GENERATED METALLIC-ROUGHNESS PACK AS PNG.** Under
`export_image_format='AUTO'` the 1024 roughness map went into the GLB at
1000 KB against the albedo's 198 KB at the same size — a megabyte, on the one
asset whose download the cut waits for. Roughness is low-frequency: 512 and
`'JPEG'` makes it 46 KB.

**AND THE SHARDS WEAR THE HULL.** Forty planks in a grey box material under
a brown lift did not match the blue-grey saucer they came off — "the
pieces are brown". `makeCrashKit` clones the ship's own material (map,
normal, metal-rough) and `shedHull` gives each shard a hand-sized window
onto the atlas rather than the whole map per face; the glow is
`SHARD_HOT` in the air and cools to `SHARD_DEAD` at 0.48, which are the
numbers `placeCrashSite` writes onto the dead hull, so what lies on the
sand is one wreck. The clone carries `bwDead` so the site's own grade
leaves it alone.

**THE CARD IS BLACK, THE BOTTLE IS ONE DRINK, AND THE FISH TALKS ON THE
WALL CLOCK.** The intro's two lines came off on the owner's word: 2.6 s of
black under the heartbeat and the beach fades up (`INTRO_LINES` kept,
unused). `waterSips` is 1 and the empty is `removeFromInventory`'d as the
drink ends; and the drink's pitch was NEGATIVE — cap tipped up and away,
the base at the lips, "backwards" — so `MOUTH_POSE` is +1.95 with a little
lift, tuned live off `__bw.MOUTH_POSE`. `updateBilly` ran from `updateShip`
inside `update()`, which returns while a dialogue is open, so the one time
the fish had lines his mouth was never driven; it runs beside
`updateBradlyBlink` now.

**THE FISH SWITCHES ONCE.** Strobing between the two photographs at five
and a half a second was "moves too much, flashing": while he talks the
head comes round once and stays, and what moves is the plaque — a small
bob and a scale wobble at a mouth's rate. One switch in, one out.

**AND THE .BLEND IS THE SOURCE, NOT THE .FBX, AND THE HANDS ARE WHY.** Three
builds of SOL put the bleeding heart and its eight daggers at the figure's
THIGHS — "the heart and knives are not in its hands". Measured in both files
against the hem of the robe: in the .blend the heart stands at 1.118–1.313 m
and the hands at 0.974–1.233, which is a heart held in two hands at the
chest; in the .fbx the same heart is at 0.762–0.965 and the daggers are
squeezed from a 0.42 m span across to 0.21. The heart carries a GEOMETRY
NODES modifier and all eight daggers are PARENTED TO IT, and none of that
survives an FBX export. The blend also carries every texture PACKED,
including the heart's roughness map, which was never in the delivered
`textures/` folder at all. Two smaller ones from the same build: **a map
reached through anything but a bare link is still a map** (walking the socket
from the BSDF found fourteen of sixteen, and the robe's base colour came
through a mix node and shipped at 4096 — two and a third megabytes of the
asset on its own), and **a shift only works on an identity transform** —
writing `o.location` moved every object but the one that was neither parented
nor joined, which is a heart half a metre below its own body.

**THE TAKE IS 2.05 s TO THE CUT NOW.** Three passes: 5.30 end to end, then
3.95, now 2.55. Every beat is still there and in order — the ship decelerates
onto its mark, wobbles rather than stopping dead, the beam opens with grit
turning in it, you are lifted, it whites out — each given the time it needs
and no more. **And the park height came down with the clock**: two hundred and
sixty metres brought down in three quarters of a second is 350 m/s, which does
not read as a descent, it reads as a cut. `UFO_PARK` is 105.

**A ROUND ROOM IS NOT A BOX, AND A DOME IS NOT A FLAT LID.** `PhysProp.confine`
was written for the bunker, which is rectangular, so the hall had nothing at
all: the drones flew through the dome and the chandelier and a thrown wreck
went straight out through the ceiling. `confine` now takes `r` (a radial wall
about a centre) and `ceil` (a FUNCTION of radius), because the one number a
drum offers — `headMin`, the ceiling's lowest point out at the colonnade —
is the wrong number everywhere else: capping a wreck at 6.25 m while the
drones cruise between 6.4 and 7.7 meant a thrown one could never reach a
flying one at all, and the throw simply passed underneath. Asked at the
radius the body is actually at, both hold: a wreck hurled straight up stops
at 5.6 m near the rim, hurled sideways at r = 26.4 inside a 28.75 m room.
And the drones spawn just UNDER the lid rather than dropping in from above
it, which was the same clipping wearing an entrance.

**AND `use` ON A HOLDABLE ITEM IS THE HOTBAR'S VERB — the captain's head's
own lesson, broken again one item along.** The wheelhouse key is `holdable`,
so the pack's second button says HOLD and the hotbar's digit means hold; both
call `use`, and `use` opened the examine screen. The one thing you could not
do with the key you had just pulled out of a dead man's mouth was hold it.

**8 IS A LATCH, NOT A KEY YOU HOLD.** "Make 8 the max walk speed" was read
as a number the first time — the constant that comes out as eight at the
owner's own slider — and what he meant was the KEY: pressing 8 makes the top
speed your walk and pressing it again gives the ordinary pace back.
`fastWalk` turns the sprint off while it is on rather than stacking with it,
because there is nothing above the top speed to reach for and letting shift
still drain the bar would be charging you for a speed you already have; it
costs no stamina, since it is a gait and not an effort. Digits 1-6 are the
hotbar, so 8 was free. **And a latch with no visible state is a latch you
press twice to find out what it was doing**: the FAST tag beside the stamina
bar is in the HUD's own language — mono, letter-spaced, hairline, no colour —
and it is the whole reason the toggle is usable.

**METALNESS IS STILL A TRAP.** The blade ships at 0.94 and rendered as a
black slab with one pinpoint on it. Steel on this beach is a bright rough
dielectric (0.22 / 0.62) with the map multiplied down a touch and a small
COLD emissive, so the dark steel keeps its colour under the moon.

**AND THE PRIZE MUST NOT BE LOST IN THE WRECKAGE.** A dark olive scan lying
among a dozen planks on a steel floor is invisible. When the case spills, the
shovel's glint is moved over the middle of it and its `shinies` entry is
driven far harder than the one it wore in the case (strength 2.6, lift 1.1).

**THREE OF THEM, AND ONE SKIN EACH.** The pack ships three texture sets, so
the variations ARE the sets: 02 is baked into the GLB and 01 (flayed red) and
03 (dark green-brown) come out of the build as loose 150 KB colour JPEGs. One
download, `GLTFLoader.parse`d once per unit — a skinned mesh cannot be
`clone()`d — and two of the copies swap `map`. The material must be cloned to
do it: `parse` hands every copy the same one. Only the albedo changes; the
sculpt is shared, so one normal and one roughness serve all three. What makes
them read as different animals is `MUT_KINDS`: height, health, and scalars on
speed, startup and reach, with the swing table SCALED per kind rather than
restated (`windK` moves startup and recovery together, so the big one's reach
is paid for with the punish window), plus which swings it owns and a `voice`
— a pitch and two weights that every sound it makes goes through.

**THE BIGGEST THING ON THE BEACH WAS DRAWN FOR THE WHOLE WALK, AND THE RULE
THAT SHOULD HAVE CAUGHT IT WAS WRITTEN TO LEAVE HER ALONE.** Profiled by
hiding each top-level scene child in turn and reading `renderer.info.calls`
back, at sixteen stations from the spawn to the fence: **the shipwreck was
162 draw calls at EVERY ONE OF THEM** — at the pavilion a third of the frame,
at the tower half of it, and at the fence she is nine hundred and eighty-five
metres behind you. She was in no `farProps` entry (her DRIFT was, at 220; she
was not), and `cullBeyondFog` deliberately exempts anything bigger than
`SKYLINE_R`, because culling a landform does not remove a dim object, it
opens a hole in the fog. So the one rule that covers everything nobody
remembered to register is the one rule that could not cover her.

- **`farProps` at 240 m.** `FogExp2` 0.014 leaves 0.007 % of her there; the
  list's own numbers are 260–340 for the same reason.
- **AND `bakeStatic` HAD NEVER BEEN RUN ON HER.** It is for BUILDINGS and she
  is the biggest one in the game: 158 meshes, 85 of them unnamed, childless
  and unflagged, merged by material into 17. Her hull quads already carry
  `noBake` (they are lifted off their own maps and must keep them) and every
  part this file holds — the wheel, the gaff, the head, the lantern, the hold
  door, the barricade — is named or flagged, so all six survive the merge and
  were checked to still be in the scene afterwards. It runs on a `warmStep`,
  which is after the module has finished hanging things on her.
- **And the drainage tunnel home was the same bug, smaller**: 29 draws a
  frame for a building that stands at the dead end BEHIND the spawn and is
  never looked at again after the first hundred metres.

**AND THE ARTIST'S OWN ACTION WAS SHIPPING AS A T-POSE.** `Swing` is adrigon's
clip on adrigon's control rig; it is sampled at the top of the packer and
re-keyed onto the deform bones as `sSwing`, and the source action itself was
never removed. The exporter ships every action it can find, so 31 frames of it
went into the GLB - and rendered as a strip it is a man standing in a T with
the katana waving about in front of him, because it drives control bones the
export drops. Anything that played it would T-pose the boss. This is the
`Armature|mixamo.com|Layer0` trap wearing the source file's own name.

**AND A CARRIED BOARD IS PULLED IN BY WHAT IS IN FRONT OF IT.** This is the
whole of how it ended up lying inside the masonry, and no amount of push-out
could have fixed it: three metres of plank pointing where you look, carried up
to a wall, reaches a metre and a half INTO it — and `keepWallNear` only looks a
quarter of a metre round a sample, so once the board is half a metre deep in the
stone there is no face near enough to push it back out, and letting go there
leaves it in the wall for good. Half-Life's own answer is that the thing you are
holding comes back toward you: a segment from the camera along the board's axis,
bisected for the first face, and the hold pulled in so the far end stops short
of it. Measured facing five walls: released, 0 of 5 leave any part of the board
inside drawn stone. **And it may not pass through a wall between frames either**
— a hard throw moves it a third of a metre a step, so the move is tested as a
segment and reverted if it crossed a face, the player's own rule.

**AND A HOLD THAT NEVER RESOLVES IS THE STUCK.** "A tomb is not a step" gave
the hunter a HOLD when the lookup answered with a lid: he keeps his height
and the push is meant to slide him off its footprint. In the corner of a
sarcophagus and a wall there is nowhere to slide him to, so he keeps it for
ever — which is the owner's photograph, the thing hanging in the air over a
tomb with its arms out. After a second and a half he is handed the storey
UNDER him instead (`keepFloorAt` with no step allowance, which is the one
question the hold never asks) and climbs down off it.

**AND A CONE THAT IS MERELY SMALL IS STILL A CONE.** `MAG_SPREAD_ADS` was
0.0025 rad with a `magAim > 0.6` threshold; it is ZERO now and the spread
eases with the sights rather than flipping, so half-aimed is half as tight
and the movement penalty costs you almost nothing once the gun is up.
Measured: down the sights 0.0000 degrees over sixteen shots, from the hip a
1.95-degree cone with a 1.22-degree median.

**AND WHAT IS NOT STUCK HAS TO BE NAMED, OR THE NET BREAKS THE BEST THING HE
DOES.** An act is standing still on purpose; so is the hold at the end of a
peek, which at a 2.5 s leash would have been interrupted every single time;
and a fight is fought at arm's length with no ground covered at all. Measured
hands-off over three minutes in the catacombs, excluding exactly those: the
worst stall he has is **0.57 s and there is not one over four seconds**,
against 17 s before, and he still crosses 42 m to close on you.

**AND WHAT WAS LOOKED AT AND LEFT ALONE.** The wreck is 86-93 draws inside
the fog and 36 of its 90 meshes are held by name or by `noBake`; the
remaining fifty-odd sit under a `noBake` group somebody set on purpose in
`models/shipwreck.js`, and thirty draw calls on the one set piece the owner
has asked about most is not worth guessing at that flag. The lighthouse
draws nineteen from 1.2 km and is the one thing on the horizon. And the two
decorative horseshoe crabs are 49k triangles each in ten draws — triangles
have never been this game's problem.

**AND THE FACE IN THE PIPE IS DEEPER IN THE DARK AND LEAVES SOONER.** Peak
0.62 → 0.52 and lift 0.66 → 0.54 (max 49 / mean 17 becomes max 41 / mean 14
against a pipe at max 11), the rise 3.0 → 2.4 s, the hold 1.2–2.3 → 0.75–1.55,
and the fall 2.4 → 1.7. Three seconds of coming and two and a half of going is
a long time to look at a thing you have already understood.

**THE BARRICADE WAS NOT THERE ANY MORE.** The barricade across the quarters
door carries its own note saying it is "its OWN GROUP, never baked" — and the
function that note names is `bakeGroup`, which skips Groups. `bakeStatic` does
not: it TRAVERSES, takes every unnamed mesh whose ancestors do not say
otherwise, and re-parents the merge. `warmStep('wreck merge', …)` was added to
the wreck later, and measured in the game the barricade came out with **thirteen
orphaned slabs and an empty group**. What that ships as: you break the door,
`SN.props` loses the box so the collision goes, `smashBarricade` iterates
`g.children` and throws nothing, `g.removeFromParent()` removes an empty group
— and the barricade is still standing there, and you walk through it. One
`userData.noBake` on the group. **A comment that says "never baked" names ONE
merge; check every merge that has been added since.**

**AND ITS CROSSHAIR MESHES ARE SNAPSHOTTED, so it may not be rebuilt.**
`addInteractable` walks the root ONCE and keeps the list, so a piece of the
barricade that arrives over the network later is invisible to the blade. That
is why the furniture set is used everywhere in her EXCEPT the barricade: it is
measured against a 1.10 by 1.95 hole, it is the door the owner asked to keep,
and there is nothing to gain by putting a thing that lands seconds late into
the one object whose whole job is to be hit.

**THE FURNITURE IS A PLAN AND A GROUP, AND THE TWO ARE SEPARATED BY THE
NETWORK.** `makeShipwreck` runs at module time; `assets/furniture.glb` is
2.4 MB. So the PLAN (piece, x, z, yaw, footprint) is walked twice: once at
build, to push the solid boxes into PROPS, and once in `S.userData.furnish(scene)`
when the download lands, to stand the meshes in them. Collision is right on the
first frame whether the model is there or not — the captain's head's own
arrangement. It is merged on arrival (`bakeStatic(g, undefined, { named: true })`),
because the wreck's own merge ran long before and nineteen pieces is nineteen
draws.

**AND THE ROOM HAS TO STILL WALK, WHICH IS A FLOOD AND NOT A WALK TEST.**
Three rounds of "steer at a target and see how far you get" measured nothing
useful, because every start and every target I picked by eye turned out to be
INSIDE something — the barricade's own box, a chair, a barrel. A flood over the
free cells with the player's own radius answers it in one number, and the one
that matters is REACH against FREE: the first layout gave 9.4 m² free and only
8.6 reachable, with the aft corners stranded behind two barrels, and the mess
straddling the centreline so the walk from the door to the stove was 1.65 m of
slot. Everything the mess is made of went against her starboard side and the
barrels into the corners: **9.8 m² free and 9.8 m² reachable**, a 2.25 m
walkway down the port side, and the hold 56.4 of 56.4 against 70.2 empty.

**HER NAME COMES OFF BY BEING REMOVED, NOT BY BEING WORN AWAY.** Paint eaten to
nothing is still a rectangle of different weathering on the planking. The
topsides decal and the wheelhouse board are gone, and their two textures with
them; her REGISTRATION stays on the bow, because that is a number and not a
name.

**AND A CUT-OUT'S `--inset` HAD EATEN BOTH FRAMES OF THE FISH.**
`plaque_cutout.py` trims a proportion off every side before it floods, which
exists because these photographs are vignetted — and measured, both shipped
Billy frames were CLIPPED BY IT, in different directions: the idle lost its
left and right edges (33 and 74 rows of opaque pixel sitting on the frame
border) and the talk frame lost its top and bottom (467 and 598 columns). A
plaque with a sawn-off edge is the whole of "the cut-outs look strange". The
vignette is one pixel deep, not thirty-six: profiling inward from each edge,
the talk frame reads L 77–102 on the outermost row and L 152–182 by the fourth.

Three things had to be added to cut them at an inset that keeps the plaque:

- **THE SHADOW UNDER A PLAQUE IS NOT PART OF IT.** The talk frame is a thing
  standing on a table and the band below it reads L 1–8, against the plaque's
  own dark moulding at L 42–51. Both fail a brightness floor, both are grey,
  and the two TOUCH — so neither colour nor connectivity can separate them.
  `--dark` (a ceiling under the moulding) and `--trim-shadow` (scan up from the
  bottom edge and stop at the first row that is not that dark) do.
- **AND A WASHED-OUT THUMBNAIL HAS NO SATURATION TO KEY ON.** The idle frame's
  oak reads S 7–29 against a wall of S 8–17 — they OVERLAP, which is why the
  shipped cut had a smear of wall left down its right-hand side. `--sat 22`
  with `--luma 90` is the only window that takes the wall's own shadow and
  leaves the wood.

**AND THEN THE TWO WERE REGISTERED ON THE PLAQUE, NOT ON THE IMAGE.** They came
out at aspects 1.371 and 1.536, and the game sets the plane's WIDTH from the
picture's aspect — so the plaque grew by a ninth and shifted on the wall the
moment he opened his mouth. That is what the frame change actually looked like:
not a fish moving, a picture being swapped for a bigger picture, which is most
of "it flashes". `tools/billy_frames.py` finds each plaque's PANEL — the columns
and rows opaque over most of their length, which is the wood and not the jaw
hanging off the side of it — and puts both on one canvas with the panels on top
of each other. Both frames are 648 × 500 now and the plane never changes shape.

**AND THE SWING IS THE ANIMATION.** What shipped held the head-out photograph
for the whole conversation with a 2.5 % scale wobble on it: a still and a
shiver. A Billy Bass's head comes off the board on a hinge and goes back, over
and over, roughly in time with the words — so with the frames registered the
swap IS the move and nothing else has to be drawn. It goes in BURSTS of two to
five at about three a second with a beat of nothing between them (measured off
the running game: 0.18 s out, 0.16 s in, four swings, 0.53 s of pause), and the
cut is hidden in a JOLT — a damped spring in a squash, a bob and a roll about
the plaque's own normal, released at full when the head comes out and at half
when it goes back. `rotation.z` is the roll, because three composes XYZ and a
plane's local +Z is its normal, so the picture turns in its own plane: a plaque
shaking on its screw. And there is no third frame: `billy-shut.png` never
existed, 404'd on every load for months, and the talk frame's jaws are only
parted anyway.

**A SCAN REPLACING A BUILT MODEL IS FITTED TO THE BOX THE BUILT ONE
OCCUPIED.** The horseshoe crab is the owner's `limule.glb` now, and every
number downstream of the built one — the view model's 0.5, the 0.30 m hit
proxy, the shine's 0.8, the extraction's `_hinge` — was tuned against a
0.428 × 0.215 × 0.756 box. So the scan is scaled to that WIDTH and centred on
that CENTRE, both measured off the model it replaces rather than typed, and it
happens to agree on its proportions (0.744 m long against 0.756) and on its
frame (+Z the head, -Z the telson, +Y the carapace). Measured after: the needle
still bites the shell 2 cm inside the surface at the hinge. `hcrab` is an empty
Group the scan lands in — the captain's head's arrangement, so the hand, the
pack icon and the examine screen all hold the same object.

**AND THEN EVERY PIECE WAS AUDITED, AND SIX OF THEM WERE INSIDE SOMETHING.**
"Make sure all models have collision and do not collide with other objects"
is a measurement, and `tools/furniture_audit.py` is it: the plan is read out
of `models/shipwreck.js` and asked four questions — does every piece have a
solid box at all, does any piece's turned footprint meet another's, does any
meet the wreck's OWN gear (`shipwreck.userData.nav.props`), and does any
stand through her planking (`halfAtY` at its own station and its own height).
Run on the first layout it found SEVEN faults, and not one of them was
visible from the side I had been photographing:

- the tipped stool had **no box at all** and was lying through the bench;
- a cask in the bow was **15 cm inside the next cask**, and the staved one
  28 cm inside the one beside it;
- a chair was standing **26 cm inside the end of the gutting bench**;
- and two more were within a centimetre of touching.

Three things the audit needed before it could be trusted:

- **A CYLINDER IS A CIRCLE.** Testing a cask by its axis-aligned box
  overestimates it by 0.41r and moves casks that are already clear.
- **A SEPARATING-AXIS TEST MUST RETURN THE BEST AXIS, NOT THE FIRST.**
  Written to return the first axis that separates, it reported two boxes
  ELEVEN METRES APART as two centimetres clear — true, and useless, because
  a threshold on that number flags everything.
- **AND `halfAtY` HAS A FLARE IN IT.** Reimplementing her section without
  `flareAt` is conservative by up to a third of a metre in the bow, which is
  enough to move three casks that were never through anything.

**AND A FOOTSTOOL TIPPED OVER IS A SLAB ON THE FLOOR.** `chair_4` is 0.45 m
across and 0.50 tall; at this texel count, lying on her boards in the dark,
it read as a pale rectangle and not as a stool. It is out. The crew space's
own lesson — a thing too small to be what it is reads as a small pale lump —
applies to furniture as well as to litter.

Measured at the end: the audit is clean, the quarters are **9.5 m² free and
9.5 m² reachable**, the deck 190.8 of 190.8, and the hold 55.1 of 55.2 —
the 0.14 m² is a 0.6 by 0.1 m slot behind the forward cask against her
planking, which is what stowing a cask against a ship's side leaves. And
flooded from the breach, the quarters are NOT reachable: the barricade is
still in the doorway, which is the one thing about that room that has to
stay true.

**AND SHE IS HELD DOWN BY ROCK.** The wreck read as a hull somebody parked on
flat sand, because nothing was touching her. Everything about where the stone
goes is asked of HER rather than typed: `halfAtY` is her own section at the
height each boulder leans on, so it beds against the plating at every station
— she flares at the bow and tumbles home aft, and a line laid on one beam
stands a metre off her at both ends. The masses are at the bow, where she
struck; the line thins aft into the sand she is buried in.

- **TWO STATIONS ARE LEFT ALONE, AND THEY ARE THE TWO WAYS THROUGH HER.**
  The BREACH on the side you walk up to and the SHELL DOOR on the side you
  leave by, kept clear by her own constants (`BREACH_X0/X1`, `DOOR_X/W`)
  with a body's width of margin, so moving either moves the gap. Measured:
  0 of some fourteen hundred sampled points in either doorway lane is inside
  a rock, and all three breach lanes still walk straight into the hold.
- **AND A ROCK BESIDE A HULL IS A LADDER IF YOU LET IT BE.** `rockGroundAt`
  lifts you onto anything within a step, so a line of two-metre boulders
  against her side is a way onto her deck that skips the whole route through
  her. Measured by dropping the player onto all twenty reachable crowns and
  pushing at her side: the highest he ever gets is **1.61 m** against a deck
  at 3.20 and a rail at 4.05. The tallest crown anywhere in the walkable
  band is 2.34; the big ones are at the bow, which is past `WADE_X`.
- One draw call and 9,168 triangles: the group merges ITSELF, because the
  wreck's own `bakeStatic` ran on a warm step long before this could be
  there.

**THE CHEST IS THE OWNER'S OWN MODEL, AND THE ARTIST HAD ALREADY DONE THE
HARD PART.** `Medieval_Chest.blend` ships as THREE meshes — `Bottom`, `Top`
and `Padlock` — so the lid was already its own object and could be hung on a
real hinge rather than carved out of a solid, which is what the ten hand-built
boxes it replaces never had. `tools/chest_pack.py` runs itself inside Blender
(the .blend is the source; `head_pack.py`'s arrangement), multiplies the
occlusion into the albedo (nothing here consumes an AO map and the chest
stands below decks where the only light is each material's own emissive lift),
drops the metalness for the tenth time, resizes on disk and repoints the
datablocks (`sol_pack.py`'s trap: the exporter reads `filepath`, not whatever
buffer was last scaled), and 91 MB of PNG becomes 827 KB.

- **THE HINGE IS MEASURED AND WRITTEN INTO THE FILE.** The packer boxes the
  body, takes its own rim height and its back edge, and puts them in the root
  node's `extras` as `bw_chest` — which GLTFLoader hands straight to
  `userData`, the way `bw_walk` and `bw_nav` already cross from a packer into
  the game. Repack the chest at a different size and the lid still turns about
  the wood.
- **AND THE ARRANGEMENT IS BUILT EMPTY.** The scan lands long after
  `makeShipwreck` has run, so what the wreck builds is the GROUP, the hinge
  pivot, the collision box and an invisible `hitProxy` — and `dressChest`
  fills it when the download arrives. The proxy is not optional: an
  interactable's meshes are snapshotted ONCE, at registration, so a group that
  is empty at that moment is a group the crosshair can never find again.
- **AND A DEEP DOMED LID MAY NOT OPEN FLAT.** Half this chest's height is
  lid, so past the vertical it is not the lip that reaches furthest back, it
  is the crown, and the keg it stands in front of is a hand's breadth behind
  the hinge. 1.42 rad — a shade under vertical, which is where a lid rests on
  its own hinge anyway.

**THE HELM'S STARS WERE HIDDEN BY THE WINDSCREEN'S DEPTH.** The wheelhouse
glass (0.38 opacity) is merged by `bakeStatic` into one mesh whose sort
position is the ship's origin, not the window — so it could draw BEFORE the
three stars 190 m out, and it wrote depth, so it then hid them. Measured from
the helm: the stars read 81-103 of brightness through it and 164-554 without.
Glass writes no depth now (`models/shipwreck.js`). A merged transparent mesh
sorts as one object at its origin; anything behind it that must show through
it cannot rely on the sort.

**THE HELM'S STARS GO WHEN THE PUZZLE IS SOLVED.** `helmStar.solvedT` counts
up once the bearing is held; after 1.6 s the stars fade to nothing and the
group is hidden, so the sky over the wreck is the night's own again.

**A CHECKPOINT ON THE FAR SIDE OF THE WRECK** (`updateWreckSave`,
`WRECK_SAVE_Z` = `SHIP_Z - 11`). She spans z -162.3 to -147.6 and blocks the
whole beach, so a body's width past her far side means you came through her.
It is short of the dock's trigger (z -177) on purpose: loading it puts you in
front of the three crabs, and the pavilion's save is still to come. **And a
line is passed if the SAVE is past it**: `beginRestore` used to set
`checkpointDone = true` on every load, so loading the dock's save switched the
pavilion's off for good. Both flags are read off the save's `beachZ` now.

**BILLY'S CUT-OUTS ARE VISION'S SUBJECT LIFT (`tools/subject_cutout.swift`),
AND HE TURNS ONCE.** Colour keying could not tell his white chin from the
white wall (a wedge of wall rode on his jaw) and tore holes in the idle
frame's jaw. `VNGenerateForegroundInstanceMaskRequest` (macOS 14+) asks what
the object is. `tools/billy_frames.py` registers both on the plaque's panel,
histogram-matches the washed-out idle thumbnail to the talk still, and leaves
118 px either side (`--margin-x`) because his snout and jaw hang past the
wood. In the game he turns out as EACH line starts (`dialogLineN`, bumped by
`showDialogNode`), goes back to the board 0.45 s after that line has finished
typing (`typeFull` null), and is a fish on a plank while you pick an answer. **A test that runs frames on a
fake clock never finishes a line**: the typewriter is a real `setInterval`.

**THE CAPTAIN'S HEAD IS CARRIED BY THE HAIR.** Solved onto the screen at NDC
(0.46, -0.46), 0.70 of the frame tall, face three-quarters to you so the key
in the teeth reads; the held copy clones its materials (the world copy's
night lift burned it to flat pink under the view-model lights) and keeps the
key brass (`mat.userData.bwKey`); `headSway` swings it on a damped spring
off your turning and your walk.

**THE FISH KNOWS WHERE THEY WERE GOING.** Billy has two more nodes, `heading`
("We were told to follow the stars.") and `who` ("The captain, of course."),
off "Where were you heading?" on `start` and `head`. It is the wheel's star
puzzle said out loud by the one thing aboard that was there.

**THE SEA'S HOLE IS CUT INSIDE HER, NOT ROUND HER.** `uShipHW` was her widest
section plus 0.22, so wherever she tumbles home the sea was punched out
beside the plating and a wave reaching her foot vanished instead of lapping
against her. It is now the narrowest section over the swash band
(y -0.4..0.6), drawn in: `min(halfAtY) * 0.9 - 0.08`. The bed reads the same
array, so the hole and its bottom still agree.

**THE IMMOBILIZE IS A BEAT, WUKONG'S WAY.** On the third hit: a longer world
hold (0.14 s) with little shake, a golden SEAL with 定 stamped onto the chest
(`artSealOn`, a drawn canvas — Songti on macOS) that sinks INTO the body
after 0.35 s (left on the chest it covered the thing that was held), flares
on every blow and comes back up flickering as the hold gives; two thin rings
of light across the ground (`artRingAt`; thick, they swept under the lens as
a slab); a gold vignette flash (`artFlash`); a bronze gong under the bell;
the body GILT (a glaze, glitter and a band of light running up it in the
sheen shell); gold sparks on each hit of the chain; and gold flakes falling
off as it lets go. `tools/immob.js` captures it on a fake clock — pin the
creature's `visible`, the horde is hidden until its take.

**THE WHALE MARK IS A HUMPBACK**, not a fish: a pleated throat, tubercles, a
long knobbed pectoral fin, a low dorsal hump and edge-on flukes, in a bronze
gradient with a dark drop shadow. Shuriken do 1 (was 2).


**THE HELM'S STARS TWINKLE; THEY DO NOT BLINK (`helmStarTex`, `starPuzzle.update`).**
They were two spheres each (a solid disc and a pale one) switched bright and
dark on a count — "flashing a solid color". Each is two additive sprites now
(`core`: a hot point with diffraction spikes; `halo`: a cold bloom — the old
handle names, so the save and harness still find them), driven by a sum of four
unrelated sines and a hash flicker off its own seed (brightness, spike length, a
cold-blue-to-white colour, a few degrees of spike wobble). The star being asked
for twinkles harder and FLARES (`st.flare`) on the blink's old irregular count;
the others shimmer faintly. Two things measured: dips deeper than about half
read as blinking again (`sc` floored at 0.55), and at the retro scale thin
half-alpha spikes become a dot, so they are drawn bold.

**BILLY WANTS TO BE TALKED TO (2026-10-12: play testers missed him).** Prompt
"Talk to the fish" (was "Fish?"); a motion sensor like the toy's — within
6.5 m and not yet spoken to, his head swings out at you (frame 2 + the kick)
every 8–14 s with a gearmotor whirr (`sfxBillyWhirr`); and a "…" speech-bubble
sprite (`billy.bubble`) bobs by the plaque, fading in near, out far. Both stop
once `billy.talked`.

**HER SURFACES ARE REDRAWN, AND PAINTED BEHIND THE LOADING CARD
(2026-10-10).** The owner's word on her was "AI slop": every surface was a
small canvas of blotches multiplied down to brown, and from the sand she was a
smudge. Eight maps now — `hullMaps` 2048x512, `deckMaps` 1024x512,
`plankMaps` 1024x256, `paintMaps` / `innerMaps` / `soleMaps` 512,
`woodMaps` / `metalMaps` 256 — each painted in FLOATS (`surface(w, h)`, a
colour and a HEIGHT per texel), and the normal map is a Sobel of that float
height written in the same pass (`S.paint`). What makes it read as a boat
rather than a pattern:
- **boards are COURSES** (`courses`), seamless on the phase, each board its
  own tone and grain, the butts staggered — so the seams are the lines on her;
- **the paint is FAILING, not drawn as blotches**: white topsides over the
  planking, flaked where a noise field passes a threshold with a dark lip
  round each flake, a boot-top stripe, antifouling under it, algae and a salt
  line where the sea reached, frame nails with rust running out of each one,
  barnacles and weed low on her;
- **every field TILES** (`vnoise` / `field`): a map that does not tile is a
  seam at every repeat, and the deck repeats.

Painting floats at that size is not free (1755 ms inline), so
`makeShipwreck({ deferPaint: true })` builds every texture BLANK — its own
base tone and a flat normal, so no material recompiles when it is painted —
and hands the painting to the boot's warm chain (`wreckPaintJobs()` →
`warmStep('wreck paint <map> <k>')`), the hull in five steps. Measured:
147 ms at module load, worst step 80 ms, all behind the card. **Allocating
the float buffers per map put a garbage collection inside the NEXT step**
(225-525 ms): one pair is pooled, owned by one map from its first draw step
to its write-out (`_poolOwner`), and a map that finds it taken gets its own.

**AND THE LIFTS CAME DOWN WITH IT.** A drawn map carries real darks and
lights where the blotches were mid-tone, so at the old emissive levels the
hold read half again brighter and orange. Interior lifts: inner 0.86 → 0.60,
sole 0.54 → 0.40, deck 0.34 → 0.25, plank 0.28 → 0.22, paint 0.30 → 0.25.
Mean screen luminance against the old build: hold aft 17.8 → 20.0, hold
forward 12.6 → 15.4, deck 16.8 → 17.1, wheelhouse 23.9 → 25.5. The outside
views move with the sky and the surf from one capture to the next (±3) and
match within that.

**A JUMP PUT YOU INSIDE THE WHEELHOUSE, THROUGH ITS WALL.** `inBridge` was
set by "feet above the sole less 0.35, within a body's width of the walls",
and a jump off the deck peaks at 3.82 against 3.75 — walk up to the house's
front or back, jump, and you were standing on its floor. It wants the feet AT
the sole (less 0.15) and the body INSIDE the walls now; the door is still the
way in. Three more, all pops of a third to three quarters of a metre in one
frame, all found by the sweep below:
- **THE EDGE OF A HOLE PUSHED THE WRONG WAY.** The hatch coaming and the
  ladder well's lip pushed anything in their ring OUT by the shallowest face
  — right for a body walking on the deck, and wrong for a body already in the
  hole: the deck is within a step of it, so a body falling near the edge was
  lifted out onto the deck (0.43 m). `shipHoleEdge` asks where you were
  BEFORE this frame's step (`_preMove`): in the hole, you stay in it (and the
  floor under the new spot is asked again, or the frame lifts you anyway);
  coming down from a jump, whichever side is nearer; walking, out. A jump CAN
  clear the coaming into the hold — it is an open hatch, and the ladder is
  there to climb back.
- **THE RAMP OUT OF THE BREACH STARTED AT A FIXED 3.45** while her sole
  narrows to 3.4 at the breach's forward end, leaving a strip with no floor —
  and no floor inside her hull means "slide out of her": a step onto it threw
  you out through her side (1.14 m). It starts where the hold's floor stops.
  And a body leaving the breach at a slant crosses its forward EDGE still
  inside her hull line, where the same rule threw it out through the plating
  (0.73 m): the no-floor push now takes whichever is nearer, out through her
  side or back into the breach (or the open shell door).
- **THE WHEELHOUSE DOOR'S JAMBS.** A body entering the doorway at a slant
  could slide out of the door's width while inside the wall's thickness and
  be snapped into the room by a whole body radius (0.77 m). A body that was
  in the wall's thickness last frame is held to the door's width instead.

- **THE COMPANION LADDER'S SIDES.** Its "solid from below" box came in at a
  full body's width the moment the treads rose past the knee, so walking
  along its low end was a 0.33 m shove sideways. The side margin grows from
  nothing to a body's width over the next 0.4 m of rise.

- **THE LADDER AND THE DOOR STEPS HAVE RAILS, AND NOW THE WALK DOES.**
  Climbed at a slant you stepped off the companion ladder's side through its
  handrail 1.4 m up and dropped back into the hold, and the wheelhouse steps'
  walkable floor ran 8 cm past their drawn rails. A body that was ON the
  treads last frame (`_preMove`) is held between the rails; the ladder's
  foot (the first treads) and head are open, and the steps' floor stops at
  the door's half-width + 0.14.

Measured after, the whole ship (`__shipSweepAll`): 1,646 walks from 207
spots, nobody trapped, no body left standing on air; worst single-frame move
0.06 m in the wheelhouse (was 0.42), 0.12 in the hold (was 1.14), and on deck
0.09 everywhere but jumps into a crate wedged at the rail (0.23). A walking
stride is 0.057.

**`tools/shipsweep.js`** walks every spot on the deck, the wheelhouse or the
hold into eight headings, jumping, and reports the worst single-frame move,
walks that fall a metre through her, bodies left standing on air (a ray DOWN
onto what is drawn — her station half-width is no test at the bow, whose
raked planking runs past ±HALF), and trapped spots. Two traps in it: `onShip`
and `inBridge` are sticky module state, so a teleport onto the deck from
inside the wheelhouse is clamped straight back in — teleport off her first;
and the walk carries its momentum across a `tp`, so let it die and put the
body back. The green floats along her port bulwark have no collider on
purpose: 0.4 m, stepped over.

**THE WHEEL ANSWERS NOW (2026-10-13).** The puzzle gave almost nothing back:
the only sign of progress was which star flared next, and a star you had set
dropped straight back to the sky's level. Now:
- **a set star STAYS LIT** — steady, bright and warmer than the sky — until a
  wrong star puts it out, so the sequence so far reads at a glance from the
  helm or the deck;
- **each set star is a NOTE** (`sfxStarChime`: a struck bell, inharmonic
  partials, rising a third a star), the last one under the old `sfxStarSet`;
- **the star being asked for SWELLS while you hold the cap on it**, so holding
  is something you watch work instead of a timer you guess at;
- **a wrong star is answered**: with stars set, settling on an unlit wrong one
  costs them — she groans (`sfxHullGroan`, the saucer crash's own), the deck
  shifts (trauma 0.14) and the set stars GUTTER out over a second rather than
  switching off. With none set it only creaks and the wrong star shrinks back.
  `wrongFired` latches it once per settle.
- **progress survives letting go of the wheel.** `begin()` reset the sequence
  on every grab, which was invisible while nothing showed it and a punishment
  once set stars stay lit. And a star already set is NOT a wrong answer —
  looking back at it to check is not a mistake worth the sequence (the old
  `justDid` forgiveness, extended to every set star).

**AND AT THE HELM THE LENS LEANS IN (`HELM_FOV` 62, `helmFovK`).** The stars
are 190 m out and at the walk's field of view of 105 each was three or four
pixels — no bigger than the sky's own stars, so none of the above could be
seen. Measured by projecting each star and reading the pixels: they WERE
drawing, bright, glass or no glass; they were simply points. Gripping the
wheel narrows the view to the windscreen and the sprites are a third bigger.
`helmFovK` is its own variable declared above `updateDialogCam` — `helmT` is
thousands of lines below it and the frame loop starts before the module has
finished loading.

**THE SHELL DOOR SAYS LOCKED FROM THE SIDE YOU MEET IT ON (`holdLock`).** You
reach that door from INSIDE her, from the hold, long before you have a key —
and every part of the lock the model draws (plate, keyhole, ring) is on its
OUTBOARD face. From the hold it was a dark recess behind the ladder. The
inside face now carries a chain from a staple on the latch jamb to a ring bolt
on the leaf, with a brass padlock through the staple, a small cold pooled lamp
off the door, and a glint on the padlock that CATCHES as you cross the hold:
strongest on one bearing from the door (az -0.42 rad), which the walk from the
breach to the ladder sweeps through — measured along that walk 0.28, 0.57,
0.95, 0.54, 0.29, and 0.10 anywhere off it. With the key in your pack it
pulses 0.5-0.95 from anywhere in the hold. On unlocking, the shackle pops on
the lock sound's bolt (0.64 s), the chain slides off the ring bolt and swings
down off the staple, and the lot drops on the boards, landing with
`sfxChainDrop`'s heavy thump (~1.55 s). A restore lays it on the boards. Every
piece is named and the group is `noBake`, or the wreck's merge eats it. **Three's
`smoothstep(x, min, max)` wants its edges in order** — written (d, 15, 7) for
a fade with distance it returned 0 everywhere and the glint never showed.

**AND A RESTORED SHELL DOOR STOOD THROUGH HER SIDE.** The restore set the leaf
to `rotation.y = -2.0`, the old outward swing that the note in
`updateHoldDoor` says went through her plating; live it opens inward to +1.85.
`holdDoorSwing` was restored as 1, so `updateHoldDoor` never moved it, and
every load past the door showed it through the hull. It restores inward.

**THE CAPTAIN LANDS IN A BASKET.** The hold's three baskets were rolls of `rnd`
and two came up on the same spot, (-3.31, -0.57): two baskets inside each
other, half a metre from where he lands when the wheel lets him go, so he hit
the boards beside them. They are laid by hand now: the first square under the
hook (`userData.catchBasket`), each on the LOWEST board under its own
footprint (her sole is dished; at HOLD_Y + a height they floated) and each
solid in the hold. `dropShipHead` measures how far his lowest point hangs
under his middle at a scale of one — he is scaled up by `makeNoticeable` once
he is takeable (1.15 measured) — and `updateShipHead` steers him to the
basket's middle and sets him on its FLOOR, where the basket rocks and rattles.
Measured: dead centre, his lowest point 3 cm over the basket's floor and his
crown 13 cm over its rim. The route and the hold sweep round the new colliders
are unchanged (worst step 0.09 m, nobody trapped).

**THE SHELL DOOR IS GONE: HER FAR SIDE IS A SECOND TEAR (`FAR_X0..FAR_X1`,
-2.2..0.9, top 2.3).** The owner's call: no door, a hole through to the other
side, the captain's key opens the sea chest and the dock key opens nothing for
now (it is the "Rusted Key" again; the fisherman keeps his "old chest key"
line). `breached(x, y, sg)` takes the side and cuts both the skin and the hold
lining for either tear, on its own wobble phase; `breachTopAt(x, sg)` lays the
torn planking along both; the frames skip both. Sand heaps that land over the
far tear are kept to a 0.32 m spill — six of them stood up to 1.6 m tall right
in front of it. In main.js the floor, the null-floor fallback and the hold's
lateral clamp ask `atBreachX` / `atFarX`, one place each. The leaf, frame,
padlock (`holdLock`), its pooled lamp and `holdDoorOpen` are all gone. A save
from the door's days (`f.holdDoor`) spent the key on it, so with the chest
still shut the restore hands the key back; with `f.chest` it is spent. The
tear is where the door was, so the companion ladder stands in front of its
middle: you step round the ladder's foot (x < -1) to reach it, as you did to
reach the door.

**AND THE EDGE OF A HOLE IS A WALL.** Standing in either tear (out past the
hold's own line) and stepping along her past the end of the hole put you back
to the line: 0.32 m inward in a frame, measured at the far tear's forward
edge. Coming from inside the hole (`_preMove`), x is held at the hole's end.

**HER GEAR PUSHES YOU OUT BY THE NEAREST CLEAR WAY (`pushOutOfShipGear`).** A
sweep of the quarters at 0.6 m (the old whole-ship sweep sampled x only to 6.4
and never reached the aft end) found three failures of "the nearest face of
the box you are in": the aft bunk stands 8 cm off the transom, so its nearest
face was through the clamp (0.78 m jumps, and a body trapped behind a cask);
the starboard bunk and the cask beside it stand 2 cm apart, so their grown
boxes overlap and each pushed you into the other; and the bench's end and the
quarters bulkhead make a crevice whose way out is a CORNER. Every face and
corner of the boxes you are in is a candidate now, and the nearest one in no
box and inside the room wins; a way out more than 0.35 m off is refused in
favour of where you stood before the step. The aft starboard corner (chest,
two casks, hull, transom) is a sealed pocket nobody can reach; the sweep was
starting bodies in it, so it now skips starts inside any grown box. After:
quarters worst 0.085 m, nothing big, nothing trapped.
**And it runs twice: once in `updateShip`, and again after it (in `update`).**
`updateShip` pushes you out of her gear and THEN clamps you to her sides, and
a clamp can put you back into a box: the strip behind the long locker down the
port bulwark narrows toward the bow, the deck-edge clamp walked you into the
locker, and the next frame threw you out of its far end, 1.64 m. A candidate
up to 8 cm past the room's edge is still allowed (the clamp takes the rest;
refused outright it sent you to the far face), and the second pass sends a
wedged body back to where it stood. Whole ship after: hold worst 0.107 (the
ladder's side), house 0.058, deck 0.21 (a jump onto the hatch coaming), aft
deck 0.089; the remaining "big" deck moves are bodies jumping down the hatch
onto the hold's baskets, whose boxes stand room-high (2.65) like all the
hold's gear, so a falling body is pushed off them sideways — as before.

**THE QUARTERS: BUNK LADDERS AND CHAIRS.** The bunk model's ladder is its +X
face (its rungs are the only geometry at x > 0.3, between z -0.8 and -0.6), so
the open side of a berth is wherever its +X goes. The aft one stood at no turn
and climbed into the transom; turned π it faces the room with the starboard
one. A chair faces its own +Z (its back is the only part over 0.7 m, at
z = -0.22): both mess chairs are turned `atan2(dx, dz)` onto the table's
middle. Their solid boxes swap w/d to match.

**SIGNS (`signMat`, `signBoard` in shipwreck.js).** Pale paint on dark oak,
chipped, quantised, its own emissive lift off its own map (nothing in the hold
is moonlit). QUARTERS on the hold side of the bulkhead over the barricaded
door; DECK with an arrow each side, hung on two irons under the planking at the
foot of the companion ladder, 2.4 m off the sole so you walk under it. The
board faces -X: a plane turned -π/2 about Y reads left to right along +Z,
which is your right looking aft.

**E LETS GO OF THE WHEEL.** The window's capture-phase keydown already took
Esc; it takes the interact keys (E, F, Enter) too, so the press that lets go is
caught before `primaryAction` and can never take hold again, and a held key's
auto-repeat is ignored so holding E to grab does not let go on the first
repeat. The prompt says "E to step away".

**THE GULLS (`GULL`, `updateGulls`, `gullStrike`, `hurtGull`).** Three, from
the owner's bird collection (`tools/gull_pack.py`: the OBJ's `gull_Figur`,
wings spread, 1.8k tris, 1.3 m span, grey mantle and black tips as vertex
colours since the map is all white, shape keys `up`/`down` for the wing beat;
faces +Z). They wheel at 12.5 m over her; the weather deck wakes them
(`gullsAwake`, saved), and they hunt you while you are within 32 m of her
middle and not in the hold or the wheelhouse. Crab numbers: `CRAB_HP`, one a
strike, one at a time (`gullToken`) with a 2.0-3.8 s gap after each, and only
one you can SEE may start (any, after 2.5 s with none in view). The tell is a
0.62 s stall, wings high, with `sfxGullShriek`; the stoop is 10.5 m/s at your
face, re-aimed over its first half and then committed. Contact is the bolt's
hips-to-head segment at 0.85 m: guard facing it on the beat is a parry
(knocked onto the boards, 1.7 s stunned, riposte doubles), guard otherwise a
block (glances off and climbs), else `damagePlayer(1)`. A swing finds one by
the crab's ray-to-body test (`gullStrike`, after the crab block in
`digImpactCore`); the gun traces them in `magTrace` and both fire paths
dispatch on `u.gull`. Floors are asked of `shipFloorAt` then `groundUnder`
(`gullFloorAt`); the wheelhouse box is checked along a dive's line before one
starts. Dev mode never wakes them, as it never wakes the crabs. Measured
standing still on her deck: wind 0.6-0.7 s, stoop 0.7 s, a hit every ~4 s at
the old [1.5, 3.1] gap; parried, it lies on the deck and a light riposte
kills; a dead one lies at deck + 0.08, belly up.

**THE WALK UP TO HER (`updateWreckApproach`, `WK`) — first build; see "SECOND PASS" below for what was taken out.** The moon is 6.6° up and
15° to seaward of dead ahead, so from 20-40 m up the beach it stands right
behind her bow on its own. `wkA` rises from 132 m to 90 m and fades from 34 m
to 15 m, only on the up-beach side of her; `wkR` is the reveal, 3.5 s from the
first time you are inside 72 m, re-armed past 170 m. It drives: her own mist
banks and five moon shafts (the sighting's `mistBanks` and `moonShaft`, pulled
out of the whale's IIFEs into shared builders), the sighting's motes
(whichever wants more), a silver mood tint, the moon's disc (+32 %) and its
rays, the sky clearing round her, the lens (`WK_FOV` 88, eased by `wkFovK`,
off in a fight or on the sights), a low swell (three saws closed to 150 Hz on
the effects bus) and two hull groans at the reveal. **The fog has to come
DOWN for the reveal**: at the wreck's own density she was a fifth seen at
fifty metres and gone at seventy, so before the reveal the air is up to 1.9×
and at it the density is lerped back to the stock 0.014 (never under it —
`cullBeyondFog`). Measured on the walk: 0.015 at 135 m, 0.046 at 75, 0.0145
from 55 to 35, the wreck's own again by 15; the lens 105 → 90.6 → 103. **And
she is darkened**: every surface of her carries an emissive lift and with it on
she read beige and lit with the moon right behind her; `wkDarken` takes the
lift down to 40 % under the reveal (glass excepted: the wheelhouse windows
keep their dull glow). `wkA`/`wkR` are declared up with the mood's, `wkFovK`
by `HELM_FOV`. `__bw.wk()` reads it, `__bw.wkSet(seen, t)` forces it.

**SECOND PASS, AFTER THE OWNER PLAYED IT (2026-10-13).** "Super laggy, long to
load, the fog is pixelated and blocky, don't mess with the sky box, give the
FOV back, only three gulls, parry them out of the sky, and the exit is a
crouch."
- **The lag, measured at 1280x760.** In the first ~40 s after load the boot's
  warm chain is still running (mound relics 1.3-1.4 s, crab dress 0.7-1.4 s,
  cave.glb 0.7 s, "warm wreck paint hull 5" 0.9 s) and a fight there averaged
  84 ms a frame with 0.9 s spikes — and my own whole-ship sweep was running in
  the preview tab on the same machine while the owner played. After the chain
  the fight is 16.9-17.5 ms a frame (p95 ~20), the walk up 16.7 (max 23).
  Fixed what was ours: the gulls' morph + vertex-colour material is compiled
  when the model lands (`warmStep('gulls')`, 28 ms) instead of on first sight,
  and the hull map's write-out (2048x512, colour and normal) is four warm
  steps (`paintColor`, `paintNormal` in thirds) — 914 ms became 21 + three
  steps under the frame budget.
- **The blocky fog was the sighting's mist banks.** Billboards at the beach's
  pixel size stood behind her as a bright slab with a hard straight edge. The
  wreck has none now, and no moon shafts: the approach is the scene's own fog
  (x1.55 before the reveal, back to stock at it), a silver tint at half the
  first build's strength, the motes, the swell, the groans and a hull lift
  down by a third at most (was 60 %, which muddied her paint).
- **The sky is not touched**: no clearing over her, no bigger moon, no extra
  rays. `mistBanks` and `moonShaft` stay as shared builders; the whale still
  has its 56 banks and 11 shafts (checked after the refactor).
- **The lens is a beat, not a place (`WK_LENS`).** It drew in by distance, so
  standing 20-34 m from her — where the gull fight spills onto the sand — it
  stayed narrowed. Now it draws in for 2.2 s on the reveal, holds 2.8, gives
  back over 3: measured 105 -> 91.4 -> 105 inside eight seconds, and 105 when
  standing at 35 m after.
- **Thirteen gulls, not three**: the beach's ambient flock (`critters`, ten
  instanced birds) spawns round YOU, so it came to the wreck too. Hidden
  within 110 m of her (`critters.hideNear`).
- **Out of the sky.** The parry window for a gull is 0.34 s from the guard
  going up (`GULL.PARRY`; the game's 0.20 is short for a stoop that is on you
  a fifth of a second after it is readable) and the facing test is in 3D (the
  flat bearing is noise with the bird overhead). A parry throws it back off
  the guard, tumbling, onto whatever is under it, where it lies on its side
  beating a wing for 2.6 s (`knockGullDown`); a blow it survives knocks it down
  too (1.5 s); a blow on it there is a riposte. Measured: guard at 2.4-2.8 m ->
  stun, lands on the deck in ~2 s at deck + 0.10 on its side, still down a
  second later, a light blow kills, the body lies at deck + 0.08. Standing
  still on her deck: a dive every ~4.3 s, every one lands.
- **The far tear is a crouch.** -2.6..1.0, crown 1.7 (1.45 over her sole),
  edge wobble a hand's width. `FAR_ROOF` samples `breachTopAt(x, -1)` once and
  keeps the LOWEST edge within 0.3 m either side; the passage (`FAR_PX0..PX1`,
  about -2.0..0.25) is where a crouched body (1.03) fits, and `atFarX` is that
  passage for the floor, the clamps and the fallback. In the thickness of her
  side (the hold's line to the plating's outside + a radius, `farSkin`) only a
  body that fits may be: standing, you are put back on the side you came
  from, with "Crouch (Ctrl) to get through"; inside it `headroomClear`
  refuses the stand. **The null-floor fallback has to ask too**: offering the
  tear as "back the way you came" to a standing body put it in the side of
  her, and the next frame pulled it on into the hold — 2 of 15 standing walks
  along her side got in that way. After: 0 of 30, worst step 0.2 at the
  tear's ends; crouched out from the hold and in from the sand both pass; the
  hold sweep round the tear is worst 0.13 (the ladder's side).

**THE WAY OUT SHOWS, AND THE GULLS CAST SHADOWS (2026-10-14, the owner's
"5 and 1").**
- **Sand blown in and the moon on it** (shipwreck.js, after the sole). One
  height function (`spill`) for a fan of sand pushed in through the far tear
  and over her boards (2.5 m in) and, outside, the ramp of it down to the
  beach — the walk's own apron (`outerZ` mirrors `shipFloorAt`), so the feet
  and the sand agree. Its edges are buried under the boards and the beach, not
  drawn as a rim. Inside it is her own wet sand (the beach's pale sand glowed
  in the dark of the hold); outside, the beach's. On it lies a pool of
  moonlight (`farMoonPool`): the moon is at -Z, the side this hole faces, low,
  so it shines in and on a little toward +X. Per-vertex colour (smooth at the
  beach's pixel size, no map), additive, **fog off** (an added colour fogged
  adds the fog's own: its dark would show as a pale sheet from far off), and
  faint — at 0.26/0.32/0.46 it was a white lamp; 0.075/0.09/0.135 is a cold
  wash. **Two wrong turns, both measured on screen:** the light laid on the
  floor hung in the air over the gouge torn in her boards just inside the hole
  and ended on its cut edge in a hard straight line; masking it and the sand
  away from the gouge carved the sand into a raised crescent. The answer was
  to let the sand fill the gouge (wherever it shows, it is above the boards)
  and lay the light only where the sand is thick (`F` > 0.2-0.45), so it is
  always on one unbroken surface. From across the hold it is a soft pale patch
  at the foot of the far wall; from outside it glows inside the hole.
- **The hole's edge, close up.** Crawling up to it showed pale stair-steps
  round it: the lip the hull grows on a cut, in her painted plating, and the
  lining cut on 0.33 m cells. Now the far tear's planks go by ARC LENGTH round
  the whole edge, up the ends from the sand (`pts`), thin enough to hang no
  more than 8 cm into the crawl space; a strip of her inner timber
  (`farReveal`) joins the lining to the plating round the edge, so the 0.7 m
  between them is torn timber and not the inside of her paint; and the lining
  is cut on 0.1 m cells (`holdSide` 152 x 33). The breach's own pale steps
  are as they were — rendered with the old lining for comparison, they were
  bigger then.
- **A shadow under each gull (`updateGullShadow`).** A soft radial map
  (64 px, linearly filtered) on a disc, stretched a span across and a body
  along and turned to the bird's heading, on whatever is under it:
  `gullShadeAt` is the wheelhouse ROOF (6.89) when it is over the house and
  above it, else `gullFloorAt` (the deck, the hold through the hatch, the
  sand). Strength 0.78 x k^2 with k = 1 - (h - 0.4) / 11.5 — measured 0.51 at
  1.5 m up, 0.19 at the hunt's 5.6, none past ~11.5 — so a dive darkens and
  tightens as it comes. None once the bird is down on the ground, stunned or
  dead (`landed`, `landedDead`). Not the moon's shadow, which at 6.6 degrees
  would land forty metres off. Warmed with the birds; a fight measured 8.2 ms
  a frame with all three drawn.

**A NEWCOMER'S PLAYTHROUGH, AND WHAT IT SMOOTHED (2026-10-14).** Walked from
the spawn to the wreck, in by the breach, up the ladder, the gull fight with
the sand shovel (timed swings only, no parry), the wheel, the head, the key,
the barricade, the chest, the peg, and out on hands and knees. Frames on the
ship 8-10 ms (p95 ~11); no errors. Found and fixed:
- **The gulls' motion.** The stoop went from a stall to 10.5 m/s in one frame
  — now `S.spd` ramps at 48 m/s^2 (full speed in ~0.2 s; the contact test
  uses |v|^2, not DIVE_V^2). The folded stoop wings blend in and out
  (`stoopK`) instead of switching. Knocked down or killed, a gull hits,
  bounces once (`bounced`, a fifth of its speed), then EASES onto its side /
  back (`gullEaseAngle`, wrap-aware: a tumble leaves it many turns round)
  instead of snapping; getting up, its angles are wrapped and the flight
  attitude rights it, from 4.5 m/s up, instead of a flip and a 7 m/s launch.
  Turning is rate-capped (4.5 rad/s, 7 in the stall and the stoop): when a
  course reversed it swung 0.6 rad in a frame. And it keeps clear of her
  (`gullClearY`): above her rail over the hull, above the wheelhouse roof
  rising smoothly within 1.5 m of it, and a dive's line is refused if it
  passes through the hull or the house (`gullLineClear`) — measured, no gull
  inside her in ~1,500 frames of a fight. A newcomer swinging on the stoop
  killed two and left the third at one in 30 s, taking nothing.
- **The helm.** Stepping up to the wheel moved the camera 0.23 m and 7
  degrees in its first frame (an exponential ease is fastest at the start);
  now `helmP` runs linearly over 0.55 s and `helmT` is its smootherstep —
  0.000, 0.001, 0.002, 0.004 m on the first frames, 0.054 at most. The
  instructions at the helm were never seen: looking out to sea nothing is
  hovered and `updateHover` cleared the prompt on the first frame; the helm
  owns the prompt now (`helmOwnsPrompt`). Solving it says "Something fell
  into the hold · E to step away" instead of going blank.
- **The crouch hint never showed** — the same clear; see ui.md, `flashPrompt`.

**HER STORES ARE THE OWNER'S PIRATE-SHIP SET, AND SHE IS STILL A CRAB BOAT
(2026-10-14).** `assets/pirate-props.glb` (`tools/pirate_pack.py`: the zip's
one mesh split into loose parts, parts whose boxes touch clustered into
pieces, each named, centred, based at 0, maps to 512 JPEG) replaces every
stowed box or cylinder she had — the furniture set's casks, the deck's own
casks and crate, two of the port pot stacks, the two loose hold baskets — and
each piece stands where the thing it replaces stood and is solid where that
was solid (`PIRATE` in shipwreck.js), so the swept walk is unchanged. **The
owner's word: she is a crab boat.** The cannon, the shot, the cutlass, the
treasure chest and the stocked anchor are left in the pack (an anchor was
tried on the foredeck and cut), and three of the five port stacks are still
her steel crab pots — the set has nothing like them and they are what says
what she was. Lit like everything else of hers: each material cloned with a
colour scalar per set (`K`), a cold cast on the wood (`TINT`), and an emissive
lift off its own map, 0.26 on the deck and 0.55 below it where no moon
reaches; metalness 0 (no environment map). Sweeps after: hold forward worst
0.092, deck bow 0.142, quarters 0.104, nobody trapped.

**`solid()` boxes are COLUMNS, 2.6 m of them, and carry a real `top` now.**
A player box runs DECK_Y - 0.4 to + 2.2 whatever stands in it. The gull
ragdoll took that as the gear's height, a gull that came down by the gaff's
post started inside one, and the push out of it fired the bird 4 m across the
deck in a quarter of a second. Each solid now takes an optional seventh value,
where the thing really stops (the pirate pieces from their measured heights
times scale, plus whatever is stacked on them; pots `0.03 + n * 0.36`; the
coil 0.25; the netting 0.45). With no `top` (the mast, the gaff post) a
ragdoll treats it as a column it is pushed out of and never lands on.

**A GULL BROUGHT DOWN IS A RAGDOLL (2026-10-14, `gullRagdoll`).** The model
is skinned at load (`gullSkin`, `GULL_BONES`: body, each wing in two, head;
weights by |x| past the shoulder 0.09-0.15 and the wrist 0.34-0.42, the head
past z 0.10-0.15 within 6 cm of the centreline). In the air the bones sit at
rest and the shape keys flap it exactly as before. Knocked down or killed it
becomes ten points (`GULL_RD`): a rigid five-point body (chest, tail, both
shoulders, keel — the keel is what makes it 3-D rigid), a wrist and a tip
each wing, a head; sticks for the bones and AT-LEAST limits for the joints (a
wing to the vertical and not over its back, swept so far, the wrist folding to
a right angle; the head lolls but cannot fold into the body). Position-based:
gravity 14, feather drag (wings 2.0/s, so they trail a fall), 120 Hz substeps,
four iterations; velocity is what the solve came to, clamped at 14, and a WALL
PUSH ZEROES the pushed axis instead of becoming speed (`rd.w`). Each point's
floor is `gullShadeAt` (deck, the hold through the hatch, the roof, sand),
asked once a frame at y + 0.3; walls are the wheelhouse box, the bulwark from
either side (`deckHalfAt` above DECK_Y - 0.35, the hull's own half less the
lining below) and the props by `top`. `rdPose` reads the body's frame (x
shoulder to shoulder, z tail to chest, against the rest frame `q0i`) onto the
group and turns each bone from its rest direction. Stunned, it thrashes
(zero-mean wing forces, so never a lift) and once down beats one wing against
the boards in bursts; the stun counts from its landing, and getting up hands
the frame to the flight code (`S.right` rights it at twice the bank rate for
0.9 s) while the bones slerp back to rest (`bonesOff`). Dead, it sleeps once
every point is under 0.06 m/s for 0.6 s. Measured: killed over the deck it
rests with every point exactly on its floor (min clearance 0.000), thrown at
the house it stops at the wall, thrown high it clears the rail and lands on
the sand; stunned at 2.2 m it lands, struggles, gets up at 1.2 s and is
hunting again in another second.

**AND THEY HAVE THE OWNER'S VOICES.** `gullCall` (five calls) and `gullCry`
(two cries) are cut from the owner's one gull take. Idle (`gullVoice`), each
of the three calls every 6-15 s while wheeling and 3.5-8 s once hunting,
`playSampleAt` from where it is, gain 0.24/0.34 falling off at 12 m and
silent past 110 — about one call every 3 s across the three, faint from up
the beach. The stoop's tell is a cry (`sfxGullShriek` plays `gullCry` when
loaded, the synthesised shriek before), a hurt is a cry at 1.2x, a parry 1.12x,
a death 0.84x. `sfxGull`, which every other gull on the beach uses, plays one
or two of the real calls when they have loaded, duller with distance.

**WHAT THE RAGDOLL'S STRESS TEST FOUND (2026-10-14).** Thirty throws at a
time from random spots on her deck, half kills and half stuns, checked every
frame for a point under its own floor, a point inside the deck's thickness,
NaN, and speed. What it took to come back clean (30/30, worst speed the throw
itself, ~10 m/s):
- **The bulwark goes by the BODY's side** (`rd.out`, worked out once a step
  from the five body points). Per point, a bird thrown just over the rail
  hung outside her by a wing still lying on her deck, the stick through the
  plank. Above the cap a point is free, onto the cap it lies on it.
- **Her hold's bulkheads are walls** (`rd.hold`): a stunned bird slid through
  the forward one and lay on the sand in her bow.
- **A floor that jumps up more than 0.15 m in a step is a RISER** — the
  wheelhouse's door steps from the side, the deck's edge from inside the
  hatch — the point is put back and PINNED there for the step (`rd.pin`), or
  the sticks drag it straight back in under the edge.
- **`GULL_BOXES`**: what the player's walk handles its own way (the hatch's
  coaming is `shipHoleEdge`, the ladder well's lip is walked into) or never
  needed (the hatch boards, the second coil, the bucket), as boxes with real
  tops. Pushed out by the face the point came IN through, so a 12 cm coaming
  is not crossed by a point more than halfway into it.
- **Stunned in the hold, it climbs out by the hatch** (`climb`): along under
  her deck at DECK_Y - 0.7 to the hatch opening, then straight up; the
  `gullClearY` lift is off for it. Before, it got up through the planking.
- The house rule pushes a point that STARTS inside the wheelhouse by the
  least depth, which is a metre in a frame — a test artifact only (no gull is
  ever inside it), but it is why spawn points in a test avoid the house.
Warmed, a fight with a stun and two kills: avg 7.5 ms, p95 8.7, max 14.7.

**THE SWEEP'S "STANDING ON SOMETHING NOT UNDER YOU" FOUND THREE OLD THINGS.**
The hold's two bulkheads were drawn a quarter-metre proud of her deck (a
ridge right across her, abaft the house and forward of the hold) that nothing
collided with — they stop under the planking now. And the floats and the
netting bundles down the port side had no box out to the bulwark, so you
stood inside them; both boxes run to the rail now (with real tops, 0.51 and
0.45). Deck strips after: -8.4..-4.6 worst 0.401 (a spot on the hatch's
coaming stepping into the hatch — a jump over the coaming still drops you into the
hold), 6.8..11.4 worst 0.089, nothing outside, nobody trapped.

## The chest through the barricade, and gulls that hit things

- **THE CHEST GLOWS A LITTLE** so it can be seen through the barricade's gaps
  from the deck: `dressChest` gives the chest's own materials a warm emissive
  (0xffd9a8 at 0.62) and hangs a small pooled lamp in it (`lpAlways` 11, so it
  is lit from the far side of the boards, not only beside it). Both breathe
  together in `updateShipChest` off `shipwreck.userData.chestGlow`.
- **A FLYING GULL HAS A SOLID WORLD NOW** (`gullSolidAt`): the sand cliff, the
  boulders near her (`rockColliders` within 70 m, cached), her wheelhouse
  below its roof, the mast and the gaff's post as columns, her hull and rail
  from outside, and her stowed gear up to each thing's real top. Wheeling and
  hunting it looks 0.35 s ahead and climbs over (`gullAvoid`); diving, passing
  or glancing off a guard it does not, and what it flies into puts it back at
  last frame's spot (`S.prev`) and knocks it down stunned (`bonkGull`).
- **AND IT MUST BE ABLE TO GET UP AGAIN.** The ragdoll keeps its POINTS out of
  the wheelhouse box grown by a point's radius; the flying bird keeps its
  BODY out of the box grown by 0.17 + 0.18. A bird that came to rest against
  the wall got up inside that wider margin, "flew into" the wall on its first
  frame and was knocked straight back down — measured: pass at frame 0, stun
  at frame 1, for ever. Getting up now carries `S.grace` 0.8 s, during which
  there is no bonk and `gullUnstick` eases it out to the nearest clear side.

## The key on the hook, and Billy off the wall (2026-10-15)

- **THE HEAD IS GONE; THE KEY HANGS ALONE.** `boatKey` hangs from the gaff's
  hook by its bow (`KEY_HANG`: a quarter turn about Y puts its flat to the
  helm, a quarter about Z stands it on end — the bow came out on top, checked
  in a render). At its own 13 cm it was a few dark pixels from the deck, so it
  hangs at 1.4 and comes back to 1 when taken, with brass at emissive 1.5 and
  a glint at strength 4.2 (2.4 peaked at 0.21 opacity and the night ate it).
  `shipwreck.userData.head` (still built by the model) is taken off the hook.
- **`dropShipKey` / `takeShipKey`.** The stars drop it into the catch basket
  (`scene.attach` keeps where it hung); it is takeable from the moment it
  lets go, so its pickup id is the hook's position on every load. Taken, it
  loses its aim sphere and its glint (`dropShine`) — the examine screen
  re-parents the world object, and a glint left on it shows there. A replay
  from a save whose chest is open does not hand a spent key back.
- **OLD SAVES** carry `headTaken`: `migrateHeadSave` turns a carried head
  whose key was still in its teeth into the key, drops the head's pickup
  from the replay (it would wait out the full eight seconds for nothing), and
  marks the key taken so it is not also in the basket.
- **BILLY'S LINES** are the owner's, verbatim; "Do you need help?" is offered
  once key, heading and "which ones" are all asked (`billyAsked`, saved).
- **THE PLAQUE'S SCREWS** are on the wood inside the scalloped corners in
  both photographs (`BILLY_SCREW_UV`, checked by drawing them on both PNGs).
  They ride a group that copies the plaque's position and rotation but NOT
  its scale — `scale.x` carries the photo's aspect and would squash a screw.
  Out, they lie on the wheelhouse sole (`SN.DECK_Y + SN.BR_STEP`).
- **THE CAPTAIN IS THE VERY OLD FISHERMAN** (owner's answer). See dock.md.

**SHE WAS PAPER (the owner, 2026-10-16): depth, rot, the bulwark, the gulls.**
- **`rotPass(S, {k, rust, seed})`** runs after a map's draw jobs on every
  surface that asks (`opts.rot` on hull, deck, plank, paint, inner, sole and
  wood): rot patches that LOWER the height (so the normal map sinks them), mould
  specks, rust discs with streaks running down, worm holes.
- **HER TIMBERS** (shipwreck.js, before "the hold"): stanchions inside the
  bulwark, two wales proud of her sides (lofted off `hullPt`, cut where she is
  breached or holed), a rib every 0.9 m up the hold lining (seven segments
  each, rotation x = +atan2(dz, dy) — the sign was measured), beams under the
  deck clear of the hatch and the ladder well, the deck's thickness round both
  openings, and carlins along the hatch.
- **THE BULWARK BREAKS BY THE PLANK** (`bulwarkWear(x, sg)`, `COURSE` 0.17).
  The old wear was a random dip at every 15 cm station and drew the rail's top
  as a saw blade — the torn sheet in the owner's screenshot. Now whole courses
  go out of a 1.45 m stretch, each lower course over a narrower span than the
  one above (a stepped notch), the old full gaps are a stub of one or two
  courses, and each station is a box of its own with end grain wherever the
  next is lower. **The cap rail only runs where the planking under it is
  whole** — it was placed at full height everywhere and floated over every
  worn stretch. Stanchions outlive the planking; now and then one is snapped
  off above the highest board left.
- **A replace in this file must be bounded by the function, not the next
  banner**: replacing from `bulwarkGeo` to "HER BULWARKS AND RAILS" took 500
  lines with it once (restored from the preview mirror). Find the closing
  `\n}\n` after the function's own line.
- **GULLS THROUGH THE DECK, the last of it.** The deck-slab rule (a point in
  the deck's thickness is kept in the hole it came from, or under the deck)
  stopped bones crossing the planking, but a gull dead on the deck BESIDE the
  hatch could drape a wing over the coaming and let it hang down inside —
  shoulder on the planks, wrist at 2.76 m inside the hatch, the bone through
  0.6 m of coaming. `rdCollide` now keeps every point below the coaming's top
  on the side of it the CHEST (particle 0) is on; over the top it is free.
  Forty random drops round the hatch: no point inside the deck, no wing
  through the coaming.

**THE FIFTH PASS (the owner, 2026-10-16, four screenshots).**
- **"A strip of wood sticking out of the deck each side, the length of her"
  was the HOLD LINING**, lofted to `DECK_Y + 0.35`: it stands inboard of her
  side (≤ HOLD_HZ 3.7) so it came up through the planking as a 0.25 m wall
  along the hold on both sides. It stops at `DECK_Y - 0.01` now. Found by
  casting the screen pixel the strip was on (`setFromCamera`) and reading the
  mesh's bounds — a straight-down scan missed it, the wall being vertical.
- **The hatch's deck-edge pieces ended IN the deck's plane** (top at exactly
  DECK_Y): 1.5 cm lower now.
- **HER TOPSIDES ARE THICK** (`bulwarkGeo`, `TOPSIDE_T` 0.13). The skin
  (`hullGeo`) stops at the deck — its rows run KEEL_Y..DECK_Y, `v` still the
  rail-relative one so the paint and holes do not move — and above the deck
  her side IS the bulwark: lofted on `hullPt` (flare and rake), outer face in
  `M.hull`, inner face, top and end grain in `M.plank`, broken a plank at a
  time (`bulwarkWear`). `transomTopGeo` is the same across her stern. The
  cap rail sits ON the top now (`railY + 0.035`, `TOPSIDE_T + 0.07` wide) and
  the stanchions lean with the flare against the inner face. `quadOut` winds
  every face by the normal it is told, so no face is guessed. The two rot
  holes that reached half a metre over the deck are kept to the skin: cut
  through the topside they read as a doorway in her bow.
- **The bow is solid**: walks from 21 foredeck spots × 8 headings keep the
  body's centre ≥ 0.34 m from the inside of her sides. MEASURE IT WITH THE
  RAKE INVERTED — forward the planking at x comes from a station up to 1.9 m
  aft, and `halfAtY(x)` at the walk's own x said the body was 6 mm inside the
  wall. From the sand, 35 walks at her bow: the only one that ended inside her
  skin went through the breach.
- **The dune cut** (main.js, `uShipCutTop` / `cutHW`) stopped under a rail the
  sheer lifts 0.3 m aft, and at 0.96 of her half-width, short of the thick
  sides: now `DECK_Y + BULWARK + 0.45` and `halfAtY - 0.06`.
- **The drifts** were spaced off her by `sz / 2` and then spun: spaced by
  `rEff = 0.58 · max(sx, sz)` now, checked over that whole reach.
- **A real hook**: one `TubeGeometry` along a J (eye in its own plane, collar,
  shank offset so the bowl hangs plumb under the eye, the bowl 1.38× thick,
  drawn down to a point) — the bowl's bottom where it was, so `KEY_HANG` did
  not move. The chain had nine links running down through the hook (sized for
  the head that hung under it); it is `NL` links to the eye now (three).
- **Signs**: `signMat` is old — 620 specks and 14 flakes back to the wood, a
  sun bleach over all of it, a grime line, a split, mould, letters at 0.82,
  lift 0.24. **WHEELHOUSE** over its door outside (`signBoardZ`, between the
  dead lamp and the roof edge). A manual render of a small far mesh can show
  it hidden: the distance cull (`bwCullR`) is only re-run by a frame.
- **No hints aboard**: the helm says only "E to step away"; "Something fell
  into the hold" and "Crouch (Ctrl) to get through" are gone.
- **Gulls and the new sides**: `rdCollide`'s inner limit above the deck is
  `min(deckHalfAt, hull - 0.13)`. 20 drops: nothing in the deck, the coaming
  or her sides.
- **ONE RAIL (2026-10-17: "the railings are sideways blocks, not connected").**
  The cap rail was 84 axis-aligned slabs, square to the world while her side
  curves and climbs: a staircase of loose blocks round the quarters. It is
  `capRailGeo` now, lofted on `hullPt` at `railY`, `RAIL_H` 0.07 tall and
  `RAIL_OVER` 0.035 over each face, top/edges/underside and end grain where a
  stretch is broken out; the transom carries the same section.
- **THE BOW CLOSES (2026-10-17: "a gap in the middle of the front").** The
  topsides skipped stations narrower than `TOPSIDE_T + 0.06`, which left a slot
  of sea where her sides meet. Every station is built now and the inside face is
  drawn in to her centreline (`In`: offset `min(T, halfAtY + 0.004)`, and the
  cap rail's `inOff` the same) — PAST the centreline by 4 mm, so the two sides
  overlap. At `- 0.003` a ray straight down her bow at 1.4 m still went out
  through a 6 mm slit; to close a seam, overlap it, never meet it.
- **Billy glimmers** (`billyGlint`, 2026-10-17): an additive star sprite on his
  body, depth-tested (so only through her door and glass), fog off, scaled to
  `clamp(d·0.03, 0.14, 2.6)` so it holds a few pixels at any distance; twinkles
  every 1.6-3.4 s over a sheen. Only while `billyState === 0`. Measured from the
  sand 14 m out: max 245 at its peak, in the doorway. From further up the beach
  her side hides the door — the line through the doorway only reaches the sand
  inside ~20 m on the walk's line.
- **A set star goes out** (2026-10-17: "it disappears instead of fully
  glowing"): `target` 0 for a set star, eased out at 2.2/s after its flare,
  and its sprites scaled by `max(lit/0.4, flare)` so no faint dot is left.
  Measured: 1.00 at 0.25 s, 0.22 at 1.25 s, 0.00 at 2.75 s; a broken run brings
  it back.

**THE ROUND OF 2026-10-17 (the owner: lantern, breakables, glimmer, flicker,
the reunion).**
- **The deck lantern is gone** (`S.userData.lantern` is no longer set).
- **Billy's glimmer waits for the reveal**: `updateBillyGlint` hides it until
  `wkSeen` and inside `WK.REVEAL` of her — the same moment as the sting and the
  FOV change. Its own scratch vector (`_bgV`).
- **No reunion.** The plaque goes straight on the wall when you hand him over
  (`returnBilly` → `mountBillyHome()`), and the fisherman's `fish` node is the
  last line, "I thought I lost you to the sea.", whose `enter` gives the Ring of
  Connection. No drawn frames of Billy anywhere: his pack icon is his photo
  (`billy.photo[0]`).
- **FLOOR FLICKER WAS THE HOLD POSTS' TOPS.** The z-fight scan (rays from above
  and from eye height in all directions, the FIRST hit and any parallel face
  within 2 mm behind it) found 13 cm squares in the merged `M.wood` lying in
  the deck's own plane every 0.875 m down the port side: the hold's frames are
  slabs from `HOLD_Y` to exactly `DECK_Y`, so each one's top was IN the walking
  surface. They stop 2 cm under it now. Anything that stands up to a surface
  stops short of it or goes through it; never flush.
- **SHE HAS THINGS TO BREAK** (`smashShipStore`, main.js; `nav.breakable`, the
  model): every barrel and crate of the pirate set and the three stacks of pots
  down her port side, 18 units. The barricade's door: a `physProps` entry with
  an invisible box proxy (in the SCENE at the unit's middle, so `mesh.position`
  is the world position every other path reads) and its `SN.props` box spliced
  out when it goes. The stores STAY BAKED (3-4 draws for twenty pieces): each
  unit's box is taken off its pieces before the bake — `shipwreck
  .updateMatrixWorld(true)` first, the stores group was only just added and
  `setFromObject` measured it in her frame — and on the break its triangles are
  found in the merged meshes by centroid and the index rewritten without them.
  A pot stack is its own group (one draw). Barrels go to six staves and two
  heads, crates and pots to their sides in halves; each piece is drawn with its
  triangles twice (wound back) so a stave is not a hole from inside without a
  DoubleSide clone (a compile on the hit frame), laid flat in its geometry, and
  kept aboard (`confine`: inside her sides; `restAt`: the deck, or the hold
  through the hatch). Gibs flagged `dry` skip the sea's float/hide and are
  folded into the rubble merge once at rest. Sacks are cloth and stay. The save
  carries `shipBrk` (unit indices).
- **The rest of the flicker scan** (rays from eye height in every direction,
  deck and hold): the quarters bulkhead and the window glass ran to exactly
  `DECK_Y` / the sill and head (now 2 cm short / 2 cm into them); the coaming
  started on the deck (its foot is 3 cm down through it now); the door steps'
  risers shared their treads' tops and the deck; the hatch edge pieces filled
  the same cube at each corner; the hold frames' overlapping segments were one
  section (every other one 4 mm slimmer). And **the deck has an underside**, a
  second sheet 2.5 cm down: as one double-sided sheet, everything standing on
  the deck had its bottom face in the hold's ceiling. The sole's half-width is
  clamped at 0.05 at the stem. A scanner trap: a ray that lands exactly on a
  grid line hits two neighbouring triangles of one mesh at the same distance —
  that is a shared edge, not a fight (the scan at z = 0 reported both the sole
  and the deck "overlapping themselves" from it).
- **The bow** after the 4 mm overlap: 0 of 1,296 rays from inside her bow
  below the rail get out.

**2026-10-17, round 2 — the catch basket and the tables break; the starboard waist opened.**
- **Units appended LAST to `BREAKABLE`** (a save's `shipBrk` unit numbers still mean what they meant): the two
  tables (`table_3` the mess, `table_1` the hold's workbench; `kind: 'table'`, `src: 'furniture'` — their triangles
  are lifted out of the furniture set's merge the stores' way, UVs and materials kept, so the pieces keep their wood;
  boxes off their own meshes before the bake, `shipStoresBoxes('furniture')`, which `furnish` feeds by pushing each
  PLAN entry's mesh into its unit's `pieces`) and the catch basket (`kind: 'basket'`, its own group like a pot
  stack, box off `setFromObject` at load, `walk: true`).
- **The mess table's mug, cup and lamp** are their own unbaked group now (`S.userData.messTop`, `noBake`), the
  table's `top`: they go over as gibs when it breaks (laid on the floor on a restore).
- **WALKED INTO** (`shipBreakWalk`, from `updateShipKey`): its box is a wall while it stands, so you never get inside
  it; within 0.45 m of its side and moving toward it is the blow. Measured: walking from (−3.3, 1.4) toward it in the
  hold breaks it and carries you on through where it stood.
- **The key without its basket**: `catchBasket.broken`; `updateShipKey` lands it on the boards (`lo + 0.02`), and a
  key already lying in the basket falls on to them (`keyFall` reset). Measured: rests at y 0.283.
- **THE STARBOARD WAIST** (the owner at (−4.45, 3.89): "I can't walk freely … around the pole"): the gaff post's
  solid is the post (0.38), not its 0.62 base plate; the rope coil at its foot is walked over (no solid); the barrel
  and the open barrel stand against the rail (`deckHalf(x) − 0.70 / − 0.64`); the deck crate pair moved a metre aft
  (x −0.9) — it left 14 cm round the post. Measured with real input: a lap of the post, the owner's spot out round it
  and back across, both waists end to end, a lap of the mast. `tools/shipsweep.js` strips −9…0: nothing trapped.

## The port rail's nets and floats, cut (2026-10-17)

The owner, standing at local (−5.36, −2.03) on deck: "get rid of these circle things and let me walk here". The five
`M.rope` icosahedron bundles at x −7.4…−5.4 and the four painted floats at x −5.2…−3.94, both hard against the port
bulwark, are gone from `models/shipwreck.js`, and with them the two `solid()` boxes that made them walls out to the
rail (`DECK_Y + 0.45` and `+ 0.51`). Walked: all eight headings free from his spot, and the rail itself end to end
both ways (x −7.6 → −3.8 and back). DON'T run `__shipSweep` over even a 4.5 m strip in one call: it is synchronous,
outran the 45 s tool limit and hung the tab until it was closed. Walk the handful of spots by hand instead.

## Every breakable breaks when walked or jumped into; pots and the key basket sound like crates (2026-10-17)

The owner: "take this out I get stuck on it" (the lone `sack` on the hold's sole by the bow stores, (-5.2, -1.45): cloth,
solid, unbreakable — removed), "make every breakable on the ship able to be jumped through", "give an actual break
sound for the key basket and baskets on top deck like the crates".
- `shipBreakWalk` no longer asks `u.walk`: any unit breaks when you move into it (within 0.5 m of its box, moving
  toward it) or come down on it (feet within 0.35 m over its top and falling, or standing on it). Measured: her gear's
  push-out leaves a body exactly 0.45 m off a box, and shoves a body off a top sideways — the old 0.45 cut-off and a
  "near the middle" landing test both missed every time. A frame that moves more than half a metre (a teleport, a
  restore) is ignored: placing the body beside a barrel broke it before that.
- Steel (pots, the key basket) breaks with the crate's crunch and snap plus `camBreak` (steel on steel), and every
  piece clanks (`sfxPropHit('metal')`) as it lands; it had two quiet metal taps.
- Tested in the pane: deck crate, deck barrel, hold barrel, both tables and a pot break when walked into; a deck barrel
  and a crate break when landed on; standing still beside one does not break it.

**The key lies ON the broken basket (2026-10-17, "the basket breaking covered the key drop").** Its floor was the
basket's floor, and the pieces came down over it. `shipKeyBed(x, z)` rays down onto the basket's pieces — live gibs
marked `keyBed`, and the rubble they settle into (`sleepGib` merges a settled gib into a per-material rubble mesh and it
LEAVES `gibs`: the entry is marked `r.keyBed`) — and takes the first face flat enough to lie on (|n.y| > 0.55). A box
was tried first: a wall of the basket landed on its edge and the key sat on top of its box in mid-air. The key is
lifted onto that surface while the pieces settle, and for good after (`keyFall > 4`).

## 2026-11-14 — her floor in the sand; the benches and chairs break; the key let down, seen; the king spoke in gold
The owner (three screenshots): "make this wood floor look less like a flat hovering texture make it thicker and connect
with the ground like a real crashed boat would. make this wood bench and chairs break as well. show a cutscene of the key
being lowered after the boat puzzle is complete. make this lighter part of the steering wheel you point at the stars gold
like the center of the steering wheel."
- **The floor at the tears** (`models/shipwreck.js`, before the torn planking): both tears are cut to the sand, and the
  sole was a sheet of paper 0.25 m up with daylight under it. Along each tear's foot every 0.15 m: a broken plank-and-
  joist end from just over the sole down to y −0.32 (into the sand), running 0.26–0.38 out past her line; a splintered
  board off the top every third, a frame end sprung out low every fifth; and a drift of wet sand (`tearDrift`, a strip
  mesh, `noBake`) from over the foot out 1.25–1.6 m to the beach, tapering into it at each end.
- **The benches and chairs**: `bench_4`, `chair_2`, `chair_3`, `bench_3`, `chair_5` are `BREAKABLE` units the tables'
  way (`src: 'furniture'`, kind 'table'), appended AFTER the basket so a save's unit numbers hold. 26 breakables, 7 of
  them furniture (was 2). Probe `shipNov14`: two smashed.
- **The king spoke** (the handle you point at the stars, its ring and knob): `M.gold`, the hub's (was `M.brass`).
- **The key, lowered** (`dropShipKey` → `keyLower`, `updateShipKeyCut`): not a fall under gravity behind your back.
  `keyLower` lets it down its line (`keyLine`, a 6 mm cylinder from the hook to its bow) over 3.2 s (after a 0.55 s
  beat), swinging and turning less as it goes, into the basket; there it lies flat as the fall left it (`keyFall` 4.01, so
  `updateShipKey` keeps it on the pieces), a metal tap, the basket rocks. A restore (`applyingSave`/`replaying`/
  `restore`) still just drops it. THE CUT IS ITS OWN CAMERA (`shipKeyCam`, drawn instead of yours in `animate` while
  `keyCut.live`; no hands): turned at the helm, the lens drew in on the WHEEL (it stands between you and the hook), and a
  body carried out onto the deck was dragged back into the wheelhouse wall by the bridge's hold. So you are not moved:
  a blink of black, the camera on deck beside the hatch (key local x + 1.5, `SN.DECK_Y` + 1.62, z ±2.5 — the hook is at
  (−3.3, 5.16, 0), the basket under it at the hold's sole), fov 38 → 28 when it is down, holding 1.3 s; a blink, your
  eyes. Measured: the cut camera dead on the key (cos 1.000), you 0.05 m from where you stood, 5.0 s in all.
  `keyCut` is the snorkeler's too: `updateKeyCut` returns for a `ship` one.
- **The key hangs ON its line** (2026-11-14, "make sure the key is actually visibly attached to the rope in the shipwreck
  cutscene"): the line ended 9 cm over the key's middle — short of the bow and off to one side; the key hung in the air
  under it. `keyLower.bow` is the key's highest vertex as it hangs (its own mesh, not `Box3.setFromObject`, which carries
  the aim sphere and the glint), kept in its own frame; every frame the line runs from the hook to a centimetre into it,
  leaning with the swing (`setFromUnitVectors`). Probe `shipKeyRope`: close-ups at 70 and 130 frames, the line into the bow.

## 2026-11-15 — the breach's drift is the beach
The owner's screenshot from her floor at the breach's aft end, looking forward along the tear (hold left, beach
right): "make this part where the boat connects to sand look better". The drift laid along each tear's foot
(`tearDrift`, 2026-11-14) was `M.wetsand` — warm grey-brown with its own map as emissive — a brown heap on the moon's
blue beach with a hard line where it went under. Raycast the seam before guessing: the drift was the only non-beach
thing there; the pale sheet beyond it is the beach's own swash (`SAND_EDGE_K`). Now it is `M.sand` (the beach's
material, every apron's way), banked to 0.24 m (was 0.15) at 0.04 m off her line (was 0.10) and reaching 1.3–1.6 m
out, so the broken plank ends stand IN it. Probe `breachSeam` (views `m4` is his shot; `farOut`/`farIn` the crawl hole).

## 2026-11-23 — every face laid in metres; her iron rusted from the owner's scans
The owner's screenshot from her deck along the bulwark: "these areas that just look like a stretched texture you made",
then "do 1 [the texture scale] and then use these textures on parts of the ship that are applicable as metal areas with
rust" (two Substance smart materials, `~/Downloads/MS_Collection_metal_84.spsm` / `_98.spsm`).
- **MEASURE IT: probe `wreckTexel`** prints, per material, map px per metre along u and v over every triangle (area-
  weighted), the stretch (mean |log(u/v)|), the worst places, and faces with NO uv extent. The materials are named now
  (`wreck.<key>`, after `M`) so it can say which. Before: dark 10.4x, wood 9.5x, steel 6.2x, rope 6x, plank (the bulwark's
  inside) 5.8x, paint 3x, inner 1.9x; 57.6 m² of hull with zero uv area. After: every one of
  those 1.00-1.21x. Left: the hull 1.68x (v keel to rail once, on purpose), `bunk` 1.64x and 1.2 m² without uv extent in the
  stores' TileSheet (both downloaded models).
- **The bulwark's inside face** took the plank map's v 0.88..1 over its 0.85 m (50 px/m up, 394 along): now
  `Vp = (y − DECK_Y − sheerAt(x)) / PLANK_VM` — a map course is a `COURSE` (0.17 m) counted up from her deck line ON THE
  SHEER (the courses follow it, and `bulwarkWear`'s missing courses are whole map courses), u at the same 84 px/m
  (`PLANK_UM`); its top and end grain at that scale. It is `uvLaid` so the general pass leaves it.
- **`layInMetres(S, rules)`** after the three `bakeGroup`s: every triangle of wood/rope ('grain': u along the face's
  longer side), steel/plank/paint/inner/dark ('upright': standing faces v straight up from `base`, lying faces u along
  her) gets uv = her own metres × D / (map px × repeat). The lining's D is 512 / (DECK_Y − HOLD_Y) from HOLD_Y, so its
  tide line stays at one height round the hold. Was BoxGeometry's one-tile-a-face uvs on everything built from `slab`/`cyl`.
  `mp.userData.px` gives a map's size before it has loaded (the rust map is loaded, not painted).
- **The paint map's per-tile grime band is gone**: laid at 533 px/m a tile is 0.96 m up a wall and the band came round mid-wall.
- **The stern and stem stitch** shared the two sides' vertices, whose u is her length — constant across the flat stern, so
  one column of the map was smeared over it. They have their own corners now: u ACROSS her (z / 5.2), the sides' own v.
  **The rot holes' lips** gave the inner edge the outer edge's uv (one row smeared through the lip's depth): offset by d.
- **HER IRON IS THE OWNER'S RUST.** A `.spsm` is HDF5 holding `.sbsar` graphs (procedural: need Substance to run) and
  their bitmaps, carved out by scanning for JPEG/PNG signatures: ~12 grayscale 2048 grunge scans (+ preview spheres);
  the two collections share most of them. Tiled 2x2 to check: the blotch and vein masks have a seam (left out); six tile.
  Those six are in `incoming/wreck-rust/` (gitignored, never committed) and `tools/rust_pack.html` composes one 512 px
  tile, a metre of iron (old black paint scratched to the steel, ~a third rust scale, runs down from it, quantised to
  16 levels, a Sobel normal): `assets/wreck-rust.jpg` (92 KB), `assets/wreck-rust-n.jpg` (220 KB). `metalMaps()` LOADS
  them (TextureLoader, NoColorSpace like the canvas maps). Every `M.steel` part wears it (stove, rails, stanchions, stays,
  gaff, hook, chain, bow roller, pots, dead lamp).
- **`M.steel` metalness 0.30 → 0** (METALNESS IS A TRAP: it only blacked her iron and the rust never showed) and its lift
  off its own map 0x3a2e22 x0.46 → 0x7c6a5a x0.24 (0xa08a76 x0.55 GLOWED orange at night — the stays like neon). Probe
  `wreckRust`: her deck both ways, the pots, the gaff, the stair, the stern, and close on the gaff, a pot stack, the stove.
- **Lying 'upright' faces that run ACROSS her** (the coaming's tops, the stairwell's lips) take u across: laid along her their
  boards were piano keys. The test is per triangle (> 0.3 m and 2.2x longer across), so the cap rail's short lofted stations
  do not flip. `layInMetres` is 7 ms (36,324 triangles). Probe `wreckCorners`: the owner's spot (`sternP`), run on the
  committed ship and on this one. FIXED 2026-11-24 (below; the deck's own mapping was never the cause): the seams zigzagging at the bow, starboard of the mast; a thin
  line of sea at the foot of the bulwark by the transom.
- Harness: `probe.sh` waits for any process whose command line holds its headless flag — a shell call that has that text
  anywhere in it (a Chrome launched by hand, even a note about it) waits for ITSELF. Give each its own call.

### 2026-11-24: the zigzag, the blue line, and three irons

- **The bow's zigzag was the BREASTHOOK, not the deck**: its v ran 0..1 across whatever width she had at each station, so a
  tile was squeezed into each and every triangle bent it. In the deck's own metres and phase now, with a riser and a timber
  along its after edge (a 5.5 cm step seen slantwise jogs the boards; bare, that still read as the same fault).
- **The "sea gap" at the stern was neither sea nor a gap: it was the DUNE.** The cliff's crest runs through her stern and its
  shader discards it inside her (`uShipCutHW`): 17 stations, 1.6 m apart, so at her quarter the chord ran 11 cm inside the
  curve and with the 6 cm margin stood in front of 13 cm of planking. 53 stations now, at the deck AND the rail. How it was
  found: rays against the ship alone hit solid plank, so cast against the whole scene (hits came back nearer, on `cliff`),
  and hide one mesh at a time until the blue goes. A ray test on half the scene is not a test.
- **Corrugated sheets** (`dressSheets`, `assets/rusted-sheet.glb`, `tools/sheet_pack.py`): each one's own vertices are the
  (u, w) of the surface it is nailed to and its thickness the way out, so a sheet is bent onto her. 31 of them, two draws.
  Anything new on a curve goes on the same way: `[sheet, at(u, w, t), u, w, opts]`. Offsets: 0.118 over the hold's ribs,
  0.10 over the wales, `TOPSIDE_T + 0.10` over the rail's stanchions.
- **Plating** (`plating`, in the block above the sheets) is the same idea for flat riveted plate; `M.plate` is
  `PLATE_T` 0.9625 m a tile because it has a HEAD AND A FOOT (mirrored up): lay it only where the iron is about that tall.
  Four tiles are the hold's sole to the wheelhouse floor, so the stove and the wheel's pedestal both start on a foot. The
  source's normal map is blank; ours is the Sobel of its colour and roughness (`tools/plate_pack.html`).
- **Rust colour is the sheets' own**, by rank (`tools/rust_pack.html`): their rusted and bare pixels sorted into two ramps.
- **Balance iron on screen, never by its map.** At a white tint the sheets went lilac and crimson; a tint that fixed them
  turned the neutral grey plate mint; the plate's map is twice as bright as the rust's. Three swings before it settled:
  `IRON`, `PLATE_C` and the k's beside them are one set. Stills at `&g=1.9` flatter it: look at `g=1` too.
- **An edge strip needs its second row of uv moved ACROSS the strip** — moved along it (the plating's upright edges, 1.4 m2)
  it is the old smear again. `wreckTexel` calls it `degenerate`; `wreckBare` lists what has no map (only her glow pool now).
- Probes: `wreckSeams`, `wreckSheets` (`PB_Q='&g=1.9'`: every view of the iron), `wreckBare`.

### 2026-11-24 (later): her timber a photograph, her stores reskinned, one family of tones, light in her hold

- **Her lining, sole and loose timber are files now** (`tools/timber_pack.html` -> `assets/wreck-{inner,sole,wood}[-n].jpg`),
  every board cut from ONE photographed plank texture: the wood half of the barrel map in the owner's furniture set
  (`furniture.glb` image 6). Wear from the scans and noise fields, never spots. `innerMaps`/`soleMaps`/`woodMaps` are
  `loadedMap` calls; nothing of theirs is in the paint chain any more. Lining and sole 347 px/m (they had 173).
- **`rotPass` draws rot as noise crests along the grain.** It stamped soft ellipses: from any distance the deck, hull and
  paint were spotted like a dog. (The memory rule: grime from noise, never circles.)
- **The pirate set wears our trim sheet, band for band** (`assets/wreck-stores.jpg`: its v bands are red 0-.118, rope
  -.150, iron -.4235, boards -.722, brass -.756, boards to 1). Its UVs untouched; the tartan is burlap (`wreck-sack`).
  A glTF's own texture is sRGB: a replacement map loaded by `TextureLoader` must be set `SRGBColorSpace` (and `flipY`
  false) or it comes out washed cream, while the wreck's own maps are NOT sRGB and were tuned that way — do not mix.
  1.2 m2 of the set mapped to a point is re-laid by `unpoint` onto the sheet's plain boards.
- **`wreckTones` is how her colour is balanced**: raycast a grid of pixels in each room to the material, read the
  displayed pixel back, report lum/sat/hue per material. Her family: hue 30-35, sat ~0.35, lum 17-23 on deck, 19-37 below.
  Outliers it found and fixed: the sheets (lum 9-12, hue 14 crimson), the stores (9-12), the gilt (sat 0.89), the rope (8).
  Left on purpose: the sea chest (47: the lamp by it is the game's cue), the wheelhouse paint (its designed sea green).
- **Light in her hold (`holdLit`, `WL`).** Per pixel, the moon traced through the FAR TEAR's real outline (it faces the
  7-degree moon) with the quarters' bulkhead shadowing it except through its door; `pow(N.L, 0.35)` so the grazing light
  still pools on her sole; the even emissive lift taken down away from the openings (`wlAmb`); cold sky under the hatch
  and the well (`wlSky`). NOT moon through the hatch or the well: at 7 degrees the moon clears her bulwark only from a
  metre outboard — the first version lit the deckhead as a pane of light. Shafts: the tear's outline extruded along the
  light, additive, `thick` from the face's angle to the eye (square-on faces are thin sheets; a near-horizontal face of
  the prism under the ceiling read as a pane too). 420 dust motes lit only inside the moon. Every material below decks
  gets it, including the stores, furniture and sheets as they land. main.js calls `holdLight.place(shipwreck, MOON_DIR)`.
  A JS template literal holds the GLSL: a backtick in a comment inside it ends the string (`Unexpected identifier`).
- Frame cost in her hold (`wreckCost`, against the committed build): no change beyond noise.
- Probes: `wreckTones`, `wreckWalk` (W held over every new thing; the quarters door stops you only at its barricade),
  `wreckPix` (one pixel's material, place and normal), `wreckCost`, `fossilLook`.
- **Mist and beams (2026-11-24, later).** Every material below decks fades to a cold haze with distance (`fog_fragment`
  in `holdLit`, 0.11/m in the hold, 0.05 in the wheelhouse), and THE MIST CATCHES THE MOON: eight dithered steps along
  the eye's ray each ask `wlMoonAll`, so the beam stands in the air where it really passes. The extruded prisms alone
  could not show it: at 7 degrees the tear's beam is a thin wedge along her sole, below a standing eye. In-scatter is
  0.75 in the hold and 0.16 in the wheelhouse (its windows light most of its air: at 0.45 the room went flat grey-blue).
- **The wheelhouse is lit by its windows**: `wlWin` traces the moon through the port band and the front glass, panes
  and mullions, onto the far walls (the even lift there x0.58). At 1.15 the panes blew her sea-green paint to white: 0.62.
- **Furnished** (the owner: "very bare"): chart (`chartTex`, drawn), mug, dividers, stool (solid), logbook, binoculars,
  VHF with its whip, a cold oil lamp hung aft, a coil of line — none on the centreline ahead of the wheel, none on glass.
- **The "rags" were the sand drifts**: sixteen flat-shaded icosahedra across the whole hold and quarters, lit from inside.
  Five smooth mounds by the two tears now (rims under her sole), and six lumps in the floor holes, not fourteen.

### 2026-11-24 (night): boards you can kick, a bridge that is furnished and solid, glass

- **Breaking is `shatterStore` + the rigid boards (`debAdd`, `debStep`, `updateDebris`, main.js beside `smashShipStore`).**
  A barrel: its staves (one to three pieces each), six bits of each hoop, three boards per head; a crate: its slats, top,
  bottom, corner posts; ten splinters. ~95 boards a store. Solid boxes with a rectangle of the trim sheet (`aUvR`, its
  bands `DEB_BANDS`), ONE InstancedMesh per material (two draws for all of them). Physics: gravity 15 (the gibs'), box
  inertia, sequential impulses at every corner under the floor (two passes), restitution only above 1.6 m/s, Coulomb
  friction, rolling friction that grows as a piece thins. LESSONS, each a board that would not lie still: divide a
  contact's impulse among the corners and it never adds up (a board sank at 0.49 m/s for ever); a rest test under one
  substep's gravity (0.08 m/s) never passes; a 3 mm hoop's own inertia rocks on its edge for ever (inertia floored at
  2.5 cm); a wall that reflects every touch never lets a board lying against it sleep (reflect only above 0.5 m/s); and a
  piece that has stopped going anywhere sleeps after a second whatever it still rocks. Asleep is free; walking through
  wakes and kicks (`kickT` 0.25 s each). Over `DEB_MAX` (1600) the oldest asleep goes. Restored broken: its boards fall
  and settle offline before the first frame (`quiet`). Pools compiled when the stores land ('wreck boards'). Measured:
  181 awake boards 1.1 ms a frame; a playthrough (`wreckPlay`) median 4.4 ms, p95 8.3, worst 20.9 (four stores at once).
  NOT YET: the sea keep's crate (a cut-out map: its slats have holes) and the cellar props keep the old gibs.
- **Two module names were taken**: `debris` (the beach's group) and `_dbC`. A new block in main.js: grep every name first.
- **The wheelhouse** (`BR`): the console a timber cabinet (plinth, lipped top, stiles) with the owner's PLATE let into its
  face and four gauges in it (`gaugeTex`: RPM, OIL, TEMP, AMP, needles dead), a radar set at its port end, the throttle
  quadrant to starboard of the wheel, the VHF; the chart table with a drawer and fiddle rails; clock and barometer on the
  after bulkhead (`clockTex`); an extinguisher on its bracket by the door. ALL SOLID (`solid(..., F - 0.1, F + ...)`: the
  wheelhouse floor band), checked by `wreckWalk`'s `wh:` lines. The console's middle stays low (invariant 9).
- **Glass** (`M.glass`): 14 % and nearly colourless, Schlick Fresnel reflection of a drawn night (sky, sea, the moon at
  `uMoonL`), smudges from `wearMap` taking it down, alpha up with F.
- **Billy is on a board** (main.js, `billyBoard`): an extruded shield, its back flush on the after bulkhead's face
  (BR_X1 - 0.075), the picture 6 mm in front of it; his child, so taking him takes it.
- **Placement**: the afterdeck's lone barrel moved to its others at the rail; the two sheets lying loose on the open deck
  are gone; the hold's two floor sheets lie IN their gouges on the sand (`onSand`: a gouge is wider than a sheet is long).
- **Skins (`bandSkin`, `geoSkin`) and the keep's crate and the castles' props (later the same night).** `shatterStore` takes
  `{ wood, wood2, iron }` skins: the ship's stores a band of their trim sheet; anything else `geoSkin` — a triangle of its
  own model (the bigger half by area), and round that triangle's uv a board-sized rectangle at that triangle's own scale,
  no wider than its patch — so an atlas never lends a board its neighbour's picture and the keep crate's cut-out map
  never gives a board its air. A fourth shape, 'planks' (a table, a stool, a cart: top boards, legs, aprons). Caps: six
  slat rows, sixteen staves (a 1.1 m roped crate made 292 boards). The castles' wooden props (`cpBreak`: K.mat 'wood')
  and the keep's crate (`smashKeepCrate`) go to boards; sacks, pottery and glass keep `cpFracture`.
- **Floors**: the castles' own `D.floor`/`D.nominal`; the keep's pier from `bunkerFloorAt`, and NEVER under its sea
  (`KEEP_Y + KEEP_SEA + keepTideAt`): off the pier the lookup answered with somewhere else's floor 800 m down. Over her
  hatch there is no deck: a board falls into the hold (`shipDebFloor`). Wood floats: off the pier it lies on the water.
- **Sleep, final rules**: lying on a FACE (`debFlat`, an axis within 10 degrees of plumb) — a board slowly toppling was
  frozen on its end by the "stopped travelling" rule; balanced on an edge it is nudged; and anything grounded and all
  but still for eight seconds sleeps (the keep's sea lifts a floating board every step).
- **`debPool` chains the source material's own `onBeforeCompile`** (the keep's island light) and must NOT `holdLit` it
  again — the hold light was declared twice and the program failed to link: 255 "program not valid" a load.
  `&glcheck=1` turns three's shader checks on (`renderer.debug.checkShaderErrors`, off for speed) — use it after any
  shader change. Empty pools are `visible = false`. `debWarm` compiles a place's board programs when its things load
  (the first break in the castle was a 230 ms hitch). A `//` comment on a ONE-LINE shader swallows the rest of it.
- **The hatch's sky** (`wlSkyCol`): the opening's rectangle widened by depth below the deck (a penumbra), a pool on what
  faces up, a column in the mist's in-scatter, the dust lit in it too. Dust: `gl_PointSize` capped, near motes faded.
- **Collision audit (`wreckStuck`)**: every solid box has geometry in it (dense rays: a chair or a wire basket is mostly
  air); a grid of standing places in the hold, on deck and in the wheelhouse, eight walks from each: no traps; one pocket
  with a single way out (hold 3.7, -3.3, by the quarters' chairs).

### 2026-11-27: the owner's materials, moon-true light, pots and furniture that break, a minute's life

- **Textures** (`tools/ship_pack.html`, sources in `incoming/ship/`): every planked map is cut board by board out of the
  "Old Wood" photographs — its seams found as the darkest columns, each board one band at its own offset, flip and tone.
  Same layouts and uv scales as the drawn maps they replace (`loadedMap(..., px = the OLD size, rep)`), so nothing moved.
  Old paint: `holds()` — flakes six times longer along the board, lost at its edges, kept on its raised grain (plain noise
  read as camouflage). The photo maps are darker: material colours re-balanced with `wreckTones` (deck x1.75, lining x1.45).
- **Light from the moon's real angle**: 7 degrees up, straight down the beach. On deck (`wlOnDeck`, `wlDeckMoon`): her rail
  on the moon's side traced per pixel from its real heights (`uRailN/P`, every course `bulwarkWear` took out is a gap) and
  the wheelhouse as a box — bars of moon across the boards, the rest in the rail's shadow. Outside (`M.hull`, `M.paint`): the
  lift falls on faces turned from the moon and holds on those turned to it, and a rim on grazing edges when you look toward
  it — so the side you walk up to is a backlit hull. The beach fog (main.js `fog_fragment`) has a stronger forward lobe and a
  long horizon haze under the moon (`fogH`); the lighthouse's haze cone is on the whole walk (faint off the island).
- **The hold toned down**: moon 0.78 (was 1.15), mist scatter 0.34, and NO dither in the in-scatter march (12 fixed steps):
  dither per pixel at 0.62 render scale is grit.
- **Crab pots rebuilt** (`basket`): round-bar frame, `netTex` alpha mesh, two funnels, a bridle; same 0.62 x 0.34. They break
  ('pot' in `shatterStore`): bars whole (`add(..., whole)`: a bar bends), mesh panels torn. Tables, chairs, benches go to
  'planks' with `geoSkin` off their own triangles. Their pools are warmed when the stores/furniture land (250/110 ms hitches).
- **A minute's life**: boards shrink out after `DEB_LIFE` (60 s); the castles' other pieces fade at 60 s; the ship's
  remaining gibs live 60 s.
- **Rot holes outside her hold** have her ceiling planks behind them (`M.dark`, 0.11 inside the skin) — they looked into an
  empty shell. `wreckHoles` (rays through her skin) lists every other opening; the rest are under the beach's drifts.
- **The coal** (main.js `coalBuilt`): the scan is KHR_materials_unlit — a MeshBasicMaterial; an emissive set on it broke the
  render in `refreshUniformsCommon`. Convert an unlit glTF material to standard before lifting it.

## 2026-11-27 — the stern at the dune, her deck light, three props gone

- **"This back part of the boat looks disconnected"** (her port quarter where the dune runs through her): two things. A rot
  hole (`HOLES`, was x 9.2) straddled the dune's face, so half of it went into the sand and a patch sheet hung beside it —
  moved forward to x 7.0 with its sheet (`SHEETS` id 3, u 7.45). And the pale vertical strip from rail to sand was the AFT
  END'S LINING coming out through her planking: six rows 0.44 m apart off `halfAtY` without her rake, lofted up past the
  deck into the flare. Now 18 rows on `hullPt` (rake and all), 0.14 m in, stopping under the deck. How it was found: a
  ray from the camera hit `wreck.inner` 2 cm OUTSIDE `wreck.hull`; the first-hit geometry's bbox (x 7.10..12.60, y
  0.85..3.50) named the mesh. Probe `sternLook` (`&v=` local views, `&ndc=` rays with the first hit's geometry,
  `&hidecliff=`), and `S.userData.hullDbg` / `sheetList` (her functions and where each sheet is, for probes).
- **Her deck's moonlight** (`wlDeckMoon`): the rail's shadow edge was 10 cm wide at any distance, so bars of full moon lay
  across her whole deck at 1.05 x N.L^0.35 — "none of the shadows make sense". The edge now widens with the distance the
  shadow falls (0.06 + 0.05 t), the wheelhouse's the same, and the lit term is 0.55 x (0.35 + 0.65 N.L): a grazing moon,
  a shade over the shaded boards. The wheelhouse's window patches are softer (`wlPanes` edges 0.12 / 0.08, the sill and
  head 0.10) and 0.34 (was 0.62).
- **Gone from the wheelhouse** (the owner: "the rope in the corner and the fire extinguisher and the storm monitor gauge
  thing make no sense"): the coil on the floor, the extinguisher on its bracket (and its solid), the barometer. The clock
  stays.

## The breach's slot, its walkable span, the hull's surf (2026-11-28)

- **The thickness of her side at a tear has to be closed.** Lining at HOLD_HZ (3.70) and plating at `halfAtY` (4.44
  amidships): cutting both left a 0.7 m slot between them, open at every edge of the breach and the far tear and running
  the length of her — from inside the breach you looked straight down it (the owner's "big gap in the hull that goes down
  the side"). The skin's turned lips are 10-26 cm and never closed it. `holdSide` now builds `wreck.tearJamb`: a quad from
  the lining out to the plating on every edge of the lining's cut, cell by cell, both faces with their own vertices (one
  set of vertices wound both ways gets cancelled normals from `computeVertexNormals`). `holdGap` (tools/probes.js) scans
  for see-through rays and walks every side; its only "gaps" are at y 3.90, over the bulwark.
- **The breach was walkable along its whole BREACH_X0..X1, but it arches shut** — 0.44 m high at its aft end, 0.76 at
  its forward one — so near either end you walked out through her plating. `BREACH_SPAN` in main.js samples
  `breachTopAt` once: the way through is where the lowest edge within ±0.15 m clears the eye by 6 cm AND within a body's
  radius clears 1.35 m (shoulders): lx about -6.3..-3.8. `atBreachX` and both clamps that held x in the hole use it. The
  rocks' `clearBreach` and the light's tear boxes still use BREACH_X0/X1 (they are about the hole, not the body).
- **Her hull's surf**: every spot down both flanks went up as a 4 m sheet on every front over 0.45, her stem 10 m. The
  fronts run ALONG her flanks, so a flank mostly takes a wash; a burst is a draw per spot on size × uprush speed
  (`runIn`, the shoreline's own speed over 0.3 s): stem `smoothstep(ss, 0.25, 0.85)`, flank `0.3 × smoothstep(ss, 0.45,
  1.1)`. Measured over 60 s (`holdGap&surf=1`, `RS_STAT`): 30 fronts reached her, 2 stem bursts, no flank burst; most
  fronts are 0.18-0.31 in size × speed.

## 2026-11-27 — the wreck as drawn, a Jolt mesh, and the eye kept off it
The owner, with a picture from inside her planking: "MAKE ME STOP CLIPPING THROUGH THE BOAT WALLS ANYWHERE ON IT".
`tools/wreckclip.js` (shipsweep's walk, the EYE against her own meshes by a ray per way, `&step=` spacing).
- **Before (deck, step 0.9):** the eye came within 0.17 m of drawn wood on 160 of 52,500 frames, and through it on 4. At her bow
  end (x -10.5), beside the hatch and the ladder well, at the rail on a jump, and beside the house.
- **`jphShipBuild`** (warm step `wreck physics`, after `wreck merge`): her visible, non-ghost meshes as one static Jolt mesh. The
  world's origin is now fixed at (0, 0, -650) for both her and the first castle.
- **`shipEyeGuard`** (after `updateShip`): aboard, the eye's level move since last frame may not cross a face (stopped `SHIP_EYE_R`
  0.24 short), and 8 level rays push it off anything nearer than 0.24.
- **After (step 1.4):**
  - Deck: 36 of 41,580 frames close, about a quarter of the rate before; 7 through, mostly at the hatch coaming and ladder well
    with the eye at 3.0-3.7 (going down into the hold), and "looking up" at beams.
  - House: 221 of 3,360 close, 7 through, at its walls (5.2-5.7, 2.3-2.5).
  - Hold: the walk ran out of time before it.
- **NOT finished:** the guard is level only. A ceiling or beam over the eye, and the eye going down the ladder well past the
  coaming, are not covered, and the house's walls need it at a second height or with a larger radius.
- **(2026-11-28) The ladder well is open on every side.** The owner: "take this ridge out where you can drop from the ship down to the
  steps make that poissible to walk down". `models/shipwreck.js`: the low lip (two long sides and the foot) and both handrails with
  their posts are gone; the stringers stay. `main.js`: the well's `shipHoleEdge` lip and the on-ladder rail clamp are gone. Over the
  well the floor is the treads (`shipFloorAt`'s ramp).
  `tools/wellwalk.js` (aimed at points): from the head down to the hold; from either long side at 0.3 and 0.7 of its run, onto the
  treads and down (≤ 0.15 m a frame); from the foot end, down and back up onto the deck. Before, the sides stopped you 0.4 m short.

## 2026-11-28 — the ladder well: the ridge out, the sides kept
Opened on every side, the owner looked down through the deck at its edge: "i shouldnt clip through this still i only wanted to be able to walk down". The low ridge planks stay gone; the tread handrails are back, a waist-high guard rail runs round the two long sides and the foot on the deck (`models/shipwreck.js`), and `updateShip`'s lip and the on-ladder rail clamp are back. `tools/wellwalk.js`: from the head, down to the hold; from either side, stopped on the deck at the rail.

## 2026-11-28 — her Jolt mesh less what breaks ("i cant walk through shipwreck door")
- `jphShipBuild` built her whole drawing as it stood: the barricade across the quarters door and every store, table and pot stack. Nothing
  took them out when they broke, so `shipEyeGuard` held the eye off a barricade lying in pieces on the floor. Now the barricade's group,
  `catchBasket`, `potStack`, `messTop`, `shipStore*` are skipped and any triangle whose middle is inside a `shipBrk` box (they are baked
  into her merged meshes) is cut (86 at the probe's load); the walk's own `SN.props` boxes keep you off them while they stand.
- `tools/wreckdoor.js`: the quarters door (barricade smashed) and the wheelhouse door, in and out, walking and running, straight and on a
  slant: 24 of 24 through. `jphTrisBody(tris)` is the body-from-triangles half of `jphMeshesBody`.

## 2026-11-30 — her far pieces dark; water in the hold's corner

- **Dark and tinted from far away** (the owner's screenshots): her exterior read black at range before her near maps came in.
  `models/shipwreck.js` lifts the exterior's emissive: hull 0.85, plank 0.62, paint 0.62, steel `ironCol(0.13)`, plate
  `ironCol(0.14, PLATE_C)`. Probe `wreckFar` / `wreckApproach` (`&d=`): her hull's mean luma from 150 m in to 12 m.
- **Water in the hold's corner**: the ocean's ship cut (`uShipHW`) is one half-width for her whole height, and her hull flares —
  at the bilge the water stood inside her plating in one corner. A second half-width `uShipHW2` (her hull measured lower down, at
  the punch: `m2 − 0.06`) is blended in by height over y 0.25–0.85 in the ocean fragment. Probe `wreckPocket`. (A backticked
  name in a GLSL comment inside a JS template literal took the page down while writing this: escape them as \`.)

## 2026-12-11 — the quarters cleared, the owner's furnace, bucket and rope, new crab pots, the wheelhouse repainted

- **What was clipping in the quarters** (found with probe `rayHits`, `&rays=` world rays, every hit's path, material and ship-local
  point — a ray beats a still for "what is that"): the "model behind the bed" was an oilskin (an icosahedron in `M.rope`) hanging
  under the starboard top bunk; the two black ovals on the port wall were the other two; a bucket stood half inside the aft bunk's
  end; the pale disc and lumps on the sole were a mug and a lamp "fallen" there. All cut. The starboard crate was turned 2.1 rad
  and its corners stood 1 cm off the bunk's post and 2 cm off the keg: squared (0.0) and 7 cm inboard (her frame at 5.725, face 3.535).
- **Her frames stand 0.13 square, every 0.875 m from x −7.4, their face at |z| = lining − 0.165 (3.535 aft).** A thing laid against
  the LINING goes 12 cm into a frame wherever one stands: measure the frame, not the lining. The after bulkhead's face is
  `HOLD_X1 + 0.01` (7.21).
- **The furnace** ("Old Furnace", Wacky, CC-BY-4.0; `tools/furnace_pack.py`: parts joined, feet at 0, 1.6 m, maps 128² nearest)
  stands in the aft port corner in front of the last frame, turned π/2 so its flue elbow goes AFT into the bulkhead with a short
  steel sleeve and a collar there; `S.userData.furnace` is the arrangement, main.js fills the group when the glb lands. Its first
  spot (flue into her side) cut the frame. The slab stove is gone.
- **The mess table's glass and lamp are props now** (`shipMessProps`): each a `makeProp` seated on the table's top (raycast on the
  merged furniture), its floor that top while the table stands and it is over it, her boards after (`shipPropFloor`, the dished
  sole); `shatterGlass` at 2.6. They were children of `messTop`, carried by the table's break as gibs. `wreckVerify` probe: the
  glass picked up and thrown breaks, the lamp nudged along the top does not, thrown down it does.
- **Tables, chairs and benches take blows** (`SHIP_TABLE_HP` 30, `B.hp`): a sword's 12 three times; `shipBreakWalk` passes them by,
  so walking into one never breaks it. One blow per 120 ms (`B.knockT`): several paths report the same swing.
- **The barricade's pieces are boards** (`debAdd` with `geoSkin` patches of their own material, the longest side turned onto x):
  they fall onto the sole and lie on it (`wreckVerify`: 13 boards, each its half-thickness over `soleY`), and kick like staves.
  Their pools are warmed with the pirate props. (Not saved broken — it never was.)
- **The breaking catch basket never told the key**: the pot path's `return` came before `cb.broken = true`, so a key on its way
  down landed on the basket's floor in the air. The basket block now runs first.
- **The owner's bucket and rope** ("Bucket", AJAY DHUNGANA; "Rope LowPoly Model With Texture", Md.saifulislam; both CC-BY-4.0;
  `tools/prop_pack.py <gltf> <out> <height|-width> <tex> <name> [still]`: colour to `tex`, normal to `tex/2`, metal/rough dropped):
  places in `S.userData.shipModels` (`shipModel(file, x, y, z, ry, scale)`), filled in main.js, one fetch a file, cloned. The deck
  coil at (−3.6, 3.6) had a steel stay standing up through its middle: it lies at (−2.45, 3.80), clear for 0.6 m.
- **The crab pots** (the owner's two photographs of Chesapeake pots): a 0.62 × 0.62 × 0.34 cube of rod (`rod`: a strut lengthened by
  its own radius each end, so corners close), black-coated hex wire (`hexMat`, a 256 × 148 tile = 2 × 2 hex cells, alpha-tested),
  a FUNNEL in each side (the wall built round its mouth from four rects, the funnel four quads to a slot 17.5 cm in, rod round both),
  a bait well of finer mesh floor to lid, faded orange cull rings high in two walls, the top pot of a stack with its line slack across
  its lid. Every pot stands ON the deck / the pot under it (`POT_H`; they had hung 2–3 cm over). The catch basket under the hook is
  the same pot OPEN (no lid, no well): the key goes in. `potMats` now carries `netKv` (the tile is not square) and the rod material.
- **The wheelhouse** (`tools/ship_pack.html` `doPaint`, `&only=paint` runs just it): green lost in long flakes up the grain, off the
  edges first; a pale undercoat and red-oxide primer round each loss; silvered timber, PALER than the paint; chalk streaks, salt,
  mildew, grime in the seams and down from the top; nails with rust runs. Coverage logged (green 66 %, bare 25 %). Its emissive went
  near-neutral (0x626862): the green lift greened the bare timber and the peel vanished into the paint at night. The dark-green
  sheets on its after wall are the owner's rusted sheet set (`shipSheets`), not the paint: `view` `&hiden=shipSheets` hides them.

**The blade's index (2026-12-11).** A swing aboard used to raycast all 202k triangles of the wreck 2–3 times (6–9 ms a call:
"the animation goes very quick … it goes invisible"). `shipBladeHit` walks a grid of her static faces instead and raycasts only
the loose things; every surface answers as what it is (`shipSurface`: sand, metal, rock, else wood). Anything new that can
break, move or be picked up aboard must match `SHIP_DYN` (or carry `userData.item` / `prop` / `part`), or the index will keep
its faces after it has gone. See weapons.md, "The swing that jumped in the wreck".

## The life ring (2026-12-11)

"Lifebuoy" by Gerhald (CC-BY-4.0, credited), packed by `tools/prop_pack.py` with `PP_AGE=1` (the owner: "give it some wear to make it
look old" — noise-field fading, yellowed whites, grime, scuffs, mildew; nothing round). Hung on the wheelhouse wall by its door in
`models/shipwreck.js` (`S.userData.lifeRing`, `shipModel('assets/lifebuoy.glb', 3.20, DECK_Y + BR_STEP + 0.47, BR_HZ + 0.07 + 0.002,
0, 1.0)`, rotated π/2 about x to stand on the wall), 152 px texture budget in main.js. Checked from four cams (`view` probe, `&dev=1`).

## Billy's board cut from the photo (2026-12-11)

The owner: "the fish is also not even on the plaque still. it needs to be connected and be squared up with the png of the fish". The
carved board (2026-11-24) was a shield drawn at 0.60 × 0.47 m and added as a CHILD of the picture's mesh — whose `scale.x` is the
photo's aspect stretch (`billy.spanX`, 1.386) — so it came out 0.85 m wide behind a photo whose own plaque is 0.71 m: 7 cm of second
board out past the tail and under the nameplate, worst seen from the side. Now `billyPlaqueOutline(img)` reads the board's outline
from the idle photo's alpha (every 2nd row, the left/right extents; the snout, which juts off the left edge, bridged by the line
between the edge's values at 30 % and 72 % down), in the picture's own plane units, so the same stretch lands it on the photo; the
bevel's growth is drawn in first (x by `bev / spanX`). `billyBoardGeo` extrudes it 2.5 cm (back on the boards, face 5 mm behind the
picture) and is swapped in when `billy-idle.png` lands; before that a shield fitted to the photo's plaque (`BILLY_PLAQUE_PX`).
The carried Billy's backing (a box at 0.70 × 0.72 of the plane) is the same board now, stretched with its face. Measured: the board
spans local x −0.254..0.261, y −0.256..0.251 (the photo's plaque, px 105–650 × 58–446 of 756×500).

### And the same wood when he talks, and the photos squared (2026-12-11, later)

- "make sure when he talks the wood texture stays the same in the back": the talk photo is another toy's board (lighter, orange
  grain). `billyMatchTalkWood` (once both are in) rebuilds the talk frame: every WOOD pixel (hue 8–42°, sat > 0.35, value > 0.22 —
  the fish is green/white/near-black, the nameplate pale, the rim black) takes the idle photo's pixel there, or, where the swung head
  uncovers wood the idle fish lies on, the nearest idle wood along the same ROW (the grain runs across). 64,667 + 10,647 px, none left.
  A colour gain on the talk wood was tried first: the grain still changed and the uncovered patch showed.
- "make sure the plaque is lined up correctly on the sides": both photos were shot a little off square (idle left side 394 px, right
  362, bottom 21 px uphill; talk 388 / 370), so the plaque hung crooked on the upright planks. `billyStraighten` (as each lands, 25 ms
  for the two) finds each side's median edge over two straight stretches clear of the corners and the snout, meets them in corners,
  and warps (homography, bilinear) onto ONE rectangle, `BILLY_PLAQUE_PX` (x 116–644.5, y 61.7–440 of 756×500), so they stay registered.
- The board's outline is now a Moore contour of the straightened idle alpha (snout cut along the left edge's line first); the
  row-scan version drew the top and bottom as flat lines and the board stood out past the photo in strips there — found by drawing
  the board RED (`MeshBasicMaterial`) behind the photo: any red that shows is board out past the picture.
- `tools/probes.js` `view`: `&billyf=0,2,…` holds Billy in that frame per view (kick and rock off).

### One painted plaque for both frames (2026-12-11, last)

"it still is off. make sure there is an even black border around the fishes wood board. and make sure when he talks it doesnt change
anything but stays even throughout". Straightening was not enough: each photo has its own rim (thick down the left and bottom, thin on
top) and its own plate, and both swapped with every word. `billyComposeFrames` (once both are in and straightened) now PAINTS one
plaque and lays only each frame's fish on it — see its comment for the recipe. What was learned getting there:
- The plate is darker in the photo than it looks — about RGB (140, 97, 43) — so a "pale pixels" search never found it, and the wood
  test classed it as wood; it is a measured box (`BILLY_PLAQUE_PX.plate`), copied raw from the idle photo into both.
- Two wood tests, on purpose. The board is built only from STRICT wood (hue 10–40°, saturation > 0.5): a looser test let the idle
  fish's pale belly into the board, hidden in the idle frame and shown when the talking head uncovered it. The idle FISH is everything
  that is not strict wood (so the idle frame is its photo, pixel for pixel, but for the border); the talk fish is everything that is not
  wood at any darkness (hue 8–42°, saturation > 0.35, max ≥ 22), which drops that photo's dark shadows on its board.
- A gap in the board (under the idle fish) filled with the NEAREST wood pixel along the row smeared one colour across it in streaks;
  mirroring the wood beside it back and forth across the gap keeps the grain.
- The screws (`BILLY_SCREW_UV`) are now square on the painted plaque, 150 × 130 px from its centre; at the old photo's spots they sat
  on the border at the corners.
- The 3D board is cut from the same points as the painted border (`billyPlaquePts` → `billyPlaqueOutline`), so their edges agree by
  construction; the contour trace of the photo is gone.
## She sat on the horizon as a lit blue card (2026-12-10)
The owner (a still from the spawn): "make sure the ships textures dont look all weird from afar … its not a natural sight of a
boat". `tools/wreckafar.js` (`&d=`, `&tag=`; the walk view, a 22° lens, and the lens with the far detail off — identical, so
not that): from ~70 to 150 m she is almost all fog, and the beach's fog is LIT toward the moon (`fogMoon`'s forward scatter),
so she came out a flat, saturated blue — hull (33, 60, 125) against the sky behind her at (31, 38, 60). Her materials now
blend most of that haze from the air's UNLIT colour (`WK_FAR_FOG` 0.95; `fogColor * fogTint * 1.7`; from 25 m, full by 70,
and not on her lowest metre so the lit ground mist still wraps her foot): hull (20, 38, 66), sitting on the cliff's own
(17, 31, 61) — a dark silhouette against the moonlit sky. Chained onto each of her materials' own hook with its own program
key (`|wkFarFog`); nothing else's fog changes. Within 25 m she is exactly as before.
- **TAKEN BACK THE SAME DAY**: the owner, "keep the fog on the shipwreck i just meant the dark spots from a distance stuck out too much".
  `WK_FAR_FOG` and its hook are gone; she wears the beach's fog as before. The dark spots were the hold's own haze (`models/shipwreck.js`,
  the `wlD`/`wlF` block): it goes on AFTER the fog and grows with distance, so every tear and hatch showed the hold near-black over the
  fogged hull. `wlNear` (1 to 18 m, 0 by 40) now scales that haze and the two mist columns: from the walk the holes are fogged like the
  rest of her; in and by her the hold is as it was. `tools/wreckafar.js`.

## 2026-12-11 — heavies break her furniture at once; her chairs picked up and thrown, on Jolt
The owner: "make the tables and chairs one hit with heavies. also make sure you can pick up smaller items such as chairs and throw them
around", then "use jolt physics".
- **Heavies.** Every blade blow reached her tables, benches and chairs as a flat 12 against `SHIP_TABLE_HP` 30, light or charged
  (`tools/probes.js shipFurn`: heavy 30 → 18). `glassStrike` now sets `blowHeavy` (`digPower >= MUT_HEAVY` or the overhead) around the
  prop's `onImpact(…, 'blade')`, and `smashShipStore` takes all 30 for it. A click is still 12. Measured: every table, bench and chair
  broken by one heavy; the mess table 30 → 18 by a click.
- **`glassStrike` hits the NEAREST prop on the line**, not the first in `physProps`: with the chairs bodies of their own, a click at the
  mess table went into the chair beside it.
- **The chairs** (`chair_2`, `chair_3`, `chair_5`: `u.chair` in models/shipwreck.js). `shipChairProps` (when the furniture lands, after
  its units) lifts each out of the merge (`shipStoreTris`) into its own group, feet at the origin, BOTH WINDINGS (lifted by its world
  corners one winding drew nothing — measured: the draw call and its triangles were there, the picture empty; a red stand-in showed it),
  a `PhysProp` with a box `hitProxy` (a ball round it took the table's blows), "Pick up the chair". Held: `shipChairCarry`, the tavern's
  hold (low, right, legs out). Its walk box (`SN.props`) goes the first time it is picked up. `B.prop` IS the chair now, so
  `smashShipStore` takes it as before; for its pieces `shipChairPose` + `shipChairTris` read where it is now (first winding only).
  A hard knock over `SHIP_CHAIR_KNOCK` 6 takes its speed off the 30: thrown about it goes at the fourth to seventh wall. Where it lies
  is not saved (a broken one is: `shipBrkGone`).
- **On Jolt.** Let go (thrown or set down) it is taken at once (`shipChairJolt` → `jphPropTake`), its `floorAt` kept aside as
  `_jbPerch`; `jphPropPlace` answers `'ship'` for a prop with `shipJolt` (her static mesh, `JPH.ship`), `jphPropFollow` accepts it, a
  knock there sounds as wood. Its hull is its own corners on a 1 cm grid (`pr._jhull`). When Jolt sleeps it, it is frozen as it lies
  (`asleep`) — on its feet, its side or its back — until picked up. With no Jolt the game's fall stands it back on its feet.
- **HER FLOORS WERE ONE-WAY IN JOLT.** Her decks and sole are single planes wound facing DOWN and drawn `DoubleSide` (`shipFloorWind`:
  winding normal y −1.00 under the quarters; no mesh of hers is mirrored), and `jphMeshTris(…, both)` doubled only STEEP two-sided faces.
  A chair thrown in the quarters bounced off the bulkhead and fell through the sole to −4.8 m. `jphShipBuild` now passes `both = 'all'`
  (every two-sided face, floors and ceilings too): 114k → 182k triangles, 299 ms (was ~228), heap free 105 MB. `shipJoltFloor` rays
  her floor (a Jolt ray is as long as its DIRECTION vector: a unit direction is a 1 m ray). Bodies dropped in her (ragdolls) meet the
  same floors now.
- Probes: `shipFurn` (`&shots=1` stills, `&trace=1` the first throw frame by frame), `shipJoltFloor`, `shipFloorWind`, `shipSolid`.

## 2026-12-11 — her tables and benches on Jolt too (the furniture's one rule: docs/notes/items.md)
`shipChairProps` now lifts every `u.kind === 'table'` (tables, benches, chairs) into its own `PhysProp`; only a chair is picked up. A table
or bench keeps its walk box, moved with it (`shipFurnBox`: her local [x0, z0, x1, z1, lo, hi, top]); what stood on a table rides on it and
is spilt once it leans (`shipFurnSpill`). `shipFurnKnock` → `furnKnock`; `shipFurnKick` from `kickStrike` outside the rooms. Measured:
a click 30 → 18 with a mark and an 8 cm shove; a kicked chair flies ~1 m onto its side; a heavy breaks a table.

## 2026-12-14 — no spray inside her hold ("water splashes should not clip into the boat that makes no sense")
- The spray's dry test (`wfxDry` in the waterFx shader) hid a drop inside her WATERLINE outline (`uShipHW` ×1.12 + 0.35, below 6.8 m).
  She flares: 3.8 m half-width at the water, 4.65 by her deck, so the upper hold within ~0.9 m of her sides was wet — `tools/wreckdry.js`
  (a JS twin of the test over a grid inside `SN.halfAtY`): 10.5 % of her inside, all of it 2–3 m up.
- Now `uShipHY` (vec4 × 17: her half-width at 4 heights from 0.4 m to `DECK_Y`, each section the widest of it and the half-way points to
  its neighbours) and `uShipHYy` (first height, step), set beside `uShipHalf` where her sea hole is cut. Over y 0 the test is also her width
  at the drop's own height + 0.15. Measured: the hold 0 % wet, the deckhouse 0; 20 % of a band 0.25–1 m OUTSIDE her planking is hidden too
  (most of it hugging the planks). Keep `wreckdry.js`'s twin in step with the shader.

## 2026-12-14 — the frame standing out through her bilge
The owner, a still from the sand by her stern (feet −1.28, −150.68, looking 0.49 rad): "get rid of these random pieces of wood/geometry
that is sticking out of the boat". Found by casting the screen pixel (`tools/wreckstray.js`: rays a grid over the view, then floods
the welded triangles round the hit face for the piece's own box): a 13 cm square timber, `wreck.wood`, local x −7.47..−7.34,
y 0.25..3.18, z 3.54..3.66 — one of the hold's FRAMES (`shipwreck.js`, "Frames and deck beams", seventeen a side). Each is placed at
`sg · hz` with `hz` off her half-width at the DECK, but she turns in lower down toward her ends: at x −7.4 her half is 3.96 at the
deck and 3.13 at the hold's floor, so the frame's foot stood 1.2 m outside her planking from the sand up. Each frame now starts at
the lowest height where her side is outboard of its outer face plus a hand (`halfAtY(x, y0) >= hz + 0.125`): it lands on the turn of
the bilge. The rusted sheets nailed over her rot (`wreck.sheetDeck`, the other piece the rays met there) are meant and stay.

## 2026-12-14 (later) — the bulkhead's end through her quarter
The owner again, from (−1.72, −150.84) looking 0.45 rad, up: "you didnt even fix the messed up model … make this piece not stick out
like this". Not the frame fixed above: the after BULKHEAD (`wreck.inner`, x −8.19..−8.01, ±3.54 wide, y 0..3.17) — a box as wide as
her DECK, but at x −8.1 she is 2.9 a side at her sole, so its ends stood 0.6 m out through her planking from the sand up, a plank on
edge down her side. Both bulkheads are now an extruded outline that follows her section (at each of 16 heights as wide as she is
inside both its faces, less 10 cm). LESSON: anything built off `halfAtY(x, DECK_Y)` and run down to the sole stands outside her toward
her ends; ask `halfAtY` at every height. `tools/wreckstray.js &sweep=1` rays her whole outside (both sides, both ends, three heights)
and flags any first hit that is not her skin lying outboard of her planking at its station and height; what is left is meant: the
rub rails (7 cm proud), the torn edge of the breach and the far tear, the broken floor ends run into the sand at their feet
(2026-11-14), the stern's ironwork. Filter it: `|z| − skin > 0.25` and not rock or sand.
And the rusted sheet on that quarter (`wreck.sheetDeck`, sheet 10 at x −8.75): the BENT sheets (ids 10 up, `rusted-sheet.glb`) keep
their own bend when laid onto her curve (their thickness is read as the way out of her), so on her quarter its edge stood off her side
as a red flap. On her OUTSIDE only flat sheets now (10, 14, 12, 18 → 0, 4, 2, 8, the same rust; curls halved); the bent ones inside
her hold stay.
And the sheets over her HOLES (the owner, from (12.04, −160): "a floating piece of sheet metal just floating over this hole in the side
of the ship. just get rid of it"): a sheet laid on `hullPt` is put where her skin WOULD be, hole or not, so one over a hole floats in
it. Three were: 12 at x 5.05 (−z, over the hole at 5.4), 3 at x 7.45 (+z, 50 % over the hole at 7.0 — "with its patch over it",
2026-11-27, which is what that patch looked like), 2 at x 10.35 (−z, 60 % over the hole at 11.0). All removed. `tools/wreckstray.js
&sheets=1` gives each outside sheet's share over `holed`/`breached`; every one left is at 0-2 %.
