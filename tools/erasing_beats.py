"""The crow's song, "erasing" (2026-11-28): where its booms fall, for the lightning (`ERASE_T0`, `ERASE_BAR` in main.js).

    afconvert -f WAVE -d LEI16@11025 -c 1 "<the owner's wav>" /tmp/a11.wav
    python3 -I tools/erasing_beats.py /tmp/a11.wav
    afconvert -f m4af -d aac -b 128000 -s 0 "<the owner's wav>" assets/erasing.m4a      (1.78 MB, 109.7 s, stereo)

Plain Python, no numpy: a two-pole lowpass at 110 Hz (the kick's band), its energy every 10 ms, an onset where it rises over
the last 40 ms. Read 2026-11-28: the song is level from the start (-12 dB every half second); the first boom at 14.18 s and
one every 3.4448 s after (a bar) to 100.31, each with a second, softer hit 0.2-0.3 s behind it. Loudness against the other
tracks: the whole file -10.2 dB (lighthouse -12.2, the whale's leaving -13.4), so ERASE_LEVEL 0.9 sits it with the whale's.
"""
import wave, array, math, sys
w = wave.open(sys.argv[1]); sr = w.getframerate(); a = array.array('h', w.readframes(w.getnframes()))
x = [v / 32768.0 for v in a]; n = len(x)
k = math.exp(-2 * math.pi * 110.0 / sr); y1 = y2 = 0.0; low = []
for v in x:
    y1 = (1 - k) * v + k * y1; y2 = (1 - k) * y1 + k * y2; low.append(y2)
h = sr // 100
E = [math.sqrt(sum(v * v for v in low[i:i + h]) / h) for i in range(0, n - h, h)]
on = [max(0.0, E[i] - max(E[max(0, i - 4):i] or [0])) for i in range(len(E))]
mx = max(on); last = -99
for i in range(1, len(on) - 1):
    if on[i] > 0.18 * mx and on[i] >= on[i - 1] and on[i] >= on[i + 1] and i - last > 15:
        last = i; print('%.2f s  onset %.2f  level %.3f' % (i / 100, on[i] / mx, E[i]))
