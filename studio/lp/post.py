"""
Dal girato al montato: messa a fuoco, fotogrammi intermedi (24 al secondo), pioggia, spruzzi, foschia, raggi di sole, colore.
Lavora sui fotogrammi puliti in luce lineare e sulla mappa di profondità salvata da gira.py.
"""
import functools
import json
from pathlib import Path

import cv2
import numpy as np

from .film import decode, encode
from .grade import develop
from .human import norm, smooth

W, H = 960, 540
cv2.setNumThreads(2)

# colore di ogni momento
LOOKS = {
    'tramonto': dict(exposure=.05, sat=1.06, tint=(1.0, 1.0, 1.02), glow=.10, vignette=.24),
    'crepuscolo': dict(exposure=.30, sat=1.04, glow=.12, vignette=.26),
    'notte': dict(exposure=.55, sat=.98, glow=.14, vignette=.26),
    'tempesta': dict(exposure=.55, sat=.90, tint=(.98, 1.0, 1.02), glow=.12, vignette=.30),
    'quiete': dict(exposure=.45, sat=1.02, glow=.15, vignette=.24),
    'alba': dict(exposure=.0, sat=1.08, glow=.12, vignette=.20),
}


def read_frame(fn):
    a = cv2.imread(str(fn), cv2.IMREAD_UNCHANGED)
    if a is None:
        raise FileNotFoundError(fn)
    return a[..., ::-1].astype(np.float32) / 65535


def read_depth(fn):
    a = cv2.imread(str(fn), cv2.IMREAD_UNCHANGED).astype(np.float32)
    return 2 ** ((a - 16000) / 3500)


# --- fuoco -----------------------------------------------------------------------------------------------------------
@functools.lru_cache(32)
def disk(d):
    r = d / 2
    n = int(np.ceil(r)) + 1
    y, x = np.mgrid[-n:n + 1, -n:n + 1]
    k = np.clip(r + .5 - np.hypot(x, y), 0, 1)
    return (k / k.sum()).astype(np.float32)


def defocus(x, z, focus, lens):
    """sfoca ciò che sta dietro il soggetto, senza sporcarne i contorni"""
    dist, stop = focus
    if not stop:
        return x
    f = lens / 1000
    A = min(f / stop, .015)
    zz = cv2.resize(cv2.erode(z, np.ones((3, 3), np.uint8)), (W, H), interpolation=cv2.INTER_LINEAR)
    c = np.where(zz > dist, A * (zz - dist) / zz * f / max(dist - f, .05) / .036 * W * .62, 0)
    c = np.clip(c, 0, 20).astype(np.float32)
    if c.max() < 1:
        return x
    wb = smooth(c, .7, 1.8).astype(np.float32)
    lv = [(0.0, x)]
    for d in (5, 10, 20):
        if c.max() < d / 2.2:
            break
        k = disk(d)
        n = cv2.filter2D(wb, -1, k)
        b = cv2.filter2D(x * wb[..., None], -1, k) / np.maximum(n, 1e-3)[..., None]
        lv.append((float(d), np.where((n > .02)[..., None], b, x)))
    out = x.copy()
    cs = cv2.GaussianBlur(c, (0, 0), .8)
    for (d0, a), (d1, b) in zip(lv[:-1], lv[1:]):
        u = np.clip((cs - d0) / (d1 - d0), 0, 1)
        m = cs >= d0
        out = np.where(m[..., None], a * (1 - u[..., None]) + b * u[..., None], out)
    return out.astype(np.float32)


# --- fotogrammi intermedi --------------------------------------------------------------------------------------------
class Between:
    """RIFE 4.9 (licenza MIT): il fotogramma a metà fra due"""

    def __init__(self, model, threads=2):
        import onnxruntime as ort
        so = ort.SessionOptions()
        so.intra_op_num_threads = threads
        so.log_severity_level = 3
        self.s = ort.InferenceSession(str(model), so, providers=['CPUExecutionProvider'])

    def __call__(self, a, b, t=.5):
        ph = (32 - a.shape[0] % 32) % 32
        q = [np.pad(v, ((0, ph), (0, 0), (0, 0)), 'edge').transpose(2, 0, 1)[None].astype(np.float32) for v in (a, b)]
        o = self.s.run(None, {'img0': q[0], 'img1': q[1], 'timestep': np.array([t], np.float32)})[0][0]
        return np.clip(o.transpose(1, 2, 0)[:a.shape[0]], 0, 1)


# --- macchina da presa ----------------------------------------------------------------------------------------------
class Cam:
    def __init__(self, a, b=None, u=0.0):
        g = lambda k: np.array(a[k], float) * (1 - u) + np.array((b or a)[k], float) * u
        self.M, self.lens, self.loc, self.R = g('m'), float(g('lens')), g('loc'), g('R')
        self.flash = float(a.get('flash', 0)) * (1 - u) + float((b or a).get('flash', 0)) * u
        self.focus = tuple(g('focus')) if 'focus' in a else (3.0, 0.0)
        self.I = np.linalg.inv(self.M)

    def project(self, p):
        q = p @ self.I[:3, :3].T + self.I[:3, 3]
        d = -q[:, 2]
        k = self.lens / 36 * W / np.maximum(d, 1e-4)
        return np.stack([W / 2 + q[:, 0] * k, H / 2 - q[:, 1] * k], 1), d, k

    def ahead(self, v):
        """direzione all'infinito → posizione nello schermo, o None se è alle spalle"""
        q = self.I[:3, :3] @ norm(np.asarray(v, float))
        if q[2] > -.05:
            return None
        k = self.lens / 36 * W / -q[2]
        return W / 2 + q[0] * k, H / 2 - q[1] * k


def hash1(a, b):
    v = np.sin(a * 12.9898 + b * 78.233) * 43758.5453
    return v - np.floor(v)


# --- pioggia --------------------------------------------------------------------------------------------------------
def rain(t, cam, z, wind=(-.9, .45), amount=1.0):
    v = np.array([wind[0] * 9, wind[1] * 9, -10.0])
    q = cam.I[:3, :3] @ v
    slope = q[0] / max(-q[1], 2.0)
    zz = cv2.resize(z, (W, H), interpolation=cv2.INTER_NEAREST)
    out = np.zeros((H, W), np.float32)
    HH = H + 260
    for d, n, ln, th, sp, a in ((2.2, 46, 88, 2, 2700, .32), (5.0, 210, 46, 1, 1750, .42), (13.0, 760, 24, 1, 980, .40)):
        c = np.zeros((H, W), np.uint8)
        i = np.arange(int(n * amount))
        y = hash1(i, 3.1) * HH + sp * (.85 + .3 * hash1(i, 9.7)) * t
        k = np.floor(y / HH)
        y = y - k * HH - 130
        x = hash1(i, k) * (W + 700) - 350 + slope * (y - H / 2)
        L = ln * (.6 + .8 * hash1(i, 5.5))
        g = norm(np.array([slope, 1.0]))
        p0 = np.stack([x, y], 1)
        p1 = p0 + L[:, None] * g
        s = 16
        for a0, a1, br in zip((p0 * s).astype(int), (p1 * s).astype(int), (110 + 145 * hash1(i, 7.3)).astype(int)):
            cv2.line(c, tuple(map(int, a0)), tuple(map(int, a1)), int(br), th, cv2.LINE_AA, 4)
        l = cv2.GaussianBlur(c, (0, 0), 1.1 if d < 3 else .6).astype(np.float32) / 255
        out += l * a * smooth(zz, d * .9, d * 1.15)
    return out


# --- acqua che schizza ----------------------------------------------------------------------------------------------
class Drops:
    """gocce balistiche nel mondo; emissioni = [(t0, durata, origine, direzione, n, velocità, apertura, raggio)]"""

    def __init__(self, seed=1):
        self.r = np.random.default_rng(seed)
        self.p, self.v, self.t, self.s, self.puff = [np.zeros((0, 3))], [np.zeros((0, 3))], [np.zeros(0)], [np.zeros(0)], [np.zeros(0, bool)]

    def burst(self, t0, last, at, direction, n, speed, spread=.4, area=.3, size=(.003, .016), mist=.05):
        r = self.r
        n = int(n)
        if n <= 0:
            return
        v = norm(np.asarray(direction, float))[None] + r.normal(0, spread, (n, 3))
        k = r.random(n) ** .55
        self.v.append(v * (speed * (.35 + .75 * k))[:, None])
        self.p.append(np.asarray(at, float) + r.normal(0, 1, (n, 3)) * np.asarray(area) * np.array([1, 1, .35]))
        self.t.append(t0 + r.random(n) * last)
        m = r.random(n) < mist
        self.s.append(np.where(m, r.uniform(.07, .24, n), size[0] + (size[1] - size[0]) * r.random(n) ** 2.6))
        self.puff.append(m)

    def ready(self):
        self.p, self.v, self.t, self.s, self.puff = (np.concatenate(a) for a in (self.p, self.v, self.t, self.s, self.puff))
        return self

    def draw(self, t, cam, z, wind=(-.9, .45, 0), force=2.2):
        a = t - self.t
        on = (a > 0) & (a < 1.9)
        out = np.zeros((H, W), np.float32)
        if not on.any():
            return out
        a = a[on][:, None]
        drag = 1 - np.exp(-1.1 * a)
        p = self.p[on] + self.v[on] * drag / 1.1 + np.array([0, 0, -4.4]) * a ** 2 + np.asarray(wind, float) * force * (a - drag / 1.1)
        q, d, k = cam.project(p)
        s, m, a = self.s[on], self.puff[on], a[:, 0]
        zh = z.shape[0] / H
        ok = (d > .25) & (q[:, 0] > -60) & (q[:, 0] < W + 60) & (q[:, 1] > -60) & (q[:, 1] < H + 60)
        ix, iy = np.clip((q[:, 0] * zh).astype(int), 0, z.shape[1] - 1), np.clip((q[:, 1] * zh).astype(int), 0, z.shape[0] - 1)
        inside = (q[:, 0] >= 0) & (q[:, 0] < W) & (q[:, 1] >= 0) & (q[:, 1] < H)
        ok &= ~inside | (z[iy, ix] > d - .06)
        fade = np.clip(a / .06, 0, 1) * np.clip((1.9 - a) / .7, 0, 1)
        c = np.zeros((H, W), np.uint8)
        fog = np.zeros((H // 4, W // 4), np.float32)
        for (x, y), rad, mm, f in zip(q[ok], (s * k)[ok], m[ok], fade[ok]):
            if mm:
                rr = max(int(rad / 4 * (1.2 + .0 * f)), 2)
                x0, y0 = int(x / 4), int(y / 4)
                xa, xb, ya, yb = max(x0 - rr, 0), min(x0 + rr + 1, W // 4), max(y0 - rr, 0), min(y0 + rr + 1, H // 4)
                if xa < xb and ya < yb:
                    yy, xx = np.mgrid[ya:yb, xa:xb]
                    fog[ya:yb, xa:xb] += np.clip(1 - ((xx - x0) ** 2 + (yy - y0) ** 2) / rr ** 2, 0, 1) ** 2 * .10 * f
            else:
                b = int(255 * f * min(1.0, .35 + rad * .5))
                cv2.circle(c, (int(x * 16), int(y * 16)), int(max(rad, .55) * 16), b, -1, cv2.LINE_AA, 4)
        out = np.maximum(out, c.astype(np.float32) / 255 * .85)
        return np.clip(out + cv2.GaussianBlur(cv2.resize(fog, (W, H), interpolation=cv2.INTER_LINEAR), (0, 0), 3), 0, .95)


def bow_spray(meta, fps, dr, strength=1.0):
    """la prua che batte sull'onda solleva spruzzi: ricavato dal movimento vero della barca"""
    from .boat import side
    ks = sorted(map(int, meta))
    q = np.array([np.asarray(meta[str(k)]['loc']) + np.asarray(meta[str(k)]['R']) @ np.array([3.7, 0, .7]) for k in ks])
    vz = np.gradient(q[:, 2]) * fps
    for k, v in zip(ks, vz):
        n = np.clip((-v - .5) * 90 * strength, 0, 130)
        if n < 4:
            continue
        loc, R = np.asarray(meta[str(k)]['loc']), np.asarray(meta[str(k)]['R'])
        for sg in (-1, 1):
            for x in (3.6, 3.0, 2.3):
                y = float(side(np.array([x]), np.array([.85]), -.02)[0])
                dr.burst(k / fps, 1 / fps, loc + R @ np.array([x, sg * y, .80]), R @ np.array([.25, sg * .85, 1.0]), n * (.5 if x < 3 else 1), 2.2 + min(-v, 3) * .9, .30, .16)
    return dr


# --- aria ------------------------------------------------------------------------------------------------------------
@functools.lru_cache(2)
def clouds(n=1024, m=512, seed=2, beta=1.7):
    r = np.random.default_rng(seed)
    fy, fx = np.fft.fftfreq(m)[:, None] * m, np.fft.rfftfreq(n)[None] * n
    f = np.hypot(fy * 1.6, fx * .8)
    f[0, 0] = 1
    s = np.fft.irfft2((r.normal(size=f.shape) + 1j * r.normal(size=f.shape)) / f ** beta, (m, n))
    s = (s - s.min()) / (s.max() - s.min())
    return s.astype(np.float32)


def drift(t, speed, scale, off=0.0):
    c = clouds()
    m, n = c.shape
    x = ((np.arange(W) / scale + t * speed + off) % n).astype(np.float32)
    y = ((np.arange(H) / scale + off * .37) % m).astype(np.float32)
    mx, my = np.meshgrid(x, y)
    return cv2.remap(c, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)


def mist(x, z, t, color, amount=.35, near=4.0, far=60.0):
    zz = cv2.resize(z, (W, H), interpolation=cv2.INTER_LINEAR)
    a = amount * smooth(zz, near, far) * (.25 + 1.1 * smooth(drift(t, 38, 2.2) * .6 + drift(t, 70, 1.1, 211) * .4, .32, .75))
    a = np.clip(a, 0, .8)[..., None].astype(np.float32)
    return x * (1 - a) + np.asarray(color, np.float32) * a


def rays(x, at, strength=.25, thr=.9):
    """raggi che partono dalla luce"""
    if at is None or not (-W * .5 < at[0] < W * 1.5 and -H * .8 < at[1] < H * 1.5):
        return x
    s = cv2.resize(x, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
    b = np.clip(s - thr, 0, 2.5)
    cx, cy = at[0] / 4, at[1] / 4
    acc, w = np.zeros_like(b), 0
    for i in range(14):
        k = 1 + .11 * i
        M = np.array([[k, 0, cx * (1 - k)], [0, k, cy * (1 - k)]], np.float32)
        g = .88 ** i
        acc += cv2.warpAffine(b, M, (W // 4, H // 4)) * g
        w += g
    acc = cv2.GaussianBlur(acc / w, (0, 0), 1.6)
    return x + cv2.resize(acc, (W, H), interpolation=cv2.INTER_LINEAR) * strength


def grain(t, amount=.010):
    r = np.random.default_rng(int(t * 24) + 5)
    g = r.normal(0, 1, (H // 2 + 1, W // 2 + 1)).astype(np.float32)
    return cv2.resize(cv2.GaussianBlur(g, (0, 0), .7), (W, H)) * amount


# --- una inquadratura intera ----------------------------------------------------------------------------------------
class Developed:
    """fotogrammi pronti (RGB 0-1, 1280×720) di un'inquadratura, a 24 al secondo"""

    def __init__(self, shot, folder, model=None, threads=2, size=(1280, 720), step=1):
        self.s, self.d, self.size, self.step = shot, Path(folder), size, step
        self.meta = json.loads((self.d / 'camera.json').read_text())
        self.n = int(round(shot.dur * shot.fps)) + 1
        self.mid = Between(model, threads) if model else None
        p = shot.post or {}
        dr = Drops(shot.seed + 1)
        storm = shot.sky == 'tempesta'
        for b in p.get('splash', ()):
            m = self.meta[str(int(round(b['t'] * shot.fps)))]
            L, R = np.asarray(m['loc']), np.asarray(m['R'])
            dr.burst(b['t'], b.get('last', .30), L + R @ np.asarray(b['at'], float), R @ np.asarray(b['dir'], float), b['n'], b['speed'], b.get('spread', .4), b.get('area', (1.1, .12, .1)), mist=.07)
        if p.get('spray'):
            bow_spray(self.meta, shot.fps, dr, p['spray'])
        self.drops = dr.ready()
        self.rain = p.get('rain', 1.0 if storm else 0.0)
        self.mist = p.get('mist', .55 if storm else 0.0)
        sk = shot.sun
        from .sky import SKIES
        self.sun = norm(np.array(sk if sk is not None else SKIES[shot.sky]['sun'][2], float))
        self.rays = p.get('rays', {'tramonto': .30, 'alba': .34, 'crepuscolo': .22}.get(shot.sky, 0))
        self.look = {**LOOKS[shot.sky], **p.get('look', {})}
        self._c = {}

    def base(self, i):
        """fotogramma i (a 12 al secondo) con la profondità di campo, in codifica logaritmica"""
        if i not in self._c:
            x = decode(read_frame(self.d / f'{i:05d}.png'))
            z = read_depth(self.d / f'{i:05d}.z.png')
            c = Cam(self.meta[str(i)])
            self._c[i] = (encode(defocus(x, z, c.focus, c.lens)).astype(np.float32), z)
            for k in [k for k in self._c if k < i - 1]:
                del self._c[k]
        return self._c[i]

    def frame(self, j):
        """fotogramma j a 24 al secondo"""
        i, odd = divmod(j, 2)
        i = min(i, self.n - 1)
        a, za = self.base(i)
        t = j / 24
        if odd and i + 1 < self.n:
            b, zb = self.base(i + 1)
            x = self.mid(a, b) if self.mid else (a + b) / 2
            z = np.minimum(za, zb)
            cam = Cam(self.meta[str(i)], self.meta[str(i + 1)], .5)
        else:
            x, z, cam = a, za, Cam(self.meta[str(i)])
        x = decode(x)
        T = t + self.s.t0
        fl = cam.flash
        wf = self.s.wind(t) if self.s.wind else 1.0
        calm = self.s.calm(t) if self.s.calm else 1.0
        if self.mist:
            x = mist(x, z, T, np.array([.030, .042, .050]) * (1 + 4 * fl), self.mist * min(1, .25 + calm))
        if self.rays:
            x = rays(x, cam.ahead(self.sun), self.rays)
        d = self.drops.draw(t, cam, z)
        if d.any():
            x = x * (1 - d[..., None]) + np.array([.30, .37, .40], np.float32) * (1 + 3 * fl) * d[..., None]
        if self.rain * wf > .02:
            r = rain(T, cam, z, amount=self.rain * min(1, wf))
            x = x + (r * (.085 + .55 * fl))[..., None] * np.array([.80, .92, 1.0], np.float32)
        y = develop(x.astype(np.float32), **self.look)
        if self.size != (W, H):
            y = cv2.resize(y, self.size, interpolation=cv2.INTER_CUBIC)
            y = np.clip(y + (y - cv2.GaussianBlur(y, (0, 0), 1.3)) * .38, 0, 1)
        g = cv2.resize(grain(T), self.size, interpolation=cv2.INTER_LINEAR)[..., None]
        return np.clip(y + g * (1 - np.abs(2 * y - 1) * .5), 0, 1)
