# cuts the 2x picture into tiles and saves the small whole picture. usage: pictures.py <dir> <name, such as -xmas-am> [night: also make the night one]
import sys, os
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageFilter
Image.MAX_IMAGE_PIXELS = None
TX, TY, K = 8, 6, .35 # same tiles as page.js. K: the small picture is 0.7 of the city's own size
D, V = sys.argv[1], sys.argv[2]; big = Image.open(f"{D}/city{V}-2.png").convert("RGB"); W, H = big.size; half = big.resize((round(W*K), round(H*K)), Image.LANCZOS)
NT = np.array([.25, .31, .5], np.float32) # same as fest.js
def night(im, k): # warm windows stay lit and glow, the rest turns blue
    a = np.asarray(im, np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    lit = ((r > 215) & (g > 165) & (r - b > 55)).astype(np.uint8) * 255
    red = ((r > 205) & (g < 72) & (b < 72)).astype(np.uint8) * 255 # Christmas red stays bright, without the yellow glow
    m = Image.fromarray(lit); soft = np.asarray(Image.fromarray(np.maximum(lit, red)).filter(ImageFilter.GaussianBlur(.6*k)), np.float32)[..., None]/255
    glow = np.asarray(m.resize((im.width//4, im.height//4), Image.BOX).filter(ImageFilter.GaussianBlur(2.2*k)).resize(im.size, Image.BILINEAR), np.float32)[..., None]/255
    o = a*NT*(1-soft) + a*soft; return Image.fromarray(np.clip(o + (1-soft)*glow*np.array([150, 105, 40], np.float32), 0, 255).astype(np.uint8))
sets = [(V, lambda im, k: im)] + ([(V + "-night", night)] if len(sys.argv) > 3 else [])
def one(k):
    n, f, i, j = k; x0, y0, x1, y1 = W*i//TX, H*j//TY, W*(i+1)//TX, H*(j+1)//TY; p = 64; X, Y = max(0, x0-p), max(0, y0-p)
    f(big.crop((X, Y, min(W, x1+p), min(H, y1+p))), 2).crop((x0-X, y0-Y, x1-X, y1-Y)).save(f"{D}/tiles{n}/{i}-{j}.webp", quality=81, method=4)
os.makedirs(f"{D}/blur", exist_ok=True)
for n, f in sets:
    os.makedirs(f"{D}/tiles{n}", exist_ok=True); im = f(half, .7); im.save(f"{D}/city{n}.webp", quality=83, method=5)
    im.resize((96, round(96*im.height/im.width)), Image.LANCZOS).save(f"{D}/blur/city{n}.webp", quality=50, method=6) # goes inside the page, see build.sh
with ThreadPoolExecutor(8) as x: list(x.map(one, [(n, f, i, j) for n, f in sets for i in range(TX) for j in range(TY)]))
for n, _ in sets:
    t = [os.path.getsize(f"{D}/tiles{n}/{i}-{j}.webp") for i in range(TX) for j in range(TY)]
    print(f"city{n}.webp", os.path.getsize(f"{D}/city{n}.webp")//1024, "KB, tiles", len(t), "files, largest", max(t)//1024, "KB, all", sum(t)//1024, "KB")
