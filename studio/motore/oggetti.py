"""Oggetti, animali e cose in mano. Gli oggetti hanno il fronte verso -y (la macchina) o la testa verso +x; la base è a z = 0."""
import numpy as np

from . import geo as G
from . import kit as K
from . import natura as N
from .gl import lin, norm

V = lambda *a: np.array(a, float)
P_ = K.Pezzi


# --- animali ------------------------------------------------------------------------------------------------------------
def Animale(L, specie, *a, **k):
    """un animale: quello scolpito se c'è, altrimenti quello semplice"""
    from . import animali
    return (animali.Animale if animali.esiste(specie) else AnimaleSemplice)(L, specie, *a, **k)


class AnimaleSemplice:
    """corpo con zampe a due segmenti, collo, testa e coda; cammina, bruca, dorme. Guarda verso +x"""

    SPECIE = {
        # lunghezza, altezza al garrese, spessore, colore, zampa, testa
        'pecora': dict(l=.72, h=.62, w=.20, c='#efe6d4', zampe='#6b5644', testa='#7a6452', muso=.15, orecchie=.10, lana=True, coda=.14, collo=.16),
        'montone': dict(l=.82, h=.72, w=.23, c='#e2d3b8', zampe='#6b5644', testa='#7a6250', muso=.17, orecchie=.10, lana=True, coda=.14, collo=.20, corna='riccio'),
        'maiale': dict(l=.92, h=.58, w=.25, c='#d9a08c', zampe='#b9806e', testa='#d9a08c', muso=.17, orecchie=.12, coda=.10, collo=.08, grugno=True),
        'cavallo': dict(l=1.45, h=1.42, w=.27, c='#6f4a32', zampe='#4a3022', testa='#6f4a32', muso=.34, orecchie=.10, coda=.55, collo=.62, criniera='#2a1a12'),
        'asino': dict(l=1.15, h=1.08, w=.22, c='#8f8478', zampe='#5f564e', testa='#8f8478', muso=.28, orecchie=.24, coda=.40, collo=.42, criniera='#3a322c'),
        'leone': dict(l=1.45, h=.92, w=.24, c='#cf9a54', zampe='#c08c4a', testa='#d6a35e', muso=.17, orecchie=.08, coda=.72, collo=.16, chioma='#8a5228'),
        'leonessa': dict(l=1.35, h=.85, w=.22, c='#d1a062', zampe='#c08c4a', testa='#d6a868', muso=.16, orecchie=.09, coda=.70, collo=.18),
        'cammello': dict(l=1.70, h=1.65, w=.30, c='#c49a64', zampe='#a87f50', testa='#c49a64', muso=.30, orecchie=.08, coda=.42, collo=.95, gobba=True),
        'bue': dict(l=1.45, h=1.18, w=.32, c='#9a6a42', zampe='#6b4a32', testa='#9a6a42', muso=.28, orecchie=.14, coda=.60, collo=.26, corna='lunga'),
    }

    def __init__(self, L, specie, at=(0, 0, 0), yaw=0.0, scala=1.0, seme=0, posa='sta'):
        self.L, self.s, self.at, self.yaw, self.k, self.seme, self.posa = L, self.SPECIE[specie], V(*at), yaw, scala, seme, posa
        s = self.s
        self.nome = specie
        self.testa_at = self.at + V(0, 0, .8 * scala)
        c, cz, ct = lin(s['c']), lin(s['zampe']), lin(s['testa'])
        l, h, w = s['l'], s['h'], s['w']
        self.gamba = h - w * 1.05
        # corpo
        u = np.linspace(0, 1, 13)
        prof = np.array([.35, .78, .95, 1.0, 1.0, .98, .96, .95, .97, 1.0, .98, .80, .40])
        x = (u - .5) * l * 1.06
        z = h - w * 1.05 + .03 * np.sin(u * np.pi) * (-1 if s.get('gobba') else 1)
        b = G.tubo(np.stack([x, 0 * x, z + w * .10 * np.cos(u * 6)], 1), prof * w, c, 18, 1.12)
        if s.get('gobba'):
            v = b.v
            v[:, 2] += .34 * np.exp(-((v[:, 0] - .02) / .26) ** 2) * np.clip((v[:, 2] - z.mean()) / w, 0, 1)
            b = G.Forma(v, b.t, None, b.c)
        if s.get('lana'):
            r = np.random.default_rng(seme)
            b = G.unisci(*[G.sfera(1, c * r.uniform(.92, 1.05), 6, 9).move((x0, y0, h - w * 1.02 + z0), None, (.115, .115, .105)) for x0, y0, z0 in self._lana(l, w, r)])
        self.forme = {'corpo': b}
        # zampe: due pezzi ciascuna
        r0 = w * (.34 if not s.get('lana') else .20)
        g = self.gamba
        co = G.tubo([[0, 0, .05], [0, 0, -g * .25], [0, 0, -g * .52]], [r0 * 1.25, r0 * .92, r0 * .62], cz * (1 if s.get('lana') else 1.0) if s.get('lana') else c, 9)
        st = G.unisci(G.tubo([[0, 0, .01], [0, 0, -g * .30], [0, 0, -g * .48]], [r0 * .62, r0 * .50, r0 * .55], cz, 8), G.scatola(r0 * 1.7, r0 * 1.35, r0 * .7, cz * .6, r0 * .2).move((r0 * .2, 0, -g * .50)))
        self.forme['coscia'], self.forme['stinco'] = co, st
        # collo, testa
        n = s['collo']
        self.collo = V(np.cos(.95), 0, np.sin(.95)) * n if specie not in ('maiale', 'leone', 'leonessa') else V(n, 0, n * .5)
        cl = G.tubo([[-.05, 0, -.06], self.collo * .5 + [0, 0, .02], self.collo], [w * .62, w * .46, w * .40], c, 12)
        self.forme['collo'] = cl
        m = s['muso']
        T = [G.sfera(1, ct, 10, 14).move((0, 0, 0), None, (m * .62, m * .50, m * .56)), G.tubo([[m * .1, 0, -m * .02], [m * .7, 0, -m * .22], [m * 1.15, 0, -m * .34]], [m * .44, m * .34, m * .27], ct, 11), G.sfera(1, lin('#2c1f1a') if not s.get('grugno') else ct * .8, 7, 10).move((m * 1.20, 0, -m * .30), None, (m * .10, m * .19, m * .13))]
        for sg in (-1, 1):
            T.append(G.sfera(m * .095, '#17100d', 8, 10).move((m * .42, sg * m * .37, m * .10)))
            T.append(G.sfera(m * .030, '#ffffff', 6, 8).move((m * .47, sg * m * .43, m * .15)))
            e = s['orecchie']
            T.append(G.sfera(1, ct * .85, 7, 10).move((-m * .22, sg * (m * .42 + e * .3), m * .36 + (e * .35 if specie in ('cavallo', 'asino') else 0)), G.giro(sg * (-55 if specie not in ('cavallo', 'asino') else -12), 'x'), (e * .22, e * .16, e * .55)))
        if s.get('corna') == 'riccio':
            a = np.linspace(0, 5.2, 22)
            for sg in (-1, 1):
                T.append(G.tubo(np.stack([-.02 - np.cos(a) * .10 * (1 - a * .07), sg * (.07 + a * .022), .05 + np.sin(a) * .10 * (1 - a * .07)], 1), np.linspace(.036, .010, 22), lin('#a8926c'), 8))
        if s.get('corna') == 'lunga':
            for sg in (-1, 1):
                T.append(G.tubo([[-.02, sg * .08, .12], [.0, sg * .26, .18], [.06, sg * .34, .34]], [.030, .022, .008], lin('#e2d6b8'), 8))
        if s.get('chioma'):
            r = np.random.default_rng(3)
            for i in range(90):
                a, q = r.uniform(0, 2 * np.pi), r.uniform(0, 1)
                d = V(-.14 - .20 * q, np.cos(a) * (.17 + .07 * q), np.sin(a) * (.19 + .07 * q) - .05)
                T.append(G.sfera(1, lin(s['chioma']) * r.uniform(.7, 1.25), 5, 7).move(d, G.verso(norm(d + V(-.3, 0, -.1))), (.045, .045, .13)))
        if s.get('criniera'):
            pass
        self.forme['testa'] = G.unisci(*T)
        if s.get('criniera'):
            q = [G.tubo([self.collo * a + V(-.10, 0, .10), self.collo * a + V(-.16, sg * .06, -.02)], [.030, .008], lin(s['criniera']), 6) for a in np.linspace(.1, 1.05, 12) for sg in (-1, 1)]
            self.forme['collo'] = G.unisci(cl, *q)
        d = s['coda']
        cc = lin(s.get('criniera', s['c'])) if d > .3 and specie in ('cavallo',) else c
        P = [G.tubo([[0, 0, 0], [-d * .25, 0, -d * .20], [-d * .32, 0, -d * .62], [-d * .30, 0, -d]], [.030 if d > .2 else .045, .026, .022, .030 if specie == 'cavallo' else .016], cc, 8)]
        if 'leon' in specie:
            P.append(G.sfera(1, lin('#7a4a26'), 6, 8).move((-d * .30, 0, -d), None, (.035, .035, .07)))
        self.forme['coda'] = G.unisci(*P)
        mat = 'lana' if s.get('lana') else 'cuoio'
        self.m = {}
        for k, f in self.forme.items():
            copie = 4 if k in ('coscia', 'stinco') else 1
            for i in range(copie):
                self.m[k, i] = (L.forma(f, mat if k == 'corpo' else 'cuoio', gruppo='mobile', cull=False, uni=dict(rough=.86, grain=.30, relief=.012 if not s.get('lana') else .03, scale=6.0)), f)
        self.visibile = True

    @staticmethod
    def _lana(l, w, r):
        P = []
        for i in range(150):
            u, a = r.uniform(-1, 1), r.uniform(0, 2 * np.pi)
            k = np.sqrt(max(0, 1 - (u * .98) ** 4))
            P.append((u * l * .48, np.cos(a) * w * .88 * k, np.sin(a) * w * .86 * k))
        return P

    def mostra(self, on):
        self.visibile = on
        for m, _ in self.m.values():
            m.visible = on

    def _put(self, k, i, R, p):
        m, f = self.m[k, i]
        m.update(((f.v @ R.T) + p).astype(np.float32), (f.n @ R.T).astype(np.float32))

    def muovi(self, t, at=None, yaw=None, passo=None, posa=None):
        """passo = metri percorsi (None = fermo)"""
        if at is not None:
            self.at = V(*at)
        if yaw is not None:
            self.yaw = yaw
        posa = posa or self.posa
        s, k = self.s, self.k
        W = G.giro(self.yaw) * k
        ph = self.seme * 1.7
        giu = 0.0
        g = self.gamba
        if posa == 'giace':
            giu = g * .86
        resp = 1 + .012 * np.sin(t * 1.7 + ph)
        corsa = posa == 'corre'
        fase = 0.0 if passo is None else passo / (s['h'] * (1.9 if corsa else 1.0)) * 2 * np.pi
        amp = 0.0 if passo is None else (.62 if corsa else .38)
        salto = 0.0 if passo is None else (.10 if corsa else .018) * s['h'] * np.sin(fase * (1 if corsa else 2))
        base = self.at + W @ V(0, 0, salto - giu)
        belt = G.giro((5 if corsa else 0) * np.sin(fase + .8), 'y')
        B = W @ belt
        self._put('corpo', 0, B * V(1, resp, resp), base)
        l, h, w = s['l'], s['h'], s['w']
        off = (0, np.pi, np.pi, 0) if not corsa else (0, .5, np.pi, np.pi + .5)
        for i, (sx, sy) in enumerate(((1, 1), (1, -1), (-1, 1), (-1, -1))):
            a = np.sin(fase + off[i]) * amp
            b = max(0.0, np.cos(fase + off[i])) * amp * 1.5
            if posa == 'giace':
                a, b = (1.25, 2.6) if sx > 0 else (.95, 2.5)
            o = V(sx * l * .36, sy * w * .52, g + .0)
            R1 = G.giro(-np.degrees(a), 'y')
            R2 = G.giro(-np.degrees(a) + np.degrees(b) * (1 if sx > 0 else 1), 'y')
            p0 = base + B @ o
            self._put('coscia', i, W @ R1, p0)
            self._put('stinco', i, W @ R2, p0 + W @ R1 @ V(0, 0, -g * .50))
        bruca = {'bruca': 1.0, 'giace': .15}.get(posa, 0.0)
        if posa == 'bruca':
            bruca *= .5 + .5 * np.tanh(4 * np.sin(t * .35 + ph))
        nod = .05 * np.sin(t * 1.1 + ph) + (.06 * np.sin(fase * 2) if passo is not None else 0)
        yawt = 14 * np.sin(t * .43 + ph) * (1 - bruca)
        Rn = G.giro(np.degrees(nod) + bruca * (95 if s['collo'] > .3 else 60), 'y') @ G.giro(yawt * .5)
        o = base + B @ V(l * .44, 0, h - w * .85)
        self._put('collo', 0, W @ Rn, o)
        Rt = G.giro(np.degrees(nod) * .5 + bruca * 55 + (8 if posa != 'ruggisce' else -24), 'y') @ G.giro(yawt)
        self._put('testa', 0, W @ Rt, o + W @ Rn @ (self.collo * 1.05))
        self.testa_at = o + W @ Rn @ (self.collo * 1.05)
        self._put('coda', 0, W @ G.giro(12 * np.sin(t * 1.9 + ph) + (0), 'x') @ G.giro(8 * np.sin(t * 1.3 + ph) + (25 if corsa else 0), 'y'), base + B @ V(-l * .50, 0, h - w * .55))


class Colomba:
    def __init__(self, L, ramo=False, scala=1.0, colore='#f6f2ea'):
        c = lin(colore)
        self.L, self.k = L, scala
        b = [G.tubo([[-.13, 0, 0], [-.05, 0, 0], [.05, 0, .01], [.11, 0, .035]], [.012, .042, .045, .022], c, 11), G.sfera(.030, c, 9, 12).move((.135, 0, .055)), G.tubo([[.158, 0, .054], [.182, 0, .048]], [.008, .002], lin('#c98a4a'), 6)]
        for sg in (-1, 1):
            b.append(G.sfera(.005, '#1a1210', 6, 7).move((.147, sg * .024, .064)))
        b.append(G.Forma([[-.10, -.012, 0], [-.10, .012, 0], [-.235, .055, -.005], [-.245, 0, 0], [-.235, -.055, -.005]], [[0, 1, 2], [0, 2, 3], [0, 3, 4]], np.tile([0, 0, 1.0], (5, 1)), c))
        self.b = G.unisci(*b)
        if ramo:
            r = [G.tubo([[.175, 0, .046], [.20, .05, .035], [.215, .10, .03]], .003, lin('#6a5a38'), 5)]
            for i in range(7):
                r.append(G.sfera(1, '#7a9a4a', 5, 7).move((.19 + .004 * i, .02 + i * .013, .036), G.giro(40 if i % 2 else -40), (.016, .006, .003)))
            self.b = G.unisci(self.b, *r)
        s = np.linspace(0, 1, 9)
        self.w0 = np.stack([np.concatenate([.055 - .02 * s, (-.050 - .10 * np.sin(s * np.pi * .8) * (1 - .4 * s))]), np.concatenate([s * .26, s * .26])], 1)
        self.wt = np.concatenate([[[i, i + 1, i + 10], [i, i + 10, i + 9]] for i in range(8)])
        self.mb = L.forma(self.b, 'liscio', gruppo='mobile', cull=False)
        v = np.zeros((18, 3))
        f = G.Forma(np.stack([self.w0[:, 0], self.w0[:, 1], 0 * self.w0[:, 0]], 1), self.wt, np.tile([0, 0, 1.0], (18, 1)), c)
        self.ma = [L.forma(f, 'liscio', gruppo='mobile', cull=False) for _ in range(2)]

    def mostra(self, on):
        for m in (self.mb, *self.ma):
            m.visible = on

    def muovi(self, t, at, yaw=0.0, batte=1.0, inclina=0.0):
        W = G.giro(yaw) @ G.giro(-inclina, 'y') * self.k
        a = .15 + .75 * np.sin(t * 15) * batte if batte else .25
        p = V(*at) + V(0, 0, -.035 * np.sin(t * 15 - .5) * batte) * self.k
        self.mb.update((self.b.v @ W.T + p).astype(np.float32), (self.b.n @ W.T).astype(np.float32))
        for sg, m in zip((-1, 1), self.ma):
            y = self.w0[:, 1]
            al = a * (.5 + .9 * y / .26)
            q = np.stack([self.w0[:, 0], sg * (.02 + y * np.cos(al)), .025 + y * np.sin(al)], 1)
            n = np.stack([0 * y, -sg * np.sin(al), np.cos(al)], 1)
            m.update((q @ W.T + p).astype(np.float32), (n @ W.T).astype(np.float32))


# --- barche -------------------------------------------------------------------------------------------------------------
def scafo(l=5.6, w=1.9, h=1.05, c='#8a5a38', assi=8, prua=.55, n=34):
    """barca da pesca di legno: fasciame a tavole sovrapposte, dentro e fuori, panche, bordo"""
    P = P_()
    m = assi * 2 + 1
    u = np.linspace(-1, 1, n)
    lar = (1 - np.abs(u) ** 2.6) ** .72
    chi = .10 * np.abs(u) ** 2.2
    for lato, off, cc in ((1, 0.0, 1.0), (-1, -.05, .78)):
        for sg in (-1, 1):
            V_ = []
            for j in range(m):
                s = j / (m - 1)
                a = s * np.pi / 2
                y = sg * np.maximum(lar * (w / 2) * np.sin(a) ** .82 + (off if lato < 0 else (.022 if j % 2 == 0 else 0)) * (lar > .02), 0)
                z = (1 - np.cos(a) ** .85) * h + chi * h * 1.6 + prua * np.abs(u) ** 4 * s + (.05 if lato < 0 else 0) * (1 - s)
                V_.append(np.stack([u * l / 2 * (1 + .06 * s * np.abs(u)), y, z], 1))
            f = G.telo(np.stack(V_), lin(c) * cc)
            q = f.v[f.t].mean(1)
            nn = np.cross(f.v[f.t[:, 1]] - f.v[f.t[:, 0]], f.v[f.t[:, 2]] - f.v[f.t[:, 0]])
            if (nn[:, 1] * sg * lato).sum() < 0:
                f.t = f.t[:, ::-1]
            f.n = G.normali(f.v, f.t)
            k = (np.floor(np.repeat(np.arange(m), n) / 2)).astype(int)
            f.c = f.c * (np.array([.86, 1.08, .94, 1.12, .90, 1.02, .97, 1.1, 1.0])[k % 9])[:, None]
            f.x = np.stack([f.v[:, 0], k * 1.3 + f.v[:, 2], 0 * f.v[:, 0]], 1)
            P.add('legno', f)
    z1 = h + chi * h * 1.6 + prua * np.abs(u) ** 4
    for sg in (-1, 1):
        e = np.stack([u * l / 2 * (1 + .06 * np.abs(u)), sg * lar * w / 2, z1 + .01], 1)
        P.add('legno', G.tubo(e, .050, lin(c) * .62, 7))
    P.add('legno', G.tubo([[l / 2 * .97, 0, .3], [l / 2 * 1.05, 0, h + prua + .25 + .1]], [.07, .045], lin(c) * .6, 8), G.tubo([[-l / 2 * .97, 0, .3], [-l / 2 * 1.05, 0, h + prua + .2]], [.07, .045], lin(c) * .6, 8))
    sez = lambda z: np.sqrt(1 - np.clip(1 - np.asarray(z) / h, 0, 1) ** 2.36) ** .82          # quanto è largo lo scafo a quell'altezza, rispetto al bordo
    x = np.linspace(-.40, .40, 19) * l                                                        # il fondo segue la forma dello scafo
    m_ = np.minimum(w * .33, (1 - (np.abs(x) / (l / 2)) ** 2.6) ** .72 * w / 2 * sez(.20 - .168 * h * (np.abs(x) / (l / 2)) ** 2.2) - .05)
    y = np.linspace(-1, 1, 9)
    f = G.telo(np.stack([np.stack([x, m_ * v, 0 * x + .22], 1) for v in y]), lin(c) * .82)
    if f.n[:, 2].mean() < 0:
        f.t, f.n = f.t[:, ::-1], -f.n
    f.c = f.c * (np.repeat(np.array([.90, 1.06, .96, 1.10, .92, 1.04, .95, 1.08, .93]), len(x)))[:, None]
    P.add('legno', f)
    for x in (-.28, .02, .30):
        a = np.interp(x * 2, u, lar)
        P.add('legno', G.scatola(.26, a * w * float(sez(h * .53)) - .07, .055, lin(c) * 1.12, .012).move((x * l, 0, h * .56)))
    return P


def vela(w=2.9, h=2.7, c='#e6d6b2', gonfia=.45, strisce=None, n=18):
    y, z = np.meshgrid(np.linspace(-1, 1, n), np.linspace(0, 1, n), indexing='ij')
    f = G.telo(np.stack([gonfia * (1 - y ** 2 * .75) * np.sin(np.pi * (.12 + .80 * z)), y * w / 2 * (1 - .06 * np.sin(z * np.pi)), z * h], -1), c)
    if strisce:
        k = (np.floor((y + 1) * 3.5) % 2 == 1).ravel()
        f.c[k] = lin(strisce)
    return f


class Barca:
    """barca da pesca o nave, che galleggia sulle onde; x avanti (prua)"""

    def __init__(self, L, nave=False, vele=True, scala=1.0, albero=True):
        self.L, self.nave = L, nave
        if nave:
            P = scafo(13.0, 4.0, 2.2, '#7a4f32', 10, 1.5)
            P.add('legno', *[G.scatola(12.0 * (.75 if abs(y) > 1.2 else .93), .40, .06, lin('#9a6c44') * (1 + .1 * np.sin(i * 5)), .01).move((0, y, 1.62)) for i, y in enumerate(np.linspace(-1.7, 1.7, 9))])
            P.add('legno', G.scatola(2.4, 2.3, 1.2, '#8a5f3c', .04).move((-4.1, 0, 1.66)), G.scatola(2.7, 2.6, .10, '#6b4a30', .03).move((-4.1, 0, 2.86)))
            for x in np.linspace(-5, 5, 11):
                for sg in (-1, 1):
                    P.add('legno', G.tubo([[x, sg * 1.95 * (1 - (abs(x) / 6.5) ** 2.6) ** .72, 2.1], [x, sg * 1.95 * (1 - (abs(x) / 6.5) ** 2.6) ** .72, 2.75]], .035, lin('#6b4a30'), 6))
            for k in range(6):
                P += K.sacco(.7, seme=k).move((1.6 + (k % 3) * .5, -.7 + (k // 3) * .6, 1.68))
            P += K.vaso(.8, 0).move((3.4, .5, 1.68))
            self.ponte, H, at = 1.68, 7.2, (.4, 0)
            self.albero = [G.tubo([[.4, 0, .3], [.4, 0, H + 1.7]], [.15, .08], lin('#8a6238'), 10), G.tubo([[.45, -2.9, H + .6], [.45, 2.9, H + .6]], .07, lin('#8a6238'), 8)]
            self.tela = vela(5.6, 4.0, '#eadbb8', .85, '#a8503c').move((.52, 0, H - 3.4))
            self.corde = [G.tubo([[.4, 0, H + 1.4], [x, y, 2.2]], .016, lin('#b09a70'), 5) for x, y in ((6.0, 0), (-5.6, 0), (-1.2, 1.9), (-1.2, -1.9), (1.8, 1.9), (1.8, -1.9))]
        else:
            P = scafo(w=2.25)                            # la barca del lago di Galilea era larga 2,3 metri
            self.ponte = .24
            H = 4.35                                     # la vela sta sopra le teste: chi è a bordo si vede sempre
            self.albero = [G.tubo([[.30, 0, .2], [.30, 0, H]], [.075, .045], lin('#8a6238'), 9), G.tubo([[.34, -1.55, H - .35], [.34, 1.55, H - .35]], .040, lin('#8a6238'), 7)]
            self.tela = vela(2.9, 1.95, '#e6d6b2', .42).move((.38, 0, H - 2.32))
            self.corde = [G.tubo([[.3, 0, H - .1], [x, y, 1.15]], .010, lin('#b09a70'), 5) for x, y in ((2.6, 0), (-2.5, 0), (-.5, 1.02), (-.5, -1.02))]
            for sg in (-1, 1):
                P.add('legno', G.tubo([[-.9, sg * .97, 1.12], [-1.35, sg * 2.2, .35]], [.030, .024], lin('#a87a4a'), 7), G.scatola(.20, .60, .035, '#a87a4a', .01).move((-1.45, sg * 2.48, .16), G.giro(sg * -18, 'x')))
            P.add('panno', *[G.sfera(1, lin('#8f7a58') * k, 7, 10).move((-1.75 + .15 * i, .12 * (-1) ** i, .34), None, (.30, .26, .12)) for i, k in enumerate((1, .85, 1.1))])
        if albero:
            P.add('legno', *self.albero)
            if vele:
                P.add('panno', self.tela)
        self.k = scala
        self.m = [(L.forma(f, mat, gruppo='mobile', cull=False), f) for mat, f in P.uniti().items()]
        C_ = P_()                                                 # le corde a parte: nei primi piani si tolgono, come su un set
        C_.add('panno', *(self.corde if albero else []))
        self.funi = [(L.forma(f, mat, gruppo='mobile', cull=False), f) for mat, f in C_.uniti().items()] if albero else []
        self.m += self.funi
        self.su = True
        self.R, self.p = np.eye(3), V(0, 0, 0)
        L.scafi = getattr(L, 'scafi', []) + [self]
        self.posto = len(L.scafi) - 1                             # il suo posto fra gli scafi che il mare non deve riempire

    def mostra(self, on):
        for m, _ in self.m:
            m.visible = on
        for m, _ in self.funi:
            m.visible = on and self.su
        self.asciutta(on)

    def attrezza(self, su):
        """mette o toglie le corde dell'albero (nei primi piani passerebbero davanti ai volti)"""
        self.su = su
        for m, _ in self.funi:
            m.visible = su and self.m[0][0].visible

    def asciutta(self, on=True):
        for m in getattr(self.L, 'specchi', []) if self.posto < 3 else []:
            i = self.posto
            m.uni['misure'][i] = (6.5, 2.0, 2.2, 0) if on and self.nave else (2.8, 1.12, 1.05, 0) if on else (0, 0, 0, 0)
            A = np.linalg.inv(self.R)
            m.uni['scafi'][i * 3:i * 3 + 3] = np.c_[A, -A @ self.p]

    def muovi(self, t, at=(0, 0), yaw=0.0, z=0.0, dondola=1.0):
        self.R, self.p = self.stato(t, at, yaw, z, dondola)
        self.asciutta(self.m[0][0].visible)
        for m, f in self.m:
            m.update((f.v @ self.R.T + self.p).astype(np.float32), (f.n @ self.R.T / self.k).astype(np.float32))

    def stato(self, t, at=(0, 0), yaw=0.0, z=0.0, dondola=1.0):
        """segue le onde: altezza media e inclinazione sotto lo scafo → (rotazione, posizione), senza muovere nulla"""
        L = self.L
        l = 6.0 if self.nave else 2.4
        ca, sa = np.cos(np.radians(yaw)), np.sin(np.radians(yaw))
        if L.onde is not None and dondola:
            q = [L.quota(at[0] + ca * a * l - sa * b * l * .3, at[1] + sa * a * l + ca * b * l * .3, t)[0] for a, b in ((0, 0), (.9, 0), (-.9, 0), (0, .9), (0, -.9))]
            zz = np.mean(q)
            be, ro = np.arctan2(q[1] - q[2], 1.8 * l) * dondola, np.arctan2(q[3] - q[4], .54 * l) * dondola * .8
        else:
            zz, be, ro = 0.0, 0.0, 0.0
        be += .012 * np.sin(t * .9)
        ro += .018 * np.sin(t * .7 + 1)
        return G.giro(yaw) @ G.giro(-np.degrees(be), 'y') @ G.giro(np.degrees(ro), 'x') * self.k, V(at[0], at[1], zz + z - (.75 if self.nave else .30) * self.k)

    def punto(self, x, y, z=None):
        """un punto della barca nel mondo"""
        return self.R @ V(x, y, self.ponte if z is None else z) + self.p


class Rigido:
    """gruppo di pezzi che si sposta tutto insieme (carro, bara, porta, pietra, cesta…)"""

    def __init__(self, L, P, at=(0, 0, 0), R=None, s=1.0, **k):
        self.L, self.s = L, s
        self.m = [(L.forma(f, mat, gruppo='mobile', cull=False, **k), f) for mat, f in P.uniti().items()]
        self.muovi(at, R)

    def muovi(self, at, R=None, s=None):
        s = self.s if s is None else s
        R = np.eye(3) if R is None else R
        self.at, self.R = V(*at), R
        for m, f in self.m:
            m.update((f.v * s @ R.T + self.at).astype(np.float32), (f.n @ R.T).astype(np.float32))

    def mostra(self, on):
        for m, _ in self.m:
            m.visible = on


# --- oggetti di scena ----------------------------------------------------------------------------------------------------
def trono(c='#b98a3e', panno='#7a2f45', re=True):
    P = P_()
    P.add('oro', G.scatola(.10, .74, 1.05, c, .02).move((-.42, .0, 0)), G.scatola(.10, .74, 1.05, c, .02).move((.42, .0, 0)))
    P.add('oro', G.scatola(.94, .74, .16, c, .02).move((0, 0, .28)), G.scatola(.94, .10, 1.75, c, .02).move((0, .36, 0)))
    P.add('panno', G.scatola(.74, .62, .10, panno, .04).move((0, -.02, .40)), G.scatola(.72, .05, 1.0, panno, .02).move((0, .29, .56)))
    a = np.linspace(0, np.pi, 13)
    P.add('oro', G.lastra(np.stack([np.cos(a) * .47, np.sin(a) * .32], 1), .10, lin(c)).move((0, .41, 1.75), G.giro(90, 'x')))
    P.add('oro', *[G.sfera(.075, c, 9, 12).move((x, y, z)) for x, y, z in ((-.42, -.36, 1.08), (.42, -.36, 1.08), (-.45, .36, 1.82), (.45, .36, 1.82), (0, .36, 2.14))])
    P.add('oro', *[G.scatola(.12, .12, .28, lin(c) * .8, .02).move((x, y, 0)) for x in (-.40, .40) for y in (-.30, .32)])
    P.add('marmo', G.scatola(1.5, 1.4, .10, '#d9c6a0', .02).move((0, .0, -.10)))
    return P


def carro(cavalli=True):
    """carro da guerra a due ruote, prua verso +x (i cavalli sono animali a parte)"""
    P = P_()
    c = '#a8432e'
    n = 14
    a = np.linspace(-.5 * np.pi, .5 * np.pi, n)
    q = np.stack([np.stack([np.cos(a) * .55, np.sin(a) * .55, 0 * a + .52], 1), np.stack([np.cos(a) * .62, np.sin(a) * .60, .52 + .72 * (.45 + .55 * np.cos(a) ** 2)], 1)])
    for k, cc in ((1.0, c), (.955, '#5f2a20')):
        f = G.telo(q * [k, k, 1], cc)
        if (f.n[:, 0].mean() > 0) != (k == 1.0):
            f.t, f.n = f.t[:, ::-1], -f.n
        P.add('cuoio', f)
    P.add('oro', G.tubo(q[1], .025, lin('#d9a23a'), 7))
    P.add('legno', G.scatola(.95, 1.10, .06, '#6b4a30').move((.05, 0, .48)), G.tubo([[-.1, -.80, .50], [-.1, .80, .50]], .035, lin('#5a3d28'), 7), G.tubo([[.4, 0, .50], [1.2, 0, .62], [2.5, 0, 1.05]], .035, lin('#5a3d28'), 7), G.tubo([[2.45, -.55, 1.12], [2.45, .55, 1.12]], .030, lin('#5a3d28'), 7))
    return P


def ruota(R=.50):
    P = P_().add('legno', G.anello(R, .035, lin('#5a3d28'), 30, 7).move((0, 0, 0), G.giro(90, 'x')), G.cilindro(.07, .12, '#6b4a30', 12).move((0, .06, 0), G.giro(90, 'x')))
    for k in range(6):
        a = k * np.pi / 3
        P.add('legno', G.tubo([[0, 0, 0], [np.cos(a) * R, 0, np.sin(a) * R]], .018, lin('#7a5638'), 6))
    return P


def bara(pieno=True):
    """la barella funebre con il corpo avvolto nel lenzuolo; vuota quando lui si leva a sedere"""
    P = P_().add('legno', *[G.tubo([[-1.72, sg * .30, .02], [1.72, sg * .30, .02]], .032, lin('#6b4a30'), 8) for sg in (-1, 1)], *[G.tubo([[x, -.30, .02], [x, .30, .02]], .025, lin('#6b4a30'), 6) for x in np.linspace(-.8, .8, 5)])
    if not pieno:
        f = G.scatola(1.70, .56, .035, '#efe6d2', .015).move((0, 0, .03))
        P.add('panno', f, G.sfera(1, '#e6dac0', 8, 14).move((-.55, .05, .07), None, (.26, .20, .06)), G.sfera(1, '#efe6d2', 8, 12).move((-.72, -.10, .06), None, (.14, .18, .05)))
        return P
    u = np.linspace(0, 1, 18)
    pr = .06 + .12 * np.interp(u, [0, .08, .14, .22, .34, .55, .8, .93, 1], [.3, 1.0, .75, 1.35, 1.35, 1.2, .8, 1.1, .3])
    f = G.tubo(np.stack([.88 - u * 1.76, 0 * u, .10 + pr * .75], 1), pr, '#efe6d2', 14, 1.0)
    f.v[:, 1] *= 1.35
    f = G.Forma(f.v, f.t, None, f.c)
    P.add('panno', f, *[G.anello(.17 * k, .014, lin('#d8c8a8'), 20, 6, Ry=.13 * k).move((x, 0, .20), G.giro(90, 'y')) for x, k in ((.55, 1.15), (.10, 1.15), (-.35, .95))])
    return P


def arca_alleanza():
    P = P_()
    c = '#d9a23a'
    P.add('oro', G.scatola(1.10, .66, .62, c, .025).move((0, 0, .18)), G.scatola(1.20, .76, .08, lin(c) * 1.1, .02).move((0, 0, .80)), G.scatola(1.18, .74, .06, lin(c) * .8, .02).move((0, 0, .16)))
    for sg in (-1, 1):
        P.add('legno', G.tubo([[-1.7, sg * .40, .62], [1.7, sg * .40, .62]], .035, lin('#a8763a'), 8))
        # cherubini che si guardano
        x = sg * .38
        P.add('oro', G.tornito([(0, 0), (.09, 0), (.06, .16), (.075, .27), (.03, .33)], c, 12).move((x, 0, .88)), G.sfera(.055, c, 9, 11).move((x, 0, 1.27)))
        for sy in (-1, 1):
            w = [[x + sg * .04, sy * .05, 1.13], [x + sg * .02, sy * .16, 1.42], [x - sg * .22, sy * .13, 1.50], [x - sg * .32, sy * .07, 1.36], [x - sg * .08, sy * .06, 1.18]]
            for s in (1, -1):
                f = G.Forma(w, [[0, 1, 2], [0, 2, 3], [0, 3, 4]] if s > 0 else [[0, 2, 1], [0, 3, 2], [0, 4, 3]], None, lin(c) * 1.05)
                P.add('oro', f)
    return P


def altare(legna=True, c='#c2ac8a', w=1.5, d=1.0, h=.82):
    P = P_()
    r = np.random.default_rng(5)
    for k in range(3):
        n = 4
        for i in range(n):
            for j in range(2):
                P.add('roccia', G.scatola(w / n * .98, d / 2 * .98, h / 3 * .98, lin(c) * r.uniform(.8, 1.08), .05, 1, .012, i * 7 + j * 3 + k).move((-w / 2 + (i + .5) * w / n + r.normal(0, .015), (j - .5) * d / 2, k * h / 3), G.giro(r.uniform(-3, 3))))
    if legna:
        P += catasta(w * .8).move((0, 0, h))
    return P


def catasta(w=1.2):
    P = P_()
    r = np.random.default_rng(2)
    for k in range(2):
        for i in range(6):
            y = -.32 + i * .13
            if k == 0:
                P.add('legno', G.tubo([[-w / 2, y, .05], [w / 2, y + r.normal(0, .03), .05]], .045, lin('#6f4e34') * r.uniform(.8, 1.15), 7))
            else:
                x = -w / 2 + (i + .5) * w / 6
                P.add('legno', G.tubo([[x, -.38, .14], [x + r.normal(0, .03), .38, .14]], .040, lin('#6f4e34') * r.uniform(.8, 1.15), 7))
    return P


def fascina(n=9, l=.9):
    r = np.random.default_rng(4)
    P = P_()
    for i in range(n):
        a, q = r.uniform(0, 6.28), r.uniform(0, .075)
        P.add('legno', G.tubo([[-l / 2 * r.uniform(.85, 1.05), np.cos(a) * q, np.sin(a) * q], [l / 2 * r.uniform(.85, 1.05), np.cos(a) * q * 1.1, np.sin(a) * q * 1.1]], r.uniform(.013, .024), lin('#7a5638') * r.uniform(.7, 1.15), 6))
    P.add('panno', *[G.anello(.095, .010, lin('#c9ae7c'), 14, 6).move((x, 0, 0), G.giro(90, 'y')) for x in (-l * .25, l * .25)])
    return P


def macina(R=1.05, s=.30):
    """la pietra rotonda del sepolcro, in piedi, faccia verso -y"""
    f = G.tornito([(0, 0), (R - .05, 0), (R, .05), (R, s - .05), (R - .05, s), (0, s)], '#cdb592', 44)
    f = G.Forma(f.v, f.t, None, f.c)
    r = np.random.default_rng(3)
    P = P_().add('roccia', f.move((0, s / 2, 0), G.giro(90, 'x')))
    return P


def neonato(giro=0.0):
    """un bimbo in fasce che dorme: testa nell'origine, corpo verso -x, viso verso l'alto; giro = gradi di cui il viso si volta verso +y"""
    P = P_()
    c, scuro, rosa = '#dba57e', '#5a3626', '#cf8468'
    te = G.sfera(1, c, 16, 22).move((0, 0, 0), None, (.066, .058, .060))
    gu = [G.sfera(1, c, 9, 12).move((-.026, sg * .024, .030), None, (.026, .024, .020)) for sg in (-1, 1)]
    P.add('liscio', te, *gu, G.sfera(1, lin(c) * 1.02, 8, 11).move((-.013, 0, .060), None, (.010, .009, .009)), G.sfera(1, c, 8, 11).move((-.052, 0, .028), None, (.018, .022, .018)))
    for sg in (-1, 1):                                                  # occhi chiusi, ciglia, sopracciglia
        a = np.linspace(-1, 1, 7)
        P.add('liscio', G.tubo(np.stack([.004 - .0055 * (1 - a ** 2), sg * .024 + a * .0105, .0575 - .0035 * np.abs(a)], 1), .0019, lin(scuro), 5))
        P.add('liscio', G.tubo(np.stack([.021 + .0025 * (1 - a ** 2), sg * .024 + a * .010, .0535 - .003 * np.abs(a)], 1), .0013, lin(scuro) * 1.5, 5))
        P.add('liscio', G.sfera(1, lin(rosa), 7, 10).move((-.024, sg * .031, .0475), None, (.011, .010, .0035)))
    a = np.linspace(-1, 1, 7)
    P.add('liscio', G.tubo(np.stack([-.0355 - .003 * (1 - a ** 2), a * .0105, .0525 - .003 * np.abs(a)], 1), .0030, lin('#b8604e'), 6))
    # cuffia: lascia scoperto il viso
    f = G.sfera(1, '#f4ecdc', 44, 60).move((.006, 0, -.005), None, (.074, .068, .068))
    t = f.v[f.t].mean(1)
    f.t = f.t[~(((t[:, 0] + .012) / .058) ** 2 + (t[:, 1] / .050) ** 2 < 1) | (t[:, 2] < 0)]
    P.add('panno', f)
    a = np.linspace(0, 2 * np.pi, 34)                                   # l'orlo della cuffia intorno al viso
    ox, oy = -.012 + .058 * np.cos(a), .050 * np.sin(a)
    oz = -.005 + .068 * np.sqrt(np.clip(1 - ((ox - .006) / .074) ** 2 - (oy / .068) ** 2, 0, 1))
    P.add('panno', G.tubo(np.stack([ox, oy, oz], 1), .0055, lin('#e4d6b8'), 7))
    # corpo fasciato
    u = np.linspace(0, 1, 13)
    q = G.tubo(np.stack([-.045 - u * .34, 0 * u, -.012 - .012 * u], 1), np.interp(u, [0, .10, .35, .75, 1], [.052, .080, .090, .066, .022]), '#f1e8d6', 16, .88)
    for k, x_ in enumerate((-.10, -.15, -.20, -.25, -.30, -.345)):       # le fasce seguono il corpo
        w = (-.045 - x_) / .34
        R_ = float(np.interp(w, [0, .10, .35, .75, 1], [.052, .080, .090, .066, .022])) + .0005
        a = np.linspace(0, 2 * np.pi, 26)
        P.add('panno', G.tubo(np.stack([x_ + .016 * (-1) ** k * np.cos(a), R_ * .92 * np.cos(a), -.012 - .012 * w + R_ * 1.0 * np.sin(a)], 1), .0050, lin('#ddcfae'), 6))
    P.add('panno', q)
    return P.move((0, 0, 0), G.giro(-giro, 'x')) if giro else P


def pescione():
    """il grande pesce di Giona: muso verso +x, lungo otto metri. Restituisce (corpo, mandibola, coda, pinne)"""
    c, pa = lin('#4a7f92'), lin('#cfe0d8')
    u = np.concatenate([[0, .002, .006, .013, .023, .036], np.linspace(.052, 1, 34)])
    r = np.interp(u, [0, .002, .006, .013, .023, .04, .08, .12, .26, .42, .60, .78, .92, 1], [.03, .30, .52, .74, .90, 1.04, 1.20, 1.30, 1.45, 1.38, 1.02, .56, .24, .14])
    x = 3.6 - u * 7.0
    f = G.tubo(np.stack([x, 0 * u, .10 * np.sin(u * 3)], 1), r, c, 48, .92)
    vic = (f.v[:, 0] > 1.2) & (np.abs(f.v[:, 2] + .18) < .105)          # i punti vicini al taglio della bocca si allineano: bordo netto
    f.v[vic, 2] = -.18
    def tinta(f, k=.0):
        z = f.v[:, 2] - k
        w = np.clip(.5 - z / 1.1, 0, 1)[:, None]
        w = w * w * (3 - 2 * w)
        n_ = G.rumore2(f.v[:, 0] * 1.3, f.v[:, 1] * 2 + f.v[:, 2], 4, 4, 1.4)[:, None]
        f.c = (c * (1 - w) + pa * w) * (1 + .16 * n_)
        return f
    # la bocca: si toglie il davanti in basso, che diventa la mandibola mobile
    t = f.v[f.t].mean(1)
    sotto = (t[:, 0] > 1.35) & (t[:, 2] < -.18)
    corpo = G.Forma(f.v, f.t[~sotto], f.n, f.c)
    corpo = tinta(corpo)
    P = P_().add('cuoio', corpo)
    g = G.Forma(f.v, f.t[~sotto][:, ::-1], -f.n, np.tile(lin('#7a2f38'), (len(f.v), 1))).move((-.05, 0, 0), None, (.985, .955, .955))
    P.add('panno', g)                                                   # dentro la bocca
    for sg in (-1, 1):
        P.add('liscio', G.sfera(.21, '#f0ead8', 16, 20).move((2.30, sg * 1.20, .40)), G.sfera(.145, '#17212a', 14, 18).move((2.36, sg * 1.29, .41)), G.sfera(.042, '#ffffff', 8, 10).move((2.42, sg * 1.415, .50)))
        P.add('cuoio', G.anello(.235, .055, c * .7, 26, 8).move((2.28, sg * 1.25, .40), G.giro(90, 'x') @ G.giro(sg * 12, 'y')), G.scatola(.44, .10, .07, c * .62, .03).move((2.30, sg * 1.30, .60), G.giro(-10, 'y')))
        for k in range(5):                                              # branchie
            a = np.linspace(-.9, .9, 9)
            P.add('cuoio', G.tubo(np.stack([.95 - k * .16 - .10 * np.cos(a * 1.5), sg * (1.36 - .22 * a ** 2 + .01), a * .55], 1), .025, c * .55, 5))
    xl = np.concatenate([np.linspace(1.36, 3.585, 26), np.linspace(3.585, 1.36, 26)])     # labbra: lungo il taglio della bocca
    rl = np.interp((3.6 - xl) / 7.0, u, r)
    lab = np.stack([xl, np.sqrt(np.clip(rl ** 2 - .19 ** 2, 0, 9)) * np.r_[np.ones(26), -np.ones(26)], 0 * xl - .17], 1)
    P.add('cuoio', G.tubo(lab, .055, c * .62, 7))
    M = P_().add('cuoio', G.tubo(lab, .050, lin('#a8c4c0'), 7).move((-1.35, 0, .10)))
    j = G.Forma(f.v, f.t[sotto], f.n, f.c)
    j = tinta(j)
    j2 = G.Forma(f.v, f.t[sotto][:, ::-1], -f.n, np.tile(lin('#8a3a42'), (len(f.v), 1))).move((0, 0, .06), None, (.985, .955, .955))
    M.add('cuoio', j.move((-1.35, 0, .18))).add('panno', j2.move((-1.35, 0, .18)))
    def pinna(p, sp=.035, cc=.8):
        p = np.asarray(p, float)
        n = len(p)
        v = np.concatenate([p + [0, sp, 0], p - [0, sp, 0]])
        t1 = np.array([[0, i, i + 1] for i in range(1, n - 1)])
        o = np.array([[i, (i + 1) % n, n + i] for i in range(n)] + [[(i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)])
        return G.Forma(v, np.concatenate([t1, t1[:, ::-1] + n, o]), None, np.tile(c * cc, (2 * n, 1)))
    P.add('cuoio', pinna([(.9, 0, 1.30), (.2, 0, 2.05), (-.35, 0, 2.15), (-.75, 0, 1.75), (-1.1, 0, .95)]))
    T = P_().add('cuoio', pinna([(.25, 0, 0), (-.5, 0, .75), (-1.25, 0, 1.55), (-1.0, 0, .55), (-.85, 0, 0), (-1.0, 0, -.55), (-1.25, 0, -1.45), (-.5, 0, -.70)], .05, .85))
    F_ = P_().add('cuoio', pinna([(.35, 0, 0), (-.10, 0, -.75), (-.65, 0, -1.25), (-.80, 0, -1.10), (-.35, 0, 0)], .035, .75))
    return P, M, T, F_


def mangiatoia():
    P = P_()
    for sg in (-1, 1):
        f = G.scatola(1.05, .045, .36, '#8a6240', .01).move((0, 0, 0), G.giro(sg * 30, 'x')).move((0, sg * -.20 * -1 if False else sg * .20, .32))
        P.add('legno', f)
        x = sg * .46
        P.add('legno', G.tubo([[x, -.26, 0], [x, .24, .72]], .032, lin('#6b4a30'), 7), G.tubo([[x, .26, 0], [x, -.24, .72]], .032, lin('#6b4a30'), 7), G.scatola(.04, .40, .30, '#7a5436', .01).move((sg * .52, 0, .34)))
    r = np.random.default_rng(1)
    P.add('paglia', G.sfera(1, '#d9b964', 8, 14).move((0, 0, .50), None, (.48, .24, .13)))
    f = N.ciuffo(2, 14, .20, '#dcbc68', .006)
    for i in range(16):
        P.add('paglia', G.Forma(f.v, f.t, f.n, f.c).move((r.uniform(-.44, .44), r.uniform(-.20, .20), .52), G.giro(r.uniform(0, 360)) @ G.giro(r.uniform(-60, 60), 'x')))
    # il bambino in fasce
    P += neonato(-38).move((.20, -.02, .735), G.giro(-9, 'y'), 1.16)                     # il viso un poco verso di noi
    return P


def ceppi():
    P = P_()
    for z, k in ((.0, .9), (.14, 1.05)):
        P.add('legno', G.scatola(1.9, .20, .135, lin('#7a5436') * k, .02).move((0, 0, z)))
    for x in (-.72, -.50, .50, .72):
        P.add('scuro', G.cilindro(.055, .21, '#1a120e', 14).move((x, .105, .135), G.giro(90, 'x')))
    P.add('ferro', G.scatola(.10, .24, .30, '#4a4440', .01), *[G.scatola(.06, .23, .29, '#4a4440', .01).move((x, 0, 0)) for x in (-.9, .9)])
    return P


def pesce(c='#9ab4bc', l=.24, seme=0):
    u = np.linspace(0, 1, 11)
    pr = np.interp(u, [0, .12, .35, .6, .85, 1], [.012, .035, .050, .042, .014, .010]) * l / .24
    f = G.tubo(np.stack([l / 2 - u * l * .86, 0 * u, 0 * u], 1), pr, c, 11, .55)
    f.c = f.c * (.65 + .8 * np.clip(-f.v[:, 1] * 0 + .5 + f.v[:, 2] / .06 * -.5, 0, 1))[:, None]
    P = P_().add('ferro', f)
    q = G.Forma([[-l * .36, 0, 0], [-l * .52, 0, .050], [-l * .47, 0, 0], [-l * .52, 0, -.050]], [[0, 1, 2], [0, 2, 3]], np.tile([0, -1.0, 0], (4, 1)), lin(c) * .8)
    P.add('ferro', q, G.Forma(q.v, q.t[:, ::-1], -q.n, q.c))
    P.add('liscio', *[G.sfera(.007, '#14100e', 6, 7).move((l * .38, sg * .016, .010)) for sg in (-1, 1)])
    return P


def covone(h=.95):
    P = P_()
    f = N.spiga(3, h)
    r = np.random.default_rng(2)
    q = []
    for i in range(34):
        a, k = r.uniform(0, 6.28), r.uniform(0, .13)
        q.append(G.Forma(f.v, f.t, f.n, f.c).move((np.cos(a) * k, np.sin(a) * k, 0), G.giro(np.degrees(a)) @ G.giro(9 + 40 * k, 'y')))
    P.add('foglie', *q)
    P.add('paglia', G.anello(.15, .022, lin('#b08a42'), 18, 7).move((0, 0, h * .48)))
    return P


def statua(h=5.2):
    """la statua d'oro di Nebucadnetsar: figura ieratica su un piedistallo"""
    P = P_()
    c = '#e0a93a'
    P.add('mattoni', G.scatola(2.4, 2.4, .9, '#a8764a', .05), G.scatola(1.9, 1.9, .4, '#b98656', .04).move((0, 0, .9)))
    k = (h - 1.3) / 1.75
    f = G.tornito([(0, 0), (.30, 0), (.27, .08), (.20, .45), (.22, .80), (.17, 1.00), (.25, 1.32), (.10, 1.46), (.08, 1.50)], c, 26)
    f.v[:, 1] *= .72
    P.add('oro', G.Forma(f.v, f.t, None, f.c).move((0, 0, 1.3), None, k))
    P.add('oro', G.sfera(1, c, 14, 18).move((0, 0, 1.3 + 1.60 * k), None, (.105 * k, .115 * k, .135 * k)), G.tornito([(.11, 0), (.135, .10), (.12, .24), (.02, .30), (0, .30)], lin(c) * 1.1, 20).move((0, 0, 1.3 + 1.66 * k), None, k), G.scatola(.10 * k, .09 * k, .26 * k, lin(c) * .85, .02).move((0, -.10 * k, 1.3 + 1.32 * k)))
    for sg in (-1, 1):
        P.add('oro', G.tubo([[sg * .25 * k, 0, 1.3 + 1.28 * k], [sg * .30 * k, -.04 * k, 1.3 + 1.0 * k], [sg * .10 * k, -.17 * k, 1.3 + .98 * k]], [.062 * k, .055 * k, .045 * k], c, 10))
        P.add('oro', G.sfera(1, lin(c) * .4, 7, 9).move((sg * .042 * k, -.108 * k, 1.3 + 1.625 * k), None, (.018 * k, .010 * k, .011 * k)))
    return P


def cisterna():
    P = P_()
    r = np.random.default_rng(1)
    for i in range(17):
        a = 2 * np.pi * i / 17
        P.add('roccia', G.roccia(1.0, lin('#bfa680') * r.uniform(.8, 1.1), i, 2, .2, (.24, .19, .15)).move((np.cos(a) * .85, np.sin(a) * .70, .06), G.giro(np.degrees(a) + 90)))
    P.add('scuro', G.cilindro(.74, .02, '#0d0b0b', 26).move((0, 0, .015), None, (1, .82, 1)))
    return P


def stele(h=1.35):
    """la pietra eretta di Betel"""
    f = G.scatola(.52, .34, h, '#cdb898', .09, 5, .010, 4)
    f.v[:, :2] *= (1 - .16 * f.v[:, 2:3] / h)
    return P_().add('roccia', K.ombra_base(G.Forma(f.v, f.t, None, f.c), .5, .4))


def cuore_acceso(dim=.32):
    n, m = 22, 30
    t, p = np.meshgrid(np.linspace(0, np.pi, n), np.linspace(0, 2 * np.pi, m, endpoint=False), indexing='ij')
    x = np.sin(t) * (15 * np.sin(p) - 4 * np.sin(3 * p)) * .055
    z = np.sin(t) * (13 * np.cos(p) - 5 * np.cos(2 * p) - 2 * np.cos(3 * p) - np.cos(4 * p)) * .055
    y = np.cos(t) * .42
    v = np.stack([x, y, z], -1).reshape(-1, 3)
    f = G.Forma(v, G._grid(n, m, True), c='#ff6a4a')
    if np.einsum('ij,ij->i', f.n, v).mean() < 0:
        f.t, f.n = f.t[:, ::-1], -f.n
    return P_().add('luce', f.move(s=dim))


def pannelli_muro(n=3, w=1.15, h=1.35):
    """un tratto di muro in costruzione: corsi di pietra di altezza crescente"""
    P = P_()
    r = np.random.default_rng(n)
    for i in range(n):
        hh = h * (.62 + .22 * (i % 3))
        for k in range(int(hh / .30)):
            for j in range(3):
                P.add('conci', G.scatola(w / 3 * .97, .50, .29, lin('#cbb088') * r.uniform(.85, 1.08), .03, 1, .008, i * 9 + k * 3 + j).move((-n * w / 2 + i * w + (j + .5 + .3 * (k % 2)) * w / 3, 0, k * .295)))
    return P


def rocce_crollo(n=26, area=(2.6, 1.4), dim=(.12, .42), c='#c9ae84', seme=0):
    r = np.random.default_rng(seme)
    P = P_()
    for i in range(n):
        s = r.uniform(*dim)
        x, y = r.normal(0, area[0] * .45), r.normal(0, area[1] * .4)
        z = max(0, .55 - .30 * (abs(x) / area[0] + abs(y) / area[1])) * r.uniform(0, .8)
        P.add('conci', G.scatola(s * 1.5, s * 1.1, s, lin(c) * r.uniform(.78, 1.08), .04, 1, .015, i).move((x, y, z), G.giro(r.uniform(0, 180)) @ G.giro(r.uniform(-28, 28), 'x')))
    return P


# --- cose in mano: l'impugnatura è nell'origine, l'asse lungo è z --------------------------------------------------------
def in_mano(nome):
    """(pezzi, modo) - modo: 'asta' (verticale nel pugno), 'palmo' (appoggiato sulle mani), 'pugno' (piccolo), 'braccia' (portato con due braccia), 'spalla'"""
    P = P_()
    if nome in ('bastone', 'verga'):
        c = lin('#7a5638')
        z = np.linspace(-1.12, .62, 12)
        P.add('legno', G.tubo(np.stack([.010 * np.sin(z * 5), .008 * np.cos(z * 4), z], 1), np.linspace(.016, .021, 12) * (1 + .10 * np.sin(z * 17)), c, 9))
        if nome == 'bastone':
            a = np.linspace(0, 3.7, 12)
            P.add('legno', G.tubo(np.stack([.075 - .075 * np.cos(a), 0 * a, .62 + .085 * np.sin(a)], 1), np.linspace(.021, .014, 12), c, 8))
        return P, 'asta'
    if nome == 'lancia':
        P.add('legno', G.tubo([[0, 0, -1.10], [0, 0, 1.05]], .015, lin('#7a5638'), 8))
        P.add('ferro', G.tornito([(0, 0), (.020, 0), (.036, .07), (.022, .16), (0, .27)], '#a8a49c', 10).move((0, 0, 1.03), None, (1, .35, 1)))
        return P, 'asta'
    if nome == 'arco':                                        # l'arco di Gionata: legno curvo e corda tesa, l'impugnatura davanti
        z = np.linspace(-.62, .62, 17)
        curva = .17 * (1 - (z / .62) ** 2) - .17
        P.add('legno', G.tubo(np.stack([curva, 0 * z, z], 1), .019 - .010 * (z / .62) ** 2, lin('#6a4a2c'), 8))
        P.add('cuoio', G.cilindro(.024, .12, '#4a2f20', 9).move((0, 0, -.06)))
        P.add('paglia', G.tubo([[-.17, 0, -.62], [-.17, 0, .62]], .0035, lin('#e8dcc0'), 5))
        return P, 'asta'
    if nome == 'mattone':                                     # un mattone di terra, tenuto a due mani
        P.add('conci', G.scatola(.30, .15, .12, '#c9a46c', .02).move((0, 0, -.02)))
        return P, 'palmo'
    if nome == 'fiaccola':
        P.add('legno', G.tubo([[0, 0, -.28], [0, 0, .34]], [.018, .028], lin('#5a3d28'), 8))
        P.add('panno', G.sfera(1, '#3a2418', 8, 11).move((0, 0, .38), None, (.045, .045, .070)))
        return P, 'fiaccola'
    if nome == 'spada':
        P.add('ferro', G.scatola(.048, .010, .62, '#c4c2bc', .003).move((0, 0, .09)), G.Forma([[-.024, 0, .71], [.024, 0, .71], [0, 0, .80]], [[0, 1, 2]], np.tile([0, -1.0, 0], (3, 1)), '#c4c2bc'), G.Forma([[-.024, 0, .71], [.024, 0, .71], [0, 0, .80]], [[0, 2, 1]], np.tile([0, 1.0, 0], (3, 1)), '#c4c2bc'))
        P.add('oro', G.scatola(.17, .035, .030, '#b98a3e', .008).move((0, 0, .06)), G.sfera(.026, '#b98a3e', 8, 10).move((0, 0, -.085)))
        P.add('cuoio', G.cilindro(.016, .13, '#4a2f20', 9).move((0, 0, -.07)))
        return P, 'lama'
    if nome == 'scettro':
        P.add('oro', G.tubo([[0, 0, -.30], [0, 0, .42]], .014, lin('#d9a23a'), 9), G.sfera(.042, '#e0b04a', 10, 13).move((0, 0, .45)), G.sfera(.020, '#c0392e', 8, 10).move((0, 0, .505)), G.anello(.024, .007, lin('#e0b04a'), 14, 6).move((0, 0, .38)))
        return P, 'scettro'
    if nome == 'tromba':
        a = np.linspace(0, 1.25, 12)
        c = lin('#c9b08a')
        P.add('liscio', G.tubo(np.stack([.55 * np.sin(a) * .9, 0 * a, .36 * (1 - np.cos(a))], 1), np.linspace(.012, .052, 12), c, 11))
        return P, 'tromba'
    if nome == 'fionda':
        P.add('cuoio', G.tubo([[0, 0, 0], [.02, 0, -.16], [.05, 0, -.30]], .005, lin('#6b4a30'), 5), G.tubo([[0, 0, 0], [-.02, 0, -.16], [.03, 0, -.30]], .005, lin('#6b4a30'), 5), G.sfera(1, '#6b4a30', 7, 9).move((.04, 0, -.32), None, (.045, .025, .018)))
        return P, 'fionda'
    if nome in ('sasso',):
        P.add('roccia', G.roccia(.055, '#a89a88', 2, 2))
        return P, 'pugno'
    if nome == 'monete':
        P.add('cuoio', G.sfera(1, '#7a5236', 9, 12).move((0, 0, .045), None, (.055, .050, .058)), G.tornito([(.018, 0), (.040, .035), (.030, .035)], '#7a5236', 12).move((0, 0, .092)))
        P.add('oro', *[G.cilindro(.014, .004, '#e8c050', 11).move((.045 * np.cos(k), .045 * np.sin(k), .012 + .003 * k)) for k in range(4)])
        return P, 'palmo'
    if nome in ('pane', 'focaccia'):
        P += K.pane(.085 if nome == 'pane' else .10)
        if nome == 'focaccia':
            P = P.move(s=(1.1, 1.1, .45))
        return P, 'palmo'
    if nome == 'pani':
        P += K.cesta(.17, .11)
        for i in range(5):
            P += K.pane(.062, seme=i).move((np.cos(i * 1.257) * .075, np.sin(i * 1.257) * .075, .075))
        P += pesce(l=.20).move((.02, .02, .145)) 
        P += pesce(l=.20).move((-.02, -.05, .150), G.giro(24))
        return P, 'braccia'
    if nome in ('cesta',):
        P += K.cesta(.22, .20)
        for i in range(8):
            P += K.pane(.060, seme=i).move((np.cos(i * 2.4) * .10, np.sin(i * 2.4) * .10, .13 + .02 * (i % 3)))
        return P, 'braccia'
    if nome == 'rotolo':
        P.add('panno', G.scatola(.24, .005, .30, '#ecdcb8').move((0, 0, -.15)), *[G.tubo([[-.15, 0, z], [.15, 0, z]], .022, lin('#e2cfa4'), 10) for z in (-.15, .15)])
        P.add('legno', *[G.tubo([[sg * .15, 0, z], [sg * .19, 0, z]], .011, lin('#7a4a30'), 8) for z in (-.15, .15) for sg in (-1, 1)])
        P.add('scuro', *[G.scatola(.19 - .03 * (k % 3), .002, .006, '#5a4636').move((-.01 * (k % 3), -.004, -.10 + k * .025)) for k in range(9)])
        return P, 'leggere'
    if nome in ('secchia', 'brocca'):
        if nome == 'brocca':
            P += K.vaso(.40, 0, '#b8693e').move((0, 0, -.38))
        else:
            P += K.vaso(.42, 0, '#b8693e').move((0, 0, -.40))
        return P, 'giu'
    if nome == 'coppa':
        P.add('oro', G.tornito([(0, 0), (.036, 0), (.012, .015), (.010, .06), (.040, .085), (.046, .14), (.040, .14), (.030, .09), (0, .085)], '#d9a23a', 18).move((0, 0, -.045)))
        return P, 'coppa'
    if nome == 'olio':
        P.add('liscio', G.tubo([[0, 0, -.02], [.03, 0, .10], [.10, 0, .20]], [.045, .034, .014], lin('#c9b08a'), 11))
        return P, 'olio'
    if nome == 'croce':                                      # portata sulla spalla: il braccio corto in alto, il piede che striscia dietro
        c = lin('#5a3f2c')
        a, b = np.array([.34, 0, .24]), np.array([-1.62, 0, -1.36])
        d = (b - a) / np.linalg.norm(b - a)
        m = a + (b - a) * .36
        P.add('legno', G.tubo([a, b], [.062, .066], c, 8), G.tubo([m + [0, -.55, 0], m + [0, .55, 0]], [.055, .055], c * .92, 8))
        return P, 'spalla'
    if nome == 'ramo':                                       # una fronda di palma da agitare: il gambo e le foglie sottili
        r = np.random.default_rng(5)
        P.add('legno', G.tubo([[0, 0, -.18], [.02, 0, .30], [.09, 0, .78]], [.016, .012, .004], lin('#8a7a3c'), 7))
        for i in range(22):
            u = .06 + .72 * i / 22
            sg = 1 if i % 2 else -1
            p = np.array([.02 + .07 * max(0, u - .3), 0, u])
            q = p + np.array([sg * (.20 - .10 * u), r.uniform(-.05, .05), .20 - .06 * u])
            P.add('liscio', G.tubo([p, (p + q) / 2 + [0, 0, .02], q], [.009, .020, .002], lin('#6f9a3a') * r.uniform(.85, 1.12), 5, .25))
        return P, 'asta'
    if nome == 'sacco':
        P += K.sacco(.50).move((0, 0, -.50))
        return P, 'spalla'
    if nome == 'agnello':
        P += agnello()
        return P, 'collo'
    if nome == 'legna':
        P += fascina(9, .85)
        return P, 'legna'
    if nome == 'veste':
        P += tunica_piegata()
        return P, 'braccia'
    if nome == 'mantello':                                  # il mantello di un principe: blu, col bordo d'oro
        P += tunica_piegata(('#2f4a86', '#33508e', '#2f4a86', '#c9a24a', '#2b447c'))
        return P, 'braccia'
    if nome == 'rete':
        P += rete()
        return P, 'rete'
    if nome == 'lettuccio':
        P.add('paglia', G.tubo([[-.45, 0, 0], [.45, 0, 0]], .115, lin('#c4a56e'), 16))
        P.add('panno', *[G.anello(.118, .010, lin('#7a5a38'), 18, 6).move((x, 0, 0), G.giro(90, 'y')) for x in (-.25, .25)])
        return P, 'sulla spalla'
    if nome == 'bimbo':
        P += neonato(34).move((.17, 0, .085), G.giro(-16, 'y'), 1.12)                    # in braccio: il viso verso l'alto e un poco in fuori
        return P, 'cullare'
    if nome == 'olivo':
        P.add('legno', G.tubo([[0, 0, -.1], [.02, 0, .15], [.0, 0, .32]], .006, lin('#6a5a38'), 5))
        return P, 'pugno'
    return P, 'pugno'


def agnello():
    """un agnellino adagiato sulle spalle: il corpo corre da una spalla all'altra, le zampe scendono sul petto"""
    P = P_()
    lana, muso, zoccolo = lin('#f1ead9'), lin('#8c6449'), lin('#4a3628')
    P.add('panno', G.sfera(1.0, lana, 16, 22, (.085, .20, .085)))
    r = np.random.default_rng(3)
    for _ in range(46):                                                            # i ciuffi di lana
        a, b = r.uniform(0, 2 * np.pi), r.uniform(-.92, .92)
        q = np.sqrt(1 - b * b)
        P.add('panno', G.sfera(r.uniform(.028, .042), lana, 8, 10).move((.08 * q * np.cos(a), .19 * b, .08 * q * np.sin(a))))
    P.add('panno', G.tubo([[.0, .17, .02], [.03, .24, .06]], [.045, .040], lana, 10))
    P.add('liscio', G.sfera(1.0, lin('#e8dcc4'), 14, 18, (.052, .070, .055)).move((.035, .275, .085)))
    P.add('liscio', G.sfera(1.0, muso, 10, 14, (.030, .030, .028)).move((.055, .330, .072)))
    for x in (-1, 1):
        P.add('liscio', G.tubo([[.035 + x * .040, .262, .105], [.035 + x * .085, .250, .080]], [.017, .006], muso, 8))     # orecchie
        P.add('scuro', G.sfera(.0085, lin('#241a12'), 6, 8).move((.062 + x * .014, .310, .102)))                              # occhi
    for y in (-.19, -.12, .12, .19):                                               # zampe lanose, corte, ai lati sopra le spalle
        P.add('panno', G.tubo([[.03, y, -.02], [.14, y * 1.08, -.04], [.165, y * 1.12, -.13]], [.036, .029, .022], lana, 10))
        P.add('scuro', G.sfera(.021, zoccolo, 6, 8).move((.168, y * 1.12, -.148)))
    P.add('panno', G.sfera(.045, lana, 10, 12).move((-.01, -.21, .02)))
    return P


def tunica_piegata(colori=('#c4473a', '#e0a33a', '#3d78a8', '#6b9a4a', '#ead9b4')):
    P = P_()
    col = [lin(c) for c in colori]
    n, m = 16, 26
    v, u = np.meshgrid(np.linspace(0, 1, n), np.linspace(-1, 1, m), indexing='ij')
    f = G.telo(np.stack([u * .30, -.10 - .10 * np.sin(v * np.pi * .5) + .015 * np.sin(u * 17), .08 - .48 * v + .03 * np.sin(u * 11)], -1))
    f.c = np.stack(col)[(np.floor((u + 1) * 5).astype(int) % 5).ravel()]
    g = G.telo(np.stack([u * .30, -.10 + .24 * v + .015 * np.sin(u * 13), .08 + .035 * np.sin(v * 3) + .012 * np.sin(u * 15)], -1))
    g.c = f.c
    if g.n[len(g.n) // 2, 2] < 0:
        g.t, g.n = g.t[:, ::-1], -g.n
    return P.add('panno', f, g)


def rete(w=1.0, h=.9):
    P = P_()
    c = lin('#b09a70')
    r = np.random.default_rng(1)
    for k in range(11):
        u = np.linspace(-1, 1, 14)
        a = (k - 5) / 5
        P.add('panno', G.tubo(np.stack([a * w / 2 * (1 - .35 * (u + 1) / 2 * 0) , -.12 + .10 * np.cos(u * 2 + k), -.02 - (u + 1) / 2 * h * (.75 + .1 * np.sin(k))], 1), .0045, c, 4), G.tubo(np.stack([u * w / 2, -.12 + .10 * np.cos(a * 2 + u * 3) - .02, -.04 - (a + 1) / 2 * h * .8 + .03 * np.sin(u * 5)], 1), .0045, c, 4))
    return P
