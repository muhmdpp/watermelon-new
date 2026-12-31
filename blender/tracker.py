"""Live production tracker for the hero film: python blender/tracker.py  ->  http://localhost:5180
Counts the frames on disk. Steps that can't be counted are set by hand in production.json (local only:
it holds the render folders as "wide" and "tall", and a list of steps)."""
import glob, io, json, os, re, time
from functools import lru_cache
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); HERO = os.path.join(HERE, '..', 'public', 'hero')
TOTAL = {'wide': 160, 'tall': 120}
GUESS = {'wide': 14, 'tall': 9}  # seconds a frame, only until real frames can be timed

def config(): return json.load(open(os.path.join(HERE, 'production.json'), encoding='utf-8'))
def track(cfg, k):
    t = sorted(os.path.getmtime(f) for f in glob.glob(os.path.join(cfg[k], 'f_*.png'))); n = len(t); left = TOTAL[k] - n
    last = t[-11:]; pace = (last[-1] - last[0]) / (len(last) - 1) if len(last) > 3 else None
    return dict(done=n, total=TOTAL[k], pace=pace, left=left * (pace or GUESS[k]), quiet=time.time() - t[-1] if t else None)
def status():
    cfg = config(); tr = {k: track(cfg, k) for k in TOTAL}
    packed = sum(len(glob.glob(os.path.join(HERO, k, '*.webp'))) for k in TOTAL)
    tr['packed'] = dict(done=packed, total=sum(TOTAL.values()))
    steps = []
    for s in cfg['steps']:
        s = dict(s)
        if 'track' in s:
            t = tr[s['track']]; s['state'] = 'done' if t['done'] >= t['total'] else 'doing' if t['done'] else 'todo'; s['count'] = f"{t['done']} of {t['total']}"
        steps.append(s)
    return dict(tracks=tr, steps=steps)

@lru_cache(400)
def thumb(path, stamp, size):
    im = Image.open(path).convert('RGB'); im.thumbnail((size, size)); b = io.BytesIO(); im.save(b, 'JPEG', quality=84); return b.getvalue()

class H(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def send(self, body, kind, code=200, cache='no-store'):
        self.send_response(code); self.send_header('Content-Type', kind); self.send_header('Cache-Control', cache); self.send_header('Content-Length', str(len(body))); self.end_headers(); self.wfile.write(body)
    def do_GET(self):
        try:
            m = re.fullmatch(r'/(frame|small)/(wide|tall)/(\d{1,4})', self.path)
            if m:
                p = os.path.join(config()[m[2]], f'f_{int(m[3]):04d}.png'); return self.send(thumb(p, os.path.getmtime(p), 960 if m[1] == 'frame' else 120), 'image/jpeg', cache='max-age=600')
            if self.path == '/logo.png': return self.send(open(os.path.join(HERE, '..', 'public', 'logo-full-dark.png'), 'rb').read(), 'image/png')
            if self.path == '/status': return self.send(json.dumps(status()).encode(), 'application/json')
            if self.path == '/': return self.send(open(os.path.join(HERE, 'tracker.html'), 'rb').read(), 'text/html; charset=utf-8')
            self.send(b'not found', 'text/plain', 404)
        except (FileNotFoundError, OSError): 
            try: self.send(b'not ready', 'text/plain', 404)
            except OSError: pass  # the page was closed
if __name__ == '__main__': ThreadingHTTPServer(('127.0.0.1', 5180), H).serve_forever()
