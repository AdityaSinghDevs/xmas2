# whole-outfit dolls: art_raw/outfits_{her,him,him_smile}.png -> public/art/o_*.webp (doll) and c_*.webp (clothes only)
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
W, H, TOP, FEET = 864, 1152, 64, 1095
SEEDS = {'her': [(170, 40, 555), (432, 40, 555), (692, 40, 555), (180, 610, 1105), (432, 610, 1105), (690, 610, 1105)],
         'him': [(160, 80, 645), (435, 80, 645), (710, 80, 645), (292, 578, 1122), (575, 578, 1122)],
         'him_smile': [(170, 85, 645), (445, 85, 645), (740, 90, 645), (292, 578, 1125), (600, 578, 1125)]}

def figures(path, n):
    a = np.array(Image.open(path).convert('RGB')).astype(int)
    mag = (np.minimum(a[..., 0], a[..., 2]) - a[..., 1]) > 90
    # neighbours touch in places, so watershed from a stick-figure seed per doll (cx, head top, soles)
    mk = np.zeros(mag.shape, np.int32); mk[nd.binary_erosion(mag, iterations=2)] = 99
    for i, (cx, t, b) in enumerate(SEEDS[path.split('outfits_')[1][:-4]], 1):
        mid = int(t + (b - t) * .55); seed = np.zeros(mag.shape, np.uint8)
        cv2.line(seed, (cx, t + 50), (cx, mid), 1, 18)
        for dx in (-28, 28): cv2.line(seed, (cx + dx, mid + 20), (cx + dx, b - 30), 1, 8)
        if 'him' in path:  # hands sit behind an outline, seed them too
            for dx in (-74, 74) if 'smile' not in path else (74,): cv2.circle(seed, (cx + dx, t + 335), 5, 1, -1)
        mk[(seed > 0) & ~mag] = i
    cv2.watershed(np.ascontiguousarray(a.astype(np.uint8)), mk)
    lab = np.where(~mag & (mk > 0) & (mk < 99), mk, 0); lab = np.where(lab > 0, lab, 0)
    boxes = nd.find_objects(lab); ids = range(1, n + 1)
    for i in ids:
        s = boxes[i - 1]; m = lab[s] == i; rgb = a[s].astype(np.uint8)
        # peel the sheet's thick white rim (game adds its own, same as the pyjama dolls)
        white = (rgb.min(2) > 205) & (np.ptp(rgb.astype(int), axis=2) < 40)
        m = m & ~nd.binary_propagation(~m, mask=white | ~m)
        # rim trapped between the legs has no magenta in it
        yy = np.nonzero(m.any(1))[0]; h = yy.max() - yy.min()
        legs = np.zeros_like(m); legs[yy.min() + int(h * .5):yy.min() + int(h * .9)] = True
        gap, g = nd.label((rgb.min(2) > 225) & m & legs)
        m = m & ~np.isin(gap, np.nonzero(nd.sum(gap > 0, gap, range(1, g + 1)) > 25)[0] + 1)
        body = np.zeros_like(m); body[yy.min() + int(h * .2):yy.min() + int(h * .9)] = True
        w = (rgb.min(2) > 212) & m & body  # slivers of rim left against a gap
        m = m & ~nd.binary_propagation(nd.binary_dilation(~m, iterations=2) & w, mask=w)
        m = nd.binary_erosion(m, iterations=1)
        l2, k2 = nd.label(m); m = l2 == np.argmax(nd.sum(m, l2, range(1, k2 + 1))) + 1
        yield rgb, m

def frame(rgb, m):  # scale to the pyjama doll: same height, head centred, feet on the floor line
    ys, xs = np.nonzero(m); y0, y1 = ys.min(), ys.max()
    hx = xs[ys < y0 + (y1 - y0) * .05]; cx = (hx.min() + hx.max()) / 2
    k = (FEET - TOP) / (y1 - y0)
    M = np.float32([[k, 0, W / 2 - cx * k], [0, k, TOP - y0 * k]])
    bled = rgb[tuple(nd.distance_transform_edt(~m, return_distances=False, return_indices=True))]
    c = cv2.warpAffine(bled, M, (W, H), flags=cv2.INTER_LANCZOS4)
    al = cv2.warpAffine((m * 255).astype(np.uint8), M, (W, H), flags=cv2.INTER_LINEAR)
    return np.dstack([c, al])

def save(a, name): Image.fromarray(a).save(f'public/art/{name}.webp', quality=88, method=6)

def clothes(a, who):  # the outfit alone, flat: no head, hair, hands or bare skin
    rgb = a[..., :3].astype(int); r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    al = a[..., 3] > 127
    line = [(0, 310), (300, 305), (335, 286), (355, 280), (390, 298), (475, 298), (510, 280), (530, 286), (565, 305), (864, 310)] if who == 'her' \
        else [(0, 272), (370, 262), (400, 258), (432, 284), (465, 258), (495, 262), (864, 272)]
    yy, xx = np.mgrid[0:H, 0:W]
    keep = al & (yy >= np.interp(xx, *zip(*line)))
    scarf = np.zeros((H, W), np.uint8)
    pts = [(378, 222), (408, 238), (432, 262), (458, 238), (486, 222), (508, 265), (515, 310), (350, 310), (356, 262)] if who == 'her' \
        else [(378, 215), (410, 232), (432, 250), (458, 232), (486, 212), (505, 262), (515, 300), (355, 300), (362, 250)]
    cv2.fillPoly(scarf, [np.array(pts)], 1)
    dye = (r > g + 34) & (r > 60) if who == 'her' else (b > r + 14)
    if (dye & (scarf > 0) & (yy > 240) & (yy < 275)).sum() > 900:
        knit = nd.binary_closing(dye & (scarf > 0), iterations=3)
        keep |= al & nd.binary_fill_holes(knit)
    skin = (r > 140) & (g > 85) & (b > 60) & (r - g > 18) & (r - g < 92) & (g - b > 4)
    cl, _ = nd.label(skin & keep & (yy < 420) & (abs(xx - 432) < 62))  # neck V: only skin reaching the neckline
    neck = np.isin(cl, [v for v in np.unique(cl[yy < 297]) if v])
    zone = ((yy > 535) & (yy < 720) & ((xx < 325) | (xx > 540))) | nd.binary_dilation(neck, iterations=4)
    if who == 'her': zone |= (yy > 640) & (yy < 860) & (abs(xx - 432) < 100)
    bare = nd.binary_opening(skin & zone, iterations=1)
    bare = nd.binary_dilation(bare, iterations=4) & (skin & zone | (zone & (r > 60) & (r - b > 20) & (g > 35) & (r - g < 80)))
    if who == 'him': bare |= (yy > 590) & (yy < 720) & ((xx < 318) | (xx > 548)) & skin
    keep &= ~nd.binary_dilation(bare, iterations=1)
    keep = nd.binary_opening(keep, iterations=2)
    lab, k = nd.label(keep); size = nd.sum(keep, lab, range(1, k + 1))
    keep = np.isin(lab, np.nonzero(size > 2500)[0] + 1)
    out = a.copy(); out[..., 3] = np.where(keep, a[..., 3], 0)
    ys, xs = np.nonzero(keep); return out[ys.min():ys.max() + 1, xs.min():xs.max() + 1]

if __name__ == '__main__':
    for sheet, n, pre, suf in [('her', 6, 'her', ''), ('him', 5, 'him', ''), ('him_smile', 5, 'him', 's')]:
        for i, (rgb, m) in enumerate(figures(f'art_raw/outfits_{sheet}.png', n), 1):
            a = frame(rgb, m); save(a, f'o_{pre}_{i}{suf}')
            if not suf: save(clothes(a, pre), f'c_{pre}_{i}')
    for who in ('her', 'him'):  # pyjama dolls = outfit 0; clear the white left in the gaps
        a = np.array(Image.open(f'art_raw/pj_{who}.webp').convert('RGBA'))
        clear = a[..., 3] < 128; w = (a[..., :3].min(2) > 238) & ~clear; w[:400] = False; w[980:] = False
        a[..., 3] = np.where(nd.binary_propagation(nd.binary_dilation(clear, iterations=3) & w, mask=w), 0, a[..., 3])
        save(a, f'o_{who}_0')
