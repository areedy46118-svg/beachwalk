#!/bin/sh
# A still of SANDBOX MODE's menu (or `step=title`) off headless Chrome's own screenshot — the menu is the page, not the canvas.
#   sh tools/sbshot.sh <out.png> ['&step=title'|'&look=katana']
OUT=${1:-/tmp/sb.png}; Q=$2; PORT=${PB_PORT:-4247}
cd "$(dirname "$0")/.." || exit 1
D=$(mktemp -d); python3 serve.py $PORT > "$D/serve.log" 2>&1 & SRV=$!; sleep 1
for i in $(seq 1 900); do pgrep -qf -- "--headless=new" || break; sleep 1; done
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --user-data-dir="$D/prof" --no-first-run --mute-audio \
  --window-size=${SB_SIZE:-1280,760} --use-angle=metal --enable-logging=stderr --v=0 --remote-debugging-port=9333 \
  "http://localhost:$PORT/tools/sbshot.html?x=1$Q" > /dev/null 2> "$D/chrome.err" & CH=$!
for i in $(seq 1 240); do sleep 1; grep -q "\[SB\] READY" "$D/chrome.err" && break; done
python3 - "$OUT" <<'PY'
import json, sys, base64, urllib.request
tabs = json.load(urllib.request.urlopen('http://localhost:9333/json'))
ws = [t for t in tabs if 'sbshot' in t.get('url', '')][0]['webSocketDebuggerUrl']
import socket, os, struct, hashlib
from urllib.parse import urlparse
u = urlparse(ws); s = socket.create_connection((u.hostname, u.port))
key = base64.b64encode(os.urandom(16)).decode()
s.send(f"GET {u.path} HTTP/1.1\r\nHost: {u.hostname}:{u.port}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n".encode())
buf = b''
while b'\r\n\r\n' not in buf: buf += s.recv(4096)
def send(obj):
    data = json.dumps(obj).encode(); m = os.urandom(4); hdr = bytearray([0x81])
    n = len(data)
    if n < 126: hdr.append(0x80 | n)
    elif n < 65536: hdr.append(0x80 | 126); hdr += struct.pack('>H', n)
    else: hdr.append(0x80 | 127); hdr += struct.pack('>Q', n)
    s.send(bytes(hdr) + m + bytes(b ^ m[i % 4] for i, b in enumerate(data)))
def recv():
    def rd(n):
        out = b''
        while len(out) < n: out += s.recv(n - len(out))
        return out
    while True:
        h = rd(2); n = h[1] & 0x7f
        if n == 126: n = struct.unpack('>H', rd(2))[0]
        elif n == 127: n = struct.unpack('>Q', rd(8))[0]
        p = rd(n)
        if h[0] & 0x0f == 1: return json.loads(p)
send({'id': 1, 'method': 'Page.captureScreenshot', 'params': {'format': 'png'}})
while True:
    r = recv()
    if r.get('id') == 1: open(sys.argv[1], 'wb').write(base64.b64decode(r['result']['data'])); print('wrote', sys.argv[1]); break
PY
kill $CH $SRV 2>/dev/null; sleep 1; pkill -f "user-data-dir=$D/prof" 2>/dev/null; python3 -c "import shutil,sys; shutil.rmtree(sys.argv[1], ignore_errors=True)" "$D"
