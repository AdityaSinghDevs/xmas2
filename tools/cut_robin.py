# Cuts the two green robin sheets into same-size frames, pinned on the body so a flap does not jump.
import numpy as np
from PIL import Image
from scipy import ndimage
S = 420
def cut(sheet, frames):
    a = np.array(Image.open(sheet).convert('RGB')).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    spill = g - np.maximum(r, b)
    alpha = np.clip((110 - spill) / 80, 0, 1)
    a[..., 1] = np.minimum(g, np.maximum(r, b) + 8)  # no green fringe
    lab, n = ndimage.label(alpha > .5)
    for name, (x, y) in frames.items():
        d = [(np.hypot(*np.subtract(ndimage.center_of_mass(lab == i), (y, x))), i) for i in range(1, n + 1) if (lab == i).sum() > 4000]
        i = min(d)[1]
        keep = ndimage.binary_dilation(lab == i, iterations=2)
        rgba = np.dstack([a, np.where(keep, alpha, 0) * 255]).astype(np.uint8)
        out = Image.new('RGBA', (S, S)); out.paste(Image.fromarray(rgba), (S // 2 - x, S // 2 - y))
        assert out.getbbox()[0] > 0 and out.getbbox()[2] < S, name
        out.save(f'public/art/{name}.webp', quality=92); print(name, out.getbbox())
# (x, y) = middle of the body in the sheet
cut('art_raw/sheet_robin_flight.png', {'rb_s1': (191, 248), 'rb_s2': (528, 237), 'rb_s3': (865, 213), 'rb_s4': (1197, 197), 'rb_s5': (191, 572), 'rb_s6': (528, 582), 'rb_s7': (865, 576), 'rb_s8': (1197, 575)})
cut('art_raw/sheet_robin_views.png', {'rb_b1': (168, 200), 'rb_b2': (505, 200), 'rb_b3': (840, 200), 'rb_b4': (1177, 200), 'rb_q5': (183, 597), 'rb_q6': (482, 568), 'rb_q7': (821, 555), 'rb_f': (1153, 582)})
