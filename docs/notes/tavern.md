# The tavern

Lessons moved out of CLAUDE.md (in the order they were written). Grep before reading the whole file.

**THE DECK EDGE IS WHERE THE PLANKING IS.** The deck's geometry takes its x
from `hullPt` — rake included, nearly two metres forward — but the walk was
clamped on the raw station, so at the bow you stood behind an invisible
wall short of planking you could see and the bow flanks looked wider than
you could walk. `deckHalfAt(lx)` inverts the rake now off a table built on
first use (`buildDeckEdge`, needing `rakeAt` and `hullPt` on `SN`), and the
deck's floor and end clamps run in the planking's frame. **AND THE LADDER
WELL HAS A LIP.** Its floor is the ladder, a ramp to the hold, so a step
across its side from the deck put the ladder two metres under your feet —
"falling off" on a deck with an unbroken bulwark. It is solid on three
sides from deck height and open only at its head, and anyone already on
the ladder is below deck height and walks through all of it.

**A TWO-HANDED BLOW AIMS BOTH HANDS.** `aimBar` corrected one chain — the
nearer claw — which on the red alien's lunge left the aimed arm 5 degrees
off the line to your chest and the other 43, one arm at you and one at the
sea. `A.twoHanded` runs the same shoulder turn on both. His tells are a
fifth longer, every contact pose has the arm straight with the shoulder
rolled forward, and `barLen` / the reaches grew to match; the three
reptilians are 1.72 / 2.58 / 2.14 m tall now.

**AND THE BENEFIT OF THE DOUBT WENT TO WHICHEVER LIMB HAPPENED TO BE NEAR
YOU.** `blowLands` falls back to "he is facing you, you are in reach, his
hand is out in front" — and `best` was the minimum over EVERY chain the
creature owns, so a right-hand punch could be scored on the LEFT hand simply
because it was hanging within a metre. What the player sees is a blow landing
while the fist that threw it is nowhere near them: the owner's "there is a
right swing that hits you when it's not even close". A swing already declares
which chains it strikes with (`A.limbs`, the same indices the aim uses) and
the fallback asks those and nothing else. `LAND_SLOP` is a kind's own number
too — a metre was set for a man with a crowbar whose bar finishes inside a
quarter of a metre, and on a creature measured landing 0.30-0.45 m from the
chest it is most of an arm's worth of charity.

**THE HEALTH BAR.** Three hairline segments in the bottom left in the HUD's
own language — no frame, no number — dim red while you are whole (0.42) and
brighter the more of you is gone, with a flash on the hit. It is the only
colour on the screen, which is what makes it read. Driven from `updateHurt`,
so it runs under the harness too.

**YOU MEND, AND THE RED STAYS WHILE YOU ARE HURT.** `MAX_HP` is 3 and a hit
used to be forever, so the third exchange of the night was a one-hit death.
`REGEN_DELAY` (12 s) without being hurt and a point comes back, then one
every `REGEN_EVERY` (8 s) — `sinceHurt` / `regenAcc` in `updateHurt()`, reset
by every `damagePlayer()`. And `#hurt` no longer fades to nothing: under the
hit's spike it settles to a faint breathing rim, 0.14 + 0.24 per point down,
so you always know you are hurt without a bar. `updateHurt()` therefore runs
every frame now; it used to return early when the flash was spent.

**A CUTSCENE HANDS YOU BACK A FIGHT, SO IT HANDS YOU BACK A FULL BAR.** You
cannot block, sprint or breathe through a take, and the run TO the trigger is
often what emptied it — so the opening exchange was decided before you had
your hands. `catchBreath()` on the end of every one.

**A LOOSE FIST READS AS AN OPEN HAND.** At 0.62 rad at the knuckle the
fingers curled without ever closing and the bar sat in a cupped palm. And
`stamp_grip` puts ONE finger pose on a whole clip, which is right for a man
already holding something and wrong for the one clip that is about picking it
up: he reached with the fist already made. The pickup keys its fingers per
frame — open on the way out, shut on the frame the game moves the bar into
his hand.

**A SOLVER ONLY BUYS WHAT YOU CHARGE IT FOR.** The reach for the crowbar was
a coordinate descent whose only cost was distance to the bar, and the
cheapest way to put a hand on a low table is to hinge at the waist — so it
drove `lean` to its limit, 69 degrees, and he went down over the table like
a man being sick, chest and forearm inside the wood. A person bends their
KNEES for something at thigh height. The knees were in the parameters all
along; they were simply never worth using. A quadratic cost past a
comfortable lean and the pose comes back at 29 degrees with his head up.

**AND THE BAR YOU SPEND IS AT THE BOTTOM, ON ITS OWN CENTRE.** Two things.
It was four pixels of ten-per-cent white at a quarter opacity — a scratch,
for the meter the block, the sprint and the step all come out of; it is
eight pixels with a visible track and a hairline, and never below half. And
the PROMPT has left the strip: a flex row centred as a whole is re-centred
by whatever is widest in it, so every label that came up shoved the bar
sideways, which is the one element that has to be in the same place every
time. It sits above the strip on its own centre — and it can be
`position: fixed` out there and could not in there, because an ancestor with
a `transform` contains a fixed child, the same trap `#promptmid` already
carries a comment about.

**"STUCK IN THE GROUND" WAS A FLOOR NOBODY COULD STAND UNDER.** The storey
repair puts back a level a cell's neighbours agree on, with the roof the
NEIGHBOURS see — so under every table, the bar and the rack's shelves it
wrote flags with a roof twelve metres up while the table's underside is
eighty centimetres over them. The walk then offered those cells, the camera
duck read the drawn roof and put the eye at knee height. `pruneTavStoreys`
asks every storey what is drawn over it (`keepDrawnFloor`, five points, up
to 1.30 m) and drops it: 2,894 gone, and every one of them was a place you
could walk into and not stand up in.

**THE BAR FIGHT MOVED TO THE BAR, AND THE POCKET BEHIND ONE IS A DEAD END.**
"Make the sea-keep script event be by the bar with the meat — they are in the
wrong spot." They were: the two stood in the middle of the floor on the rug.
There is exactly one bar in this hall and it was never typed in, it was PROBED
— a downward raycast on a half-metre grid over the whole floor, asking what
surfaces stand between 0.7 and 1.45 m. One answer is seven metres long: a top
at 0.99 running x -1.5..-0.75 by z -6..+1.5 against the east wall, with the
kegs behind it and, let into the wall at z = -2, the shelf of cuts that is the
"meat". Wong stands in the barman's pocket, the drunk at the rail, and the meat
is the backdrop to the whole beat.

- **AND THE POCKET IS 0.65 m BY 3, SHUT ON EVERY SIDE.** Measured with the
  walk's own standability test: the counter one way, the kegs at one end, its
  own return at the other. A creature put there could never reach the fight —
  which would have been the owner's "they keep getting stuck" made worse, not
  better. He does not walk out of it: he VAULTS, which is what a barman does
  and what his own file already had a clip for. It is a scripted beat and owns
  his position and his mixer for its length (the knockdown's arrangement), so
  nothing else can argue with it.
- **AND IT WAITS FOR YOU.** The bar is seventeen metres from the door, so on
  the old clock the drink went across, the glass went down and the fight was
  under way before the player had taken ten steps. Nothing starts until you
  are within `TAV_SCENE_NEAR` of the drunk.

**AND A LEDGE WITH A BREAK IN IT IS A PLANK.** "Put a barrel to get to the
first concrete tunnel, then a piece of wood plank to walk to the other side —
make the plank have physics and you have to lift it and lay it down." Where
the break is was measured rather than invented: out of the gallery at 5.3 m a
stone ledge runs east along the south wall, 4.53 where you drop onto it easing
to 4.14 at x = -4.5 — and then NOTHING from -4.25 to -2.25, with the flags four
metres below, and 4.36 again at -2.0 running on to the east wall. Two and a
quarter metres of air.

- **THE PLANK IS A REAL BODY** (`makeProp`), so it falls, you pick it up with
  E, you carry it up the crates and you can throw it off and go back down for
  it. LAYING it is its own verb at the break, under the crosshair, because a
  2.7 m board dropped by hand onto a 0.4 m ledge is a board in the hall.
- **AND IT IS A FLOOR THE KEEP'S OWN WAY.** `S.extra()` is the hook the moored
  boat and the hoist's car already use; the plank joins it and every question
  the walk asks answers with it, with no second code path.
- **AND A HEIGHT IN THIS ROOM IS OVER THE FLAGS, NOT OVER `TAV_Y`.** Written
  as `TAV_Y + top` the board's floor sat three metres under the hall and the
  walk never saw it, while the drawn plank was somewhere else again. Every
  height in here is `TAV_Y + TAV_FLOOR + …`. Measured after: the walk along
  the ledge stops dead at x = -4.44 without it and reaches -1.44 with it.
- **AND A RUNG IS ONLY A RUNG IF SOMETHING IS ABOVE IT.** The barrel's spot is
  searched for, not typed: the nearest place to the stack's foot that is the
  FLAGS, has a body's room round it, nothing drawn overhead — and something
  0.95-1.60 m up within a stride, or it is a barrel standing in the open
  rather than the first step of a climb.

**AND EVERY CLOSE SWING IN THE TAVERN IS `real` NOW.** Their clips are about a
second and the startups they were mapped onto are longer, so the whole wind-up
played at a fraction of real speed — SCP-096's "slow-mo" on a third creature,
and most of what "the animations look weird" was.

**AND THE BLOW HAS TO ARRIVE AT YOU, WHICH IS A DISTANCE YOU MEASURE.** Caught
on the frame the game deals the damage, over a fight played hands-off at the
bar, the striking chain's nearest joint against the player's chest:

| | before | after |
|---|---|---|
| wPunch | 1.34 m | 0.87 |
| wJab | 0.72 | 0.47 |
| dButt | 0.76 | 0.29 |
| dSwipe | 0.92 | 1.10 |

`lungeStop` was 1.10 against a 0.45 m body — 0.65 m of daylight outside his own
shoulders, with `landSlop` giving him the benefit of the doubt anyway, so the
game said he hit you and the picture said he did not. 0.84 and 0.55, `aimK`
1.40 to 2.90 (these are real Mixamo arcs, not poses solved against a target, so
they pass wider than an authored swing — the samurai needed 2.60 for the same
reason), and a per-swing `stop` on the straight punch, which was the worst of
them. The drunk's sweep is still wide and is the one left to fix. Measured
after: 46 damage a minute against the Dealer's 40, and 11 % of frames still.
Health came down with it — Wong 28 to 15, the drunk 34 to 18 — so the bar
fight is over in twenty seconds and whoever wins can be finished.

**AND A ROUTE OVER A GRID OF POINTS IS NOT A ROUTE A BODY CAN WALK.** The
tavern's routing grid asked `keepWallNear` at 0.34 m while a fighter's own
clamp uses 0.675, so the route threaded gaps the body is too wide for.
Measured hands-off from the spawn: the drunk won the bar fight, set off after
the player, and ground to a halt **7.1 m short of him** on a cell the route
called clear and his own body was inside — and a path that exists and cannot
be walked is worse than none, because the progress test only re-issues it.
Asked at the body's width (`TAV_G.body`) the arena is 1,279 cells of 1,486
and every one of them can be stood in. Measured after: the survivor crosses
the whole hall and closes to **0.60 m** at the spawn, and lands.

**AND NOBODY FIGHTS FROM A POCKET.** Flooded from Wong's own spot behind the
counter, 17 of the hall's walkable cells were reachable: the barman's pocket
is 0.65 m by 3 and shut on every side, so whoever stands in it can route
nowhere and the fight simply stops. The Dealer's `mainRegion` on a bigger
room — the largest connected piece of floor is the arena, and anything off it
is walked back on at a stride a frame. It costs nothing anywhere else,
because on the arena it never runs.

**THE PLANK IS A FLOOR WHEREVER IT LIES, AND A RAMP WHERE YOU LEAN IT.** It
used to be a floor only once it had been laid across the break — so the board
you carried about was a thing you could not stand on, which is the one thing
a plank is for. Its top surface is sampled along its length into a chain of
little boxes the walk reads like any other floor: flat where it lies flat,
and a STAIR where it is propped, which is what makes a ramp walkable without
the walk having to learn about slopes. Measured on the hex-crate stack: it
props from the flags at 7.42 to a lip at 8.70 and climbs in 11 cm steps, 7.65
→ 8.80, walkable end to end. The prompt cannot live at a fixed spot — the
ledge is wherever you are looking — so its proxy is MOVED to whatever lip is
in front of you each frame, between a big step and a body's height and near
enough for the plank to span.

Three things it took, and the first is general:

- **A BODY MAY NOT STAND ON ITSELF.** The plank publishes its own top as a
  floor, and the floor lookup a body does for ITSELF then finds it, rests on
  it, and climbs a tenth of a metre a frame for ever: measured, it went up
  eight metres before the first frame was drawn. `_selfProp` is set round the
  floor queries in `PhysProp.step` and the plank's own boxes are withheld
  from it.
- **PINNED, NOT DEAD.** A body laid down as a floor is masonry while it lies
  there and a body again the moment you pick it up — `dead` cannot be picked
  up, and the one thing a thing you put down has to let you do is take it
  back.
- **AND A ROOM OF DRAWN STONE IS NOT A BOX.** `confine` is four planes and a
  lid, which is the bunker; a tavern is arches, a counter, a rack and a
  stair. A body may carry its own `wall` — the same drawn-face push the walk
  is held by. Measured: hurled at 26 m/s down the hall the plank stops at
  x = -19.77 against a wall at -20.4 and rests 0.09 m over the flags, where
  it used to go through both.
- **AND THE ROUTING GRID IS NOT THE PLANK'S FLOOR.** The floor cache is
  cheap and is redone whenever the plank moves; `TAV_G` is 2,242 cells of
  `keepStandAt` and `keepWallNear` and may only be rebuilt when the plank
  comes to REST somewhere that matters.

**LIQUOR ON THE BAR AND ON THE TABLES.** Glass has broken in this game since
the beach floats went in, so a bottle is almost nothing: a lathe, a label,
and the same `makeProp` that gives every prop its pick-up and its throw. What
is its own is the SHELF — a body knows one ground and a bar top is not it —
so each carries a `floorAt` that answers for its own perch and stops
answering the moment it is knocked off it, which is exactly when it should
fall. Break the table under one and it lands on the flags and goes there.
Twenty of them, every spot asked of the DRAWN floor rather than typed.

**A BAR FIGHT DOES NOT STAY AT THE BAR.** A pair of fighters hold their own
distance and nothing ever moves the PAIR, so the two of them circled each
other on the spot they started on for the whole fight. The pair has a
wandering anchor now — a cell of the arena picked every five to ten seconds,
at least five metres from the last — and while they are each other's problem
they both lean toward it. Measured: the fight ranges over 9 m of x and 6.6 m
of z instead of 2. **AND NEVER THROUGH A SWING**: the first roam moved both
of them on every frame including the strike, and a blow measured against a
body that is being slid sideways lands on nothing — forty seconds of
fighting and not one point of damage between them.

**AND A JITTER ON BOTH IS NOT THE SAME AS A DIFFERENT WINNER.** Rolling each
one's health and aggression independently left Wong winning anyway, because
his move set out-damages the drunk's whatever the health. The roll that
matters is WHICH OF THEM has the night: one is favoured heavily (+25 %
health, +40 % aggression, +30 % guard and a 45 % chance of a two-point
blow) and the other is not, with a jitter over the top so no two fights run
the same length.

**AND A MAN HOLDING HIS DISTANCE MUST NOT STRIDE STRAIGHT AHEAD — the oldest
animation bug in this file, found in the drunk.** His `strafeL`/`strafeR`
were both the WALK, so the half of a fight he spends circling was a man
walking forwards while travelling sideways. The Male Drunk Pack ships no
sideways stride at all, so what he circles on is the nearest true thing it
does have: a walk on a CURVE one way and a backward one on a curve the
other, which on a man this far gone reads better than a side-step would
anyway. Both rates come off the clips' own measured travel, as everything
else here does.

**AND PUTTING THE PLANK DOWN IN FRONT OF A LEDGE IS PROPPING IT.** The verb
under the crosshair stays, but nobody should have to find a prompt to do the
obvious thing with a plank and a step. The reach grew to 3.3 m and the rise
to 2.35, which is the most the stepped floor boxes can carry at the plank's
own length. Measured on the stall roof: it props from 11.00 to the vaulted
passage's lip at 12.82 — a 1.82 m rise over a 2.04 m run — and you walk up
it and in.

**AND A SHELF ON THE STOREROOM WALL.** Measured, the roof of the stall reads
3.56 over the flags and the passage's floor 5.30 — a 1.74 m step, where a
jump lifts the feet 0.62 and the walk catches a floor 0.72 over them, so
1.34 is the most anybody can get up without the plank. A bracketed board
halfway up that face is 0.87 either side of it, which is a jump twice; and a
shelf by the mouth of a store is what would be there anyway, which is the
whole of making it look like the room rather than like a step. Both floors
it stands between are asked of the DRAWN geometry, so it cannot be built
where there is no step. Measured: roof 11.08 → shelf 11.99 → passage 12.82,
each one inside a jump.

**AND THE PLANK IS A HALF-LIFE PUZZLE, NOT A PROMPT.** "Lay the plank across"
at the break and "prop the plank as a ramp" at whatever lip you were looking at
were both built and both deleted: what the owner asked for is to put it there
himself. So there are no verbs and no snapping, and what took their place is
the one thing the body had never had — **a LENGTH**.

Every other prop in this game is a point and a radius, which is right for a
bottle and is exactly why a three-metre board lay half inside the masonry in
every screenshot. It is sampled along its axis instead, and all three questions
are the same question asked eleven times:

- **what holds it up** — `floorAt` is asked at the middle and answers for the
  whole board: the support under each sample less that sample's own height
  above the middle, and the highest of those. Across the gap that is the two
  carpets; against a step it is the step.
- **which way it lies** — the end with nothing under it FALLS, an accelerating
  turn about the end that is bearing. Nothing is told what a ramp is: drop it
  against a step and it becomes one, drop it across the gap and it lies flat.
- **what stops it** — the drawn stone at every sample. **THE BAND IS OVER THE
  BOARD, NOT ROUND IT**: read at the plank's own middle it takes in the last few
  centimetres of whatever the plank is RESTING on, and the two carpets it is
  meant to bridge are cloth hanging as vertical as a wall, so the board was
  shoved off the very thing it had just landed on and fell into the gap. And it
  is the **deepest sample, asked again — never the sum**: a plank lying across
  two posts is pushed one way at one end and the other way at the other, and
  the resultant of those is nothing at all (the Dealer's chair, in timber).
- **ELEVEN SAMPLES, NOT FIVE.** At five they are 0.8 m apart and a pier between
  two of them is a pier the board lies straight through. Measured over 104 drops
  round the hall, with five samples and a summed push 26 came to rest with drawn
  stone inside the timber; with eleven and the deepest-first push, **6**, and
  every one of those is a board wedged between two posts.

Held, it points where you look and rides level, so you aim at the gap and the
board is already across it. Measured end to end on the real path — stand at the
west lip, look across, carry, let go — it lands at 4.38 spanning the break and
the walk east over it runs from x -5.4 to +0.7 without a fall. It costs 0.01 ms
a frame.

**AND A BODY IN A ROOM YOU HAVE LEFT DOES NOTHING.** Nothing gates `physProps`
by distance, so the moment you sail home every bottle on the tavern's bar and
the plank on its ledge lost the floor that was answering for them and fell six
kilometres to the beach's own zero. `opts.room` is a body's own "am I in the
room", checked first in `step`.

**AND THE SHELF MOVED TO THE END OF THE WALL YOU ACTUALLY WALK TO.** It stood at
x = -11.0, a stride from the crate that already climbs the same 1.74 m step from
the stall roof to the vaulted passage — two ways up in the same place and none
at the end the owner was standing at, which is why he was propping the plank
there. At x = -9.4 it splits that face too: 3.56 → 4.47 → 5.30, each one inside
a 1.34 m jump, measured by jumping it.

**WHERE A BOARD COMES TO REST IS A LINE OVER ITS SUPPORTS, AND THAT IS AN LP.**
The first physics plank asked its two ENDS what they were standing on and turned
about whichever was bearing. That is right for a board lying across a gap and
wrong for every other way one can land — a lump under its middle with both ends
free, a step under a third of it, half of it on a crate — and what it drew was a
board hanging level in mid-air with one end in the stone, which is what the
owner photographed.

Write each sample's support as a point (u, h) in the plank's own frame. The
board is the line y = c + m·u, it may not pass through any support, so
c + m·u_i >= h_i for every one of them, and gravity picks the lowest middle:
minimise c. Two variables, c(m) convex and piecewise-linear, so the minimum is
at a breakpoint — a line touching two supports — or at the steepest slope a
plank may lie at (0.97; past that it slides rather than standing on end).
Fifty-five pairs over eleven samples is nothing, and it is exact: the board
rests on the UPPER CONVEX HULL of what is under it. `floorAt` is the same line
EVALUATED at the slope it is lying at now rather than solved, so the centre
follows the turn instead of snapping. Nothing is told what a ramp is: measured
over 104 drops round the hall, 15 come to rest as a slope, and the one over the
bar's edge runs 0.09 → 1.45 and walks end to end.

**AND THE SHELF IS GONE.** It was built to split the 1.74 m step from the stall
roof to the vaulted passage into two jumps, then moved along that wall, and the
owner's word the second time was to take it out. The file's own crate on the
roof climbs the same step, and the plank climbs it from anywhere, which is the
point of carrying a plank.

**THE CLIMB STOPPED ON ONE CRATE, AND THE PLANK WOULD NOT LIE AS A RAMP.**
Three reports, and the first two are one arithmetic each.

- **A RUNG AT THE LIMIT OF A JUMP IS A RUNG THAT DOES NOT WORK.** A jump lifts
  the feet 0.62 and the walk catches a floor `TAV_AIR` (0.72) under them, so
  1.34 m is the tallest step there is — and the barrel rack's top is 3.53
  against a crate whose top was 2.21. **That is 1.35.** One centimetre, and
  the route to the gallery ended on that crate, which is where the owner was
  stuck. Nor is 1.34 any better: the window in which a ledge is both catchable
  and not a wall is then the last centimetre of the arc and there is no time
  inside it to travel. The crate is the rung, so the crate is what changes —
  a taller box, top 2.49, which splits 1.44 → 3.53 into two jumps of 1.05 and
  1.04 with a third of a metre of arc to spare on each. Measured after: every
  rung of the climb reached, the rack from the crate on 8 of 9 approaches.
- **AND THE PUSH-OUT AND THE STEP-UP MUST USE THE SAME TOLERANCE — the beach's
  own rule (`ROCK_STEP`), which the keep's walk never got.** `up` is a stride
  on the ground and a JUMP in the air, and `keepWallPush` always read the
  standing step: airborne, anything more than a stride over your feet was
  still a wall pushing you off it. Measured, that capped what anyone could
  climb onto at 1.08 m against the 1.34 the jump reaches. It takes `up` now,
  and the island gets it too — where it also means a bank you are wading out
  of stops shoving you back into the sea.
- **AND THE CROWN WAS WRITTEN INTO THE WRONG FUNCTION.** "A lip is not a wall,
  which is a question about the face's own crown" was added to `dojoWallNear`
  and never to `keepWallNear`, so every reader here got `undefined` — and
  `undefined < anything` is false, which made every kerb, step and stall lip
  in the tavern a full wall to the plank. **The one rule that lets a board lie
  ACROSS a step had never once run**, and with it off the ramp cannot form at
  all (measured: pitch 0, the board flat on the floor, from every stand-off).
  And a hand's breadth of slack — the number this file used to claim — is
  0.08 m of stone through the top edge of the timber: a lip is something the
  board lies ON, so the crown may stand no higher than the board's own middle.
- **A STATION IS A BOX, AND A BODY COMES OUT OF A BOX THE SHORT WAY.** The
  cross-section rule answered a face DEAD AHEAD of a station — which is what
  the riser of a step is to the station leaning on it — with the FULL
  half-width sideways, and five iterations of that walked the ramp a metre and
  a quarter off the ledge in a single frame. That is the board "flying away"
  the moment it is put down. Each station is 0.32 m of board by 0.46 across,
  and it is ejected along whichever overlap is smaller. **And the plan axis has
  to be a UNIT vector**: `a` is the axis in SPACE, so its horizontal part is
  only cos(pitch) long, and every distance measured against it came out a
  fifth short on a ramp — the along-tolerance GREW exactly as the board
  steepened, which is precisely when it must not.
- **AND WHICH WAY OUT IS A MEASUREMENT, NOT A DERIVATION.** Three readings of
  the same code, over eighty drops round the hall and sixteen carry-and-drops
  at the step: skipping the shallow-along case ships ramps and 8 of 80 boards
  with their centreline in stone; the old across-only push ships 3 of 80 and
  only 3 ramps in 16, sliding half a metre sideways in 6 of them; pushing
  ALONG when along is shallower ships **4 of 80 (the same as before this
  round), 6 ramps in 16 and not one board that slides**. The obvious variant
  was the wrong one and only the sweep said so.

**AND THE TAVERN IS THE THIRD ROOM TO NEED `clampPlayerToRoom`.** The bunker's
lesson, then the dojo's, now this: `updateTavern` reverts a step that leaves the
walk, and a creature's knockback is applied from `updateMutant`, which runs
AFTER it. Measured over three minutes of being hit by the orc, the player was
walked **thirteen metres out of the hall** — and then the fight simply stopped,
because a tavern creature is clamped to the arena and cannot follow, so the two
of them stood six metres apart doing nothing for the rest of the sample. A
measurement that ends with the fighters becalmed is measuring the room, not the
fight.

**THE ORC AT THE DRUNK'S SHOULDER, AND THE GREAT SWORD PACK ON HIM.** Oscar
Creativo's orc (CC-BY, `assets/orc.glb`) stands behind the drunk through the
whole of the drink, and the moment the glass goes through the floor he is in
it: two against one, they put the barman down, and then they both turn round.

- **HE IS SHIPPED EXACT, AND THAT IS NOT LAZINESS — IT IS THE ONLY WAY HE
  SURVIVES.** 305,522 triangles over 29 meshes at 17.2 MB. The decimation this
  repo uses for a rigged character is a Blender round trip, and this rip will
  not take one: **its inverse-bind matrices are IDENTITY and its rest pose is
  carried entirely by the NODE TRANSFORMS**, so Blender's importer rebuilds a
  different skeleton and writes that back. Measured on the round-tripped file,
  the right upper arm came out with a 175 cm offset from its own clavicle, the
  bind collapsed onto the origin (every bone at (0, 0.01, 0) — Wong's, for
  comparison, has its head at 1.59 and its hand at (0.36, 1.2, -0.56)), and
  every clip retargeted onto that exploded: arms out sideways, the sword two
  metres in front of his chest. `bone_heuristic='BLENDER'` does not save it.
  **If a rig's bind measures as nothing, stop packing and look at the file.**
- **AND HALF THE FILE WAS A TURNTABLE.** 32.3 MB, of which the shipped `Motion`
  clip was **14.9** against 11.7 of geometry and 5.4 of texture. He needs none
  of it — his bind is sane, and every clip he fights with is retargeted — so it
  goes, and with the metallic maps (METALNESS IS A TRAP, the sixth time) 450 MB
  of source becomes 17.2.
- **AND A CHANNEL THAT DRIVES SOMETHING THE PACKER HAS DROPPED IS A BROKEN
  CHANNEL.** The morph targets go with the attribute rebuild and the tracks
  that drove their weights stayed, so Blender's importer walked into
  `obj.data.shape_keys.id_type` on a mesh with no shape keys and died before a
  triangle arrived. `gltfpack.py` drops those channels now, and `--no-clips`
  drops the lot.

**AND THE MAN THEY ARE BOTH ON KEEPS HIS OWN NUMBERS.** The nightly roll is
between the PAIR — which of them carries the fight — and Wong was getting the
loser's 0.70 every time simply because he could never be the favourite:
measured, he went down **a second and a half** after the glass broke and the
beat went past before you could read it. Two against one is what decides it
now. Measured: the fight opens at 5.3 s, Wong is down **14.9 s** later, and
both survivors lose their foe on that same frame.

**AND A BIG MAN WITH A LONG BLADE FIGHTS FURTHER OUT.** At the tavern's own
`body` (0.45, a man) and `lungeStop` 1.45 he held 1.16 m and **107 of 122
contacts landed off screen** — a two-metre orc standing on your toes puts every
blow under the picture, which is the knight's own lesson wearing armour. At
0.72 and 2.10 it is 69 of 129 on screen. Measured over three minutes against a
player who stands still: **43 swings and 43.3 damage a minute**, all six of his
swings used, the sword hand finishing a median 0.76 m from the chest. The
Dealer is 48 and 40.

**THE ORC SPUN AFTER HIS SWINGS, AND IT WAS THE AIM'S BODY YAW.** `aimBar`
turns the MODEL into a blow by the bearing of the striking end — right for a
crowbar, and measured on a two-metre sword: the moment the blade sweeps
THROUGH you the angle from his origin to the tip flips sign, so the model went
from -103 to +104 degrees between one frame and the next (153 and 168 degrees
of yaw in single frames, on every cut), and then unwound at the fade rate. At
`aimK` 2.60 the yaw had 104 degrees of authority to do it with. Three things:

- **A BODY TURNED INTO A BLOW STAYS TURNED.** The yaw tracks you only until
  the commit (four fifths of the wind, where `turn()` also stops), is HELD
  through the strike and the recovery, and when the swing is over — or the
  next one begins — it is ADDED to the heading and the model zeroed in the
  same frame, which nobody can see; `turn()` then brings him round at
  `turnMax`, which is a turn and not a snap.
- **AND THE TRACKING IS A TURN TOO.** The cock draws the blade across his
  body, so the tip's bearing crosses yours partway through the wind-up and the
  correction flips sign: -14 to +24 degrees between two frames. It may change
  no faster than `turnMax` a second now.
- **`yawK` IS ITS OWN NUMBER.** The shoulder may need 2.60 to close a metre
  on a real Mixamo arc; the body does not need to turn 104 degrees to help
  it. 0.75 on the orc (28 degrees), and his `turnMax` is 3.4 — the tavern's
  5.2 rad/s on two hundred kilos read as a man on a swivel.

Measured hands-off over fifty seconds: mean yaw per frame 8.8 degrees became
1.55, frames turning more than 20 degrees 108 became 21 (all of them the
spin's own root turn or the wind-up's crossing), swings and damage unchanged.

**THE TAVERN DREW THE OCEAN, AND ITS CHAIRS WERE A HUNDRED AND FIFTY DRAW
CALLS.** Profiled by hiding each scene child in turn, standing in the hall:
466 draw calls and 530k triangles, of which 115,200 were the OCEAN twelve
kilometres away (bigger than `SKYLINE_R`, in no far-prop list, so nothing
ever culled it), 325k the orc (shipped exact, and staying so), and 150 the
chairs — ten boxes each over fifteen chairs, for furniture, in a hall whose
own stone is a hundred and forty. `cullWorldInHall` runs for the tavern and
the keep as well and every frame from `animate`, so the restore on the way
out cannot be missed; a chair is ONE merged mesh until it breaks, with its
parts kept as data so the break builds each piece where it stood. 466 → 322
calls, 530k → 356k triangles.

**AND A TAVERN CREATURE NEVER LEAVES THE ARENA; A STEP OFF IT IS REFUSED.**
"They teleport back after running past the curtains and get stuck" was the
walk-back: a body off the main region was slid toward it at five centimetres
a frame, which is three metres a second of a creature moving without its
feet, and where the chase kept pushing it off — a 0.58 m bench it can step
onto that the grid excludes, the player standing somewhere it may not go —
the two argued for ever. The last place it stood ON the arena is remembered
and a frame that leaves it is put back there, a frame's step; the slide
stays only for a body with no such place yet. And `tavRoute` searches the
ARENA, not every free cell, so a pocket off it is never a destination.

**AND THE SHELF IS BACK, ON THE ONE STEP NOTHING CAN CLIMB.** A bracketed
board hung between the stall's roof and the vaulted passage once and was taken
out on the owner's word, because the file's own crate climbs that step. This
is a different wall: the back of the gallery, where the floor reads 5.30 over
the flags and the landing in front of the bore 7.42. A jump lifts the feet
0.62 and the walk catches a floor `TAV_AIR` (0.72) over them, so 1.34 is the
tallest step in that building and this one is **2.12** — the plank was the
only way in. Halfway up it splits into two jumps of 1.06, which is the rung
the crates already prove.

- **NOTHING ABOUT IT IS TYPED.** The line is walked until the floor stops
  answering, the landing is asked how far it runs each way, and the face it
  hangs on is a ray. And it is walked OUT OF THE BORE, not down the hall:
  started from the gallery the first step the line meets is the one the last
  crate already climbs, and the first build hung the shelf on that one
  (measured, at (-11.50, 4.44)) — which is the wall the owner had already had
  it taken off.
- **AND SOLID IS A THICKNESS.** `KEEP_WALL_MIN` is 0.12, under which a face is
  a sliver the wall index drops, so a 55 mm board is a floor on top and open
  air from the side and you stand inside your own shelf. The apron under its
  front edge is what a shelf has anyway and is 0.13 deep, so the front stops a
  body the way a crate does — and the two rules then agree, which is what
  makes a rung work: standing, the wall band starts a step over your feet and
  the apron is in it; at the apex of a jump it starts `TAV_AIR` over them and
  the board's crown is under it, so the walk catches the floor instead of
  pushing you off the wall.
- **AND `tavCellTop` IS A RECTANGLE NOW.** A disc round a board 1.15 by 0.52
  either loses its ends or hands out floor a third of a metre in front of it,
  which is a step onto nothing.

Measured with the game's own movement, cast asleep: walk into the wall, jump,
and the feet go 5.30 → 6.36; jump again and they go 6.36 → 7.42 and walk on
into the bore. **And `inCombat()` TAKES THE JUMP AWAY** — Space is the dodge
step while anything woken is within ten metres, so the first three runs of
that test measured a player who could not jump at all, with the drunk and the
orc 6.4 m away at the bar.

**THE TAVERN CAN ALWAYS LET GO OF YOU.** "I got stuck in these spots" was the
stall, and every line of the walk above it is a REFUSAL — the move is turned,
or reverted, or pushed out of — which is the Dealer's own lesson that
reverting the frame IS the stuck. Measured over the whole hall: 4,351
standable spots, 16 of them with drawn stone across all eight directions and
797 with stone a full body-radius inside the body. `tavEscape` runs LAST in
`updateTavern` and only when the body really is inside something (a wall
within 0.20 of the centre) or has nothing under it: it walks out to the
nearest spot with a floor within reach and room for a body, at 0.14 m a frame
so it reads as being shouldered aside. Measured: dropped into three different
barrels, the room puts you out and you walk away; standing normally at 280
spots round the hall the mean drift is 0.067 m.

**AND THE DRUNK DID NOT BLEND IN BECAUSE HE HAD BEEN DARKENED FOR A SHIRT HE
IS NOT WEARING.** He carried the biggest multiply-down of the three
(`tint: 0x8e8478`, 0.56, at `emis` 0.09) on the strength of a note about a
pale shirt and a light waistcoat, and there is no shirt on the model at all:
measured off his own maps the torso is (133, 102, 81), the head (126, 96, 79)
and the legs (116, 89, 72) — the same warm mid-tone the orc ships. What he
rendered as was a black cut-out in a room of pale flagstones. Neither he nor
Wong has a tint now (a flat multiply is a desaturator whatever it was meant to
be, and the orc, who has never had one, is the one of the three that has always
read), and the one number left — the emissive lift, which is all a lit figure
in a BAKED, UNLIT room has to carry it — is swept against the room rather than
chosen: 0.24 puts the drunk's skin at the flags' own level and 0.22 puts
Wong's shirt and waistcoat at white linen and grey wool.

**THERE IS NO SHELF IN THE TAVERN, AND THERE IS NOT GOING TO BE ONE.** Four
times a bracketed board was put on a tavern wall to split a step into two
jumps — on the stall's wall, then along it, then on the back of the gallery —
and four times the owner's word was to take it out, the last with "never put
it there again, you keep getting it wrong". `buildTavShelf`, `TAV_SHELF` and
`tavShelfMesh` are DELETED rather than commented out, because a function left
in the file with a commented call is an invitation. The steps it was for are
climbed by things the room already has: the file's own crate on the stall
roof, and the PLANK for the 2.12 m step at the back of the gallery, which is
a physics puzzle and the better answer anyway. If a step in there ever needs
splitting, move something that is already in the room.

**AND THE MODEL IS BUILT LIKE A THING THAT HAS BEEN USED.** The old one was a
tube, six torus rings and a cone, and in the hand it was a white stick with an
orange tip. Everything on it now is something a real glass syringe has: the
glass is ONE lathe up the outside, over the luer cone and back down the bore,
so the rim and the shoulder are real thickness and the silhouette reads as
glass; there is a knurled luer LOCK collar, a coloured needle hub, a lancet
bevel cut by a PLANE with the lumen showing in it, a two-rib rubber piston and
a dished thumb rest; and it has been used — dried haemolymph in the crease
behind the hub, a stain on the piston, the print worn off the barrel where a
thumb rides it. Four things it cost:

- **THE SCALE IS PRINTED, NOT MODELLED**, on a sleeve a quarter of a
  millimetre proud of the glass with its own alpha. **AND A TICK IS SHORT**:
  the first build drew each one 148 px of 768 across, which is nineteen per
  cent of the circumference — a 69-DEGREE ARC — and twenty-one of those in
  three columns rendered as a comb of white bands spiralling up the barrel. A
  real graduation is a few degrees of arc, and two columns round it is enough
  to read from any angle a hand holds it at.
- **AND THE VIEW-MODEL SCENE CARRIES ITS OWN THREE UNITS OF LIGHT.** Medical
  white (0xe9ecef) blows out to a flat bar in your fist, which is exactly how
  the old one read; every colour here is chosen against that and not against
  paper. METALNESS IS A TRAP for the ninth time — the needle is a bright rough
  dielectric, not steel at 0.92.
- **AND THE BLOOD COLUMN STARTS AT THE PISTON'S FRONT FACE, WHICH IS A PLUS.**
  Written `pz - pistonHalf` it measured from the piston's BACK, so an EMPTY
  syringe carried eleven millimetres of blood sitting just behind the shoulder
  — invisible while `visible` was hiding it, and switched straight back on by
  `holdable`'s builder, which forces every child of the clone visible to undo
  whatever the WORLD hid. In the hand it was a bright blue band round an empty
  barrel. Both halves are fixed: the arithmetic, and `bwKeepHidden`, which is
  the flag that loop honours.
- and the luer collar went from 0x5c636a to a neutral grey, because under this
  scene's blue ambient it was the most saturated thing on the prop and took
  the eye off the glass.

**AND THERE IS A BOTTLE OF WATER ON THE TAVERN'S BAR.** Everything else on
that counter is liquor and breaks; this is the one thing on it you can carry
away, and it is the only water in the game that is not bought, found behind a
hatch, or a slot you already had — which is what makes the stack worth having.
WHERE is measured: the counter's own top swept in both directions with
`keepDrawnFloor`, so it can only ever stand on something drawn. **And
"furthest from a liquor bottle" on its own picks a CORNER** — swept over the
whole top it came out at the back edge half a metre past the end of the
dressing, which is the one place on that counter nothing would ever be put.
The clearance is a score, not the only one: it stands on the customers' side,
inside the run the liquor occupies, and every corner of its own footprint has
to be over something drawn. **And it is lifted off its own colour**, because
the tavern is a BAKED scan that ships `KHR_materials_unlit` and has no lights
in it at all — the liquor on the same counter carries its own emissive for
exactly this reason. **And the call goes AFTER `buildTavBottles`**: it reads
where they are, and placed before them it found an empty list and returned.

**INDOORS IS SILENT.** `beachBedK`/`windBedK` return 0 in the tavern, the
catacombs, the undercroft, the bunker and the hall (`indoors()`); the old
2 % / 1.5 % / 8 % remainders were audible in a quiet room. Only the drain's
mouth, open to the sea, keeps a little.

**"LAGGING ACROSS THE ROOM" IN THE TAVERN WAS THREE THINGS, NONE OF THEM THE
FRAME RATE** (CPU stayed under 10 ms a frame through the fight). Knockback
was 6.6 m/s decaying at 7/s — a metre a hit, run through the hit's own
freeze at a twelfth of speed, so two men landing blows slid you 4-9 m
across the room in slow motion; it is 7.5 decaying at 20 now, about 0.4 m.
The camera shake was a fresh random offset every frame, up to 0.2 m, which
at sixty a second reads exactly as dropped frames; it is three sines now, a
third smaller. And a kill one man made on another froze the frame and shook
the lens as if it were yours (`u.lastHitMine`). The hurt freeze is 0.09 at
most. Measure displacement with `step` and SPLIT it: most of what looked
like being moved was the shake.

**THE TAVERN IS RELIT IN ITS OWN SHADER, BECAUSE NO LAMP CAN TOUCH IT.** The
hall is a baked, `KHR_materials_unlit` scan that was baked under a bright
day, so dimming it and lighting it warm is one onBeforeCompile on every
material in it (`tavRelight`, patched in the loader and again after the
build for the chairs, the door and the crates): the map is MULTIPLIED by a
light worked out per pixel in the hall's own frame (`tavLightU`) — a dim
cold fill (the moon bouncing in off the flags), the moon round each shaft
(strong close to its line, and a wide spill across the floor where it lands,
dimmed by the same cloud that dims the shafts), and warm torches with a steep
falloff so the dark comes back between them. The normal is the facet's own
(`dFdx`/`dFdy`), turned toward the camera. Two things it needed:
- **A LINEAR MULTIPLIER LOOKS GENTLER THAN ITS NUMBER.** The output is sRGB,
  so a fill of 0.3 read as barely dimmed; "dim" is 0.04-0.09 (`uAmb`).
- **WORK IN THE HALL'S FRAME, NOT THE WORLD'S.** At twelve kilometres a
  derivative of world position is a tenth noise; `vTavW` is relative to
  `uTavO`.
The TORCHES are found, not typed (`buildTavTorches`): standable floor from
the walk grid, rays at head height through the WALL INDEX (`tavWallRay` —
a three raycast against the merged hall is 52 ms a ray, the index is
microseconds), flat at three heights, on a STONE material only (the wall
index now records each face's material: `TextureMaterial_2` is the dressers'
timber and a torch hung on one), not on the door, not within 3.2 m of a moon
pool, dealt out 5.5 m apart. Each is a sconce and brand (merged), a flame and
a glow (two Points batches), a pooled PointLight for the lit cast, and a
flicker that drives the relight's `uTorch` too. The sky lights are ducked
indoors (`setSkyDuck(0.72)` in `tavEnter`, back in `tavLeave`) so the cast is
lit by the torches, not by a moon the room has a roof over.

**A TEARDROP SHADER MUST DISCARD PAST ITS TIP.** The tavern torch flame's
width goes negative above the tip, and `smoothstep` with both edges below
zero returns 1 for every x — which lit the whole top band of the point
sprite, a bright bar hanging over every flame. `if (w <= 0.002) discard;`.

**THE TAVERN'S SKYLIGHT IS ONLY THE WINDOW.** The interior-mapped stone
recess behind the glass shifted with parallax as you walked under it and
read as the old vault texture showing through, and the leading — cames a
centimetre wide, thirteen metres up at the retro scale — was under a pixel
and shimmered. The glass is drawn flat on the vault now (`mlatticeAA`: each
came held to a pixel by its own `fwidth`, and faded to its average where the
whole pattern is finer than the pixels), the quarries are bigger (2.4/1.6,
the shaft and the pool trace the same pattern), the curb is blended rather
than cut, the conform grid is 20 x 20 at 3 cm off the vault, and the
material carries a polygon offset so the vault can never win the depth test.
Measured by diffing six renders a fraction of a millimetre apart: 4,391
pixels changing became 1,351, and what is left is ordinary edge pixels.

**AND A PIECE MUST NOT STAND THROUGH HER SIDE, WHICH IS `halfAtY` AND NOT AN
EYEBALL.** Every piece's turned footprint is checked at three heights against
the lining at its own station. Two barrels in the bow came out 5 and 23 cm
through the planking; the whole set now clears by 0.07 m at worst, and that
worst is a CYLINDER measured by its axis-aligned box, which overestimates a
round barrel by 0.41r.

**AND A DECK PIECE SITS ON `DECK_Y`, WHICH IS FLAT.** They were put at
`DECK_Y + 0.055` — the height of the breasthook's planking up forward — and
measured by raycast at the two stations they actually stand on, her deck is
3.200 there. Both casks floated five and a half centimetres over her boards.
Her deck is flat by construction (sheer lifts the RAIL, not the deck), so
there is one number and it is `DECK_Y`.

**THE KEEP'S LAMPS ARE TORCHES.** The pier's glowing box on a stick is an
open iron cresset on a banded post with coals, charred billets, two ragged
teardrop flames on their own counts, embers lifting off with the wind and a
flickering pooled light (`keepFirePoints`, the tavern's flame at a basket's
size); the door's wall lanterns are bracket torches leaning out of the
stone. And the PLACEMENT asks two questions it never asked: is there WATER
beside it (an edge of the pier, not the terrace at deck height the old walk
wandered onto), and is anything drawn within reach of the post
(`keepWallNear` from the ankle to over the flame) — no rail, keg, bale or
fence through it.

**THE CRATES ARE WOOD, AND BREAK INTO WHAT THEY ARE MADE OF.** A board
texture that reads as timber (grain swelling round knots, a split, weathered
edges, a warm brown the moon still greys) and a crate built as a LIST of
parts — planks with gaps, a rail top and bottom on every face, a diagonal
brace, nail heads, lid planks on cleats, corner posts — every part a box
long along its own X (`crateParts`), merged while it stands (three draws).
The break is the blow's: the face you hit SNAPS into two torn halves driven
away from you, the sides fall outward a beat later top-first (`wait`), the
lid jumps, the posts topple across the blow, and thirty splinters and a few
nails come off the break; `sfxWoodSnap` + `sfxCrateCrunch` on the hit and
every board KNOCKS where it lands (`gib.onLand` → `sfxPlankKnock`,
positional). No sand clods: the dig's puffs over a box of wood read as pale
shards of something else.

**MEMORY OF GRAMMY ORC.** The owner's painting, as a photo the tavern's orc drops
when he dies (`maybeDropGrammy` in `finishMutant`). It is aged on a canvas at
load from `assets/grammy-orc.jpg` on fixed seeds — sepia, yellowing, stains, a
water ring, scratches, grain, worn edges, a torn corner — and CRUMPLED IN THE
GEOMETRY along the same `GRAMMY_FOLDS` whose cracks are drawn into the print, so
the white crack is where the paper actually bends. The back is BackSide on the
same geometry, with the text mirrored (seen from behind) and the tears NOT (same
uv, same hole). It flutters down rocking and lands face up. **On the tavern floor
it needs its own lift** (`grammyWorldCopy`, emissive 0.62 on cloned materials):
that room is a baked picture with no lamp that reaches the flags, and a lit
material lying there is a black square. The trader buys it for two jars (the
first SELL row that is not a stack). `grammy` / `grammyAt` on the save; a save
with the orc dead and no photo state puts it on the flags where he fell.

**HIS TORCH NEVER WENT OUT; IT LEFT THE LAMP POOL.** "The torch goes in and
out when I step away" was not the flame: its lamp had a 6 m `distance`, and
`lampReach` drops a lamp from the twelve real lights the moment the CAMERA is
past its window — so walking six metres off put Ben in the dark and walking
back lit him again. A lamp may carry `userData.lpAlways` (metres): inside it,
it ranks above anything windowed, because it is what you see something by from
across the room. Measured: pool weight 1 at 8-12 m (0 past 6 before). The
gutter cycle is gone too. The torch is rebuilt the bonfire's way at a tenth the
size — a crooked barked shaft charred up its last third (`emberWood` takes a
scale now, `uFS`), a lumpy rag head bound with cord, dropped coals, a scorch —
and its flame is three `fireSheetMaterial` sheets whose `uWind` is fixed along
the line from Ben out through the head, so it LEANS OFF HIM and breathes.
`BEN_TORCH_OUT`: 3.2 s after the dialogue closes it sputters and is out by
7.4 s (`sfxTorchOut`), the coals die by 17 s and the smoke by 16; restored
dead, it is out from the start (`outT` 99).

**THE TAVERN'S DOOR WALL HAS A BACK NOW, AND NOTHING STANDS BEHIND IT.** The
owner photographed the built door from BEHIND with the whole hall showing round
it: the scan is SketchUp and the packer drops `BackSide_0`, so from behind the
end wall there is no wall at all. The walk grid has no floor past the door's
own recess, so how he got there is not known — which is why the fix does not
trust the push-outs: `tavWestStop` holds every body east of the door's face
(it runs last in `updateTavern` and in the tavern branch of
`clampPlayerToRoom`), and `buildTavDoorBack` draws the wall's back anyway, a
plane of the wall's own stone at the wall's own texel density (0.326 of the map
a metre, measured off its faces) a hand behind the recess. The leaves carry
full-width ledger boards behind their planks, so a seam is a shadow and never a
slot of light.

**THE OLD RING IS ONE WHOLE BAR** (`OLD_HP` 1, `maxHp()` = `MAX_HP + 1` worn),
a full fifth segment, and putting it on fills your health to the new full
(`item.onWear`, called from `wearRingAt`, never while a save is applied or
replayed).

**THE TAVERN'S PLANK SLEEPS (`sleeps` on a PhysProp).** Dropped at random
spots round the hall, a third of the time it never settled: wedged between
two faces it was pushed out of one into the other and back, 8 cm a frame for
ever, and balanced on a ledge it fell off and was lifted back every frame
with a knock each time (178 knocks in 200 frames at one spot). Every flicker
also moved its floor under you, and every time it went "still" it rebuilt the
fighters' routing grid (3,500 cells of floor and wall queries) — the noise,
the lag and the dead controls through the whole fight. A body with `sleeps`
now stops simulating once it is in contact and has moved under 15 cm and
0.12 rad over two half-second windows, or four seconds after it was let go:
no step, no walls, no settle, no sound. It wakes when it is picked up or when
`wakeOK` says so (`tavPropEpoch`, bumped when a table or chair is smashed).
Every prop's knock is also limited to one per 120 ms, and the grid is only
dirtied when the board comes to rest on the HALL FLOOR more than 0.3 m from
where the grid last saw it (`tavPlankGridTouch`). Measured over 108 drops:
one knocked five times then slept, the rest were silent, and the grid
rebuilt zero times. **Harness:** the pane's `frame()` runs at real dt (about
3 ms), so the half-second windows need a fake clock that only moves FORWARD
(`performance.now = () => real() + off`, `off += 16.7` a frame), and a
sleeping prop you teleport must have `asleep = false` set.

**THE DEALER'S HEALTH BAR JUMPED BECAUSE THE WALL CHECK OVERWROTE ITS ANCHOR.**
`ehpBlocked(p)` is handed `_ehV` — the bar's own anchor, by reference — and in
the two rooms that answer by RAYCAST (the bunker and the undercroft) it did
`_ehV.copy(p).sub(e).normalize()` to build the ray, so every 0.18 s the anchor
became a unit direction and the bar was projected from near the origin. Its own
scratch vector now (`_ehD`). Measured after: the bar holds within a pixel,
12 px over the head bone. **A helper handed a shared scratch vector may not use
that scratch vector.**

**A CORRECTION IS A LEAN IN EVERY STOREYED ROOM, NOT ONLY THE TAVERN.** The
catacombs and the sea keep share the tavern's walk and never got its two
rules. `CAT_FIX` (0.09 m) caps what a frame's pushes may move you, skipped
after a frame that was itself a teleport; and a push that sends you AGAINST
the move you made is refused if where you were still stands. Measured with
`tools/roomsweep.js` (8 headings from 40 seeded spots, walking into
everything): catacombs worst frame 1.42 m -> 0.12, backward bounces 24 -> 2;
keep 0.93 m -> 0.15, 13 throws over 0.2 m -> 0, 48 bounces -> 24. No spot in
either room is trapped (at most 5 of 8 headings blocked, which is a corner).
The hoist keeps its own 1.5 cm cap while riding.

**IN THE TAVERN A MAN WALKS THROUGH THE FURNITURE BY BREAKING IT
(`tavCrush`).** The tables and chairs are `bwGhost` (a thing that breaks when
you touch it must not also be a wall), so the fighters' routes run straight
through them, and they drew passing through a table top. Every frame, anything
awake and moving (`tavPeople()`: the bar's three and the two drinkers) whose
body is inside a table's disc or a chair's footprint smashes it, harder the
faster he was, and `smashTavTable` / `smashTavChair` take a `by` so the pieces
go AWAY FROM WHOEVER BROKE IT (it used to be always from the camera). Measured
in a hands-off brawl: the orc takes a table and three chairs as the fight
crosses the room.

**TWO FARMERS DRINKING AT A TABLE (`buildTavDrinkers`, `updateTavDrinkers`,
`tavDrinkerProvoke`).** Kinds `tavDrinker0/1` are copies of castle brawlers
`farmer3` (wood) and `farmer10` (farm), bare-handed, with `tav: true` (the
hall's floor, arena, steering and crush), no night grade, and a room-sized
ragdoll. They keep `farmer: true` for the castle's shared hurt gate; the
tavern branch of `updateMutantUnit` runs their late motion capture
(`parLate`). They sit on the two chairs furthest apart at the table furthest
from the bar, each with a bottle in his right fist (`tavBottleToHand`,
`TAV_DRINK_GRIP`), and every 5-13 s one tips it back with a gulp.
- **THE SIT IS A FARMER CLIP** (`fSit`, `fDrink`, `fRise` in `farmKeyDefs`,
  so every file has them). Measured: hips 0.62 m over a 0.50 m seat, knees
  0.3 forward, feet on the floor (toe 0.01). Their origin is pulled back
  (`TAV_DRINK_SEAT` -0.07) so the hips sit at the back of the seat.
- **WHAT WAKES THEM, and who they go for**: a blow or a thrown bottle on
  either (you), the chair under one or the table in front of them breaking
  (whoever did it: `c.by` / `t.by`, null for you). Both come up together:
  `fRise` played as the roar clip, the bottle smashed on the floor. A man from
  the bar is their foe (`st.foe`); you make them `mine`. When their foe is
  down they stop and stand about (not `mine`: they have no quarrel with you).
- **AND THE BAR'S THREE ANSWER THEM**: `hurtMutantCore` records `st.hitBy`,
  and `tavSides` makes a drinker who has hit one of the three in the last
  15 s that man's foe (unless he is yours).
Measured: provoked by a chair broken on the orc's behalf, the two take him
from 33 to 10 health in 14 s; provoked by you, 12 swings in 12 s. Harness:
`tools/tavdrink.js` (`__tavSetup` holds the bar scene back with
`tavScene.phase = 9`; dev mode switches swinging off, so turn it off to
measure a fight).

**THE HOTBAR IS WHAT YOU CARRY.** Empty slots are not drawn (`#hotbar .slot.empty` is
`display: none`), the wheel walks EVERY filled slot (not only holdables, and not only weapons in
a fight), a slot whose thing is not held in the hand becomes `restSlot` and the wheel carries on
from it, the name comes up beside the slot as you scroll (`.say`), and a commit that lands while
the game is frozen WAITS rather than snapping the cursor back. **And a checkpoint's replay may
not undo you**: `applySavedInventory` runs again every time the replay hands something over,
for seconds after a load, and it re-sorted the strip and put the saved item back in your hand
each time — "the hotbar reverts once you changed it". `invTouched` (set by `toggleEquip` outside
a restore and by the pack's reorders) switches the sort and the hand off.

**THE DRINKERS' GRIP WAS MEASURED OFF THE HAND.** In this rig's hand frame
+Y runs down the fingers, +X across the palm toward the thumb and the
fingers curl toward +Z, so a thing in the fist lies ALONG X at (0, 0.135,
0.048) — the old grip ran the neck out the pinky side ("facing the wrong
way") on the heel of the palm. The drink pose was SOLVED on the rig
(`tools/farmpose.js`): the bottle's lip on the lips to 5 mm, base up and out
at forty-five degrees, with the elbow bent and the head tipping back; the
left forearm rests on the table, palm down. `life.grip` may be `{ R, L }`
now, so the right fist closes on the bottle and the left hand is a hand.
Four of them at the two tables furthest from the bar (a quarrel is the
TABLE's), and the loop draws a drink, a long swig, a toast to the man across
the table, and a wipe of the mouth after.

**THE ARTIFACT'S BAR IS GONE.** The pips and cooldown strip sat above the
health as a yellow bar; `#artifact` is no longer on the page. Its state is on
the weapon's own hotbar diamond (`updateArtHud`): hollow while it recharges,
glowing harder with each hit of the chain.


**THE ORC'S STEEL TOUCHES YOU NOW.** `limbR` 0.36, `landSlop` 0.30, `reachK`
0.88, `lungeStop` 1.90 and every swing's `stop` 0.15-0.2 m nearer (1.85-1.95),
the kick scored on his leg (`limbs: [2]`, stop 1.30). Measured over a minute:
36 hits, all within 0.23 m of the body, 39 damage a minute (unchanged).

**THE DRINKERS HOLD THEIR BOTTLES, AND THERE IS NO AXE AT THE TABLE.** Two of
the four came from farmer kinds that carry an axe (`farmer4`, `farmer18`), and
`tavDrinkerKind` copied the kind whole — so a man sat drinking with the axe in
the same fist. `tool: null` on the drinker kind. The drink pose had been solved
BEFORE the bottle's grip was re-measured off the hand: with the bottle along the
hand's own X the solved "lip on the lips" put the fist at the chin and the
bottle pointing straight back behind his head (measured on the shipped DR2: lip
0.50 m from the mouth, axis 0.74 away from the face). DR1/DR2/DR3 are
re-solved with the bottle attached by the game's own grip (`tools/farmpose.js`,
a bottle lathe on `J.handR`, coordinate descent on arm/forearm/wrist/neck/head
against the mouth and a bottle axis 60-70 degrees up out of it): lip 0.000 m.

**A FIST CLOSES TOWARD THE PALM, WHICH THE SHORTEN-THE-DISTANCE TEST CANNOT
TELL ON A STRAIGHT FINGER.** `installLife` picked each finger's curl sign by
whichever turn brought the tip nearer the wrist — degenerate on a finger that is
nearly straight (both ways shorten it by the same cosine), and on the farmers it
chose the wrong way on the right hand: measured, a +0.6 curl moved the
fingertips AWAY from the palm, so every castle man fought with his fingers bent
back over his knuckles and the drinkers held bottles in open hands. A kind may
say where its palm is in the hand bone's frame (`palm: [0, 0, 1]` on
`FARM_BASE`, measured for the bottle grip): each finger bone's axis is then
built — perpendicular to the bone and to the palm, signed toward the palm — and
`lifeApply` turns about `f.ax` instead of a bare local X.

**THE STOREROOM OFF THE HALL IS LOCKED, AND THE CHEST IS THROUGH ITS BARS.**
`buildTavStore`: the doorway in the north wall (room-local x -7.4, the wall's
hall face at z 8.6) is MEASURED by ray — jambs 1.5 m apart, lintel at 2.5 — and
a plank leaf with ledgers, iron bands, studs, a lock plate and a BARRED WINDOW
at eye height is cut to it, flush with the hall face inside the wall's own
thickness. It is an ordinary mesh, so it is in the wall index: walked at, you
stop at z 8.33. "The door is locked." (bare) on a proxy across it; nothing
opens it yet. In the room: a built table (lit, the chairs' timber as a map,
because a baked basic material cannot take a lamp) with the wreck's own sea
chest on it (`assets/chest.glb`, fetched again, the same lift `dressChest`
gives it), shut and empty, a pooled warm lamp over it with `lpAlways`, and the
relight's last torch slot (`TAV_TORCH_MAX - 1`, driven from `updateTavTorches`)
so the stone round it takes the light.

**AND EVERY WALL HAS A BACK.** SketchUp draws each face twice and the packer
drops the back copy, so from inside the storeroom its own wall was not drawn
and you looked straight out through the planks at the hall. The hall's
materials are `DoubleSide` now (set in the loader with the relight); the
render time did not move (2.48 → 2.37 ms).

**A SHELF WHERE THE OWNER POINTED (`buildTavShelfAt`, `TAV_SHELF_AT`).** He
stood on the ledge at room-local (-0.04, 3.67, 2.88), put the crosshair on
the wall at (0.99, 4.76, 5.15) — 1.09 m over his feet — and sent the picture.
The board's TOP is that point, the wall it hangs on is found by ray (it faces
-x), and the storey is written with `tavCellTop`. Measured with the game's
own movement: walk and jump from his spot, feet 3.67 → 4.78 on the board.
The two shelves this file carried before were on other walls, placed by
reasoning about steps; this one is placed by the picture, by his word.

**THE STOREROOM HAS A KEY, THE SHELF HAS BRACKETS AND A BOTTLE, AND THE
GRILLE HAS A JAR BEHIND IT.** Four things from one message of the owner's,
and the measurement that mattered was about the DEV READOUT: **the P overlay's
heights are over the FLAGS (`TAV_FLOOR`), not over the room's origin.** The
first placement of the key went on a floor 7.5 m under the one he was
standing on, and the "bars" of his second screenshot were looked for 7.5 m
too low as well — a drinkers' table top was found there and taken for a
grating, and a black box was built under a table before the frame was
checked. Measure the room where the readout says, in the readout's frame.
- **The storeroom key** (`storeKeyItem`, `storeKeyModel` — the key scan
  dulled to old iron, with its own lift: the tavern is a baked room and a
  lit material in it is black) lies at room-local (-3.28, 21.55) on the
  mezzanine 6.27 m over the flags, where he pointed (`TAV_STORE_KEY_AT`,
  `placeTavStoreKey`: the floor asked of the drawn room, his reading as the
  fallback; the group placed with its proxy at once and filled when the scan
  lands, in `updateTavStore`). The door is the pavilion gate's arrangement:
  bare without the key, "Unlock the door" with it, `keyUsed`, the key eaten,
  the bolt heard at 0.64 s and the leaf swinging 0.9 s after on a HINGE at the
  left jamb (`openTavStore`, `TAV_STORE_OPEN` -1.72 rad into the room).
  `tavStoreOpen` is on the save (`tavStore`) and a restore opens it in
  silence. The leaf is in the wall index where it was drawn shut, so the index
  is taken again once it has swung (`tavWallsDirty`). Inside, the walk stops a
  metre past the threshold: that is the chest's TABLE, which fills the little
  room — correct, not a wall.
- **The brackets** are flat bar (32 x 8 mm): a wall plate with two screw
  heads, an arm under the board, a strut from the plate's foot to the arm's
  end with a scroll where they meet. The square post and diagonal they
  replace were scaffolding.
- **A bottle on the shelf** (`buildTavBottles`, after the tables: the shelf
  is built before the bottles, so it goes in THEIR builder, since
  `buildTavBottles` returns early when any bottle exists). It stands near the
  board's front so a jump up onto the shelf is beside it while still in the
  air, which is what `stompBreakables`' loose branch asks. Measured: a jump in
  place on the shelf breaks it; a jump from the ledge that catches the board's
  edge is beside it for a frame or two and breaks it most of the time.
- **The jar behind the grille** (`TAV_GRILLE`, `buildTavGrilleJar`). He stood
  on the bore's landing (7.48 over the flags) half a metre from a barred iron
  screen — `TextureMaterial_1`, a cut-out in the plane x = -14.35, 8.0 to
  10.75 over the flags, posts at z ±0.75 — with the gallery floor 2.3 m below
  and beyond it. The bay he looked through is a NICHE: a BackSide box behind
  the screen between its posts, unlit and unfogged, so the bars read against
  black; a stone ledge at the screen's foot inside it; and a jar on the ledge
  (`dropJar` with a pre-built jar at 0.72), 1.45 m from the eye. The crosshair
  raycasts only what can be taken, so the bars are never in the way.
**Harness:** `__bw.fallbackLook = true` is a SETTER with no getter (reading
it back gives undefined), and `updateHover` reads `camera.matrixWorld` — call
`camera.updateMatrixWorld(true)` after `lookAt` or every hover reads null.

**The grille jar is sized by hand (2026-10-08)**: at 0.9 with `keepSize` it
was 0.12 m tall and the owner called it small. The noticeable-boost would make
it 3.2× (0.41 m, 0.28 across) and put its back through the black panel 15 cm
behind the kerb's middle. `scale 2.4` (0.31 tall, 0.21 across) with
`keepSize` and the hit proxy at 0.11 local (0.26 m world) is the beach size
from a stride off and still clear of the panel.

**THE STOREROOM DOOR, REDONE (2026-10-09; the owner: "looks like AI").** Lit
standard materials with drawn maps (`tavPlankMaps`: grain, two small brown
knots — black ones read as HOLES — scratches, grime low; `tavIronMaps`: rust
and hammer dents), uneven planks a hair out of true, a ledger-and-brace Z on
the room side, forged strap hinges (`Shape` + extrude, fishtail ends) with
domed clout nails, pintles, a rim lock, a ring pull on a lozenge plate.
**"I got stuck there"**: `buildTavStore` runs BEFORE `pruneTavStoreys`, and
the prune dropped every floor cell under the shut leaf — the threshold had no
floor, so an open door stopped you dead at z 8.33 (face 8.6).
`tavStoreThreshold()` puts the cells back when it opens (and on a restore).
**The chest**: lid hung on the file's hinge like the wreck's; the Artifact
of the Flame inside (`noBake` — the tavern's `bakeStatic` takes every
unnamed mesh and it vanished into the merge while still drawn), on the
chest's measured floor (0.044). Save flag `tavChest`.

**WONG'S NAME TAG, ON HIS SHIRT (2026-10-10; first a floating sprite, then
the owner: "on his shirt that you can inspect, like he's at work").**
`makeNameBadge()`: a 75 × 28 mm rounded, bevelled extrusion with a 768×288
canvas (ivory, a red rule, WONG in red Georgia, STAFF small), the pin bar,
pin and clasp on the back. `updateWongBadge` (every frame until done) waits
for his model, casts a ray from a stride in front back at his spine, over
and up a hand (`CC_Base_Spine02_035`), puts the badge 4 mm proud of the hit
on the cloth, tips it down a little and `bone.attach`es it — the bone's
world scale is 0.0106, and `attach` gives the badge the 94× local scale that
makes it 75 mm again; DO NOT set the badge's scale after (a test did and it
went to 0.8 mm). "Inspect the name tag" (`addInteractable` on it, a 0.11 m
proxy) opens the examine view on a second badge at its own size. Lessons:
a fixed 12.5 cm off the spine bone was INSIDE him (the bone sits behind the
body's middle — hence the ray); a MeshPhysicalMaterial (clearcoat) on the
plate drew nothing on him in the tavern though the examine view drew it —
MeshStandardMaterial draws — but BLACK (6/255, measured with a 48 px render target on him): the torches barely reach his chest and the cast only reads because `dressMutant` lifts their maps with an emissive; the badge's own map is its emissive at 0.7. The man in the well calls the barman Stanley.

**A CLICK PUTS THE PLANK DOWN (2026-10-12, the owner).** `attackAction` with the
plank held (`held === tavPlankProp`) calls `dropHeld` — E's lay-or-prop — not
`throwHeld`; everything else held is still thrown by a click.

**THE KEEP DOOR, REDONE (2026-10-13; the owner: "the tavern doors textures are
blinking fix it make the door look more real and blend in the scene").** The
blinking was the TEXTURE: `tavOakTex` was a 48 × 160 canvas through `retroTex`
(nearest, no mipmaps) and every plank squeezed all of it into 15 cm, so the
grain aliased and crawled with every step; the ledger boards behind also
overlapped their neighbours by 2 mm on one plane. `makeTavDoor` is the
storeroom door's work now: `tavPlankMaps`/`tavIronMaps` (mipmapped, lit
standard materials with 0.36 of their own map as emissive), uneven planks per
leaf, each plank a box whose four top corners are moved to `topAt(x)` — the
measured `A.tops` interpolated — so the heads follow the arch as one curve
instead of steps; a dark backing cut edge to edge and 6 cm under the heads;
forged straps with fishtail ends and clout nails, ring pulls on lozenge plates.
**Traps hit:** a box built at the origin has to have its x MOVED to the plank's
place (the first build stacked every plank at x 0); and a board map's random
v-offset must not wrap — the grime at the board's foot came up over the heads
as black notches. `tavOakTex` is gone.

**BOTH DOORS FLICKERED FOR THE SAME TWO REASONS (2026-10-13, the storeroom
door).** Measured by rendering two frames 4 mm apart and diffing: (1) the
board map's late-wood lines were a pixel or two wide every 15 px, which crawls
on a 20 px plank at the retro scale even mipmapped — `tavPlankMaps` now has
bands three times as broad at half the contrast (`x * 0.15`, pow 3, −0.17),
fewer and fainter scratches and a normal strength of 1.3; (2) each leaf was cut
to the measured opening EXACTLY, so its outer edges lay in the jambs' own
planes — a dashed bright line down the hinge side. Both leaves now run into the
stone (`W = xr − xl + 0.03`; the keep door's `HW = halfW + 0.012`), where the
wall hides the edge; running them short of it leaves a slot of light. The diff
went 979 → 552 pixels, the rest being ordinary silhouette edges.

## "I lag walking into the chest room … like something blocks me" (2026-10-14)
Measured with real key input (`fallbackLook`, a W keydown) into the opened storeroom: straight in from the
door's middle it is smooth (6–10 ms frames, stopped by the chest's table at z 10.73). On a slant from the right
you stopped DEAD at x −6.15, z 8.34 — against the wall beside the jamb, 0.54 m short of the opening, for good.
The turn found the slide along the wall; the wall push then took back the hand's breadth the slant had pressed
in; and the no-reversal test compared the result with the SLANT the frame asked for — slide plus push points
away from it — so the whole frame was thrown out, every frame. The test is now made against the slide once
one is taken (`_tavWant` set to it), in the tavern and in the three walks built on it (`_fortWant`, `_c13Want`,
`_thrWant`). After: slants from either side slide into the storeroom, zero reversals.

## "None of the enemies should get stuck on both these curtains" (2026-10-16)

The two hanging carpets on the south wall come down to 0.3–0.7 m over the flags (x −8.5..−4.5 and −2..1.5, z −6.6..−6.2;
the east one is tied up to 2.3 m at its west edge) with a 2.45 m gap between them — the only way south. Measured with
the player behind the west carpet (−6, −9.5) and all three set on you: two held one spot for 20 s. Four faults, all fixed:
- **A step off the arena was put back WHOLE** (`u.st.tavHome`), so a body whose chase ran it along the arena's edge in
  front of the cloth was refused every frame. It now keeps whichever axis of the step is still on the arena (the wall
  push's own slide), else the whole revert.
- **`tavClear` said "clear" down a line the arena refuses** (cells off `TAV_G.main` at 35/70/100 % of the look), so no
  route was ever asked for. It now checks the arena too.
- **The progress test only ran on a SHUT line, and per frame.** Against a carpet's hem the push rocks a body ±1 cm a
  frame, which reads as walking. Now: net ground over half a second (`u.tavAnchor`, 0.25 m), asked of an open line as
  well when out of reach (`maxReach + 0.1`); half a second still forces a route (`u.tavForced`), dropped once in reach.
- **`mutSeparate` moved tavern bodies with no clamp after it**: two pressing along the east carpet put the orc on no
  floor, half in the wall (x 1.37 against the clamp's 0.6). It now runs `mutClampX` for `kind.tav`.
And a route in hand means the line is shut, so `near` is false for a tavern body with `u.path` — the catacombs' rule:
no swinging at you through a carpet at 2.8 m. After, both carpets and back to the hall: all three close to reach.
- **Test trap: dev mode never swings** (`!settings.devMode` gates the swing branch), so in a devMode harness the ones
  "in reach" stand idle — and the two without the token hold ~3.5 m by design. Read `mutToken` and the distances
  against `u.maxReach` before calling a body stuck.

## The storeroom door: "an invisible wall walking through the door after unlocking" (2026-10-16)

The leaf was in the wall index where it is drawn SHUT, and `tavWallsDirty` re-took the whole hall's index only when the
swing ended — 0.9 s for the bolt plus 1.15 s of swing of a wall you can see opening, then the index rebuilt in one frame.
Now the hinge's meshes are `bwGhost` (drawn, never walked into) and nothing rebuilds on opening; while it is locked the
walk itself refuses the doorway (`tavStoreShut`: a slab ±0.28 m about the leaf's plane, the opening's width + 0.15,
feet under the flags + 1; a move into or over it is refused, out of it is not). Measured: locked, the walk stops at
z 8.39 from the middle and both slants; opened, a walk in straight away reaches the room, worst step 4.5 ms.

## The orc's portrait drops (2026-10-16)

"flying in the air and getting stuck in the air." `updateGrammyFlutter` lowered its floor with `corpseTopAt` — the orc's
own body — so it settled on the corpse's height and stayed when the body went. Only `bunkerFloorAt` sets the floor now,
and `dropGrammy`'s fallback is the orc's feet, not its middle. It plays the octopus ring's sting (`ringDrop`) unless a
save is being put back. Measured: dropped at 1.6 m, it lies 0.04 m over the flags.


## The orc's voice (2026-11-16, the owner's recordings)

The owner: "DO THE SAME FOR THE ORC. MAKE THE ONE LABELED DEATH SOUND PLAY WITH THE OCTOPUS RING DRROP SOUND. SWINGS IS HIM
SWINGING HIS WEAPON. HITS IS WHEN HE IS HIT. SOUNDS DONT HAVE TO PLAY EVERYTIME UNLESS ITS THE DEATH SOUND".
- Cut by the farmers' packer with named sets: `tools/farmer_voice_pack.py "<Bounced Files>" "ORC SWINGS=orc-swing"
  "ORC HITS=orc-hit" "ORC DEATH SOUND=orc-die"` → 7 swings (three are 0.9-1.5 s, one continuous heave each — checked on a
  50 ms envelope), 11 hits, 1 death; 276 KB. Quieter than the farmers' bounces (-22 to -30 dBFS RMS), levelled to -18.
- His voice is `farm: true, vox: ORC_VOX`, so it goes through `farmVox` (see castle.md, "The farmers' voices"): the swing
  grunt at the strike at 0.5 (not twice inside 1.4 s), the hurt in `sfxMutHit` at 0.7, the tell and laugh silent; his
  ROAR keeps the synthesised bellow (`farmVoxRole`: a `vox` with no `shout`). `farmVoxLast` is keyed by bank, so the
  farmers' gaps and his are apart. `V.unit` is set where `orcUnit` is made.
- THE TAVERN'S CAST NEVER CALL `sfxMutDie`: they are `bossDeath`, and that branch of `finishMutant` returns without a
  word. His death cry is therefore in `finishMutant` beside `maybeDropGrammy` (`u === orcUnit`, not on a restore), so it
  starts on the same frame as the portrait's `ringDrop` — and on every death, even one after the portrait has gone.
- Measured, `tools/orcvox.js` (the tavern loaded, him provoked onto you, you 2.6 m off him for 30 s then hitting him
  every 2.5 s): grunts on 2 of his 4 blows, cries on 5 of 9 blows taken (some are blocked), the death cry at 53.00 s and
  the ring's sting at 53.00 s. `musictest loadTavern` and `farmers` PASS.

- **ONLY THE RARE ONES ARE RARE** (2026-11-17, the owner: "MAKE SURE ONLY RARE DIALOG IS RARE I NEED THE NORMAL ONES A
  LITTLE LOUDER AND WAY MORE FREQUENT"). The swing grunts and hit cries (farmers 0.42/0.75 → 0.9/1, orc 0.5/0.7 → 0.9/1)
  and the gargoyles' attack/cry (0.55/0.85 → 0.9/1) went up to nearly always, gain ×1.3 (+2.3 dB), own gaps 0.25-1 s,
  `FARM_VOX_CAP` 3 → 4. The shouts and the farmers' death cries are untouched. Recounted: farmers' grunts 53/66 blows
  (was 22/69), cries 33/36; shouts 5 in 90 s, deaths 1/6; the orc 7/7 swings, 17/24 hits (the rest blocked); the
  gargoyles' attack bank 40 times in 51 s (was 18). `musictest farmers` and `mino` PASS.
- **The tavern has its own tune** (2026-11-17, the owner's "tavern music"): `LOOP_SONGS.tavern`, looped from the cut in
  (`inTavern`) until you leave or die, low (0.3 on the music slider). Details in `docs/notes/audio.md`.

## 2026-11-17 — the drinkers' bottles, seats and hands; two dancers by the storeroom; the storage key
The owner: "the farmers bottles in the tavern are upside down when drinking fix this. also make sure they sit on the
chairs not clip through them", then "make sure farmers hands dont clip through their bodies while sitting and drinking".
All MEASURED in the pane through the real loop (`tools/tavdrink.js` `__tavSetup`; skinned vertices via
`getVertexPosition`, classed by their heaviest bone; the drinkers are culled `g.visible = false` once the camera is
parked for a still — force it for a render).
- **THE BOTTLE WAS END FOR END.** In the hand's own frame, world up while sitting is −X (−0.83..−0.87 on all four) and
  fist-to-mouth mid-drink is −X (−0.96..−0.98); `TAV_DRINK_GRIP` laid the bottle along +X — neck DOWN at the table (lip
  0.26 m under the base) and base-first to the face. Now `x: 0.09, rz: +π/2`.
- **THE DRINK KEYS NO LONGER REACH THE MOUTH.** `fDrink`/`fSwig`/`fToast` (DR1-3, solved once against an older
  composition) lift the fist from 0.69 to 0.90 m with the head at 1.30. `tavSip` is a two-bone reach (arm, forearm) plus
  a wrist turn, run after the mixer in `updateTavDrinkers`: the bottle's LIP on the mouth (head bone + 0.07 up + 0.11
  fwd) with its base up and out at ~37° (`TAV_SIP_DIR`; 56° put the base over his head and the elbow by his ear), the
  elbow out to his right and down off his own body. Its weight follows the clip's own drink keys (`TAV_SIP_K`). Between
  drinks the same reach STANDS THE BOTTLE ON THE TABLE in front of his right side (`TAV_REST_AT`; the sit put bases 5-9 cm
  inside the top, 0.843): `tavSipW` gives [drink share, table share], the table's 1 − drink and nothing during the toast
  (`TAV_REST_K`). Measured: lip-mouth 0 cm (the short `ol`... d2: 5-7 cm, his arm's reach), base 0.4 cm over the top,
  upright; the right arm 0.21+ m from the spine line throughout.
- **THE LEFT HAND ON THE TABLE**: `tavLeftHand`, the same reach, wrist on the boards in front of his left side, palm down
  (`makeBasis`: +Y the fingers toward the table's middle, +Z the palm side down), except during `fWipe` (`TAV_LEFT_K`). It
  hung 26 cm UNDER the top inside the edge on two of them; now −0.1..+3.5 cm over it, 0.23+ m off the trunk.
- **THE SEAT**: the chair's top is 0.49, its backrest slats 0.18-0.20 behind its middle. They sat 9-14 cm IN the seat and
  their backs 4-8 cm through the slats. `SIT` hipY −0.33 → −0.21, thighs −1.50 → −1.18, feet −0.40 → −0.10 (on the balls
  of the feet: lowering the knees alone would have sunk the thighs' front into the seat edge), `TAV_DRINK_SEAT` −0.07 →
  +0.04. Measured on hip/thigh-weighted vertices (a robe hangs below the seat whatever): contact 0.48-0.53, feet
  −0.9..+1.0 cm, backs 0.14-0.18. The right forearm also crossed the belly at rest (3-5 cm off the spine line): `armR`
  forward and out (right −0.45, fwd −0.30).
- **TWO DANCERS** (`buildTavDancers`, `updateTavDancers`, `tavDancerProvoke`, `tavDanceClip`): the owner's "Hip Hop
  Dancing" and "Snake Hip Hop Dance" (Mixamo, 8.3 s each) → `tools/ntar_moves.py -- dance` → `assets/dance-moves.json`
  (325 KB; KEEP_YAW both, nothing windowed: travel 0.18 / 0.09 m, yaw drift −14° / +5° across a loop). Retargeted with
  `ntarRetarget` from the BIND (`authorFarmerClips` appends `kind.dance`'s clip), the clip's travel ADDED INTO the hips'
  track (model X/Z in the hips' parent frame per metre × the hip-height ratio) so the steps land as drawn. Farmers 12
  (`ol`) and 7 (`ka`), bare-handed, at room-local (−8.5, 6.8) and (−6.3, 6.8) facing down the hall (yaw π), in front of
  the storeroom door. Hit either and both come for you (measured: from 4 m to 1.1 m and swinging in 3 s). Built only
  once the pack is in (it is also in the tavern's checkpoint files). Kill total + 2.
- **"TAVERN STORAGE KEY"** (was the Storeroom key: it opens the room with the Artifact of the Flame's chest): `was`
  keeps old saves; the pickup's ID stays 'Take the storeroom key' (`statHad` asks it, and `takenPickups` is keyed on
  it) with the new wording as `data.label`. It lies under `DROP_SHINE` now (glint + column), `dropShine` on taking it.
- **The bottle in the palm, and the hand flat** (same day: "fix the farmers hands too they look weird at the tables",
  "make bottles in hands better"). The farmers' hand frame is NOT the one the grip was written for: fingers +Y, palm +X
  on the right (`FARM_BASE.palm` [0.9, 0, −0.42], `palmLeft` mirrored), thumb on −Z (measured: thumb1 z −0.040, index1
  −0.029, pinky1 +0.045). The bottle stood off the side of the hand with the fist closed on air (a star of fingers from
  above), and `tavLeftHand`'s "+Z palm down" laid the hand on its edge. `TAV_DRINK_GRIP` is now across the palm, neck past
  the thumb (rx −π/2, at (0.045, 0.085, 0.09)); the left hand's turn maps the hand's (fingers, `palmLeft`) onto (the
  table's middle, down); `TAV_DRINK_HANDS` L 0.32. Seen: fingers wrapped round the bottle's lower body, the left hand flat.
- **The dancers moved** (same day: "a little further from the door more towards the center of the room but not in the way"):
  (−8.8, 4.8) and (−6.0, 4.8), 4 m out from the door, a 2.8 m lane between them, 1.95 m from the nearest table's edge and
  2.05 m from the nearest chair. (Their save keys move with them, as every creature's does.)

## 2026-11-17 — the farmers after a tavern checkpoint; every tavern farmer's hands
- **"FARMERS DIDNT RESPAWN UPON RELOADING TAVERN CHECKPOINT."** They did respawn, alive, but with NO MODEL: their files are
  the castle's (`farmer-elder` / `-knight` / `-hood.glb`, `ASSET_REACH` ~1005 + BEACH_EXT), so on a tavern load they sat
  in the far queue behind ~130 steps, and `updateMutantUnit` returns on its first line (`!u.mixer`), so they were never
  shown (`g.visible` false). Measured headless (silent frame, save in the hall, kill all six, reload): models in ~15 s
  AFTER the black lifted. Adding the files to `BW_FROM`'s `ROOM_FILES.tav` would also hold the black for the castle's
  twenty copies, so `bwParseLater` takes `urgent` (that copy goes on the near chain whatever its file's reach) and
  `bwFetchSoon` moves only the download to the front; `makeMutant` passes both for any `kind.tav`. Now all six are in,
  alive and drawn when the black lifts; the black holds ~1 s longer (5.2 → 6.2 s, one run each). musictest all PASS.
- **Their hands** (same day: "fix all their hands like you did for the ones sitting"). A bare-handed farmer with no
  `life.grip` curls by `claws` (1.25, ×1.35 busy): the dancers danced with hooked claws. `TAV_REST_HANDS` {0.32, 0.32}
  (the drinkers' flat hand) while dancing or standing about, `TAV_FIST_HANDS` {1.0, 1.0} once awake, set each frame in
  `updateTavDancers` and in `updateTavDrinkers` once a drinker is off his chair. Seen close up (FOV 28, 0.5 m off each
  hand): open relaxed hands on both dancers. The castle's farmers are unchanged.

## 2026-11-22 — "i still see the guys spawn in at the tavern"
The cut waited (`castHold`/`castGate`) only on people who EXISTED: the drinkers are made off the tables and the dancers off
`danceMoves` (fetched at reach 216) — not in at the door, nobody was there to wait for, and they were made in front of you.
`tavCastOwed` (in `castLoading`, near the tavern): a crowd that cannot be made yet counts as owed, its file is sent to the front,
and the moment it can be made it is. And a CHECKPOINT now waits too (`castBootOwed` in `updateBootHold`: anyone within 45 m
not whole). `CAST_WAIT_MAX` 5 → 10 s (a slow machine parses a body in seconds), a `var` (the boot asks it early).
`tools/castin.js` (now reads the GAME's `#blackout`, `w.document`): all nine whole at frame 37, the black lifts at 80.
- **A floor fallen through in a frame is still the floor** (2026-11-22, a still from under the hall: "i fell through the wall and
  ground in the tavern"): falling, the walk looks for the floor from where the feet WERE (`tavPrevFeet`, ≤ 3 m up), so a long
  frame or a hard drop past `TAV_AIR` lands on the flags, not the ground under the building. `tools/tavfall.js` (hook pulls at
  16×5 from 26 spots, at 60 fps and at 12–20 fps; drops from 2–6 m on 120–250 ms frames): 0 under the flags.

## 2026-11-26 — the tavern's men punch; two at a time; the drunk fights from where you can see him
"the drunk in the tavern needs better animations i cant read him and they dont connect and the farmers in there should punch cuz
they have no weapons they barely hit me. the tavern was lagging very bad as well". `tools/tavfight.js &who=drinkers|dancers|drunk|all`.
- **Fists** (`tavFistKit`, spread into `tavDrinkerKind` and `tavDancerKind`): a tavern man is a copy of a castle farmer and kept
  that farmer's `use` resolved against HIS tool — the axe's great cuts with an empty hand. His temperament's `moves` are resolved
  again against `FARM_MOVES.fist` (fsPunch/fsJab/fsHook/fsSwipe/fsKick/fsKick2), idle pools a man's (not `mSwIdle`).
- **Two at a time** (`tavSwarmOK`, the kind's `swarm`): they shared the beach's one turn (`mutToken`) — four drinkers threw 5 blows
  in 40 s, two of them none, stood 1.2 m off. Now one may swing out of turn while fewer than two others are mid-blow and none
  began in the last third of a second: 45 blows, 23 landed in 40 s on a player standing still. A deliberate rise in how hard the
  room hits (the owner asked).
- **The drunk**: his hands DID reach you at the hurt (0.13 m median) but from 0.66 m, inside your view, clips at 1.15-1.25×.
  `dSwipe`/`dButt`/`dSpin`: lunges cut (0.55/0.8/0.3), `stop` 1.45/1.30/1.6, `clipRate` 1.0, winds 0.80/0.66/1.10. After, on
  the open floor: he fights from 1.15-1.4 m, 22 blows / 21 landed in 40 s, contact median 0.49 m. Not re-authored: no new clips.
- **The lag was not reproduced headless**: 1.8-3.5 ms a frame median, worst 12-30 ms, 240-400 draw calls, through every one of
  these fights. If it is still there, `?fps` in the owner's pane while it happens is the next reading.
- **PROBE TRAPS**: pinned beside the bar the drunk cannot reach you and circles at 2.9 m for ever (it looks like a stalled AI);
  pinned at one man's own position you are inside him. Stand on the open floor in front of the dancers.

## The window at the end of the hall (2026-11-26, `buildTavWindow`, `buildTavRail`, `tavPlayerOut`)

The owner: make the door at the hall's end "a window that shows outside the tavern high up … i want to be able to kick enemies
out of this window and they fall to their death", then "make it a wooden railing that breaks make the textures and break sound
good", "no its the right side of the tavern not looking over the hoist", "make the player die if falling out the window too".

- **The opening.** The scan's door (leaves, grate, frame: a flat cluster 13.19-13.35 m down the hall, `tools/tavwin.js`) and the
  alcove behind it are cut out of the scan's index (226 faces). A **1.1 m sill did not work**: a kicked man's hips went over and
  his shins caught, and his legs pulled him back in every time. It is a hoist door now: a 0.2 m stone threshold, **ghost**
  (`bwGhost`), so no wall or floor index sees it.
- **The tavern's floor rule takes any drawn top for floor** (`keepFloorAt` trustDrawn). Anything you add at the window that is
  not a ghost becomes a wall a ragdoll can't pass and a top it lies on. The railing's first version stopped kicked men dead even
  once it was broken, because the index keeps what it was built with. The railing and posts are ghosts and collide only through
  `tavRailBody`.
- **The fall.** Past the end wall, the ragdoll floor is 400 m down (`tavOutside`, in both of `updateMutRagdoll`'s floor
  branches), and so is a gib's (`updateGibs`). `tavFallTick` kills a man 2.5 m under the floor and hides him 30 m under.
  `kickMan` throws a man at the window when it is within 3.6 m and ahead (`tavWindowAhead`). `tavWindowThrow` seeds every part at
  4.2 + 1.7·d m/s. A flat 6 m/s from the edge of the reach laid him down 0.5 m short of the lip.
- **The railing.** Oak, using the room's own way of drawing wood: a canvas grain (`tavRailTex`), unlit, `toneMapped` off, and
  shading by face in vertex colours. It has three posts and two bays, each bay one merged mesh. A part moving over 2.4 m/s (or a
  `kfly` body) breaks a bay. A slower one is held at its face. Your kick (`tavRailKick`, in `kickStrike` before the braziers) and
  a swing (`tavRailStrike`, at the top of `glassStrike`) break one too. Rails snap in 2-3 pieces and balusters in 1-2, and about
  78 % go out. The sound is the recorded `woodPlankBreak` with `woodFurnBreak` 35 ms under it, plus the crunch. The posts stand.
  It is whole again on every entry (`tavRailMend` in `startTavern`).
  - **Gib traps learned here.** The rubble batch stripped every attribute but position, normal and uv, so vertex-coloured
    pieces settled black; it now keeps `color` when the material uses it. A gib settles with its x/z tilt zeroed, so a piece
    turned upright in its geometry lands standing on end. Build it lying down and turn the mesh instead.
- **You.** A whole bay or a post holds you at local z -12.75 (`tavWindowStop`). A broken bay lets you out: past -12.93 (the
  hall's last walk cell is -12.95), `tavPlayerOut` takes over the frame. It drops the floor 400 m, carries the step on, and won't
  let you back under the floor. At 24 m down it is the landing: thuds, trauma, `damagePlayer(999)` and `playerDied`. In dev mode
  it puts you back at your last spot in the hall. `clampPlayerToRoom`'s tavern branch returns while `tavOut` is set, or it
  snaps you back to `tavLastSpot`.
- **The view** (`tavVista`) is a radius-320 BackSide sphere round the window. Its shader samples a cube caught once per entry
  under the entry cut (`tavVistaCapture`), while you still stand on the keep's terrace. **Caught from inside the hall, the cube
  is black**, because the outside is culled there. The capture point is keep-local (5, 25, 0), off the building's +X face, which
  stands at x 0.7-1.7 at that height (`tools/keepface.js`). That is the keep's RIGHT side as you come up from the dock (`tools/keepsides.js`).
  The direction map is `vec3(-d.z, d.y, d.x)` (hall -Z → keep +X). A checkpoint loaded into the hall never runs the cut, so it
  shows the drawn fallback: stars, a moon, black sea.
  - The keep's `Object_24` is its 168 m starfield dome. The grey bar you see at the top left of the window is the hall's own
    moon shaft (`buildTavMoon`) against the sky, not the keep.
- Tools: `tools/tavwintest.js` (bodies out, your stop, railing breaks, stills; `&cap=1`, `&kw=`), `tools/tavfall.js` (you, held /
  out / dead / dev mode), `tools/tavview.js` (the view as the cut catches it), `tools/keepsides.js`, `tools/keepface.js`, `tools/keepray.js`.

## The window, later the same day: a real outside, the man at the railing, posts that break (2026-11-26)

The owner: "they keep spawnig back up once kicked you should see outside and watch there bodies fall and hit the ground with
impact and ragdoll physics simply make it a window outside", "where that window is in relation to the tavern should actually be
able to see outside like it would be if you went in the tavern and looked out that window exactly. think of the tavern outside and
inside together as one", "improve the texture of the railing there and make the posts break too", "add a knight standing looking
over the balcony you can run and kick off" — "i meant farmer". This supersedes the sections above on the 400 m fall, the hiding
30 m under and the caught view (`tavVista` is only the fallback now).

- **"SPAWNING BACK UP" WAS THE RAGDOLL'S RESCUE** (`updateMutRagdoll`): a part more than 20 m from `u.g.position` is read as a
  broken solve and EVERY part is set back at the unit's spot. A man falling out of a window passes 20 m in two seconds.
  `tools/tavlook.js &kill=1` showed hips at z -29.2, then -12.8. A tavern body outside (`r.tav && tavOutside`) is exempt.
- **WHICH SIDE.** The hall is the keep's inside: you walk in at the terrace door going keep -Z, which is hall +X, so the hall's
  -Z end wall is the keep's **-X face**. That is the building's own right-hand side, and the face the owner aimed at from the
  shore under it ("the right side of the tavern not looking over the hoist"). I read "right" as +X first (from the dock, your
  right) and pointed the view the wrong way. When someone names a side of a building, work out the geometry through its door.
- **THE OUTSIDE IS THE KEEP'S OWN** (`buildTavKeepOutside`, `TAV_YARD`): every mesh under `keepWorld` gets a second `Mesh` on the
  SAME geometry, turned -90° about Y under `tavWorld`, so keep-local (A -8.35, floorK 16.1, B 0) sits at the window's outer edge.
  The keep's -X face stands at x -8.0 to -8.2 there (`tools/keepland.js`). Faces are kept only past the wall's plane; a face
  crossing it is kept only under the hall's floor, or if it is the sky's or the sea's shader. That leaves 14 meshes and about
  48k of the keep's 164k faces. A checkpoint loaded into the hall calls `loadKeep()` and builds it when it is in; until then the
  stand-in shelf and `tavVista` show.
  - **The hall relights every `MeshBasicMaterial` under `tavWorld` by its torches** (`tavRelightAll`), so anything unlit you
    put outside goes black. Mark the material `userData.tavOwnLight` (the yard's twins, the stand-in rock).
  - The keep's rock and timber are lit `MeshPhysicalMaterial`s and stood black in the hall (its lights are ducked, the keep's
    own are not there). Each gets an unlit twin with the same map under a night tint (0.50, 0.50, 0.74). The sky dome and the
    sea are shaders with their own light and are shared as they are. The two fogs are nearly the same violet.
- **THE GROUND IS THE KEEP'S** (`tavOutFloor`): hall-local → keep-local (kx = A + (hz - edge), kz = B - (hx - cx)), then
  `keepDrawnFloor` on `KEEP_SITE` for the highest face under the body, else the keep's sea (`KEEP_SEA` - 0.3). `TAV_YARD.sea`
  says which the last answer was. kx is clamped past the plane: a query inside the building found its floors, and you "landed"
  on the threshold and died there. The rock is 6 m down right under the wall; the sea is 17 m down a few metres out.
- **THE LANDING** (`tavFallTick`): a man cries out as his hips pass the edge, his maps are lifted ×6 (the torches lit him, and
  outside he was a black speck), and he dies when ANY part of him touches its floor more than 2 m under the hall's (or his hips
  come within 0.8 m of theirs; 8 s is the backstop). On rock: thuds, blood, a stain, dust. In the sea: the splash.
  - Hips-only missed a man hung across a ledge over a steep face (`keepDrawnFloor` skips steep faces, so his hips had no floor
    short of the sea). "Lost two thirds of his speed" was wrong too: his hips jerk on his own limbs in the air, and it killed
    the orc half way down.
  - A body that breaks a bay is given 4.2 m/s outward on every part; damped instead, it lay on the threshold and got up inside.
- **You** (`tavPlayerOut`): on the threshold the floor is its own top; past the edge it is `tavOutFloor`, and a landing after
  2.5 m or more of fall kills (5.6 m onto the rock under the wall, measured). Dev mode puts you back.
- **The railing**: `tavRailTex` is dark worn oak now (256×64: growth bands, grain bent round three knots, pores, scuffs, dark
  arrises). Each post is a stump that stays and a post over it that snaps off with the first bay beside it to go.
- **The man at the railing** (`buildTavLookout`, `tavLookoutKind`): one of the hall's farmers (bare-handed, `wakeAt` 0) held at
  the middle of the right bay, facing out, on his idle (the dancers' way of holding a man). `tavCastOwed` waits on him at the
  door. A kick from behind throws him (`tavWindowAhead` now aims at the opening's nearest point, not its middle, so a man at one
  side goes straight out). Hit any other way, he turns and fights.
- Measured (`tools/tavlook.js`, `tools/tavwintest.js`, `tools/tavfall.js`): the farmer out at 0.33 s, dead in the sea at 2.75 s,
  17.3 m down; the orc 3.07 s; Wong on the rock at 6.5 m, 2.90 s; all still lying there 12 s on. You: held by a whole railing,
  out through a broken bay, dead at 1.70 s.
- Tools added: `tools/tavlook.js` (`&kill=1`), `tools/tavyard.js`, `tools/keepland.js`, `tools/keepwin.js`, `tools/keepparts.js`,
  `tools/keepsides.js`, `tools/keepface.js`, `tools/keepray.js`.

## 2026-11-26 (night) — the man at the railing goes out limp; the kick-out's hitch; the view's light; Wong's and the drunk's blows
"fix the window lag when kicking out. make him actyally fall like a ragdoll out the window he slides down on his feet just have him
naturally hit the ground. make wong and the drunks hits connect better visually its bad", and a still looking down past the broken
railing: "fix this laggy ass part too and the textures here". Probes: `tools/tavkick.js` (a real Q press on him: &case=behind|angle|
side, the frame's real time, his posture every half second), `tools/tavout.js` (the outside weighed, shown/hidden, `&edge=1` stills
from the broken bay), `tools/tavslide.js` (a 40 s fight: per clip, body speed, the planted toe's skate in the world and in HIS frame,
his turning; the swings, hurts, contact gap, `u.tavReachZ`), `tools/tavblows.js` (each blow posed at cock / contact / after, and
`AIM`: each end's bearing from his hips at the contact, 0 = straight ahead), `tools/cpuprof.py` (see harness.md).
- **HE WAS HELD IN ONE PIECE.** `kickRagStart` keeps a kicked man braced (`r.holdI`) so he can get up; out of the window his head stayed
  1.0-1.3 m over his feet the whole 2.5 s fall. `tavWindowThrow` lets the hold go and throws his top harder than his feet (0.55 →
  1.3 of the throw by height): measured, he is head-down by 1 s (head 0.3-0.6 m UNDER his feet) and lands as a body.
- **THE HITCH WAS THE ROUTE GRID, NOT THE VIEW.** The keep's outside is 50k faces, 0.4-1.1 ms. The worst frame of a kick-out (16-18
  ms) was `tavGrid` rebuilt whole in one frame (`keepWallNear` × 2,400 cells), and every smashed table/chair and moved plank asks for
  it again. `tavGridTick` (in `updateTavern`): the first build on your first frame in the hall (behind the entry's black), a rebuild
  ~1 ms a frame while the old grid serves (`TAV_G.job`). Worst kick-out frame now 9.7-12 ms. A side-kick on him (`case=side`) does
  NOT throw him (`tavWindowAhead` wants the kick toward the opening) — he turns and fights; left as it was.
- **The outside's copies were never culled** (`frustumCulled = false` on all of them): now culled; the sky and the sea, which surround
  you, are not. **Its light:** under one flat tint the rock was a teal-black shape and the pale stone a white smear; each copy's
  geometry now carries the moon baked into vertex colours (`shade`: 0.55 fill + 0.70 · n·`MOON_DIR` in the keep's frame + 0.28 sky).
  Better, not transformed — the rock's own map is dark; if the owner still dislikes it, the next step is the keep's own lit
  materials with a light of their own in the hall's layer.
- **WONG'S AND THE DRUNK'S BLOWS WERE AIMED SIDEWAYS BY THE PACKER.** De-yawing a strike throws away the turn that aims it: at the
  contact Wong's front kick and crescent pointed 52° off him, the uppercut 64-68°. `tools/ntar_moves.py` `STRIKE_ALIGN`: the take
  keeps its own turn and the body is eased round so the striking end (its CONTACT bone) points straight ahead at the contact frame,
  unwound with the take's end turn after; `STRIKE_TRIM` (degrees, measured in the game with `AIM` after a first pass) takes up the
  game's own per-take facing fix (`fixQ`: these three downloads rest 52-68° from Mixamo's). Every blow now 0-8° off ahead at
  contact. The drunk has his own aimed copies of the haymaker (`dHay`, Mutant Punch, contact 0.243) and swipe (`dSwipe2`, 0.508;
  `dSwipe` aliases it) — the knight's are de-yawed and stay his. The flying kick was tried and put back: its fastest foot is the
  take-off.
- **AND THEY STOP WHERE THEY REACH YOU** (`tavReachSet`, `kind.reachSet`): each swing posed at its contact on HIS body, the striking
  end read in his frame, `stop` = its reach + 0.24 (hand) / 0.34 (foot) / 0.22 (head), min 0.78, `reach` = stop + 0.45; a two-handed
  blow takes whichever hand is further out. No lunges on them (none of these takes steps into its blow), `noSkate`, the au 0.88 m.
  40 s each, a player standing still: Wong 13 hurts (0 on the hand-set stand-offs), the drunk 25; contact median 0.57 / 0.50 m (a
  kick lands at body height, so ~0.6 m from the eye is right); body speed through every blow 0.00-0.01 m/s (Wong's punch dragged
  him 3.6 m/s before). The PLANTED TOE still moves 0.6-0.8 m/s in his own frame through the kicks — the take's hips travel is not
  baked (the packer's rule for every set) — a foot lock is the next step if it still reads as sliding.

## 2026-11-26 (late) — the body out of the window stops where it hits; no flash back inside
"make there bodies hit the ground harder when they fall out the window they just slide around the ground they should hit right
where they land like a ragdoll. the bodies spawn back in the tavern for a second too." `tools/tavkick.js &secs=12` logs, after the
landing, how far his hips go and every frame his DRAWN hips are inside the hall (and per frame around the landing: rag, kickRag,
alive, struck, the clip, drawn vs ragdoll hips).
- **THE FLASH WAS THE DYING FRAMES.** `tavFallTick` kills him on the landing; `killMutant` sets `struck` and `updateMutantUnit`'s
  struck branch held him at `hitFrom` on his MIXER until the hit-stop ran out — 5 frames of his drawn body back at the railing
  (y +0.5, z -12.5..-12.8) while his ragdoll lay 16 m below. A man already a ragdoll is now stepped as one through those frames (in
  the struck branch, for every death, not only here). And a death 17 m below you keeps your world: `tavFallTick` restores `hitstop`,
  `trauma` and `killSlow` round the kill and finishes it at once. Measured: 0 frames inside (was 5).
- **THE SLIDE**: the landing bleeds his run along the ground (to 15 % at the hit, then 35-75 % a frame for 1.5 s) and drives him down
  0.06 m; plus `sfxBodySlam` and `sfxBoneClatter` from where he hit. Measured: 0.02-0.10 m after the hit. Kicked from the railing
  he flies ~14 m and comes down in the SEA, whose floor is a flat plane — the skate across it was the "slide around the ground".

## 2026-11-27 — the man at the window, at ease: the owner's "Happy Idle" (`mHappy`)
"give this idle stance to the guy looking out the window in the tavern" (~/Downloads/Happy Idle.fbx). `tools/ntar_moves.py` WONG_CLIPS
`('Happy Idle', 'mHappy')`, built alone (`NTAR_ONLY=mHappy … -- wong`) into `assets/wong-moves.json`; the packer's auto window cut it to
64 of 249 frames (the take's quiet tail reads as "not moving"), so the wong set's `WINDOW` keeps all of it (`'mHappy': (0, 100000)`,
8.3 s). Farmers map it (`mHappy: 'mHappy'` in the mocap table); `updateTavLookout` plays it while he is unprovoked, his fight keeps
its own stance. Measured (`tools/tavhappy.js`): on it, loop seam 1.7° at most (a forearm).

## 2026-11-27 — the man at the window at ease; standing in the window; its stone

- **"Happy Idle" on the man at the railing** (the owner: "give this idle stance to the guy looking out the window in the tavern").
  `tools/ntar_moves.py` WONG_CLIPS ('Happy Idle', 'mHappy'); the wong set's `WINDOW` keeps it whole, `mHappy: (0, 100000)` — the
  auto window cut it at frame 64 of 249 (its quiet tail is below 2 % of its peak motion, and an idle's quiet tail IS the idle).
  Built alone: `NTAR_ONLY=mHappy /Applications/Blender.app/Contents/MacOS/Blender -b -P tools/ntar_moves.py -- wong` (8.30 s, 22
  bones, no travel; wong-moves.json stays gzipped, 36 clips). The farmers' mocap table maps `mHappy: 'mHappy'`; `updateTavLookout`
  plays it (fallback `anim.idle`) only while he is unprovoked. `tools/tavhappy.js`: plays mHappy, loop seam 1.7° worst bone.
- **You can stand in the window** (the owner: "standing on the edge of the window is laggy and you fall through the floor").
  `tavPlayerOut` pushed you on outward 1.4 m/s every frame from the moment you stepped past the hall's last cell through a broken
  bay — there was no standing on the sill, and the push fighting your walk was the stutter. Now on the threshold (local z between
  -12.93 and `edge` -13.55, feet above the floor) the sill's top is your floor, x is held inside `sx0 + 0.25 .. sx1 - 0.25`, a step
  back into the hall clears `tavOut`; past the lip the push and `tavOutFloor` as before. `tools/tavsill.js` (bay 0 broken and you at
  x -2.4, as `tools/tavfall.js` does it — `tavRailBreakS(1)` + walking at the middle of bay 1 stopped at -12.75): on the sill 4 s at
  0.17 m, frame 7.0 ms mean / 12.7 worst (the hall 7.8 / 11.6 — not a render cost); back in; off the lip, a 12.6 m fall.
- **The window's depth is stone** ("the open wall textures need fixing too"). From the sill the arch's sides and head were the hall's
  scan stretched: `tools/tavarch.js` found 32 faces of `FrontSide_10` (`TextureMaterial_5`, 9.25 m²) at a third of the density of the
  same stone on the arch's face. `tavArchReUV` (called in `buildTavWindow`) lifts every face of the arch's depth (|n.z| ≤ 0.6, not
  facing up, beside/over the opening) into its own mesh `tavArchReveal`, takes it out of the original's index, and maps it flat at
  0.326/m in the WALL's tiling stone (`wallMat`): mapped in `TextureMaterial_5` it ran into the atlas's neighbours (pink specks at
  the head). Plus stone jambs and a head (`stoneBox`, ghosts, named `tavWindowReveal`) from z -12.80 to -13.60 behind them. 24 faces
  moved; the 8 left face up over the arch, unseen. RAYCAST TRAP: the hall's meshes have `raycast` stubbed — to find what a view
  shows, hide groups (`TAV_YARDS.G`, `tavOutside`) and compare stills.
- The gate farmers' dialogue name is 'Angry Knight' (the owner: "make it say 'angry knight' too not farmer") — `GATE_FARM_NPC`.

## 2026-11-27 — out of the window: straight down onto the rock, brutal, and still

The owner: "the fall from the window need and impact sound when they hit the ground and should be a brutal impact they should smack
the ground where they land not slide around floating". Probes: `tools/tavkick.js &secs=8` (now also lists `__psaLog`, the placed
sounds), `tools/tavfling.js` (every frame of the fall: hips, z speed, the centre of mass, head/foot, the floors, the ragdoll's flags,
and — through a probe hook in `kickRagStep` — his speed into and out of each `updateMutRagdoll`), `tools/tavground.js` (the ground
under the window: rock 6 m down for the first metre, 11-14 m down from 1 to 6 m out, the sea at 17 m from ~8-10 m out).
- **THE GLIDE WAS THE TIP-OVER NUDGE.** He went 14 m out into the sea and lay on its flat top ("floating"). Measured: in free fall,
  touching nothing, the WHOLE body (centre of mass, head and feet alike) went 1.2 → 18.4 m/s outward in 0.9 s, inside
  `updateMutRagdoll`, while the speed cap (`vmax` 17.2) ate his fall to pay for it. The "AND THE NUDGE STOPS" block pushes a body
  that is not lying along its kick, each part by its height over its floor — and in the air every part is metres over its floor, so
  every part got the full push every frame from 0.9 s on. Now only while some part is within 0.12 m of its floor (`resting`). This is
  every ragdoll in the game: a body off any ledge glided the same way.
- `ragAntiPump` takes only a limb's speed over the hips' (it took a share of its whole speed: a drag on that end in a fast fall). Not
  the cause here, but wrong in the air.
- The throw is `2.4 + 1.25·d` (was `4.2 + 1.7·d`). Measured now: out at 0.45 s, down on the first rock ledge 6.3 m under the floor,
  1.7 m out, dead at 1.52 s, hips 0.23 m after it and then still.
- **The landing** (`tavFallTick`): every part's run along the ground is zeroed on the hit and held at zero for 0.35 s, then bled as
  before; driven down 0.08. On rock, over the old thuds and bones: `smash` (0.78), `kickHit` (0.52), `fleshHit`, `bleedBurst`, each
  `playSampleAt` with `ref` 16 / `far` 70 so twelve metres of drop do not bury it, and `sfxKillThud(1.8)` at the body. `ragSurf` now
  answers `stone`/`water` for a body outside the window (it said `wood` for anything `inTavern`). In the sea he goes under after 1.1 s
  (hidden, a second small splash) instead of lying on the water.
- Found on the way: in `kickMan`'s kill branch a `//` comment in the middle of a line had swallowed `u.hitDir.copy(_kkD);
  u.lastHitMine = true;` — kick kills flew along the last blade blow, not the kick. Split onto its own line.

## 2026-11-28 — the rooms walk the old way again; Jolt guards the eye (`ROOM_JCHAR`, `roomEyeGuard`)
- The owner, five stills in two hours with the rooms on Jolt's character (`jcharMoveCore`): stuck on the keep's pier's lips and its front
  steps, the bore at the back of the gallery "closed off i need the loot", a crouch-jump onto a ledge gone, then clipping through the
  tunnels and out at a window edge, "i clip through everywall in the tavern now". Jolt's capsule made every lip, step nose, narrow bore and
  ledge face (met in the air before the walk catches the floor on top) a wall the grid walk never had.
- A fallback that took the old walk's move where Jolt fell short (`jroomOldWins`, kept, unused) was WORSE: the Jolt branch returns before
  the old walk's own push-outs (`pushOutOfKeep`, `keepWallPush`, `pushOutOfTavTables`, `tavEscape`), so the moves it let through went
  into the walls — `tools/jroomwalk.js&room=tav`: eye through a face 0 → 38, within 0.12 m 10 → 989. That is the build the owner played.
- Now: the walk in every room is the old walk, whole (`ROOM_JCHAR` false gates every character branch and the catacombs' `jcat`). After
  the frame's walks, `roomEyeGuard()` (beside `shipEyeGuard`, the wreck's guard) asks the room's Jolt mesh (`JROOM`, still built): the
  eye's move since last frame may not cross a drawn face, and nothing drawn nearer than `ROOM_EYE_R` round it at its own height (a lean of
  12 cm a frame at most). 0.24 pushed against the old walk's own walls (catacombs trapped 9 of 39 at one spot, dungeon stops +5 %); 0.15 (the
  lens's near plane opens out at 0.13) does not.
- Measured, old walk → old walk + guard (3,500 frames, `jroomwalk.js`): tavern through 0 → 0, close 10 → 3, stops 433 → 439; Castle XIII 2 →
  0, 84 → 2, 218 → 106; throne 2 → 0, 13 → 0, 286 → 257, trapped 2 → 0; catacombs 0 → 0, 0 → 2, 421 → 377. The dungeon is left out of the
  guard (0 through either way, the guard only added stops). The bore (`tools/tavlips.js`): walked to z −22.4 of the gallery's frame either way.
- The keep's player walk is off Jolt too (`KEEP_JOLT`), at the owner's word; its mesh is still built for bodies and thrown things.
- (2026-11-28 later) The window: "just make it so i cant fall out the tavern window but can walk to the edge and look down and wont glitch
  out" — `TAV_WIN_FALL` false: in `tavPlayerOut` you are held on the sill 0.15 short of its lip (z −13.40), walking, running or jumping,
  feet on its top; the fall below still serves what is thrown or kicked out. `tools/tavfall.js` gained a walk-on-and-jump case.
- "the blood splatter and sound is like whoevers kicked is still in the tavern": the death worked from the man's GROUP, still at the
  railing — `finishMutantCore`'s blood pool and `mutDrop` at `u.g.position`, and `killMutant`'s unplaced `sfxMutHit`/`sfxKillThud`.
  `tavFallTick` now puts the group where he lies before the kill, and `st.fellQuiet` leaves the sound to the landing's placed ones.
  `tools/tavkick.js &case=behind`: dead at the landing, the group at (−0.51, −15.66), drawn inside 0 frames.
- The bore's ring: in a fresh game nothing is drawn between the eye and it (`tools/borering.js`: only invisible hit proxies) and the end
  is lit with the two jars and the ring in sight; the owner's still showed the end dark — not reproduced.
- (2026-11-28, late) "WALLING INTO THE TAVERN GIVES ME A BLACK SCREEN AND RUINS THE GAME ENTIRELY … IT SHOULD ALWAYS LOAD", and his still
  paused on it: the black down at the keep's door, the hall never entered. Not reproduced (`tools/tavdoor.js`: black 1 s, no errors; his
  tab afterwards: `tavReady` true, `tavBuilt` false, Jolt healthy, 96 MB of its heap free after keep + hall). `updateTavernCut` held its
  black for as long as the hall was not ready, with no limit, and anything that threw in `buildTavern` / `tavVistaCapture` / `castHold`
  threw again every frame from the same place. Now each is caught and logged once (`[tavern] the door cut: … threw`), the cut goes on, the
  hall's file is asked again at 15 s held, a ready hall that did not finish building is entered anyway (and `castHold` is given up at
  14 s), and at 25 s with no hall the black lifts at the door. If it happens again, his console says which step.
- (2026-11-28, last) The eye guard (`roomEyeGuard`) is OFF in the tavern and the keep: "WHY IS THIS STILL BLOCKED … IT WAS GOOD HOW IT
  WAS" (the bore) and "I GOT STUCK RIGHT HERE TOO IN THE TAVERN JUMPING UP THE BARRELS" (between a climb barrel and the wall). It ran
  before the roof duck at the eye's own height (now at the chest), and once the eye was inside a barrel's faces every move out crossed
  one. Where it stays (Castle XIII, the throne room, the catacombs) it blocks only a move that began clear of every face (`_reg.clear`)
  — it can let an eye out, never hold one in. `tools/tavlips.js`: the bore walked to z −22.4, never standing still.

## 2026-11-28 — the ring's tunnel ran through the window's outside (`tavBoreCut`, `TAV_BORE_BOX`)
"TAKE THIS TEXTURE BLOCKING THE WEDDING RING OUT WHY IS IT STILL HERE", then "YOU CANT SEE THE TAVERN RING AS SOON AS YOU GET TO THE TUNNEL IT
LOOKS LIKE A BRICK TEXTURE COVERS IT THAT YOU CAN WALK THROUGH". The bore at the back of the gallery (x −13.83…−11.67, floor 7.22, roof
9.77 over the flags, mouth z −12.6, the ring at −23.61) runs out through the hall's end wall — the plane the window's outside is built on:
`buildTavOutside`'s slab of the hall's brick (26 m of TextureMaterial_8 at z −13.58) stood across the tunnel a metre in, and the copied
keep (`buildTavKeepOutside`) put its sky/sea faces through it at −13.5 and −15.2. Ghosts (no walls, `raycast` off), and built only when
the keep is in — a probe placed straight in the hall (`tavdrink.js`'s `__tavSetup`, the old `tools/borering.js`) never had them, which
is why it was "not reproduced" twice. `tools/ringblock.js &via=keep&mouth=1` comes in as he does (keep, then `startTavern(1)`) and tests
the line with `THREE.Mesh.prototype.raycast` called directly, so meshes with their raycast off are seen. The slabs are half-metre squares
now and `tavBoreCut(G)` drops every face of both groups that meets the tunnel's box (`Box3.intersectsTriangle`, into a geometry of its
own: the copy shares the keep's buffers). 59 + 16 faces; the line from the mouth is clear; the window's own view has no hole.
- PROBE TRAP: his readout's `aim` is a ray against `tavWorld` only — the window's groups are children of it but their meshes have
  `raycast = () => {}`, so nothing there ever shows in it.

## 2026-11-29 — the door cut's loading screen; the hall built in steps; the tables and chairs on Jolt
"THE TAVERN NEEDS A LOADING SCREEN IF ITS GOING TO TAKE THAT LONG IT SITS ON A BLACK SCREEN I THINK THE GAME IS FROZEN", then "IMPROVE THE
TABLES AND CHAIRS IN THE TAVERN PHYSICS AND LOOK NOW THAT WE HAVE JOLT IN PLACE".
- **MEASURED FIRST (the pane, keep → `startTavern(1)`, the loop driven by hand — rAF frozen, `b.frame(1)` + `setTimeout 0`):** the black full
  at 0.5 s, then ONE frame of 8.3 s, frames of 0.9-2.1 s after it, the hall at ~15 s. The page really was frozen: nothing paints during a
  frame, so a screen put up after a long frame starts is never seen. Of the 8 s: `tavVistaCapture` (the window's cube, six faces from the
  keep) 6.2-6.5 s — every material the keep's outside shows compiling its render-target twin (into a target three picks a program with no
  tone mapping) — and `buildTavern` ~2.4 s (door 470-670 ms, store ~300, window 110-300, prune ~100). `tavState()` now carries `viewMs`,
  `buildMs` and `steps` (each build step's ms), and the console says `[tavern] built in …` / `the view caught in …`.
- **THE SCREEN** (`roomLoadTick`, after `castGateTick` in both loops; `html.roomload`, index.html): the checkpoint's "Loading n%", wave bar
  and tip over any cut's black that is still full `ROOMLOAD_AFTER` (1 s) of WALL time after it went full — the game's clock counts at most
  0.05 s a frame however long it takes, so 2 s of cut was 41 frames, eight seconds on a slow machine. On a FIRST entry it goes up the moment
  the black is full and the cut waits two frames (`tavPaintWait`) so it is painted before the long one; `rl-in` takes its fade-in away (a
  frozen page holds a fade at its first step). One owner: up while `tavBusy`/`castGate` has the black full, down as it lifts — one screen
  across the hall and its people (an earlier try ended it when `castGate` let go and began a second one 1 s later for the cut's own hold).
  The number: the build's own fraction while it runs (`roomLoadFrac`), else a creep (55 % for the hall's file, then on toward 97 %);
  `LOADPCT.shown` is kept within 3 % of it (`loadPctSet` eases 12 % a frame and these frames are long).
- **THE BUILD IN STEPS** (`tavBuildSteps`, `buildTavernStep(budget)`, `TAV_BUILD_BUDGET` 40 ms a frame): the same steps in the same order;
  `buildTavern()` runs what is left at once (`placeInTavern`, a restore). `tavBuilt` is true while a step runs — the dancers, the lookout and
  the cast ask it, as they did inside the one call — and stays true only once the last is done; a step that throws ends the build there, as
  the one call did. After it, frames of 0.3-0.9 s with the number climbing.
- **THE VIEW STAYS FIRST.** Moved after the build it was 13.3 s (one run; the hall's lights and torches in the scene by then).
  `compileAsync` with the cube's target bound, beforehand, was WORSE: this browser compiled synchronously, and `compile` makes a twin for
  every VISIBLE material, not the six faces' few — one frame of 12.7 s. The 6.5 s frame is still there, under the screen at "Loading 2%".
  Cutting it needs the cube to render less (a smaller list, or a lower-res first look) — not done.
- **THE FURNITURE ON JOLT** (`TAVF`, `tavFurnBody`/`Hull`/`Knock`/`Hit`/`Kick`/`Feet`/`Tick`, `__tavfOff`): each table and chair is a Jolt
  body of its own convex hull (a chair's parts' box corners; a table's own vertices, ~260 of its pieces'), made asleep once `jroomHere()`
  is `tav` (20: 15 chairs, 5 tables), density 40 / 55. `onImpact` → `tavFurnHit(f, speed, by)`: under `chairBrk` 6.5 / `tableBrk` 9.5 it is
  KNOCKED (`max(1, (speed − 2.5) × 0.8)` m/s along the blow, turned over its foot), over it it breaks as before (the blade's 12, a round's
  12, the sawn-off's 14). `tavCrush` and `ragTavFurniture` go through the same door, so a man walking into a chair (5.6) shoves it and one
  running (≥ 7) breaks it. The KICK (`tavFurnKick`, in `kickStrike` before a body on the floor): a chair 5.2 m/s (air 6.4) × `KICK.mom`, a
  table 3.8 (air 5.0) × 0.55. `tavFurnTick` (in `updateTavern`) draws the awake ones where Jolt has them (their group's local = world −
  `tavWorld.position`), moves a chair's `x/z/y0` and `prop.box`, a table's `cx/cz/top/plan` and `tipped` (up < 0.8: no wall, no top to land
  on), and a stop of over `landBrk` (7.5 / 9) from over 3.5 m/s breaks it there. Your feet shove a chair you walk into (`tavFurnFeet`, tip
  0.12: it slides, it does not go over). A table that moves starts its drinkers' quarrel and drops its bottles (`tavFurnStir` →
  `dropTavShelf` + `jphPropStrike`); a chair with a man in it rouses him. A broken chair's parts are the rooms' Jolt boards (`debAdd` with
  `tavChairMat`, uv 0,0,1,1); a table's are its old gibs. The world steps while any is in it (`jphTick`: `inTavern && TAVF.n`; `jbsStep`
  steps nothing when none is awake). The player's capsule does not meet them (its filter is `JPH_STILL` only).
  Measured (pane): a heavy blow breaks a chair (its body goes); a chair flung at 11 m/s broke at frame 30, 2.5 m on; a light knock moved
  one 0.45 m (it went over — tip since lowered 0.7 → 0.4); a kicked table 0.18 m (its share since 0.42 → 0.55); all asleep afterwards.
- **THE CHAIRS REDRAWN** (`buildTavChairs`): a thick seat proud of its frame, an apron, legs tapering to the foot (`put`'s `taper`),
  stretchers low and across, back posts, a broad top rail, a lower rail, three spindles. Still one mesh a chair; the parts are the break's
  and the hull's data. The tables are the file's own and unchanged.
- **THE PLANK** to the ring is left on its own physics: it is a FLOOR wherever it lies (`tavPlankFloors`, `S.extra()`), sampled along its
  length, with its own sleep — a Jolt body would need all of that rebuilt round it for no gain the owner has asked for.
- PROBE TRAP: a kick's target is the nearest thing in front of where it is thrown from — measure everything that moved, not the piece you
  meant. And a close one was let through from BEHIND (`d > 0.3 &&` on the cone test): fixed, a close one gets a wider cone, never behind.

## 2026-12-11 — the chairs picked up and thrown; men kept out of the furniture
- **Chairs** (`buildTavChairs`): each is a `'physics'` interactable ("Pick up the chair"), `prop` with `throwK` `TAV_CHAIR_THROW` 0.62,
  `holdDist` 1.05, `at()` (its middle), `step: tavChairCarry`. Picked up: its Jolt body is removed (and whoever sat in it stirred); held
  low and to the right, turned side-on so it does not fill the view (it read as a crate dead centre); on release `tavFurnBody` remakes it
  with the throw's velocity (`jGrace` 0.15), or sets it on the floor off Jolt. `thrownHits` reads `p.at`. A smashed chair is let go of
  (`smashTavChair` clears `held`, `removeInteractable`). `tavFurnKick`/`tavFurnFeet` skip a carried one. `tools/tavchairs.js`: a throw at
  9.7 m/s took a man 7 → 5 and broke on him; dropped, it lands upright and sleeps.
- **Men in the furniture**: `tavCrush` pushes every awake living man out of a standing table's disc (`t.r + r/2`, not if tipped or if he
  is on it) and a chair's footprint (`0.26 + r/2`, not a carried one). After 30 frames: 0.08 m into a table at worst, 0.03 into a chair.
- **Blood out of the window**: `bloodFloorAt` asks `tavFloorOut` in the tavern; `bloodInSea` refuses a stamp over the yard's sea
  (`tools/tavbloodout.js`: 1,486 refused, 533 on the ground).

## 2026-12-12 — the hall in the keep's storm light; the window's bay; nothing of the scan past the wall

The owner: "make the tavern windows better represent THE outside light AND SCENE we changed the atmosphere a little. in the second
screenshot make that tunnel make sense when seeing it from a window maybe hide it with a stone wall or something but make it seamless
and unnoticeable." (His stills: the hall looking up at the high grated windows, shafts and haze violet; and from the window's rail
looking left, a stone archway and flags past the window's pier with a violet wedge over it, and a grey bar with a glow overhead.)
- **The light**: the keep went from a violet dusk to a storm on 2026-11-30 (keep.md: slate fog, a cold silver moon). The hall still
  carried the violet in about a dozen colours: `TAV_FOG` 0x170d18 → 0x121518; the shaft's colour, the high windows' sky (slate and
  silver), the floor pools and their shimmer, the dust, the vault haze, `tavLightU.uAmb` (0.028, 0.031, 0.038) and `uMoonC` (0.78, 0.84,
  0.98), and the keep's copy behind the window (`buildTavKeepOutside`'s twin tint 0.74, 0.78, 0.86). The window's sky and sea are the
  keep's own shaders, shared, so they already matched.
- **THE "TUNNEL" IS THE HALL'S OWN CORNER.** Hall-only rays (`tools/tavarchside.js`, raycast restored, the keep's copy hidden) from the
  rail looking left: the archway is the hall's LEFT side wall (x ≈ -7.9, `FrontSide_13`), its flags and the vault over it — seen past
  the window's narrow left pier beside the sea, it read as a passage outside. (`tools/tavplan.js`: the walk's floor runs x -8..1 and
  ends at z -13; the meshes' bounds out to z -24.6 are the old alcove's remains, not a wing.) The rays that hit the keep's copy 1 m
  away were its sky dome, BackSide, invisible from there.
- **The bay — REVERTED the same day** (the owner: "put the tunnel back the way it was in the tavern"). It was a stone wall each side of
  the opening carrying its piers 1.2 m in (z -12.80 to -11.60) and up to 6 m, non-ghost (`tavWindowBay`); it hid the corner and he
  wanted the corner. Removed whole; the hall's corner shows past the left pier as before.
- **The grey bar** was the roof's ridge beam running the building's length and 11 m out past the end wall, with the moon's glare at
  its tip (`tools/tavoutside.js`: `FrontSide_1`, 13 faces past -13.78 by their middles; cutting by a face's middle left its long faces,
  whose middles are indoors). Now every corner of the hall's own (non-ghost) meshes past z -13.52 is pulled back onto -13.52, inside
  the wall's thickness behind the stone face (-13.58), and any face whose middle is past -13.78 is cut. `window.__tavNoClip`
  (a probe's) builds without them.
- **The clip flattened the ring's bore — fixed the same day** (the owner, of the jars and the ring: "put this back to how it was with
  the tunnel"). The bore runs on out past the end wall (x -13.8 to -11.7, to z -24.6), and the pull-back onto z -13.52 took every corner
  of it too: the tunnel folded into the wall's plane and the jars and the ring stood in the open at its far end, a pale stepped hole. Both
  the face cut and the pull-back now leave x under -9.5 alone (`lx > -9.5`); the bore stands to its end wall again, the jars at 7.240 on
  its floor at 7.223, the ring between them. `tools/boreend.js` comes in as he does (the keep, then the door) and lists what the line
  down the bore meets, with stills hiding each suspect in turn.
- **The pale box and the three columns at the bore's end are NOT the window's work**: they are `DROP_SHINE` (every dropped thing's
  glint, through-mark and beacon column, since 2026-10-14). The glint sprite (depth-tested, 2 m) shows as a hard-edged pale box filling
  the bore's section — the same in the committed main.js (`boreend.js` run from a tree with `git show HEAD:main.js`, symlinks for the
  rest). Not the fog (off: same), not the map (a fresh radial map: same). Hidden, the end is dark and blind. Left as it was; why a radial
  sprite draws square there is open.
- The sill: since 2026-11-28 (another session, the owner's "make it so i cant fall out the tavern window but can walk to the edge and
  look down") `TAV_WIN_FALL` false holds you at `edge + 0.15` (-13.40) — `tools/tavsill.js`'s "off the lip" now ends on the sill by
  design. The window kick unchanged: out at 0.45 s, on the rock 6.2 m down, still.
- Not changed: a row of small red marks on the facade over the window outside (seen only from out there, before these changes too).
- Probes: `tools/tavview.js` (`&ray=`, `&out=1`), `tools/tavarchside.js`, `tools/tavoutside.js`, `tools/tavplan.js`.
- **The high windows** (the owner: "make sure the ceiling tavern windows look good too they should look real and seamless"):
  - The glass showed a painted gradient. Now it samples the keep's real sky: `tavVistaCapture` takes a SECOND cube (192², `tavSkyRT`)
    from 60 m over the keep (the first, beside its wall, shows the keep's own wall above — wrong for a roof light), `tavVistaU.uSky` /
    `uHaveSky`, read in the glass along your line of sight turned into the keep's frame `(-z, y, x)`, through each quarry's wobble;
    the moon's glow up the beam kept faint over it. The painted sky remains for a hall entered without the capture.
  - THE PALE WEDGE WITH A HARD EDGE in every skylight was the moon SHAFT, not the glass (`tools/tavsky.js` hides each layer: the shaft
    renderOrder 5, glass 1, halo 3, pool 2). Its box began at the skylight, and on the sloping vault its top end stood above the
    ceiling; the depth test hid its far faces there, and where it crossed the vault drew a straight edge over the glass. The box now
    begins `Z0` (≤ 1.2 m, 12 % of its length) down the beam, `uZ0` in its march; its sides fade over their last 30 % and it comes up
    over 18 % of its length.
  - The glass mesh's corners are cast up onto the vault with a 7 m reach (was 4), and a corner whose cast misses takes its hit
    neighbours' distance (it fell back to the flat plane through the skylight — behind the vault where it curves). Kept though it was
    not the wedge's cause.
  - GLSL TRAP: a comment inside a shader string is inside a JS template literal — a backtick in it ends the string (it broke main.js
    for a minute). Shader comments: names without backticks.
- **"not flickering textures"**: `tools/tavflick.js` renders each view (the window from the hall, the rail left/right, the sill
  up/left/right, the facade near and far, a skylight), nudges the camera 2-3 mm twice and marks every pixel that changed by more than
  a fifth. Every view under 0.1 % (9-107 px of 129,600), all on high-contrast edges — no clumps, no faces fighting. The keep's maps are
  mipmapped (`retroTex`: nearest-mipmap-nearest), so the window view does not shimmer at distance.

## 2026-12-11 — the blade by the furniture's one rule (docs/notes/items.md)
`tavFurnBlade`: a click takes 12 of 30 with a mark and a shove (it broke at one click before); a heavy breaks it. Bodies, kicks, throws and
landings keep `tavFurnHit`. **`tavTables`' `cx`, `cz`, `top`, `y0b` and a chair's `y0` are WORLD numbers** (`pushOutOfTavTables` compares
them with the camera), though the groups sit in `tavWorld` — adding `tavWorld.position` put a probe 2 × the offset away and the splinters'
floor in the air.

## 2026-12-13 — chairs held clear of the room, and broken by a throw or one blow (all three places)
The owner, with a still of a chair held into the wreck's stair: "make these chairs not clip through things and break when thrown or hit".
The rule is shared by the wreck (`shipChairProps`), the tavern (`tavChairCarry`) and the throne room (`thrFurnBody`); the full entry
is here because the tavern's chairs were first.
- **HELD** (`furnHoldClear(g, hold)`, called by `furnCarry` and `tavChairCarry` once the chair is placed): 14 points of the chair's
  own box (`furnHoldBox`: corners, edge and face middles, in its own frame, cached on `g.userData.holdPts`), each asked from the eye
  AND from the chair's middle against Jolt's drawn mesh (`jphRaySolid`), plus the middle from the eye. If any is met short, the next
  place in `FURN_HOLD_C` is tried, nearest first: drawn in toward the eye (`t`), lifted (`up`), brought in under the crosshair (`lat`),
  and last, close at your chest and low at your side. No clear place: the one with fewest points met, kept 2 frames. ≤ 240 rays a frame
  (`FURN_HOLD_RAYS`), and last frame's answer is asked second. `__holdClearOff`: the old hold. `FURN_HOLD_DBG`.
- **TRAP — a throne-room piece's geometry box is the whole hall's chairs**: each piece is the hall's ONE chair geometry drawn through
  an index of its own triangles (`tavPiece`), so `computeBoundingBox()` covers every chair in the room: 9.6 × 4.3 m. A chair "behind a
  wall" in 78 % of poses, stuck in 97 %. `furnHoldBox` reads the vertices each piece DRAWS (0.80 × 1.60 × 0.81 m) and skips the merged
  draw (`furnWhole`) where there are pieces.
- **TRAP — rays from the eye only**: a corner inside a stair's block was seen from the eye through the block's open side. Asked from
  the chair's middle too.
- **BROKEN** (`FURN_THROWN_BRK` 2.6, `furnThrownOn/Rest/Is`): one blow of the blade breaks a chair (`tavFurnBlade`: `r || f.parts`;
  the throne room's `r || ch`; the wreck's `smashShipStore` takes all its hp when `B.u.chair && blowHit`). A chair let go of while
  `thrown` carries `thrownOn` until it rests (< 0.5 m/s after 0.3 s): the first impact over 2.6 m/s breaks it (the wreck's and the throne
  room's `onImpact`; the tavern's `tavFurnTick` speed lost), and into a man it always breaks (`by === 'body'`). `thrownOn` and not the
  game's `thrown`, because `thrownHits` clears `thrown` before it tells the chair it hit him. Tables unchanged.
- PROBE TRAPS (`tools/chairclip.js`, `tools/chairdbg.js`): (1) under burntest's stepped clock (`__adv`) `propSettling()` can read true
  and Jolt's impacts are not reported — throws "stayed whole" that broke at once with real frames (`b.frame` + sleeps); (2) a grid of
  standing spots needs an INSIDE test, or it stands you on the wreck's beach and the tavern's roof; (3) bind `F.prop` late — the throne
  room swaps its stand-ins for the chairs' own `PhysProp`s after load; (4) a Raycaster over the whole scene needs `.camera` (sprites).
