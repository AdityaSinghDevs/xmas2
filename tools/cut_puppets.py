# splits the puppet sheets (public/art/sheet_child, sheet_skater, snowman_1) into jointed parts
import numpy as np, glob, os
from PIL import Image
from scipy import ndimage as nd
def cut(src, out):
    im = np.array(Image.open(src).convert('RGBA')).astype(int)
    r, g, b, a = (im[..., i] for i in range(4))
    mask = a > 200 if a.min() < 200 else ~((b - g > 18) & (r - g > 60))
    mask = nd.binary_opening(mask)
    mask = nd.binary_fill_holes(mask) & (a > 200 if a.min() < 200 else True)
    lab, n = nd.label(mask)
    found = []
    for i in range(1, n + 1):
        ys, xs = np.where(lab == i)
        if len(ys) < 500: continue  # watermark, specks
        found.append((ys.min(), ys.max(), xs.min(), xs.max(), i))
    for k, (y0, y1, x0, x1, i) in enumerate(found):
        part = im[y0:y1 + 1, x0:x1 + 1].copy()
        soft = nd.gaussian_filter(nd.binary_erosion(lab[y0:y1 + 1, x0:x1 + 1] == i).astype(float), .6)
        part[..., 3] = (soft * 255).astype(int)
        Image.fromarray(part.astype(np.uint8)).save(f'{out}_{k + 1}.webp', quality=92)
    print(out, [(int(x0), int(y0), int(x1 - x0 + 1), int(y1 - y0 + 1)) for y0, y1, x0, x1, _ in found])
cut('public/art/sheet_child.webp', 'public/art/child')
cut('public/art/sheet_skater.webp', 'public/art/skater')
cut('public/art/snowman_1.webp', 'public/art/snowman_p')
