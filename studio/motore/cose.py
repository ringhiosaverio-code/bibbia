"""
Le cose nominate nei copioni, messe in scena: ognuna sa dove sta, come si muove e che cosa succede al suo momento
(la pietra che rotola, le mura che crollano, il fuoco dal cielo, la barca nella tempesta).
"""
import numpy as np

from lp.act import ease, noise

from . import geo as G
from . import kit as K
from . import luoghi as Q
from . import natura as N
from . import oggetti as O
from .gl import lin, norm

V = lambda *a: np.array(a, float)


class Cosa:
    """base: maglie proprie, muovi(t), particelle(t)"""
    corpo = None

    def __init__(self, S, q):
        self.S, self.q, self.L = S, q, S.L
        self.n0 = len(S.L.maglie)
        self.at = S.posto(q)
        self.mostrato = True
        self.fai()
        self.maglie = S.L.maglie[self.n0:]
        del S.L.maglie[self.n0:]

    def fai(self):
        pass

    def muovi(self, t, dt):
        pass

    def part(self, t):
        return None

    def centro(self, t):
        """dov'è al tempo t, per la macchina da presa"""
        p = getattr(self, 'p', None)
        return V(*(p if p is not None and len(p) == 3 and self.q.chi != 'altare' else self.at))

    def visto(self, t):
        """compare a t e scompare ad h"""
        q = self.q
        return (q.t is None or q.t_proprio or t >= q.t - .02) and (q.h is None or t < q.h)

    def mostra(self, on):
        if on != self.mostrato:
            self.mostrato = on
            for m in self.maglie:
                m.visible = on
            if any(m.group == 'fermo' for m in self.maglie):
                self.L.gl.sm_still = False

    def butta(self):
        for m in self.maglie:
            self.L.gl.drop(m)

    def rampa(self, t, su=.9, giu=.9):
        """da 0 a 1 quando compare, da 1 a 0 quando scompare"""
        q = self.q
        a = 1.0 if q.t is None else ease((t - q.t) / su)
        b = 1.0 if q.h is None else 1 - ease((t - q.h + giu * .3) / giu)
        return float(np.clip(a * b, 0, 1))


class Fissa(Cosa):
    """oggetto fermo: fa(q) restituisce i pezzi"""
    fa = None
    z = 0.0

    def fai(self):
        x, y, z = self.at
        P = type(self).fa(self)
        self.L.metti(P.move((x, y, z + self.z), G.giro(self.gira()), self.q.s), gruppo='mobile')

    def gira(self):
        return 180 if self.q.f else 0


def fissa(fn, giro=None, z=0.0):
    return type('Fissa_', (Fissa,), dict(fa=staticmethod(lambda s: fn(s)), z=z, **({'gira': lambda s: giro} if giro is not None else {})))


class Luce(Cosa):
    """la presenza di Dio: un fascio caldo dall'alto e un pulviscolo d'oro"""

    def fai(self):
        chiaro = self.L.ora in ('giorno', 'meriggio', 'alba', 'coperto', 'tramonto')       # di giorno basta un accenno
        self.forte = self.q.s >= 1.5                        # una luce che si impone anche a mezzogiorno (la via di Damasco)
        self.forza, self.fascio, self.bagliore = (1.5, .8, .16) if self.forte else (.55 if chiaro else 1.0, 0, 0)
        self.lamp = dict(at=self.at + V(.1, -.55, 2.6), c='#ffe2ac', f=(7.0 if self.forte else 3.2 if chiaro else 9.0) * self.q.s ** .5, r=8.0, trema=.03, fase=0.0, k=lambda t: self.rampa(t))
        self.L.lampade.append(self.lamp)
        self.z = np.random.default_rng(3).uniform(0, 1, (56, 5))
        self.alto = 2.6 if self.L.interno else 4.2

    def part(self, t):
        k = self.rampa(t)
        if k < .01:
            return None
        s, a = self.q.s, self.at
        q = self.z
        u = (q[:, 2] - t * .035 * (.6 + q[:, 3])) % 1
        p = np.stack([a[0] + (q[:, 0] - .5) * 1.9 * s + .05 * np.sin(t + q[:, 4] * 9), a[1] + (q[:, 1] - .5) * 1.4 * s, a[2] + u * 3.2], 1)
        w = np.sin(np.pi * u) * (.5 + .5 * np.sin(t * 2 + q[:, 4] * 20)) * k
        c = np.concatenate([[[*(a + V(0, .5, self.alto * .62)), 4], [*(a + V(.1, .55, self.alto * .62)), 4], [*(a + V(0, .45, self.alto * .80)), 0], [*(a + V(0, .30, 1.2)), 0]], np.c_[p, np.full(56, 3.0)]])
        z = np.concatenate([[[1.7 * s, self.alto * 1.5, .06, .3], [.8 * s, self.alto * 1.5, -.05, .7], [2.6 * s, 2.0 * s, 0, 0], [3.4 * s, 3.8 * s, 0, 0]], np.c_[np.full((56, 2), .028), np.zeros((56, 2))]])
        g = np.concatenate([np.array([[1.0, .84, .52, 1.0], [1.0, .88, .62, 1.0], [1.0, .86, .56, .8], [1.0, .80, .46, .6]]) * [[.42], [.38], [.50], [.13]] * k, np.c_[np.outer(w, [3.0, 2.3, 1.2]), np.ones(56)]])
        g[:4, 3] = (0, 0, .2 * k, 0)
        g[:4, :3] *= self.forza
        if self.forte:                                      # il fascio si vede, e un bagliore avvolge chi è lì sotto
            g[:2, 3] = self.fascio * k
            c = np.concatenate([c, [[*(a + V(0, .2, 1.0)), 0]]])
            z = np.concatenate([z, [[3.0 * s, 3.0 * s, 0, 0]]])
            g = np.concatenate([g, [[self.bagliore, self.bagliore * .9, self.bagliore * .7, k]]])
        return c, z, g

    def butta(self):
        super().butta()
        if self.lamp in self.L.lampade:
            self.L.lampade.remove(self.lamp)


class Roveto(Cosa):
    """il pruno che arde fa già parte del luogo: qui serve alla macchina da presa, che lo inquadra quando la voce viene di là"""

    def fai(self):
        self.p = V(*self.L.posti.get('fulcro', (2.6, 1.6, 0))[:2], 0)

    def centro(self, t):
        return self.p


class Stella(Luce):
    """una stella sola, o un cielo pieno (n40)"""

    def fai(self):
        r = np.random.default_rng(8)
        n = max(1, self.q.n)
        basso = self.q.y is not None and n == 1          # con y: la stella che guida, bassa sull'orizzonte, da vedere insieme a chi la segue
        self.p = np.stack([r.uniform(-60, 60, n), np.full(n, 95.0) + r.uniform(-10, 10, n), r.uniform(14, 62, n)], 1) if n > 1 else np.array([[self.at[0] * 5, 95.0, 22.0 if basso else 42.0]])
        self.d = r.uniform(3.0, 7.5, n) if n > 1 else np.array([17.0 if basso else 15.0])
        self.f = r.uniform(0, 1, n)
        self.lamp = None

    def part(self, t):
        q = self.q
        t0 = self.S.t0 if q.t is None else q.t
        n = len(self.p)
        k = np.clip((t - t0 - (self.f * 5 if n > 1 else 0)) / .8, 0, 1)
        k = k * k * (3 - 2 * k) * (.85 + .15 * np.sin(t * 2.6 + self.f * 30))
        return np.c_[self.p, np.full(n, 5.0)], np.c_[self.d * k, self.d * k, np.zeros((n, 2))], np.c_[np.outer(k, [1.5, 1.6, 1.9]), np.ones(n)]

    def butta(self):
        Cosa.butta(self)


LUNGHE = {'cavallo': (2.7, 1.05), 'cammello': (3.1, 1.15), 'bue': (2.5, 1.05), 'asino': (2.0, .85), 'leone': (2.5, .95), 'leonessa': (2.4, .95)}
PASSO = {'cavallo': 1.1, 'cammello': 1.1, 'bue': .95, 'asino': 1.0}


class Bestia(Cosa):
    specie = 'pecora'
    nave, k, a_riva = False, 0.0, True      # quando la cavalcano, la macchina da presa non la tratta come una barca

    def fai(self):
        q = self.q
        n = max(1, q.n)
        self.b = []
        r = np.random.default_rng(int(abs(self.at[0]) * 100) + q.i)
        for k in range(n):
            sp = self.specie
            a = O.Animale(self.L, sp, scala=q.s * r.uniform(.92, 1.06), seme=q.i * 5 + k)
            lungo, largo = LUNGHE.get(sp, (1.25, .75))          # in fila per due, mai una dentro l'altra
            self.b.append((a, V(-(k // 2) * lungo - (k % 2) * lungo * .42 + r.normal(0, .08), (k % 2) * largo + r.normal(0, .06), 0) if k else V(0, 0, 0)))

    def muovi(self, t, dt):
        S, q = self.S, self.q
        for a, o in self.b:
            p, yaw, s, v = S.cammino(q, t, PASSO.get(self.specie, 1.0) if q.posa == 'walk' else 0.0)
            p = p + (V(o[0], o[1], 0) if abs(yaw) < 90 else V(-o[0], o[1], 0))
            z = S.piano(p[0], p[1])
            moving = v > .05
            a.muovi(t, (p[0], p[1], z), yaw, s if moving else None, None if moving else self.posa())

    def posa(self):
        if self.q.posa in ('lie', 'sleep'):
            return 'giace'
        return 'bruca' if self.q.i % 2 == 0 else 'sta'

    def bordo(self, t, x=0.0, y=0.0):
        """dove poggiano i piedi di chi monta l'animale (posa «cavalca») e verso dove guarda"""
        if not hasattr(self, 'sella'):
            a = self.b[0][0]
            a.muovi(0.0, (0, 0, 0), 0.0, None, None)
            self.sella = float(a.sella[0][2])
        S, q = self.S, self.q
        p, yaw, s, v = S.cammino(q, t, PASSO.get(self.specie, 1.0) if q.posa == 'walk' else 0.0)
        molle = .022 * np.sin(s * 11.0) if v > .05 else 0.0
        return V(p[0], p[1], S.piano(p[0], p[1]) + self.sella - .52 + molle), yaw

    def testa(self):
        return self.b[0][0].testa_at

    def centro(self, t):
        q = self.q
        p, yaw, _, _ = self.S.cammino(q, t, PASSO.get(self.specie, 1.0) if q.posa == 'walk' else 0.0)
        o = np.mean([V(*x[1][:2]) for x in self.b], 0)
        x, y = p[0] + (o[0] if abs(yaw) < 90 else -o[0]), p[1] + o[1]
        return V(x, y, self.S.piano(x, y))


class Leone(Bestia):
    specie = 'leone'

    def fai(self):
        q = self.q
        self.b = [(O.Animale(self.L, 'leone' if q.i % 2 == 0 else 'leonessa', scala=q.s, seme=q.i * 3), V(0, 0, 0))]

    def posa(self):
        return 'giace' if self.q.posa in ('lie', 'sleep', 'stand') and self.q.i % 3 else 'sta'


def bestia(sp, posa='sta'):
    return type('Bestia_', (Bestia,), dict(specie=sp, posa=lambda s: 'giace' if s.q.posa in ('lie', 'sleep') else posa))


class Carro(Cosa):
    """carro da guerra con due cavalli al galoppo e l'auriga"""

    def fai(self):
        self.c = O.Rigido(self.L, O.carro())
        self.w = [O.Rigido(self.L, O.ruota()) for _ in range(2)]
        self.h = [O.Animale(self.L, 'cavallo', scala=.98, seme=k + self.q.i) for k in range(2)]
        self.corpo = 'carro'
        from .comparse import figura
        self.a = O.Rigido(self.L, K.Pezzi().add('panno', figura(self.L.gl, 'auriga', 'redini', .034, self.q.i % 3, umore='severo')))      # l'auriga con le redini

    def centro(self, t):
        x, y = self.S.cammino(self.q, t, 6.0)[0][:2]
        return V(x, y, self.S.piano(x, y))                      # il terreno può salire

    def muovi(self, t, dt):
        S, q = self.S, self.q
        p, yaw, s, v = S.cammino(q, t, 6.0)
        z = S.piano(p[0], p[1])
        W = G.giro(yaw)
        b = .03 * noise(t, q.i, 3.0) * min(1, v / 3)
        if S.L.nome == 'redsea' and any(c.q.chi == 'acque' and c.q.posa != 'open' for c in S.cose):
            k = float(np.clip((.34 - S.L.apre(t)) / .22, 0, 1))                  # le acque ricoprono carri e cavalieri
            z, v = z - 3.6 * k * k, v * (1 - k)
            b *= 1 - k
        o = V(p[0], p[1], z)
        self.o, self.W, self.v = o, W, v
        av, di = p[:2] + W[:2, 0] * 1.5, p[:2] - W[:2, 0] * .9                    # in salita il carro si inclina, i cavalli toccano terra
        sale = float(np.degrees(np.arctan2(S.piano(*av) - S.piano(*di), 2.4)))
        B = W @ G.giro(1.2 * noise(t, q.i + 2, 2.6) * min(1, v / 3) - sale, 'y')
        self.c.muovi(o + V(0, 0, b), B)
        self.a.muovi(o + V(0, 0, b) + B @ V(.02, 0, .53), B @ G.giro(1.5 * noise(t, q.i + 5, 1.7), 'x'))
        for k, sg in enumerate((-1, 1)):
            self.w[k].muovi(o + W @ V(-.1, sg * .82, .50), W @ G.giro(np.degrees(s / .5), 'y'))
            c = o + W @ V(1.95, sg * .34, 0)
            c[2] += S.piano(c[0], c[1]) - S.piano(p[0], p[1])
            self.h[k].muovi(t + k * .13, c, yaw, s + k * .3 if v > .1 else None, 'corre' if v > .1 else None)

    def part(self, t):
        if getattr(self, 'v', 0) < .5:
            return None
        n = 10
        a = (t * .8 + np.arange(n) / n) % 1
        p = self.o + (self.W @ np.stack([-.6 - a * 3.0, .5 * np.sin(np.arange(n) * 2.4), .15 + .7 * a], 0)).T
        return np.c_[p, np.full(n, 2.0)], np.c_[.5 + 1.7 * a, .4 + 1.3 * a, np.arange(n) * 1.0, np.arange(n) * .3], np.c_[np.tile(lin(self.S.polvere_c), (n, 1)) * .9, .34 * np.sin(np.pi * a)]


class Imbarcazione(Cosa):
    nave = False

    def fai(self):
        q = self.q
        riva = getattr(self.L, 'riva', None) is not None
        self.b = O.Barca(self.L, self.nave, vele=q.posa != 'storm' and 'novela' not in q.ogg, scala=q.s, albero='nosail' not in q.ogg)
        self.a_riva = riva and not self.nave
        self.yaw = (180 if q.f else 0) + (18 if self.a_riva else -14 if not self.nave else -10)
        x, y = self.at[:2]
        if self.a_riva:
            y = self.L.riva(x) + (1.5 if q.y is None or q.y > 173 else 3.2)
        elif self.nave:
            y = max(y, 2.5)
        self.p = V(x, y)
        self.k = 1.35 if q.posa == 'storm' else 1.0
        self.arriva = q.t is not None and not q.t_proprio and not self.a_riva      # non compare dal nulla: arriva dal largo
        if self.arriva:
            self.yaw = 194.0 if x >= 0 else -14.0

    def visto(self, t):
        return self.arriva or super().visto(t)

    def rotta(self, t):
        """dove si trova la barca al tempo t: (posto, direzione, quota, quanto dondola)"""
        p = self.p
        if self.a_riva:
            return p, self.yaw, max(self.S.piano(p[0], p[1]), -.10) + .30 + .012 * np.sin(t * .8), 0.0
        if self.arriva:
            p = p + V(15.0 if p[0] >= 0 else -15.0, 4.5) * (1 - ease((t - self.q.t + 6.0) / 7.5))
        return p + V(.10 * np.sin(t * .21), .15 * np.sin(t * .17 + 1)), self.yaw + 3.5 * np.sin(t * .23), 0.0, self.k

    def muovi(self, t, dt):
        self.b.muovi(t, *self.rotta(t))

    def bordo(self, t, x, y):
        """un punto del ponte e la direzione della barca in un momento qualsiasi, senza spostarla"""
        q = self.rotta(t)
        R, p = self.b.stato(t, *q)
        return R @ V(x, y, self.b.ponte) + p, q[1]

    def part(self, t):
        """spruzzi contro la prua quando il mare è mosso: gocce che volano, poca bruma"""
        if self.a_riva or self.k < 1.2:
            return None
        n, m = 170, 14
        r = np.random.default_rng(4)
        q = r.uniform(0, 1, (n, 5))
        vel = np.where(np.arange(n) < m, .45, .75 + .5 * q[:, 4])
        a = (t * vel + q[:, 0]) % 1
        colpo = np.maximum(0, np.sin(2 * np.pi * (t * .27) + 1 + (q[:, 2] > .5) * .5)) ** 2
        l = 6.4 if self.nave else 2.7
        g = 1.6 if self.nave else 1.0
        p = np.array([self.b.punto(l * (.80 + .26 * q[i, 1]) + .5 * a[i], (np.sign(q[i, 2] - .5) * (.25 + .55 * abs(q[i, 2] - .5) * 2)) * (1 + .9 * a[i]) * (1.5 if self.nave else .8), .35 + 4.2 * a[i] * (1 - a[i]) * (.35 + q[i, 3]) * g) for i in range(n)])
        neb = np.arange(n) < m
        s = np.where(neb, (.10 + .38 * a) * g, (.010 + .020 * q[:, 1] ** 2) * g)
        k = np.where(neb, .10, .85) * colpo * np.sin(np.pi * a) ** .7
        return np.c_[p, np.where(neb, 2.0, 3.0)], np.c_[s, np.where(neb, s, s * 1.5), q[:, 1] * 6, q[:, 2]], np.c_[np.tile([.74, .84, .90], (n, 1)), k]


class Nave(Imbarcazione):
    nave = True


class PietraTomba(Cosa):
    """la pietra rotonda davanti al sepolcro; con la posa roll rotola via al suo momento"""

    def fai(self):
        self.m = O.Rigido(self.L, O.macina())
        x, y = self.L.posti.get('tomba', (1.2, 2.9))
        self.x, self.y = x, y - .28
        self.aperta = self.q.x > 200                       # 164 = davanti all'apertura, 240 = già rotolata

    def muovi(self, t, dt):
        d = 0.0
        if self.aperta:
            d = 1.95
        elif self.q.posa == 'roll' and self.q.t is not None:
            u = np.clip((t - self.q.t) / 2.6, 0, 1)
            d = 1.95 * (u * u * (3 - 2 * u))
        self.d = d
        self.m.muovi((self.x + d, self.y, 1.02), G.giro(np.degrees(d / 1.05), 'y'))

    def part(self, t):
        if self.q.posa != 'roll' or self.q.t is None:
            return None
        n = 12
        a = (t - self.q.t - np.arange(n) * .16) / 1.6
        k = np.where((a > 0) & (a < 1), np.sin(np.pi * np.clip(a, 0, 1)), 0)
        p = np.stack([self.x + .3 + np.arange(n) * .15, np.full(n, self.y - .25), .12 + np.clip(a, 0, 1) * .5], 1)
        return np.c_[p, np.full(n, 2.0)], np.c_[.4 + np.clip(a, 0, 1), .4 + np.clip(a, 0, 1), np.arange(n) * 1.0, np.arange(n) * .3], np.c_[np.tile([.78, .68, .54], (n, 1)), .4 * k]


class Mura(Cosa):
    """le mura di Gerico: al loro momento tremano e crollano"""

    def fai(self):
        r = np.random.default_rng(3)
        c = lin('#d3b68a')
        w, h = 1.30, .78
        pos = []
        for m in getattr(self.L, 'muri', []):                  # la parte centrale fatta di blocchi veri prende il posto di quella ferma
            m.visible = False
        self.L.gl.sm_still = False
        for k in range(9):
            for i in range(25):
                if k == 8 and i % 2:
                    continue
                pos.append(((i - 12 + .5 * (k % 2)) * w, 11 - (.35 if k == 8 else 0), k * h))
        self.p0 = np.array(pos)
        n = len(pos)
        f = K.Pezzi().add('conci', G.scatola(w * .99, 1.5, h * .99, c, .05))
        self.t0 = r.uniform(0, .9, n) + .10 * np.abs(self.p0[:, 0]) / 4 + (7 - self.p0[:, 2] / h) * .05
        self.v = np.stack([r.normal(0, .9, n), r.uniform(-3.4, -.4, n), r.uniform(-.2, 1.4, n)], 1)
        self.w = r.normal(0, 130, (n, 2))
        self.M0 = N.matrici(self.p0, 1.0, 0.0, 0, 3)
        self.ms = [self.L.forma(g, m, gruppo='mobile', inst=self.M0, cull=False) for m, g in f.uniti().items()]

    def muovi(self, t, dt):
        q = self.q
        ev = q.t if q.t is not None else self.S.t1 + 9
        M = self.M0.copy()
        u = np.clip(t - ev - self.t0, 0, None)
        tr = np.clip((t - ev + 1.3) / 1.0, 0, 1) * (u < .01)
        g = u > 0
        p = self.p0 + self.v * u[:, None] - np.stack([0 * u, 0 * u, 4.9 * u ** 2], 1)
        fl = .10 + .22 * (np.arange(len(u)) % 3)
        ferma = p[:, 2] < fl
        p[:, 2] = np.where(g & ferma, fl, p[:, 2])
        ta = np.where(ferma, np.sqrt(np.maximum(2 * np.maximum(self.p0[:, 2] - fl, .01) / 9.8, 0)), u)
        p[:, :2] = self.p0[:, :2] + self.v[:, :2] * np.minimum(u, ta + .2)[:, None]
        p[:, 0] += .03 * np.sin(t * 47 + np.arange(len(u))) * tr
        a, b = np.radians(self.w[:, 0] * np.minimum(u, ta)), np.radians(self.w[:, 1] * np.minimum(u, ta))
        ca, sa, cb, sb = np.cos(a), np.sin(a), np.cos(b), np.sin(b)
        M[:, 0], M[:, 1], M[:, 2] = cb, sb * sa, sb * ca
        M[:, 4], M[:, 5], M[:, 6] = 0, ca, -sa
        M[:, 8], M[:, 9], M[:, 10] = -sb, cb * sa, cb * ca
        M[:, 3], M[:, 7], M[:, 11] = p.T
        for m in self.ms:
            m.sposta(M)

    def butta(self):
        super().butta()
        for m in getattr(self.L, 'muri', []):
            m.visible = True
        self.L.gl.sm_still = False

    def part(self, t):
        ev = self.q.t
        if ev is None or t < ev - .2:
            return None
        n = 34
        r = np.random.default_rng(1)
        q = r.uniform(0, 1, (n, 4))
        a = np.clip((t - ev - q[:, 0] * 2.0) / 6.0, 0, 1)
        p = np.stack([(q[:, 1] - .5) * 26, 9.6 - q[:, 2] * 3.5, .4 + a * 5 * q[:, 3] + .6], 1)
        return np.c_[p, np.full(n, 2.0)], np.c_[1.2 + 4.5 * a, 1.0 + 3.8 * a, q[:, 1] * 6, q[:, 2]], np.c_[np.tile([.82, .72, .56], (n, 1)), .62 * np.sin(np.pi * np.clip(a * 1.05, 0, 1)) ** .7]


class Altare(Cosa):
    """altare di pietre con la legna; con la posa fire si accende al suo momento"""

    def fai(self):
        if self.L.posti.get('altare'):
            self.p = V(*self.L.posti['altare'])
        else:
            self.L.metti(O.altare().move(self.at), gruppo='mobile')
            self.p = self.at + V(0, 0, 1.0)
        if self.q.posa == 'fire':
            ev = self.q.t if self.q.t is not None else self.S.t0
            np_, nl = len(self.L.part), len(self.L.lampade)
            for dx, d in ((-.42, .62), (0, .85), (.42, .62)):
                self.L.fuoco(self.p + V(dx, -.05, .02), d, 6.0 if dx == 0 else 0, 10, 5, on=lambda t: float(ease((t - ev) / .8)))
            self.pp, self.ll = self.L.part[np_:], self.L.lampade[nl:]
            del self.L.part[np_:]

    def part(self, t):
        if self.q.posa != 'fire':
            return None
        o = [x for x in (f(t) for f in self.pp) if x is not None]
        return tuple(np.concatenate([np.asarray(x[i], float) for x in o]) for i in range(3)) if o else None


class FuocoCielo(Cosa):
    """il fuoco del Signore che scende sull'altare"""

    def part(self, t):
        ev = self.q.t if self.q.t is not None else self.S.t0
        u = (t - ev) / 1.0
        if u < 0 or u > 3.2:
            return None
        k = ease(u / .25) * (1 - ease((u - 1.8) / 1.2))
        x, y = self.L.posti.get('altare', self.at)[:2]
        n = 16
        z = np.linspace(.8, 9, n)
        c = np.c_[x + .18 * np.sin(z * 2 + t * 9), np.full(n, y), z, np.full(n, 1.0)]
        s = np.c_[np.full(n, 1.5), np.full(n, 2.3), np.full(n, np.pi * 0), np.arange(n) * .37]
        g = np.c_[np.tile([3.4, 2.6, 1.9], (n, 1)) * k, np.ones(n)]
        c = np.concatenate([c, [[x, y, 3.0, 0], [x, y, 1.2, 0]]])
        s = np.concatenate([s, [[7, 13, 0, 0], [9, 7, 0, 0]]])
        g = np.concatenate([g, [[1.1 * k, .55 * k, .18 * k, .5], [1.4 * k, .7 * k, .2 * k, .5]]])
        self.S.lampo = max(self.S.lampo, .55 * k * (1 - ease((u - .3) / 1.4)))
        return c, s, g


class Lingue(Cosa):
    """lingue come di fuoco che si dividono e si posano su ciascuno (Atti 2:3)"""

    def fai(self):
        self.lamp = dict(at=self.at + V(0, -.4, 2.3), c='#ffb266', f=1.6, r=7.0, trema=.1, fase=0.0)
        self.L.lampade.append(self.lamp)

    def part(self, t):
        S, q = self.S, self.q
        ev = q.t if q.t is not None else S.t0 + .2
        pos, dim, col = [], [], []
        for i, p in enumerate([p for p in S.persone if getattr(p, 'vivo', False)][:14]):
            u = ease(np.clip((t - ev - .14 * i) / 1.6, 0, 1), 'io')
            if u <= 0:
                continue
            at = V(*p.occhi_a(t)) + V(0, -.04, .17) + (1 - u) * V(.5 * np.sin(i * 2.1), -.2, 1.5)
            pos += [[*at, 1], [at[0], at[1], at[2] + .03, 0]]
            dim += [[.2, .34 + .04 * np.sin(t * 9 + i), .016 * np.sin(t * 4 + i), i * .7], [.62, .62, 0, 0]]
            col += [[4.0, 2.6, 1.1, 1], [.8, .33, .07, .62]]
        return (np.array(pos), np.array(dim), np.array(col)) if pos else None


class Spine(Cosa):
    """cespuglio di spine: rami secchi intrecciati, irti di punte"""

    def fai(self):
        r = np.random.default_rng(self.q.i * 7 + 3)
        legno, punta = lin('#6b573c'), lin('#3e3020')
        P = K.Pezzi()
        for _ in range(34):
            a, b = r.uniform(0, 2 * np.pi), r.uniform(.25, 1.25)
            d = np.array([np.cos(a) * np.cos(b), .7 * np.sin(a) * np.cos(b), np.sin(b)])
            lun = r.uniform(.30, .70) * self.q.s
            o = np.array([r.normal(0, .12), r.normal(0, .09), 0])
            pt = [o, o + d * lun * .55 + r.normal(0, .045, 3), o + d * lun + r.normal(0, .07, 3)]
            P.add('legno', G.tubo(pt, [.014, .009, .003], legno, 5))
            for k in (1, 2):
                for _ in range(2):
                    q = pt[k - 1] + (pt[k] - pt[k - 1]) * r.uniform(.3, 1.0)
                    n = r.normal(0, 1, 3)
                    P.add('legno', G.tubo([q, q + n / np.linalg.norm(n) * .065], [.0055, .0006], punta, 4))
        self.L.metti(P.move(tuple(self.at)))
        self.L.forma(N.cespuglio(self.q.i, '#5f6a3a', 130, .28 * self.q.s), 'foglie', inst=N.matrici([tuple(self.at)], (1.0, 1.0)))


class Sementi(Cosa):
    """il seme lanciato dal seminatore: esce dalla mano e cade a ventaglio"""

    def fai(self):
        self.r = np.random.default_rng(11).uniform(0, 1, (36, 3))
        self.m = [O.Rigido(self.L, K.Pezzi().add('liscio', G.sfera(1, '#e8c26a', 5, 7, (.016, .012, .010)))) for _ in self.r]

    def muovi(self, t, dt):
        p = next((p for p in self.S.persone if p.nome == 'seminatore'), None)
        if p is None:
            return
        x, y, z, yaw = p.base(t)[:4]
        a = np.radians(yaw)
        F, lato = V(np.cos(a), np.sin(a), 0), V(-np.sin(a), np.cos(a), 0)
        mano = V(x, y, z + 1.02) + F * .34
        for i, m in enumerate(self.m):
            u = (t / 1.5 + self.r[i, 0]) % 1
            q = mano + F * (.35 + 1.0 * self.r[i, 1]) * u + lato * (self.r[i, 2] - .5) * 1.1 * u + V(0, 0, .65 * u - 1.75 * u * u)
            q[2] = max(q[2], z + .015)
            m.muovi(q, G.giro(i * 47.0))


class Uccelli(Cosa):
    """passeri che scendono a beccare il seme caduto sulla strada"""

    def fai(self):
        n = self.q.n if self.q.n > 1 else 5
        self.r = np.random.default_rng(self.q.i + 21).uniform(0, 1, (n, 4))
        self.b = [O.Colomba(self.L, False, .55 * self.q.s, ('#8a6a4c', '#6f5a48', '#9a7a58')[k % 3]) for k in range(n)]

    def muovi(self, t, dt):
        S, q = self.S, self.q
        ev = q.t if q.t is not None else S.t0 + 1.0
        for k, (b, r) in enumerate(zip(self.b, self.r)):
            x, y = self.at[0] + (r[0] - .5) * 1.5, self.at[1] + (r[1] - .5) * .8
            u = ease(np.clip((t - ev - .35 * k) / 1.8, 0, 1), 'out')
            salto = .05 * max(0.0, np.sin(t * 3.1 + r[2] * 9)) ** 8
            at = V(x, y, S.piano(x, y) + .045 + salto) + (1 - u) * V((r[2] - .2) * 4.0, 1.5, 2.6 + r[3])
            becca = 0.0 if u < 1 else 38 * max(0.0, np.sin(t * 5.3 + r[3] * 9)) ** 3
            b.muovi(t + r[2], at, 360 * r[3] + (20 * np.sin(t * .7 + k)), 0.0 if u >= 1 else 1.0, becca)


class Crocifissi(Cosa):
    """le tre croci del luogo detto il Teschio: Gesù al centro e i due malfattori ai lati, visti da lontano (Luca 23:33)"""

    def fai(self):
        from .comparse import figura
        h = self.L.suolo
        for x, y, k, chi, seme in ((0, 9, 1.25, 'gesu_croce', 0), (-3.6, 9.8, 1.0, 'malfattore', 1), (3.6, 9.8, 1.0, 'malfattore', 2)):
            z = float(h(np.array(x), np.array(y)))
            f = figura(self.L.gl, chi, 'croce', .030, seme, umore='triste')
            f = f.move((x, y - .17, z + 2.5 * k + .11 - 1.40), G.giro(-90))
            self.L.metti(K.Pezzi().add('panno', f))


class Vento(Cosa):
    """polvere e foglie portate dal vento"""

    def fai(self):
        self.r = np.random.default_rng(5).uniform(0, 1, (70, 6))
        self.L.vento = max(self.L.vento, 1.1)

    def part(self, t):
        q, n = self.r, 70
        u = (q[:, 0] + t * (.10 + .10 * q[:, 1])) % 1
        x = (u - .5) * 16
        p = np.stack([x, -2.5 + 7 * q[:, 2], .3 + 2.6 * q[:, 3] + .4 * np.sin(t * 1.7 + q[:, 4] * 9)], 1)
        fumo = np.arange(n) < 26
        c = np.c_[p, np.where(fumo, 2.0, 3.0)]
        w = np.where(fumo, 1.3 + 1.6 * q[:, 5], .022 + .02 * q[:, 5])
        k = np.sin(np.pi * u) * self.rampa(t)
        col = lin(self.S.polvere_c)
        g = np.where(fumo[:, None], np.c_[np.tile(col * 1.05, (n, 1)), .17 * k], np.c_[np.tile(col * 1.3, (n, 1)) * k[:, None], np.ones(n)])
        return c, np.c_[w * np.where(fumo, 1.9, 1.6), w, q[:, 4] * 0.4, q[:, 5]], g


class Porta(Cosa):
    """porta di ferro della prigione: si apre da sola al suo momento"""

    def fai(self):
        x = 2.2 if self.L.nome == 'prison' else self.at[0]
        y = 2.58 if self.L.nome == 'prison' else 2.4
        P = K.Pezzi()
        for i in range(6):
            P.add('ferro', G.scatola(.035, .035, 2.35, '#5a534c', .006).move(((i + .5) / 6 * 1.08, 0, 0)))
        P.add('ferro', *[G.scatola(1.1, .045, .07, '#5a534c', .006).move((.54, 0, z)) for z in (.10, .9, 1.7, 2.28)])
        P.add('legno', G.scatola(1.08, .03, 2.3, '#4a3626', .004).move((.54, .02, 0)))
        self.m = O.Rigido(self.L, P)
        self.p = V(x - .54, y, 0)

    def muovi(self, t, dt):
        S, ev = self.S, self.q.t if self.q.t is not None else self.S.t0
        if self.q.posa == 'closed':
            ev = 1e9
        elif ev < S.t0 + .06 * (S.t1 - S.t0):                 # già aperta dalla scena prima
            ev = -1e9
        self.m.muovi(self.p, G.giro(-105 * float(ease(np.clip((t - ev) / 1.5, 0, 1), 'io'))))


class Catene(Cosa):
    """catene ai polsi e alla parete: al momento giusto cadono"""

    def fai(self):
        self.k = [O.Rigido(self.L, K.Pezzi().add('ferro', *[G.anello(.030, .009, '#5a534e', 10, 5, Ry=.045).move((0, 0, -i * .058), G.giro(90 * (i % 2)) @ G.giro(90, 'x')) for i in range(11)])) for _ in range(2)]
        self.b = [O.Rigido(self.L, K.Pezzi().add('ferro', G.anello(.052, .013, '#4a4440', 18, 7))) for _ in range(2)]

    def muovi(self, t, dt):
        ev = self.q.t if self.q.posa == 'fall' and self.q.t is not None else self.S.t1 + 99
        u = max(0, t - ev)
        x, y, z = self.at
        P = self.S.trova(['pietro', 'paolo', 'sila'])
        for i, sg in enumerate((-1, 1)):
            h = V(x + sg * .28, y - .25, .35)
            if P is not None and P.pose is not None and u == 0:
                h = P.pose.P['hand_l' if sg > 0 else 'hand_r'] * P.scala
                self.ult = getattr(self, 'ult', {})
                self.ult[i] = h.copy()
            h = getattr(self, 'ult', {}).get(i, h)
            zz = max(.03, h[2] - 4.9 * u * u)
            self.b[i].muovi((h[0], h[1], zz), G.giro(20 * sg, 'y') if u == 0 else G.giro(80 * min(1, u * 3), 'x'))
            self.k[i].muovi((h[0] + sg * .03, h[1] + .05, max(.02, zz - .02)), G.giro(0) if zz > .60 else G.giro(sg * (90 - 90 * max(0, (zz - .05)) / .60), 'y'))


class Acque(Cosa):
    """il mare che si apre o si richiude"""

    def fai(self):
        ev = self.q.t if self.q.t is not None else self.S.t0
        apre = self.q.posa == 'open'
        self.L.apre = (lambda t: float(ease((t - ev) / 4.5, 'io'))) if apre else (lambda t: 1 - float(ease((t - ev) / 3.2, 'in')))


class CarriDiFuoco(Cosa):
    """il monte pieno di cavalli e di carri di fuoco: si mostra al suo momento"""

    def fai(self):
        ev = self.q.t if self.q.t is not None else self.S.t0 - 9
        self.prima = getattr(self.L, 'carri', 0.0)
        self.L.carri = lambda t: float(ease((t - ev) / 2.4, 'io'))

    def testa(self):
        return V(-1.0, -3.6, 2.6)                # si guarda in alto e intorno, il volto resta verso di noi

    def butta(self):
        super().butta()
        self.L.carri = self.prima


class Pescione(Cosa):
    """il grande pesce: arriva a bocca aperta, inghiotte Giona al suo momento, la richiude e se ne va nel blu"""
    VEL = 2.3

    def fai(self):
        A, B, C, D = O.pescione()
        self.c, self.j, self.k, self.f = O.Rigido(self.L, A), O.Rigido(self.L, B), O.Rigido(self.L, C), [O.Rigido(self.L, D) for _ in range(2)]
        self.ev = self.q.t if self.q.t is not None else .5 * (self.S.t0 + self.S.t1)
        self.p = V(self.at[0], .2, 1.55)                                 # dove nuota Giona
        u = np.arange(0, 12, .05)                                        # dopo aver inghiottito curva verso il fondo
        self.gu, y = u, np.radians(64) * ease(u / 4.2, 'io')
        self.gy, self.gx = np.r_[0, np.cumsum(np.sin(y) * .05)][:-1], np.r_[0, np.cumsum(np.cos(y) * .05)][:-1]
        self.ga = np.degrees(y)

    def posto(self, t):
        u = t - self.ev
        c = self.p - V(2.72, 0, .16)
        if u < 0:
            return c + V(self.VEL * u, 0, -.10 * u), 0.0
        x, y, a = (np.interp(u, self.gu, k) for k in (self.gx, self.gy, self.ga))
        return c + V(x, y, .16 * u) * V(self.VEL, self.VEL, 1), float(a)

    def testa(self):
        return self.c.at + self.c.R @ V(2.3, -1.2, .4)

    def muovi(self, t, dt):
        p, yaw = self.posto(t)
        u = t - self.ev
        on = 2 * np.pi * .62 * t
        R = G.giro(yaw + 2.6 * np.sin(on)) @ G.giro(-2.5 * np.cos(t * .8), 'y')
        apre = float(ease((u + 3.4) / 1.1, 'io') * (1 - ease((u + .06) / .42, 'io')))
        self.c.muovi(p, R)
        self.j.muovi(p + R @ V(1.35, 0, -.18), R @ G.giro(34 * apre + 1.2 * np.sin(t * 1.3), 'y'))
        self.k.muovi(p + R @ V(-3.3, 0, 0), R @ G.giro(-24 * np.sin(on - .9)))
        for k, sg in zip(self.f, (-1, 1)):
            k.muovi(p + R @ V(.6, sg * 1.20, -.5), R @ G.giro(sg * (-34 + 13 * np.sin(on * .8)), 'x'))

    def part(self, t):
        u = t - self.ev
        if not -.6 < u < 3.2:
            return None
        n = 46
        r = np.random.default_rng(4).uniform(0, 1, (n, 5))
        a = np.clip((u + .5 - r[:, 0] * 1.1) / (1.4 + r[:, 1]), 0, 1)
        q = self.p + np.stack([(r[:, 2] - .5) * 1.5, (r[:, 3] - .5) * 1.2 - .7, -.5 + a * 3.2 + r[:, 4] * .6], 1)
        d = .05 + .13 * r[:, 4] ** 2
        return np.c_[q, np.full(n, 3.0)], np.c_[d, d, 0 * a, 0 * a], np.c_[np.tile([.6, 1.05, 1.15], (n, 1)) * (.9 * np.sin(np.pi * a))[:, None], np.ones(n)]


class Nuvola(Cosa):
    """la colonna di fuoco o di nuvola"""

    def fai(self):
        if self.q.posa == 'fire':
            self.lamp = dict(at=self.at + V(0, 2.4, 2.4), c='#ffb055', f=16.0, r=15.0, trema=.10, fase=1.0)
            self.L.lampade.append(self.lamp)

    def part(self, t):
        fire = self.q.posa == 'fire'
        n = 40
        r = np.random.default_rng(2).uniform(0, 1, (n, 4))
        z = (r[:, 0] + t * .045) % 1
        a = r[:, 1] * 6.28 + t * .35
        x, y = self.at[0], self.at[1] + 3.2
        p = np.stack([x + np.cos(a) * .75, y + np.sin(a) * .5, z * 9.5], 1)
        k = np.sin(np.pi * np.clip(z * 1.02, 0, 1)) ** .5
        if fire:
            g = np.c_[np.tile([1.9, 1.15, .55], (n, 1)) * k[:, None], np.ones(n) * .9]
            return np.concatenate([np.c_[p, np.ones(n)], [[x, y, 4.5, 0]]]), np.concatenate([np.c_[1.9 + r[:, 2], 3.0 + r[:, 2], 0 * z, r[:, 3] * 3], [[8, 14, 0, 0]]]), np.concatenate([g, [[.55, .28, .09, .4]]])
        return np.c_[p, np.full(n, 2.0)], np.c_[2.6 + r[:, 2], 2.4 + r[:, 2], r[:, 3] * 6, r[:, 2]], np.c_[np.tile([.92, .92, .95], (n, 1)), .40 * k]

    def butta(self):
        super().butta()
        if getattr(self, 'lamp', None) in self.L.lampade:
            self.L.lampade.remove(self.lamp)


class Gloria(Cosa):
    """la schiera celeste: una nube di luci nel cielo della notte"""

    def fai(self):
        self.r = np.random.default_rng(6).uniform(0, 1, (110, 5))
        self.lamp = dict(at=self.at + V(0, 3.5, 6.0), c='#ffe6b4', f=60.0, r=22.0, trema=.02, fase=1.0, k=lambda t: self.rampa(t, 2.0))
        self.L.lampade.append(self.lamp)

    def part(self, t):
        k = self.rampa(t, 2.0)
        if k < .01:
            return None
        q, n = self.r, 110
        a = q[:, 0] * 2 * np.pi + t * .06
        R = 3 + 11 * q[:, 1] ** .6
        p = np.stack([np.cos(a) * R * 1.25, 14 + 4 * q[:, 3], 7.5 + np.sin(a) * R * .48], 1)
        w = (.6 + .4 * np.sin(t * 1.7 + q[:, 4] * 20)) * k
        c = np.concatenate([np.c_[p, np.where(q[:, 2] > .5, 0.0, 5.0)], [[0, 15, 7.5, 0], [0, 15, 7.5, 0]]])
        s = np.concatenate([np.c_[.8 + 1.1 * q[:, 2], .8 + 1.1 * q[:, 2], np.zeros((n, 2))], [[30, 17, 0, 0], [13, 9, 0, 0]]])
        g = np.concatenate([np.c_[np.outer(w, [1.5, 1.25, .8]), np.full(n, .7)], [[.62 * k, .48 * k, .26 * k, .4], [.85 * k, .72 * k, .45 * k, .5]]])
        return c, s, g

    def butta(self):
        super().butta()
        if self.lamp in self.L.lampade:
            self.L.lampade.remove(self.lamp)


class Volo(Cosa):
    """la colomba che attraversa il cielo; con l'olivo torna con il ramoscello. Alla finestra dell'arca parte dalla mano di Noè, o ci torna;
    'torna' = va e, non trovando dove posarsi, rientra"""

    def fai(self):
        self.b = O.Colomba(self.L, 'olivo' in self.q.ogg, (1.5 if 'colomba' not in self.L.posti else 1.15) * self.q.s)
        self.dir = 0.0

    def rotta(self, t):
        """alla finestra: (dove, quanto batte le ali)"""
        S, q = self.S, self.q
        M, W, O_ = (V(*x) for x in self.L.posti['colomba'])
        ev = q.t if q.t is not None else S.t0 + .25 * (S.t1 - S.t0)

        def via(k):                                               # 0 = sulla mano, 1 = lontano
            if k < .22:
                u = ease(k / .22, 'io')
                return M * (1 - u) + W * u + V(0, 0, .22 * np.sin(np.pi * u))
            u = (k - .22) / .78
            return W * (1 - u ** 1.7) + O_ * u ** 1.7 + V(1.4 * np.sin(u * 5) * u, 0, .6 * np.sin(u * 7) * u)
        D = 5.0
        if 'olivo' in q.ogg:
            k = 1 - np.clip((t - S.t0) / D, 0, 1)
        elif 'torna' in q.ogg:
            m = S.t1 - .8
            k = np.clip((t - ev) / D, 0, 1) if t < (ev + m) / 2 else np.clip((m - t) / D, 0, 1)
        else:
            k = np.clip((t - ev) / D, 0, 1)
        return via(float(k)), 0.0 if k < 1e-3 else 1.0

    def muovi(self, t, dt):
        S, q = self.S, self.q
        if 'colomba' in self.L.posti:
            self.p, bat = self.rotta(t)
            d = self.rotta(t + .06)[0] - self.rotta(t - .06)[0]
            if np.linalg.norm(d[:2]) > .004:
                self.dir = float(np.degrees(np.arctan2(d[1], d[0])))
            elif bat == 0:
                self.dir = 60.0 if 'olivo' not in q.ogg else 235.0
            self.b.muovi(t, self.p, self.dir, bat, 6 if bat else 0)
            return
        su = next((p for p in S.persone if p.nome == 'gesu' and abs(p.corpo(t)[1][0] - S.X(q.x1)) < 1.2), None)
        if su is not None:                                        # lo Spirito scende su di lui e resta sopra il suo capo
            arrivo = V(*su.occhi_a(t)) + V(0, 0, .27 + .02 * np.sin(t * 2.2))
            u = 1.0 if q.y1 is None else ease(np.clip((t - S.t0 - .2) / max(1.5, .45 * (S.t1 - S.t0)), 0, 1), 'io')
            self.p = arrivo + (1 - u) * V(-1.3, .9, 2.4) + V(.25 * np.sin(u * 7) * (1 - u), 0, 0)
            self.b.muovi(t, self.p, -31, 1.0 if u < .98 else .55, 14 * (1 - u))
            return
        u = np.clip((t - S.t0) / (S.t1 - S.t0), 0, 1)
        x = -7 + 9.0 * ease(u * 1.35, 'out')
        y = 6 - 5.5 * ease(u * 1.35, 'out')
        z = 4.0 - 1.9 * ease(u * 1.35, 'out') + .25 * np.sin(t * .9)
        self.p = V(x, y, z)
        self.b.muovi(t, self.p, -31, 1.0, 6)

    def testa(self):
        p = getattr(self, 'p', self.at + V(0, 0, 1.5))
        return p if 'colomba' not in self.L.posti or p[1] < 6 else V(*self.L.posti['colomba'][1]) + V(.3, 1.0, .25)

    def centro(self, t):
        if 'colomba' in self.L.posti:
            return V(.95, 1.75, 0)
        return super().centro(t)


class Cuore(Cosa):
    """il cuore che ardeva nel petto dei due discepoli"""

    def fai(self):
        self.m = O.Rigido(self.L, O.cuore_acceso(.24))
        self.lamp = dict(at=self.at + V(0, -.2, 1.9), c='#ff9a6a', f=2.6, r=5.0, trema=.12, fase=0.0)
        self.L.lampade.append(self.lamp)

    def muovi(self, t, dt):
        b = 1 + .08 * max(0, np.sin(t * 6.2)) ** 3
        self.m.muovi(self.at + V(0, .35, 1.95 + .04 * np.sin(t)), G.giro(10 * np.sin(t * .6)), b)

    def part(self, t):
        a = self.at + V(0, .40, 1.95)
        k = 1 + .2 * np.sin(t * 6.2)
        return [[*a, 0]], [[1.7, 1.7, 0, 0]], [[.75 * k, .30 * k, .16 * k, .4]]

    def butta(self):
        super().butta()
        if self.lamp in self.L.lampade:
            self.L.lampade.remove(self.lamp)


class Pesci(Cosa):
    """la rete colma: i pesci guizzano"""

    def fai(self):
        n = max(8, self.q.n * 3)
        r = np.random.default_rng(3)
        self.r = r.uniform(0, 1, (n, 5))
        P = O.pesce('#a8c0c8', .30)
        self.M = N.matrici(np.zeros((n, 3)), 1.0, 0.0, 0, 3)
        self.ms = [self.L.forma(f, m, gruppo='mobile', inst=self.M, cull=False) for m, f in P.uniti().items()]
        self.rete = O.Rigido(self.L, O.rete(1.6, 1.2)) if False else None

    def muovi(self, t, dt):
        q = self.r
        u = (t * (.55 + .4 * q[:, 0]) + q[:, 1]) % 1
        x = self.at[0] + (q[:, 2] - .5) * 2.3 + (u - .5) * .5
        y = self.at[1] + .8 + (q[:, 3] - .5) * 1.3
        S = self.S
        z0 = S.L.pelo if S.L.onde is not None and not getattr(S.L, 'riva', None) else S.piano(self.at[0], self.at[1] + .8) + .10
        z = z0 + .05 + .75 * 4 * u * (1 - u) * (.35 + .65 * q[:, 4])
        a = np.radians((u - .5) * 110)
        M = self.M.copy()
        c, s = np.cos(a), np.sin(a)
        M[:, 0], M[:, 1], M[:, 2], M[:, 3] = c, 0, s, x
        M[:, 4], M[:, 5], M[:, 6], M[:, 7] = 0, 1, 0, y
        M[:, 8], M[:, 9], M[:, 10], M[:, 11] = -s, 0, c, z
        for m in self.ms:
            m.sposta(M)


class SassoVolo(Cosa):
    """la pietra della fionda: parte, vola, colpisce"""

    def fai(self):
        self.m = O.Rigido(self.L, K.Pezzi().add('roccia', G.roccia(.055, '#a89a88', 2, 2)))

    def muovi(self, t, dt):
        S, q = self.S, self.q
        a, b = S.X(q.x), S.X(q.x1)
        u = np.clip((t - q.t) / max(.45, min(.9, (q.h or q.t + .7) - q.t)), 0, 1)
        G_ = S.trova(['golia'])
        z1 = 2.35 if G_ is None or G_.pose is None else (G_.pose.P['head'] * G_.scala)[2] + .10
        x1, y1 = (b, 0) if G_ is None or G_.pose is None else (G_.pose.P['head'] * G_.scala)[:2]
        D = S.trova(['davide'])
        p0 = V(a, 0, 1.7) if D is None or D.pose is None else D.pose.P['hand_r'] * D.scala
        if u <= 0 or not hasattr(self, 'p0'):
            self.p0 = p0.copy()
        p = self.p0 * (1 - u) + V(x1, y1, z1) * u + V(0, 0, .55 * 4 * u * (1 - u) * .4)
        self.p = p
        self.m.muovi(p, G.giro(t * 900, 'y'))

    def visto(self, t):
        return self.q.t is not None and self.q.t <= t <= self.q.t + .9

    def testa(self):
        return getattr(self, 'p', V(self.S.X(self.q.x1), 0, 2.0))


class Freccia(Cosa):
    """la freccia di Gionata: parte dall'arco, fa la sua curva in cielo e si pianta a terra oltre il ragazzo"""

    def fai(self):
        P = K.Pezzi().add('legno', G.tubo([[-.40, 0, 0], [.34, 0, 0]], .011, lin('#8a6a42'), 6))
        P.add('ferro', G.tubo([[.32, 0, 0], [.38, 0, 0], [.46, 0, 0]], [.014, .034, .002], lin('#8a867e'), 6))
        for k in (0, 120, 240):
            a = np.radians(k)
            P.add('panno', G.scatola(.15, .004, .05, '#d8cdb4').move((-.34, .022 * np.cos(a), .022 * np.sin(a) - .025), G.giro(k, 'x')))
        self.m = O.Rigido(self.L, P)

    def muovi(self, t, dt):
        S, q = self.S, self.q
        ta = q.t if q.t is not None else S.t0 + 1.0
        b = S.X(q.x1)
        dur = 1.25
        u = float(np.clip((t - ta) / dur, 0, 1))
        A = S.trova(['gionata'])
        p0 = V(S.X(q.x), 0, 1.45) if A is None or A.pose is None else A.pose.P['hand_l'] * A.scala
        if u <= 0 or not hasattr(self, 'p0'):
            self.p0 = p0.copy()
        fine = V(b, 2.2, float(np.asarray(self.L.suolo(np.array(b), np.array(2.2)))) + .28)
        alto = 1.5
        p = self.p0 * (1 - u) + fine * u + V(0, 0, alto * 4 * u * (1 - u))
        d = (fine - self.p0) + V(0, 0, alto * 4 * (1 - 2 * min(u, .93)))
        x = norm(d)
        y = norm(np.cross(V(0, 0, 1), x))
        self.p = p
        self.m.muovi(p, np.stack([x, y, np.cross(x, y)], 1))

    def visto(self, t):
        q = self.q
        return q.t is not None and t >= q.t - .05

    def testa(self):
        return getattr(self, 'p', V(self.S.X(self.q.x1), 2.2, 1.4))


class CasaRoccia(Cosa):
    """la casa sulla roccia: uno sperone di pietra, e sopra la casa che resta in piedi"""

    def fai(self):
        x, y, z = self.at
        y = y + 2.6
        z = float(np.asarray(self.L.suolo(np.array(x), np.array(y))))
        c = '#9b8b74'
        P = K.Pezzi()
        P.add('roccia', G.roccia(1.0, c, 11, 3, .16, (2.05, 1.75, .72)).move((0, 0, .18)))
        P.add('roccia', G.roccia(1.0, c, 23, 3, .22, (.95, .85, .62)).move((-1.55, -.55, .10)), G.roccia(1.0, c, 31, 3, .22, (.80, .75, .48)).move((1.60, -.35, .06)))
        P.add('conci', G.scatola(2.75, 2.25, .30, '#b09c7e', .06).move((0, 0, .66)))
        P += K.casa(2.25, 1.85, 1.75, seme=4, porte=1, finestre=2, dettagli=True).move((0, 0, .96))
        self.L.metti(P.move((x, y, z), G.giro(-4), self.q.s), gruppo='mobile')

    def testa(self):
        return self.at + V(0, 2.6, 2.1)


class CasaRena(Cosa):
    """la casa sulla sabbia: finché sta in piedi è uguale a quella sulla roccia; al suo momento la piena toglie la base e crolla a pezzi"""

    def fai(self):
        x, y, z = self.at
        y = y + 2.4
        z = float(np.asarray(self.L.suolo(np.array(x), np.array(y))))
        self.base = V(x, y, z)
        W, D, A = 2.25, 1.85, 1.75                        # le stesse misure e lo stesso seme: stesse mura, stesso tetto
        self.L.gl.sm_still = False
        n0 = len(self.L.maglie)
        self.L.metti(K.casa(W, D, A, seme=4, porte=1, finestre=2, dettagli=True).move((x, y, z)), gruppo='mobile')
        self.intera = self.L.maglie[n0:]
        bw, bh, bd = .375, A / 8, .22
        porta = np.linspace(-W / 2 + .85, W / 2 - .85, 3)
        K.rng(4).shuffle(porta)
        porta = float(porta[0])
        lungo, corto, tetto = [], [], []
        for k in range(9):                                  # l'ultima fila è il parapetto del tetto
            sfalsa = .5 * (k % 2) * bw
            for i in range(int(round(W / bw))):
                px = -W / 2 + (i + .5) * bw + (sfalsa if i < int(round(W / bw)) - 1 else 0)
                if not (k < 8 and abs(px - porta) < .42):
                    lungo.append((px, -D / 2, k * bh))
                lungo.append((px, D / 2, k * bh))
            for j in range(int(D / bw)):
                py = -D / 2 + (j + .5) * bw + (sfalsa * .5 if j < int(D / bw) - 1 else 0)
                corto.append((-W / 2, py, k * bh))
                corto.append((W / 2, py, k * bh))
        for i in range(6):
            tetto.append((0, -D / 2 + (i + .5) * D / 6, A))
        self.gruppi = []
        r = np.random.default_rng(9)
        c = lin(K.PIETRE[4 % len(K.PIETRE)])
        pezzi = ((G.scatola(bw * .99, bd, bh * .99, c, .025), lungo, 'intonaco'), (G.scatola(bd, bw * .99, bh * .99, c * .97, .025), corto, 'intonaco'),
                 (G.scatola(W - .1, D / 6 * .96, .12, lin('#8a6a44'), .02), tetto, 'legno'), (G.scatola(.95, .08, 1.75, lin('#6b4530'), .02), [(porta, -D / 2 - .03, 0)], 'legno'))
        for forma, pos, mat in pezzi:
            p0 = np.array(pos, float) + self.base
            n = len(p0)
            M0 = N.matrici(p0, 1.0, 0.0, 0, 3)
            # cade prima la parte verso il torrente e in basso, poi il resto che resta senza appoggio
            ritardo = .10 + .55 * (p0[:, 2] - z) / A + .45 * (p0[:, 0] - x + W / 2) / W * .6 + r.uniform(0, .35, n)
            v = np.stack([r.normal(.35, .45, n), r.normal(-.35, .40, n), r.uniform(-.1, .5, n)], 1)
            w = r.normal(0, 110, (n, 2))
            m = self.L.forma(forma, mat, gruppo='mobile', inst=M0, cull=False)
            self.gruppi.append((m, p0, M0, ritardo, v, w))

    def muovi(self, t, dt):
        ev = self.q.t if self.q.t is not None else self.S.t1 + 9
        _, _, z = self.base
        a_pezzi = t >= ev - .35                             # fino a un attimo prima è la casa intera
        for m in self.intera:
            m.visible = not a_pezzi
        for m, *_ in self.gruppi:
            m.visible = a_pezzi
        for m, p0, M0, rit, vel, giri in self.gruppi:
            M = M0.copy()
            u = np.clip(t - ev - rit, 0, None)
            trema = np.clip((t - ev + 1.6) / 1.3, 0, 1) * (u < .01)
            cade = u > 0
            fl = z + .06 + .08 * (np.arange(len(u)) % 3)
            p = p0 + vel * u[:, None] - np.stack([0 * u, 0 * u, 4.9 * u ** 2], 1)
            ferma = p[:, 2] < fl
            p[:, 2] = np.where(cade & ferma, fl, p[:, 2])
            ta = np.where(ferma, np.sqrt(np.maximum(2 * np.maximum(p0[:, 2] - fl, .01) / 9.8, 0)), u)
            p[:, :2] = p0[:, :2] + vel[:, :2] * np.minimum(u, ta + .25)[:, None]
            p[:, 0] += .020 * np.sin(t * 43 + np.arange(len(u))) * trema
            a, b = np.radians(giri[:, 0] * np.minimum(u, ta)), np.radians(giri[:, 1] * np.minimum(u, ta))
            ca, sa, cb, sb = np.cos(a), np.sin(a), np.cos(b), np.sin(b)
            M[:, 0], M[:, 1], M[:, 2] = cb, sb * sa, sb * ca
            M[:, 4], M[:, 5], M[:, 6] = 0, ca, -sa
            M[:, 8], M[:, 9], M[:, 10] = -sb, cb * sa, cb * ca
            M[:, 3], M[:, 7], M[:, 11] = p.T
            m.sposta(M)
        self.L.gl.sm_still = False

    def part(self, t):
        ev = self.q.t
        if ev is None or t < ev - .1:
            return None
        n = 30
        r = np.random.default_rng(2)
        q = r.uniform(0, 1, (n, 4))
        a = np.clip((t - ev - q[:, 0] * 1.4) / 4.0, 0, 1)
        x, y, z = self.base
        p = np.stack([x + (q[:, 1] - .5) * 3.2, y - .9 - q[:, 2] * 1.2, z + .2 + a * 2.2 * q[:, 3]], 1)
        return np.c_[p, np.full(n, 2.0)], np.c_[.5 + 1.8 * a, .4 + 1.5 * a, q[:, 1] * 6, q[:, 2]], np.c_[np.tile([.80, .70, .52], (n, 1)), .55 * np.sin(np.pi * np.clip(a * 1.05, 0, 1)) ** .7]

    def testa(self):
        return self.base + V(0, 0, 1.3)


class InSella:
    """un cavallo con chi lo monta: il cavaliere segue il dorso"""

    def __init__(self, L, chi, seme=0, scala=1.0, specie='cavallo', umore='severo'):
        from .comparse import figura
        self.b = O.Animale(L, specie, scala=scala, seme=seme)
        self.p = O.Rigido(L, K.Pezzi().add('panno', figura(L.gl, chi, 'cavalca', .032, seme % 3, umore=umore)))

    def muovi(self, t, at, yaw, passo=None, posa=None):
        self.b.muovi(t, at, yaw, passo, posa)
        p, R = self.b.sella
        self.p.muovi(p - R @ V(0, 0, .52), R)


class Cavaliere(Cosa):
    """uno o più uomini a cavallo: al passo, al galoppo o fermi"""

    def fai(self):
        q = self.q
        chi = next((x for x in ('siro', 'soldato', 'servo', 'auriga') if x in q.ogg), 'auriga')
        self.v = 6.0 if q.posa == 'run' else 1.3
        self.b = [(InSella(self.L, chi, q.i * 5 + k), V(-(k // 2) * 3.0 - (k % 2) * 1.4, (k % 2) * 1.35, 0)) for k in range(max(1, q.n))]

    def centro(self, t):
        x, y = self.S.cammino(self.q, t, self.v)[0][:2]
        return V(x, y, self.S.piano(x, y))

    def muovi(self, t, dt):
        S, q = self.S, self.q
        p, yaw, s, v = S.cammino(q, t, self.v)
        for k, (a, o) in enumerate(self.b):
            x = p + (V(o[0], o[1], 0) if abs(yaw) < 90 else V(-o[0], o[1], 0))
            a.muovi(t + k * .17, (x[0], x[1], S.piano(x[0], x[1])), yaw, s + k * .41 if v > .1 else None, 'corre' if v > 2.5 else None)

    def testa(self):
        return self.b[0][0].b.testa_at


class Lettere(Cosa):
    """i messaggeri a cavallo partono con gli ordini del re"""

    def fai(self):
        self.h = [InSella(self.L, 'servo', k + 1) for k in range(2)]

    def muovi(self, t, dt):
        S, q = self.S, self.q
        t0 = q.t if q.t is not None else S.t0
        for k, a in enumerate(self.h):
            s = max(0, t - t0 - k * .5) * 5.0
            a.muovi(t, (-6 + s, 3.0 + k * 1.2, 0), 0, s, 'corre')


class Calato(Cosa):
    """il paralitico calato dal tetto sul suo lettuccio, con quattro corde: le reggono gli amici inginocchiati sull'orlo (posa «cala»)"""
    ANGOLI = [(x, y) for x in (-.95, .95) for y in (-.40, .40)]

    def fai(self):
        self.m = O.Rigido(self.L, K.stuoia(.9, 2.0).move((0, 0, 0), G.giro(90)))
        self.c = [O.Rigido(self.L, K.Pezzi().add('panno', G.tubo([[0, 0, 0], [0, 0, 1]], .014, lin('#c9ae7c'), 6))) for _ in self.ANGOLI]
        self.corpo = 'calato'
        self.sopra = None

    def alt(self, t):
        S, q = self.S, self.q
        ev = q.t if q.t is not None else S.t0
        d = max(2.5, min(7.0, S.t1 - ev - .8)) if ev < S.t0 + (S.t1 - S.t0) * .5 else 0
        if d == 0:
            return .05 + 1.4 * (1 - ease((t - S.t0) / max(2.0, ev - S.t0)))
        return 3.1 - 3.0 * float(ease((t - ev) / d, 'io'))

    def capi(self):
        """dove finiscono in alto le quattro corde: nelle mani degli amici, o fuori dal vano se nel copione non ci sono"""
        A = [p for p in self.S.persone if any(x == 'cala' for x, _ in p.q.pose)]
        out = []
        for x, y in self.ANGOLI:
            b = V(self.at[0] + .2 + x * .9, self.at[1] + .35 + y, 6.7)
            if A:
                p = min(A, key=lambda p: np.hypot(p.casa[0] - b[0], p.casa[1] - b[1]))
                r = np.radians(p.rot)
                b = p.casa + V(np.cos(r) * .46, np.sin(r) * .46, .74 * p.mis.k * p.scala)
            out.append(b)
        return out

    def muovi(self, t, dt):
        z = self.alt(t)
        x, y = self.at[0] + .2, self.at[1] + .35
        a = 2.5 * np.sin(t * 1.1) * min(1, z)
        self.p = V(x + .04 * np.sin(t * .9) * z, y, z)
        self.a = a
        R = G.giro(a, 'y')
        self.m.muovi(self.p, R)
        if self.sopra is None:
            self.sopra = self.capi()
        for c, (u, v), b in zip(self.c, self.ANGOLI, self.sopra):
            o = self.p + R @ V(u, v, .04)
            w = b - o
            n = np.linalg.norm(w) + 1e-6
            e = np.cross(V(0, 1, 0), w / n)
            e /= np.linalg.norm(e) + 1e-9
            c.muovi(o, np.stack([e, np.cross(w / n, e), w], 1))


class Ossa(Cosa):
    def fai(self):
        pass


class Pietre(Cosa):
    """le dodici pietre del memoriale"""

    def fai(self):
        n = max(1, self.q.n)
        P = K.Pezzi()
        r = np.random.default_rng(4)
        k = 0
        for riga, m in enumerate((5, 4, 2, 1)):
            for i in range(m):
                if k < n:
                    P.add('roccia', G.roccia(1.0, lin('#bfae92') * r.uniform(.8, 1.1), k, 3, .16, (.24, .20, .17)).move((self.at[0] + (i - (m - 1) / 2) * .40, self.at[1] + .5 + r.normal(0, .03), .14 + riga * .25), G.giro(r.uniform(0, 360))))
                    k += 1
        self.L.metti(P, gruppo='mobile')


class Ceste(Cosa):
    """le dodici ceste piene di pezzi avanzati"""

    def fai(self):
        n = max(1, self.q.n)
        P = K.Pezzi()
        r = np.random.default_rng(4)
        for k in range(n):
            x, y = self.at[0] + (k % 6 - 2.5) * .62, self.at[1] + .2 + (k // 6) * .60 + r.normal(0, .04)
            P += K.cesta(.25, .23).move((x, y, 0))
            for i in range(7):
                P += K.pane(.062, ['#c98a48', '#d79a55'][i % 2], i).move((x + np.cos(i * 2.4) * .12, y + np.sin(i * 2.4) * .12, .17 + .03 * (i % 3)))
        self.L.metti(P, gruppo='mobile')


class ArcaNoe(Cosa):
    """l'arca: sulle onde, oppure ferma a terra con la rampa davanti alla porta"""

    def fai(self):
        self.terra = self.L.onde is None
        P = Q.scafo_arca(1.25)
        if self.terra:
            self.p = V(self.at[0], 12.5)
            z = float(self.S.piano(self.p[0], self.p[1]))
            if 'chiusa' in self.q.ogg:                               # posata sui monti: la porta non è ancora aperta
                self.m = O.Rigido(self.L, P)
                self.m.muovi((self.p[0], self.p[1], z - .35), G.giro(-11) @ G.giro(2.5, 'x') @ G.giro(-2, 'y'))
                return
            P.add('scuro', G.scatola(1.70, .10, 2.10, '#060302', .02).move((1.25, -2.72, 1.00)))      # la porta aperta
            r = G.scatola(1.9, 5.6, .10, '#a5784c', .02).move((1.25, -5.35, .52), G.giro(10.5, 'x'))
            r.x = r.v[:, [1, 0, 2]]
            P.add('legno', r)
            for k in range(10):                                      # i traversi, perché gli animali non scivolino
                P.add('legno', G.scatola(1.8, .08, .05, '#6b4a30', .01).move((1.25, -2.95 - k * .52, 1.075 - k * .0965), G.giro(10.5, 'x')))
            for sg in (-1, 1):
                P.add('legno', G.tubo([[1.25 + sg * .95, -2.75, 1.75], [1.25 + sg * .95, -7.9, .75]], .035, lin('#7a5436'), 7), *[G.tubo([[1.25 + sg * .95, y, .2 + (y + 8) * .18], [1.25 + sg * .95, y, 2.30 + (y - .1) * .195]], .035, lin('#7a5436'), 7) for y in (-2.9, -4.5, -6.1, -7.7)])
            self.m = O.Rigido(self.L, P)
            self.m.muovi((self.p[0], self.p[1], z - .22), G.giro(-7))
        else:
            self.m = O.Rigido(self.L, P)
            self.p = V(self.at[0], 9.0)

    def muovi(self, t, dt):
        if self.terra:
            return
        x, y = self.p
        q = [self.L.quota(x + a, y, t)[0] for a in (-6, 0, 6)]
        be = np.arctan2(q[2] - q[0], 12)
        z = np.mean(q)
        self.m.muovi((x + .4 * np.sin(t * .15), y, z - 1.35), G.giro(-13 + 3 * np.sin(t * .2)) @ G.giro(-np.degrees(be), 'y') @ G.giro(3.2 * np.sin(t * .55), 'x'))


class ArcaAlleanza(Cosa):
    """l'arca portata a spalla dai sacerdoti"""

    def fai(self):
        self.m = O.Rigido(self.L, O.arca_alleanza())

    def muovi(self, t, dt):
        p, yaw, s, v = self.S.cammino(self.q, t, .8)
        self.m.muovi((p[0], p[1], self.S.piano(p[0], p[1]) + .82 + .015 * np.sin(s * 9)), G.giro(yaw))


class Bara(Cosa):
    """la bara del figlio della vedova: la portano in due, uno davanti e uno dietro, fra le stanghe; 'open' = lui si è levato a sedere"""
    ALTA = .80

    def fai(self):
        self.verso = 180.0 if self.q.f or any(v.f for v in self.S.voci if v.posa.startswith('carry')) else 0.0
        self.m = O.Rigido(self.L, O.bara(self.q.posa != 'open'))

    def dove(self, t):
        """posto, direzione, strada fatta, velocità"""
        p, yaw, s, v = self.S.cammino(self.q, t, .52)
        return p, yaw if self.q.path is not None else self.verso, s, v

    def centro(self, t):
        return V(*self.dove(t)[0][:2], 0)

    def quota(self, t):
        p, _, s, _ = self.dove(t)
        return self.S.piano(p[0], p[1]) + self.ALTA + .010 * np.sin(s * 9)

    def capo(self, t, lx):
        """dove cammina chi la porta: lx = metri dal centro, in avanti"""
        p, yaw, s, v = self.dove(t)
        a = np.radians(yaw)
        return p[0] + np.cos(a) * lx, p[1] + np.sin(a) * lx, yaw, s, v

    def muovi(self, t, dt):
        p, yaw, s, v = self.dove(t)
        self.m.muovi((p[0], p[1], self.quota(t)), G.giro(yaw))


def _legna_su_altare(s):
    return O.catasta(1.0)


def _brace(s):
    P, f = K.falo(.36, 3)
    P += O.pesce('#b08a5a', .22).move((.08, -.05, .20))
    P += O.pesce('#b08a5a', .22).move((-.10, .05, .20), G.giro(30))
    P += K.pane(.09).move((.48, .16, 0))
    P += K.pane(.09).move((.56, -.02, 0))
    return P


class Brace(Fissa):
    fa = staticmethod(_brace)

    def fai(self):
        super().fai()
        a, b = len(self.L.part), len(self.L.lampade)
        self.L.fuoco(self.at + V(0, 0, .08), .30, 2.4, 5.5, 4)
        self.pp, self.ll = self.L.part[a:], self.L.lampade[b:]
        del self.L.part[a:]

    def gira(self):
        return 0

    def part(self, t):
        o = [x for x in (f(t) for f in self.pp) if x is not None]
        return tuple(np.concatenate([np.asarray(x[i], float) for x in o]) for i in range(3)) if o else None


def _vaso(s):
    P = K.vaso(.62, 1, '#b8764a')
    P.add('paglia', G.sfera(1, '#efe2c4', 8, 14).move((0, 0, .54), None, (.24, .24, .07)))
    return P


def _orcio(s):
    P = K.vaso(.44, 0, '#c58a5a')
    P.add('oro', G.sfera(1, '#d9a23a', 7, 12).move((0, 0, .41), None, (.055, .055, .016)))
    return P


def _cespuglio(s):
    P = K.Pezzi()
    f = N.cespuglio(3, '#6f7c44', 1100, .62)
    f.v = f.v * [1, 1, 1.35]
    P.add('foglie', f)
    P.add('legno', *[N._tronco([[0, 0, 0], [.16 * np.cos(a), .16 * np.sin(a), .35], [.42 * np.cos(a), .42 * np.sin(a), .80]], .030, .010, lin('#5a4230'), a, 6) for a in range(6)])
    return P


def _calce(s):
    return K.pietrone(.30, .55, 2)


COSE = {
    'luce': Luce, 'stella': Stella, 'pecora': Bestia, 'montone': bestia('montone'), 'maiale': bestia('maiale', 'bruca'), 'leone': Leone, 'leonessa': bestia('leonessa'), 'cavallo': bestia('cavallo'), 'cavaliere': Cavaliere, 'asino': bestia('asino'), 'bue': bestia('bue'), 'cammello': bestia('cammello'), 'carro': Carro, 'barca': Imbarcazione, 'nave': Nave,
    'pietratomba': PietraTomba, 'mura': Mura, 'altare': Altare, 'fuococielo': FuocoCielo, 'vento': Vento, 'lingue': Lingue, 'spine': Spine, 'sementi': Sementi, 'uccelli': Uccelli, 'crocifissi': Crocifissi, 'porta': Porta, 'catene': Catene, 'acque': Acque, 'nuvola': Nuvola, 'gloria': Gloria, 'colomba': Volo, 'cuore': Cuore, 'carrifuoco': CarriDiFuoco, 'pescione': Pescione,
    'pesci': Pesci, 'sasso_volo': SassoVolo, 'lettere': Lettere, 'calato': Calato, 'pietre': Pietre, 'ceste': Ceste, 'arcanoe': ArcaNoe, 'arca': ArcaAlleanza, 'bara': Bara, 'brace': Brace,
    'trono': fissa(lambda s: O.trono(), 0), 'lettuccio': fissa(lambda s: K.stuoia(.95, 2.05, coperta=1).move((0, 0, 0), G.giro(90))), 'stuoia': fissa(lambda s: K.letto(.95, 2.05).move((0, 0, 0), G.giro(90))),
    'sasso': fissa(lambda s: K.pietrone(.20 * (1.9 if s.q.s > 1.2 else 1.0), .42, 5)), 'mangiatoia': fissa(lambda s: O.mangiatoia(), 0), 'legna': fissa(_legna_su_altare, 0, .84), 'ceppi': fissa(lambda s: O.ceppi(), 0),
    'statua': fissa(lambda s: O.statua(), 0), 'cisterna': fissa(lambda s: O.cisterna(), 0), 'covone': fissa(lambda s: O.covone()), 'brocca': fissa(lambda s: K.vaso(.46, 0)), 'stele': fissa(lambda s: O.stele(), 0),
    'vaso': fissa(_vaso), 'orcio': fissa(_orcio), 'tavola': fissa(lambda s: Q.tavolata(s.L, K.Pezzi()) or K.Pezzi(), 0), 'muro': fissa(lambda s: O.pannelli_muro(max(1, s.q.n)), 0),
    'roveto': Roveto, 'cespuglio': fissa(_cespuglio),
    'casaroccia': CasaRoccia, 'casarena': CasaRena, 'freccia_volo': Freccia,
}
IGNORA = {'zzz'}
