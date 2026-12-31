"""Downloads the CC0 Poly Haven scans used by room.py into blender/assets (not committed)."""
import hashlib, json, os, subprocess
from concurrent.futures import ThreadPoolExecutor
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assets')
TEX = 'dark_brick_wall painted_plaster_wall old_wooden_floor_02 walnut_veneer oak_veneer_01 rough_linen gingham_check wool_boucle'.split()
HDR = ['residential_garden']
MOD = 'desk_lamp_arm_01 book_encyclopedia_set_01 wooden_bookshelf_worn vintage_day_bed throw_pillows_01 dining_chair_02 vintage_wooden_drawer_01 potted_plant_01 potted_plant_04 calathea_orbifolia_01 boombox stationery_supplies wall_clock hanging_picture_frame_01 tea_set_01 alarm_clock_01'.split()

def curl(url, *a): return subprocess.run(['curl', '-sfL', '--retry', '3', '-m', '180', *a, url], capture_output=True, check=True).stdout
def jobs(name):
    f = json.loads(curl('https://api.polyhaven.com/files/' + name)); d = os.path.join(OUT, name)
    if name in HDR: return [(f['hdri']['4k']['hdr'], os.path.join(d, name + '.hdr'))]
    if name in TEX: return [(f[k]['2k']['jpg'], os.path.join(d, k + '.jpg')) for k in ('Diffuse', 'nor_gl', 'Rough', 'Displacement') if k in f]
    if 'gltf' not in f: print('no gltf:', name, list(f)); return []
    g = f['gltf']['2k' if '2k' in f['gltf'] else '1k']['gltf']
    return [(g, os.path.join(d, name + '.gltf'))] + [(v, os.path.join(d, *k.split('/'))) for k, v in g['include'].items()]
def ok(m, p): return os.path.exists(p) and hashlib.md5(open(p, 'rb').read()).hexdigest() == m['md5']
def get(j):
    m, p = j
    assert os.path.abspath(p).startswith(OUT) and m['url'].startswith('https://dl.polyhaven.org/'), m['url']
    if ok(m, p): return m['size']
    os.makedirs(os.path.dirname(p), exist_ok=True); curl(m['url'], '-o', p)
    assert ok(m, p), 'checksum ' + p
    return m['size']
with ThreadPoolExecutor(8) as ex:
    todo = [j for js in ex.map(jobs, TEX + HDR + MOD) for j in js]
    print(len(todo), 'files', round(sum(ex.map(get, todo)) / 1e6, 1), 'MB, checksums match')
