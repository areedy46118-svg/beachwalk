# Audio

Lessons moved out of CLAUDE.md (in the order they were written). Grep before reading the whole file.

**Interaction.** `updateHover()` raycasts the screen centre against
`interactables[]` each frame. `addInteractable(root, label, kind, data)` —
`kind` is `'physics'` (grab), `'inventory'` (take), or default (`data.onActivate`).
Tiny props carry an invisible `hitProxy` sphere so they're easy to aim at.
`primaryAction()` (click / `E` / `F`) routes grab / throw / take / dig.

**Physics.** `PhysProp` class + `physProps[]` — a tiny custom rigid body
(gravity, ground bounce/friction, corridor walls; **no prop-vs-prop
collision**). Grab springs the held prop in front of the camera; click again
throws; `G` drops.

**Audio** is all synthesised in `startAmbientAudio()` / `sfx*()` (wind, surf,
footsteps, dig, glass). The **one sample** is `assets/backrooms.m4a` — the
opening music, faded in/out via a Web Audio gain chain in `startMusic()`
(`MUSIC_*` consts), started when the intro ends.

**AND A FALL REVERSED IS A GET-UP, EXCEPT FOR THE HIPS.** There is no
get-up in the file — the source lies still for the rest of its 250 frames —
so the rise is the same reel run BACKWARDS, which is the right shape and is
the walk-played-backwards trick one move along. What it also does is un-do
the punch: measured, his hips came back up to 1.74 m on the way to
standing, so he got to his feet by flying two metres into the air. The hips
are clamped to the straight line from where he lies to where he stands and
what is left is his own tumble at ground level, which reads as a body
rocking back over its shoulders and onto its feet. Measured after: the
hips never pass 0.91 against a standing 0.94.

**A LOOP VARIABLE MAY NOT SHARE A NAME WITH A MODULE-LEVEL HELPER.** The
strafe's `lead = side * d > 0` bound a bool over `def lead(t, d)`, the staging
helper `staged()` calls — so the build died on the LIGHT clip, three clips
later, with `'bool' object is not callable`. Python has no block scope; in a
packer that is one long script of helpers and loops, the loop variable is the
one that has to move.

**All one-shot sfx go through `sfxOut()`**, which returns the SFX bus. Never
`connect(ctx.destination)` from an effect — that bypasses both the Effects
volume slider and the master volume, which is how digging ended up deafening.
Music is the deliberate exception.

**AND THE OWNER'S OWN RECORDINGS BEAT ANY SYNTHESIS.** Four Sekiro swing
bounces and four block bounces, dropped into `SAMPLES` as `katSwing` and
`katBlock` — `playSample` already picks at random out of a bank, so a swing
and a block are never the same twice running, and the synthesised whoosh and
clash stay behind them as the fallback for the frames before the bank has
come off the network. `playSample` gained a `delay`, because a blade's whoosh
is timed to the strike and not to the click, which the synthesised one had
always known and the bank did not. They are not redistributable, and the
README says so.

**A REFERENCE VIDEO IS A MEASURING INSTRUMENT.** The pose and the sound both
came out of Battlefield V's own katana reel rather than out of taste:

- **The carry is a low diagonal**, hand at the lower right, blade running
  down and across to the left, edge down, flat to the camera. Ours held the
  Military Shovel's guard — a 1.8 m blade bolt upright at the right edge with
  the hand off the bottom of the screen, which is exactly "facing the wrong
  way". Solved numerically against the reference frame (point at (-0.62,
  -0.82), grip at (0.42, -0.30) in NDC) and hit exactly. The grip had to come
  UP the frame as well as turn — BFV carries the tsuka near the vertical
  centre and ours sat on the bottom edge, which flattened the whole diagonal
  to five degrees.
- **A SWORD THROUGH AIR IS LOW, NOT HIGH.** The whoosh was a band from 1.6 to
  5.6 kHz with a pure sine at 3.8–5.2 kHz riding it, on the theory that a
  thin edge sings. Pulling the reel apart band by band: the three loudest
  swings in it put 78 %, 77 % and 89 % of their energy BELOW 1.25 kHz and
  essentially nothing above 2.5 kHz — one is 78 % inside 160–315 Hz on its
  own. What you hear is a column of air being moved and a column of air is a
  low sound. The envelope was measured too: 70 ms up, 150–200 ms down. It is
  a whump with a tail, not a hiss.

**HIS BODY WAS WIDER THAN YOURS, AND THAT IS A PLACE HE CANNOT FOLLOW YOU
TO.** "Make him able to walk through the two red chairs by the table" was
reported as a chair problem and was not one: the chairs have been out of the
walk grid since the ladder went, and he walks through them. Two other things
were stopping him, and both were about SIZE.

- His wall margin was 0.42 against the player's 0.195, so a strip more than a
  foot wide round the whole room — every corner, and the far side of those
  chairs — was floor you could stand on and he could not.
- His disc was 0.32 against your 0.22, and flooding the free cells at each
  radius shows the strip behind the table cut off from the rest of the room,
  for him, by a SINGLE blocked column at x = 0.7. Not a hole in the steering:
  a body that did not fit through the gap.

0.24 and 0.30 fix both, and the furniture grid still keeps him out of the
furniture. **And `mainRegion` has to be worked out PER RADIUS** — it was
hard-coded at 0.32, so once he was thin enough to walk behind the table the
"largest connected piece of floor" he was sent back to was still the fat
body's, and he would get there, be told it was not the main region, and be
dragged back out. Measured after: 11 of 11 spots — both chairs, all four
corners, both long walls — reached to within 1.18 m, well inside his reach.

**AND A WHOLE HEAD UNDER THAT MASK WAS BUILT AND CUT. DO NOT PUT ONE BACK.**
For several passes the mask came off at half health and what was under it was
tales' photoscanned bust, fitted to his skeleton in Blender against the eye
positions measured off both models' EYEBALL MESHES, its neck morphed onto the
single ring where his own was carved out of the index, skinned by
nearest-neighbour transfer from the head it replaced, its skin rebuilt from
the statistics of his own chest (his 88/12 against the bust's 120/40 — a
third too bright with three times the contrast of a game skin), and the
shading lifted out of its albedo and turned into a normal map so his creases
were lit rather than painted. Every step of that worked and every one was
measured on screen — his neck rendered (95, 66, 51) against his chest's
(98, 67, 56). It is all deleted. **A face grafted onto somebody else's body
reads as a face grafted onto somebody else's body**, and no amount of
matching statistics changes that; the owner said so of three different
versions, and the last word was to take it off and keep the mask on at all
times. THE MAN IN THE GAS MASK IS THE CHARACTER — a boss whose face you never
see is not a boss missing a face, and the mask is the better design because
it is the one this character already was. Same lesson as the scanned
lighthouse and the scanned katana, in a place nobody expected it.

Two things learned in there are general and worth keeping:

- **A NORMAL MAP WITHOUT TANGENTS SPLITS A FACE IN HALF.** three falls back
  to screen-space derivatives when a mesh carries no TANGENT attribute, and
  across a uv seam — which on a head runs straight down the middle of the
  face — the derived tangent flips sign: one cheek lit, the other not, on a
  hard vertical line. Export tangents; the exporter is the only place that
  still has the uv layout and the smoothing together.
- **DO NOT SMOOTH GEOMETRY TO FIX A TEXTURE PROBLEM.** A pass that relaxed a
  low poly to take the "leather" out of it took the brow, the nose and the
  cheekbones with it and the head came back a mannequin. The sculpt is the
  face; what needed removing was what was painted on top of it.

**AND A SHRIEK IS NOT A ROAR AN OCTAVE UP.** A bellow is a big animal moving
a lot of air and it is carried by the SUB; transposing it up produced a
small angry cow. The `shriek` throat is two detuned sawtooths a fifth apart
(nothing that screams is in tune), a 38 Hz ragged tremolo, a formant
bandpass at 1.5 kHz where a human scream lives, and a band-limited tear over
the top — no broad hiss anywhere, because the shell already paid for that.
`sfxScpScream` is three of those a beat apart so it seems to be getting
worse rather than being loud at the start. Measured on the SFX bus: the
first build was 88 % below 300 Hz and peaked at 47, which is the sub being
the sound instead of the floor; it is 46 % in the 1–3 kHz formant now.

**THE THREE BREAKS ARE RECORDINGS, AND A RECORDING IS THE WHOLE EVENT.** The
desk, the tripod camera and the coat stand play the owner's own bounces
(`table-break` / `camera-break` / `coat-break`), and the synthesised stacks
they replaced stay behind them as the fallback for the frames before the bank
is off the network — the katana's own arrangement. Two things: the layered
clatter must NOT still play underneath (the coat stand was a clatter plus a
snap because neither alone was a coat stand going over; the bounce is already
one mixed event and putting the clatter under it only muddies it), so
`sfxWoodSnap` and `sfxTableBreak` return whether the bank played and the
caller only reaches for the synth if it did not. And **AAC overshoots on
decode**: the camera bounce peaked at 1.18 in the decoded buffer and clipped,
so all three are encoded with 3 dB of headroom and the play gains carry the
level back.

**A BODY FALLS HARDER THAN IT FLIES, AND THE TWO ARE SEPARATE KNOBS.** Under
the world's own 9.8 a corpse thrown hard enough to travel FLOATED down — a
long soft parabola that reads as weightless however far it goes, which is the
opposite of what a killing blow should look like. Gravity under a ragdoll is
`RAG_G`, half again the world's, and the kick is nearly doubled: a full
charge throws a body 9.6 m and a plain click 6.0 m, both landing about a
second later. The LANDING is its own beat — the first heavy contact only,
gated on `r.landed` so it never fires again on the settling bounces: a thud
pitched by how hard it came down with a slap of band-limited noise over it
(meat is not a drum), trauma, a beat of hitstop, and a puff of whatever it
landed in. And a body is a hammer: `ragSmash` gives anything with an
`onImpact` inside a particle's reach the blow, so a corpse flung across the
bunker takes the bottles with it instead of passing through them.

**THE FURNITURE PUSHES YOU OUT ALONG THE RESULTANT.** The room's walk undid
a blocked move an axis at a time, and against anything that was not a flat
wall both axes read blocked and the whole move was thrown away — you stood
against the trash can unable to step round it. `S.pushOut` is a disc against
the grid's cells: every overlapping cell pushes along the line from its
nearest point by the depth of the overlap, and the push applied is the SUM.
That last word is the fix: the grid is square cells, so a round bin is a
small square with a flat face, and a nearest-face push from it is exactly
against your motion — you stop dead. Summed, a small object's cells fan out
round you and shove you to whichever side you are already on, while a desk
front, whose cells all push the same way, is still a wall. Measured brushing
the can: 0.86 m and stopped, against 4.75 m and past it. The disc is 0.22
in here, not the beach's 0.26 — the aisles are tight.

**No click when the audio starts.** A context created inside a gesture can
still come up SUSPENDED, and while it is suspended `currentTime` does not
move — so the four-second master fade `startAmbientAudio()` schedules is
measured against a stopped clock and is already in the past when the context
runs. The whole bed arrived at full level on the first block of samples.
`fadeInMaster()` re-arms it from the live clock after `resume()` resolves.

**A GLOBE CHAIR LYING DOWN IS A BALL.** One of the two was over on its side
on the rug, which sounded like good set dressing and reads as a beach ball
somebody left: the mouth is in the floor and what you see from anywhere in
the room is a smooth orange sphere. Both are upright and turned in at the
table now. If a shape only reads from one angle, it does not read.

**A SYNTHETIC HIT CARRIES ITS OWN WORLD NORMAL.** `stampScar` reads
`hit.face.normal` and turns it by the struck object's matrix, which a hit
marched against a collider has neither of. It takes `hit.n` in world space
when there is one.

**AND THE GATE HAS TO BE HANDED THE COPIES.** The loop that offsets the
house's colliders into world space builds a NEW object per collider — it
has to, it is adding the offset — so the leaf's discs that `models/` kept a
list of are not the discs the game collides against. Swinging the gate
moved five objects nobody reads: the pivot turned, the iron visibly swung,
and the doorway stayed shut. Measured: shut stops you at 5.52, open lets
you to 0.5. This is the only place in the game that moves a `rockColliders`
entry, so it is the only place that trap exists.

**No stinger.** A musical shriek was tried on
the bolt and cut: it tells you the game is scaring you. Its FEET are the
sound — `sfxSmileStep()` every `SMILE_STEP`, falling off with distance,
until the water takes it, then the splash. It stands 120 m past the
snorkeler so neither can be seen from the other. **The animation is
restraint.** A flailing sprint (0.95 rad legs, pumping arms, a rolling
torso) read as a cartoon; the run is a real cycle, fast but ARTICULATED: the
knee folds hard as the leg swings through under the body and straightens as
the foot reaches forward, the elbows are bent and open and close as the arms
pump, held close (elbows folded FORWARD — the first sign had the forearms
flying up behind it, which was most of "the arms are flying around"),
played at 2x; the idle stance keeps a little bend in every knee and elbow,
because straight limbs read as sticks, and the idle is DEAD STILL but for the
whole upper body tilting a few degrees to one side over eight seconds,
holding, and coming back — the way something looks at a thing it does not
understand. Three things it took: **Blender
exports this rig LYING ALONG -Z** (its root joint comes out -90° about X;
the FBX chain under it is not something `export_yup` untangles), so the
loader wraps it in a group turned +90° about X, which puts the head up and
the face toward -Z, and `atan2(dx, dz) + PI` faces it at you like the crab.
**`Box3.setFromObject()` knows nothing about skinning** — it boxed the raw
geometry through the node chain and answered 7.9 tall by 11.7 wide for a
figure 32 tall, and the first build scaled it off the wrong axis;
`skinnedBounds()` runs the vertices through the bones and is the only
measurement of a skinned mesh that means anything. And the first sprint
threw the trailing leg horizontal — a 0.95 rad swing on legs that long — so
it runs at 0.78. It is one skinned mesh: ONE of it, no clone().

**And the second column is the point of the table**: "pixels that jump" is a
metric you win by deleting the rain, so it is never read on its own — the
presence measure is what stops a fix that is really a removal. Both readings
then have to be checked against the picture, because a streak's leading edge
lighting new pixels IS a bright jump and a moving streak can never score zero.

**AND THE WALK WAS EASING HIM BACK INTO THE BIND POSE.** It is built off the
run by slerping every rotation toward rest at 0.62 - which shortens the stride
and also walks the whole upper body back toward a T, so his guard opened as he
slowed down and by the time he was walking his hands were 1.10 of his own reach
apart against the run's 0.40. He holds his sword the same way at every speed;
only his feet know the difference. The ease is the leg chain and nothing else.

**HIS VOICE IS THE OWNER'S RECORDING, AND IT KNOWS WHERE HE IS.** Three
files cut into 48 cues along their own silences (ffmpeg's silencedetect at
-40 dB / 0.35 s; the steps at -38 / 0.14), sorted by length and RMS and
centroid since nobody can listen from here: the five LOUD close cues are
the roar, the six short bright ones the tell, three the hurt, seven mid
growls, four long quiet ones his breathing at a corner, the one seven-second
gutteral his feeding; twelve far growls; ten footfalls. `playSampleAt` is
the positional player — pan by bearing, level by distance, and a LOWPASS
closing with distance, which says "far" more than the level does — and
`catCue` is the one door for his voice: one cue at a time, a roar cuts
whatever is playing. The far growls come every nine to twenty-five seconds
while he is off doing his own thing beyond fourteen metres; his feet are
heard inside fifteen and nowhere else; the breath is the peek; a noise that
reaches him is always answered (growl near, far growl far). Encoded mono at
-3 dB peak, a megabyte in all. Not redistributable.

**"HE GOT STUCK ON THE TOMBS" WAS THREE THINGS, AND ONLY THE FIRST WAS A
TOMB.** The owner played the catacombs again: the monster stuck, on the
sarcophagi, and his sounds heard from too far off. Measured by chasing the
player into the crypt room six times from 14–34 m and reading his height
against the player's floor at the end of each:

- **THE LID WAS A STEP.** `catStand` takes any storey up to 1.05 m over him
  and a sarcophagus is a metre tall, so pressed against one in a fight he
  was lifted onto its lid — 0.49 and 0.86 m over your floor at the end of
  two chases in six — and stood there 2.5 m from you, "in reach", swinging
  at the stone between. Two rules: a rise over half a metre is climbed only
  where his ROUTE goes up (a stair's riser is on the route; a lid never is),
  and a too-high storey is a HOLD, not a hole — nulling it sent him down the
  "nothing under me" branch, which sinks, snaps to a node and DROPS THE
  ROUTE, and that was a fresh stall wherever a lookup happened to return a
  lid. And a route in hand means the straight line is shut, so "in reach"
  with a route is not in reach: he walks it round the tomb rather than
  standing at it. After: never more than 0.31 m over your floor in twelve
  chases.
- **THE ROUTE BEGAN ACROSS THE WALL BESIDE HIM.** Nodes are 0.6 m apart and a
  wall is 0.2 m of stone with 0.4 m of clearance either side, so the nearest
  node to a body a hand from a wall is as likely as not on the far side of
  it — and the route's first leg then runs through the stone: traced, a
  stalk with a ten-waypoint route whose first waypoint was 6.6 m away through
  the wall he faced, the step ahead crossing at hip, shoulder and both
  sides, held there until the progress check drew the same route again.
  `catStartNode` takes the nearest node within a metre and a half that HIS
  OWN LINE reaches; the "drop the first waypoint underfoot" shift asks the
  same question; and a route he has been held against stone on for half a
  second (`catBlockT`) is dropped for one drawn from where he actually is.
- **AND A THIRD OF THE GRAPH WAS POCKETS.** 5,910 nodes in EIGHTY-EIGHT
  components, the largest 4,021: every floored ledge the packer sampled that
  nothing joins to is a component of a few dozen nodes, and a body in one
  can route nowhere. Traced: a pocket of NINETEEN nodes thirteen metres from
  the player, him seeing them the whole time, every route refused, stalk,
  chase and search taking turns at failing for twenty-five seconds. The
  largest component is the graph now — `catNodeAt` answers nothing else, so
  a snap, a target and a corner to watch from are all on it — the straight
  chase may DROP a ledge toward you (a floor up to 1.2 m below his feet is
  a fall, not a wall), and a body found in a pocket is put back on the main
  floor the moment you are not looking at it (`catUnpocket`). Started on
  that very ledge three times, he closes to 1.4–2.5 m in all three.

Measured at the end, hands-off: **six chases of six close to 1.9–2.5 m with
7–13 swings a half minute and zero stalls; three from the stranding ledge
close too; five roams of five with zero route-in-hand stalls at 1.1–2.9 m/s;
and he never rises above 0.31 m over your floor.**

**AND HIS SOUNDS ARE CLOSE-RANGE ONLY.** The owner's word: only when he is
near. Every cue caps at `CAT_HEAR_FAR` (26 m; the roar six more): the
"far" growls are the ones for the next room over, twelve to twenty-six
metres, dull through the stone, and past that he is silent — so hearing
anything of him at all means he is near.

**AND WHAT MAKES A GUNSHOT HUGE IS NOT THE CRACK, IT IS WHAT THE CRACK IS
STANDING ON.** The owner's recording is a foot from a revolver and carries
the report and nothing else. `sfxMagBlast` puts the two things under it that
a close mic cannot have: a SUB (78 → 31 Hz in a quarter of a second) and the
REPORT COMING BACK — two slaps and a low roll, each later, quieter and
DARKER, because distance takes the top off a sound long before it takes the
level. It is the only thing in the sound that says how big the place you
fired it in is, so it is read off `inRoom()`: hard, near and bright in a
catacomb, soft and late over a kilometre of water. Measured on the SFX bus:
**44 % of the energy below 120 Hz and 63 % below 400**, peak 0.689 — loud,
low and not clipping. And the recoil went with it: the lens spring 5.6 → 9.4,
the aim's own nudge half again, trauma 0.34 → 0.62, the FOV punch 4.2 → 7.5,
and 45 ms of hitstop, because every other confirm in this game buys its
weight with held time and a gun with no beat under it reads as a pop whatever
the sound does.

**AND THE BLAST IS LOUDER, LOWER AND LIMITED.** Two subs rather than one
(92 → 26 Hz over the first, 46 → 19 under it), a 35 ms band-limited CRACK on
top so it reads sharp as well as big, a fuller body, a fourth slap in a room
and a third outdoors, and the recording itself up a fifth. **A waveshaper
clamps its input to [-1, 1]**, so a tanh curve on its own is a hard clip on
exactly the sums it is there to catch: the layers are brought down 0.35 into
the knee and the makeup taken back after it, and THE RECORDING GOES THROUGH
IT TOO — a limiter with the loudest layer routed around it is not a ceiling.
Measured on the SFX bus: a single shot peaks at **0.751** (the old build was
0.689) with **57 % of the energy below 120 Hz and 73 % below 400** (was 44
and 63), and a six-round burst whose sub tails overlap peaks at **0.875**
rather than the 1.45 it clipped at before the limiter.

**THE SWIM-IN HAS A SOUND, THE DEFAULTS ARE THE OWNER'S, AND THERE IS GRASS.** `updatePack` now plays `sfxPackSurge` (brown noise + a 34–46 Hz sub, the sea heaving) at the trigger, a churning `slosh` behind each crab, `sfxPackSurface` (splash + draining shell) the frame each one becomes visible, `sfxPackClatter` (dry chitin ticks) once they are ashore and `sfxPackClack` per crab as they rear — all positional through `packOut`, all on the effects bus. `DEFAULT_SETTINGS` = fov 105, sens 1, brightness 0.98, volume 0.5, music 0.30, waves 0.01, effects 0.45, walk 1.1. Moths are 4. Beach grass (LOLIPOP, CC-BY-4.0, `assets/beachgrass.glb`, 15 variants as InstancedMeshes): planted a 40 m stretch at a time as you come within reach (`grassTick`, per-stretch seed so a checkpoint grows the same beach), only at x 10.6–13.3 (dry sand, well above the swash), refused near colliders, caches, the headland and a `KEEP_OUT` list of set pieces, and by five rays down onto every mesh within reach — **but not landforms (radius > 30)**: raycasting the ocean's 115k triangles five times a tuft made each stretch a 50–250 ms hitch; without them it is 1–7 ms.

**THE CATACOMBS LANDING IS THE OWNER'S RECORDING.** `catacombs fall.wav` (7.9 s: a hit at the front and a long decay) is `assets/catacombs-fall.m4a` in the `catFall` bank, played at 1.4 on the cave-in's `land` cue — the frame the black lifts onto the stone — in place of `sfxCaveLand`, which stays as the fallback before the bank has loaded. Measured by hooking `AudioBufferSourceNode.start`: it fires once, 0.55 s after the cut places you, which is the landing beat.

**THE FAR SOUNDS** (`updateFarSounds`): a BELL BUOY 70 m out, one moored every
360 m (`buoyAt`), ringing uneven clusters of one to three strokes on cast-bell
partials with a red lamp blinking on it; the LIGHTHOUSE FOGHORN once a minute
or so, a two-note diaphone from `LH_X/LH_Z`, near nothing at the spawn and
louder as you close on the tower; and GULLS calling from where the birds are,
QUIET whenever a mutant or a crab is awake within 45 m. All filtered by
distance, all off in rooms. And RARE, by the owner's word: the bell rings
every 45-105 s, a beach gull every 50-120 s and a keep gull every 35-80 s.
A far sound that comes every few seconds is a loop you can hear.

**THE SOUND IS THE OWNER'S OWN RECORDING, AND ITS DISTANCE MODEL IS THREE
THINGS.** `assets/fountain.m4a` is his mp3 cut to a 22 s seamless loop: the
steadiest stretch, its slow level drift taken out so the loop does not pump,
equal-power crossfaded end to head (seam RMS within 5 %), normalised to
-3 dBFS because AAC overshoots on decode, mono at 32 kHz — which costs nothing,
because measured there is no energy in it above 14 kHz. 157 KB. The
synthesised bed stays behind it as the fallback, and the synth's PLINKS are
switched off when the recording is playing: a recording is already one mixed
event and a synthesised layer under it only muddies it, which is the three
breaks' own rule.

`1 - d / 15` was a straight line, and a straight line is the one falloff real
sound never has. It is an inverse law now (`FOUNT_REF` 2.2 m is where it has
halved), plus the two things that make it a PLACE rather than a level: the
TONE opens from 700 Hz across the yard to 6.5 kHz at the rim, because duller
is further and says so more than the level does; and the PAN is weighted away
with closeness, because hard-panning a thing you are standing in is the tell
that it is a point source and a fountain is not one. Measured: 0.144 at 1.2 m,
0.082 at 4, 0.044 at 9, 0.020 at 12, with the lowpass 2886 → 848 Hz.

**AND A REEL IS READ BY ITS BANDING, NOT BY ITS OUTLINE.** The first one was a
single barrel lathe in one material and measured 62 px by 48 — big enough to
see and completely unreadable, because a uniform pale capsule is a blob at any
size. What says "reel" is the section a centrepin has: a bright FLANGE, a dark
pack of LINE, a bright flange again, with a pillar and a handle breaking the
circle. Measured after, it reads 28.6 mean luminance against a frame of 16.3
with nothing over 200 — the brightest thing on the rod, which a polished reel
under a moon should be, and not blown. **A part too small to have internal
contrast is a part with no internal contrast: give it bands, not detail.**

**THE INTRO IS THE OWNER'S WAVES AND HIS WHOLE SONG, AND THE WORLD LOADS UNDER
IT.** `runIntro` on START GAME (a checkpoint load skips it). START GAME fades
to black (1.5 s) and only then does anything come in: `assets/beachwalk-intro.m4a` — his `beachwalk intro.wav`, the
WHOLE 31.7 s, lifted 4 dB (peak -1.9 dBFS), AAC 256k — fades up out of silence
over 4.5 s while the waves fade up out of the black with it, and every beat after is keyed to the SONG'S clock (`INTRO_CUE`), so a slow decode
cannot put the picture out of step: the waves (`assets/intro-waves.mp4`, his
clip at full 1080p, crf 27, cut into a seamless 9.4 s loop with `xfade`, 17 MB)
rise out of the black over 4.5 s and drift in 9 % over the song; BEACHWALK is
simply THERE on the drop at 7.39 s (measured: the low band jumps 56 → 72 dB in
one 10 ms window) — no flash, no letters flying in, by the owner's word; the name goes at 19.6 s over 3.6 s; the waves sink into the black
from 22.3 s over 7 s, riding the song's OWN fade-out (it falls from 72 to 34 dB
between 22 and 26 s and ends in silence at 31.5); the black holds 1.2 s after
the last of the song; and the beach comes up over 4.5 s — and only once
`bootReady`, because BEGIN NO LONGER WAITS ON A LOADING COUNT: thirty seconds of
song is thirty seconds of boot nobody sees. **`updateBootGate` used to run only
while `!introStarted`**, so once BEGIN could be pressed early it froze and the
reveal waited for ever; it runs until ready now. The song rides the MASTER
volume, not the music slider (whose default is 30 %: "loud and clear"), and the
sea and wind are ducked to 15 % under it (`duckForIntro`) and brought back with
the beach. Enter SKIPS it: the song and the waves go out in a second and the beach comes
up over 2 s (still only once `bootReady`); not on a key repeat, not within
0.3 s of the press. The opening music
(`startMusic`) starts at the reveal. **The preview's screenshot tool counts as
an input**, and in the narrow pane the name needs `white-space: nowrap`.

**NOTHING OF THE GAME IS HEARD BEFORE THE GAME.** The audio context is built
at PAGE LOAD (`primeAmbience`), so the sea, the wind, the title swell and any
one-shot fired by the START GAME click (dev mode equips the shovel, which
plays) all ran under the black screen and the intro. `gameAudioGate` is a gain
AFTER `masterGain`, 0 until the beach is revealed and opened by
`openGameAudio` at the reveal (or on a checkpoint's instant start). It is its
own node because a dozen things write `masterGain` — the slider, the tab
coming back, the first press's resume, the intro's duck — and any of them
would reopen it. The intro song, the opening music, the lighthouse track and
the keep intro go straight to the output and are not behind it.
`__bw.audioGate()` reads it: 0 through the black and the intro, 1 two seconds
after the reveal. A scripted `.click()` is not a gesture, so the context stays
suspended and no ramp advances; test with a real click.

**A GAIN IS HELD BEFORE IT IS MOVED (`holdParam`).** `cancelScheduledValues`
in the middle of a ramp drops the param back to the last event before it —
often zero — and that one-quantum step is a click; the START GAME press did
exactly that to the master bus (the menu audio's `setValueAtTime(0.0001)` and
the intro's duck), under the sea that was already playing. `holdParam` uses
`cancelAndHoldAtTime` where it exists. To MEASURE clicks: a temporary head
script that overrides `BaseAudioContext.prototype.destination` with a tap
into a ScriptProcessor (and a zero gain to the real output, so it is silent)
records per-block peak, largest sample step and clipping; the song itself
steps up to ~0.03 at unity, so a click is anything well past that.

**A ROOM'S WATER IS ITS OWN.** `submersionAt` measured every point against
the BEACH's waterline, and every room stands thousands of metres "seaward"
of it along x — so a bottle thrown on the sea keep's pier (or anywhere in a
room) landed "in the sea" and splashed. `roomSubmersion` answers the beach
the old way and a room with its own water: the keep is wet where its walk
has no ground above its own sea, every other room is dry. `inWater` is off
in rooms. A room's floor also names its own surface now (the keep timber,
the tavern and the catacombs stone) instead of the bunker's steel.

**SAND UNDERFOOT IS THE OWNER'S RECORDING** — twelve steps cut at their own
onsets (`assets/sand-step1..12.m4a`, 0.42 s each), one at random per beach
footfall at 0.30 (`sfxStepSand`, falling back to `sfxStep`).

**A FOREST, OVER THE DUNE.** The owner's forest walk is `assets/forest.m4a`: a
94 s loop cut from its first 100 s with a 6 s equal-power crossfade, RMS
normalised, and PADDED a second at each end with its own wrap so
`loopStart`/`loopEnd` (1.0 / 95.0) sit inside real audio — AAC's priming
silence would otherwise click at the seam. It plays from a random offset
through a highpass and a lowpass (pushed back over the dune) INTO THE WAVE
BUS at `FOREST_LEVEL` 0.09 — so the waves slider and every room's duck carry
it, it is on the beach and at the keep and silent in every room
(`updateForestBed`, from `updateBeachBed`). On the master at 0.2 it measured
34 dB OVER the surf at the owner's own waves setting (RMS 0.010 against
0.0002), and the owner heard it as way too loud; it is about 12 dB UNDER the
surf now, a thing you notice when the sea draws back. `__bw.audioDbg()` reads the forest, the breath and the
banks.

**THE LOAD SHOWS ITS PROGRESS AGAIN, AND IS FASTER.** The START button reads
"Loading n%" (forward-only, eased) until the game is ready. Before the press
the warm chain takes 55 ms a frame and the uploader 34, and the world behind
the opaque cover is drawn one frame in eight (`coverFrameN`) — nobody can see
it, and the GPU is better spent compiling. Ready at about 6.3-6.8 s locally.

**HE BREATHES WHAT YOU HEAR, AND LOOKS UP AT YOU WHEN HE SPEAKS.** The chest
is driven by the recording itself (`benBreathEnv` / `benBreathNow`): its
loudness in 20 ms windows, filled quick and emptied slow, normalised over the
loop and read at the loop's own playhead (`benBr.t0`), so each ragged breath
you hear heaves his chest back and rides his shoulders up (measured -right
lifts the chest, +fwd raises the left shoulder and -fwd the right). With his
dialogue open, `benLook` turns the neck (0.45) and then the head onto the
camera, from where his face points in his OWN BIND POSE (`B.faceL`, the root's
+Z read through the head at the bind) carried through the pose he is in —
measured 46° off to 0.2° in two seconds — capped at sixty degrees and eased
out as he dies. A world rotation goes onto a bone as `Qp⁻¹ R Qp q`.

**FOOTSTEPS HAVE THEIR OWN FADER (`STEP_VOL` 0.72, `stepSnd`).** Every
footfall and landing runs with `stepScope` set, and `sfxOut()` then hands back
a gain into the effects bus instead of the bus itself, so one number turns
every surface's step down, recorded or synthesised. The forest bed is at
`FOREST_LEVEL` 0.012 (was 0.09, then 0.028), about twenty-seven dB under the
surf. The sand step's recording plays at 0.19 (was 0.30), under the fader.

**THE BLEED IS A QUICK BURST.** Short specks (0.35-0.8 s), a small haze,
four to six squirts of 0.14-0.26 s with no heartbeat, no lingering spurt, and
the owner's `bleed-burst.m4a` (`bleedBurst` bank). A blade hit's spurt is
0.6 s, the Bloody Blade's per-hit spray x3.2 (was x5.6), and every blood drop
has air drag and a capped stretch so a spray arcs instead of flying on rails.

**SOUNDS:** `SFX_TRIM` (0.8) under the effects slider; the parry and its
poise sample about 40 % quieter. The lock (`sfxLockOpen`) is grains of the
owner's own metal recordings (`blockMil`, `milLight`) pitched up for pins and
the cam, stick-slip friction for the turn, and the bolt still at 0.64 s.

**HE LAUGHS OVER YOUR BODY.** Three short laughs cut from the owner's
recording (`assets/samurai-laugh1-3.m4a`, faded out, about two seconds each, the
`samLaugh` bank at 0.55), a beat after he kills you; the reload waits 2.9 s
instead of 1.6 so it is not cut off.

**A BLEED BURST IS FELT**: 17 % of max health (min 3), a beat of hitstop, a lens punch, a
flinch, a white flash on the body and a low thump (`sfxBleedThump`).

**THE CATACOMBS' LANDING PLAYS BOTH**: the fall music and the owner's first impact recording
(`catFallHit`, `assets/catacombs-fall.m4a`) under it.

**THE MUSIC PLAYS WHATEVER WAY YOU CAME IN.** A checkpoint load held the
opening music off; it plays on every start (a little lower from a load),
and `startMusic` only ever starts its source on a RUNNING context, retrying
every second, and fetches the bytes again if they were lost.

**A DOOR IS KNOCKED ON, AND SHUT BEHIND HIM.** `farmSendOut` waits 0.55–1.1 s
with the door rattling (`D.rat`, a small spring on the closed leaf), two thumps
and a roar behind it, then bursts; `D.busy` keeps a second man off it. When the
burst ends `D.closeAt` is set 0.9–2.3 s on and `updateFarmDoors` drags it shut
and slams it (sound, dust, a little trauma). Muffled shouts and rattles come
from shut doors through the fight while men are still inside (`farmCrowdTick`),
and a bell in the tower tolls eight times as the fight starts
(`sfxCastleBell`).


**THE FARMER FIGHT'S AUDIO CUT OUT (2026-10-08): one death made the whole map
laugh.** `killMutant`'s "and the others laugh" looped over EVERY living mutant
in the game — twenty farmers (most still behind their doors), the whale's
seven, the catacombs, the castles — and each synthesised laugh is ~30 nodes
whose gain (`1 / (1 + d/14)`) never reaches zero, so nothing was culled by
distance. Measured with `tools/audiowatch.js` (the context sent to a null
sink with `setSinkId({type:'none'})`, an analyser on `masterGain`, node
creation counted by caller): ~1,070 nodes/s through the fight, and 1,500 in
the 0.7 s after each kill — more than the audio thread renders in time, and
when it falls behind EVERYTHING drops out. Now only the two nearest that are
awake, drawn, out of their doors and within 28 m laugh (~240 nodes/s), and
`mutVoiceOK()` caps synthesised roars/laughs/tells at eight per 0.6 s as a
net under any future broadcast. No NaN params and no thrown param calls were
found — it was load, not poison. **When adding "everyone reacts", filter by
awake + near + in this room first.** The watcher must be imported once per
load (a second import used to replace its state object, and the patched
prototypes kept counting into the old one).

**The catacombs propagate his sounds** (`catHear`, see catacombs.md): open /
round the corridors (panned to the opening) / through the stone. Anything new
he says should go through `catCue` or `catPlayAt`, never `playSampleAt`.

**A NOISE BUFFER IS MADE ONCE (2026-10-09).** `sfxMutSever` wrote 0.34 s of
shaped noise per call (2.3 ms), `sfxSgGore` 0.5 s, `sfxSgBlast` a body, a
crack, five slaps and a 1.8 s roll, `sgThump` one per call — and a charge that
took four farmers apart severed ~20 limbs on one frame: ~100 ms of the shot's
frame went on `Math.random()` into buffers. `cachedNoise(key, s, env,
variants, raw)` builds a few variants once and picks between them; `NOISE` is
the one table of lengths and shapes that the sounds AND the warm-up read
(`noise(key)`, `thumpNoise(len)`); `sgWarmAudio()` builds them one per 16 ms
task from the draw. `sfxMutSever` plays at most three per 50 ms and
`sfxSgGore` one per shot. A 4-kill shot: 97–120 ms → ~30 ms.

**THE WELL'S SOUNDS ARE A SHAFT (2026-10-12, "horrible … make it eerie and
hyper realistic").** `wellIR` builds a stereo impulse response once: a dark
4.6 s tail (two one-pole noises, the bright one dying 4× faster), a flutter
comb at the bore's round trip (2·0.93/343 s, ±1 % per channel), and seven
slaps off the water at 2·23/343 s, each smeared and duller. `wellA()` is the
well's place in the mix — dry and convolved paths into one panner + lowpass +
gain to `sfxBusGain`, placed every frame by `wellAudPlace` (1/(1 + (d−1)/3.2),
lowpass opening as you near, centred and full while you lean in).
`wellSend(node, dry, wet)` routes anything into it. Sources modelled, not
toned: `wellDrip` (a sine sweeping UP ×1.8–2.6 in 30 ms — the bubble — plus
an impact tick), `wellPebbles` (clicks at a shrinking gap, then a drip),
`wellCreakSrc` (stick-slip: decaying micro-impulses at a wandering 4–15 ms
period through body bandpasses — rope, axle, frame), `wellKnock` (an impulse
rung through narrow modes: pawl = hardwood on iron 760/2350/3900/5600 Hz).
`sfxWellAir` is the tube sounding (noise through its modes 93/186/372/561 Hz,
Q 12–34, each breathing on its own LFO) + a gusting draught + drips and grit.
The voice (`wellVoice`) goes through it too: highpass 110, +4 dB at 900,
lowpass 3.6 k, dry 2.8 / wet 0.9 — the lines peak ~1.0 in the files and the
effects bus is 0.12 at defaults, so there is headroom. The drone's moan is
noise through a wandering band (no oscillators — the triangle hum was the
"synthetic" in it), plus the well's mouth mode through `wellA`, and on its
own a drip or grit from the well every 4–13 s while you are near.

- **The crabs' crawl (2026-10-16, the owner: "a subtle crawl sound on the beach, make it match their pace").**
  `crabCrawlTick` (called from `crabAnim`'s walk branch) reads the walk clip's OWN time: `CRAWL_STEPS` (4)
  footfalls per loop, so the clip's `timeScale` (which already follows the crab's speed) sets the pace — measured
  ~10 footfalls/s for the loner closing at a run. Each is `sfxCrabCrawl`: one or two 45 ms grains (six buffers made
  once, sand hiss with a hard tick at the head), bandpassed 2.6–4.8 kHz, through `packOut` at 0.075 — far under
  the pack's clatter (0.5). Silent in the wash (`submersionAt > 0.25`), past 26 m, in rooms, or while hidden.
  Test: count `createBufferSource` starts whose buffer is 0.045 s while a `called` crab chases you.

- **Behind the dune (2026-10-16):** `startElvAmbience` (a looped noise bed → band-pass + low rumble + a narrow
  whistle, to `masterGain`, gain by `elvSecK`/`elvAirK`/`airGust`), `sfxElvCreak` (sawtooth through a narrow band,
  wavering), `sfxElvChime` (three detuned sines with inharmonic partials, on the porch), the swing's creak at each end of
  its arc, the music box upstairs (`updateElvMusicBox`, `ELV_BOX_TUNE`, runs down over three passes, half volume through
  the floor, stops when you lift the puppet), and the front door slam (`elvSlamFront`, 1.4 s after the pickup).

**ROOM REVERB FOR THE DRAIN AND THE WRECK (2026-10-16).** Two more parallel
convolver sends off the effects bus, the church's arrangement (`ucVerbGain`):
`pipeVerbGain` (`makeSpaceIR(ctx, 2.3, {decay 3.6, dark 0.35, flutter 31 ms
x14})` — a long, bright concrete pipe with a flutter echo) and `shipVerbGain`
(`makeSpaceIR(ctx, 1.05, {decay 6.5, dark 0.9, flutter 11 ms x6})` — a short,
dark wooden box). `updateSpaceAudio(dt)` drives them: the pipe at
`drainMix * 0.62`, the ship at `shipMix * 0.55` where `shipEnclosure()` is 1 in
the hold, 0.75 in the wheelhouse and 0.3 on deck. Aboard, `sfxShipCreak`
(a sawtooth through a bandpass with a stick-slip square AM) every 1.4-5.6 s,
`sfxHullGroan` every 16-38 s below decks, and a water slap bed
(`startShipAmb`). Measured with the `spaceVerb` harness getter: beach 0 / 0,
drain room pipe 0.62, deck ship 0.16, hold ship 0.545.

**THE OWNER'S FOUR RECORDINGS (2026-10-16): the sewer, the creaks, the wreck's
theme, the shop's.** Cut by `tools/sound_pack.py` — no ffmpeg or numpy here,
so `afconvert` decodes/encodes and plain Python on 16-bit PCM does the rest
(18 s for all four). What the cutting found:
- **The sewer mp3 is one take repeated** (219.5 s; its 0.1 s envelope
  autocorrelates at 54.9 s and 109.7). One period, crossfaded with the 2 s
  that follow it, is a loop whose seam is the recording's own continuation
  (seam RMS within 6 %).
- **"Self Imposed" is 80 beats at 91 BPM (52.747 s) plus a chord's decay**;
  its first sound is at 0.000 s and it peaks at full scale. The loop is the 80
  beats with the decay ADDED over the head.
- **The bass loop's music ends at ~58 s** in a reversed tail; it has a lull at
  32-34.5 s, so its "thirty seconds" is 0.9-34.5 s with a fade baked into the lull.
- Loops are padded a second each end with their own wrap and played on
  `REC_PAD`..duration - `REC_PAD` (the forest's AAC-priming lesson).

**NOT IN `SAMPLES`.** That bank is decoded whole when the context comes up.
`lazyBuf(url)` fetches and decodes one the first time something near wants it
(the sewer at `drainMix > 0`, the creaks at `shipMix > 0.02`, the wreck's
theme from 192 m, the shop's from 40 m), returns null until it lands, and
retries a failed fetch after 10 s rather than every frame. `recLoop` is a bed
on its own gain from a random point inside the padding.

**LEVELS, MEASURED** with an AnalyserNode on `masterGain` and on each node, at
the owner's defaults (volume 50 %, effects 15 %, music 25 %). Beach surf
total: -43.9 dB. Drain room before: -66 (all but silent). With the sewer bed
(`SEWER_LEVEL` 0.55, lowpass 1.5 kHz, low shelf +4, rate 0.9): -45.7, as
present as the surf. Ship hold: creaks at `SHIP_CREAK_LEVEL` 0.55 sat 14 dB
under everything else — raised to 0.8 (rate 0.94, 70 Hz-2.6 kHz). The
wreck's theme at 0.6 was -38.3, 5.6 dB OVER the surf it was meant to sit
faintly under — 0.3 now. The shop's song opens soft (-22 dB for its first
seconds against -10 to -12 in its body); 0.25 puts the body about level with
the surf.

**Wreck theme**: `startWreckTheme()` on the reveal frame (`d < WK.REVEAL`,
72 m; measured starting at 71.8), once through, not again inside 240 s, cut by
a room, started up to 6 s late if the file is still landing. **Shop theme**:
`updateShopTheme` (beside `updateSpaceAudio`) — `smoothstep` from
`SHOP_FAR` 16 m to `SHOP_NEAR` 5 m off EITHER trader (or 1 with the panel
open), restarted from the top only after six seconds of silence. Measured:
12 m 0.30, 7 m 0.91, 3 m 1.0, the same at the castle's trader.

**TWO BEDS WERE ON `sfxOut()`** (the drain's and the wreck's water slap). A
bed is built once and kept, and `sfxOut()` is the muted sink during a
restore, so one built then is silent for the game. They connect to
`sfxBusGain` now. The slap also multiplied by `settings.sfxVolume` on top of
the bus that already does — gain 0.1 flat now.

Harness: `__bw.recBufs()` (each lazy file: duration, 'loading', 'failed'),
`audioNodes()` (now with `sfxBusGain`, `drainAudio`, `shipBed`, `wrTh`,
`shopTh`), `shopThemeK()`, `startWreckTheme`, and **`__bw.started = true`**
— the pane cannot lock, so a harnessed game is never `started` and the
drain's audio (gated on it) never builds.

**THE SECOND ROUND (2026-10-16).**
- **The drain is his sewer recording and nothing else** (drain.md).
- **Creaks: one at a time.** `SHIP_CREAKS` are the recording's own creaks
  ([offset, length] in `ship-creak-bed.m4a`, cut where it falls to -80 dB);
  `playShipCreak` plays ONE every 15-35 s at `shipMix * SHIP_CREAK_LEVEL`
  (0.42), pitched 0.90-0.98, panned, 70 Hz-2.4 kHz. The synthesised creaks are
  deleted; groans every 30-60 s at 0.6 (`sfxHullGroan(k)`).
- **Wind and sand at her holes** (`updateShipWind`): pink noise through a
  bandpass that whistles up with the gust (380-700 Hz) and a sand hiss
  (3.8 kHz HP → 6.2 kHz BP, gust²), panned to the nearer hole, `smoothstep`
  14 m → 2 m, through her reverb. The gust drives the grains too.
- **Wreck theme 0.42** (from 0.3: "a little" up).
- **The shop theme is a 14 s one-shot** from 2 beats before the drums (23.74 s:
  a 10 ms onset in both the kick band and the hats out of a smooth swell) —
  started once at `SHOP_START` 30 m, `(1 - smoothstep(d, 4, 34))^1.4`, panned
  to him (`panTo`), re-armed past 50 m. Measured: starts at 29.9 m, 0.05 at
  27 m, 0.51 at 15 m, 0.90 at 8 m; at 6 m it is 6.5 dB OVER everything else
  (it was under the waves at 0.25); no restart while you stand there; plays
  again after leaving to 58 m.
- **The shop theme is the CASTLE trader's only** (2026-10-17): `shopThemeK`
  reads `trader2World` alone, and an open panel counts only at `shopAt === 2`.
  Measured: the Rude Trader at 5 m, 0; the castle's at 5 m, 0.99.
- **The sand through her holes is 90 soft dots** (`SHIP_SAND_N`, a 16 px radial
  map, `alphaTest` 0.35, size 0.022), 80 % at the low tear — 260 hard squares
  read as pixel snow at the game's resolution.
- **The shop theme is gone** (2026-10-17: "my collaborator already has one"):
  code, `assets/shop-theme.m4a` and its section of `tools/sound_pack.py`.

**…AND NOW IT DOES ON A CHECKPOINT LOAD (2026-10-17, the owner: "none of my music is playing you have to fix
this").** The rule above was written into the intro's reveal (`go()` in `runIntro`), but a checkpoint load sets
`instantStart` AND `skipIntro` (the block after the save code) and a restart sets `skipIntro`, and both go through
`beginGame`'s `if (skipIntro)` branch, which returned before any `startMusic`. Measured on a checkpoint load: the
only thing reaching the output was the effects bus. Now the skip branch starts it at 0.72 for a restart, and a
checkpoint load starts it as the black lifts (`updateBootHold`, beside `audioAfterLoad`) unless the passing theme is
being restored (`passSrc || passLoading`) or the load is inside a room. The samurai's score and the passing theme
were measured reaching the output on a fresh start and after a load.
**Measuring what reaches the speakers WITHOUT sound**: the game makes its `AudioContext` at module load, so a patch
run after the page is up is too late. Load the game in a same-origin `<iframe>` from a page with no game on it
(`/README.md`), poll every 1 ms for the frame's new window (`location` is index.html, no `__bw` yet) and patch
ITS `AudioNode.prototype.connect` so any `connect(destination)` goes into an analyser instead (and
`HTMLMediaElement.prototype.play` mutes first). The module has not run yet when the poll lands (main.js is 4.8 MB).
Every scored moment then shows up by the function that connected it (`startMusic`, `startSamScore`, …) with its
peak. Session storage is shared with the frame, so `beachwalk.load = 'checkpoint'` works through it.

**EFFECTS COME FROM WHERE THEY HAPPEN (2026-10-18, "everything sounds directly next to you").** `sfxAt(x, z, fn)` scopes
`sfxOut()` to a chain for that spot (`sfxPosOut`: gain `ref/(ref + d - ref)`, ref 2.5 m; low-pass from 1.5 ref, 16 kHz
toward 900 Hz at `far` 70; pan opening from 0.6 to 3.5 m; silent past `far`; one chain per scope). Scoped: every
mutant's frame and every crab's (`updateMutant`/crab loops), `hurtMutant` and `hurtCrab` (wounds, deaths, kills).
`damagePlayer` runs UNscoped (what lands on you is yours). `playSampleAt`, `farOut`, `artOut`, `catPlayAt` place
themselves and take `sfxOutBase()`; the voices with their own distance (`mutVox`, `sfxMutTell/Step/Roar/Laugh/Hunger/
SandThrow`, `sfxScpScream`) set `dist = 0` inside a scope. Measured on the effects bus, a hit sample: 1.5 m 0.082, 6 m
0.029, 15 m 0.012, 35 m 0.005, 80 m nothing (unscoped 0.118). Not scoped yet: setTimeout tails inside a scope, gulls
(already positional), crate/prop breaks (you make most of them).

**THE MUSIC GUARD AND THE MUSIC TEST (2026-10-18, the owner: "the music i add needs to play … never let it not work
again").** `tools/musictest.js` (with `tools/silentframe.js`) loads the game in a silent iframe and drives each piece
through its REAL trigger: `restart` (a death with no checkpoint: the opening music, skip-intro path), `checkpoint`
(a death's card clicked: the opening music at the black's end), `samurai` ("Take the katana" off its stand),
`church` (`leaveUndercroft('far')`), `end` (`startWakeCut` on a fake clock through to the stats). Measured at the
speakers: samurai 0.081, end 0.013, church 0.0044 (fading in, faint by design), restart 0.0042, checkpoint 0.0042 —
all PASS. Before, every check had called the start function directly, which proves nothing about the trigger.
`musicGuard()` (top of `animateFrame`, twice a second) holds every music VOLUME node on its slider level and asks a
suspended context back while a piece plays; `musicNote()` logs each start (`console.info('[music] …')`,
`__bw.musicLog()`). `applySettings` had also set the opening music's volume without `musicLevel`.

**NOTHING IS HEARD ON A LOADING SCREEN (2026-10-18).** `loadSilent()` (the title still loading, any `bootHold`, a
death's card before a fresh start) suspends the context in `loadSilenceTick` (top of `animateFrame`), and `ctx.resume`
is wrapped to refuse while it holds; at the end of the load `audioRealResume`. Measured (loadtime.sh): suspended for the
whole of a checkpoint load, the music test's five pieces all PASS after it (`sh tools/musictest.sh`).

**The opening song is the opening (2026-10-24).** The owner: "make it so the starting song doesnt play on a respawn but
just on the first load into the game". `bootRespawn` (captured from `beachwalk.died` at load, beside `deathWait`) makes
`startMusic` a no-op for the whole of a death's reload; a first load, a restart and a checkpoint loaded from the menu
still play it. `tools/musictest.js`: `checkpoint` (a respawn) now passes SILENT, and a new `load` (a checkpoint, no death)
must hear it — it waits for the black to lift (`restoreS().bootHold`), 15-20 s: listening straight after boot heard
nothing on the untouched commit too. (`restart` and `church` fail on the untouched commit as well: not this.)

**The sewer, made one (2026-10-26).** The owner: "update all of the sounds to be more cohesive and not have the tinitus
sound be so loud". Every sound of the thing in the water goes through `sewBus` (0.9) -> a DynamicsCompressor (-24 dB,
knee 12, 3:1, 10 ms / 300 ms) -> `sfxBusGain` (so the pipe's reverb, 0.7 in the sewer). One-shots take `sewOut()`, which
still hands back the restore's hush sink when `sfxOutBase` gives one; the persistent loops take `sewBusNode()` directly
(a loop on the hush sink would stay silenced). The ringing is 4.7 kHz with a 25-cent wobble through a 5.2 kHz lowpass at
0.0025 x press^2 (was 6.3 kHz at 0.012). Pulled down a step: the rise's slosh (0.08 + 0.32u^1.3), the dive's splash
(0.8), the leap's layer (0.28), the heart (0.04 + 0.22p^2), the breath (0.26 near), the water-off-it noise (0.035). The
owner's lever take ("Large Dull Clunky Industrial Metal Spring Lever Pull") is cut in `tools/sewer_monster_sound.py` into
its three events at one gain; **re-running that script rewrites every other sew-*.m4a byte-differently** (AAC is not
deterministic here): `git checkout` the ones you did not mean to change.

## 2026-10-21 — the samurai's score follows the fight; every press brings the sound back

The owner: "my music isnt playing at the samurai fix this now have all music play". Not reproduced on any path driven:
a fresh walk-in (`samLevels`: the score at ~0.05-0.10 peak, three times the rain and the ambience), the rematch after
dying to him (`samRematch`, reloaded THROUGH the silent frame — the game's own reload is a new page the tap never saw,
and measured as total silence), deaths off. (A first run "lost" the score at 7 s: the probe's own player had died.)
What could still leave him fighting in silence, closed:
- `updateSamScore` wants the score whenever he is up and on his feet in the dojo (`awake || samuraiSpoke`, alive, not
  dying/ended/replaying/applying) — it was asked for only on "THAT'S MY SWORD.", so a fight that resumed without that
  moment (out of the dojo and back, `samuraiSpoke` already set) went on silent.
- A press, a key or a touch anywhere, all game long, resumes a suspended context (not while `loadSilent`):
  `primeAmbience` lets go of its listeners once the context first runs, and after that only `musicGuard` asked — without
  a gesture, which the browser refuses. (The music test runs Chrome with autoplay allowed and cannot see this.)
- The wreck's theme may start up to 25 s late (was 6) while you are still within reach; after a fast checkpoint load the
  file could miss its reveal and never play. It and the whale's leaving song now log `musicNote`.
- `tools/musictest.js` `samuraiBack`: the sword, out of the dojo mid-fight, back in — the score has to come back.
- **Myles's song after he dies (2026-10-29, the owner: "make the music play longer after he dies but fade slowly").**
  `minoSongFade(sec, hold)`: called with (20, 12) when he is dead — twelve seconds on at its level, then twenty going out
  on a `(1 - x)²` curve (`setValueCurveAtTime`), not the exponential, which is most of the way gone in its first fifth.
  The file is 55.8 s from the first sight of him falling, so a long talk with him lets it end on its own first.

## 2026-10-30 — Skrim's song ("skrim spotting")
The owner: "make it play when you start to walk towards skrim and notice him. fade it slowly when talking have it play
once". `assets/skrim-spotting.m4a` (his MP3 came 20 dB under the minotaur's — mean −38.5, peak −20 dB — packed +16 dB:
peak −4.1, like `minotaur-death.m4a`). `startSkrimSong` (own `skrimSongVol` straight to the destination, in
`musicGuard`, `musicNote('skrim song')`), 1.5 s in; started from `updateSkrimMood` (off `animate`) the first frame he is
digging inside 20 m and within ~37° of your view; `SKRIM.songDone` is saved (`skrimSong`) so it is once a game.
`skrimSongFade` (9 s, (1 − x)²) when his dialogue is open, he rises to fight, you die or leave the whale.
musictest `skrim`: placed in the whale, 15 m off facing him — PASS.

## 2026-10-30 — Skrim's fight music ("skrim fight")
"have this play once you fight skrim on loop not too loud. slow fade it once he dies": `assets/skrim-fight.m4a` (111 s,
the owner's MP3 +6 dB: peak −2.1, mean −16.8; the samurai's score is −15.5 at 1.64), `SKRIM_FIGHT_LEVEL` 0.95, own
`skrimFightVol` in `musicGuard`, `musicNote('skrim fight')`. `updateSkrimFightMusic` (from `updateSkrimMood`, every frame
off `animate`): wanted while he is in 'rise'/'fight' and alive; looped as passes laid 1.5 s over each other's ends (the
samurai's way: the file has no silence at either end); (1 − x)² over 9 s when he dies, 1.5 s if you die or leave.
musictest `skrimFight` (its own floor 0.0012, like `skrim`): PASS.
- (later) "make the skrim fight music fade in slowly and make it lower volume": `SKRIM_FIGHT_LEVEL` 0.6 (0.95), in over
  `SKRIM_FIGHT_IN` 7 s (1.2). musictest `skrimFight` floor 0.0007 (it reads 0.0013 inside its 8 s window now).
- (the same night, again) "turn the music down some more too for skrim fight": `SKRIM_FIGHT_LEVEL` 0.6 → 0.4; the
  musictest `skrimFight` floor 0.0007 → 0.0004 (both the scenario's `W.__mtFloor` and the `floor` map) — it reads
  ~0.0005 in the rise, still fading in.

## Things settling as they spawn are silent (2026-10-30)

"any sounds of things spawning in i dont want to hear" — walking into the whale, props placed there dropped onto the
floor and clattered. `propSettling()` (a global 2.5 s after a load) did not cover props built later. Each `PhysProp`
now records `born = performance.now()` and stays silent for its first 2 s unless it has been held (`everHeld`, set on
grab), so a prop you pick up and drop at once still sounds.
- (again) "lower skrim fight music more": `SKRIM_FIGHT_LEVEL` 0.4 → 0.25; musictest floor 0.00025 (reads 0.0003 in the
  rise, still fading in).

## 2026-11-09 — a checkpoint loaded in a room played no music

The owner: "MAKE SURE ALL MUSIC PLAYS THE TAVERN MUSIC DIDNT". The tavern has no track of its own; what plays there
is the opening song from a load. `updateBootHold` started it with `!inRoom()` in the condition (ba54ae6, 2026-10-19),
so a checkpoint written in ANY room — the tavern, the keep, the dojo, the bunker — loaded in silence. The `inRoom()`
is gone; the passing theme is still the one thing it waits for. A death's respawn is still silent (`bootRespawn`, the
owner's one exception). `tools/musictest.js` has a `loadTavern` scenario (a checkpoint saved in the tavern via
`ROOM_BACK.tav`, then loaded): FAIL at peak 0 before, PASS after. Still NOT covered by the music test: the wreck
theme, the whale's leaving song and the lighthouse track (`startLighthouseTrack`, an <audio> element, no `musicNote`).

## 2026-11-13 — the castles' two fight songs; the bunker's step
- **`LOOP_SONGS`** (`marauder`, `farmers`): the owner's "real boss battle 95 bpm" and "madeinabyss 130bpm". Each cut on a
  whole bar (45 bars of 95 = 113.684 s, at its trailing silence; 48 of 130 = 88.615 s) and looped by the source itself
  (`loop`, `loopEnd`) — seamless and on the beat, no crossfade. The marauder's was −26.5 LUFS (peaks −12.1): +11 dB →
  −15.5 / −1.1; the farmers' as it came (−15.9 / −0.8). Level 0.3 on the music slider (Skrim's fight is 0.25 at −14).
  Each starter (`startMarauderFight`, `startFarmersFight`) makes its own gain to the speakers — musictest's silent frame
  names a destination by the function that connected it, so one shared starter would be two songs it cannot tell apart.
  `updateLoopSongs` (beside `updateSkrimFightMusic`, guarded by `deepLive`: what it reads is declared late): the
  marauder's from `thrScene.phase` ≥ 4 (his take up) in the hall with him alive, fade-in 1.5 s, out over 7 s as he
  dies (1.5 s if you leave or die); the farmers' from `farmFight.started` (0.8 s inside the gate) to `farmFight.done`,
  up an 8 s x² curve, out over 5 s. In `musicGuard`. musictest `marauder` (PASS 0.0043), `farmers` (floor 0.0008: the
  8 s curve; PASS 0.0009).
- **The bunker's step is the church's, dry** (`sfxStepBunker`): the eleven `churchStep` recordings carry the corridor
  they were cut from (0.6–0.7 s). Kept: the hit (70 ms); gated off by 0.2 s; plus one dull slap off a near wall (16 ms
  delay, 2.2 kHz lowpass, 0.16). `sfxStepMetal` is its fallback before the bank is in. `playSample`'s `dest` is how a
  sample goes through a chain of its own.

## 2026-11-14 — the opening song only at the start; the castle songs on their moments
- **No opening song on ANY checkpoint load** ("the very first spawn music in the game should not play when reloading any
  checkpoint ever only at that start spawn"): `bootRespawn = deathWait || loadMode === 'checkpoint'`. A game from the
  start (the first load, a restart) has it. Musictest: `load`, `loadTavern`, `loadDeep` now want silence with
  `checkpoint`; `restart` wants the song. CLAUDE.md's music rule says so.
- **The farmers' song as you walk in** ("start instantly when you walk in"): on `inFort && !farmFight.done` (it waited
  for `farmFight.started`, 0.8 s in), `fadeIn` 0.25 (8), its bytes fetched on the beach once you are within 160 m of the
  castle trader (`lazyBuf`), so it is decoded before the gate.
- **The throne room's from the chain parting** ("make the throne room music start when he cuts dante loose"): on from
  `thrCut.snapped` in phase 1 through phases 2-5 while the marauder lives (it waited for him to stand, phase 4), decoded
  as soon as you are in the room.
- **Splashes only in the sea** ("i shouldn't be hearing water splashes unless touching the water i keep hearing them
  while walking on concrete"): `playerWading()` — both the step and the landing — is false on the dock, the wreck, in any
  room and in every built place (`inFort`, `inC13`, `inThrone`, `inDun`, `insideDrain`, `inBunker`, `inUndercroft`,
  `inCat`, `inTavern`, `inWhale`, `inSewer`); else the old `inWater` + feet under 0.35. (The wave's own surface is NOT a
  test for it: standing in the surf your feet are 0.18–0.52 over `waterSurfaceAt` — `wadeCheck`.)


## The sound never stays off (2026-11-17, "THE AUDIO CUT OUT AGAIN WHEN FIGHTING THE FARMERS … IT SHOULD NEVER DO THIS")
- Not reproduced: `tools/farmaudio.js` (`audiowatch` on the farmers' fight in REAL time into a null sink, `&secs=60` and
  `&secs=150&heavy=1`, every farmer killed, the dark knight come): no non-finite param, nothing thrown, the context
  running in all 1,500 samples, master never silent, 57-104 nodes/s (peak 142 in a tenth; the October cut-out was ~1,500
  in 0.7 s). The probe's `s` parameter is the probe's own — name yours something else (`secs`).
- `audioWatchdog()` (from `animateFrame`, once a second, playing, page shown, not `loadSilent`/restoring): a context not
  'running' is asked back through the REAL resume (`audioRealResume`; `musicGuard` only did it while music played and
  nothing was frozen — 'interrupted' between pieces stayed silent); a gate, master or effects bus at nothing two checks
  running is put back on the sliders; a non-finite sample on the master is noted. All logged: `__bw.audioDog()` and
  "[audio]" warnings in the console — READ THESE FIRST the next time he says the sound went.
- `tools/audiodog.js`: suspended behind the game's back → running inside 2.5 s; master and effects bus zeroed → back
  inside 3.5 s; and over 12 s of the fight nothing in the game calls suspend (only `loadSilenceTick` may).

## The castles' sea (2026-11-17, "WHEN IN THE CASTLE THE WAVE VOLUME SHOULD BE LOW LIKE ITS IN THE DISTANCE")
`castleSeaK` in `beachBedK`: in either castle the surf is `CASTLE_WALLS` 0.6 / (1 + (distance from the waterline −
10 m) / 6), fight or no fight, and `waveLP` (a low-pass after `waveBusGain`, new) closes from 9 kHz at the gate toward
500 Hz deep in; outside a castle 20 kHz and the old levels. Measured (`tools/castlesea.js`): 56 % of the waves slider at
the gate (x 10), 27 % where you come in, 22 % at x 20, 15 % at the street's far walls (was a flat 35 % until the fight
was done, then 100 %).

## Myles, the paladin (voices: castle.md); the hit cry level trap
The bounces arrive 10-20 dB under the farmers' (-33 to -38 mean with their silences): the packer levels each take, so
the gains in the tables are the same story — ~3 for a take to reach ~0.1 at the speakers from 3-4 m.

## The music stops at a loading screen (2026-11-17, "MUSIC SHOULD STOP PLAYING WHEN GOING THROUGH A LOADING SCREEN AND PLAY WHATEVER IS SUPPOSED TO PLAY FOR THAT SECTION")
`cutMusicTick` (from `animateFrame`, after `deepLive` — it reads handles declared far down): when `#blackout` goes past
0.5 it notes the section (`saveRoom() || 'beach'`) and which event pieces are playing (opening song, samurai score,
passing, Myles's song, Skrim's two, `wlSrc`, the wreck theme); at full black, if the section is now another, those
same pieces fade out (0.6-0.8 s) — a piece started in the black or after it is not touched, nor the castles'
`LOOP_SONGS` (already their section's own in `updateLoopSongs`), nor the ending. A black within one section (a
cutscene) changes nothing. Logged as "loading screen A -> B: out …" in `__bw.musicLog()`. `tools/cutmusic.js`: a black
on the beach left the opening song; beach → fort under the black took it out and the farmers' fight came in.
`__bw.startMusic` is exposed for that probe. Full `musictest` 14/14 after.
- Also 2026-11-17: the throne room's `LOOP_SONGS.marauder` level 0.6 → 1.1 (max 1.0 → 1.6, ~+5 dB, "TURN UP MUSIC IN
  THRONE ROOM"); Dante's voice `vol` 2.8 and his chain scream's `playSampleAt` gain 1.0 → 2.8 (~+9 dB, "TURN UP …
  DANTES SOUNDS I SENT": his hurt went out at ~0.7 of the take, below where the farmers' cry was measured buried).
- **The waves, a little down overall** (2026-11-17, "TURN OVERALL WAVE VOLUME DOWN A LITTLE BIT"): `WAVE_TRIM` 0.8 on the wave bus
  under the slider (both places it is set), ~-2 dB everywhere, the owner's waves 15 % unchanged. Measured
  (`tools/castlesea.js`): the bus at the castle gate 0.0838 → 0.0670.
- **Dante, a little more** (2026-11-17, "A LITTLE LOUDER ESPECIALLY HIS FIRST SCREAM IN THE CUTSCENE NOT TOO MUCH"): `vol`
  2.8 → 3.4 (+1.7 dB), the cut-loose scream's own `playSampleAt('danteChain', … pick: 0)` 2.8 → 4.0 (+3 dB).
- **Myles goes down on his death sound** (2026-11-17, "MAKE MYLES ALSO MAKE THE DEATH SOUND WHEN HE IS ABOUT TO DROP HIS
  WEAPONS AND CROUCH"): `minoGoDown` plays `MYLES_VOX.die` as well as `minoLetGo`. Its 5.4 s take then held his mouth
  through his first lines and they went unvoiced (3 of 5): `talk` is pri 4 now — a new line always speaks, cutting
  whatever he was making. `tools/mylesvox.js`: the death at going down, five lines five takes, the death again dying.

## 2026-11-14 — the owner's electricity
`tools/elec_sound.py` (afconvert + plain Python): six zaps cut where the crackle peaks, a 2.7 s shock off the loudest run,
a crossfaded loop padded REC_PAD each end for `recLoop`. All sewer sparks/zaps and `sfxSmashElectronics` use them with the
old synth as the fallback when a buffer is not in yet.

## 2026-11-17 — the tavern's tune
- **`LOOP_SONGS.tavern`** (the owner's "tavern music": "add this to the tavern when you walk in make it loop. have it
  subtle but heard"). `startTavernSong` (its own gain to the speakers, so musictest can name it) from `inTavern` until you
  leave (out over 2.5 s) or die (1.5 s); up a 2.5 s x² curve; fetched while you are in the keep, whose door is the way in.
  Level 0.3 on the music slider (the farmers' is 0.6).
- The mp3 (26.35 s, 192 kbps) came **21 dB under the other songs**: peaks −22.3 dB, ~−37 dB loudness by a crude
  ungated block RMS. `tools/tavern_music_pack.py` (afconvert + plain Python): the sounding span 0.016–26.319 s (the
  encoder's silent head and tail cut), its last 30 ms crossfaded equal-power into its first (the wrap jumps from ~0.012
  RMS to ~0.004), +20.8 dB to peak −1.5, padded 1 s each end with its own wrap → `assets/tavern-music.m4a`, looped on
  [1.0, 27.2728]. `loopSongPlay` now honours a `loopStart` (and starts there) and a `note` for its `musicNote`.
- Python's `wave` cannot read what `afconvert -f WAVE -d LEI16` writes (WAVE_FORMAT_EXTENSIBLE, 65534): the packer
  reads the RIFF chunks itself.
- musictest `tavern` (placed by `ROOM_BACK.tav`, floor 0.0008 like the farmers': low and on a curve).
- **The orc's death, louder** (2026-11-17, "make the orc death sound louder"): `ORC_VOX.die` gain 1.10 → 2.80 (+8.1 dB).
  Measured (afconvert + Python, the loudest quarter of 0.1 s blocks): `orc-die1` −15.2 dB, his hits `orc-hit1/5`
  −14.8/−14.4 at gain 1.30 — so his death was ~2 dB UNDER his own cries — and `pal-die1` −16.9 at 3.8. At 2.8 it lands
  with the paladin's (≈ −6.3 vs −5.3 before distance). `farmVox` has no cap on a role's gain.

## The pickup sound, and the mace's heavy (2026-11-17)
`pickup` (the owner's "pickup sound 1", assets/pickup.m4a): `primaryAction` counts what is carried (`pickTally`: slots, rings,
jars, stack counts) and the recordings started (`samplePlays`, bumped in `playSample`) around a pickup's `onActivate`; if
something came into the pack and none of the owner's recordings played, `pickup` does — so an item with its own recorded
sound keeps it. `maceHeavy` (his "boulder impact hard 4", assets/mace-heavy.m4a) on the mace's heavy blows (weapons.md).
- **The raid's shout** (2026-11-18, "make the rare phrase when the farmers attack after the gargoyles louder it should be
  heard in the direction they are coming from"): `farmVox` takes `boost`, `panK` and `force`; `updateGargRaid` plays it from
  the doorway (`gargRaid.x/z`, 0.4 m into the court) at `boost` 3.5 (+11 dB over the shout's 0.85), panned fully (`panK` 1,
  the rest 0.85), and `force` past the four-voice cap so a busy fight cannot drop it. Not measured at the speakers.
- **Dante's running feet** (2026-11-18, "give dante deep thud footsteps when running"): `voice.thud` + `voice.unit` (set at
  his spawn); `sfxMutStep` reads his speed off his body between steps and over 2.6 m/s plays `sfxDeepThud` — a 52 → 24 Hz
  sine over 0.34 s, low-passed noise at 180 Hz, a short grit crunch. Inside `sfxAt` the bus is already placed: no second pan.
- **The orc laughs as Wong vaults the bar** (2026-11-18): `tavProvoke` (not quiet) plays `samLaugh` — the one man's laugh in
  the game, the samurai's — from the orc, rate 0.82, gain 1.6, 0.25 s in. The orc has no laugh of his own (swings, hits, a
  death). The snorkeler's giggles (`snork-laugh*`) are the other choice.

## 2026-11-18 — the owner's metal, the wreck's groans, the flies; the drain's drips (his)
- `tools/metal_pack.py` cuts "31 Various Metal Sound Effects" at its silences (34 takes at 32 kHz — the cut is RATE-DEPENDENT:
  at 22 kHz it found 32 and every index after the first few shifted, so re-measure before re-picking) and sorts by length,
  peak and zero-crossing rate into `metalTick` (screws turning), `metalClink` (a screw landing), `metalHit` / `metalHeavy`
  (`sfxPropHit('metal')` by speed), `metalScrape` (the grate lifted and dragged, `sfxLockerOpen`, the levers' strain at rate
  0.72 under his lever takes), `metalRattle` (`sfxGateRattle`); `sfxKeyTurn` is a tick and a clink. Every one falls back to its
  old synth only while the sample is not yet decoded (`playSample` returns false).
- The wreck: `shipGroan` (his "Low Pitched Metal creaks…", the 18 s first take sliced into ~4.5 s pieces) aboard every 22–44 s at
  0.07 + 0.11 × `shipMix`, rate 0.9, in place of `sfxHullGroan`; from the sand within 30 m, `playSampleAt` at the hull (gain 0.16,
  lowpass 2400 → 500 with distance) every 28–58 s (`wreckGroanIn`).
- The lair's flies: his recording (`FLIES_BED`) at flyK × 0.2 (~−35 dB against the beds' ~−23). The drain room and the bore play
  his creepy-sewers drips (`SEW_DRIP_BED`) under his sewer bed; the synthesized drips/drone/groans/thuds/rats are out (drain.md).
- The reach's breath (`pipeBreathTick`): 0.04 → ~0.5 only while the hand is going IN (held, not taken); it falls away in 0.12 s the
  moment you let go or the fingers close — the loud breath at the grab is gone.

## The bedroom's rain down (2026-11-19, the owner: "make the rain less loud in the start scene too")
- `TB_RAIN` 0.9 → 0.5 under the title, `TB_RAIN_CALL` 0.42 → 0.24 under his call (−5.1 dB each). Measured
  (`tools/titlerain.js`, the rain's node after its fade-up, through the room's sea bus and master at the default
  sliders): −38.6 dBFS RMS at the speakers (was −33.5). The musictest's "storm under the title" is read 0.1 s in, before
  the rain has faded up: it is not the rain's level.

## 2026-11-19 (later): doors and lifts, the orc before the fight
- **`doorUse(fn)`**: a door's or lift's use that does not play the key in a lock (`sfxLockOpen` stamps `lockSndAt`) plays
  his `pickup` sound. On: the lighthouse and dock doors, Elvédor's house doors, the catacombs' door (open), the tavern
  in/out, the three castle gates, the dungeon in/out, the bunker hatch, both lifts. `tools/doorsnd.js` counts it.
- **The orc as Wong vaults the bar**: one of the owner's orc grunts (`orcSwing`, rate 0.96, gain 1.9) — it was the
  samurai's laugh slowed down.
- **Then all of them his pickup** ("take out the claude sounds with doors and the lifts … the tavern lift is still just a
  claude sound"): `sfxTavernDoor`, `sfxLift` and `sfxDoor` (every room's door, the keep's and the throne room's lifts,
  the lighthouse's door, the fridge) now call `doorPick()` — his pickup sound once, not within 250 ms of the last, and
  nothing within 1.5 s of a key turning in a lock (`lockSndAt`): a keyed door is the unlock sound alone. `doorUse` plays
  it only if the door's own use did not (`doorSndAt`). Their synthesized bodies are left below an early return.

## 2026-11-21 — `?mute` (the preview pane is silent)
The owner: "mute the sound when its in the preview". `BW_MUTED` (`?mute` in the address) makes the context's `destination`
an own-property GainNode of 0 in front of the real one, set the moment the context is made: everything in the game
connects to `ctx.destination` when it connects (a dozen routes — the master, the music, every song's own volume, the
bedroom's bus), so one door mutes them all, and the levels, `musicGuard` and the audio watchdog (which listens at
`masterGain`) see nothing different. A death's `location.reload()` keeps the query, so it stays muted. Open the pane at
`http://localhost:4173/?mute`; the plain address plays as always.

**ECHO STEPS, AND EVERY STEP BY WHERE YOU ARE (2026-11-21).** The owner: "use these footsteps to in the whole sewer area and
tunnel make sure they blend in with the ambiance of the area and make sure the sound cues for it makes sense based on where you
are walking. make sure you do that with all footstep sounds". His "Echo Footsteps Sound Effect.mp3" (8.1 s, nine hard-soled
steps in a ringing space) is cut into `assets/sewer-step1-9.m4a` (onset found off a 10 ms RMS envelope, each to the next step
less 30 ms or 0.85 s, levelled to one RMS with the peak capped at 0.9, the last 120 ms faded; AAC 96k mono, 104 KB), bank
`echoStep`. `sfxStepEcho(gain, lp, tail, rate)`: through a lowpass (the damp eats the top) and, for a small room, its ring cut
short (`tail` 0.3 = a brick box, 1 = a tunnel). `afconvert` decodes mp3 to WAV here and encodes AAC; there is no ffmpeg.
- **`placeStep()` is the one list** (the walk's footfall and the landing's were two copies, and every place missing from
  them fell to the BEACH'S SAND step and stamped a sand print: the wreck's deck, the tug, the lighthouse's shaft and iron
  stair, the keep, the island, the dojo, the pavilion, the house behind the dune; the drain was the synthesised sand step
  all the way in, the undercroft's rock tunnel too). Indoors/underground stone rings (echo steps), open-air stone is the
  church's dry step (`sfxStepStone(enclosed)`), boards knock, iron rings, grass and earth hush (`sfxStepSoft`, the sand
  recording low and dull, no print). Sites with drawn floors are asked what is under the boot (`siteFloorSurface(S)`: the
  tavern's floor test generalised over `S.walls`' material names → `siteSurface`).
- **The drain by floor** (`sfxStepDrain`): wet silt from the mouth (echo + a quiet wade, half open air at the mouth), his
  boards (x 7.4 … BORE_LEN − 0.9, |z| < 0.42: a board's knock and the bore answering), the room (echo cut to 0.32), the
  culvert past the grate (a tunnel again). **The sewer**: the walks ring (echo), the bridge knocks with the tunnel under it,
  the flood splashes and the room answers.

## 2026-11-22 — "the sound keeps cutting out fix this forever"
Measured again (`tools/farmaudio.js &secs=120&heavy=1`): the context running all 1,200 samples, never silent, nothing non-finite,
≤ 433 nodes/s; the only suspends were the probe's own boot. What is left to cut a real machine's sound is the browser or the OS
taking the context (a long hitch, an output change, 'interrupted'), which the watchdog asked back on its once-a-second look. Now
the context's own `statechange` asks at once (and again 0.25 s later), never under a load or a menu over a cut (`loadSilent`),
never hidden. `tools/audiodog.js`: "asked back at once" logged on every suspend. On a weak machine (the owner's UHD 620 laptop)
the audio thread itself can starve — that is the lighter-build question, not this.
- The cellar's ambience 0.45 → 0.6 (`CEL_AMB_LEVEL`).

## 2026-11-25 — the artifact's own sound
The owner's "artifact soound.mp3" (BEACHWALK ASSETS): "MAKE THIS PICKING UP OR PUTTING ON AND TAKING OFF ARTIFACT SOUND". 0.96 s, very quiet
(−21 dB peak, −43 mean), silent after 0.72: trimmed to 0.80 s, +18.6 dB (−2.7 peak), 0.14 s fade, AAC 128k → `assets/artifact-attach.m4a`
(15 KB), bank `artAttach`. `sfxArtAttach` plays it (gain 0.9, rate 1, a take-off 0.9) and keeps the old chime only until it has loaded —
so every caller has it: the whale's, the sea's and Skrim's pile's pickups, setting one in, taking one off, the swap. The Flame's pickup from
the tavern chest played only a thud: `sfxArtAttach()` there too. `tools/artsound.js` logs each play.

## 2026-11-25 — the chain's sounds built a few a frame (`skaJob`)
`skaBuild` made the whole chain bank (clinks, heavy links, clangs, parries, ticks, slaps, drags…) in one go on the first chain sound:
~40 ms on the hook's first throw. The loops yield after each buffer (`for (…; i++, yield)`), `skaWarmTick` runs ~3 ms a frame of it
while the hook is held, `skaBuild` drains it if a sound is asked first. Nothing about the sounds changed.

## 2026-11-26 — a locked door's latch
The owner's `latchlocked2.wav` → `assets/door-locked.m4a` (leading silence off, AAC 96k, 0.54 s, 8 KB), bank `doorLocked`,
`sfxDoorLocked(x, z)` (at the door when it has a place; a thud until it loads). On every locked door tried: the catacombs' door
(both sides), the store room, the throne room while the knight lives, the gargoyles' arch (`gargTryDoor`, was a rattle and a
knock), the sewer's steel door (was a metal tap), the cell. The mushroom house's GATE keeps its rattle.

- (2026-11-26) The castle's breakables have their own fader, `CP_VOL` (0.62), through `cpSnd`/`cpBus`, the same pattern as
  `stepSnd`/`stepBus`. Any sfx played inside `cpSnd(...)` goes through it, `playSampleAt` included (it asks `sfxOutBase`).

## 2026-11-28 — "erasing", the crow's song
`assets/erasing.m4a`, `ERASE_LEVEL` 0.9 (the file is -10.2 dB whole against the whale's leaving -13.4 at 1.35), `ERASE.vol` on
`musicGuard`/`applySettings`, out under a section-changing black (`cutMusicTick`). Starts at the crow's grab and fades with your
distance from the temple; the lightning reads its clock (`eraseTime`). Details and traps in temple.md. musictest 'erasing'.

- (2026-11-27) **A body's landing and its wall hit by surface** (`ragSurf`, `sfxBodyLand`, `sfxBodySlam`): metal in the bunker, water
  in the deep or in the sea, flesh in the whale, wood in the tavern/dojo or over 0.55 m on the beach (the pier, the wreck's deck),
  stone in every castle and room, else sand. Landing: `sandHit` / `woodImpactHard`+`fleshHit` / `metalHeavy`+`fleshHit` /
  `splash` / `fleshHit` / `kickHit`(0.62)+`fleshHit`, all `playSampleAt` at the body, over `sfxKillThud` (now placed, `sfxAt`). Up
  to three softer knocks as limbs come down after (`r.flops`, a part falling over 2 m/s, 140 ms apart, the first 4 s). A wall hit
  outside the bunker is the stone's (`kickHit` 0.55) or timber's knock with the thud, not the bunker's ringing plate. Measured in
  the castle (`tools/bodysurf.js`): kickHit, fleshHit on the landing, one flop. `window.__psaLog` lists every `playSampleAt` asked
  for (the probes; `sampleLog` only has `playSample`).

## 2026-11-28 — Skrim's voice down a quarter, placed better
"skrims voice is a little loud blend it better in the scene and directionally better too": every `SKRIM_VOX` gain ×0.75; `farmVoxPlace` (only `track` voices — Skrim) darkens the line as he goes behind you (lowpass × (1 − 0.6·behind)), a touch quieter to the side (−12 %) and behind (−18 %), and the gut's wet ×1.3.

## 2026-11-30 — the tavern island's dock song (`LOOP_SONGS.keepDock`, `assets/keep-dock.m4a`)

The owner's "Self Imposed-BPM91-2.wav": "when you get to the tavern island dock start fading in playing this song faintly in the
background. and even if it hasnt played all the way through yet as soon as the player enters the tavern shut it off". 54.6 s,
48 kHz 24-bit, mastered loud (peak 0 dB, RMS −13 dB), sound from first sample to last — no loop point (91 BPM, 82.8 beats), so it
is played through ONCE an arrival (`once: true` on the `LOOP_SONGS` entry: `src.loop = false`, `spent` set, `onended` clears `cur`;
`spent` is cleared when the song's condition is off — in the tavern or off the island — so out of the tavern it starts over).
On while `inKeep && !inTavern && !sailBusy` and the landing's own sting is done (`keepIntroSrc`, `keepIntroWant`); up a 9 s curve
to level 0.13 (max 0.3); cut in 0.35 s. `startKeepDockSong` makes its own gain to the speakers; `musicGuard` covers it with the
other `LOOP_SONGS`; the musictest scenario `keepDock` puts you on the pier (PASS at the 0.0008 floor, early in the fade) then in
the tavern and fails if it is still playing. AAC 160 kbps via `afconvert`, 1.07 MB.

## 2026-11-30 (later) — no sting at the tavern island; the song cut at the tavern, eased out at its own end; music pauses with the game

- "get rid of the sound that plays when you first load in and just have the other music start fading in": the sail no longer
  calls `playKeepIntro` (nor fetches it); `keepDock` is on from the moment the sail sets you on the pier (`!(sailBusy && sailDir < 0)`),
  up its 9 s curve under the black lifting (keepSail probe: under way at 3 s after the press).
- "no it needs to cut out as soon as you load into the tavern but if you havent yet it will fade out": `fadeOut` 0.35 on going in;
  `fadeEnd: 8` — a cosine scheduled on the envelope over the file's last 8 s at the start (`loopSongPlay`, `once` songs), cancelled
  by `loopSongStop` if you go first. Measured: full to 48 s, 0.92 at 50, 0.41 at 53, 0 at 56–57 (`keepSail&end=1`). (A (1 − x)²
  let-go over 7 s was most of the way down in two seconds; a cosine holds and then lets go.)
- "for all music if the game is paused pause the music also" (over his 2026-11-22 "keep the music playing"): `openMenu` holds the
  sound's clock everywhere now (`cutPause(true)` + `menuHoldOn`), so every song — and every sound — stops where it is and goes on
  from there; the lighthouse track (an `<audio>` element through a MediaElementSource, which would run on silently under a
  suspended context) is paused and played again with it (`lhMenuPaused`). `keepSail`: the context's clock moved 0.00 s in 2 s
  with the menu up, running again when it shut, the song still there.

## 2026-11-30 — the tavern island hoist's squeak (`keepRopeSqueak`, `assets/keep-rope.m4a`)

The owner's "rope-squeak-sound.mp3" (19.2 s, 48 kHz stereo, RMS −31 dB, peak −0.7): two takes of ~9 s with a silence at 9.5 s
(0.4–9.2, 9.8–18.9). A ride is `LIFT.dur` 7.6 s, so each ride plays one take from its start (`KEEP_ROPE_TAKES`, in turn), up in
0.1 s, held, down over the last 0.8 s to the car's arrival; placed at the head block over the car with `sfxAt` (ref 4 m, far
70 m), level 1.5 through `sfxOut()` (the effects slider, hushed in a restore). Mono AAC 96 kbps (`afconvert -c 1`), 236 KB;
decoded while you are on the island (`updateLoopSongs`' `inKeep` line) — if it is not decoded yet the ride is silent, not late.
- (later the same night) "turn the music up a little at the tavern island": `keepDock` level 0.13 → 0.19 (max 0.42), about +3 dB.
## 2026-11-29 — "the music didnt load work for the cellar or the final boss it has to always work"
- Reproduced with two new musictest scenarios (checkpoint loads; the old ones only triggered live): `scourgerLoad` (his landing's
  autosave loaded AS A DEATH, the death card clicked, walked up to him) and `cellarLoad` (the cellar's own checkpoint loaded, walked
  down to the bench). A death's load WAITS ON THE DEATH CARD's click (`deathWait`): a scenario that does not click it sees the black
  never lift and every trigger frozen.
- THE CELLAR's look (`celPupMusic`) cast its line from your eye to ONE point on each puppet against EVERY mesh in the room: a plank,
  the kitchen door's fittings, a bench was in that line for all of them from where you stand down there. Now only pieces 1.2 m or
  more across block (walls), and a puppet is seen by its head, chest or hips. Both scenarios PASS; the boss's passed once the card
  was clicked (his song with the fight in every path tried: live, Enter-skipped, death reload).
- The owner then: it failed in a "Fresh fight". New scenario `scourgerFull`: into the ring, his whole descent watched (no Enter) —
  PASS (he lands at 15.9 s, the fight's mode, the song up). The test's frames run on the REAL clock: a loop of frames with short
  sleeps ran ~5 s of game for 40 "seconds" of frames and he never landed — wait on `performance.now()`. Not reproduced in any path
  (fresh, skipped, death reload); asked the owner whether his game had been reloaded since the song went in.

- **The crawl louder (2026-12-11, "make crab crawling sounds louder")**: `CRAWL_GAIN` 0.075 → 0.2 (+8.5 dB, still under the pack's clatter at 0.5) and `CRAWL_FAR` 26 → 32 m.

**THE STRONG KNIGHT'S OWN VOICE (2026-12-12).** Seven bounces → 47 files, 1.1 MB, by `tools/stk_voice_pack.py` (the farmers'
packer's levelling and AAC, but each bounce its own shortest silence: 0.22 s for the attacks — one 4.2 s take was two grunts 0.24 s
apart — 0.25 the hurts, 0.35 the phrases, so a breath inside a line keeps it whole). The cutscene bounce is cut by hand into seven
named beats (`stk-cut-open/reveal/throw/laugh/kick/walk/stomp`), its 0.16 s blip at 15.2 s kept with the laugh. Banks `stkAttack`
(12), `stkHurt` (15), `stkPhrase` (8), `stkOff` (3), `stkDie`, `stkKill`, `stkCut*`. A `farmVox` role can now be closed by
`R.when(V)` (his phrases once a plate is off).

## 2026-12-11 — the music test went deaf with a Chrome update
After the machine's Chrome updated (159.0.8154.58 on disk, the owner's own window showing "Finish update"), `tools/musictest.sh`
failed EVERY scenario with peak 0 — `restart` too, and the last pushed commit too (run from a `git archive HEAD` copy): the songs
"start" (`L.cur` set) but the context's clock never moves (`keepDockPosS` 0 s). Not the game. Check the pushed version the same way
before believing a music failure. **The cause, and the fix:** `tools/silentframe.js` caught every connect to the destination into an
analyser that went nowhere — and Chrome 159 does not run a context's clock until something actually reaches its destination (a bare
page's context ran and was heard, headless, same flags). Each analyser now goes on through one gain of 0 to the real destination
(`ctx.__sfMute`): the clock runs, nothing is heard. restart, keepDock, keepSail pass again (the crossing's drums at 23.86 s).
