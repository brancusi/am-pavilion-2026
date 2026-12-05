#!/usr/bin/env python3
"""Bake Tesa 41 for the game from Folio: the hall, the four islands and the works as they stand.

    python3 game/tools/bake-studio.py            # writes game/data/tesa41.glb

Reads (read-only) Folio's DATA tree (FOLIO_DATA, default the Dropbox artwork_library) and repo (FOLIO_REPO):
- the hall: shared-assets/octane_library/studios/tesa_41_pavilion (OBJ meshes from the artist's Blender model,
  v2 walls), its materials (scene_export.lua) and the photographs of the real walls they are textured with;
- the islands and the layout: scenes/2026-11-02_studio_setup/v10/islands.json (the artist's own positioning);
- the Cross, which v10 took out of the corner, from v9 (the game walks it, so it needs its place at home);
- each work's per-part OBJs, coloured from its config.toml [plaster.*] colours via units.json / parts.json.

Frame: Folio's (Octane's): metres, y up, right-handed; x along the hall (entrance -x, far end +x), the island wall
+z, the windows -z, interior floor y = 0. The game uses the same frame inside, so positions read straight across.
Transforms are build_scene.lua's: floor works  v' = R(turn) (v + lift) + (x, 0, z); island works
v' = R(island turn) (R(turn) v + (along, platform + lift, out)) + (island x, 0, island z).

Output: one GLB. Nodes: "hall" (meshes "hall|<material>|back" and "...|front": the island wall and the far end,
which the game cuts low: its camera looks from the south-east, past the water door, up the canal to the north gate), "roof", "islands", and one "work|<slug>" per work. Colours are display sRGB written
straight into baseColorFactor (the game renders without colour management); textures are the wall photographs,
downsized. Dense meshes (the organic-warp versions) are simplified by vertex clustering.
"""
import io, json, math, os, re, struct, sys
from pathlib import Path
from PIL import Image

DATA = Path(os.environ.get('FOLIO_DATA', Path.home() / 'Library/CloudStorage/Dropbox-AZStudios/Else Run/artwork_library'))
REPO = Path(os.environ.get('FOLIO_REPO', Path.home() / 'Documents/projects/folio'))
SPACE = DATA / 'shared-assets/octane_library/studios/tesa_41_pavilion'
SCENE = DATA / 'scenes/2026-11-02_studio_setup/v10/islands.json'
SCENE_CROSS = DATA / 'scenes/2026-11-02_studio_setup/v9/islands.json'
OUT = Path(__file__).resolve().parent.parent / 'data/tesa41.glb'
IN = 0.0254
TEX_MAX = 1536

# ── OBJ ──────────────────────────────────────────────────────────────────
def read_obj(path, pieces=False):
    """[(object, material, [((x,y,z),(u,v)|None) * 3]), ...] triangles, fan-triangulated."""
    vs, vts, out, obj, mtl, sec = [], [], [], '', '', 0
    for line in open(path, encoding='utf-8', errors='replace'):
        if line.startswith('v '):
            vs.append(tuple(map(float, line.split()[1:4])))
        elif line.startswith('vt '):
            vts.append(tuple(map(float, line.split()[1:3])))
        elif line.startswith('o ') or line.startswith('g '):
            obj = line[2:].strip(); sec += 1
        elif line.startswith('usemtl '):
            mtl = line[7:].strip(); sec += 1
        elif line.startswith('f '):
            pts = []
            for tok in line.split()[1:]:
                a = tok.split('/')
                vi = int(a[0]); vi = vi - 1 if vi > 0 else len(vs) + vi
                ti = None
                if len(a) > 1 and a[1]:
                    ti = int(a[1]); ti = ti - 1 if ti > 0 else len(vts) + ti
                pts.append((vs[vi], vts[ti] if ti is not None else None))
            for k in range(1, len(pts) - 1):
                out.append((f'{obj}#{sec}' if pieces else obj, mtl, (pts[0], pts[k], pts[k + 1])))
    return out

def cluster(tris, cell):
    """Vertex clustering: snap to a grid of `cell` metres, average each cluster, drop collapsed and repeated triangles."""
    key = lambda p: (round(p[0] / cell), round(p[1] / cell), round(p[2] / cell))
    acc = {}
    for t in tris:
        for p, _ in t:
            k = key(p); s = acc.setdefault(k, [0, 0, 0, 0]); s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; s[3] += 1
    rep = {k: (s[0] / s[3], s[1] / s[3], s[2] / s[3]) for k, s in acc.items()}
    seen, out = set(), []
    for t in tris:
        ks = [key(p) for p, _ in t]
        if len(set(ks)) < 3: continue
        sig = tuple(sorted(ks))
        if sig in seen: continue
        seen.add(sig); out.append(tuple((rep[k], None) for k in ks))
    return out

# ── Colours ──────────────────────────────────────────────────────────────
hexc = lambda h: tuple(int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))

def hall_materials():
    """Material name -> albedo image (relative to SPACE), parsed from the Blender export's node graphs."""
    src = (SPACE / 'scene_export.lua').read_text(errors='replace')
    start = src.index('["materials"] = {')
    blocks = re.split(r'\n  \["([^"]+)"\] = \{', src[start:])
    out = {}
    for name, body in zip(blocks[1::2], blocks[2::2]):
        for f in re.findall(r'\["file"\] = "([^"]+)"', body):
            if not re.search(r'Bump|Normal|Gloss|Cavity|_AO|Specular|Metal|ALpha|_Cache|_S\.', f):
                out[name] = f; break
    return out

def average(img):
    im = img.convert('RGB'); im.thumbnail((48, 48)); px = list(im.getdata())
    return tuple(sum(p[i] for p in px) / len(px) / 255 for i in range(3))

# The game's palette for the hall, by material name (display sRGB). Folio's photographs are only the
# guide: the game is stylized, sunlit and bright. Materials named brick* get brick courses in the game.
HALL_FLAT = [
    (r'GLASS|glass', '#8fe0ea'), (r'Windowframe', '#f4eee2'), (r'^Doors', '#2f9a6c'),
    (r'Rust|rust|platf|plateform|^Material', '#f2b234'),
    (r'woodbeam', '#8a5530'), (r'Roof Panel', '#c8643c'), (r'CONCRETE', '#efe3cc'), (r'white_plastic|Tiling', '#f4f0e8'),
    (r'LightSpots', '#fff3d6'), (r'EXIT|Exit', '#22b573'), (r'Stonefloor', '#e8d9bd'), (r'Grass', '#7cc35a'),
    (r'PILLARS|Pillars|Support', '#bd5d38'), (r'brick|Wall|wall|Entrance|entrance', '#d9774b'), (r'.', '#d9774b'),
]
BRICK = re.compile(r'Wall|wall|Entrance|entrance|PILLARS|Pillars|Support|brick')
FIXTURE = {'fire': '#ef3e36', 'dark': '#34506b', 'light': '#f4f0e8'}

# ── GLB writer ───────────────────────────────────────────────────────────
class GLB:
    def __init__(self):
        self.bin = bytearray(); self.j = {'asset': {'version': '2.0', 'generator': 'game/tools/bake-studio.py'},
            'scene': 0, 'scenes': [{'nodes': []}], 'nodes': [], 'meshes': [], 'accessors': [], 'bufferViews': [],
            'materials': [], 'textures': [], 'images': [], 'samplers': [{'wrapS': 10497, 'wrapT': 10497}], 'buffers': []}
        self.mats, self.texs = {}, {}

    def view(self, data, target=None):
        while len(self.bin) % 4: self.bin.append(0)
        v = {'buffer': 0, 'byteOffset': len(self.bin), 'byteLength': len(data)}
        if target: v['target'] = target
        self.bin += data; self.j['bufferViews'].append(v); return len(self.j['bufferViews']) - 1

    def accessor(self, floats, n, typ, minmax=False):
        a = {'bufferView': self.view(struct.pack(f'<{len(floats)}f', *floats), 34962), 'componentType': 5126,
             'count': len(floats) // n, 'type': typ}
        if minmax:
            a['min'] = [min(floats[i::n]) for i in range(n)]; a['max'] = [max(floats[i::n]) for i in range(n)]
        self.j['accessors'].append(a); return len(self.j['accessors']) - 1

    def texture(self, path):
        if path in self.texs: return self.texs[path]
        im = Image.open(path).convert('RGB'); im.thumbnail((TEX_MAX, TEX_MAX))
        b = io.BytesIO(); im.save(b, 'JPEG', quality=72, optimize=True)
        self.j['images'].append({'bufferView': self.view(b.getvalue()), 'mimeType': 'image/jpeg', 'name': Path(path).stem})
        self.j['textures'].append({'source': len(self.j['images']) - 1, 'sampler': 0})
        self.texs[path] = len(self.j['textures']) - 1; return self.texs[path]

    def material(self, name, rgb, tex=None):
        k = (name, rgb, tex)
        if k in self.mats: return self.mats[k]
        pbr = {'baseColorFactor': [round(c, 4) for c in rgb] + [1], 'metallicFactor': 0, 'roughnessFactor': 1}
        if tex is not None: pbr = {'baseColorFactor': [1, 1, 1, 1], 'baseColorTexture': {'index': self.texture(tex)}, 'metallicFactor': 0, 'roughnessFactor': 1}
        self.j['materials'].append({'name': name, 'pbrMetallicRoughness': pbr})
        self.mats[k] = len(self.j['materials']) - 1; return self.mats[k]

    def mesh(self, name, tris, mat, uv=False):
        pos, nor, tc = [], [], []
        for t in tris:
            (a, ta), (b, tb), (c, tcc) = t
            ux, uy, uz = b[0] - a[0], b[1] - a[1], b[2] - a[2]; vx, vy, vz = c[0] - a[0], c[1] - a[1], c[2] - a[2]
            nx, ny, nz = uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx
            l = math.sqrt(nx * nx + ny * ny + nz * nz) or 1
            for p, q in ((a, ta), (b, tb), (c, tcc)):
                pos += [round(p[0], 4), round(p[1], 4), round(p[2], 4)]; nor += [nx / l, ny / l, nz / l]
                if uv: tc += [q[0], 1 - q[1]] if q else [0, 0]
        attrs = {'POSITION': self.accessor(pos, 3, 'VEC3', True)}   # flat normals are made in the browser
        if uv: attrs['TEXCOORD_0'] = self.accessor(tc, 2, 'VEC2')
        self.j['meshes'].append({'name': name, 'primitives': [{'attributes': attrs, 'material': mat}]})
        self.j['nodes'].append({'name': name, 'mesh': len(self.j['meshes']) - 1})
        return len(self.j['nodes']) - 1

    def group(self, name, children, extras=None):
        n = {'name': name, 'children': children}
        if extras: n['extras'] = extras
        self.j['nodes'].append(n); i = len(self.j['nodes']) - 1; self.j['scenes'][0]['nodes'].append(i); return i

    def write(self, path):
        for k in ('textures', 'images'):
            if not self.j[k]: del self.j[k]
        if 'textures' not in self.j: del self.j['samplers']
        while len(self.bin) % 4: self.bin.append(0)
        self.j['buffers'] = [{'byteLength': len(self.bin)}]
        js = json.dumps(self.j, separators=(',', ':')).encode()
        while len(js) % 4: js += b' '
        body = struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(self.bin), 0x004E4942) + bytes(self.bin)
        path.write_bytes(struct.pack('<III', 0x46546C67, 2, 12 + len(body)) + body)

# ── Transforms ───────────────────────────────────────────────────────────
def rot(p, deg):
    a = math.radians(deg); c, s = math.cos(a), math.sin(a)
    return (p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c)

def moved(tris, f):
    return [tuple((f(p), q) for p, q in t) for t in tris]

# ── The hall ─────────────────────────────────────────────────────────────
# The near walls, which the game cuts low: the island wall (+z, south) and the far end (+x, the water door, east).
near = lambda cx, cz: cz > 7.2 or cx > 12.6

def bake_hall(g):
    mats = hall_materials()
    flat = lambda m: hexc(next(c for pat, c in HALL_FLAT if re.search(pat, m)))
    by = {}
    files = [SPACE / 'v2/geometry/walls.obj', SPACE / 'geometry/doors.obj', SPACE / 'geometry/windows.obj', SPACE / 'geometry/floor.obj']
    for f in files:
        for obj, mtl, t in read_obj(f):
            cx = sum(p[0] for p, _ in t) / 3; cz = sum(p[2] for p, _ in t) / 3
            side = 'front' if near(cx, cz) and f.stem != 'floor' else 'back'
            by.setdefault((mtl, side), []).append(t)
    kids = []
    for (mtl, side), tris in sorted(by.items()):
        rgb = flat(mtl)
        if len(tris) > 1500: tris = cluster(tris, 0.1)       # window frames and the like: game detail
        name = ('brick ' if BRICK.search(mtl) else '') + mtl
        kids.append(g.mesh(f'hall|{mtl}|{side}', tris, g.material(name, tuple(rgb))))
    # Fixtures (fire boxes, electric panels, pipes, bolts): each object as its box, in its material's colour.
    boxes = {}
    for obj, mtl, t in components(read_obj(SPACE / 'geometry/fixtures.obj', pieces=True)):
        b = boxes.setdefault(obj, [[1e9] * 3, [-1e9] * 3, {}])
        for p, _ in t:
            for i in range(3): b[0][i] = min(b[0][i], p[i]); b[1][i] = max(b[1][i], p[i])
        b[2][mtl] = b[2].get(mtl, 0) + 1
    fx = {}
    for obj, (lo, hi, ms) in boxes.items():
        if max(hi[i] - lo[i] for i in range(3)) < 0.08: continue          # bolts and plugs: too small to see
        mtl = max(ms, key=ms.get); img = mats.get(mtl)
        lum = sum(average(Image.open(SPACE / img))) / 3 if img and (SPACE / img).exists() else 0.5
        rgb = hexc(FIXTURE['fire'] if 'Fire' in mtl else FIXTURE['light'] if lum > 0.6 else FIXTURE['dark'])
        cz = (lo[2] + hi[2]) / 2; cx = (lo[0] + hi[0]) / 2
        side = 'front' if near(cx, cz) else 'back'
        fx.setdefault((tuple(round(c, 3) for c in rgb), side), []).extend(box_tris(lo, hi))
    for (rgb, side), tris in fx.items():
        kids.append(g.mesh(f'hall|fixture|{side}', tris, g.material('fixture', rgb)))
    g.group('hall', kids)
    roof = {}
    for obj, mtl, t in read_obj(SPACE / 'geometry/roof.obj'):
        roof.setdefault(mtl, []).append(t)
    g.group('roof', [g.mesh(f'roof|{m}', t, g.material(m, flat(m))) for m, t in roof.items()])

def components(tris):
    """Split each piece into its connected parts (triangles sharing a vertex), so a piece holding a row of fire boxes
    becomes one box each."""
    parent = {}
    def find(a):
        while parent.setdefault(a, a) != a: parent[a] = parent[parent[a]]; a = parent[a]
        return a
    key = lambda obj, p: (obj, round(p[0], 3), round(p[1], 3), round(p[2], 3))
    for obj, mtl, t in tris:
        ks = [find(key(obj, p)) for p, _ in t]
        for k in ks[1:]: parent[find(k)] = find(ks[0])
    return [(f'{obj}@{hash(find(key(obj, t[0][0])))}', mtl, t) for obj, mtl, t in tris]

def box_tris(lo, hi):
    x0, y0, z0 = lo; x1, y1, z1 = hi
    v = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
    q = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (3, 7, 6, 2), (0, 4, 7, 3), (1, 2, 6, 5)]
    out = []
    for a, b, c, d in q:
        out += [((v[a], None), (v[b], None), (v[c], None)), ((v[a], None), (v[c], None), (v[d], None))]
    return out

def prism(poly, y0, y1):
    """A vertical prism over a convex footprint [(x, z)...] (the islands' rectangles)."""
    n = len(poly); out = []
    # Wind counter-clockwise seen from above (+y), so the caps face out.
    area = sum(poly[i][0] * poly[(i + 1) % n][1] - poly[(i + 1) % n][0] * poly[i][1] for i in range(n))
    if area > 0: poly = poly[::-1]
    P = lambda i, y: ((poly[i % n][0], y, poly[i % n][1]), None)
    for i in range(1, n - 1):
        out += [(P(0, y1), P(i, y1), P(i + 1, y1)), (P(0, y0), P(i + 1, y0), P(i, y0))]
    for i in range(n):
        out += [(P(i, y0), P(i + 1, y0), P(i + 1, y1)), (P(i, y0), P(i + 1, y1), P(i, y1))]
    return out

def bake_islands(g, scene):
    white, plat, tris_w, tris_f, tris_p = hexc('#f2efe8'), hexc('#fbf9f4'), [], [], []
    for isl in scene['islands']:
        if not isl.get('on', 1): continue
        h = isl['wall']['height']['in'] * IN; ph = isl['platform']['height']['in'] * IN
        fp = isl['footprint_m']
        dst = tris_f if isl['position']['z_m'] > 7 else tris_w        # islands 2–4 stand against the island wall, nearest the camera
        dst += prism(fp['wall'], 0, h)
        for k, r in fp.items():
            if k.startswith('return'): dst += prism(r, 0, h)
        tris_p += prism(fp['platform'], 0, ph)
    g.group('islands', [g.mesh('islands|walls', tris_w, g.material('island wall', white)),
                        g.mesh('islands|walls|front', tris_f, g.material('island wall', white)),
                        g.mesh('islands|platforms', tris_p, g.material('island platform', plat))],
            {'islands': [{'number': i['number'], 'x': i['position']['x_m'], 'z': i['position']['z_m'], 'turn': i['position']['turn_deg'],
                          'width': i['wall']['width']['in'] * IN, 'depth': i['platform']['depth']['in'] * IN} for i in scene['islands']]})

# ── The works ────────────────────────────────────────────────────────────
def work_colours(cfg_path):
    # [plaster.<name>] ... colour = [r, g, b] (display sRGB 0-1); read by pattern so any Python 3 runs this.
    out = {}
    if cfg_path.exists():
        for name, body in re.findall(r'^\[plaster\.([\w]+)\][^\n]*\n(.*?)(?=^\[|\Z)', cfg_path.read_text(), re.M | re.S):
            m = re.search(r'^colour\s*=\s*\[([^\]]+)\]', body, re.M)
            if m: out[name] = tuple(float(v) for v in m.group(1).split(','))
    return out

def bake_work(g, slug, version, geo, cfg, place, title, extra=None):
    cols = work_colours(cfg)
    parts = []
    uj, pj = geo / 'units.json', geo / 'parts.json'
    if uj.exists():
        for u in json.loads(uj.read_text())['units']:
            parts.append((geo / f"{u['slug']}.obj", {None: u.get('plaster')}))
    elif pj.exists():
        for p in json.loads(pj.read_text())['parts']:
            m = {None: p.get('material')}; m.update(p.get('groups') or {})
            parts.append((geo / p['file'], m))
    else:
        parts = [(f, {None: None}) for f in sorted(geo.glob('*.obj'))]
    by = {}
    for f, mm in parts:
        if not f.exists(): continue
        tris = read_obj(f)
        groups = {}
        for obj, mtl, t in tris:
            groups.setdefault(mm.get(mtl, mm[None]) if mtl in mm else mm[None], []).append(t)
        for plaster, ts in groups.items():
            if len(ts) > 1500: ts = cluster(ts, 0.1)
            rgb = (extra or {}).get('force') or cols.get(plaster) or (0.6, 0.6, 0.6)
            by.setdefault(tuple(round(c, 4) for c in rgb), []).extend(moved(ts, place))
    kids = [g.mesh(f'work|{slug}|{i}', ts, g.material(f'{slug}', rgb)) for i, (rgb, ts) in enumerate(by.items())]
    g.group(f'work|{slug}', kids, {'title': title, 'slug': slug, 'version': version})
    return sum(len(t) for t in by.values())

TITLES = {
    'waoryb': "Who's Afraid of Red, Yellow, and Blue?", 'big_red': 'Big Red', 'blue_pink_red_yellow': 'Blue Pink Red Yellow',
    'small_red_cube': 'Small Red Cube', 'seven_steps_to_heaven': '7 Steps to Heaven',
    'leaning_slab_between_blocks': 'Leaning Slab Between Blocks', 'two_blocks_on_beams': 'Two Blocks on Beams', 'cross': 'The Cross',
}

def main():
    scene = json.loads(SCENE.read_text())
    g = GLB()
    bake_hall(g)
    bake_islands(g, scene)
    report = []
    for w in scene['floor_works']:
        x, z = w['position_m']; turn, lift = w.get('turn', 0), w.get('lift', 0) * IN
        place = lambda p, x=x, z=z, turn=turn, lift=lift: (lambda q: (q[0] + x, q[1], q[2] + z))(rot((p[0], p[1] + lift, p[2]), turn))
        n = bake_work(g, w['slug'], w['version'], DATA / f"works/{w['slug']}/{w['version']}/geometry",
                      REPO / f"works/{w['slug']}/{w['version']}/config.toml", place, TITLES.get(w['slug'], w['slug']))
        report.append((w['slug'], n))
    for isl in scene['islands']:
        a = isl.get('artwork')
        if not a: continue
        slug, ver = re.search(r'works/([^/]+)/(v\d+)/', a['ocs']).groups()
        ix, iz, it = isl['position']['x_m'], isl['position']['z_m'], isl['position']['turn_deg']
        up = isl['platform']['height']['in'] * IN * (1 if a.get('stands_on') == 'platform' else 0) + a.get('lift', 0) * IN
        al, out, tw = a['along']['in'] * IN, a['out']['in'] * IN, a.get('turn_deg', 0)
        def place(p, ix=ix, iz=iz, it=it, up=up, al=al, out=out, tw=tw):
            q = rot(p, tw); q = (q[0] + al, q[1] + up, q[2] + out); q = rot(q, it); return (q[0] + ix, q[1], q[2] + iz)
        n = bake_work(g, slug, ver, DATA / f'works/{slug}/{ver}/geometry', REPO / f'works/{slug}/{ver}/config.toml', place, TITLES.get(slug, slug))
        report.append((slug, n))
    # The Cross: home in the doors-end corner, as in v9 (v10 took it out for the renders; the game walks it).
    c = next(w for w in json.loads(SCENE_CROSS.read_text())['floor_works'] if w['slug'] == 'cross')
    x, z = c['position_m']; turn, lift = c.get('turn', 0), c.get('lift', 0) * IN
    place = lambda p: (lambda q: (q[0] + x, q[1], q[2] + z))(rot((p[0], p[1] + lift, p[2]), turn))
    n = bake_work(g, 'cross', 'v4', DATA / 'works/cross/v4/variants/no_room/geometry', REPO / 'works/cross/v4/config.toml',
                  place, 'The Cross', {'force': hexc('#9E1316')})       # the artist's Spartan Crimson sample
    report.append(('cross', n))
    OUT.parent.mkdir(parents=True, exist_ok=True)
    g.write(OUT)
    for s, n in report: print(f'  {s:32s} {n:6d} triangles')
    print(f'{OUT} {OUT.stat().st_size / 1e6:.2f} MB')

if __name__ == '__main__':
    main()
