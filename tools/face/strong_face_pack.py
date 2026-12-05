import bpy, sys, mathutils, os, bmesh
args = sys.argv[sys.argv.index('--') + 1:]
src, out, prev, hb, eb, cut = args[0], args[1], args[2], args[3], args[4], float(args[5])
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
meshes = [o for o in bpy.context.scene.objects if o.type == 'MESH']
head = sorted([o for o in meshes if 'Default' in o.name], key=lambda o: -len(o.data.vertices)); eyes = [o for o in meshes if 'Material' in o.name]
# (the head comes split in two at glTF's 65,535-vertex limit: joined again, and its seam welded)
bpy.ops.object.select_all(action='DESELECT')
for o in head: o.select_set(True)
bpy.context.view_layer.objects.active = head[0]; bpy.ops.object.join()
H = head[0]
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=0.001); bpy.ops.object.mode_set(mode='OBJECT')
# the bust cut at the neck: vertices below `cut` (world z) go
mw = H.matrix_world
bm = bmesh.new(); bm.from_mesh(H.data)
kill = [v for v in bm.verts if (mw @ v.co).z < cut]
bmesh.ops.delete(bm, geom=kill, context='VERTS'); bm.to_mesh(H.data); bm.free()
def deci(o, target):
    n = sum(len(p.vertices) - 2 for p in o.data.polygons)
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1.0, target / max(1, n)); bpy.ops.object.modifier_apply(modifier='d')
    print('DECI', o.name, n, '->', sum(len(p.vertices) - 2 for p in o.data.polygons))
deci(H, 4500)
for e in eyes: deci(e, 120)
for mat in bpy.data.materials:
    if not mat.use_nodes: continue
    nt = mat.node_tree
    for n in list(nt.nodes):
        if n.type == 'NORMAL_MAP' or (n.type == 'TEX_IMAGE' and n.image and ('normal' in n.image.name.lower() or 'metallic' in n.image.name.lower())): nt.nodes.remove(n)
    for n in nt.nodes:
        if n.type == 'TEX_IMAGE' and n.image:
            path = hb if 'Default' in n.image.name else eb
            n.image = bpy.data.images.load(path); print('TEX', n.image.name)
        if n.type == 'BSDF_PRINCIPLED':
            n.inputs['Metallic'].default_value = 0.0; n.inputs['Roughness'].default_value = 0.8
for im in list(bpy.data.images):
    if im.users == 0: bpy.data.images.remove(im)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_image_format='JPEG', export_jpeg_quality=70, export_materials='EXPORT', export_yup=True)
print('OUT', os.path.getsize(out))
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); bpy.context.scene.collection.objects.link(co)
c = mathutils.Vector((0, 0, 47)); co.location = c + mathutils.Vector((35, -95, 6)); d = c - co.location; co.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
cam.lens = 60; bpy.context.scene.camera = co
L = bpy.data.lights.new('l', 'SUN'); L.energy = 3.5; lo = bpy.data.objects.new('l', L); lo.rotation_euler = (0.9, 0.2, 0.6); bpy.context.scene.collection.objects.link(lo)
sc = bpy.context.scene; sc.render.engine = 'BLENDER_EEVEE_NEXT' if 'BLENDER_EEVEE_NEXT' in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items] else 'BLENDER_EEVEE'
sc.render.resolution_x = 400; sc.render.resolution_y = 400; sc.render.filepath = prev
bpy.ops.render.render(write_still=True)
