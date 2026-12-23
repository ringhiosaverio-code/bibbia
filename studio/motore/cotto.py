"""Ombra propria (occlusione ambientale) calcolata una volta per ogni forma e conservata nei vertici."""
import hashlib
from pathlib import Path

import moderngl
import numpy as np

from .gl import ortho, view

CACHE = Path(__file__).resolve().parents[1] / 'out' / 'ombre'


def sfera(n):
    i = np.arange(n) + .5
    z = 1 - 2 * i / n
    a = np.pi * (1 + 5 ** .5) * i
    r = np.sqrt(1 - z * z)
    return np.stack([np.cos(a) * r, np.sin(a) * r, z], 1)


def cuoci(gl, v, n, occluder, rays=96, size=320, bias=.006, up=False, floor=None, power=1.0, key=None):
    """frazione di cielo visibile da ogni punto (0-1). occluder = lista di (vertici, triangoli)"""
    v, n = np.asarray(v, np.float32), np.asarray(n, np.float32)
    if key is not False:
        h = hashlib.sha1(v.tobytes() + n.tobytes() + b''.join(np.asarray(a, np.float32).tobytes() + np.asarray(b, np.int32).tobytes() for a, b in occluder) + repr((rays, size, bias, up, floor)).encode()).hexdigest()[:16]
        CACHE.mkdir(parents=True, exist_ok=True)
        fn = CACHE / f'{h}.npy'
        if fn.exists():
            return np.load(fn).astype(np.float32) ** power
    c = gl.ctx
    p = gl.program('ombra', vert='ombra')
    P = np.concatenate([np.asarray(a, np.float32) for a, _ in occluder])
    off = np.cumsum([0] + [len(a) for a, _ in occluder])
    T = np.concatenate([np.asarray(b, np.uint32) + o for (_, b), o in zip(occluder, off)])
    vb, ib = c.buffer(P.tobytes()), c.buffer(T.astype(np.uint32).tobytes())
    va = c.vertex_array(p, [(vb, '3f', 'in_pos')], ib, index_element_size=4)
    z = c.depth_texture((size, size))
    z.compare_func = ''
    f = c.framebuffer(depth_attachment=z)
    lo, hi = np.minimum(P.min(0), v.min(0)), np.maximum(P.max(0), v.max(0))
    m, r = (lo + hi) / 2, float(np.linalg.norm(hi - lo) / 2) * 1.02
    D = sfera(rays * (2 if up else 1))
    if up:
        D = D[D[:, 2] > 0]
    acc, tot = np.zeros(len(v)), np.zeros(len(v))
    c.enable_only(moderngl.DEPTH_TEST)
    for d in D:
        M = ortho(r, r, 0, 2 * r + .02) @ view(m + d * (r + .01), m)
        p['M'].write(M.T.astype(np.float32).tobytes())
        f.use()
        f.clear(depth=1.0)
        va.render(moderngl.TRIANGLES)
        Z = np.frombuffer(z.read(alignment=1), np.float32).reshape(size, size)
        w = np.clip(n @ d, 0, None)
        k = np.where(w > 0)[0]
        q = v[k] @ M[:3, :3].T + M[:3, 3]
        i, j = np.clip(((q[:, 0] * .5 + .5) * size).astype(int), 0, size - 1), np.clip(((q[:, 1] * .5 + .5) * size).astype(int), 0, size - 1)
        see = Z[j, i] >= q[:, 2] * .5 + .5 - (bias + 1.2 * 2 * r / size * np.sqrt(np.maximum(0, 1 - w[k] ** 2)) / np.maximum(w[k], .25)) / (2 * r)
        acc[k] += w[k] * see
        tot[k] += w[k]
    for x in (va, vb, ib, f, z):
        x.release()
    ao = (acc / np.maximum(tot, 1e-6)).astype(np.float32)
    if key is not False:
        np.save(fn, ao)
    return ao ** power
