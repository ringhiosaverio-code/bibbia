"""
Capelli, barba e sopracciglia come vere ciocche di capelli (curve), generate sulla forma della testa.
Ogni capello è agganciato a un triangolo della pelle: segue testa, mascella e sopracciglia.
"""
import numpy as np
from scipy.spatial import cKDTree

from .human import Human, base, norm, region, smooth


class Surface:
    def __init__(self, v, tris):
        self.v, self.t = v, tris
        a, b, c = v[tris[:, 0]], v[tris[:, 1]], v[tris[:, 2]]
        n = np.cross(b - a, c - a)
        self.area = np.linalg.norm(n, axis=1) / 2
        self.fn, self.c = norm(n), (a + b + c) / 3
        vn = np.zeros_like(v)
        for k in range(3):
            np.add.at(vn, tris[:, k], n)
        self.vn = norm(vn)
        self.used = np.unique(tris)
        self.tree = cKDTree(v[self.used])

    def sample(self, w, count, rng):
        p = w[self.t].mean(1) * self.area
        i = rng.choice(len(p), count, p=p / p.sum())
        r = rng.random((count, 2))
        f = r.sum(1) > 1
        r[f] = 1 - r[f]
        return i, np.stack([1 - r.sum(1), r[:, 0], r[:, 1]], 1)

    def at(self, i, bary, field=None):
        f = self.v if field is None else field
        return (f[self.t[i]] * bary[:, :, None]).sum(1)

    def push(self, q, pad):
        """tiene i punti fuori dalla pelle, ad almeno pad"""
        _, k = self.tree.query(q)
        k = self.used[k]
        d = ((q - self.v[k]) * self.vn[k]).sum(1)
        return q + self.vn[k] * np.maximum(0, pad - d)[:, None]


def triangles(group='body'):
    B = base()
    out = []
    for f, g in zip(B['faces'], B['group']):
        if g == group:
            out += [[f[0], f[1], f[2]], [f[0], f[2], f[3]]] if len(f) == 4 else [f]
    return np.array(out)


class Head:
    """punti di riferimento del viso"""

    def __init__(self, h: Human):
        v = h.v
        self.h = h
        self.eyeL, self.eyeR = v[h.G['helper-l-eye']].mean(0), v[h.G['helper-r-eye']].mean(0)
        self.eyeR_ = self.eyeR
        self.re = np.ptp(v[h.G['helper-l-eye']], axis=0).max() / 2
        self.ze, self.ye = self.eyeL[2], self.eyeL[1]
        lips = region('mouth/mouth-upperlip-volume-incr', 'mouth/mouth-lowerlip-volume-incr')
        self.lips = lips
        self.mouth = (v * lips[:, None]).sum(0) / lips.sum()
        m = lips > .25
        self.mw = np.abs(v[m, 0]).max()
        self.ears = region('ears/l-ear-scale-incr', 'ears/r-ear-scale-incr', p=.5)
        self.c = np.array([0, self.ye + .088, self.ze + .035])
        self.S = Surface(v, triangles())
        self.theta = np.degrees(np.arctan2(np.abs(v[:, 0]), -(v[:, 1] - self.c[1])))
        self.is_head = (v[:, 2] > self.ze - .135) & (np.abs(v[:, 0]) < .13)
        # padiglione: qui la rete e' fittissima; un'ellisse attorno a quei punti tiene capelli e barba fuori dall'orecchio
        self.ear = np.zeros(len(v))
        for sg in (-1, 1):
            q = np.where((v[:, 0] * sg > .05) & self.is_head)[0]
            near = cKDTree(v[q]).query(v[q], k=7)[0][:, 1:].mean(1)
            q = v[q[near < .0055]]
            q = q[(np.abs(q[:, 2] - self.ze + .01) < .06) & (q[:, 1] > self.c[1] - .06)]
            lo, hi = np.quantile(q[:, 1:], .02, axis=0), np.quantile(q[:, 1:], .98, axis=0)
            c, rd = (lo + hi) / 2, (hi - lo) / 2 + (.0035, .0045)
            e = np.linalg.norm((v[:, 1:] - c) / rd, axis=1)
            self.ear = np.maximum(self.ear, (1 - smooth(e, .92, 1.12)) * (v[:, 0] * sg > .05))

    def scalp(self, rng=None, front=0.068, recede=0.0):
        """zona dei capelli: altezza dell'attaccatura secondo l'angolo attorno alla testa"""
        t = [0, 18, 36, 52, 66, 78, 88, 100, 125, 150, 180]
        z = [front, front - .001 + recede * .3, front - .006 + recede, front - .020 + recede * .6, .018, -.010, -.028, -.030, -.066, -.082, -.088]
        line = np.interp(self.theta, t, z)
        dz = self.h.v[:, 2] - self.ze - line
        return smooth(dz, -.003, .006) * self.is_head * (1 - self.ear)

    def beard(self, high=0.0, mustache=1.0, neck=.030):
        v, zm = self.h.v, self.mouth[2]
        t = [0, 12, 24, 38, 52, 66, 78, 90]
        top = np.interp(self.theta, t, [zm + .0185, zm + .0175, zm + .010, zm + .010, zm + .022, zm + .046, zm + .092, zm + .110]) + high
        low = np.interp(self.theta, t, [zm - .062, zm - .060, zm - .055, zm - .045, zm - .036, zm - .026, zm - .012, zm + .004])
        m = smooth(top - v[:, 2], -.002, .008) * smooth(v[:, 2] - low, -neck * .6, .004)
        above = v[:, 2] > zm + .0045
        m *= 1 - np.where(above, smooth(self.lips, .30, .55), smooth(self.lips, .10, .32))
        m *= (1 - smooth(self.theta, 86, 93)) * self.is_head * (1 - self.ear)
        # sotto il naso solo i baffi, senza coprire le narici
        nose = region('nose/nose-volume-incr')
        m *= 1 - smooth(nose, .22, .45)
        up = above & (np.abs(v[:, 0]) < self.mw * 1.2)
        return np.where(up, m * mustache * 1.5, m)


def _clump(pts, p, count, rng, pull, power=.7, wave=0.0, turns=9.0, frizz=0.0):
    n, k = pts.shape[:2]
    gi = rng.choice(n, min(count, n), replace=False)
    _, a = cKDTree(p[gi]).query(p)
    lead = pts[gi][a]
    t = np.linspace(0, 1, k)[None, :, None]
    s = pull * t ** power
    pts = pts * (1 - s) + lead * s
    if wave:
        ph = rng.uniform(0, 6.28, len(gi))[a][:, None]
        am = rng.uniform(.55, 1.35, len(gi))[a][:, None] * wave
        fr = rng.uniform(.85, 1.15, len(gi))[a][:, None] * turns
        tt = np.linspace(0, 1, k)[None]
        pts[:, :, 0] += np.sin(tt * fr + ph) * am * tt ** .8
        pts[:, :, 1] += np.cos(tt * fr * .9 + ph * 1.7) * am * .8 * tt ** .8
    if frizz:
        pts[:, 1:] += np.cumsum(rng.normal(0, frizz, (n, k - 1, 3)), 1) * np.linspace(0, 1, k)[None, 1:, None]
    return pts, a


def _curl(pts, radius, pitch, rng, a, start=.15):
    """avvolge le ciocche in riccioli: elica attorno alla linea del capello"""
    n, k = pts.shape[:2]
    d = np.gradient(pts, axis=1)
    seg = np.linalg.norm(d, axis=2)
    s = np.cumsum(seg, 1)
    d = norm(d)
    u = norm(np.cross(d, np.array([.3, .5, .81])))
    w = np.cross(d, u)
    m = a.max() + 1
    ph = rng.uniform(0, 6.28, m)[a][:, None] + rng.normal(0, .35, (n, 1))
    sg = np.where(rng.random(m) < .5, 1, -1)[a][:, None]
    r = radius * rng.uniform(.7, 1.25, m)[a][:, None] * smooth(np.linspace(0, 1, k), 0, start)[None]
    an = sg * s / pitch * 6.283 + ph
    return pts + (u * np.cos(an)[:, :, None] + w * np.sin(an)[:, :, None]) * r[:, :, None]


def grow_hair(H: Head, spec, rng):
    """spec: kind long|short|curly, count, length, clumps, wave, front, recede, part, volume"""
    kind = spec.get('kind', 'short')
    S, v = H.S, H.h.v
    n, k = spec.get('count', 8000), spec.get('points', 20)
    w = H.scalp(front=spec.get('front', .068), recede=spec.get('recede', 0.0))
    if spec.get('bald'):
        # calvizie in alto: restano i lati e la nuca
        top = smooth(v[:, 2] - H.ze, .055, .085) * smooth(v[:, 1] - H.ye, .01, .05) + smooth(v[:, 2] - H.ze, .05, .07) * (v[:, 1] < H.ye + .06)
        w = w * (1 - np.clip(top, 0, 1) * spec['bald'])
        if spec['bald'] >= 1:                    # niente ciuffi isolati sulla testa calva
            w = w * (top < .4)
    part = spec.get('part', .006)
    if kind == 'long':
        near = np.exp(-((v[:, 0] - part) / .012) ** 2) * (v[:, 2] > H.ze + .05)
        w = w * (1 + 2.2 * near)
    i, b = S.sample(w, n, rng)
    p, nn = S.at(i, b), norm(S.at(i, b, S.vn))
    L = spec.get('length', .06) * rng.uniform(.85, 1.08, n)
    vol = spec.get('volume', .014) * rng.uniform(.25, 1.0, n)
    pts, q = [p], p + nn * .0008
    side = np.where(p[:, 0] - part + rng.normal(0, .0015, n) >= 0, 1.0, -1.0)
    d = nn.copy()
    step = (L / (k - 1))[:, None]
    rough = norm(rng.normal(0, 1, (n, 3)))
    for j in range(1, k):
        t = j / (k - 1)
        rel = q - H.c
        en = norm(rel / np.array([.079, .101, .112]) ** 2)
        if kind == 'long':
            back = spec.get('back', .55)
            comb = np.stack([side, np.full(n, back), -.15 - 12 * np.abs(rel[:, 0])], 1)
            tang = norm(comb - (comb * en).sum(1, keepdims=True) * en)
            fall = np.stack([side * .06, np.full(n, .10), np.full(n, -1.0)], 1)
            free = smooth(-rel[:, 2], -.02, .07)[:, None]
            want = norm(tang * (1 - free) + fall * free)
            d = norm(d * .42 + want * .78)
            if j == 1:
                d = norm(tang + nn * .55)
            pad = .0035 + vol * min(1, t * 5) * (1 - .3 * t)
        else:
            # corti: dalla corona verso l'esterno, un po' sollevati
            crown = np.array([0, H.c[1] + .035, H.c[2] + .105])
            away = p - crown
            tang = norm(away - (away * nn).sum(1, keepdims=True) * nn + np.array([0, 0, -.004]))
            lift = spec.get('lift', .6) * (1 - t)
            grav = np.array([0, 0, -1.0]) * spec.get('gravity', .55) * t
            want = norm(tang * .8 + nn * lift + grav + rough * spec.get('messy', .15))
            d = norm(d * .5 + want * .6)
            pad = .002 + vol * min(1, t * 4)
        q = q + d * step
        q = S.push(q, pad)
        if kind == 'long':
            # sulle spalle: la ciocca si posa sopra la stoffa
            low = q[:, 2] < H.ze - .13
            if low.any():
                q[low] = S.push(q[low], .024)
        pts.append(q)
    pts = np.stack(pts, 1)
    pts, a = _clump(pts, p, spec.get('clumps', 420), rng, spec.get('pull', .8), wave=spec.get('wave', .006), turns=spec.get('turns', 9), frizz=spec.get('frizz', .0004))
    if spec.get('curl'):
        pts = _curl(pts, spec['curl'], spec.get('pitch', .016), rng, a)
    return dict(pts=pts.astype(np.float32), tri=i, bary=b, clump=a)


def grow_beard(H: Head, spec, rng):
    n, k = spec.get('count', 5000), spec.get('points', 9)
    S = H.S
    w = H.beard(high=spec.get('high', 0.0), mustache=spec.get('mustache', 1.0), neck=spec.get('neck', .03))
    i, b = S.sample(w, n, rng)
    p, nn = S.at(i, b), norm(S.at(i, b, S.vn))
    zm = H.mouth[2]
    chin = smooth(zm - p[:, 2], .012, .050) * smooth(.045 - np.abs(p[:, 0]), -.03, .02)
    up = (p[:, 2] > zm + .002)
    L0, L1 = spec.get('short', .014), spec.get('length', .034)
    L = np.where(up, L0 * .95, L0 + (L1 - L0) * chin) * rng.uniform(.72, 1.15, n)
    side = np.sign(p[:, 0])
    down = np.stack([side * np.where(up, 1.1, .05), np.where(up, -.15, -.18), np.where(up, -.55, -1.0)], 1)
    d = norm(nn * .75 + down)
    pts, q = [p], p.copy()
    for j in range(1, k):
        t = j / (k - 1)
        pull = np.stack([-p[:, 0] * 9 * chin, np.zeros(n), np.full(n, -.9)], 1)
        pull[up] = down[up]
        d = norm(d + pull * .28 + nn * .02)
        q = S.push(q + d * (L / (k - 1))[:, None], .0014 + .0025 * t)
        pts.append(q)
    pts = np.stack(pts, 1)
    pts, a = _clump(pts, p, spec.get('clumps', 460), rng, spec.get('pull', .6), wave=spec.get('wave', .0018), turns=7, frizz=spec.get('frizz', .00025))
    if spec.get('curl'):
        pts = _curl(pts, spec['curl'], spec.get('pitch', .011), rng, a, start=.3)
    return dict(pts=pts.astype(np.float32), tri=i, bary=b, clump=a)


def grow_brows(H: Head, spec, rng):
    """spec: thick, arch, low (quanto vicine agli occhi), length"""
    S = H.S
    n = spec.get('count', 700)
    u, sd = rng.random(n) ** .9, np.where(rng.random(n) < .5, 1, -1)
    x0, x1 = H.eyeL[0] - H.re * 1.02, H.eyeL[0] + H.re * 1.55
    x = x0 + (x1 - x0) * u
    arch = spec.get('arch', .0050)
    z = H.ze + H.re * 1.18 - spec.get('low', 0.0) + arch * np.sin(np.clip(u * 1.15, 0, 1) * 3.0) - .0052 * smooth(u, .6, 1.0) + spec.get('tilt', 0.0) * (u - .4)
    w = spec.get('thick', 1.0) * .0040 * (np.clip(u * 6, .45, 1)) * (1 - .72 * smooth(u, .35, 1.0))
    tx, tz = sd * x, z + rng.uniform(-1, 1, n) * w
    f = (S.c[:, 1] < H.ye + .012) & (np.abs(S.c[:, 2] - H.ze) < .06) & (S.fn[:, 1] < -.15)
    fi = np.where(f)[0]
    _, near = cKDTree(S.c[fi][:, [0, 2]]).query(np.stack([tx, tz], 1))
    tri = fi[near]
    N, C = S.fn[tri], S.c[tri]
    y = C[:, 1] - ((tx - C[:, 0]) * N[:, 0] + (tz - C[:, 2]) * N[:, 2]) / N[:, 1]
    root = np.stack([tx, y, tz], 1)
    dirz = .85 - 1.5 * u + rng.normal(0, .12, n)
    d = norm(np.stack([sd * (.75 + .5 * u), np.zeros(n), dirz], 1) + N * .30)
    L = spec.get('length', .0085) * rng.uniform(.75, 1.15, n)
    t = np.linspace(0, 1, 5)
    pts = root[:, None] + d[:, None] * (L[:, None] * t[None])[:, :, None] - N[:, None] * (.0016 * t ** 2)[None, :, None] + N[:, None] * .0004
    b = np.full((n, 3), 1 / 3)
    return dict(pts=pts.astype(np.float32), tri=tri, bary=b, clump=np.zeros(n, int))
