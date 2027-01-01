"""Turns the room into something a browser can draw live: light and shadow baked into pictures, plus one light mesh.

  blender -b --factory-startup -P blender/room.py -- --out DIR --save DIR/room.blend
  blender -b DIR/room.blend -P blender/bake.py -- --out DIR --job prep          -> DIR/baked.blend
  blender -b DIR/baked.blend -P blender/bake.py -- --out DIR --job room0|room1|room2|curtain|facade|street
"""
import argparse, json, math, os, random, sys, time
import bpy, bmesh
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

ap = argparse.ArgumentParser()
ap.add_argument('--out', required=True); ap.add_argument('--job', required=True)
ap.add_argument('--size', type=int, default=4096); ap.add_argument('--samples', type=int, default=256)
args = ap.parse_args(sys.argv[sys.argv.index('--') + 1:])
random.seed(7); scene = bpy.context.scene; T0 = time.time()
def log(*a): print('BAKE', f'{time.time() - T0:.0f}s', *a, flush=True)
OUT = os.path.abspath(args.out)
ATLASES = 3

# The camera move, as in room.py (x, y up, z to the street, yaw, pitch), for wide and tall screens
def keys(port, aspect):
    fov = math.radians(58 if port else 45); cover = min(.36, .62 / aspect) / (2 * math.tan(fov / 2))
    return fov, [(0, 0 if port else -1.7, 2.5 if port else 1.75, 5.4 if port else 6.4, 0, 0), (.2, 0 if port else -.15, 1.75, 2.6, 0, -1), (.32, 0, 1.8, .1, 0, -5),
        (.41, .45, 1.75, -1.3, 45, -8), (.5, 1.15, 1.6, -2.2, 115, -8), (.61, .85, 1.4, -3.0, 158, -5), (.73, 0, 1.2, -2.75, 180, -1.5),
        (.82, 0, 1.1, -2.2, 180, 0), (1, 0, 1.1, -.46 - cover * .9, 180, 0)]
def views():
    """Stops along both moves: position, axes, lens"""
    for port, aspect in ((False, 2.1), (True, .46)):
        fov, K = keys(port, aspect)
        for i in range(37):
            p = i / 36; k = max(j for j in range(len(K) - 1) if K[j][0] <= p or j == 0); a, b = K[k], K[k + 1]
            t = (p - a[0]) / (b[0] - a[0]); x, y, z, yaw, pitch = (u + (v - u) * t for u, v in zip(a[1:], b[1:]))
            yw, pt = math.radians(yaw), math.radians(pitch)
            f = np.array((-math.sin(yw) * math.cos(pt), math.cos(yw) * math.cos(pt), math.sin(pt))); r = np.array((math.cos(yw), math.sin(yw), 0)); u = np.cross(r, f)
            yield np.array((x, -z, y)), f, r, u, math.tan(fov / 2) * aspect, math.tan(fov / 2), 1950 if port else 1080

def root(o):
    while o.parent: o = o.parent
    return o

def prep():
    dg = bpy.context.evaluated_depsgraph_get()
    for o in bpy.data.objects:  # open curtains: this is how the room is seen
        if o.name.startswith('curtain'): o.scale.x = 1 - .68
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
    jobs = []
    for o in list(bpy.data.objects):
        if o.type not in ('MESH', 'CURVE') or o.hide_render: continue
        r = root(o).name.split('.')[0]
        mats = [s.material.name for s in o.material_slots if s.material]
        if r in ('lf', 'curtain', 'dust', 'rain') or 'Air' in mats or 'Bark' in mats or 'Screen' in mats: continue
        pts = [o.matrix_world @ Vector(c) for c in o.bound_box]; lo = [min(p[i] for p in pts) for i in range(3)]; hi = [max(p[i] for p in pts) for i in range(3)]
        if 'Brick' in mats: continue
        near = abs((lo[0] + hi[0]) / 2) < 1.25 and hi[2] < 2.5 and lo[2] > .6
        if (lo[1] + hi[1]) / 2 < .05 and not near: continue  # neighbours' windows belong to the wall picture
        if 'second_hand' not in o.name: jobs.append((o, r))
    log('objects', len(jobs))

    cams = list(views()); made = []
    for o, r in jobs:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
        n = len(me.vertices); co = np.empty(n * 3, 'f4'); me.vertices.foreach_get('co', co)
        # What the materials used to ask the object for, kept on the mesh
        me.attributes.new('oco', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', co)
        me.attributes.new('rnd', 'FLOAT', 'POINT').data.foreach_set('value', np.full(n, random.random(), 'f4'))
        me.transform(o.matrix_world)
        if o.matrix_world.determinant() < 0: me.flip_normals()
        if me.uv_layers: (next((u for u in me.uv_layers if u.active_render), me.uv_layers[0])).name = 'src'
        else: me.uv_layers.new(name='src')
        for u in [u.name for u in me.uv_layers if u.name != 'src']: me.uv_layers.remove(me.uv_layers[u])
        made.append([o, r, me])
    log('meshes')

    # Fewer triangles where nobody will notice
    KEEP = {'book_encyclopedia_set_01': .12, 'potted_plant_01': .35, 'potted_plant_04': .45, 'desk_lamp_arm_01': .6, 'dining_chair_02': .5, 'wooden_bookshelf_worn': .5, 'Sphere': .3, 'Torus': .4}
    side = bpy.data.scenes.new('side'); tmp = bpy.data.objects.new('tmp', bpy.data.meshes.new('t')); side.collection.objects.link(tmp); layer = side.view_layers[0]  # a scene of its own, so each step is quick
    for m in made:
        k = KEEP.get(m[1], 1)
        if 'pebbles' in m[0].name: k = .08
        if k < 1:
            tmp.data = m[2]; d = tmp.modifiers.new('d', 'DECIMATE'); d.ratio = k; d.use_collapse_triangulate = True
            layer.update(); dd = layer.depsgraph; e = bpy.data.meshes.new_from_object(tmp.evaluated_get(dd), preserve_all_data_layers=True, depsgraph=dd)
            tmp.modifiers.clear(); m[2] = e
    bpy.data.objects.remove(tmp); bpy.data.scenes.remove(side); log('decimated')

    for m in made:  # the clock's glass would only hide its face
        g = [i for i, x in enumerate(m[2].materials) if x and 'glass' in x.name.lower() and 'clock' in x.name]
        if g: bm = bmesh.new(); bm.from_mesh(m[2]); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index in g], context='FACES'); bm.to_mesh(m[2]); bm.free()

    # One tree of everything solid, to see which faces the camera ever meets
    V, F, base = [], [], 0
    for o, r, me in made:
        v = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', v); V.append(v.reshape(-1, 3))
        if 'leaves' not in o.name: F += [[i + base for i in p.vertices] for p in me.polygons]
        base += len(me.vertices)
    tree = BVHTree.FromPolygons(np.concatenate(V).tolist(), F); log('tree')
    for m in made:
        o, r, me = m; n = len(me.polygons); c = np.empty(n * 3, 'f4'); me.polygons.foreach_get('center', c); c = c.reshape(-1, 3)
        nn = np.empty(n * 3, 'f4'); me.polygons.foreach_get('normal', nn); nn = nn.reshape(-1, 3); ar = np.empty(n, 'f4'); me.polygons.foreach_get('area', ar)
        seen = np.zeros(n, bool); dens = 0.
        both = 'leaves' in o.name or 'plant' in o.name; big = ar > .02
        for pos, f, rt, up, tx, ty, px in cams:
            d = c - pos; z = d @ f; pad = np.sqrt(ar)
            ok = (z > -pad) & (np.abs(d @ rt) < np.maximum(z, 0) * tx * 1.1 + pad + .02) & (np.abs(d @ up) < np.maximum(z, 0) * ty * 1.1 + pad + .02)
            if not both: ok &= np.einsum('ij,ij->i', nn, -d) > np.where(big, .001, -.02 * np.linalg.norm(d, axis=1))
            todo = np.nonzero(ok & ~seen)[0]; P = Vector(pos)
            for i in todo:
                if big[i]: seen[i] = True; continue
                q = Vector(c[i]) + Vector(nn[i]) * .002; v = q - P; L = v.length
                h = tree.ray_cast(P, v / L, L - .004)
                if h[0] is None or (both and (h[0] - q).length < .03): seen[i] = True
            vis = ok & seen
            if vis.any(): dens = max(dens, px / (2 * ty * max(.5, float(np.percentile(np.linalg.norm(d[vis], axis=1), 15)))))
        m += [seen, dens]
        bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table()
        bmesh.ops.delete(bm, geom=[bm.faces[i] for i in np.nonzero(~seen)[0]], context='FACES'); bm.to_mesh(me); bm.free()
    made = [m for m in made if len(m[2].polygons)]
    log('seen faces', sum(len(m[2].polygons) for m in made))

    # Share the objects between the atlases, biggest need first
    for m in made:
        m.append(sum(p.area for p in m[2].polygons))
        k = m[2].materials[0].name if m[2].materials else ''; on_desk = m[2].vertices[0].co.z > .72 and m[2].vertices[0].co.y < 1 and abs(m[2].vertices[0].co.x) < 1.2
        m[4] = 1500 if k.startswith(('Print', 'Proof')) else min({'Wall': 330, 'Ceiling': 220, 'Floor': 520, 'Rug': 460}.get(k, 950), max(200, m[4] * .8)) * (1.35 if on_desk and m[5] < .4 else 1)
    top = {}
    for m in made: k = m[0].name.split('.')[0]; k = ','.join(x.name for x in m[2].materials[:1]) if k == 'box' else k; t = top.setdefault(k, [0, 0, 0]); t[0] += m[5]; t[1] = max(t[1], m[4]); t[2] += m[5] * m[4] ** 2 / 1e6
    for k, t in sorted(top.items(), key=lambda q: -q[1][2])[:14]: log('  ', k, [round(x, 1) for x in t])
    order = sorted(made, key=lambda m: -m[5] * m[4] ** 2); load = [0] * ATLASES; sets = [[] for _ in range(ATLASES)]
    foliage = [m for m in order if 'leaves' in m[0].name]
    for m in order:
        if m in foliage: continue
        a = load.index(min(load)); sets[a].append(m); load[a] += m[5] * m[4] ** 2
    log('need, millions of texels', [round(x / 1e6, 1) for x in load])

    for mat in bpy.data.materials:  # object info now comes from the mesh
        if not mat.use_nodes: continue
        t = mat.node_tree
        for nd in list(t.nodes):
            for out, attr, sock in (('Random', 'rnd', 'Fac'), ('Object', 'oco', 'Vector')):
                if nd.type in ('OBJECT_INFO', 'TEX_COORD') and out in nd.outputs and nd.outputs[out].is_linked:
                    if nd.type == 'OBJECT_INFO' and out != 'Random': continue
                    a = t.nodes.new('ShaderNodeAttribute'); a.attribute_name = attr
                    for l in list(nd.outputs[out].links): t.links.new(a.outputs[sock], l.to_socket)

    def join(name, ms):
        vs, fs, mi, uv, oco, rnd, mats, dens, smooth, norms, b = [], [], [], [], [], [], [], [], [], [], 0
        for o, r, me, seen, d, area in ms:
            n = len(me.vertices); v = np.empty(n * 3, 'f4'); me.vertices.foreach_get('co', v); vs.append(v.reshape(-1, 3))
            a = np.empty(n * 3, 'f4'); me.attributes['oco'].data.foreach_get('vector', a); oco.append(a); a = np.empty(n, 'f4'); me.attributes['rnd'].data.foreach_get('value', a); rnd.append(a)
            idx = []
            for m in me.materials:
                if m not in mats: mats.append(m)
                idx.append(mats.index(m))
            fs += [[i + b for i in p.vertices] for p in me.polygons]; mi += [idx[min(p.material_index, len(idx) - 1)] for p in me.polygons]; smooth += [p.use_smooth for p in me.polygons]
            u = np.empty(len(me.loops) * 2, 'f4'); me.uv_layers['src'].data.foreach_get('uv', u); uv.append(u)
            q = np.empty(len(me.loops) * 3, 'f4'); me.corner_normals.foreach_get('vector', q); norms.append(q)
            dens.append(np.full(n, d, 'f4')); b += n
        me = bpy.data.meshes.new(name); P = np.concatenate(vs); me.from_pydata(P.tolist(), [], fs)
        for m in mats: me.materials.append(m)
        me.polygons.foreach_set('material_index', mi); me.polygons.foreach_set('use_smooth', smooth)
        l = me.uv_layers.new(name='src'); l.data.foreach_set('uv', np.concatenate(uv)); l.active_render = True
        me.attributes.new('oco', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', np.concatenate(oco)); me.attributes.new('rnd', 'FLOAT', 'POINT').data.foreach_set('value', np.concatenate(rnd))
        ob = bpy.data.objects.new(name, me); scene.collection.objects.link(ob)
        N = np.concatenate(norms).reshape(-1, 3)
        return ob, P, np.concatenate(dens), N
    for i, ms in enumerate(sets):
        ob, P, d, N = join(f'room{i}', ms); me = ob.data
        # Blow each object up by how closely it is seen, unwrap, then put it back: near things get more of the picture
        me.vertices.foreach_set('co', (P * d[:, None]).astype('f4').ravel())
        me.uv_layers.active = me.uv_layers.new(name='bake'); me.uv_layers['src'].active_render = True
        bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
        bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0, scale_to_bounds=False)
        bpy.ops.uv.select_all(action='SELECT')
        bpy.ops.uv.pack_islands(rotate=True, scale=True, margin_method='FRACTION', margin=.0007, shape_method='AABB')
        bpy.ops.object.mode_set(mode='OBJECT'); me.vertices.foreach_set('co', P.astype('f4').ravel()); me.update()
        me.normals_split_custom_set(N.tolist())
        u = np.empty(len(me.loops) * 2, 'f4'); me.uv_layers['bake'].data.foreach_get('uv', u); u = u.reshape(-1, 2); used = 0
        for p in me.polygons:
            q = u[p.loop_start:p.loop_start + p.loop_total]; x, y = q.T; used += abs(np.dot(x, np.roll(y, 1)) - np.dot(y, np.roll(x, 1))) / 2
        log(ob.name, 'faces', len(me.polygons), 'filled', round(used, 2), 'uv', u.min().round(3), u.max().round(3))
    for i, m in enumerate(foliage): ob, *_, N = join(f'leaf{i}', [m]); ob.data.normals_split_custom_set(N.tolist())
    for o, _ in jobs: bpy.data.objects.remove(o)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'baked.blend')); log('saved')

def engine(samples):
    pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices()
    for d in pr.devices: d.use = d.type == 'OPTIX'
    cy = scene.cycles; cy.device = 'GPU'; cy.samples = samples; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .02; cy.use_denoising = True
def save(img, path, exposure):
    """Through the film look of the renders"""
    scene.view_settings.exposure = exposure; s = scene.render.image_settings; s.file_format = 'PNG'; s.color_mode = 'RGBA' if exposure is None else 'RGB'; s.color_depth = '8'
    img.save_render(path, scene=scene)
def camera(name, at, to, kind='PERSP'):
    c = bpy.data.cameras.new(name); o = bpy.data.objects.new(name, c); scene.collection.objects.link(o); c.type = kind; c.clip_start = .01; c.clip_end = 100
    o.location = at; o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat('-Z', 'Y').to_euler(); scene.camera = o; return o
def bake(ob, name, exposure, size):
    img = bpy.data.images.new(name, size, size, float_buffer=True); img.colorspace_settings.name = 'Linear Rec.709'
    for m in ob.data.materials:
        t = m.node_tree; n = t.nodes.new('ShaderNodeTexImage'); n.image = img; t.nodes.active = n
        for k in t.nodes: k.select = k == n
    ob.data.uv_layers.active = ob.data.uv_layers['bake']; bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    b = scene.render.bake; b.view_from = 'ACTIVE_CAMERA'; b.use_clear = True; b.margin = 6; b.margin_type = 'EXTEND'; b.use_selected_to_active = False
    bpy.ops.object.bake(type='COMBINED'); log('baked', name); save(img, os.path.join(OUT, name + '.png'), exposure)

if args.job == 'prep': prep()
else:
    engine(args.samples); J = args.job
    for o in bpy.data.objects:
        if o.name.startswith('rain') or o.name.startswith('dust'): o.hide_render = True
        if o.type == 'MESH' and any(m and m.name == 'Air' for m in o.data.materials): o.hide_render = True
    if J.startswith('room'):
        camera('eye', (.5, 2.3, 1.45), (0, .5, 1)); bake(bpy.data.objects[J], J, .95, args.size)
    if J == 'curtain':
        cs = [o for o in bpy.data.objects if o.name.startswith('curtain')]; size = args.size // 2
        for ob in cs:
            me = ob.data; old = me.uv_layers[0]; old.name = 'src'; old.active_render = True; b = me.uv_layers.new(name='bake'); q = np.empty(len(me.loops) * 2, 'f4'); old.data.foreach_get('uv', q); q = q.reshape(-1, 2)
            right = ob.location.x > 0; q[:, 0] = np.clip(q[:, 0], 0, 1) * .48 + (.51 if right else .01); q[:, 1] = q[:, 1] / 1.45 * .98 + .01; b.data.foreach_set('uv', q.astype('f4').ravel()); me.uv_layers['src'].active_render = True
        # Street side as first seen, nearly shut; room side as last seen, pulled back
        for name, wide, ex, at in (('curtainout', 1 - .25 * .68, -.5, (0, -3.5, 1.75)), ('curtainin', 1 - .68, .95, (0, 2.4, 1.5))):
            camera(name, at, (0, 0, 1.6)); halves = []
            for ob in cs:
                ob.scale.x = wide; me = ob.data; n = Vector(); [n.__iadd__(p.normal) for p in me.polygons]; out = -n.y if name == 'curtainout' else n.y
                if out < 0: me.flip_normals()
                bpy.context.view_layer.update(); bake(ob, name + ('R' if ob.location.x > 0 else 'L'), ex, size); halves.append(ob)
    if J == 'export':
        out = dict(names=[])
        def take(name, pic, ob, layer, light=None, pivot=None):
            me = ob.data; me.calc_loop_triangles(); L = np.empty(len(me.loop_triangles) * 3, 'i4'); me.loop_triangles.foreach_get('loops', L); vi = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', vi)
            co = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); uv = np.empty(len(me.loops) * 2, 'f4'); me.uv_layers[layer].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2).copy(); uv[:, 1] = 1 - uv[:, 1]
            if pivot: co = co + np.array((0, pivot[1], pivot[2]), 'f4')  # x stays measured from the rail's end, so it can be drawn open
            out['names'].append(name); out[name + '_pic'] = pic; out[name + '_at'] = np.c_[co[:, 0], co[:, 2], -co[:, 1]][vi]; out[name + '_uv'] = uv; out[name + '_idx'] = L
            out[name + '_light'] = np.ones((len(vi), 3)) if light is None else light
        for i in range(ATLASES): take(f'room{i}', f'room{i}', bpy.data.objects[f'room{i}'], 'bake')
        for side in 'LR':
            ob = next(o for o in bpy.data.objects if o.name.startswith('curtain') and (o.location.x > 0) == (side == 'R'))
            me = ob.data; old = me.uv_layers[0]; old.name = 'src'
            n = sum((p.normal.y for p in me.polygons))
            if n > 0: me.flip_normals()  # front faces look at the street
            for face in ('curtainout', 'curtainin'): take(face + side, face + side, ob, 'src', None, ob.location)
            for face in ('curtainout', 'curtainin'): u = out[face + side + '_uv']; u[:, 0] = np.clip(u[:, 0], 0, 1) * .48 + (.51 if side == 'R' else .01); u[:, 1] = 1 - ((1 - u[:, 1]) / 1.45 * .98 + .01)
        lf = bpy.data.objects.get('leaf0')
        if lf: take('leaf0', 'leaf', lf, 'src', np.load(os.path.join(OUT, 'leaflight.npy')))
        w = math.tan(math.radians(38)) * 12.4; dy = (1.6 - 1.4) / 2.4 * 12.4; h = w * 1152 / 2048
        out['street'] = np.array((-w, w, 1.4 + dy - h, 1.4 + dy + h, 10.0))
        np.savez(os.path.join(OUT, 'mesh.npz'), **{k: np.array(v) for k, v in out.items()}); log('mesh', out['names'])
    if J == 'leaf':  # the big plant keeps its own photo; only the light on it is baked, corner by corner
        ob = bpy.data.objects['leaf0']; me = ob.data; camera('eye', (.5, 2.3, 1.45), (0, .5, 1)); a = me.color_attributes.new('light', 'FLOAT_COLOR', 'CORNER'); me.color_attributes.active_color = a
        b = scene.render.bake; b.target = 'VERTEX_COLORS'; b.use_pass_color = False; b.use_pass_direct = b.use_pass_indirect = True; b.use_selected_to_active = False
        bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob; bpy.ops.object.bake(type='DIFFUSE')
        c = np.empty(len(me.loops) * 4, 'f4'); a.data.foreach_get('color', c); c = c.reshape(-1, 4)[:, :3] * 2 ** .95; log('light', c.mean(0), np.percentile(c, 95)); np.save(os.path.join(OUT, 'leaflight.npy'), np.clip(c, 0, None) ** (1 / 2.2) * .8)
        t = me.materials[0].node_tree; pr = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'); find = lambda s: s.links[0].from_node if s.is_linked else None
        def image(s):
            n = find(s)
            while n and n.type != 'TEX_IMAGE': n = next((find(i) for i in n.inputs if i.is_linked), None)
            return n.image if n else None
        col, al = image(pr.inputs['Base Color']), image(pr.inputs['Alpha']); W, H = col.size; q = np.empty(W * H * 4, 'f4'); col.pixels.foreach_get(q); q = q.reshape(-1, 4)
        if al and al != col: z = np.empty(al.size[0] * al.size[1] * 4, 'f4'); al.pixels.foreach_get(z); z = z.reshape(-1, 4); q[:, 3] = z[:, 0] if tuple(al.size) == (W, H) else 1
        im = bpy.data.images.new('leaf', W, H, alpha=True); im.alpha_mode = 'CHANNEL_PACKED'; im.pixels.foreach_set(q.ravel()); im.filepath_raw = os.path.join(OUT, 'leaf.png'); im.file_format = 'PNG'; im.save(); log('leaf', W, H, q[:, 3].mean())
    if J in ('facade', 'street'):
        r = scene.render; r.film_transparent = J == 'facade'; r.use_motion_blur = False; r.image_settings.color_mode = 'RGBA' if J == 'facade' else 'RGB'; r.resolution_percentage = 100
        for o in bpy.data.objects:
            if o.name.startswith(('room', 'leaf', 'curtain')) or (o.type == 'MESH' and any(m and m.name == 'Screen' for m in o.data.materials)): o.visible_camera = False
            if J == 'street' and o.type == 'MESH' and (any(m and m.name == 'Brick' for m in o.data.materials) or (o.matrix_world.translation.y > -.6)): o.visible_camera = False
        if J == 'facade':  # the wall, straight on: x -8.2..6, height -1.4..5.6
            c = camera('wall', (-1.1, -2.2, 2.1), (-1.1, 0, 2.1), 'ORTHO'); c.data.ortho_scale = 14.2; r.resolution_x, r.resolution_y = 4096, round(4096 * 7 / 14.2); scene.view_settings.exposure = -.5
            c.data.sensor_fit = 'HORIZONTAL'
        else:  # what the window shows, from the middle of the room
            c = camera('out', (0, 2.4, 1.4), (0, 0, 1.6)); c.data.sensor_fit = 'HORIZONTAL'; c.data.angle = math.radians(76); r.resolution_x, r.resolution_y = 2048, 1152; scene.view_settings.exposure = 1.35
        r.image_settings.file_format = 'PNG'; r.filepath = os.path.join(OUT, J + '.png'); bpy.ops.render.render(write_still=True); log('done', J)
