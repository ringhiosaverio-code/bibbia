"""I pezzi con cui si costruiscono i luoghi: case, muri, archi, colonne, porte, tende, pozzi, mobili, vasi, lampade."""
import numpy as np

from . import geo as G
from . import natura as N
from .gl import lin, norm

MAT = {
    # nome: (programma, misure)
    'intonaco': ('pietra', dict(blocks=(0, 1, 0, 0), mortar=lin('#8d7656'), rough=.93, scale=1.0, liscia=.45)),
    'colonna': ('pietra', dict(blocks=(0, 1, 0, 0), mortar=lin('#8d7656'), rough=.62, scale=.7, liscia=.88)),
    'blocchi': ('pietra', dict(blocks=(.44, .92, .020, .05), mortar=lin('#8a7354'), rough=.90, scale=1.0, liscia=.2)),
    'conci': ('pietra', dict(blocks=(.72, 1.45, .026, .06), mortar=lin('#7d694e'), rough=.90, scale=.8, liscia=.35)),
    'mattoni': ('pietra', dict(blocks=(.17, .38, .012, .02), mortar=lin('#a08a66'), rough=.88, scale=1.4, liscia=.3)),
    'lastre': ('pietra', dict(blocks=(.95, 1.25, .022, .12), mortar=lin('#6e5d46'), rough=.80, scale=1.0, liscia=.55)),
    'marmo': ('pietra', dict(blocks=(1.2, 1.2, .008, .0), mortar=lin('#b5a68c'), rough=.42, scale=.7, liscia=.9)),
    'roccia': ('pietra', dict(blocks=(0, 1, 0, 0), mortar=lin('#8d7656'), rough=.94, scale=.55, liscia=.0)),
    'legno': ('legno', dict(rough=.72, scale=1.0)),
    'cotto': ('liscio', dict(rough=.78, grain=.38, relief=.010, scale=3.0)),
    'panno': ('liscio', dict(rough=.96, grain=.30, relief=.016, scale=3.5)),
    'paglia': ('liscio', dict(rough=.95, grain=1.1, relief=.05, scale=7.0)),
    'liscio': ('liscio', dict(rough=.70, grain=.18, relief=.004, scale=2.0)),
    'scuro': ('liscio', dict(rough=.95, grain=.10, relief=.0, scale=1.0)),
    'cuoio': ('liscio', dict(rough=.62, grain=.45, relief=.012, scale=3.0)),
    'lana': ('liscio', dict(rough=.97, grain=.40, relief=.07, scale=7.0)),
    'oro': ('metallo', dict(rough=.34)),
    'ferro': ('metallo', dict(rough=.55)),
    'foglie': ('foglie', {}),
    'luce': ('luce_propria', dict(power=2.6)),
}

PIETRE = ['#e6d0aa', '#dcbf95', '#ead8b6', '#d6b288', '#e0c6a0', '#cfac82', '#e8cfa6']


def rng(s):
    return np.random.default_rng(s)


class Pezzi:
    """insieme di forme divise per materiale"""

    def __init__(self):
        self.d = {}

    def add(self, mat, *fs):
        for f in fs:
            if isinstance(f, (list, tuple)):
                self.add(mat, *f)
            elif f is not None:
                self.d.setdefault(mat, []).append(f)
        return self

    def __iadd__(self, o):
        for k, v in o.d.items():
            self.d.setdefault(k, []).extend(v)
        return self

    def __add__(self, o):
        q = Pezzi()
        q += self
        q += o
        return q

    def move(self, d=(0, 0, 0), R=None, s=1.0):
        q = Pezzi()
        for k, v in self.d.items():
            for f in v:
                g = f.move(d, R, s)
                if hasattr(f, 'ao'):
                    g.ao = f.ao
                q.add(k, g)
        return q

    def uniti(self):
        out = {}
        for k, v in self.d.items():
            f = G.unisci(*v)
            f.ao = np.concatenate([getattr(x, 'ao', np.ones(len(x.v))) for x in v])
            out[k] = f
        return out


def ombra_base(f, h=.5, k=.45):
    """scurisce vicino al suolo: gli oggetti sembrano appoggiati"""
    z = f.v[:, 2]
    f.ao = getattr(f, 'ao', np.ones(len(f.v))) * (1 - k * np.exp(-np.clip(z, 0, None) / (h * .4)))
    return f


# --- muri, porte, finestre --------------------------------------------------------------------------------------------
def muro(p0, p1, h=3.0, s=.35, c='#dcc198', aperture=(), mat='blocchi', bevel=.03):
    """muro da p0 a p1 con aperture (centro lungo il muro, larghezza, da z, a z, arco)"""
    P = Pezzi()
    p0, p1 = np.asarray(p0, float)[:2], np.asarray(p1, float)[:2]
    L = float(np.linalg.norm(p1 - p0))
    a = np.degrees(np.arctan2(*(p1 - p0)[::-1]))
    R = G.giro(a)
    col = lin(c) if isinstance(c, str) else c
    xs = [0.0]
    for (u, w, z0, z1, arco) in sorted(aperture):
        if u - w / 2 > xs[-1] + .01:
            P.add(mat, _tra(xs[-1], u - w / 2, 0, h, s, col, bevel))
        if z0 > .01:
            P.add(mat, _tra(u - w / 2, u + w / 2, 0, z0, s, col, bevel))
        top = z1
        if arco:
            top = z1 + w / 2 * .92
            P.add(mat, _arco(u, w, z1, top, s, col))
        if h > top + .01:
            P.add(mat, _tra(u - w / 2, u + w / 2, top, h, s, col, bevel))
        xs.append(u + w / 2)
    if L > xs[-1] + .01:
        P.add(mat, _tra(xs[-1], L, 0, h, s, col, bevel))
    return P.move((p0[0], p0[1], 0), R)


def _tra(x0, x1, z0, z1, s, c, b):
    return G.scatola(x1 - x0, s, z1 - z0, c, 0 if x1 - x0 < .1 else b * .0 + .0).move(((x0 + x1) / 2, 0, z0))


def _arco(u, w, z1, top, s, c, n=12):
    """riempie gli angoli sopra un arco a tutto sesto"""
    fs = []
    th = np.linspace(0, np.pi, n + 1)
    x, z = -np.cos(th) * w / 2, np.sin(th) * w / 2 * .92
    for i in range(n):
        for y, sg in ((-s / 2, -1), (s / 2, 1)):
            q = np.array([[x[i], y, z[i]], [x[i + 1], y, z[i + 1]], [x[i + 1], y, w / 2 * .92], [x[i], y, w / 2 * .92]])
            fs.append(G.Forma(q, [[0, 1, 2], [0, 2, 3]] if sg < 0 else [[0, 2, 1], [0, 3, 2]], np.tile([0, sg, 0.0], (4, 1)), c))
        m = (th[i] + th[i + 1]) / 2
        q = np.array([[x[i], -s / 2, z[i]], [x[i], s / 2, z[i]], [x[i + 1], s / 2, z[i + 1]], [x[i + 1], -s / 2, z[i + 1]]])
        fs.append(G.Forma(q, [[0, 1, 2], [0, 2, 3]], np.tile([np.cos(m), 0, -np.sin(m)], (4, 1)), c * .8))
    return G.unisci(*fs).move((u, 0, z1))


def porta(w=1.0, h=2.0, c='#7a5232', arco=True, aperta=0.0, cornice='#c9ab7e', fondo=.10):
    """porta di assi con cornice di pietra, faccia verso -y, base al centro in basso"""
    P = Pezzi()
    n = max(4, int(w / .17))
    r = rng(int(w * 100 + h * 10))
    ante = []
    for i in range(n):
        x = (i + .5) / n * w - w / 2
        hh = h + (np.sqrt(max(0, 1 - (x / (w / 2)) ** 2)) * w / 2 * .92 if arco else 0)
        ante.append(G.scatola(w / n * .95, .05, hh, lin(c) * r.uniform(.78, 1.15), .008).move((x, 0, 0)))
        ante[-1].x = ante[-1].v[:, [2, 0, 1]] + i * 3.1
    for z in (.35, h * .80):
        t = G.scatola(w * .96, .035, .12, lin(c) * .7, .01).move((0, -.035, z))
        ante.append(t)
    bor = [G.sfera(.018, lin('#4a4038'), 6, 8).move((x * w * .4, -.06, z + .06)) for z in (.35, h * .80) for x in (-1, -.33, .33, 1)]
    A = Pezzi().add('legno', ante).add('ferro', bor)
    if aperta:
        A = A.move((w / 2, 0, 0)).move((-w / 2, 0, 0), G.giro(-aperta))
        P.add('scuro', G.scatola(w, .02, h + (w * .46 if arco else 0), '#1c1410').move((0, .10, 0)))
    P += A.move((0, -.02, 0))
    if cornice:
        P += cornici(w, h, cornice, arco)
    return P


def cornici(w, h, c='#c9ab7e', arco=True, s=.16, sp=.22):
    P = Pezzi()
    for sg in (-1, 1):
        P.add('intonaco', G.scatola(s, sp, h, c, .025).move((sg * (w / 2 + s / 2), -.05, 0)))
    if arco:
        n = 9
        for i in range(n):
            a0 = np.pi * (i + .5) / n
            R = (w / 2 + s / 2)
            f = G.scatola(np.pi * R / n * .93, sp, s, lin(c) * (1.06 if i % 2 else .94), .02).move((0, 0, -s / 2)).move((-np.cos(a0) * R, -.05, h + np.sin(a0) * R * .95), G.giro(np.degrees(a0) - 90, 'y'))
            P.add('intonaco', f)
    else:
        P.add('intonaco', G.scatola(w + 2 * s + .1, sp + .04, s * 1.15, c, .025).move((0, -.05, h)))
    return P


def finestra(w=.55, h=.7, c='#c9ab7e', arco=True, luce=None):
    """finestra piccola con grata di legno: vano scuro (o illuminato da dentro)"""
    P = Pezzi()
    P.add('scuro' if luce is None else 'luce', G.scatola(w, .06, h + (w * .4 if arco else 0), '#2a1d16' if luce is None else luce).move((0, .0, 0)))
    P += cornici(w, h, c, arco, .09, .14)
    P.add('intonaco', G.scatola(w + .3, .24, .08, c, .02).move((0, -.06, -.08)))
    for x in np.linspace(-.5, .5, 4)[1:-1]:
        P.add('legno', G.scatola(.035, .035, h + (w * .36 if arco else 0), '#6b4a30').move((x * w, -.05, 0)))
    for z in np.linspace(0, 1, 4)[1:-1]:
        P.add('legno', G.scatola(w, .03, .035, '#6b4a30').move((0, -.05, z * h)))
    return P


def travi(w, d, z, n=6, c='#6a4a32', sporge=.35, r=.075):
    """teste delle travi che sporgono dalla facciata"""
    return [G.cilindro(r, .55, lin(c) * k, 9).move((0, 0, 0)).move((x, -d / 2 - sporge + .1, z), G.giro(-90, 'x')) for x, k in zip(np.linspace(-w / 2 + .35, w / 2 - .35, n), rng(n).uniform(.8, 1.2, n))]


def casa(w=4.2, d=4.0, h=3.1, seme=0, c=None, scala=False, tenda=None, porte=1, finestre=2, mat='intonaco', cupola=False, piano=False, luci=None, dettagli=True):
    """casa mediterranea: cubo di pietra intonacata, tetto piano con parapetto, porta ad arco, finestrelle; facciata verso -y"""
    r = rng(seme)
    P = Pezzi()
    c = lin(c or PIETRE[seme % len(PIETRE)])
    b = G.scatola(w, d, h, c, .07, 1)
    P.add(mat, ombra_base(b, 1.2, .35))
    pr = .34
    for sg in (-1, 1):
        P.add(mat, G.scatola(w + .10, .20, pr, c * 1.03, .05).move((0, sg * (d / 2 - .05), h)), G.scatola(.20, d + .10, pr, c * 1.03, .05).move((sg * (w / 2 - .05), 0, h)))
    if dettagli:
        P.add('legno', travi(w, d, h - .28, max(3, int(w / .75))))
    slots = np.linspace(-w / 2 + .85, w / 2 - .85, max(porte + finestre, 1))
    r.shuffle(slots)
    for i, x in enumerate(slots):
        if i < porte:
            P += porta(.95, 1.75, ['#7a5232', '#4f6a72', '#6b4530', '#8a6238'][int(r.integers(4))], True).move((x, -d / 2 - .01, 0))
            P.add('intonaco', G.scatola(1.5, .5, .12, c * .9, .03).move((x, -d / 2 - .25, 0)))
        else:
            on = luci is not None and r.random() < luci
            P += finestra(.5, .6, luce='#ffb65c' if on else None).move((x, -d / 2 - .01, 1.45 + r.uniform(-.1, .15)))
    if tenda:
        x = slots[0]
        P += tenda_sole(1.9, 1.25, tenda, seme).move((x, -d / 2, 2.35))
    if scala:
        n = 11
        for i in range(n):
            P.add(mat, G.scatola(.32, .85, h * (i + 1) / n, c * .97, .02).move((-w / 2 + .1 + i * (w * .62 / n), -d / 2 - .43, 0)))
    if piano:
        w2, d2, h2 = w * .55, d * .7, 2.1
        P.add(mat, G.scatola(w2, d2, h2, c * 1.02, .06).move((w * .18, d * .1, h)))
        P += finestra(.45, .55, luce='#ffb65c' if luci else None).move((w * .18, d * .1 - d2 / 2 - .01, h + .8))
        if dettagli:
            P.add('legno', [f.move((w * .18, d * .1, 0)) for f in travi(w2, d2, h + h2 - .2, 3)])
    if cupola:
        t = np.linspace(0, np.pi / 2, 9)
        P.add(mat, G.tornito(np.stack([np.cos(t) * w * .36, np.sin(t) * w * .30], 1), c * 1.04, 24).move((0, 0, h)))
    return P


def tenda_sole(w=2.0, d=1.3, colori=('#b5533c', '#ead9b4'), seme=0, giu=.45, pali=True):
    """tenda a strisce tesa davanti a una bottega; attacco in alto dietro (y=0)"""
    P = Pezzi()
    n, m = 9, 25
    v, u = np.meshgrid(np.linspace(0, 1, n), np.linspace(-.5, .5, m), indexing='ij')
    z = -giu * v - .10 * np.sin(v * np.pi) * (1 - .5 * np.cos(u * 2 * np.pi)) - .02 * np.sin(u * 22)
    p = np.stack([u * w, -v * d, z], -1)
    f = G.telo(p)
    k = (np.floor((u.ravel() + .5) * 8 - 1e-6) % 2).astype(int)
    f.c = np.stack([lin(colori[0]), lin(colori[1])])[k]
    P.add('panno', f)
    # orlo smerlato
    q = np.stack([p[-1], p[-1] - np.array([0, .0, 1.0]) * (.10 + .05 * np.abs(np.sin(np.linspace(0, 1, m) * 8 * np.pi)))[:, None]])
    g = G.telo(q)
    g.c = np.tile(f.c[-m:], (2, 1)) * .9
    P.add('panno', g)
    if pali:
        for sg in (-1, 1):
            P.add('legno', G.tubo([[sg * w * .48, -d * .98, -giu - 1.95], [sg * w * .48, -d * .98, -giu + .03]], .035, lin('#6b4a30'), 7))
    return P


def colonna(h=4.0, r=.32, c='#e8dcc2', stile='semplice', seg=24):
    P = Pezzi()
    c = lin(c) if isinstance(c, str) else c
    P.add('colonna', G.scatola(r * 2.9, r * 2.9, .22, c * .94, .03))
    P.add('colonna', G.tornito([(r * 1.35, .22), (r * 1.42, .30), (r * 1.30, .40), (r * 1.08, .46)], c, seg))
    if stile == 'egizio':
        z = np.linspace(.4, h - .8, 12)
        P.add('colonna', G.tornito(np.stack([r * (1.05 + .10 * np.sin((z - .4) / (h - 1.2) * np.pi)), z], 1), c, seg))
        f = G.tornito([(r * .98, h - .82), (r * 1.15, h - .55), (r * 1.65, h - .25), (r * 1.70, h - .12), (r * .9, h - .12)], lin('#3f7a78'), seg)
        P.add('colonna', f, *[G.tornito([(r * 1.06, a), (r * 1.10, a + .02), (r * 1.10, a + .10), (r * 1.06, a + .12)], lin(k), seg) for a, k in ((h - 1.0, '#c4822e'), (h - 1.16, '#a8432e'), (h - 1.32, '#2f6a8a'))])
    else:
        # fusto scanalato
        th = np.linspace(0, 2 * np.pi, 48, endpoint=False)
        z = np.linspace(.42, h - .46, 7)
        rr = r * (1 - .12 * (z - .42) / (h - .9))[:, None] * (1 - .045 * np.abs(np.cos(th * 8))[None])
        v = np.stack([rr * np.cos(th), rr * np.sin(th), np.repeat(z[:, None], 48, 1)], -1).reshape(-1, 3)
        P.add('colonna', G.Forma(v, G._grid(7, 48, True), c=c))
        P.add('colonna', G.tornito([(r * .92, h - .48), (r * 1.02, h - .42), (r * .95, h - .38), (r * 1.25, h - .20), (r * 1.32, h - .16)], c, seg))
    P.add('colonna', G.scatola(r * 3.0, r * 3.0, .17, c * .97, .03).move((0, 0, h - .17)))
    return P


def arco(w=2.6, h=2.6, s=.9, lati=1.1, c='#dcc198', su=.9, mat='blocchi', merli=False):
    """porta di città: arco fra due pilastri"""
    L = w + 2 * lati
    H = h + w / 2 * .92 + su
    P = muro((-L / 2, 0), (L / 2, 0), H, s, c, [(L / 2, w, 0, h, True)], mat)
    P += cornici(w, h, c, True, .30, s + .16).move((0, .05, 0))
    P.add('intonaco', G.scatola(L + .2, s + .2, .2, lin(c) * 1.02, .04).move((0, 0, H)))
    if merli:
        n = int(L / .9)
        for i in range(n):
            P.add(mat, G.scatola(.5, s, .55, lin(c), .04).move((-L / 2 + (i + .5) * L / n, 0, H + .2)))
    return P


def mura(p0, p1, h=6.0, s=1.6, c='#d3b68a', torri=0, merli=True, mat='conci'):
    P = Pezzi()
    p0, p1 = np.asarray(p0, float), np.asarray(p1, float)
    L = float(np.linalg.norm(p1 - p0))
    a = np.degrees(np.arctan2(p1[1] - p0[1], p1[0] - p0[0]))
    c = lin(c)
    P.add(mat, ombra_base(G.scatola(L, s, h, c, .08), 2.0, .35))
    if merli:
        n = max(2, int(L / 1.25))
        for i in range(n):
            P.add(mat, G.scatola(.72, .5, .75, c * 1.02, .06).move((-L / 2 + (i + .5) * L / n, -s / 2 + .28, h)))
    for x in (np.linspace(-L / 2, L / 2, torri) if torri else ()):
        P.add(mat, ombra_base(G.scatola(3.0, s + 1.8, h * 1.32, c * .98, .10), 2.0, .35).move((x, 0, 0)))
        for i in range(3):
            P.add(mat, G.scatola(.72, .5, .75, c * 1.02, .06).move((x - 1.05 + i * 1.05, -s / 2 - .62, h * 1.32)))
        P.add('scuro', G.scatola(.35, .06, 1.0, '#2a1d16').move((x, -s / 2 - .90, h * .8)))
    m = (p0 + p1) / 2
    return P.move((m[0], m[1], 0), G.giro(a))


def gradini(n=5, w=3.0, a=.17, p=.36, c='#d8c09a', mat='intonaco'):
    """scalinata che sale verso +y"""
    P = Pezzi()
    for i in range(n):
        P.add(mat, G.scatola(w, p * (n - i) + .02, a, lin(c) * (1.03 if i % 2 else .97), .02).move((0, p * i + p * (n - i) / 2, a * i)))
    return P


def muretto(p0, p1, h=.75, c='#b9a583', seme=0, s=.42):
    """muro a secco di sassi veri (una copia per sasso)"""
    r = rng(seme)
    p0, p1 = np.asarray(p0, float)[:2], np.asarray(p1, float)[:2]
    L = float(np.linalg.norm(p1 - p0))
    d = (p1 - p0) / L
    pos, sc = [], []
    z = 0.0
    while z < h:
        k = .20 - .02 * z / h
        x = r.uniform(0, .15)
        while x < L:
            w = r.uniform(.24, .42)
            for off in (-s * .22, s * .22):
                q = p0 + d * (x + w / 2) + np.array([-d[1], d[0]]) * (off + r.normal(0, .025))
                pos.append([*q, z + k * .42 + r.normal(0, .012)])
                sc.append(w * .60)
            x += w * .92
        z += k * .86
    M = N.matrici(np.array(pos), np.array(sc), None, .10, seme)
    return M


# --- pozzo, vasi, mobili ------------------------------------------------------------------------------------------------
def pozzo(r=.95, h=.78, seme=0):
    """vera di pietre grosse con due forcelle, trave, corda e secchia"""
    P = Pezzi()
    rg = rng(seme)
    n, corsi = 15, 3
    for k in range(corsi):
        for i in range(n):
            a = 2 * np.pi * (i + .5 * (k % 2)) / n
            hh = h / corsi
            f = G.scatola(2 * np.pi * r / n * .97, .34, hh * .97, lin(PIETRE[int(rg.integers(7))]) * rg.uniform(.82, .98), .035, 1).move((np.cos(a) * r, np.sin(a) * r, k * hh), G.giro(np.degrees(a) + 90))
            P.add('roccia', f)
    n2 = 12
    for i in range(n2):
        a = 2 * np.pi * i / n2
        P.add('roccia', G.scatola(2 * np.pi * r / n2 * 1.0, .50, .13, lin('#e6d4b2') * rg.uniform(.9, 1.05), .035).move((np.cos(a) * r, np.sin(a) * r, h), G.giro(np.degrees(a) + 90)))
    P.add('scuro', G.cilindro(r - .10, .02, '#0d0c10', 28).move((0, 0, h - .28)))
    for sg in (-1, 1):
        P.add('legno', G.tubo([[sg * (r + .18), 0, 0], [sg * (r + .16), .02, 1.25], [sg * (r + .13), 0, 2.02]], [.075, .066, .055], lin('#6f4e34'), 9))
        P.add('legno', G.tubo([[sg * (r + .15), 0, 1.72], [sg * (r + .34), .02, 2.08]], [.04, .03], lin('#6f4e34'), 7))
    P.add('legno', G.tubo([[-(r + .42), 0, 2.04], [0, .01, 2.03], [r + .42, 0, 2.05]], .058, lin('#7a5638'), 9))
    P.add('panno', G.anello(.075, .016, lin('#c9ae7c'), 16, 6).move((.10, 0, 2.03), G.giro(90, 'y')), G.anello(.075, .016, lin('#c9ae7c'), 16, 6).move((.13, 0, 2.03), G.giro(90, 'y')), G.anello(.075, .016, lin('#c9ae7c'), 16, 6).move((.16, 0, 2.03), G.giro(90, 'y')))
    P.add('panno', G.tubo([[.13, -.075, 2.02], [.13, -.08, 1.5], [.13, -.08, .55]], .012, lin('#c9ae7c'), 6))
    return P


def vaso(h=.55, tipo=0, c='#b8693e'):
    pr = [
        [(.0, 0), (.45, 0), (.62, .10), (.98, .42), (1.0, .55), (.80, .78), (.42, .90), (.38, .95), (.52, 1.0), (.44, .99), (.34, .92)],
        [(.0, 0), (.50, 0), (.80, .20), (.92, .45), (.80, .75), (.62, .90), (.72, 1.0), (.62, .99), (.52, .90)],
        [(.0, 0), (.30, 0), (.52, .12), (.80, .40), (.72, .62), (.36, .80), (.30, .92), (.42, 1.0), (.34, .99), (.24, .90)],
    ][tipo % 3]
    k = h * (.42 if tipo != 1 else .55)
    f = G.tornito([(a * k, b * h) for a, b in pr], c, 22)
    z = f.v[:, 2] / h
    f.c = f.c * np.where((z > .60) & (z < .66), .62, 1.0)[:, None]
    P = Pezzi().add('cotto', ombra_base(f, h * .5, .35))
    if tipo != 1:
        for sg in (-1, 1):
            t = np.linspace(0, 1, 7)
            P.add('cotto', G.tubo(np.stack([sg * k * (.40 + .42 * np.sin(t * np.pi) + .38 * t), 0 * t, h * (.93 - .22 * t)], 1), k * .085, c, 7))
    return P


def cesta(r=.26, h=.24, c='#b98d4e'):
    f = G.tornito([(0, 0), (r * .72, 0), (r * .92, h * .5), (r, h), (r * .93, h * 1.0), (r * .82, h * .5), (r * .6, .03), (0, .03)], c, 30)
    a = np.arctan2(f.v[:, 1], f.v[:, 0])
    f.c = f.c * (.80 + .35 * (np.sin(a * 15) * np.sin(f.v[:, 2] / h * 14) > 0))[:, None]
    P = Pezzi().add('paglia', f, G.anello(r * .98, .016, lin(c) * .85, 30, 7).move((0, 0, h)))
    return P


def pane(r=.10, c='#c98a48', seme=0):
    f = G.sfera(1, c, 9, 16).move((0, 0, r * .42), None, (r, r, r * .52))
    f.c = f.c * (.72 + .45 * np.clip(f.v[:, 2] / (r * .9), 0, 1))[:, None]
    return Pezzi().add('cotto', f)


def tavolo(w=1.8, d=.9, h=.72, c='#7a5434'):
    P = Pezzi()
    n = max(3, int(d / .2))
    for i in range(n):
        f = G.scatola(w, d / n * .97, .055, lin(c) * rng(i).uniform(.85, 1.12), .012).move((0, (i + .5) / n * d - d / 2, h - .055))
        f.x = f.v + i * 1.7
        P.add('legno', f)
    for a in (-1, 1):
        for b in (-1, 1):
            f = G.scatola(.08, .08, h - .05, lin(c) * .8, .012).move((a * (w / 2 - .10), b * (d / 2 - .10), 0))
            f.x = f.v[:, [2, 0, 1]]
            P.add('legno', f)
        P.add('legno', G.scatola(.05, d - .2, .08, lin(c) * .75, .01).move((a * (w / 2 - .10), 0, h - .16)))
    return P


def panca(w=1.4, d=.34, h=.42, c='#7a5434', pietra=False):
    if pietra:
        c = '#d3bb94' if c == '#7a5434' else c
        return Pezzi().add('intonaco', G.scatola(w, d, .13, c, .03).move((0, 0, h - .13)), *[G.scatola(.22, d * .8, h - .12, lin(c) * .9, .03).move((s * w * .34, 0, 0)) for s in (-1, 1)])
    return tavolo(w, d, h, c)


def sgabello(h=.42, r=.19):
    P = Pezzi().add('legno', G.cilindro(r, .05, '#8a6240', 18, bevel=.01).move((0, 0, h - .05)))
    for k in range(3):
        a = k * 2.094 + .5
        P.add('legno', G.tubo([[np.cos(a) * r * 1.05, np.sin(a) * r * 1.05, 0], [np.cos(a) * r * .55, np.sin(a) * r * .55, h - .04]], .022, lin('#6b4a30'), 7))
    return P


def pietrone(h=.42, w=.62, seme=0, c='#c9b08a'):
    """sasso piatto su cui sedersi: la cima è a z = h"""
    f = G.roccia(1.0, c, seme, 3, .18, (w * .62, w * .55, h * .62))
    f.v[:, 2] = np.minimum(f.v[:, 2] + h * .42, h - .004)
    f = G.Forma(f.v, f.t, None, f.c)
    return Pezzi().add('roccia', ombra_base(f, .3, .4))


def tappeto(w=2.2, d=1.4, colori=('#8a2f2a', '#d9a94e', '#2f4a6a', '#e8d9b8'), seme=0):
    n, m = 26, 40
    y, x = np.meshgrid(np.linspace(-.5, .5, n), np.linspace(-.5, .5, m), indexing='ij')
    f = G.telo(np.stack([x * w, y * d, .012 + .006 * np.sin(x * 9 + y * 5)], -1))
    f.t = f.t[:, ::-1] if G.normali(f.v, f.t)[0, 2] < 0 else f.t
    f.n = G.normali(f.v, f.t)
    e = np.minimum(.5 - np.abs(x), (.5 - np.abs(y)) * d / w).ravel()
    q = [lin(k) for k in colori]
    k = np.select([e < .025, e < .055, e < .085, (np.abs((x * 6) % 1 - .5) + np.abs((y * 4) % 1 - .5)).ravel() < .32], [3, 2, 1, 1], 0)
    f.c = np.stack(q)[k]
    return Pezzi().add('panno', f)


def stuoia(w=.85, d=1.95, c='#c4a56e', cuscino=True, coperta=None):
    P = Pezzi()
    n, m = 30, 10
    y, x = np.meshgrid(np.linspace(-.5, .5, n), np.linspace(-.5, .5, m), indexing='ij')
    f = G.telo(np.stack([x * w, y * d, .035 + .012 * np.sin(x * 7 + 1) * np.sin(y * 9)], -1))
    f.n = G.normali(f.v, f.t)
    if f.n[0, 2] < 0:
        f.t = f.t[:, ::-1]
        f.n = -f.n
    f.c = lin(c) * (.82 + .30 * (np.floor(y * 26) % 2))[..., None].reshape(-1, 1)
    P.add('paglia', f, G.scatola(w, d, .034, lin(c) * .7, .01))
    if cuscino:
        P.add('panno', G.sfera(1, '#e6d9be', 10, 16).move((0, d * .41, .075), None, (w * .36, .15, .065)))
    return P


def letto(w=.95, d=2.0, h=.36, c='#7a5434', coperta='#7a8ca0'):
    """giaciglio basso di legno con materasso"""
    P = Pezzi()
    for sg in (-1, 1):
        P.add('legno', G.scatola(.07, d, .10, c, .015).move((sg * w / 2, 0, h - .16)))
        for e in (-1, 1):
            P.add('legno', G.scatola(.08, .08, h + .02, lin(c) * .85, .012).move((sg * w / 2, e * d * .47, 0)))
    P.add('panno', G.scatola(w - .04, d - .06, .15, '#e0d2b4', .06).move((0, 0, h - .15)))
    P.add('panno', G.sfera(1, '#efe6d0', 10, 16).move((0, d * .39, h + .06), None, (w * .36, .17, .075)))
    return P


def lampada(h=.0, accesa=True):
    """lucerna di terracotta; con h > 0 sta su un piede alto h. Restituisce (pezzi, punto della fiamma)"""
    P = Pezzi()
    if h:
        P.add('legno', G.tornito([(.0, 0), (.13, 0), (.12, .03), (.035, .06), (.026, h * .5), (.035, h * .52), (.024, h * .55), (.03, h - .04), (.10, h - .02), (.10, h)], '#6b4a30', 14))
    P.add('cotto', G.tornito([(0, h), (.055, h), (.085, h + .025), (.075, h + .05), (.03, h + .056), (0, h + .05)], '#b8764a', 18), G.tubo([[.06, 0, h + .03], [.10, 0, h + .040], [.135, 0, h + .052]], [.028, .022, .018], '#b8764a', 8))
    return P, np.array([.135, 0, h + .058])


def braciere(h=.85, r=.30):
    P = Pezzi()
    P.add('ferro', G.tornito([(r * .35, h - .16), (r * .8, h - .10), (r, h), (r * .93, h), (r * .7, h - .07), (0, h - .10)], '#6a5642', 20))
    for k in range(3):
        a = k * 2.094
        P.add('ferro', G.tubo([[np.cos(a) * r * .9, np.sin(a) * r * .9, 0], [np.cos(a) * r * .3, np.sin(a) * r * .3, h * .5], [np.cos(a) * r * .7, np.sin(a) * r * .7, h - .06]], .018, lin('#6a5642'), 6))
    P.add('luce', G.sfera(1, '#ff7a2a', 7, 12).move((0, 0, h - .06), None, (r * .7, r * .7, .05)))
    return P, np.array([0, 0, h - .03])


def falo(r=.42, seme=0):
    """fuoco da campo: sassi in cerchio e legna incrociata"""
    P = Pezzi()
    rg = rng(seme)
    for i in range(11):
        a = 2 * np.pi * i / 11
        P.add('roccia', G.roccia(.11 * rg.uniform(.8, 1.2), lin('#8a7c6a') * rg.uniform(.7, 1.1), i + seme, 2).move((np.cos(a) * r, np.sin(a) * r, .04)))
    for i in range(6):
        a = i * 1.05 + .3
        P.add('legno', G.tubo([[np.cos(a) * r * .75, np.sin(a) * r * .75, .04], [-np.cos(a) * .05, -np.sin(a) * .05, .24]], [.040, .032], lin('#3f2a1e'), 7))
    P.add('luce', G.sfera(1, '#ff6a1e', 6, 10).move((0, 0, .04), None, (r * .6, r * .6, .05)))
    return P, np.array([0, 0, .08])


def fiaccola_muro(c='#5a3d28'):
    P = Pezzi().add('ferro', G.tubo([[0, 0, 0], [0, -.16, .02], [0, -.20, .10]], .014, lin('#4a4038'), 6))
    P.add('legno', G.tubo([[0, -.17, -.14], [0, -.235, .26]], [.020, .032], lin(c), 7))
    return P, np.array([0, -.24, .27])


def drappo(w=1.6, h=2.8, c='#8a2f3a', pieghe=7, orlo='#d9a94e', seme=0):
    """tenda appesa a pieghe"""
    n, m = 14, pieghe * 8
    v, u = np.meshgrid(np.linspace(0, 1, n), np.linspace(0, 1, m), indexing='ij')
    a = .055 * (.55 + .6 * v)
    y = np.sin(u * pieghe * 2 * np.pi + .6 * np.sin(v * 3 + seme)) * a
    f = G.telo(np.stack([(u - .5) * w * (1 - .05 * np.sin(v * np.pi)), y, h * (1 - v)], -1), c)
    if orlo:
        k = v.ravel() > .93
        f.c[k] = lin(orlo)
    f.ao = np.clip(.62 + .38 * -np.sin(u * pieghe * 2 * np.pi).ravel(), .45, 1)
    P = Pezzi().add('panno', f)
    P.add('legno', G.tubo([[-w * .56, 0, h + .03], [w * .56, 0, h + .03]], .028, lin('#8a6238'), 8))
    return P


def sacco(h=.62, c='#c2a676', seme=0):
    r = h * .42
    f = G.tornito([(0, 0), (r * .85, 0), (r * 1.08, h * .22), (r, h * .55), (r * .55, h * .80), (r * .26, h * .86), (r * .42, h), (r * .30, h * .98), (0, h * .90)], c, 20)
    a = np.arctan2(f.v[:, 1], f.v[:, 0])
    f = f.bend(lambda v: v * np.stack([1 + .06 * np.sin(a * 5 + seme), 1 + .06 * np.sin(a * 4 + seme * 2), 1 + 0 * a], 1))
    return Pezzi().add('panno', ombra_base(f, .3, .35), G.anello(r * .30, .014, lin('#7a5a38'), 14, 6).move((0, 0, h * .85)))


def tenda_beduina(w=5.2, d=3.6, h=2.35, c='#4a3830', strisce='#8a6a4a', apertura=True):
    """tenda di pelo di capra, aperta davanti (-y)"""
    P = Pezzi()
    n, m = 22, 40
    v, u = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, m), indexing='ij')
    pal = np.maximum.reduce([np.exp(-((u - a) / .22) ** 2) for a in (-.62, 0, .62)])
    z = h * (.80 + .20 * pal) * (1 - .34 * np.abs(v) ** 1.6) - .16 * np.abs(u) ** 3
    f = G.telo(np.stack([u * w / 2, v * d / 2, z], -1), c)
    if f.n[len(f.n) // 2, 2] < 0:
        f.t, f.n = f.t[:, ::-1], -f.n
    k = (np.floor((v + 1) * 9) % 3 == 0).ravel()
    f.c[k] = lin(strisce)
    P.add('panno', f)
    for y, a, b in ((d / 2, -w / 2, w / 2),):
        x = np.linspace(a, b, 34)
        zt = np.interp(x, u[-1] * w / 2, z[-1])
        q = np.stack([np.stack([x, y + .05 * np.sin(x * 9), zt], 1), np.stack([x, y + .18 + .09 * np.sin(x * 9 + 1), 0 * x], 1)])
        g = G.telo(q, lin(c) * .85)
        P.add('panno', g)
    for sg in (-1, 1):
        y = np.linspace(-d / 2, d / 2, 22)
        zt = np.interp(y, v[:, 0] * d / 2, z[:, 0])
        q = np.stack([np.stack([0 * y + sg * w / 2, y, zt], 1), np.stack([sg * (w / 2 + .25 + .07 * np.sin(y * 9)), y, 0 * y], 1)]) if False else np.stack([np.stack([0 * y + sg * w / 2, y, zt], 1), np.stack([0 * y + sg * (w / 2 + .25) + .07 * np.sin(y * 9), y, 0 * y], 1)])
        P.add('panno', G.telo(q, lin(c) * .9))
    for x in (-.62, 0, .62):
        for y in (-.98, 0.0):
            zz = h * (1.0 if y == 0 else .66)
            P.add('legno', G.tubo([[x * w / 2, y * d / 2, 0], [x * w / 2, y * d / 2, zz]], .035, lin('#7a5638'), 7))
        P.add('panno', G.tubo([[x * w / 2, -d / 2, h * .66], [x * w / 2 * 1.05, -d / 2 - 1.5, .02]], .010, lin('#c9ae7c'), 5))
    return P


def stanza(w=7.0, d=5.5, h=3.0, c='#d9bd92', pav='#b99a70', finestre=(), porte=(), soffitto=True, mat='intonaco', pavmat='lastre', travi_=True, zoccolo=None, avanti=2.6, lungo=8.0):
    """interno visto da ogni lato: le pareti si vedono solo da dentro. finestre/porte = (parete 'n'|'e'|'o'|'s', posizione, larghezza, da z, a z, arco)
    restituisce (pareti a una faccia, resto)"""
    A, B = Pezzi(), Pezzi()
    c = lin(c)
    x0, x1, y0, y1 = -w / 2, w / 2, -avanti, d - avanti
    lati = {'n': ((x0, y1), (x1, y1)), 'e': ((x1, y1), (x1, y0)), 's': ((x1, y0), (x0, y0)), 'o': ((x0, y0), (x0, y1))}
    for k, (a, b) in lati.items():
        a, b = np.array(a, float), np.array(b, float)
        L = np.linalg.norm(b - a)
        ap = [(L / 2 + u, ww, z0, z1, ar) for (p, u, ww, z0, z1, ar) in [*finestre, *porte] if p == k]
        q = muro((0, 0), (L, 0), h, .001, c, ap, mat)
        # tieni solo la faccia interna (-y nel sistema del muro) e dà spessore ai vani
        for m, fs in q.d.items():
            for f in fs:
                keep = f.n[f.t].mean(1)[:, 1] < -.5
                f.t = f.t[keep]
                A.add(m, f.move((a[0], a[1], 0), G.giro(np.degrees(np.arctan2(*(b - a)[::-1])))))
        for (u, ww, z0, z1, ar) in ap:
            s = .34
            top = z1 + (ww * .46 if ar else 0)
            R, o = G.giro(np.degrees(np.arctan2(*(b - a)[::-1]))), np.array([a[0], a[1], 0])
            for bx in ([-ww / 2, .0], [ww / 2, .0]):
                f = G.scatola(.02, s, top - z0, c * .92).move((u + bx[0], s / 2, z0))
                B.add(mat, f.move(o, R))
            B.add(mat, G.scatola(ww, s, .02, c * 1.0).move((u, s / 2, z0 - .02)).move(o, R))
            if ar:
                n = 10
                th = np.linspace(0, np.pi, n + 1)
                X, Z = -np.cos(th) * ww / 2, np.sin(th) * ww / 2 * .92
                P = np.stack([np.stack([u + X, 0 * X, z1 + Z], 1), np.stack([u + X, 0 * X + s, z1 + Z], 1)])
                B.add(mat, G.telo(P, c * .9).move(o, R))
            else:
                B.add(mat, G.scatola(ww, s, .02, c * .85).move((u, s / 2, top)).move(o, R))
    # verso la macchina da presa le pareti, il pavimento e il soffitto continuano: l'inquadratura non esce mai dalla stanza
    for a, b in (((x1, y0), (x1, y0 - lungo)), ((x0, y0 - lungo), (x0, y0))):
        q = muro((0, 0), (lungo, 0), h, .001, c, (), mat)
        g = np.degrees(np.arctan2(b[1] - a[1], b[0] - a[0]))
        for m, fs in q.d.items():
            for f in fs:
                f.t = f.t[f.n[f.t].mean(1)[:, 1] < -.5]
                A.add(m, f.move((a[0], a[1], 0), G.giro(g)))
    fl = G.scatola(w + .6, d + lungo + .6, .3, pav).move((0, (y0 - lungo + y1) / 2, -.3))
    B.add(pavmat, fl)
    if soffitto:
        f = G.Forma([[x0, y0 - lungo, h], [x1, y0 - lungo, h], [x1, y1, h], [x0, y1, h]], [[0, 2, 1], [0, 3, 2]], np.tile([0, 0, -1.0], (4, 1)), c * .75)
        A.add('intonaco', f)
        if travi_:
            for y in np.arange(y1 - .4, y0 - lungo * .6, -1.0):
                t = G.scatola(w, .17, .20, lin('#5f422c') * rng(int(y * 10) % 97).uniform(.85, 1.15), .02).move((0, y, h - .20))
                B.add('legno', t)
    if zoccolo:
        for (a, b) in lati.values():
            a, b = np.array(a, float), np.array(b, float)
            pass
    return A, B


def aggiungi_mobili(P, *pp):
    for q, d, a in pp:
        P += q.move(d, G.giro(a))
    return P
