"""python flame.py <folder of finished pictures> [<folder to write to>]

The last step for Ember's stove pictures, on the finished WebP files. The flames come out of the render as cream points. Small, and under the
page's fade, those turn grey and look like teeth. Here they get the colours of a flame: yellow at the burner, orange, dark at the tip, in a soft
glow. Run it once after the pictures are made: it looks for cream, so a second time it finds nothing to do.
"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter

src = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else src
# Where the flames are, in points of a 390 wide picture: left, top, right, bottom.
BOX = {"scene-kettle": (154, 339, 238, 371), "scene-heat": (146, 346, 224, 378), "scene-brew": (146, 346, 224, 378), "scene-brew-end": (146, 346, 224, 378),
       "scene-milk": (134, 340, 218, 372), "scene-again": (179, 346, 256, 378)}
LEVEL = (50, 36)  # where the frames of the rising coffee lie on scene-brew
STOPS = [(0, (255, 214, 128)), (.30, (255, 168, 62)), (.62, (232, 104, 24)), (1, (150, 44, 8))]


def ramp(t):
    xs = [s[0] for s in STOPS]
    return np.stack([np.interp(t, xs, [s[1][c] for s in STOPS]) for c in range(3)], -1)


def blur(a, r):
    return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32) / 255


def work(a, box, at=(0, 0)):
    h, w = a.shape[:2]
    Y, X = (np.mgrid[0:h, 0:w] / 3).astype(np.float32)
    X += at[0]; Y += at[1]
    l, t, r, b = box
    lum = a @ np.array((.2126, .7152, .0722), np.float32)
    inside = (X > l) & (X < r) & (Y > t) & (Y < b)
    # Cream has blue in it. Nothing else down there does.
    m = blur(np.where(inside, np.clip((a[..., 2] - 62) / 60, 0, 1), 0), 1.2)
    up = np.clip((b - 6 - Y) / (b - 6 - t - 3), 0, 1)
    grain = np.clip(lum / np.maximum(blur(lum / 255, 5) * 255, 1), .82, 1.14)
    c = ramp(up) * grain[..., None]
    y = a * (1 - m[..., None]) + c * m[..., None]
    glow = blur(m, 13) * .62 + blur(m, 5) * .30
    fade = np.clip((Y - t + 1) / 5, 0, 1)  # the pan above stays black
    return np.clip(y + (1 - m[..., None]) * (glow * fade)[..., None] * np.array((214, 84, 14), np.float32) * (1 - y / 255), 0, 255), float(m.max())


def one(name, box, at=(0, 0)):
    p = f"{src}/{name}.webp"
    if not os.path.exists(p): return print("none", name)
    a = np.asarray(Image.open(p).convert("RGB"), np.float32)
    y, found = work(a, box, at)
    if found < .3: return print("nothing to do", name)
    im, limit = Image.fromarray(y.astype(np.uint8)), os.path.getsize(p) * 1.04
    for q in range(92, 40, -3):
        im.save(f"{out}/{name}.webp", quality=q, method=6)
        if os.path.getsize(f"{out}/{name}.webp") <= limit: break
    print(name, os.path.getsize(p) // 1024, "KB, was", int(limit / 1.04 / 1024), "q", q)


if __name__ == "__main__":
    os.makedirs(out, exist_ok=True)
    for n, b in BOX.items(): one(n, b)
    for i in range(24): one(f"brew-{i:02d}", BOX["scene-brew"], LEVEL)
