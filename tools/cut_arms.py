# art_raw/sheet_armhis.webp, sheet_armhers.webp -> public/art/arm_him_1..4, arm_her_1..3 (arms top to bottom), as drawn.
#   python3 -I tools/cut_arms.py
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage

def unmark(a):  # the image maker's faint white star: the same place on both sheets, so it can be taken back out
    cx, cy, R, ss = 743.75, 1032, 24.3, 4
    y, x = (np.mgrid[0:56 * ss, 0:56 * ss] + .5) / ss - 28
    m = (((np.abs(x) / R) ** .66 + (np.abs(y) / R) ** .66) <= 1).astype(float).reshape(56, ss, 56, ss).mean((1, 3))
    x0, y0 = round(cx) - 28, round(cy) - 28
    al = m[..., None] * ALPHA
    a[y0:y0 + 56, x0:x0 + 56] = np.clip((a[y0:y0 + 56, x0:x0 + 56] - 255 * al) / (1 - al), 0, 255)
    k = np.ones((3, 3), np.uint8); hard = (m > .5).astype(np.uint8)   # what is left is its rim: paint over that
    rim = cv2.dilate(hard, k, iterations=2) - cv2.erode(hard, k, iterations=2)
    a[y0:y0 + 56, x0:x0 + 56] = cv2.inpaint(a[y0:y0 + 56, x0:x0 + 56].astype(np.uint8), rim, 3, cv2.INPAINT_TELEA)

ALPHA = .28
for sheet, who in (('sheet_armhis', 'him'), ('sheet_armhers', 'her')):
    im = Image.open(f'art_raw/{sheet}.webp').convert('RGB'); k = 865 / im.width
    a = np.array(im.resize((865, round(im.height * k)), Image.LANCZOS)).astype(float)
    unmark(a)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    alpha = np.clip((150 - (np.minimum(r, b) - g)) / 90, 0, 1)   # how magenta
    lab, n = ndimage.label(alpha > .5)
    parts = [s for i, s in enumerate(ndimage.find_objects(lab)) if (lab[s] == i + 1).sum() > 8000]
    for j, s in enumerate(sorted(parts, key=lambda s: s[0].start)):
        ys, xs = s; rgb = a[ys, xs].copy(); al = alpha[ys, xs]
        spill = np.clip(np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1], 0, None) * (al < .99)
        rgb[..., 0] -= spill; rgb[..., 2] -= spill
        sp = np.dstack([rgb, al * 255]).clip(0, 255).astype(np.uint8)
        l, _ = ndimage.label(sp[..., 3] > 20)             # drop slivers of the arm above or below
        sp[..., 3] *= l == np.bincount(l.ravel())[1:].argmax() + 1
        Image.fromarray(sp, 'RGBA').save(f'public/art/arm_{who}_{j+1}.webp', quality=92)
        print(who, j + 1, sp.shape[1], sp.shape[0])
