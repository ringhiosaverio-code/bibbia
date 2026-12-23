"""
Dal rendering grezzo alla pellicola: riduzione del rumore (Open Image Denoise, sempre acceso) in luce lineare.
Blender salva il fotogramma con i passaggi ausiliari; qui si legge, si pulisce e si conserva a 16 bit.
"""
import os
import time
from pathlib import Path

import bpy
import numpy as np

EPS, STOPS = 2 ** -11, 17.0     # codifica logaritmica: da 2^-11 a 2^6


def encode(x):
    return np.clip((np.log2(np.maximum(x, 0) + EPS) + 11) / STOPS, 0, 1)


def decode(y):
    return np.maximum(2 ** (y * STOPS - 11) - EPS, 0)


def passes(on=True, depth=False):
    vl = bpy.context.view_layer
    vl.cycles.denoising_store_passes = on
    vl.use_pass_z = depth
    sc = bpy.context.scene
    sc.cycles.use_denoising = False
    f = sc.render.image_settings
    f.media_type = 'MULTI_LAYER_IMAGE'
    f.file_format = 'OPEN_EXR_MULTILAYER'
    f.color_depth = '16'
    f.exr_codec = 'NONE'


def read(fn):
    import OpenEXR
    with OpenEXR.File(str(fn), separate_channels=False) as f:
        out = {}
        for part in f.parts:
            for k, c in part.channels.items():
                out[k] = c.pixels
    return out


def clean(ch, quality='balanced'):
    from pyoidn import denoise

    def three(name, letters):
        for k, v in ch.items():
            if name in k and v.ndim == 3:
                return np.ascontiguousarray(v[..., :3].astype(np.float32))
        return np.ascontiguousarray(np.stack([next(v for k, v in ch.items() if name in k and k.endswith('.' + c)) for c in letters], -1).astype(np.float32))
    # prima si puliscono i passaggi ausiliari, poi l'immagine: i capelli restano morbidi e senza puntini
    col = three('Combined', 'RGB')
    alb = np.clip(denoise(np.clip(three('Denoising Albedo', 'RGB'), 0, 1), quality='balanced'), 0, 1)
    nor = denoise(np.clip(three('Denoising Normal', 'XYZ') * .5 + .5, 0, 1), quality='balanced') * 2 - 1
    return denoise(np.minimum(col, 40), albedo=np.ascontiguousarray(alb), normal=np.ascontiguousarray(nor), hdr=True, clean_aux=True, quality=quality)


def shoot(out, quality='balanced', log=None, depth=None):
    """esegue il rendering del fotogramma corrente e lo salva pulito (PNG a 16 bit, codifica logaritmica)"""
    import cv2
    out = Path(out)
    sc = bpy.context.scene
    raw = out.with_suffix(f'.{os.getpid()}.exr')
    t0 = time.time()
    sc.render.filepath = str(raw)
    bpy.ops.render.render(write_still=True)
    t1 = time.time()
    ch = read(raw)
    img = clean(ch, quality)
    if depth:
        z = next(v for k, v in ch.items() if 'Depth' in k and 'Denoising' not in k).astype(np.float32)
        z = z[..., 0] if z.ndim == 3 else z
        z = np.clip(np.log2(np.clip(z, .05, 4000)) * 3500 + 16000, 0, 65535).astype(np.uint16)
        cv2.imwrite(str(depth), z[::2, ::2], [cv2.IMWRITE_PNG_COMPRESSION, 3])
    raw.unlink()
    t2 = time.time()
    a = (encode(img) * 65535 + .5).astype(np.uint16)
    tmp = out.with_suffix('.tmp.png')
    cv2.imwrite(str(tmp), a[..., ::-1], [cv2.IMWRITE_PNG_COMPRESSION, 1])
    tmp.rename(out)
    if log:
        log(f'{out.name}: scena {t1 - t0:.1f} s, pulizia {t2 - t1:.1f} s, salvataggio {time.time() - t2:.1f} s')
    return img


def load(fn):
    import cv2
    return decode(cv2.imread(str(fn), cv2.IMREAD_UNCHANGED)[..., ::-1].astype(np.float32) / 65535)
