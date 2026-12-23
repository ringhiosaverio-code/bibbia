"""Scatola di costruzioni: forme semplici da comporre (vertici, triangoli, normali, colori) per oggetti, case, alberi, animali."""
import numpy as np

from .gl import lin, norm


class Forma:
    """un pezzo: v punti, t triangoli, n normali, c colori lineari, x coordinate del disegno"""

    def __init__(self, v, t, n=None, c=(1, 1, 1), x=None, smooth=True):
        self.v, self.t = np.asarray(v, float).reshape(-1, 3), np.asarray(t, int).reshape(-1, 3)
        c = lin(c) if isinstance(c, str) else np.asarray(c, float)
        self.c = np.tile(c, (len(self.v), 1)) if c.ndim == 1 else c
        self.x = self.v.copy() if x is None else np.asarray(x, float)
        if n is None and not smooth:
            self.v, self.c, self.x = self.v[self.t].reshape(-1, 3), self.c[self.t].reshape(-1, 3), self.x[self.t].reshape(-1, 3)
            self.t = np.arange(len(self.v)).reshape(-1, 3)
        self.n = normali(self.v, self.t) if n is None else np.asarray(n, float)

    def copy(self):
        f = Forma.__new__(Forma)
        f.v, f.t, f.n, f.c, f.x = self.v.copy(), self.t.copy(), self.n.copy(), self.c.copy(), self.x.copy()
        return f

    def move(self, d=(0, 0, 0), R=None, s=1.0):
        """scala, gira, sposta"""
        f = self.copy()
        s = np.asarray(s, float) * np.ones(3)
        f.v, f.n = f.v * s, norm(f.n / s)
        if R is not None:
            f.v, f.n = f.v @ R.T, f.n @ R.T
        f.v = f.v + np.asarray(d, float)
        if np.prod(s) < 0:
            f.t = f.t[:, ::-1]
        return f

    def paint(self, c, w=1.0):
        f = self.copy()
        c = lin(c) if isinstance(c, str) else np.asarray(c, float)
        w = np.broadcast_to(np.asarray(w, float), (len(f.v),))[:, None]
        f.c = f.c * (1 - w) + c * w
        return f

    def world(self):
        """disegno (vene, macchie) in coordinate del mondo"""
        f = self.copy()
        f.x = f.v.copy()
        return f

    def bend(self, fn):
        f = self.copy()
        f.v = fn(f.v)
        f.n = normali(f.v, f.t)
        return f


def normali(v, t):
    n = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    o = np.zeros_like(v)
    for k in range(3):
        np.add.at(o, t[:, k], n)
    return norm(o)


def unisci(*fs):
    out, o = Forma.__new__(Forma), 0
    fs = [f for g in fs for f in (g if isinstance(g, (list, tuple)) else [g])]
    T = []
    for f in fs:
        T.append(f.t + o)
        o += len(f.v)
    out.t = np.concatenate(T)
    out.v, out.n, out.c, out.x = (np.concatenate([getattr(f, k) for f in fs]) for k in 'vncx')
    return out


def giro(deg, axis='z'):
    a = np.radians(deg)
    c, s = np.cos(a), np.sin(a)
    return {'x': np.array([[1, 0, 0], [0, c, -s], [0, s, c]]), 'y': np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]), 'z': np.array([[c, -s, 0], [s, c, 0], [0, 0, 1.0]])}[axis]


def verso(d, up=(0, 0, 1.0)):
    """rotazione che porta l'asse z lungo d"""
    z = norm(np.asarray(d, float))
    if abs(np.dot(z, norm(up))) > .98:
        up = (1.0, 0, 0)
    x = norm(np.cross(up, z))
    return np.stack([x, np.cross(z, x), z], 1)


def _grid(n, m, wrap=False):
    """triangoli di una griglia n righe × m colonne"""
    i, j = np.meshgrid(np.arange(n - 1), np.arange(m if wrap else m - 1), indexing='ij')
    a, b = (i * m + j).ravel(), (i * m + (j + 1) % m).ravel()
    c, d = b + m, a + m
    return np.concatenate([np.stack([a, b, c], 1), np.stack([a, c, d], 1)])


def scatola(sx, sy, sz, c=(1, 1, 1), bevel=.0, seg=1, jitter=0.0, seed=0):
    """parallelepipedo centrato in x,y con la base a z=0; spigoli smussati per prendere la luce"""
    b = min(bevel, sx * .49, sy * .49, sz * .49)
    vs, ts, ns, o = [], [], [], 0
    h = np.array([sx, sy, sz]) / 2
    for a in range(3):
        u, w = (a + 1) % 3, (a + 2) % 3
        for sg in (-1, 1):
            k = max(1, seg)
            g = np.linspace(-1, 1, k + 1)
            U, V = np.meshgrid(g, g, indexing='ij')
            p = np.zeros((U.size, 3))
            p[:, u], p[:, w], p[:, a] = U.ravel() * (h[u] - b), V.ravel() * (h[w] - b), sg * h[a]
            n = np.zeros_like(p)
            n[:, a] = sg
            t = _grid(k + 1, k + 1)
            if sg > 0:
                t = t[:, ::-1]
            vs.append(p), ts.append(t + o), ns.append(n)
            o += len(p)
    if b > 0:
        for a in range(3):                       # dodici smussi e otto angoli
            u, w = (a + 1) % 3, (a + 2) % 3
            for su in (-1, 1):
                for sw in (-1, 1):
                    p, n = np.zeros((4, 3)), np.zeros((4, 3))
                    for i, (e, q) in enumerate(((-1, 0), (1, 0), (1, 1), (-1, 1))):
                        p[i, a] = e * (h[a] - b)
                        p[i, u], p[i, w] = su * (h[u] if q == 0 else h[u] - b), sw * (h[w] - b if q == 0 else h[w])
                        n[i, u], n[i, w] = (su, 0) if q == 0 else (0, sw)
                    t = np.array([[0, 1, 2], [0, 2, 3]])
                    if np.dot(np.cross(p[1] - p[0], p[2] - p[0]), n[0] + n[2]) < 0:
                        t = t[:, ::-1]
                    vs.append(p), ts.append(t + o), ns.append(n)
                    o += 4
        for s in np.array(np.meshgrid([-1, 1], [-1, 1], [-1, 1])).T.reshape(-1, 3):
            p = np.array([s * (h - b * (1 - np.eye(3)[i])) for i in range(3)])
            n = np.eye(3) * s
            t = np.array([[0, 1, 2]]) if np.dot(np.cross(p[1] - p[0], p[2] - p[0]), s) > 0 else np.array([[0, 2, 1]])
            vs.append(p), ts.append(t + o), ns.append(n)
            o += 3
    v = np.concatenate(vs)
    if jitter:
        r = np.random.default_rng(seed)
        q = np.round(v / .002).astype(int)
        _, k = np.unique(q, axis=0, return_inverse=True)
        v = v + r.normal(0, jitter, (k.max() + 1, 3))[k.ravel()]
    v[:, 2] += sz / 2
    return Forma(v, np.concatenate(ts), np.concatenate(ns), c)


def tornito(profilo, c=(1, 1, 1), seg=28, chiudi=True):
    """solido di rotazione da un profilo [(raggio, altezza), …] dal basso in alto"""
    p = np.asarray(profilo, float)
    th = np.linspace(0, 2 * np.pi, seg, endpoint=False)
    v = np.stack([p[:, None, 0] * np.cos(th), p[:, None, 0] * np.sin(th), np.repeat(p[:, 1:2], seg, 1)], -1).reshape(-1, 3)
    return Forma(v, _grid(len(p), seg, True), c=c)


def cilindro(r, h, c=(1, 1, 1), seg=20, r2=None, bevel=.0, cap=True):
    r2 = r if r2 is None else r2
    b = bevel
    p = ([(0, 0)] if cap else []) + [(r - b, 0), (r, b), (r2, h - b), (r2 - b, h)] + ([(0, h)] if cap else [])
    # spigoli netti: si raddoppiano i punti dei bordi
    q = []
    for i, x in enumerate(p):
        q.append(x)
        if b == 0 and 0 < i < len(p) - 1:
            q.append(x)
    f = tornito(q, c, seg)
    if b == 0:
        f = Forma(f.v, f.t, None, f.c, smooth=True)
    return f


def sfera(r=1.0, c=(1, 1, 1), n=14, m=22, s=(1, 1, 1)):
    t = np.linspace(-np.pi / 2, np.pi / 2, n)
    f = tornito(np.stack([np.cos(t) * r, np.sin(t) * r], 1), c, m)
    f.n = norm(f.v)
    return f.move(s=s)


def tubo(P, r, c=(1, 1, 1), seg=10, flat=1.0, cap=True, up=(0, 0, 1.0)):
    """tubo lungo una linea; r = raggio (numero o uno per punto); flat = schiacciamento"""
    P = np.asarray(P, float)
    n = len(P)
    r = np.broadcast_to(np.asarray(r, float), (n,))
    T = norm(np.gradient(P, axis=0))
    u = np.asarray(up, float)
    if abs(np.dot(T[0], norm(u))) > .95:
        u = np.array([1.0, 0, 0])
    N = norm(u - T[0] * np.dot(u, T[0]))
    th = np.linspace(0, 2 * np.pi, seg, endpoint=False)
    out = []
    for i in range(n):
        N = norm(N - T[i] * np.dot(N, T[i]))
        B = np.cross(T[i], N)
        out.append(P[i] + r[i] * (np.cos(th)[:, None] * N * flat + np.sin(th)[:, None] * B))
    v = np.concatenate(out)
    t = _grid(n, seg, True)
    if cap:
        a, b = len(v), len(v) + 1
        v = np.concatenate([v, P[:1], P[-1:]])
        k = np.arange(seg)
        t = np.concatenate([t, np.stack([np.full(seg, a), (k + 1) % seg, k], 1), np.stack([np.full(seg, b), (n - 1) * seg + k, (n - 1) * seg + (k + 1) % seg], 1)])
    x = np.zeros_like(v)
    l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
    m = n * seg
    x[:m, 0] = np.repeat(l, seg)
    x[:m, 1], x[:m, 2] = np.tile(np.cos(th), n) * np.repeat(r, seg), np.tile(np.sin(th), n) * np.repeat(r, seg)
    return Forma(v, t, c=c, x=x)


def anello(R, r, c=(1, 1, 1), seg=36, m=10, Ry=None, flat=1.0):
    th = np.linspace(0, 2 * np.pi, seg, endpoint=False)
    ph = np.linspace(0, 2 * np.pi, m, endpoint=False)
    Ry = Ry or R
    e = np.stack([np.cos(th) * R, np.sin(th) * Ry, 0 * th], 1)
    o = norm(np.stack([np.cos(th) / R, np.sin(th) / Ry, 0 * th], 1))
    v = (e[:, None] + (np.cos(ph)[None, :, None] * o[:, None] * r + np.sin(ph)[None, :, None] * np.array([0, 0, r * flat]))).reshape(-1, 3)
    i, j = np.meshgrid(np.arange(seg), np.arange(m), indexing='ij')
    a, b = (i * m + j).ravel(), (((i + 1) % seg) * m + j).ravel()
    c_, d = (((i + 1) % seg) * m + (j + 1) % m).ravel(), (i * m + (j + 1) % m).ravel()
    return Forma(v, np.concatenate([np.stack([a, b, c_], 1), np.stack([a, c_, d], 1)]), c=c)


def lastra(p, h, c=(1, 1, 1)):
    """poligono convesso (x, y) in senso antiorario, alzato di h"""
    p = np.asarray(p, float)
    n = len(p)
    lo, hi = np.c_[p, np.zeros(n)], np.c_[p, np.full(n, h)]
    top = [[0, k, k + 1] for k in range(1, n - 1)]
    a = Forma(hi, top, np.tile([0, 0, 1.0], (n, 1)), c)
    b = Forma(lo, np.array(top)[:, ::-1], np.tile([0, 0, -1.0], (n, 1)), c)
    s = []
    for k in range(n):
        q = (k + 1) % n
        s.append(Forma([lo[k], lo[q], hi[q], hi[k]], [[0, 1, 2], [0, 2, 3]], c=c))
    return unisci(a, b, *s)


def roccia(r=1.0, c=(1, 1, 1), seed=0, n=3, rough=.22, s=(1, 1, .75)):
    """sasso irregolare"""
    t = (1 + 5 ** .5) / 2
    v = norm(np.array([[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1.0]]))
    f = np.array([[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]])
    for _ in range(n):
        e = np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1)
        u, inv = np.unique(e, axis=0, return_inverse=True)
        inv = inv.ravel()
        m = len(v)
        v = np.concatenate([v, norm(v[u[:, 0]] + v[u[:, 1]])])
        a, b, d = (m + inv[k * len(f):(k + 1) * len(f)] for k in range(3))
        f = np.concatenate([np.stack([f[:, 0], a, d], 1), np.stack([f[:, 1], b, a], 1), np.stack([f[:, 2], d, b], 1), np.stack([a, b, d], 1)])
    rg = np.random.default_rng(seed)
    # tagli piani, come una pietra spaccata, più un poco di ondulazione
    h = np.ones(len(v))
    for _ in range(9):
        d = norm(rg.normal(size=3))
        k = rg.uniform(.62, .95)
        q = v @ d
        h = np.where(q > 1e-3, np.minimum(h, k / np.maximum(q, 1e-3)), h)
    for _ in range(5):
        d, p = rg.normal(size=3) * 3.2, rg.uniform(0, 6)
        h += np.sin(v @ d + p) * rough * .12
    return Forma(v * h[:, None] * r * np.asarray(s, float), f, c=c)


def rumore2(x, y, seed=0, ottave=4, f=1.0):
    """rilievo del terreno: somma di onde orientate a caso, liscia e ripetibile"""
    r = np.random.default_rng(seed)
    s, a = np.zeros_like(x, float), 1.0
    for o in range(ottave):
        for _ in range(5):
            th, p = r.uniform(0, 2 * np.pi), r.uniform(0, 7)
            k = f * 2 ** o * r.uniform(.7, 1.3)
            s += a * np.sin((x * np.cos(th) + y * np.sin(th)) * k + p + .7 * np.sin((y * np.cos(th) - x * np.sin(th)) * k * .6 + p * 2)) / 5 ** .5
        a *= .5
    return s / 1.9


def telo(P, c=(1, 1, 1), x=None):
    """superficie da una griglia di punti (n, m, 3)"""
    n, m = P.shape[:2]
    return Forma(P.reshape(-1, 3), _grid(n, m), c=c, x=x)
