#!/usr/bin/env python3
"""The man from the well's borrowed moves -> assets/well-moves.json (gzipped, as the game stores every pack).

Nothing is retargeted here: the clips are lifted out of three packs the game already ships, each already in the
packer's own form (the rotation each Mixamo bone UNDERWENT, `tools/ntar_moves.py`), and renamed for him. The game puts
them on his rig with `ntarRetarget` through his `kind.rag`. The skrim's and the zombie pack's clips share Mixamo's rest
to the digit, so either can stand first (the first clip is the one the retarget aligns his bones by); the knight's jump
attack is an older pull, within a few degrees of it.

    python3 tools/well_moves.py
"""
import gzip, json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'well-moves.json')

# (pack, its clip, his name, [first frame, last frame) or None for all of it)
PICK = [
    ('skrim', 'walkL', 'strafeL', None),      # sideways, left: circling you
    ('skrim', 'walkR', 'strafeR', None),
    ('skrim', 'walkB', 'walkBack', None),     # walking backwards: off a string (`(WalkB|Back)$` is how the fight knows a clip already goes back)
    ('skrim', 'hitSF', 'wHitF', None),        # the small flinches, by the side the blow came from
    ('skrim', 'hitSB', 'wHitB', None),
    ('skrim', 'hitSL', 'wHitL', None),
    ('skrim', 'hitSR', 'wHitR', None),
    ('skrim', 'hitLF', 'wBigF', None),        # the stagger a heavy or a slam puts him in, by side
    ('skrim', 'hitLB', 'wBigB', None),
    ('skrim', 'hitLL', 'wBigL', None),
    ('skrim', 'hitLR', 'wBigR', None),
    ('demon', 'zAtk', 'wRake', None),         # both arms raking down
    ('demon', 'zAtkB', 'wRakeB', None),       # the second rake, the left hand back across
    ('demon', 'stumble', 'wStumble', (9, 60)),  # off balance after a pounce that found nothing (before he goes over)
    ('knight', 'kJump', 'wPounce', None),     # the Mutant Jump Attack: the crouch, the leap, the fists into the ground
]


def load(p):
    b = open(os.path.join(ROOT, 'assets', p + '-moves.json'), 'rb').read()
    return json.loads(gzip.decompress(b) if b[:2] == b'\x1f\x8b' else b)


def cut(C, i0, i1):
    C = dict(C)
    n = C['n']
    i1 = min(i1, n)
    C['d'] = {k: v[i0 * 4:i1 * 4] for k, v in C['d'].items()}
    C['hipY'] = C['hipY'][i0:i1]
    t0 = C['travel'][i0]
    C['travel'] = [[a - t0[0], b - t0[1]] for a, b in C['travel'][i0:i1]]
    C['n'] = i1 - i0
    C['dur'] = round((i1 - i0 - 1) / 30.0, 4)
    for k in ('hit', 'by', 'az', 'land'):
        C.pop(k, None)
    return C


def main():
    packs, out = {}, {'fps': 30, 'clips': {}}
    for p, src, as_, rng in PICK:
        if p not in packs:
            packs[p] = load(p)
        C = packs[p]['clips'][src]
        if rng:
            C = cut(C, *rng)
        C = dict(C)
        C['src'] = '%s:%s' % (p, C.get('src', src))
        out['clips'][as_] = C
    with open(OUT, 'wb') as f:
        f.write(gzip.compress(json.dumps(out, separators=(',', ':')).encode('utf-8'), 9, mtime=0))
    print('wrote %s: %d clips, %.1f KB' % (os.path.relpath(OUT, ROOT), len(out['clips']), os.path.getsize(OUT) / 1024))


main()
