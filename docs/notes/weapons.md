# Weapons, the view model and swings

Lessons moved out of CLAUDE.md (in the order they were written). Grep before reading the whole file.

**The blade's DIRECTION is locked at commit, its ORIGIN is not.** Both used
to be, and at a run you had moved two metres past the point by the time the
blade fell, so the crater opened at your heels.

**The blade lands ON the crosshair.** The poses put the blade at a fixed
spot in the lower right whatever you were aiming at, so a swing at the crab
or a crater four metres out finished with the shovel a hand's width from it
and the hit happening somewhere else. The crosshair is fixed, so anything
the swing meets is at the centre of the screen, and the blade has to be
there too. `aimLand()` finds what the ray will meet when you commit — the
same things `digImpact()` tests, in the same order — and `landBlade()` in
`updateViewmodel()` translates the whole rig each frame so the middle of
the blade's lip sits on that point's screen position (projected by the
main camera, unprojected by `vmCamera` at the lip's own depth, so the two
cameras' FOVs never have to agree). The correction is measured off the
UNCORRECTED pose every frame, so it never feeds back; the weight follows
the strike's own easing in, holds through the impact and the hitstop, and
eases off in the recovery. THE SWING GOES WHERE YOU LOOK: with nothing in
reach the point is on the aim line itself, an arm's length out (`SWING_AIR`),
so the blade passes through the crosshair whatever the pitch — it used to
land at your feet, which dragged every swing made looking up down into the
sand, and the owner looked straight up and still dug. A swing that meets
nothing is a whiff now, not a scuff: no crater, a little jar, and that is
all. The target is clamped to the frame so the blade never leaves it.

**A click is quick.** The light swing is 0.44 s end to end and the blade
is down 200 ms after the press (`DIG_DUR * (0.55 + P)`); a heavy is nearly
three times that. It was 370 ms, which is long enough to feel like the
game thinking about it.

**The swing lands where you aimed when you committed it.** `startDig()`
captures the camera ray into `_aimO/_aimD`, and `digImpact()`, `crateStrike()`
and `glassStrike()` all use `aimRay()` — never the live camera — because the
blade lands 130–370 ms after the click or the release, and by then you have
looked somewhere else. The crab is a ray-to-body test now (aim line within
0.62 m + 0.25 P of its centre), not "any impact within 1.5 m": at 3.2 m on a
heavy you could kill it looking at the sand beside it. `hitConnect(P, k)` is
the confirm on anything solid — a FOV punch that eases back through
`updateDialogCam()`, trauma, a blade jar, a beat of hitstop, `sfxConnect()` —
and `flashMats()` turns the struck thing white for the frozen frames. Sand
gets none of it; sand is not a hit.

**The Military Shovel is a scan, and there is ONE shovel in hand.**
howittworks' "Survival Shovel" (`assets/military-shovel.glb`, through
`gltfpack.py` at 2048 with its normal and metal-rough maps kept — 1.8 MB
because looking like the photograph is the point). It is a second dig
item: `onDig` plus its own `lip`, and `toggleEquip()` points `toolVM` at
whichever dig tool is equipped and re-hangs `trailTip`/`trailRoot` at that
tool's lip — the dig, trail, overhead roll and hit flash all name `toolVM`
now, never `shovelVM`. `orientMil()` puts the scan (95 cm down model X, in
cm, a Z-up root matrix) into the sand shovel's frame with one rotation
matrix and a 0.25 lift, so every pose holds untouched. **WHICH END IS THE
BLADE:** the wide flat thin part at model -X is the D-HANDLE — a loop of
steel is flat; the blade is the wide part at +X that sits OFFSET in the
thin axis, a dished plate bent off the shaft line. The first build took the
flat end for the blade and the tool hung upside down, striking with the
grip. The matrix's rows are x = -Lz, y = -Lx, z = +Ly: blade down, plate on
the -Z scoop side. **And no night lift on it at all** — olive drab under
any gamma lift read as highlighted; the map is multiplied DOWN (0x8e918a),
roughness 1, metalness 0.12. **The "lit up" look was the GLINT.** `clone(true)`
shares materials, and `addItemShine` lifts the emissive of every material
under the beach copy every frame — so the copy in the hand and the pack
icon glowed a flat blue-grey with it, and no amount of material tuning
touched it. `orientMil()` clones the materials per copy now, and
`addItemShine` takes `lift` (0.25 here) because a dark textured scan is
swamped by the stock lift. If a scan ever reads as a flat grey cut-out,
read its `emissive` before touching anything else. The scoop faces the
dirt in the hand: rows x = +Lz, y = -Lx, z = -Ly. The Military Shovel
plays its steel block on every block AND under the parry ring. Three
groups, because the scan lands over the network: the hand's, the
examine/drop copy, the one on the beach past the drain. Its placement
must not read `DRAIN_X` — declared thousands of lines later. Three
owner-supplied impacts hang off the two tools: a paint can is the sand
shovel's block (`blockSand`), a solid metal hit is the Military Shovel's
block (`blockMil`, both in `blockCrab`) and another is its heavy landing
(`milHeavy`, in `hitConnect` at P ≥ 0.5), and two more are its LIGHT hit
on a crab (`milLight`, in `digImpact`'s crab branch, one of the two at
random); none is redistributable.

**The shovel is built to a photograph of a plastic beach shovel.**
`makeShovel()` is a triangular loop handle with finger scallops along the
grip, a round shaft swelling into a socket, and a scoop that is a real
TROUGH — a parametric sheet (`sheet(u, v)`: rims curling toward the open
-Z face, a back wall at the neck, a shallow bow along the length)
thickened into ONE closed shell — outer face, inner face and a strip round
the edge in a single indexed geometry, so the smoothed normals run over
the rim and it reads as a moulded lip. The first build drew the sheet
twice with a tube glued round the edge and the seam showed at every
angle. The old one before that was five boxes and a torus. Smooth-shaded,
like the other hero props, with a little clearcoat. **The shaft is on the
BACK** (`BK`, +Z): the socket, rib, shaft and handle all sit behind the
back wall, so from the open face you see the trough and not a shaft lying
in the bowl — which is how it first came out, and which is a shovel you
cannot dig with. It keeps the old footprint exactly — shaft
0 → 0.6, grip at 0.66, blade 0.02 → -0.21, ±0.1 wide, scoop facing -Z —
so the view-model pose, the trail markers at the lip and the world
placement all hold. If you change the blade's extent, move `trailTip` /
`trailRoot` with it.

**AND A DISTRIBUTED ROTATION CURLS A TAIL; IT DOES NOT SWING IT.** Three builds
of the slam went wrong on this one idea. Per-segment angles came first — 22
bones at 0.6 rad each is nearly two full turns, so the tail wound into a
spiral and then UNWOUND, which on screen is the tail extending backwards away
from the thing it is meant to hit. Normalising the parameters to total radians
fixed the spiral and not the slam: measured, the tip fell one metre and never
came near the front, because rotation spread along a chain bends it in place.
A whip is swung from the BASE. `tail()` now takes `swing` (weighted to the
first third), `curl` (even) and `tip` (weighted to the end) as three different
motions, and the tip travels seven metres instead of one.

**A SWING'S CONTACT IS NOT THE END OF ITS WIND-UP.** The first attacks put
`hit` where the cock finished, so the game's startup ended with the limb drawn
all the way BACK and the damage landed on the frame the creature was least
extended. Every attack is three keyposes and three lerps now — the shovel
swing's own shape — with `hit` the fraction at which the contact pose is
reached. The build then CHECKS it (the striking part should be near its own
extreme within a couple of frames) and prints `<-- CHECK` when a pose has been
edited and the declared contact no longer matches. That check earned its place
three times over: it caught the swipe raking backwards, it caught the bite
measured on the jaw (which goes forward when the mouth OPENS, so track the
head), and it caught `surge` being written as +Y when the creature faces -Y —
the bite drew its head back on the strike and lunged on the wind-up, and the
report was simply "furthest forward at frame 1".

**AND THE CONTACT METRIC HAS TO SUIT THE SWING.** Three different answers,
all in the same two files: a LUNGE is measured where the head is furthest
forward; a SLAM where it is lowest AFTER it was highest (peak speed reported
frame 3 of the beast's slam, because the fastest the head ever moves in that
clip is the rear-up); and a RAKE where it is fastest, because a horizontal
sweep has no extreme of position at all. "Furthest forward" was tried on the
reptilian's rake and reported frame 3 of a swing that lands at 14 — the
crouched stance already carries both claws out in front, so the frame at which
the striking hand is furthest along -Y is the REST pose.

**AND THEN THE SWINGS WERE NOT PLAYING AT ALL.** "The hit animations look
stiff" was not a quality problem, it was an absence: `mutAnim` starts an
attack with `mutPlay(u, u.st.swing)` — the ATTACK KEY out of `MUT_ATTACKS`,
not a clip name — so a kind whose swings are called `rLight` and `rHeavy`
while its clips are called `light` and `heavy` resolves nothing, `mutPlay`
returns undefined, and the creature GOES ON PLAYING WHATEVER IT WAS. Measured
in the game: `swing: rLight`, `atk: 0.32`, `clip: run`. All three reptilians
sprinted at the player through every wind-up and every strike, with no
telegraph and nothing to read, and the damage still landed on the frame the
table said. `kind.alias` is where the mapping goes and all three creatures
were missing it — **the warden has had this bug since the day it went in**,
which is most of why its attacks never read either.

**AND A JOINT THAT MOVES ON THE SAME CLOCK AS EVERY OTHER JOINT IS A DOLL.**
With the clips finally playing, the reptilian's own swings were stiff for the
reason the Dealer's packer already names: one number drove the hips, the
chest, the shoulder, the elbow and the head, so they started together, crossed
together and stopped together. The body is brought FORWARD instead of the arm
being dragged back (`lead`, not `drag`) — because the contact fraction of
these attacks is measured on the striking hand and the build checks it, so
lagging the hand would move the blow off the frame the game deals damage on.
Hips first, chest next, hand last, and the claw carries past its stop and
settles back through it. The swings also gained the thing that makes a blow
read as having weight at all: FOOTWORK. The light loads onto the back foot,
turns the hips through and drives onto the front one; the heavy rises onto its
toes at the top and lands with the knees taking it.

**A BOLT IS A SWING FROM FURTHER OFF, AND THE GUARD ANSWERS IT.** Held, a
drone's bolt is STOPPED on the guard at a cost to the bar (`blockBolt`);
raised on the beat it is PARRIED (`parryBolt`) and goes back — steered onto
the drone that fired it (a saucer moves a metre in the time the bolt takes to
cross the room, and a riposte that misses is not one), for two of its three
points, and the drone is knocked out of the air into a swoop, which is the
stun a parry buys off everything else here in the one form a flying thing
can be stunned. The guard only covers what it faces: the bolt's line has to
be coming at the camera's forward. Same fifth-of-a-second window, from the
press. A returned bolt is stopped by nothing — not a wreck, not the player —
and the bolt carries `src`, the drone that fired it. Measured: parried at
1.6 m, drone 3 → 1 and swooping; held early, absorbed at 0.29 of the bar.

**A CHARGE IS A BUTTON HELD, AND A REFUSED WIND RETRIES.** "My weapon gets
stuck charging a heavy" was two things. `startWind` REFUSES while a swing
is in the air, and the latch gave up on the first no — so a button held
through a light cut charged nothing until it was let go and pressed again.
The latch tries again every 45 ms for as long as `windHeld`. And a
pointer-up that never arrives (the lock going to a banner, a press ending
off the canvas) left the haul pose up; the guard learned this first, and
the wind now reads `e.buttons` bit 1 off every move and is released when
the button is not there. Measured: a button held through a swing lands a
full heavy on release; a wind at 0.87 s with no button under it is
released into a swing on the next move.

**AND HE IS QUICK NOW, WITH A CHARGE.** "His animations are way too slow":
gaits at 1.5x, `windK` 0.80 (every startup and recovery a fifth shorter —
the shortest tell is 0.26 s against a 0.20 s parry window), `speedK` 1.62,
`aggr` 3.7, four-deep chains, more feints, and `sRush`: the `rush` clip as
the beast's own charge, a `minDist` swing that crosses five and a half
metres through the strike and chains into the swipe, so backing off buys
a charge and not a breather. Measured: 17 swings and 16 damage in thirty
seconds on a player standing at reach; from range the charge comes.

**THE ELDEN RING KATANA SET CANNOT BE USED, AND ITS TIMINGS CAN.** The owner
supplied an MCO/SCAR Skyrim mod — 168 `.hkx`, Havok 2010 packfiles holding
`hkaSplineCompressedAnimation`. Two things kill the pose data and the second is
fatal on its own: it is spline-compressed (a decompressor is days of
bit-unpacking), and THE ARCHIVE SHIPS NO SKELETON, so the tracks are bare
indices into Skyrim's bone list with nothing to map them to — and even decoded
they would need retargeting onto Rigify. What IS readable is the ANNOTATION
TRACK, in plain text: `preHitFrame`, `weaponSwing`, `HitFrame`, `MCO_WinOpen`.
Across its light attacks contact lands at 0.37–0.50 s, the early cancel at
0.17–0.25 and the combo window near 0.6, and every startup in `MUT_ATTACKS.s*`
sits in that band. **A reference you cannot decode may still be a measuring
instrument.**

His move set is five swings now, not three — a flat side cut, a rising kesa, a
turning cut, a thrust and the overhead — each built from waypoints with EVERY
JOINT GROUP ON ITS OWN CLOCK (the body leads, the chest follows, the sword arm
is last and carries past its stop), and footwork under all of them, because a
blow reads as having weight when the body went with it. They chain into each
other rather than into one answer, so no two exchanges are the same shape.

**AND THE KATANA IN YOUR HAND HAS A SHINE ON IT.** The blade is deliberately
dark and the shinogi ridge catching the one directional light is what says
"sword" — but held still, the ridge has nothing to catch and it reads as a
black bar. A slow breath on the emissive, opened up by how fast the sword is
actually moving, so it lives on the swing. IT IS THE HELD COPY ONLY: the
material is cloned for the view model, because `katModel`'s materials are
shared with the one on the sand, the examine screen and the pack icon — the
Military Shovel's own scar, where a lift on a shared material made a dark scan
glow flat grey everywhere at once. And slight means slight: the first pass ran
nearly three times the material's own emissive and the sword came out a pale
bar.

**A SWING THAT NEVER CONNECTS IS WORSE THAN NOT HAVING IT.** With the model
fixed, four of his five attacks landed and the OVERHEAD landed nothing at all —
twenty-seven throws over four minutes, zero hits, while the other four ran at
83–86 %. It is not a tuning problem: `Great Sword Slash` is a two-handed chop
whose blade comes down in FRONT of him at a range this fight never uses.
Traced, its limb DOES pass inside the 0.70 m hit radius — at `atk` 0.00, before
the window opens, because at a metre his own shoulder is already that close —
and no placing of the window catches the blade itself. Moving the window,
widening the window and raising the aim all failed in turn. The clip stays in
the file; the fight draws the four that land, and the RISING cut carries the
two-damage heavy instead. **Measure which of a creature's swings actually
connect before tuning how often it throws them.**

Two smaller things came out of the same pass:

- **THE KICKS NEEDED A LEG.** `blowLands` sweeps the chains `mutLimbs` builds,
  and with only the sword arm declared a kick was tested on the BLADE — which
  on a kick is behind him doing nothing. Measured: the two kicks passed 1.10 m
  from the chest on the steel while the foot went through the player. Both
  legs are listed in `kind.rig.limbs` now.
- **AND THE AIM HAD TO BE ABLE TO CLOSE A METRE.** These are real Mixamo arcs,
  not poses solved against a target, so they pass wider than the hand-authored
  ones did — the rising cut went by 1.15 m at `aimK` 1.15. At 2.60 it is still
  clamped, so a swing thrown from too far out still misses and backing away
  still works.

Measured at the end, hands-off at fighting range over two minutes: every clip
on screen, **46 swings and 51 damage a minute at 89 % connect**, with all four
swings landing. The Dealer is 48 and 40.

**AND ANY HIT OPENS A CRATE.** It was the game's one lock — `CRATE_POWER`,
about two thirds of a charge — and the one place that asked for the heavy
swing by name; a click thudded off the boards and did nothing, which is a
thing you can do three times before you work out the game wants something
else from you. The charge is still worth holding everywhere it was (two
points against one, more reach, poise) and it still SHOWS here: how hard it
came apart is how hard it was hit, so a tap drops the boards at your feet and
a full swing throws them.

**AND THE KNIGHT FIGHTS LIKE SOMEBODY WITH A PLAN.** Three things, and each
is something the player can learn and use:

- **HE PICKS A SIDE AND WORKS IT.** `flankSide` exists to spread a PACK round
  you, and for a creature fighting alone `slotAngle` has nothing to say — so
  it fell through to a coin toss, fresh on every shuffle, and what that draws
  is a two-tonne knight wobbling left-right-left between swings. That is the
  opposite of calculated: it is a thing with no plan. `steadySide` keeps the
  side he is already working. Measured: **3.7 direction changes a minute**
  against one per shuffle.
- **HE DOES NOT THROW THE SAME BLOW TWICE RUNNING.** A draw with no memory
  rolls its favourite swing twice in a row often enough to look stuck, and
  the one thing a boss must never look is stuck. Measured: **6 %** repeats.
  (A CHAIN is the exception and is chosen elsewhere — a deliberate repeat is
  a combination.)
- **AND HE ANSWERS A RAISED GUARD WITH THE THING THAT BREAKS ONE.** Every
  swing already carried `guardK`, how much of your bar it takes — 0.95 for
  the punch against 1.75 for the overhead — and nothing had ever read it as
  an intention. Hold the guard and he both circles more and reaches for the
  overhead, the stomp and the spin. Measured with the size-up held out of the
  comparison so only the draw is under test: guard-breakers **40 % → 49 %**,
  and with it back in he throws **48 swings a minute against 34**, because
  waiting you out is the other half of the same idea. **And measuring this
  needs the harness to hold the guard**: the preview cannot pointer-lock, so
  a dispatched pointerdown does nothing — `__bw.blocking` has a setter, and
  the size-up has to be switched off or it masks the draw in a small sample.

His run is the mutant one and nothing else: the locomotion pack's run is a
man's jog and reads wrong on two tonnes of plate. Everything else he has two
or three of, which is where the variety was wanted anyway — you see him
walk and stand and circle far more than you see him run.

Measured after, hands-off at fighting range over three minutes: **39 swings
and 40.7 damage a minute, 97 % of contacts on screen at 0.30-0.44 m from the
chest, still between swings 19 %, worst step 0.157 m, worst tick 3.9 ms**;
and the walk from the entrance to the altar is unchanged at 97.8 m with zero
stalls and zero reversals.

**AND THE COUNT WAS OF THE WRONG THING, WHICH MADE IT UNREACHABLE.** It was
written as three blows both heavy AND through his poise — "the hardest thing
in the fight to do once, let alone three times", which was the point and was
also the fault. Modelled and then measured against the real `hurtMutant`:
with an eleven-point pool refilling at 1.7 a second, a break lands on a heavy
only when every heavy lands and none is blocked, the third break arrives on
the TWELFTH heavy, and the katana at three a blow has him dead on the
thirteenth. One knockdown a fight, on the frame before the kill, in a fight
played perfectly; in a real one, none. The owner's "the animations where he
falls over are not working at all" was a fall that could not be earned, and
nothing was wrong with the fall. It counts what he asked for — heavies that
LAND, five of them inside one stretch of pressure (`knockLapse`, on the same
idle clock the poise refills on) — and a fight that keeps the pressure on
sees him go over once or twice. **When a mechanic gated on a rare event
never appears, count how often the event can happen before the fight ends.**

**AND THE CHAIN IS THE AGGRESSION.** `aggr` divides the between-swing
cooldown and at 3.7 that is already 0.02-0.10 s — saturated, and not what
limits his rate. What limits it is the swings' own lengths, and those are his
TELLS: this file has paid for shortening them before. A CHAINED swing has no
cooldown at all, so a deeper chain and a raised `chainP` on every attack is
the one lever that presses harder without making him less readable.
Measured: **41.2 swings and 43.2 damage a minute at 100 % connect**, against
37.6 and 38 before, with 98 % of contacts still on screen and the startups
untouched.

**The shovel has two swings.** Left click is the plain dig; holding right winds
up (`startWind`/`releaseWind`, `WIND_FULL`) and `digPower` 0-1 then scales the
pose amplitude, the swing duration, the reach, the crab kill radius, the
trauma, the sand thrown and the pitch of the impact sample. `winding` must be
cleared on blur or the shovel stays over your head.

**Why the release used to lag, and why the animation is pose-to-pose now.** A
charged swing went through `startDig()` like any other, and `startDig()` starts
the animation at p = 0 — which is *anticipation*, the segment that hauls the
tool up from rest. Letting go therefore snapped the shovel out of the pose you
had just spent a second winding into, dropped it to rest, and spent another
0.4 s winding it up again before it fell. Two artefacts, one cause.

So the swing is now three lerps between poses — `[pitch, lift, yaw, roll,
push]` arrays, `_poseA` (where the strike starts) → `_poseB` (where it lands)
→ rest — instead of five hand-written curves per segment. `_poseA` is
`haulPose()` for a left click and, for a release, **the pose the last rendered
frame actually left the arm in**, captured off `_pose`. `digT` starts at
`DIG_WINDUP` for a charged swing, so it enters the strike immediately. Release
to blade moving is one frame, and measured off `armRig.rotation.x` the pose
moves 0.007 rad across the release boundary.

**The swing trail.** Follow-through and arc, in `updateTrail()` — a ribbon
strung between two markers at the **ends of the blade's lip**, sampled every
frame through the strike and left to fade. Two things it got wrong first:

- **Strung down the tool instead of across the edge** it is 0.3 local units
  wide, and swept through four radians that is a solid white fan over a
  quarter of the screen. Across the cutting edge it is exactly as wide as the
  blade and draws the path the edge actually took. Ten samples, not eighteen:
  a trail is a smear behind the blade, not a diagram of the whole swing.
- **The quads overlap** where the arc doubles back, and additive blending adds
  every one of them, so a per-quad alpha that looks faint alone stacks into
  white. It has to be set far lower than it seems it should be.

It lives in `vmScene`, deliberately not under the arm — the whole point is
that it stays where the blade was while the blade moves on. Its brightness
scales with `digPower`, which is the clearest read the player has on how hard
they just hit.

Three more things that make a heavy feel like one:

- **Reach.** `DIG_REACH` 4.2 m, `+ digPower * DIG_HEAVY_REACH` 2.4 more. Only
  the raycast's `far` changes, so it shows up as *angles you can only land
  wound up* — at a shallow enough pitch a click scuffs the sand at your feet
  and a heavy craters five metres out. `impactPose()` pushes the arm from
  0.62 m in front of you to 1.06, which is the visible half of the same thing.
- **Hitstop stalls the world, not your hands.** `killCrab()` sets 0.075 s of
  near-frozen time, and running the view model on that scaled `dt` froze the
  shovel mid-arc — which reads as the animation stuttering on the hit rather
  than as the hit landing. `animate()` keeps a `rawDt` and `updateViewmodel()`
  gets real seconds.
- **The jar in your hands has to stay a curve.** `vmImpulse()` on impact used
  to be -1.7 to -3.6, which slams the spring into its own ±0.14 clamp on the
  next frame — a hard step, not an impact. The spring's peak is roughly
  `v0 / sqrt(stiffness)`, so anything under ~1.5 stays inside the clamp.
- **The blade has to be on screen when it lands.** `impactPose`'s `lift` used
  to reach -0.69 at full charge, which is below the bottom of the frame: the
  one pose that most needs to read was the one you could not see. The chop is
  carried by `pitch`, which was doing the work anyway.

`sfxWindFull()` fires the moment the charge tops out, and the tremble that was
already in the wound pose roughly doubles. A charge with no full mark is a
charge you hold too long every time.

**OVERKILL TAKES THE HEAD.** A heavy — a charged cut or the overhead — that
lands on a creature with one point left is far more blow than there was
creature, and about half the time (`burstHead`) the skull bone collapses and
a dozen fragments leave at once, pale bone among the meat, with the blood
coming from where the head WAS rather than from the chest, and the neck a
stump the ragdoll simulates like any other. Only then: a head that bursts on
every heavy is a gore setting. What killed it is remembered on the unit
(`killP`, `killOh`, `hpBefore`, set in `hurtMutant` before `killMutant`) and
`finishMutant` reads those, not the live `digPower`. The overhead also throws
the body about half a metre further (2.5 m against a heavy cut's 2.1 and a
light's 1.7, measured off the hips) — a little, so the hit reads harder, not
so far that it flies.

**A BODY ON THE SAND TAKES THE BLOW TOO.** The blade passed straight through
a corpse to the sand under it. `digImpact` tests the dead after the living:
the nearest joint on the aim line takes the hit (`ragHit`) — every particle
within three quarters of a metre is kicked along the swing and the ragdoll
wakes, the blow sprays from the point it landed, and a heavy (or a third of
lights) takes the piece it landed on: `limbFor` maps the joint to the limb
(a hand or forearm is the forearm; a shoulder or upper arm the arm; anything
in the leg the leg; head or neck the head; the spine the bisect, heavy
only), `mutSever` bakes and collapses it, and `ragCut` drops every particle
below the cut from the simulation, along with any constraint or bend limit
that named one, keeping the cut joint as the stump.

**THE OVERHEAD, AND WHICH FACE LANDS.** Hold sprint while you wind and the
shovel goes up over your head in both hands and comes down the middle — the
one swing that is a smash rather than a dig. A dig bites with the OPEN face;
a smash lands on the flat BACK of the scoop, blade square to the ground and
the open side up, so it is the TOOL that turns, not just the arm:
`VM_OVERHEAD_ROT` rolls `shovelVM` right over and squares it up, blended in
across the wind so you watch the hands change their grip. Measured at the
strike, the back's normal reaches -0.98 on Y — flat. A charged overhead into
a crab also fires the `smash` bank on top of the shell hit.

It is otherwise a POSE SET, not a second animation system:
`haulPose` and `impactPose` branch on `digOverhead` and the same three lerps
run, so the landing, the trail and the blade-on-the-crosshair correction all
work untouched. The choice is LATCHED during the wind (`windOverhead`), not
sampled at the release — letting go of sprint a frame early turned an
overhead back into a side swing.

**AND THE WIND-UP IS ON THE LEFT BUTTON.** Right click became the guard and
nothing else, so holding LMB past `WIND_TAP` is what charges; the on-screen
prompt still said RMB long after that stopped being true, which is worth
remembering the next time a control moves.

**THE MILITARY SHOVEL IS A KATANA, AND A CUT IS THREE THINGS AT ONCE.** The
hand is on the HANDLE (`MIL_GRIP_Y`: the hand's copy is slid down its own
length so the D-grip sits on the mount — a sword turns about the hands; the
first cut pivoted at the neck like the spade does and the handle flailed the
other way, a baton twirled), the hands TRAVEL (`side`, the sixth pose
component, a fraction of the frame's half-width so it is the same picture at
any window shape), and the blade ROLLS about them from up on the near side to
down on the far side. Three poses, not two — `slashCock`, `slashMark`,
`slashThrough` — and a fourth beat: the impact still fires at `DIG_STRIKE`,
but the cut goes on through to `SLASH_THROUGH` before the recovery, because a
blade does not stop where it lands. The tip comes in off one edge, arcs over
the upper middle, crosses the crosshair LEVEL with the flat of the blade to
the camera, and goes out low on the other side. THE PLANE OF THE SCREEN IS
THE WHOLE DIFFERENCE BETWEEN A CUT AND A STAB: two versions tilted the blade
toward the camera on the way down, the tip drove along its own length, every
frame foreshortened, and the owner called both a stab. (A true flat
horizontal cut is a YAW sweep and passes through pointing straight at the
target — the same stab; a sword swing that reads is a roll.) Pitch is nearly
still; yaw only cancels the arm's own -0.45 so the blade lies level at the
mark; `VM_SLASH_ROT` equals the rest grip — the cut is all arm. It was laid
out NUMERICALLY — the lip's screen position probed at every quarter of both
lerps — not by eye: with the arm, the mount and the scan's own root matrix
between the pose and the blade, a wrong guess in any one frame looks nearly
right. At rest it is a sword at guard (`VM_MIL_REST_ROT`, scoop straight up
over the fist). The heavy cocks higher and further back over the shoulder
(it is the held pose, and the blade must be on screen to twinkle), finishes
lower, drives further out, and is less slowed by the charge than a chop is
(`swingSecs`). The cock is quicker than a haul and the stroke LONGER than a
chop's: at the chop's timing the tip crossed the frame in two frames and only
the trail (1.55x on a cut) said it had moved. The world still ROLLS with the
cut (`hitRoll`, applied around the scene render and removed), a kill still
lands `sfxKillThud`, and the whoosh is a blade's — shorter, higher, and
delayed to the strike, because on the click it played over the cock-back and
was sixty milliseconds ahead of the picture.

**NOTHING FIRES FROM THE MIDDLE OF A SWING.** The first queue was
responsive and it was an exploit: a click in the recovery started the return
from wherever the blade happened to be, so mashing the button produced a
flurry of half-swings that never left the right side of the screen, each one
landing for full damage. A press now does one of two things and nothing
else — it queues the RETURN, which fires only at the forehand's
follow-through while the blade is still on the left (before 0.80 of the
swing), or it queues a fresh FOREHAND, which fires only once the current
swing has ended and `SWING_GAP` has passed. Every swing runs its full width,
and the fastest rhythm the button can produce is one whole swing per swing.
The swing itself was the last exploit: at `swingK` 0.9 a light cut was
0.2 s long, so even one-whole-swing-per-swing was thirteen swings in two and
a half seconds.

**THE CADENCE IS THE RECOVERY, NOT A CLOCK.** The first answer slowed the
cut itself (`swingK` 1.55) and put a wall-clock gap after it, and the owner
called the sword slow — because it was: a click in the gap did nothing for
up to half a second, which is the one thing a click must never do. The cut
is back at 0.2 s. What limits the rate now is `recoverK`: a blade's
RECOVERY runs at five times the length it would otherwise take (the
return's nine), so the blade FINISHES the cut — `REC_HOLD`, a third of the
recovery in which it drifts a few per cent — and then eases home, and the
next forehand leaves the frame it arrives. Every click is answered, at once
from rest or the moment the blade is home; the rhythm is set by a motion you
can watch rather than a timer you cannot. Measured: eight swings in 3.3 s
under a mashed button, in pairs. **And the held beat is the return's
window**: a click anywhere up to `RETURN_LATEST` (0.82, about a sixth of
the way home) throws the return from where the blade is, so a double click
does not have to be a fast one.

**THE LAST STRETCH OF A RECOVERY IS THE NEXT SWING'S WIND-UP.** A click
while the blade was drifting home waited for it to arrive, and the owner
felt the wait. A forehand asked for past `FORE_EARLY` (0.94 — the last
sixth of the recovery) leaves from where the blade IS: the haul mixes from
the live pose (`_poseF`), not from rest, which from rest is exactly the
same haul it always was. The cadence does not change (nine swings in
3.3 s under a mashed button, in pairs); the dead frames at the end of a
combination are gone.

**A HEAVY IS QUICK WHERE IT IS SEEN AND LONG WHERE IT IS FELT.** Stretching
the whole charged swing (`heavyK`, 1.75x) made it heavy by making it SLOW,
which is not the same thing — the owner watched the blade wallow across the
frame. A sword's weight is in the hold you spent charging it and in what
happens after the edge lands, never in the edge's own travel, which on a
real cut is the fastest part of the move. `bladeRate` runs the charge at
nearly the light cut's pace through the strike (a quarter longer at full,
just enough to read), carries a third again through the follow-through, and
comes home FASTER than a light because it has already paid up front. 34
frames became 22, with the cut landing six frames after the release. The
light's own recovery came down with `recoverK` 5.0 to 4.0: 30 frames to 25.

**A HIGHLIGHT ON AN EDGE IS AN EDGE, NOT A STAR.** The glint was a
symmetrical eight-pointed sparkle pinned to the blade, and a symmetrical
thing on a sword reads as a decal stuck on it: the shape says nothing about
what is catching the light. It is anamorphic now — a hot core, a long thin
streak either side of it and a much shorter pair across — and the sprite is
TURNED to the edge's screen direction every frame, so the long axis lies on
the blade's outline at any angle the swing holds it. It is also sized off
the edge's own length rather than a constant. And it RUNS THE TOOL'S OWN
EDGE: it used to run between `trailTip` and `trailRoot`, which are the two
ends of the trail's ribbon — the width of a shovel's lip, and on the katana
the last hand's breadth of the blade — so on a sword the light travelled
four inches and sat there. A tool may declare `glintSpan`, how far back up
its blade the edge runs from the point.

**A CLICK IS NEVER BANKED.** Three clicks were three swings: the third
fired on its own after the recovery, from a press made half a second
earlier, and a sword that swings when you did not just ask it to is one you
cannot trust. The forehand queue is gone. A press from rest swings; inside
the first cut's window it chains the return; with the blade most of the way
home (`FORE_EARLY`) it swings at once from where the blade is; anything
else is DROPPED. Measured: three clicks, two swings.

**THE BLADE FACES THE ENEMY THROUGH THE STRIKE.** The solved cuts carried
the blade pointing mostly UP (view-space direction y 0.85, z -0.5) and swept
it across — a pole carried past a man. `katFace` pitches the blade forward
about the camera's own axis (`KAT_FACE`, 24°) and takes HALF of the
point's drift back by moving the arm (`KAT_FACE_K`): all of it back put
the hand two frame-heights off the bottom-left corner, because the hand is
nearer the lens than the point. And it is pitched only from the cock to just
past the mark (`katFaceW`) — where the steel is going through something —
and brought back up by the wrist over the follow-through. `landBlade` runs
AFTER the grip and the tilt now, so the lip goes on the aim with the tilt in
it. Measured at the mark: z -0.82 against -0.53, point on the same line.

**AND THE FOLLOW-THROUGH POSES PARKED THE SWORD OFF THE SCREEN.** Every
check of the cut had measured the POINT, and the point was at the left edge;
nobody had measured the hand, which sat at (-1.07, -2.75) — two and a half
frame-heights below the picture — so for the held beat at the end of every
cut the sword was a sliver in the corner, and for the return it was off the
right the same way. Swept in the pane (roll, lift, push, side of the third
pose of each table): the hand comes UP and the arm goes BACK (`push` -0.32,
which is what shrinks a hand that is close to the lens), and the roll is
turned so the blade leans out to the tip. Forehand through: point
(-0.84, -0.03), hand (-0.32, -0.77). Return: (0.89, -0.02) / (0.74, -0.81).
The heavy's through the same way. MEASURE THE HAND AS WELL AS THE POINT.

**A SWORD'S HEAVY HAS WEIGHT.** `DIG_DUR` is 0.4 (the "0.44 s" in older
notes is stale), so at the cut's own timing a full charge went from release
to landing in 0.13 s and was home in a third of a second — a flinch, and
quicker than the light cut it outclasses. `heavyK` stretches a blade's
charge by its power (1.75x at full): 34 frames now against 19, the hang at
the top visible, and it comes home quicker than a light (`recoverK` scaled
by 1 - 0.65 P) because it has already paid up front.

**A BLADE SETTLES; IT DOES NOT BOUNCE.** Two things were the "flinch"
coming back to guard. `easeOutBack`'s overshoot threw the point two
frame-widths off the right edge and back on every recovery — a blade eases
in and out instead. And the GRIP was blended between poses as EULER ANGLES:
the return's grip is the forehand's turned half a turn about the blade, and
an Euler lerp from that back to the carry swung the whole sword through the
camera on its way home (the point measured 8.6 frame-widths out). The grips
are slerped now, and a blade's grip starts back to the carry over the last
stretch of the recovery (`SL_GRIP_HOME`) so it lands with the arm rather
than twitching after the arm has stopped.

**AND A SWING CAN BE LEFT.** The guard takes over from a cut at any point
(`cancelSwing`: a defence, and a cut abandoned before it lands is a cut you
did not make); the charge takes over from one that has LANDED
(`swingLanded`), so holding the button through a recovery goes straight to
the heavy instead of waiting for the blade to drift home — and not from one
that has not, so the button cannot feint a free cancel out of every strike.
The haul-back blends in from wherever the hand was (`_windFrom`, `WIND_IN`)
rather than snapping to the cock pose, which it had always done, from rest
as well.
And a click is ALWAYS the forehand: the 950 ms timing window that let a
click after the blade had come home fire a backhand from the right is gone;
the return is reached by chaining and nowhere else.

**A THRUST IS EXACT, AND IT DOES NOT REACH THE GROUND.** `landBlade` is
turned down to a third for a blade so a sweep is not thrown about by it, and
that third left the stab's point short and beside what you were looking at;
a stab is a point going to a point and gets the full correction. And
`aimLand` counts the SAND: aimed a little down, the aim ray meets the beach
three metres out and the point was being put there — the stab into the
ground the owner saw. Past the thrust's own reach (`STAB_REACH`) there is
nothing to meet and the point goes to the end of the arm.

**THE SECOND CLICK IS KEPT, NOT DROPPED.** `startDig` refuses while a swing
is running, so a double click was one cut and a wasted press, and the return
stroke only came if you clicked again in the dead time after the recovery —
which is why the combination felt like it needed luck. `queuedSwing`
remembers a click that lands while the forehand is in the air and
`chainSwing` fires the return the instant the forehand reaches its
follow-through, FROM WHEREVER THE BLADE IS (the live `_pose`, the way a
charged release leaves from the pose you wound into), straight into its own
strike; a click that lands in the recovery fires at once. One click, one
cut. Two, both. Measured: the point runs out to -1.58 on the forehand and
comes straight back through -0.44, 0.96, 1.30 on the return, and a single
click goes forehand → carry with nothing after it.

**A THRUST'S WIND-UP HAS TO BE BIG ON SCREEN.** Hauling the hand back "past
the hip" by the numbers put it off the bottom-right corner, and what was
left in the picture was a sliver of blade — a powerful wind-up that nobody
could see. The tsuka is kept large in the lower right of the frame, the blade
level from there toward the centre with the point parked just right of the
crosshair, and the drive does the rest: 0.6 m of travel, the lens punched and
the knees giving when it lands.

**A CUT LIES IN THE SCREEN PLANE; A CUT THAT HITS SOMEBODY DOES NOT.** The
rule this file has carried since the Military Shovel learned to cut is that
tilting the blade toward the camera turns a cut into a stab, and it is still
true — but held perfectly flat the point never goes anywhere near the thing
you are swinging at, and the owner's word for that was that it does not look
like it is slashing anyone. The blade is angled about a third of a right
angle INTO the screen through the whole stroke now (view-space direction z of
-0.52, measured every frame): still sweeping across, still side-on enough to
read as an edge, with the point out where the enemy is rather than level with
your own nose. It gets its own grip for the cut, solved with the stroke.

**THE SWORD'S HEAVY IS A THRUST, NOT A SLAM.** Holding sprint into a charge
turns a shovel into an overhead; on a katana the owner asked for the point
driven straight at what you are looking at with the tsuka coming back toward
your own face. It takes the overhead's slot in the pose system and shares
nothing else with it: its own grip, its own draw, its own drive, and it is
held through the WIND as well, because you have to be able to see what you
are charging. **And it has to be solved so you can SEE it**: pointed dead down
the view axis a thrust is a dot, and the first solve put the blade within
fifteen degrees of the camera's own line and the sword all but vanished on
the frame it landed — the same complaint as the overhead it replaced. The
draw holds it 48° off the axis and it turns to 32° and drives 32 cm forward
as it lands, the point finishing on the crosshair. The tsuka is kept half a
metre out, because a handle that comes at your face is not a wind-up, it is a
camera clip.

**AND THEN THE REEL'S OWN MOVE SET TURNED OUT TO BE UNREADABLE IN A GAME.**
Copying the animation faithfully produced a cross-body draw whose point left
the frame at the cock and came back somewhere else, and the owner's verdict
was "the blade moves all over the place ... I need a clean swing across the
screen". What a swing has to do FIRST is be legible, and legibility is one
property: THE POINT TRAVELS IN A STRAIGHT LINE. The shovel's cut has run
corner to corner through the crosshair since it was laid out and nobody has
ever complained about it. So the katana's point runs (0.86, 0.40) →
(-0.10, -0.02) → (-1.08, -0.42), right to left, the width of the picture,
and a charge runs the same line from (0.82, 0.94) — cocked up toward the top
right out of the idle, so a held heavy reads as a sword about to be swung
rather than as a guard. Faithful to a reference beats invented; legible beats
faithful.

**A MIRRORED STROKE IS NOT A MIRRORED PICTURE.** The obvious way to build the
reel's combination is to flip the second hit, and `mirrorSide` exists to do
it — but it reflects the HAND about the middle of the frame, which is a true
mirror only if the arm is symmetric about that line, and it is not: the
shoulder is fixed off to the right. Measured, the mirrored follow-through put
the point at x = -3.26, three frame-widths off the left edge. So the
combination lives in the LINE instead: three hits, all sweeping the same way,
the first through the middle, the second rising through the upper body, the
third lower, longer and quicker. Three visibly different swings and not one
of them can surprise you.

**AND `landBlade` HAS TO BE TURNED DOWN FOR A SWORD.** It exists so a dig
lands where you aimed, and it does that by TRANSLATING THE WHOLE ARM until
the lip sits on the point — right for a spade, whose stroke is short and
whose line nobody reads, and wrong for a blade whose whole appeal is the
sweep. At full weight it was dragging the authored line apart mid-swing. A
third of the correction, on a short leash, keeps the blade honest about where
you were looking without letting it throw the swing around.

**THE KATANA'S MOVE SET IS THE UE4 REEL'S, POSE FOR POSE.** A second
reference arrived — a first-person katana animation set with every clip
LABELLED on screen — and "make it exactly the same" is a much easier brief
than it sounds, because a labelled reel is an index: crop the label strip at
1 fps into a contact sheet and you have the timecode of every animation in
the video (`idle_breathing`, `block_in`, `block_loop`, `block_out`,
`attack_swing_left_01`, `attack_heavy_swing`, and the rest) without watching
a second of it. Then sample only the seconds that matter, at 10–15 fps, and
read the poses off those. Four things came out of it and all four are
different from the Battlefield reference that preceded them:

- **The idle is nearly UPRIGHT.** Fist in the bottom-right corner, tsuba just
  above it, blade running up and leaning slightly right until the point
  leaves the top of the frame. The BFV carry — blade low and across to the
  left — was a different game's sword and had to go.
- **The guard is HORIZONTAL**, fist at the far left, the whole length of the
  blade running out to the right and off the frame. A shovel guards with the
  shaft across you and the blade high on the leading side; this is not that
  shape at all, so the katana carries its own `KAT_BLOCK_AT`, its own
  `KAT_BLOCK_POSE` and its own `KAT_BLOCK_ROT`, and every other tool keeps
  the shovel's.
- **The cut is a CROSS-BODY DRAW.** The fist drops to the low left with the
  point thrown up and back over the far shoulder, then the blade comes round
  through the horizontal and out past the near hip while the hand travels
  left to right. Scaling the shovel's stroke could never produce that: a
  spade's cut keeps the hand on one side. The katana has its own
  `katCock` / `katMark` / `katThrough`, and because the whole turn is in the
  ARM's roll the sword never rotates in the grip — its slash grip is its own
  carry grip, which is what "the cut is all arm" finally means here.
- And the tips were SOLVED, not eyeballed: point at (0.55, 0.72) cocked,
  (-0.95, 0.10) on the mark, (-1.05, -0.72) through, in normalised device
  coordinates read straight off the reel's frames, all three hit exactly.

**THE KATANA IS BUILT NOW, AND THE SCAN IS GONE.** brandon_grey's "Gothic
Katana Sword" was put in as an exact replica and the owner's verdict was
"it's bad, it's facing the wrong way and it looks horrible" — and measuring
it says why, in three numbers that are all properties of the FILE and none of
which can be fixed from outside it. It was **1.81 m long**, and a sword as
long as the frame is tall reads as a plank. Its blade was a plate of
**constant thickness** — sampled across the width: 4.3, 4.4, 4.5, 4.6, 4.7
mm, with one 3.2 at the very edge — so it had no shinogi, no bevel and
nothing anywhere on it that could ever catch a highlight. And its baked map
was a pale wash that went grey under this moon. `models/katana.js` builds one
instead, the way the lighthouse and the mushroom house are built: 103 cm
overall, a real shinogi-zukuri section, a curve with the edge on the outside
of it, a drawn ito wrap, an iron tsuba and a brass habaki. Same lesson as the
tower — **building it made it exact**, and it is the only way to answer "make
the model look more exciting" at all.

**AND THE SHINE IS GEOMETRY, NOT GLOSS — BUT THE ALBEDO HAS TO GO MUCH
DARKER THAN IT LOOKS ON PAPER.** What makes a blade read as steel with no
environment map is the RIDGE: the shinogi catches the one directional light
as a hard line down the length of the sword and it moves as the blade turns,
which is what a polished edge does. The material only has to stay out of its
way. The trap is that the VIEW-MODEL SCENE CARRIES ITS OWN LIGHTS — an
ambient at 0.9 and two directionals at 1.15 and 0.55, tuned for a skin-toned
hand — so nearly three units of light land on whatever is in your fist. A
0x7d8794 body with a 0xd7dee8 temper line is gunmetal in the abstract and
renders as BONE in the hand; it took 0x2e343d and 0x6a7b90 to get dark steel
with a bright line on it. Read the lights of the scene a thing will actually
be lit by before choosing its colour.

**AND A TOOL AUTHORED WITH THE GRIP AT ITS ORIGIN NEEDS NO GRIP SLIDE.** The
scan wanted `KAT_GRIP_Y` to put the fist on the tsuka, and the charged cock
had to be laid out twice because of it. The built one has the hand at
(0, 0, 0), so the sword turns about the hands in every pose without a special
case. A tool hangs from where it pivots; the cheapest way to get that right
is to author it there.

**THE BOSS FIGHT HAD NO BLOOD IN IT AT ALL, AND THAT IS WHY YOU COULD NOT
READ IT.** "You can't tell what's a successful hit" was not a feedback
problem to be solved with more feedback — it was a bug, and the bug is the
oldest one in this file wearing a new coat: the BEACH'S OWN y = 0 baked into
a system that now runs forty metres under it. A blood drop was deleted at
`y <= 0.02`, an absolute height, so every drop thrown in the bunker was
already below its own ground on the frame it was made and was removed before
it had ever been drawn. `bleedMutant` spawned its burst at a bare
`0.85 + …`, which is chest height on the sand and is forty metres over the
Dealer's head in his own room. And `stampBlood` stamped at 0.035, so what
little survived left its mark on the beach above the roof. The net of it: a
landed cut showed you the sparks off `bossHit` and NOTHING else, which is
exactly what a block looks like — so every swing in that room read as
blocked, which is also the whole of "I keep getting stuck in block when
fighting in the bunker". A drop asks what is under it now (`bunkerFloorAt`,
then the deck, then the sand), the burst comes out of the body's own y, and
a stain takes the height it landed at. THE SAME THREE LINES HAVE NOW BEEN
WRITTEN FOR THE PHYSICS BODIES, THE GIBS AND THE BLOOD: anything that knows
one ground is broken the day the game acquires a second one.

Two things went on top, once it could be seen at all. **Some of the spray
comes BACK at you** — everything else is thrown away down the swing, so at
the wrong angle (him against a dark wall, the blade between) a cut could
still be read as a block, and blood crossing your view is a thing steel never
does. And **the blow that finally breaks his poise bleeds rather than
sparks**: it threw sixteen sparks, the loudest picture in the fight, off the
one blow that had just gone through his guard and into his body.

**A GUARD IS A BUTTON HELD, SO IT MUST BE POLLED AND NOT LATCHED.**
`blocking` was raised on pointerdown and only ever lowered on pointerup, and
a release that never arrives is not rare: the lock goes away to a browser
banner, the tab loses focus, a press that began over the canvas ends
somewhere else. Then the shovel is up across the screen for the rest of the
fight with no way down but pressing and releasing again. `e.buttons` is the
ground truth and it comes free with every pointermove — bit 1 is the right
button — so the guard is now whatever the mouse is actually doing. Losing the
lock drops it, a cutscene drops it, and `pointercancel` drops it.

**THE KATANA IS A THIRD CUTTING TOOL, AND EVERYTHING IT DOES DIFFERENTLY IS
A FIELD ON THE ITEM.** brandon_grey's "Gothic Katana Sword [Dark]"
(`assets/katana.glb`, the blade only, through `gltfpack.py --nodes Blade` at
2048 with its maps kept — 1.55 MB, because looking like the photograph is
the point). It walks through every door the shovels do: `onDig`, its own
`lip`, the shared cut, the shared guard, the shared overhead. What is its own
is declared on `katanaItem` and read by tiny helpers that DEFAULT to the
shovels' behaviour, so a tool without the field is exactly the tool it was:
`dmgLight` / `dmgHeavy` (2 / 3 — `toolDmg`), `windRate` (1.3: full charge in
0.78 s against 1.0), `gore` (1.4 — `toolGore`, remembered on the unit as
`killGore` at the kill because `finishMutant` runs after the hitstop),
`swingK` (0.9), `blade` (the whoosh, the connect and the block are a
sword's), and `alternate` (a light thrown inside 0.9 s of the last comes
back along the other diagonal — the return stroke that was rightly cut for
the shovel is the katana's whole vocabulary). It spawns under the cliff
past the drain, where the Military Shovel used to lie. (That spawn is GONE now — see
"THE KATANA BY THE DRAIN IS GONE" below; the dojo's stand is the only one.)

**A SCAN MAY CARRY ITS OWN 0.01, AND YOUR AXIS FIT MAY BE IN THE WRONG
FRAME.** Two mistakes in one build. The shovel's scan arrives in raw
centimetres and its wrapper scales by 0.01; this one carries the 0.01 INSIDE
its Sketchfab .fbx node, so a second 0.01 on top made an eighteen-millimetre
sword whose world scale printed as zero and whose in-hand bounds collapsed
to a point. And the principal-axis fit was first done "in the wrapper's
frame" by walking up from the mesh to the first ancestor with scale 0.01 —
which found the SCAN'S node, not mine, so the fit ignored the root's
rotation and the quaternion was wrong by that rotation. Find your wrapper as
the parent of the scan's root node, by name. Then: an axis-aligned box says
nothing about a blade lying on a diagonal in its node frame (85 cm "wide");
a principal-axis fit over the vertices gives length, width and thickness;
the thick end (2–4.5 cm across handle and guard against a 5 mm blade) is
the handle; the thinner side across the width is the edge. Rows of the
rotation are the scan-space vectors that become hand x, y, z — `[W; -L;
-T]` here — and the offsets re-centre the blade's own axis on the mount
with the point at -0.21 like every other tool's. It is 1.81 m long because
that is how long the thing is.

**LIGHT BY HOW IT WAS THROWN, NOT BY WHAT IT TAKES.** `hurtMutant` decided
"light" with `dmg < 2`, which was the same thing while every click did one.
The katana's click does two, so under the old test its every click was a
heavy: three poise a swing, no chance of meeting his bar, a stagger every
third click. `P < MUT_HEAVY && !digOverhead` now, in both places. The
blade's advantage is the damage, not free staggers.

**SPARKS ARE FOR STEEL.** A cut that went into him threw six drops of blood
under `bossHit`'s shower of sixteen sparks, so every landed blow read as the
bar being met rather than the man being opened — the owner saw sparks and
nothing else. `bossHit` takes a `flesh` flag: sparks on a block and a parry,
four off the bar on a stagger, none at all on a cut, and four times the
blood thrown from the height the blade landed with a stain under it.
Measured: 24 drops on a click, 36 on a charge, against 6 before.

**THE RIPOSTE IS A MULTIPLIER, AND THE BEAT WAS TAKEN BACK OUT.** A version
of this file argued the opposite — that a parry buying double damage was
"a number", and that what Sekiro and Lies of P have is a moment the game
throws for you — so the blow on a stunned man was followed, without a
press, by an automatic drive of the blade into him. The owner's verdict on
playing it: take it out, and he feels easier now, which he should not.
Both halves were true. A follow-up that plays itself takes the hands in
the middle of an exchange, which is the one thing a fight must not do; and
three free points off his bar every parry is a straight difficulty cut on
the one fight in the game. What a parry buys is a swing YOU throw, worth
two. `riposteT` and its gates in `attackAction`, `startWind` and
`katStabbing` are gone; `hurtMutant` keeps the doubling and the prompt.

**AND A PUNISH WINDOW IS A RATIO, NOT A LENGTH.** The same pass separated
his recoveries by a factor of five — 0.26 s on the quick side swing against
1.10 on the held overhead and 1.30 on the lunge — and the read that buys
(which swing to answer) is worth having and is kept. But it bought it by
making the two slow ones very long, and a recovery is DEAD TIME: a second
and a third of him standing there after every held overhead is two free
swings, so the fight got slower and easier at the same time as it got more
legible. They are pulled back in (0.22 / 0.50 / 0.82 / 0.95) and `aggr`
goes to 2.20; the ratio, which is the part you play against, is nearly
untouched. Measured over a minute at fighting range against a passive
healed player: 44 swings and 34 damage before, 48 and 40 after — and three
fewer points off him on every parry. **If a change makes something more
readable and less dangerous at once, price the second half.**
And `guardTick`: every block already took a third of the
bar and nothing said so until the guard dropped; the bar flashes white on
the blow now (`#stamina.hit`, re-triggered by removing and re-adding the
class with a reflow between), so the third that went is a thing you watched
go.

**A FOUND THING ON A DARK FLOOR NEEDS A POOL OF LIGHT — AND A LIFT IS NOT A
SPOTLIGHT.** When the case spills, the shovel's glint is moved over its
middle, its `shinies` entry is given the scan's materials to lift (they
were not there when the shine was added — the scan lands over the network,
so `mats` was empty and the lift had nothing to lift), and an additive halo
disc is laid on the floor under it, removed when it is taken. The first
pass then drove the lift itself at strength 3.4 and lift 1.6, whose product
is 5.4 — over one on every emissive channel — and the tool came out of the
case as a flat WHITE cut-out lying among the planks, which is the exact
failure this file already warns about twice for a dark textured scan. The
big glint and the halo are what say "found thing"; the metal only has to be
lifted enough to read as olive drab rather than as a hole. 2.6 and 0.30.

**AND THERE IS NO ARENA.** The first version penned him thirty metres from
his mark and forty seconds of holding S walked away from the last boss in
the game — measured: 226 m, one swing thrown, four damage taken. He is
faster than a sprint (`speedK` 1.42 on 4.6 against your 5.71) and he does
not stop. Measured after: standing still, 26 swings and 29 damage a minute;
walking backwards for forty seconds, 11 damage; sprinting away, he holds
6 m and never loses you. **A boss you can walk away from is scenery.**

**AND THEN HE HAD TO BECOME A SOULS BOSS.** The first build fought
correctly and read as a creature swinging near you; the owner asked for
swings you can see coming, hands that actually connect, and something much
harder and crazier. Five things, and the first one is the one that made the
other four possible:

- **A TELL IS MEASURED IN SECONDS OF VISIBLE APPROACH, NOT IN `wind`.** The
  honest number is how long the claw is travelling in at you before it
  arrives, and it is what a player actually reads. Measured: 0.47 / 0.32 /
  1.05 / **0.23** against a 0.20 s parry window — the grab was a coin toss.
  Every startup is longer now and the shortest is 0.33; the pounce is 1.15.
  **He is made harder somewhere else entirely**, which is the Dealer's own
  rage note said plainly: the startups are what keep a boss fair, and
  aggression, chains and a gap-closer are where difficulty is supposed to
  come from.
- **A COMBO YOU CANNOT HOLD IS A COMBO YOU CANNOT BLOCK.** `blockMutant`
  takes `BLOCK_COST * 1.35 * reachK` — 0.46 of the bar per blow, which is
  TWO AND A FIFTH BLOWS to an empty bar. A boss who throws four-hit strings
  is then a boss whose strings break your guard in the middle and you eat
  the rest, which is the whole of "not smooth to block". `kind.blockCost`
  and per-swing `guardK` are the two knobs: an ordinary claw is 0.26 of the
  bar and the pounce is 0.55, so you hold a string and then you have to do
  something else. Measured over a minute of holding the guard: phase one 21
  blocked and 8 through, phase two 10 blocked and 20 through.
- **A POUNCE THAT WALKS ITS OWN WIND-UP IN IS NOT A JUMP.** The fight AI
  closes through every startup at two thirds of a run — the pack's own
  answer to "I back up and never get hit" — so he arrived at the edge of his
  reach before he had left the ground and then "jumped" the last metre.
  `hold` keeps him where he is for the whole startup: he stops, rears, and
  crosses the ground all at once. **And the travel has to be FINISHED by the
  contact frame**, not started at it: run from the strike onward he was
  still 3.07 m away when the claws came down and missed by 1.48. `LEAP_AIR`
  is the flight, in the last of the coil. **And its `reach` must be inside
  what it can actually cross** — at 4.20 against a 3.6 m leap he threw it
  from ranges he could not close and his signature move whiffed.
- **THE ARM THAT IS SWINGING IS THE ARM THAT GETS AIMED.** A man with a
  crowbar has one and there is nothing to choose; a thing that mauls with
  both has two, and correcting the right shoulder on a swing the left claw
  is leading puts the wrong hand on your chest. `aimLimb` takes whichever
  claw is nearer. With that and `kind.aimK` (a shoulder on a two-metre arm
  may reach further round than a man turning into a bar swing) every swing
  now lands inside 0.15 m of the chest at every range from 1.6 to 3.4 m.
- **HALF HIS HEALTH, AND HE IS NOT THE SAME THING AFTERWARDS.** The single
  most useful thing a boss can have: it turns one fight you solve once into
  two and it tells you, with a noise you cannot miss, that you are winning
  and that it is about to get worse. It is an OPENING and not a cutscene —
  he is stopped and wide open for two seconds and you keep your hands. What
  changes is everything between the swings and nothing about the tells.
  **And turning the busy-ness dials bought almost nothing on their own**:
  aggression up and cooldowns down took him from 22 swings a minute to 13,
  because the moves he now favoured were his two slowest and each threw him
  past you and cost him the ground back. What makes a boss relentless is
  that a swing leads STRAIGHT into another swing, so the CHAIN
  probabilities go up and the pounce — which chained into nothing in the
  first half — comes down and keeps going.

Measured at the end, against a passive player at fighting range: phase one
43 swings and 40 damage a minute, phase two 47 and 41. The Dealer is 48 and
40, and this one also has a move that takes two of your four.

**`near` WAS ABOUT THE LAST SWING, AND THE ORBIT IS ABOUT THE LAST SWING
TOO.** That is the whole bug, and it is a feedback loop rather than a number
being wrong. `near = dist <= A.reach` uses whatever swing it happens to be
holding; `flankDir` rings it at `A.reach - 0.3` off the SAME swing; and the
separation and the circling put the equilibrium orbit a little outside that.
So a creature whose last swing was its SHORTEST settles into a circle just
beyond its own reach, is never `near`, never enters the branch that picks a
swing, and therefore never gets a different reach to be measured against.
Traced: orbiting between 2.80 and 3.03 m holding a 2.80 m swing, walking
sideways, for half a minute at a time.

Two fixes, and they belong to every creature and not just to him:

- **Being in range is a question about the CREATURE, not about the last
  thing it threw.** `u.maxReach` is the longest swing it owns, worked out
  once at build, and `near` and the token hand-out both ask that.
- **And the draw is over the swings that can actually reach you.** Anything
  whose reach falls short of the current distance is out of the hat, so it
  cannot roll its shortest swing at three metres, throw it at the air and
  fall back into the same orbit. If nothing can reach it takes the longest
  and closes the last of the ground with that swing's own lunge.

Measured after, hands-off, five minutes, nothing touched: **207 swings (41 a
minute), 189 damage (38 a minute), worst gap 3.9 s.** Before: 36 swings and
a 32-second stall. The pack and the Dealer both still fight — 27 swings a
minute between the three of them, and the Dealer's four all still land.

**A DIRECTIONAL STEP, ON SPACE.** Before it the whole answer to a swing was
block, parry or walk backwards — three things, all of them facing him, and
the walk backwards is not really one, so every exchange had a single correct
input. The step is what turns that into "read the tell AND choose where to
be": his lunge is stepped and his side swing is parried, and neither is the
other's answer any more.

- **It takes jump's place while a fight is live, and only then.** Space is
  the only key the left thumb can reach with four fingers locked on WASD and
  the pinky on shift, and in a fight every one of those is committed; and
  jump is worthless in the one room where the step matters, which is a flat
  steel box. `inCombat()` is deliberately narrow — a woken thing inside ten
  metres — or a shovel in your hand would cost you jump for a kilometre of
  walking.
- **No input is a BACKSTEP.** A man with nothing pressed who hits the button
  wants to be somewhere that is not here, and back is the only direction
  that is true of whatever is coming.
- **The step owns the velocity while it runs**, so nothing held on WASD can
  steer it half way through — a step you can turn mid-flight is a sprint. It
  is fast at the front and eases out at the back, and it goes through every
  clamp exactly like a walk, so a step into a wall stops at the wall.
  Measured: 2.0 m in 0.30 s against 1.0 m in 0.5 s of walking.
- **The near miss is the feedback.** I-frames alone are silence — the blow
  simply does not arrive and the player cannot tell a dodge from a miss — so
  a blow that goes through you inside the window is HEARD going past, low
  and panned off to one side, with a beat of hitstop and a pull on the lens.
  Measured: the window is 0.185 s and a blow at 0.200 lands.
- **It comes out of the same bar as a block and a sprint**, so a fight you
  spend rolling out of is a fight you cannot then back out of; and there is
  a cooldown, because a step you can mash is a step that never has to be
  timed. That is the parry's own argument.

**A GLINT YOU CANNOT SEE IS NOT A GLINT.** Every shine in this game is
depth-tested, which is right for a shell on an open beach and wrong for the
one moment a shine exists FOR: the Military Shovel lying among a dozen planks
and four table legs on a steel floor, where the thing hiding it is the
wreckage that revealed it. `addItemShine` takes `through`: a SECOND sprite
that ignores depth, bigger, much fainter, drawn last, breathing on its own
slower count — so a plank across the tool dims the mark instead of deleting
it, and with a clear line of sight the two read as one brighter glint. Two
sprites rather than one depth-ignoring sprite, because a shine that never
occludes at all reads as a decal pasted on the lens. It is opt-in and set in
exactly one place: a glint showing through a cliff would be the wrong thing
everywhere else.

**AND IT MUST LAND IN THE ROOM.** The equipment case stands 0.89 m from the
+x wall and the spill threw the Military Shovel 0.9 to 1.4 m down a fan of
headings: measured over four hundred spills, **more than a quarter of them
put the prize outside the room** — through forty centimetres of concrete, out
on the sand over the roof, gone for the rest of the game — and a third of the
rest put it inside the furniture. The heading the break threw it is still
what is asked for first; it is simply no longer the last word. `spillSpot`
walks out from that heading, alternating sides and then closing in, and takes
the first place that is inside the walls and on floor a body could stand on —
the room's own walk grid already knows what is furniture and the room box
already knows where the walls are, so this only has to ask them in the right
order. Measured after: 0 of 500 outside, 0 of 500 in furniture.

**AND A TOOL HANGS FROM WHERE IT PIVOTS.** Sharing a rest pose is not enough
to make two tools hang alike: the Military Shovel's model is slid down inside
its group by `MIL_GRIP_Y` so the D-handle sits on the mount, and the sand
shovel was never slid, so with both in the same rotation they sat 28 cm
apart. Worse, the charged cock was laid out for a tool that turns about its
GRIP — swing one about its neck through those angles and the blade leaves the
top of the frame, taking the full-charge glint with it. `SAND_GRIP_Y` gives
it the same treatment, and the slide comes back out for the guard and the
overhead, which were both laid out on the neck pivot. Measured: 2.2 cm apart
at rest, and the glint back on screen at full charge.

**AN AUTHORED SWING IS A SWING AT THE AIR.** It lands wherever the arm
happens to put it, and whether that is anywhere near YOU depends on how far
off you were standing, which way he was facing and which of six clips came
up. Measured with him squared up at 1.3 m, his side swing's own contact
frame left the bar 1.78 m from your chest — so half his blows passed a foot
wide, the guard was never met by anything, and the fight felt like it was
happening beside you rather than to you. `aimBar` is the same idea as
`landBlade`, which puts the player's own blade on the crosshair: **the
animation says WHEN and the correction says WHERE.** Two parts, because the
shoulder alone cannot cover most of two metres without becoming a different
swing — a yaw that turns his body into the blow, then the shoulder for what
is left, which is mostly height. Both clamped, both on the same ease, so a
swing thrown from too far out still misses, which is what keeps backing away
worth doing.

| | bar to chest before | after |
|---|---|---|
| the overhand | 0.33 m | 0.15 m |
| the horizontal | 1.78 m | 0.23 m |
| the wind-up | 0.85 m | 0.05 m |
| the lunge | 1.16 m | 0.11 m |

Three things it needs. **The yaw goes on the MODEL, never on `u.g`** — the
group's heading belongs to the AI and to every distance test in the fight,
and a correction written into it accumulates frame on frame. **The bar's own
hitbox reads bone world positions**, so it follows the correction for free
and the picture and the blow cannot come apart. And **the world-to-local
turn must come from `getWorldQuaternion`**, not from inverting `matrixWorld`
and reading the rotation off that: the model is scaled to the creature's
height, `setFromRotationMatrix` on a matrix with scale in it is not a
rotation, and the arm flew far enough that the measurement read 244468
metres.

**A SWING THAT IS NOT IN THE TABLE MUST NOT TAKE THE FRAME DOWN.**
`u.atk[u.st.swing] || MUT_ATTACKS[u.st.swing]` returns `undefined` for a unit
whose swing was never set or names a clip its kind does not own, and the next
line reads `A.wind` off it — an uncaught TypeError inside `animate`, which is
the whole game, once per frame for as long as the state lasts. `swingOf`
falls back to one the creature definitely has.

**POISE IS A POOL, NOT A COUNT.** It was three light swings to rock him and
a charge rocked him outright, so the answer to the first boss was to hold
the button: every heavy was a free stagger. Now every blow SPENDS from one
pool — a heavy spends three, a click spends one — and what is left grows
back (`poiseBack` 1.6/s) once you have left him alone for `poiseWait`. Eight
points is three charges in a row or eight clicks. **The parry is the
exception and always was**: a stunned man is past the whole human branch, so
reading the tell is the one thing that opens him up on demand, which is what
a parry should be worth. Measured: 3 clicks became 8, one charge became 3,
and the stagger itself is 0.23 s instead of 0.32 (`recoilK`) — still the
prize, no longer two free swings. If a poise break lands mid-swing it must
skip the "committed" shrug or the break is wasted on the one blow that
earned it.

**ONE GRIP FOR BOTH SHOVELS.** They already shared the cut, the overhead and
the guard; holding them differently at rest was the last thing that made
the sand shovel a different tool, and it made the hand jump every time you
scrolled between them. `restRot()` is `VM_MIL_REST_ROT` for everything now.
`VM_REST_ROT` is not gone — it is the DIG grip, which is what the guard
turns back into on either tool, and only the scan needs the neck shift for
it because the built shovel already pivots there. Both read
[-3.142, -0.483, 0.483] at rest and [0.70, 0.35, 0.32] on the guard.

**A BLOCK IS SHORT AND VIOLENT, NOT LONG AND HEAVY.** A tenth of a second of
frozen world under a soft spring read as the blow SHOVING you. The freeze is
shorter (0.085) and everything round it is harder: the spring driven half
again, twice the sparks, the knee dipping, and the word off the screen
before you finish reading it. The spring itself went from 3.26 Hz to 4.03 at
the same damping ratio — it still rings three times, it just rings and is
done. Anything you do four times in an exchange wants snap, not weight.

**BOTH SHOVELS CUT.** The stroke was the Military Shovel's alone. Nothing
about it is the scan's: `VM_SLASH_ROT` is *identical* to that tool's own rest
grip, which is "the cut is all arm" made literal — so `slashing()` widening
to any dig tool moves the poses, the timing, the trail and the whoosh across
whole, and each tool keeps its own grip through `restRot()`. The overhead was
always shared.

**WHAT A BLOW ON A BOSS FEELS LIKE.** Everything else on the beach is
cleared out of the way; he is the fight, and the difference has to be in the
hands. `bossHit(P, broke)` is the confirm on top of the ordinary one — twice
the frozen time, the guard spring driven, sparks off the bar, the lens
punched, `sfxSlam` under it — and the POISE LADDER is what makes it read:
0.085 s on the first light, 0.085 on the second, **0.155 and a knee-dip on
the third**, the one that finally moves him. You can feel the count. A
charge skipped all of it at first, because it never entered the light
branch — the one blow that should land hardest landed softest.

**AND A BOSS NEEDS A BLOW YOU ARE AFRAID OF.** The fair one to make it is
the one you can see coming from furthest away: `dHold`, a second of bar over
his head, takes TWO of your four. Per-swing damage (`A.dmg || kind.dmg`) is
the whole mechanism. With eighteen health, shorter recoveries on the quick
swings and `aggr` 1.45, a passive player takes 39 damage a minute off 30
swings — and the way through is still the parry: five ripostes.

**AND HE READS YOUR WIND-UP — WHICH MEANS BREAKING HIS OWN SWING.** A charge
held in his face is answered: he steps out of the arc (the walk clip at a
NEGATIVE rate, so his feet go where he is going, and he keeps facing you) or
the bar comes up. The first version only allowed it while he stood idle and
fired 15 % of the time — and the measurement said why: **he is mid-attack 78 %
of the time**, so the window almost never opened. He can now break out of the
FIRST HALF of his own startup, before the commit, which is the exchange the
fight wanted: charge as he winds and he backs out and answers; charge late and
he is committed, so you trade. The commit is what keeps his tells honest and
is untouched. Measured: 58 % of charges answered, 11 dodges and 3 guards in
24. A block is his TURN, too — he comes off it into a strike (`cool` 0.10)
rather than standing there.

**THE BLOW IS WHERE THE WEAPON IS, AND HE HAS POISE.** Third pass on the
Dealer, after "stun-locked by light hits", "swings that don't look like
swings then you get hit", "the taunt hitbox is bad". Four things:

- **His strike is tested on the BAR** (`dealerBarHit`): six points from the
  grip out along the forearm's line to the tip, against a segment from your
  hips to your head, over the WHOLE active window, and only inside a cone in
  front of him. The pack lands a hit on a feet-to-feet distance at the first
  active frame with no direction in it — right for a thing with two-metre
  arms whose swing you learn by count, wrong for a man with a crowbar you are
  meant to watch. His `reach` came down with it (1.75–1.95 for the swings; a
  bar reaches two metres, not two and a half) and the lunge and the step in
  the overhand close the rest.
- **The startup is the swing you see.** `mutClipTime` squeezes the clip's
  wind-up into `wind`, and at 0.30 s the side swing's second of clip ran at
  three times speed — a blur, then you were hit. Every startup now runs its
  clip near real time (0.52–1.08 s).
- **Three lights to stagger him, and a guard of his own.** `kind.poise` (3):
  a light swing takes its point and does not move him until the third; only
  a charge or the overhead rocks him at once. `kind.block` (0.36): a light
  swing thrown while he stands ready and facing you meets the bar — steel on
  steel, your tool jars, a beat of freeze, and he holds the `block` clip
  0.46 s before he comes on. The parry is untouched and the riposte still
  doubles: that is the fight. `fidgetK` / `fidgetGap` cut the between-swing
  bark to a fifth — a man does not roar at you.
- **THE BEACH DOES NOT REACH DOWN THE HATCH.** Every distance in the fight
  code is x and z. The three pack crabs followed the player to the lid, stood
  on the sand over the roof, and bit him through forty metres of earth — that
  was most of the "hit boxes are bad": damage landing while the Dealer stood
  idle. Anything that is not `kind.solo` stands off while `inBunker`, and so
  do the crabs. Measured: 27 hits a minute from 15 swings before, 0 hits
  while he was not swinging after.

**THE CUT IS A STRAIGHT LINE.** The first cuts rolled the blade over the top,
from pointing up on the near side to pointing down on the far side, and with
the pivot at the grip that is an arc: the tip rose over the upper middle
before it came down. The geometry is the lesson: a roll of Δθ through the
strike bulges the tip off its chord by L(1 − cos(Δθ/2)), and L is the whole
blade, so a straight line needs a SMALL roll — the blade already pointing
down the diagonal at the cock and turning only ~0.7 rad through the cut —
with the hands doing the travelling. The lip is across the tip, so it sweeps
a broad straight band. Both cuts run the same line, the heavy corner to
corner and the light shorter, and the numbers were SOLVED in the pane
(`__solve`: fit `side` and `lift` so the lip's middle lands on a target
screen point, then check the interpolated quarters), not guessed: the heavy
runs (0.86, 0.60) → (0, 0) → (-0.60, -0.76) at 16:9 and its quarters read
(0.54, 0.40), (0.31, 0.23), (0.13, 0.10). The hands are just off the right
edge at the cock, which is the price of a blade as long as the frame is tall.

**THERE IS NO BACKHAND, AND A LIGHT CUT IS A CLICK.** A backhand on the
second click was built — the forehand mirrored about the middle of the frame
(`mirrorSide`), leaving from the far hip where the first cut finished — and
cut on the owner's word: two cuts in two directions inside half a second read
as flailing, and the light cut is the swing you make most. It is right to
left every time, so you know where the blade is going before you click. The
light cut also ran a third quicker than the sand shovel's click and was
called too fast: it is the same 0.44 s now (`swingSecs`) — with the blade
crossing the whole frame there is more to see than in a chop, and it needs
the time. The heavy stays quick for a heavy (0.69 s against the chop's
1.24), because a katana is not a sledgehammer.

**THE GLINT IS A SPARKLE, AND IT MOVES LIKE ONE.** The first twinkle sat on
the tip and jittered — a lamp with a loose contact. Now the moment the charge
tops out the light RUNS the length of the cutting edge from the root to the
tip (`GLINT_SWEEP`), big and bright, and arrives; then it holds, breathing
slowly and turning slowly, and every half second or so on an irregular count
it POPS — a sharp brightening and a flick of spin, gone in a tenth of a
second — which is what a highlight does when the hand holding the blade
trembles. The texture is the drawn one: a hot core, four long tapering rays
and four short diagonals, as gradient strokes so the rays fade rather than
end, at 96 px so the taper survives the retro downscale.

**THE GUARD IS THE SAND SHOVEL'S, ON EVERY TOOL.** Held scoop-up, the
Military Shovel's block put the bar the wrong way up with the blade on the
wrong side, and the owner asked for the sand shovel's back. As the guard
comes up the tool turns back into the dig grip (a quaternion SLERP — an
Euler lerp across the flip swung it through the floor) and the arm is
shifted so the NECK sits where the sand shovel's does, since that tool
pivots there and this one pivots at the grip. Measured: both bars span the
same stretch of the frame. The overhead keeps the neck pivot too — the slam
was laid out on it and approved — so the model slides down the mount on the
overhead's own grip blend, the lip markers riding with it, as the hands
change to a two-handed hold.

**THE TRAIL'S FIRST SAMPLE FILLS EVERY SLOT.** The strip draws a quad from
slot 0 to slot 1 as soon as there is one sample, and slot 1 still held the
last point of the PREVIOUS swing. On the chop that point was next to the
blade and nobody saw it; on a cut that finishes at the far side of the frame
it was a ribbon the width of the screen on the first frame of the next one.

**THE GUARD BOUNCES, IT DOES NOT RATTLE.** A blow stopped on steel used to be
a decaying sine on `parryGlow` — loudest at the start and quieter after,
which is a rattle. `guardShock` is a real spring (stiff, lightly damped) that
the blow DRIVES: it overshoots, comes back through and settles, three visible
bounces on a parry and half that on a block, and it knocks the tool across
you as well as up. Sparks come with it — eighteen additive points in
`vmScene`, pooled, thrown from `trailTip`, warm because struck steel is — and
a solid hit drives the same spring, so the weight of a landed blow and the
weight of a stopped one are the same language. A parry's freeze went to
0.19 s: a parry that only made a noise reads as a lucky block, and a fifth of
a second of the world stopped with the sparks hanging in it is the game
telling you that you did that on purpose.

**THE OVERHEAD IS A SLAM.** Both hands past vertical and drawn back, a hang
at the top, and then a QUARTIC drop — not the cubic the other swings use —
so it covers the last half of the fall in a fifth of the time. It lands
like it: the longest freeze of any swing, the biggest trauma, the lens
punched, the CAMERA dropped ten centimetres and let back up (`slamDip`, your
knees, not the shovel — applied around the scene render and removed, like
`hitRoll`), the guard spring hammered, sparks, `sfxSlam` (a sub that hits and
a crack over it), and a burst of sand off the landing point whether or not
there was anything there. **AND FULL CHARGE SHOWS ON THE BLADE.**
`tipGlint` is a sprite parked on `trailTip` every frame — so it rides
whichever tool is in hand — that TWINKLES while `windFull`: a smoothed random
flicker in size and brightness, which is what a highlight on an edge does and
a lamp does not. `sfxWindFull` was already the ear's version of this; a charge
with no full mark is a charge you hold too long every time, and now you can
see it as well as hear it.

**A BLOCK COSTS WIND; A PARRY DOES NOT.** Holding a shovel across a blow
that hard takes something out of you, and it comes out of the bar you run
on — so a fight you spend blocking is a fight you cannot back out of, and
timing it instead costs nothing. That is the whole argument for learning the
tell. `BLOCK_COST` is a third of the bar per blow stopped; at empty the guard
drops, `gaspOut()` puts a breath through your teeth, and the right button
refuses to raise it again until a third of the bar is back. The gasp fires
ONCE per emptying — one on every press while the bar is flat is a stutter,
not a body.

**THE GUARD, AND THE PARRY.** Hold right and the shovel comes up across
you; a strike that lands on it does nothing at all. The first `PARRY_WINDOW`
(0.20 s) after the press is a parry instead, which cancels the attack and
puts `crabState.stun` on for 1.7 s. `PARRY_COOLDOWN` (0.55 s) is what makes
that window mean anything: without it the window opens on every press, so
mashing right click parries everything and the timing is worth nothing.
Mashing must never beat reading. Blocking is untouched by the cooldown — the
guard still stops the blow, you just do not get the stun — and landing a
parry clears it at once, so a win lets you act on what you earned. `blockStart` is measured from the PRESS,
not from whether the pose has settled — committing to the timing is the
skill, waiting for an animation is not. The two sounds must never be
confused: a block is a dull wooden knock, a parry is a struck-steel ring,
and that difference is the whole mechanic.

**A view model at -0.22 is behind the near plane.** `vmCamera`'s near is
0.01 and the arm rests at -0.62; pulling the guard in to -0.22 did not read
as "close", it made the shovel vanish. -0.56 and out to the leading side is
the pose that reads.

**Right click is the guard and NOTHING else.** A left button held under
`WIND_TAP` when the right came down left its wind-up latch pending; it fired
`startWind()` under the guard, and letting go of the left button landed a
heavy out of a block. The right-press clears the latch every time,
`startWind()` refuses while `blocking`, and the click handler ignores any
button but the left and any click made under a guard.

**FOUR SWINGS, DRAWN, NOT SCHEDULED.** One overhand on one clock was read
in two exchanges: the guard went up on a count. `MUT_ATTACKS` carries four —
the overhand, a fast swipe, THE HELD ONE (a second of hang at the top, so a
guard raised on the first count is a block, not a parry) and a lunge that
covers ground through its strike — each with its own startup, reach and
measured contact frame, and the pick is weighted random after the first
swing of a fight, which is always the overhand. A swipe chains into the
overhand (`chain` / `chainP`), once, with the second startup already under
way, so a parry is not the end of an exchange. Between swings it circles
(`strafeL` / `strafeR`, `MUT_STRAFE`) or steps back into the lunge, on a
cooldown drawn from a range. THE CHAIN IS DECIDED ON THE STRIKE, not at the end of the recovery — by
then the blow's own knockback had you out of range every time and it never
fired once — and the follow-up steps in through its startup. POISE: a plain
click into the last 45 % of a committed startup takes its health and does
not break the blow; a charge, a parry or a throw always does. It commits for the last fifth of every startup
— the turn stops — which is the timing a sidestep should have.

**ONLY ONE OF THEM MAY SWING AT A TIME, AND THE TURN IS HANDED OUT.** Three
tells at once is not three times the fight, it is no fight: nothing to read
and no answer that is not luck. `mutToken` is given, once a frame, to
whichever is in range and has gone longest without a swing (`st.wait`).
Letting them GRAB it instead was measured and was wrong: a cooldown scales
with `windK`, so the small fast one took nearly every turn and the big slow
one swung twice in a minute. Handed out, sixty seconds shares 11/10/7 with
zero frames of two swinging. Anything that cannot use the turn — stunned,
rocked, dead, or wandered out of reach — gives it back. The step back keeps
the turn through it and does not swing without it, which was the one path
that used to slip past. `mutSeparate()` pushes them off each other or the
three converge into one silhouette with six arms.

**AGGRESSION IS THE COOLDOWN, AND THE SPRINT MUST NOT STOP WHEN THE TAKE
DOES.** They stood about between swings; the gap between turns is a fifth of
a second now, scaled by `kind.aggr`, and the ones without the turn circle IN
to just inside their own reach rather than holding a polite ring, so backing
away from one is backing into another. The red one hits for TWO — you have
three — which is fair only because its startups are the longest thing in the
fight and its recovery the most punishable; the dark one chains twice, three
swipes on the end of each other. Thirty-two swings a minute, split 14/10/8,
one tell at a time. And they come through the cutscene at nearly twice speed,
so handing back at their walking chase speed was a visible gear change at the
exact moment that had to look like nothing happened: `st.sprint` carries it
over and decays across the next second and a half.

**"I BACK UP AND NEVER GET HIT" IS FOUR BUGS, NOT ONE.** (1) A startup that
stands still is a startup you outrun by holding S — they walk the wind-up in
now, at two thirds of a run, and stop only for the last fifth, which is the
commit. (2) At 4.1 the big one made 3.5 against a 3.4 walk; base speed is 4.6
and nothing is slower than you. (3) CIRCLING IS NOT CHASING: it closes at a
metre and a half a second while you retreat at three and a half, so a
creature that kept orbiting lost ground every time — it breaks off past reach
+ 1.5. (4) Every swing still costs ground (advance at two thirds, stand
through the recovery), so past eight metres a straggler is not fighting, it
is REJOINING, and it does that at 1.4x. Holding S for forty seconds went from
free to eight damage, eight dashes and most of the wind bar. `MUT_DASH` is
the closing burst at 8 m/s — faster than you can sprint — and it ends in a
swing, so a gap you open by running buys one exchange, not an exit.

**THE RIPOSTE IS WHAT A PARRY IS FOR.** A blow landed on one you have just
parried counts DOUBLE. Without it a parry only bought time, and time is not a
reward; with it, reading the tell takes half a seven-health creature off in
one swing. FEINTS are the other half: it throws the startup, gets most of the
way through and does not swing. There is no way to read that but to watch the
arm, which is the point — a tell you can answer on a stopwatch is not a tell.

**FIVE HIT POINTS IS THE DESIGN.** A light swing takes one and a charge takes
two, so it is three heavies at best and five exchanges at worst, and the free
heavy a parry buys is the whole loop — read the tell, take the stun, wind all
the way up, land it. Two would have made the parry a nicety. `MUT_STUN` (2.1)
is longer than a crab's for the same reason: what a parry buys has to be
worth going for. It hits for ONE, not two — `MAX_HP` is 3 and the danger is
meant to be its reach and its pressure, not two-shot deaths.

Everything else is the crab's shape: wake, roar (it does not move through it,
which is the beat that says what the rest of this will be), close, and the
three outcomes on the active frame. Four things particular to it: it faces
+Z after export, so `rotation.y = atan2(dx, dz)` with NO `+ PI` (the crab's
front is -Z); `skinnedBounds()` is the only measurement of it that means
anything; it is REMOVED from no list when it dies — a body goes down and
stays down, and gibbing a humanoid the way the shovel gibs a crab would be a
different game; and `damagePlayer` asks `nearestFoe`, not `nearestCrab`, or
a blow from this one knocks you away from a crab 300 m back up the beach.

**ONE GAIT FOR EVERY TRAIL.** `FOOT_SIDE` (0.26 m off the line, each foot
on its own side — a clear zigzag, left well left and right well right; at
0.16 the owner still read the trail as a line), `FOOT_STRIDE` (0.66 m) and
`FOOT_TOE` (0.12 rad out), off a photograph of a walk along a beach. The player's own prints (`stampFoot()` and the stride gate),
the trail behind the spawn to the drain (which used to wander on a sine
and stride 0.8), and the campsite trail all use them — a trail with a
different spacing reads as a different animal. The print quad is 0.31 m
across: a foot is wider than it looks.

**A thing you set down is the SIZE YOU FOUND IT.** `dropEquipped()` built
the world model by cloning the VIEW model, which is scaled and posed for the
hand — the shovel's is 0.48, and everything `holdable()` makes carries
whatever scale it was given — so a shovel you dropped came back half the
shovel you picked up. It clones `inspectModel` now: the object at the size
it was authored, and `inspectSetModel()` guarantees its own transform is
identity (it scales a wrapper, never the model), so it clones clean.

**A parry plays `assets/poise-broken.m4a` on top of the ring** (via the
`poise` sample bank) — it is a ripped Elden Ring effect the owner supplied,
so it is NOT redistributable and is credited as such. The block got heavy:
a sub thump under a quarter-second of low body, a mid crack through a
waveshaper, and the dead steel clank kept on top so it never reads as the
parry.

**A claw thrown far enough to read will shear.** The first wind-up put the
lead claw through 83 deg at the shoulder on top of a 72 deg swing and a roll,
and the skinning stretched it into a blade. The pose is worth less than the
silhouette: at about two thirds of that amplitude it still reads across a
beach and the shell holds together. And the claw has to ARRIVE on the contact
frame — the first build peaked at f12, three frames after the damage, so the
hit and the picture of the hit were 100 ms apart.

**AND THE GLINT'S LIFT SWAMPED THE ONE THING THE PROP IS FOR.**
`addItemShine` raises the emissive of every material under it, which is
right for a dark scan and wrong for a jar whose whole point is that it is
BLUE: at the stock lift the glass, the blood and the label came up together
and what stood in the sand was a pale bottle. `lift: 0.3`. The sprite is
what finds it in the dark; the lift only has to keep it off black.

**WHAT A THING DOES IS NOT A FOOTNOTE.** "10% Stamina Increase" was 0.62rem
and half-transparent under a name twice its size — the one line on the
screen carrying a mechanic and the easiest to miss on it. Body size, white,
and ruled off above and below so the eye stops on it; the examine screen's
copy went the same way. The katana reads "A Holy Blade".

**A SHINE IS A MARK IN THE AIR, NOT A DECORATION BOLTED ON.** The glint was
a sprite parented to the item at a local +Y, which is the same as world up
for everything that stands still — and is not for the one item in this game
that TUMBLES. The ring comes off the knight as a `PhysProp` and rests at
whatever angle it fell, so its own up can point at the floor. Measured where
it landed in the nave: ring at y 399.942 on a floor at 399.930, glint at
**398.573** — a metre and a third UNDERNEATH the flags, which is the owner's
"the aura is beneath the floor". The offset is rebuilt in world up every
frame now: take the root's own rotation out of it and divide by its SCALE,
because `makeNoticeable` blows a 20 mm ring up by 3.2 and a local offset is
in the root's units. Nothing static moves by a pixel; after, both sprites sit
0.512 m over the floor whatever angle the ring came to rest at.

**AND THE OVERHEAD LANDS NOW, BECAUSE THE REASON IT MISSED WAS THE ARMS.** It
was thrown twenty-seven times over four minutes and landed not once, and the
conclusion drawn was that `Great Sword Slash` is a chop this fight has no range
for. It is not: with the clavicles fixed it lands 12 of 17. The rising cut it
was replaced by is the last hand-authored swing in the set, reads worst of the
five, and is now the one that stays in the file and out of the draw. **A SWING
THAT NEVER CONNECTS IS EVIDENCE ABOUT THE RIG BEFORE IT IS EVIDENCE ABOUT THE
SWING.**

**AND HIS MIND IS AMNESIA'S NOW: HE LIVES HERE, AND YOU ARE IN THE WAY.**
Six modes. ROAM — he picks a bone pile to eat at (found by bucketing the
skull mesh's own vertices, not typed), a room to stand in, or somewhere
near where you happen to be, and goes there crawling, one leg in three up
on his hind legs. ACT — he eats, sits back on his haunches, stands and
looks about where the roof allows, or crouches and listens, five to fifteen
seconds, facing one way, which is how you get past him. INVESTIGATE — your
sprint carries 24 m, your walk 11, a crouch 5, and a landing, a swing and a
blade on stone say so where they happen (`catNoiseAt`); he comes and
searches. STALK — the owner's own brief: from across a room he does NOT
charge, he goes to a corner that can see you and puts his face round it
(`catPeekSpot`: a node 9 to 22 m off that can see your eye AND where a step
to one side of it cannot, which is what a corner IS, measured rather than
authored), and holds there. What turns that into a fight is YOU looking at
him — the middle of your screen, not the edge of it. FLEE — under a third
of his health, once a fight, he breaks off, runs for somewhere at least 22 m
from you, mends about a point a second, and comes back; `blooded` is set, so
the second time he does not peek, he simply comes. CHASE — the fight.

- **AND A MODE IS NOT RE-ENTERED BY THE THING THAT STARTED IT.** The sight
  check runs six times a second and set the mode to `stalk` again on every
  one of them, which reset the clock that ends a stalk and threw away the
  spot he was walking to: traced, he stood fourteen metres off doing nothing
  for ten seconds. A sight that arrives while he is already stalking only
  refreshes where he thinks you are.
- **AND "IS THE LINE OPEN" IS THE WHOLE LINE, NOT THE NEXT TWO METRES.** The
  chase dropped its route whenever the nearest 2.2 m looked clear, then walked
  into a wall three metres on, where the new segment clamp held him — a route
  made and thrown away four times a second at twelve metres. It asks as far
  as he can see now, and he closed 16 m to 5.2.
- **AND HE MAY NOT PASS THROUGH A WALL BETWEEN FRAMES** — the player's own
  rule, and the whole of "he clipped through the map running": the chase
  drove him at drawn stone at seven metres a second against a push that
  corrected 1.5 cm a frame. The frame's movement is a segment at his hip and
  his shoulder, and a frame that crossed a face is reverted.
- **AND A CORNER HE WATCHES FROM IS FURTHER OFF THAN THE RANGE AT WHICH HE
  COMES.** At five metres the peek spot was already inside the distance that
  turns a stalk into a charge, so he arrived and charged on the same frame
  and there was no peek at all.
- **AND A THING THAT REARS UP NEEDS A ROOF TO REAR UNDER.** His two standing
  blows put his hands 3.8 m up; a catacomb's rooms are 3.3. They are out of
  the draw wherever the storey he is on has less than 4.3 m over it.

Measured at the end. **The player's own walk floods 12,404 cells from the
landing with a standing body and reaches the barred door to within 0.1 m.**
Routes: 30 of 30, median 0.9 ms. **Fourteen seconds of live fighting with
NO frame over 16 ms** (before: 9.6 ms of routing several times a second).
The fight is 30 swings and 39 damage a minute at 2.5 m, against the Dealer's
48 and 40. He roams 140 m in ninety seconds. Hurt to 18 of 80 he breaks off,
mends to 40 and comes back. And the dev-mode trap caught a whole round of
measurement again: **`devMode` turns a creature's swinging off outright**, so
a fight sampled with it on reads zero swings and a creature standing still.

**AND UNDER ALL OF IT, A WATCHDOG.** Every stall this place has produced has
had its own cause and its own fix — a route begun across a wall, a pocket of
the graph nothing joins to, a lid taken for a step — and the next one will
have a cause nobody has thought of yet. `catWatch` is the floor under them:
a metre of ground in six seconds or whatever he is doing is not working. He
gets a fresh route first; a body that really cannot leave is put back on the
graph, and ONLY where you are not looking at it, because a creature that
teleports in front of you is worse than one that is stuck. An act is
standing still on purpose and a fight is fought at arm's length, so neither
counts.

**THE .44 MAGNUM, AND THE FIRST GUN IN THIS GAME.** Mozberg_log's
"Pistol-Magnum" (CC-BY-4.0, `assets/magnum.glb`, shipped exact — 6,372
triangles, one material, one 2048 map) on the trader's table for five blood
jars with three in the cylinder; six more rounds are two jars. Right click
aims, left click fires, `R` reloads, six to a cylinder. Its aim, reload and
recoil are posed against JUST's "Animated Magnum" (CC-BY-4.0) as REFERENCE —
nothing of that file ships. The shot is the owner's own recording and is not
redistributable.

- **DOWN THE SIGHTS IS THE POSE THAT CANCELS THE CARRY.** The view model's
  six numbers are offsets from `ARM_ROT_X`, `-0.45`, `0.10` and
  `ARM_SIDE * vmHalfW`, so aiming is not a number somebody chose: it is
  `[-ARM_ROT_X, …, -ARM_SIDE]`, the arm brought to the centre of the frame
  and levelled, and then `magSights()` does the last of it with
  `landBlade`'s own machinery — the REAR SIGHT projected by the main camera
  and unprojected by `vmCamera` at its own depth, so the sight line lands on
  the crosshair at any aspect and any field of view. Everything else about
  aiming falls out of that one pose: `MAG_ZOOM` off `wantFov`, the look
  sensitivity scaled by `(1 - magAim * 0.42)` and the spread closing from
  `MAG_SPREAD` to `MAG_SPREAD_ADS`.
- **A SPLIT-BY-INDEX MESH SHARES ITS SOURCE'S POSITION ATTRIBUTE, SO
  `Box3.setFromObject` MEASURES THE WHOLE MODEL.** The hoist's rule, on a
  prop: the gun and its six loose rounds are one mesh, so the body measured
  12,000 units instead of 4,360 and was fitted at a third of its size with
  the grip in front of the trigger guard. `part()` writes each split
  geometry's OWN `boundingBox` and `boundingSphere` from its own index list
  — and it has to, because the pack's icon and the examine screen are both
  framed against exactly that.
- **AND A PIVOT PARKED IN EMPTY AIR IS IN THE BOUNDING BOX TOO.** The
  speedloader was first left where the file drew the rounds (half a metre
  behind the grip, which in the hand is behind your head), then aimed at the
  cylinder's centre line, where it sat inside 4 cm of gun. It is parked AT
  the cylinder, offset onto the flank the hold turns toward the camera
  (model `+Z * span * 0.085`), and it travels in from `userData.drop`.
  `bwKeepHidden` is what stops `holdable`'s builder and `renderItemIcon`
  switching it back on — both force every child visible, which is right for
  everything else and would otherwise frame the icon against a loader
  standing in mid-air.
- **A HITBOX MUST BE ABLE TO CONTAIN A HEAD.** The first one was a sphere at
  half the creature's height with r = 0.72, which on a 2.4 m body tops out at
  2.09 m against a head that starts at 2.14 — headshots were not merely rare,
  they were unreachable, and a shot aimed at one flew 45 m past to the cliff.
  `magBody` is a proper capsule, solved as the closest approach between the
  shot and the body's own vertical axis (0.12h to 0.94h), with the head above
  0.74h. Measured after: 14 to the body, 31 to the head.
- **RECOIL IS A LENS SPRING AND A REAL AIM NUDGE, AND ONLY THE SECOND ONE
  COSTS YOU ANYTHING.** A spring alone is a picture of recoil that returns
  exactly where it started, so the second shot is free; `gunNudge(up, side)`
  turns the actual look, in radians, bypassing the sensitivity slider — so
  climb is a thing you fight. The spring is what makes it READ; the nudge is
  what makes it a weapon you have to hold down.
- **A MUZZLE FLASH IS A BLOB, NOT A STAR.** Four straight strokes is a decal
  stuck on the lens — the glint's own lesson. It is a nine-point irregular
  polygon over a hot radial core, and it PEAKS BIG AND SHRINKS
  (`0.16 + magFlash * 0.30`) rather than growing as it fades, because what
  the eye reads is the first frame. `spawnSparks` is no use to a gun: it
  throws from `trailTip`, which is parented to whichever DIG tool was last
  equipped. And its lamp is added to the scene AT BOOT at zero intensity, the
  pavilion's rule — a light entering the scene recompiles every material in
  the game, and since the Windows pass `lampReach` returns 0 at intensity 0
  so a dark lamp never takes one of the twelve slots.
- **AND THE PRESS FIRES, SO THE CLICK MUST NOT.** `attackAction` runs on the
  click that follows a pointerdown and would have put a second round out of a
  six-round cylinder every time; it returns early on `magHeld()`. The same
  goes the other way for the guard: RMB aims with the gun and still guards
  with the katana, and every path that drops the guard (pointerup, blur,
  `pointercancel`, visibilitychange, a pointermove with no button under it)
  drops `magAiming` with it.

**AND THE TRIGGER IS A BUTTON HELD, WHICH IS WHY IT WOULD NOT FIRE WHILE
AIMED.** The gun fired on the `pointerdown` and on nothing else, so any press
that did not arrive as its own event — one that lands inside the cylinder's
own half-second, one the browser swallows on its way past a button that is
already down — simply did not exist. `magTrigger` is the state: set on the
press, cleared by a `pointermove` with no bit 1 under it, by pointerup, blur,
`pointercancel` and visibilitychange, and read every frame in `updateGun`, so
a held trigger keeps putting rounds out at the cylinder's own pace and
nothing can leave it latched. The guard, the charge and the walk have each had
to learn this separately: **`e.buttons` is the ground truth and an event is
only ever a hint.** Measured with the trigger held down the sights: aim 1.00,
four rounds out in 1.7 s, the trigger clear on release.

**AND THE ROUND WAS LEAVING ALONG THE BARREL THE KICK HAD ALREADY THROWN
UP.** `magFire` applied `gunNudge` — up to two and a half degrees of real
look — and THEN read `camera.getWorldDirection` for the shot. So every
bullet went out along where the gun had just been kicked to, which at twenty
metres is the better part of a metre high, aimed or not, on every shot. A
bullet leaves before the gun kicks; the kick is what happens to the NEXT
one. Measured after, sixteen shots down the sights: **0.0000 degrees off the
crosshair**, with the lens kicking 1.64 degrees after each one.

**AND MOST OF THE CLIMB COMES BACK, OR IT IS A CATAPULT AND NOT A RECOIL.**
A PERMANENT nudge is the right idea — it is the difference between a gun
with recoil and a gun with a shake — and at two and a half degrees a shot
the whole cylinder walks you twenty degrees into the sky, which takes the
fight off you rather than giving you one. `magClimb` remembers two thirds
of every kick and `updateGun` gives it back at 0.55 rad/s once the shot's
own beat has passed. Measured, a held trigger through a full cylinder:
**4.1 degrees of net climb down the sights and 6.2 from the hip**, with each
individual shot still throwing the muzzle 2.2 degrees and settling.

**AND THE .44 IS BIGGER IN THE HAND THAN IT IS ON THE GROUND.** "Make the
magnum look bigger" is not a change to the gun: `MAG_LEN` is what the thing
MEASURES — what it is lying on the sand, on the examine screen and in the
pack's icon — and a .44 is 42 cm whatever anybody wants. `holdable` scales
only the CLONE, so `MAG_VM` (1.42) is one number and the world's copy never
moves. A gun is the one item here meant to dominate the lower right of the
frame; at 1.0 it read as a prop somebody was carrying. Two things came free
with it: the sights still land on the crosshair, because `magSights`
MEASURES the rear sight rather than assuming where it is — projected down
the sights at full aim it reads (0.0001, -0.005) in NDC, and the 0.40 cap on
the correction is nowhere near binding — and the muzzle flash is scaled by
the same number, because a flash is the MUZZLE'S and a bigger gun with the
old flash is a gun with a spark on the end of it.

**AND MORE RECOIL IS FOUR NUMBERS, AND ONLY ONE OF THEM COSTS YOU
ANYTHING.** The lens spring (19.4 from 13.6) is what you WATCH; the yaw
(12.4) is what stops two shots looking alike; the FOV punch, the trauma, the
view-model impulse and the held time (0.095 s) are the weight. The one that
is a WEAPON is `gunNudge` — 0.064 + up to 0.022 of real look, per round,
which is a thing you have to pull back down — and `magClimb` still gives
seven tenths of it back at 0.68 rad/s, or a cylinder walks you into the sky
and the fight is taken off you. Measured: each shot throws the muzzle
**3.7-4.9 degrees from the hip and 2.2-3.4 down the sights** (was 2.2-3.2
and less), and a full cylinder held down nets **6.6 aimed from the hip and
4.6 down the sights** — barely more than before, because what grew is the
throw and not the debt. Accuracy is untouched: 0.0000 degrees off the
crosshair down the sights.

**AND DOWN THE SIGHTS THE GUN CANNOT KICK OUT OF THE FRAME, BY
CONSTRUCTION.** `magSights` pins the rear sight to the crosshair every
frame, so at full aim the recoil is the MUZZLE pivoting about that pin —
measured, the sight holds (0, 0) for the whole shot while the muzzle flips
to +0.19 NDC and settles. The lens spring, the FOV punch and the real aim
nudge are what carry an aimed shot; the gun itself is held where you are
looking, which is what a sight picture is.

**A ROUND THROUGH THE HEAD IS NOT A BLOW YOU SHRUG OFF.** Everything else in
this game goes through `hurtMutant`, which is right — the poise pool, the
guard, the riposte, the committed-swing shrug and the wound all live there,
and every one of them is an argument about a thing ARRIVING at a body that
can take it. A .44 through a skull is not that. `magHeadshot` kills outside
that door — health to nothing and `killMutant` called directly — and
`gunHead` makes the burst CERTAIN in `finishMutant` rather than a roll: this
is the one blow in the game whose whole point is what it does to the head,
and an overkill die that comes up short half the time is a headshot that did
not look like one. `headPop` is opt-in, so the three on the beach and the
five past the door have it and the bosses do not — a revolver that ends a
boss on one lucky shot is a revolver that ends the fight rather than joining
it. Measured: a head hit bursts the skull and ragdolls the body on the frame
it lands; a body shot at the same creature kills it with the head still on.

**AND A MAGNUM KICKS LIKE A MAGNUM.** The spring's frequency is sqrt(K), so
dropping K lengthens the throw and the settle together — 235 against 330 is a
kick that goes up hard, hangs, and comes down over a beat you can watch.
Measured: the muzzle is thrown **6.2-7.3 degrees from the hip and 4.2-5.4
down the sights** (was 3.7-4.9 and 2.2-3.4), and a full cylinder nets 8.4 and
5.7. **And a kick that big has to LIFT as well as pitch**: the arm's pivot is
behind the fist, so pitching swings the muzzle up and the grip DOWN, and at
these numbers the gun left the bottom of the frame for a tenth of a second
(the rear sight to -1.05 in NDC, where -1 is the edge). The hands come up
with it: worst grip -0.90, on screen throughout.

**THE SHARPEN GRADES NOTHING, WHICH IS WHY IT SURVIVED WHERE THE POST CHAIN
DID NOT.** `sharpenFrame()` runs last in `animateFrame` (and after the examine
screen): the finished canvas is COPIED into a `FramebufferTexture`
(`copyFramebufferToTexture`) and one quad draws it back through AMD's
contrast-adaptive sharpen — a `ShaderMaterial` with no tone-mapping or
colour-space chunks, so bytes in are bytes out and the grade, the five
hand-tuned ShaderMaterials and the view model are untouched. It runs at the
RETRO resolution, before CSS upscales, so it sharpens the chunky pixels and not
the block edges of the upscale; CAS scales itself by local contrast, so flat sky
gets nothing and there are no halos round dark silhouettes. `SHARPEN` is fixed
at 0.5 with no slider, by the owner's word. Measured on the beach:
frame mean 20.60 → 20.57 (the level does not move), neighbour contrast 2.6 →
5.0, no GL error.

**THE INJURED RUN SLID IN A T-POSE BECAUSE A MEASURE STOPPED THE SWING.**
`updateMutFlee` scrubbed the three limp clips (`measureGaits`) on the frame the
creature broke off, and `measureGaits` stops every action and restarts only
what `isRunning()` — which is false for a PAUSED action, and a creature's
swing is exactly that: the combat clock holds it. So the swing vanished, the
run faded in over an empty mixer, and the body slid across the sand in its
bind pose. Three fixes: the limp clips are measured when they are BUILT
(`mutInjClips`), the measure restores anything that was active, and
`mutAnim` ends with the catacombs' own net — if the current clip is not
active it is put back, and if what is active adds up to less than a body the
current clip takes the whole weight. Measured on three mutants breaking off
mid-swing: every frame of the flee carries a full weight of 1.00 (it reached
0 before).

**THE SPARE PEG: A THRUST IS THE ONE SHAPE OF ATTACK THIS GAME DID NOT HAVE.**
Both shovels chop and the katana cuts; the katana's charged stab was one move
inside a sword, and a whole weapon built on it plays differently from the
first press — you stop sweeping the frame and start measuring a distance. It
is the fisherman's spare leg, out of the sea chest, and it is BUILT
(`models/spare-peg.js`). Almost none of it is new machinery: `thrust: true`
routes every swing through the stab's own slot in the pose system, and the
rest is per-tool numbers.

- **`slashing()` HAD TO LEARN THAT A THRUST IS NOT A CUT.** It means "this
  tool sweeps the frame", which every dig tool did until one of them went
  straight forward — left in, the peg blended into the cut's grip on the frame
  it wound up.
- **AND IT IS CARRIED AND GRIPPED THE WAY THE SWORD IS, WHICH IS THE
  GEOMETRY AND NOT LAZINESS.** Both are authored to the katana's convention —
  the fist on (0, 0, 0), the length running down -Y — so the carry that was
  SOLVED against the reference reel is already correct for a stick of the same
  length in the same hand. Guessed from scratch first, and what that rendered
  was the shaft coming end-on at the lens: a cream pipe filling the right half
  of the screen. **Measure what a pose already does before inventing one.**
- **AND THE VIEW-MODEL SCENE'S OWN LIGHTS ARE THREE UNITS, for the second
  time.** Ash at its honest colour renders as BONE in the fist, exactly as the
  katana's gunmetal did. Read the lights of the scene a thing will be lit BY
  before choosing its colour.
- **AND IT IS THINNER THAN A PEG LEG WANTS TO BE.** At the shaft's real 9 cm
  it filled the right third of the frame, because a thing in your fist is a
  hand's breadth from the lens and a katana's blade is 3 cm of that.
- **AND HOW LONG IT IS WAS DECIDED BY THE BOX IT COMES OUT OF.** Measured in
  the game, the chest's interior is 0.88 by 0.61, so a peg laid flat across it
  on the diagonal may be 0.82 including the socket's girth and no longer. Two
  tries at 0.97 both poked through the back corner or the crown of the lid. It
  costs the weapon nothing: how far a thrust REACHES is a number about the
  fight (`reach`, `reachK`), not about the model.
- **AND A "LONG" WEAPON HAS TO ACTUALLY REACH FURTHER.** Every tool shared one
  `digRay.far`, which was right while all of them were thrown from the same
  place. `reachK` is the tool's own multiplier and defaults to what it always
  was.

**AND THE STILL WAS RIGHT; I WAS READING THE WRONG THING OFF IT.** Having
measured that the peg is no nearer the lens than the Military Shovel, I told
the owner the two bad frames of the finisher were a club seen end-on for a
sixteenth of a second and left them. His answer was "fix it", and he was
right: the distance was never the complaint, the complaint was that the
weapon was not THERE. Two things about how it was found are general.

- **THE CONTACT SHEET'S OWN BRIGHTENING WAS MINE, AND IT WAS THE DISGUISE.**
  Every sheet in this round was drawn at `brightness(2.4)` so a night beach
  reads on a page — which turns a dark object into a pale mass and a small
  dark object into a pale blob. Judged unbrightened, AS THE PLAYER SEES IT,
  the defect is somewhere else entirely: through the hang the peg is a stub
  in the top corner and the wind-up has nothing in it at all.
- **AND "IS IT ON SCREEN" IS NOT A COUNT OF POINTS INSIDE THE FRAME.**
  Sampling twenty-one points down the shaft and counting the ones that
  project inside NDC said 86 % — while the picture showed a lump. Perspective
  is why: with the shaft pointing away from the lens most of its length
  projects into a few pixels near the near end, so the count is high and the
  SILHOUETTE is nothing. The honest measure is the screen-space SPAN between
  the two ends, and the way to be certain which of foreshortening and
  darkness you are looking at is to blaze the emissive for one run and look:
  blazed, it was still a stub, so it was never the light.

**AND ONE GRIP CANNOT SERVE A WHOLE OVERHEAD.** The arm turns most of a half
circle between the hang and the contact, so a grip is a different camera-space
direction at each end — solved at the contact alone (which is where it has to
be right, because that is the frame the blow lands on), the same grip pointed
the shaft straight AWAY from the lens at the top of the swing: camera-space z
-0.97, and 0.81 m of peg foreshortened into a stub. So the finisher carries
TWO grips, each solved in its own frame by the same method — read the parent's
world frame ON that frame, ask for a chosen camera-space direction, invert —
and slerped from one to the other over the drop (`PEG_OH_TURN`). The haul
HANGS the shaft down out of the off-screen fist and into the picture, which is
what a shovel's blade does for free and a club has to be told to do. Measured,
the peg's on-screen span through the hang: **0.75 → 1.91-2.31** NDC against a
frame two units tall, with the solved contact unmoved (hand (-0.11, 0.46),
point (0.06, -0.30)). **THE POSE YOU HOLD AND THE POSE THAT LANDS ARE TWO
SOLVES, NOT ONE** — the katana's own lesson, which said a cock is a pose you
hold so it has to be on screen, on a tool with no blade to read.

**AND THE PEG LEFT THE FRAME FOR MOST OF EVERY THRUST, WHICH `push` DID.**
The owner asked for the peg's hits to move the way another game's do, and
before any of that could be judged the weapon had to be IN the picture:
measured over the wind-up and strike frames of the three-hit string, both ends
of the peg were inside the frame on **18 %** of them, with the grip solved out
to NDC (1.64, -1.99) at the cock — most of a frame past the corner. The cause
is the one parameter of this pose set that is not an angle. `push` hauls the
fist toward the NEAR PLANE, and a point near the lens is magnified: the same
hand offset that reads as a comfortable low-right carry at arm's length is off
the screen a hand's breadth from it. The cock was re-solved with that in mind
and nothing else changed. **18 % → 100 %**, 37 of 37 live frames, no frame
with either end outside, string 0.99 s.

**A GRIP THAT IS ALREADY BLENDED IN CANNOT BLEND.** The finisher's own grip
is slerped over its drop (`PEG_OH_TURN`), which is right — and `ohBlend` is
already 1 by the time the third hit is thrown, so on the frame the finisher
started the TARGET grip changed under a blend that had nothing left to run:
measured, the peg's screen span collapsed 0.63 → 0.26 between two frames.
`PEG_OH_IN` carries the thrust's grip IN over the first fifth of the swing, so
the weapon turns out of the stroke it was in rather than appearing in a new
one. The general shape is the guard's and the cut's: whatever a pose is
blended FROM has to be the pose that was actually on screen.

**AND A THRUST HAD NO FOLLOW-THROUGH, NO RECOIL AND NO CONFIRM.** Three
separate omissions, all of them things the cut had and the stab did not,
because `slashing()` was the only predicate any of them asked:

- **the point stopped where it landed.** `STAB_THROUGH` and `stabThrough()`
  drive it on through — further out, the hand settling under it — the way
  `slashThrough` does for a blade. A spear that stops at the contact frame is
  a spear being POSED at something.
- **it came home on the cut's own easing.** `easeOutBack` overshoots, which
  reads as a blade settling and on a club reads as a bounce; a thrust eases
  out. And `bladeRate` IS A DIVISOR — it STRETCHES a swing, it does not speed
  one up — so `recoverK` 5.0 was five times the recovery, 0.65 s of the peg
  drifting home with the button dead. 2.4, and a tap may leave early through
  the blade's own `FORE_EARLY` door. The jab went 900 ms → 617.
- **and nothing said it had hit.** Every other weapon in this game confirms on
  contact (`hitConnect`, the guard spring, the lens); a landed thrust did
  nothing at all. It gets its own hitstop, trauma and FOV punch, scaled by the
  charge, plus a deeper `vmImpulse` — and they are a SEPARATE branch from the
  cut's, because a thrust's confirm is short and hard where a cut's is a roll.

**YOU GIVE THE LEG BACK, AND HE GIVES YOU A ROD.** The Spare Peg comes out of
the wreck's chest and it is the FISHERMAN'S, so the last thing to do with it
is hand it over: a `★I found your leg` choice on three of his nodes, gated on
carrying it, and he answers "I've been looking everywhere for this!" and takes
it. `models/fishing-rod.js` is the reward. Four things it took, and three of
them are rules this file already had:

- **A THING YOU HAVE GIVEN AWAY MUST NOT COME BACK.** The checkpoint restore
  REPLAYS pickup handlers and does not consult their `when`, so `pegReturned`
  is a save flag applied BEFORE the replay and the pickup's own handler
  returns early on it — the shell door's rule, and the smiling one's. Measured
  across a real save and load: pack `[syringe, Fishing rod]` both sides, the
  chest's peg no longer offerable.
- **AND `packByName` IS THE FLOOR UNDER THE REPLAY**, so the rod is in its
  list: an item granted inside a dialogue has no interactable to replay at all.
- **A TOOL HANGS FROM WHERE IT PIVOTS**, the katana's rule. Built from the
  butt, the rod's origin is 34 cm below the hand and it swung about a point in
  mid-air; everything is shifted down by `ROD_GRIP` so y = 0 is the grip.
  Measured with that done and `pos` at zero, the fist lands at NDC (0.58,
  -0.66) — where every other tool's does — against a first framing whose BUTT,
  REEL, GRIP AND SEAT were all under the bottom edge (y -1.46 to -0.97) and
  whose only visible part was bare blank.
- **AND THE ROLL ABOUT A ROD'S OWN AXIS IS THE WHOLE OF WHETHER THE REEL
  READS.** It hangs on local -Z with the guides, so the roll decides whether
  you see the spool's FACE or its rim: swept at -0.9, -0.5, -0.1 and +0.5,
  three of the four draw it as a pale wedge lying along the blank and only
  -0.9 turns the flange, the line pack and the handle toward the lens.

**AND A MEASUREMENT OF A VIEW MODEL HAS TO WAIT FOR THE ARM.** Two runs of the
same three-hit table came back 0.74 NDC apart, which made every comparison
noise. The look-lag and the landing spring are still ringing for a third of a
second after a `look()`, so the harness settles 22 frames before it presses.
And **`beachwalk.load` IS THE RESTORE KEY, NOT `beachwalk.loadMode`** — a
wrong key does not merely fail, it loads as `fresh`, and a fresh load DELETES
the save (`loadMode !== 'checkpoint'` at line 652), so the checkpoint you were
about to test is gone before you can read it.

**A BLOCK THAT STOPPED SOMEBODY ELSE'S BLOW IS NOT YOURS.** `dealerBlock`
jarred the tool in your hand, rang the guard spring, threw view-model sparks
and froze the frame — and the tavern's three block EACH OTHER, so every blow
turned aside in their brawl jarred your weapon from across the room. It takes
`mine`; a creature's block of a creature's blow is sparks and a clank where
it happened. The same pass found `hurtMutant` reading `digOverhead` and the
held tool for blows one creature landed on another (`OH = mine &&
digOverhead`), and the riposte prompt, the flinch direction and the
knockdown's lens kick all firing for blows that were not yours.

**THE BLOODY BLADE IS THE KATANA TO EVERY POSE.** ArtDan's "Espada
Ensanguentada / Bloody Sword" (CC-BY-4.0, `assets/bloody-blade.glb`, all three
maps kept, METALNESS kept and given `ringEnv()`). `fitBloodBlade` measures the
scan when it lands — the crossguard is the widest slice of the hilt, the grip's
axis the middle of the handle under it, the tip the far end of the blade — and
turns, scales and slides it into the katana's frame (grip at the origin, blade
down -Y to `KAT_TIP`, edge on -X), so every solved pose holds. `katLike()`
replaced every `equipped === katanaItem` in the move set; `bloodItem` is a `let`
declared ABOVE `restRot`, because a `const` read before its line is a dead zone.
Its passive is `desc` ("Amplified Gore 30%", `BLOOD_GORE`, which the label reads), and it earns it:
`gore` 1.61; `killBloody` is remembered at the kill like `killGore`; a killing
blow from it can take the HEAD without an overkill (half again the odds on a
heavy); every hit bleeds three to four times what the katana's does; and
`addSpurt` pumps blood on a heartbeat out of any stump, neck or fresh cut it
opens (`updateSpurts`, ordinary drops, so they land and stain).

**THE BLOODY BLADE'S EDGE IS TWISTED ONTO THE ENEMY, BECAUSE EVERY KATANA GRIP
PUTS IT SOMEWHERE ELSE.** Measured in view space off the katana's own solved
grips: the heavy THRUST carries the edge pointing at the sky (0.90 up) and the
carry has it turned back toward your own face (z +0.45). On a katana the edge is
a hairline and nobody could see it; this blade is a falchion with a wide curved
belly on the edge side, so the same grips held it upside down on every shift
heavy. `bloodFaceEdge` turns the blade about its OWN length inside the hand each
frame (`bloodModel.rotation.y` — the fit puts the blade on Y and the edge on -X,
so a turn of φ sends the edge to (-cos φ, 0, sin φ) and φ is one atan2) until
the edge points at a target in view space: down and a little forward through the
thrust, forward and away at rest, and not at all through a cut, whose grips were
solved to lead with the edge already. Two things it needed: **a half turn can go
either way round**, and one way swings the edge past your face — the way round is
chosen when the stab begins so the edge passes AWAY from the camera halfway there,
and kept until the stab has blended out; and **a stab is blended out of in its own
grip** — `katStabbing()` goes false the frame the swing ends while `ohBlend` is
still most of the way in, and the target grip then switched to the SHOVEL'S
overhead, rolling the sword half over between two frames of the recovery
(`ohWasStab`, which the katana gets too). Measured through two thrusts and a cut:
the edge never faces the camera by more than a cut's own sideways lead.

**AND THE BLOODY BLADE IS BRUTAL.** `BLOOD_GORE` is 0.30 (and the label says
so), the drop pool is `BLOOD_MAX` 1536, a hit bleeds five to five and a half
times what the katana's does, every cut takes a chip, a kill with it takes an
extra limb and throws more sprays and stains, the stumps pump on a heavier
beat (`addSpurt`, up to 40 at once), and a close kill spatters the lens
(`bladeLensSpatter`).

**THE CASE ON IT IS LIT FROM THE MOMENT YOU COME DOWN.** Its lock lamp was on
the +z side — the hinge side, facing the concrete — so nobody ever saw it;
the front is -z. Now: a bigger lamp with a halo, a pooled point light over
it, a pool of colour on the desk, a thin additive BackSide rim a few cm
bigger than the case (what reads across a dim room is a silhouette; a glint
at the retro scale barely moves the pixels — measured, a glowTex sprite at
full opacity raised a 40 px patch from 33 to 41), and the case's own
emissive pulsing. Red and breathing while he lives, green and strong once he
is down (with a depth-ignoring glint), all off when it opens or spills.

**THE MARAUDER IS HARDER, AND AT HALF HEALTH HIS BLADES CATCH FIRE.** 62
health, poise 16 (it was 96 and 20, and the owner found that a slog), a stronger guard, shorter recoveries, the spin takes two,
and more of a combo counts (`comboGrace` 0.28). His tells are untouched.
The rage now quickens everything, his swings included — which needed the
rage branch to RESCALE `u.atk`, because `windK` is applied once when the
unit is built — and calls `kind.onRage`: `umbraIgnite` samples each sickle
off his skinned mesh in its hand bone's own frame (the vertices whose
dominant bone is the hand, clear of the hand), and `updateUmbraFire` burns
one Points batch of flame tongues and embers along them in the world, so a
moving blade trails fire. A pooled orange lamp rides the blades, a catching
roar announces it, a low crackle follows him, and it all dies out after him.

**THE MARAUDER LIGHTS HIS OWN BLADES, AND THE FIRE IS ON THE STEEL.** The old
fire was 360 big soft tongues rising a metre off every blade — a cloud he
fought from inside, which blurred your vision and hid the one thing you read.
His three sickles are rigid meshes (`AttireMetallic`) under `Blade*` nodes —
NOT bones, so `o.isBone` never finds them — so the steel itself is sampled,
each vertex with how far along the blade it is (local y 4.12..25.55 of a 0.0347
scale, 0.74 m). The steel GLOWS (`umbraHeatSteel`: a clone of its material,
dull red at the spine to white-orange at the edge, crawling); the licks are
small and live a sixth of a second, emitted between last frame's blade and this
one's so a swing leaves one clean ARC; a lick nearer the lens than ~1.2 m fades
out and no sprite may be bigger than a thumb on screen; thin dark smoke comes
off the steel. `uIgnite` is his second wind (`kind.rageClip`/`rageDur`, which
the rage branch now honours for any kind): arms thrown wide, the two front
blades crossed in front of his face at 0.58 and drawn apart edge on edge to
their tips at 0.86 — sparks at the measured closest approach of the two edges,
`sfxBladeScrape` — the fire catches where they crossed and runs both ways along
the blades, one burning flourish, and the scream at 1.9 in a low crouch with
all four blades out. The two crossing poses were SOLVED on his rig (coordinate
descent on the arm angles against the Blade/BladeTip nodes); two traps doing
it: the mixer does not restamp an unchanged pose, so each trial must put every
bone back on the stance itself, and the solver must compose each joint's turns
in `poseRig`'s own order (up, right, fwd) or the pose it finds is not the pose
the clip plays. His fire's three programs are compiled when he loads
(`kind.warmMore` → `umbraWarmFire`, from `dressMutant`), not on the frame he
lights it. Measured: zero new programs and no frame over 20 ms through the
ignition.

**ICONS POINT UP.** The sand shovel and the katana carry `iconRot.flip`
beside the Bloody Blade, so all three lie hilt/handle lower-left, blade
upper-right; the Military Shovel already did and does not flip.
`ICON_CACHE_V` is 'v3'.

**THE HEAVY SURVIVES A LOCK LANDING MID-PRESS.** After a checkpoint load the
press that takes the pointer lock back is often the press you meant as a
heavy. The pointermove "no button under a charge" release (for a lost
pointerup) runs only while the pointer is FREE and not in the first 120 ms of
a press; a lock that goes away releases the charge instead; and an unlocked
press is `setPointerCapture`d so a free-pointer drag that leaves the canvas
still delivers its release. (Not reproduced in the pane, which cannot lock:
the path was made robust.)

**THE GUARD IS POLLED EVERY FRAME, BECAUSE A CHORD HAS NO POINTERUP.** The
Pointer Events spec fires pointerdown only for the FIRST button to go down and
pointerup only for the LAST to come up; everything in between is a
`pointermove` with a new `e.buttons`. So hold the guard (right), click to
swing (left), let go of the right first — and the guard's `pointerup` never
comes. The move-based check was gated on `!locked`, so under the real lock the
sand shovel stayed up across the screen until you pressed right again. `update`
now drops `blocking` whenever `mouseBtns` (the window's capture listener) has
no bit 2, the gun's own arrangement. The harness's `blocking` setter sets and
clears that bit with it, or the poll undoes it on the next step.

**THE BLOODY BLADE BLEEDS (`bleedBuild`, `bleedProc`, `updateBleed`).**
`hurtMutant` is now a wrapper round `hurtMutantCore`: if the blow was yours,
with the Bloody Blade, did not kill, and actually took health (a block or a
guard takes none and builds none), `st.bleed` goes up 1 (1.7 for a heavy or
an overhead). At `bleedMax(u)` — `(3.2 + min(2.8, hpMax / 28)) * kind.bleedRes
* (1 + 0.33 * procs)` — it bursts: `BLEED_PCT` (12 %) of max health, never
under 2, a burst of blood out of the whole body and `sfxBleedBurst`, and the
meter starts again. Held `BLEED_WAIT` (2.2 s) untouched it drains over
`BLEED_DRAIN` (3 s of a full meter). Measured: a pack mutant dies before it
matters; the knight bursts every 5-7 blows for 5, the marauder (`bleedRes`
1.35) after nine for 10 and then twelve; the parasites (1.4) and demons (1.25)
resist too. There is NO meter on screen (a teardrop by the bar was built and
taken out on the owner's word). The burst is `bloodCloud`, matched to the
owner's Bloodborne clip (frames pulled with ffmpeg): 1,400 fine crimson specks
(`bcSpeckPts`, round with a hot middle so they read as droplets catching the
light) blown up and out with heavy air drag, and 48 torn puffs of dark red
mist (`bcMistPts`, the spliff's `smokeTex`) that billow to 2-4 m and hang —
two draw calls, pooled. A sweeping blood-crescent version was built first and
the owner called it corny: what he wanted is an EXPLOSION of fine blood, not
a shape. It neither freezes, flashes nor flinches him.

**A WHIFF IS A SWING THROUGH THE AIR.** `digImpact` wraps `digImpactCore`,
which returns whether the blade met anything; the thrust's lunge, the
view-model jar, the sparks and the overhead's slam (sound, sand, freeze) all
wait on it — the slam used to throw sand at `landPoint()` "whether or not
there was anything there". And a stab tests the sand and the solids only out
to `stabReach() + P * 0.5 + 0.35`: at the full swing reach a stab made looking
a little down found the beach four metres out and played a hit. To see a sleeping horde mutant in the pane at all
you have to pin its `visible` (`Object.defineProperty`), because the horde is
hidden until its take.

**A CHORD HAS NO POINTERDOWN, AND THAT WAS "IT WON'T LET ME BLOCK".** The
spec fires pointerdown only for the FIRST button down, so right pressed while
left is held (mid-click, a charge) was a pointermove and the guard never came
up; a right press over a HUD element never reached the canvas either.
`raiseGuard()` is the guard's one door, called from the canvas's pointerdown
and from the window capture listener on the rising edge of `e.buttons & 2`.
And a brushed wheel in a fight put a fang or the CD in your hand — the guard
needs a weapon, and a click with a `clickInspect` item opened the examine
screen and dropped the lock ("the game clicks off"): in `inCombat()` the wheel
walks only `onDig`/`gun` slots and a click never examines. The eight `mutant.glb` kinds get +1 hp, x1.12
`aggr`, x1.04 `speedK` and +0.05 `press` in one loop after `MUT_KINDS`; the
marauder is 80 hp, the parasites 43/39, the demons +1 each.

**THE BLEED IS JETS** (`bloodJets`/`updateBloodJets`): 5-7 streams per burst
emitting ordinary blood drops every frame along a whipping direction at 8-15
m/s pulsing on a beat, and every blood drop is now drawn stretched along its
velocity (the render loop in the blood update), so a stream is a stream. The
fine specks are 320 and dark; `BLOOD_MAT` is a wetter 0x520908 with a 0x280404
lift, `BLOOD_MAX` 2304. **And the shift heavy whooshes** (`sfxHeavySwing`,
from `startDig` on `digOverhead || katStabbing()`): the blade's recorded swing
pitched down, or a deep rush of air.

**A SWING FINDS THE BODY (`meleeT`).** Every creature was a 0.85 m sphere at
half its height, so a cut at a tall thing's head or legs missed and a cut a
hand beside it landed. It is the gun's capsule now: the aim line against the
creature's axis from 0.06 to 0.96 of its height, radius 0.6 (or 0.85 of the
kind's `hitR`), and `meleeBlocked` refuses a blow through a wall
(`ehpBlocked` in rooms, the dock/rocks/wreck on the beach). The shift thrust
reaches `stabReach() + 1.4 + P` to a body rather than the full swing reach
(it found things 6.6 m away), and `DIG_HEAVY_REACH` is 1.9 (was 2.4).
Measured on a demon from 2.2 m: head, chest and shin all land, 1.1 m beside
misses.

**AND HE THROWS STARS (`samThrowStep`, `updateShuriken`).** Every 8-17 s (7-14
enraged) he takes the first gap in his own pressure: a 1.45 m step back on his
walk played backwards, then `sThrow` — a clip whose left arm is SOLVED, not
posed (coordinate descent onto hand targets measured off his shoulders: belt,
cocked by the right ear, out in front, through), fitted within 3-10 cm. The
star is in his hand from the belt, glints and rings at the cock (the tell), and
leaves at `SAM_THROW_AT`; enraged he sends two. It is the bolts' rule: held
guard stops it for more of the bar than a cut; the parry window sends it back
into him for 5; taken, it is 2. It does not home. The beat owns his feet and
clip (`holdAnim`) and anything that rocks him ends it. **A random chance a
second never fired** — he is almost never free between cuts — so the cooldown
is what keeps it rare. `tools/samstrip.js` has the strip, fight and contact
harnesses (`__samSetup`, `__samStrip`, `__samFightSetup`, `__samFight`,
`__samContact`).

**THE THROW IS A WHIP.** Up behind his head and held (the star glinting there
is the tell), then a short snap out and a follow-through across his body, with
the whole MODEL's yaw turning into it and past square (`SAM_THROW_YAW`) —
twisting his spine would leave his root-chain shoulders behind. No hip dip:
on this rig a lowered pelvis separates from the thighs.

**AND THE SHIFT HEAVY THREW GREY.** The overhead's slam scattered sand clods
off the landing point on every connect, a body included. It does not now;
`hitFlesh` also keeps the slam's sparks off flesh. The sand you dig still
throws its own.

**THE .44 STUNS HIM** (`gunStun`, `kind.gunStun` 1.7): a round stops the
swing, the chain and the charge and he reels for 1.7 s, then 1.8 s in which a
round hurts but doesn't stun, so a cylinder isn't a lock. Not the young one.

**THE MARAUDER CAN BE SHOT; HE TURNS SOME** (`gunBlocks`). A round lands
unless he deflects it: 45 % when he is awake, facing you and not swinging, a
third of that mid-swing, never with his back to you, asleep, stunned or down.
`kind.gunBlock` may be a number to set a kind's own odds (`true` is 0.45).
Measured over 2000 draws each: 0.46 facing, 0.15 swinging, 0 from behind.

**THE .44 RELOADS THE WAY A REVOLVER DOES IN CALL OF DUTY.** The cylinder is
its own part now. The loader measures it (the vertices fat off the frame's
centre line, between a fifth and three fifths of the gun's length) and cuts it
out of the body into a pivot, `magCrane`, hung under it on the barrel's axis.
The pivot's `userData.cyl` holds the cylinder's rear x, its centre and its
radius, in the model's units. The reload is keys (`MAG_REL_KEYS`, eased,
`magRelPose`), with a jolt on each beat:
- roll the gun over and swing the crane out (`MAG_OUT` 0.15);
- muzzle up, slap the ejector, and the fired cases fall out of the frame
  (`MAG_EJECT` 0.33: `magEjectBrass` in the view-model scene, `sfxMagEject`);
- muzzle down, and the speedloader comes up behind the swung-out cylinder,
  goes home and is twisted (`MAG_FEED` 0.64);
- a flick of the wrist snaps it shut (`MAG_SHUT` 0.79, `magCraneAngle`).
The speedloader's path is worked out from the crane's own angle every frame.
2.7 s end to end. Only the castle's trader sells rounds, and only once
(`TRADER_STOCK.ammo` 1, `AMMO_V` 3). The whale thanks you as it backs into the
sea, not while you are inside it, and more quietly.

**THE SPARE PEG IS A RAPIER, AND ITS MOVES ARE ITS OWN TRACK (`pegTrack`,
`PEG_KEYS`, `PEG_GUARD`).** The owner's word was that the thrusts read weak
and like every other weapon. It is held EN GARDE (fist low right, point just
under the crosshair) and every attack is keyframes of the six arm numbers plus
a grip, with the contact at `DIG_STRIKE`: JAB (a small draw, the arm
straightening down the line, `in` easing so the contact is the fastest frame),
DISENGAGE (the point dips under and comes up the other side, so the second
hit is a different line), LUNGE (coiled at the shoulder, and `pegLungeTick`
owns the velocity like the dodge step: 1.35 m forward with the camera
dropping). No slash any more: `thrusting()` is every stage, `pegFinish()`
never answers. The string is TAPPED (`pegQueued`) and chains at `PEG_LINK`.
And it has the other weapons' three kinds of hit: a click is the string; a
HOLD charges (the latch arms for it like every tool) into stage 4, the
CHARGED LUNGE — coiled back past the shoulder (`PEG_COIL`), released into a
lunge whose step is 1.2 + 1.0 x the charge; SHIFT + hold is stage 5, the
IMBROCCATA — raised by the temple (`PEG_HIGH`) and driven down onto the
target, no step. `pegWindPose` blends guard -> coil/high on `pegHighK`;
`releaseWind` picks the stage; stages 4 and 5 start at `DIG_WINDUP` from the
held pose (`pegT0`). `pegLunging()` is 3 and 4, `pegHeavyBlow()` is 3-5. Damage 1 a thrust, 2 every heavy; `reachK` 1.34 (a lunge
x1.15 more, and the charge adds 0.8 m, NOT the heavy's 2.4 — stacked, a full
lunge landed at 9.5 m): jab ~6.4 m, imbroccata ~7.5, charged lunge ~8.9
including its 2.2 m step, against the katana's 5 and 7.5. **A thrust
that pushes the fist far from the lens looks weak** — at 1.36 m out the peg is
a stub in the middle of the picture; the hit keeps the fist 0.86 m out with
the shaft 37 degrees off the view axis. The poses were SOLVED against screen
targets with `tools/rapier.js` (`__rp.solve`, `__rp.sheet`), which measures
through the game's own `updateViewmodel(0)` with the guard set to the trial
pose — so a swing left half-run makes every measurement read the swing.

**THE ROD CASTS (`rod`, `updateRod`, `rodArmPose`).** Click: back over the
shoulder, whip forward, the float launched from the tip on the fastest frame,
lofted so it always goes up and out (~20 m), into the surf (`waterSurfaceAt`,
it rides the swell, sits in its own rings, nibbles now and then) or onto the
sand; click again reels it in with the ratchet. **For a rod carried tip-up,
POSITIVE arm pitch stands it up and back** — the first build had it the other
way and cast by standing the rod bolt upright. The line is in the world and
the rod in the view-model scene: `rodTipWorld` carries the tip over by its
screen position (projected by `vmCamera`, unprojected by `camera` at the same
depth). **A slack line is a short drop and then the water**: sagged by a
fraction of its span it hung metres under the sea and never met the float;
the sag is capped and every point is held on whatever is under it. Put the
rod away or change rooms and the line comes in (`rodHome`).

**THE RAPIER'S LIFE, AND ITS RIPOSTE HASTE.** Keys alone put the point on
the same line every time; `pegOverlay` lays `pegVar` (drawn per swing in
`startDig`) over the track — a wandering line peaking at the contact, the
wrist turning over (pronation) as the arm straightens, a small circle as the
point comes off the target, a twitch of anticipation before the draw — and
the guard rides the walk. The string has a real window (`PEG_COMBO_WINDOW`,
550 ms after a beat ends), because a click only counted during the
extension before and a normal clicking pace never got past the jab; the
`FORE_EARLY` re-click door carries the stage on too. A PARRY with the peg in
hand (`pegParryHaste`, called from `parryMutant`, `parryCrab`, `parryBolt`)
gives `PEG_HASTE_T` 5 s of `PEG_HASTE_K` 1.35x swings and charge, shown by
the full-charge glint on the point; it is in the item's `desc`.

**THE RAPIER'S STRING WAS RE-SOLVED FOR TRAVEL AND ANGLE.** A thrust that
lands where it started reads as a twitch: the point has to cross the screen
(0.18 -> 0.45 NDC), the draw is OFF the line with the shaft pointing up its
own line, never within 38 degrees of the view axis, fist at least 0.66 m
out. The peg scan also carries the rocks' rim (`reexpose`, cold) so it is a
shape against a black sky, the trail is fainter on it (0.55), and the first
crab of the pack shows the fight controls. `updateViewmodel` clamps its dt
to 0.05: the guard spring (K 640) explodes on the harness's big steps and
every pose measured under it was nonsense.

**A SWING IS TESTED ALONG ITS ARC (`sweepDirs`).** One ray down the committed aim missed
anything a hand to one side that the blade visibly passed through, and anything that moved in
the 150-200 ms before contact. The crab and creature tests now try the committed line, then
where you are looking at contact, then a fan across the cut (yaw for a cut, pitch for an
overhead, none for a thrust), nearest the middle first; the body radius went 0.60 → 0.66.

**THE HEALTH RING FILLS YOU UP (`hpCharge`)** from wherever you are to the new full, 0.85 of a
point a second with a tick per point and the bar glowing; a blow stops it where it is.

**ARTIFACTS: SET INTO A WEAPON, NOT HELD OR WORN (the section just above
`animate();`).** `whaleArtItem` (`artifact: true`) leaves the pack and rides
the weapon (`weapon.artifact`); attach from the pack's pane ("Set in · X"),
by dragging it onto the weapon (`findRecipe`), or with Use while holding one.
A weapon leaving the pack gives it back (`artOnWeaponLeaving`, not on a load).
The Artifact of the Whale rises out of the belly's floor in a gold shaft once
the seven and the two are dead (`artState` 1), and the farewell waits until
it is taken (`artState` 2); save flags `whaleArt` / `artOn`, and a save past
the farewell from before this is handed one. THREE LANDED BLOWS IN A ROW
(`artCount`, from the `hurtMutant` wrapper; a whiff breaks it via
`artAfterSwing`, 3.4 s gap breaks it) IMMOBILIZE what you hit, Wukong-style:
`st.immob` pauses the mixer (`timeScale` 0), `updateMutantUnit` returns into
`artHold`, `artPin` holds the position after everything else has moved it,
and three shells on the creature's own geometry and skeleton (`artOutline`: a
clip-space gold line, a glow, a rim sheen) hold with it. Blows on it skip
every reaction (`artHitFrozen`, ×1.35; a heavy ×1.7 and shatters it). 3.2 s
(2.3 on bosses), `ART_CD` 10 s, three pips by the health bar. **Two traps:**
`renderHotbar` runs at module time, so anything it calls must be a function
declaration, not a const arrow below it; and `window.__bw` is created AFTER
this section, so its handles are assigned in a microtask.

**A .44 ROUND IS BUILT (`makeCartridge`)**: a rimmed case with its extractor
groove, a sunk primer and a copper semi-wadcutter. Six stand in a ring on a
built loader (`makeSpeedloader`, the cylinder's own chamber radius) in place
of the scan's loose rounds; the ejected brass is the spent case; the shop's
icon is rendered from six of them like every other item's.


**THE DOJO'S KATANA IS TAKEN LIKE ANY ITEM.** A full pack says "Inventory
Full" and the sword stays on the statue (`needsSlot` on the interactable,
which `packFullFor` now asks for things that are not `'inventory'` kind).
With room, it takes the hotbar slot of whatever you are holding, and that
thing moves to the first free slot past the hotbar (else any free slot).

**ONE PRESS IS BUFFERED (`swingBuf`, `SWING_BUF` 0.32 s).** A click after the
blow has landed (`digImpacted`) that no branch of `attackAction` takes is held
and fires on the first frame the swing may be left (a blade at `FORE_EARLY`,
anything at the end of its swing). Only one, and only after the contact, so
clicks during a wind-up are still dropped and nothing swings on its own
later. Measured: a click at digT 0.6 chains a swing; three clicks at 0.15 do
nothing.

**FULL BLADE DETECTION (`bladeSweep`, `bladeHitMutant`, `blade`).** Every
frame of the strike (the trail's own window), points along the weapon from
the grip to its edge (`BLADE_F` 0.6/0.8/1.0 of grip→edge middle, plus both
trail markers) are projected through `vmCamera` to the screen, and each — and
its path since last frame, in three steps — is a ray from your eye out to the
swing's reach (`meleeReach`). A creature that ray passes within its BODY width
(`kind.body`, else 0.6 × `hitR`, ×0.95 + 0.08; `meleeT`'s 4th argument —
`hitR × 0.88` was sized for the old single ray and was a metre round the
samurai) is struck: the first fires the whole impact on the next frame
(`digImpact` takes `blade.first`), every other body the cut crosses is cleaved
once (a lighter confirm). The fan of rays no longer finds creatures for a
swept weapon; crabs, drones and corpses keep it. The rapier is excluded.
Measured (katana, cut right to left, 2 m): dead ahead hit at digT 0.47, 15-30°
right at 0.26-0.43, 30-45° left at 0.52, 65° and 6 m nothing; one cut through
a body at 25° right and another at 20° left hits both, at 0.26 and 0.47.
**Trap:** temp names — `_bsV` already existed (a `const` at module scope in
the creature code) and redeclaring it killed the page; these are `_bld*`.
**Harness:** in a HIDDEN pane nothing loads unless frames are pumped
(`__bw.frame` in the wait loop) and `beginGame` refuses until `startGate().startReady`.

**THE ARTIFACT OF THE FLAME (2026-10-09).** The second artifact, out of the
tavern storeroom's chest. `artWeapon()` is now the WHALE's alone (chain,
hold, HUD); `flameWeapon()` is the flame's. One artifact to a weapon is
`attachArtifact`'s old rule (setting one in takes the other out). Its whole
effect: a SHIFT heavy (`windOverhead`) catches as the charge passes
`FLAME_FROM` 0.35 and is full by 1.0; `releaseWind` → `flameRelease(charge)`
makes the swing burning only at `FLAME_FULL` 0.9 with the flames up;
`bladeHitMutant` (main, heavy) → `flameBurn(u)`: `st.burn` 3.2 s at 0.32 hp/s
(≈1.0 total against a katana heavy of 3), refreshed not stacked, no flinch;
the killing tick goes through `hurtMutant`. Measured: plain heavy k 0; shift
released at 0.88 shows flames but does not burn; a full one burned 1.03.
**The fire**: `makeFlamePool` = one InstancedBufferGeometry of quads with
`FLAME_VS`/`FLAME_FS` — billboards stretched along WORLD up in view space
(`FLAME_UP`), shape cut in the fragment shader by domain-warped fbm, coloured
by a blackbody ramp, alpha = heat, additive. The first pass (hard teardrops,
heat to white) read as cartoon cones; soft edges + licks + alpha-follows-heat
+ many small overlapping tongues + a faint big "glow" particle is what reads
as fire. Pools: `flameVM` (vmScene, 800) and `flameWorld` (burning enemies,
320). Lights: `flameVMLamp` is a REAL light in vmScene (`bwPooled` so the
pool does not virtualise it; added at load so nothing recompiles later) and
`flameRoomLamp` a pooled one. Sound: one 4 s fire buffer made once (brown
noise + crackle clicks) looped under the flame gain; catch / swing / sear
one-shots. Sells for 3 jars (both artifacts, loose in the pack only).

**THE CHARGE GLINT ON THE SHOVELS (2026-10-09; "I don't see it for the
shovels").** It always fired — sized to the edge it sits on, a spade's lip
gave a 0.10 star, and on the sand shovel the lip sits at the frame's corner
through the wind-up, so a glint placed anywhere inside 0.94 NDC was cut in
half. Now it is placed inside 0.82 × 0.80 and anything without `glintSpan`
gets a 0.26 floor. Measured: sand 0.26, military 0.26, katana 0.45, all
visible in the stills.

**THE FIRE, SECOND PASS (2026-10-09; "less annoying and cool, less damage").**
Burn 2.6 s at 0.17/s = 0.44 (was 1.03). Catches from 0.5 of the charge (was
0.35), so a quick shift heavy stays plain. The loop sits UNDER the mix (0.10,
darker roar, crackle rarer and half as loud); catch/swing/sear one-shots
roughly halved. The lamps breathe instead of strobing (±10 % slow, was ±25 %
with jitter) and are about half as bright. The look: a SHEATH — more, smaller,
shorter, taller tongues hugging the edge; a white-hot line ON the steel
(short-lived still points, `coreAcc`); a breath of blue at each tongue's root
(`vDat.z > 0.5` only, so the core/glow/embers are not tinted); a shorter trail
in the swing (life × 0.75); slower, longer-lived drifting embers.

**THE DOUBLE-BARREL SHOTGUN (`shotgunItem`, `sgFire`, `sgReload`, `models/shotgun.js`).**
A side-by-side twelve-bore BUILT in code (the katana's argument: it has to break
open on its own hinge). It shares the .44's doors and branches on
`equipped.shotgun`: `magFire`/`magReload`/`magSights`/the view-model pose all
hand over, and the aim, the trigger read off `mouseBtns`, the lens spring
(`magKick`/`magYaw`), `magFlash`/`magLamp`/`magFlashSpr`, `magGlare(k)`, `magBus`
and `magTrace` are the revolver's. Its own: `sgCh` (two chambers, 0 empty /
1 live / 2 spent), `sgSpare`, `sgT`, `sgRel`, its own kick spring `sgKick`/`sgRoll`.
- **Nine pellets, each a `magTrace`**, plus the dead (ragdoll parts on the
  pellet's line), `physProps` with `onImpact` and `crates` — gathered per thing
  and dealt as ONE blow (`sgHitFoe`). Damage 3.1 a pellet, full to 4.5 m and a
  fifth by 24 m: measured on a pack mutant, 28 at 3 m, 26 at 6, 18 at 10, 8.5 at
  15, 2.3 at 22. Bosses (`bossDeath`) take 0.6. Four pellets or more is a heavy
  (`P` 1.0) and a non-boss is shoved back (`flinchPush`).
- **The blast death is `st.killBlast`** (0..1: share of the pattern × closeness),
  set before `hurtMutant` and cleared if it lives; `finishMutant` reads it and
  runs `blastApart` instead of the limb roll: the head, then up to five limbs,
  then (k > 0.55) through the middle LAST, because the torso's bake carries
  whatever is still on it. Plus a cone of meat and bone gibs down the shot's
  line, a sheet of blood with the ground painted behind, a spurt, and lens
  spatter inside 4.5 m; the ragdoll throw adds 1.4 + 2.6k. Bosses get it at
  0.75k past k 0.35. Measured: one barrel at 2.5-3.8 m takes the head, four to
  six limbs and often the waist; at 12 m it is an ordinary kill with one limb.
- **A REVOLVER FLIPS, A LONG GUN SHOVES.** Read through the .44's pose factors
  the spring peaks near 1.0 and threw the gun 0.6 rad up and a third of a metre
  back out of the frame. 0.24 pitch, 0.10 push, less down the rib.
- **THE FOV PUNCH IS A JOLT.** `fovKick` falls at 26°/s, so the first 27/30 held
  the lens wide for over a second and the thing you had just shot shrank to a
  speck. 10 on the shot, 12 on a kill.
- **SHOULDERED, THE BEAD IS PINNED, NOT THE RIB'S REAR.** On the view axis the
  comb runs a centimetre under the eye back to the lens (half the frame was
  walnut), and pinning the bead with the gun on the axis put the butt pad square
  in front of it. `SG_ADS` is WORKED OUT: grip low right ~0.25 m from the eye,
  bead on the centre line, so the barrels come up from the lower right and the
  butt is behind the lens. It depends on aspect; tune it at 16:9
  (`resize_window`), never in the portrait pane.
- **THE RELOAD** is keys (`SG_REL_KEYS`, `sgRelPose`) with beats `SG_R_LEVER`,
  `SG_R_BREAK`, `SG_R_EJECT`, `SG_R_FEED` (a window per chamber that needs a
  shell), `SG_R_SHUT`. `sgOpenAmt` breaks the barrels on `SG_OPEN` about the
  hinge; the loose shells (`sgFeedR/L`, hidden parts of the gun's frame) are
  pathed off the barrels' own angle (`sgChamberAt`). The open gun is LIFTED and
  brought in: tipped from the hip carry it sank into the corner and you saw only
  the edge of the breech. Spent hulls go into `brass` (the .44's list) and a
  real one drops in the world as a gib (`half` given — a Group has no geometry).
- **SMOKE IS UNLIT, SO ITS COLOUR IS WHAT IT GLOWS.** A pale grey cloud read as
  a white ball in the frame for half a second; it is a dark lifted grey now.
- **`Object3D.clone()` copies `userData` through JSON.stringify**, so the
  model's handles live on `root.sg`, never in `userData` (the hand's copy is a
  clone).
- Shop: castle trader only (`shopAt` 2), `TRADER_STOCK.shotgun` 1 /
  `shells` 4, prices 10 / 2; save `sgCh`, `sgSpare`. Harness: `tools/sgtest.js`
  (`__sgBoot`, `__sgSheet` — contact sheets of real frames), `tools/sgshot.html`
  (fixed views of the model, `?open=1`), `models/viewer.html?model=shotgun`.


**THE DOUBLE, FRAME BY FRAME (2026-10-09).** Measured with `tools/sgcurve.js`
(`__sgCurve(plan, frames)`: muzzle, grip and bead in the view camera's NDC,
and how far the gun turned, every frame; `__sgReport` lists the frames whose
ACCELERATION stands out — a snap is a jump in speed, not a big speed).
- **The kick was the look-lag, not the spring.** `gunNudge` turns the camera
  ~10° on the trigger frame, and `updateViewModel`'s follow-through read that
  as the head turning and threw the gun 13.7° in ONE frame, then let it hang
  for eight frames while the spring (peaking at 0.16 s) drifted on up. A
  gun's own nudge is now `gunNudge(up, side, true)` — `quiet` — and is taken
  back out of `dPitch`/`dYaw` (`vmNudgeP/Y`). The .44 still nudges loud.
- **The kick is an envelope** (`sgKickEnv`: rise 0.020, fall 0.13, normalised
  to 1; summed over `sgShots`, capped 1.35): 80% in the first frame, peak on
  the second, no hang. The look's share is paid out over ~3 frames
  (`sgNudgeOwed`, tau 0.022 s), and the climb back eases in
  (`smoothstep(sgSince, 0.10, 0.30)`) — it used to switch on at 0.22 s at full
  speed, a lurch mid-fall.
- **Aimed, the bead pin let the gun pivot about its front sight** through the
  recoil (stock swinging past the cheek). The pin is relaxed by the kick
  (`× (1 − kick·0.9)`), so the bead climbs ~6% of the screen and settles.
- **ADS was three frames** (the .44's exponential chase read through the
  pose's cubic ease). The double runs `magAim` on a linear clock under the same
  ease: `SG_ADS_IN` 0.22 s, `SG_ADS_OUT` 0.17 s.
- **The reload stopped dead on every key** (each segment its own smoothstep)
  and stood perfectly still for half a second between two equal keys while the
  shells went in. `sgRelPose` is a cardinal spline (`SG_REL_TENSION` 0.3)
  through the keys, with a chamber-presenting drift (0.44 / 0.60), a wind-up
  dip before the snap (0.735) and a faint tremor under it (zero at both
  ends). Still frames in a reload: 35 → 1. The holds were brought ~0.12 of the
  half-width in and 2.5 cm up: at 16:9 the chambers were at 0.88 of the width.
- **There was no draw.** `toggleEquip` → `sgDrawStart()`: 0.42 s up from
  under the frame, rolled, a settle term `sin²` (a plain `sin` kinks the speed
  where it starts), fire and reload held until 70% (`sgDrawing()`).
- **The flash was a white ball for four frames** — the .44's star at the
  double's size, additive, saturating. `sgFlashTex`: thirteen ragged orange
  petals, a small white heart, scale 0.30 + 1.05·flash, decay 16/s; plus
  twelve powder sparks down the barrels' +X in the hand's scene
  (`sgMuzzleSparks`).
- Test kit: `tools/sgcurve.js` (above), `tools/sgcrowd.js` (`__crowd`,
  `__shotgunIn`, `__blastTest(ids, dist, gap, depth, film)`) after
  `tools/farmfight.js`.

**THE CROWD (2026-10-09).** Nine rays in a five-degree cone find ONE farmer
in a crowd. `sgWave` gives everything alive in the open inside a cone
(`SG_WAVE_A` 0.24 rad hip / 0.15 aimed, plus the body's own angular width, out
to `SG_WAVE_R` 6.5 m, solid-checked to the chest) the pellets a real pattern
would put on it — half the charge at a stride, falling with range and toward
the edge — but only if the traced pellets found it for less. And `k` (how
much of it the charge took) is `max(share of pellets, overkill)` with overkill
`(dmg/hp − 1)·0.28` — so a 4-hp farmer with three pellets in him comes apart,
not only a big thing with nine. Measured: 3 farmers 0.8 m apart at 4 m all
die; 4 at 0.7 m at 3 m all die (2 of 4 at the old 0.20 cone); 2 at 7 m both
die; 3 at 2.2 m all die with up to 8 pieces off. Survivors at the edge are
shoved.

**DOWN THE RIB, SOLVED (2026-10-09).** The owner: "make sure the aim down
sights is actually working". The button worked (`mouseBtns & 2` -> `magAim`
1); the PICTURE did not: the old `SG_ADS` pointed the barrels 6° across the
view and 6° up, the rib's rear 10 cm right of and under the eye, and the bead
pin dragged the gun 7 cm to put the bead on the crosshair — you looked at the
side of the action and the walnut. `tools/sgads.js` `__sgAdsSolve({relief,
drop, cant})` moves `SG_ADS` (live, in place) by Newton steps until the gun's
+X lies on the view axis, the sight marker sits `drop` under and `relief` in
front of the eye, and the pin has nothing to correct. Chosen: relief 0.28,
drop 0.047 -> `[-0.0514, 0.1319, 0.45, -0.10, 0.5438, -0.58]`. Yaw 0.45, roll
-0.10 and side -0.58 (= `-ARM_SIDE`) cancel the arm's own carry, which makes
it centred at EVERY aspect (x = halfW·(ARM_SIDE + side)). With the pin at ~0
the kick's pin relax is harmless. If the model's sight, bead or stock change,
re-run the solver. The reason it had been "pointed, not sighted" was the
stock (models below), not the method.


**THE DOUBLE'S MODEL, REFINED (2026-10-09, `models/shotgun.js`).**
- **ExtrudeGeometry's bevel moves the WALLS out by `bevelSize`** (the caps stay
  on the outline at ±(depth/2 + bevelThickness)). The action's breech face is
  at 0.1145, not 0.112, its strap's top at 0.0397: anything placed "on" a
  surface by the outline's numbers was buried (the old safety was).
  `BFACE/STRAP/TABLE/SIDE` in the action block are the real surfaces.
- **A SHARP corner in an extruded outline becomes a spike**: the bevel moves a
  corner out along its bisector. The stock's head corner stood 1.7 cm over the
  tang, square in the sight picture. Round every corner a bevel will see.
- **A SHOTGUN STOCK DROPS**: the comb ~4 cm and the heel ~6 cm under the rib's
  line (it had a rifle's 1.6 cm and a heel above the rib). `WRIST` +
  `wristTop(x)` are the shared line the stock and the top tang are drawn on;
  the wood's real top is `STOCK_BEVEL` above it.
- **One square texture laid on by x,y smears across every face of constant
  y**: the top strap was stripes. `triUV(geo, fn, from, to)` maps each
  triangle of an (unindexed) extrusion by its own normal; the action's side
  caps get `actionSideTex(poly)` drawn to the side outline itself (gold inset
  border via `goldInset`), the walls get `actionWallTex`.
- Added: fences, firing-pin bushings, water-table slot, cocking dogs, gold
  cocking indicators, shaped/checkered top lever (tail turned up), top tang
  with the safety and SAFE (`letterTex`), rib lettering, mid-bead, bigger
  glowing front bead, horn fore-end tip + latch + escutcheon screws, crowned
  stock section, wrist checkering, gold stock oval, re-seated pad and cap.

**THE SAWN-OFF, OFF THE SCAN (2026-10-09; the owner: "use this for the sawed off
shotgun animations and model and all and make the aim like call of duty. make
the recoil alot too").** `assets/sawnoff.glb` is DJMaesen's "sawnoff animated"
(CC-BY-4.0) through `tools/gltfpack.py --tex 1024 --normal-tex 1024`: 1.75 MB,
a skinned pair of arms (7.4k verts) and the gun in nine named parts, ONE
nine-second clip. The built double (`models/shotgun.js`) is no longer imported
for the gun; `makeShell` stays as the fallback shell until the scan lands.
- **The clip is cut by time, read off its channels** (`tools/sgglb.js`, and a
  python sampler of the glTF's samplers): fire 0–0.43, one-shell reload
  0.43–3.6, two-shell 3.6–6.4, draw 6.8–7.4 (6.4–6.8 is the gun going down),
  idle 7.4–8.3, carry-at-a-run 8.3–8.6. `SG_SEG` / `SG_BEATS` (lever, break,
  eject, in-hand, seat, shut, end — seconds INTO THE CLIP). Three actions on one
  mixer: the whole clip with `timeScale 0` and its `time` set by hand (a move:
  shot / reload / draw, under the game's own clocks `sgFireT`, `sgRel`,
  `sgDrawT`), the idle subclip looping, the run subclip with its time set by
  `sgRunT` (forward at a run, back at 1.5× when it stops). Weights ALWAYS sum
  to one — what a mixer leaves unweighted is the bind pose. The move weight
  eases in and out over ~0.06 s (`G.wMove`) so a move's last frame blends into
  the idle; a hard cut popped.
- **Reload rate** `SG_REL_RATE` 1.4 / 1.25: the one-shell reload is LONGER in
  the clip than the two-shell one (3.17 s vs 2.8), so it runs faster. Two
  shells only when two chambers want one AND two are spare (`sgRelLoad`);
  otherwise the one-shell clip, which ejects the RIGHT shell (slug1, model
  −x = the right barrel after the half turn). `sgEject(which)` empties only the
  chambers the clip actually throws. Visibility of the two shells
  (`sgSights`): what the chamber held until the hull is thrown and in the hand
  (`inHand`), then only if that chamber is being filled.
- **THE RIG IS PLACED IN THE EYE'S FRAME, not by the six arm numbers.** The
  scan is the hands too, so it goes where its author's camera put it:
  `SG_HOLD_HIP` / `SG_HOLD_ADS` = [x, y, z, pitch, yaw, roll] in view space,
  blended by `easeInOutCubic(magAim)`, composed and multiplied by the INVERSE
  of the arm rig's base (`ARM_BASE`, `(ARM_ROT_X, −0.45, 0.10)`) into
  `sgRig.matrix` (`matrixAutoUpdate` off). So the sway, look-lag, bob and the
  kick still ride the arm rig like every tool's, and `sgPose` is ONLY the
  kick. Measured at rest: the author's hold is camera (0.02, 0.13, −0.32) m
  looking a shade down at the gun's origin; the hip hold is that moved 8 cm
  right, 15 cm down, 40 back, pitched +0.03, yawed in 0.02, canted 0.10. ADS:
  bores along the view axis pitched up 0.0737 so the bead (an empty
  `sgBead` 6.2 cm over the barrels' end, in `front`'s frame) sits at
  (0, 0, −0.80) from an eye 2.8 cm over the rib's rear; `sgSights` pins it
  (measured: NDC (0, 0) at full aim) and lets go entirely past six tenths of
  a kick, so the sights JUMP (bead to +0.24 NDC aimed, +0.47 from the hip,
  settled in ~0.35 s). The old pin relax `(1 − kick·0.9)` left the aimed kick
  at 0.03 — nothing.
- **Marks in the barrels' frame** (centimetres, `front`): bores' mouths at
  (∓1.81, 4.09, 30) — the slugs sit at (∓1.8, 4.1, −2.5), the front mesh ends
  at z 30; the barrels' top is 6.1 over the node. Sparks and the flash go down
  `front`'s +Z, not the old gun's +X.
- **IT IS DARK.** Albedo means 31/255 (arms) and 55 (gun). A plain grey in its
  place lit fine, so the maps are lifted through `material.color` (2.0 / 2.0,
  `SG_LIFT_*`) rather than the hand's lights touched. `ringEnv()` on both
  materials (`SG_ENV` 1.3) so the blued steel has something to reflect.
  `frustumCulled` off on every mesh: the skinned arms' bounds are the bind
  pose.
- **Kick** (`SG_KICK`): rig pitch 0.46 (× 0.8 aimed), lift 0.05, push 0.17,
  roll 1.1 × `sgRoll`, a yaw of ±0.07 drawn per shot; look nudge 0.27 rad (−0.07
  aimed) paid out over three frames, 78 % of it climbing back; `magKickV` 14,
  `magYawV` ±9, fovKick 14, `vmImpulse(+2.5)` (the old −5 dipped the gun for
  two frames before it rose — a landing, not a shot), `SG_KICK_FALL` 0.17,
  cap 1.7. `SG_ZOOM` 0.11 (the .44 keeps `MAG_ZOOM` 0.22).
- **The draw** is the clip's plus a quarter-metre drop of the rig squared out
  over `SG_DRAW` 0.55 s, so it comes up from UNDER the frame (the clip's own
  drop is 16 cm, still in the picture at the hip).
- **Icons and shells.** `sgGunStatic` (the `sawnoff` subtree cloned at rest,
  scaled 0.01) is the item's `iconModel`/`inspectModel`; `sgShellSrc` is one
  `slug1` mesh at 0.72 (the scan's shell is big for a twelve-bore);
  `makeShellSix` fills its group when the scan lands (`sgShellFill`), and
  `shells2IconItem` has NO drawn icon any more — `itemIcon` renders from a model
  whenever one exists and never falls back to `icon`. `ICON_CACHE_V` → v6.
  `sgDropWorldShell` needed `rest: camera.position.y − EYE_HEIGHT`: a gib on
  the sand with no `rest` has no floor (measured y −11 after a reload on the
  beach; the owner's built shell had the same hole).
- **Declaration order bit once**: `shells2IconItem` is built at ~49k and used
  `sgShellSrc` from the gun block at ~50.6k — `sgShellSrc`/`sgShellClone` live
  above `makeShellSix` now.
- **The name changed** ('Double-Barrel Shotgun' → 'Sawn-Off Shotgun'); a save
  names items, so `packByName` also matches `item.was`.
- Harness: `tools/sgtest.js` still boots it (`__sgBoot`, `__sgSheet`);
  `tools/sgglb.js` views the scan alone at any clip time; `tools/sgads.js`,
  `sgcurve.js` and `sgshot.html` were written for the built double's named
  parts and do not know the scan. `__bw` has `sgG`, `sgRig`, `SG_HOLD_HIP/ADS`
  (mutable in place), `SG_KICK`, `itemIcon`, `shells2IconItem`.

**NO ARMS (2026-10-09; the owner: "I don't need the arms or fingers shown").**
The sawn-off's skinned arm mesh is hidden at load (`isSkinnedMesh → visible =
false`); the rig still runs, so the gun's parts and the two shells move as the
clip has them, and the shells in the reload cross the frame on their own.
The item is named **'The Sawed Off Shotgun'** (the owner's words; `was` keeps
both earlier names for saves).

**ONE PAIR OF SHELLS (2026-10-09; the owner: "only let purchasing shotgun ammo
be once").** `TRADER_STOCK.shells2` 1 (it was 5). Saves carry the stock, so a
save that still has five is read as the one untouched pair and anything under
five as none (`restore`, next to the `shotgun` default). Six shots in the
whole game: two in the gun, two with it, two bought.

**THE CHAMBERS AGREE WITH THE SHELLS (2026-10-09; the owner: "make the reload
actually make sense with how many shots you had, when he opens the chamber
it's not accurate").** `sgSights` draws each of the clip's two shells from
`what` the chamber holds at that beat: before `inHand` what it held
(`sgRelCh`); after, the fresh shell where one is going in (`sgRelLoad`), and
otherwise NOTHING if the clip threw that hull (`thrown`: right for reload1,
both for reload2) or what it held if the clip never touched it — the live
left shell used to VANISH from the open gun once the hand came up, because
only the chambers being filled were drawn from there. A spent hull wears a
sooted clone of the material (`spentMat`, colour × 0.42, rough), a live one
the red; the thrown hull is dark red in the air.
- **And the one-shell clip always throws the RIGHT shell.** When the left
  chamber alone wants one (fire both, load one, fire, buy more: `sgCh`
  [1, 2]), the two meshes swap chambers for that reload (`swap` in
  `sgSights`), and `sgEject` empties `sgRelLoad[0]`, not chamber 0. Traced
  with health pinned, every case reads right: [2,2]+2 → SS, both thrown, LL;
  [2,2]+1 → one thrown, LS (the hull stays, sooted); [2,1] → SL → LL with the
  live one never leaving; [1,2] → the thrown mesh is the left's, LL.

## 2026-10-13 — down the sights the gun is still

The owner: "the guns should not wobble around like that when aiming make it
like call of duty or half life 2 aim and gun control."

- `magSights`/`sgSights` put the rear sight on the crosshair by TRANSLATING
  the arm — they never correct how the gun is TURNED — so the view model's
  walk bob (`bx`, `by`), the follow-through of a turn (`vmLagX/Y`) and the
  shotgun's idle clip all swung the barrel across the crosshair while aimed.
- `adsSteady()` (next to `magAim`: eased aim, guns only) fades them as the
  sights come up: the walk bob × (1 − 0.92 a), the lag's intake
  × (1 − 0.88 a) and its settle twice as fast, `G.actIdle.timeScale`
  1 − a (the breathing held still), and the camera's own head bob
  × (1 − 0.8 a). The recoil is untouched — it is the gun's, and it springs
  back onto the sights.
- Measured on the .44, walking and turning (±0.35 rad yaw, ±0.08 pitch) for
  4 s: the rear sight's screen position range 0.0000 (hip 0.069), the
  barrel's direction range 0.31° (hip 17°).
- HARNESS: aiming reads `mouseBtns`, set only by POINTER events —
  `window.dispatchEvent(new PointerEvent('pointermove', { buttons: 2,
  pointerType: 'mouse' }))` holds the right button; `__bw.magAiming = true`
  is overwritten the next frame.

## The sawn-off held level (2026-10-14, "the shotguns aim should be more straight it tilts")
`SG_HOLD_HIP` roll 0.10 → 0; `SG_KICK.roll` 1.1 → 0.35 (it kicks up, it does not keel over); the arm rig's
look-lag roll (`vmLagY * 0.45`) at 15% while the sawn-off is equipped. ADS roll was already 0.

**A SWING COSTS A LITTLE STAMINA IN A FIGHT (2026-10-14).** `startDig`: `SWING_STAM` 0.04 + `SWING_STAM_HEAVY` 0.04 ×
power, only while `inCombat()` (something awake within 10 m) — digging the beach is free, and it never refuses a swing.

**THE RELOADS ARE MODELLED FOLEY (`GF`, `gfRender`, `gfPlay`, 2026-10-14).** The owner: the reload sounds
"sound fake and AI generated" — they were square/triangle oscillators swept down in pitch. Every reload
sound is now a short score of struck parts: an impulse (`click`: ms, lowpass, level) into inharmonic
decaying partials (`m`: [Hz, level, decay s]), a heavy part's falling body thump (`body`), and friction as
stick-slip grains through a band-pass (`rub`). Building blocks `gfCLICK` (spring/latch), `gfCLACK` (steel on
steel; `f` scales pitch, `body` its weight), `gfBRASS`, `gfTINK` (a case ringing on stone), `gfHULL` (hollow
plastic), `gfTHUD` (a palm). Each score renders four takes once (pitch/decay/phase/noise re-rolled per take,
78 ms for all of them, warmed the first frame a gun is in your hand via `updateAmmoReadout` → `gfWarm`),
peaked to 0.9 and played at `GF[name].gain` with ±2.5 % rate and two early reflections (hands/chest, ground;
two more indoors). Spent .44 cases now land a beat later, one per fired round, rung out on a hard floor and a
whisper on sand (`gfHardFloor` = indoors and not the whale); the hulls likewise (`hullHard`/`hullSand`).
`sgTick` is gone; `sgThump` stays for the draw and the gore.

**THE GLINT COMES IN WITH THE HEAVY (`GLINT_FROM` 0.4; 2026-10-14, "i dont see the glint on shovel heavies").** It was
working — measured on both shovels at the cock and the overhead, on the lip — but only at FULL charge (`WIND_FULL`,
1.0 s), and a heavy is any hold past `WIND_TAP` (0.16 s), so a heavy thrown at half a second never showed one. Now it
runs up the edge at 40 % of the charge (~0.45 s on a shovel), grows from 0.45 to 0.8 of full, and at the top it pops
(`glintPop`) and holds at full; its size rides `glintK` too. The full mark is still the creak (`sfxWindFull`).

## What a blade sounds like on the world (2026-10-14)

The solid-hit branch plays `gfPlay('hitWood' | 'hitMetal' | 'hitStone')` (modal foley: a dead knock with a hollow
body; a bright crack over a low thud; a ringing clang) under the tool's recorded hit — `katBlock`/`katHit` for
blades, `blockMil`/`milHeavy` for the military shovel. Every walled site answers now (`siteBladeHit`, see
lighthouse.md).

**The fire left on the edge burns a little (2026-10-16).** `flameBurn` runs on every main blade hit now: the burning
heavy still sets `FLAME_BURN` (2.6 s × 0.17/s); a blow while `flame.k` ≥ `FLAME_LINGER.from` (0.12) with the flame
weapon in hand leaves `FLAME_LINGER.dur` (1 s) × min(1, k·1.4) of the same trickle — 0.17 hp at most — and never
shortens a burn already running.

**THE PEG'S STRING IS HELD: THRUST, THRUST, SLASH (`pegSlashing`, `PEG_KEYS[3]`).**
The owner asked for a light thrusting weapon that is good at range, with a
held combo of two thrusts and a slash. What it took:
- **THE PRESS IS THE ATTACK, NOT THE CLICK.** Every swing in this game goes out
  through `click`, which waits for the button to come back up; on the peg the
  `pointerdown` calls `attackAction()` (only with the lock or on the drag
  fallback, where a click would have swung) and sets `pegPressSwung` so the
  click that follows is swallowed. Holding chains at `PEG_LINK` while
  `windHeld` (the chain test in `updateViewmodel`); letting go finishes the beat
  in the air and stops. The string ends at the slash — hold through it and
  nothing more happens. Only **Shift + hold** arms the charge latch, and that is
  the charged lunge (stage 4); the imbroccata (stage 5) is unreachable now,
  its keys left in `PEG_KEYS` for the day it gets an input again.
  `pegLunging()` is stage 4 alone.
- **THE SLASH IS KEYED IN THE PEG'S OWN TRACK** and nothing shared: `thrusting()`
  stays true for the whole string (it routes the rapier's grip, reach and
  pose), and `pegSlashing()` is asked at the half-dozen places a sweep differs
  from a point — `bladeSwept()` (the shaft is swept along its whole arc, so a
  slash connects 20–35° either side of the crosshair where the thrusts miss),
  `sweepDirs` (crabs fan in yaw), `bladeLive` (the trail and sweep window
  `PEG_KEYS[3][1][0]`..`[3][0] + 0.02`), the impact's `cut` branch (freeze,
  roll, lens), `landBlade` (off: it is authored through the crosshair),
  `digImpact`'s lunge jolt (off), and the whoosh (`sfxHeavySwing`, timed so its
  swell lands on the contact). `digPower` is floored at `PEG_SLASH_P` (0.45)
  for the slash so the confirm is heavier than a jab's.
- **COCK → CONTACT IS ONE `in` SEGMENT AND CONTACT → THROUGH ONE `out`.**
  Intermediate keys on a strike put a velocity step at every key (the end of
  an `in` is fast, the start of the next segment is whatever its ease says),
  and a two-frame `inout` hang between keys read as a pop. Measured the pose
  lerp between the cock and the contact before relying on it: the tip bows a
  tenth of the frame above the straight line, which reads as a club's arc.
  The cock was solved INSIDE the frame (point (0.83, 0.68)) — the first solve
  put it at (0.95, 0.75) and the top of the peg left the picture for the
  whole hold.
- **THE TIP (`pegTipAt`, `PEG_TIP_FROM` 0.6).** A thrust landing at
  `stabReach() + 0.6` or more takes one more point (`pegTipHit`, read by
  `toolDmg`) with its own knock (`pegTipConfirm`). Measured with `__pt.hit`:
  a jab connects out to 4.8 m and the tip band is 3.7–4.8 m — past nearly
  everything's swing. The slash has no tip.
- **A PARRY WITH THE PEG IS FINER AND HITS HARDER** (`parryWin()`,
  `parryStunK()`, from `parryWinK` 0.75 / `parryStunK` 1.3 on the item): a
  0.15 s window against 0.20, a 2.7 s stagger against 2.1 and a further shove.
  The reel clips were mapped over a FIXED stun length (`MUT_STUN * stunK`,
  `CRAB_STUN`), so a longer stun clamped the clip to its first frame for the
  extra time; `u.st.stunMax` is what the reel is stretched over now, set by the
  parry and cleared when the stun ends (and by a gun stun that starts fresh).
- `tools/pegtest.js`: `__pt.setup()` (dev mode, heal, fallback look, the pale
  mutant pinned visible), `__pt.hit(d, ang, held)`, `__pt.press(frames, shift)`
  (real pointer events). **A woken creature kills the harness player and the
  page reloads to the title** — setup heals on an interval and dev mode stops
  their swings.

**THE DOUBLE CLEARS A STREET (2026-10-10).** The owner: it is meant to rip
groups of farmers apart. Measured before with `__blastTest`: five farmers a
metre apart at 3.5 m — three dead, the two on the ends UNTOUCHED (no pellet,
no shove, still coming); five at 6 m — one dead. Three changes:
- **The cone is wider and longer** (`SG_WAVE_A` 0.34 hip / 0.21 aimed,
  `SG_WAVE_R` 9, share `SG_WAVE_K` 0.62) and there is a **muzzle blast**:
  inside `SG_BLAST_R` 4.5 m and `SG_BLAST_A` 0.80 rad off the barrels,
  everything takes at least one pellet (up to `SG_BLAST_N` close in) and
  `A.blast` (closeness) feeds the shove.
- **Survivors are staggered, not just wounded** (`sgStagger`): the swing and
  chain are cancelled, the turn handed back, the biggest flinch played over a
  recoil 1.6-2.8x a normal one, and a shove of 0.7-1.6 m. `flinchPush` takes
  `d` (its decay) now, and **a shove during a recoil moves `u.hitFrom`** — the
  recoil branch puts the body back on `hitFrom` every frame, so before this a
  shove on a reeling creature was undone on the next line.
- **A blasted body bowls the men behind it** (`r.bowl`, set by
  `sgFinish(u, fwd)`, stepped by `sgBowl` from `updateMutRagdoll` during the
  first flight): a point, a stagger and a shove along the body's own velocity,
  once per body per man; never a boss or anything 3.4 m tall.
- **Each kill in one charge lands harder** (`sgShotKills`, reset in `sgFire`):
  hitstop up to 0.13 s, more trauma and lens, gore sound for the first three,
  a second body's thud on the 2nd and 4th.
Measured after: 3.5 m line — four dead, the fifth on 1 hp blown back 0.9 m;
6 m line — four of five dead; in your face at 2.2 m — the two at ±39° (missed
outright before) take a pellet each and are blown 1.1-1.2 m back. A man
directly behind the one you kill is bowled (a point, 1.3 s reel, ~1 m).
**The `thrown` readout in `__blastTest` reads a bone that may have been
severed** — a body with its waist taken reads 0.0 m while its ragdoll hips are
4-5 m away; read `u.rag.byName.Character1_Hips.p` to be sure. And the blast
tests kill the castle's twenty: reload before a live fight sample.

## The Artifact of The Sea, and artifacts in the plural (2026-10-15)

- `artWeapon()` is any weapon with any artifact. The whale's chain
  (`artCount`, `artAfterSwing`) now checks `W.artifact === whaleArtItem`; the
  hotbar/pack styling takes a `sea` class; an artifact item may carry its own
  pack mark (`artSvg`). `seaArtItem` is a `let` declared beside
  `whaleArtItem` because the hotbar is drawn at module time.
- **The wave** fires from `parryMutant`, `parryCrab` and `parryGull`
  (`seaParry`, gated on `seaOn()` and `seaArt.cd`). It lifts every awake,
  visible unit in `SEA_R` along a parabola; the lift is laid on AFTER a unit's
  update and taken off BEFORE its next (`seaLiftOff`/`seaLiftOn`) because
  creature heights are eased toward their floors — measured landing exactly
  back at 0.00. Hits land in the air (8 -> 6 measured). Gulls are knocked
  down instead. A creature hidden by the distance cull is skipped (a test
  that moves units away from their home stretch sees nothing lift — test
  where they live).
- The wave's materials are MeshBasic map+transparent+DoubleSide (the
  footprints' program) and `seaWarm` compiles them with the SCENE as the
  target (`renderer.compile(rig, camera, scene)`) — without it the warm
  compiles a fog-less variant the real draw does not use.

**THE PEG, WEAKER AND SLOWER (the owner, 2026-10-16).** "A little weaker than
the shovel but quicker — three light hits to kill a crab and one heavy — and
the animations more natural and not as quick."
- **Damage**: `dmgLight` 0.75, `dmgHeavy` 1.6, `tipDmg` 0.2 (the item's own;
  `toolDmg` reads `equipped.tipDmg ?? 1`). The spade is 1 / 2. A crab
  (CRAB_HP 2) takes three jabs; two tip jabs (1.9) still leave it standing;
  any heavy on a crab or gull kills (`Math.max(CRAB_HP, …)`); the pale (5)
  takes seven jabs against the spade's five. **Not 2/3**: three of those leave
  2.2e-16 hp and a crab that lives. Health is a float everywhere — nothing
  rounds it.
- **Timing**: `PEG_DUR` 0.44 / 0.44 / 0.80 / 1.05 / 0.84 (was 0.36 / 0.34 /
  0.68 / 0.95 / 0.72). With `pegRate` a jab is 0.51 s and chains at 0.28 s
  against the spade's 0.44 — quicker by the rate, lighter by the blow.
- **Eases**: draws `inout` (an arm gathers; `out` jumped back), extensions
  `in2` (arrives at twice its average speed, not three times), and the way
  home `home` (smoothstep with a small late swell, 1.0002 at its peak) where it
  was `back`, which left the target at 4.6x its average speed — the yank off
  the target was most of "too quick". The hit hold runs to 0.58.
- **Measured** (`__pt.hit`): a jab 0.75, a tip jab 0.95, the held string 3.1;
  reach unchanged (hits at 4.5 m, tip from about 4 m). Three jabs kill a crab
  at 1.6 and at 2.4 m; a full Shift-hold lunge kills it outright.
- **Harness traps met doing it**: with `requestAnimationFrame` stubbed by the
  scratch boot, `__pt.hit` read no hits past 3.5 m — a fresh page gave 4.5 m.
  `__pt.press` cannot drive the lunge from `javascript_tool` (the press path
  reads state the harness cannot see); call `b.windHeld = true;
  b.startWind()`, step, then `b.releaseWind()`.

## The Flame on the peg: its heavy is the lunge (2026-10-17)

"flame artifact isnt working on peg". `flameWeapon()` was fine (the peg has `onDig`, so `isArtWeapon` takes it, and
the whale artifact always worked on it), but the flames rise only on a wind latched `windOverhead`, and the rapier
never latches it: `if (overheadHeld() && !thrusting())`, because its Shift hold is the coiled lunge, not a raise. So
on the peg `want` stayed 0 and `flameRelease` never set `flame.swing`. `flameHeavyWind()` (beside `flameRelease`) is
`windOverhead || equipped.rapier`: every rapier wind is its charged lunge, and both `flameTick` and `flameRelease`
ask it. Measured: k 0 → 0.63 → 0.99 over a two-second hold, `swing` true on release. The burn itself needed nothing:
the peg's blows land through `digImpact` → `bladeHitMutant(…, true)` → `flameBurn` like every other edge.
A new weapon whose heavy is not an overhead must be added to `flameHeavyWind`, or the Flame will sit dead on it.

## The Artifact of The Sea, rebuilt (2026-10-17)

The partner's original was never committed (see deep.md's PENDING), so it was rebuilt from the notes above. `seaArtItem`,
its section after the flame's (`SEA_*`, `sea`, `seaState`). A parry (`seaParry` at the end of `parryMutant`,
`parryCrab`, `parryGull`) on a weapon holding it, off cooldown (`SEA_CD` 6 s): a foam ring and a wall of water run out to
`SEA_R` 6.5 m, every awake visible mutant/crab in it is lifted on a 1.15 s arc (1.5 m; crabs 0.75 of that) and stunned
for it, units with `kind.hp >= 60` are only pushed, gulls are knocked down. Measured: lands back at y 0.000; a jab at
0.99 m up does 1.5; a crab killed up there finishes the arc. Traps met:
- **Off/on round the creature updates** (`seaLiftOff` before `updateCrab`, `seaLiftOn` after `samSmoothPose`). A blow
  in the air writes `hitFrom` with the lift in it and the knock code copies `hitFrom` back: the lift is taken out of a
  `hitFrom` that changed since the last frame ended (`L.hf`), or the unit is lifted twice.
- **A kill resolves inside the creature's update, with the lift off**, so the ragdoll was built 1.3 m down and the
  body snapped. `mutRagdoll` calls `seaRagFrom(u)` first, which puts the lift back (`L.off`) and drops the record.
- **`clone(true)` copies `userData` as JSON**: a clone's `userData.pearl` is a plain object. Find parts by name.
- **The save's `took` replays a pickup on restore**: a hand-edited save that drops an item from `pack` but keeps its
  "Take ..." in `took` loses it (taken by the replay, then the pack is laid over it). Edit both.

## The Flame: a burn you can see, and burning rounds (2026-10-17)

"fire artifact isnt working fix it". Measured first, on a fresh skip-intro load: the catch, the burning swing and
the burn itself all worked on the sand shovel, the military shovel, the katana and the peg (k 1.00, `swing` true,
`st.burn.t` 2.58 on the pale, hp ticking), and the artifact came back on its weapon across a checkpoint reload.
What did not work:
- **You could not see a creature burn.** `flameTick`'s emission on a burning unit was 16 tongues a second, 8-14 cm,
  in a band at the chest: a still of a burning pale showed five flames, two orange specks. Now 75 a second over the
  shins to the shoulders (`h` × 0.12-0.84, `h` scaled by `u.g.scale.y`), 13-40 cm, a faint body-sized glow (5/s),
  embers (12/s) and `flameRoomLamp` on the nearest burning unit within 40 m whenever the blade is not using it
  (`flame.k <= 0.02`). `flameWorld`'s pool 320 → 900 (about 45 live on one burning body). The burn's damage is the
  owner's second-pass number, unchanged.
- **On a gun it did nothing.** `isArtWeapon` takes guns (the whale's counts their hits), but `flameWeapon()` asks
  for `onDig`. `flameGunBurn(u)` (beside `FLAME_LINGER`): a round that lands from a gun holding the Flame leaves
  `FLAME_GUN.dur` 1.4 s of burn at the burn's own rate (0.24 of a point), refreshed, never stacked, never cutting a
  longer one short. Called after the revolver's `hurtMutant` and in `sgHitFoe` (once a blast, not a pellet).
  Measured: shotgun 27 + burn 1.40, revolver 14 + burn 1.40, the revolver without it 14 and no burn.
- Still not burnable: crabs and gulls (a heavy kills them outright anyway) and the pliosaur (`plioHurt`).

**THE SEA WAVE BREAKS (2026-10-18, "HYPER REALISTIC").** `SEA_WAVE_VS/FS` on a 96×14 band (`seaWaveGeo`): the profile
in the vertex shader (back face to a crest, a lip curling over by `uCurl`, height uneven round the ring), faceted
normals, moon sheen/fresnel, deep→green see-through crest, foam on the lip and streaks, posterised. 1.4 s (rise 0.35,
curl to 0.95, collapse), three spray bursts (the last off the lip), a crash at 0.48 (`playSampleAt('splash')` +
`sfxSurge`), `seaLamp` (in the scene from boot) flaring cyan, and a wet disc on the sand for 4 s. Stills: probes `wave`.

## 2026-10-19 — the sawn-off's sight picture; a held thing that is never drawn
- **Down the sights was a hip shot slid over** (the owner: "straighten the shotguns aim out it doesnt even look like
  aiming"). Measured in the eye's frame (muzzles against chambers, `tools/probes.js sgAim`), the old `SG_HOLD_ADS` had the
  bores 8° left, 13° up and rolled 13°, the breech 5 cm right and 9 cm low: the gun ran in off the bottom right to a bead
  pinned on the crosshair. Solved by Newton on the hold's pitch/yaw/roll (`sgSolve`): [0, -0.112, -0.297, 0.0159,
  -0.0056, -0.0189] — bores along the view with a degree of rise, level, the breech 2.7 cm under the eye. The idle's own
  roll leaned it up to 8° wherever the aim froze it: while aiming the idle is eased to its FIRST frame (the one solved on;
  its last frame is not its first). **Probe on the fake clock** (`burntest.js __clockOn/__adv`): with real-ms frames the
  0.55 s draw never finished and the first solve was done on the draw pose.
- **"My weapons went invisible when I loaded a checkpoint"** — not reproduced on the katana (8,300 px drawn before the
  save and after, beach and castle). What can do it is fixed: `toggleEquip` built a lazy `holdable` model even before its
  scan had landed (an empty clone for good — the revolver and every carried thing are lazy) — now only when
  `heldWarmReady`; and `vmSelfHeal` (every frame something is held): a pending build is built the frame its model lands,
  the held thing and everything to the hand is shown, a NaN transform is reset.

## 2026-10-19 — rounds go through: collaterals

The owner: "make bullets travel through enemies making collaterals possible". `magTrace` takes `magSkip`, a set of
bodies the round has already been through (crabs, gulls, creatures); `magFire` traces again past each foe it hits,
`MAG_PASS` 3 more at ×`MAG_PASS_K` 0.75 each (a pale one's file of four: 14, 11, 8, 6). What one body takes is
`magRoundHits(h, k, pass)` — false where the round stops (stone, sand, glass, the pliosaur, a gull on the island, a
raised `gunBlock` guard), true where it goes on, 'kill' where it killed what it went through; a headshot still pops
the head and goes on. Two or more killed by one round: hitstop 0.16 + 0.03·n and trauma 0.3·n. A spray of blood comes
off the far side of each body passed through. The sawn-off: each pellet that hits a foe traces on through `SG_PASS`
1 more at ×0.6 (not through a raised guard), into the same per-foe tally (`take`). Measured, `sh tools/probe.sh
collateral`: revolver 20,20,20,20 → 6,9,12,14; sawn-off at 1.2 m apart → dead, 4, 17, 20; `collateralKill` (health
9): dead, dead, 1, 3. Test exports: `mutSpawnTest(x, z, kind)`, `mutantsS()`, `magAmmoS()`, `loadGunsTest()`.

## 2026-10-31 — every guard's sparks off the contact (`guardSparks`)
The old square points (`spawnSparks`) on a block or parry came off the blade TIP, which in the guard lies off the right edge
of the view — beside the blow, not on it (whale.md's NOT DONE). Every block and parry of yours (crab, gull, shuriken, every
mutant, the pliosaur; the paladin's `palBlockFx` lost its own, `blockMutant`/`parryMutant` throw them) now throws Skrim's
streaks (`skSparks`, now with a size `k`) from `skSparkAt` along the line from what struck: claws and beaks 0.35–0.4, stars
0.5–0.6, men 1. Skrim's own come off `skrimGuardFx` as before (`blockMutant`/`parryMutant` skip `kind.skrim`, so one burst).
`spawnSparks` is left for your own blade's strikes and digs, which do land at the tip. `updateSkSparks` floors them at
`camera.y − playerEye()` outside the whale. Probe `dealerSide&m=guard`: 6 bursts parrying, 8 blocking, stills at mid-blade.

## 2026-11-14/15 — the bone mace
- `maceItem` (`slam: true`, dmg 2/5, swingK 1.5, windRate 0.62, stamK 1.5, hitStopK 0.08), `orientMace` puts the cord end
  at +Y and the knob (the head, the lip) at -0.21; the military rest rotation turns it so the handle is at the bottom.
- **Its own slam** (`MACE_HOLD`, `MACE_LAND`, `MACE_BOUNCE`, `maceHoldPose`, `maceSlamTrack`). The shared overhead (grip
  flipped to `VM_OVERHEAD_ROT`, hands slid to the neck by `gripY`) sent a club this long out to the horizon and back up
  standing in the middle; the wind-in flopped it horizontal. `wantOh` is 0 for `slam`, so it is held by the handle
  throughout and the poses do the turning. Track: hold → a short extra lift → quartic fall → bounce (0.07) → settle back a
  third (to S + 0.20: the weight) → easeInOut home.
- **Measured, not reasoned** (`tools/probes.js maceFrames` contact sheets + `maceAxes`): + pitch tips the head back toward
  you; the arm is yawed -0.45 at rest so a pitch alone tips the club sideways (the poses yaw back ~+0.45). `landBlade`
  TRANSLATES the arm until the lip (the head) is on the aim point, so the landing pose only sets the club's angle: past
  -1.6 pitch the handle ends above the head (hanging upside down from the top of the frame); at -1.2 with yaw 0.6 / roll
  0.7 the head is on the crosshair and the handle comes in from the bottom right.

## 2026-11-15 — the mace made heavy
- Plain hold = its heavy sweep (the slash cock); **Shift + hold = the slam**, charged at `slamRate` 0.36 (full in ~2.8 s),
  `windOverhead` from Shift only. `toolDmgBase`: `dmgSlam` 18 × (0.3 + 0.7 × charge^1.6) when `digOverhead`; light 2.4,
  heavy 5. `bladeRate` gives the mace its shape: windup ×1.55, strike ×0.72, through ×1.05, recovery ×1.45 (`swingK` 1.22);
  the slam ×0.85 to the strike then ×1.35+. Walk speed ×0.9 carried, ×0.7 swinging, ×0.62 charging the sweep, ×0.38 raised
  for the slam. `heavyVM`: look-lag ×1.5, settle ×0.6. Held-up tremble grows with the charge.
- Impact on connect (`equipped.slam` block after the generic slam): hitstop 0.10–0.21 slam / 0.07–0.13 light, trauma,
  fovKick, slamDip up to 0.24, vm impulse; every connect plays `smash` pitched down by power. A slam that meets nothing
  (`!connected`) calls `maceGround`: thud, jolt, sparks/grit.
- Measured headless (`maceFrames`, the slam sheet `mace_slam`): 3 s rise, a 3-frame hang, the fall in ~6 frames, the head on
  the crosshair for ~27 frames with the bounce, ~30 frames home.
- **Shockwave** (`maceShockwave`, `MACE_WAVE` MIN_P 0.82 / R 2.6 / DMG 0.55 of dmgSlam): on a slam's impact frame at
  P ≥ 0.82, connected or not — every live mutant/crab within R of `landPoint()` not already in `blade.hits` takes
  base × (1 − 0.6 d/R); a RingGeometry of grit (`maceRings`, canvas strip texture mapped inside→outside) expands over
  0.42 s, ticked from the movement step so it finishes even if you put the mace away.
- **Measured against bodies** (`tools/probes.js maceFight`, `mutSpawnTest`): a full Shift slam at dmgSlam 18 left a red
  mutant (29 hp at this scale) on 1 — raised to **30**, it kills the red outright and the two darks beside and behind it
  (the shockwave and the blade's cleave along its line). Light 2.4, the held sweep 5 — but only past `MUT_HEAVY` (P 0.85,
  i.e. ~79 % charge): at `windRate` 0.62 that was a 1.27 s hold and a 1.17 s one came out as a light, so it is 0.7 now.
- The shockwave ring sat at `landPoint()`'s own height — chest-high over the body, so it floated and read as far off; it is
  on the floor now (`camera.y − playerEye()`). It is frozen through the slam's hitstop (game time) and opens after. Its
  texture was a pale opaque band ("a plastic donut"): now a low-alpha grit front broken up by `destination-out` clods,
  wrapped round the ring with a random turn, and on open ground (`!inRoom() && !bwInCastle()`) the sand's own puffs.
- 2026-11-16, the owner: less damage, but a direct full slam one-hits the small ones, the wave weaker: dmgLight 2, dmgHeavy 4,
  dmgSlam 20 (a full slam kills a dark mutant at 19, not a red at 29), `MACE_WAVE.DMG` 0.3 (6 at the middle). Shock Ring 7.5 %.
- **Momentum (2026-11-16, the owner: "when you swing you use the momentum to swing back the other way … like Chivalry").** A
  press after the blow, up to `MACE_CHAIN_LATEST` 0.86 of the swing, queues `'return'`; it fires when the follow-through has
  run out (`p ≥ SLASH_THROUGH`), and `chainSwing` (mace branch) flips `slashDir`, alternates `comboStep`, carries a share
  of the last swing's power (0.12 + 0.5 × digPower, ≤ 0.55 — a heavy's back-swing hits harder) and starts a FRESH swing from
  the live pose (`startDig(carry, null, true)`, `maceChainSwing`: its rise runs at 0.95 not 1.55). Measured frame by frame
  (`maceCombo`): going straight from the follow-through into the next blow drove the head up through the vertical in the
  middle of the picture; rising into the mirrored cock first makes a figure of eight. The follow-through is longer (rate 1.5,
  ease-out cubic, `throughPose` carries 10–18 % further round and lower), and a body it lands in pulls the through's end 55 %
  back toward the blow (`_poseC`), so it stops short and the haul home starts from there.
- The backhand's poses by sign alone were not a mirror on screen (the arm's own yaw and lean): the handle stood at 108° at
  the blow against the forehand's 8°, and the follow-through dropped straight down. `MACE_BACK_ROLL` [1.1, 0.7] corrects the
  roll at the blow and the through's end; measured after: head (0,0) with the handle at (−0.53, 0.12) against the
  forehand's (0.51, 0.07).

## The mace's momentum, felt this time (2026-11-16)
The owner: "you didn't even change anything with the mace like I told you". The first pass had the figure-eight chain
(`chainSwing`), but it only fired on a click inside a 0.3 s window (impact → digT 0.86), and EVERYTHING ELSE still felt the
same: (1) the haul home without a click was the spade's `easeOutBack` — half-way to rest a few frames after the
follow-through, then a bounce: the "instant reset"; (2) a hold during a swing went through `startWind`, which cancels the
swing and forces the forehand (`comboStep = 0; slashDir = -1`), so a heavy threw the momentum away; (3) a click a moment
after the swing ran out started a fresh forehand from rest. Now:
- `maceSwingBack(out, from, rt)`: the recovery is a pendulum — cosine ease from the far end of the follow-through, the head
  dipping low through the middle (pitch +0.34·sin, lift −0.07·sin), 9 % past rest and back. Recovery rate 1.45 → 1.8,
  follow-through 1.5 → 1.75 (`bladeRate`).
- The chain window is from the fall to the end of the swing (`MACE_CHAIN_LATEST` 1.0, and `digT >= windupEnd()` instead of
  `digImpacted`); a click within 450 ms of a swing ending (`maceEndAt`) still goes the other way.
- A hold during a mace swing (or within 450 ms of one) is a CARRIED heavy (`maceCarry` in `startWind`): wound up the side
  the head is going (`-slashDir`), blended in over 0.24 of windT (`maceWindCarry`) instead of 0.10. Mirrored whole, the
  backhand cock hung off the top-left corner for the whole hold: `MACE_BACK_COCK` (side +0.30, lift −0.10) brings it in.
- `maceTurnK()` in `applyLook`: the look turns at 0.5 through the fall and follow-through, 0.75 for the rest of a swing,
  0.78 while holding — the Chivalry turn cap.
- Probe: `maceMomentum` (one click let run out; a click then a hold in its follow-through), sheets `one` and `carry`.

## The mace crushes, and its end and its heavy hold (2026-11-16, round 2)
- "Not as jabbing … a blunt force hit meant to crush": the mace no longer uses the blade's slashCock/Mark/Through (level
  cock, laid flat across the middle with the arms pushed out — a poke). `maceCrush(out, 0|1|2, P, d)` with `MACE_CK`,
  `MACE_CK_P`, `MACE_MK`, `MACE_TH` (forehand `f`, the momentum back-swing `b`): cocked UP over the shoulder, DOWN onto the
  mark the way the slam lands (`landBlade` puts the head on the aim), on through low; the strike is quartic in like the
  slam (hang, then drop). Read off held poses with `window.__bwPose` (a harness hook in `updateViewmodel`) and the probe
  `maceGrid&set=<json [label, pose] list>`: on screen +side is right, +roll tilts the head left (CCW), and with no
  `landBlade` the slam's landing pose sits at the bottom of the frame — a through pose is seen as it is, so it has to be
  framed by itself (lower than lift ≈ −0.05 it left the frame for a quarter second).
- "On a heavy swing the mace goes out of frame and you can't see the glint": the plain heavy's hold was the blade's level
  cock, head at the right edge (x 0.99) and the rest off it, and `updateGlint` found nothing in frame to sit on. The mace's
  own cock holds the head at (0.74, 0.85), the glint at (0.69, 0.63) — measured, `maceHolds`.
- "The end of the club is cut off": the scan's grip end is a stepped saw cut. `maceCapEnd` (in `orientMace`, once per
  geometry) brings every vertex past 7.5 cm from the end down onto a flat (the shaft is low-poly: its last ring under the
  steps is 23 cm down, so cutting triangles took off a quarter of the club) and puts a worn end on it: an ellipsoid no
  wider than the shaft, 3 cm proud, lumped and pitted by noise, skewed and ground flat on one side, grimed with vertex
  colour (its own material, `vertexColors`). Measure in the frame `w` puts it in (o.matrixWorld — `w` has no parent yet);
  in w's local frame the long axis is not y and the first try made a lens the length of the club.

- **The sawn-off hits a little harder** (2026-11-15, the owner: "make the shotgun hit a little harder"): `SG_PELLET_DMG`
  3.1 → 3.6 (+16 %; nine pellets a stride off 28 → 32). The falloff (`sgFall`, `SG_FULL` 4.5 / `SG_FAR` 24), the spread
  and the pellet count are as they were; the pliosaur's share reads the same constant.

## The mace toned down and slowed (2026-11-17)
"Not as overpowered in the start of the game … more fluid and not as quick." dmgLight 2 → 1.5, dmgHeavy 4 → 3, dmgSlam 20 → 14
(a full slam: red 29 → 10.8 with its wave, darks 19 → 5 — two slams, not one), swingK 1.22 → 1.5, windRate 0.7 → 0.62, stamK
1.8. `bladeRate`: the fall 0.72 → 0.95, a chained rise 0.95 → 1.15, the through 1.85. The light swing's fall eases
st²·(0.35·(3−2st)+0.65) — a smooth start into a fast end — instead of the slam's st⁴ hang-and-drop (which on every click read
as a snap). A swing is ~0.93 s (was ~0.75). The owner's "boulder impact hard 4" (`maceHeavy`) on a slam or charged swing
(P ≥ 0.45) that connects, and softer on a slam into the ground. Probe `maceFight`, `maceMomentum`.

## 2026-11-18 — the mace's click and plain heavy: one straight sweep (`maceSweepTrack`, `MACE_SWEEP`)
The owner: "take inspiration from this video with the mace light hits and regular heavy … keep the shift heavy the exact
same. the light hits need more of a straight fluid swing it moves all over the place". The reference (a first-person UE4
hammer set, watched frame by frame): a light swing is a 0.1 s cock, ONE fast sweep straight across the picture through the
middle (~0.15 s), the handle trailing, then up from below into rest (~0.4 s); a heavy the same with a big wind pulled far
back and a longer recovery.
- Traced before (`maceMomentum`, the head on screen): up to (0.66, 0.75) for 0.22 s, down through (0.20, −0.16) — under the
  crosshair — UP onto it for the blow (the aim pulling the head on), down to (−0.26, −0.66), and back along the BOTTOM of
  the picture past rest. A zig-zag and a loop.
- Now the head runs a straight line through the crosshair, on poses SOLVED for it (`tools/probes.js maceSolve`: five points
  a line, each the pose putting the head there with the handle at a set screen angle, coordinate descent from the previous
  point's answer; `__bwPose` holds a pose, the head is gripModel (0, −0.21, 0), the handle end (0, 0.6, 0)). Lines: forehand
  in from the upper right (0.80, 0.50), out the lower left; the back-swing mirrored; the heavy's cocked higher (0.86, 0.78).
  Catmull-Rom between keys; past the last key the line is extrapolated out of the frame, then `MACE_SWEEP_DOWN` (below the
  frame on the right) and up into rest. After: (0.77, 0.54) → (0.51, 0.33) → (0.21, 0.12) → (0, 0) → (−0.61, −0.40) →
  (−1.2, −0.77) out; the recovery all below y −1 until it rises at the right. The backhand heavy (−0.85, 0.76) → (0, 0) →
  (0.74, −0.69) → out.
- **Never blend the light and heavy lines**: solved apart they sit in different corners of the pose (yaw −1.1..−2.1 vs
  +0.2, roll of the other sign); half-way, the head left the line after the blow. A swing follows the heavy line only if it
  was released from a hold (`digCharged`); the HELD cock alone eases light → heavy by the charge (`maceSweepCock`).
- Stage timing, damage, the hit test, the chain and the hold are as they were; `maceCrush` now only serves `MACE_CK`'s old
  callers. The slam (`maceSlamTrack`) untouched. Walk speed charging: sweep 0.62 → 0.85, slam's raise 0.38 → 0.6 ("dont slow
  down the player as much when charging up the bone mace").
- **REVERTED the same day** (the owner: "revert the bone hits back it looks horrible keep the speed change"): `maceSweepTrack`,
  `MACE_SWEEP` and the sweep's hold cock are gone; the click and the plain heavy are `maceCrush` again (traced after: the
  same head path as before, frame for frame). KEPT: the charging walk speeds 0.85 / 0.6. The solver (`tools/probes.js
  maceSolve`) is still there — what it made was straight on the screen and still looked wrong to him: a straight head path
  is not what he wants from the mace.

## 2026-11-19 — Skrim's hook, a weapon (`hookItem`)
The owner: "make 'Skrims hook' a weapon give it the katana swings for now but the shift heavy should shoot the hook like
skrim does with the chain attached … not able to be spammed. the more you charge the shift heavy the further … the throw
hook should bring the enemy closer … held like skrim does and throw like him … not as far as the sword but more bleed and
fast speed … balanced but a very good late game weapon"; then "the point of the hook should face the enemy", "make the glint
on the tip", "the hook is really bright make it match the game", and of the contact sheet "the top left shot of this should
be how the hook should be held".
- **THE MODEL**: `assets/skrim-hook.glb` (`tools/hook_pack.py`): `skrim_hook` out of skrim.glb, unskinned, on its handle end
  (pommel at z 0), +Z out along it, its patch of his cloth albedo cropped and scaled to 256 (44 KB). Its point, by geodesic
  distance along the mesh from the pommel: (-0.082, 0.032, 0.253); the point's own tangent (0.46, -0.01, -0.89) — a hook's
  point aims back down at its handle.
- **THE HOLD** (`fitHook`): the katana's frame like the Bloody Blade (fist at the origin round the handle's middle,
  `HOOK_GRIP_Z`; length down -Y), ×1.3, turned `HOOK_TURN` 1.18 about its length (Euler 'ZXY' with `HOOK_LEAN` 0 outside it):
  upright, a question mark, its curl opening down the lens (dot with the lens forward 0.99) — the owner's pick off the sheet.
  `tools/hookaim.js` measures any turn/lean: point, where it aims, the curl's top, in the lens's frame. A lean of 0.35 aimed
  the point dead ahead but was not his pick. The view-model copy is dimmed (emissive 0.03, colour 0.78): the VM scene has lamps
  of its own and at the world copy's 0.17 it was the brightest thing on screen.
- **NUMBERS**: katana's dmg 2/3; `swingK` 0.72 (a light cut 33 frames to the katana's 46), `recoverK` 3.4, `reachK` 0.8,
  `HOOK_BLEED` 1.35 a cut (`bleedBuild(u, P, k)` — `k` new; `hurtMutant`'s and the artifact-frozen path's bleed ask
  `bloodHeld() || hookHeld()`). `glintSpan` 0.04 and `HOOK_LIP` on the point, so the glint stays on the tip. `katLike()`
  includes it (declared `let hookItem` beside `bloodItem`).
- **THE THROW** (`HK`, `hookThrow`, `hookTick`, `hookLay`): Shift + hold, LATCHED at `startWind` (`HK.wind`: held and ready)
  so the pose cannot flip mid-hold; `katStabbing()` and `wantOh` skip it (`hookThrowWind`), its cock is `hookCockPose` (up
  over the right shoulder, the arm circling faster as it fills, `sfxChainWhirl` once a turn). Release → 'whip' (0.12 s: the
  view model has no arm, so the throw IS the hook coming over in the fist) → 'out' (36 m/s from your fist — the VM hand
  projected and put 0.8 m down the lens's ray; at 0.45 the first links filled the corner) at what `magTrace` found within
  `HOOK_RANGE` 6–14 m by charge → 'bite' (`hookBite`: the round's table — damage 2, a little extra bleed, `sgStagger`; the
  great things — `bossDeath` or h ≥ 3.4 — and the frozen/down keep their feet) → hauled in by `flinchPush` steered each frame
  (v = min(22, 1 + (d − 2.1)·6.5), d ≈ 0) until 2.3 m, then staggered in reach → 'back' (30 m/s) → home, then `HOOK_CD` 6 s
  in which a Shift hold is the katana's stab. `startDig`/`startWind` refuse while it is out. Stamina `HOOK_STAM`. Sounds are
  Skrim's own chain set (`sfxChainPayout`/`Bite`/`Drag`/`Slap`/`Rattle`). Measured (`tools/hookweapon.js`, pale mutant at
  8.9 m): out 0.16 s, hauled 8.9 → 1.5 m in 0.45 s, home at 0.85 s, landed reeling.
- **THE CHAIN**: one InstancedMesh of Skrim's link (`skcLinkGeo`, built lazily — its constants are declared far below), a
  bowed line hand→hook with sag by slack and a travelling ripple; lit from within more than his (on the night beach his level
  was black). A 10-link verlet dangle off the pommel in the view model (`hookDangle`, `HD`; gravity is the world's down taken
  into the lens's frame).
- **PROBE CLOCK TRAP**: `b.frame(1)` headless steps a tiny dt (windT 0.27 in 70 frames); fixed-step tests eval
  `tools/burntest.js` and use `w.__clockOn()` + `w.__adv(n)`. And `toggleEquip` of the item already in hand UNEQUIPS it.
- **THE CHARGE'S LOOK** (same night): "have the bloody tip face down when charged" → a half roll about its length through the
  hold; "the hook tip should face left when charged" → measured (`tools/hookroll.js`: the point's on-screen aim per roll at
  full charge, and stills): NO roll aims the point itself left — a hook's point curls back at its handle, which is on the
  right — and then "it should look like this top middle screenshot when charged": the UNROLLED hold. `HK.roll` stays 0 (the
  markers still turn with it if it ever is not). The glint's in-shot test is 0.97/0.95 for the hook (0.82/0.80 walked the
  light down onto the pommel while the point sat at the frame's right edge over the shoulder).
- Dev mode grants it (`devGrantWeapons`).
- **(late, the same night)** "make it able to be thrown every time but it takes a little to come back" → `HOOK_CD` 0, the
  return lies `HOOK_LIE` 0.3 s then gathers to `HOOK_BACK` 12 m/s (was 30 at once). "make the hook swing 4 times with lights"
  → `HOOK_STRING` 4: the 'return' chain is allowed while `comboStep < 3` on the hook (`katBack()` reads its parity, so the
  poses alternate); TRAP: a chained swing passes `_pose` as its from-pose and `startDig` marks it `digCharged`, which the
  return branch refuses — the katana never noticed (its backhand never chains); the hook's chain clears it. Measured
  (`tools/hookcombo.js`): steps 0,1,2,3,0… against the katana's 0,1. "fix the hooks regular heavy … higher up and more
  straight horizontal" / "it should be straight across": the plain hold's cock and cut have their lift HELD at 0.36 and pitch
  at −0.34, roll ×0.05 (`tools/hookheavy.js` varied the mid-cut pose: only lift brings it up; pitch only turns it end-on),
  `slashRot` keeps the light grip, and `katFace` skips the hook (it aims the KATANA's 0.755 m point). Damage after: light
  1.5, heavy 3, throw 1.5. Looks: the hook at 512 with its normal map (`hook_pack.py`), metalness 0.3 off `ringEnv()`; the
  chains iron (metal 0.75, roughness ~0.37, `ringEnv()`, smooth). No made whirl while charging. The throw hits the whale's
  heaps (`skqPileStrike`'s test down its line → `skqPileHit`), and sits on his SKIN on the side it came from, in his frame
  (`HK.uo`, `hookOnHim`) — the round's point is his axis, inside him.

## 2026-11-20 — the hook's throw strikes what a cut strikes; the heavy through the crosshair
- The throw's trace is the gun's (`magTrace`: bodies, walls). It now stops on the nearest crate or impact prop down the line
  (`HK.to.kind === 'prop'`) and, where the iron arrives, runs the swing's own world tests along the throw (`hookWorldStrike`:
  `aimFarOver` stretches `aimRay`'s reach to the throw's length; crates, the sandcastle, glass and props, bones, the crying
  heads, the crow, gulls, bodies on the sand). `tools/hookcrate.js`: a crate 9 m off broken on arrival.
- The regular heavy's lift `HOOK_HEAVY_LIFT` 0.36 → 0.14: the point crossed the picture 0.28-0.33 above the middle; now
  within ±0.02 of it (`tools/hookheavyline.js`, `&lift=` sweeps; the crossing is linear in the lift, 1.33 ndc a unit).
- The hook landing (`hookImpact`): Skrim's recorded chain crash pitched down, his crack a hair after, the flesh hit, the links
  rattling at your hand; a longer hitstop (0.11 on flesh), shake, lens kick, the view model jerked.
- The thrown hook digs (the owner: "dig up mounds"): where it comes down on the beach `hookWorldStrike` tears a dig hole and
  opens a mound there (`revealMoundNear`), a splash in the surf; it also strikes the merchant (`traderStrike`) as a cut does.
  `tools/hookmound.js`: a mound 8 m off opened on arrival.

## 2026-11-20 — Skrim's hook: walls in every room, the drag on everything, a click hauls it back
The owner: "SKRIMS HOOK SHOULD COLLIDE WITH WALLS TOO AND COME BACK FROM THE POINT IT HITS. ALSO MAKE THE PROJECTILE HOOK THE
ENEMY AND BRING THEM CLOSER THAT ISNT WORKING. MAKE CLICKING AGAIN WHILE LAUNCHED PULL THE HOOK BACK."
- **Walls**: the throw's trace is the gun's (`magTrace` → `nearestSolidHit`), which knows walls only where a room has a wall
  index (`activeHitSites`: keep, tavern, catacombs, throne, dungeon, the castle, the bunker, the island, the house). Everywhere
  else — the temple's pillars, the undercroft, the whale, the dojo, the sewer — the iron flew through stone.
  `hookWallHit` (once, as it leaves): the temple off its solid grid (`tmpCellTop` over the floor by 0.6 m: pillars, not the
  sand), any other such room off its drawn model (`dropTargets`, no points, sprites or see-through). 2-3 ms a throw,
  measured in the undercroft (`tools/hookwalls.js`); a pillar 6.3 m off stopped it and it came home from there
  (`tools/hookpull.js &temple=1&k=wall`). A wall hit with no face (the grid) leaves no scar (`stampScar` needs `hit.face`).
- **The drag**: `hookBite`'s pull refused anything with `bossDeath` — and `KN_BASE` has it, so every knight-built fighter (the
  king, the dark knight, the paladin, the samurai, the knights) took the iron and did not move. Now everything under 3.4 m
  that is not stone, held, down or a puppet; a boss reels 0.8 / 0.6 (against 1.4 / 1.3) at the bite and the landing. The king
  in his own run-down (`hunt`) or turn is a puppet: the hook ends it (`kingBackToFight`) and hauls him. Measured: the pale one
  4 → 1.5 m, a knight 9.4 → 2.2, the king 7.9 → 2.5 (`tools/hookpull.js &k=`). (The dark knight on the BEACH does not move:
  his `fortBody` clamp refuses every step outside the castle — a probe artefact, not the hook.)
- **The recall** (`hookRecall`, on the press in the canvas `pointerdown`, before the swing latch): from flight, a wall or a
  body (let go), straight home at `HOOK_RECALL` 30 m/s with no lie; in the whip, simply kept. The release of that same click
  would have thrown a cut once it was home: `startDig` refuses for 450 ms after a recall (`HK.recallAt`). Measured: 9.9 m out
  in a body, home 0.38 s after the click.

## 2026-11-21 — the mace swung, not flailed (light + plain heavy; the Shift slam untouched)
The owner: "make the mace swing less of a flaily hit and more of a solid swing back and forth for both the light hit and heavy
hit but keep the shift heavy slam … Mordhau and Chivalry 2 … they should feel like they have weight". What read as a flail
(`maceMomentum`, traced): the chop came down to the bottom of the frame, the club turned over ~1 rad of ROLL on the way, and
`maceSwingBack`'s pendulum dip looped it under the picture on the way home.
- **THE AXES THAT MAKE IT RIGID**: `armRig` is Euler XYZ, so applied to a vector it is roll, then yaw, then pitch. With the arm
  pitched forward to about level (pose pitch ≈ −1.0), the pose's ROLL is a turn about the world vertical through the hand — a
  door on a hinge — and YAW tilts that sweep's plane. So the strike and follow-through are interpolated poses that differ
  mostly in roll + side: one rigid rotation, nothing twists. (Pitch does NOT raise a club that is already pointing sideways:
  it turns it about its own length.)
- `MACE_CK/MK/TH` new values (read off `maceGrid` sheets): forehand cocked up over the right shoulder (head 0.82, 0.69),
  the blow with the head ON the crosshair (0.00, −0.06), out level lower left (−0.25, −0.50); backhand lifted from there up
  over the LEFT shoulder (−0.42, 0.11), across through (0.02, −0.09), out right (0.90, −0.05). Heavy: `MACE_CK_P` (kept in
  the frame — plain heavy hold head 0.97, 0.85, glint 0.81, 0.45, `maceHolds`), a little more reach and carry round.
- `maceSwingBack`: no dip. Pitch/lift/push come home first (the club rises out of the level sweep), yaw/roll/side ease in-out
  after it, and a small settle at the end. `landBlade` only NUDGES the mace's sweep (×0.34, as the katana): the head is on the
  crosshair already and the full shove bent the line. Chained rise 1.15 → 1.6 (it starts at the last swing's end).
- **WEIGHT IN THE VIEW**: `maceLean` (render roll, added to `hRoll` beside `hitRoll`): −slashDir × (0.022 + 0.02 P) while the
  head falls and carries through, easing back as it comes home. Probes: `maceMomentum`, `maceCombo`, `maceHolds`, `maceGrid`.
- The old backhand corrections (`MACE_BACK_ROLL`, `MACE_BACK_COCK`) are gone: the backhand is authored, not mirrored.

## 2026-11-21 — Skrim's hook pulls you in from the air (`hookZipStart`, `hookZipMove`, `HOOK_ZIP`)
The owner: "IF I SHOOT THE HOOK AND CONNECT WITH SOMETHING EVEN A WALL OR FLOOR WHILE MID AIR FROM A JUMP IT BRINGS ME FORWARD
LIKE THE HOOK PULLS ME IN … A GOOD WAY TO MOVE FAST DONT MAKE IT TOO MUCH … DONT MAKE IT LAGGY AND WEIRD".
- Thrown in the air (`HK.airThrow` at the release, or still in the air when it lands), the iron arriving on anything not a
  creature — a wall, a prop, the sand wall (`cliff`, also new: `surface: 'sand'`), the beach's sand (`HK.surfEnd`), a room's
  floor (`hookFloorAt`: the temple's, the gut's — the trace knows walls there, not ground) — and 2.6 m or more off: the chain
  goes taut (state `'zip'`, the iron held where it bit) and you are hauled at it, 7 → 17 m/s over 0.25 s, the climb or drop
  the chain's (`vy`, gravity taken back out that frame, down capped at −8), the lens kicked wide with the speed, a rattle each
  0.16 s. Let go 1.9 m short, after 1.1 s, when stopped on the way (progress under a quarter of the pace for 0.12 s), on
  putting it away or a menu; carried on at 0.55 of the pull (decaying 1.6/s in the air, 9 on the ground), off a wall or up
  to a ledge lifted (vy ≥ 3.4), and the chain recalled. Once a time in the air (`HK.zipUsed`, cleared on the ground). It
  moves you as a shove does, before every clamp and push-out (`clampPlayerToRoom` in it, the solids after).
- `tools/hookzip.js` (`&d=`, `&up=`, `&dir=floor`, `&ground=1`): from 4 m in the air at the sand wall, there in 0.37 s at
  up to 18 m/s and lifted at it; from 9 m, 9 m; down at the sand, 7.8 m along it at up to 19; standing, none. (The cliff is
  3.2 m: an upward throw clears it — nothing to pull to.)

## 2026-11-21: Skrim's hook does not take you through things

- The pull and its carry move you in `HOOK_STEP` 0.1 m steps (`hookStepSolid`), each pushed out of the solids and, in a room,
  through the room's own clamp (`clampPlayerToRoom`) — at 17 m/s a frame's half metre went past a wall's middle and the
  push-out finished it on the far side ("i just hooked over the pavillon wall and clipped through it", "i should never glitch
  through the tavern like this even using the hook"). `tools/hookthrough.js`: twelve pulls round the tavern at points through its
  walls, every one ends on its floor.
- The pavilion's yard is its gate's: `mushYardBar` (pavilion.md). `tools/yardbar.js`.
- The mounds and the banks: the throw marches its line every 15 cm against `driftAt` / `sandMoundAt` / `wbBermAt` and lands on
  the ground where it is above the line (the trace only knew the flat sand's mesh, so it went through a heap). The apron
  before the entrance rock: lands on it from in front; from the side the rock is met first.
- **The military shovel hits a quarter harder than the toy** ("make military shovel do more damage then the toy shovel not by alot
  make it balanced"): `dmgLight` 1.25, `dmgHeavy` 2.5 (the toy's default 1 / 2; the katana 2 / 3), the same speed. A dark
  mutant (8) in 7 cuts not 8; a red (13) in 11 cuts / 6 heavies, not 13 / 7. `tools/shoveldmg.js`.
- **The katana bleeds them, less than the Bloody Blade** ("make the katana do bleed damage too and edit its description. make it
  less bleed than the bloody blade"): `weaponBleedK()` is the one answer to "how much bleed does a cut build" — the Bloody
  Blade 1, Skrim's hook `HOOK_BLEED` 1.35, the katana `KAT_BLEED` 0.6 (a heavy ×1.7: 1.0), nothing else — asked by both
  places a hit builds bleed (`hurtMutantAt`, and a hit on one the Artifact holds). Its description: "A Holy Blade · Bleed Build
  Up +0.6 Per Hit, +1 Per Heavy · A Bleed Burst Takes 17% Of Their Health"; the shop's line says it bleeds them too.
  `tools/katbleed.js`: a red mutant, a cut then a heavy — katana 0.60 / +1.02, Bloody Blade 1.00 / +1.70, toy shovel 0.
- **The hook's regular heavy, handle in, point out, at one angle all through** ("the handle should be more inward towards the
  player and hook poking out more straightforward when swung", then "should swing all the way through at the angle of this middle
  screenshot"): the held pitch `HOOK_HEAVY_PITCH` −0.69, the fist `HOOK_HEAVY_IN` 0.1 nearer and the sweep `HOOK_HEAVY_YAW` 0.4
  round — laid on the ARM after the pose (`hookHvK`): added to `_pose` they built up, `_pose` carries over between frames. Lift
  0.18 puts the point through the crosshair again (`tools/hookheavyline.js`: ±0.02). And `hookHeavyFace`: measured, the iron
  keeps one turn to the LENS through the sweep, so it looks different at each place across the picture (end-on right of the
  middle, side-on at the left); it is turned with the sight line to it by how far that line has swung from the cut's sixth
  frame (`HOOK_MID_RAY` 0.712, −0.101) — the angle between the hook's length and the sight line holds 36–42° all the way (it
  ran 36→76°). TRAP: it must run AFTER `toolVM.quaternion.copy(_gQ)` — the grip's turn is written there every frame, and
  set before it was simply overwritten (the angle did not move whatever its sign). `tools/hookheavy2.js` (`&grid=`, `&at=`).

## 2026-11-21 (late): the hook and the gulls — tight
"make the seagulls hit boxes with the chain more tight if i fling the hook at them it hits them when it looks like a miss".
`magTrace` finds a gull by `isleBirdOnRay` with a ball of the bird's bounding radius (0.36–0.82 m: its spread wings) + 0.14
— the gun's forgiveness, so a throw a metre past a big one landed. `hookThrow` now keeps a gull target only if
`hookGullTight`: the line meets the bird's own triangles (a raycast on `B.m`) or passes within 12 cm of its middle; else the
throw flies on. Measured (`tools/gullhook.js`, 12 gulls × 8 bearings): 10 cm off the middle 96/96 both; 20 cm 96 → 51,
30 cm 96 → 22, 40 cm 96 → 6 (the 6 are lines really crossing a wing). The gun keeps the old ball.

## 2026-11-22 — the katana had no model and no swing (a comment ate them)
"the katana didnt spawn when i grabbed it from the statue": `katanaItem`'s `onDig: true, viewmodel: katanaVM,` sat inside the
`// (its bleed …)` comment on the line before (since 2026-11-21, in HEAD) — taken, it was in the pack with nothing in the hand.
Split onto their own line. Swept for the same thing (a trailing `//` with `key: value,` pairs after it): one more, the final
boss's `body, lungeStop, landSlop, limbR, foeLimbR, closeBody, stopPick` (his "hits connect" tuning of 11-20) — put back.

## 2026-11-22 — the hook: fire on the iron; never into the pavilion; never through a castle
- **The Flame's fire rides the iron** (`hookFireTick`, `HK.fire`): a shift-heavy throw let go with the flames up lights the iron;
  world flames (`flameWorld`) trail off it out and back, the room's lamp on it, the voice kept up; what it bites catches
  (`hookFireBurn`); out at `hookHome`. The hand's flames stop while the iron is away. `tools/hookfire.js`.
- **No pull into the pavilion** (`hookNoZipAt`, `HOOK_NO_PAV` 6.6 m round `MUSH_X/Z`): no pull ends inside it or crosses it.
  `tools/hookpav.js`.
- **Nothing of a castle is flown through** (`siteRay` — the blade's walk through a site's 1 m face grid, for any ray;
  `castleSiteHere`): each frame of a pull, and of its carry, the move is tested at the feet, middle and head; and the head's
  clamp in a castle asks the castle's faces (it asked the beach's floors). `tools/hookcastle.js`: 24 pulls (8 bearings x 30/55/75°),
  each frame's step tested for a crossed face — 0. (Going UP and OVER a wall onto its top is still possible; through it is not.)

## 2026-11-22 (night) — the water ball; the hook bites what is drawn
- **THE WATER BALL** (`SEA_BALL`, `seaBallFire`, `seaImpact`, `seaBallTick` in `seaTick`): the Sea set in a weapon, a Shift heavy
  charged past `SEA_BALL.charge` 0.75 (`releaseWind`, after `flameRelease`) throws a ball of the sea off the blade as it swings
  (26 m/s, a little gravity, 1.4 s); then 5 s spent (`seaBall.cd`, the slot hollow with `seacd` as for the wave). With the hook
  the ball rides the iron (`HK.water`, `seaHookTick`) and bursts where it arrives (in the hook's 'out' arrival). Hits: the gun's
  own trace with an origin, a reach and a pad (`magTrace(dir, O, R, pad)`, `MAG_R`/`MAG_PAD`). A body takes 7 (the katana's
  heavy 3, a .44 14) and a 0.7 s stagger; 2.4 m round the burst 3 and a flinch. Measured (`tools/seaball.js`): a pale 20 → 13,
  stun 0.70. Look: a displaced icosphere (two drifting noise fields), Fresnel to a night-sky reflection with the moon's
  highlight, caustic bands through its depth, its own glow; an additive glow shell; droplets shed behind (one Points pool, 420,
  round soft sprites); the burst a torn-edged crown sheet + a column + 120 droplets + `spawnSpray` + a pooled lamp's flash
  (`seaBall.lamp`, `lpAlways` 30, in the scene from boot). Sound: two recorded `splash` at 0.82/1.3 under `sfxSeaBurst` (a
  125→42 Hz thump, a lowpassed body, a bright slap, the spray's hiss coming down); `sfxSeaThrow` on the throw. Shaders warmed in
  `seaWarm`. The first look was too lumpy and neon: wobble 0.16 → 0.085, caustics pow 7 → 11 at half.
- **THE HOOK'S INVISIBLE CATCHES** ("i keep hitting random invisible stuff in the air when throwing the hook"): `crates` and
  `physProps` were tested without asking whether they were shown — a hidden or culled crate stopped the iron in empty air. Shown up
  to the scene now, and the face too. `tools/hookghost.js &at=isle|fort|tav|beach`: every bearing/pitch's catch against a ray at
  what is DRAWN; castle 1 → 0.
- **THE HOOK BITES WHAT IS DRAWN** ("give free use of the hook in the tavern i cant hook up"): rooms were known to the iron only by
  their wall index (the walking band) — in the tavern 458 of 480 throws found nothing (beams, ceiling, upper walls); on the island
  every throw. `hookDrawnHit` (in `hookThrow`, after the walls): down the line, the first SHOWN opaque face of the place you are in
  (`hookDrawnRoots`: tavern, keep, cellar house, dungeon, throne, catacombs, sewer, island; the castles keep their index, which
  knows every face). Tavern 22 → 377 caught, island 0 → 85, none short of anything drawn.

## 2026-11-23 — the hook "hitting things in the air" in XIII was its chain running out
"my hook hits things in the air i cant see fix this make it go through these laterns and strinhs across the castle" (a still
looking up between XIII's towers, the iron in open sky by the bunting).
- **NOTHING UP THERE CATCHES IT.** `tools/hookbunting.js`: 320 throws aimed straight at each of XIII's 20 lanterns, its rope
  points and its pennants — none bitten (all three are `bwGhost`, raycast off, and the wall index is built before the dressing
  is hung: `c13Thrive` waits on `c13Walls`); 428 throws up and round from under the lanterns — none short of a drawn face.
  `tools/hookfoeair.js`: no hidden body answers the trace there either. (`hookghost.js` takes `&at=c13` now.)
- **IT WAS THE END OF THE CHAIN.** `HOOK_RANGE` is 6–14 m and XIII's towers stand past it: a throw that met nothing stopped dead
  in the air at its reach, hung there `HOOK_LIE` (0.3 s), and played `sfxChainSlap` — the sound of a strike. Now a run-out in the
  air (`HK.runOut`, no `to`, not `surfEnd`) plays `sfxChainRunOut` (the links snapping taut at the hand, no slap, no heavy) and the
  iron carries on a hand and falls under its weight (to 9 m/s) while it is reeled in, for 0.9 s. Onto sand it still slaps.
  `tools/hookrunout.js` traces one. The reach itself is unchanged (a fight number): longer is the owner's call.

### The water ball's drop, its look and its burst, round two (2026-11-23, the owner: "have a lil drop of water in the bottom right that indicates when you have the water ball shot make the graphics of this water ball better and more of a impactful splash with it too")
- **The drop** (`#seadrop` in index.html, `seaDropHud`): bottom right (nothing else lives there), shown only while
  `seaWeapon()` and not in a menu, the pack, an inspect, a `*-cine` body class, the sketchbook or `cutNow()`. A clipped
  `<rect>` fills it from the bottom as `seaBall.cd` runs down; `.ready` lights it and breathes a glow; the frame it comes back
  it gets `.pop` (class removed, a reflow, added: the animation restarts). Driven from the frame loop beside `handGrabTick`
  (guarded on `deepLive`: the frame can run before the module is read that far), so a cut hides it at once — `update`
  returns early in cuts and would leave it up. `tools/seadrop.js` checks its states.
- **The ball**: drawn out along its velocity (`setFromUnitVectors(Y, dir)`, long by up to 1.4, thin across) instead of
  spinning; the fragment shader gains a lit heart (`pow(nv, 4)`) and foam — two noise octaves thresholded, thickest at the
  rim; the glow shell 0.5 → 0.8; a trail of MIST behind it.
- **The burst**: a mist pool (`seaMist`: soft round points that grow as they fade, drag-slowed), two ground rings (a fast
  bright one to 3.6 m, a slow faint one), an additive flash sprite at the heart, a dark wet patch on the sand for 7 s (only
  on open ground, `!inRoom()`), a second inner crown 0.16 s behind the first (`c.wait`), 150 + 45 droplets (the pool is 720),
  a bigger spray; a sub-thump under `sfxSeaBurst` and a third, late splash (the water coming back down); shake out to 9 m
  and a `fovKick`. All new meshes are compiled in `seaWarm`. Stills: `tools/seaball.js` (the original close-ups).
- (Trap, mine: `Write` on a path that existed replaced the original `tools/seaball.js` — restored from HEAD; check a tool
  name with `ls` before writing a new probe.)

## The slice in the sand goes the way the swing went (2026-11-23)
The owner: "make the slices in the sand actually go the direction it swipes". `stampDigHole` was given `_pf` (where you face),
so every cut left a slot running away from you. Measured with `tools/slashdir.js` (the view model's mesh centre in `vmCamera`
NDC through each swing): every light cut sweeps RIGHT TO LEFT on screen (katana, blood, hook, peg, military, shovel: x +0.8 →
−0.5), the mace's return LEFT TO RIGHT (−0.25 → +0.85), exactly as `slashDir` says (−1 = right to left). A katana-like blade's
back-cut is its own pose (`katBack()`: `alternate` and an odd `comboStep`), and without `alternate` it never takes one while
`slashDir` still flips — so for `katLike()` the side is `katBack() ? 1 : -1`, for the rest `slashDir`. In `digImpactCore`,
when `slashing()`: mark dir = right·d + 0.28·forward (right is (−fz, fx)), the mark 1.45x longer for a blade (`opts.sweep`),
the sand thrown with the edge. Overhead, slam, thrust and the thrown hook keep the forward. Checked (`tools/slashmark.js`):
a katana cut looking down −z left a mark pointing (−0.98, −0.21).
Harness trap: chaining swings by calling `startDig` mid-cut in the probe did not alternate (`comboStep` stayed 0) — the
queued click is spent on its own clock; the mace's return came from its `maceEndAt` window instead.

## 2026-11-24 — the hook connects with what is drawn; the wet throw's ball flies on
"the shift heavy with the hook with the water artifact is bad the splash stops the hook early from where you are throwing it make
sure the hook is better. it always getting stuck on invisible stuff make it connect with our colliders. it sometimes goes through
the beach walls ceiling everything make the connection better."
- **THE WET RUN-OUT** (`tools/hookwet.js`): on the open beach a wet throw that met nothing burst its ball at the chain's end, 14 m
  out in empty air (the katana's ball flies on ~36 m). Now at a run-out (`HK.runOut`) the ball leaves the iron (`seaHookLoose`:
  the hook's ball mesh handed to `seaBall.balls`, the throw's way at `SEA_BALL.speed`, its life less 0.2) and bursts where it
  lands: 25.6 m aimed −3°, ~44 m aimed up (its life's end). A throw that lands on something still bursts there.
- **`worldDrawnHit(O, dir, lim, minT)`** — the one test of what you can SEE: `scene` raycast down a line, the first face shown up to
  the scene, opaque (not transparent < 0.5, not additive, writes depth), not skinned (creatures are the trace's), not the sand,
  the sea, the blood instances, the dig holes/spoil or the footprints, not a sprite/points/line/proxy/`bwGhost`, not under a
  mutant's or crab's group or the hook's own links. In `hookThrow` after every other test: nearer than what was found, it is the
  catch; and a `solid` catch that is NOT drawn (`!to.drawn`, not sand) with nothing drawn within 0.6 m of it is dropped — the
  iron flies on to whatever is drawn further, or runs out. Then the IRON'S OWN LINE: from the hand to the catch, a drawn face
  nearer stops it there (the hand is a hand below-right of the eye; a corner the eye clears can stand in its way). TRAP: a
  probe that teleports the camera leaves the view model's hand where it was drawn last — 100 m off — so the hand test only runs
  with the hand within 1.5 m of the eye. Also in `seaBallTick`: the free ball asks it each step beside the gun's trace.
- On the open beach nothing drawn was known to the iron before (`hookDrawnRoots` returns [] off the rooms): the wreck, the dock
  house, the pavilion, the lighthouse, the house, the rocks.
- `tools/hookghost.js` counts both ways now: "caught short of anything drawn" (invisible catches) and "flew THROUGH something
  drawn" (a drawn face nearer than where it landed); `&at=beach&p=x,z` stands anywhere on the beach.

## 2026-11-25 — the hook against a wall at your face, and through a body; rounds seldom blocked, and blocked where you see it
- **"the hook is going through walls in the castle … it should connect with every surface it hits"**. From the street's middle
  nothing went through (`hookghost.js &at=fort`: 0 of 430; `hookcastle.js` pulls: 0 of 24). Stood UP AGAINST a wall it did:
  `hookghost.js &walls=1` (a body's width, 0.32 m, off the first drawn face down 32 bearings from 7 spots; thrown at it and along
  it) — 97 of 1259 ended inside the stone or past it, one 6.6 m beyond. `worldDrawnHit` and the castle's `siteRay` both skipped
  the first 0.3 m, and a body at a wall has its eye 0.2-0.3 m off it. Now the drawn test asks from 5 cm (`minT` 0.05 in
  `hookThrow`'s one test), what you hold skipped by name (`camera` in `skipRoots`), `siteRay` from 5 cm: 1 of 1264 (a face 5 cm off).
- **"sometimes it misses an enemy when it clearly went through them"**: the body was chosen once, at the throw, down the
  crosshair; one who stepped into the iron's flight was flown through. Each frame of 'out' asks `magTrace` from the iron over
  that frame's stretch (`HOOK_BODY_PAD` 0.1 wider than a round's body, `_hkF`); the first body met is bitten there (`hookAimOn`,
  the old foe block of `hookThrow` as a helper). The throw's own trace is that much wider too. `tools/hookpath.js`: stepped into
  its flight → bit; one in front of the one aimed at → bit the front one; a line 0.5 m from his middle → bit.
- **ROUNDS AND THE GUARD** ("i just shot the gun at the paladin and he took no damage in 5 bullets … if any enemy blocks a
  bullet make it visually be that have sparks fly and they sword goes up", "no one should be blocking the gun like that unless
  its shown but make blocking the gun less likely … all enemies"). A round (P 0.5) was a LIGHT blow to `hurtMutantCore`'s guard
  roll, so the paladin (dark knight, block 0.45) stopped 11 of 30 rounds into his chest (`tools/gunblock.js`), and the block it
  played was YOUR sword's (`dealerBlock`: sparks at your guard, your hand jarred) — nothing at him. Now `gunRound` is set while a
  .44 round or a sawn-off charge lands (`magRoundHits`, `sgHitFoe`); the roll is `GUN_BLOCK_K` (0.35) of a blow's, and only a
  body with a guard clip (`u.clips.block`) can make it; `gunBlockFx` shows it at HIM: the block clip from 30 % (`st.block`
  DEALER_BLOCK × 0.7), his weapon flashed, 30 sparks off the blade's face back toward you and 12 to each side, a metal ping,
  a 50 ms hitstop. Umbra's `gunBlocks` × 0.35 too. After: 8 of 60 blocked (13 %), each landed round 14. Shotgun damage unchanged.

## 2026-11-25 — the water ball that "sometimes doesnt shoot"
`tools/seafail.js` (the katana with the Sea, Shift held through the real `startWind`/`releaseWind`, 8 aims × 2 holds × 2): 32 of 32
thrown, none burst within 2 m — the throw itself never failed. What failed was silent: a heavy let go in the ball's 5 s coming back,
or short of its charge (0.75 of full; a fight's quick heavy). Now `SEA_BALL.charge` 0.55; once the charge is enough and the ball is
there, a slosh (`seaWindCue`, once a wind); a heavy past the charge while it is coming back gets `seaBallDry` — 14 drops off the blade
and a thin drip, plainly not a throw. Measured after: a 0.79 s heavy threw; one 0.4 s into the cooldown dribbled.
- (later, 2026-11-25) "every shift heavy should shoot the water ball not just fully charged. make sure the tear drop has to be full":
  `SEA_BALL.charge` 0 — any Shift heavy throws it, the drop (`seaBall.cd`) the only gate. And "the water ball hits the ground when
  shooting at a far enemy … accurate to explode where its actually aimed": it left the hand (below-right of the eye) down the
  crosshair's direction under gravity and dropped short. Now the crosshair's target (`magTrace` + `worldDrawnHit`, 60 m; 45 m in the
  open) is taken at the throw and the ball launched from the hand on the arc that arrives there (`v.y += ½ g t`), its life the flight's
  (`B.life`). `tools/seaaim.js`: a man at 10, 25 and 40 m hit every time (it fell onto the sand short of him before).

## 2026-11-25 (late) — thrown and shot things meet the body where it is drawn; no lag on a throw; the blades' carried heavy
- **"the water keeps hitting invisible barriers in the air so does the hook"** (the castle street). `tools/seaghost.js` (240 balls from
  five spots; `seaBall.lastHit` records what stopped each): every burst on nothing drawn was a MAN — the gun's body capsule
  (max(0.42, 0.72·hitR) + the thing's size ≈ 0.8 m round a farmer) took a ball or the iron going past his head at arm's length. A body
  the capsule reports is now asked again on his SKIN: `projBodyHit` (the centre line and four round the thing's edge, `cutTris`' triangles
  via `pbSkin`, once a frame per body and never older than 10 ms). The ball's flight, the hook's throw (on a miss the line goes on past
  him, `magSkip`) and its flight. After: 0 of 240 burst on nothing.
- **"map all enemies hit boxes better like that too"**: the .44 and the sawn-off's pellets through `magTraceSkin` (a capsule hit
  confirmed on the skin, else the round goes on past him; the head from the skin point's height). Melee is still the capsule (a blade's
  sweep, not a line).
- TRAP: `cutTris` read a skin from bones as they LAST WERE: the paladin's bones are not under his model, so `u.model.updateMatrixWorld`
  never moved them and his skin read empty (0 of 16188 triangles) — 0 of 30 rounds landed. Each skinned mesh's own bone tree is
  updated first now (`rb.updateWorldMatrix(true, true)`): 23 landed, 7 blocked, 0 missed. (It also fixes the blade's skin point on him.)
- **"improve projectiles they are laggy"**: the first throw near a castle built every big mesh's ray grid on the spot (74 ms). Grids are
  now built a slice at a time (`wdGridJob`, `wdGridTick` 1.5 ms a frame from `cpTick`; everything under a black), and a mesh without its
  grid yet is asked by three's own raycast that once. First throw 74 → 8 ms; a flying ball 7 ms a frame in the castle (4.5 without).
- **The katana's and the Bloody Blade's carried heavy** ("after the first light swing you can charge the second hit coming from the left
  to right with the mace try that with the bloody blade and katana"): `startWind`'s `maceCarry` now takes them too (`carryKind`), and
  their swing's end is stamped (`maceEndAt`) — a hold during a cut, or within 0.45 s of it, winds up on the far side and lets go back
  across (the backhand). Not yet looked at in a still.

## Melee on the skin (2026-11-25, the owner: "Yes, melee too")
- `meleeSkin(u, t, far, pad)` re-asks a body the capsule (`meleeT`) reported on its drawn skin (`projBodyHit`); a thing with no
  skin keeps the capsule. `window.__meleeCap = 1` puts the capsule back for measuring; `window.__msDbg = {}` counts asks / air / gap.
- Three doors: the blade sweep (`MELEE_PAD_EDGE` 0.08), the crosshair fan for thrusts (`MELEE_PAD_FAN` 0.18 + P·0.05) and
  `zDieStrike`. `aimLand` (where the arm slides the blade to) still uses the capsule — cosmetic.
- THE SWEEP HAS GAPS. A quick cut moves ~0.45 m between its sub-step lines at arm's length, wider than a man side-on: the skin
  alone let a body slip between two lines (the capsule's width had hidden it). `bladeSkinGap` fills the gap since the last line
  with lines ≤ 8 cm apart at his distance, only for a body the capsule already reported.
- COST: a beach mutant's skin is 9950 faces; a dozen lines a frame against it was 14–70 ms frames. `pbBoxes` sorts the frame's
  faces into boxes of ≤ 96 by bone, `pbBoxRay` reads only boxes a line passes, and a line passing no box grown by `rad` is
  turned away before its four edge lines: 0.075 ms a line (was ~2.5), reading the skin 1.6 ms once a frame. Farmer: 950 faces.
- Measured (`tools/meleeskin.js`, aims relative to the DRAWN crown — the pale is h 2.3 but drawn to 2.05, so the capsule landed
  25 cm over his real head): katana 118/120 light+heavy cuts land (only aims a full metre over the head now miss; the cut still
  passes through him from almost anywhere, as it is drawn); the thrust (peg) lands on the body where aimed and misses 0.3–0.5 m
  beside or over it — the capsule landed 38/60 and 41/60 of those aims, the skin 21 and 18. Worst frame +2–4 ms on the pale.
- Farmers BLOCK: a probe counting health must zero `u.kind.block` or blocked blows read as misses.

## 2026-11-25 — the hook's first throw hitched
"the hook also lags the game when throw". `tools/hooklag.js &at=beach|fort` (real time per frame, the draw split out by wrapping
`renderer.render`, new programs / textures / geometries a frame): the FIRST throw's sixth frame cost 71-74 ms, later throws 4-7 ms.
Two first-time costs: the chain (instanced, env-mapped) and the flying hook compiled when first drawn (`hookWarm`, compiled while the
hook is in hand: 72 → 44 ms), and then the game's update — `skaBuild` synthesising every chain sound at once on the first that
played (~40 ms). It is a generator now (`skaJob`), a few buffers a frame while the hook is held (`skaWarmTick`); `skaBuild` still
finishes it at once if asked first. After: no stall in flight; one ~19 ms frame left on the first return (not chased).

## 2026-11-25 — the kick on a body that is down; a kick's throw not left on a man who lived
- `kickStrike` order: a living man in reach → the nearer of a body's joint and a castle prop → the stray strikes. A body
  (`ragKick`): the joint and what is within a metre of it seeded 4.4 m/s along the kick and 1.4 up, falling off with distance;
  no blood, nothing cut (`ragHit` is the blade's). `ragBlowStart` wakes it and it settles again; `RAG_LEASH` still holds it
  within 1.5 m of where it first landed, so a body can be rolled, not walked down the street. `KICK.lastBody` for a probe.
  What it took to make a body MOVE (`tools/kickbody.js`): seeded on the near joints alone the hips went 0.04 m (the rest of
  him gripped the floor) — every joint gets at least 0.7 of the 5 m/s; ground friction is applied 36 times a frame, so 0.06 a
  pass ate 90 % of the speed in one frame — `r.kickT` gives 0.4 s at 0.003; and `ragBlowStart` only gave a body its second back
  if it was `done`: one asleep by stillness past the deadline slept again the same frame (0.07 m) — it resets `r.t` for any
  struck body now, the blade's too. After: hips 0.77 / 0.03 / 0.86 m on the beach, 0.93 and 0.99 m in the castle; one in three
  barely moves (not chased). A body lying against a stone prop: the prop takes the kick.
- `kickMan` set `killFling` before `hurtMutant` on a man with 1 hp; if he lived (armour, a ward) the throw stayed on him and the
  next blow of any kind flung him. Cleared when he is still alive.

## 2026-11-26 — the kick: everything a hit hits, crabs and gulls, a stamina cost, the kill thrown along it, the leg re-cut and lit
- **Every object** ("make the kick hit every object like a hit would … kick the sand and object and walls", "and kick mounds open"):
  after the living, the dead and a castle's props, `kickStrike` runs the swing's own `digImpactCore` with `KSTRIKE.on` — crates,
  glass, bone piles, heaps, the idol, every wall (`nearestSolidHit`: sound, chips, a scar), driftwood, the sand (a scuff,
  `stampDigHole`) and a mound under it (`revealMoundNear`). Its line: eye → 1.4 m ahead and 0.3 m off the floor, on 30 % past
  (or the look's own line if it meets the floor sooner). With `KSTRIKE.on` every creature branch is skipped (a weapon's damage is
  not a boot's), and `isBlade`/`slashing`/`bladeSwept` answer false. `KSTRIKE` is declared beside `slashing` — before every
  reader — not on `KICK` (TDZ).
- **Crabs** ("i couldnt even kick crabs"): nearest live crab in front within reach + 0.55: `hurtCrab(KICK_DMG)`, then if it lives a
  1.7 m boot (`recoilD`, over `recoilT` = 1.6 × the recoil — the recoil's `k` is over its own total now) and `stun` 0.7 (the
  riposte window). **Gulls** ("even when they are downed"): live ones `hurtGull` (doubled on a stunned one: it finishes it), dead
  ones `rdKick` along the deck. `KICK.lastCrab`, `KICK.lastGull` for probes.
- **Stamina** ("so you cant spam it"): `KICK_STAM` 0.2 of the bar, in or out of a fight; under half that or winded: no kick, a
  gasp and "OUT OF BREATH" (not `gaspOut`, which drops your guard).
- **The kill thrown along the kick** ("go flying in the direction kicked", `tools/kickkill.js &dirs=`): (1) `kickMan` cleared the
  throw when `u.st.alive` after `hurtMutant` — a dying man is `struck` and `alive` for a beat yet; (2) the kill's line came from
  `blowHitDir`, i.e. the last BLADE blow on record (`BLOW`) — let go; (3) a farmer could roll `farmZDieRoll` (dies standing) — not
  on a fling; (4) the skid (`r.slide`) kept his boots gripping (`q.foot`) — not for `r.kfly`. Now `killFling` 1.1, `kickKill`
  (horizontal ×1.3): along the kick in every direction, 3.7-4.3 m where nothing stands in the way. **PROBE TRAP**: hold the
  PLAYER at 1.4 m from the man, not the man in front of you — his own clamps (a solid prop, a house) move him away first.
- **The leg re-cut** ("make the trim on the leg way better"): `kick_pack.py` with `<W>/vf` (full-res frames): the colour mask is
  only the seed of an OpenCV GrabCut (`/usr/bin/python3` has cv2; the arch python does not) at half size — eroded middle sure,
  itself probable, a band round it probable background, the cabinet's side sure — then the piece on the bottom edge plus any the
  seed mostly was (the sock, parted by blur in the first frame), closed 10 px, a 1.5 px blur for the edge. Vision's person
  matte found little of a leg this blurred.
- **Lit where it is** ("react to the lighting like the hands"): `handTint(at, u, rects)` — the leg reads two strips either side of
  where it is drawn, low on the screen (`KICK_LUM_RECTS`), at its start and every third frame as it plays, eased 0.5.

## 2026-11-26 (later) — the jump kick; get-ups from the owner's four stand-ups; no floor under a downed man
- **Jump kick** ("make jump kicks more likely to knock someone down and they go further", "I SHOULD BE ABLE TO JUMP OFF LEDGES AND KICK
  PEOPLE MID AIR TOO"): `KICK.air` = off the ground when the sole goes out. It reaches a man up to 2.4 m below your feet and 0.6 m
  further; knockdown 85 % (boss 8 %); the ragdoll throw `far` 1.7 (`kickRagStart`'s seeds); a killing one `killFling` 1.5.
- **Get-ups** ("HERES SOME STAND ANIMATIONS … MAKE THEM FLUID AND SEAMLESS"): `Stand Up`, `Stand Up-2`, `Standing Up`, `Standing
  Up-2` → `mStandA-D` in the farmers' set (`NTAR_ONLY=mStandA,mStandB,mStandC,mStandD /Applications/Blender.app/Contents/MacOS/Blender
  -b -P tools/ntar_moves.py -- wong`; `blender` is NOT on the PATH; KEEP_YAW). 1.9 / 3.9 / 1.8 / 4.5 s. `kickRagRise` poses each
  candidate (and the kind's own `riseClip`) at frame 0 and picks the one whose chest faces and head height are nearest the ragdoll's,
  so its first frame is the pose he lies in; `st.riseClipNow`/`riseDur`, its own root travel from where he lay, and he turns back to
  you over the last third. Measured: all four used across runs, a joint jumps 0.01-0.03 m the frame the ragdoll lets go.
- **Not through the floor** ("they clip through the ground"): `downFloorKeep(u, floorY)` every frame of a man down (the fall's back
  half, the lie, every rise): the lowest of his big bones put 5 cm over his floor, the lift kept in `u.dfLift` and given back when he
  is up. The kick-rise passes its own floor (`st.riseFloor`): rebuilt from `riseFrom` each frame, a floor read off `p.y - dfLift`
  drifted under (0.31 m measured). After: worst 0.02 m.
- **The leg's trim, again** ("clean up here on the trim make the cuts more clean too", a still mid-kick: an orange bar beside the sock):
  the bar was the doorframe's white edge behind the sock, welded to it by the blur, lit warm. `kick_pack.py` now: the trousers are
  the DARK piece on the bottom edge (opened 3 px); of the pale, only the SOCK — the biggest pale piece at the trousers' top end —
  clipped to its own ellipse (1.8 σ) and to nothing past the trousers' right edge (the slab always stands there); a sock parted
  by the blur (frame 37) joined by the hull of its lower half and the trousers' top; closed, a 4 px Gaussian cut at a half. All four
  frames one piece, no holes.
- **The kick's sound** (the owner's "BODY KICK" file, "the second sound at 4 seconds … for anything it connects with"): 4.04-4.60 s →
  `assets/kick-hit.m4a`, bank `kickHit`, `sfxKickHit(k)` on every connection (men, crabs, gulls, bodies, props, stone, the world).
- **The merchant** ("make kicking the merchant count as a real hit"): within reach in front, `traderStruck` as a swing's.
- **The hook's chain** ("should never go through the ground or anything"): `hookLay` samples the floor under the line 9 times
  (`hookChainFloor`: the temple's/gut's, a castle's storeys, a room's, the sand with banks/rocks/boards) and holds every link 3.5 cm
  over it; `hookLineCheck` (8 Hz, not while whipping/flying/returning/zipping) recalls the iron when the line from your fist to it
  is shut by drawn geometry twice running. `tools/hookchain.js`: 0 of ~38,000 link-frames under the sand.

## A heavy body is asked on a light copy (2026-11-26, the owner: "everytime i swing at the orc i lag in the tavern fix this now")
- **`cutTris` SKINS EVERY VERTEX ON THE CPU, and the tavern's orc is 305,522 faces / 175,849 vertices in 29 skinned meshes**: 48.6 ms a
  read; with melee on the skin (`meleeSkin`, 2026-11-25) a swing at him read it every frame the blade was out and again as it landed
  (`blowSurface`): frames of 108-203 ms (`tools/orcswing.js`, in the tavern itself — a beach spawn does not dress him).
- `hitLod(G)`: a copy per geometry, made once — vertices snapped to a grid, each cell answered by ONE OF ITS OWN vertices (so it is
  skinned exactly as the drawn skin is there), collapsed faces dropped, the cell grown until the mesh is under its share of the
  BODY's budget (`hitLodPlan`, `HIT_FACES` 10000 — a cap per mesh left 240k of his faces: most of his 29 meshes are small). A body
  under the budget is read as before. Warmed a mesh a frame from `updateMutantUnit` (`hitLodWarm`), so the first swing does not pay.
- **`pbSkin` IS ONCE AN UPDATE NOW (`updateTick`), not "the drawn frame and never older than 10 ms"**: a slow frame is longer than
  10 ms, so in the frames that hurt it was read two and three times. `blowSurface` takes its faces off that read (`cutTrisNear`) for
  a body on a light copy.
- After: his skin read 2.1 ms (10,464 faces), swing frames 9.6-32.7 ms, every aim that landed still lands. Every body over 10k faces
  takes a light copy by the same rule (the Scourger 24.9k, the paladin 16k) — NOT re-measured on them: `tools/meleeskin.js` if a blow
  on one of them reads wrong.

## The water ball never bursts on a clock (2026-11-26, the owner: "i keep trying to throw a far water ball in the castle and it explodes mid air stop this now the hook as well")
- NOT an invisible barrier this time (`tools/seaghost.js`: 0 of 240 on nothing drawn) — its LIFE. The throw aims the arc at what the
  crosshair is on, capped at 45 m, and the ball burst 0.25 s after that flight ("spent in the air: it bursts there, a rain"): aimed at
  men further off, or just over their heads, it burst in the open air 45 m out (25 of the probe's 240 "ran out in the air"). The
  hook's part is `seaHookLoose`: a watered iron that meets nothing lets its ball go on alone, and that burst 1.2 s later.
- Now (`SEA_BALL.far/flMax/fall/out`): the aim is found out to 150 m; a far throw flies faster (never more than 2.2 s in the air, so
  its arc stays flat); past where it was thrown at it falls at 14 m/s² until it meets something; one that meets nothing in 9 s (or
  falls out of the world) thins to mist — no burst, no sound, no hurt (`lastHit.kind` 'faded').
- `tools/seafar.js` (open beach, elevations −2…50°, and the hook's loose ball): all end on sand or rock 48-108 m off, ≤ 0.6 m over the
  ground. The hook's own reach (`HOOK_RANGE` 6-14 m) is unchanged.

## The hook goes to what it was thrown at (2026-11-26, `HOOK_FAR`)
The owner, a still of the iron hanging in the air in the first castle's square, the men it was thrown at past it: "LOOK HOW THE
HOOK GETS STUCK MID AIR ON NOTHING … THERE IS INVISIBLE COLLIDERS IN THE AIR TAKE ALL OF THEMOUT NOW ONLY VISIBLE WALLS AND FLOOR
AND OBJECTS SHOULD BE HIT". `tools/hookghost.js &at=fort`: 428 throws, none caught short of a drawn face. It was the END OF ITS
CHAIN again (6-14 m by charge; see "IT WAS THE END OF THE CHAIN" above — the third time it has read as a wall in the air).
`hookThrow`: every test now reaches `HOOK_FAR` (30 m) whatever the charge; the charge only sets how far it flies when the
crosshair is on nothing (`DC`), where it runs out and falls as before. `HOOK_LINKS` 220 → 420 (32 m of chain).
`tools/hookfar.js`: a tap at a wall 15.6 m off bites it on the drawn point. NOT re-tuned: the haul of a body from 30 m takes
2.5 s at `HOOK_BACK`; a zip to a wall 30 m off is allowed.

## 2026-11-26 (late) — the kick quicker to the sole, a press held over; the jump a little higher, and the trader's higher jump
The owner: "make the kick more responsive. make the base jump a little higher then an upgrade to make it more high in the shop. dont
make it unbalanced". `tools/jumpkick.js` (beach, on the clock): a jump by the real key, the upgrade bought through `traderBuy`, the
same jump again, and the kick's timing and its held press.
- **The kick** (`KICK_UP_FPS` 30, `kickFP`, `KICK_BUF` 0.3): the leg up to the strike at 30 frames a second (was 15) — the sole out
  0.100 s after the key (was 0.20) — then held and down at 15 as before; the whole kick 0.72 s (0.87). A press while one still plays
  or cools is held 0.3 s and thrown the moment it can be (`KICK.buf`, `kickTick`): pressed 0.5 s into a kick, the next starts as it
  ends. `KICK_CD` 0.65 (0.75; the kick's own length is what spaces them now). The cost is unchanged — `KICK_STAM` 0.2 of the bar, so
  five in a row and you are winded.
- **The jump** (`JUMP_V` 4.3 -> 4.5, `JUMP_V_UP` 5.0, `jumpUp`): the climbs are laid out to the old 0.616 m lift + `ROCK_STEP` 0.42
  (undercroft.md: 1.03 m the tallest ledge; lighthouse.md: the tavern's 1.15 m crate wants the stool). The base is +6 cm (0.675 m
  by the arithmetic; measured at the eye 0.635), the upgrade +22 cm (0.83 m; eye 0.789, a 1.25 m ledge at most — no wall or roof).
- **The trader's upgrade** (`UPGRADE_ROWS` 'jumpUp' "Higher Jump", `TRADER_STOCK.jumpUp` 1, `TRADER_PRICE` 5 — between the pack's 4
  and the ring slot's 6; `drawUpgradeIcon('jump')`): bought, the stock is 0, and a save carries it in `trader` — the restore sets
  `jumpUp` from that stock (an old save has it in stock: not bought). It takes no slot (`shopNeedsSlot`). Measured: 7 jars -> 2,
  owned, a second buy refused. Harness: `__bw.jumpUp`, `bloodJarsS`, `keysS`, `traderBuyS`, `TRADER_STOCKS`, `shopHadS`, `kickFPS`.

## 2026-11-26 (night) — the hook's pull smooth end to end; the kick's view punch; the jump's upgrade is the start
"test the game and use the movement like a speedrunner use th hook to move fast and make it seem smoother to do … improve the feel of
the kicks", then "make the upgraded jump height the starting height then add the upgrade amount for sale".
`tools/hooksmooth.js` (the momentum probe's hook throw, logged EVERY frame: ground and vertical speed, the carry; `SMOOTH` the
biggest frame-to-frame change). PROBE TRAP in `tools/momentum.js`: its `tap` runs two frames, so the sample after a tapped hop reads
double (its "30.8 m/s at the hop" was that, not the game).
- **The start**: from standing to 8.2 m/s in one frame, then a ramp. `HK.zipFrom` (your speed when it bit, min 2.5) eased out to
  `HOOK_ZIP.max` over `ramp`: 4.8, 6.7, 8.5 … 17.5.
- **Grinding**: hauled at a point on the sand ahead you were driven into it and every lump pushed back — 20 → 12 → 17 → 11 m/s and
  ±4 m/s vertical, frame to frame. Feet within 0.55 m of `groundY` and the point not right under you: `vy` lifted to ≤ 1.6, so you skim.
- **The hand-off**: the frame the pull ended moved you by neither it nor the carry (11.0 → 1.7 → 9.4 m/s): `hookZipMove` steps the
  carry on that frame too. Now 11.5 → 10.6 → 10.3, the carry easing 10.3 → 8.5 with no wobble (the wobble was the grinding's).
- **The drop**: the last frames of a pull at a point below snapped your fall 0 → -8.6 m/s in one frame. `HK.zipVy` eases at 60
  m/s² (kept in step with the skim's lift, or it snapped back to the chain's drop when the lift let go): -1.0, -2.2 … -6.8.
  Biggest frame-to-frame change across a whole pull: 9.4 → 4.8 m/s (the first frame off standing).
- **REMOVED THE SAME NIGHT** (the owner, a still with the lens rolled most of a quarter turn: "the camera tilting has to go"): its
  undo ran only when nothing had written the look since the frame before; in a fight something does, so the roll was never taken back and
  every kick stacked another. Nothing turns `camera.quaternion` for a kick now (`viewPunch` is left uncalled); a lens effect has to be put
  on just for the render and taken off right after, never left on the camera. Measured after: 0.00° roll through six kicks.
- ~~**The view punch**~~ (`viewPunch(pitch, roll)`, `vpP/vpR`, spring K 260, ζ 0.78): undone at the frame's start beside `_shakePrev`
  (only if nobody wrote the look since — the mouse's write drops it, it never builds up), applied after the shake; not while dying or
  in a dialogue. `kickFeel` (once per kick, from `sfxKickHit`; `KICK.felt` reset in `kickStrike`): the view punched 3.1° up and 2.1°
  rolled, back in ~0.25 s after the hold; 1.2 m/s back off what you kicked on the ground (0.17 m); the hold 0.05-0.10 s by
  `KICK.mom`. `__bw.vpS()`, `hitstopS()`, `kickS()`. `tools/gatefarm.js &fight=1&kick=1` measures it.
- **The jump**: `JUMP_V` 4.5 → 5.0 (what the upgrade was, 0.83 m), `JUMP_V_UP` 5.0 → 5.45 (+15.5 cm again, 0.985 m: a 1.40 m ledge
  with `ROCK_STEP`). The shop's line says "about a fifth higher". Climbs laid out to the old lift are now easier, none harder.

## 2026-11-27 — the air kick's pogo: chain kicks in the air until you are winded
"MAKE UPON SUCCESSFUL JUMP KICK YOU PROPEL HIGHER TO BE ABLE TO CHAIN KICKS MID AIR UNTIL STAMINA IS OUT". In `kickFeel` (once per
kick that connects): in the air (`KICK.air` and not `onGround`) `vy` goes to at least `KICK_POGO` 5.2 (≈0.9 m more), `KICK.cd` 0,
and `KICK.chainOK` with `KICK.chain` `KICK_CHAIN` 0.14 s: `kickTick` cuts the rest of that kick for a press held over (`KICK.buf`) and
throws the next at once. Stamina gates it as it gates every kick (`KICK_STAM` 0.2: five, then "OUT OF BREATH"). `KICK.pogos` counts.
`tools/gatefarm.js &fight=1&air=1` (a jump at a gate farmer, Q every 8 frames for 4 s): 5 kicks, 2 bounces off men, feet to 1.97 m
(a plain jump 0.83), 87 of 240 frames airborne, stamina 1.00 → 0.22; with both men kicked away the rest whiffed and you came down.
A beach creature within 12 m of the pavilion stands on `groundUnder` (its front steps), not only `beachGroundAt` (pavilion.md).

## Gunplay pass: impact, recoil, physics of shooting (2026-11-27)

The owner: "make the gunplay way better too look at you are empty remaster and physics of shooting take anything from that and make our weappons more effective and more impact/recoil". Measured with `tools/gunfeel.js` (a farmer 6 m off on the open beach; `&n=` runs, `&fling=` overrides `MAG_FLING` via `window.__magFling`).

- **Kill throw.** The .44 dropped a man where he stood (P 0.5). `killFling` is a THRESHOLD door, not a scale: any value over 0.05 switches mutRagdoll to the 11 m/s street throw (0.12 threw 5 m, 0.3 threw 6, 0.65 threw 7.8). So the gun sets `killFling` 0.06 and a new `st.killFlingK` (`MAG_FLING` 0.45 × what the round still carries), which scales the same throw's speed (and its rise by sqrt). Result: ~1.7–2.0 m along the round. Both are reset if he lives.
- **Living hit.** No push of our own: his hit reel already carries him ~1.65 m back along the round. A flinch push on top changed nothing measurable.
- **Corpse shot** (`magShootCorpse`). `ragHit` with the seeds scaled moved a lying body 0.15–0.2 m. Seeding only the parts near the wound is held back by the rest's floor grip (the boot's lesson): every part is seeded, w ≥ 0.5. Velocity is NOT linear with distance: 4.4 m/s gave 0.22 m and 8.0 m/s gave 0.36 m (`MAG_CORPSE` 8). A frame trace showed the seed lands after the hitstop (~7 frames of nothing) and peaks at only ~2.7 m/s. The lying-body damping `dK` is NOT what holds it: exempting it for 0.3 s (`r.shotT`) changed nothing. It is left in, harmless.
- **Props and crates** (`magPropHit` / `magPropStruck`). Rounds used to pass through bottles, crates and loose things. Now a breakable takes `onImpact(12)`, a crate takes `breakCrate(c, 0.8)`, and a loose body takes `propShot` (speed ~0.95/r, clamped 1.8–6.5 m/s, plus spin). Hits use the prop's OWN faces, never its `hitProxy` sphere (that sphere would stop a round meant for the man behind the bottle). The raycaster does not skip invisible meshes, so filter by name or visibility. The sawn-off's pellets now also knock loose bodies (`loose` map in `sgFire`). Measured: a 0.22 m stone went 1.1 m, a 0.32 m one 0.26 m.
- **The shooter moves** (`gunSelfPush`, through `velocity` like the kick's push). On your feet: the .44 moves you 0.08 m, the sawn-off 0.22 m. In the air the push is larger and is kept. Fired at your feet in the air (looking down more than 0.3), the sawn-off lifts you: `vy` is capped at `lift` × 0.8 = 3.2, so it breaks a fall (-2.1 → +1.7) rather than flying you over walls. Off in the deep.
- **Recoil.** `magKickV` 27 → 31, look climb `up` 0.108 → 0.124 (measured peak 6.4° → ~8.2–8.8°; most still comes back through `magClimb`), `vmImpulse` -3.4 → -4.1, glare 0.30 → 0.36. **No roll anywhere** (the owner killed camera tilt). Note `trauma` is clamped to 1, so `addTrauma(1.7)` was already the maximum.
- **Hit feedback.** On a flesh hit: a puff of blood back toward you off the entry and a low `sgThump` knock. The exit spray and the entry puff skip `kind.stone` and `voice.wood` (puppets).
- **Damage.** `MAG_DMG` 14 → 16 (a 15-hp farmer now drops to one round in the chest), `SG_PELLET_DMG` 3.6 → 4.2, `SG_FULL` 4.5 → 5.5.

## 2026-11-27 — the blade meets the world (`SWALL`), steel meets steel (`bladeClash`), weight by weapon (`weaponHeft`, `hitShove`)

The owner: "physics … like a triple A game". Probes: `tools/swall.js`, `tools/clash.js`, `tools/solidcost.js`.
- **The edge's own lines against the solids.** The swing tested the world once, at the impact beat, down the crosshair (`digImpactCore`
  → `nearestSolidHit`), so a cut carried on through a wall and the follow-through swept on past it. Now `bladeSweep` runs a wall
  test through the strike: the edge's middle and tip (`cur[4]`, `cur[6]`, the sweep's screen points) as rays from the eye, out to
  where the DRAWN edge is (its distance from `vmCamera` clamped 0.6-1.7, plus 0.35). The first solid hit is `blade.wall` (with the
  pose of THAT frame: the next frame's pose already sat a quarter-screen into the stone). The impact fires on it (`solidStrikeFx`,
  the old solid branch factored out: sound, sparks, chips, scar) and the swing stops: `swallStart` → `swallTrack` replaces the
  pose track for the rest of the swing. Stone/metal/rock/concrete: a kick back toward `_poseA` (0.45 of the way, over the first 34%)
  then home; the clock runs 1.3x slower (a glance costs a beat). Wood: a bite held over the first 42%, then home. Measured (wall
  0.9 m ahead): the vm's centre reaches -0.02 on screen, is thrown back to +0.38, settles at the contact, then rest; open air crosses
  to -0.5 as before. A wall 0.5 m to your right stops a right-to-left cut at once (correct: the edge is in it). The aim-path solid
  hit (spades, a swing with no sweep) stops the swing the same way. A stopped swing cleaves nobody (`bladeSweep` returns while
  `SWALL.on`). The rapier, the mace's overhead and the boot keep their own.
- **Cost**: `nearestSolidHit` at 1.6 m by the wreck 0.28 ms mean (2 ms the first call), by the pier 0.02 ms; two a frame through a
  ~0.1 s strike.
- **Clash**: in the sweep, before a man's body, his weapon: `clashLive(u)` (armed: `bones.hand` + `bones.tip`; his strike live,
  `u.st.atk` within `A.wind - 0.08 .. A.wind + A.strike + 0.04`; not landed; facing you; not `bossDeath`/`noClash`; not fighting
  another man) and `raySegNear` (your edge's ray against his hand-to-tip segment) under 0.16 m → `blade.clash`. Impact:
  `bladeClash`: the clash ring + katBlock/blockMil, sparks at the contact (`skSparks`), hitstop 0.11-0.15, trauma, his swing
  cancelled (atk -1), stun 0.4 of a parry's, shoved 0.3 m, and your blade thrown back (`swallStart('metal')`). Nobody is cut.
  Measured over 50 s of the castle fight with 24 clicks timed into farmers' swings: 2 clashes. This IS a fight change (a trade
  that used to cut both ways can now be a clash), asked for as "AAA physics".
- **Weight**: `weaponHeft()` (mace 1.4, shovel 1.15, military 1.1, blades 0.9, rapier 0.62, fists 0.85, `equipped.heft` wins; the
  boot 1.1 whatever is in hand) scales `hitConnect`: hitstop and trauma ×heft, the jar and the lens ×√heft. And `hitShove`: the
  lens is pushed a few cm against the swing's travel (`swingTravel`, back and half the vertical) on a stiff spring (330/31), added
  to `_shakePrev` so it is undone every frame like the shake. NOT a rotation: the owner had the view punch taken out the same
  day ("the camera tilting has to go"), and `viewPunch` is dead code now.
- `lifeHit`/`larHit` (2026-11-25) already give live hit reactions on the bone struck, its momentum up the chain and the righting;
  nothing was added there.

## 2026-11-27 — held in the gold and kicked: he shatters like glass (`kickShatter`, `GLASS`)
The owner: "make when you immobilize a farmer then kick them they shatter like glass into pieces". `kickMan`: a man with `st.immob > 0`
(the whale artifact's Immobilize), not a boss/stone/giant → `kickShatter(u, kickDir)`: the hold released as a shatter (`artRelease(u,
true)`: the gold's burst, flash and sound), his posed body read (skinned meshes through `getVertexPosition`, world space) and cut into
shards on a 0.22 m grid by triangle centre and material (a farmer: ~76), each its own mesh on a gold-glinted DoubleSide copy of his
material, flung along the kick (more at the top), out from his middle and up, spinning; `glassTick` (from the frame, beside
`slashTick`): gravity, the floor under each (`glassFloor`: the tavern's, a room's, a castle's storeys, the sand; never above the
body's base by more than 0.6), a castle's stone / a room's edge bounces it back, a ringing knock on landing (`sfxPlankKnock`, 14 at
most), still after it slows, gone at 7-10 s. The death is `killMutant` (stats, log, drops, save) with every mesh of him hidden
(`u.shattered`) and no fling. Sounds: two `glassBreak`s, `sfxKickHit`, a light `smash`. Measured (`tools/glass.js`): 76 shards, all at
rest by 2 s, lowest 0.02 m over the floor, no errors. Temp names here are `_shd*` (`_glC`, `_gsV` were taken).

## Sparks cool (2026-11-27, the VFX pass)

Both spark pools (`spawnSparks` in the view model, `worldSparks` in the world) coloured every spark one warm tint scaled to
nothing, and flew at full speed until they died. `sparkHeat(out, o, t, hot)` is a cooling ramp: white-hot → yellow → orange →
dull red as the life left `t` goes 1 → 0, brightness `hot·(0.25 + 0.75t)`. Air drag is `exp(-2.6 dt)` (view) and
`exp(-3.0 dt)` (world) on top of gravity. Three in ten are "big" (longer life, faster, brighter) and the rest die at once:
life and speed go together. The points stay square, which suits the 0.62 render scale. `deflectLamp` now falls as
`(t/0.12)²`, with `lpSnap`.
- The world pool's size is now a `ShaderMaterial` (`wsparkPts`), measured by `tools/fxstill.js`. A 0.15 m point grown by
  distance was a fist-sized square at arm's length. On screen it is clamped now: big sparks (`aSz` 1) 2-6 px, small ones
  (0.4) 1.2-3.5 px. Still square, still additive; flecks that are black are discarded.

## Four kicks in a run (2026-11-27)

The owner: "MAKE THE KICK STAMINA RESULT IN ONLY 4 KICKS WHEN SPAMMING". A cost alone can't give a fixed count: the bar refills
between kicks (1/`STAM_REGEN` a second, about a ninth of it per 0.65 s cooldown), so stood mashing got more kicks than an air chain
(cooldown cut to 0.14 s) did. So:
- `KICK_STAM` is 0.25, a quarter of the bar.
- `startKick` counts a run. A kick within `KICK_RUN_GAP` (0.9 s) of the last one's start is the next in it, and the
  `KICK_RUN_MAX`th (4) sets the bar to 0 and `exhausted`. The breath comes back at 0.35 as always (~2 s).
- Measured by `tools/kickspam.js` (fixed clock): mashed every frame from a full bar, 4 kicks (bar 0.75 / 0.62 / 0.49 / 0,
  WINDED at 2.15 s). The next came at 4.17 s and was the last before the bar ran out. A kick every 1.5 s is never a run: the
  bar is back to 0.75 at each.
- With the stamina ring (`stamMax` 1.1) the count is still 4: the run sets the bar to 0, not the cost.

## The blade stopping on walls, taken out the same day (2026-11-27)
The owner: "TAKE OUT THE WEAPONS STOPPING ON WALLS WE ADDED TODAY". `BLADE_WALL_STOP = false` (beside `SWALL`):
- `bladeSweep` no longer asks the edge's own lines against the world (`blade.wall` is never set).
- The crosshair's solid hit in the impact still gives `solidStrikeFx` (sound, sparks, chips, scar) but no `swallStart`.
- The swing goes on through, as before that day. `SWALL` stays live for `bladeClash` (steel on a man's steel).
To bring the wall-stop back, set the flag to true.

## 2026-11-28 — gulls kicked out of the air; an air chain's hit climbs in pitch
- "make it so i can kick the seagulls out of the air": a live gull is in the boot's reach up to `GULL_KICK_UP` (2.0 m) over your feet,
  2.7 on a jump kick, and 0.5 m further out when it is above your chest (`kickStrike`'s gull pass). A kick kills it outright
  (11-27) and now throws its body along the kick (`rdKick`). `tools/gullkick.js &h=` holds a live gull still 1.2 m in front of you
  (position, `st.v`, `st.prev` every frame, facing AWAY from the wreck). Left to fly, it bonked off you or the sand before the strike,
  and kicked toward the wreck the boot met her hull first. 0.8 m and 1.5 m up: dead 6/6.
- "have each mid air kick sound go up slightly in pitch when consecutively successful": `KICK.airRun` counts air kicks that land in a
  row (`sfxKickHit`), reset on landing (the floor snap in the movement step) and when the last kick met nothing (`kickStrike`'s
  `lastStrikeHit`). Each step is `KICK_CHAIN_PITCH` (+5 %), up to six (+30 %), with the random wobble cut to ±1 % in a chain.
  Not yet heard live.

## Projectiles in the castles hit the beach under them (2026-11-28)
The owner, a still of the hook and its water burst high over the first castle's court: "IT HITS INVISIBLE STUFF ALL THE TIME … same with the water ball".
- **The castles are not `inRoom()`** (`bwInCastle()` is its own test). Every "on the beach" branch keyed on `!inRoom()` ran inside them: the hook's sand-wall ray and dune march, `magTrace`'s sand plane, and `worldDrawnHit` (which asks every visible mesh). The beach's `cliff` tile, a 520 m PlaneGeometry up to 4 m high, stands straight through the first castle (x 10-46), hidden inside its houses and walls but `visible`. Thrown up from the court (`tools/skyhits.js`, 400 hooks + 64 balls): 277 hook catches and 61 ball bursts were on it. A "visible face within 0.5 m" test calls it drawn — exclude the beach's own planes when judging a castle.
- Now: `wdCandidates` skips `cliff`, `sand`, `debris`, `rockGroup` in a castle; `magTrace`'s sand and the hook's cliff/dune tests run only `!inRoom() && !bwInCastle()`; `nearestSolidHit` skips `rockGroup` there. After: 0 of 330 hook catches, 0 of 64 balls on anything unseen (castle and beach both).
- **The sand wall is a solid of sand** (`nearestSolidHit`, surface 'sand'): `solidStrikeFx` gives it a sand thump and sand puffs, no sparks, no scar. The clamp holds you 1.8 m off its face (`CLIFF_BLOCK_X`), past a swing's ray, so the wall answers out to the swing's reach + 0.75. `lastDigSurf` stops `digImpact`'s connect sparks on sand and the sea; the mace's ring and ground slam throw none on the beach. `tools/sandwall.js` (needs a weapon equipped — `katanaItem`): 6/6 swings meet it as sand, 0 sparks.

## 2026-11-28 — the fire, rebuilt (`FLAME_FS`, `smokeWorld`, `sparkWorld`, `burnPoint`)
"DRASTICLY IMPROVE THE FIRE VFXS FOR THE ARTIFACT AND BRAZIERS. MAKE ENEMIES BURN SLIGHTLY LONGER TOO". The fire was one additive layer
(the flame pool, `FLAME_FS`): no smoke, embers as tiny round flames, and a burning body's flames a cylinder stood at his feet' spot.
- `FLAME_FS`: a white-yellow core low and in the middle (`core`), tips and old flame cooling to deep red, a flicker per tongue. Shared by
  the blade in the hand, the hook's fire, the burns and the braziers.
- `smokeWorld` (320, normal blending: it darkens): torn puffs, warm at their foot only (to 0.22 of their life — carried high, warm puffs
  read as orange balls), the night's grey above, growing and thinning. Over braziers (9/s near) and burning bodies (7/s).
- `sparkWorld` (360, additive): streaks along their own motion on screen, lifted while hot, falling as they cool, wandering; braziers
  pop bursts of 4-9 (`sparkBurst`) and their embers are sparks now; burning bodies throw 14/s.
- `burnPoint(u)`: a burning body's flames, sparks and smoke come off its own joints — its ragdoll's once it is down — so the fire is on
  him however he lies.
- Both pools are always drawn at zero instances when there is no fire, so they compile with the scene at the boot.
- Burns ~40 % longer: `FLAME_BURN.dur` 2.6 → 3.6 (dps untouched), `FLAME_LINGER.dur` 1.0 → 1.4, `FLAME_GUN.dur` 1.4 → 2.0, a brazier's
  1.5 → 2.2.
- `tools/firestill.js` (the first castle: a brazier near and far, a farmer held in the gold and set burning; cost): frame median 3.3 →
  3.7 ms with a brazier and a body burning. Its framing is poor — judge from crops of the frame's middle.

## 2026-11-28 — a round's walls were traced along the last SWING's line (`magTrace`, `_aimO` / `_aimD`)
`nearestSolidHit` asks `siteBladeHit` (every place with a wall index: tavern, keep, catacombs, throne room, dungeon, cellar, Castle XIII,
Elvédor's house, the island) and `fortBladeHit` — both walk `_aimO` + `_aimD`, which only the melee code sets (`aimRay`). `magTrace` set
`digRay` and not those, so a round in a room was traced along wherever your last swing pointed from wherever you stood then:
`tools/joltuse.js &part=round`, 148 of 160 rounds in the tavern passed a drawn wall. `magTrace` now puts the round's line in them for the
trace and the swing's back after (`_mtSO`/`_mtSD`): 0 of 160. And Jolt's copy of the drawn is asked after it (`magJoltSolid`, `__mjOff`):
a face it meets nearer than the trace's own answer (a sill, a step's nose, a slope — the indexes leave them out) is where the round
stops, its normal for the scar, its material asked of `worldDrawnHit` there. Castle XIII 46 → 30 past a drawn face (the rest: downward
rounds into `c13Plateau`, not in Jolt's copy); the tavern 3 rounds stopped nearer.

## 2026-12-02 — the camera left on its side; the kick cut off by the hand

- "if you get hit you go sideways … when i got hit while kicking": the hit's shake and the kick's lean are put on the camera for a draw
  and taken off after it; anything that threw between left it rolled, and `applyLook` (every mousemove) read the rolled camera back
  into the look and kept it. The taking-off is in a `finally`, `applyLook` zeroes the roll, and `levelLook` levels any roll left in
  play each frame (not in a cut: those that roll on purpose are frozen). Probe `rollFix`.
- "the interact animation and the kick animations get cut off": `kickTick` ended the kick the moment the hand went out (`HG.on`) —
  an E mid-kick cut the leg off in the air. The leg plays on beside the hand now (a kick is still refused while the hand is out).

## The swing that jumped in the wreck (2026-12-11)

The owner: "inside the shipwreck … when you swing the animation goes very quick and it glitches out slightly to where it goes
invisible". Not the animation: LONG FRAMES. `digT` advances by `dt` capped at 0.05, so a 90 ms frame moves the blade a big
step: a strike drawn in two frames reads as "very quick", and in between it is not drawn anywhere you saw. Headless probes
(`swingWreck`, `swingStills`) showed nothing; the real Chrome in the preview pane showed it at once (first blow 86–95 ms,
every blow 30–40 ms in the quarters). Three causes, each fixed at its door:
- **`nearestSolidHit` raycast the whole wreck** (`test(shipwreck)`: 150 meshes, 202k triangles; inside the hull the ray is
  inside every big mesh's bounds, so three.js tests them all). 6–9 ms a call, 2–3 calls a swing (`aimLand` on the press,
  twice in `digImpactCore`). Now `shipBladeHit`: the wreck's static faces in a 0.5 m grid walked by `siteBladeHit`
  (`buildShipIdx`, 100k triangles, 30 ms, built in idle time within 70 m by `shipIdxWarm` from `updateShip`). The loose
  things (stores, furniture, barricade, pots, key, peg, chests, bucket, coils, ring: `SHIP_DYN`, or under 1000 triangles)
  are still raycast mesh by mesh. 0.7–2.2 ms a call. Hits land at the same distances as the raycast did.
  And the wreck answers as what it is (`shipSurface`): it said 'rock' everywhere, so a katana on oak rang like stone and
  threw sparks.
- **`glassStrike` raycast every breakable prop in the game on every blow**, and three.js computes a geometry's bounds on
  its FIRST raycast: the first blow of a session bounded the world's props at once (35.6 ms). Props past the reach + 4 m
  (origin from `matrixWorld`, which the scene's own update keeps for hidden children too) are not asked.
- **The hit foley was rendered on the first blow** (`gfPlay` 15.8 ms): `gfWarm` only ran with a gun in hand. It runs now
  from `updateViewmodel` with anything in your hand.
After: three swings from a fresh load in the quarters, no frame over 25 ms; on the beach, 19 ms.

**How it was found (reusable):** in the preview pane, wrap the module's function declarations in the MIRROR's copy of
`main.js` only (`name = function (...a) { time; return orig.apply(this, a) }`: a module-level function declaration is a
mutable binding), record per-frame `dt` and `digT` on a rAF loop, call `__bw.attackActionS()`, read `window.__prof`.
`renderer.info.programs` before/after tells a compile from everything else. Resync the mirror afterwards.
## 2026-12-10 — the reloads: recordings, real brass, and a loader you can see
The owner: "change the reload sounds for the pistol and shotgun with something from the internet like call of duty or just
realistic also make the reload better the bullets during a reload look like ai generated."
- **Sounds.** A game's own audio cannot be taken; a shooter's reload is real parts recorded close, one sound per beat. Each
  `gfPlay` beat that has a file in `GF_REC` plays a cut of a real recording (`assets/reload/`, 15 files, 183 KB) through
  the SAME door as the modelled foley (rate jitter, reflections, `GF[name].gain` × `GF_REC_GAIN`); no file → the model.
  `tools/reload_sound_pack.py` cuts them from Pixabay recordings kept in `incoming/reload-src/` (table of cuts in the
  script; README has the credits). Loaded by `gfWarm` (first frame a gun is held) — NOT from `loadSamples`, which can run
  before the `GF_REC` consts exist (dead zone). `__bw.gfRecS()` / `gfRecSet(false)` for an A/B.
  - Cut points were read off spectrograms (`ffmpeg showspectrumpic`) and an onset list — I cannot hear. **A beat's sound
    must be ON its beat**: three cuts had their main hit 100-200 ms after the cut's start (the shut 117, the feed 196, the
    break 103); they start ≤ 50 ms before the hit now. **AAC overshoots on decode**: the packer re-measures the DECODED
    peak and backs the gain off until it is under −2.5 dBFS (one cut came back at 0.0).
  - `tools/reloadsound.js`: all 15 decoded; through an analyser on the effects bus each beat's recorded peak is within
    ~20 % of the modelled one it replaces (e.g. magShut 0.040 / 0.040, sgShut 0.070 / 0.058) and sounds 1.5-3x as long.
  - `MAG_FEED` 0.64 → 0.61 (the feed's sound and its rounds on the loader's push home).
- **The .44's rounds were a yellow dielectric lifted by emissive** — evenly glowing pellets. `ammoDress()` (first
  `makeCartridge`, never at module load) makes `AMMO_MATS` true metals in the night's own environment (`ringEnv`), with
  `ammoWearTex`; a spent case has a struck primer and a sooted mouth; the bullet has a driving band and a broken edge.
- **The brass leaves its chambers** (`magEjectBrass`): each case starts in its place on the ring, laid along the
  cylinder's axis, pushed out of the back together, true for 40 ms and then tumbling (g 6.5). It was six cases from one
  point with random velocities.
- **The loader is taken where you can see it.** The old hold put the gun at the foot of the frame, muzzle down, and the
  camera looked at the BACK of the loader's disc. Measured over a grid of holds (`tools/relhold.js`; the barrel's
  direction and the loader's place read in the camera's frame): at every left-flank-to-you hold the loader sat at NDC y
  −0.55…−0.8 behind its disc or the frame. `MAG_REL_KEYS` 0.52-0.81 now turn the gun over — muzzle up and to the left,
  lifted to 0.13 — so the loader comes in side-on beside the swung-out cylinder. **The pose's yaw sign is the ARM's: +
  turns the muzzle LEFT** (yaw −1.2 measured as barrel x +0.98). The loader rises from behind, hangs a beat, is driven
  home, twisted; its six rounds are hidden from 0.655 (they are in the gun) and the EMPTY loader draws back and drops.
- **The sawn-off's shells** wore the gun's material with its albedo doubled (`SG_LIFT_GUN` 2, right for blued steel):
  flat clipped red with a glowing head. `liveMat` is their own clone at `SG_LIFT_SHELL` 0.74, so the hand's lights model
  them. The clip itself (the scan's own animation) is untouched.
- Stills: `tools/reloadsheet.js` (`&tag=`, `&every=`, `&only=mag|sg`, `&f0=&f1=`); NOTE `sgCh` 1 is LIVE, 2 spent — a
  probe that sets [1,1] reloads nothing. `tmp-preview/reload-before-after.jpg`.

## 2026-12-11 — the bloody blade's charged backhand, its glint, the side it charges from
- **The side**: after two lights the third (charged) wound from the left whatever cut you had just made. `startWind`: for the katana and
  the bloody blade, `carryDir = comboStep % 2 === 1 ? -1 : 1` — it winds on the side the last cut left the blade. `tools/bladeglint.js
  &n=2` (a real two-cut chain through `attackAction`): the hold winds right, x 0.79.
- **The cock pose**: `KAT_B1` (the backhand's cocked frame) — the blade centre at x −0.59 instead of −0.80, so the glint is in frame.
- **The glint** jumped 0.2 m a frame: `updateGlint`'s walk along the edge in sixths is now refined by bisection (7 steps) to the in-frame
  limit, and while winding and held it eases to its target (`_glintH`, `glintHeldOn`, `1 - exp(-dt·30)`). Measured steady at −0.66…−0.68.

## No swing at all near the wreck, after the merge (2026-12-11)
The owner: "now i cant swing AT ALL while im near and in the ship". The merge of main brought `wallGone(W, id)` (the broken barrel's
faces skipped, castle.md) into `siteBladeHit`'s walk as `W.yhi[id] < -1e8`. The wreck's blade index (`buildShipIdx`) has no `yhi`, so
within 40 m of her every blow's ray (`nearestSolidHit` → `shipBladeHit` → `siteBladeHit`) threw a TypeError and the swing never began.
`wallGone` now answers false for an index without bands. `tools/probes.js shipSolid` aims from the quarters, hold and deck at eight
headings and swings once: as merged, every call THROWS; fixed, wood/metal at 1.3–3.7 m and the blow is fine.
- `swingWreck` missed it: its blows never reached her walls (SWALL 0). A probe of a hit path must show a hit.
- Any new site index walked by `siteBladeHit` must either carry every array the walk reads or be guarded where it is read.

## 2026-12-12 — the strong knight's hammer: held at the butt, wider, heavier
The owner: "the hammer is the wrong way look up how hammers are held and swung make it seem drastically more impactfull then the mace
and swing way wider" · "give hammer in dev mode".
- **Which way it was.** His `Maul` lies across its file's box on a diagonal (axis (0.74, 0.11, 0.66)); the box's longest side ran it in on
  a slant and the "wider end" test then cut the head and the pommel alike. `stkHammerBuild` now takes the principal axis of the points
  (1.20 of his units → 2.0 m in the world), the head as the end whose last tenth spreads wider (0.22 against the pommel's 0.04), and
  turns the head's own long way onto the frame's Z, the way an overhead travels. `tools/hammershape.js` (built alone; its stills came out
  2×1 — the renderer was not yet sized when it ran: measure from the file instead, as the note's numbers were).
- **Held as a maul is** (a sledge or maul: lower hand at the butt, the upper sliding down to it through the blow): `HAMMER_LEN` 1.30,
  `HAMMER_GRIP_Y` 0.85, the hand a hand's breadth off the butt (the mace is held at its middle). The guard shifts the grip to the neck
  by `gripY`, so it reads as a bar across the view — checked.
- **Wider**: per-item `arcK` (1.6) in `maceCrush` scales the cock and the through's roll and side ABOUT THE BLOW's (`MACE_MK`), so the head
  still crosses the crosshair at the hit (measured 0.02, 0.05), and raises the cock's pitch and yaw a little; `slamArcK` (1.4) in
  `maceHoldPose` and the release lift in `maceSlamTrack` (×k²). Heavy: head from x 1.94 (off the right edge, behind the shoulder) to
  −0.62, −1.22 out the lower left; the mace's 0.97 → −0.27. `tools/hamswing.js` (`&it=mace,hammer&kinds=click,heavy,slam&guard=1`).
- **Heavier**: `impactK` 1.6 on the mace's landing block and on `maceGround`; `heft` 2.4 (creatures' hit-confirm, `weaponHeft`); `hitStopK`
  0.16 on a kill; `waveK` 1.6 (the slam's ring 1.6× as wide, from a 51 % charge); `reachK` 1.12; and `hammerImpact` on top — `shakeBoost`
  (a multiplier on the shake past the trauma cap, decays 1.6/s; 1.6 on a full slam), the boulder pitched down, `sfxSlam`, bone cracks in
  flesh, a kill thud and two layers of dust/sparks on a slam. A ground slam measured: trauma 1.0 / hitstop 0.12 / fov 9.1 / dip 0.18 /
  boost 1.6 against the mace's 0.77 / 0.075 / 5.5 / 0.11 / 0. The mace untouched (every knob is the item's).
- In `devGrantWeapons` (and its strip), built from his file when it is first had (`stkHammerTick` asks `inventory.includes`).
- **Later the same day**: "have the hammer swing a little slower and heavier also make it a straight swing it moves all erratic too much.
  the glint is also wrong" → `arcK` widens ONLY the roll (the turn about the vertical; 0.3 of it behind the blow, all of it after), no
  side shift, pitch or yaw: the first try's cock lay flat off the right edge and stood up on the way to the blow — the twist — and kept
  the head off screen through the whole charge, so `updateGlint` (the lip, then the haft, for the first point in shot) lit the handle.
  `slamArcK` 1.12. `swingK` 1.8, `windRate` 0.5, `slamRate` 0.29. `tools/hamswing2.js` logs the haft's on-screen angle per frame (a
  twist is a jump in it) and the glint's distance from the head while a charge is held.
- "stop the leaning when swinging the hammer its annoying" → `noLean`: no `maceLean` view roll and no `hitRoll` on its connects.
- **Its icon** ("fix hammer icon", "make the head of the hammer be top right corner in the icon also fix the icon to the right above
  inspect"): `hammerIcon` (`iconModel`, `iconV` 3, `iconRot.flip`) — the mesh at 0.62 its length and 1.35 its thickness, its iron lifted
  ×1.8 with a warm emissive, so the head reads on the paper. The pack's preview drew it a speck because the turn was on a node and the
  mesh's own box was the slanted haft's fat one (`pvBox` fits by geometry boxes): `stkHammerBuild` now BAKES the turn into the points.
  `pvProfile` stands it (`has('hammer')`, metal, glint). `tools/hamicon.js`.
- **Invisible after a load** ("the hammer went invisible when loading the checkpoint for well man make this never happen for any weapon
  at any checkpoint if you have it"): built out of `strong-knight.glb`, ranked by his court (1085 + ext m) — at the well its parse waited
  in the far rest. `PACK_FILES` is now top-level (was inside `BW_FROM`) with the hammer in it; `heldFilesSoon` asks every carried
  thing's files `bwSoon` on `addToInventory`, `toggleEquip`, and a 1 s watch (a weapon in hand with no mesh); the hammer's own load is
  `bwGlb(..., urgent)` (new 4th argument → `bwParseLater`'s near chain). Note `bwSoon` only helps a file whose buffer has not arrived:
  once arrived, its parse is on the near or far chain by the reach it had then. `tools/hamckpt.js`.

**THE HAMMER'S GLINT, ON THE HEAD (2026-12-12, "the glint is also wrong").** Measured (`tools/hamswing2.js`, the head's screen point
and the glint's while the charge is held): the hammer held a hand off the butt puts its head 1.6 times the mace's distance from the
hand, so on the mace's cock the head sat off the top right of the frame (1.53, 1.48 in NDC) through the whole charge, and the glint —
which takes the first point of the edge in shot, then the tool below it — lit the HANDLE. Two item flags: `cockK` (0.62) draws the
charge's cock in toward the blow (`maceCrush` which 0), so the heavy's head is held at the frame's corner (0.43, 0.94; glint 0.18
from it, was 1.45); `glintHead` keeps the light on the head when the head is out of shot (the overhead's hold, which lifts it above
the frame: `slamArcK` 0.72 with its own lift `slamLiftK` 2.4) instead of walking it down the wood. The swing still goes wide on the
release (`arcK` only widens which 2).

## 2026-12-13 — kicking a gull as it dives at you
- "make kicking the seagulls work better when they dive at you": the boot asked once, on the strike frame, where each bird WAS. A stoop
  comes in at `GULL.DIVE_V` 10.5 m/s, so a bird 3–5 m out on that frame was at your face 0.2 s later with the leg still out, and hit
  you through it. `tools/gulldive.js` (a gull rearing 5 m in front, 1.2 m over your eyes; the kick pressed `lead` s into the stoop,
  0..0.6 s; `&old=1` = `__gullKickOld`): old boot 3/13 kicked (a 0.15 s window), 10 hit you; new 10/13 kicked, the 3 misses are
  presses after the beak was already at your face.
- Now (`kickGulls`, split out of `kickStrike`): the sole asks again every frame it is out (`kickGullTick`, `KICK.gullDone` once it
  has one); a bird in `wind`/`dive` is asked where it will be over the next 0.05 s, 0.6 m further out, up to your eyes + 0.3, cone
  0.2; and a stoop that reaches you (`gullContact`) from the press until the leg is down, from in front, is booted instead of hurting
  you (`kickCatchesGull`). Look-ahead 0.12 s / +1.3 m killed birds 3.2 m off the sole — cut back; kills now 0.8–2.5 m (KICK_REACH is 2.0).
- The fixed-clock probe needs the bird in OPEN AIR: put in front of you facing +X from near the wreck it was inside the cliff and
  went straight to `stun`. Only three gulls exist — the probe revives the same one (`alive`, `hp`, `rd.on = false`) between goes.

## 2026-12-13 — where the round went in (`gunWound`)
- The owner: "make the gun shots show where they hit more like if i shoot a farmer in the leg … theyre leg should get blown off or
  they receive the impact from where they are shot". The skin test already sorted his faces into boxes BY BONE (`pbBoxes`); the
  box a line meets now records its bone (`pbRayBone` → `projHitBone` → `magTraceSkin`'s `h.bone`). `limbPartOfBone` (shared with
  the blade's `blowCutParts`) reads it as a piece; `gunPartOf` makes a THIGH the whole leg at the hip (`GUN_THIGH`, the gun's only —
  `Character1_*UpLeg` is in `RAG_CHAIN`, so the alias and `bakeLimb` take it).
- A round he lives through: `gunWound` turns the hit bone, its parent and grandparent (0.62/0.34/0.16 rad × what the round carries)
  about the axis lever × the round's line, in 0.05 s, out by 0.55 s, after the clip (`gunWoundTick`, right after `farmCarryAll`);
  undone each frame before it is put on again (a bone the clip does not key would keep it). A leg wound drops his hips 9 cm in the
  world (the farmers' hips bone is `mixamorigHips_hd`: `/Hips(_[a-z]+)?$/`). Measured: 33° at the bone, hips 8–17 cm down.
- A round that kills: `st.gunNext` (set before `hurtMutant`, cleared if he lives) → `finishMutantCore` takes exactly that piece
  (`mutSever` 1.35 + a spray and a spurt off the wound), the head bursts if it was the head, the torso takes nothing; no zombie death
  on a limb, no random/`cutApart` pieces besides. `mutRagdoll` throws from the wound (`st.gunWoundP`: the parts near it kicked most,
  and spun about his middle).
- AND THE HEAD IS THE BONE'S WORD: `h.head` was height alone (> 0.74 h), so a round into the upper arm at shoulder height was a
  headshot and burst his head. An arm/forearm/leg bone is never the head; a Head/Neck bone always is.
- `tools/gunwound.js` (&t=LeftLeg,LeftUpLeg,… &k=farmer1|pale): down the sights (`b.magAiming`, `b.magAim = 1` — hip spread
  scatters the aim); each kill on a FRESH body (the first round's reel carries him off the aim). The probe aims at bone midpoints,
  which on the farmers' rig can land on a neighbour's skin (a right-arm aim read the left shoulder) — the game reads the skin it hit,
  so what comes off is what was struck. `__gunWoundOff` the old way. The sawn-off unchanged (its charge already `blastApart`s).
- (same day, the owner: "do the same for the shotgun. i want the bodies to react more like if a leg is shot his top half whips down
  because of the inertia … being shot in the shoulder your shoulder would whip back because of the force") `gunWound(u, hits, dir, k)`
  is now a set of TURNS (bone, angle, lag, envelope), summed per bone and written once in the parent's frame, parents first:
  the hit bone/parent/grandparent (0.95/0.55/0.28 rad, the trunk's own wound half; never above the hips, the hips ×0.3 — the
  rig's root turned him about his feet: a chest round put his head 72 cm down) by the lever × the line, on `gwWhip` (in by 0.045 s,
  a damped swing past and back by 0.9 s); every spine bone and the neck `GUN_WOUND_SPINE` 0.24 a beat behind
  (`GUN_WOUND_LAG`), by the same push from where each is (a shoulder round twists and wrenches that side, a chest round bends him
  back); a leg: hips down `GUN_WOUND_DROP` 0.17 m and the spine pitched toward you 0.3 rad a bone and to that side 0.12 on
  `gwFall` (down in 0.2 s, held, up by 0.9). Measured on the .44 (`gunwound.js &strip=1`, side stills at 0.02–0.67 s): the hit part
  back 25–50 cm (7–14 before), his head down 26 cm on a shoulder, 42 on a thigh.
- THE SHOTGUN: every pellet's `magTraceSkin` already ran; `take` keeps `A.hits` (bone, point, pass k). `sgWounds` groups them by
  `gunPartOf` into weighted wounds; one he lives through → `gunWound` all at once (k 0.55 + 0.9 × the charge's share + blast);
  one that kills → `st.sgHit` read by `blastApart`: the pieces the pellets struck, most-struck first (a piece with ≥1.5 pellets or
  a fifth of the charge, any at point-blank k > 0.5), the head only if it was struck (twice, or once close), the trunk opened only
  if half the charge went there; thrown from the charge's middle (`st.sgHitP` → `gunWoundP`). Old at 8 m: the part hit moved 0.3 cm
  (its big flinch clip alone, head 73 cm down, is unchanged), a kill took 5–6 random pieces with the head; now 18–40 cm, and 3
  pieces where it struck. `&gun=sg&d=8`.
- SANDBOX: the shotgun starts with both barrels and 6 spare (was 2).

## 2026-12-13 — a gun is held tight when you look around
"make the gun move around less when looking around it should feel like a good shooter like call of duty". The view model's trail of
a turn (`vmLagX/Y` in `updateViewmodel`) is a club's: 1.15 of the turn's angle, clamped at 0.30/0.24 rad (17°/14°), settling at 11 a
second. With a gun in hand (`magHeld()`: the .44, the shotgun) it trails `VM_GUN_LAG` 0.27 of that, settles 1.5× as fast and is
clamped at a quarter (~4°/3.4°); the walk bob is 0.6 of a blade's. Down the sights (`adsSteady`) both were already faded further.
Melee weapons untouched.
`tools/gunsway.js` (`&old=1`: `__vmGunLagOld`): a 40° flick in 0.1 s, the arm's yaw off rest at its peak 17.2° → 4.3° (.44 and
shotgun alike), back to 0.0 within 0.25 s; a slow 90° pan over 1.5 s, peak 4.6° → 0.7°; the katana 17.2° / 4.6° both ways.

## 2026-12-13 — the shotgun's pattern a third tighter
"also make the shotgun spray less its too wide". Both cones: the nine pellets `SG_SPREAD` 0.085 → 0.055 rad from the hip (85 → 55 cm
across at 10 m), `SG_SPREAD_ADS` 0.055 → 0.036 down the rib; the charge's wave (everything alive in the cone within `SG_WAVE_R` 9 m
takes its share — the courtyard's three-abreast) `SG_WAVE_A` 0.34 → 0.22, `SG_WAVE_A_ADS` 0.21 → 0.14. Damage, range, pellets as they
were. The crosshair's shotgun gap (7 px) stays wider than the .44's.
