#!/usr/bin/env python3
"""THE GUNS' RELOADS, FROM RECORDINGS (2026-12-10, the owner: "change the reload sounds for the pistol and shotgun with
something from the internet like call of duty or just realistic").

Cuts each beat of the two reloads out of real recordings (Pixabay, Pixabay Content License: free to use in a game, no
attribution required, not to be redistributed as standalone sound files), fades its ends, levels it to -3 dBFS (AAC
overshoots on decode) and writes mono 44.1 kHz AAC into assets/reload/. The game plays them through `gfPlay` in place
of the modelled foley of the same name (`GF_REC` in main.js); a beat with no file falls back to the model.

Sources go in incoming/reload-src/ (not in the repo), named as below:
  rev-clean.mp3      "Clean Revolver Reload"      pixabay.com/sound-effects/film-special-effects-clean-revolver-reload-6889/
  sg-rifle-or.mp3    "Rifle-or-shotgun-reload"    pixabay.com/sound-effects/film-special-effects-rifle-or-shotgun-reload-6787/
  sg-reload-sfx.mp3  "Shotgun reload sfx"         pixabay.com/sound-effects/film-special-effects-shotgun-reload-sfx-36524/
  sg-shell-load.mp3  "shell load"                 pixabay.com/sound-effects/film-special-effects-shell-load-87813/
  sg-close.mp3       "shotgun close"              pixabay.com/sound-effects/film-special-effects-shotgun-close-92204/
  sg-eject.mp3       "Shotgun shell ejection"     (hulls dropped on a hard floor)
  brass-ground.mp3   "Shells hitting ground (47)" pixabay.com/sound-effects/film-special-effects-shells-hitting-ground-47-27505/

The cut points were read off spectrograms (ffmpeg showspectrumpic) and an onset list, not by ear: `python3
tools/reload_sound_pack.py --list` prints each cut's length and level. Needs ffmpeg (with aac_at, i.e. on a Mac)."""
import os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'incoming', 'reload-src')
OUT = os.path.join(ROOT, 'assets', 'reload')

# name: (source, start s, end s, fade-in ms, fade-out ms)
CUTS = {
    # the .44 — one take of a revolver worked through its reload, cut at its own silences
    'mag-open':   ('rev-clean', 0.285, 0.665, 4, 40),     # the latch and the cylinder out on its crane: three clicks
    'mag-eject':  ('rev-clean', 0.745, 1.270, 4, 60),     # the rod, and the cases ringing as they go
    'mag-feed':   ('rev-clean', 1.495, 1.900, 4, 60),     # the rounds driven home (the hit 50 ms in: a beat's sound is ON its beat)
    'mag-shut':   ('rev-clean', 2.040, 2.470, 4, 70),     # the cylinder into the frame, and the latch
    # the sawn-off
    'sg-lever':   ('sg-rifle-or', 0.070, 0.360, 3, 80),   # the top lever thumbed across
    'sg-break':   ('sg-rifle-or', 0.685, 0.990, 4, 60),   # the barrels dropping open
    'sg-slide':   ('sg-reload-sfx', 0.335, 0.505, 12, 30),  # a shell dragged down the bore
    'sg-seat':    ('sg-shell-load', 0.090, 0.600, 4, 80),   # and home against the breech
    'sg-shut':    ('sg-close', 0.035, 0.710, 2, 120),     # slammed shut
    # what lands on a hard floor (sand keeps the modelled whisper)
    'hull-hard1': ('sg-eject', 1.115, 2.200, 3, 150),
    'hull-hard2': ('sg-eject', 2.745, 3.900, 3, 150),
    'hull-hard3': ('sg-eject', 6.555, 7.500, 3, 150),
    'brass-hard1': ('brass-ground', 3.755, 4.600, 3, 150),
    'brass-hard2': ('brass-ground', 12.450, 13.400, 3, 150),
    'brass-hard3': ('brass-ground', 7.915, 8.950, 3, 150),
}


def run(args):
    return subprocess.run(args, capture_output=True, text=True)


def peak_db(path, extra):
    r = run(['ffmpeg', '-hide_banner', '-i', path, '-af', extra + ',volumedetect', '-f', 'null', '-'])
    m = re.search(r'max_volume: (-?[\d.]+) dB', r.stderr)
    return float(m.group(1)) if m else 0.0


def main():
    os.makedirs(OUT, exist_ok=True)
    total = 0
    for name, (src, t0, t1, fi, fo) in CUTS.items():
        p = os.path.join(SRC, src + '.mp3')
        if not os.path.exists(p):
            print('missing source', p); continue
        d = t1 - t0
        chain = (f'atrim={t0}:{t1},asetpts=PTS-STARTPTS,aresample=44100,pan=mono|c0=0.5*c0+0.5*c1'
                 if run(['ffprobe', '-v', 'quiet', '-show_entries', 'stream=channels', '-of', 'csv=p=0', p]).stdout.strip() == '2'
                 else f'atrim={t0}:{t1},asetpts=PTS-STARTPTS,aresample=44100')
        chain += f',highpass=f=60,afade=t=in:d={fi / 1000},afade=t=out:st={d - fo / 1000}:d={fo / 1000}'
        gain = -3.0 - peak_db(p, chain)
        out = os.path.join(OUT, name + '.m4a')
        if '--list' not in sys.argv:
            for _ in range(4):               # what matters is the DECODED peak: a hard transient comes back over what went in
                r = run(['ffmpeg', '-hide_banner', '-y', '-i', p, '-af', chain + f',volume={gain:.2f}dB', '-c:a', 'aac_at', '-b:a', '128k', '-ac', '1', out])
                if r.returncode: break
                over = peak_db(out, 'anull') + 2.5
                if over <= 0: break
                gain -= over + 0.3
            if r.returncode:
                print('FAILED', name, r.stderr[-300:]); continue
            total += os.path.getsize(out)
        print(f'{name:12s} {src:14s} {t0:6.3f}-{t1:6.3f}  {d * 1000:5.0f} ms  gain {gain:+5.1f} dB')
    if total:
        print(f'{len(CUTS)} cuts, {total / 1024:.0f} KB in assets/reload/')


if __name__ == '__main__':
    main()
