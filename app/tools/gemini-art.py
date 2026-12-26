"""gemini-art.py — THE GAMES' PAINTED ART (owner, 26 Dec 2026: "Graphics are shit. use gemini").

The games' pictures and scenes are drawn by an AI image model from the written briefs below,
then cut and sized here. Nothing in this file names a model or holds a key: both come from the
environment, so neither can land in the repo.

    GEMINI_API_KEY=…  GEMINI_IMAGE_MODEL=…  python3 tools/gemini-art.py gen RAW [name …]
    python3 tools/gemini-art.py cut RAW                    → public/games/*.webp

`gen` writes the raw generations into RAW (a folder OUTSIDE the repo: raw art is never
committed) — each brief by day, then the same picture re-lit for dusk by editing the day one,
so the two always match. `cut` makes the files the app serves:

  · scene-<game>-{day,dusk}.webp   a game's scene, cut off its flat ground (alpha). The tile on
                                   Play (tools/play-cards.mjs) and the start page stand the
                                   game's own character (its avatar file) on it.
  · plate-<scene>-{day,dusk}.webp  a canvas game's painted backdrop at 2× its canvas
  · sprite-<set>-<i>.webp          props cut off a key colour (alpha): crates, sacks, barrels,
                                   the shop's customers, the coin pouch

The rules the briefs carry (CLAUDE.md, the games' one look): no text, letter, number or currency
sign in any picture (text is composited in code; currency is a setting) · no brand · nothing
sacred, nothing scary · the only characters are the town's own, added afterwards from their
files · people ordinary and various, nobody a type, no religious or caste marker · each game's
world in its own colour (gamekit.js LOOKS, read here, never typed). Run it again for one brief
with its name; the rest is left as it is.
"""
import base64, io, json, os, re, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor

APP = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
OUT = os.path.join(APP, 'public', 'games')

# the looks, read out of gamekit.js (the colours live there and nowhere else)
_src = open(os.path.join(APP, 'src', 'gamekit.js'), encoding='utf8').read()
LOOKS = {m.group(1): {'who': m.group(2), 'day': m.group(3), 'dusk': m.group(4)} for m in re.finditer(
    r"^\s+(\w+):\s+\{ name: '[^']*',\s+who: '([\w-]+)',\s+day: \['(#[0-9A-F]{6})', '#[0-9A-F]{6}'\], dusk: \['(#[0-9A-F]{6})'", _src, re.M)}

def hero(who):
    return os.path.join(APP, 'public', 'mascot' if who.startswith('pip-') else 'avatars/fin', who + '.webp')

STYLE = ("Polished 2D art for a premium children's mobile game about money: soft vector illustration with gentle "
         "cel shading and soft highlights, rounded friendly shapes, warm light, clean edges, cheerful and calm, "
         "the quality of a top-rated kids' mobile game. ABSOLUTELY NO text, letters, numbers, digits, symbols, "
         "logos, labels, signs with writing or currency symbols anywhere in the picture. No brands. No people, "
         "animals or characters unless asked, and no faces on objects.")
KEY = '#00FF00'

# a game's scene for its picture on Play and its start page: props on the right, the LEFT kept
# empty for the character, who is stood there afterwards from the town's own file
SCENES = {
    'so':    'a little fruit stall: a wooden counter with a red-and-cream striped scalloped awning, crates of colourful fruit (mangoes, apples, bananas, oranges), a small wooden cash box',
    'm40':   'three paper sheets fanned out, each with simple coloured bar charts and line-graph doodles (no writing), a big magnifying glass leaning on them, a small stack of gold coins',
    'sc':    'a red post box with three envelopes flying out of it: one sealed with a green heart seal, one plain, and one suspicious envelope with a fishing hook dangling from it (a trap)',
    'mp':    'a big tear-off wall calendar page with a grid of blank squares, the first ones ticked with green check marks, two paper bills (invoices with plain grey lines, not banknotes) held by a plain metal clip, a pencil',
    'cc':    'a tall tower of stacked gold coins rising in tiers, a dashed white line above it ending in a little red flag on a pole, a few loose coins sparkling in the air',
    'sb':    'a glass coin jar half full of gold coins with coins dropping into it, beside a small balance scale weighing a coin stack against a rolled paper note tied with a ribbon (no writing)',
    'cr':    'gold and silver coins falling down four soft vertical beams of light into a small leather drawstring coin pouch on the ground',
    'st':    'a fluffy grey-white storm cloud with gentle rain and a small yellow lightning bolt, above a paper chart with a red line that dips and then recovers, and a sturdy open umbrella',
    'mc':    'a shiny golden trophy cup standing on a podium made of four colourful bar-chart columns of different heights, a little confetti',
    'mn':    'a miniature board-game town: a loop of tiny colourful shopfronts around a square road, a big white die with black dots, three little round game tokens',
    'shift': 'a cosy work corner: a clipboard with a blank order slip, a short stack of wooden crates, a wooden tray of coins, a little wooden hand cart',
}

def scene_prompt(k):
    L = LOOKS[k]
    return (f"{STYLE} A small game scene on a PERFECTLY FLAT, UNIFORM, SOLID background of exactly {L['day']} — no gradient, "
            f"no texture, no floor line, no horizon, no vignette, nothing else in the background. Keep the LEFT 45% of the frame "
            f"completely empty background: a character will be placed there later (the attached image shows that character only "
            f"so the style matches — do NOT draw it). In the right part of the frame draw: {SCENES[k]}. Objects sit on an invisible "
            f"floor with soft contact shadows. Draw them LARGE: together they fill the right 55% of the frame from near its top to near "
            f"its bottom, with a small margin to the frame's edges. Their colours harmonise with {L['day']}.")

# a canvas game's painted backdrop: (look, aspect, brief) — every brief says where play happens,
# so the scenery keeps out of the way of what is drawn in code on top of it
PLATES = {
    'cc':    ('cc', '1:1', "Backdrop for a game where a tower of coins grows. A sunny building yard in teal and aqua tones: a few soft distant buildings and a little scaffolding only at the far left and far right edges, a big open calm sky filling the middle and top (the tower is drawn in the middle over it), a flat ground of warm sand-coloured paving across the bottom 13% of the image. Gentle soft light. Low contrast, uncluttered centre."),
    'cr':    ('cr', '5:4', "Backdrop for a game where coins fall down four lanes into a purse. A warm coral market hall: a striped awning across the top edge, four soft vertical light shafts evenly spaced from left to right, small market stalls only at the far left and far right edges, the whole middle open and uncluttered, a strip of sand-coloured ground across the bottom 15%."),
    'yard':  ('shift', '5:4', "Backdrop for a game where you count crates and sacks standing on the ground. A warehouse loading yard in soft pink tones, seen from a little above: a back wall with big closed wooden doors, a lamp and a few distant shelves in the upper half; a wide, plain, evenly cobbled yard floor covers the WHOLE bottom half of the image (from 50% of the image height down to the bottom edge), empty and calm, because the crates are drawn standing on it. The top-left corner area is plain wall (a paper slip is drawn there)."),
    'dock':  ('shift', '5:4', "Backdrop for a game where you count barrels unloaded from a boat onto a pier. A little harbour on a pink-tinted sunny afternoon, seen from a little above: sky, calm sea, a distant boat and a lighthouse on the horizon in the upper half; a wide, plain wooden pier deck of planks covers the WHOLE bottom half of the image (from 50% of the image height down to the bottom edge), empty and calm, because the barrels are drawn standing on it. The top-left area is plain sky."),
    'shop':  ('shift', '5:4', "Backdrop for a game where you give change in a corner shop. A cosy shop interior in soft pink tones. The RIGHT half of the back wall has two wooden shelves full of colourful jars, tins and boxes (no labels, no writing). The LEFT half of the back wall is plain and calm (a customer stands there). A long wooden shop counter runs across the FULL width of the image: its top edge is perfectly straight and horizontal at 63% of the image height, and the counter front fills everything below it with simple plain wooden panels."),
    'desk':  ('shift', '5:4', "Backdrop for a game where you keep a ledger: a wooden desk seen straight from above in warm pink-tinted light. Only at the very edges of the image: a pencil cup at a corner, the edge of a plain brass desk lamp, a plain rubber stamp, a few coins, a sprig of a plant. The whole middle 90% of the desk is bare plain wood (a big paper page is drawn over it)."),
    'map':   ('shift', '5:4', "A friendly illustrated town map seen straight from above, in soft pink, cream and gentle green: little houses and round trees only around the outer edge, a pale park and plaza in the middle, two plain pale roads crossing horizontally at 30% and 81% of the image height. The middle area is very light and low contrast, because coloured route lines are drawn over it."),
    'street':('mn', '1:1', "A cosy town square seen from above in soft lilac and violet tones: a round fountain in the middle of a pale paved plaza, a few trees and benches, little rooftops and awnings around the edges. Soft and low contrast, because text sits over it."),
}

def plate_prompt(k):
    look, _, brief = PLATES[k]
    return (f"{STYLE} {brief} The world's main colour is {LOOKS[look]['day']}. A full-bleed background painting, edge to edge, "
            f"no border, no frame, matching the attached style reference.")

# props cut off a key colour, a 2×2 or 3×2 sheet
SPRITES = {
    'crate':  ('4:3', 4, "four small wooden crates in a 2 by 2 grid, each a slightly different warm wood tone, seen from the front and a little above, each a bit wider than tall, sturdy planks and corner boards"),
    'sack':   ('4:3', 4, "four plump burlap grain sacks in a 2 by 2 grid, each a slightly different beige tone, tied at the top with string, each a bit wider than tall"),
    'barrel': ('4:3', 4, "four short stout upright wooden barrels in a 2 by 2 grid, each a slightly different brown wood tone, dark metal hoops"),
    'person': ('3:2', 6, "six different ordinary townspeople, each shown from the chest up with shoulders and arms facing the viewer with a friendly smile, in a 3 by 2 grid: an older woman with grey hair, a young man with short hair, a girl about ten, a middle-aged man with glasses, a young woman with curly hair, an elderly man. Skin tones various: two with dark brown skin, two with medium brown skin, two with light skin. Everyday casual clothes in varied colours (no green). No hats, no jewellery, no religious or cultural markers of any kind, nothing on the forehead, nobody a caricature or a stereotype. Same cute rounded style as the attached character"),
    'pouch':  ('1:1', 1, "one small leather drawstring coin pouch, plump, a few gold coins peeking out of its top, centred"),
}

def sprite_prompt(k):
    return (f"{STYLE} A sprite sheet on a PERFECTLY FLAT, UNIFORM pure green {KEY} background (chroma key), no shadows on the "
            f"background, no floor. Draw {SPRITES[k][2]}. The objects are well separated from each other with plenty of empty "
            f"green between them and around the edges, and nothing in them is bright green.")

def dusk_prompt(kind, look):
    d = LOOKS[look]['dusk']
    bg = (f" The flat background must become exactly the flat solid colour {d}, uniform, nothing added to it." if kind == 'scene' else '')
    return (f"Re-light this exact picture for dusk. Keep every object, its shape, position, size and the whole composition exactly "
            f"the same, and keep the style. Shift the palette to a deep {d} evening, with soft warm glows from lamps and windows "
            f"and gentle highlights, still friendly and readable, never gloomy.{bg} Add no text, letters or numbers.")

# ── the call ──────────────────────────────────────────────────────────────────────────────
def call(prompt, refs=(), aspect='1:1', model=None):
    key, model = os.environ.get('GEMINI_API_KEY'), model or os.environ.get('GEMINI_IMAGE_MODEL')
    if not key or not model: sys.exit('set GEMINI_API_KEY and GEMINI_IMAGE_MODEL')
    parts = [{'text': prompt}]
    for r in refs:
        mt = 'image/webp' if r.endswith('webp') else 'image/jpeg' if r.endswith('jpg') else 'image/png'
        parts.append({'inline_data': {'mime_type': mt, 'data': base64.b64encode(open(r, 'rb').read()).decode()}})
    body = {'contents': [{'parts': parts}], 'generationConfig': {'responseModalities': ['IMAGE'], 'imageConfig': {'aspectRatio': aspect}}}
    req = urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent',
                                 data=json.dumps(body).encode(), headers={'Content-Type': 'application/json', 'x-goog-api-key': key})
    for attempt in range(3):
        try:
            d = json.load(urllib.request.urlopen(req, timeout=400))
            for c in d.get('candidates', []):
                for p in c.get('content', {}).get('parts', []):
                    x = p.get('inlineData') or p.get('inline_data')
                    if x: return base64.b64decode(x['data'])
            print('  no image:', json.dumps(d)[:300])
        except Exception as e:  # a dropped connection or a busy model: try again
            print('  retry:', str(e)[:200])
    return None

def save(b, path):
    from PIL import Image
    Image.open(io.BytesIO(b)).convert('RGB').save(path)
    return path

def jobs(raw, names):
    """every brief as (name, day-job, dusk-job): the dusk one edits the day picture"""
    out = []
    for k in SCENES:
        out.append(('scene-' + k, lambda k=k: call(scene_prompt(k), [hero(LOOKS[k]['who'])], '16:9'), ('scene', k, '16:9')))
    for k, (look, asp, _) in PLATES.items():
        ref = os.path.join(raw, 'plate-cr-day.png')
        out.append(('plate-' + k, lambda k=k, asp=asp, ref=ref: call(plate_prompt(k), [ref] if k != 'cr' and os.path.exists(ref) else [], asp), ('plate', look, asp)))
    for k, (asp, n, _) in SPRITES.items():
        refs = [hero('cogmouse')] if k == 'person' else []
        out.append(('sprite-' + k, lambda k=k, asp=asp, refs=refs: call(sprite_prompt(k), refs, asp), None))
    return [j for j in out if not names or j[0] in names or j[0].split('-', 1)[1] in names]

def gen(raw, names):
    os.makedirs(raw, exist_ok=True)
    todo = jobs(raw, names)
    # the Change Rush plate first: it is the style reference for the other plates
    first = [j for j in todo if j[0] == 'plate-cr']
    rest = [j for j in todo if j[0] != 'plate-cr']
    def run(j):
        name, day, dusk = j
        b = day()
        if not b: print('FAILED', name); return
        p = save(b, os.path.join(raw, name + ('-day' if dusk else '') + '.png')); print('made', p)
        if dusk:
            kind, look, asp = dusk
            e = call(dusk_prompt(kind, look), [p], asp)
            if e: print('made', save(e, os.path.join(raw, name + '-dusk.png')))
            else: print('FAILED', name, 'dusk')
    for j in first: run(j)
    with ThreadPoolExecutor(6) as ex: list(ex.map(run, rest))

# ── the cut ───────────────────────────────────────────────────────────────────────────────
def hexrgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))

def ground_mask(im, bg, tol):
    """the flat ground: pixels near `bg` reached from the frame's edge (a flood, so a colour
    inside a prop that happens to match the ground is never cut out of it)"""
    from PIL import Image, ImageFilter
    import numpy as np
    a = np.asarray(im.convert('RGB')).astype(np.int32)
    near = (np.abs(a - np.array(bg)).max(axis=2) <= tol)
    h, w = near.shape
    seen = np.zeros_like(near)
    stack = [(y, x) for x in range(w) for y in (0, h - 1) if near[y, x]] + [(y, x) for y in range(h) for x in (0, w - 1) if near[y, x]]
    for y, x in stack: seen[y, x] = True
    while stack:
        y, x = stack.pop()
        for yy, xx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
            if 0 <= yy < h and 0 <= xx < w and near[yy, xx] and not seen[yy, xx]:
                seen[yy, xx] = True; stack.append((yy, xx))
    m = Image.fromarray(((~seen) * 255).astype('uint8'), 'L')
    return m.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))

def edge_mode(im):
    from collections import Counter
    px = im.convert('RGB').load(); w, h = im.size; c = Counter()
    for x in range(0, w, 2): c[px[x, 1]] += 1; c[px[x, h - 2]] += 1
    for y in range(0, h, 2): c[px[1, y]] += 1; c[px[w - 2, y]] += 1
    q = Counter()
    for (r, g, b), n in c.items(): q[(r >> 3, g >> 3, b >> 3)] += n
    k = q.most_common(1)[0][0]
    return tuple(v * 8 + 4 for v in k)

def webp(im, path, q=80, limit=60 * 1024):
    while True:
        b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6)
        if b.tell() <= limit or q <= 50: break
        q -= 6
    open(path, 'wb').write(b.getvalue()); print(f'{os.path.relpath(path, APP):44s} {b.tell() / 1024:6.1f} KB  q{q}')

def fit(im, W, H):
    """cover-crop to W:H, then size"""
    from PIL import Image
    w, h = im.size; r = W / H
    if w / h > r: nw = round(h * r); im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else: nh = round(w / r); im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    return im.resize((W, H), Image.LANCZOS)

PLATE_SIZE = {'cc': (720, 700), 'street': (640, 640)}  # the rest: 720 × 600 (a 360 × 300 canvas at 2×)
# sky trimmed off the top, so the floor the props stand on starts where the props do (the pier's
# deck under the top row of barrels, at y ≈ 170 of 300 — measured off the picture)
PLATE_TRIM = {'dock': 0.1}

def cut(raw):
    from PIL import Image
    os.makedirs(OUT, exist_ok=True)
    for k in SCENES:
        for t in ('day', 'dusk'):
            f = os.path.join(raw, f'scene-{k}-{t}.png')
            if not os.path.exists(f): continue
            im = fit(Image.open(f).convert('RGB'), 1024, 576)
            m = ground_mask(im, edge_mode(im), 26)
            im = im.convert('RGBA'); im.putalpha(m)
            webp(im, os.path.join(OUT, f'scene-{k}-{t}.webp'), 82, 70 * 1024)
    for k in PLATES:
        for t in ('day', 'dusk'):
            f = os.path.join(raw, f'plate-{k}-{t}.png')
            if not os.path.exists(f): continue
            im = Image.open(f).convert('RGB'); im = im.crop((0, round(im.height * PLATE_TRIM.get(k, 0)), im.width, im.height))
            webp(fit(im, *PLATE_SIZE.get(k, (720, 600))), os.path.join(OUT, f'plate-{k}-{t}.webp'))
    for k, (asp, n, _) in SPRITES.items():
        f = os.path.join(raw, f'sprite-{k}.png')
        if not os.path.exists(f): continue
        for i, im in enumerate(sprites(Image.open(f).convert('RGB'), n)):
            webp(im, os.path.join(OUT, f'sprite-{k}-{i}.webp'), 84, 24 * 1024)

def sprites(im, n):
    """cut a sheet off its key colour into its n pieces (largest blobs, read left→right, top→bottom),
    each cropped to its own box, the green spill taken out of the edge"""
    from PIL import Image
    import numpy as np
    m = ground_mask(im, hexrgb(KEY), 90)
    a = np.asarray(m) > 128
    lab = np.zeros(a.shape, np.int32); boxes = []; h, w = a.shape; nid = 0
    for y0 in range(0, h, 3):
        for x0 in range(0, w, 3):
            if a[y0, x0] and not lab[y0, x0]:
                nid += 1; st = [(y0, x0)]; lab[y0, x0] = nid; ys = [y0, y0]; xs = [x0, x0]; cnt = 0
                while st:
                    y, x = st.pop(); cnt += 1
                    ys[0] = min(ys[0], y); ys[1] = max(ys[1], y); xs[0] = min(xs[0], x); xs[1] = max(xs[1], x)
                    for yy, xx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                        if 0 <= yy < h and 0 <= xx < w and a[yy, xx] and not lab[yy, xx]: lab[yy, xx] = nid; st.append((yy, xx))
                boxes.append((cnt, nid, xs[0], ys[0], xs[1], ys[1]))
    boxes = sorted(boxes, reverse=True)[:n]
    rows = sorted(boxes, key=lambda b: (b[3] + b[5]) / 2)
    if n > 1:
        per = 3 if n == 6 else 2
        rows = [sorted(rows[i:i + per], key=lambda b: b[2]) for i in range(0, n, per)]
        boxes = [b for r in rows for b in r]
    rgb = np.asarray(im).astype(np.int32)
    out = []
    for cnt, nid, x0, y0, x1, y1 in boxes:
        alpha = np.where(lab == nid, np.asarray(m), 0).astype('uint8')
        r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
        g2 = np.minimum(g, np.maximum(r, b) + 10)  # despill: no pixel greener than its own red or blue
        px = np.stack([r, g2, b], axis=2).clip(0, 255).astype('uint8')
        sp = Image.fromarray(np.dstack([px, alpha]), 'RGBA').crop((max(0, x0 - 2), max(0, y0 - 2), min(w, x1 + 3), min(h, y1 + 3)))
        sp.thumbnail((256, 256), Image.LANCZOS)
        out.append(sp)
    return out

if __name__ == '__main__':
    if len(sys.argv) < 3 or sys.argv[1] not in ('gen', 'cut'): sys.exit(__doc__)
    if sys.argv[1] == 'gen': gen(sys.argv[2], sys.argv[3:])
    else: cut(sys.argv[2])
