"""Packs the baked room for the site:  python blender/room_pack.py BAKE_DIR public/room
The list of parts goes to src/components/home/room.json. Visitors keep these files for a week, so give changed ones new names"""
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter
from squeeze import squeeze
src, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True)
Image.MAX_IMAGE_PIXELS = None
parts, V, I, nv, ni = [], [], [], 0, 0
def add(name, picture, at, uv, light, idx):
    """at: x, y up, z to the street. Corners that share everything are merged"""
    global nv, ni
    lo, hi = at.min(0), at.max(0); span = np.maximum(hi - lo, 1e-6)
    row = np.zeros(len(at), dtype=[('p', '<u2', 3), ('s', '<u2'), ('t', '<u2', 2), ('c', 'u1', 4)])
    row['p'] = np.round((at - lo) / span * 65535); row['t'] = np.round(np.clip(uv, 0, 1) * 65535); row['c'][:, :3] = np.round(np.clip(light, 0, 1) * 255); row['c'][:, 3] = 255
    u, first, back = np.unique(row, return_index=True, return_inverse=True); order = np.argsort(first); rank = np.empty(len(order), int); rank[order] = np.arange(len(order))
    u = u[order]; idx = rank[back.ravel()][idx]
    parts.append(dict(name=name, picture=picture, indexed=[ni, len(idx)], vertices=[nv, len(u)], min=[round(float(x), 5) for x in lo], size=[round(float(x), 5) for x in span]))
    V.append(u.tobytes()); I.append(idx.astype('<u4').tobytes()); nv += len(u); ni += len(idx)
def quad(name, x0, x1, y0, y1, z):
    add(name, name, np.array([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], float), np.array([(0, 1), (1, 1), (1, 0), (0, 0)], float), np.ones((4, 3)), np.array([0, 1, 2, 0, 2, 3]))
d = np.load(os.path.join(src, 'mesh.npz'))
for n in d['names']: add(str(n), str(d[n + '_pic']), d[n + '_at'], d[n + '_uv'], d[n + '_light'], d[n + '_idx'])
quad('facade', -8.2, 6, -1.4, 5.6, .1)
quad('screen', -.31, .31, .92, 1.28, -.4605)
s = d['street']; quad('street', *[float(x) for x in s])
files, weights = {}, {}
for pic in sorted({p['picture'] for p in parts} - {'screen'}):  # the screen is plain white
    im = Image.open(os.path.join(src, pic + '.png')); im = im.convert('RGBA' if 'A' in im.mode and pic in ('facade', 'leaf') else 'RGB')
    if pic == 'street': im = im.filter(ImageFilter.GaussianBlur(5))  # out of focus, as a camera in the room would see it
    names = []
    for tag, scale in (('', 1), ('-s', 2)):
        f = f'{pic}{tag}.webp'; q = im if scale == 1 else im.resize((im.width // 2, im.height // 2), Image.LANCZOS)
        q.save(os.path.join(out, f), quality=82 if scale == 1 else 80, method=5); names.append(f); weights[f] = os.path.getsize(os.path.join(out, f))
    files[pic] = names
raw = squeeze(b''.join(V) + b''.join(I), nv)
with open(os.path.join(out, 'mesh.bin'), 'wb') as f: f.write(raw)  # the host compresses it on the way
weights['mesh.bin'] = os.path.getsize(os.path.join(out, 'mesh.bin'))
json.dump(dict(parts=parts, files=files, weights=weights), open(os.path.join(os.path.dirname(__file__), '../src/components/home/room.json'), 'w'), separators=(',', ':'))
print('vertices', nv, 'triangles', ni // 3, {k: v // 1024 for k, v in weights.items()})
print('big', sum(v for k, v in weights.items() if '-s.' not in k) // 1024, 'KB  small', sum(v for k, v in weights.items() if '-s.' in k or k == 'mesh.bin') // 1024, 'KB')
