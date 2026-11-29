"""The owner's wave recordings and his bowling strike cut into game assets (2026-11-27: "use these wave crashing sounds for
the sounds in game of the waves crashing and capping on shore"; "add this bowling strike sound effect to the puppet fight in
the basement but have it be super rare").

    python3 -I tools/wave_sounds.py <dir holding the four mp3s>

No ffmpeg and no numpy here (as `tools/elec_sound.py`): `afconvert` decodes and encodes, everything between is plain Python
on 16-bit PCM. Loudness was read in quarter seconds first (the crashes stand 8-15 dB over the wash):
  Spectacular Crashing Waves on Rocky Shore!   10.0 s: a big break 0.5-2.3 s, its roar dying away after
  ASMR Ocean Waves Foaming on Rocks            16.0 s: breaks at 3.5-5.8 and 7.2-7.8, foam fizzing between
  Powerful Ocean Surf Crashing on Rocks        29.2 s: one 7 s clip four times over, a sharp hit at 4.25 s then its wash
  sound-effect-for-editing (a bowling strike)   5.9 s: the ball rolls from 0.8, the pins go at 3.25, rattle to 5.3

  assets/wave-crash1..4.m4a   whole breaks (3-4.4 s), a hand of lead-in, 0.6 s out: big (1), two middling (2, 3), sharp (4)
  assets/wave-lap1..2.m4a     the foam and the dying roar: a small wave on a stone
  assets/pup-strike.m4a       the pins going down and their rattle, 3.0-5.7 s
Mono (the game places them), each levelled to one RMS over its loudest second, peaks held to -3 dBFS.
"""
import array, math, os, subprocess, sys, tempfile, wave

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(HERE, '..', 'assets')
SRC = sys.argv[1]
SR = 44100
tmp = tempfile.mkdtemp()


def decode(name):
    out = os.path.join(tmp, 'd%d.wav' % abs(hash(name)))
    subprocess.run(['afconvert', '-f', 'WAVE', '-d', 'LEI16@%d' % SR, '-c', '1', os.path.join(SRC, name), out], check=True)
    w = wave.open(out); a = array.array('h', w.readframes(w.getnframes()))
    return [x / 32768.0 for x in a]


def cut(s, t0, t1, fin=0.008, fout=0.6):
    a = s[int(t0 * SR):int(t1 * SR)]
    n_in, n_out = int(fin * SR), int(fout * SR)
    for i in range(min(n_in, len(a))): a[i] *= i / n_in
    for i in range(min(n_out, len(a))): a[-1 - i] *= (i / n_out) ** 1.5
    return a


def loud_rms(a):
    win, best = SR, 0.0
    for i in range(0, max(1, len(a) - win), SR // 10):
        seg = a[i:i + win]; r = math.sqrt(sum(x * x for x in seg) / max(1, len(seg))); best = max(best, r)
    return best or 1e-6


def encode(a, dst, target=0.16, kbps=96):
    k = target / loud_rms(a)
    peak = max(abs(x) for x in a) * k
    if peak > 0.708: k *= 0.708 / peak
    pcm = array.array('h', (int(max(-32767, min(32767, round(x * k * 32767)))) for x in a))
    wav = os.path.join(tmp, os.path.basename(dst) + '.wav')
    w = wave.open(wav, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close()
    subprocess.run(['afconvert', '-f', 'm4af', '-d', 'aac', '-b', str(kbps * 1000), wav, dst], check=True)
    print(os.path.basename(dst), '%.2f s' % (len(a) / SR), os.path.getsize(dst), 'bytes')


spec = decode('Spectacular Crashing Waves on Rocky Shore!.mp3')
asmr = decode('ASMR Ocean Waves Foaming on Rocks (No Talking).mp3')
powr = decode('Powerful Ocean Surf Crashing on Rocks — Real Wave Sound #Shorts.mp3')
bowl = decode('sound-effect-for-editing.mp3')
encode(cut(spec, 0.25, 4.6), os.path.join(ASSETS, 'wave-crash1.m4a'))
encode(cut(asmr, 3.15, 6.6), os.path.join(ASSETS, 'wave-crash2.m4a'))
encode(cut(asmr, 6.85, 9.9), os.path.join(ASSETS, 'wave-crash3.m4a'))
encode(cut(powr, 3.95, 7.9), os.path.join(ASSETS, 'wave-crash4.m4a'))
encode(cut(asmr, 10.4, 15.9, 0.25, 0.9), os.path.join(ASSETS, 'wave-lap1.m4a'), 0.12)
encode(cut(spec, 4.4, 9.9, 0.3, 1.2), os.path.join(ASSETS, 'wave-lap2.m4a'), 0.12)
encode(cut(bowl, 3.0, 5.7, 0.005, 0.5), os.path.join(ASSETS, 'pup-strike.m4a'), 0.2)
