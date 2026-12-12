#!/bin/sh
# Bake the castle's blood atlas: tools/bloodatlas_gen.js drawn in a headless Chrome, saved as assets/blood-atlas.webp (and a look at it).
#   PB_PORT=4227 sh tools/bloodatlas.sh [outdir]
OUT=${1:-/tmp/bw-bloodatlas}; mkdir -p "$OUT"
PB_WAIT=${PB_WAIT:-300} sh "$(dirname "$0")/probe.sh" 'evalFile&f=/tools/bloodatlas.js' "$OUT" | grep "drawn\|wrote"
python3 - "$OUT" "$(dirname "$0")/../assets/blood-atlas.webp" <<'PY'
import re, sys, base64, io
from PIL import Image
out, dst = sys.argv[1], sys.argv[2]; parts = {}; tot = 0
for line in open(out + '/chrome.err', errors='ignore'):
    m = re.search(r'\[PBPNG\] atlas (\d+)/(\d+) ([A-Za-z0-9+/=]+)', line)
    if m: parts[int(m.group(1))] = m.group(3); tot = int(m.group(2))
assert tot and len(parts) == tot, 'the atlas did not come through'
im = Image.open(io.BytesIO(base64.b64decode(''.join(parts[i] for i in range(tot))))).convert('RGBA')
im.save(dst, 'WEBP', quality=86, method=6)
import os; print('saved', dst, im.size, os.path.getsize(dst) // 1024, 'KB')
PY
