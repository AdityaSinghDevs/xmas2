"""art_raw/* -> public/art/*: keys out magenta, trims, splits sheet_* into pieces. pip install pillow numpy scipy"""
import pathlib, numpy as np
from PIL import Image
from scipy import ndimage
R = pathlib.Path(__file__).resolve().parent.parent
OUT = R / 'public/art'; OUT.mkdir(parents=True, exist_ok=True)
import sys
for f in sorted((R / 'art_raw').glob('*')):
    if sys.argv[1:] and f.name not in sys.argv[1:]: continue   # python3 tools/cut.py sheet_x.png = that one only
    if f.suffix.lower() not in ('.png', '.jpg', '.jpeg', '.webp'): continue
    im = Image.open(f).convert('RGBA'); im.thumbnail((1600, 1600))
    a = np.array(im).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    key = np.minimum(r, b) - g                      # how "magenta" each pixel is
    if not (key[0].mean() > 80):                    # not a cutout (backgrounds, handwriting)
        im.convert('RGB').save(OUT / (f.stem + '.webp'), quality=85); continue
    a[..., 3] *= np.clip((110 - key) / 60, 0, 1)
    spill = np.clip(key, 0, None) * (key > 0)
    a[..., 0] -= spill; a[..., 2] -= spill
    a = np.clip(a, 0, 255).astype(np.uint8)
    lab, n = ndimage.label(ndimage.binary_dilation(a[..., 3] > 40, iterations=3))
    boxes = ndimage.find_objects(lab)
    big = [i for i in range(n) if (lab[boxes[i]] == i + 1).sum() > 2500]
    if f.stem.startswith('sheet_'):
        for k, i in enumerate(big, 1):
            p = a[boxes[i]].copy(); p[..., 3] *= (lab[boxes[i]] == i + 1)
            Image.fromarray(p).save(OUT / f'{f.stem[6:]}_{k}.webp', quality=85)
        print(f.name, '->', len(big), 'pieces')
    else:
        a[..., 3] *= np.isin(lab, [i + 1 for i in big])
        p = Image.fromarray(a); p.crop(p.getbbox()).save(OUT / (f.stem + '.webp'), quality=85); print(f.name, 'ok')
