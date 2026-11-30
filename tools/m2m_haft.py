"""THE HAFT AS MESH2MOTION HOLDS IT (2026-11-30, the owner: "this is where i got the strong knights move … use the props on website
for example of finger and arm placement fix his rig to be like those now"). app.mesh2motion.org puts a prop in a hand by one rule
(`compute_grip_frame` / `attach_prop` in its bundle): the haft runs along the hand bone's local +Z — the world's forward at the
bind — the grip 0.09 m along the bone and 0.035 m under the palm. Run over the owner's export, both fists of the two-handed blows
sit on the right hand's haft line to within a centimetre, the left one 0.13 m below the right — and the line from wrist to wrist
the game turned the maul along before was 25 degrees off it.

    python3 tools/m2m_haft.py "<STRONG KNIGHT>/exported-model.glb" "<STRONG KNIGHT>/exported-model-2.glb"

Adds `haft` to each clip of assets/strong-moves.json, per frame at its fps: [x, y, z, along, off, fx, fy, fz] — the way the head
points, how far along it the left fist's grip sits off the right's (metres at the mannequin's 1.83, below is negative), how far off
the line, and the way the head's faces look (the prop's X: forward x up at the bind — the right hand's own +Y, toward its fingers).
The frame is the moves file's own: turned about Y onto its `grip` line (wrist to wrist), which `ntar_moves.py` wrote.
"""
import sys, json, gzip, math, struct, os

def load(p):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]
    return json.loads(b[20:20 + n]), b[20 + n + 8:]
def acc(j, bn, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]
    nc = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]
    st = v.get('byteStride') or 4 * nc; off = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    return [struct.unpack_from('<%df' % nc, bn, off + k * st) for k in range(a['count'])]
def qmul(a,b):
    ax,ay,az,aw=a; bx,by,bz,bw=b
    return (aw*bx+ax*bw+ay*bz-az*by, aw*by-ax*bz+ay*bw+az*bx, aw*bz+ax*by-ay*bx+az*bw, aw*bw-ax*bx-ay*by-az*bz)
def qinv(q): return (-q[0],-q[1],-q[2],q[3])
def qrot(q,v): return qmul(qmul(q,(v[0],v[1],v[2],0)),qinv(q))[:3]
def add(a,b): return tuple(x+y for x,y in zip(a,b))
def sub(a,b): return tuple(x-y for x,y in zip(a,b))
def mul(a,s): return tuple(x*s for x in a)
def dot(a,b): return sum(x*y for x,y in zip(a,b))
def nrm(a): l=math.sqrt(dot(a,a)) or 1; return mul(a,1/l)
def slerp(a,b,t):
    d=dot(a,b)
    if d<0: b=mul(b,-1); d=-d
    if d>0.9995: return nrm(add(mul(a,1-t),mul(b,t)))
    th=math.acos(d); s=math.sin(th); return add(mul(a,math.sin((1-t)*th)/s),mul(b,math.sin(t*th)/s))
def sample(path, names, fps=30):
    j,bn=load(path); N=j['nodes']
    par={c:i for i,n in enumerate(N) for c in n.get('children',[])}
    idx={n.get('name'):i for i,n in enumerate(N)}
    out={}
    for an in j['animations']:
        if an['name'] not in names: continue
        ch={}
        for c in an['channels']:
            s=an['samplers'][c['sampler']]; ch[(c['target']['node'],c['target']['path'])]=(acc(j,bn,s['input']),acc(j,bn,s['output']))
        dur=max(v[0][-1][0] for v in ch.values())
        n=int(round(dur*fps))+1
        def at(key,t,dflt):
            if key not in ch: return dflt
            T,V=ch[key]; ts=[x[0] for x in T]
            if t<=ts[0]: return V[0]
            if t>=ts[-1]: return V[-1]
            k=max(i for i in range(len(ts)) if ts[i]<=t); f=(t-ts[k])/(ts[k+1]-ts[k])
            return slerp(V[k],V[k+1],f) if key[1]=='rotation' else add(mul(V[k],1-f),mul(V[k+1],f))
        rows=[]
        for i in range(n):
            t=min(dur,i/fps); W={}
            def w(k):
                if k in W: return W[k]
                nd=N[k]; tr=at((k,'translation'),t,tuple(nd.get('translation',[0,0,0]))); r=at((k,'rotation'),t,tuple(nd.get('rotation',[0,0,0,1])))
                if k in par: pt,pr=w(par[k]); res=(add(pt,qrot(pr,tr)),qmul(pr,r))
                else: res=(tuple(tr),tuple(r))
                W[k]=res; return res
            pR,qR=w(idx['hand_r']); pL,qL=w(idx['hand_l'])
            d=nrm(qrot(qR,(0,0,1)))
            gR=add(add(pR,qrot(qR,(0,0.09,0))),mul(qrot(qR,(-1,0,0)),0.035))
            gL=add(add(pL,qrot(qL,(0,0.09,0))),mul(qrot(qL,(1,0,0)),0.035))
            v=sub(gL,gR); al=dot(v,d); off=math.sqrt(max(0,dot(v,v)-al*al))
            rl=sub(pL,pR); g=math.sqrt(dot(rl,rl))
            rows.append(dict(d=d,along=al,off=off,line=nrm(rl),gap=g,faces=nrm(qrot(qR,(0,1,0)))))
        out[an['name']]=rows
    return out

def main():
    srcs = sys.argv[1:]
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'strong-moves.json')
    raw = open(path, 'rb').read(); gz = raw[:2] == b'\x1f\x8b'
    d = json.loads(gzip.decompress(raw) if gz else raw)
    fps = d.get('fps', 30)
    want = {c['src']: n for n, c in d['clips'].items()}
    got = {}
    for p in srcs: got.update(sample(p, set(want), fps))
    for src, n in want.items():
        c = d['clips'][n]; rows = got.get(src)
        if not rows or not c.get('grip'): print('  skip', n, src); continue
        g = c['grip']; m = min(len(g), len(rows))
        # the yaw that lays this file's wrist-to-wrist line on the moves file's
        sx = sy = 0.0
        for k in range(m):
            a, b = rows[k]['line'], g[k]
            sx += a[0] * b[0] + a[2] * b[2]; sy += a[2] * b[0] - a[0] * b[2]
        th = math.atan2(sy, sx); cs, sn = math.cos(th), math.sin(th)
        rot = lambda v: (v[0] * cs + v[2] * sn, v[1], -v[0] * sn + v[2] * cs)
        err = sum(math.degrees(math.acos(max(-1, min(1, dot(rot(rows[k]['line']), nrm(tuple(g[k][:3]))))))) for k in range(m)) / m
        R = lambda k: rows[min(k, len(rows) - 1)]
        c['haft'] = [[round(x, 4) for x in rot(R(k)['d'])] + [round(R(k)['along'], 4), round(R(k)['off'], 4)] + [round(x, 4) for x in rot(R(k)['faces'])] for k in range(len(g))]
        print('  %-7s %-28s yaw %+.1f deg, line error %.1f deg, %d frames' % (n, src, math.degrees(th), err, len(g)))
    out = json.dumps(d, separators=(',', ':')).encode()
    open(path, 'wb').write(gzip.compress(out, 9) if gz else out)
    print('WROTE', path, os.path.getsize(path))

if __name__ == '__main__': main()
