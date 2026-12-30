# cuts the 2x picture into tiles in two sizes and saves the small whole picture. usage: pictures.py <dir> <name, such as -xmas-am> [night: also make the night one]
# pictures.py <dir> sheet <name>: packs the shape of a mostly empty picture into one small sheet
# pictures.py <dir> over <name>: cuts a festival into the same tiles, without the empty ones
import sys, os, json
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageFilter
Image.MAX_IMAGE_PIXELS = None
TX, TY, K = 8, 6, .25 # same tiles as client/city.js. K: the small picture has half the size of the city's own units
if sys.argv[2] == "sheet":
    D, N = sys.argv[1], sys.argv[3]; im = Image.open(f"{D}/{N}.png").getchannel("A"); W, H = im.size; full = np.asarray(im)
    assert full.min() == 0 and full.any(), f"{N} is empty or has a background"
    C, P, COLS = 100, 2, 16 # a part is 100 units wide with 2 units around it, 16 parts in a row. Same in client/city.js
    NX = -(-W//C); keep = [j*NX+i for j in range(-(-H//C)) for i in range(NX) if (full[j*C:(j+1)*C, i*C:(i+1)*C] > 8).any()]
    B = C + 2*P; o = Image.new("L", (B*COLS, B*-(-len(keep)//COLS)))
    for n, k in enumerate(keep): x, y = k%NX*C, k//NX*C; o.paste(im.crop((x-P, y-P, x+C+P, y+C+P)), (n%COLS*B, n//COLS*B))
    Image.merge("RGBA", [Image.new("L", o.size)]*3 + [o]).save(f"{D}/{N}.webp", quality=80, method=4); os.makedirs(f"{D}/parts", exist_ok=True); json.dump(keep, open(f"{D}/parts/{N}.json", "w"))
    print(f"{N}.webp", os.path.getsize(f"{D}/{N}.webp")//1024, "KB,", len(keep), "parts,", o.width*o.height*4//1000000, "MB in memory"); sys.exit()
if sys.argv[2] == "over":
    D, N = sys.argv[1], sys.argv[3]; big = Image.open(f"{D}/{N}.png").convert("RGBA"); W, H = big.size; A = np.asarray(big.getchannel("A")); assert A.min() == 0 and A.any(), f"{N} is empty or has a background"
    big.resize((round(W*K), round(H*K)), Image.BOX).save(f"{D}/base-{N}.webp", quality=83, method=4); keep = []
    for m in ("tiles", "mid", "parts"): os.makedirs(f"{D}/{m}" + ("" if m == "parts" else "-" + N), exist_ok=True)
    for i in range(TX):
        for j in range(TY):
            b = (W*i//TX, H*j//TY, W*(i+1)//TX, H*(j+1)//TY)
            if A[b[1]:b[3], b[0]:b[2]].max() < 3: continue
            t = big.crop(b); keep.append(f"{i}-{j}"); t.save(f"{D}/tiles-{N}/{i}-{j}.webp", quality=83, method=3); t.resize((t.width//2, t.height//2), Image.BOX).save(f"{D}/mid-{N}/{i}-{j}.webp", quality=83, method=3)
    json.dump(keep, open(f"{D}/parts/{N}.json", "w")); print(N, len(keep), "tiles"); sys.exit()
if sys.argv[2] == "map": # what is ground, and which walls face the sun in the morning. See WALLMAP in src/end.js
    D, V = sys.argv[1], sys.argv[3]; a = np.asarray(Image.open(f"{D}/city{V}-map.png").convert("RGB"), np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]; assert r.any() and g.any() and b.any(), "the map has no walls or no ground"
    both = np.maximum(r + b, 1); tone = (r*165 + b*98)/both # the page paints this with "hard-light": above 128 a wall gets lighter, below it gets darker
    for n, l, m in (("walls", tone, np.minimum(both, 255)*(r + b > 1)), ("ground", tone*0, 255 - g)):
        l = Image.fromarray(l.astype(np.uint8)); im = Image.merge("RGBA", [l, l, l, Image.fromarray(m.astype(np.uint8))]); W, H = im.size; o = dict(quality=70, alpha_quality=70, method=4)
        im.resize((W//2, H//2), Image.BOX).save(f"{D}/base{V}-{n}.webp", **o); os.makedirs(f"{D}/mid{V}-{n}", exist_ok=True)
        for i in range(TX):
            for j in range(TY): im.crop((W*i//TX, H*j//TY, W*(i+1)//TX, H*(j+1)//TY)).save(f"{D}/mid{V}-{n}/{i}-{j}.webp", **o)
        print(f"base{V}-{n}.webp", os.path.getsize(f"{D}/base{V}-{n}.webp")//1024, "KB")
    sys.exit()
if sys.argv[2] == "rims": # the visible part of each building as a path in the city's own units. See RIMS in src/page.js
    import re, cv2
    D, V = sys.argv[1], sys.argv[3]; a = np.asarray(Image.open(f"{D}/city{V}-rims.png").convert("RGB"), np.int16); s = open(f"{D}/city{V}-rims.svg").read()
    x, y, w, _ = map(float, re.search(r'viewBox="([^"]+)"', s)[1].split()); k = w/a.shape[1]; o = []; box = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))
    for n in range(len(set(re.findall(r'class="rim(\d+)"', s)))):
        m = (np.abs(a - [255-10*n, 0 if n % 2 else 255, 128]).max(2) < 4).astype(np.uint8); m = cv2.morphologyEx(cv2.morphologyEx(m, cv2.MORPH_CLOSE, box), cv2.MORPH_OPEN, box) # without lines, posts and leaves
        c = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0]; assert c, f"building {n} is not visible"; big = max(map(cv2.contourArea, c))
        o.append("".join("M" + "L".join(f"{x+p*k:.0f} {y+q*k:.0f}" for p, q in cv2.approxPolyDP(l, 2, True)[:, 0]) + "Z" for l in c if cv2.contourArea(l) > big*.03))
    os.makedirs(f"{D}/parts", exist_ok=True); json.dump(o, open(f"{D}/parts/rims{V}.json", "w")); print(f"rims{V}", len(o), "outlines,", sum(map(len, o))//1024, "KB"); sys.exit()
small = lambda im: im.resize((round(im.width*K), round(im.height*K)), Image.LANCZOS)
D, V = sys.argv[1], sys.argv[2]; big = Image.open(f"{D}/city{V}-2.png").convert("RGB"); W, H = big.size; half = small(big)
lights = Image.open(f"{D}/city{V}-lights-2.png").convert("RGB") if len(sys.argv) > 3 else None # what shines, on black. See src/lights.js
NT = np.array([.25, .31, .5], np.float32) # same as fest.js
def night(im, k, on): # warm windows stay lit and glow, the rest turns blue, and the lights of the city come on top
    a = np.asarray(im, np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    lit = ((r > 215) & (g > 165) & (r - b > 62)).astype(np.uint8) * 255
    red = ((r > 205) & (g < 72) & (b < 72)).astype(np.uint8) * 255 # Christmas red stays bright, without the yellow glow
    m = Image.fromarray(lit); soft = np.asarray(Image.fromarray(np.maximum(lit, red)).filter(ImageFilter.GaussianBlur(.6*k)), np.float32)[..., None]/255
    glow = np.asarray(m.resize((im.width//4, im.height//4), Image.BOX).filter(ImageFilter.GaussianBlur(2.2*k)).resize(im.size, Image.BILINEAR), np.float32)[..., None]/255
    o = np.clip(a*NT*(1-soft) + a*soft + (1-soft)*glow*np.array([150, 105, 40], np.float32), 0, 255)
    far = lambda r: np.asarray(on.resize((im.width//4, im.height//4), Image.BOX).filter(ImageFilter.GaussianBlur(r*k)).resize(im.size, Image.BILINEAR), np.float32)
    for e in (np.asarray(on, np.float32), far(1.6)*.75, far(6)*.6): o = 255 - (255-o)*(255-np.minimum(e, 255))/255
    return Image.fromarray(o.astype(np.uint8))
sets = [(V, lambda im, k, on: im)] + ([(V + "-night", night)] if len(sys.argv) > 3 else [])
def one(k):
    n, f, i, j = k; x0, y0, x1, y1 = W*i//TX, H*j//TY, W*(i+1)//TX, H*(j+1)//TY; p = 192; X, Y = max(0, x0-p), max(0, y0-p)
    b = (X, Y, min(W, x1+p), min(H, y1+p)); f(big.crop(b), 2, lights and lights.crop(b)).crop((x0-X, y0-Y, x1-X, y1-Y)).save(f"{D}/tiles{n}/{i}-{j}.webp", quality=81, method=4)
def mid(k): # the same tile at half the size
    n, i, j = k; t = Image.open(f"{D}/tiles{n}/{i}-{j}.webp"); t.resize((t.width//2, t.height//2), Image.LANCZOS).save(f"{D}/mid{n}/{i}-{j}.webp", quality=83, method=4)
os.makedirs(f"{D}/blur", exist_ok=True)
for n, f in sets:
    os.makedirs(f"{D}/tiles{n}", exist_ok=True); os.makedirs(f"{D}/mid{n}", exist_ok=True); im = f(half, .5, lights and small(lights)); im.save(f"{D}/base{n}.webp", quality=83, method=5)
    im.resize((96, round(96*im.height/im.width)), Image.LANCZOS).save(f"{D}/blur/city{n}.webp", quality=50, method=6) # goes inside the page, see build.sh
with ThreadPoolExecutor(8) as x: list(x.map(one, [(n, f, i, j) for n, f in sets for i in range(TX) for j in range(TY)])); list(x.map(mid, [(n, i, j) for n, _ in sets for i in range(TX) for j in range(TY)]))
for n, _ in sets:
    t = [os.path.getsize(f"{D}/tiles{n}/{i}-{j}.webp") for i in range(TX) for j in range(TY)]
    print(f"base{n}.webp", os.path.getsize(f"{D}/base{n}.webp")//1024, "KB, tiles", len(t), "files, largest", max(t)//1024, "KB, all", sum(t)//1024, "KB")
