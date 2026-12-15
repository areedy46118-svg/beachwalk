# Items and pickups

Lessons moved out of CLAUDE.md (in the order they were written). Grep before reading the whole file.

**Retro look.** `renderer.setPixelRatio(RETRO_SCALE)` (0.62) renders at low
res; CSS `image-rendering: pixelated` blows it up. `retroTex()` forces
nearest filtering / no anisotropy. Canvas textures are small (256²) and
colour-quantised. Everything is `flatShading`.

**Examine view.** `openInspect(model)` / `closeInspect()` — a "turn the item
over" screen (like the RE inventory). `inspectScene` + `inspectCamera` render
over everything when `inspecting` (animate() early-returns); `inspectFit`
centres+scales the model, `inspectPivot` is spun by dragging `#inspect`.
`frozen()` includes `inspecting`. Used by the crab (`openInspect(crab)`) and
the syringe; reusable for any examinable item.

**The extraction / combine.** Crab + syringe are separate inventory items;
"use" *either* while carrying the other → `startExtraction()`. A scripted
sequence plays in the inspect scene: an `extractRig` holds crab + syringe with
the needle at `_hinge`, and `driveExtraction(t)` (from `updateInspect`, ~3.4 s)
pops the cap, sinks the needle, runs `syringe.userData.setFill(0→1)`, then
lifts out. `finishExtraction()` sets `crabBled`, empties + re-caps the syringe,
adds a **"Jar of blue blood"** item (`makeBloodJar()`), and shows the jar as
the payoff.

**A scan with no UVs gets its texture PROJECTED — see the ring.** The
octopus ring is an STL and cannot carry UVs, so Poly Haven's rust goes on
triplanar in `iron.onBeforeCompile`: sampled along each object-space axis and
blended by the face normal. Two things it depends on: `USE_MAP` still wants a
`uv` attribute on the geometry (a zero one is added), and the blend normal
comes from `dFdx/dFdy` of the object-space position — NOT the `normal`
attribute, because `gltfpack.py --decimate` emits positions and indices only,
so `normal` reads as zero, the weights sum to nothing and the ring renders as
a black cut-out. Flat shading never notices, because three derives its
lighting normal from derivatives too. `uTri` is the tiling.

**Photo cut-out NPCs share `bakeCutout()`** — low pixel count, posterised,
graded cold, with blink as a fake eyelid (a band of forehead painted down
over the eyes, both frames baked once). Bradly and the Very Old Fisherman
use it. `startDialog(id, npc)` takes `{name, script, sprite}`; omitting it
is still Bradly. Both cut-outs come from `tools/cutout.swift`, which is
macOS Vision person segmentation and needs no dependencies:
`swift tools/cutout.swift assets/x.JPG assets/x.png 900`.

**HIS LEFT LEG IS PAINTED ON.** A photograph ends where it ends, and the
hard cut at his shin was the tell — so that leg comes off below the knee and
a peg goes on it. `paintPegLeg()` runs inside `bakeCutout` via its `paint`
hook, which fires BEFORE the downsample, the posterise and the grade: paint
it after and it sits on top of the picture looking like paint. It is painted
rather than modelled because he is a billboard and a 3-D peg would line up
from exactly one angle. The coordinates come from walking the PNG's alpha,
not from guessing.

**Crates are a factory now** — `buildCrate(x, y, z, yaw, onBreak)` into
`crates[]`, walked by `crateStrike()`; `crate`/`breakCrate()` still mean the
first. Gibs and puffs take the crate's own `y`, so the deck crate's boards
land on the deck. The key it holds is set down, not thrown: `PhysProp`
knows one ground, the sand, and a body bouncing on a deck two metres up
falls straight through the boards. The key itself is Sousinho's scan
(`assets/key.glb`), loaded async into the `keyModel` Group like the ring.

**The string courses are open-ended cylinders.** `CylinderGeometry` caps by
default, and three capped bands round the outside of the shaft are three
solid discs straight through the bore — floors at 7, 14 and 20.5 m that you
climbed up into. Pass `openEnded = true` on anything ring-shaped that crosses
the shaft.

**A KEY POINTED AT YOU IS A STICK.** The wheelhouse key was set in the
captain's mouth turned to run OUT through his teeth along +Z, and end-on a
key is fully foreshortened: no bow, no bit, nothing on it that says key, and
what you actually saw was a black rod hanging out of a dead man's mouth. Its
length is its own local X and its flat is its local Z (measured off the
scan: 15 cm by 5 by 1.5), so the IDENTITY rotation lays it across the mouth
with the flat toward you and the whole silhouette showing — clenched in the
teeth, the way anyone carries something in them. A few degrees off level,
because nothing in a dead man's mouth is straight. And it was black for the
usual reason: roughness 1 and a dark map on a surface facing away from the
only light on the beach. METALNESS IS A TRAP — tarnished brass reads as a
bright rough dielectric with a warm lift.

**THE WHEEL, THE STAR, THE HEAD, THE KEY, THE DOOR — one chain, and every
link had a break in it.** `dragWheel` was defined and never called: the look
handler took every mousemove, so the wheel could be grabbed and let go and
never turned. It is routed first now, ahead of `applyLook`, while
`wheelGrab`. The puzzle is a BEARING, not a lock: ONE star (`helmStar`) is in
the sky always, off her port bow, blinking on an irregular count (`bwHashJS`
of the beat, not a sine — a swelling star is a lamp), and holding the wheel
at `HELM_STAR_DETENT` for 0.8 s solves it and `dropShipHead()` lets the hook
go. The head is alexrmartinez's scan (`assets/head.glb`), and it could NOT
go through `gltfpack --decimate`: vertex clustering keeps positions and
indices only, and a face is a UV atlas — it rendered as a flat red blob.
`tools/head_pack.py` decimates in Blender, which keeps the UVs; note the
glTF importer loads images LAZILY (`has_data` false until the pixels are
touched), and the first build shipped the 2K PNGs whole. The built head's
Group is kept and emptied and the scan lands in it, so the hook, the
examine screen and the pack all hold the same object; the scan faces +Z in
its own frame and is turned to face the helm. The key is a SECOND load of
`assets/key.glb` into `boatKey`, a Group that exists synchronously, because
`boatKeyItem` and `holdable()` name it at module time — the old code read
`shipHead.userData.key` and nothing ever set it, so the key never existed
and the door could not be opened. `holdable` clones lazily, so an empty
group is fine.

**A DOOR YOU OPENED STAYS OPEN.** The shell door EATS the key — it goes into
the lock and stays there — and `holdDoorOpen` was not in the save, so a
checkpoint made on the far side of her came back with the wreck locked again
and `boatKey` still true, which handed you back a key you had already spent.
It is a flag now, and it is restored BEFORE the key's own gate so the two
cannot both fire. Same rule as the smiling one and the pack's cutscene: a
thing you have already done does not un-happen when you load.

**The crate and the ring.** The crate under Bradly is the game's one lock:
`crateStrike(P)` raycasts the crosshair at the crate itself — reading the sand
under it lands the ground point a metre past the far side when you aim at the
lid — and only `P >= CRATE_POWER` (0.75, ~two-thirds of a charge) breaks it.
It is a `rockColliders` cylinder while it stands, removed in `breakCrate()`.
The ring (`models/ring.js`) is a takeable that `openInspect()`s with
`equipLabel`/`onEquip`; `E` in the inspect view — not the click, which already
means "put it away" in there — calls `wearRing()`. Worn rings live in
`rings[]`, a separate array from `inventory` so `RING_SLOTS` is a real limit,
rendered by `renderRings()` into `#rings` under the hotbar; both sit in the
`#gear` column so the rings stay under the hotbar however many slots it has.
`#rings` stays hidden until `ringsFound`. `wearRing()` refuses a ring already
in `rings[]` — it duplicated once.

**Everything a mound gives up carries a shine.** The glowstick lights
itself, so it was obvious; everything else was a dark object dropped on a
dark beach at the moment the screen was full of flying sand, and it went
straight past people. `addItemShine()` on the relic, at a good size. The CD
is also STOOD UP in the hole rather than laid flat — face up it is a
hand-sized rectangle seen edge-on from standing height, and it read as a
sliver.

**A footprint's rim has to be a RING.** `makeFootTexture()` draws heel, ball,
arch and five separate toe pits, and the thing that makes it read as a print
is the pale lip of displaced sand round it. Drawn as radial gradients whose
inner stop sits inside the part, that lip FILLS each part pale — and since a
night beach is nearly black the pale wins and the whole print is a white
ghost, which is exactly what the first build did. It is strokes now, offset
toward the moon and stacked wide-then-narrow for softness, leaving the middle
to the dark pits. Toes must also stay clear of the ball; joined to it they
read as a paw.

**THE BOTTLE IS A DRINK, AND IT HEALS.** A click with it in your hand
(`onDrink`, the shell's own `onListen` door in `primaryAction` and
`attackAction`) brings it up under the lens and tips it back —
`MOUTH_AT` / `MOUTH_POSE`, blended into the arm the way the ear pose is,
with a small tremor at the lips — three gulps, and `hp` is full on the
second. Four sips in it (`waterSips`); each drains the model AND the copy in
your hand, which is found BY NAME (`water`, set in `models/water-bottle.js`)
and given the original's scale and position, because `holdable` clones and
`setFill` closes over the original's mesh. Empty, it taps hollow and does
nothing. Measured: hp 1 → 4 at 0.62 s, water column 0.176 → 0.124.

**SEEN THROUGH THE WINDOW, AND ONLY THAT.** Entering the column revealed
the SCP for one build and a fallback woke him on anyone who walked past —
the owner was killed coming back from the checkpoint. `scpInView`: the
middle of the screen on his spot from the round room's floor (`mushWhere`
'floor'), inside 45 m and 37 degrees, and there is no other trigger. The
`scpPhase` getter had to move into the ORIGINAL `__bw` literal, the
`abductDone` lesson again.

**AND THE RING IS BEHIND THE WALL, WITH THE BREAK'S OWN RIM.** It stood at
exitEdge + 0.06, which is the plane the wall is in, so from the nave a disc
of cave stone eighteen metres across hung in front of the apse and fought it
for the depth buffer. It is behind the wall now, and its inner rim is built
to the SAME wobble the shader cuts with, a finger's width inside it, so it
plugs the cut exactly instead of leaving a crescent of open wall wherever a
round hole and a ragged one disagree.

**AND THE GLOWSTICK IS A CRACKED LIGHT-STICK, NOT A LAMP.** At 17 over eleven
metres it washed a room out, which never showed on an open beach and showed
badly in the tunnel, where the owner was carrying it: the one place in the
game that is meant to be dark was the one place it was brightest. Eight over
seven metres.

**AND HE MAY NOT ARRIVE IN YOUR FACE, OR INDOORS BY DEFAULT.** The spawn is the
nearest cell behind you that the walk grid calls floor AND has room around it —
the free cells within a body's radius are counted, so a cramped interior corner
loses to the open ground through the doorway and the fight can start in the
yard, which is the better arena of the two. Scoring on clearance alone walked
him back off the open ground and into the room (measured: 1.2 m behind the
player, which is not "at your back", it is on top of you), so anything nearer
than `MIN_BACK` is refused outright.

**AND THE SAME THING CANNOT BE HAD TWICE.** `addToInventory` refuses an item
already in the pack. Every takeable that can be picked up more than once —
the shells, the note — builds a FRESH item object, so identity is a safe
test, and it is needed the moment anything hands out an item whose world copy
is still lying on the sand waiting to be taken.

**AND THE KEY COMES OUT OF THE HEAD IN YOUR HAND.** The examine screen was
the only door, which is a door you have to know about: you are standing there
holding a head with a key in its teeth and the obvious thing to do is reach
for it. `onPull` is the shell's own `onListen` door — a click, or E — and it
is a GETTER, so once the key is out the head is just a head. **And what you
hold is a CLONE**, so a change to the world object does not reach it and the
key stayed in the teeth of the head in your fist: `holdable` keeps its
builder (`vm.userData.make`) and clears the group first, so anything that
changes an object under a held copy can ask for it again.

**AND THE CORNER IS THE ONE UNDER THE POSTER.** Measured, not guessed: the
corner itself is full of cupboards, so the stand stands at the nearest cell to
it that a body actually fits in — 1.05 m out along the -x wall, under "IT CAN
HAPPEN HERE". The way to find a corner someone has photographed is to raycast
the render at the thing in the picture and read the object's name back, not to
reason about which wall is which.

**BEING HIT WAS THE ONE IMPACT IN THIS GAME WITH NO SPRING UNDER IT.** The
guard rings on one, the world rolls on one, an overhead dips the camera on
one — and a crowbar landing on the PLAYER got a red flash, a shove and a
lowpassed puff, which is why losing a quarter of your health read as a
nudge. Four things now, and the one that carries it is DIRECTION:

- **The head is thrown, and thrown the right way.** `hurtShock` is the same
  damped spring, released from its PEAK on the frame the blow arrives (a head
  is thrown in one frame, never eased into it) and ringing back through
  centre in two thirds of a second. `hurtRollK` / `hurtPitchK` are worked out
  from where the thing that hit you is standing, in the camera's own frame:
  struck from your right and your head snaps LEFT, struck from in front and
  it snaps back. **Positive `camera.rotateZ` is your head going left** —
  measured with a render, not reasoned about. It is applied around the scene
  render and taken off again, like `hitRoll` and `slamDip`, so it can never
  leak into the look state. About 5° on a light blow and 7° on a heavy one.
- **`k` is how hard it was, and everything reads off it.** A two-point blow
  is half of you and it used to arrive through the same flash as a nip; and
  the blow that leaves you on your LAST point is the one moment in a fight
  the game should be shouting, so it lands hardest of all (×1.22). Trauma,
  hitstop, the FOV punch, the knee dip, the knockback and the sound all
  scale with it.
- **BLOOD ON THE LENS, AND IT OUTLASTS THE FLASH.** Drawn once onto a canvas
  — big splashes bedded into the corners and edges with their own satellites
  and drips, and a mist over it — and hung on its own layer. Three things it
  needed. It is round the EDGES: the middle of the screen is where you are
  looking and a game that paints over it is a game you cannot play. It is
  BRIGHT red with a dark heart and a lit rim, blurred in CSS, because the
  first pass drew it near-black over a beach that is already nearly black and
  you could not see you had been bled on — a drop on glass is wet, and wet
  catches the moon. And it is a SIBLING of `#hurt`, not a child: a child is
  multiplied by its parent's opacity, and that parent fades to nothing in a
  second, while what lands on the glass should still be there two and a half
  seconds later. Its z ties with the HUD it is declared before, so it sits
  over the dark edge vignette that would swallow it and under the health bar,
  which must stay readable while you are being hit. It is drawn and encoded
  at the END OF THE INTRO, never on the frame you are hit — twenty
  milliseconds of canvas is nothing at a loading screen and a dropped frame
  in the middle of an exchange, the same reason the drain and the bunker are
  warmed.
- **And it sounds like a body, in the order a body feels it.** The crack of
  the thing arriving, the dull weight of it going in, a sub you feel rather
  than hear, and — a beat LATER, because the noise a person makes is never
  simultaneous with the blow — the breath it drives out of you.

**AND TWO THINGS STEERING ONE BODY IS NEITHER OF THEM STEERING.** He was
still catching on the table after the pathfinder went in, because
`updateMutantUnit`'s chase and `followPath`'s route were BOTH moving him
every frame — the chase straight at you and into the table, the route round
it. Whoever is steering, steers: the chase branch is off while he is on a
route. And the gate that let him ask for one was `dist > 2.4`, which is
exactly the range at which a table between you IS the problem; anything past
his own reach counts now. Measured: 17 of 17 with furniture between you.

**AND A TEST THAT KILLS THE THING IT IS MEASURING MEASURES NOTHING.** Two
whole rounds of "the read only fires 25 % of the time" were a corpse: the
harness was releasing a real charged swing next to him every iteration and
he was dead by the fourth. `heal()` keeps the PLAYER up and everybody knows
it; the same rule applies to whatever you are pointing at. Top his health up
in the loop, or the numbers are noise.

**ONE RULE FOR EVERY TAKEABLE ON THE GROUND.** A syringe is 14 cm and a CD
case is 12; on a dark beach at head height those are a few pixels and you
walk past them. Rather than a hand-tuned scale per item — which is how the
ring got a glint and the syringe did not — `addInteractable` gives anything
with kind `'inventory'` the same treatment: `makeNoticeable()` measures it
and lifts it until its longest side reaches `ITEM_MIN_SIZE` (0.42 m), then
adds the shine. It is a FLOOR, not a multiplier, so the shovel (0.81) and
the horseshoe crab (0.73) are left exactly as they were. Two things it has
to get right: the measurement SKIPS `hitProxy`, which is an invisible sphere
of at least 0.4 m — include it and everything measures the same and nothing
ever scales — and a scan that has not landed yet measures zero, so it retries
for a few seconds rather than blowing an empty group up to the cap.

**AND A COLLIDER MUST NOT REACH PAST THE CLAMP IT SHARES A WALL WITH.** The
sofa's discs were run out past the room's own outer clamp to close the
pocket behind it, and that is the same trap wearing the other hat: the
push-out shoves you to 5.24, the clamp pulls you back to 5.15, and the two
fight over you every frame. They stop a hand's breadth short of it.

**AND THE FLOOR OF A ROOM IS NOT THE SLAB IT WAS POURED ON.** The room read
as a black ring round a lit rug because the only thing under the furniture
was the same structural concrete as the outside. Terrazzo — a pale ground
with big chips in it — is what a dim room needs: something that catches
what light there is. A round rug in a round room with a hole in the middle
of it is a SECTOR of a ring, not a disc; a disc big enough to matter lay
straight over the open well you climb up through.

**MEASURING ANY OF THIS NEEDS `heal()` EVERY FRAME.** A sample that lets the
player die schedules `location.reload()`, and the page comes back mid-loop
with everything reset — the run reads as seven swings a minute and the
distances read as six hundred metres, and neither number means anything.

**A footprint is ONE depression with a shadow INSIDE it.** Built off a
photograph of a bare print in wet sand: the whole sole is a single shallow
floor with a continuous edge, the shadow lies inside along the wall that
faces away from the moon (the floor is darkened under a clip and the
darkening lifted off with `destination-out` through the same shape shifted
toward the light, which leaves a band on the far side), a faint lip sits
outside the lit edge only, and the toes are small deep pits. Two wrong
versions preceded it: pale rings round every part (a cartoon) and then rings
so faint the print was nothing at all. The wall shadow is what sells depth.

**THE JARS ARE COUNTED, AND THE MILLILITRES MOVED ONTO THE GLASS.** The
corner of the screen read "120 mL" out of a tank that filled up; what you
actually carry is JARS, so it counts them ("1 jar", "5 jars", the unit its
own span so the singular is right). `bloodAmount`, `BLOOD_PER_CRAB` and
`BLOOD_JAR_CAP` are gone and `gainJar(n)` is the one door — the tally, the
icon, the pulse and the sound in one place, so a jar handed over by an
extraction and a jar lifted out of a hole cannot drift apart. 120 mL is a
fact about one crab and it is PRINTED ON THE LABEL now, where a number that
never changes belongs. The first dig mound gives up a jar instead of the
ring (`dropJar`), and the ring comes off the knight.

**AND THE JAR ITSELF WAS A SHAPE, NOT A BOTTLE.** What makes a prop read as
old is the record of how it was MADE and what has HAPPENED to it since, and
the first build had neither: one clean lathe, a cap turned on the same
lathe, and a label that was four black boxes. It now carries the two MOULD
SEAMS it was blown in, a heel ring it stands on, a crimped foil cap whose
segments are pushed in and out so the highlight breaks up round it (a lathe
is a perfect surface of revolution, which is exactly what foil pressed down
by hand is not), a run of dried haemolymph from under the seal, sediment,
bubbles clinging up one side, and a drawn label — foxed, ink run, a ring
where something wet stood on it, a batch number in a different hand, and
torn away at both ends through an alpha map, because a label peels from its
ends first. Two things measured on screen: **the meniscus is a RING, not a
lid** (at full opacity the little dome on top of the blood is a flat pale
disc the width of the jar and it reads as milk), and **a mould seam may not
run under the label** — both the geometry and the label arc are in three's
(sin, cos) convention where theta 0 is +Z, so seams at 0 and PI put one of
them straight down the middle of the printing.

**AND THE OCTOPUS RING HAD NEVER ACTUALLY BEEN SEEN.** Its level was set
years of passes ago on a surface that was two per cent of a scan rendering
as speckle — near-white base, orange rust map, orange emissive over the
top. With the whole 45,000-triangle octopus finally on the screen it
measured (168, 114, 65) under the examine lamps: bright orange batter, not
metal out of the sea. At (85, 59, 36) it is corroded bronze with the rust
still reading in the pits, and the pits are the whole point of decimating
rather than chunking. The tiling was already right (`uTri` 0.062 on a
31-unit span is 1.9 repeats round it) — **check the level before the
tiling, and check both only once there is something to look at.**

**AND THE RING SAYS WHAT IT DOES.** `desc` on an item is drawn under its
name on the examine screen and in the pack's detail pane; the octopus ring
reads "10% Stamina Increase" and, worn, that is exactly what it does —
`stamMax()` is a forward hook filled in beside `ringItem`, the regen, the
breath and the bar all read it, and the STRIP ITSELF grows by the tenth
(150 px to 165) rather than drawing a bigger reserve inside the same width,
which would be a ring that changes a number you cannot see.

**A STACK IS ONE ITEM WITH A COUNT, AND `iconHTML` IS WHERE IT SHOWS.** The
one object in this game you collect more than one of was the one object you
could not find in your own pack: a jar was a model at the end of an
extraction and a number in the corner, and `jarItem` was literally `null`.
It is an item now, and because it is the SAME item object every time,
`count` is the whole of stacking — `addToInventory` has refused a duplicate
by identity since the day a ring appeared twice, so a second jar lands on
the first instead of taking a slot. The badge goes on `iconHTML`, which is
the one door the hotbar, the pack grid and the ring row all draw through, so
all three show it by construction. `gainJar` writes the count BEFORE the
add, because the render reads it.

**AND THE CORNER NAMES WHAT IT COUNTS, IN THE GAME'S OWN HAND.** It read a
monospace number and a small dim "jars" — a different voice from every other
piece of text on the screen, and the thing it counted was never named. "1
BLOOD JAR" in the prompt's Georgia, letter-spaced, uppercase and white.

**AND A RING IN YOUR HAND GOES ON YOUR HAND.** Putting one on was only ever
reachable from the examine screen, on the argument that that is where you
can see what you are wearing — true, and it also meant the gesture everybody
tries first, holding the thing up and pressing the button, did nothing.
`canWearHeld` is the shell's own `onListen` door and is asked of the ITEM,
so the next ring inherits it. The pack shows the ring slots too, drawn by
the same `renderRings` into both hosts so they cannot drift.

**A COUNT BESIDE A PICTURE OF A JAR DOES NOT NEED THE WORD "JAR".** The
corner reads "2x" in the blood's own blue — the icon says what it is, and a
label naming its own drawing is the caption on a photograph of a caption.

**THE DOOR IS CUT TO THE ARCH, AND THE ARCH IS MEASURED.** "Make this line up
perfectly with the stone arch, don't add any stone yourself" is one job, and
the reason the first door needed a surround of its own is that it was built to
numbers somebody typed: 2.62 m wide, springing at 2.20, radius 1.31, against an
opening that is actually **3.84 m wide, 4.05 m to the crown**. Three quarters of
the width, off-centre by half a metre, and a ring of invented voussoirs round
it to hide the difference.

Nothing about it is written down now. Rays go at the wall from a hand in front
of its moulding: the recess behind the arch is at x = -20.40, the wall's face at
-20.11 and the moulding at -19.82, so a hit past -20.31 is INSIDE the opening
and anything nearer is outside it, and bisection between the two gives the
jambs and then the head over every plank's own middle. The leaves are built to
that profile and to nothing else, set a finger back into the reveal so the
model's arch frames them. **And a semicircle fitted through the crown and the
springing is not good enough**: this is a SketchUp polygon, and the circle
through its own crown (11.599) and half-width (1.919) stands up to five
centimetres proud of the real head all the way round — which is exactly the
sliver of daylight a shut door is judged by. Measure the profile, do not fit it.
The two meshes it cuts through are found once with a handful of rays and asked
directly after that, or the bisection is a hundred thousand bounding spheres.

**AND TWO JARS OF BLUE BLOOD AT THE END OF THE PASSAGE.** It runs six metres
back over the stall and stops at a blind wall, so there has never been anything
down there to have gone for. The far end is FOUND — the last station the walk
still has a floor at — and the jars are the beach's own `dropJar`, which now
takes a height, so the count in the corner and the stack in the pack cannot get
out of step with what the first cache hands out.

**AND THE QUARREL IS A SIDE NOW, NOT A PAIRING.** `u.st.foe` made another
creature the thing every distance and aim is measured to, and with three in the
room it is re-read every frame: the pair both want Wong while he is alive, Wong
wants whichever of them is nearer, and the moment he goes down **neither of
them has a foe left** — which is `mutFoePos`'s own rule for turning on the
player. Nothing had to be written to make the last beat happen. A blow of YOURS
still takes its man out of the quarrel and gives him to you, and that is a flag
now (`st.mine`), because a room that re-reads its sides every frame would
otherwise hand him straight back.

**THE FORGOTTEN WEDDING RING, AND THE FIRST ENVIRONMENT MAP IN THIS GAME.**
Cécile Amstad's "Jewelery - Ring- Diamonds", at the back of the bore between
the two jars, worn for six per cent of your pace per jar of blood you carry.

- **READ THE LICENCE, NOT THE FOLDER NEXT TO IT.** Every other model here is
  CC-BY; this one is Sketchfab Standard, and the credit was written wrong
  before the `license.txt` was opened.
- **AND READ EVERY MAP BEFORE DECIDING WHAT THE MODEL NEEDS.** Measured: all
  five of its baseColour maps are PURE WHITE and all four normal maps are
  FLAT — sixteen 4096s, a quarter of a gigabyte, of which the only content is
  five metallic-roughness maps and two emissives on the stones. They are all
  kept anyway (2.00 MB at 2048/1024, an rms of 0.9 of 255 against the
  originals): the white and the flat cost 130 KB, which is less than the
  argument about whether they are the artist's textures.
- **METALNESS IS A TRAP — the seventh time, and the first time the answer is
  not to change the metal.** Every material here is metalness 1, which is what
  a ring IS, and a metal has no diffuse term: shipped as authored the band
  rendered as a black hoop with two pale bands where the view model's own
  directionals strike. What a jewellery viewer shows it against is an
  ENVIRONMENT. `ringEnv()` is 128 by 64 pixels of this beach's night — sky,
  ground and the moon where `MOON_DIR` says it is — through three's PMREM, set
  on this ring's materials and nothing else, so the model and its maps are
  still exactly the ones in the file. `envMapIntensity` was swept: 1.6 is
  still a dark hoop, 4.2 reads as metal face-on.
- **AND `ITEM_MAX_BOOST` IS 3.2, SO THE FITTED SIZE IS THE SIZE.**
  `ITEM_MIN_SIZE` (0.42) is a floor every takeable gets, and it cannot reach a
  true-size ring from 21 mm — measured in the bore, that is two pixels at two
  metres and the glint is the only thing you could ever find. Fitted at the
  octopus ring's own 0.055 it comes out at 0.195 on the floor, which is what a
  takeable looks like here.
- **AND `makeNoticeable` GIVES UP AFTER SIX TRIES.** It measures the group and
  retries for 5.4 s, so a 2 MB model that lands after the cut into the room is
  a ring left at true size for the rest of that game — a race between a
  download and a doorway. `dropWedRing` waits for the model instead.
- **AND THE PACE YOU WALK AT HAS A DOOR NOW.** `speedK`, beside `stamMax`: the
  one place the player's speed is worked out multiplies by it, so an item can
  change it. Measured on open sand, 100 ticks to terminal speed then 60 more:
  4.76 m/s with no ring and 4.76 with four jars and no ring, 5.90 wearing it —
  +24.0 %, which is four times six.

**THE JARS ARE A NUMBER, NOT A THING YOU CARRY.** They had a stacking slot in
the pack with a badge on it, and the owner's word is the corner and nowhere
else — which is right: a jar is not held, equipped or used, and two places
showing the same tally is one of them lying the first time they disagree.
`gainJar` no longer adds it, and a save from before this is cleaned up on the
way through.

**THE SKULL KEY, AND THE FIRST DOOR IN THIS GAME THAT IS REALLY SHUT.**
VISHNUGAMER's "Skull Key" (Sketchfab Standard — read the licence, not the
folder beside it) lies between the candles on a plinth in the catacombs' lower
vault, and the barred door out of them is locked until you have it. Shipped
EXACT by the owner's word: all three meshes, 256,688 triangles, its own
colour, metal-rough and normal maps at 2048/1024 — 8.7 MB, at the back of
`ASSET_REACH` with the room it lies in. Its three `Object_N` are the
65,532-vertex chunks a 16-bit index split and not an LOD chain, so they ship
together (the octopus ring's lesson); and **METALNESS IS A TRAP for the
eighth time** — it ships metallic, a metal has no diffuse term, and the answer
is `ringEnv()` again rather than touching the metal.

- **A KEY OPENS A DOOR FROM THE PACK.** The owner's word, and the wreck's
  shell door has done it since it went in (`inventory.includes(boatKeyItem)`);
  the catacombs' door is written the same way. It is never in your hand, and
  it is not eaten — the wreck's door swallows its key, and a skull is worth
  keeping. `catDoorOpen` is on the save, like `holdDoor` and `dojoWon`.
- **AND A LOCKED DOOR SAYS SO WITH NO VERB.** `bare` while it is locked, so
  the prompt reads "The door is locked." and carries no E — the prompt is the
  thing that sends you back down for the key. With the key in the pack it
  reads "Unlock the door" and turns once.
- **AND A STATION HAS A HEIGHT.** The candles are measured, not typed: the
  scan's own `Candle` mesh is one mesh per material, so a candle is a cluster
  of vertices (the skull piles' trick), and `CAT_KEY` is only a spot to look
  round. The first pass windowed that in PLAN alone and caught two candles
  from a room two storeys up — the middle came out a quarter of a metre off
  the ring and the key lay on the plinth's edge. The window is a box now.
  Two buckets a finger apart are also ONE candle, or the fragment weights the
  middle toward whichever it belongs to.
- **AND IT LIES ALONG THE GAP THEY LEAVE.** A 0.42 m key laid on the room's
  square crosses two of a ring of four; the bearing is swept for the line
  whose BOTH ENDS are furthest from any candle, which here is the diagonal —
  107 and 108 degrees of clear air against 68 and 77 the other way.
- Measured after: the key lies at the centre of the ring; the door reads
  locked and bare without it, "Unlock the door" with it in the PACK and
  nothing in hand, and opens onto the sand at (12.6, -800).

**THE RUDE TRADER, AND THE FIRST THING THE JARS EVER BOUGHT.** EZ-GAZI's
"BOUNTY HUNTER" (CC-BY-4.0) stands at the foot of the sand wall a little
short of the stones, arms crossed, looking out at the water. E, and he says
"Just buy something..."; what he has is one glowstick and two bottles of
water, and what he wants is the thing you have been filling jars with all
night. He is not a `MUT_KINDS` entry and has no fight in him — a model, a
hit proxy and a script, the snorkeler's own arrangement.

- **A SHOP IS A DIALOGUE NODE WITH A GETTER ON ITS TEXT.** Every answer he
  has — sold, sold out, you cannot afford it, you already have one — is the
  same node; what he says is decided by the SALE and not by which line you
  pressed (`traderSaid`). Choices are re-read every time a node is shown, so
  looping back to it is the whole of "buy something else".
- **AND THE SAME THING CANNOT BE HAD TWICE.** `addToInventory` refuses an
  item already in the pack by identity, so a sale that did not ask would
  take the jars and hand over nothing. The water is the interesting case: a
  bottle you have DRUNK is gone from the pack and can be sold again, and a
  bottle you still carry is refilled instead (`refillBottle`), which is the
  same jar for the same water and needs no second item.
- **AND SPENDING GOES OUT BY ITS OWN DOOR.** `gainJar` pulses the corner and
  plays the sound of a jar ARRIVING; `spendJars` is the other direction.
- **HIS ARMS ARE THE ONLY THING HERE THAT WAS LOOKED AT RATHER THAN
  MEASURED**, and even they were solved rather than typed: the rig's own
  axes were found by ROTATING each one and reading where the hand went
  (`upper_arm` local -Z brings the arm down and in; local X swings it
  forward), and then a coordinate descent put each hand on a target across
  the chest with the elbow held out. **The forearm is 0.22 m**, so a hand
  can never reach the opposite elbow: the best this rig can do is the
  gauntlets meeting at the centre line, which is what crossed arms look
  like anyway. Weighting the elbow too little collapses it onto the chest
  and reads as a man hugging himself — that is the one number that matters.

**AND A LONG THING LIES ON THE DIAGONAL.** Fitting the longest side to 0.80
of the tile is right for a crab and absurd for a katana: seventeen pixels of
blade down the middle with the whole tile empty either side, using a tenth of
it. A tile's diagonal is 1.41 times its side and it is the only free size
there is. The silhouette's own long axis comes out of the same second moments,
and anything over `ICON_ROLL_AR` (2.6) is rolled onto the diagonal and fitted
again — the two shovels, the katana, the bottle, the glowstick, both keys, the
skull key and the syringe; the CD, the crab, the rings, the head and the
revolver read as they are and are left alone. **AND THE ROLL HAS TO BE THE
OUTERMOST TURN**: at three's default XYZ Euler order the z is applied to the
object FIRST, under the pitch and the yaw, which is a turn about an axis
pointing wherever the model happens to point — measured, every rolled icon
came out 10 to 25 degrees off the diagonal it was aimed at. `'ZXY'`, and with
z = 0 the two orders are the same rotation, so nothing unrolled moved. After:
every rolled item lands at -43 to -48 degrees.

**AND THE CACHE MADE THE REPAIR A NO-OP.** "The item icons keep changing to
look awful after a checkpoint" is the drawn fallback becoming permanent, and
the retry that exists to fix it had been dead since it was written:
`renderHotbar` keeps a per-slot cache and rebuilt a slot only when the ITEM or
the COUNT changed — and when a scan lands, neither does. Only the `src` does.
The cache key reads it now, and the retry walks `rings` as well as the pack,
because a worn ring is the one item on the HUD that is in neither list the old
loop looked at. Measured end to end: a model taken away and put back goes
drawn → RENDER inside the 600 ms timer, with no reload and the pack shut.

**AND A RING DROPPED ON A RING SLOT GOES ON.** The pack's drag only ever
looked for an `.islot`, so a drop on the ring row found nothing and was a
silent no-op — the one gesture everybody tries. `ringSlotFromPoint` reads
`.rslot` in either host (`#pack-rings` and the HUD's `#rings`), the slots light
up as `.wearable` while a ring is in hand, and `wearRingAt(item, i)` is
`wearRing` with a slot: an occupied one SWAPS, putting the worn ring back in
the pack. Measured: 3 px of movement still selects rather than dragging (the
6 px threshold holds), both rings go on, a swap returns the old one, and a
syringe dropped on a ring slot does nothing and loses nothing.

**THE SHELF IS BACK, AND IT IS THE WAY UP TO THE RING.** The owner's word, the
fourth time this one has been asked for or taken away — and this time with a
reason in it: the wedding ring lies at the back of the tavern's bore, and the
only way onto that landing is the 2.12 m step at the back of the gallery,
which nothing can jump. Uncommenting `buildTavShelf()` is the whole change;
the function measures its own wall and its own two floors, so it needed
nothing else. Measured with the game's own movement, holding W and jumping:
**5.30 (the gallery) → 6.36 (the shelf) → 7.42 (the landing)**, two jumps of
1.06 against a 1.34 ceiling, and the walk carries on down the bore to the
ring at z = -23.59.

**AND THE CATACOMBS' JARS WERE SCORED ON THE WRONG THING.** "I never ran into
the two blood jars that should be in the halls of the catacombs." They were
there, on the main component, takeable — and the score was `dL`, the distance
from the LANDING, sorted DESCENDING, so what got chosen was the two furthest
corners of the complex. Measured: **44.4 m and 39.7 m from where you come
down, and 47.5 m and 39.7 m from the route you actually walk.** "A passage
you did not have to go down" had become a passage nobody would ever go down.

- **THE WALK IS THE THING TO SCORE AGAINST, AND THE ROOM CAN ANSWER IT.**
  The graph is asked for the way from the landing to the key and from the key
  to the door — every step the game requires of you, 53 legs — and a
  candidate has to be off that line but only a few strides off it (4 to 13 m,
  best near eight and a half). Nothing is typed.
- **AND EACH END OF A LEG IS A NODE, CHOSEN ON HEIGHT AS WELL AS PLAN.**
  Nearest-in-plan alone put the door's end of the walk on the node directly
  UNDER it — the door is nine and a half metres up and the ground floor runs
  beneath it — so the route came back along the bottom and never climbed at
  all (measured: it ended at f 0.7 against the door's 9.53).
- **AND A JAR YOU CANNOT GLIMPSE IS A JAR YOU DO NOT FIND.** Distance alone
  is not enough: the first build of this put one eight and a half metres off
  the walk with no waypoint anywhere on its own storey that could see it — it
  was eight metres away through a wall. A candidate is only one if some point
  of the walk, on its storey, can actually look at it.
- **AND `keepHitsWall` IS A WALKING TEST, NOT A SEEING TEST.** It indexes
  only STEEP faces over `KEEP_WALL_MIN` tall — what a body is stopped by — so
  an arch, a vault's curve, a low sill and the shoulder of a pier are all
  invisible to it. Measured: it called a spot clear from 7.7 m and a real ray
  at the drawn room met stone at 2.76. It stays as the cheap pre-filter,
  because it is generous in the safe direction and the alternative is fifteen
  thousand rays at ninety thousand triangles; the two that are actually
  CHOSEN are then confirmed with a handful of real ones, trying the nearest
  six sight lines before giving the candidate up.
- **AND THE ROOM'S GEOMETRY IS NOT ALL UNDER `catWorld`.** The two walls that
  hid the second jar were `CatacombWall.005` meshes hanging off a group of
  the SCENE, so the confirming ray went straight through them and the
  placement called a blind corner "in sight" a second time. Ask the scene;
  the ray is short and every bounding sphere elsewhere rejects it at once.
  And do not filter on `visible` — the room is still hidden when this runs.
- **AND THE TWO ARE ON DIFFERENT STRETCHES OF THE WALK**, at least a quarter
  of the route apart, so one is passed on the way to the key and the other on
  the way up to the door. Well apart in the ROOM is not enough: two jars
  either side of the same corridor are one find.
- And it SAYS SO when it fails. Three silent returns, one of which quietly
  shipped a single jar, are exactly the class of bug `mutPlay`'s warning
  exists for.

Measured after: **7.0 m and 5.9 m off the walk (was 47.5 and 39.7), in clear
sight from 5.4 m and 6.8 m, 31.7 m apart, at legs 5 and 39 of 53** — and
rendered from those sight lines both read as a blue glow at the end of a dark
passage (peak blue 179 and 165 against 23 for the one that was hidden).

**A LAMP ON A THING YOU PICKED UP WENT ON LIGHTING THE FLOOR IT CAME OFF.**
"When picking up the jars the item aura should disappear — it was still bright
where they last were." The GLINT was innocent: it is a child of the jar, so
`scene.remove` takes it, and `updateShines` zeroes it besides (measured at
pickup: opacity 0). What was left was the catacombs jars' own POINT LAMP —
the one the round before gave them because a takeable's stock shine is tuned
for a beach under a quarter moon and that stone reads at 0.03.

`lampReach` walked the parents asking whether every ancestor was VISIBLE and
never whether the chain still ends at the scene at all — and `scene.remove`
neither hides what it detaches nor touches its `matrixWorld`. So the lamp kept
its 1.5, kept a world matrix frozen at the spot it was lifted from, and the
pool went on pointing a real light at that patch of flags for the rest of the
game. Measured at the moment of the pickup: the jar out of the scene, the
glint at opacity 0, the lamp still at intensity 1.5 at its old (9001.83,
400.66, 8985.96), and the old test — intensity and a visible chain — still
answering TRUE. **The same loop answers it: the top of the chain has to BE the
scene.** Measured after, both jars: one pool slot lit at 1.5 on the jar before,
nothing lit at all after; and the corridor photographed before and after is a
jar under a blue pool, then bare stone.

And the thing worth keeping is the shape of it, not the line. The SKULL KEY
carries a lamp too and had been given a hand-written `skullLamp.removeFromParent()`
inside its own `onActivate` — so somebody had already met this bug, fixed it
where they met it, and left the next object to find it again. **One object
remembering to do a thing that every object needs is a bug waiting for the
second object.** Anything a takeable can carry — a light, a sound, an entry in
a per-frame list — has to be answered at the door all of them go through.

**THE SYRINGE WAS HELD WITH THE NEEDLE POINTING AT YOUR OWN FACE.** The view
model's frame is the camera's and this model's needle runs +Z, which is TOWARD
the lens: measured on the old pose, the needle's direction in view space was
(0.07, -0.22, 0.97) and the tip sat at NDC (0.84, -1.15), off the bottom of the
frame — so what was actually on the screen was the plunger and nothing else.
The pose is SOLVED, the way the katana's carry is: the tip and the back of the
barrel projected to NDC and driven onto a target, with the needle's own view
direction held away from the lens and the flange's ears held level. After: tip
(0.28, -0.10), the back of the plunger (0.88, -0.73), needle direction
(-0.23, 0.48, -0.85) — it lies across the lower right with the point up into
the frame, which is a hand about to use it.

**AND WATER BOTTLES STACK.** `addToInventory` refuses an item already in the
pack by identity — which is what stops a shell appearing twice — so the second
bottle you found was worth nothing at all: the pickup played, the thing left
the bar, and you got a slot you already had. It is the crab's own door.
`count` is the whole of stacking, `iconHTML` has drawn the badge in the
hotbar, the pack and the ring row since the jars needed one, and ONE DRINK
SPENDS ONE BOTTLE — so what the number means is how many drinks you are
carrying, which is the only thing about water anybody wants to know. The
empty still goes; what is left in your hand is the next one, full. Measured:
three in one slot with a "3" badge, three drinks, and the slot goes on the
third. Every place that hands one over goes through `gainWater` — the drain's
bottle, the bar's, and the trader, **who sells you another now rather than
refusing you while yours is full**, which was the only thing he could do when
the pack could hold exactly one.

**AND BRADLY HEARS WHICH ANSWER YOU GAVE, AND LOOKS AT WHAT YOU ARE
CARRYING.** Saying yes or no still lands you in the same place — he was never
really asking — but YES gets "Doubt it." and NO gets the look up and down,
and both arrive at the same last word. That last word now reads your pack:
carrying water he says "I see you got a water on you, that should come in
handy" instead of the sneer. A dialogue node's `text` may be a FUNCTION, the
way an interactable's `label` and `bare` already are, and for the same reason
— a line that depends on the world has to be asked at the moment it is put
up, not written down once at module time, and `waterBottleItem` is declared
two thousand lines below the script and would be in its dead zone there
whatever you did. He has been sneering at you about the water since the first
build; finding one answers him.

**THE GEM STONE RING, AND A LICENCE THAT WENT OUT OF THE TREE.** Delandi's
"Gold Ancient Ring Green Gem Stone", CC-BY-4.0, in the jewellery box on the
credenza. It replaced a silver one that was CC-BY-**NC-ND** — no commercial
use, no distributed modifications — and that model is DELETED rather than
left in the tree: an asset a commercial release cannot include is a problem
waiting for the day somebody ships, and there is no reason to carry one when
a permissive model does the same job. `tools/gltf_to_glb.py` was written for
that one (an exact byte-for-byte container swap, which is all a
no-derivatives licence permits) and is kept, because it is the right tool
whenever "exact replica" is the brief.

This one is packed, because it can be and because it has to be: a 1,371
vertex game-ready mesh under **forty-three megabytes of 4K maps**, which is
twice the whole bunker for a thing you hold in your hand. `gltfpack.py` at
2048 takes it to 7 MB. **AND ONLY ONE OF ITS TWO BLEND MATERIALS MEANT IT**:
both ship `alphaMode: BLEND`, the stone's map carries a true 0-255 alpha and
is meant to be seen into, and the gold's has no alpha channel at all — a
blended opaque surface that sorts against itself and against the box it lies
in for nothing.

- **METALNESS IS A TRAP, the tenth time, and the third where the answer is
  not to touch the metal.** It is silver with a real metallic-roughness map,
  and a metal has no diffuse term — without an environment it draws as a
  black hoop with two pale bands where the view model's lights strike.
  `ringEnv()` was already built for the other ring.
- **AND A THING THAT IS ALREADY SOMEWHERE IS ALREADY THE RIGHT SIZE.**
  `makeNoticeable` blows any takeable up to `ITEM_MIN_SIZE`, which exists
  because a 14 cm syringe on a kilometre of dark beach is a few pixels — and
  in a jewellery box it made a ring the size of the box's own lining.
  `keepSize` skips the boost and keeps the glint: the half that says "this is
  a thing" rather than the half that says "you would never otherwise see it".
  Measured in the box: 6.2 cm across, in a 31 by 21 cm lining.
- **AND NEGATION IS A POOL, BECAUSE HEALTH IS AN INTEGER.** Seven per cent of
  a one-point blow is seven hundredths of nothing; rounded it is either the
  whole blow or none of it and both are lies. The fraction is BANKED, and
  when the bank holds a whole point that point comes off the next blow — so
  the moment it pays is a blow that visibly does not hurt you. Measured over
  two hundred blows: **186 points taken wearing it against 200 without,
  exactly 7.0 %.**

**A PICKUP'S SAVE ID IS WHERE IT STANDS, NOT WHEN IT REGISTERED.** It was
`label#n`, n the registration order — and three rings are "Take the ring",
three bottles "Take the bottle of water", two keys "Take the key", every jar
"Take the jar", most registered in LOADER CALLBACKS whose order is the
network's. So "Take the ring#1" was the pavilion's gem ring when saved and
the tavern's wedding ring when loaded, and the restore handed the owner a
ring he had never been near and minted jars. `it.save` is `label@x,y,z` now,
read in a MICROTASK after `addInteractable` (half the call sites position the
thing after registering it), and the restore matches the nearest of that
label within 2 m, because the tavern's water stands by a score off where the
liquor fell — and the liquor's placement is SEEDED now (`mulberry32`) so
that score cannot wander. An old `label#n` is replayed only for a label no
other takeable wears (`PICKUP_SHARED`). Verified: every id identical across
two loads made in opposite orders. `tookLabel(label)` is the test for a
one-of-a-kind pickup whose world copy moves before it is taken.

**AND THE DROPS AND THE SPRAY ASK THE SAME FUNCTION.** Sixteen spray specks
dealt evenly round a landing circle is the very ring this pass exists to
remove, drawn in spray — so both are drawn from the spill instead, and the
sparkle and the splash are where the water is.

**AND WATER THAT ARRIVES SOMEWHERE THROWS SOMETHING UP.** Three sheets fell a
metre into stone and simply stopped. A ring of specks at each landing line,
thrown up on its own little parabola and drifting outward, is what says the
water is HITTING something — at the landing radius, which is the sheet's
bottom rim and not its lip, or the spray comes up inside the fall.

**AND THE POOL IS INVISIBLE, WHICH IS HALF OF WHY A RING IS ALL YOU SEE.**
Measured: the water covers 1.4 % of a close view and renders at a mean
luminance of **7.1** — the open beach's own 7.3 — inside a basin whose lit
stone rim reads **38.5**. A black hole with a bright ring round it is exactly
what the eye reports as "a weird ring". Raising the emissive was tried at
1.05 / 5.5 / 9 / 13 and is NOT the answer: it does not brighten water, it
brightens the CAUSTIC MAP, and by 9 the pool is a cyan neon web on black. What
was fixed is the thing that was actually wrong — the falls — and the pool's
own level is left where it is.

**AND THERE IS A JAR OF BLUE BLOOD UNDER THE TORII.** The gate is the one
part of that courtyard you walk THROUGH rather than into, so it is where a
thing worth finding belongs. Where it lies is FOUND, not typed: from the gate
island's own centre it walks the room's walk grid for cells with floor at the
gate's level and a body's room around them, and takes the one furthest from
the middle of the courtyard — the back of the gate house, behind the posts, by
construction.

**A KEY THAT HAS DONE ITS JOB IS GONE.** The owner's word, for every key: the
wreck's hold door already swallowed its own, and now the chest key goes into
the sea chest's lock and the skull key into the catacombs' door
(`removeFromInventory` on the unlock). Both unlocked states were already on
the save (`chest`, `catDoor`), so a restore cannot hand a spent key back with
the lock shut. The chest still opens and shuts as often as you like.

**MUTANT FANGS.** ex_natura's "Spinosaurus Tooth" (CC-BY-4.0,
`assets/fang.glb`, 6,000 triangles, then compacted — `--keep-uv` left 39k
vertices for 18k indices, most of them unreferenced). `maybeDropFang` on
every beach mutant (`mutant.glb` kinds only, never a boss or the young one),
from `finishMutant` and `mutBleedOut`: `FANG_CHANCE` 0.34. It is the ring's
drop — a small `PhysProp` knocked out of the jaw, landing with
`sfxFangSand` (the recorded sand hit pitched up and down, a thud, a sift of
grains) — and it stacks like the crabs: `fangItem.count`, `gainFang`, on the
save as `fangs`, never replayed because it was never on the beach. A drop
before the scan has landed waits in `fangWorlds` and is filled when it does.

**THE OLD RING, AND HEALTH THAT IS NOT ALWAYS FOUR.** Qifan Zhang's "An Old
Ring" (CC-BY-4.0, `assets/old-ring.glb`, exact: 19k triangles and all three
maps at 2048) is on the trader's table for four jars (`TRADER_STOCK.ring`)
and worn is Max Health +10%. `maxHp()` is the hook every part of the health
asks — the bar, the mend, the drink, the red rim, the harness's heal — the
`speedK`/`stamMax` arrangement, filled in by the ring's section. Health is
WHOLE BLOWS, so a tenth more is a sliver: the bar grows a fifth segment a
tenth as long (`#health i.xtra`, 4 px), every segment shows its own fill
through `--f`, and from full the ring is the difference between four blows
and five. Take it off and `updateHurt` takes back what it lent.

**FANGS ARE RARER, CAPPED AND FOUND.** `FANG_CHANCE` 0.26 and `FANG_MAX` 4
across the eight mutants (`fangDrops`, on the save so loading cannot reset
it). Each drop carries a strong glint that shows through what it lands
behind (added BEFORE `addInteractable`, since `addItemShine` refuses a
second one), the tooth is lifted pale, and a small cold lamp lights the sand
round it. **A pooled lamp only lights anything while the CAMERA is inside
its range** (`lampReach` returns 0 past `distance`) — at 4.2 m you had to be
standing on the fang to see its pool; at 14 the pool is there from across
the beach and the decay keeps the lit patch small.

**THE WAX SPLIFF.** woddson's joint (CC-BY-4.0, `assets/spliff.glb`): wide end
at -X, filter at +X, measured when it lands. It is in the THIRD cache
(`mounds[2]`), on the trader's table at a jar (`TRADER_STOCK.spliff`, six), and in
the crate on the keep's pier; it stacks (`gainSpliff`, the crab's door). Click or E
with one in your hand (`onSmoke`, the drink's door): a lighter at the wide end, one
hit, the breath out as world smoke, the butt flicked away still burning — two
seconds, on the DRINK'S machinery (`dk`, `SMOKE_AT`/`SMOKE_POSE`), with the joint
itself solved onto the lips by `spliffMouth` (the filter's end is put under the
lens and the lit end points out and down, whatever the arm is doing). The hit
sets `spliffBuffT` to 240 s: stamina recovers 1.4× (`SPLIFF_REGEN`, measured
0.17 → 0.23 of the bar a second) and `#stamina-fill.buff` goes green unless you
are below 28 % or exhausted. **Its state is declared beside `STAM_REGEN`**, not in
its own section: the frame loop reads it long before that section has run. The
ember, its halo and the lighter's flame are the MODEL'S children with
`bwKeepHidden`, and the halo is a sphere, not a sprite, because `holdable` strips
sprites off anything you hold. The butt is a gib (`half` given, a Group has no
geometry) with a coal that smoulders and threads smoke for twenty seconds. Smoke
is one `Points` batch in the WORLD scene with a torn puff texture turned per
particle: a smooth disc of grey reads as a ball whatever its alpha.

**THE SHOP IS A LIST AND ONE BUTTON, AND IT SELLS UPGRADES.** The checklist
(tick a line, then a separate CONFIRM) read as a filter and the owner found it
confusing. Three tabs — Buy, Upgrades, Sell — and every row carries its
picture, a one-line summary (`sum`) and a price chip, red when you cannot pay
it and dashed when it is owned or sold out. A click picks a line; the one
button under the big picture says what it costs ("Buy · 2 jars") or why not
("Need 3 more jars", "Owned"); double-click, E, Enter or Space buys. `shopState`
is the one place that decides all of it. The upgrades are `packSpace` (2 jars:
`INV_MAX` 10 → 14, and the grid goes seven wide so the rings row stays on a
1080 screen) and `ringSlot` (5 jars: `RING_SLOTS` 2 → 3). Both are `let` now,
saved as `invMax` / `ringSlots`, and restored BEFORE the pack is rebuilt — the
pack is put back at line ~34374, well above where the trader's stock is read,
so restoring them beside the stock left the extra four items nowhere to go.
An upgrade has no model: its picture is drawn (`drawUpgradeIcon`). The Grammy
photo sells for four jars.

**HE ONLY ASKS ABOUT WHAT YOU ARE CARRYING.** The Sell tab lists a row only
while its `count()` is over zero (`shopRows` filters `SELL_ROWS`), so an empty
pocket reads "Nothing he wants." and he says so. He buys the sand shovel for
two jars, and a Wax Spliff or a Bottle of water for one each — both stacks go
out one at a time through `sellFromStack`, and the slot goes with the last.

**THE TRIBE'S FIRE IS A PIT.** (SUPERSEDED: no stones and no spit now — see the end of this file.) Nine branches thrown in at random angles read
as noise; it is a ring of stones set shoulder to shoulder (one kicked out), a
teepee of poles leaned in to a point with one burnt through and fallen in, two
split lengths in the bed, a woodpile stacked beside it clear of the flames, a
poker on the ring, a spit whose bar actually rests in its two forks with a
roasting haunch on it, and the bones in one heap. The flames stand in the
middle of the teepee.

**HE IS HEARD ONLY IN HIS ROOM, AND ONLY CLOSE (`benHearing`).** The breath
was a distance across the plan, and the landing is ten metres from him in plan
and EIGHT AND A HALF METRES ABOVE HIM, so the owner heard him on arriving. It
is gated on being within 2.1 m of his height, on no drawn wall between you
(walked in one-metre legs, because `keepHitsWall` only asks the faces round
each end of the line it is given), and falls from full at 1.2 m to nothing at
6.5 (`BEN_BR_FAR`): measured 0.26 at 1.8 m, 0.11 at 3.5, 0.015 at 5.5, 0 at
the landing. Asked four times a second.

**AND THE HEAP RUNS IN UNDER THE CHIN.** The ring in front of the chin started
0.35 m inside the chin's own radius, which left a disc of bare beach under the
snout, and the jaw's tip stands 0.8-1.7 m over it. The ring now reaches nearly
to its centre and its inner part rises to about 1.5 m (buried in the body
wherever the body is lower), so the tip of the mound is shoved up under the
jaw. The walk grid keeps the heap's own height (`walkY`), so you cannot climb
up under the head. A version that followed the whale's own underside (a height
map off its vertices, 3x3 neighbourhood) was built and reverted: the
neighbourhood picked up the jaw's height in front of and beside the snout and
stood a two-metre WALL of sand across the whole head.

**Round C, smaller:** the first crab to wake shows the fight controls
(`#fighttip`, `startFightTip`, the parry line lit through the crab's own
wind-up; `fightTipDone` on the save); a click skips the extraction
(`skipExtraction`); `clickInspect` items (the CD, the fang, the photo) examine
on a click (`inspectHeld`); the pack has Drop (`dropItem`, one from a stack at
a time — the pickup adds it back to the stack); the trader buys any ring for
3 jars (`SELL_ROWS` ring rows); the wedding ring's text says when 6 jars is
the most it gives; thrown props raycast the dock's meshes each frame
(`dockThrowHit`, inside `dockHitBox`); the tavern's steps ask the floor face
under you (`tavFloorMat`: `TAV_WOOD`, `TAV_CLOTH`, else stone); the pavilion's
well rail and handrail stop at `MUSH.GAP` (0.85) either side of the stair's
head and the table lantern is off; the octopus ring is worn gold
(`makeWornGold`, a per-vertex cavity from a Blob Web Worker — `ringCavity` —
because on 400k triangles it froze the page for two seconds);
Ben's wounds are a cloth soaked and dried in bands with a height bump from
`dFdx/dFdy` of the wound height (no normal map needed); the knight's shuffle
only starts with 0.62 s of cooldown left and a restless kind only strafes
when it is actually moving sideways (the "wiggle"); the catacombs monster is
115 health, faster, meaner, with a heartbeat and a dark vignette while he is
hunting you within 25 m (`updateCatDread`, `#dread`).

**THE OCTOPUS RING'S DROP HAS A STING**: the owner's recording
(`assets/octopus-ring-drop.m4a`, the `ringDrop` bank), played in `dropRing`.

**THE SNORKELER'S LOST KEY, AND THE PAVILION'S GATE IS LOCKED WITHOUT IT.**
Give him the CD ("Wait.. where did you... I lost this over a week ago! Thank
you."), answer either "You're welcome" or "No reward?", and he says "Heres a
key I found up the beach, gotta fit somewhere." When the dialogue closes
(`snorkKey.pending` → `updateSnorkKey`) he comes up (`snorkWant`), winds up
0.7 s and throws it on a 4 m arc onto the sand by his towel (`LOST_KEY_AT`),
where it lies with a glint: "Take the Lost key" (`lostKeyItem`, `id
'lostKey'`, a paler clone of `keyModel`). Then he goes under and back to
laughing and splashing — `updateSnorkLaugh`'s `idle` is "not met yet, or the
key has been thrown". The pavilion's gate reads "The gate is locked." (bare)
without the key and "Unlock the gate" with it; unlocking eats the key
(`removeInventoryKey`), turns the lock (`sfxKeyTurn`) and swings it open
(`mushGateUnlocked`). A shut gate rattles (`sfxGateRattle`). On the save:
`lostKey` (0 not given, 1 on the sand, 2 taken) and `mushGate`; a save from
before this that is already past the pavilion is treated as unlocked.
Measured end to end in the pane: CD taken, the key's arc 1.25 s landing at
(10.1, -273.2), taken, the gate unlocked and open with the key gone.

**A KEY THAT HAS DONE ITS JOB SAYS SO (`keyUsed(item)`).** All four locks —
the pavilion gate (Lost key), the sea chest (Chest Key), the wreck's shell
door (Wheelhouse key) and the catacombs' door (Skull Key) — call it: "<NAME>
USED" in white Georgia capitals in the middle of the screen (`#keyused`,
z-index 60 so it shows over a cut) and `sfxLockOpen`, a mechanism in order:
the key sliding in over the pins, three pins setting, the cam grinding round,
and the BOLT at 0.64 s — a weighted clunk with a sub, inharmonic iron partials
and the owner's `blockMil` pitched down under it. Every lock then waits for
the bolt before it moves (gate 0.9 s, chest and door 0.85, the catacombs'
exit 0.9), with a busy flag so a second press cannot double it.

**THE LOST KEY'S THROW IS A CUTSCENE (`keyCut`, `updateKeyCut`).** The pack's
rule: the camera is TURNED, never moved, and `keyCut` is in `frozen()` and
the pointer-lock guard. Onto the snorkeler as he comes up (the lens drawn in
to 52: he is twenty metres out), along the arc with a twinkling glint on the
key (`snorkKey.flyGlint`), then 1.8 s on the key lying on the sand at a lens
of 34 before it hands you back looking at it. It plays in dev mode too: it is
how you find out where the key went.

**THE OCTOPUS RING IS 15 % STAMINA RECOVERY** (`stamRegenK`, beside
`stamMax`), no longer a tenth more bar.

**THE OCTOPUS RING IS BOTH: +10 % max stamina and +15 % recovery** (`stamMax`
and `stamRegenK`).

**THE WEDDING RING GOES TO EIGHT JARS** (`WED_MAX_JARS`), 32 % at the most.

**PRICES:** the .44 is six jars, the bigger pack four, the extra ring slot six
(`TRADER_PRICE`).

**AND A BOTTLE THE BRAWL KNOCKED FLYING IS NOT YOUR THROW.** `tavThrownHits`
counted any breakable moving over 3.2 m/s near a man as a blow of yours, which
made him "yours": he dropped his quarrel and came for you for something you
never did. It asks `p.thrown` now.

**A PICKED-UP BOTTLE IS SPENT ON EVERY PATH (`spendBottle`).** It was only spent if the whole
1.45 s drink ran with the bottle still in hand; switching away half way left an empty in the
pack that then said EMPTY. Put away mid-drink, finished, or an empty somehow left over: one door.

**THE KEY IS BITTEN.** Measured off the head scan: the mouth's seam is at
y -0.05, z 0.076 and the lips bulge to 0.10-0.11, so a key centred at z 0.108
stood on the lip surface and floated in front of the face. At (0.002, -0.052,
0.091) its middle is behind the lips and the bow and bit stand out past the
corners of the mouth; at 0.072 the ends came out through the cheeks.

**THE IMMOBILIZE HAS NO SEAL AND NO RINGS** (the owner's "circle thing"), and
the rest is quieter: the shells are a pale old gold at about half their old
strength, a smaller burst, a fainter gold flash, a lamp of 3, fewer motes.

**THE SPLIFF WEARS OFF ON THE WALL CLOCK.** `spliffBuffT` was counted down in
`update`, which returns early in a dozen states and scales by hitstop; it is
counted in `animateFrame` on `rawDt` now. While it works the bar AND its track
are a strong glowing green (`#stamina.buff`).

**THE OLD RING'S SEGMENT IS A WHOLE SEGMENT** (`#health i.xtra` was 22 px of a
46 px bar: half). Health segments are 60 x 12 and the stamina strip 300 x 11.


**A HORSESHOE CRAB IN YOUR HAND IS BLED WITH A CLICK (or E).** `crabItem.onDrain`
→ `drainHeldCrab()`, the drink's door in `attackAction`/`primaryAction`: with a
syringe in the pack it runs `startExtraction`; without one it says "You need a
syringe" (`sayInventoryFull(text)` takes a message now).

**THE PAVILION KEY (`pavKeyItem`, 2026-10-12).** Dropped where the man from the
well falls (1.7 s after `st.struck`, `wellKeyLie`), a cold-iron clone of
`keyModel` with a glint; "Take the Pavilion key". The pavilion gate takes it
or the Lost key (`gateKeyIn()`, his first). Saved as `wellKey` 0/1/2 +
`wellKeyAt`; a save with him dead and no `wellKey` lays it by the well. On a
restore the key scan may not be loaded yet — `wellKeyLie` retries the fill.
In `itemByName`'s list.

**THE SAND SHOVEL IS SEEN (2026-10-12: play testers missed it).** Its red
emissive 0x8a1a10 (a dark lump at night before), and its shine size 1.5,
strength 2.6, `through` (the faint sprite that shows through the castle's
sand).

**NOTHING THROWN GOES THROUGH ANYTHING (2026-10-12).** `PhysProp.step`
sub-steps the free move (steps ≤ 0.7 of the radius, max 24) and asks the
body's `wall` and `pushOutOfSolids` at each step; where a step is pushed
back the velocity reflects off the face and it is an impact at the arrival
speed (`_wallHit`) — glass shatters ON the wall. Every body has a wall now:
its room's, or `worldPropWall` (the drawn faces of FORT_SITE, C13_SITE,
ISLE_SITE, beach only). The island is in the `bunkerFloorAt` chain, so
anything thrown there lands on its rock and boards. Measured in the tavern:
17 bottles thrown at 16 m/s in every direction from the hall, 17 shattered
on the drawn stone, 0 crossed a face.

## 2026-10-13 — his photograph, taken

- `wellPhotoModel` (the frame on its strut, upright, foot at 0) is the
  pavilion table's copy (`wellPortrait`, a clone), the held one (`holdable`,
  scale 1.35, pos [0, −0.1, 0]) and the Inspect model. `bakeStatic` on the
  pavilion keeps `wellPortrait` out of the bake, or it could not be lifted.
- "Take the photograph" → `wellPhotoTaken` (saved as `wellPhoto`; a restore
  removes the table copy, `wellPhotoGone`), `addToInventory(wellPhotoItem)`.
  Its icon is drawn from the jpg once it loads. `packByName` lists it.
- Sold to the trader for 4 jars (`SELL_ROWS` `wellPhoto`, `traderSell`).

**A DROP OFF A BODY IS TOSSED UP AND LANDS ON TOP (2026-10-13; the owner:
"items drop by enemies should fly up in the air a little so they are visible
instantly upon death then fall on top of whatever is beneath them").**
`tossDrop(prop, up, side)` gives a drop's PhysProp a mostly-upward velocity
(3–3.8 m/s, a few tenths sideways) and `floorAt = corpseTopAt`, which is the
top of any ragdoll part under the point (for parts no more than 0.3 m above
it), so it comes down on the body rather than beside it and, as the body
settles, settles with it. Used by the fang, the knight's ring (`dropRing` with
`toss` 0), the horn (now 0.25 s after Umbra dies, not 1.4) and the well man's
key (0.25 s, not 1.7, and off his hips rather than beside them; it is now a
PhysProp too and `wellKey.x/z` follow it). The orc's photograph flutters UP
first (vy 2.4, falling at full gravity until it turns) and its floor also asks
`corpseTopAt`. **The portrait in the pavilion shines** like every takeable
(`addItemShine` before its interactable). **The fisherman's chart is out for
now**: `BEACH_MAP_ON = false` — `giveBeachMap` does nothing, his line drops the
chart, `packByName` skips it so an old save does not bring it back.

**AN ARTIFACT IS KEPT THROUGH A CHECKPOINT (2026-10-13; "i just lost my
flame").** The save carried `flameOn`/`artOn` correctly; what lost it was that
the flame comes out of a chest in a room with no checkpoint, so dying on the way
back loaded a save from before the chest. `stickArtifacts()` rewrites the
STORED checkpoint the moment an artifact is taken (chest, whale) or set or taken
out (`attachArtifact`/`detachArtifact`): set in a weapon that save's pack holds,
else in the pack (and a free slot), with `tavChest` / `whaleArt: 2` set. It is
refused during a restore or a replay.

**THE SPLIFF ENDS ON THE WALL CLOCK, AND THE SAVE CARRIES THE END (2026-10-13;
"the spliff should only last 4 minutes no matter what … i see it forever after
getting a checkpoint").** The countdown was already wall-clock, but the save
carried `spliffBuff` — the seconds LEFT — so every load gave back whatever was
left when the checkpoint was written, and dying near a save made it last for
ever. `spliffEndAt` (Date.now ms) is set when you inhale and is what the save
carries (`spliffEnd`); `spliffBuffT` is read off it every frame in
`animateFrame`, and a restore clamps it to at most four minutes from now. An
old save's `spliffBuff` is ignored.

**SMALL ONES (2026-10-13).** The portrait is "Homeowners Portrait" (`was`
keeps old saves finding it). The trader buys glowsticks at a jar each (`glow`
row, `sellFromStack`), and lists WORN rings with the carried ones — selling one
takes it off your finger (`rings.splice`). Fangs drop at 0.5 (was 0.26), up to
8 a game (was 4).

**A DROPPED THING LIES ON THE GROUND, NOT IN IT (2026-10-13).** `visBox(obj)`
is the world box of an object's DRAWN meshes (no hit proxy, no glint).
`dropItem` lays anything much taller than wide on its side (`YXZ`: a random yaw,
then over) and lifts it so its lowest point is on the drop point — models are
centred on themselves, so half of each was under the sand. A PhysProp that says
`fitRest` (every `tossDrop`, every ring) measures itself once it has stopped
and moves its `restH` so the mesh's lowest point is on the floor; it measures
again after it is moving fast.

## An empty blood jar loses its fluid by TAG, not by colour (2026-10-14)
`jarEmpty` used to pick out the blood, silt, froth and bubbles as "bluer than red ×1.25 and green ×1.05".
That test runs on `material.color`, which three keeps in LINEAR space, and the glass (0xcfe2e8) is
r .62 g .76 b .81 there: it passes. So every emptied jar lost its glass and became a label and a foil
cap floating in the air (the pavilion's scattered jars, the drained jar on the Dealer's bench). The
model now tags its fluid meshes `userData.jarFluid = true` (models/blood-jar.js, after `parts`) and
`jarEmpty` hides only those. Any colour test on a three material: remember it is linear.

## Keys you fought for are marked; a held crab says it can be drained (2026-10-14)
- `addItemShine(..., { beacon })`: a thin additive column (r 0.035–0.075, 2.6 m, fading up, breathing at
  0.09–0.17 opacity) stood in the WORLD at the root's position each frame (`updateShines`) so a tumbling key's
  column stays upright; hidden once the thing is taken. On the Pavilion key (the well man's) and the Cell key
  (the Dealer's). The Pavilion key's own lift went 0x5e6466 × 0.75 → 0xa7b0b2 × 1.0 and its glint 1.2/2.8 →
  2/4.2 with a through-mark: "brighter and more noticeable after the well guy fight".
- Holding the horseshoe crab with a syringe in the pack: "LMB Click to drain" (`updateHover`, the `onDrain`
  branch; the click already drained — nothing said so).

## One artifact to a weapon; nothing sold into a full pack (2026-10-14)
- `attachArtifact` onto a weapon that already holds one is REFUSED ("One artifact to a weapon" + the banner "<weapon>
  already holds <artifact> — take it off first"). It used to put the old one back into the pack before the new
  one left it, ignoring `addToInventory`'s refusal: with a full pack the old artifact vanished from the save.
- The shop: `shopNeedsSlot`/`shopPackFull` — gun, shotgun, ring, glowstick, and water/spliff when not already
  stacked — refuse a full pack BEFORE the jars are spent ("Your pack is full…", `sayInventoryFull`), and the row
  reads "Inventory full". The .44 a full pack swallowed (paid, sold out, never in the pack) is put back in his
  stock on `openShop`. The 6 rounds were already the castle merchant's, once (`TRADER_STOCK.ammo` 1); the row says
  "once only" and needs the .44 in the pack.

**EVERY HORSESHOE CRAB LIES FLAT: `crabRimSeat(w, relic, groundY)` (2026-10-14).**
Levels the crab (yaw only), then seats it by its RIM: the vertices beyond 55 %
of the radius, sorted by height, and the one a third of the way up goes to
ground − 0.01. Its legs and tail go into the sand; the box's bottom would have
stood it on them. It retries every 500 ms until the scan has meshes. Used by
the mound crabs (`beachGroundAt + 0.05`), the drain crab (the raycast hit, rock
apron or sand), and the hold crab.

**EVERY DROP SHINES LIKE THE CELL KEY: `DROP_SHINE`** (declared before
`addItemShine`): size 2.0, strength 4.2, lift 1.6, through 0.7, beacon 1. Spread
it and override only `height`: `{ ...DROP_SHINE, height: 0.3 }`. On every
dropped or earned item (mound relic and water, jars, keys, ring, fang, spliff,
grammy, horn, captain's head, artifact, G-drops, the wedding ring, the crate
glowstick). Where a caller passes its own shine, spread that FIRST so
`DROP_SHINE` wins.

**THE STACK COUNT IS BIGGER.** `.slot/.islot/.rslot .count` bold 1.15rem with a
heavier shadow; the hotbar's is 1.3rem (index.html).

**THE GOLD RING (`goldRingItem`, `assets/gold-ring.glb`, CC-BY-ND — never modified).** "Regain stamina on a
successful parry.": `goldRingParry()` is called by `parryCrab`, `parryMutant` and `parryShuriken` and gives back
`GOLD_PARRY_STAM` 0.15 of the bar, capped at `stamMax()` — under half of one blocked blow (`BLOCK_COST` 0.34).
Measured worn: 0.30 → 0.45; 0.95 → 1.0. An unlit scan (`KHR_materials_unlit`), so no `ringEnv`. In `packByName`.
**The Military Shovel's glint is `DROP_SHINE`** now (the cell key's, with its column), at height 0.3.

**THE AMMO TILES ARE STUDIO-LIT METAL (`ammoStudio`, `makeIconRound`, `makeIconShell`, 2026-10-14).** The
owner put a product shot of a shotgun shell and a pistol round beside the shop's tiles: "make the bullet
icons look way better". The tiles had been the night materials (a yellow dielectric with emissive lift reads
as plastic). They are built for the tile alone: true metals (`metalness` 1) over a PMREM'd float studio of
three soft boxes (key high left, a strip down the right, a rim), tarnish/scratch canvases as map and
roughness, 72–168-segment lathes, a round-nose jacketed .44 with a cannelure, and a 12-bore with a tall brass
head, a red hull pushed in along 28 ribs and a six-fold crimp (`Math.min(1, r)` there — at the rim r came out
a hair over 1 and `(1 - r) ** 0.8` was NaN, which made the whole icon blank). The view model's speedloader and
the spent cases keep `AMMO_MATS`. `ammoIconItem.iconRot` was `{x, y}`, which `renderItemIcon` never read; it
is `{rotX, rotY}` now. `ICON_CACHE_V` v7.

## Dropped jars keep their blue (2026-10-15)

"make the really lit up dropped jars still look the same blue color as the others." `dropJar` spread
`DROP_SHINE` OVER the caller's shine, so every dropped jar (mounds, dojo, catacombs, the tavern bore) got lift 1.6 at
strength 4.2: an emissive whitening of ~6.7 on all its materials — a pale bottle. The jars that lie in their own blue
(the Dealer's bench, the tavern grille) are lifted 1.1 x 0.3 = 0.33. Dropped jars now pass `lift: 0.08` (4.2 x 0.08
= 0.34) after the spread; the beacon and the glint are untouched, and the catacombs' `lamp` is 0x2f6dff at 1.2 (was
a pale 0x9fc4ff at 1.5). Rendered side by side: white before, the same blue after.

**THE RING OF CONNECTION (2026-10-17).** `connRingItem`, worn like the gold
ring (`ring: true`, `wearRing`). `toolDmg` is now `toolDmgBase × (1 +
connBonus())` and counts one (`connStreak++`) — it is asked once per creature a
blow lands on (mutants, crabs, gulls, the pliosaur), never for rocks, crates or
glass, which is why the count lives there and not in `hitConnect`.
`damagePlayer` zeroes it after the dodge check. Measured with the peg (0.75):
0.750, 0.780, 0.810, 0.840, 0.840; after a hit taken, 0.750. Model:
`tools/connection_ring_pack.py` (Bladeblend's "Gold ring", CC-BY-4.0), 342 KB,
worst position error 7.6e-6 of the ring's size; it wears `ringEnv()` at 3.2. An
old save with `seaArt >= 2` is given the ring instead.

## Small item fixes (2026-10-17)

- The screwdriver glows like every other pickup: `addItemShine(screwdriverModel, { size: 0.8, height: 0.12 })`, and
  `dropShine` before it leaves the scene on the take.
- Billy's description is "Longs to see his crew".
- THE RUSTED KEY GOES WHEN THE PAVILION OPENS, whichever key turned it. The gate takes the key that turned it
  (`gateKeyIn()` prefers the well man's `pavKeyItem`), so the snorkeler's `lostKeyItem` stayed in the pack for good.
  Removed in the gate's onActivate, and every frame in `updateGate` while `mushGateUnlocked` (skipped under
  `applyingSave`), which also cleans an old save and a key handed over after the gate is open. Testing note: the
  harness's `mushGateUnlocked` is a getter only — assigning it does nothing; use `__bw.openPavGate()`.
- Returning Billy (`returnBilly`) unlocks the rare achievement "50 - Reunited lost friends" (not on replay or a
  restore), and `RARE_ACHIEVEMENTS` counts `billyState === 2`. Harness: `__bw.setBillyS(1)` then `returnBilly()`.

## 2026-10-18 — a shine's column went nowhere when the thing was taken

`dropShine(root)` unhung the glint and the through-glint but not the `beacon` column (`col`), which stands in the
SCENE beside the thing, not on it — so every thing with `DROP_SHINE` taken through `dropShine` left its column of light
standing in the sand (the owner: "i stil see the item glow when picking up the water artifact"). It is removed and
disposed now. (Things taken without `dropShine` were always fine: `updateShines` hides a column whose root has no parent.)

## 2026-10-18 — the Sea's wave breaks on the floor you stand on

`seaBurst` (split out of `seaParry`; `__bw.seaBurstDbg`) asked `groundUnder(x, z)` with no height — the BEACH's sand —
so in the whale (`WHALE_Y` 500) the wave and every splash went off half a kilometre under you. It asks with your feet
now (`groundUnder(x, z, feet + 0.3)`, which a room answers), falling back to `groundY`, then your feet. Measured in the
belly (`sh tools/probe.sh whaleWave`): wave at 500.18 = your feet, 101 splash drops live round your eye.

## 2026-11-13 — The Lucky Ring; the katana sold; the screwdriver's glow
- **The Gem Stone Ring is "The Lucky Ring"** ("Gives random chance of enemy hit doing no damage."). Its 7% negation
  (`GEM_NEG`, the bank) is gone (`dmgTakeK` is 1). `luckyBlow(from)`, in `damagePlayer` right after the step's dodge:
  worn, `LUCK_P` 0.18, never twice inside `LUCK_GAP` 5 s; the blow still arrives (trauma 0.22, the shove and the head
  thrown at half, a little hitstop) with `sfxLuckChime` (two struck partials and a shimmer) instead of the hurt.
  Measured: 18.1% of 2000 rolls, 1 of 50 inside the gap; 73 of 400 real blows cost nothing.
- **Renamed things in saves** (`ITEM_RENAMED`, `migrateItemNames`, first thing in `migrateSave`, declared above
  `BW_FROM`, which reads a save at module time): pack, slots, worn and held. `PACK_FILES` knows both names. The pickup's
  `took` id is "Take the ring", unchanged.
- **The katana sells for 4 jars** (`SELL_ROWS` 'katana', `traderSell`); an artifact set in it comes back to the pack
  first (`artOnWeaponLeaving`, in `removeFromInventory`).
- **The screwdriver's glow**: `addItemShine` size 0.8 → 1.6, strength 1 → 3.2, lift 1.8, through 0.7.

## 2026-11-15 — The Shock Ring
- Snicks' "Magic Ring" → `assets/shock-ring.glb`. Its crystals are found by k-means (k 5) on the crystal mesh's vertices
  (`shockGems`, in the ring's own frame). In the examine screen (`inspecting && inspectModel === shockRing`) `shockArcLoop`
  (its own rAF) re-draws 2–4 bolts between neighbouring stones every 45–95 ms, arched over them, turned to `inspectCamera`
  (`sewArcPath`/`sewArcRibbon`, shared with the sewer). `shockArcs.userData.bwKeepHidden` keeps them out of the held copy.
- Worn: `shockRingProc(u, blowDmg, crab)` from `bladeHitMutant` (main blow only) and the crab hit, only if the target was
  already a foe BEFORE the blow (`shockFoe`: alive, awake, not struck/retired, not friendly/ally/baby, not `minoAlly`,
  `elvRunImmune`, `gargImmune`). `SHOCK` P 0.12, GAP 0.3 s, main jolt max(1.5, 0.6 × blow), chain 0.5 × that to up to 4 foes
  within 4.5 m, nearest first, 70 ms a hop, each from the last. Bolts: `zapArc` (a 12-bolt pool in the scene + a pooled light,
  its own rAF while live). Probe `shockProc` (patch `w.Math.random`, the game's own — the probe page's Math is another
  realm): red 29→27.2, two awake darks 19→18.1, the sleeping one and the one 10 m off untouched.

- **The Lucky Ring says its number** (2026-11-15, the owner: "'random chance to do no damage' is too confusing … i need
  a % chance"): `LUCK_P` 0.18 → 0.15, the text "15% chance an enemy hit does no damage." — the number in `desc` is
  written by hand, so change both together. The 5 s `LUCK_GAP` is left out of the text on purpose (a hidden safety
  rule; in a pack's flurry it pulls the real rate well under 15%, one on one it is about 15%).

## 2026-11-17 — the keys match their models, and every one inspects
The owner: "the keys need to match the models some dont look the same and dont show up when inspected". Nine keys
(`isKey`): Skull, Rusted, Captain's Chest, Lost, Pavilion, Storeroom, Iron (gargoyles'), Steel Door (sewer), Cell.
- **Five are tinted copies of the one scan** (`keyModel`, `assets/key.glb`): `fillLostKey`, `fillPavKey`,
  `fillStoreKey`, `fillGargKey`, `fillCellKey` — and each was called only where its key is LAID DOWN in the world. A key
  come by any other way (a checkpoint, a save from after the pickup) had an EMPTY `inspectModel`: `itemIcon` waited on it
  for ever (a blank tile), `kcSync` hung a plain stand-in on the ring (`makeLairKey`), and Inspect showed nothing.
  Measured on a fresh page: lost/iron/cell 0 meshes, icon empty. Now `fillKeyModels()` (beside `cellKey`) fills all five;
  asked by the scan's own load, the icon retry, `itemIcon` for a key, `kcSync`, `inspectFromPack`, `inspectHeld`. Each
  filler is idempotent and a no-op until the scan is in; the calls are try/caught (asked during the module's evaluation,
  the later `const`s are in their dead zone). `PACK_FILES` maps all six scan keys to `key.glb` so a load fetches it first.
- **The icon render framed things that are not the item.** `renderItemIcon` switches every part visible, which switched
  on the pickup glint (a Sprite, additive) and the invisible `hitProxy` aim sphere — the Captain's Chest Key came out a
  speck in a white halo. It now drops sprites, `hitProxy` and fully clear meshes (the three `kcSync` already dropped), and
  renders with each shine's BASE emissive (`addItemShine` pulses the emissive of the very materials the clone shares while
  the thing is still out to be found: rendered then, the brass key was silver — and an icon is kept). `ICON_CACHE_V` v10,
  so every browser renders its icons once more.
- The five scan keys still look alike in their icons: their tints are emissive lifts over the same rust map, which the
  icon's studio light swamps (the iron key's darker colour does show). They are the same object; that is the model.
- **Renamed (same day, the owner)**: Cell key → "Henry's cell key", Iron key → "Castle door key", Pavilion key → "Fancy
  house gate key", the snorkeler's Lost key → "Spare fancy house gate key", Storeroom key → "Tavern storage key". Each
  keeps its old name in `was` (an old save finds it by name) and its pickup keeps its old wording as the interactable's
  ID (the `label` argument: `takenPickups` and `statHad` are keyed on it) with the new wording as `data.label`.
  `PACK_FILES` maps both names to `key.glb`. The examine screen shows a key's name and no description
  (`inspectFromPack`, `inspectHeld`). The Captain's Chest Key wears the scan's own finish once taken (`boatKeyPlain`): it
  hangs as bright brass so it reads in the wreck, and in your hands it now looks like every other key.

## The Shock Ring, round 2 (2026-11-17)
"Not as faded looking in the inventory … 11% … the electricity more noticeable and impactful … sometimes stunned, rarely …
light up the area." `SHOCK.P` 0.11, `STUN_P` 0.2 for `STUN_T` 1.1 s (the parry's reel: `st.stun`/`stunMax`, `flashMats`).
The proc: a 0.024 bolt from the blow (life 0.3) with two forks, `zapCrackle` (small arcs over the body ~12/s for 0.55 s, or the
stun), `skSparks`, `sewFlash(0.22)` (its fade now ticked from `zapTick` too, outside the sewer), and `zapFlash` — the zap
light (13 m, decay 1.3) bursting to 16 and strobing down over 0.34 s; chain hops get their own crackle, flash and burst.
The icon: the band's map is dark bronze (a colour over 1 does nothing), so its map is its emissive (0x5a4630) and env 4.6;
the stones emit 0x3d6dff ×1.15; `iconRot` turns them up; `ICON_CACHE_V` v11 (v10 on its own; merged with the keys' v10 on 2026-11-18) re-renders the icons. Probes `shockProc`
(strip), `ringIcons`.
- **Dev mode hands over the Bone Mace too** (2026-11-18, the owner): `devGrantWeapons` adds `maceItem` and `bwSoon`s
  `assets/bone-mace.glb` (ranked by the sewer's lair it lies in: in your hand from the start it would be an empty group).
- **A thrown thing hits whoever it reaches** (2026-11-18, "have throwing a bottle at an enemy connect and hurt them also break on
  impact"): `thrownHits` (from `update` after `updateMutant`, and from the tavern's own tick) replaces the tavern-only, awake-only
  `tavThrownHits`: any `p.thrown` prop over 3.2 m/s inside any living drawn creature's body (radius `body` + 0.3, ≥ 0.55; knees
  to the top of the head) is `hurtMutant` 1 (2 over 9 m/s), once a throw; `onImpact` breaks it on him, else it bounces off.
  Measured (`bottleThrow`): a bottle at a sleeping drinker 6 → 4, awake, the bottle shattered. Not measured in the castles: a
  tavern bottle carried there does not simulate (its room's props sleep outside it), and no castle prop was in reach.

## The artifacts rebuilt in the game's style; the flashlight gone (2026-11-18)
"The artifacts look awful they look like ai slop completely revamp this with the game style in mind. take out the
flashlight for good too."
- **The three medallions** (1024 px engraved faces, normal maps, Georgia lettering round the rim, bronze with env maps)
  were a jeweller's render in a flat-shaded low-poly game. Section "THE ARTIFACTS, IN THE GAME'S OWN HAND" (where the
  whale's builder was): each a few dozen faces, `flatShading`, matte, coloured from a handful of tones painted pixel by
  pixel into 18–64 px maps read nearest (`artPx` → `retroTex`), no normal map, no environment, no words; lifted by their
  own colour to read at night (`artMat`). Three different SHAPES so they are told apart at a glance:
  - Whale: a sperm whale's tooth (`ART_TOOTH`, 7 sides × 10 rings on an arch, flattened), a whale scratched into its
    side as a 28×9 pixel outline (`ART_WHALE_PX`, turned a quarter so the head is toward the point) — hatching and a
    sea and stars read as STRIPES at this size and were cut — a blue chip of stone in the eye (`ART_TOOTH_EYE`,
    computed from the sprite's own pixel so it lands in it), three turns of tarred cord and a loop.
  - Flame: black glass, an icosahedron pulled out of true by a hash of each corner's POSITION (a polyhedron's faces
    share no vertices: jitter by index tears it), 64 px cracks as thin walks that glow (`emissiveMap` of the cracks
    alone — at 32 px a crack pixel was a quarter of a face and read as camouflage), three frozen tongues of fire, an
    iron strap and ring.
  - Sea: a scallop (`ART_SHELL`), every other line of the fan raised and the LIP scalloped (each rib runs out past its
    hollow), dished; warm growth-ring bands with the ribs only a shade apart (grey radial bars over straight pleats
    read as a paper fan); its icon looks into the cup (`iconRot { rotX 0.45, rotY 0.18 }`). The pearl `seaPearl`.
  - The contract kept: front +Z, ~9 cm, `userData.pearl` the glowing mesh — so the belly, the sand, the tavern chest and
    Skrim's hand needed no change. `ICON_CACHE_V` → v12. The pane's marks (`ART_*_SVG`) are flat silhouettes of the new
    things. Probe `artLook` (all three on the night sand at ×4.2, and their icons).
- **The flashlight is gone for good**: item, model, `assets/flashlight.glb`, `tools/flashlight_pack.py`, its README credit,
  `updateFlashlight`, `flashGlow` (a point light always in the scene: one fewer for every material now), the sewer's spot
  light for a carried one (`sewP.flash`), the ledge code and `flashDread`. The drain's bugs' `torch` is `false`. A save
  that carried one loses it (`packByName` no longer knows it).

## 2026-11-21 — the Rusted Key out for good
The owner: "take the rusted key out for good". It opened nothing since the captain's key took the sea chest, and nothing had
laid it in the world since the dock's crate went (2026-10-18). Out: `keyItem`, its hold pose, `dropKey`, its end-tally case
(`statHad`), the fisherman's "Do you know about this key?" (all four menus) and his answer node, and its places in
`packByName`'s list, the icon pre-warm and `__bw`. `keyModel` (and `keyWorld`, holding it) STAY: every other key's shape is
built from it (`fillKeyModels`). A save that names "Rusted Key" skips it on load (the restore passes over an unknown name).
Checked: boots with no errors, `packByName('Rusted Key')` null, the Skull Key and the rest found. Test pages no longer add it.
- **The readable sheet** ("make it big enough i can read too in the screenshots"): `QS="big=1&page=N" WS=1800,1060 sh
  tools/itemsheet.sh out.png` — every item then every key, twelve a page, three across, 22-27 px words. `tmp-preview/items-page1-4.png`.
- (2026-11-21, the owner's words) **Toy Shovel** (was "Sand shovel"; `was`, `ITEM_RENAMED`, and its pickup "Take the toy shovel" in
  `PICKUP_RENAMED` so an older save's taken-list follows it; the trader's list and the pane's 'plastic' profile know both names)
  "A plastic kids toy"; Military Shovel "A heavy metal shovel"; Glowstick "Lights the way"; New Cd "A random cd"; Bottle of water
  "Heals you to full health. One time use" (it does: `hp = maxHp()`, one bottle a drink); Horseshoe crab "Can be drained using
  the syringe". `ITEM_RENAMED` also carries 'Bleeding syringe' → 'Syringe'.
- **The magnum comes with four** (was three): the trader's sale sets `magAmmo = 4` and says "Four in it."

## 2026-11-21 — the bottle of water is a Fiji bottle, full, and it sloshes
The owner: "use this as the water bottle model make it full of water and will slosh around when held or drank or inspected.
make the fiji label face you when holding". "Fiji Water Bottle" (Diego T. Yamaguchi, CC-BY-4.0, README).
- `tools/fiji_bottle_pack.py ~/Downloads/fiji_water_bottle assets/fiji-bottle.glb`: node transforms baked, stood up +Y on y = 0,
  0.205 m tall (the old bottle's: every hand, floor and box fits), the FIJI label turned to +Z, textures 256x512 / 128x256,
  the transmission map dropped, gz (192 KB). The loader writes its names' spaces as `_` (`transparent_bottle`).
- `models/water-bottle.js`: `makeWaterBottle()` returns its group at once (it is asked for while the module loads) and is
  filled by `setWaterBottleSource` when the glb lands (`bwGlb` in main.js, after `holdable`): every group made so far, the
  hand's made again (`viewmodel.userData.make`), the icon drawn again (`iconV: 'fiji'` in `iconCacheKey`, and the water mesh
  is `bwKeepHidden` so an icon never renders the empty group first and caches it).
- **The water**: the model has NO plastic behind its labels (they are cards): the shell drawn smaller was a hollow frame. It
  is a closed 8-sided column just inside (flats on the bottle's faces), cut by a plane in the bottle's frame (`uPlane`,
  `onBeforeCompile`), its back faces drawn as the surface. The plane is a spring per copy (`slosh`, from the material's
  `onBeforeRender`): it wants level under the scene's gravity less the bottle's own acceleration — swung, it lags, overshoots,
  rocks back. Per copy because three re-sends a material's uniforms only when the material changes between draws: a copy
  sharing one gets its own on its first draw. State in a `WeakMap`, NOT `material.userData` (a clone of the bottle serialises
  userData, and the owner in it was circular — it threw inside the icon warm). The hand's scene is drawn in the camera's frame:
  `setWaterGravity` gives it the world's down turned by the camera. Measured (`tools/fijibottle.js`): after a swing the
  surface swings 5° ↔ 19° off the bottle's axis and settles; tilted 60° the water lies level.
- Held: `holdable` rot y 0 (was 0.5) — the label faces you. Drinking, the water runs to the cap end.

## 2026-11-21 — his hand out for every pickup; keys clicked near; the hook hails the snorkeler
- **Every pickup is his hand** ("use this same animation but sped up when you pick up any item the left hand should come out real
  fast and grab it with the item pickup sound"): `primaryAction` on an `'inventory'` thing starts `handGrab` (when his arm's
  sheet is in, not in a peek): the grate's reach (`PRH`, `pipeHandPlace(fi, drop, at)`) fast — in 0.2 s, close 0.06, out 0.2
  (`HG_T`) — its grip on the thing where it is now, with the thing's depth (in front of it is drawn over his fingers), lit for
  the night (`HG_TINT`); the take itself (`takeNow`: `onActivate`, the pickup / key sound) as the fingers shut. `handGrabTick`
  after `updateHover` (`rawDt`; `dt` is declared below there). `tools/handgrab.js`: the toy shovel taken at 0.22 s, the hand gone
  by 0.35.
- **Keys clicked near** ("clicking the keys should be easier"): `kcKeyAt` — a ray that misses every key takes the key whose
  length on the screen (its box's long axis, bow to tip) passes nearest the cursor, within a fifth of the box's width. Keys hang
  ~10 px apart in a 174 px box: aimed at the middle, 3 of 3 (`tools/kcclick.js`).
- **The hook hails the snorkeler** ("make shooting the hook get the snorkelers attention"): `hookThrow` — a throw whose line passes
  within 3.2 m of him calls `snorkHail` (the rod's own rule, made one door) when the iron gets there. `tools/snorkhook.js`: met,
  up, talking.

## 2026-11-21 (later): the hand, the bottle, the spliff, two lost viewmodels

- **A comment at a line's end ate two weapons.** The bleed numbers added to the Bloody Blade's and the Spare Peg's `desc` came
  with a `// (…)` comment that ran on to the end of the line — and the line went on with `icon:`, `onDig:` and `viewmodel:`.
  So both items had no viewmodel: "the bloody blade keeps dissapearing in my hand and i cant equip it". Moved to lines of
  their own. A check that catches it: every `-` item line in `git diff` against its `+` line, comparing the keys left of any
  `//` (both were the only two). `tools/devweap.js` now equips every weapon by item and reads its viewmodel's meshes.
- **The left hand's light is the light where the thing is** (`lightAt`): every lit light summed at the point — ambient and
  hemisphere as they are, directional halved (a hand turned more or less toward it), point/spot by three's own fall-off and
  range — over π, as three's lambert takes it. On the beach that is (0.049, 0.071, 0.121): the hand comes out the sandcastle's
  brightness. By a pool lamp at 0.7 m it clamps (1.1) warm. Its colour is quantised as every painted texture is (16 steps a
  channel, sRGB top four bits) before it is lit.
- **The hand's outline**: `tools/pipe_hand_pack.py` kept a hard 0/255 alpha at sprite px — a staircase wherever the hand is drawn
  bigger than a sprite px (a pickup lays it at the thing's distance). It keeps the box-downscaled coverage of the full-res
  smoothed mask now; the shader's `c.a < .5` on a linear sample is then the full-res curve at any size. Re-run from
  `~/Desktop/BEACHWALK ASSETS/IMG_8446.MOV` (ffmpeg 12 fps 640 wide, `scene_cutout.swift labels`): the json came out byte
  for byte the same before the change, so only the alpha moved.
- **The hand rolled and really gripping**: `HG_ROLL` 14° about the grip (`pipeHandPlace(fi, drop, at, roll, dx)`); the size
  that keeps the clip's left border and knee cut off the screen is taken along the turned lines. The out is CLOSED
  (`nC`), down and left; the thing goes with it as a copy (`HG.ghost`, glints off) at its own depth in the camera's frame.
- **The same reach for what you use** (`handUses` / `HG_USE`): doors, locks, lids, chests, the lift, levers, valves, buttons,
  the fridge, the TV, the idol's touch (not a "Look inside": the well, the sewer's grate) — `onActivate` on the close (if `when` still holds) instead of `takeNow`; aimed at the
  hit box's middle (`hgTarget`), not the origin (a door's is its hinge). Dungeon door: hand out 0.07 s, used at 0.27 s.
- **Fiji water, by volume**: the water's skin is rays out from the bottle's axis against the shell AND the label cards
  (40 rings × 32), nearest hit less 1.6 mm, closed top and bottom — it cannot stand outside the plastic. A fixed cloud of
  3000 points inside it is the volume: each frame the surface goes where `fill × full` of them lie under it (`kth`
  quickselect on their projections). Turned 0–270° the share under it stays 0.92–0.94 (`tools/waterbox.js`'s own grid
  count). The plane through the axis at the fill's height lost water whenever it was turned. The shape is module state
  (`SHAPE`), never `userData` (a clone serialises that).
- **`bwKeepHidden` on the water only until the bottle is filled**: before, it is the group's one mesh and an icon taken then is
  of nothing (the icon came out an empty 694-byte webp); after, the pack's and the shop's renders leave flagged parts out,
  so it must be off. `iconV` 'fiji3'.
- **Drinking drains it** (`drinkFill`): full to empty from `DRINK_UP` 0.3 s to `DRINK_DUR` − 0.42.
- **The slosh is heard**: `setWaterSloshSound` — the surface spring's speed past 2.2 rising, at most every 0.32 s, `slosh` at
  0.05–0.16 gain pitched 1.6–2.1. Held still: none; slow turn: ~1; flicks: 7 in 2 s.
- **A spliff is spent at the breath out**, with its buff, not at the flick; and `toggleEquip` ends a smoke that is put away
  (the hand's own update never runs again for it, so a spent one sat in the pack at 0).
- **A key sounds like the keys in the pack, however it comes** (`addToInventory`: `sfxKeyChain` for anything `isKey`, hushed in
  dev mode's handing-over, silent in a replay by `sfxOut`); the synth thud each key's own take played is gone, and `takeNow`
  no longer rings a second jingle. `tools/keypick.js`: all six keys → `keyJingle` only; a shovel → `pickup`.
- **The crab's draw in the middle of the screen**: `startExtraction` centred the crab's BOX — its long dark tail, nothing
  against the black, pulled the middle off the shell, which sat right. Now the mean of its vertices (the shell is most of
  them), measured with the fit and the turntable square. `tools/crabdraw.js` (a still with the middle line).
- The well and the sewer's "Look inside" are not hand reaches (`HG_NOT` `^look`, and the well's `'look'` kind).
- **The glowstick remade** to the owner's picture (Sketchfab's "Glow Stick" by Grishmanovskij Anton — its SHAPE drawn here, not
  that model: "make it look exactly like the model but the colors we had"): a slender tube 14 widths long (R = LEN/28), a
  squared sleeve at the foot with a seam, the head pressed flat into a paddle with a round hole (an extruded shape with a
  hole) under an open hook (a 1.45π torus arc and a stem). In the old colours: the see-through teal casing (0x5cc0b0, 0.3)
  over the dimmer core (0x3f9a8e); the ends in the casing's teal, less see-through (0x4aa898, 0.78) — the old caps' dark
  plastic made them nothing against the night. A first pass in bright mint (`toneMapped: false`) was the picture's colour,
  not ours. The examine screen's copy has no halo (`makeGlowstick(false)`): four widths of glow framed the stick as a speck.
  Then ("flip it around when holding it and improve the models look"): held end for end (`glowstickVM` z + π: the sleeve in
  the fist, the hook up); and a body painted on, since it is unlit — `gsShade` colours every part from its own normals against
  one direction (lit side, shadowed side, a streak down the casing), the core a capsule, three grip rings and a bevelled foot
  on the sleeve, the paddle bevelled, the hook rounder. `iconV` 'tube6'. `tools/glowshot.js` (examine, close; in hand, close).- **The grab closes ON the thing** ("its kind of above all them"): the clip's grip (where the blue thing was in his fingers) is
  high in the curl of the hand, so laid on the thing the fingertips closed above it. `HG_SINK` 0.1 half-heights: a pickup's
  hand is laid that much under its grip (`pipeHandPlace`'s `at`), the thing in the cup between thumb and fingers.
  `tools/handgrab.js &item=<regex>` (a shell on the sand from a stride off).

## 2026-11-21 (late): the owner's drinking sound
"make this the water drinking sound" (`New Recording 5.m4a`, 3.5 s, mostly room tone): kept 1.2–2.75 s — the small sips
and the big gulp at 0.65–1.35 s of the cut — faded in/out, `assets/water-drink.m4a` (`waterDrink`). `drinkWater` plays it
0.2 s after the press (`sfxGulp`, the synthesized swallow, only while it is loading); `DRINK_DUR` 1.45 → 2.0 so the bottle
is still at the lips for the gulp and the level drains across it. `tools/drinksnd.js`. (`sfxGulp` is still the man's at
113770 — not the bottle's.)

## 2026-11-22 — a key never says "Inventory full"
`packFullFor(hovered)` was asked of the PICKUP, which never said what it gives: a key on the floor with a full pack read as a
new slot. `addInteractable`: an 'inventory' pickup whose label says "key" gives null and `isKey` — it hangs on the keychain.

## 2026-11-23 — the Artifact of the Whale is a scanned tooth (no-derivatives licence)
The owner: "use this model exact to replace the artifact of the whale" (`~/Downloads/carved_sperm_whale_tooth_vtsu3d-45-2.zip`).
"Carved Sperm Whale Tooth (VTSU3D-45-2)", Vermont State Univ. Digital Archaeology Project, **CC-BY-NC-ND-4.0** (README).
- **ND = never repack it.** `assets/whale-tooth/` is the zip byte for byte (scene.gltf + 30 MB scene.bin + an 8192² jpeg +
  license.txt; checked with shasum). No `*_pack.py`, no gz, no decimation, no smaller map on disk. Everything else is done
  as it loads (`whaleToothBuilt`): `bwCapTextures(…, TEX_CAP)` takes the map to 2048 in the page, the emissive lift (0.16,
  the old `artMat` lift), metalness 0, and the turn/centre/fit. 1 M triangles, ~550 k vertices.
- **A .gltf with its own .bin and jpeg through the queue**: the three files are each `bwFetch`ed (ranked in `ASSET_REACH` at
  the whale; `PACK_FILES` values may now be an ARRAY, so a save carrying the artifact fetches all three first), then a
  `LoadingManager.setURLModifier` hands GLTFLoader blob URLs of those buffers for the uris it resolves against the
  `parse(…, 'assets/whale-tooth/')` path. Then `bwGot.delete` the three (the queue keeps every buffer otherwise: 42 MB).
- **Orientation, measured** (`tools/toothview.html`, `PB_PAGE=toothview.html sh tools/probe.sh x out`): principal axes of
  the scan with its node matrix applied, `WHALE_TOOTH_AXES` = [along (root +), up across the carving, out of the carved
  face]. Game frame: x = along (ROOT toward +X, point −X — the opposite of the old hand-built tooth; nothing read it), y =
  the arch up, z = the carved face (a whale in relief, head toward the root). Fitted to 0.092 m along x, centred.
- `whaleArtModel` is an EMPTY group until the scan lands (no stand-in: `itemIcon`'s rule), `iconV: 'scan1'`. Every world copy
  goes through `whaleArtCopy(ownMats)` (the belly's `skqArtSpawn`, Skrim's hand, `artSpawnWorld`): one taken before the scan
  is in is filled when it lands and `bwSoon`s the three files. The old builder (`ART_TOOTH`, `ART_WHALE_PX`, `artToothMap`,
  `makeWhaleArtifact`, the cord and the blue eye stone) is gone; its `userData.pearl` was never read for the whale.
- Probe `toothLook` (sand ×4.2 laid as the farewell lays it, the examine screen, the icon). `ART_WHALE_SVG` (the pane's
  mark) is still the flat tooth silhouette.

## 2026-11-23 — the Ring of Connection tops out at 16 %
The owner: "make the ring of connection you get from the fishermen give 16% total". `CONN_MAX` 0.12 → 0.16 (`CONN_STEP` stays
0.04, so the fifth blow in a row is the first at +16 %); its pack line and the README say "up to 16%".

- **The Artifact of the Sea is the owner's fossil (2026-11-24)**: "Fossilized Scallop Shell" by NaRoCreations, CC-BY-4.0,
  `assets/fossil-shell.glb` (`tools/fossil_pack.py`, 4.8 MB, 100,000 triangles, map 2048). `seaArtCopy()` is every copy
  (the inspect model, the world one, the gift's flight): an empty group, the fossil put in it when it lands. NO PEARL: I
  kept the drawn one's blue pearl in it for the world copy's pulse and the owner had not asked for it — "get rid of the
  pearl ... i didnt say to add that". A replacement model is the model; keep nothing of the old one unasked. Axes measured
  by `tools/fossilview.html`; turned face +Z, hinge -Y (the drawn shell's frame), 0.10 m across. The inspect
  model is itself a copy taken at load, so it is on the waiting list — filling it directly as well put the scan in it twice.
## Dev mode gives the artifacts (2026-11-23)
The owner: "give all arifacts in dev mode too". `devGrantWeapons` hands the whale's, the flame's and the sea's into the pack.
They had been left out (10-13) because a held one stopped the world's drop playing; nothing in the world asks whether you
hold one any more (the whale rises by `artState`, the chest by `tavChestTaken`, the sea by `seaState`), so the drops still
play — taking one you have is a no-op in `addToInventory`, which now also counts an artifact SET IN a weapon you carry as had
(before, its `.on` copy was not in `inventory`, so a world pickup would have made a second). `stickArtifacts` writes an
artifact into the checkpoint as given only if the world gave it when dev mode is on (`one(item, key, taken)`), or a dev
session's checkpoint would mark the whale's/the chest's/the sea's as taken. Note the whale's in the pack wakes Skrim's
'deal' (`skqHolding`) in dev mode. Probe: `tools/devarts.js`.

## 2026-11-25 — an artifact onto a weapon that holds one swaps them
"MAKE DRAGGING AN ARTIFACT TO THE WEAPON WITH ONE ALREADY ON IT JUST SWITCH IT OUT". `attachArtifact` refused ("take it off first") since
2026-10-14 (the old one used to be dropped into a full pack and lost). Now a swap: the new one leaves its pocket FIRST, the old one is
added and put into that same pocket (`packSlots[from]`), then the new one goes on — so a full pack has room; refused only if the new one
was not in the pack and the pack is full; if the old one cannot be added the whole thing is put back. The pack's drag (`findRecipe`) and
the weapon-slot drop both go through it. `tools/artswap.js`: Sea → Flame on the katana, the Sea in the Flame's pocket 3; back again with
the pack filled.

- **The Artifact of the Flame is the owner's coal (2026-11-27)**: "Coal" by EDUROCK, CC-BY-4.0, `assets/coal.glb`
  (`tools/coal_pack.py`, 8.9 MB, 200,000 triangles). `makeFlameArtifact()` returns a group the scan is put in when it lands
  (`coalWaiting`, declared `var` and filled lazily: the tavern builds its copy early). Nothing added to it (the Sea's lesson).

## The VFX pass on the rings and the gold (2026-11-27)

The owner: "tuning every cutscene and artifact effects so they are way better … the vfx must look like they were human designed
not just ai generated … match the style of our game". The game-vfx skill was installed for it (`~/.claude/skills/game-vfx`).
- **The Shock Ring's bolts strike, they don't flicker.** `zapArc` gives each bolt its strokes (`Z.st`): one for a short arc;
  a long one (life > 0.12 s) strikes again 40-65 ms on, and again 50-80 ms after that if it lives past 0.18 s. Each stroke is
  full light dying over 30 ms (`exp(-since / 0.03)`, a re-strike at 0.8), over a faint tail that fades with the bolt's life.
  The path is redrawn only at a stroke, not every 25-55 ms. Its light: the burst falls as sqrt of the window left, and
  `zapLightK` bleeds 6/s so a re-stroke's 0.7 lifts it visibly. No random opacity anywhere.
- **Flashes are their own envelope in the light pool.** `userData.lpSnap` (`zapLight`, `deflectLamp`, the sewer's
  `arcLight`) takes its slot at full weight the frame it ranks. Eased in over `LP_FADE` (0.6 s), the zap's 0.34 s burst
  reached ~60 % and the deflect's 0.12 s spark ~20 % before they were gone.

## 2026-11-28 — thrown things: what they hit, where, and how it sounds
- **`hitProps` used `o.mesh.position`** — a room's props (the keep's barrels and crates, its spliff crate) are children of the room's group, so their numbers are in the ROOM's frame; six kilometres off, they lay on the beach by the start, and a stone thrown through that spot broke a keep barrel you could not hear coming ("i heard something break … mid air") — and the save kept it broken. World position now (`getWorldPosition`, `_hpWp`), and nothing under a hidden group. `tools/ghosthit.js`: 8 of 8 keep stores stand after stones through every spot.
- **The sand wall where it is drawn** (`cliffFaceX`: one ray along +x at the thing's height against `cliff`, from `CLIFF_BLOCK_X - 0.5`): a thrown thing was turned back at the line that keeps YOU off it, 1.8 m short. `tools/throwwall.js`: reaches x 15.8 (was 14.2).
- **`propHitFx`** replaces the bare `sfxPropHit` on a landing: sand → the recorded `sandHit` and a sand puff by speed; stone/wood/concrete/iron → its knock and chips of it, sparks from a hard stone/iron hit. A landing inside `propSettling()` (2.5 s after a load) stays silent by design — a probe throwing right after boot hears nothing.
- `tools/firstrock.js` logs a stone's own hits (`window.__propHitLog`) and every breakable's `onImpact`; the 0.2 m/s "impacts" are resting props settling, not breaks.

## 2026-11-28 — the first crate is the castle's
`crateCPSwap` (1.5 s after boot, polling `CP.ready`): the beach crate's boards hidden, `CP.kinds.crate` stood in its group sized to `W`/`CRATE_H`; `breakCrate` with `c.cp` → `shatterStore` with the castle crate's skins + `cpBreakSound`, glowstick as before. The castle-props files are ranked 105-107 now (just past `BOOT_NEAR`). `tools/firstcrate.js`: swapped at ~12 s headless, 97 boards.

## 2026-11-28 — glass that looks like glass (`glassShardGeo`, `glassShardMat`, `glassShardMesh`)
- The owner, a still of a broken float on the sand: "improve these glass shards as well they just look like shapes" — flat tetrahedra in one
  glowing green. Now every glass break (`shatterGlass`, the tripod's lens, Elvédor's panes — flat, the drinker's bottle) throws pieces of
  the WALL: a pool of 12 shared outlines per kind (one long point, one shorter opposite, the rest short), bent with a bottle's round
  (panes flat), 5 % thick, the face and the edge strip as vertex colours 0.6 / 2.6. The material keeps the broken thing's own glow ×1.9
  (the night is lit by glow: lit only by the moon the pieces were black but their edges, measured in a still), opacity 0.8, roughness 0.12,
  and its glow is scaled by the vertex colour and lifted at a grazing look (`glassShardObc`, one program: `customProgramCacheKey`
  'glassShard', warmed by `GLASS_WARM`, one piece culled 900 m under the beach). They rest a few degrees off flat each (`g.tilt`), on the
  drawn sand (`restAt` `beachGroundAt` + 0.04; at the bare zero flat pieces lay under it). Four big pieces of 16 for a bottle.
- `tools/glassshard.js`: the first float broken on dry sand, stills in the air, landed, close and from the side.

## 2026-11-28 — keys never fill the pack, and "Key broke with use"
"KEYS SHOULD NOT TAKE UP INVENTORY SPACE … IT SHOULD NEVER SAY INVENTORY FULL WHEN PICKING UP A KEY. HAVE A 'KEY BROKE WITH USE' SHOW UP".
- The hole: `addInteractable` marked a pickup `isKey` only when it had NO `gives` and its label said "key". The castle door key the
  gargoyles drop (`gargKeyItem`) is laid with `gives: gargKeyItem`, so `pickupNeedsSlot` read it as a new slot and a full pack said
  "Inventory Full". `pickupIsKey(it)` now asks every way: `isKey`, a label (string or function) with "key" on an inventory pickup, or a
  `gives` that is a key; `packFullFor` asks it.
- `keyUsed` (every lock that eats its key: the captain's chest, the skull door, the gate's two, the storeroom, the castle door, the steel
  door, Henry's cell) shows "Key broke with use" in `#keyused` (was "<name> Used"); the lock's sound is unchanged.

## 2026-11-28 — a thrown thing swept against Jolt's copy of the drawn (`jphPropSweep`)
"DO 1" of "how can we use jolt". `PhysProp.step` keeps every rule it had (floors, rooms, `confine`, `inside`, the cliff); after its own
sub-stepped walls, the frame's whole move (`_j0` → now) plus the body's reach is a Jolt ray against the DRAWN only (`jphSolidIds`: the
rooms' `JROOM` slabs, the first castle and its fixed props, the wreck, the beach's rock masses — never the keep's store stand-ins or the
beach's sand patches; a stand-in met first is looked past, `jphRaySolid`). A face crossed or touched puts the body that far in front of it
along the face's normal (its radius from a wall, `restH` from a floor), bounces it with its own `bounce` / `friction`, and a hit over
1.1 m/s into the face is the game's own wall hit (`_wallHit`: the knock, glass breaking). Only for a body over 2 m/s: swept at rest, the
tavern's props were lifted onto drawn floors every frame (10,996 corrections in 33 throws). A room's own props (a placed, unturned group)
are swept in the world. `tools/joltuse.js &part=throw` (`__jpsOff` the old way): tavern 24 → 14 throws of 33 crossing a drawn face (the
rest: the game's own floor rule lifting a landed stone up through a ledge); Castle XIII's 18/18 are `c13Plateau`, a ground mesh Jolt's
copy does not hold.

## 2026-11-28 (night) — loose things tumble on Jolt after they land (`jphPropTake`, `jphPropFollow`, `jphPropGive`, `JPROP`)
"do 1 2 then 3" — 3: loose props tip, roll and stack. A `PhysProp`'s flight stays the game's (its hits on men and crabs, `jphPropSweep`,
the splash). At its first hard landing (`struck`, incoming > 2.2, not while settling) where Jolt holds the place (`jphPropPlace`: the first
castle within 160 m, a built `JROOM`, the beach's dry sand with `jbsEnsure`) it becomes a Jolt body of its own hull (`jphPropHull`: the
`setShape` points, or its drawn meshes' boxes, scaled; a ball if degenerate) — tumbling, bouncing, against bodies, boards and its own kind.
Each hard stop (Δv > 1.4 from over 1.1 m/s) is its knock (`propHitFx`) and its `onImpact`. A push the game gives it (a round, a kick, a
body: `pr.vel` changed since written) goes to the body. Given back when Jolt sleeps it, in the beach's water, 6 m under where it began, at
12 s, when picked up, when its room or sand patch is let go; not taken again for 1.5 s (`jbNo`: given back onto the game's floor it was
re-taken 35 times in a pile). Sand drags and grips (mu 1.1, damping 0.6 / 2.4 — a stone rolled 29 m against the old 14), floors less
(0.7, 0.2 / 0.9). Not: perched, `inside`, `confine`, own `settle`, floating, or in a room's own group. `__jpropOff`.
`tools/jproptumble.js &room=beach|tav|keep [&yaw]`: beach — taken at its landing, ~560° of tumble, 17 m (old 14), rests 3 cm in the
sand as before; five dropped on one spot lie on the sand. PROBE TRAP: a prop's box includes its invisible aim sphere — measure its meshes.

## 2026-11-28 (night) — a knocked thing goes on Jolt at once (`jphPropStrike`)
"do 5" (things that topple, roll, tumble). A round (`propShot`), the sawn-off, a body into it (`jragProps`) now take the thing onto Jolt
with the push just given (or hand its body the push if it is on already) — it turned over a table's edge and broke on the floor rather
than sliding on the old step. A PERCHED thing (`floorAt`, the tavern's mugs and bottles) goes too, only if Jolt holds the table under it
(its floor within 0.12 of the thing's bottom), its perch put back when it is given back (`_jbPerch`). `tools/propknock.js &room=tav`: 6
of 6 off the tables on Jolt, tumbling 60–180°, the bottles breaking where they land (a broken one leaves the scene; the probe's
"floating" ones were dead things). `pr._giveWhy` records why one was given back.

## 2026-11-28 (night) — props that broke as they were thrown; the beach crates lifted
- "props keep breaking when picking them up and when throwing mid air they break": a castle prop's hard-stop test (`jphTick`, `P.jv`)
  compared its speed the instant it was thrown with the speed it had in your hands and read the difference as a blow — 8 of 8 burst at
  the throw (`tools/grabthrow.js &where=fort|beach`). On release `P.jv` is cleared and `P.jGrace` 0.1 s passes before it is judged
  (`__jholdOld`). After: 0 at the throw; barrels and kegs break landing at 6-13 m/s, small boxes against a wall at ~4. Beach loose
  things: 0 in hand or at the throw, 3 of 7 glass breaking where they land.
- "why cant i pick up the first crate in the game and throw it to reveal the glow stick": a beach crate was a thing to break only.
  `crateLiftable` makes each a `PhysProp` ("Pick up the crate", a `hitProxy` at its middle); `crateLiftTick` (in the frame's list) takes
  its wall (`collider`) away once it is held and follows its place; `onImpact` over `CRATE_BREAK_V` 4.2 breaks it there the castle's way;
  `breakCrate` reads a lifted crate's place off its group. `throwK` 0.45 (new on any prop: `throwHeld`'s 16 m/s × it) — at the full
  throw the first crate landed in the sea 24 m off. Broken in the surf, its glowstick is washed up the beach to dry sand
  (`dropGlowstick`). `tools/cratelift.js [&inland=1]`.

## The furniture's one rule (2026-12-11/12, the owner: "one furniture system for all three … use jolt physic for all of them … make sure it all runs good too with no framedrops")
Every table, chair, bench and stool — the tavern's, the wreck's, the throne room's, the castles' (`JPH_FURN`) — is a Jolt body when it moves
and takes a blade the same way:
- **`furnBlade(F, speed)`**: `FURN_HP` 30; a click its 12 (three to break), a heavy (`blowHeavy`) all of it; one blow per 120 ms. Each place's
  blade entry asks it: `smashShipStore` (wreck), `thrFurnBody`'s `onImpact` (throne room), `cpFurnHit` (castles), `tavFurnBlade` (tavern —
  it broke at ONE click before: 12 over `TAVF.chairBrk`/`tableBrk`). `glassStrike` hands the hit over in `blowHit` (the ray's hit) and
  passes `'blade'` as `onImpact`'s second argument; `thrownHits` passes `'body'` (thrown into a man or a crab: broken over 6.5, the
  tavern's `chairBrk`). Other blows (a hard stop on Jolt over `SHIP_CHAIR_KNOCK` 6) take their speed off the same 30. The tavern keeps its
  own body/kick/landing rules (`tavFurnHit`, `landBrk`).
- **The mark (`furnMark` → `furnDecal`)**: a split from jagged walks and value noise (never round), dark core, pale torn fibres, on one
  shared `MeshStandardMaterial` (`furnMarkMat`, emissive so it reads in the dark). NOT a card: a 17 cm card on a 4 cm table edge stood out in
  the air. The hit piece's triangles near the blow and facing it (normal·z > 0.15 in the mark's frame) are clipped to a box round the blow
  (Sutherland–Hodgman, six planes) and uv'd from that frame — a DecalGeometry of our own (the vendor has none). Projected along the HALF
  vector of the face normal and the blow's line, so on a thin edge it runs on over the top as you see it. Parented to the thing (`root`), so
  it rides wherever Jolt takes it; 4 a thing, 64 in all, the oldest disposed. The blade often meets only the invisible hit box (between a
  table's legs): the mark then rays to the nearest point of the drawn part's box. Hidden pieces (the tavern's and throne room's `furnWhole`
  parts) are passed as `meshes`, since only they are raycastable. A castle prop drawn as an instance is asked as a plain mesh with its
  instance's matrix: an `InstancedMesh` raycasts against a bounding sphere cached at its first ray, and XIII's props, laid later, all missed.
  The material is warmed by a mesh `frustumCulled = false` that removes itself after its first draw (900 m under the world it was culled,
  never compiled, and the first mark cost 19 ms). Six splinters per click, `gibs`.
- **The shove**: a click nudges (a table 1.0 × 0.55 m/s, tip 0.2 — measured ~10–15 cm; a chair 2.6), a kick is `furnKickSp` (the tavern's
  numbers). `furnKnock(pr, …)` for a `PhysProp` piece (wreck, throne room), `cpFurnKnock(P, …)` for a castle body, `tavFurnKnock` in the tavern.
  Every furniture body uses the tavern's numbers (`FURN_JOPT`: mu 0.6, e 0.1, lin 0.15, ang 0.45; density 40 chair / 55 table — `furnBodyOpt`).
- **`jMaxExt`**: `jphPropTake` made a hull only for a shape within 3 m of its origin, else a half-metre BALL. The throne room's 6.3 m table
  (3.15 m) was a ball at its feet: it sank through the floor, and before the feet fix rolled like a marble and "tipped" from a click.
  Furniture sets `jMaxExt` 9. Measure a prop's actual Jolt shape before blaming the floor (I chased one-way floors and mirrored meshes first).
- **The kick**: `furnKickPick(list, box, ch, …)` — nearest in the boot's cone measured to the nearest point of the piece's box (from its
  middle minus its half-width, the end of a long table was out of reach while standing on it). In the throne room the nearer of a hall
  piece and a castle prop takes the boot (`thrF`/`thrFd` before the castle branch, which took any barrel in reach first).
- **A hard stop as hard as the tavern's breaks it outright everywhere** (\`furnLandBrk\`: \`TAVF.landBrk\` chair 7.5 / table 9 m/s lost):
  the wreck's and the throne room's took the speed off 30 and a castle stool lasted four throws into a wall. Under that, over 6 still
  takes its speed off the 30. Castle furniture's bodies also take \`FURN_JOPT\` and 40/55 density (they had the crates' 180 and 0.08 damping).
- **Debris materials must keep the room's \`onBeforeCompile\`**: \`material.clone()\` drops it. The throne room's cut planks were a fresh
  ungraded, both-sided material each — a new program on the first break (25 ms of draw) and a shade off the table. \`thrPlankMat\` keeps
  one graded copy per wood, compiled with the hall (\`thrPlankWarm\`). \`tools/probes.js\` brkCost (\`&site=thr|tav|c13|fort\`) breaks
  each kind with no swing and prints each frame's whole/draw and any program made ("+1p"); its NEWPROG line diffs the new cache key
  against the nearest old one of the same name.
- **Costs (measured, one Chrome alone)**: a mark 0.4–1.0 ms, a break call 1–8.5 ms (a throne table 6–8.5, a tavern table 0.7–1.7, a castle
  prop 2–6), the frames after it 4–18 ms with no program built; clicks, kicks and throws worst 5–22 ms (p95 3–10) in a headless Chrome. `furnTimed` wraps the breaks and the mark into Jolt's own
  `window.__jperf` table, so a probe names what a blow costs. Four probe Chromes at once gave 83–501 ms "spikes" that were contention.
- **The mark's texture (2026-12-12)**: the split must be dark by its own core, never by the noise — the noise scaled the whole mask and
  the split came out as black blobs where it was low and nothing where high. The taper runs along the WHOLE walk (each 6 px piece tapering
  at its own ends made a row of beads), and the walk is held to its line (it curled off the card). \`tools/probes.js\` markShots
  (\`&site=tav|thr|c13\`, \`&tex=1\` dumps the canvas, \`&xray=1\` draws the decal through everything in magenta) lays a mark by hand on
  clear wood and shoots it square. A mark near an edge wraps half onto the side face — by design.

## 2026-12-11 — the fridges' bottles always land in the pack (`gainWater(n, canWait)`)
"i just picked up the water in elvedors fridge and dont have it it should be a regular water healing item". With the pack full and no
bottle in it, `addToInventory(waterBottleItem)` refused while `count` still went up, and the fridge's bottle left its shelf for nowhere.
`gainWater` now returns whether you have it: a full pack with no bottle either lets it in over the pack's size (as the dojo's sword is,
`over`), or — `canWait`, the two fridges (Elvédor's, the cellar's kitchen) — leaves the bottle on its shelf with "Inventory Full".

## 2026-12-11 — a thrown stone breaks a crate (`hitProps`' crate boxes)
"throwing a rock at a crate should break it". Three things kept it whole (`tools/crateRock.js`, a stone thrown as `throwHeld` throws, 3–6
m, `&only=low|mid|near|far|lid`; 0/4 before):
- A standing beach crate is not a prop you can hit: `hitProps` measured a prop by its `mesh.position`, and the crate's is its FOOT (the
  group, `crateLiftable`) — a stone at its middle was measured from the sand. `hitProps` now tests every unbroken crate in `crates[]` first
  as its own turned box (half its `W` + the stone's radius + 5 cm, up to `CRATE_H` + radius + 10 cm) and breaks it at `CRATE_BREAK_V`+;
  a lifted crate is asked from its middle; a castle prop with a box (`cpPropProxy`) by its box.
- A throw goes onto Jolt after its first bounce (`jphPropFollow`) and stopped meeting anything: a thrown, Jolt-carried prop still calls
  `hitProps`.
- `propSettling()` (2.5 s after any `frozen()`, a restore, the intro) silenced it as it silences a place settling; a thing you threw
  (`thrown && everHeld`) is never gated by it.
- The throw's +2.2 m/s lift carries a stone aimed at the crate's middle over a 0.72 m lid at 4 m (measured 0.95 m up): hence the box's
  margin over the lid. After: 5/5 broke, struck 0.64–0.77 m from its middle (its face), at 8.6–8.9 m/s.
- And a crate broken in your hands lets go of you (`breakCrate`: `held = null`).

## 2026-12-11 — "the first crate i got stuck on floating pieces after it broke": not reproduced
`tools/crateFloat.js` (dev off; `&throw=1` lifts it and throws it): broken by a swing, its 92–98 boards all on Jolt on the sand (none over
0.11 m above it), its wall gone, and walking through the spot from four sides ran as fast as the same four walks 9 m away.

## 2026-12-11 — a held thing goes up to the sand wall's face (not your line)
"holding an item i should not have an invisible wall block it by the sandwall". `PhysProp.step`'s held branch kept the hold target at
`x <= CLIFF_BLOCK_X - radius` — the line that keeps YOU 1.8 m off the face — so stood at your own clamp facing the wall the thing was
held at (or behind) your chest. Past that line the face is now asked (`cliffFaceX`, as a throw already asked it) and the slope at its
foot lifts it (`cliffTalusY`); `dropItem`'s put-down point is clamped to the face the same way. `tools/heldwall.js`: stood at the clamp,
level / looking down / at z -60, the stone is held 1.07–1.15 m ahead of you (its full `holdDist`), the face 15.7–16.0.
PROBE TRAP: `b.frame()` in a tight loop is ~6 ms of game time a frame even with `performance.now` advanced, so a held thing grabbed
from 15 m away is still on its way after 60 frames and reads as "held behind you". Start it at your hand.

## 2026-12-13 — the fang black in the pack; the shock ring sells
- **"model of the fang is showing up black in the pack".** NOT reproduced: headless and in the owner's pane the pack's turning
  fang (`pvLook`), the pack itself (`pvShot`), after holding it, after a dropped one is taken, and its slot icon
  (`renderItemIcon`) all read a mean of ~92 (`tools/fangpv.js`, `tools/fangicon.js`). What is particular to it: its colour AND its
  glow are one map (`emissiveMap = map`), so a map that fails to take is a wholly black tooth; and that map (512 px) was an
  ImageBitmap that `imgRel` swaps 20 s after upload for a worker-made half copy, which the pack's renderer (another WebGL
  context) uploads the first time it draws it. Fix by belief: the map drawn into a plain canvas at load (as `bwCapTextures` does
  for big ones; `imgRel` never touches a canvas), and `iconV: 2` so any icon kept black in localStorage is drawn again. Re-checked:
  the same ~92. If he sees it again: ask which browser/machine, and read `beachwalk.icon.v12.fang*` there.
- **The Shock Ring sells** for what any ring does (3 jars): it was missing from `SELL_ROWS`' ring list; the generic `r.ring` sale
  takes it off a finger or out of the pack.

## Brutus's War Hammer (2026-12-13)

"The Strong Knight's Hammer" renamed (the owner: call it "brutus's war hammer"); `ITEM_RENAMED` carries old saves over. Its sandbox
tile showed a placeholder because its icon was built only when the knight's model first loaded; `sbOpen` now calls
`stkHammerEnsure()` so the real model is scanned at the title (`tools/sandbox.js`: pictures 24/24).

## 2026-12-14 — every prop one blow of a weapon
The owner: "make all props like tables chair etc all one hit for the player when they have a weapon". `furnBlade` (the one door every
table, chair, bench and stool takes a weapon's blow through — tavern, wreck, throne room, castles) now sets `hp` 0 and breaks it on any
blow, light or heavy; the three-click rule (`FURN_HP` 30, a click 12) is gone, and with it the marks and shoves of a blow that did not
break (they still come from kicks and bodies, which keep their own rules). Everything else already broke at one blow of `glassStrike`'s
12: the beach crates (`CRATE_BREAK_V` 4.2), the pier's stores (`CP_MAT.wood.brk` × 0.6), the wreck's stores (`by === 'blade'`), the
spliff crate, the castles' wood, clay, sack and veg (a click 5 over brk 1.6-3.0). Left as it was: the castles' STONE (the well, the
fountain: `CP_MAT.stone.brk` 7.5) wants a charged blow.
