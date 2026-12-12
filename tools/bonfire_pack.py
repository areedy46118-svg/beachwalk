"""THE BONFIRE (2026-12-11, the owner: "use this for the campfire models compress if it saves space too", ~/Downloads/bonfire,
Sketchfab "Bonfire" by 3dAssetsForGames, CC-BY-4.0). The glTF's node chain (a Sketchfab root, the FBX's cm, two offsets) is baked into
its vertices: metres, y up, its foot on y 0 and its middle on the axis. Its colour map goes in as a 512 JPEG; the normal and the metal/roughness/
occlusion maps are left out (the game draws it flat-shaded, rough, no metal, as it does the brazier). One .glb.
    python3 tools/bonfire_pack.py ~/Downloads/bonfire assets/bonfire.glb"""
import io, json, struct, sys
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
G = json.load(open(src + '/scene.gltf'))
BIN = open(src + '/' + G['buffers'][0]['uri'], 'rb').read()

def mat(m):
    return [[m[0], m[4], m[8], m[12]], [m[1], m[5], m[9], m[13]], [m[2], m[6], m[10], m[14]], [m[3], m[7], m[11], m[15]]]
def mul(A, B):
    return [[sum(A[i][k] * B[k][j] for k in range(4)) for j in range(4)] for i in range(4)]
I4 = [[1 if i == j else 0 for j in range(4)] for i in range(4)]
world = {}
def walk(n, M):
    nd = G['nodes'][n]
    L = mat(nd['matrix']) if 'matrix' in nd else I4
    W = mul(M, L); world[n] = W
    for c in nd.get('children', []): walk(c, W)
for r in G['scenes'][0]['nodes']: walk(r, I4)
mesh_node = [i for i, n in enumerate(G['nodes']) if 'mesh' in n][0]
W = world[mesh_node]
prim = G['meshes'][0]['primitives'][0]
def acc(i):
    a = G['accessors'][i]; bv = G['bufferViews'][a['bufferView']]
    n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
    fmt = {5126: 'f', 5125: 'I', 5123: 'H'}[a['componentType']]
    off = bv.get('byteOffset', 0) + a.get('byteOffset', 0); sz = struct.calcsize(fmt); stride = bv.get('byteStride', sz * n)
    return [struct.unpack_from('<' + fmt * n, BIN, off + k * stride) for k in range(a['count'])]
P = acc(prim['attributes']['POSITION']); N = acc(prim['attributes']['NORMAL']); UV = acc(prim['attributes']['TEXCOORD_0'])
IDX = [i[0] for i in acc(prim['indices'])]
P = [tuple(W[r][0] * p[0] + W[r][1] * p[1] + W[r][2] * p[2] + W[r][3] for r in range(3)) for p in P]
N = [tuple(W[r][0] * n[0] + W[r][1] * n[1] + W[r][2] * n[2] for r in range(3)) for n in N]
N = [tuple(c / ((n[0] ** 2 + n[1] ** 2 + n[2] ** 2) ** 0.5 or 1) for c in n) for n in N]
lo = [min(p[k] for p in P) for k in range(3)]; hi = [max(p[k] for p in P) for k in range(3)]
cx, cz = (lo[0] + hi[0]) / 2, (lo[2] + hi[2]) / 2
P = [(p[0] - cx, p[1] - lo[1], p[2] - cz) for p in P]
print('size (m)', [round(hi[k] - lo[k], 3) for k in range(3)], 'verts', len(P), 'tris', len(IDX) // 3)
def jpg(path, size, q):
    im = Image.open(path).convert('RGB').resize((size, size), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'JPEG', quality=q, optimize=True); return b.getvalue()
col = jpg(src + '/textures/Koster1_baseColor.png', 512, 84)
blob = bytearray(); views = []
def add(data, target=None):
    while len(blob) % 4: blob.append(0)
    v = {'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(data)}
    if target: v['target'] = target
    blob.extend(data); views.append(v); return len(views) - 1
pv = add(b''.join(struct.pack('<3f', *p) for p in P), 34962)
nv = add(b''.join(struct.pack('<3f', *n) for n in N), 34962)
uv = add(b''.join(struct.pack('<2f', *u) for u in UV), 34962)
iv = add(b''.join(struct.pack('<H', i) for i in IDX), 34963)
cv = add(col)
out = {
  'asset': {'version': '2.0', 'generator': 'tools/bonfire_pack.py', 'copyright': 'Bonfire by 3dAssetsForGames (Sketchfab), CC-BY-4.0'},
  'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'mesh': 0, 'name': 'bonfire'}],
  'meshes': [{'name': 'bonfire', 'primitives': [{'attributes': {'POSITION': 0, 'NORMAL': 1, 'TEXCOORD_0': 2}, 'indices': 3, 'material': 0}]}],
  'materials': [{'name': 'Koster1', 'doubleSided': True, 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0, 'roughnessFactor': 1}}],
  'textures': [{'source': 0, 'sampler': 0}], 'samplers': [{'magFilter': 9729, 'minFilter': 9987}],
  'images': [{'bufferView': cv, 'mimeType': 'image/jpeg'}],
  'accessors': [
    {'bufferView': pv, 'componentType': 5126, 'count': len(P), 'type': 'VEC3', 'min': [min(p[k] for p in P) for k in range(3)], 'max': [max(p[k] for p in P) for k in range(3)]},
    {'bufferView': nv, 'componentType': 5126, 'count': len(N), 'type': 'VEC3'},
    {'bufferView': uv, 'componentType': 5126, 'count': len(UV), 'type': 'VEC2'},
    {'bufferView': iv, 'componentType': 5123, 'count': len(IDX), 'type': 'SCALAR'}],
  'bufferViews': views, 'buffers': [{'byteLength': len(blob)}]}
js = json.dumps(out, separators=(',', ':')).encode()
while len(js) % 4: js += b' '
while len(blob) % 4: blob.append(0)
glb = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x004E4942) + bytes(blob)
open(dst, 'wb').write(glb)
print('wrote', dst, len(glb), 'bytes (the download was', sum(__import__('os').path.getsize(src + '/' + f) for f in ['scene.bin', 'scene.gltf', 'textures/Koster1_baseColor.png', 'textures/Koster1_metallicRoughness.png', 'textures/Koster1_normal.png']), ')')
