# Beach Walk

A first-person horror walking sim: an eerie shoreline at night that runs
until you reach the lighthouse at the end.

## Run it

ES modules need HTTP (opening `index.html` as `file://` won't work).

```bash
python3 serve.py 4173
```

Then open <http://localhost:4173> and click to begin. Any static server works
(`npx serve`, VS Code Live Server, …) — `serve.py` is just dependency-free.

On an older computer, tick **Low graphics mode** in the menu (it is never on by itself); the choice is remembered on
that machine. Open
<http://localhost:4173/?fps> to see the frame rate, the render scale and the GPU in the top-left corner.

## Controls

| Input | Action |
|-------|--------|
| `W` `A` `S` `D` | Walk |
| `Shift` | Run (≈5 s of stamina) |
| `9` | Toggle the walk-speed setting between 14x and 1.4x — it drives the slider in the menu, and never persists |
| `Space` | Jump &mdash; a directional step while a fight is live |
| Mouse | Look (pointer lock; drag-to-look fallback if it's blocked) |
| Click / `E` / `F` | Grab a physics object · take an item · dig (with the shovel) |
| Click (while carrying) | Throw the held object — it's a toggle, no hold |
| Hold right-click | Guard with the shovel, held across you. Raise it INTO a blow to parry and stun — then hit it, because a blow on a parried enemy counts double. No swing comes out of a guard |
| `C` (or `Ctrl`) | Crouch (toggle) — crawl under the pier. `C` is the one to use: on Windows, W pressed before Ctrl is let go is Ctrl+W, which closes the tab (the game asks "Leave site?" first) |
| Left-click (with the .44) | Fire — one round per press, six to a cylinder |
| Hold right-click (with the .44) | Aim down the sights: the lens narrows, the sway falls away and the spread closes to almost nothing |
| `R` | Reload the .44 off a speedloader (a dry trigger does it for you if you have one) |
| Left-click (with the shotgun) | Fire — the right barrel, then the left; nine pellets each |
| Hold right-click (with the shotgun) | Shoulder it: look straight down the rib with the bead on the crosshair; a tighter (never tight) pattern |
| `R` (with the shotgun) | Break it open, flick the spent hulls out and load two |
| `G` | Drop the held object gently |
| `1`–`6` / click a slot | Hold an inventory item — everything can be carried |
| Scroll wheel | Step through the hotbar, equipping as you go |
| `Tab` | The pack. Click an item to select it, then **Inspect** or **Hold** in the pane (double-click inspects). Drag to reorder, drop one item on another to combine. `Tab` or `Esc` leaves |
| Hold left-click | Wind up a heavy swing; release to land it |
| Left-click / hold left-click (with the Spare Peg) | A click is one thrust; held, it runs the string — thrust, thrust, slash. Lighter than the shovel and quicker: three thrusts kill a crab, a charged lunge or the slash kills one outright. A thrust landed at the far end of its reach (the last metre) hits a little harder |
| `Shift` + hold left-click (with the Spare Peg) | Coil for the charged lunge; release to drive in, carrying you up to two metres |
| Hold right-click (examine view) | Turn the item over |
| Left-click / scroll (examine view) | Put it away / zoom in |
| `Q` | Holster the equipped tool · close the examine view |
| `Esc` | Pause / settings menu (and close the note / examine view) |

## World layout

You walk **down the beach along -Z toward the low moon**. The **ocean is to
your left** (-X); the **dry beach (+X)** ends in an eroded **sand cliff** you
can't climb — and beyond it the faint lights and rooftops of a **city just
out of reach**. Far down the shore a **lighthouse** turns; reaching it ends
the game.

The sand, ocean, wrack line, cliff and city are large tiling fields that
recentre on the player each frame (snapped to their period), so the walk is
endless; the lighthouse is a fixed landmark at `LH_Z` (≈ 1.2 km away).

## What's in it

- **Title & opening** — the title card is just **BEACHWALK** + the controls.
  Clicking begin cuts *straight* to black (no glimpse of the world), the
  opening line fades in and out, then the world fades up. `INTRO_LINE` /
  the timings in `beginGame()`. **Start Game opens as soon as the opening
  stretch of beach is loaded** (~13 s); the rest of the game loads under the
  intro — quiet for a second before each moment the intro is timed to — and
  the intro's last black holds until it is all in, so the walk opens with
  nothing left to build.
- **The call (the opening cutscene)** — START GAME stands over a dark bedroom in a
  storm; pressed, the room dips and comes back looking down at the desk while the
  owner's recording plays (`assets/intro/call.m4a`, 70 s): the voicemail on the phone,
  the call picked up and held at his ear, the syringe squirted, the sketchbook flipped
  to BEACH WALK — his own hands, cut out of his clips (`tools/intro_cut_pack.py`,
  `assets/intro/left.webp` / `right.webp`), painted onto the table through the desk's
  view so the camera glides down from the title without a cut and glances at the
  window and the bed; the syringe is the game's own model, the phone a ringing iPhone,
  the page flips are the clip's own sounds; then a push in on the page, black, and
  the intro below (its waves now one seamless MSE timeline). Enter skips it. `IC` in main.js.
- **Opening music** — `assets/backrooms.m4a` swells in over ~7 s once the
  world appears, holds, then fades back out (~30 s total). Routed through a
  Web Audio gain chain so the volume slider still works. `MUSIC_*` consts.
- **PS1 / low-poly-horror presentation** — the scene renders at
  `RETRO_SCALE` (62 %) of the window and is blown back up with
  `image-rendering: pixelated`, so you get chunky pixels and crawling
  edges. Textures are 256², nearest-filtered with no anisotropy and
  quantised to a coarse palette; everything is flat-shaded.
- **Settings menu** (`Esc`) — FOV (60–120), mouse sensitivity, brightness,
  volume, invert-Y. Persisted to `localStorage`.
- **Run + stamina** — hold `Shift` to sprint; `RUN_SECONDS` (≈5 s) of stamina
  drains, then you're winded until it recovers. A thin bar shows near the
  crosshair. `RUN_SPEED` is only ~40 % above the walk.
- **Jump** — `Space`, a short hop with real vertical physics. In a fight the
  same key is a directional step instead; see **The step** below.
- **Physics objects** — driftwood, a pail, a glass float, a stone, a can.
  Click to grab & carry (HL2 / Amnesia style), click again to throw, `G` to
  drop. A tiny custom rigid-body sim (gravity, ground bounce/friction, walls).
  Every piece of driftwood on the beach also takes a swing — a wood knock, pale
  chips, and it is knocked along the blow (a short log jumps, a big root
  shifts) — and a thrown or batted piece hurts whatever it reaches, the crabs
  included.
- **Inventory + equipping** — a vertical hotbar on the **left** that appears
  once you pick something up. Items either **use** (the bottle → reads the
  note, `NOTE_TEXT`; the crab → examine view; the syringe → examine, or draw
  blood if you also carry the crab) or **equip** (the shovel).
- **The horseshoe crab** — a scanned *Limulus* stranded in the wrack line
  (Tavernier Amaury's, `assets/limule.glb`), fitted to the box the built one
  occupied so everything downstream of it still holds. (The built model is
  still in `models/horseshoe-crab.js` — a broad rounded head shield with the
  cardiac + ophthalmic ridges and raised margin sculpted in, a wavy hinge,
  movable spines, a triangular telson and a complete underside — and
  `models/viewer.html` still shows it; nothing in the game builds one.)
  Take it, then **use** it to open
  the **examine view**: the object floats in the dark, **drag to turn it over**
  and look underneath, scroll to zoom, `Esc`/`Q` to put it away. The view is
  its own scene rendered over everything (`openInspect()` / `inspectScene`).
- **The bleeding syringe** — a glass hypodermic further down the beach
  (`models/syringe.js`): barrel with graduations, a slim plunger, luer hub,
  needle, orange cap, blue haemolymph column. Carry it **and** the crab, then
  **use** either one: the needle goes into the hinge, the plunger draws back
  and the barrel fills (`startExtraction()`). The **crab is spent and leaves
  your pack**; the blood is never an item either — it runs straight into the
  **tally in the top-left corner** (the jar model from `models/blood-jar.js`,
  turning on the spot beside a mL count).
- **The children's sand shovel** — the first item down the beach, stuck in a
  **sand castle**: bucket-molded stacked towers with crenellations, a curtain
  wall with a collapsed section and rubble, drip-castle blobs, shells pressed
  into the walls, a scratched moat and the spoil pile from digging it. Take
  the shovel and it auto-equips: a first-person **bare hand and forearm**,
  fist closed around the shaft (aspect-aware so it stays framed at any window
  shape), and **click digs wherever the crosshair is pointing** — a layered
  synth *shff → crunch → grain-spray* sound, a mark shaped by the swing (a
  scooped hollow with its lip heaved up and a fan of thrown clods for a spade,
  a long narrow slot sprayed both ways for a blade — lit by the moon on the
  beach's own sand, with a faceted crescent of spoil at its front rim), and a
  burst of thrown sand. A crab cut down comes apart as itself: its legs, its
  claws and its cracked shell, in its own colours.
- **The Military Shovel is in a case** — an olive equipment case on the desk
  in the bunker, stencilled E-TOOL, that reads LOCKED until the Blue Blood
  Dealer is dead and opens on `E` after. The shovel lies in its foam. It is
  the prize for the first boss: there is no other way to it.
- **The heavy swing** — hold the **right button** and the shovel hauls back
  and keeps straining; let go and it drops from exactly where your hands were,
  with no re-wind and nothing to snap through. Release to blade moving is one
  frame, and the drop is about 130 ms of accelerating arc against the 370 ms
  a left click takes from rest. A heavy also reaches **6.6 m to a click's
  4.2 m**, so there are angles you can only land wound up, and it throws more
  sand, shakes the camera harder and kills the crab from further out. The
  shaft creaks when the charge tops out, and the blade leaves a **trail** —
  a thin streak off the cutting edge that brightens with how hard you swung.
- **Glass floats break** — three of them along the walk, and a hard throw
  shatters one into shards that bounce and settle. A drop from your hand does
  not; breaking one is always something you chose.
- **The Very Old Fisherman** — sitting on a blue fish tub in the dock house,
  beside the table. The only other person on the walk, and he is not pleased
  to see you — and you cannot hail him through a shut door. His cut-out is
  `assets/fisherman.png`, made from the photograph with `tools/cutout.swift`.
- **The dock house** — sixty metres past the wreck, a pier on piles standing
  out from the cliff foot into the surf, built board by board
  (`models/pier.js`): silvered deck planks, piles dark and weeded below the
  tide line, cross bracing, a kerb and a rope along the jetty, an iron ladder
  down the sea end, and a fisherman's shed of weathered boards in faded ox-red
  under a rusted corrugated roof, with a porch, a loft and its ladder, a
  table and a shelf inside, floats and buoys on its wall. A lantern burns on
  the post at the sea end, another under the porch, a third inside; each
  throws its light only where nothing stands in the way, and the low moon
  casts the pier's long shadows across the sand. The fisherman's **rowboat**
  is tied up along the jetty with her own lantern lit at the bow, its road
  of light on the water beside her; landing steps go down to her, and a box
  stowed in her is the step back up. The beach has drifted up against the
  land end, and a short flight of timber steps takes you the last of the way
  onto the boards. Its sea end and the jetty's sides hold you at the kerb;
  over the beach the sides are open, so step off onto the sand and carry on.
  Boards knock underfoot. The shed door opens with `E`.
- **The shells** are scans now. Take one and it goes straight into your hand;
  click to hold it to your ear, and the hand rises to the side of your head
  while you listen. Under the roar there is something that isn't the sea. Put
  the shell down and it goes silent at once.
- **Throw anything at anything.** A thrown prop splashes going into the sea,
  lands on the pier's boards instead of dropping through them, bounces off
  rock and timber with a sound that matches what it hit, and will kill the
  crab outright.
- **Crouch (`C`) to get under the pier.** Nothing solid can be walked
  through: the piles, the light post and the boat are all real, and you can
  stand on the boat and step off it.
- **Walk speed always starts at 1.4×.** The slider in the menu is for the
  session you are in; it is not remembered.
- **The crate below Bradly** — washed up at the cliff foot, and the first lock
  in the game. A left click thuds off the boards. Only a wound-up heavy (about
  two-thirds of a full charge) puts the blade through the lid.
- **The Octopus Ring** — in the crate: a scanned ring, an octopus with its
  arms curled round to make the band, in old worn gold: tarnish settled in
  every hollow of the scan, the ridges rubbed bright, scratched all over. Take it, examine it, and press `E` to put it on — it leaves
  the pack for a new **Rings** section, two slots under the hotbar that appear
  the first time a ring is in your hands. Click a worn ring to take it off.
  Worn, it makes your stamina come back 15% faster.
- **A key that opens something says so**: `<KEY> USED` in white in the
  middle of the screen, and the lock is heard — the key going in over the
  pins, the pins setting, the cam turning and the bolt going back.
- **The snorkeler's key throw is a cutscene**: the camera turns onto him as
  he comes up with it and follows the key through the air to where it lands.
- **Blood jars are a number, not an item.** The corner counts them; they do
  not take a slot in the pack.
- **The wheel walks the hotbar** one slot at a time, however hard you flick
  it, and the selection glides rather than flashing.
- **The Forgotten Wedding Ring** — at the back of the little bore over the
  tavern's gallery, lying between the two jars of blue blood. Worn, it makes
  you quicker by 4 % for every jar of blood you are carrying, up to eight jars —
  nothing at all if you are carrying none. The description says so, and says
  when you are at the most it can give.
- **The trader buys any ring for three jars.**
- **The Bloody Blade bleeds.** Its description reads "Adds Bleed Damage And
  Amplifies Gore 30%" — now "Adds Bleed Build Up And Amplifies Gore 30%".
  Every blow of it that lands builds a hidden bleed; when it is full the body
  explodes in a Bloodborne-style cloud — over a thousand fine crimson specks
  blown up and out of him and a dark red mist that billows and hangs — and it
  takes 12 % of
  the enemy's health at once (never under two). It does not stun or flinch.
  Leave him alone for about two seconds and the bleed drains away.
  Bigger things take longer to fill, and it takes a third longer each time it
  bursts on the same enemy; the marauder, the demons in the belly and the two
  parasites resist it more. Tuning: `BLEED_PCT`, `BLEED_WAIT`, `BLEED_DRAIN`,
  `bleedMax`, and `bleedRes` on a kind.
- **The belly looks like the rest of the game**: darker, foggier, the flesh
  graded down from neon red, the floor and the fluid matte instead of chrome,
  the wounds a dim night instead of blue stickers, the demons dark with their
  runes burning.
- **The belly's creatures move properly.** The parasites' hand-posed claws are
  gone: the big one swings the orc's great-sword cuts and chop two-fisted, the
  quick one rakes with the zombie pack's claws, and the big one's idle
  breathes. Nothing turns on the spot faster than its feet could step round,
  nothing moves faster than the stride it is playing can carry it, lunges are
  shorter, and every move blends into the next. A little harder: more
  aggression, the parasites come back in sooner.
- **The shift heavy always has its swing sound**, landed or not.
- **The bleed burst is jets**: five to seven streams pumping out of the body
  on a heartbeat, every drop drawn stretched along its flight so a stream
  reads as a stream, with far fewer and darker fine specks behind them.
- **A swing that meets nothing is a swing through the air.** A missed stab or
  shift-heavy plays its swing sound and nothing else — no impact, no sand, no
  jolt — and a stab no longer "hits" the beach beyond the length of your arm.
- **In a fight the mouse wheel only walks your weapons**, and a click with a
  fang, a CD or the photo in hand no longer opens the examine screen, so a
  brushed wheel cannot take the guard out of your hands or drop the mouse.
  Pressing right while the left button is still down raises the guard now.
- **Every mutant is a little harder**: a point more health, a little more
  aggression and pace. The marauder has 80 health, the parasites 43 and 39,
  and each demon one more than before.
- **The Dealer's pump.** Bolted to the reel-to-reel machine at the end of his
  console bank: two horseshoe crabs strapped to a steel shelf, a syringe in
  each one's hinge, and a line from each down into a jar of blue blood filling
  on the tray under it. Both jars can be taken. Nothing on it is solid.
- **The tall one is not gone.** Climb into the pavilion's round room and he is
  standing at the water's edge below the glass, staring up at you. Come back
  down the stair and he is gone for good.
- **A glowstick in the cache before the cave.** The last mound short of the
  rock mountain's mouth has one in it, already lit; a second glowstick stacks.
- **A fang or a key landing on sand is heard** — the recorded sand footsteps,
  played from where it lands.
- **The first crab teaches the fight.** When it wakes the controls come up in
  the middle of the screen, and the parry line lights the moment its claw is
  coming down; they go once the fight is over.
- **A click skips the blood draw.** The needle scene can be clicked through
  straight to the jar.
- **Things with no use are examined with a click** — the CD, a mutant fang,
  the photo of Grammy Orc.
- **The pack has a Drop button** under Hold / Use. A stack goes down one at a
  time.
- **Anything thrown at the fisherman's dock hits it** — the pier, the piles
  and the shed — and knocks off the wood.
- **Footsteps in the tavern follow the floor**: stone flags, timber, rugs.
- **A pile of bones in the catacombs breaks** under the blade as well as
  under your boots — and the clatter is the loudest thing down there: it
  carries twenty-six metres, and he comes to it.
- **The crab telegraphs** — it no longer nips the instant it reaches you. It
  rears with its claws thrown wide and its pincers gaping for 18 frames while
  a rasp climbs under it, strikes for 6, and is then wide open for 20. The
  reach is re-checked on the frame the claw closes, so backing off during the
  wind-up actually works, and the recovery is your opening to swing back.
- **The kill lands in two beats** — the blade connects, time stops for five
  frames with the crab still there, folded up under the shovel and thrown
  back, and *then* it comes apart.
- **The three mutants** — hunched, flayed things standing on the dry sand a
  hundred and thirty metres past the pavilion. Cross the line and they are a
  **cutscene**: they roar where they stand and then all three come at you flat
  out, the lens punching from wide to tight in half a second and holding there
  while they grow to fill the frame — and it is dropped mid-stride, so the
  frame you get your hands back on is the frame they are ten metres out and
  still running.
  They are three different animals, and they do not move alike: each has its
  own run, idle, roar and death out of the pack, and the two that share a run
  cycle play it at half again the rate and thirty degrees more bent over.
  **The pale one** is the fight you learn the language on: five hit points,
  all four swings. **The flayed red one** is half a metre taller, seven hit
  points, and **hits for two** — you have three — with no quick swipe;
  everything it does is committed and everything it does leaves it open for a
  long time. **The dark one** is small, fast, four hit points, mostly the
  swipe, and the only one that chains three swings together; it is the one
  that gets behind you while you are reading one of the others. Each has its
  own voice, a pitch and a weight, so you can tell from across the sand which
  of them is winding up, and its own build — the red one's skull flaps are
  thrown a third wider and its arms are thick, the dark one has a small tight
  head on forearms and shins a third too long.
- **You cannot walk away from them.** They close through their own wind-ups,
  they break off circling the moment you open the range, anything left more
  than eight metres behind rejoins at a sprint, and a gap you open by running
  is crossed by a dash at eight metres a second that ends in a swing. And
  whichever of them is at the back throws sand: it leads the throw and misses
  if you move, and what it takes is your WIND, not your health — so backing
  off to breathe is the one thing it stops.
- **A parry is worth landing.** A blow on one you have just parried counts
  double, which takes half of the big one off in a swing. They feint, too:
  the startup goes up, gets most of the way through, and nothing comes — so
  the tell has to be read off the arm and not off a count.
  **Only one of them swings at a time**, and the turn goes to whichever has
  gone longest without one. Three tells at once is not three times the fight,
  it is no fight at all — there is nothing to read. So what you are answering
  is always one creature, and the pressure is where the other two have got to.
  A light swing takes one hit point and a charged one takes two. Their swings
  are the crab's grammar played
  bigger — and it has FOUR of them: the overhand you learn on, a quick swipe
  for standing in reach with the guard down, a held one that hangs at the top
  for a second so a guard raised on the first count is a block and not a
  parry, and a lunge that covers ground through the strike. A swipe chains
  into the overhand more often than not. Between swings it circles you or
  steps back before the lunge, on a drawn rhythm rather than a fixed one, and
  a plain click into the last part of a committed startup takes its point of
  health without stopping the blow. Every swing still has a startup you can
  see and one frame it lands on: guard it, or raise the guard INTO it to
  parry, which leaves it doubled over and helpless for two seconds. It does
  not come apart when it dies; it goes down and stays down.
- **The thing in front of the lighthouse** — a two-and-a-half-metre creature
  sitting on the lane with its back to you and its face in its hands, at the
  end of the walk. Nothing happens until you LOOK AT IT: put it near the
  middle of the screen inside thirty metres and it is up and screaming, and
  from then on it does not stop and cannot be outrun. It fights in the
  language the Dealer taught — a startup you can read, a frame the blow
  lands on, a guard that stops it, a parry that opens it, poise that takes a
  flurry to break. Four swings, every one of them telegraphed for at least
  a third of a second of visible approach against a fifth-of-a-second parry
  window, and every one aimed at your chest so it can be timed; the claw
  arrives inside 0.15 m of you at any range from 1.6 m to 3.4.
  - **The pounce** is the one you are afraid of: he stops dead, rears with
    both arms over his head for a second and a bit, and then leaves the
    ground and crosses two and a half metres to land on you for half your
    health. It is what the closing sprint finishes with and the first thing
    he throws after the scream, and it costs most of your guard to hold off.
  - **Half his health and he screams again**, and the second fight is not
    the first one: he stops breathing between swings, chains four deep,
    feints one startup in three and pounces twice as often. His tells do not
    change — those are what keep him fair.
  - Thirty-four health, and blocking is not free: hold the guard through a
    minute of him and eight gets through in the first phase and twenty in
    the second.
- **The wreck's wheel** — the captain's key hangs by its bow from the davit
  hook out over the open hatch, out of reach, with a little shine on it so
  you can pick it out from the deck and through the wheelhouse glass. One
  star out over the water blinks. Take the wheel, drag her toward it and
  hold her there, and the key lets go and drops into the basket in the hold
  under the hook. Take it from there; it opens the sea chest in her
  quarters, with the spare peg in it. The chest
  gives off a little warm light of its own, so you can see it through the
  gaps in the barricade before you can get to it. You come in
  by the breach on her near side and go out through a second tear low in her
  far side, past the foot of the companion ladder — too low to walk through:
  crouch (`C`) to get out. Sand has blown in through it and the moon
  shines in on the sand, so from across the hold the way out is a pale patch
  at the foot of the far wall. Her whole deck
  walks: a clear lane down each waist between the wheelhouse and the
  bulwark, round her bow and out onto the afterdeck, with her gear stowed
  forward of the stair and aft of the house. Press E again at the wheel (or
  Esc, or click) to step away. Painted boards over the quarters door and the
  foot of the ladder say QUARTERS and DECK. The key out of the crate by the
  fisherman is a Rusted Key now, and opens nothing yet. She is built like a
  boat: stanchions behind her bulwark, wales along her sides, ribs up the
  inside of the hold and beams under her deck, the bulwark broken out a plank
  at a time, and every surface rotted, mould-spotted, wormed and rust-streaked.
  Now and then one of her timbers creaks, and rarely her hull groans; the
  wind comes in through her holes with sand on it — you hear it hiss, and
  see the grains blow in across the sole — and below decks you hear yourself
  in a wooden box. Her sides have their thickness, a plank broken out here
  and there; WHEELHOUSE is painted over its door, and her signs are old and
  faded. The captain's key hangs on a forged cargo hook. Nothing on screen
  tells you how to solve her. When she comes out of the
  mist at 72 m her theme starts, faintly, and plays for about thirty seconds
  as you walk up to her and in through the breach (on the music slider; not
  again for four minutes).
- **The walk up to the wreck** — from 130 m out the air goes cold and silver
  and thickens, and she is a dark mass in it; at 72 m it clears and she stands
  black against the moon right behind her bow, she groans, and a low swell
  comes up under it. The lens draws in for a few seconds on the reveal and
  gives you your own field of view back. The sky is left as it is. It plays
  again if you walk well away and come back.
- **The gulls over the wreck** — three wheel high over her. Step up onto her
  weather deck and they come for you, one at a time: a gull stalls, wings
  high, and shrieks, then stoops straight at your face — its shadow on the
  deck darkens and closes as it comes, so you can read a dive from straight
  overhead. Step out of its line,
  block it (it glances off), or parry it and it is knocked tumbling out of the
  sky onto the deck or the sand, stunned and in reach — a blow it survives
  brings it down too. Crab-sized: two health, a charged swing or a riposte
  kills, one point a strike. The beach's own distant flock keeps away from
  her, so the three are the only birds there. They fly round her, never
  through her, and nothing else either: circling, they look ahead and climb
  over her house, mast and gear, and one that flies into a wall, the mast,
  the rail, a boulder or the cliff anyway is knocked back off it and drops,
  stunned and in reach, like a parried one. Brought down, a gull is a RAGDOLL — a body, two-jointed wings
  and a head on sticks, each point finding its own floor (her deck, the hold
  through the hatch, the wheelhouse roof, the sand) and stopped by her rail,
  her house and her stowed gear, so nothing of it goes through anything: a
  stunned one drops thrashing and lies beating a wing on the boards until it
  gets up again, a dead one falls limp where it was thrown and stays there.
  You hear them before you see them — the owner's own gull calls, quiet and
  far as you walk up, more often once they have you — and a stoop starts
  with a real gull's cry. They will not follow you below or off up the
  beach. A dead one stays dead across a checkpoint.
- **Footprints** — pre-stamped trail behind spawn, new prints as you go
  (toe pointing the right way), footstep sound; oldest recycle.
- **The sand cliff** — a lofted eroded escarpment, scalloped lip, vertical
  runnels, talus at its foot; periodic erosion so it tiles seamlessly.
- **The wrack line** — kelp clumps and ribbons, scallop and spiral shells,
  water-worn pebbles, planks and gnarled branches, bleached plastic scraps —
  all confined to the high-tide band and tiled down the beach.
- **The city** — pushed far back and heavily fogged so you can only just make
  out rooflines and a scattering of lit windows, under a faint sodium
  light-pollution wash that lifts over the cliff ridge.
- **The castle's men** fight with swords and axes out of a weapon pack, held
  in the fist with the edge or the bit leading each stroke. Now and then a
  knight carries a shield slung on his back: hit him from behind and it is
  knocked off and clatters away, and that blow does not hurt him.
- **The castles are one road, and the lighthouse is its end** — in at the
  first castle's gate (the farmers' fight), out of its back door and through
  a battlemented curtain wall across the bluff into Castle XIII's north court
  (XIII's own brick on the first castle's rubble, a gate tower half way along),
  through XIII to its throne room, and from the throne room's lattice doors
  either side of the dais ("Use Lift") up XIII's west tower and out over the
  drawbridge onto the lighthouse island. Going back is the same road the
  other way: the lift from the island's postern comes down into the throne
  room at the marauder's right-hand door, the throne room's near door goes
  into XIII's court, XIII's north door back through the passage into the
  first castle, and its gate onto the beach. From the island you can see the
  whole road: the drawbridge to XIII's tower, and the passage between the
  castles, lamps at either end. No door goes anywhere else, and nothing on the
  beach leads round them. The fisherman's chart draws it: the four numbered,
  the road between them in red, "one road in, the same road out".
- **The lighthouse** — an island of rock at the foot of the bluff Castle XIII
  stands on, twenty metres out of the sea: a wooded terrace, a stair down its
  sea face to a jetty, a climbing path, and on the top deck the keeper's red
  house and a striped tower (Jake.Hatt's "Lighthouse Diorama", fitted to the
  beach rather than shown as a diorama — its water is our sea, calmed in the
  lee of the rock so the jetty stays dry). You reach it over a drawbridge let
  down on two chains from a postern high in XIII's west tower: out of the
  throne room you come out of that door onto the boards, the terrace and its
  trees ahead of you, the tower over your left shoulder; and the beam comes
  round and stops on you. The drawbridge's island end sits on a brick
  buttress built out of the cliff face, its struts landing on it, its tower end
  on a stone corbel, hung on two iron chains. Its walk is made for a hill: you never drop through
  a crack in the boards or off an edge (a stride may take you down a little
  over a metre at most), the slopes are blended so the eye glides rather than
  stepping, the cliff stair down to the jetty follows its own treads (you
  slide along it, never into its steps or stuck at its head), and the trees
  are solid — trunk, fallen trunk and low bough — and you slide round them
  rather than snag. Open the door in
  the tower's foot and the lighthouse track begins: inside, a brick shaft with
  a red iron stair wound round a steel pole, three lamps up it, a ladder at
  the top — and out onto a railed gallery round the light, the island and
  both castles below you. Put your hand on the light to end the walk.
  It is the one place the night opens. Stepping onto the drawbridge the cloud
  and the fog clear over a few seconds and the light goes silver: an aurora
  hangs in green and violet curtains over the sea, held in the water under
  it; the Milky Way crosses the top of the sky with its dust lanes; the fine
  stars come out, and now and then one falls. Fireflies drift in the
  island's trees, the sea round the rock sparks blue-green where it moves,
  and out over the water paper lanterns are going up. From the gallery the
  air is clearest, the lanterns are everywhere, and the wind comes round the
  lantern. The crate on the stair-head landing is gone, and the lamp posts
  stand on the ground.
- **Detailed low-poly ground** — procedural sand (mottling, ripples, grit,
  pebbles, shell flecks) with a self-illuminating emissive map.
- **Livelier ocean** — layered swell/chop/ripples, animated micro-normals,
  scrolling whitecaps, and a breaking swash band that fizzes and slides in
  and out with a tide + wave-set shoreline (`shoreLine()` in GLSL).
- **Live water** — the surface round you is simulated on the GPU (`WSIM`, a
  wave-equation field that follows the camera): wading pushes a bow wave and
  leaves a V-shaped wake and rings, anything that lands in the sea rings out,
  the piles, stones, the wreck and the rowboat are walls the rings bounce off
  and bend round, the swash carries the foam, and the whale's swim and breach
  drive it at a coarser scale. The moored rowboat lifts and settles with the
  wash.
- **Night mood** — haloed moon + reflection, stars, fog, synthesised
  wind/surf that swells in sets.
- **Pickup shine** — takeable things (the crab, the shovel) carry a soft
  additive glint and a gentle lift in their own emissive, so they separate
  from very dark sand without turning into waypoint markers.
  `addItemShine()`.
- **The rock formation** — six real scanned granite boulders
  (`assets/rocks.glb`) in one heap on the sand below Bradly, and only there: a
  dominant mass with smaller ones leaning into it, two riding up on the pile,
  a skirt of half-buried chunks, and sand banked against the lot so they sit
  *in* the beach rather than on it. Solid — you're pushed out of them and can
  climb them. The scans were baked in daylight, so `reexpose()` gamma-lifts
  the albedo for the moonlight.
- **The body bag** — a corpse roped at the head and the feet
  (`assets/corpse.glb`), on the high-water line thirty metres short of the
  wreck, tipped on its side and settled into the sand, clear of the tide at
  every state of it. You read it as a black bar long before you can tell what
  it is. Solid; looking at it says one line and offers you nothing to do.
  `CORPSE_X` / `CORPSE_Z`.
- **The drainage tunnel home** — the storm drain in the dune and the room at
  the end of it, kept the way he lives in it. It wears the sewer's own
  surfaces (the PSX kit's brick, concrete, paving and rusted iron, the same
  as the sewer under it): its mouth is a brick headwall in the bank, a ring
  of bricks on end round the bore under a concrete keystone, piers on a
  plinth, a band and a coping, stepped wings into the sand, rust run from its
  weep pipes and water stains down from the top; the pipe is lined in the
  big tunnel's brick with concrete ribs, a duckboard walkway he has laid over
  the last of the silt on the paving, a string of bulbs half of which still
  work. In the room, red brick on a knee-high band of bare
  concrete, a paved floor, damp
  coming down from the joists, standing water on the floor, a pallet bed
  with a mattress, pillow and thrown-back blanket, a slatted crate table with
  a hurricane lantern, candles, a plate and a mug and a chair pulled up to
  it, a gas ring and kettle in the corner, shelves of tins, jars, books and a
  radio, his coat on a peg by the door, a rug, a photograph and a
  drawing pinned over the bed. The furniture is solid, and you slide off it
  rather than snag on it. It is dark and wet, lit by a hurricane lantern hung
  from a joist, the lantern on his crate, his candles and a stub guttering on
  a tin lid at the head of the bed, and a bulb or two in the pipe — the
  flames breathe and lick, their light falls off into black corners, and in
  his room the fog is thicker and browner and a mist lies in drifting layers
  from the floor to the waist, lit only round the flames. Every thing in it
  stands in a soft shadow of its own and the foot of every wall goes dark into
  the corner. Big cockroaches sit out in the lanterns' pools on the floor, on
  his crate and by the bed, and dart off to the dark under the furniture with a
  dry tick of feet when you come within a couple of metres or put the torch on
  one, creeping back once you are well away and not looking; moths bat round
  both lanterns. Down here and in the sewer your breath shows now and then, a
  faint puff drifting off in front of you, quicker when you are winded, plainest
  in the lantern light or the torch's beam: black water with a moving ripple in the channel, brick with
  its mortar sunk, the dead tube light on its batten, conduit and a soil pipe strapped to the walls,
  the outlet's precast surround and angle-iron frame with a dark wet run down
  the brick below it, a tyre and rubbish washed up in the bore. The pipe has
  its own sound — the owner's sewer recording — and everything you do in
  there rings down the concrete. The air in it is the sewer's: the fog closes
  to a few metres and goes a murky green, vapour lies knee-deep off the water
  in drifting banks, each lamp that still burns has a halo and a soft beam of
  lit air falling from it, and dust hangs in the pipe, seen only where the
  light is.
- **Billy, on her wheelhouse wall** — the singing fish on the after bulkhead
  talks. Ask him about the key on the hook ("Cap would always keep his key
  hung up there so no one would go stealing. Only he knew how to get it
  down."), where they were heading ("Captain always said to follow the stars.
  I would always ask which ones?"), and "Which ones?" ("See for yourself.").
  Once you have asked all of it a new question appears, starred: "Do you need
  help?" — "I just miss my old crew." His plaque is held to the wall by four
  screws, one in each corner; looked at with nothing to turn them they say
  **I have nothing for this**. The **screwdriver** lies on the crate table in
  the drainage tunnel home, on the edge toward the room, a stride from the grate in its back wall (it was
  on the Very Old Fisherman's table until 2026-10-22). With it the screws back out and drop,
  and with all four out you can take Billy off the wall and carry him.
- **He glimmers.** Once she is revealed (the sting, the view widening) you
  can catch a little star twinkling on Billy through her wheelhouse door — it
  is what says there is something in there. It only shows where he can be
  seen (through the door and the glass), and only while he is still on her
  wall.
- **Her stores break.** Every barrel and crate aboard her, and the stacks of
  crab pots down her port side, come apart under the blade, a thrown thing, a
  body or a landing — a barrel into its staves and heads, a crate or a pot
  into its sides — and the way past them opens. A save remembers which.
- **The captain's first mate** — the Very Old Fisherman was her captain. Carry
  Billy into the dock house and **I found your fish** appears in his
  conversation: the plaque goes up on the shed's back wall over the table,
  and the old man says "I thought I lost you to the sea." and gives you the
  **Ring of Connection**.
- **The Ring of Connection** — worn like the other rings: every blow that
  lands is worth 4 % more than the one before it, up to +16 % (the first as
  it always was, then +4, +8, +12, +16), and the run resets the moment anything
  hits you.
- **The stuck gate** — the barred outlet in the back wall of the drainage
  tunnel home says **Look inside**. Press `E` and you lean the last half
  metre onto the bars while the FOV squeezes to 24°, which is the zoom and is
  also what crops the lit room out of frame. Eight metres of ribbed pipe run
  back into the hill. Nothing is down there — and then, a second and a half
  later, a pair of drawn eyes fades up out of the black — a drawing of
  Ethan's, knocked out to alpha — blinks at its own pace, drifts, creeps
  closer, and is gone again within a few seconds. Cave drone, far-off drips
  and the whisper track pushed down a delay so it reads as somebody muttering
  to himself round a bend. `E` again backs you out. The grate's frame is
  held by four screws in its corners (**I have nothing for this** without the
  screwdriver). Take them out and the grate comes off and leans against the
  wall, and the hole says **Crawl into the pipe**.
- **The sewer under the drain** — where the pipe behind the grate comes out
  now (the crawl, behind black, and you are at the foot of a ladder). A big
  red-brick sewer built from Elbolillo's PSX kit to the owner's sketch: a
  channel of black water between two walks, a little railed footbridge of boards on
  steel across it a few steps from the ladder and another over the branch's mouth (the far
  walk goes on past it to the dead end). The branch's grate is broken open over its far walk:
  past it a dim stretch (one lamp dead, one going) with a shut steel door in its wall, and a
  second grate at its end, through which more of the sewer — a junction, a tunnel off it —
  can be seen and not reached. Grated off past the ladder and
  down a branch, ending in a dead end with a generator on its ledge under a
  dim lamp you can see from the ladder. Across the channel, through a door's
  short passage and a grate door, a small storeroom is flooded to your feet
  and **live** — an electric box on its far wall, square across from the
  gate with its DANGER sign to you, hangs its wires down the wall and into
  the water — torn, their ends stripped and splayed, spitting sparks — it
  crackles blue, and standing in it takes a bar of health a second, the first
  the moment you step in (**Locked. The lock is humming.**). The chest is in
  the room's far left corner as you look in through the gate, glowing faintly,
  with a lamp hung in the middle of the room. A cable runs out of the box, over the vault and along the
  left wall to four knife-switch levers, each with an old hanging lamp over
  it and a red pilot blinking so you can find them in the dark. Over the far
  walk, the second bridge, the storeroom and down the branch hang dimmer lamps, and coming
  down only a few burn — the ladder's, the generator's, the bridge's and the failing one
  down the branch: each lever you pull wakes the next stretch across the channel, a lamp at
  a time with a crack and a stutter, and the generator puts every one of them out. Every lamp lays a soft pool of light on the floor under it that shows
  from anywhere down the tunnel, and the air round and under it glows — worked out
  along each pixel's view, so it has no shape of its own. The murk lies low on the
  water and the walks, thickening with distance, with no edge anywhere. Two jars of blood
  stand on the walk where it turns into the branch, a syringe dropped beside
  them (**Take the jar**). **Hold to pull the
  lever** (hold E: let go and its spring takes it back up, creaking; take
  it again and it goes on from there): they are rusted stiff, and it comes
  down in jerks over two and a half seconds held — a grab and a clunk, a creak and a strain, a second clunk,
  then the slam ringing off down the tunnel (the owner's lever recording,
  in the sewer's echo) — and lights its lamp; with all four down, **Turn off the generator** on
  its button: the hum winds down, every lamp in the place dies one by one back toward you,
  the water goes dead and the gate's lock lets go. Walk back by the
  cracked **Glowstick** lying lit on the generator's ledge (**Take the
  glowstick**), over the bridge, **Open the gate**, and the chest in the
  corner has **The Shock Ring** lying in it. **Climb the ladder** to go
  back. It is dark: a murk lies on the water, the lamps stand cones of lit
  air with dust hanging in them and now and then stutter, a sub drone sits
  under the hum, pipes groan, something heavy lands somewhere far off, and
  rats run, over the drip and wet air of the owner's sewer recording. Far
  walls fall away into the dark; what you see is near you or under a lamp.
  Saved on the way in; the levers, the generator, the gate and the chest
  are kept. In the storeroom and its passage you are safe from the thing in
  the water: it will come up and watch you, but it does not come for you there.
- **The thing in the water** — it is there before you start: head and
  shoulders out of the water past the north grate, watching you through
  the bars (stare at it, or walk up to the bars, and it sinks away). Pull
  the first lever and it heard it: it goes under there with a splash (or,
  if it was not watching, a heavy splash far down the water), and a second
  and a half later it is hunting you. It never moves while you are looking at
  the water it is in; when you are not, it swims, and all it leaves is its
  wake, a V of waves on the water spreading and running off on the flow. It comes up somewhere in the channel or the branch out of your
  sight, and only while you are NOT looking: a ring on the water and a
  slosh, the top of its head, two amber eyes glowing faintly just over the
  surface, then the rest of it, its arms coming up and out at you, the
  sloshing louder and closer together. Turn and catch it and it holds a
  breath — long enough to be sure you saw it — and goes under with a splash
  you cannot miss, and does not come up there again — and is back up
  somewhere else within a few seconds. Leave it ten seconds unseen and it comes out of the water at you, takes hold of
  you face to face and drags you over the edge and down into the water,
  where the light goes murky green and your air goes up past you — and then
  its mouth comes onto you, a crunch, and black. It can be killed: the failing
  lamp down the branch past the steel door drops onto the walk as you come to
  it, spitting sparks and little arcs on its cable — **Kick the lamp into the water**: it scrapes
  off the walk and tumbles over the lip on its cable, splashes, goes under and bobs
  back — and with the power on the whole water goes live: a white flash, bolts thrown out along
  the channel and leaping up out of it and up its walls, veins of current crawling over the
  surface, the tunnel strobing cold, and it screams, and it floats up dead where it was
  stalking you from. With the power off nothing happens until you **Turn the
  generator back on**. Floating dead, it has a key on a cord lying on its back, glinting softly:
  **Take the key off its back**. That **Steel Door Key** opens the
  steel door down the branch (**Unlock the steel door**), which swings in on its lair — a low brick
  room that stinks of it — an animal's den: the bones of three men heaped on earth and bone chips
  in the far corner, a nest of filthy torn rags in the other, a skeleton sat against the wall with
  its knees up where it died and another fallen flat and rotted where it lay, bones dragged about
  the floor, filth gathered along the walls, old stains and blood soaked into the floor, a drag
  mark from the door to the bed, damp and streaks down the brick, a few claw gouges over the nest
  and the heap, and flies, under a dim amber light. It has its own air — flies thick over the heap and the
  dead, a low wet hum, drips, now and then something settling on the bone pile — and the first
  time you step in, a sting, a bone knocked off the heap and a big rat bursting out from behind
  it and across the floor in front of you into a gap at the foot of the wall, the flies going up
  and the light stuttering. Across the top of the heap lies the **Bone
  Mace** (**Take the bone mace**). It is cleverer about where it
  rises the longer it hunts (behind you, at a fair distance, a clear line to
  you; sometimes past the grates, where it can only stand and watch), and
  once the generator is off it rises oftener still and in eight seconds. Every sound it makes is placed in 3-D in the tunnel's echo: its
  breathing under the water when it is near (and once it is up), the wake it
  lays swimming between places, its heart-pounding approach in yours, and
  your torch stuttering as it comes.
  (Dev mode plays the scare and lets you live.)
- **The Shock Ring** — in the storeroom's chest: a band set with five blue crystals, a charge
  jumping between them as you turn it over in the examine screen. Worn, any blow of yours that
  lands on something already fighting you has a 7.5% chance to electrocute it — a jolt on top of
  the blow — and the shock jumps on to up to four others fighting you within a few metres, each
  for half that, in bolts from one to the next. It never touches anything asleep, calm, friendly
  or on your side.
- **The keychain** — keys no longer take pack slots. They hang on a live 3-D keychain in the
  pack's bottom-right corner: a steel split ring on a short chain, polished metal, every key you
  carry threaded on it by a jump ring through its bow (found from the key's own shape, so each
  hangs the right way up). Scroll over it, drag across it or use its ‹ › to turn the ring: the key
  you are on comes round to the bottom and forward, the rest swing under gravity as they are
  dragged round (a key past the end climbs over the top, riding out in front of the ring) and
  settle hanging plumb. Click it and that key is the pack's selection — its picture, name and
  use in the side pane with **Inspect** and **Hold** — and the arrow keys turn it. A key is still
  used up by the door it opens.
- **The Bone Mace** — a thigh bone off something big, bound for a grip: a heavy, two-handed blunt
  weapon. Slow to lift, fast through the blow, and it carries on past and slows in the air before
  it can be hauled back; click again after a blow and its weight swings it back the other way from
  where it stopped — right to left, left to right, a figure of eight for as long as you keep it going
  (a heavy's back-swing hits harder). It trails your turns, and you walk slower carrying it and
  slower still swinging. A click is a heavy sweep (2), a held click
  a bigger one (4). **Shift + hold** raises it up over your shoulder — you all but plant your feet,
  and it takes three seconds to reach full, trembling more the longer you hold — and letting go
  brings it over and down the middle onto what you are aiming at for up to 20: a full one kills
  the smaller mutants outright on a direct hit and flings what it kills. Every blow lands as a smash: a long freeze, the world shaken, the
  lens punched, a slam drops you a hand's breadth; a slam into the floor still thuds and throws grit.
  A slam held past about four-fifths of full also sends a **shockwave** through the ground: a ring of grit
  out to about two and a half metres, jolting everything in it (6 at the middle, less further out).
- **The overflow culvert** — the pipe's old destination, still built behind
  the tunnel home but no longer reached: a brick barrel vault over standing
  water, a plank bridge, moonlight through gratings in the crown, and a
  rusted-shut sluice gate (**It won't turn**).
- **The enemy crab** — a bigger animal on a proper rig: eight two-bone legs
  walking an alternating-tripod gait, articulated claws that weave as it
  closes, gape when it rears and snap shut on the strike, eye stalks that
  lean toward you, and a death that rolls it onto its back with the legs
  curling in.
- **Audio mix** — every one-shot effect routes through an **SFX bus**
  (`sfxBusGain`) under the master volume, with its own *Effects volume*
  slider. Previously they went straight to the speakers, which is why
  digging was so loud.

## Elvédor Basquiant and the house behind the dune

In the gap before the three mutants a man in a white tux calls out to you —
Elvédor Basquiant, master puppeteer, world-renowned pianist, and nobody you
have heard of. His house is just beyond where the three mutants wait: fight your way
through them and a fire burns on the sand at the mouth of a gully carved up through the sand
wall, an oil lantern left on a log beside it. Up the gully, over old sleepers
and past a rope rail, is his lot: a broken picket fence with his name on the
gate, gnarled dead trees, a swing that moves on its own, the crosses of
marionettes turning on their strings, and a new kind of mist lying over all
of it. The house is pitch dark — take the lantern. Every door opens, every
window breaks (to a blade, a round or a thrown thing), and there are
handprints on the walls and strings hanging from the ceilings. A music box
plays upstairs. His puppet sits on the edge of a bed, staring; pick it up and
the box stops and a door slams downstairs. Carry it back (it blinks once,
and later looks up at you) and he wears it on his hand, both of them watching
you, and pays you a jar of blue blood. Hit him and he fights — with the
puppet on, only with his free hand — and goes down like any man: five jars,
the ring's sting, and if the puppet is on his hand it climbs down and runs.
Kill him before you have brought it back and the puppet is still yours to
deal with — waiting on the bed, or still in your arms: throw it on the fire,
or carry it all the way to the shop, where he buys it for ten jars.

Behind the house, cellar doors lead down to his workshop. Seven painted
puppets hang there, each with its own build and pose, two of them by their
ankles. They swing on their strings when you walk into them or hit them.
Inject the one on the bench with blue blood and he gets up and fights. Kill
him and the rest snap their strings and come down: they leap at you, dart
sideways, fly across the room when you hit them, and break apart at the
joints when they die. Afterwards the chained washer starts kicking. Hit the
padlock off and the wooden marionette inside leaps out, stares at you, and
runs up the stairs. Outside, he is waiting on the swing in front of the house.
Ask him "You okay?" or "What are you?" and he hops off and follows you. He
fights beside you until he breaks.

The pack has an **Enemy Log** beside it: every kind of enemy in the game, numbered. One you
have not killed yet is dim, and shows as a flat black silhouette. Once you or a companion kill
one, its line turns warm with a count, and its model stands in its idle in a box you can drag
to turn and scroll to look closer. It is named if it is someone you have spoken to, else ???.
Men of the same body share one line, whatever weapon they carry.

Take him all the way up the lighthouse and he says goodbye at the top: the beach is his home.
He goes back down to his swing, and only then will the call of the crow work up there.

## The bunker

Halfway between the snorkeler and the tall one, on the dry sand, a steel lid
in a concrete collar with a red marker lamp blinking beside it. `E` on it —
**E To Enter Bunker** — and a second and a quarter later you are standing at
the foot of a ladder in a sealed control room forty metres under the beach:
Bohdan Lvov's scanned bunker, exact, with its CRTs flickering and its reels
turning. `E` on the ladder — **E To Leave Bunker** — puts you back on the sand
where you stood. You hear the hatch open ahead of you and slam behind you
both ways. The room cannot be reached any other way.

## The Blue Blood Dealer

He is already down there, standing at the far end with his hands empty, and
he has been for a while. Come down the ladder and the first thing that
happens is that he asks how you got here. The only thing you can say is
nothing, and the crowbar comes up on the frame you say it.

The crowbar is lying on the console beside him the whole time you talk, in
plain view; when the talking stops he turns, takes it, and comes at you.

He is the first boss, and he fights by every rule the beach spent a
kilometre teaching: read the tell, watch for the commit, block it or time
the parry, and take the riposte while he is open. What is different is that
he is a man — he does not roar, does not come apart, and falls where he
stood — and that he is faster than anything on the sand. Ten health,
twenty-five swing-sequences a minute, and one feint in six. You have four.

Everything loose in the room is a body you can pick up, throw and break:
bottles, jars, valves, a set and a monitor. Glass goes at a knock, a set
takes rather more, and the shovel breaks them too.

## The whale's belly

A checkpoint is written the moment the whale swallows you, and a load puts you
back on the slope at the foot of its throat. The middle of the gut is a flat
arena now, with a sheet of shallow fluid running across it that still slows you,
lit by glands on the walls and by moonlight falling in through the wounds in
its side — the same cuts you saw on its flank from the beach, with the night
and a few stars showing through them. Seven demons kneel in a ring round what
is left of the ones it swallowed before you. Come near and they scream, one
after another, and come at you, but one at a time and slowly enough to read:
it is meant to be an easy fight. At half health each one screams again and
gets a little quicker. Tuning: `DEMON_BASE`, `DEMON_VARIANTS`,
`MUT_ATTACKS.rd*`, `DEMON_WAKE`, `WH_ARENA_S`, `WH_CUTS_EXT`.

## The dojo's sky

The courtyard has a night of its own (`makeDojoSky`): an ink-black zenith
going through plum to a low crimson along the horizon, a big ivory moon with a
thin red corona, and clouds as flat stepped bands with a lit line where each
tone meets the next.

## Saving

### The mushroom house

The Bell Pavilion, generated rather than imported: a round room on one
column, a dish of ribs under it, a band of steel-framed windows all the way
round, a walled yard below with an iron gate, and a spiral stair inside the
column up into the room.

The glass runs unbroken all the way round, so everything in the room is
kept below the sill and the horizon is visible from anywhere you stand.

The top floor is furnished, and it is 1974 — a burnt-orange curved sofa
facing the sea, two globe chairs turned in at a smoked-glass table across a
wave-pattern shag rug, a teak credenza with the deck still on it and the
records off the shelf, low open shelving, a dome lamp, a disco ball nobody
took down. Nothing in it is ruined: it is dusty and sun-bleached and open
to the weather through the panes that are gone, with the beach drifting in
under them. Somebody carried all of it up that stair and then left.

The iron gate in the yard wall is locked. The key is the snorkeler's: give
him back the CD he lost and he throws you a key he found up the beach, which
lands on the sand by his towel ("Lost key"). It turns once in the padlock and
stays there, and after that the gate opens on `E` with the noise fifty years of
salt air makes of a hinge. Grass has seeded in the cracks in
the concrete around the yard and the steps.

The room carries its own light in its materials rather than in lamps: a
light entering a scene recompiles every shader in the game, and a building
you walk past should never do that.

The furniture is solid up there and nowhere else, so you walk round the
sofa on the top floor and not through thin air on the sand five metres
under it.

### The desk

The Dealer's desk — the one the crowbar lies on and the equipment case sits
on — is breakable. Hit it hard enough with the blade, a thrown prop, or by
putting the Dealer through it, and it comes apart into its own planks and
legs and rails, everything on it falls and smashes on the steel — the mug
included — the floor where it stood opens up, and the case goes over and
spills the Military Shovel onto the floor in a pool of light you cannot
miss. It is the room's own desk rebuilt in the room's own wood, grain and
plank seams and all, so until you break it you cannot tell it from the
scan.

### The riposte

Parry him and the next blow you land counts double. That is all it is: the
swing is yours to throw and yours to aim, and reading the tell is what pays
for it. His recoveries differ by swing — the quick side swing barely leaves
him open, the held overhead and the lunge leave him open several times
longer — so which one to answer is a thing you learn. The wind bar flashes
on every block, so the third of it each one costs is a thing you watch go.

### The camera on the tripod

The scan's own camera, standing where it always stood — and it comes apart
into what it is actually made of: the body, the lens barrel, the film
magazine, the head, and the three legs, each one the scan's own geometry
rather than a stand-in. Hit it, throw something at it, put a body through it
or just walk into it, and it goes over. It is not a wall: you shoulder
through a tripod, you do not stop at one.

### He digs in at half health

At half his health the Blue Blood Dealer stops, roars through the mask and
comes back at you harder — more aggressive, more feints, longer chains. It
costs him: he is stopped and open for a second and a half, and it is the
biggest window in the fight. His tells are untouched, so the second half is
faster without being unfair.

The mask never comes off. A whole head was built under it once — a
photoscanned bust fitted to his skeleton — and it was cut: the man in the gas
mask is the character.

### The step

**Space** is a directional step while a fight is live, and jump everywhere
else. It goes where you are holding — back if you are holding nothing — and
for the first fraction of it nothing can touch you; a blow that goes through
you in that window is heard going past your ear. It costs a chunk of the same
bar you block and sprint on, and it has a short cooldown, so it is a thing
you time rather than a thing you hold.

### Everything sounds like what it is

A swing that lands on something plays that thing's own material: the
bunker's walls and ceiling are concrete — a flat dead crack with grit off
the face and no ring — the floor is steel deck plate that sings, the desk is
timber, and the console bank and cupboards are steel. Wood, stone, metal and
sand on the beach do the same. What you hit and what you hear are the same
thing.

Autosaves, and no save button. The walk saves itself as you reach the
mushroom house, when the three crabs at the dock are down, and every time a
door or a loading screen takes you somewhere — into and out of the bunker,
the cave, the dojo, the catacombs, the sail to the keep, and the tavern's
door (going in and coming out; there is no save at the top of the hoist). A
small ring in the top right says so. It keeps where you stood, exactly what
you were carrying and in what order, what was on your fingers, what was in
your hand, how hurt you were, how many jars you had, the holes you dug, what
you have killed and everything the walk has latched. A save made at a door
is loaded by walking through that door again, so it puts you exactly where
the door does.

Dying puts you back there with all of it. The settings menu has **Restart
from last checkpoint** (greyed out until you have one) and **Restart game**,
which clears the checkpoint and gives you the first morning again — without
the opening, but behind the same "Loading n%" as a first start, so the walk
does not open with the boot still running under it.

Coming back to a checkpoint skips the title card, the opening line and the
opening music. It comes up out of black only once the world is built: every
model, texture and shader is loaded and compiled under the black (a thin bar
across it shows how far along it is), a look round from where you stand has
been drawn, and the frames have settled — so nothing appears or hitches in
front of you once you can move (capped at thirty seconds). Nothing can reach
you while it loads; the first click takes the mouse back.

## Layout

| File | Purpose |
|------|---------|
| `index.html` | Page shell, HUD, title, intro card, settings menu, hotbar, examine view, end screen |
| `main.js` | The whole game |
| `models/` | Standalone object models + a dev viewer (`horseshoe-crab.js`, `viewer.html`) |
| `assets/backrooms.m4a` | Opening music (mono AAC, converted from the source WAV) |
| `assets/keep-intro.m4a` | The sea keep's intro, played on arriving at its pier (AAC, converted from the owner's WAV) |
| `assets/samurai-score.m4a` | The samurai fight's score, from "THAT'S MY SWORD." until he falls, looped (AAC 160 kbps, converted from the owner's "5450 FIX" MP3) |
| `assets/end-theme.m4a` | The end's song, from the moment the stats come up, played once (AAC 192 kbps, the first 63.8 s of the owner's "5451 beachwalk" MP3: the piece before its silence, the loud reprise after it cut) |
| `assets/minotaur-death.m4a` | The minotaur's death, once, from the first moment you see him going down in Castle XIII's court, on through his last words — faded in, and out as he dies (AAC 160 kbps, 55.8 s: the owner's "minotaur death music" MP3, whole) |
| `assets/skrim-spotting.m4a` | Skrim's, once, from the moment you first see him digging in the whale, slowly away as you talk to him (AAC 160 kbps, the owner's "skrim spotting" MP3 raised 16 dB to the minotaur's level) |
| `assets/skrim-fight.m4a` | Skrim's fight, looped from his getting up to fight until he dies, a long fade then (AAC 160 kbps, the owner's "new skrim fight song" MP3, 38 s, lowered 1.2 dB to the old one's −14 LUFS; it replaced the first "skrim fight" on 2026-11-15) |
| `assets/marauder-fight.m4a` | The marauder's fight in the throne room, looped on the bar from his standing up until he dies, a long fade then (AAC 160 kbps, 45 bars: the owner's "real boss battle 95 bpm", raised 11 dB, its trailing silence cut) |
| `assets/scourger-fight.m4a` | The Scourger's fight in the desert temple, from the fight's first moment to his death, looped whole (AAC 160 kbps: the owner's "26.11.22 SCORE 1 idea Benpay", raised 1.5 dB, its trailing silence cut) |
| `assets/keep-dock.m4a` | Faint on the tavern island from its dock, played through once an arrival and shut off the moment you are in the tavern (AAC 160 kbps: the owner's "Self Imposed", 91 BPM) |
| `assets/keep-rope.m4a` | The tavern island hoist's pulley squeaking through a ride, one of its two takes a ride (mono AAC 96 kbps: the owner's "rope-squeak-sound") |
| `assets/isle-gravel.jpg` | The lighthouse island's paths: slls666's gravel path set (CC-BY-4.0, see Credits), its occlusion baked into its colour, a 512² tile by `tools/graveltile.swift`, laid along each path's curve |
| `assets/desert-blacksand.jpg` | The desert's sand, blended with the model's own: the owner's photograph of black volcanic sand, its sharp middle made a seamless 512² tile by `tools/sandtile.swift` |
| `assets/farmers-fight.m4a` | The farmers' fight in the first castle, faded in as it starts and looped on the bar until it is won (AAC 160 kbps, 48 bars: the owner's "madeinabyss 130bpm") |
| `assets/skrim-chain-*.m4a` | Skrim's chains: a crack, two lashes and two heavy crashes cut from the owner's "Chain Whip Rifle (Fantasy Weapon SFX Preview)" MP3, faded, mono, levelled (AAC 128 kbps). Supplied by the owner; check its licence before redistributing |
| `assets/catacombs-fall.m4a` | The landing in the catacombs, played the moment you hit the stone (AAC, converted from the owner's WAV) |
| `assets/well-rope.m4a` | The rope creaking as the man from the well climbs it: 13.8 s cut from the owner's "Rope Creaking Holding Weight" sound effect, normalised (+40 dB) and faded, AAC |
| `vendor/three/` | three.js r160 (vendored, offline-safe) |
| `vendor/jolt/` | Jolt Physics 1.1.1, the JS/WASM build (MIT, Jorrit Rouwe; licence in the folder) — the first castle's rigid bodies, loaded only there |
| `serve.py` | Tiny static server |

## Tuning knobs (top of `main.js`)

- `RETRO_SCALE` — internal render resolution (lower = chunkier pixels)
- `DRS_MIN` / `DRS_GPU_HI` — the dynamic resolution: on a machine whose GPU really cannot hold ~51 fps (its own frame time, read with a GPU timer where the browser has one) the render scale steps down from `RETRO_SCALE` toward `DRS_MIN` (0.5), and back up when there is headroom (remembered per machine in `localStorage['beachwalk.drs2']`)
- `WALK_SPEED` / `RUN_SPEED` / `RUN_SECONDS` / `STAM_REGEN` / `JUMP_V`
- `MOON_DIR`, `EYE_HEIGHT`, `DIG_DUR`
- `WADE_X` / `CLIFF_BLOCK_X` — the two invisible walls
- `CLIFF_X` / `CLIFF_H` / `CLIFF_PERIOD`
- `LH_Z` — how far the lighthouse (the ending) is; `END_Z` is the trigger
- `BEACH_EXT` — extra beach between the bunker's hatch and the three mutants (100 m); everything from the mutants on moves with it
- `KEEP_TIDES` / `KEEP_BACK_CUT` — where the sea stands higher round the sides of the sea keep (rise in metres) and the line under it the walk refuses, so the back of the island can't be reached
- `CITY_TILE` and the `towers` block — city distance / height / density
- `CASTLE_Z` — where the shovel-in-a-castle sits; `crabWorld.position` — the crab
- `inspectDist` / the `k` fit factor in `inspectSetModel()` — examine-view framing
- `layoutViewmodel()` / `shovelVM` transforms — the first-person hand pose
- `INTRO_LINE` + the setTimeout offsets in `beginGame()` — opening pacing
- `MUSIC_TARGET` / `MUSIC_FADE_IN` / `MUSIC_HOLD` / `MUSIC_FADE_OUT`
- `PATH_LEN` / `PATH_HALF` / `pathBend()` — the lighthouse path's shape
- `CRAB_SPEED` / `CRAB_REACH` / `CRAB_WAKE` / `crab.scale` — the enemy crab
- `MUT_KINDS` — the three of them: height, health, and the multipliers on
  speed, startup and reach; which swings each has and how often it reaches for
  them; how much it circles; and `voice`, a pitch and two weights every sound
  it makes goes through. `MUT_SPOTS` is where they stand, `MUT_TRIGGER` /
  `MUT_CUT_END` / `MUT_CUT_FOV` are the cutscene's Z line, its hand-back
  distance and how tight the lens gets.
- `MUT_ATTACKS` — the mutants' four swings: each one's startup (`wind`), active
  window, recovery, reach, lunge distance, what it chains into and how often, and
  `hit`, where the contact is in its clip (measured in the build, not guessed —
  move `wind` and the hand still lands on the damage frame). `MUT_HP`, `MUT_STUN`,
  `MUT_COOLDOWN` (a range), `MUT_STRAFE`, `MUT_SPEED`, `MUT_WAKE`, `MUT_H`.
- `DEFAULT_SETTINGS.sfxVolume` — how loud one-shot effects sit
- `FOOT_POOL`, `REACH`, `NOTE_TEXT`, `scene.fog` density
- `DEFAULT_SETTINGS` — starting FOV etc.
- `ELV` / `ELV_PATH` / `ELV_PATH_HW` / `ELV_CUT` / `ELV_YARD` — where Elvédor stands, the gully's centre line (with its floor height at each point), its half-width, where the cliff is cut, the lot; `HOUSE_X/Z` the house (`HOUSE_Y` comes off the cliff); `ELV_CAMP` the fire; `ELV_SEC_D` / `ELV_FOG_D` the fog from Elvédor on and behind the dune; `MUT_KINDS.elvedor` his fight (`hp`, `use`, `speedK`…)
- `ELV_CARRY` — where the puppet's hips sit in your arms (viewmodel space); `ELV_BLINK_AT` / `ELV_GLANCE_AT` — metres walked before the blink and the look; `PUP_K` his size

`window.__bw` is a dev hook (scene, camera, physProps, inventory, lighthouse,
castle, crab, `startDig`, `toggleEquip`, `openMenu`, `openInspect`, `showEnd`,
…) for the console.

## Next steps

- Real note art; more items and scripted events along the walk (the examine
  view is ready for more examinable objects — add a model in `models/`)
- Object–object physics collisions (currently ground + walls only)
- Two-handed / nicer dig animation

## Credits

This work is based on ["Gravel_path Texture"](https://sketchfab.com/3d-models/gravel-path-texture-20cb01193c134eb7981b97152fd234ed)
by [slls666](https://sketchfab.com/slls666) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the gravel of the paths
on the lighthouse's island (`assets/isle-gravel.jpg`, its diffuse with its occlusion
baked in, cut down to a 512² tile by `tools/graveltile.swift`).

This work is based on ["Seagull"](https://sketchfab.com/3d-models/seagull-dd79fddb754f47caa3145e7d184e3e58)
by [Bwinji Shamutete](https://sketchfab.com/MangyMedusa) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the gulls sitting on
the lighthouse's island (`assets/seagull.glb`, its maps cut down by
`tools/seagull_pack.py`).

This work is based on ["Tuna Fish"](https://sketchfab.com/3d-models/tuna-fish-c5fad940863f47f784d792ca95e16b42)
by [GoldenZtuff](https://sketchfab.com/dhjwdwd) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the two tuna in the old
fisherman's gutting crate (`assets/tuna.glb`, its maps cut down by
`tools/tuna_pack.py`).

This work is based on ["Pirate Ship Assets"](https://sketchfab.com/3d-models/pirate-ship-assets-8942520c4ea94574bb1eb024f4b9ebbf)
by [Liaval](https://sketchfab.com/Liaval) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the wreck's stores:
barrels, crates and sacks down her hold, her quarters and her deck
(`assets/pirate-props.glb`, split, centred and its maps cut down by
`tools/pirate_pack.py`). She is a crab boat, so the cannon, the shot, the
cutlass, the treasure chest and the stocked anchor were left in the pack.

The gulls' calls and cries (`assets/gull-call1–5.m4a`, `assets/gull-cry1–2.m4a`)
are cut from the owner's own gull recording at its own silences.

The title's letters (`assets/title-*.png`) are the owner's own brush lettering, cut from a photo.

The farmers' voices (`assets/farm-swing1–10.m4a`, `farm-hit1–14`, `farm-shout1–9`,
`farm-die1–5`) are the owner's own "FARMER SOUND EFFECTS", each take cut at its own
silences and levelled by `tools/farmer_voice_pack.py`: a grunt on some of their
blows, a cry when one is hit, now and then a shout off in the street, and now and
then a man's last sound as he goes down.

The tavern orc's voice (`assets/orc-swing1–7.m4a`, `orc-hit1–11`, `orc-die1`) is the
owner's own "ORC SWINGS / HITS / DEATH SOUND", cut the same way: a grunt on about
half his swings, a cry on most hits, and his death cry every time, with the octopus
ring's sting as the portrait drops.

The gargoyles' voices (`assets/garg-attack1–8.m4a`, `garg-die1–9`) and the "drop"
one says as it lands behind Myles (`assets/garg-drop1.m4a`) are the owner's own
"GARGOYLE ATTACK SOUNDS / DEATH SOUNDS / DROP BEHIND MYLES SOUND", cut the same way.

The paladin's voice in the farmers' fight (`assets/pal-attack1–9.m4a`, `pal-hurt1–9`,
`pal-phrase1–4`, `pal-die1`) and Myles's (`assets/myles-grunt1–13.m4a`, `myles-talk1–2`,
`myles-die1`) are the owner's own "PALADIN …" and "MYLES …" bounces, cut the same way
(Myles's death kept whole, its breaths and all). The strong knight's (`assets/stk-attack1–12.m4a`,
`stk-hurt1–15`, `stk-phrase1–8`, `stk-off1–3`, `stk-die1`, `stk-kill1`, and his scene's seven `stk-cut-*`) are the
owner's "STRONG KNIGHT …" bounces, cut by `tools/stk_voice_pack.py`.

Three of the red alien's moves — the compass kick, the side handspring and
the knockdown — are Mixamo animations (Adobe), retargeted onto his rig by
- `assets/church-step*.m4a` — eleven footfalls cut from "Steps in corridor" by freesound_community (via Pixabay, Pixabay Content License), normalised and faded.

The compass kick, the side handspring and the knockdown in `assets/ntar-moves.json`
are Mixamo animations (Adobe), retargeted by `tools/ntar_moves.py`. They were
written for the saucer's witness, who is gone with the UFO; the tavern's cast
still fights with them and every creature's knockdown is timed off the knockdown.

This work is based on ["Cave 5.0"](https://sketchfab.com/3d-models/cave-50-7c4df6d7354b4ed39b50db47d66f96f8)
by [Valsev](https://sketchfab.com/Valsev) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the way OUT, behind
the altar (`assets/cave.glb`, decimated and packed with its walk by
`tools/undercroft_pack.py`). One of its three materials carries no texture at
all — it is the lamps on the posts, not rock.

This work is based on ["Joe realistic male face"](https://sketchfab.com/3d-models/joe-realistic-male-face-f1cb433dcc954222b19e2ae5512b8d9c)
by [Fred Drabble](https://sketchfab.com/FredDrabble) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the strong knight's
head under his helm, seen once it is knocked off (`assets/strong-face.glb`:
its two halves joined, cut under the collarbones, decimated to 4,500 triangles,
its normal map's creases baked into a 512 px colour map by
`tools/face/strong_face_pack.py`).

This work is based on ["Bonfire"](https://sketchfab.com/3d-models/bonfire-6f61e3ee52594ba0a416b2eb30d40efe)
by [3dAssetsForGames](https://sketchfab.com/3dAssatsForGames) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the stones and the
wood of both campfires on the beach, the tribe's and the one below Elvédor's
house (`assets/bonfire.glb`: its node chain baked into metres, its colour map
alone as a 512 px JPEG, 128 KB from the 2.5 MB download, by
`tools/bonfire_pack.py`).

The song that comes up faintly as you climb out of the church by the way
behind the altar is the owner's own "passing theme"
(`assets/passing-theme.m4a`), not redistributable.

The snorkeler laughing to himself out past the campsite is a "Man Laughing
To Himself" sound effect the owner supplied, cut into five laughs
(`assets/snork-laugh1..5.m4a`); treat it as not redistributable.

This work is based on ["Castle XIII"](https://sketchfab.com/3d-models/castle-xiii-5cbb50a3275149f484efb59f071ac595)
by [gogiart](https://sketchfab.com/agt14032013) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the second castle,
through the first one's back door (`assets/castle13.glb`, every triangle with
its walk grid, packed by `tools/undercroft_pack.py castle … --tex 1024 --scale 13`).
Its braziers and torches are built in the game.
It stands on the bluff behind the first castle, half again the size it was packed
at; the passage through its middle wall and the ground under it are built in the game.

This work is based on ["Temple USD Workflow Test 3"](https://sketchfab.com/3d-models/temple-usd-workflow-test-3-fc97645208974338ac0e9d113812f9ea)
by [re1monsen](https://sketchfab.com/re1monsen) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the desert temple the
crow on the stump carries you to (`assets/temple.glb`, packed by
`tools/temple_pack.py`: its camels, its people and the sand heaped on its floor
taken out, its three terrains baked into one seamless ground, textures to 512).
The sky, the cloud deck, the light through it and the blowing sand are built in the game.

This work is based on ["Free  Character - Ancient King"](https://sketchfab.com/3d-models/free-character-ancient-king-546ccde61eab4a11920f69c20cbbe454)
by [Kaan Tezcan](https://sketchfab.com/kaanTezcan) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the Ancient King who comes down
into the desert temple (`assets/ancient-king.glb`, packed by `tools/gltfpack.py` and
`tools/glbquant.py`: textures to 512, normal maps to 128, metal-rough dropped, gzipped; his
own hover motion kept). The light he comes down in is built in the game. (Since 2026-11-25 he is out
of the game: the final boss is the Scourger, below. The file is still in `assets/`.)

This work is based on ["Scourger Rig"](https://sketchfab.com/3d-models/scourger-rig-deb9b27965064f85a7f482599f5a69a8)
by [DM-913](https://sketchfab.com/SuperKapoo913) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the Scourger, the final boss, who comes down
into the desert temple (`assets/scourger.glb`, packed by `tools/scourger_pack.py`: his control rig rebuilt
from the bones that move his skin, his own four clips re-baked onto it, decimated to 25k triangles,
textures to 1024 / 512, metal dropped, quantised by `tools/glbquant.py`, gzipped). His fighting moves
are the owner's Mesh2Motion clips (`assets/scourge-moves.json`) and three of the Ancient King's; he flies
down on his own plunge's wing-beats and slams down off the pillar in it.

This work is based on ["Bedroom"](https://sketchfab.com/3d-models/bedroom-13df3d6c33014cccaad3ae8c1f251f6a)
by [jimbogies](https://sketchfab.com/jimbogies) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the room behind START GAME
(`assets/bedroom.glb`, packed by `tools/bedroom_pack.py`: tangents, normal and
roughness maps dropped, textures to 256, the photo in the frame on the desk
replaced with the owner's own). The storm, the rain, the light through the window,
the syringe and the phone on the desk are built in the game; the plate and cup are
taken off the desk and its draped table replaced with a bigger plain one, for the call.

This work is based on ["Brazier"](https://sketchfab.com/3d-models/brazier-e6a152f5bc944ec1a3dfe06dad495dbe)
by [Helley](https://sketchfab.com/Helley) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the braziers in the first castle's street
(`assets/brazier.glb`, packed by `tools/brazier_pack.py`: textures to 512 / 256, normal and metal maps
dropped, gzipped). Their fire, smoke, embers and light, and the coals they spill when knocked over, are
built in the game.

This work is based on ["Fiji Water Bottle"](https://sketchfab.com/3d-models/fiji-water-bottle-219204daeb2f446ebbc3837df97e0a8a)
by [Diego T. Yamaguchi](https://sketchfab.com/freshlybaked) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the bottle of water (`assets/fiji-bottle.glb`).

This work is based on ["Carved Sperm Whale Tooth (VTSU3D-45-2)"](https://sketchfab.com/3d-models/carved-sperm-whale-tooth-vtsu3d-45-2-b6f78548b3544e4f815ec381eefd799f)
by [Vermont State Univ. Digital Archaeology Project](https://sketchfab.com/VTSU3D) licensed under
[CC-BY-NC-ND-4.0](http://creativecommons.org/licenses/by-nc-nd/4.0/) — the Artifact of the Whale
(`assets/whale-tooth/`, the download exactly as it came, its `license.txt` beside it: no
derivatives, so it is never repacked; `scene.bin` is stored gzipped and inflated to the download's exact bytes before the game
reads it; the game only turns, places and sizes it as it loads).

The wreck's rusted iron (`assets/wreck-rust.jpg`, `assets/wreck-rust-n.jpg`) is composed by `tools/rust_pack.html`
from six grayscale grunge scans carried in the owner's Substance smart materials "MS_Collection_metal_84" and
"MS_Collection_metal_98"; the composition is the game's own and the colours are measured from "Rusted Sheet Metal", below. The source scans are not
in the repository.

"Rusted Sheet Metal" (https://sketchfab.com/3d-models/rusted-sheet-metal-4fa58a383f494d7db337510d1c1bd5c8) by George Hager
(https://sketchfab.com/adjective.george), licensed under CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/): the
shipwreck's corrugated sheets (`assets/rusted-sheet.glb`; maps reduced to 2048 px, bent onto her in code) and the reference
for the colour of all her rust.

"Rusting Metal Material" (https://sketchfab.com/3d-models/rusting-metal-material-3c245d78169b43ba8d8c6eda3b5211b5) by
RBG_illustrations (https://sketchfab.com/RBG_illustrations), licensed under CC-BY-4.0
(http://creativecommons.org/licenses/by/4.0/): the shipwreck's iron plate (`assets/wreck-plate.jpg`, its rust recoloured and
its edge made to tile; `assets/wreck-plate-n.jpg` is a relief made from it).

"Fossilized Scallop Shell" (https://sketchfab.com/3d-models/fossilized-scallop-shell-1d083ec9e040405c8357a4f6dfe6fb09) by
NaRoCreations (https://sketchfab.com/NaRoCreations), licensed under CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/):
the Artifact of the Sea (`assets/fossil-shell.glb`; its map reduced to 2048 px).

"Coal" (https://sketchfab.com/EDUROCK_AALTO) by EDUROCK – Educational Virtual Rock Collection, licensed under CC-BY-4.0
(http://creativecommons.org/licenses/by/4.0/): the Artifact of the Flame (`assets/coal.glb`, `tools/coal_pack.py`; its map
reduced to 2048 px).

The shipwreck's textures (`assets/wreck-{hull,deck,plank,paint,inner,sole,wood,steel,stores}.jpg` and their `-n` normals)
are composed by `tools/ship_pack.html` from "Substance Designer - Old Wood" by soidev (https://sketchfab.com/soidev),
"Rustic Wood Material 1" by chrisg4919 (https://sketchfab.com/chrisg4919), "PBR material rust" by Bessarabian Femboy
(https://sketchfab.com/vjuhandkx) and "Rust05" by Publicdomaintextures (https://sketchfab.com/Publicdomaintextures), all
licensed under CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/).

The pier's textures (`assets/dock-{board,wall,tin,rope}.jpg` and their `-n` normals) are composed by
`tools/dock_pack.html` from the same four materials — "Substance Designer - Old Wood" by soidev, "Rustic Wood Material 1"
by chrisg4919, "PBR material rust" by Bessarabian Femboy and "Rust05" by Publicdomaintextures, all CC-BY-4.0.

This work is based on "⭐ Rowboat - Wolf. Old Blood"
(https://sketchfab.com/3d-models/rowboat-wolf-old-blood-dc1631ad983248f99d0b68a6cd7a5bb6) by Nazar Okruzhko (Назар Окружко)
(https://sketchfab.com/Deduska_1947) licensed under CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/): the
fisherman's rowboat at the dock and at the keep (`assets/rowboat.glb`, `tools/rowboat_pack.py`: its skin baked, its oars
shipped, its maps reduced to 1024 px).

The shipwreck's hold timber, floor and stores (`assets/wreck-inner.jpg`, `wreck-sole.jpg`, `wreck-wood.jpg`,
`wreck-stores.jpg`, `wreck-sack.jpg`) are composed by `tools/timber_pack.html` from the barrel texture of the owner's own
furniture set and the scans above.

This work is based on ["Throne Room"](https://sketchfab.com/3d-models/throne-room-247c37e6a9694ae891398911876f0c14)
by [Uğur Yakışık](https://sketchfab.com/UgurYksk) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the hall through the
second castle's far door (`assets/throne.glb`, packed by
`tools/undercroft_pack.py tavern … --tex 1024 --scale 0.13 --sparse`, its
specular extension stripped first). Its end wall, the door in it and the dark
behind its two lattice doors are built in the game.
The great window behind its throne is the owner's own stained-glass picture
(`assets/throne-window.jpg`, set into a border band and a tympanum by
`tools/throne_window.js` from `tools/throne_window_src.jpg`).
The health boxes, the stamina bar, the hotbar's frames and the blood-jar count's
numerals are the owner's own marker drawings (`assets/hud/`, cut into masks by
`tools/hand_hud_pack.py`); the pack's frames, rules, buttons, ring circles and the
loop round the selection are drawn with the same marker (`assets/hud/pk-*`, built by
`tools/hand_pack_pack.py` from the hotbar photo's strokes). The water ball's drop
(`assets/hud/drop-crayon.png`) is a pastel scribble drawn by `tools/drop_crayon.py`.
The rags the thing in the sewer sleeps on are the game's own torn canvas, drawn in code
(Frice's CC-BY-NC "rags pack" was taken out 2026-11-26 so nothing non-commercial ships). The lair's flies are the owner's
"Flies Buzzing and Circling" (`assets/flies-bed.m4a`, looped by `tools/flies_pack.py`).
The rat that bursts out in the lair screams with the owner's "no-copyright" (`assets/lair-rat.m4a`,
its leading half-second of silence trimmed).
Footsteps in the drain, the sewer and every stone hall or tunnel are the owner's "Echo Footsteps Sound Effect"
(`assets/sewer-step1-9.m4a`, nine steps cut from it with their own echo).
The metal — screws, the drain's grate, gates, doors, struck steel — is the owner's
"31 Various Metal Sound Effects" (`assets/metal-*.m4a`, cut and sorted by `tools/metal_pack.py`),
and the wreck's groans his "Low Pitched Metal creaks and stress Groans" (`assets/ship-groan*.m4a`).
The tune that loops in the tavern is the owner's own "tavern music"
(`assets/tavern-music.m4a`, made a seamless loop by `tools/tavern_music_pack.py`).
The two men dancing by the tavern's storeroom dance the owner's Mixamo "Hip Hop Dancing" and "Snake Hip Hop Dance"
(`assets/dance-moves.json`, `tools/ntar_moves.py -- dance`).

This work is based on ["Dante Beast FPSC Pack"](https://sketchfab.com/3d-models/dante-beast-fpsc-pack-e7f36a2fdeab49999c9e65b12f38228d)
by [DanteGuy](https://sketchfab.com/temptecn) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the beast chained by
the neck to the marauder's throne (`assets/dante.glb`, packed by
`tools/gltfpack.py … --tex 1024 --normal-tex 1024`), on its own eight clips.
Its collar and chain are built in the game.

This work is based on ["sawnoff animated"](https://sketchfab.com/3d-models/sawnoff-animated-806f8327bed34fc3b0e3911d01f0566d)
by [DJMaesen](https://sketchfab.com/bumstrum) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the sawn-off
shotgun in your hands and its one clip (`assets/sawnoff.glb`; its arms are hidden,
packed by `tools/gltfpack.py … --tex 1024 --normal-tex 1024`, 1.75 MB). The
game cuts the clip into the shot, the two reloads, the draw, the idle and the
carry at a run, and places the whole rig in the eye's frame itself.

This work is based on ["Lighthouse Diorama"](https://sketchfab.com/3d-models/lighthouse-diorama-de9ba38a375e42619370264a94bdd218)
by [Jake.Hatt](https://sketchfab.com/Jake.Hatt) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the lighthouse, its
island, the keeper's house, its trees, lamps, stair and jetty
(`assets/lighthouse-isle.glb`, packed by `tools/gltfpack.py … --tex 2048
--normal-tex 1024 --drop-mr` without its water, display ring, fish and flying
birds, 9.4 MB). The tower's inside, its door, the gallery's grating and rail,
and the drawbridge to Castle XIII are the game's.

This work is based on ["Pelgrimshoorn | pilgrim's horn (1425-1525)"](https://sketchfab.com/3d-models/pelgrimshoorn-pilgrims-horn-1425-1525-229695dbc19f4d9e947cbc360d82801c)
by [Archeologiemuseum Huis van Hilde](https://sketchfab.com/huis_van_hilde) licensed under
[CC-BY-SA-4.0](http://creativecommons.org/licenses/by-sa/4.0/) — the Great Crab Call
(`assets/crab-call.glb`: the museum's scan decimated to 12,000 triangles with its
own albedo at 1024, by `tools/gltfpack.py` and `tools/glbcompact.py`; the modified
model is shared under the same licence).

This work is based on ["Old Forest Well"](https://sketchfab.com/3d-models/old-forest-well-d1c0a5293ff94b5c8edd62cd4d1ef902)
by [Adam Glachan](https://sketchfab.com/acesapien) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the well beside the
tall one (`assets/well.glb`, packed by `tools/gltfpack.py … --tex 1024
--normal-tex 512`, 1.9 MB). Its shaft, the rope that pays out and the dark are
the game's.

This work is based on ["animation zombie 2"](https://sketchfab.com/3d-models/animation-zombie-2-d85985955acf4b13992eef113634d4fc)
by [RINONO](https://sketchfab.com/Jguyfioy) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the man at the
bottom of the well (`assets/wellman.glb`, packed by `tools/gltfpack.py …
--tex 1024`, 2.8 MB), on his own sixteen clips.

This work is based on ["Castle Dungeon"](https://sketchfab.com/3d-models/castle-dungeon-8ebe42e0151a4403aabc429025f5f998)
by [lumoize](https://sketchfab.com/lumoize) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the dungeon behind the
door in the pavilion yard's wall (`assets/dungeon.glb`, with its walk grid, packed
by `tools/undercroft_pack.py tavern … --tex 512 --scale 1.15`, 1.3 MB). Its
corridor's outer wall, the vault and the shutter on the cell window are built in
the game in the model's own stone and wood, and its door is copied into the yard.

This work is based on ["Henry (Animated Cartoon Character)"](https://sketchfab.com/3d-models/henry-animated-cartoon-character-1aeed15974ab4fc2b819e30df6347334)
by [Jungle Jim](https://sketchfab.com/jungle_jim) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the prisoner in the
dungeon's cell (`assets/henry.glb`, repacked by `tools/henry_pack.py`: three of his
face shapes kept, his clip dropped, textures resized, washed and grimed; the
modified model is shared under the same licence). His seated pose, his blinking
and his talking are the game's.

This work is based on ["Gold Ring"](https://sketchfab.com/3d-models/gold-ring-e896e1ea2c694f4983309e577d9b5a18)
by [Qlone](https://sketchfab.com/Qlone) licensed under
[CC-BY-ND-4.0](http://creativecommons.org/licenses/by-nd/4.0/) — the gold ring Henry
gives you (`assets/gold-ring.glb`: the file's own mesh and texture packed into one
binary, UNCHANGED, 2.5 MB). **No derivatives: never decimate, re-texture or repack
it lossy.**

Henry's scream as the crow carries him off the lighthouse's jetty is the owner's "Man Screaming Sound Effect"
(`assets/henry-scream.m4a`, the silence in front of it cut); the bird's sounds are synthesised.

This work is based on ["Fishing Rod, Rigged and Animated"](https://sketchfab.com/3d-models/fishing-rod-rigged-and-animated-78991bf44cf54acb8660bef317d72c7a)
by [Ergin ERYILDIR](https://sketchfab.com/ergin3d.com) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the fisherman's rod
(`assets/fishing-rod.glb`, `tools/gltfpack.py --tex 1024`, 1.6 MB; its skinned blank
and line are baked flat at load and its crank turns on its own pivot).

This work is based on ["Rigged, Animated Cinematic Quality Tree 3"](https://sketchfab.com/3d-models/rigged-animated-cinematic-quality-tree-3-d35c71d2253c48aba9c45020c763d98e)
by [EFX](https://sketchfab.com/evan4129) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the windswept pine
leaning over the water at the fisherman's old spot, past the five's fire
(`assets/tree.glb`, `tools/gltfpack.py --tex 1024`, 8.3 MB, its own sway played as
it comes; its needles alpha-tested rather than blended).

This work is based on ["House with interior elements"](https://sketchfab.com/3d-models/house-with-interior-elements-a8da1f6c22e54a98abbbf7a9bf5e6ca3)
by [3D Arena](https://sketchfab.com/Jamesaalam) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the house behind the dune
(`assets/puppet-house.glb`, `tools/undercroft_pack.py tavern --tex 512 --scale 1.27 --yaw -90`, 3.9 MB).

This work is based on ["Henry The Puppet Remastered"](https://sketchfab.com/3d-models/henry-the-puppet-remastered-571fad77654943eda32e10c511462ec8)
by [3D_Garbage](https://sketchfab.com/JKJKJKSJDKJKSDJK) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — Elvédor's puppet
(`assets/puppet.glb`, `tools/gltfpack.py --tex 512` with per-mesh `--decimate-for` budgets, 6.0 MB).
The same puppet, repainted, lies on the workbench in the cellar under the house.

This work is based on ["Outdoor Cellar Door"](https://sketchfab.com/3d-models/outdoor-cellar-door-1d8736ede47149c0be75c99e47266047)
by [s4shko](https://sketchfab.com/s4shko_) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the cellar doors against the back of the house behind the
dune, and the same doors overhead inside (`assets/cellar-door.glb`, `tools/gltfpack.py --tex 256 --normal-tex 128 --drop-mr`, 34 KB).

This work is based on ["813 Kelley Road"](https://sketchfab.com/3d-models/813-kelley-road-3638a8a4bf65450e919db14dda6a93a2)
by [pixelbutterfly](https://sketchfab.com/pixelb) licensed under
[CC-BY-NC-SA-4.0](http://creativecommons.org/licenses/by-nc-sa/4.0/) — the cellar under the house behind the dune
(`assets/kelley.glb`, `tools/kelley_pack.py`: its stairwell and basement only, the body, its table, the creature, the
trash bags and the posts taken out, the kitchen door shut and the blue door opened flat, 0.58 MB). **Non-commercial, and
share-alike**: a modified version must carry the same licence, and the game may not be sold while it uses this file.

This work is based on ["Wooden Marionette - Haunted Puppet Horror"](https://sketchfab.com/3d-models/wooden-marionette-haunted-puppet-horror-2513df68008f4f2e8fc8e23b194763c7)
by [Pigcraft](https://sketchfab.com/s8819296) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the one locked in the cellar's washer (`assets/marionette.glb`,
`tools/marionette_rig.py` in Blender then `tools/marionette_retro.py`: brought down from 1.9 M triangles to ~3.9 k and a
24-colour 256 px map, its strings cut, rigged with a Mixamo-named skeleton and driven by the Wong's motion capture, 251 KB).
Out of the washer he plays Mixamo's "Nervously Look Around", and the workshop's puppets run on Mixamo's "Mutant Run" (Adobe
Mixamo terms), both retargeted by `tools/ntar_moves.py -- wong` into `assets/wong-moves.json`.

The cellar's ambience (`assets/cellar-ambience.m4a`, 72 s looped from 3:20 of the owner's file "Basement Storage Room
Lights, Creaking, Wind 15 Minutes of Ambience", 520 KB) came without a source or licence — both still need recording here.

Elvédor himself (`assets/elvedor.glb`, from the owner's `BrettHughes.fbx`, converted in
Blender, 2.2 MB) came without a licence file — its source and terms still need recording here.

This work is based on ["Pliosaur (Jurassic Sea Predator) - Animated"](https://sketchfab.com/3d-models/pliosaur-jurassic-sea-predator-animated-01dfc9e28ce5494181caec4b7d8baa3b)
by [Animal Animator](https://sketchfab.com/animalanimator) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the thing on the end of the
fisherman's line, met in the deep (`assets/pliosaur.glb`, `tools/plio_pack.py`, 3.9 MB:
colour maps only, normals and weights quantised; its own four clips).

"Deep Sea Monster Sounds Terrifying Under Water Ambience" — the owner's file, the bed under the deep
(`assets/deep-ambience.m4a`, AAC 64 kbps, 1.8 MB). **No licence came with it — confirm it before a release.**

"puppet audio" — the owner's own recording: the puppet's six pleas over the fire (`assets/puppet-plead1-6.m4a`, 0–10 s of
it cut at its own silences) and his last scream when he goes in (`assets/puppet-scream.m4a`, 11.1–13.6 s), each
normalised, mono AAC 96 kbps, 110 KB in all.

"Climbing Rope Snap Sound Effect" — the owner's file; the line parting in the deep (`assets/line-snap.m4a`, 2.84–3.40 s of it,
10 KB). **No licence came with it — confirm it before a release.**

"Spectacular Crashing Waves on Rocky Shore!", "Powerful Ocean Surf Crashing on Rocks — Real Wave Sound", "ASMR Ocean Waves
Foaming on Rocks (No Talking)" — the owner's files; the sea breaking on the stones, the piles, the wreck and the shore
(`assets/wave-crash1-4.m4a`, `assets/wave-lap1-2.m4a`), and his bowling strike ("sound-effect-for-editing"), a cellar
puppet's rare death (`assets/pup-strike.m4a`), all cut by `tools/wave_sounds.py`.
**No licence came with them — confirm it before a release.**

"erasing" — the owner's own music; the crow's flight to the desert and the walk toward the temple (`assets/erasing.m4a`,
encoded from his wav at 128 kbps; its booms, which the lightning strikes on, read by `tools/erasing_beats.py`).

"Electricity Sound Effect xd (Thx for 1M Views!)" — the owner's file; every spark, zap and live wire
(`assets/elec-zap1-6.m4a`, `assets/elec-shock.m4a`, `assets/elec-loop.m4a`, cut by `tools/elec_sound.py`).
**No licence came with it — confirm it before a release.**

This work is based on ["Bone Mace"](https://sketchfab.com/3d-models/bone-mace-d508f97a0faa4cc99329dce5d334a53c)
by Ruslan Malovsky licensed under [CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the club on the
heap in the sewer thing's lair (`assets/bone-mace.glb`, `tools/bone_mace_pack.py`, 266 KB).

This work is based on ["Magic Ring"](https://sketchfab.com/3d-models/magic-ring-e21a9ec79de54ce0ba010d15c3109fad)
by [Snicks](https://sketchfab.com/snicks) licensed under [CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — The Shock Ring
(`assets/shock-ring.glb`, `tools/gltfpack.py --tex 512 --normal-tex 256`, 0.28 MB).

This work is based on ["Skeletons"](https://sketchfab.com/3d-models/skeletons-a271192a8b2a4cf4a4bf7c9f9a3eddbc)
by [DDFun](https://sketchfab.com/DDFun) licensed under [CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the
two whole dead in the sewer thing's lair (`assets/skeleton-remains.glb`, `tools/gltfpack.py --tex 512 --normal-tex 512`, 0.69 MB).

"Skeleton Pre-cut" by [Maxime66410](https://sketchfab.com/3d-models/skeleton-pre-cut-c6aae66fa4674394beda981f46eee415),
Sketchfab Standard licence — the bones on the lair's heap and floor, a skeleton in its eighteen pieces
(`assets/skeleton-bones.glb`, `tools/gltfpack.py --tex 512 --normal-tex 256`, 1.2 MB).

This work is based on ["Sandman key"](https://sketchfab.com/3d-models/sandman-key-b592e9af729d4ea49ef658433b7253af)
by [Blascool](https://sketchfab.com/Blascool) licensed under [CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/)
— the Steel Door Key off the sewer thing's back (`assets/sandman-key.glb`, `tools/gltfpack.py --tex 512 --normal-tex 256`, 141 KB).

This work is based on ["Keyring Key Ring"](https://sketchfab.com/3d-models/keyring-key-ring-0eb1d373ab604bcd97981fe8244da71f)
by [YouniqueĪdeaStudio](https://sketchfab.com/sinnervoncrawsz) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the keychain's split ring (`assets/key-ring.glb`,
`tools/gltfpack.py --decimate 12000`, 140 KB).

"Xbox Rare Achievement" (a clip by ArthurBR, the owner's file) — the chime under the Seagull Slayer toast
(`assets/achievement-rare.m4a`, 1.0–7.4 s of it, AAC, 82 KB). **The console's sound: Microsoft's — confirm it before a release.**

Castle XIII's west court is held by two swordsmen:

This work is based on ["knight"](https://sketchfab.com/3d-models/knight-b05342642ee1475985c746a5b64332fc) by
[sanyaork](https://sketchfab.com/sanyaork) licensed under [CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) —
the man-at-arms (`assets/knight-man.glb`, packed by `tools/swordknights_pack.py`: maps made smaller and darker).

This work is based on ["KNIGHT"](https://sketchfab.com/3d-models/knight-eb3b4e9f796d495d9ce8cdfc1390ab40) by
[PONCHIK](https://sketchfab.com/PONCHIK) licensed under [CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) —
the iron knight (`assets/knight-iron.glb`, the same packer: his colour map made from his normal map).

Both play Mixamo's "Pro Sword and Shield Pack" (Adobe Mixamo terms), retargeted by `tools/ntar_moves.py -- sword`
into `assets/sword-moves.json` — only the moves of a man with a sword and no shield.

This work is based on ["The Dark Knight - Infinity Blade"](https://sketchfab.com/3d-models/the-dark-knight-infinity-blade-d8e45261895747a3833e801ecda12bd6)
by [Catholomew](https://sketchfab.com/Catholomew) licensed under
[CC-BY-NC-4.0](http://creativecommons.org/licenses/by-nc/4.0/) — the dark knight in the first castle's street (`assets/dark-knight.glb`, `tools/swordknights_pack.py dark`: his own eight attack strings kept, his
map lifted for a night street). He also plays the whole Pro Sword and Shield Pack. **NON-COMMERCIAL: this model may not
ship in anything sold — replace it before a release that charges money.**

This work is based on ["Minotaur Low-Poly"](https://sketchfab.com/3d-models/minotaur-low-poly-e822f283ec9f4985a19e6d60d0b26823)
by [Toni García Vilche](https://sketchfab.com/zul_gv) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the minotaur waiting beside the first castle's gate
(`assets/minotaur.glb`, `tools/minotaur_pack.py`: his walk, his double overhead slam and his idle kept, his maps darkened
and grimed for the castle). He also swings the orc's great-sword set, two cuts of the Pro Sword and Shield Pack and the
demon's roar, and his kneeling, lying and dying are posed in the game.

This work is based on ["Flint Maw"](https://sketchfab.com/3d-models/flint-maw-f301bd397cd6492b9df719313ecc51fe)
by [Spinnee](https://sketchfab.com/Spinnee) licensed under [CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) —
the four gargoyles on the walls of Castle XIII's east court (`assets/gargoyle.glb`, `tools/gargoyle_pack.py`: its colour
made into weathered stone out of its own normal map, its eyes' glow kept). The stone brackets they sit on, their flight,
bites and talon strikes are built in the game.

The gargoyles breaking is the owner's "3D Render Stone Break Sound Design" recording, cut at its silences into six
(`assets/stone-break1..6.m4a`, `tools/stone_break_pack.py`); treat it as not redistributable.

This work is based on ["Castle XVII"](https://sketchfab.com/3d-models/castle-xvii-26d4689f97f0484cbd8277d495a87123)
by [gogiart](https://sketchfab.com/agt14032013) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the castle across the
beach at the foot of the headland, where the four-armed thing waits
(`assets/castle.glb`, every triangle of it with its walk grid, packed by
`tools/undercroft_pack.py castle … --scale 1.5 --yaw -7.37`; its land is
dropped and the beach stands in for it). The braziers, the torches and the
postern on its back wall are built in the game; the postern is its own back
door, copied.

The dark knight in the first castle's street is ["Paladin"](https://sketchfab.com/3d-models/paladin-4f1c320f2cec49dc9bf38c6aad2d8ea9)
by [DJMaesen](https://sketchfab.com/bumstrum) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) (`assets/paladin-knight.glb`, through
`tools/paladin_pack.py`: his rig renamed onto the old knight's, his hands closed, his bastard sword set in his fist).
Catholomew's Infinity Blade knight (`assets/dark-knight.glb`, CC-BY-NC-4.0) is no longer loaded.

The strong knight between the two at Castle XIII's throne room door is ["Strong Knight"](https://sketchfab.com/3d-models/strong-knight-9d912e0fedb44b619fbd2a083bbf174f)
by [DJMaesen](https://sketchfab.com/bumstrum) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) (`assets/strong-knight.glb`, through `tools/strong_pack.py`: the
paladin's packer — his rig renamed, his fists closed, his maul set low in his right fist). His moves are the owner's Mesh2Motion
takes (`assets/strong-moves.json`).

The twenty men who come out of the castle's doors are tt-3D's
["Low Poly Medieval Europe Starter Pack - 5 Feudal Characters"](https://www.fab.com/listings/dde840ad-2cc5-4081-93e2-38f53dae5545)
(Fab, **Standard License**; the listing marks it AI-generated) — two knights, a
hooded man, an old man and a woman in mail (`assets/farmer-knight.glb`,
`farmer-axeknight.glb`, `farmer-hood.glb`, `farmer-elder.glb`, `farmer-woman.glb`,
through `tools/garrison_pack.py`, which renames their rig into Mixamo's naming).
Every move they make is motion capture retargeted in the game or authored there.

Their swords, axes, maces and spears are built in the game (`farmWeapon` in
`main.js`); nothing of KIFIR's ["Farmers pack Low-Poly"](https://sketchfab.com/3d-models/farmers-pack-low-poly-3c259264e6fe46a4bb33fecce4ece039)
(CC-BY-NC-4.0) is loaded any more — its three files (`assets/farmer-woodman.glb`,
`farmer-farmman.glb`, `farmer-workman.glb`) are still in the folder, unused.

This work is based on ["Blue Whale - Textured"](https://sketchfab.com/3d-models/blue-whale-textured-d24d19021c724c3a9134eebcb76b0e0f)
by [Bohdan Lvov](https://sketchfab.com/ostapblendercg) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the whale on the
sand past the five (`assets/whale.glb`, through `tools/gltfpack.py` with its
three maps at 2048). The mouth's inside, its wounds and the harpoon are built
in the game. Its song is the owner's own recording (`assets/whale-song.m4a`),
not redistributable, and so is the music that plays on the walk down to it
(`assets/whale-sighting.m4a`) and the song its farewell is cut to
(`assets/whale-leaving.m4a`).

Skrim, who digs in the whale's belly: this work is based on ["Dagon's sectarian"](https://sketchfab.com/3d-models/dagon-s-sectarian-b883b0b1190f4c5f9617ae20d3d3fad9)
by [David Glynch](https://sketchfab.com/yaveselyigolovastic) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) (`assets/skrim.glb`, through `tools/skrim_pack.py`:
bones renamed, maps cut to 1024/512, decimated). He moves to the owner's "Pro Magic Pack" (Mixamo animations,
Adobe), retargeted by `tools/ntar_moves.py -- skrim` into `assets/skrim-moves.json`. (The seven demons and the
two parasites that were in the belly are gone, and their models with them; the "Scary Zombie Pack" clips in
`assets/demon-moves.json` stay, for the minotaur's roar.)

This work is based on ["Crying head"](https://sketchfab.com/3d-models/crying-head-f4da660299be485a9e7bc722db2a68ad)
by [CommunicationNode](https://sketchfab.com/Starven38) licensed under
[CC-BY-SA-4.0](http://creativecommons.org/licenses/by-sa/4.0/) — the three heads nesting at the very back of the
whale's belly (`assets/crying-head.glb`, `tools/crying_head_pack.py`: its display floor dropped, its clearcoat and
specular stripped, metalness 0, its maps cut to 1024 JPEG, its two clips kept; the modified model is shared under the
same licence). Their leaps, their bites, their flight when struck and their shrieks are built in the game.

The sting as the octopus ring comes off the knight is the owner's own
recording (`assets/octopus-ring-drop.m4a`), not redistributable.

This work is based on ["Gold Ancient Ring Green Gem Stone (game-ready)"](https://sketchfab.com/3d-models/gold-ancient-ring-green-gem-stone-game-ready-913eef8fe39646be94faa9fdd3626ea8)
by [Delandi](https://sketchfab.com/delandi) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the Gem Stone Ring,
in the jewellery box on the credenza in the pavilion (`assets/gem-ring.glb`,
through `tools/gltfpack.py` at 2048: it is a 1,371-vertex game-ready mesh
under forty-three megabytes of 4K maps, which is twice the bunker for a thing
you hold in your hand, and it comes out at 7 MB — 4.8 since 2026-10-15, its colour maps as lossless WebP and the file
gzipped by `tools/glbquant.py`, the same pixels). Its stone's map carries a
real alpha and stays blended; its gold has none and is forced opaque.

This work is based on ["An Old Ring"](https://sketchfab.com/3d-models/an-old-ring-ea5e0c11f2e046c993239ea1a3efcad7)
by [Qifan Zhang](https://sketchfab.com/qifanzhang) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the Old Ring the trader
sells for four jars, one extra bar of health while worn (`assets/old-ring.glb`, exact:
all 19,092 triangles and its colour, metallic-roughness and normal maps, through
`tools/gltfpack.py` at 2048, 0.99 MB).

This work is based on ["Spinosaurus Tooth"](https://sketchfab.com/3d-models/spinosaurus-tooth-dcd10af830824313ac1836eef8518ccd)
by [ex_natura](https://sketchfab.com/ex_natura) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the Mutant Fang that
one in three of the beach's mutants leaves when it dies (`assets/fang.glb`,
through `tools/gltfpack.py --decimate 6000 --keep-uv --tex 512`: 370k triangles
in four chunks down to 6,000, 436 KB).

This work is based on ["Rida sidi ben ali Injured Walk"](https://sketchfab.com/3d-models/rida-sidi-ben-ali-injured-walk-04cabed5217a46f4aa75580b5643e740)
by [Rida.Sidi.Ben.Ali](https://sketchfab.com/Rida.Sidi.Ben.Ali) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — Ben Ali, sitting
against a tomb in the catacombs' lower vault (`assets/benali.glb`, through
`tools/gltfpack.py --tex 1024 --no-clips`, 0.83 MB). His wounds and his pose
are the game's; the man is the artist's.

This work is based on ["Espada Ensanguentada / Bloody Sword"](https://sketchfab.com/3d-models/espada-ensanguentada-bloody-sword-d34bc9af775f4e4983f7fb23382bd8e8)
by [ArtDan](https://sketchfab.com/artdan) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the Bloody Blade, Ben
Ali's sword, in the catacombs monster's back (`assets/bloody-blade.glb`, through
`tools/gltfpack.py --tex 1024 --normal-tex 1024`, all three of its maps kept,
1.03 MB).

This work is based on ["Cannabis Joint - Pre Rolled"](https://sketchfab.com/3d-models/cannabis-joint-pre-rolled-fc5daec8fc7f4fbf9424736fd4bcbdf0)
by [woddson](https://sketchfab.com/owenem01) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the Wax Spliff, in the
third cache, on the trader's table and in the crate on the keep's pier
(`assets/spliff.glb`, through `tools/gltfpack.py --tex 512 --normal-tex 512
--drop-mr`, 0.26 MB).

"Memory of grammy orc" (`assets/grammy-orc.jpg`) is the owner's own painting,
aged into a crumpled pocket photograph in the game at load.

"Sketch of Myles Jr." (`assets/myles-jr.jpg`, 640 × 512, 47 KB) is a pencil drawing supplied by the owner, aged into a
folded, foxed sheet of old paper in the game at load (nothing written on it).

The intro — `assets/intro-waves.mp4` (wave footage) and `assets/beachwalk-intro.m4a`
(the song) — was supplied by the owner.

This work is based on ["Portal"](https://sketchfab.com/3d-models/portal-3279b8d99fe244059c40a66e8aa39590)
by [DJMaesen](https://sketchfab.com/bumstrum) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the stone circle on the
sand a hundred metres past the cave (`assets/portal.glb`, through
`tools/gltfpack.py`; its spec-gloss material is rewritten to metallic-roughness,
which three r160 needs). The light turning over inside the ring is not the
model — it is built round it.

The courtyard on the other side of the portal (`assets/courtyard.glb`, packed by
`tools/undercroft_pack.py courtyard` with its walk grid inside it) — **SOURCE AND
LICENCE NOT RECORDED: fill in its author, link and licence before a release.**
Its rain is driven by the game, not by the model's own clip, which cannot survive
a world-space bake. (It replaced matiasmgru's "Scorched Dojo", `assets/dojo.glb`,
on 2026-09-17; that file was never loaded after and left the game on 2026-10-15,
so its credit went with it.)

This work is based on ["Fantasy Sea Keep"](https://sketchfab.com/3d-models/fantasy-sea-keep-daa54937ce844ed390101fa9318843ba)
by [JesseL](https://sketchfab.com/JesseL) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — where the fisherman's
boat takes you (`assets/keep.glb`, through `tools/undercroft_pack.py keep`: the
file untouched, every triangle and every map, with a storeyed walk grid inside
it). Its sky is painted by the game, because the pink evening in Sketchfab's
viewer is the viewer's own environment and not in the file.

This work is based on ["Medieval Tavern"](https://sketchfab.com/3d-models/medieval-tavern-2a1669778d1b4b27b899ff9f42b7438f)
by [Katydid](https://sketchfab.com/Katydid.) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the hall behind the sea
keep's door (`assets/tavern.glb`, through `tools/undercroft_pack.py tavern`: the
file untouched and unlit, every triangle and every map, with a storeyed walk grid
inside it). The chairs, the crate stair up to the tunnel and the shelf on the
gallery's back wall are the game's, in the file's own timber — the shelf splits
the one step in that building nothing can climb (5.30 to 7.42 over the flags,
against a jump that reaches 1.34) into two jumps of 1.06, so the bore is
reachable without carrying the plank up there.

This work is based on ["Wong- 3D Character Model (Rigged)"](https://sketchfab.com/3d-models/wong-3d-character-model-rigged-ab3eca7de3eb4ec38aaade89e73b4860)
by [davisthegamelord](https://sketchfab.com/davisthegamelord) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the barman in the tavern
(`assets/wong.glb`, through `tools/gltfpack.py`). He moves on Mixamo's Male
Locomotion Pack, retargeted (`assets/wong-moves.json`, `tools/ntar_moves.py`), and
fights with the pulls the knight and the red alien already carry — plus two of
the owner's own, Mixamo's "Ginga Sideways To Au" (his dodge) and "Flying Kick".

The drunk at his bar is the owner's own "Monster1_1" (`assets/drunk.glb`, through
`tools/drunk_pack.py`), on Mixamo's Male Drunk Pack retargeted the same way
(`assets/drunk-moves.json`); neither is redistributable.

"Samurai japanese free low-poly 3d model" by
[adrigon](https://www.cgtrader.com/adrigon) (CGTrader, free licence) — the man
who wants his sword back (`assets/samurai.glb`, through
`tools/samurai_pack.py`). He ships a Rigify control rig with 678 pose
constraints and exactly one animation, a 38-frame `Swing`. His move set - a
side cut, a rising kesa, a turning cut, a thrust and an overhead - is authored
in that packer instead. It is RETARGETED Mixamo animation now - eight clips
supplied by the owner (Great Sword Slash x2, Sword and Shield Slash, two
Kicks, Blocking, Crouching, Run), mapped onto his Rigify skeleton by
`tools/samurai_pack.py`, trimmed to the strike and measured for their
contact frames. The taunt, the stagger and the death stay authored. The
shipped swing ships under its own name and the
fight does not draw it, because it begins and ends in the artist's stance while
every authored swing begins and ends on the guard.

The Elden Ring katana animations (MCO/SCAR, for Skyrim) supplied alongside are
NOT in the build and cannot be: they are Havok spline-compressed `.hkx` and the
archive carries no skeleton, so the tracks are bare indices into a bone list
that is not there. Their annotation track IS readable, and the startup and
contact timings in `MUT_ATTACKS.s*` are taken from it.

This work is based on ["Old church modeling - Interior Scene"](https://sketchfab.com/3d-models/old-church-modeling-interior-scene-eb6cf543aa7d45e3acee49887ae3135c)
by [Aurélien Martel](https://sketchfab.com/aurelien_martel) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the church at the bottom of
it (`assets/church.glb`, same packer; its pews come out as forty breakable benches).

`assets/cave-ambience.m4a` is the owner's own recording — a 45-minute cave
ambience cut to a 75 s seamless loop. It plays in both tunnels and never in
the church, and it is not redistributable. (A bank of ten reverbed footfalls
from the same session shipped for a while and came back off on his word: the
undercroft already has a convolver on the sfx bus, and a recorded tail under
it was a room inside a room.)

The catacombs monster's voice is the owner's own three recordings, cut into
48 cues (`assets/cat-roar*`, `cat-tell*`, `cat-hurt*`, `cat-growl*`,
`cat-breath*`, `cat-feed1`, `cat-far*`, `cat-step*.m4a`): the far growls
heard from elsewhere in the place, his footfalls inside fifteen metres, and
the close set for the roar, the tell, the hurt, the breathing at a corner
and the feeding. None of it is redistributable.

This work is based on ["Tunnel"](https://sketchfab.com/3d-models/tunnel-5a1ce8da91684583a917b613a521161f)
by [local.yany](https://sketchfab.com/local.yany) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the tunnel you crawl
in through (`assets/tunnel.glb`, turned onto +x and scaled to metres and packed
with its walk by `tools/undercroft_pack.py`). It keeps its own rock map and its
own uvs; its spec-gloss materials are rewritten to metallic-roughness on the
way in, because three dropped that extension. It has standing water down the
middle of it, which is the floor you wade through — so the carve leaves it
alone, and it is lifted off black by hand because the grime pass lifts a
surface off its own map and the water has none. Its "Particles" tube — a
light-shaft for a scene with a sun in it — is dropped at pack time. (It
replaces Ant leader's "3DRT-uderground for game", which was the tunnel here
until Sep 2026.)

This work is based on ["Rock Mountain with cave realistic 85k by JJ"](https://sketchfab.com/3d-models/rock-mountain-with-cave-realistic-85k-by-jj)
(Sketchfab) — the rock outcrop at the foot of the sand wall, past the mutants,
with the cave mouth you crawl into (`assets/rockmouth.glb`, through
`tools/gltfpack.py`).

`assets/sol.glb` is the owner's own model — SOL, the robed figure in the gold
sun mask holding a bleeding heart, which stands on the undercroft church's
altar in a ring of lit candles. Packed by `tools/sol_pack.py` from `SOL.blend`
— the .blend and not the .fbx, because the heart carries a geometry-nodes
modifier and the eight daggers are parented to it, and none of that survived
the FBX export: measured, the heart came out at the figure's thighs instead of
in its hands. 205k faces down to 51k, 4096 maps down to 1024 colour/normal and
512 roughness, and every metallic map dropped (there is no environment map in
this game).

This work is based on ["The smile ( Rigged)"](https://sketchfab.com/3d-models/the-smile-rigged-6795ba0b406f4e61993fafebbb94ebd9)
by [Vertex Mercher](https://sketchfab.com/VertexMercher) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the tall one past the snorkeler.

This work is based on ["Character with animation"](https://sketchfab.com/3d-models/character-with-animation-31ea9ee9c82340bc8fd8da2343f9234d)
by [Yury Misiyuk](https://sketchfab.com/Tim0) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the Blue Blood
Dealer (`assets/dealer.glb`, built by `tools/dealer_pack.py`).

This work is based on ["Underground Bunker"](https://sketchfab.com/3d-models/underground-bunker-720d2958484345d7b535554e14122b5c)
by [Bohdan Lvov](https://sketchfab.com/ostapblendercg) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the bunker control
room (`assets/bunker.glb`, packed as an exact replica by `tools/bunker_pack.py`)
under the hatch between the snorkeler and the tall one.

This work is based on ["Survival Shovel"](https://sketchfab.com/3d-models/survival-shovel-143de1be88704810bd14f64cfed64bb7)
by [howittworks](https://sketchfab.com/howittworks) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the Military Shovel.

This work is based on ["Limule"](https://sketchfab.com/3d-models/limule-5014571bf8644b11b8c4f0d275a5d4aa)
by [Tavernier Amaury](https://sketchfab.com/svtavernier) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the horseshoe crab
you find in the wrack line and the one in the wreck's hold
(`assets/limule.glb`, through `tools/gltfpack.py --decimate 30000 --keep-uv`).

This work is based on ["bunk bed"](https://sketchfab.com/3d-models/bunk-bed-8b2a538ab53a4dc3816c8ca78e43ce5e)
by [Tomas Anglim](https://sketchfab.com/tomas.anglim.811) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the berths in the
wreck's crew space, packed into `assets/furniture.glb` with the wooden set
below by `tools/furniture_pack.py`.

The wooden furniture in the wreck — the tables, chairs, benches and barrels in
her hold and her quarters — is a set the owner supplied
(`assets/furniture.glb`, `tools/furniture_pack.py`).

The **sea chest** in her quarters is a Medieval Chest the owner supplied as a
.blend with its own 4K maps (`assets/chest.glb`, `tools/chest_pack.py`). The
artist modelled it in three pieces — a body, a lid and a padlock — which is
why its lid is hung on a real hinge rather than carved out of a solid, and the
hinge line is measured by the packer and written into the file.

The **Spare Peg** — the fisherman's other leg, and the one thrusting weapon in
the game — is a scan the owner supplied: The Egypt Centre's "Furniture Leg
(W2054a)", CC-BY-4.0, through `tools/gltfpack.py` (`assets/peg-leg.glb`,
`models/spare-peg.js`). A built peg stood there first and was deleted; this is
a real object with four thousand years of wear on it, which is a history a
lathe profile cannot carry. Which end is the foot and which is the broken top
is measured off the model rather than guessed, and the hand closes on the top
so that what arrives at the crosshair is the carved foot.

The **fishing rod** the Old Fisherman gives you for bringing it back (with his map
of his old fishing spot, a red X in the water past the five's fire, under the
leaning tree, where the fish school) is a scan — see the credit
below. Click to cast; hold the button to reel the float in, let go and it stops
where it is. (`models/fishing-rod.js`, the rod that was built before it, is no
longer used.)


The **katana's swing, block, hit, draw and parry sounds** are the owner's own
bounces — four swings and four blocks from Sekiro effects, four hits from a
royalty-free sword-slash pack, a draw and a parry — rotated at random where
there is more than one, and like `poise-broken.m4a` they are NOT
redistributable.

The **dojo fountain**, `fountain.m4a`, is a recording the owner supplied
("Small Fountain Nature Sound", a royalty-free effect). It ships as a 22 s
seamless loop cut from the steadiest stretch of it: the slow level drift
taken out so the loop does not pump, equal-power crossfaded end to head,
normalised to -3 dBFS because AAC overshoots on decode, and mono at 32 kHz
because there is no energy in it above 14 kHz. Check its own licence before
redistributing. The synthesised bed stays behind it as the fallback.

The **sewer**, the **wreck's timbers** and **her theme** are recordings the
owner supplied on 2026-10-16, cut by
`tools/sound_pack.py` (afconvert and plain Python): `sewer-bed.m4a` ("Sewer
Sound Effect", one 54.9 s period of a take that repeats, crossfaded into its
own continuation), `ship-creak-bed.m4a` ("Wood Creak On Old Ship Series", 48 s
of it, played a creak at a time), `wreck-theme.m4a` (his "ash guitars bass
loop reverse", its first 34 s faded into the lull it has there). The
two effects are royalty-free sound effects — check their own licences before
redistributing; the music is the owner's own and is not redistributable.

**Ring of Connection** — `assets/connection-ring.glb`. This work is based on
["Gold ring"](https://sketchfab.com/3d-models/gold-ring-d94897485aac4f09b7aab26353f97986)
by [Bladeblend](https://sketchfab.com/Blend3drender) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/). Every vertex and
triangle of it is kept; `tools/connection_ring_pack.py` only stores it smaller
(positions and normals as 16-bit across their own range, 16-bit indices, the
unused uvs dropped, gzipped): about 1 MB of source to 342 KB.

The **three break sounds** — `table-break.m4a`, `camera-break.m4a` and
`coat-break.m4a`, for the desk, the tripod camera and the coat stand — are
the owner's own bounces as well, and are NOT redistributable either. Each
one is the whole event: the synthesised stack it replaced stays behind it as
the fallback for the frames before the bank is off the network.

**Grass pack (lowpoly, game-ready)** — the grass on the headland.
["Grass pack (lowpoly, game-ready)"](https://sketchfab.com/3d-models/grass-pack-lowpoly-game-ready)
by [LOLIPOP](https://sketchfab.com/lolipop_1707), [CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/).


**(FREE) Realistic Rocks - Asset LowPoly** — the rock formations on the beach.

["(FREE) Realistic Rocks - Asset LowPoly"](https://sketchfab.com/3d-models/free-realistic-rocks-asset-lowpoly-6e02ec577b4a473fb173c54fd6eef62d)
by [Domenico Bianco - Pizza&Games](https://sketchfab.com/pizzaandgames),
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/).


**Stylised Rocks Asset Pack** — the stone wedged under the shipwreck, and the
rockfalls choking both flights of steps out of the dojo's courtyard. The MOSSY
set of the four, thirty-two rocks of it.

["Stylised Rocks Asset Pack"](https://sketchfab.com/3d-models/stylised-rocks-asset-pack-d17f102674e84593831f80bc4a451d4d)
by [Bl4ckGh0st](https://sketchfab.com/Bl4ckGh0st),
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/).


**Sea shell** — the shells on the wrack line, and the one you hold to your ear.

["Sea shell"](https://sketchfab.com/3d-models/sea-shell-742a5f4a7bc84abe8d0c645cdb411cc8)
by [blenderboom](https://sketchfab.com/blenderboom),
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/).


**Dock House - Stylized Wooden Pier** — the pier past the wreck until 2026-11-27 (still `assets/dock.glb`, no longer
loaded: the pier is built by `models/pier.js` on its footprint). Its rope on a peg is: `assets/dock-rope-model.glb`
(`tools/rope_pack.py`), hung on the shed's north wall.

["Dock House - Stylized Wooden Pier"](https://sketchfab.com/3d-models/dock-house-stylized-wooden-pier-4f0df975625a432c91f2685963d12500)
by [voyoo](https://sketchfab.com/voyoo),
[Sketchfab Standard](https://sketchfab.com/licenses) licence.


**Jewelery - Ring- Diamonds** — the Forgotten Wedding Ring, at the back of the
bore over the tavern's gallery.

["Jewelery - Ring- Diamonds"](https://sketchfab.com/3d-models/jewelery-ring-diamonds-24b406272bc74fdb8b38c4a16547f0b1)
by [Cécile Amstad](https://sketchfab.com/c.m.a),
[Sketchfab Standard](https://sketchfab.com/licenses) licence — shipped exact
(`assets/wedding-ring.glb`, through `tools/gltfpack.py --tex 2048 --normal-tex
1024`): all 3,702 triangles, all five materials and all sixteen of its maps, of
which five are a pure white base colour and four a flat normal. Its metal is
given the game's own night sky as an environment map, because a metal with
nothing to reflect renders black.


**BOUNTY HUNTER** — the Rude Trader, standing at the sand wall a little
short of the stone circle with his arms crossed, looking out at the water.
He has one glowstick and two bottles of water, and he wants blood jars for
them.

["BOUNTY HUNTER"](https://sketchfab.com/3d-models/bounty-hunter-1b78c05dd09245a9a2b2906e12b1dc08)
by [EZ-GAZI](https://sketchfab.com/EZ-GAZI),
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) —
`assets/trader.glb`, through `tools/gltfpack.py --tex 1024`: 4,818 triangles
and its six base-colour maps. Its file ships no clips, so the crossed arms
are composed onto the bind pose once at load.


**Pistol-Magnum** — the .44 he also has, for six blood jars, with three in
the cylinder. (The bigger pack is four jars and the extra ring slot six.) Right click aims down the sights,
left click fires, `R` reloads off a speedloader.

["Pistol-Magnum"](https://sketchfab.com/3d-models/pistol-magnum-9d5df42759444adaa4dfb3ae40155b1f)
by [Mozberg_log](https://sketchfab.com/mozberglog),
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — shipped exact
(`assets/magnum.glb`, through `tools/gltfpack.py --tex 2048 --quality 94`): all
6,372 triangles, its one material and its one map. The six loose rounds the file
draws beside the gun are lifted out of its mesh by index and become the
speedloader; nothing is modelled here.

The reload, the aim and the recoil are posed against
["Animated Magnum"](https://sketchfab.com/3d-models/animated-magnum-643b9d61ff49407b84ead78eaf815252)
by [JUST](https://sketchfab.com/teenjust500),
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — used as REFERENCE
only. None of that file ships in this game.

The **shot** is the owner's own recording ("44 Magnum Sound Effect Single
Shot"), trimmed of half a second of leading silence, faded and brought down
3.5 dB because it clipped (`assets/magnum-shot.m4a`). It is NOT
redistributable.

**The reloads' sounds** (`assets/reload/*.m4a`, 15 cuts, 183 KB) — both guns' reloads are recordings, cut beat by beat
by `tools/reload_sound_pack.py` from Pixabay sound effects (Pixabay Content License: free to use in a game, no
attribution required; the files may not be redistributed as standalone sounds): "Clean Revolver Reload",
"Rifle-or-shotgun-reload", "Shotgun reload sfx", "Shotgun shell ejection" and "Shells hitting ground (47)" by
freesound_community, and "shell load" and "shotgun close" (via Pixabay). The .44: the latch and crane, the brass going,
the rounds driven home, the cylinder shut. The sawn-off: the lever, the break, a shell dragged in and seated, the slam
shut. And on a hard floor, the cases and hulls landing. The modelled foley stays as the fallback (and for sand).


**The Sawed Off Shotgun** — the last thing the castle's trader sells, for ten
blood jars: four shots — both barrels loaded and two shells in the pack — and
after that ONE pair of loose shells for five jars, and no more. DJMaesen's
scanned sawn-off side-by-side (credits above); its gloved arms are in the file
but not shown, by the owner's word. Everything it does is its one clip — the trigger and the buck, breaking it open with the lever, the hulls
flicked out over your shoulder, one or two shells pushed home and the snap
shut, the draw up from under the frame, the breathing at rest, the carry
across the chest when you run. The aim is a shooter's: hold right-click and it
comes up into the middle in a fifth of a second, the bores on the view axis,
the eye just over the rib and the muzzle on the crosshair, the field of view
pulled in a tenth and the look slowed. The kick is a sawn-off's — the muzzle
thrown up half the screen from the hip, a quarter down the sights, the lens
punched, the whole thing back into you and settling in a third of a second.
Nine pellets a barrel; up close a charge takes a body apart, further out it
wounds and shoves. It is the crowd gun: everything in the open inside a cone
off the barrels (about 14° either side from the hip, out to 6.5 m) takes its
share of the charge, so three or four castle citizens coming at you shoulder
to shoulder go down to one barrel, thrown four to six metres and lifted off
their feet, in pieces. The shells in the shop and on the ground are the scan's
own. Its crack is the owner's .44 recording, pitched down, under a synthesised
blast. (The double built in code before it is still in `models/shotgun.js` for
the viewer.)

**The well** — on the dry sand a little toward the wall, and the tall one
stands on its sea side looking into it, until you are close enough to see
what he is; then he bolts for the sea, flat out, faster than anything else on
the beach.
It is a place of its own: from
seventy metres out the air closes in, and inside twenty-five there is nothing
but grey fog, banks of it drifting past, the moon and the sky gone, the sea
gone quiet under a low moan of wind, and the well standing dark in the middle
of it, 2.4 m across, a wall's height at the rim and the roof over your head (`WELL_S` 1.9 / `WELL_SY` 1.55,
`WELL_FOG_D`, `wellFog`, `wellBanks`). Walk up and the prompt is
"Look inside": you lean over the rim and down a round shaft of laid stone
that goes from moonlight into black, and for a while there is only the
shaft — the air in it, water dripping a long way down, grit falling — and
then a voice, up the stone: "Hey, I
fell." He fell coming back from the tavern, he says, couldn't pay his tab and
thought he'd fetch a few coins; the bartender is a good friend of his, name
of Stanley; nobody deserves this; and no, you shouldn't trust him. The lines
are the owner's own recording, played up the shaft. Every answer leaves you
the choice to LET HIM UP, or you can walk away. Let him up and the crank turns, the bucket goes down
on its rope, fading into the dark as it goes, and stops. Then the rope jerks, as if
taken, and something climbs it: strides on a rope, a creak at every one,
louder, for long enough to be sure. Black. And he is standing between you and
the well, the sea behind him, the lens on his face as if he had something to
say. He has nothing to say. He stands. Then he comes, faster than anything on
this beach, and he fights fast — never on all fours: two swipes and a
lunging third; a pounce from four or five metres off, off the ground and
down onto you with the swipe; a two-handed reach that, if it lands, HOLDS
you — you cannot walk, and he bites until you mash attack or E six times to
tear loose (which leaves him open) or he throws you down the sand; a dart
sideways out of your swing that comes straight back in from the side; and
now and then, out of reach, a scream before he comes. Every few seconds, if
he is not on you, he stops dead in his tracks, stands dead still, and comes
again. Killed, he goes down on the ragdoll like everything else. On the
table in the pavilion stands his photograph as he was: an old cabinet card
of a gaunt bald man in a white shirt, smiling. "Take the photograph" and it
is yours to hold and inspect — and the trader gives four jars for it. Once he is out, the well is only a well: "Look inside" leans you over the rim
and down the black bore again — nobody calls up it now — until you press E.
Kill
him and what he had in his fist is on the sand: the Pavilion key, which opens
the pavilion's gate as the snorkeler's does. Once he is up he stays up until
you kill him; the checkpoint is written as the tall one goes under the sea, before you have touched the well, so a death to the man from the well puts you back there.

**The Great Crab Call** — a pilgrim's horn of fired clay, dropped by the
marauder in the throne room when he dies (to the octopus ring's own sting). It
is the end of the walk: blow it from the lighthouse's gallery (hold it and
click, or use the light) and the call goes out over the sea, the water a
kilometre out begins to boil, and a horseshoe crab seven hundred metres across
lifts its shell out of the sea, the water pouring off it, the aurora behind it.
Then black, and "Walk Again". Blown anywhere else, it carries over the water
and nothing comes.

**Skull Key** — what lies between the candles in the catacombs' lower vault,
and the only thing that opens the barred door out of them.

["Skull Key"](https://sketchfab.com/3d-models/skull-key-4d37abaa44384adbabe7e579887033b7)
by [VISHNUGAMER](https://sketchfab.com/vishnujegan14),
[Sketchfab Standard](https://sketchfab.com/licenses) licence — shipped exact
(`assets/skull-key.glb`, through `tools/gltfpack.py --tex 2048 --normal-tex
1024 --quality 92`): all three of its meshes and all 256,688 triangles, with
its own colour, metal-rough and normal maps. Its metal wears the same night
sky the wedding ring does. (6.0 MB since 2026-10-15: normals and uvs as 16-bit, gzipped, by `tools/glbquant.py` —
rendered before and after, no pixel off by more than 1/255.)


**Medieval key (copper version)** — the key in the dock's crate.

["Medieval key (copper version)"](https://sketchfab.com/3d-models/medieval-key-copper-version-21595543c33a4150bc65d04e025aa84c)
by [Sousinho](https://sketchfab.com/sousinho),
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/).


**Low poly sand castle** — the castle the shovel is stuck in.

["Low poly sand castle"](https://sketchfab.com/3d-models/low-poly-sand-castle-b0fb3f4ec6d643b9b468cc7724b17f85)
by [assetfactory](https://sketchfab.com/assetfactory),
[Sketchfab Standard](https://sketchfab.com/licenses) licence.


**CRAB 001** — the crab that comes for you. Rigged by its author; the five
animation clips (`idle`, `walk`, `attack`, `stun`, `die`) are built here by
`tools/crab_anim.py`, with the attack authored against the game's own parry
timing.

["CRAB 001"](https://www.cgtrader.com/free-3d-models) by
[artofmickey](https://www.cgtrader.com/artofmickey), CGTrader free model.


**Screwdriver** — the one on the crate table by the drain's grate. "CC0 -
Screwdriver" (Sketchfab), CC0 — public domain, no attribution required; the
owner supplied it as `~/Desktop/Shipwreck/Screwdriver/`. `assets/screwdriver.glb`
is the 1k version laid along +X at 21 cm with its maps cut to 512 JPEG by
`tools/screwdriver_pack.py` (65 KB; the source is 2.4 MB).


**Bird collection** — the gulls over the wreck. The gull (`gull_Figur`) out
of a Cinema 4D bird-figurine collection the owner supplied
(`bird+collection.obj` with its `textures.zip`); its source and licence were
not recorded with it and should be filled in here. `assets/gull.glb` is that
one bird cut to 1.8k triangles, 256 px, with wing-beat shape keys, by
`tools/gull_pack.py`.


**moon** — the face of the moon in the sky. Only the model's map is used:
`assets/moon-map.jpg` is its 8192 × 4096 equirectangular map cut to 512 × 256
grey, read on the moon the sky already draws (its size, terminator, limb,
earthshine and halo as they were) and laid on the moon's own two colours.

This work is based on ["moon"](https://sketchfab.com/3d-models/moon-26cc0b7878bb4d919b68e2be399db466)
by [RenderX](https://sketchfab.com/RenderX) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/).


**Stylized Medieval Weapon Pack** — the castle men's swords and axes, and the
shields on the rare knights' backs (the pack's sheath is not used).
`assets/farm-weapons.glb` is three swords, three axes and three shields laid
on the game's weapon convention by `tools/weapons_pack.py`, 1.3k triangles
at most each, colour maps only at 512.

This work is based on ["Stylized Medieval Weapon Pack"](https://sketchfab.com/3d-models/stylized-medieval-weapon-pack-e88fb2f729ec4e80886ad8e8448d7476)
by [Atakhani](https://sketchfab.com/Atakhani) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/).


**Mutant 01** — the thing on the beach past the pavilion.

"Mutant 01" from CGTrader, supplied by the project owner: a rigged mesh, three
texture sets and seventeen authored animation clips. `assets/mutant.glb` is
built from its base mesh and eight of those clips by `tools/mutant_anim.py`.
Its licence is whatever the owner bought it under — check that before
redistributing this build with the model in it.


**Poise Broken** — the sound of a parry landing. An Elden Ring sound effect
(FromSoftware) supplied by the project owner for this personal build; it is
not covered by any open licence and must not be redistributed with the game.

**Paint can / metal impacts** — the sand shovel's block, and the Military
Shovel's block, light hits and heavy hit, are five impact samples the owner
supplied (`assets/block-sand.m4a`, `assets/block-military.m4a`,
`assets/military-light1.m4a`, `assets/military-light2.m4a`,
`assets/military-heavy.m4a`). They are not ours to
redistribute and are credited as such.


**Rusty Metal 02** — the rust on the ring.

[Rusty Metal 02](https://polyhaven.com/a/rusty_metal_02) by Poly Haven, CC0.

**Sand 03** — the beach and the sand wall (`assets/sand-diff.jpg`, `assets/sand-bump.jpg`, built by `tools/sand_pack.py`).

[Sand 03](https://polyhaven.com/a/sand_03) by Poly Haven, CC0.

**Tiles 130** — the crater the strong knight's slams leave in his court's paving (`assets/stk-crater.webp`, `assets/stk-crater-n.webp`, built by `tools/make_stk_crater.py`).

[Tiles 130](https://ambientcg.com/view?id=Tiles130) by ambientCG, CC0.

**Low Poly Night City Building Skyline** — the city over the sand wall (`assets/skyline.glb`).

This work is based on "[Low Poly Night City Building Skyline](https://sketchfab.com/3d-models/low-poly-night-city-building-skyline-b0035b8713b048bb8ddf311ee67c28c8)" by [99.Miles](https://sketchfab.com/99.Miles), licensed under [CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/).

**Umbra Marauder Rig** — the four-armed boss at the foot of the headland, where the whale's old door in the sand wall stood (`assets/umbra.glb`, packed with `tools/gltfpack.py` at its own 2048 textures). His combo is the owner's Mixamo "Dual Weapon Combo", retargeted by `tools/ntar_moves.py -- umbra` into `assets/umbra-moves.json`. Everything else he does — both walks, both runs, the strafes and side-steps, the dodge, the flinches, the parry reel and his four other blows — is authored in `main.js` (`authorUmbraOwn`) on his own stance; no other creature's clips are used on him.

This work is based on "[Umbra Marauder Rig](https://sketchfab.com/3d-models/umbra-marauder-rig-2d8b32f0864644b5980b81b571b1838f)" by [DM-913](https://sketchfab.com/SuperKapoo913), licensed under [CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/).

**Injured Run** — the rare flight of a nearly dead mutant. The owner's Mixamo "Injured Run", "Injured Run Left Turn" and "Injured Run Right Turn" (Adobe), retargeted onto the pack's own rig by `tools/ntar_moves.py -- mutant` into `assets/mutant-moves.json`.

**Human Rotten Limbs** — the leg the catacombs monster's young is eating, and the remains laid about the catacombs' floors (`assets/limbs.glb`, through `tools/gltfpack.py --tex 1024 --normal-tex 1024 --quality 86`).

This work is based on "[Human Rotten Limbs](https://sketchfab.com/3d-models/human-rotten-limbs-78bbce4856e744bd93a18028dd663077)" by [Dennis](https://sketchfab.com/dennis.hafemann), licensed under [CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/).

**The young one's eating and scream** — two recordings supplied by the owner ("Carnivorous Creature Eating Flesh Sound Effect", cut to a 34-second loop and brought up 22 dB, `assets/baby-eat.m4a`; "Scary Demon Scream Sound!", trimmed, `assets/baby-scream.m4a`). They are NOT redistributable.


**Octopus Ring** — the ring in the crate.

["Octopus Ring"](https://sketchfab.com/3d-models/octopus-ring)
by [Thunk3D scanner](https://sketchfab.com/Diana123456),
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/). (`assets/octopus-ring.glb`, every triangle; 7.6 MB since
2026-10-15: its normals as 16-bit and the file gzipped by `tools/glbquant.py` — no pixel off by more than 1/255.)


**Branche beach photogrametry** — the driftwood: the logs and roots along the beach and the piece you pick up.

["Branche beach photogrametry"](https://sketchfab.com/3d-models/branche-beach-photogrametry-72bace4925a74d0bad841323898fa475)
by [jonathan.imaginaire](https://sketchfab.com/jonathan.imaginaire),
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/). (`assets/driftwood.glb`, 2.0 MB: the wood cut out of the sand
it was scanned in and rebuilt as two pieces — the trunk alone and the whole root — with the scan's colour and relief
baked onto them, by `tools/driftwood_seg.py` and `tools/driftwood_bake.py` in Blender.)


**Procedural Eyes For Ray II** — the eyes down the pipe behind the drain gate.

["Procedural Eyes For Ray II"](https://sketchfab.com/3d-models/procedural-eyes-for-ray-ii)
by [ChamberSu1996](https://sketchfab.com/chambersu1996),
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/).


**Simple grass chunks** — the tufts growing in the pavilion's cracks.

["Simple grass chunks"](https://sketchfab.com/3d-models/simple-grass-chunks)
by [3dhdscan](https://sketchfab.com/3dhdscan),
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/).


**Animated Crab rigged FREE** — the enemy crab.

["Animated Crab rigged FREE"](https://sketchfab.com/3d-models/animated-crab-rigged-free-ca331da937b04b0f94b9245d5f2ac778)
by [TwilightFox](https://sketchfab.com/twilightfox), under the
[Sketchfab Standard licence](https://sketchfab.com/licenses) — commercial use
and derivative works allowed.

"Iron Juggernaut" by IronSpear — the armoured knight standing against the wall
to the left of the altar in the church (`assets/knight.glb`, through
`tools/knight_pack.py`). Its two UDIM texture tiles are packed side by side
into one atlas and every u halved, so the whole knight is three materials; its
metallic map is dropped, because a metal has no diffuse term and this game has
no environment map; and its occlusion is multiplied into its albedo, because
one directional light that is somewhere else entirely never shades a crease.
Its file ships six locomotion clips and NOT ONE SWING — the fight is authored
in code on the stance its own idle carries.

This work is based on ["Sewers - PSX"](https://sketchfab.com/3d-models/sewers-psx-e7600c588013491296a9959549fc4fce)
by [Elbolillo](https://sketchfab.com/Elbolilloduro) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the sewer under the
drain (`assets/sewer.glb`, `tools/sewer_pack.py`: the dozen kit pieces it is built
from, colour maps only, metalness off). The big tunnel's grates are the kit's own
small arched grate drawn out to the big tunnel's arch. Its colour maps also dress the
drainage tunnel home above it (`assets/sewer-tex/`, copied out of the glb by
`tools/sewer_tex.py`).

The **thing in the sewer's water** is the owner's "monster" model (`assets/sewer-monster.glb`,
`tools/sewer_monster_pack.py`: base colour 1024, normal 512, no clip — posed in the game), its sloshes, splash,
leap and the drip bed his recordings (`tools/sewer_monster_sound.py`: `sew-slosh1..8`, `sew-splash`, `sew-leap`,
`sew-drip-bed`; its breath, `sew-breath1..6`, from his "SEWER MONSTER BREATHING", and its death cry, `sew-death`, from his "SEWER MONSTER DEATH" — `tools/sewer_monster_voice.py`).

This work is based on ["Simple Generator(Fixed)"](https://sketchfab.com/3d-models/simple-generatorfixed-eda91f75faae470e8d6461e0e6fc86fa)
by [Blender3D](https://sketchfab.com/Blender3D) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the generator at the
sewer's dead end (`assets/sewer-generator.glb`, its 4K colour map cut to 512).

This work is based on ["Old lever"](https://sketchfab.com/3d-models/old-lever-f1075e12ba4a49368e0f29c62881ac73)
by [Gunnar Correa](https://sketchfab.com/gunnarcorrea) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the four levers on the
sewer's wall (`assets/sewer-lever.glb`).

This work is based on ["Hanging Light"](https://sketchfab.com/3d-models/hanging-light-d7ebaf7437274376ad2609a6323ad534)
by [s4306270](https://sketchfab.com/s4306270) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the lamps over the
levers and the generator (`assets/sewer-lamp.glb`).

"Old Electric Box" (https://sketchfab.com/3d-models/old-electric-box-2a358352430d491ab2ecf05e64391cb1)
by [DarwinDOS](https://sketchfab.com/darwin.art), under the
[Sketchfab Standard licence](https://sketchfab.com/licenses) — the electric box in
the sewer's flooded storeroom (`assets/sewer-box.glb`).

This work is based on ["Crow"](https://sketchfab.com/3d-models/crow-d5a9b0df4da3493688b63ce42c8a83e2)
by [Alexei Ostapenko](https://sketchfab.com/alexanders823) licensed under
[CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the crow on the pier's
seaward post (`assets/crow.glb`), and the giant one that takes Henry off the lighthouse's jetty.

This work is based on ["Old Furnace"](https://sketchfab.com/3d-models/old-furnace-7f607b4b0d514789b97270f83a6f4a93)
by Wacky licensed under [CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the stove in the wreck's quarters
(`assets/furnace.glb`, packed by `tools/furnace_pack.py`: its parts joined, 1.6 m tall, its maps cut to 128).

This work is based on ["Bucket"](https://sketchfab.com/3d-models/bucket-213625e02be24d16944aa4aa458bff5a)
by AJAY DHUNGANA licensed under [CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the wreck's buckets, on her
deck and by the stove (`assets/bucket.glb`, packed by `tools/prop_pack.py`).

This work is based on ["Rope LowPoly Model With Texture"](https://sketchfab.com/3d-models/rope-lowpoly-model-with-texture-15977d73f37b424fa02022fa0852f6fe)
by Md.saifulislam licensed under [CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the coils of line on the
wreck's deck (`assets/rope-coil.glb`, packed by `tools/prop_pack.py`).

This work is based on ["Lifebuoy"](https://sketchfab.com/3d-models/lifebuoy-b8fb44d8be5f48b2b44d6721c19ace24)
by [Gerhald](https://sketchfab.com/Gerhald) licensed under [CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) — the life ring
on the wreck's wheelhouse wall by its door (`assets/lifebuoy.glb`, packed by `tools/prop_pack.py`).

The crows at the dock (`assets/dock-crow-*.m4a`) are cut from the owner's own "Crow Sound Effect" recording.
- **Castle props**: "Southern Gothic Scene Props" (https://sketchfab.com/3d-models/southern-gothic-scene-props-b2191c2fd25541f1be5e2b756123d922) by PickledCactusAlan, and "Medieval Market Asset Pack" (https://sketchfab.com/3d-models/medieval-market-asset-pack-006ffc4ac5f34a1782f567b07e6605f2) by vmatthew, both CC-BY-4.0 — barrels, crates, sacks, carts, pots and produce through both castles and the throne room, all breakable (`assets/castle-props-a.glb`, `-b.glb`); and "Medieval Props" (https://sketchfab.com/3d-models/medieval-props-e69777fa47244434b337488b97cecd0e) by Daniel Vicente, CC-BY-4.0 — the first castle's two trees in their planters, its fountain, well, market stall, tub, pail, pots and bowls (`assets/castle-props-c.glb`).
