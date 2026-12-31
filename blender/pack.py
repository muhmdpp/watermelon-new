"""Makes the iMac screen a blank white page on each render, then saves WebP frames for the site,
plus screen.json with where the screen is in each frame. The site draws the live home hero there.
  python blender/pack.py RENDER_DIR public/hero/wide 72
"""
import glob, json, os, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageChops, ImageDraw, ImageFilter

SRC, OUT, Q = sys.argv[1], sys.argv[2], int(sys.argv[3])
PAGE = (255, 255, 255)

def lens(im, full):
    """What a real lens adds: glow around lights, a hair of colour fringing at the edges, darker corners.
    full fades it all out while the screen fills the frame, so the last frame is the exact page colour"""
    k = 1 - full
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
        S = 2; mask = Image.new('L', (im.width * S, im.height * S), 0)
        ImageDraw.Draw(mask).polygon([(x * S, y * S) for x, y in q], fill=255)
        im.paste(PAGE, (0, 0, *im.size), mask.resize(im.size, Image.LANCZOS))
        q = [[round(x / im.width, 5), round(y / im.height, 5)] for x, y in q]
    im = lens(im, min(1, max(0, (meta['p'] - .86) / .12)))
    out = os.path.join(OUT, os.path.basename(png)[2:-4] + '.webp'); im.save(out, quality=Q, method=6); return os.path.getsize(out), q

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); fs = sorted(glob.glob(os.path.join(SRC, 'f_*.png')) + glob.glob(os.path.join(SRC, 's_*.png')))
    with ProcessPoolExecutor(6) as ex: done = list(ex.map(pack, fs))
    sizes = [d[0] for d in done]; json.dump([d[1] for d in done], open(os.path.join(OUT, 'screen.json'), 'w'), separators=(',', ':'))
    print(len(sizes), 'frames', round(sum(sizes) / 1e6, 2), 'MB, first', sizes[0] // 1000, 'KB')
