"""THE STRONG KNIGHT (2026-11-29, the owner: "put this strong knight make him big at the 3rd castle section before the throne
room … he should be in the middle of the two other clearly taller and bigger then them"). DJMaesen's "Strong Knight"
(Sketchfab, CC-BY-4.0 — the paladin's maker; credited in README) into assets/strong-knight.glb:

    /Applications/Blender.app/Contents/MacOS/Blender -b --python tools/strong_pack.py -- "<STRONG KNIGHT>/strong_knight" assets/strong-knight.glb

The paladin's packer (`tools/paladin_pack.py`) with this file's names: the same 65-bone rig in CENTIMETRES (its leg chain
numbered the other way round and its ankle spelt "anke"), black plate under a great helm, a cloth tabard, and a two-handed
MAUL slung on his back with a dagger and its case — the dagger and the case are dropped (loose objects, nothing holds them).

THE RIG TAKES THE DARK KNIGHT'S NAMES (`b_MF_*`) so `DK_JOINTS`, `DK_RAG` and `dkSeat` find his joints and his weapon. His
moves are the owner's Mesh2Motion set (`assets/strong-moves.json`, `ntar_moves.py -- strong`), retargeted in the game.

THE MAUL GOES IN HIS RIGHT FIST, low on the haft, on `b_MF_Weapon_R`: its long axis measured off its own vertices, the head
the end whose cross-section is widest, the grip `GRIP_T` of the haft up from the butt — a two-handed hold, the head out past
the thumb along the knuckle line. `dkSeat` finds it there (kn_tip at the head, kn_hilt at the fist).
"""
import bpy, sys, os, math, re
from mathutils import Vector, Matrix

args = sys.argv[sys.argv.index('--') + 1:]
SRC, OUT = args[0], args[1]
GRIP_T = float(os.environ.get('SK_GRIP', '0.3'))            # (of the haft from the butt end: Mesh2Motion's sledgehammer is held 35% up it, his left fist one fist below)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(SRC, 'scene.gltf'))
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
for o in list(bpy.data.objects):
    if o.type == 'MESH' and (o.name.startswith(('dagger', 'Icosphere'))): bpy.data.objects.remove(o, do_unlink=True)

TO = {'shoulder': 'Clavicle', 'arm': 'UpperArm', 'elbow': 'Forearm', 'wrist': 'Hand', 'leg': 'Thigh', 'knee': 'Calf', 'anke': 'Foot', 'ankle': 'Foot', 'foot': 'Ball', 'toes': 'Toe'}
ren = {'hips_01': 'b_MF_Pelvis', 'spine_012': 'b_MF_Spine_01', 'chest_013': 'b_MF_Spine_03', 'neck_061': 'b_MF_Neck', 'head_062': 'b_MF_Head'}
for b in arm.data.bones:
    mm = re.match(r'^([LR])_(shoulder|arm|elbow|wrist|leg|knee|anke|ankle|foot|toes)_\d+$', b.name)
    if mm: ren[b.name] = 'b_MF_%s_%s' % (TO[mm.group(2)], mm.group(1))
for b in arm.data.bones:
    if b.name in ren: b.name = ren[b.name]
print('RENAMED', len(ren), sorted(ren.values()))

# ---- the fists
bpy.context.view_layer.objects.active = arm
bpy.ops.object.mode_set(mode='POSE')
# THE FILE'S POSE IS NOT ITS REST: in the scene he stands arms crossed with the sword across his chest, and his skin is
# bound in an A-pose. Everything the game plays is retargeted off the REST, so the pose is cleared to it first and only
# the fingers are turned (the first pack applied the crossed arms as the rest along with the fists).
bpy.ops.pose.select_all(action='SELECT')
bpy.ops.pose.transforms_clear()
bpy.context.view_layer.update()
P = arm.pose.bones
mw = arm.matrix_world
def wpos(name): return mw @ P[name].head
# THE FIST IS MESH2MOTION'S (2026-11-30, the owner: "this is where i got the strong knights move … use the props on website for
# example of finger and arm placement fix his rig to be like those now" — app.mesh2motion.org). His own moves carry their fists:
# every finger of both hands bent 55/70/50 degrees at its three joints and the thumb 15/25/30, the same on every frame of both
# blows — a grip with room in it for a haft (the paladin's 72/95/65 he had clenched past shut). `M2M` below is that fist, measured
# off the owner's export (`scratchpad m2mfist.py`): each finger and thumb segment's way as posed, in the hand's own frame — L the
# wrist to the middle finger's root knuckle, K the knuckle line (little finger's root to the index's, square to L), P = L x K. His
# fingers are aimed segment by segment at the same ways in HIS hand's frame, so his longer, thicker fingers make the same fist.
# And the site's prop mount (`compute_grip_frame` / `attach_prop`): the haft through the fist along the bind's forward (`haft`), the
# head's faces along the prop's X, forward x up (`faces`), the grip 0.09 m along the hand and 0.035 m under the palm (`grip`, all at
# a 0.1091 m wrist-to-knuckle `len`, scaled to his).
M2M = {"r":{"f":{"thumb":[[0.868,0.182,-0.4621],[0.7694,-0.4019,-0.4965],[0.3857,-0.8406,-0.3804]],"index":[[0.5834,-0.0217,-0.8119],[-0.5624,0.0324,-0.8262],[-0.9941,0.0439,-0.0994]],"middle":[[0.5764,-0.0906,-0.8121],[-0.5555,0.0953,-0.8261],[-0.9771,0.1887,-0.0984]],"ring":[[0.5661,-0.1402,-0.8123],[-0.5422,0.1565,-0.8256],[-0.9676,0.2323,-0.0991]],"pinky":[[0.5595,-0.1638,-0.8125],[-0.5416,0.1581,-0.8256],[-0.9434,0.3166,-0.0988]]},"haft":[0.2125,0.9772,0.0046],"faces":[0.9771,-0.2125,0.012],"grip":[0.0884,-0.0191,-0.0339],"len":0.1091},"l":{"f":{"thumb":[[0.868,0.182,0.4621],[0.7694,-0.4019,0.4965],[0.3857,-0.8406,0.3803]],"index":[[0.5834,-0.0217,0.8119],[-0.5624,0.0324,0.8262],[-0.9941,0.0439,0.0994]],"middle":[[0.5764,-0.0906,0.8121],[-0.5554,0.0953,0.8261],[-0.9771,0.1887,0.0984]],"ring":[[0.5661,-0.1402,0.8123],[-0.5422,0.1565,0.8256],[-0.9676,0.2323,0.0991]],"pinky":[[0.5595,-0.1638,0.8125],[-0.5416,0.1581,0.8256],[-0.9434,0.3166,0.0988]]},"haft":[0.2125,0.9772,-0.0046],"faces":[-0.9771,0.2125,0.012],"grip":[0.0884,-0.0191,0.0339],"len":0.1091}}
def hand_frame(s):
    hp = wpos('b_MF_Hand_' + s)
    mk = wpos(next(x for x in P.keys() if x.startswith(f'{s}_middle1_')))
    L = (mk - hp).normalized()
    K = wpos(next(x for x in P.keys() if x.startswith(f'{s}_point1_'))) - wpos(next(x for x in P.keys() if x.startswith(f'{s}_pink1_')))
    K = (K - L * K.dot(L)).normalized()
    return hp, L, K, L.cross(K), (mk - hp).length
def in_frame(c, F): return (F[1] * c[0] + F[2] * c[1] + F[3] * c[2])
FINGER = {'thumb': 'thumb', 'index': 'point', 'middle': 'middle', 'ring': 'ring', 'pinky': 'pink'}
for s in ('L', 'R'):
    F = hand_frame(s); G = M2M[s.lower()]
    for f, fb in FINGER.items():
        names = [next(x for x in P.keys() if x.startswith(f'{s}_{fb}{j}_')) for j in (1, 2, 3)]
        for j, nm in enumerate(names):
            bpy.context.view_layer.update()
            pb = P[nm]; head = mw @ pb.head
            # (THE FINGERTIP BONE'S TAIL POINTS NOWHERE in this rig — R_middle3's runs off 1.3 m, its leaf sits at the origin: the tip's
            # way is the middle bone's carried on, as it stands now)
            cur = ((mw @ P[names[j + 1]].head) - head) if j + 1 < len(names) else (head - (mw @ P[names[j - 1]].head))
            want = in_frame(G['f'][f][j], F).normalized()
            q = cur.normalized().rotation_difference(want)
            R = Matrix.Translation(head) @ q.to_matrix().to_4x4() @ Matrix.Translation(-head)
            pb.matrix = mw.inverted() @ R @ mw @ pb.matrix
bpy.context.view_layer.update()
bpy.ops.object.mode_set(mode='OBJECT')
# bake the fists into the meshes, and make them the rest
skinned = [o for o in bpy.data.objects if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers)]
for o in skinned:
    mod = next(m for m in o.modifiers if m.type == 'ARMATURE')
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.modifier_apply(modifier=mod.name)
bpy.context.view_layer.objects.active = arm
bpy.ops.object.mode_set(mode='POSE')
bpy.ops.pose.select_all(action='SELECT')
bpy.ops.pose.armature_apply(selected=False)
bpy.ops.object.mode_set(mode='OBJECT')
for o in skinned:
    m = o.modifiers.new('Armature', 'ARMATURE'); m.object = arm

# ---- the maul in the right fist, low on the haft
sw = next(o for o in bpy.data.objects if o.type == 'MESH' and o.name.startswith('Maul'))
W = sw.matrix_world.copy(); sw.parent = None; sw.matrix_world = W
bpy.context.view_layer.objects.active = sw; bpy.ops.object.select_all(action='DESELECT'); sw.select_set(True)
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
V = [v.co.copy() for v in sw.data.vertices]
c = sum(V, Vector()) / len(V)
cov = [[sum((v[i] - c[i]) * (v[j] - c[j]) for v in V) for j in range(3)] for i in range(3)]
ax = Vector((0.3, 0.4, 0.9)).normalized()
for _ in range(60): ax = Vector([sum(cov[i][j] * ax[j] for j in range(3)) for i in range(3)]).normalized()
ts = [(v - c).dot(ax) for v in V]; lo, hi = min(ts), max(ts); L = hi - lo
def spread(a, b):
    pts = [v - c - ax * ((v - c).dot(ax)) for v, t in zip(V, ts) if a <= t <= b]
    return max((p.length for p in pts), default=0)
nb = 40; widths = [(spread(lo + L * i / nb, lo + L * (i + 1) / nb), i) for i in range(nb)]
gw, gi = max(widths)
if gi < nb / 2: ax = -ax; ts = [-t for t in ts]; lo, hi = -hi, -lo                # the head at the + end
grip = c + ax * (lo + L * GRIP_T)
# the head's flat (its wide axis across the haft): the striking faces look along the cross of it and the haft
hp = [v - c - ax * ((v - c).dot(ax)) for v, t in zip(V, ts) if t > hi - L * 0.12]
cov2 = [[sum(p[i] * p[j] for p in hp) for j in range(3)] for i in range(3)]
edge = Vector((1, 0, 0)) if abs(ax.x) < 0.9 else Vector((0, 1, 0))
for _ in range(60):
    edge = Vector([sum(cov2[i][j] * edge[j] for j in range(3)) for i in range(3)]); edge -= ax * edge.dot(ax); edge.normalize()
print('MAUL length', round(L, 1), 'head width', round(gw, 1), 'grip at', GRIP_T)
bpy.context.view_layer.update()
B = arm.data.bones
def bh(n): return mw @ B[n].head_local
# WHERE THE HAFT GOES: Mesh2Motion's mount in his right hand's frame (`M2M`, above) — through the fist along the knuckle line, the head
# out past the thumb, the faces the way his fingers point, the grip under the palm in the curl of the fingers, at his hand's size.
_hp = bh('b_MF_Hand_R'); _mk = bh(next(n for n in B.keys() if n.startswith('R_middle1_')))
_L = (_mk - _hp).normalized()
_K = bh(next(n for n in B.keys() if n.startswith('R_point1_'))) - bh(next(n for n in B.keys() if n.startswith('R_pink1_')))
_K = (_K - _L * _K.dot(_L)).normalized()
_F = (_hp, _L, _K, _L.cross(_K))
_s = (_mk - _hp).length / M2M['r']['len']
hole = _hp + in_frame(M2M['r']['grip'], _F) * _s
k_to_thumb = in_frame(M2M['r']['haft'], _F).normalized()
dfin = in_frame(M2M['r']['faces'], _F); dfin = (dfin - k_to_thumb * dfin.dot(k_to_thumb)).normalized()
print('GRIP hole', tuple(round(x, 2) for x in hole), 'hand x', round(_s, 2))
# the head's long axis (the hammer's two faces) along the fingers: a blow lands on a face, not the side
src = Matrix((ax, edge, ax.cross(edge))).transposed()
dst = Matrix((k_to_thumb, dfin, k_to_thumb.cross(dfin))).transposed()
Rm = (dst @ src.inverted()).to_4x4()
M = Matrix.Translation(hole) @ Rm @ Matrix.Translation(-grip)
sw.data.transform(M); sw.data.update()
bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT')
eb = arm.data.edit_bones
wb = eb.new('b_MF_Weapon_R'); wb.head = mw.inverted() @ hole; wb.tail = mw.inverted() @ (hole + k_to_thumb * 20); wb.parent = eb['b_MF_Hand_R']
bpy.ops.object.mode_set(mode='OBJECT')
for g in list(sw.vertex_groups): sw.vertex_groups.remove(g)
vg = sw.vertex_groups.new(name='b_MF_Weapon_R'); vg.add(list(range(len(sw.data.vertices))), 1.0, 'REPLACE')
sw.parent = arm; sw.matrix_parent_inverse = arm.matrix_world.inverted()
m = sw.modifiers.new('Armature', 'ARMATURE'); m.object = arm
sw.name = 'maul'

# ---- the maps and the metal
for mat in bpy.data.materials:
    if not mat.use_nodes: continue
    nt = mat.node_tree
    bsdf = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    if not bsdf: continue
    for l in list(bsdf.inputs['Metallic'].links): nt.links.remove(l)
    bsdf.inputs['Metallic'].default_value = 0.0
    size = 1024 if mat.name == 'knight' else 512
    for n in nt.nodes:
        if n.type == 'TEX_IMAGE' and n.image and n.image.size[0] > size:
            n.image.scale(size, size); n.image.pack()
# ---- metres, and out
root = bpy.data.objects.new('StrongRoot', None); bpy.context.scene.collection.objects.link(root)
tops = [o for o in bpy.data.objects if o.parent is None and o is not root and not o.name.startswith('Icosphere')]
for o in tops: o.parent = root
root.scale = (0.01, 0.01, 0.01)
bpy.context.view_layer.update()
lo_z = min((o.matrix_world @ Vector(cn)).z for o in bpy.data.objects if o.type == 'MESH' for cn in o.bound_box)
hi_z = max((o.matrix_world @ Vector(cn)).z for o in skinned for cn in o.bound_box)
print('HEIGHT', round(hi_z - lo_z, 3))
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=False, export_animations=False, export_yup=True, export_image_format='JPEG')
print('WROTE', OUT, os.path.getsize(OUT))
