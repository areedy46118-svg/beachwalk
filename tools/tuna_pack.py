#!/usr/bin/env python3
"""The owner's "Tuna Fish" by GoldenZtuff (CC-BY-4.0, Sketchfab) -> assets/tuna.glb (the fish in front of the old fisherman).
   python3 -I tools/tuna_pack.py <extracted dir> assets/tuna.glb
Mesh, rig and both clips kept as they came. Its 4096 px maps come down: the body's colour 1024 px JPEG and normal 512 px JPEG,
the eye's colour 256 px, the cornea's 64 px (it is a tint, alpha from its factor); the metallic-roughness/occlusion map is
dropped (METALNESS IS A TRAP here: no environment map) — the body wet-looking at roughness 0.45, metalness 0. stdlib + sips."""
import json, os, struct, subprocess, sys, tempfile
src, out = sys.argv[1], sys.argv[2]
g = json.load(open(os.path.join(src, 'scene.gltf')))
binb = open(os.path.join(src, 'scene.bin'), 'rb').read()
tmp = tempfile.mkdtemp()
def jpg(uri, px, q):
    p = os.path.join(tmp, os.path.basename(uri) + '.jpg')
    subprocess.run(['sips', '-Z', str(px), '-s', 'format', 'jpeg', '-s', 'formatOptions', str(q), os.path.join(src, uri), '--out', p], check=True, stdout=subprocess.DEVNULL)
    return open(p, 'rb').read()
uri = lambda ti: g['images'][g['textures'][ti]['source']]['uri']
M = g['materials']
body, cornea, eye = M[0], M[1], M[2]
imgs = [jpg(uri(body['pbrMetallicRoughness']['baseColorTexture']['index']), 1024, 84),
        jpg(uri(body['normalTexture']['index']), 512, 88),
        jpg(uri(eye['pbrMetallicRoughness']['baseColorTexture']['index']), 256, 85),
        jpg(uri(cornea['pbrMetallicRoughness']['baseColorTexture']['index']), 64, 85)]
def pad(b, c=b'\0'): return b + c * (-len(b) % 4)
blob = pad(binb); views = list(g['bufferViews'])
g['images'] = []
for im in imgs:
    views.append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(im)}); blob += pad(im)
    g['images'].append({'bufferView': len(views) - 1, 'mimeType': 'image/jpeg'})
g['bufferViews'] = views; g['buffers'] = [{'byteLength': len(blob)}]
g['textures'] = [{'source': i, 'sampler': 0} for i in range(4)]
g['samplers'] = [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 10497, 'wrapT': 10497}]
g['materials'] = [
  {'name': 'tunaBody', 'doubleSided': True, 'normalTexture': {'index': 1},
   'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0.0, 'roughnessFactor': 0.45}},
  {'name': 'tunaCornea', 'doubleSided': True, 'alphaMode': 'BLEND',
   'pbrMetallicRoughness': {'baseColorFactor': cornea['pbrMetallicRoughness'].get('baseColorFactor', [0, 0, 0, 0.27]), 'baseColorTexture': {'index': 3}, 'metallicFactor': 0.0, 'roughnessFactor': 0.1}},
  {'name': 'tunaEye', 'doubleSided': True,
   'pbrMetallicRoughness': {'baseColorTexture': {'index': 2}, 'metallicFactor': 0.0, 'roughnessFactor': 0.2}}]
g['asset']['copyright'] = '"Tuna Fish" by GoldenZtuff, CC-BY-4.0'
js = pad(json.dumps(g, separators=(',', ':')).encode(), b' ')
with open(out, 'wb') as f:
    f.write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(blob)))
    f.write(struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x004E4942) + blob)
print(out, os.path.getsize(out), [len(i) for i in imgs])
