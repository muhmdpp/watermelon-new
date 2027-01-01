"""Watermelon hero: through the window, around the room, into the iMac.

Run from the project root:
  blender -b --factory-startup -P blender/room.py -- --out DIR --stills 0,0.3,0.6
  blender -b --factory-startup -P blender/room.py -- --out DIR --frames 160 [--start 0 --end 159] [--portrait]

Positions use the prototype's axes (metres): x right, y up, z towards the street.
"""
import argparse, json, math, os, random, sys
import bpy
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

ap = argparse.ArgumentParser()
ap.add_argument('--out', required=True)
ap.add_argument('--stills', default='')
ap.add_argument('--step', type=float, default=0, help='film: most the picture may move between two frames, as a share of its width')
ap.add_argument('--span', default='0,1', help='film: just this stretch of the move')
ap.add_argument('--only', default='', help='film: just these frame numbers, for tests')
ap.add_argument('--start', type=int, default=0)
ap.add_argument('--end', type=int, default=-1)
ap.add_argument('--width', type=int, default=1600)
ap.add_argument('--samples', type=int, default=96)
ap.add_argument('--portrait', action='store_true')
ap.add_argument('--save', default='')
ap.add_argument('--fog', type=float, default=.01)
ap.add_argument('--mood', choices=('day', 'rain'), default='day')
args = ap.parse_args(sys.argv[sys.argv.index('--') + 1:])
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, 'blender', 'assets')
DAY = args.mood == 'day'
random.seed(7)

WIN = dict(w=1.9, h=1.35, y=1.62)
SCREEN = dict(w=0.62, h=0.36, y=1.1, z=-0.46)
RX, BACK, TOP = 2.7, -4.8, 2.9
SILL, HEAD = WIN['y'] - WIN['h'] / 2, WIN['y'] + WIN['h'] / 2

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
def V(x, y, z): return Vector((x, -z, y))

# ------------------------------------------------------------------ materials
def lin(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in c) + (1,)

class M:
    """Small node helper around one Principled material."""
    def __init__(s, name, color='#808080', rough=.6, metal=0, spec=.4):
        s.m = bpy.data.materials.new(name); s.m.use_nodes = True
        s.t = s.m.node_tree; s.b = s.t.nodes['Principled BSDF']
        s.set('Base Color', lin(color)); s.set('Roughness', rough); s.set('Metallic', metal); s.set('Specular IOR Level', spec)
    def set(s, k, v): s.b.inputs[k].default_value = v
    def n(s, kind, **kw):
        x = s.t.nodes.new('ShaderNode' + kind)
        for k, v in kw.items():
            if k in x.inputs: x.inputs[k].default_value = v
            else: setattr(x, k, v)
        return x
    def l(s, a, b): s.t.links.new(a, b)
    def coords(s, kind='Object', scale=(1, 1, 1)):
        if kind == 'Position': src = s.n('NewGeometry').outputs['Position']
        else: src = s.n('TexCoord').outputs[kind]
        mp = s.n('Mapping'); mp.inputs['Scale'].default_value = scale; s.l(src, mp.inputs['Vector'])
        return mp.outputs['Vector']
    def ramp(s, fac, stops):
        r = s.n('ValToRGB'); e = r.color_ramp.elements
        while len(e) < len(stops): e.new(.5)
        for i, (p, c) in enumerate(stops): e[i].position = p; e[i].color = lin(c)
        s.l(fac, r.inputs['Fac']); return r.outputs['Color']
    def bump(s, height, strength=.2, dist=.01):
        b = s.n('Bump', Strength=strength, Distance=dist); s.l(height, b.inputs['Height']); s.l(b.outputs['Normal'], s.b.inputs['Normal'])

def plain(name, color, rough=.6, metal=0, grain=0, scale=60):
    m = M(name, color, rough, metal)
    if grain:
        no = m.n('TexNoise', Scale=scale, Detail=6); m.l(m.coords(), no.inputs['Vector']); m.bump(no.outputs['Fac'], grain, .004)
    return m.m

def wood(name, dark, light, axis=0, rough=.42):
    m = M(name, light, rough)
    sc = [14, 14, 14]; sc[axis] = .9
    no = m.n('TexNoise', Scale=2.2, Detail=8, Roughness=.62, Distortion=1.2); m.l(m.coords('Object', sc), no.inputs['Vector'])
    m.l(m.ramp(no.outputs['Fac'], [(.3, dark), (.7, light)]), m.b.inputs['Base Color'])
    m.bump(no.outputs['Fac'], .12, .003)
    return m.m

def glow(name, color, strength):
    m = M(name, color); m.set('Emission Color', lin(color)); m.set('Emission Strength', strength); return m.m

def picture(name, path, aspect, rough=.5):
    m = M(name, '#ffffff', rough); img = bpy.data.images.load(path)
    ia = img.size[0] / img.size[1]
    sx, sy = (aspect / ia, 1) if ia > aspect else (1, ia / aspect)
    mp = m.n('Mapping'); mp.inputs['Scale'].default_value = (sx, sy, 1); mp.inputs['Location'].default_value = ((1 - sx) / 2, (1 - sy) / 2, 0)
    tx = m.n('TexImage'); tx.image = img
    m.l(m.n('TexCoord').outputs['UV'], mp.inputs['Vector']); m.l(mp.outputs['Vector'], tx.inputs['Vector']); m.l(tx.outputs['Color'], m.b.inputs['Base Color']); m.set('Coat Weight', .6); m.set('Coat Roughness', .06)
    return m.m

def check_cloth():
    """Photographed gingham cotton that lets the lamplight through"""
    m = M('Curtain', '#e6dcc4', .95, spec=.1); d = os.path.join(ASSETS, 'gingham_check')
    mp = m.n('Mapping'); mp.inputs['Scale'].default_value = (2.6, 2.6, 1); m.l(m.n('TexCoord').outputs['UV'], mp.inputs['Vector'])
    def tex(file):
        t = m.n('TexImage'); t.image = bpy.data.images.load(os.path.join(d, file + '.jpg')); m.l(mp.outputs[0], t.inputs['Vector']); return t
    mx = m.n('MixRGB', blend_type='MULTIPLY', Fac=1); m.l(tex('Diffuse').outputs[0], mx.inputs['Color1']); mx.inputs['Color2'].default_value = lin('#f3e8d2'); col = mx.outputs[0]
    m.l(col, m.b.inputs['Base Color']); h = tex('Displacement'); h.image.colorspace_settings.name = 'Non-Color'; m.bump(h.outputs[0], .5, .002)
    tr = m.n('BsdfTranslucent'); m.l(col, tr.inputs['Color'])
    ms = m.n('MixShader'); ms.inputs[0].default_value = .5; m.l(m.b.outputs[0], ms.inputs[1]); m.l(tr.outputs[0], ms.inputs[2])
    m.l(ms.outputs[0], m.t.nodes['Material Output'].inputs['Surface'])
    return m.m

def fabric(name, color, scale=260):
    m = M(name, color, .95, spec=.1); no = m.n('TexNoise', Scale=scale, Detail=3); m.l(m.coords(), no.inputs['Vector'])
    big = m.n('TexNoise', Scale=5, Detail=5); m.l(m.coords(), big.inputs['Vector'])
    ad = m.n('Math', operation='MULTIPLY_ADD'); m.l(no.outputs['Fac'], ad.inputs[0]); ad.inputs[1].default_value = .15; m.l(big.outputs['Fac'], ad.inputs[2])
    m.bump(ad.outputs[0], .6, .03); m.set('Sheen Weight', .3); return m.m

def scan(name, folder, size, tint=None, gain=1, calm=None, rough=(0, 1), bump=.4, axis='z', stains=0, depth=.01):
    """Photo-scanned surface, projected from all sides. size: metres per repeat, axis: which way wood grain runs"""
    m = M(name); d = os.path.join(ASSETS, folder)
    geo = m.n('NewGeometry'); info = m.n('ObjectInfo'); sep = m.n('SeparateXYZ'); m.l(geo.outputs['Position'], sep.inputs[0]); x, y, z = sep.outputs
    def add(a, b):
        k = m.n('Math', operation='ADD'); m.l(a, k.inputs[0]); m.l(b, k.inputs[1]); return k.outputs[0]
    com = m.n('CombineXYZ')
    if axis == 'x': m.l(add(y, z), com.inputs[0]); m.l(x, com.inputs[1]); m.l(x, com.inputs[2])
    else: m.l(x, com.inputs[0]); m.l(y, com.inputs[1]); m.l(z, com.inputs[2])
    mp = m.n('Mapping'); mp.inputs['Scale'].default_value = (1 / size,) * 3; m.l(com.outputs[0], mp.inputs['Vector']); vec = mp.outputs[0]
    if axis != 'fixed':  # every board gets its own part of the plank
        off = m.n('VectorMath', operation='SCALE'); off.inputs[0].default_value = (7.3, 3.1, 5.7); m.l(info.outputs['Random'], off.inputs['Scale'])
        ad = m.n('VectorMath', operation='ADD'); m.l(vec, ad.inputs[0]); m.l(off.outputs[0], ad.inputs[1]); vec = ad.outputs[0]
    def tex(file, data=True):
        t = m.n('TexImage', projection='BOX', projection_blend=.15); t.image = bpy.data.images.load(os.path.join(d, file + '.jpg'), check_existing=True)
        if data: t.image.colorspace_settings.name = 'Non-Color'
        m.l(vec, t.inputs['Vector']); return t.outputs['Color']
    col = tex('Diffuse', False)
    if axis in 'xz':  # deepen the grain so it still reads under warm light
        g = m.n('Gamma', Gamma=1.7 if DAY else 2.1); m.l(col, g.inputs[0]); col = g.outputs[0]
    if calm:  # pull light mortar back towards one tone
        mx = m.n('MixRGB', Fac=calm[1]); m.l(col, mx.inputs['Color1']); mx.inputs['Color2'].default_value = lin(calm[0]); col = mx.outputs[0]
    def mul(c, k):
        mx = m.n('MixRGB', blend_type='MULTIPLY', Fac=1); m.l(c, mx.inputs['Color1']); mx.inputs['Color2'].default_value = k; return mx.outputs[0]
    if tint: col = mul(col, tuple(v * gain for v in lin(tint)[:3]) + (1,))
    elif gain != 1: col = mul(col, (gain, gain, gain, 1))
    rg = m.n('MapRange'); m.l(tex('Rough'), rg.inputs[0]); rg.inputs['To Min'].default_value, rg.inputs['To Max'].default_value = rough; rgh = rg.outputs[0]
    if stains:
        no = m.n('TexNoise', Scale=.9, Detail=7, Roughness=.62); m.l(m.coords('Position', (1.6, 1, .55)), no.inputs['Vector'])
        dk = m.ramp(no.outputs['Fac'], [(.36, '#5a5a5a'), (.62, '#ffffff')])
        mx = m.n('MixRGB', blend_type='MULTIPLY', Fac=stains); m.l(col, mx.inputs['Color1']); m.l(dk, mx.inputs['Color2']); col = mx.outputs[0]
        ml = m.n('MixRGB', blend_type='MULTIPLY', Fac=stains); m.l(rgh, ml.inputs['Color1']); m.l(dk, ml.inputs['Color2']); rgh = ml.outputs[0]
    m.l(col, m.b.inputs['Base Color']); m.l(rgh, m.b.inputs['Roughness']); m.bump(tex('Displacement'), bump, depth); return m.m

WALL = scan('Wall', 'painted_plaster_wall', 2.1, '#8d9c8c' if DAY else '#48665a', 1.15 if DAY else 1.6, None, (.45, .95), .5, 'fixed', .45, .012)
CEIL = scan('Ceiling', 'painted_plaster_wall', 2.4, '#cfcdc2' if DAY else '#5d6a62', 1.1, None, (.6, 1), .4, 'fixed', .3)
OAK = scan('Oak', 'walnut_veneer', .9, '#e9dfcf' if DAY else '#e6d2b8', 1.25 if DAY else 1.35, None, (.18, .6), .25, 'x', .35, .002); OAKV = scan('OakV', 'walnut_veneer', .9, '#e9dfcf' if DAY else '#e6d2b8', 1.25 if DAY else 1.35, None, (.18, .6), .25, 'z', .35, .002); OAKY = OAKV
WETWOOD = scan('WetWood', 'oak_veneer_01', .9, '#b9a184' if DAY else '#7d6248', 1.2, None, (.4, .9) if DAY else (.12, .5), .4, 'x', .6, .003); WETWOODV = scan('WetWoodV', 'oak_veneer_01', .9, '#b9a184' if DAY else '#7d6248', 1.2, None, (.4, .9) if DAY else (.12, .5), .4, 'z', .6, .003)
RED = scan('RedWood', 'walnut_veneer', .9, '#a5604a', 1.2, None, (.2, .6), .25, 'z', .4, .002); WHITE = plain('Paper', '#e9e6dc', .8); BLACK = plain('Black', '#111312', .45)
ALU = plain('Aluminium', '#c9ccce', .28, 1); BRASS = plain('Brass', '#b98a3a', .3, 1); STONE = scan('Stone', 'painted_plaster_wall', .8, '#a5a29a' if DAY else '#5b625f', .9, None, (.5, 1) if DAY else (.08, .5), .6, 'fixed', .7)
MUG = plain('Mug', '#e8e4d8', .25)

# ------------------------------------------------------------------ geometry
def link(ob, mat=None, parent=None):
    scene.collection.objects.link(ob)
    if mat: ob.data.materials.append(mat)
    if parent: ob.parent = parent
    return ob

def box(w, h, d, x, y, z, mat, bevel=.004, turn=0, parent=None):
    """w along x, h up, d along z; bevelled so edges catch light"""
    me = bpy.data.meshes.new('box')
    X, Y, Z = w / 2, d / 2, h / 2
    v = [(a * X, b * Y, c * Z) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    me.from_pydata(v, [], f); me.update()
    ob = link(bpy.data.objects.new('box', me), mat, parent); ob.location = V(x, y, z); ob.rotation_euler.z = turn
    if bevel:
        b = ob.modifiers.new('b', 'BEVEL'); b.width = min(bevel, w / 3, h / 3, d / 3); b.segments = 3
        me.shade_smooth(); ob.modifiers.new('n', 'WEIGHTED_NORMAL')
    return ob

def cyl(r, h, x, y, z, mat, r2=None, parent=None, tilt=(0, 0, 0), seg=48):
    bpy.ops.mesh.primitive_cone_add(vertices=seg, radius1=r, radius2=r if r2 is None else r2, depth=h, location=V(x, y, z), rotation=tilt)
    ob = bpy.context.object; ob.data.materials.append(mat); ob.data.shade_smooth()
    b = ob.modifiers.new('b', 'BEVEL'); b.width = min(.003, h / 4, r / 4); b.segments = 2; ob.modifiers.new('n', 'WEIGHTED_NORMAL')
    if parent: ob.parent = parent
    return ob

def ball(r, x, y, z, mat, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=r, location=V(x, y, z)); ob = bpy.context.object
    ob.scale = scale; ob.data.materials.append(mat); ob.data.shade_smooth(); return ob

def rod(a, b, r, mat):
    a, b = V(*a), V(*b); d = b - a
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d.length, location=(a + b) / 2, rotation=d.to_track_quat('Z', 'Y').to_euler()); bpy.context.object.data.materials.append(mat); bpy.context.object.data.shade_smooth()

def sheet(w, h, x, y, z, mat, turn=0):
    """Flat print. turn 0 faces the street side, pi faces into the room, +-pi/2 the side walls"""
    me = bpy.data.meshes.new('sheet'); me.from_pydata([(-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(); 
    for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]): uv.data[i].uv = c
    ob = link(bpy.data.objects.new('sheet', me), mat); ob.location = V(x, y, z); ob.rotation_euler.z = turn; return ob

def cushion(w, h, d, x, y, z, mat, turn=0, puff=2):
    ob = box(w, h, d, x, y, z, mat, 0, turn); s = ob.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 4
    for e in range(puff - 1): pass
    c = ob.modifiers.new('c', 'CAST'); c.factor = -.25; ob.data.shade_smooth(); return ob

# ---- scanned objects: load once, then place linked copies
_lib = {}
def parts(name):
    if name not in _lib:
        old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(ASSETS, name, name + '.gltf'))
        bpy.context.view_layer.update(); new = [o for o in bpy.data.objects if o not in old]; keep = {}
        for o in new:
            if o.type == 'MESH': keep[o.name.split('.')[0]] = (o.data, o.matrix_world.copy())
        for o in new: bpy.data.objects.remove(o, do_unlink=True)
        _lib[name] = keep
    return _lib[name]
def put(name, x, y, z, turn=0, scale=1, only=None, centre=False, tilt=(0, 0)):
    """turn in degrees; at 0 the front faces the street"""
    e = bpy.data.objects.new(name, None); scene.collection.objects.link(e); e.location = V(x, y, z); e.rotation_euler = (math.radians(tilt[0]), math.radians(tilt[1]), math.radians(turn)); e.scale = (scale,) * 3
    for k, (me, mw) in parts(name).items():
        if only and not any(k.endswith(q) for q in only): continue
        o = bpy.data.objects.new(k, me); scene.collection.objects.link(o); mat = mw.copy()
        if centre: mat.translation = (0, 0, 0)
        o.parent = e; o.matrix_local = mat
    return e
VOL = [k for k in parts('book_encyclopedia_set_01')]
def recolour_books():
    """Same scans, but every book gets its own colour and age"""
    for mat in {m for me, _ in parts('book_encyclopedia_set_01').values() for m in me.materials}:
        t = mat.node_tree; b = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'); src = b.inputs['Base Color'].links[0].from_socket
        info = t.nodes.new('ShaderNodeObjectInfo'); hs = t.nodes.new('ShaderNodeHueSaturation')
        def rnd(mult, lo, hi):
            a = t.nodes.new('ShaderNodeMath'); a.operation = 'MULTIPLY'; a.inputs[1].default_value = mult; t.links.new(info.outputs['Random'], a.inputs[0])
            f = t.nodes.new('ShaderNodeMath'); f.operation = 'FRACT'; t.links.new(a.outputs[0], f.inputs[0])
            g = t.nodes.new('ShaderNodeMapRange'); g.inputs['To Min'].default_value = lo; g.inputs['To Max'].default_value = hi; t.links.new(f.outputs[0], g.inputs[0]); return g.outputs[0]
        t.links.new(rnd(13.7, .43, .62), hs.inputs['Hue']); t.links.new(rnd(37.1, .2, .9 if DAY else 1), hs.inputs['Saturation']); t.links.new(rnd(71.3, .3, 1.2 if DAY else 1.5), hs.inputs['Value'])
        t.links.new(src, hs.inputs['Color']); t.links.new(hs.outputs[0], b.inputs['Base Color'])
recolour_books()
def width(k): xs = [v.co.x for v in parts('book_encyclopedia_set_01')[k][0].vertices]; return max(xs) - min(xs)

# Outside wall around the window
BR = scan('Brick', 'dark_brick_wall', 1.15, '#d2cfca' if DAY else '#9fb0b4', 1.3 if DAY else .95, ('#6e665c', .45) if DAY else ('#43403c', .62), (.45, 1) if DAY else (.12, .7), .9, 'fixed', .3 if DAY else .75, .02)
L, R = -WIN['w'] / 2, WIN['w'] / 2
for a in ((14, 16, .2, L - 7, 2, 0), (14, 16, .2, R + 7, 2, 0), (WIN['w'], 10 - HEAD, .2, 0, (10 + HEAD) / 2, 0), (WIN['w'], SILL + 6, .2, 0, (SILL - 6) / 2, 0)): box(*a, BR, 0)
box(WIN['w'] + .16, .09, .28, 0, HEAD + .02, .01, WETWOOD); box(WIN['w'] + .3, .07, .42, 0, SILL - .02, .06, STONE, .01)
box(WIN['w'] + .2, .05, .26, 0, SILL + .02, -.1, OAK, .008)
for s in (L, R): box(.09, WIN['h'] + .05, .28, s, WIN['y'], .01, WETWOODV)
# Inside trim
for s in (-1, 1): box(.1, WIN['h'] + .2, .03, s * (WIN['w'] / 2 + .05), WIN['y'], -.115, OAKV)
box(WIN['w'] + .3, .1, .03, 0, HEAD + .06, -.115, OAK)
# Neighbours: unlit windows
GLASS = plain('DarkGlass', '#0a0f12', .06); FR = plain('Frame', '#1e2523', .5)
for x, y in ((-4.7, 1.62), (4.7, 1.62), (-4.7, 4.75), (0, 4.75), (4.7, 4.75), (-4.7, -1.5), (0, -1.5), (4.7, -1.5)):
    if y == 1.62 and x < 0: continue  # the headline sits here
    if args.portrait and x == 0 and y > 2: continue
    box(1.9, 1.35, .02, x, y, .1, GLASS, 0); box(2.2, .07, .4, x, y - .7, .06, STONE, .01); box(2.02, .08, .1, x, y + .7, .12, FR); box(.05, 1.35, .06, x, y, .12, FR)
    for s in (-1, 1): box(.08, 1.4, .1, x + s * .96, y, .12, FR)

# Curtains: soft folds that bunch up as they open
CL = check_cloth(); curtains = []
for side in (-1, 1):
    W, H, nx, ny = WIN['w'] / 2 + .04, WIN['h'] + .22, 180, 24
    vs, fs, uvs = [], [], []
    for j in range(ny + 1):
        for i in range(nx + 1):
            u, v = i / nx, j / ny
            fold = math.sin(u * math.tau * 6.5 + side) * .032 * (1.15 - .35 * v) + math.sin(u * 17 + v * 3 + side * 2) * .012 + math.sin(u * 5.3 + v * 5 + side) * .018 * (1 - v)
            vs.append((-side * (u + math.sin(v * 4 + u * 9) * .006) * W, fold, (v - .5) * H - math.sin(u * 7 + side) * .008 * (1 - v))); uvs.append((u * 1.0, v * 1.45))
    for j in range(ny):
        for i in range(nx): a = j * (nx + 1) + i; fs.append((a, a + 1, a + nx + 2, a + nx + 1))
    me = bpy.data.meshes.new('curtain'); me.from_pydata(vs, [], fs); uv = me.uv_layers.new()
    for lp in me.loops: uv.data[lp.index].uv = uvs[lp.vertex_index]
    me.shade_smooth(); ob = link(bpy.data.objects.new('curtain', me), CL); ob.location = V(side * (WIN['w'] / 2 + .02), WIN['y'] + .02, -.2); curtains.append(ob)
rod((-1.2, HEAD + .13, -.2), (1.2, HEAD + .13, -.2), .012, BRASS)

# Room shell
D = -BACK
box(RX * 2, .1, D, 0, -.05, BACK / 2, scan('Floor', 'old_wooden_floor_02', 2.0, None, .8, None, (.12, .75), .35, 'fixed', .25, .004), 0); box(RX * 2 + .2, .1, D, 0, TOP + .05, BACK / 2, CEIL, 0); box(RX * 2, TOP, .1, 0, TOP / 2, BACK - .05, WALL, 0)
for s in (-1, 1): box(.1, TOP, D, s * (RX + .05), TOP / 2, BACK / 2, WALL, 0)
for a in ((RX - .95, TOP, .02, -(RX + .95) / 2, TOP / 2, -.105), (RX - .95, TOP, .02, (RX + .95) / 2, TOP / 2, -.105), (1.9, TOP - HEAD, .02, 0, (TOP + HEAD) / 2, -.105), (1.9, SILL, .02, 0, SILL / 2, -.105)): box(*a, WALL, 0)
box(RX * 2, .12, .02, 0, .06, BACK + .01, OAK); box(.02, .12, D, -RX + .01, .06, BACK / 2, OAKY); box(.02, .12, D, RX - .01, .06, BACK / 2, OAKY); box(RX * 2, .12, .02, 0, .06, -.125, OAK)

# Desk
box(2.3, .045, .76, 0, .75, -.5, OAK, .008); box(.5, .7, .66, -.86, .37, -.5, OAKV)
for i in range(3): box(.44, .19, .02, -.86, .16 + i * .215, -.835, OAK, .006); cyl(.012, .03, -.86, .16 + i * .215, -.86, BRASS, tilt=(math.pi / 2, 0, 0))
for z in (-.18, -.82): box(.06, .72, .06, 1.08, .36, z, OAKV)
box(1.7, .09, .03, .25, .68, -.8, OAK)

# Computer: back to the street, screen to the room
SZ = SCREEN['z']
box(SCREEN['w'] + .03, SCREEN['h'] + .03, .012, 0, SCREEN['y'], SZ + .0085, BLACK, .005); box(SCREEN['w'] + .034, SCREEN['h'] + .034, .012, 0, SCREEN['y'], SZ + .019, ALU, .006)
box(.13, .24, .01, 0, .9, SZ + .055, ALU, .004); box(.22, .008, .19, 0, .777, SZ + .03, ALU, .004)
sheet(SCREEN['w'], SCREEN['h'], 0, SCREEN['y'], SZ, glow('Screen', '#FFFFFF', 1.1), math.pi)
box(.42, .012, .12, -.02, .78, -.73, ALU, .005)
KEY = plain('Key', '#b9b9b4', .5)
for r in range(5):
    for c in range(14): box(.0242, .006, .0155, -.02 - .189 + c * .029, .788, -.685 - r * .0215, KEY, .0015)
cushion(.062, .03, .105, -.31, .79, -.73, KEY)

# Lamp, clamped to the back of the desk
LX, LZ = -.78, -.3
put('desk_lamp_arm_01', LX, .775, LZ, -62, .78)
_me, _mw = next(iter(parts('desk_lamp_arm_01').values())); _head = [_mw @ v.co for v in _me.vertices]; _top = max(v.z for v in _head); _head = [v for v in _head if v.z > _top - .16]
_c = sum(_head, Vector()) / len(_head); _a = math.radians(-62); HEADP = (LX + .78 * (_c.x * math.cos(_a) - _c.y * math.sin(_a)), .775 + .78 * (min(v.z for v in _head)), LZ - .78 * (_c.x * math.sin(_a) + _c.y * math.cos(_a)))
print('lamp head', HEADP)
ball(.024, HEADP[0], HEADP[1] + .02, HEADP[2], glow('Bulb', '#ffcf8a', 55))

COVERS = [plain('Cover', '#6b7d5a', .55)]
def pile(x, z, y, n):
    for i in range(n):
        k = random.choice(VOL); w = width(k); sc = random.uniform(.88, 1.12)
        e = put('book_encyclopedia_set_01', x + random.uniform(-.02, .02), y, z + random.uniform(-.015, .015), 0, sc, [k], True)
        o = e.children[0]; me = o.data; lo = [min(v.co[i] for v in me.vertices) for i in range(3)]; hi = [max(v.co[i] for v in me.vertices) for i in range(3)]
        o.matrix_local.identity(); o.location = -Vector([(a + b) / 2 for a, b in zip(lo, hi)]); f = bpy.data.objects.new('flat', None); scene.collection.objects.link(f); f.parent = e; o.parent = f
        f.rotation_euler = (0, -math.pi / 2, 0); e.rotation_euler.z = random.uniform(-.2, .2) + math.pi * (random.random() < .8); e.location.z += w * sc / 2; y += w * sc
    return y
pile(.82, -.44, .773, 9)
TOPY = .773
put('tea_set_01', .55, TOPY, -.7, 0, .95, ['saucer_circular_03'], True); put('tea_set_01', .55, TOPY + .008, -.7, 40, .95, ['cup_small_01'], True)
put('tea_set_01', .33, TOPY, -.62, 0, 1.12, ['plate_large_circular_03'], True)
put('stationery_supplies', -.5, TOPY + .003, -.42, 20, 1, ['pencilcup'], True)
for k, a, b, t in (('pencil_new_a', 8, 6, 0), ('pen_blue', -9, 5, 1), ('pencil_used', 4, -10, 2)):
    e = put('stationery_supplies', -.5 + (t - 1) * .012, TOPY + .075, -.42, 20 * t, 1, [k], True, tilt=(a, b)); o = e.children[0]; o.rotation_euler = (0, math.pi / 2, 0)
put('stationery_supplies', -.42, TOPY + .005, -.74, 68, 1, ['pencil_old'], True)
put('potted_plant_04', -.42, TOPY, -.26, 0, .9)
put('potted_plant_04', .66, SILL + .017, .14, 70, .95); put('potted_plant_01', 1.5, 0, -.42, 30, .92)

# A slice of watermelon on a plate
def melon():
    n, t, R = 64, .034, .09; vs, fs = [], []
    for side in (-1, 1):
        vs.append((0, side * t / 2, 0))
        for k in range(1, 9):
            for i in range(n + 1): a = math.pi * i / n; vs.append((math.cos(a) * R * k / 8, side * t / 2, -math.sin(a) * R * k / 8))
    row = n + 1; half = 1 + 8 * row
    for h in (0, half):
        for i in range(n):
            q = (h, h + 1 + i, h + 2 + i); fs.append(q if h else q[::-1])
            for k in range(7): a = h + 1 + k * row + i; q = (a, a + row, a + row + 1, a + 1); fs.append(q if h else q[::-1])
    for i in range(n): a = 1 + 7 * row + i; fs.append((a, a + 1, a + 1 + half, a + half))
    for i in (0, n):  # flat cut on top
        for k in range(8):
            a = 0 if k == 0 else 1 + (k - 1) * row + i; b = 1 + k * row + i; q = (a, b, b + half, a + half); fs.append(q if i == 0 else q[::-1])
    me = bpy.data.meshes.new('melon'); me.from_pydata(vs, [], fs); m = M('Melon', '#e2333c', .22, spec=.6)
    ln = m.n('VectorMath', operation='LENGTH'); sep = m.n('SeparateXYZ'); co = m.n('CombineXYZ'); m.l(m.n('TexCoord').outputs['Object'], sep.inputs[0]); m.l(sep.outputs[0], co.inputs[0]); m.l(sep.outputs[2], co.inputs[2]); m.l(co.outputs[0], ln.inputs[0])
    no = m.n('TexNoise', Scale=55, Detail=7, Roughness=.65); m.l(m.coords(), no.inputs['Vector'])
    ad = m.n('Math', operation='MULTIPLY_ADD'); m.l(no.outputs['Fac'], ad.inputs[0]); ad.inputs[1].default_value = .012; m.l(ln.outputs['Value'], ad.inputs[2])
    mr = m.n('MapRange'); m.l(ad.outputs[0], mr.inputs[0]); mr.inputs['From Max'].default_value = R + .006
    m.l(m.ramp(mr.outputs[0], [(0, '#c40d18'), (.5, '#cc1720'), (.8, '#d8362f'), (.87, '#eeb596'), (.9, '#e4efc4'), (.945, '#a9cf83'), (.965, '#2f6b25'), (1, '#173f16')]), m.b.inputs['Base Color'])
    m.bump(no.outputs['Fac'], .7, .004); m.set('Subsurface Weight', .15); m.set('Subsurface Radius', (.02, .006, .004)); m.set('Coat Weight', .5); m.set('Coat Roughness', .12)
    ob = link(bpy.data.objects.new('melon', me), m.m); ob.location = V(.33, TOPY + .108, -.62); ob.rotation_euler = (.0, 0, .35); return ob
melon()
SEED = plain('Seed', '#140b08', .18)
for i in range(9):
    a = math.pi * (i + .6) / 9.2; q = (.056, .034, .05)[i % 3]
    for sd in (-1, 1):
        o = ball(.0043, 0, 0, 0, SEED, (.62, .35, 1.2)); px, pz = math.cos(a) * q, -math.sin(a) * q; c, sn = math.cos(.35), math.sin(.35); py = sd * .0172
        o.location = V(.33, TOPY + .108, -.62) + Vector((px * c - py * sn, px * sn + py * c, pz)); o.rotation_euler = (0, -math.atan2(pz, px) - math.pi / 2, .35)

# Red drawers with a basketball
CX = -1.62
CX = -1.76; put('vintage_wooden_drawer_01', CX, 0, -.42, 180, .66); BY = 1.09 * .66; put('boombox', CX - .2, BY, -.4, 172, .7)
bb = M('Ball', '#b4501f', .7); no = bb.n('TexVoronoi', Scale=110); bb.l(bb.coords(), no.inputs['Vector']); bb.bump(no.outputs['Distance'], .3, .002); ball(.12, CX + .33, BY + .12, -.44, bb.m)
for rot in ((0, 0, 0), (math.pi / 2, 0, .3), (math.pi / 2, 0, .3 + math.pi / 2)):
    bpy.ops.mesh.primitive_torus_add(major_radius=.12, minor_radius=.0022, major_segments=96, location=V(CX + .33, BY + .12, -.44), rotation=rot); bpy.context.object.data.materials.append(BLACK)

# Chair, pushed aside
put('dining_chair_02', -1.5, 0, -1.42, 128)

# Shelves full of books; board heights are read off the scan
_sm, _sw = next(iter(parts('wooden_bookshelf_worn').values())); lv = {}
for p in _sm.polygons:
    if (_sw.to_3x3() @ p.normal).z > .95: h = round((_sw @ p.center).z, 2); lv[h] = lv.get(h, 0) + p.area
LV = []
for h in sorted(k for k in lv if lv[k] > .08):
    if not LV or h - LV[-1] > .1: LV.append(h)
print('shelf boards', LV)
for zc in (-1.95, -3.36):
    put('wooden_bookshelf_worn', -RX + .3, 0, zc, 90)
    for h, nxt in zip(LV, LV[1:] + [2.6]):
        if nxt - h < .16 or h > 1.95: continue
        z = zc + .56; stop = zc - .56 + random.choice((0, 0, .25, .4)); cap = min(.96, (nxt - h - .035) / .237)
        while z > stop + .04:
            k = random.choice(VOL); sc = cap * random.uniform(.84, 1); w = width(k) * sc
            put('book_encyclopedia_set_01', -RX + .4 - random.uniform(0, .03), h, z - w / 2, 90, sc, [k], True); z -= w + .0015
        if stop > zc - .5: put(*(('potted_plant_04', -RX + .36, h, stop - .12, 30, min(.9, (nxt - h) / .3)) if random.random() < .5 else ('tea_set_01', -RX + .36, h, stop - .14, 60, 1.1, ['teapot_01', 'teapot_01_lid'], True)))

# Bed
put('vintage_day_bed', RX - .5, 0, -1.72, -90, 1.02); put('throw_pillows_01', RX - .42, .47, -1.35, -80, .78, ['pillow01'], True); put('throw_pillows_01', RX - .4, .47, -2.2, -110, .75, ['pillow02'], True)
RUG = scan('Rug', 'wool_boucle', .5, '#cfc6b4', .9, None, (.8, 1), 1, 'fixed', 0, .012); box(2.3, .016, 1.55, -.05, .008, -2.05, RUG, .007, .06)
put('wall_clock', .52, 2.12, BACK + .003, 0, 1)

def cable(pts, rad, mat):
    c = bpy.data.curves.new('cable', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = rad; c.bevel_resolution = 4; sp_ = c.splines.new('NURBS'); sp_.points.add(len(pts) - 1); sp_.use_endpoint_u = True; sp_.order_u = 4
    for q, a in zip(sp_.points, pts): q.co = (*V(*a), 1)
    link(bpy.data.objects.new('cable', c), mat)
cable([(0, .86, -.4), (.02, .8, -.33), (.1, .778, -.26), (.24, .777, -.2), (.3, .775, -.13), (.31, .6, -.13), (.3, .2, -.14)], .003, WHITE)
cable([(-.02, .784, -.67), (-.04, .779, -.6), (-.16, .777, -.5), (-.2, .777, -.36), (-.1, .777, -.24), (-.12, .7, -.13)], .002, WHITE)
def paper(w, h, x, y, z, turn, mat, curl=.006):
    n = 10; vs = [((i / n - .5) * w, (j / n - .5) * h, curl * ((2 * i / n - 1) ** 2 * (2 * j / n - 1) ** 2) * 2 + .0004) for j in range(n + 1) for i in range(n + 1)]
    me = bpy.data.meshes.new('paper'); me.from_pydata(vs, [], [(j * 11 + i, j * 11 + i + 1, j * 11 + i + 12, j * 11 + i + 11) for j in range(n) for i in range(n)]); uv = me.uv_layers.new()
    for lp in me.loops: uv.data[lp.index].uv = (vs[lp.vertex_index][0] / w + .5, vs[lp.vertex_index][1] / h + .5)
    me.shade_smooth(); ob = link(bpy.data.objects.new('paper', me), mat); ob.location = V(x, y, z); ob.rotation_euler.z = math.radians(turn)
PAPER = plain('Sheet', '#efece2', .85); _pp = os.path.join(ROOT, 'public', 'portfolio')
paper(.21, .297, -.66, .7735, -.62, 14, PAPER); paper(.21, .297, -.64, .7745, -.63, 174, picture('Proof', os.path.join(_pp, 'krispi.jpg'), .7, .7))
for x, z, t, c in ((.2, -.34, 8, '#8AFF24'), (.26, -.36, -14, '#f4d35e')): paper(.075, .075, x, .7738, z, t, plain('Note' + c, c, .8), .003)

if DAY:  # leaves: the scanned plant's foliage, reused as climbers on the wall and as trees over the street
    LF, _ = parts('potted_plant_01')['potted_plant_01_leaves']; _b = [v.co for v in LF.vertices]; LC = Vector([(min(v[i] for v in _b) + max(v[i] for v in _b)) / 2 for i in range(3)])
    def leaves(x, y, z, sc, flat=1):
        e = bpy.data.objects.new('lf', None); scene.collection.objects.link(e); e.location = V(x, y, z); e.scale = (sc, sc * flat, sc)
        o = bpy.data.objects.new('leaves', LF); scene.collection.objects.link(o); o.parent = e; R = Vector((random.uniform(-.5, .5), random.uniform(0, math.tau), random.uniform(0, math.tau))); o.rotation_euler = R
        o.location = -(o.rotation_euler.to_matrix() @ LC); return e
    def climb(pts, n, spread, lo=.4, hi=.62):
        for i in range(n):
            t = random.random() ** .85 * (len(pts) - 1); k = min(int(t), len(pts) - 2); u = t - k; thin = 1 - .55 * t / (len(pts) - 1)
            leaves(pts[k][0] + (pts[k + 1][0] - pts[k][0]) * u + random.gauss(0, spread * thin), pts[k][1] + (pts[k + 1][1] - pts[k][1]) * u + random.gauss(0, spread * thin), .07, random.uniform(lo, hi) * (.6 + .4 * thin), .3)
    climb([(4.2, -1.6), (3.0, -.2), (2.2, .9), (1.6, 1.9), (1.5, 2.7), (.6, 2.85), (-.7, 2.75)], 330, .22, .42, .72)
    climb([(3.4, -1.6), (3.2, .8), (3.6, 2.4), (3.1, 3.9), (3.8, 5.2)], 300, .34, .42, .75); climb([(-1.2, -1.7), (-.7, -.6), (-.9, .3), (-1.2, .75)], 95, .17)
    for i in range(430):  # trees across the street: seen from the room, and their shade falls on the wall
        a = random.choice(((-7.7, 6.0, 10), (-9.6, 4.6, 10.5), (-1.7, 5.8, 11.5), (2.6, 6.2, 11), (7, 5.5, 10.5), (.2, 3.2, 13)))
        leaves(a[0] + random.gauss(0, 1.35), a[1] + random.gauss(0, 1.5), a[2] + random.gauss(0, .9), random.uniform(.8, 1.35))
    BARK = scan('Bark', 'oak_veneer_01', .6, '#6b5a48', .8, None, (.8, 1), 1, 'z', .6, .02)
    for x, z in ((-7.9, 10), (-1.7, 11.5), (2.6, 11), (7, 10.5)): rod((x, -4, z), (x + .2, 5.4, z), .13, BARK); rod((x + .1, 3, z), (x + 1.3, 6, z + .3), .06, BARK); rod((x, 3.4, z), (x - 1.1, 6.4, z - .2), .05, BARK)
    for x, y, z in ((-4.05, 3.7, 4.9), (-3.7, 4.0, 4.9), (-3.3, 4.1, 4.8), (.9, -.05, 5.0), (1.2, -.2, 4.9)): leaves(x, y, z, .8)

# Walls: our own work and the mark
P = os.path.join(ROOT, 'public', 'portfolio')
def framed(w, h, x, y, z, img, turn=0, frame=OAK, pad=.045):
    dx, dz = {0: (0, 1), 180: (0, -1), 90: (1, 0), -90: (-1, 0)}[turn]
    b = box(w + pad, h + pad, .025, x, y, z, frame, .004, math.radians(turn)); 
    sheet(w, h, x + dx * .0135, y, z + dz * .0135, picture('Print' + os.path.basename(img), img, w / h), math.radians(turn))
framed(.8, .8, -.95, 1.62, BACK + .015, os.path.join(P, 'asli-malabari.jpg'), 0, BLACK); framed(.5, .5, -.12, 1.78, BACK + .015, os.path.join(P, 'krispi.jpg'), 0, BLACK); framed(.5, .34, -.12, 1.28, BACK + .015, os.path.join(P, 'orama-travel-brochure.jpg'), 0, BLACK)
framed(.34, .34, 1.42, 1.72, -.13, os.path.join(P, 'emara.jpg'), 180, BLACK, .02); framed(.42, .27, 1.44, 1.32, -.13, os.path.join(P, 'orama-travel-brochure.jpg'), 180, WHITE, .02); framed(.3, .38, -1.42, 1.66, -.13, os.path.join(P, 'remal-um-ghafa.jpg'), 180, WHITE, .02)
box(.92, 2.12, .05, 1.35, 1.06, BACK + .02, RED, .006); [box(.34, .8, .02, 1.35 + s * .2, .55 + k * .95, BACK + .05, RED, .012) for s in (-1, 1) for k in (0, 1)]; ball(.028, .98, 1.02, BACK + .09, BRASS)
for s in (-1, 1): box(.08, 2.2, .06, 1.35 + s * .5, 1.1, BACK + .03, OAKV)
box(1.08, .08, .06, 1.35, 2.2, BACK + .03, OAK)

# Lights across the street; the lens turns them into soft discs
for i in range(0 if DAY else 46):
    c, pw = random.choice((('#ffb45e', 9), ('#ffd7a0', 6), ('#ff8a4a', 6), ('#cfe4ff', 4)))
    sheet(.16, .22, random.uniform(-9, 9), random.uniform(-1.2, 3.6), 17, glow('StreetLight', c, pw * random.uniform(.5, 1.4)))

# Wet window glass; light passes straight through it, the camera sees the drops
def wet_glass():
    m = M('WetGlass', '#ffffff', 0); out = m.t.nodes['Material Output']; gl = m.n('BsdfGlass', IOR=1.12); gl.inputs['Roughness'].default_value = 0
    vec = m.coords('Position', (1, 1, .8)); h = None
    for sc, size, keep in ((26, .34, .45), (60, .36, .5), (120, .4, .6)):
        vo = m.n('TexVoronoi', Scale=sc, Randomness=1); m.l(vec, vo.inputs['Vector']); mr = m.n('MapRange', interpolation_type='SMOOTHERSTEP'); m.l(vo.outputs['Distance'], mr.inputs[0]); mr.inputs['From Min'].default_value = size; mr.inputs['From Max'].default_value = .0
        sp = m.n('SeparateColor'); m.l(vo.outputs['Color'], sp.inputs[0]); gt = m.n('Math', operation='GREATER_THAN'); m.l(sp.outputs[0], gt.inputs[0]); gt.inputs[1].default_value = keep
        ml = m.n('Math', operation='MULTIPLY'); m.l(mr.outputs[0], ml.inputs[0]); m.l(gt.outputs[0], ml.inputs[1]); sz = m.n('Math', operation='MULTIPLY'); m.l(ml.outputs[0], sz.inputs[0]); sz.inputs[1].default_value = 26 / sc
        if h: a = m.n('Math', operation='MAXIMUM'); m.l(h, a.inputs[0]); m.l(sz.outputs[0], a.inputs[1]); h = a.outputs[0]
        else: h = sz.outputs[0]
    b = m.n('Bump', Strength=.9, Distance=.006); m.l(h, b.inputs['Height']); m.l(b.outputs[0], gl.inputs['Normal'])
    cl = m.n('BsdfTransparent'); drop = m.n('Math', operation='GREATER_THAN'); m.l(h, drop.inputs[0]); drop.inputs[1].default_value = .02
    lp = m.n('LightPath'); vis = m.n('Math', operation='MULTIPLY'); m.l(lp.outputs['Is Camera Ray'], vis.inputs[0]); m.l(drop.outputs[0], vis.inputs[1])
    mx = m.n('MixShader'); m.l(vis.outputs[0], mx.inputs[0]); m.l(cl.outputs[0], mx.inputs[1]); m.l(gl.outputs[0], mx.inputs[2]); m.l(mx.outputs[0], out.inputs['Surface']); return m.m
if not DAY: sheet(WIN['w'], WIN['h'], 0, WIN['y'], .03, wet_glass())

def cloud(name, n, make, mat):
    vs, fs = [], []
    for _ in range(n): v, f = make(); b = len(vs); vs += v; fs += [tuple(i + b for i in q) for q in f]
    me = bpy.data.meshes.new(name); me.from_pydata(vs, [], fs); ob = link(bpy.data.objects.new(name, me), mat); ob.visible_shadow = ob.visible_diffuse = ob.visible_glossy = False; return ob
RAINH = 9
def streak():
    x, y, z, l, w = random.uniform(-6.5, 6.5), random.uniform(0, RAINH), random.uniform(.35, 7.5), random.uniform(.1, .26), random.uniform(.0009, .0018); v = []
    for k in (0, 1):  # stacked twice so it can fall without a gap
        o = -3 + k * RAINH; v += [tuple(V(x - w, y + o, z)), tuple(V(x + w, y + o, z)), tuple(V(x + w + .012, y + o + l, z)), tuple(V(x - w + .012, y + o + l, z))]
    return v, [(0, 1, 2, 3), (4, 5, 6, 7)]
rm = M('RainMat'); _t = rm.n('BsdfTransparent'); _e = rm.n('Emission'); _e.inputs[0].default_value = lin('#c3d6e2'); _e.inputs[1].default_value = .5; _x = rm.n('MixShader'); _x.inputs[0].default_value = .3; rm.l(_t.outputs[0], _x.inputs[1]); rm.l(_e.outputs[0], _x.inputs[2]); rm.l(_x.outputs[0], rm.t.nodes['Material Output'].inputs['Surface'])
rain = cloud('rain', 1500, streak, rm.m); rain.hide_render = DAY
def mote():
    c = Vector((random.uniform(-2.2, 2.2), random.uniform(.25, 4.4), random.uniform(.5, 2.4))); q = random.uniform(.0006, .0016)
    return [tuple(c + Vector(d) * q) for d in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1))], [(0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4), (2, 0, 5), (1, 2, 5), (3, 1, 5), (0, 3, 5)]
dust = cloud('dust', 380, mote, glow('DustMat', '#ffe9cc', .7))
if args.fog:
    air = bpy.data.materials.new('Air'); air.use_nodes = True; nt = air.node_tree; nt.nodes.remove(nt.nodes['Principled BSDF']); vs = nt.nodes.new('ShaderNodeVolumeScatter'); vs.inputs['Density'].default_value = args.fog * (.45 if DAY else 1); vs.inputs['Anisotropy'].default_value = .45; nt.links.new(vs.outputs[0], nt.nodes['Material Output'].inputs['Volume'])
    box(RX * 2 - .02, TOP - .02, D - .16, 0, TOP / 2, BACK / 2 - .06, air, 0)

# ------------------------------------------------------------------ light
w = bpy.data.worlds.new('w'); scene.world = w; w.use_nodes = True; wt = w.node_tree; bg = wt.nodes['Background']
env = wt.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(os.path.join(ASSETS, 'residential_garden', 'residential_garden.hdr'))
tc = wt.nodes.new('ShaderNodeTexCoord'); wm = wt.nodes.new('ShaderNodeMapping'); wm.inputs['Rotation'].default_value = (0, 0, math.radians(155)); wt.links.new(tc.outputs['Generated'], wm.inputs[0]); wt.links.new(wm.outputs[0], env.inputs[0])
# overcast photo graded down to a rainy blue hour
dk = wt.nodes.new('ShaderNodeMixRGB'); dk.blend_type = 'MULTIPLY'; dk.inputs[0].default_value = 1; dk.inputs[2].default_value = (.30, .52, .78, 1); wt.links.new(env.outputs[0], dk.inputs[1]); wt.links.new(dk.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = 1.25 if DAY else .42
if DAY: dk.inputs[2].default_value = (1.08, 1.0, .88, 1)
def area(name, color, power, size, at, to, sy=None):
    l = bpy.data.lights.new(name, 'AREA'); l.color = lin(color)[:3]; l.energy = power; l.size = size
    if sy: l.shape = 'RECTANGLE'; l.size_y = sy
    ob = bpy.data.objects.new(name, l); scene.collection.objects.link(ob); ob.location = V(*at); ob.rotation_euler = (V(*to) - V(*at)).to_track_quat('-Z', 'Y').to_euler(); ob.visible_camera = ob.visible_glossy = ob.visible_transmission = False; return ob
if DAY:
    sun = bpy.data.lights.new('Sun', 'SUN'); sun.color = lin('#ffd2a0')[:3]; sun.energy = 9.5; sun.angle = math.radians(.9); su = bpy.data.objects.new('Sun', sun); scene.collection.objects.link(su); su.rotation_euler = (V(.5, -.56, -1.25)).to_track_quat('-Z', 'Y').to_euler()
    area('SkyIn', '#e9eef0', 100, 1.75, (0, WIN['y'], -.02), (0, .9, -3), 1.2)
    area('Bounce', '#fff0dc', 44, 2.2, (.2, 2.8, -2.4), (.2, 0, -2.4))
    area('ScreenGlow', '#8AFF24', 1.6, .6, (0, 1.1, -.5), (0, .95, -2.4), .34)
area('Moon', '#9dbdd2', 2700, 1.6, (-9, 8, 7), (0, 1.2, 0))          # low side light, so the bricks stand out
area('WindowSky', '#8fb6d4', 26, 1.75, (0, WIN['y'], -.02), (0, .9, -3), 1.2)
area('RoomFill', '#ffc896', 42, 1.4, (.4, 2.75, -2.6), (.2, 0, -2.6))
area('CurtainGlow', '#ffab52', 90, .7, (-.2, 2.1, -1.5), (0, 1.6, 0), .5)
area('PictureLight', '#ffbe7c', 14, .3, (-.6, 2.75, BACK + .7), (-.6, 1.5, BACK), .1)
area('ScreenGlow', '#8AFF24', 4.5, .6, (0, 1.1, -.5), (0, .95, -2.4), .34)
sp = bpy.data.lights.new('LampSpot', 'SPOT'); sp.color = lin('#ffd3a0')[:3]; sp.energy = 72; sp.spot_size = math.radians(118); sp.spot_blend = .7; sp.shadow_soft_size = .03
if DAY:  # the night lights stay off
    for l in [q for q in bpy.data.lights if q.name in ('Moon', 'WindowSky', 'RoomFill', 'CurtainGlow', 'PictureLight', 'ScreenGlow.001')]: l.energy = 0
    sp.energy = 22
so = bpy.data.objects.new('LampSpot', sp); scene.collection.objects.link(so); so.location = V(HEADP[0], HEADP[1] - .01, HEADP[2]); so.rotation_euler = (V(HEADP[0] + .12, .75, HEADP[2] - .12) - so.location).to_track_quat('-Z', 'Y').to_euler()

# ------------------------------------------------------------------ camera: same keys as the approved prototype
port = args.portrait
W_ = args.width; H_ = round(W_ * (19.5 / 9 if port else 9 / 16) / 2) * 2
fov = math.radians(58 if port else 45); aspect = W_ / H_
cover = min(SCREEN['h'], SCREEN['w'] / aspect) / (2 * math.tan(fov / 2))
K = [ # p, x, y, z, yaw, pitch
    (0, 0 if port else -1.7, 2.5 if port else 1.75, 5.4 if port else 6.4, 0, 0), (.2, 0 if port else -.15, 1.75, 2.6, 0, -1), (.32, 0, 1.8, .1, 0, -5),
    (.41, .45, 1.75, -1.3, 45, -8), (.5, 1.15, 1.6, -2.2, 115, -8), (.61, .85, 1.4, -3.0, 158, -5), (.73, 0, 1.2, -2.75, 180, -1.5),
    (.82, 0, SCREEN['y'], -2.2, 180, 0), (1, 0, SCREEN['y'], SCREEN['z'] - cover * .9, 180, 0)]
def sample(c, p):
    n = len(K); i = 0
    while i < n - 2 and p > K[i + 1][0]: i += 1
    sl = lambda k: (K[k + 1][c] - K[k][c]) / (K[k + 1][0] - K[k][0])
    def tan(k):
        if k == 0: return 0
        if k == n - 1: return sl(n - 2)
        a, b = sl(k - 1), sl(k); return 0 if a * b <= 0 else 2 * a * b / (a + b)
    h = K[i + 1][0] - K[i][0]; t = min(1, max(0, (p - K[i][0]) / h)); t2, t3 = t * t, t ** 3
    return (2 * t3 - 3 * t2 + 1) * K[i][c] + (t3 - 2 * t2 + t) * h * tan(i) + (3 * t2 - 2 * t3) * K[i + 1][c] + (t3 - t2) * h * tan(i + 1)
cam = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cam); scene.collection.objects.link(co); scene.camera = co
cam.sensor_fit = 'VERTICAL'; cam.angle = fov; cam.clip_start = .01; cam.clip_end = 80
cam.dof.use_dof = True; cam.dof.aperture_fstop = 1.1 if not port else 1.6
FOCUS = [(0, K[0][3]), (.2, 2.6), (.3, 3.4), (.41, 2.3), (.5, 1.9), (.61, 2.5), (.73, 2.29), (.82, 1.74), (1, cover * .9)]
def focus(p):
    for (a, x), (b, y) in zip(FOCUS, FOCUS[1:]):
        if p <= b: t = (p - a) / (b - a); return x + (y - x) * t * t * (3 - 2 * t)
    return FOCUS[-1][1]
def pose(p):
    x, y, z, yaw, pitch = (sample(c, p) for c in range(1, 6))
    co.location = V(x, y, z); co.rotation_euler = (math.radians(90 + pitch), 0, math.radians(yaw))
    t = min(1, max(0, (p - .08) / .19)); o = .25 + .75 * t * t * (3 - 2 * t)
    for c in curtains: c.scale.x = 1 - o * .68
    cam.dof.aperture_fstop = (2.8 if port else 2.4) + .8 * min(1, max(0, (p - .6) / .2))
    if DAY: t = min(1, max(0, (p - .2) / .2)); scene.view_settings.exposure = -.5 + 1.45 * t * t * (3 - 2 * t)  # the eye adjusting to indoors
    cam.dof.focus_distance = focus(p) if p < .82 else SCREEN['z'] - z
    rain.location.z = -((p * 46) % RAINH) + 0; dust.location = (p * .5, p * -.3, p * .22)

# ------------------------------------------------------------------ render
r = scene.render; r.engine = 'CYCLES'; cy = scene.cycles
pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices()
for d in pr.devices: d.use = d.type == 'OPTIX'
cy.device = 'GPU'; cy.samples = args.samples; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .03; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.denoising_use_gpu = True
cy.max_bounces = 8; cy.diffuse_bounces = 4; cy.glossy_bounces = 3; cy.transmission_bounces = 6; cy.transparent_max_bounces = 24; cy.volume_bounces = 0; cy.sample_clamp_indirect = 4; cy.caustics_reflective = cy.caustics_refractive = False; cy.seed = 3
r.use_persistent_data = True; r.resolution_x = W_; r.resolution_y = H_; r.resolution_percentage = 100
r.image_settings.file_format = 'PNG'
scene.view_settings.view_transform = 'AgX'; scene.view_settings.look = 'AgX - Medium High Contrast' if DAY else 'AgX - High Contrast'; scene.view_settings.exposure = .45
if args.save: bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(args.save))

os.makedirs(args.out, exist_ok=True)
jobs = [(f's_{int(float(p) * 100):03d}', float(p)) for p in args.stills.split(',') if p]
if args.step:
    # Frames sit close together where the picture moves fast (the turn) and further apart where it is calm
    def moved(a, b):
        A, B = ([sample(c, p) for c in range(1, 6)] for p in (a, b))
        px = .5 / (math.tan(fov / 2) * aspect)  # one radian, as a share of the picture's width
        turn = math.hypot(math.radians(B[3] - A[3]), math.radians(B[4] - A[4]))
        return px * (turn + .45 * math.dist(A[:3], B[:3]) / max(.25, focus((a + b) / 2)))
    P, run, last = [0], 0, 0
    for i in range(1, 20001):
        run += moved((i - 1) / 20000, i / 20000)
        if run >= args.step or i / 20000 - last >= 1 / 130: P.append(i / 20000); run = 0; last = i / 20000
    if P[-1] < 1: P.append(1)
    end = len(P) - 1 if args.end < 0 else min(args.end, len(P) - 1)
    jobs += [(f'f_{i:04d}', P[i]) for i in range(args.start, end + 1) if (not args.only or str(i) in args.only.split(',')) and float(args.span.split(',')[0]) <= P[i] <= float(args.span.split(',')[1])]
    print('FILM', len(P), 'frames', flush=True)
    # Keys on every frame, so the camera leaves real motion blur
    for i, p in enumerate(P):
        pose(p)
        for o, paths in ((co, ('location', 'rotation_euler')), *((c, ('scale',)) for c in curtains)):
            for d in paths: o.keyframe_insert(d, frame=i)
    for o in (co, *curtains):
        for k in o.animation_data.action.fcurves:
            for q in k.keyframe_points: q.interpolation = 'LINEAR'
    scene.frame_start, scene.frame_end = 0, len(P) - 1
    r.use_motion_blur = True; r.motion_blur_shutter = .2; r.motion_blur_position = 'CENTER'
corners = [V(sx * SCREEN['w'] / 2, SCREEN['y'] + sy * SCREEN['h'] / 2, SCREEN['z']) for sx, sy in ((1, 1), (-1, 1), (-1, -1), (1, -1))]  # as seen from the room: TL TR BR BL
for name, p in jobs:
    if name[0] == 'f': scene.frame_set(int(name[2:]))
    pose(p); bpy.context.view_layer.update()
    path = os.path.join(args.out, name)
    # Screen corners, so the site can place the live home hero on it
    q = [world_to_camera_view(scene, co, c) for c in corners]
    facing = co.location.y > -SCREEN['z'] + .01
    json.dump({'p': p, 'screen': [[c.x * W_, (1 - c.y) * H_] for c in q] if facing and all(c.z > .001 for c in q) else None}, open(path + '.json', 'w'))
    if args.step and os.path.exists(path + '.png'): continue
    r.filepath = path + '.png'; bpy.ops.render.render(write_still=True); print('DONE', name, flush=True)
