"""Sviluppo della pellicola: bagliori, correzione colore (AgX), vignettatura, grana."""
import functools
from pathlib import Path

import cv2
import numpy as np

from .film import load


@functools.lru_cache(4)
def _ocio(look='AgX - Medium High Contrast'):
    import importlib.util

    import PyOpenColorIO as OCIO
    # la configurazione colore di Blender (AgX): <pacchetti>/bpy/<versione>/datafiles/colormanagement
    root = Path(importlib.util.find_spec('bpy').origin).resolve().parent
    cfg = OCIO.Config.CreateFromFile(str(next(f for d in (root, root / 'bpy', root.parent / 'bpy') if d.exists() for f in d.rglob('config.ocio'))))
    t = OCIO.DisplayViewTransform(src='Linear Rec.709', display='sRGB', view='AgX')
    v = OCIO.LegacyViewingPipeline()
    v.setDisplayViewTransform(t)
    if look:
        v.setLooksOverrideEnabled(True)
        v.setLooksOverride(look)
    return v.getProcessor(cfg).getDefaultCPUProcessor()


def bloom(x, strength=.10, threshold=1.0, size=1.0):
    h, w = x.shape[:2]
    b = np.maximum(x - threshold, 0)
    b = np.minimum(b, 12)
    if b.max() <= 0:
        return x
    s = cv2.resize(b, (w // 4, h // 4), interpolation=cv2.INTER_AREA)
    acc = np.zeros_like(s)
    for r, k in ((3, .5), (9, .3), (26, .2)):
        acc += cv2.GaussianBlur(s, (0, 0), r * size * w / 960) * k
    return x + cv2.resize(acc, (w, h), interpolation=cv2.INTER_LINEAR) * strength * 4


def develop(x, exposure=0.0, look='AgX - Medium High Contrast', sat=1.0, tint=(1, 1, 1), vignette=.22, glow=.10, lift=0.0):
    x = x * 2 ** exposure * np.asarray(tint, np.float32)
    x = bloom(x, glow)
    if vignette:
        h, w = x.shape[:2]
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
        r = np.hypot((xx / w - .5) * 1.0, (yy / h - .5) * .8) / .64
        x = x * (1 - vignette * np.clip(r, 0, 1.2) ** 2.4)[..., None]
    if sat != 1:
        l = (x @ np.array([.2126, .7152, .0722], np.float32))[..., None]
        x = np.maximum(l + (x - l) * sat, 0)
    y = np.ascontiguousarray(x.astype(np.float32))
    _ocio(look).applyRGB(y)
    if lift:
        y = y * (1 - lift) + lift
    return np.clip(y, 0, 1)


def finish(src, out, **k):
    y = develop(load(src), **k)
    cv2.imwrite(str(out), (y[..., ::-1] * 255 + .5).astype(np.uint8))
