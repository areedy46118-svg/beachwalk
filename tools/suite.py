#!/usr/bin/env python3
"""THE WHOLE GAME CHECKED, ONE COMMAND (2026-11-28, the owner: "Build the suite").

Every check is one of the game's own probes in a headless Chrome of its own (never the owner's pane or save), run ONE AT A TIME
(three at once ran the Mac out of memory, 2026-11-18), each on a fresh port, and judged by a rule on what it printed. At the end, a
table: PASS, FAIL, KNOWN (a problem already written down, still there — not counted as a failure unless it got worse), or BROKE (the
probe itself never finished). The exit code is the number of FAILs and BROKEs.

    python3 tools/suite.py                 # all of it (about 35 minutes)
    python3 tools/suite.py --quick         # no music, no frame timing (about 12 minutes)
    python3 tools/suite.py blows doors     # only these, by name
    python3 tools/suite.py --list          # the checks and what each one asks

Each probe's whole output is kept in the run's folder (printed at the start) — `<name>/chrome.err`, its [PB] lines in `<name>.txt`.
"""
import os, re, subprocess, sys, time, random

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def nums(pat, text, cast=float):
    return [cast(m) for m in re.findall(pat, text)]


# ---- the rules: each takes the probe's [PB] text and returns (status, one line saying why)
def r_music(t):
    ok, bad = re.findall(r'\[MT\] (\S+) PASS', t), re.findall(r'\[MT\] (\S+) FAIL', t)
    if bad: return 'FAIL', 'failed: ' + ', '.join(bad)
    if len(ok) < 18: return 'FAIL', f'{len(ok)}/18 scenarios reported'
    return 'PASS', f'{len(ok)}/18 pieces of music play where they should'


def r_blows(t):
    m = nums(r'(?:round|boot|blade|round again): hips moved ([\d.]+) m', t)
    if 'a Jolt body true' not in t: return 'FAIL', 'the corpse was not a Jolt body'
    if len(m) < 4: return 'FAIL', f'{len(m)}/4 blows measured'
    if min(m) < 0.1: return 'FAIL', f'a blow on a lying body moved it {min(m):.2f} m (round, boot, blade, round: {m})'
    return 'PASS', f'round, boot, blade, round on a corpse moved it {", ".join(f"{x:.2f}" for x in m)} m'


def r_sand(t):
    line = next((l for l in t.splitlines() if 'THE HEIGHT FIELD:' in l or 'THE MESH:' in l), '')
    if not line: return 'FAIL', 'no result'
    never, nobody = line.count('never slept'), line.count('no body')
    low = nums(r'lowest joint (-?[\d.]+)', line)
    if len(low) < 4: return 'FAIL', f'only {len(low)}/7 men left a body to measure'
    if never: return 'FAIL', f'{never} bodies never came to rest in 6 s'
    if min(low) < -0.08: return 'FAIL', f'a joint {min(low):.2f} m into the sand'
    return 'PASS', f'{len(low)} bodies on the sand all came to rest, deepest joint {min(low):.2f} m' + (f' ({nobody} men died without a body to measure)' if nobody else '')


def r_throw(t):
    m = re.search(r'THROW \w+ JOLT: (\d+) throws, (\d+) went through', t)
    if not m: return 'FAIL', 'no result'
    n, th = int(m.group(1)), int(m.group(2))
    return ('PASS' if th <= 4 else 'FAIL'), f'{th}/{n} stones thrown at the sewer walls went through (was 2; 39 without Jolt)'


def r_body(t):
    """What a kicked body DOES is judged (stones moved, the crate broken). Whether it is still a Jolt body at the end of the 4 s is not:
    a body the game has let go of as it lies reads false there, and it flipped between runs with the same stones and crate."""
    m = re.search(r'BODY beach JOLT: jolt body (\w+) \| stones moved \[([^\]]*)\] \| the crate (\w+)', t)
    if not m: return 'FAIL', 'no result'
    moved = [float(x) for x in m.group(2).split(',') if x]
    if not any(x > 0.05 for x in moved) and m.group(3) != 'BROKE': return 'FAIL', 'a body kicked into stones and a crate moved nothing'
    return 'PASS', f'a body kicked into stones and a crate: stones {moved}, crate {m.group(3).lower()}'


def r_float(t):
    m = re.search(r'FLOAT JOLT: .*?lowest (-?[\d.]+) m.*?freed (\w+)', t)
    if not m: return 'FAIL', 'no result'
    low, freed = float(m.group(1)), m.group(2)
    if low > 0.6 or freed != 'false': return 'FAIL', f'a body in the keep\'s sea went {low} m under (freed {freed}); it should float'
    return 'PASS', f'a body kicked into the keep\'s sea floats ({low} m under at worst)'


def r_pav(t):
    m = re.search(r'KICKED: (\d+), hips inside the wall (\d+)', t)
    if not m: return 'FAIL', 'no result'
    return ('PASS' if m.group(2) == '0' else 'FAIL'), f'{m.group(2)}/{m.group(1)} farmers kicked at the pavilion wall ended inside it'


def r_doors(t):
    m = re.search(r'(\d+) throws at doors, (\d+) through', t)
    if not m: return 'FAIL', 'no result'
    return ('PASS' if m.group(2) == '0' else 'FAIL'), f'{m.group(2)}/{m.group(1)} things thrown at the tavern\'s shut doors went through'


def r_tumble(t):
    m = re.search(r'PILE of 5: bottoms over the drawn ground \[([^\]]*)\].*?under the ground (\d+)', t)
    one = re.search(r'ONE: .*?went ([\d.]+) m', t)
    if not m: return 'FAIL', 'no result'
    b = [float(x) for x in m.group(1).split(',')]
    if min(b) < -0.05: return 'FAIL', f'a stone dropped on the beach rests {min(b):.2f} m into the sand'
    return 'PASS', f'stones roll ({one.group(1) if one else "?"} m) and rest on the sand (bottoms {b})'


def r_dojo(t):
    m = re.search(r'thrown (\d+) \| whole body through a wall (\d+)', t)
    if not m: return 'FAIL', 'no result'
    n, thrown = int(m.group(2)), int(m.group(1))
    if thrown < 4: return 'FAIL', f'only {thrown} kicks found a wall to aim at'
    return ('PASS' if n == 0 else 'FAIL'), f'{n}/{thrown} kicked bodies through a dojo wall (leaf cards are not walls, 2026-11-28)'


def r_pavin(t):
    m = re.search(r'PAVILION ENTERED: (\d+) of 4', t)
    if not m: return 'BROKE', 'no result line'
    n = int(m.group(1))
    return ('PASS' if n == 4 else 'FAIL'), f"from the owner's spot at the open gate, {n} of 4 walks got in at the door (2026-11-29)"

def r_swing(t):
    m = re.search(r'SWING SHOWN: (\w+)', t)
    if not m: return 'BROKE', 'no result line'
    return ('PASS' if m.group(1) == 'yes' else 'FAIL'), "Elvedor's swing is shown when you walk up to his yard in a real game (dev off)"

def r_tv2(t):
    m = re.search(r'TV CHANNELS: (\w+)', t)
    if not m: return 'BROKE', 'no result line'
    return ('PASS' if m.group(1) == 'ok' else 'FAIL'), "the house TV: his show, E for the day-beach tape, E off" if m.group(1) == 'ok' else t[t.find('TV CHANNELS'):][:120]

def r_dig(t):
    m = re.search(r'HOLES STAY DUG: (\w+)', t)
    if not m: return 'BROKE', 'no result line'
    if m.group(1) == 'ok': return 'PASS', 'the holes you dig stay dug: kept, the nearest drawn as you walk, and back after a load'
    return 'FAIL', ' | '.join(x[5:120] for x in re.findall(r'\[PB\] .*', t)[:6])

def r_fish(t):
    m = re.search(r'FISHING SPOT ACHIEVEMENT: (\w+)', t)
    if not m: return 'FAIL', 'no result'
    return ('PASS' if m.group(1) == 'ok' else 'FAIL'), ('"Find the fishing spot" pops up once, only in the X\'s water, and saves' if m.group(1) == 'ok' else re.search(r'\[PB\] dry sand.*', t).group(0)[5:200])


def r_keys(t):
    m = re.search(r'KEYS WITH A FULL PACK: (\w+)', t)
    if not m: return 'FAIL', 'no result'
    a = re.search(r'key pickups in the world and stand-ins: (\d+), refused with the pack full (\d+).*?other pickups refused (\d+)/(\d+)', t)
    b = re.search(r'key items taken: (\d+)/(\d+)', t)
    why = (f'pack full: {a.group(2)}/{a.group(1)} key pickups refused, {b.group(1)}/{b.group(2)} keys onto the chain, '
           f'other pickups still refused {a.group(3)}/{a.group(4)}') if a and b else m.group(0)
    return ('PASS' if m.group(1) == 'ok' else 'FAIL'), why


def r_frames(t):
    lines = [l for l in t.splitlines() if re.search(r'\d+ frames \| median', l)]
    if not lines: return 'FAIL', 'no result'
    over = sum(int(x) for x in re.findall(r'over 33 ms (\d+)', t))
    worst = max(float(x) for x in re.findall(r'worst ([\d.]+) \|', ' '.join(lines)))
    med = [float(x) for x in re.findall(r'median ([\d.]+) ms', ' '.join(lines))]
    if over: return 'FAIL', f'{over} frames over 33 ms (worst {worst} ms)'
    return 'PASS', f'no frame over 33 ms; medians {", ".join(f"{x:g}" for x in med)} ms, worst {worst} ms'


def r_walkin(t):
    """Jolt's own share of walking up (the gather a frame, a slab a frame) is judged; the whole frame is reported. The probe jumps 120 m
    in one frame to get within reach, and the place's drawing then shows for the first time — a jump no walk makes (an island frame of
    41 ms with Jolt's part of it 3.4)."""
    rows = re.findall(r'\[PB\] (\w+): (ready|NOT READY|NO MESH)[^|]*\|.*?worst ([\d.]+), over 16.7 ms (\d+), over 33 ms (\d+) \| the gather \(moreTick\) [^|]*?worst ([\d.]+) ms[^|]*\| slabs [^|]*?worst ([\d.]+) ms', t)
    if len(rows) < 3: return 'FAIL', f'{len(rows)}/3 places measured'
    bad = [r for r in rows if r[1] != 'ready' or float(r[5]) > 8 or float(r[6]) > 8]
    msg = ', '.join(f'{r[0]} {max(float(r[5]), float(r[6])):.1f}' for r in rows)
    fr = ', '.join(f'{r[0]} {r[2]}' for r in rows)
    return ('FAIL' if bad else 'PASS'), f'walking up to the pavilion, house, island — Jolt\'s worst in a frame {msg} ms (whole frames, after a jump: {fr} ms)'


def r_tip_title(t):
    if 'display none' in t: return 'PASS', 'no tip on the title\'s load'
    return 'FAIL', 'a tip shows on the title\'s load'


def r_tip_load(t):
    m = re.search(r'resuming: tip "(.*?)" \| display (\w+)', t)
    if not m: return 'FAIL', 'no result'
    if m.group(2) != 'block' or not m.group(1).startswith('Tip:'): return 'FAIL', f'checkpoint load: "{m.group(1)}" display {m.group(2)}'
    return 'PASS', f'checkpoint load shows "{m.group(1)}"'


# name, what it asks, the probe (a tools/probe.sh scenario, or 'music'), seconds it may take, the rule, quick?
CHECKS = [
    ('tips-title', 'no tip on the title screen\'s load', 'evalFile&f=/tools/loadtip.js&as=title', 200, r_tip_title, True),
    ('tips-load', 'a "Tip:" on a checkpoint\'s load', 'evalFile&f=/tools/loadtip.js&as=resuming', 200, r_tip_load, True),
    ('keys', 'picking up a key with a full pack: never "Inventory Full"', 'evalFile&f=/tools/keysfull.js', 300, r_keys, True),
    ('blows', 'a round, the boot, a blade on a body already lying (Jolt) moves it', 'evalFile&f=/tools/jragblow.js&room=tav', 900, r_blows, True),
    ('sand', 'bodies killed on the beach come to rest on the sand, not in it', 'evalFile&f=/tools/jragblow.js&room=beach&men=7', 900, r_sand, True),
    ('throws', 'stones thrown at the sewer\'s walls stay out of them', 'evalFile&f=/tools/joltuse.js&room=sew&part=throw', 900, r_throw, True),
    ('bodies-props', 'a body kicked into stones and a crate moves them', 'evalFile&f=/tools/joltuse.js&room=beach&part=body', 900, r_body, True),
    ('float', 'a body in the keep\'s sea floats', 'evalFile&f=/tools/joltuse.js&room=keep&part=float', 900, r_float, True),
    ('pavilion', 'farmers kicked at the pavilion wall stay outside it', 'evalFile&f=/tools/pavkick.js', 900, r_pav, True),
    ('doors', 'things thrown at the tavern\'s shut doors stop', 'evalFile&f=/tools/jdoortest.js&room=tav', 900, r_doors, True),
    ('stones', 'stones roll and rest on the sand', 'evalFile&f=/tools/jproptumble.js&room=beach', 900, r_tumble, True),
    ('dojo', 'kicked bodies stay out of the dojo\'s walls', 'evalFile&f=/tools/bodysweep.js&room=dojo&n=16', 900, r_dojo, True),
    ('pav-in', 'walking into the pavilion through its open gate', 'evalFile&f=/tools/pavspot.js&gone=1', 300, r_pavin, True),
    ('swing', "Elvedor's swing, walked to as a game", 'evalFile&f=/tools/swingreal.js', 420, r_swing, True),
    ('house-tv', "the house TV's second channel (the beach tape)", 'evalFile&f=/tools/housetv2.js', 600, r_tv2, False),
    ('dig-keep', 'the holes you dig stay dug, and come back after a load', 'evalFile&f=/tools/digkeep.js', 300, r_dig, True),
    ('fish-ach', '"Find the fishing spot" when the float lands in the X\'s water', 'evalFile&f=/tools/fishach.js', 300, r_fish, True),
    ('walk-in', 'walking up to the pavilion, house and island never stalls', 'evalFile&f=/tools/jwalkin.js', 900, r_walkin, True),
    ('frames-idle', 'standing on the beach, in the keep, in the tavern', 'evalFile&f=/tools/jperf.js&scene=idle', 900, r_frames, False),
    ('frames-beach', 'a fight on the beach: kills, kicks, a crate, throws, rounds', 'evalFile&f=/tools/jperf.js&scene=beach', 900, r_frames, False),
    ('frames-tavern', 'a fight in the tavern', 'evalFile&f=/tools/jperf.js&scene=tav', 900, r_frames, False),
    ('frames-keep', 'the keep with every store broken at once', 'evalFile&f=/tools/jperf.js&scene=keep', 900, r_frames, False),
    ('frames-fort', 'the first castle\'s fight', 'evalFile&f=/tools/jperf.js&scene=fort', 900, r_frames, False),
    ('music', 'every piece of the owner\'s music through its real trigger', 'music', 1400, r_music, False),
]


def headless_busy():
    return subprocess.run(['pgrep', '-qf', '--', '--headless=new']).returncode == 0


def free_port():
    """A port nothing is listening on. (A random one in 4900-5800 hit 5000 — macOS's AirPlay Receiver — and the probe's page never
    loaded: 'blows' BROKE after 915 s, 2026-11-28.)"""
    import socket
    for _ in range(200):
        p = random.randint(4300, 4899)
        if p in (5000, 7000): continue
        with socket.socket() as so:
            try: so.bind(('127.0.0.1', p)); return p
            except OSError: continue
    return 4351


def run_one(name, scen, wait, out):
    d = os.path.join(out, name); os.makedirs(d, exist_ok=True)
    if scen == 'music':
        p = subprocess.run(['sh', 'tools/musictest.sh', d], cwd=ROOT, capture_output=True, text=True, timeout=wait + 120)
        return p.stdout + p.stderr
    env = dict(os.environ, PB_PORT=str(free_port()), PB_WAIT=str(wait))
    p = subprocess.run(['sh', 'tools/probe.sh', scen, d], cwd=ROOT, env=env, capture_output=True, text=True, timeout=wait + 120)
    return p.stdout + p.stderr


def main(argv):
    if '--list' in argv:
        for c in CHECKS: print(f'{c[0]:14} {"" if c[5] else "(full only) "}{c[1]}')
        return 0
    quick = '--quick' in argv
    only = [a for a in argv if not a.startswith('--')]
    todo = [c for c in CHECKS if (c[0] in only if only else (c[5] or not quick))]
    if only and len(todo) != len(only): print('unknown check:', ', '.join(set(only) - {c[0] for c in todo})); return 2
    out = os.environ.get('SUITE_OUT') or f'/tmp/bw-suite-{time.strftime("%Y%m%d-%H%M%S")}'
    os.makedirs(out, exist_ok=True)
    print(f'{len(todo)} checks, one at a time; everything they print is kept in {out}', flush=True)
    if headless_busy(): print('(another headless Chrome is running: each check waits its turn)', flush=True)
    rows, t_all = [], time.time()
    for name, what, scen, wait, rule, _ in todo:
        t0 = time.time()
        try:
            txt = run_one(name, scen, wait, out)
            open(os.path.join(out, name + '.txt'), 'w').write(txt)
            done = '[MT] DONE' in txt if scen == 'music' else '[PB] DONE' in txt
            fail = re.search(r'\[PB\] FAILED (.*)', txt)
            if fail: st, why = 'BROKE', 'the probe threw: ' + fail.group(1)[:140]
            elif not done: st, why = 'BROKE', 'the probe never finished (see its chrome.err)'
            else: st, why = rule(txt)
        except subprocess.TimeoutExpired: st, why = 'BROKE', f'took longer than {wait} s'
        except Exception as e: st, why = 'BROKE', f'{type(e).__name__}: {e}'
        rows.append((name, st, why, time.time() - t0))
        print(f'  {st:5}  {name:14} {why}  ({time.time() - t0:.0f} s)', flush=True)
    bad = [r for r in rows if r[1] in ('FAIL', 'BROKE')]
    summ = [f'{len(rows) - len(bad)} of {len(rows)} fine ({sum(r[1] == "KNOWN" for r in rows)} known issues), {time.time() - t_all:.0f} s'] + \
           [f'{r[1]:5}  {r[0]:14} {r[2]}' for r in rows]
    open(os.path.join(out, 'summary.txt'), 'w').write('\n'.join(summ) + '\n')
    print('\n' + summ[0] + ('' if not bad else ' — NOT FINE: ' + ', '.join(r[0] for r in bad)))
    return len(bad)


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
