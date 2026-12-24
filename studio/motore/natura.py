"""Terreni, rocce, alberi, erba, grano: disegnati una volta e ripetuti molte volte con piccole differenze."""
import numpy as np

from . import geo as G
from .gl import lin, norm


def matrici(pos, scala=1.0, gira=None, inclina=0.0, seed=0, tinta=None, vento=0.0):
    """una matrice 3x4 + tinta per ogni copia"""
    r = np.random.default_rng(seed)
    pos = np.asarray(pos, float).reshape(-1, 3)
    n = len(pos)
    s = np.broadcast_to(np.asarray(scala, float), (n,)) if not isinstance(scala, tuple) else r.uniform(*scala, n)
    a = r.uniform(0, 2 * np.pi, n) if gira is None else np.broadcast_to(np.radians(gira), (n,))
    M = np.zeros((n, 16), np.float32)
    c, q = np.cos(a), np.sin(a)
    tx, ty = r.normal(0, inclina, n), r.normal(0, inclina, n)
    R = np.stack([np.stack([c, -q, tx], 1), np.stack([q, c, ty], 1), np.stack([-tx * c - ty * q, tx * q - ty * c, np.ones(n)], 1)], 1) * s[:, None, None]
    M[:, 0:3], M[:, 3] = R[:, 0], pos[:, 0]
    M[:, 4:7], M[:, 7] = R[:, 1], pos[:, 1]
    M[:, 8:11], M[:, 11] = R[:, 2], pos[:, 2]
    t = np.ones((n, 3)) if tinta is None else np.asarray(tinta, float) * np.ones((n, 3))
    M[:, 12:15] = np.clip(t * r.uniform(.78, 1.12, (n, 1)) * r.uniform(.95, 1.05, (n, 3)), 0, 1.2)
    M[:, 15] = vento
    return M


def sparsi(n, area, seed=0, vuoto=None, h=None, minimo=0.0):
    """punti a caso in un rettangolo (x0, x1, y0, y1), lontani dai posti da lasciare liberi (x, y, raggio)"""
    r = np.random.default_rng(seed)
    out = []
    x0, x1, y0, y1 = area
    tries = 0
    while len(out) < n and tries < n * 40:
        tries += 1
        p = np.array([r.uniform(x0, x1), r.uniform(y0, y1)])
        if any(np.hypot(*((p - np.array(v[:2])) / (np.array([v[2], v[2]]) if len(v) == 3 else np.array(v[2:4])))) < 1 for v in (vuoto or ())):
            continue
        if minimo and any(np.hypot(*(p - q[:2])) < minimo for q in out):
            continue
        out.append([*p, 0.0])
    P = np.array(out).reshape(-1, 3)
    if h is not None and len(P):
        P[:, 2] = h(P[:, 0], P[:, 1])
    return P


# --- terreno -------------------------------------------------------------------------------------------------------
def terreno(h, near=9.0, far=260.0, n=150, y0=-40.0):
    """superficie fitta davanti alla macchina e larga in lontananza; h(x, y) = altezza"""
    u = np.linspace(-1, 1, n)
    k = 4.2
    X = near * np.sinh(u * k) / np.sinh(k * .30) * .30
    X = np.clip(X * far / X.max(), -far, far) if X.max() < far else X
    v = np.linspace(0, 1, n)
    Y = y0 + (far - y0) * (np.exp(v * 3.6) - 1) / (np.exp(3.6) - 1)
    x, y = np.meshgrid(X, Y, indexing='ij')
    z = h(x, y)
    f = G.telo(np.stack([x, y, z], -1))
    f.t = f.t[:, ::-1]
    f.n = G.normali(f.v, f.t)
    return f


def rilievo(piano=(8, 5), alto=6.0, seed=0, f=.045, davanti=.25, valle=0.0):
    """colline dolci: piatte dove si recita, più alte lontano. valle > 0: versanti ai lati e fondo aperto"""
    def h(x, y):
        x, y = np.asarray(x, float), np.asarray(y, float)
        d = np.sqrt((x / piano[0]) ** 2 + (np.where(y > 0, y, y * davanti) / piano[1]) ** 2)
        k = np.clip((d - 1) / 5, 0, 1)
        k = k * k * (3 - 2 * k)
        g = G.rumore2(x, y, seed, 4, f)
        z = k * alto * (.45 + .75 * g) + .05 * G.rumore2(x, y, seed + 1, 3, .5) * np.clip(d * .6, .15, 1)
        if valle:
            z = z + valle * np.clip((np.abs(x + 4 * np.sin(y * .03)) - 9) / 40, 0, 1.6) ** 1.25 * np.clip((y + 6) / 14, 0, 1)
        return z
    return h


def monti(dist=620.0, alto=95.0, seed=2, c='#7a7488', righe=2, base=-4.0):
    """creste lontane all'orizzonte"""
    r = np.random.default_rng(seed)
    out = []
    for k in range(righe):
        n, m = 340, 6
        a = np.linspace(0, 2 * np.pi, n)                          # tutto intorno: anche chi guarda indietro vede l'orizzonte chiuso
        z = np.zeros(n)
        for f in range(2, 30):
            z += r.normal() / f ** 1.05 * np.sin(round(f * 1.6) * a + r.uniform(0, 7))
        z = (z - z.min()) / np.ptp(z)
        R = dist * (1 + .55 * k)
        H = alto * (.65 + .65 * k) * (.30 + .70 * z)
        s = np.linspace(0, 1, m)
        P = np.stack([np.cos(a)[:, None] * R * (1 + .16 * s), np.sin(a)[:, None] * R * (1 + .16 * s), base + H[:, None] * s ** .85], -1)
        P = np.concatenate([P[:, :1] * [1, 1, 0] + [0, 0, base - 26], P], 1)      # il piede scende sotto l'orizzonte
        f = G.telo(P, lin(c) * (1 - .10 * k))
        f.t = f.t[:, ::-1]
        f.n = G.normali(f.v, f.t)
        out.append(f)
    return G.unisci(*out)


# --- alberi ---------------------------------------------------------------------------------------------------------
def _foglie(centri, raggi, n, dim, c, seed, forma=1.0, giu=0.0):
    """nuvolette di foglie: ogni foglia un piccolo rombo; la luce segue la nuvoletta, non la foglia"""
    r = np.random.default_rng(seed)
    centri, raggi = np.asarray(centri, float), np.asarray(raggi, float)
    raggi = raggi if raggi.ndim == 2 else np.repeat(raggi[:, None], 3, 1)
    w = raggi.prod(1) ** (2 / 3)
    k = r.choice(len(centri), n, p=w / w.sum())
    d = norm(r.normal(size=(n, 3)))
    q = r.uniform(.40, 1.05, n) ** .7
    p = centri[k] + d * raggi[k] * q[:, None]
    a = norm(np.cross(d, r.normal(size=(n, 3))) + d * .35 + np.array([0, 0, -giu]))
    b = norm(np.cross(a, d))
    L = dim * r.uniform(.6, 1.25, n)[:, None]
    v = np.stack([p - a * L, p + b * L * .42 * forma, p + a * L, p - b * L * .42 * forma], 1).reshape(-1, 3)
    i = np.arange(n)[:, None] * 4
    t = np.concatenate([i + [0, 1, 2], i + [0, 2, 3]])
    nn = norm(d + np.array([0, 0, .25]))
    f = G.Forma(v, t, np.repeat(nn, 4, 0), c=c)
    ao = np.clip(.30 + .70 * (q - .5) / .5, .28, 1) * np.clip(.72 + .35 * d[:, 2], .45, 1)
    f.ao = np.repeat(ao, 4)
    f.c = f.c * r.uniform(.75, 1.15, (n, 1)).repeat(4, 0)
    return f


def _tronco(P, r0, r1, c, seed=0, seg=9):
    r = np.random.default_rng(seed)
    P = np.asarray(P, float)
    n = len(P)
    f = G.tubo(P, np.linspace(r0, r1, n) * (1 + .10 * r.normal(size=n)), c, seg)
    f.ao = np.ones(len(f.v))
    return f


def _merge(*fs):
    f = G.unisci(*fs)
    f.ao = np.concatenate([getattr(x, 'ao', np.ones(len(x.v))) for x in fs])
    return f


def ulivo(seed=0, n=2600, alt=3.6, seg=9):
    r = np.random.default_rng(seed)
    tr, cc, rr = [], [], []
    base = [np.array([0, 0, -.1]), np.array([.06, .02, .45]), np.array([-.04, .05, .9])]
    tr.append(_tronco(base, .21, .13, lin('#75655a'), seed))
    tr.append(_tronco([[.10, -.06, -.1], [.12, -.02, .5], [.02, .06, .95]], .13, .08, lin('#6f5f52'), seed + 9))
    for k in range(5):
        a = k * 1.257 + r.uniform(-.3, .3)
        l = r.uniform(.8, 1.3)
        p = [base[-1] - [0, 0, .1], base[-1] + [np.cos(a) * .35, np.sin(a) * .35, .45], base[-1] + [np.cos(a) * l, np.sin(a) * l, 1.0 + r.uniform(0, .5)]]
        tr.append(_tronco(p, .085, .022, lin('#75655a'), seed + k, 7))
        cc.append(p[-1] + [0, 0, .15])
        rr.append([r.uniform(.6, .85), r.uniform(.6, .85), r.uniform(.42, .58)])
        cc.append(base[-1] + [np.cos(a + .6) * l * .55, np.sin(a + .6) * l * .55, 1.40 + r.uniform(0, .3)])
        rr.append([.66, .66, .46])
    fo = _foglie(cc, rr, n, .115 * (2600 / n) ** .42, lin('#84945f'), seed, .85)
    s = alt / 3.2
    a, b = _merge(*tr).move(s=s), fo.move(s=s)
    a.ao, b.ao = np.ones(len(a.v)), fo.ao
    return a, b


def quercia(seed=0, n=3200, alt=5.0, c='#5f7a3a', largo=1.0):
    """albero generico dalla chioma larga (sicomoro, quercia, terebinto)"""
    r = np.random.default_rng(seed)
    tr, cc, rr = [], [], []
    P = [np.array([0, 0, -.1]), np.array([.05, 0, .8]), np.array([0, .06, 1.6])]
    tr.append(_tronco(P, .26, .17, lin('#6f5a48'), seed))
    for k in range(7):
        a, l, z = k * .9 + r.uniform(-.2, .2), r.uniform(.9, 1.7) * largo, r.uniform(.8, 2.1)
        p = [P[-1] - [0, 0, .15], P[-1] + [np.cos(a) * l * .5, np.sin(a) * l * .5, z * .55], P[-1] + [np.cos(a) * l, np.sin(a) * l, z]]
        tr.append(_tronco(p, .10, .028, lin('#6f5a48'), seed + k, 7))
        cc.append(p[-1])
        rr.append([r.uniform(.75, 1.05), r.uniform(.75, 1.05), r.uniform(.55, .8)])
    cc += [P[-1] + [0, 0, 2.0], P[-1] + [.3, -.3, 1.4], P[-1] + [-.4, .2, 1.5]]
    rr += [[1.1, 1.1, .8], [1.0, 1.0, .7], [1.0, 1.0, .7]]
    fo = _foglie(cc, rr, n, .150 * (3200 / n) ** .42, lin(c), seed, 1.15)
    s = alt / 4.6
    a, b = _merge(*tr).move(s=s), fo.move(s=s)
    a.ao, b.ao = np.ones(len(a.v)), fo.ao
    return a, b


def palma(seed=0, alt=6.0):
    r = np.random.default_rng(seed)
    z = np.linspace(0, 1, 9)
    P = np.stack([.35 * np.sin(z * 1.4) * r.uniform(-1, 1), .25 * np.sin(z * 1.3) * r.uniform(-1, 1), z * alt - .1], 1)
    tr = _tronco(P, .19, .12, lin('#7a6248'), seed, 9)
    top = P[-1]
    vs, ts, ns, ao, o = [], [], [], [], 0
    for k in range(17):
        a, e = k * 2.39996, r.uniform(.15, 1.05)
        d = np.array([np.cos(a), np.sin(a), 0])
        s = np.linspace(0, 1, 12)
        L = r.uniform(1.9, 2.5)
        c = top + d * (s * L * np.cos(e * .5))[:, None] + np.array([0, 0, 1.0]) * (np.sin(e) * s * .9 - 1.35 * s ** 2.2)[:, None]
        side = np.cross(d, [0, 0, 1.0])
        for i in range(1, 12):
            for sg in (-1, 1):
                l = .52 * np.sin(np.pi * min(1, .15 + s[i] * .92))
                tip = c[i] + side * sg * l + d * .22 - np.array([0, 0, .20 * l + .10])
                q = np.array([c[i] - d * .035, c[i] + d * .05, tip])
                vs.append(q), ts.append([[o, o + 1, o + 2]])
                ns.append(np.tile(norm(np.array([0, 0, 1.0]) + side * sg * .4 + d * .3), (3, 1)))
                ao += [.55, .55, 1.0]
                o += 3
    fo = G.Forma(np.concatenate(vs), np.concatenate(ts), np.concatenate(ns), c=lin('#6d8440'))
    fo.ao = np.array(ao)
    return tr, fo


def cipresso(seed=0, alt=6.5, n=2400):
    z = np.linspace(.35, 1, 7)
    cc = [[0, 0, a * alt * .92] for a in np.linspace(.14, .96, 9)]
    rr = [[.52 * np.sin(np.pi * min(1, a * .86 + .16)) + .10] * 2 + [alt * .085] for a in np.linspace(.14, .96, 9)]
    fo = _foglie(cc, rr, n, .13 * (2400 / n) ** .42, lin('#46633a'), seed, .6)
    tr = _tronco([[0, 0, -.1], [0, 0, alt * .3]], .12, .09, lin('#5a4636'), seed, 7)
    return tr, fo


def cespuglio(seed=0, c='#7a8450', n=520, r0=.45):
    r = np.random.default_rng(seed)
    cc = r.normal(0, .5, (6, 3)) * r0 * [1, 1, .3] + [0, 0, r0 * .55]
    return _foglie(cc, r.uniform(.45, .75, 6) * r0, n, .060, lin(c), seed, .9)


def ciuffo(seed=0, n=9, h=.22, c='#8a8a4a', w=.008):
    """ciuffo d'erba: lame ricurve"""
    r = np.random.default_rng(seed)
    vs, ts, ao, o = [], [], [], 0
    for k in range(n):
        a = r.uniform(0, 2 * np.pi)
        d = np.array([np.cos(a), np.sin(a), 0])
        s = np.cross(d, [0, 0, 1.0])
        b = d * r.uniform(0, .05)
        L, q = h * r.uniform(.6, 1.2), r.uniform(.15, .6)
        p0, p1, p2 = b, b + d * L * q * .35 + [0, 0, L * .62], b + d * L * q + [0, 0, L]
        vs += [p0 - s * w, p0 + s * w, p1 - s * w * .8, p1 + s * w * .8, p2]
        ts += [[o, o + 1, o + 3], [o, o + 3, o + 2], [o + 2, o + 3, o + 4]]
        ao += [.45, .45, .85, .85, 1.0]
        o += 5
    f = G.Forma(np.array(vs), np.array(ts), np.tile(norm(np.array([0, -.35, 1.0])), (len(vs), 1)), c=lin(c))
    f.ao = np.array(ao)
    return f


def spiga(seed=0, h=.95, c='#d9b45a'):
    """tre steli di grano con la spiga"""
    r = np.random.default_rng(seed)
    out = []
    for k in range(3):
        a = r.uniform(0, 6.28)
        d = np.array([np.cos(a), np.sin(a), 0])
        b = d * r.uniform(0, .07)
        L = h * r.uniform(.85, 1.1)
        P = np.array([b, b + d * .02 + [0, 0, L * .6], b + d * .09 + [0, 0, L * .93]])
        s = np.cross(d, [0, 0, 1.0]) * .0042
        v = np.array([P[0] - s, P[0] + s, P[1] - s, P[1] + s, P[2] - s, P[2] + s])
        f = G.Forma(v, [[0, 1, 3], [0, 3, 2], [2, 3, 5], [2, 5, 4]], np.tile([0, -.5, .85], (6, 1)), c=lin(c) * .8)
        f.ao = np.array([.35, .35, .8, .8, 1, 1])
        e = G.sfera(1, lin(c) * 1.05, 5, 6).move(P[2] + d * .03 + [0, 0, .035], G.verso(norm(d * .7 + [0, 0, .7])), (.013, .013, .055))
        e.ao = np.ones(len(e.v))
        g = ciuffo(seed + k, 2, L * .7, c, .006)
        out += [f, e, g]
    return _merge(*out)


def canna(seed=0):
    r = np.random.default_rng(seed)
    f = ciuffo(seed, 9, 1.7, '#7c8a4c', .016)
    out = [f]
    for k in range(3):
        a = r.uniform(0, 6.28)
        p = np.array([np.cos(a) * .08, np.sin(a) * .08, 0])
        t = _tronco([p, p * 1.3 + [0, 0, 1.0], p * 2 + [0, 0, 1.75]], .010, .006, lin('#8c8a50'), seed, 5)
        e = G.sfera(1, lin('#6b4a2c'), 6, 8).move(p * 2.05 + [0, 0, 1.78], None, (.024, .024, .13))
        e.ao = np.ones(len(e.v))
        out += [t, e]
    return _merge(*out)
