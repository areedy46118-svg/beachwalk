#!/usr/bin/env python3
"""THE STRONG KNIGHT'S VOICE (2026-12-12, the owner's seven bounces from "FARMER SOUND EFFECTS", "they are labeled"; they replace
the farmers' voice he borrowed, pitched down). Every take cut at its own silences, levelled and written as its own small file, the
way `farmer_voice_pack.py` does the farmers' — but each bounce with its own shortest silence, so a phrase or a laugh with a breath
in it stays one take.

    /usr/bin/python3 tools/stk_voice_pack.py "<Bounced Files folder>" [--dry]

  STRONG KNIGHT ATTACK SOUNDS                         -> assets/stk-attack{n}.m4a  a grunt on his blows        (`STK_VOX.swing`)
  STRONG KNIGHT TAKING DAMAGE SOUNDS                  -> assets/stk-hurt{n}.m4a    a blow landed on him        (`STK_VOX.hurt`)
  STRONG KNIGHT RARE PHRASES                          -> assets/stk-phrase{n}.m4a  only while his armour is whole (`STK_VOX.shout`)
  STRONG KNIGHT PHRASES WHEN EACH PART OF ARMOR ...   -> assets/stk-off{n}.m4a     a piece torn off him        (`STK_VOX.off`)
  STRONG KNIGHT DEATH SOUND                           -> assets/stk-die1.m4a       he goes down               (`STK_VOX.die`)
  STRONG KNIGHT AFTER KILLING THE PLAYER SOUND        -> assets/stk-kill1.m4a      over you, dead             (`STK_VOX.kill`)
  STRONG KNIGHT CUTSCENE SOUNDS                       -> assets/stk-cut-<beat>.m4a  his scene, in the order of the file (`stkCutVox`)

The cutscene bounce's eight sounds (measured, silences of 0.35 s at -42 dB) in order: 0.0-6.6, 7.6-9.9, 11.2-13.5 (the owner's
"at 10 secs": the man thrown into the heap), 15.2-20.3 (the laugh after; a breath at 15.2 kept with it), 23.3-26.3 (running at you
to kick), 28.7-33.0, 34.2-37.0 (the last: the stomp on Myles). The ones he did not place go to the beats they fall between.
"""
import os, re, subprocess, sys

SRC = sys.argv[1]
DRY = '--dry' in sys.argv
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(HERE), 'assets')
TMP = os.path.join('/tmp', 'stk_voice_pack')
os.makedirs(TMP, exist_ok=True)
NOISE = '-42dB'
PRE, POST = 0.04, 0.15
TARGET_RMS, PEAK_CEIL = -18.0, -1.5
B = 'STRONG KNIGHT '
SETS = [  # (bounce, stem, shortest silence between takes)
    (B + 'ATTACK SOUNDS', 'stk-attack', 0.22),   # (0.22: one 4.2 s take was two grunts 0.24 s apart)
    (B + 'TAKING DAMAGE SOUNDS', 'stk-hurt', 0.25),
    (B + 'RARE PHRASES', 'stk-phrase', 0.35),
    (B + 'PHRASES WHEN EACH PART OF ARMOR COMES OFF SOUNDS', 'stk-off', 0.35),
    (B + 'DEATH SOUND', 'stk-die', 9),
    (B + 'AFTER KILLING THE PLAYER SOUND', 'stk-kill', 9),
]
CUT = (B + 'CUTSCENE SOUNDS', [('open', 0.0, 6.57), ('reveal', 7.61, 9.95), ('throw', 11.20, 13.49), ('laugh', 15.24, 20.26),
                               ('kick', 23.34, 26.35), ('walk', 28.69, 33.02), ('stomp', 34.17, 37.0)])


def run(args):
    return subprocess.run(args, capture_output=True, text=True).stderr


def dur_of(err):
    m = re.search(r'Duration: (\d+):(\d+):([0-9.]+)', err)
    return float(m.group(1)) * 3600 + float(m.group(2)) * 60 + float(m.group(3))


def takes(path, sil):
    err = run(['ffmpeg', '-hide_banner', '-i', path, '-af', f'silencedetect=noise={NOISE}:d={sil}', '-f', 'null', '-'])
    starts = [float(x) for x in re.findall(r'silence_start: ([0-9.]+)', err)]
    ends = [float(x) for x in re.findall(r'silence_end: ([0-9.]+)', err)]
    dur = dur_of(err)
    segs = []
    if not starts or starts[0] > 0.08:
        segs.append((0.0, starts[0] if starts else dur))
    for e in ends:
        nxt = [s for s in starts if s > e]
        segs.append((e, nxt[0] if nxt else dur))
    segs = [(a, b) for a, b in segs if b - a > 0.12]
    out = []
    for i, (a, b) in enumerate(segs):
        lo = max(0.0, a - PRE, segs[i - 1][1] + 0.01 if i else 0.0)
        hi = min(dur, b + POST, segs[i + 1][0] - 0.01 if i + 1 < len(segs) else dur)
        out.append((lo, hi))
    return out


def levels(path, a, b):
    err = run(['ffmpeg', '-hide_banner', '-ss', f'{a:.3f}', '-to', f'{b:.3f}', '-i', path, '-af', 'volumedetect', '-f', 'null', '-'])
    return float(re.search(r'mean_volume: (-?[0-9.]+)', err).group(1)), float(re.search(r'max_volume: (-?[0-9.]+)', err).group(1))


def write(path, a, b, name):
    rms, pk = levels(path, a, b)
    gain = min(TARGET_RMS - rms, PEAK_CEIL - pk)
    d = b - a
    line = f'{name}: {a:.2f}-{b:.2f} s ({d:.2f}) rms {rms:.1f} pk {pk:.1f} -> gain {gain:+.1f} dB'
    if DRY:
        print(line); return
    wav = os.path.join(TMP, name + '.wav')
    af = f'volume={gain:.2f}dB,afade=t=in:d=0.005,afade=t=out:st={max(0, d - 0.04):.3f}:d=0.04'
    run(['ffmpeg', '-hide_banner', '-y', '-ss', f'{a:.3f}', '-to', f'{b:.3f}', '-i', path, '-ac', '1', '-ar', '44100', '-af', af, wav])
    m4a = os.path.join(OUT, name + '.m4a')
    subprocess.run(['afconvert', '-f', 'm4af', '-d', 'aac', '-b', '96000', wav, m4a], check=True)
    print(line + f', {os.path.getsize(m4a)} bytes')


for name, stem, sil in SETS:
    path = os.path.join(SRC, name + '.mp3')
    T = takes(path, sil)
    for i, (a, b) in enumerate(T, 1):
        write(path, a, b, f'{stem}{i}')
    print(name, '->', len(T), 'takes')
path = os.path.join(SRC, CUT[0] + '.mp3')
for beat, a, b in CUT[1]:
    write(path, max(0.0, a - PRE), b + POST, f'stk-cut-{beat}')
