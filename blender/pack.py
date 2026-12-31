"""Puts the brand-lime screen and logo on each render, then saves WebP frames for the site.
  python blender/pack.py RENDER_DIR public/hero/wide 72
"""
import glob, json, os, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageChops, ImageDraw, ImageFilter

SRC, OUT, Q = sys.argv[1], sys.argv[2], int(sys.argv[3])
LIME, INK = (138, 255, 36), (13, 13, 13)
TW, TH = 2480, 1440  # same shape as the modelled screen

def screen_art(p):
    art = Image.new('RGB', (TW, TH), LIME)
    logo = Image.open('public/logo-full-dark.png').convert('RGBA')
    w = round(TW * .34); logo = logo.resize((w, round(w * logo.height / logo.width)), Image.LANCZOS)
    fade = min(1, max(0, (.985 - p) / .055))  # gone before the page takes over
    art.paste(Image.new('RGB', logo.size, INK), ((TW - logo.width) // 2, (TH - logo.height) // 2), logo.getchannel('A').point([round(v * fade) for v in range(256)]))
    return art

def solve(a, b):
    n = len(b); m = [r[:] + [v] for r, v in zip(a, b)]
    for i in range(n):
        k = max(range(i, n), key=lambda r: abs(m[r][i])); m[i], m[k] = m[k], m[i]
        m[i] = [v / m[i][i] for v in m[i]]
        for r in range(n):
            if r != i: f = m[r][i]; m[r] = [x - f * y for x, y in zip(m[r], m[i])]
    return [r[n] for r in m]

def lens(im, lime):
    """What a real lens adds: glow around lights, a hair of colour fringing at the edges, darker corners.
    lime fades it all out while the screen fills the frame, so the last frame is the exact brand colour"""
    k = 1 - lime
    if k <= 0: return im
    w, h = im.size
    hot = im.point([max(0, round((v - 178) * 255 / 77)) for v in range(256)] * 3)
    out = im
    for r, a in ((w / 160, .22), (w / 45, .20), (w / 14, .16)):
        g = hot.resize((w // 4, h // 4), Image.BOX).filter(ImageFilter.GaussianBlur(r / 4)).resize((w, h), Image.BICUBIC)
        out = ImageChops.screen(out, g.point([round(v * a * k) for v in range(256)] * 3))
    r, g, b = out.split(); d = round(w * .0009 * k)
    if d: r = r.resize((w + 2 * d, h + 2 * d), Image.BICUBIC).crop((d, d, d + w, d + h)); out = Image.merge('RGB', (r, g, b))
    v = Image.radial_gradient('L').resize((w, h), Image.BICUBIC).point([round(255 - max(0, x - 110) * .62 * k) for x in range(256)])
    return ImageChops.multiply(out, Image.merge('RGB', (v,) * 3))

def pack(png):
    im = Image.open(png).convert('RGB'); meta = json.load(open(png[:-4] + '.json')); q = meta['screen']
    if q:
        S = 2; W, H = im.width * S, im.height * S; q = [(x * S, y * S) for x, y in q]
        rows, rhs = [], []
        for (x, y), (u, v) in zip(q, [(0, 0), (TW, 0), (TW, TH), (0, TH)]):
            rows += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]; rhs += [u, v]
        # shrink the artwork first when it lands small, so the logo stays smooth
        art = screen_art(meta['p']); span = abs(q[1][0] - q[0][0]); k = min(1, max(.1, span / TW))
        small = art.resize((round(TW * k), round(TH * k)), Image.LANCZOS)
        c = solve(rows, rhs); sx, sy = small.width / TW, small.height / TH
        c = [c[0] * sx, c[1] * sx, c[2] * sx, c[3] * sy, c[4] * sy, c[5] * sy, c[6], c[7]]
        flat = small.transform((W, H), Image.PERSPECTIVE, c, Image.BICUBIC, fillcolor=LIME).resize(im.size, Image.LANCZOS)
        mask = Image.new('L', (W, H), 0); ImageDraw.Draw(mask).polygon(q, fill=255)
        im.paste(flat, (0, 0), mask.resize(im.size, Image.LANCZOS))
    im = lens(im, min(1, max(0, (meta['p'] - .86) / .12)))
    out = os.path.join(OUT, os.path.basename(png)[2:-4] + '.webp'); im.save(out, quality=Q, method=6); return os.path.getsize(out)

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); fs = sorted(glob.glob(os.path.join(SRC, 'f_*.png')) + glob.glob(os.path.join(SRC, 's_*.png')))
    with ProcessPoolExecutor(6) as ex: sizes = list(ex.map(pack, fs))
    print(len(sizes), 'frames', round(sum(sizes) / 1e6, 2), 'MB, first', sizes[0] // 1000, 'KB')
