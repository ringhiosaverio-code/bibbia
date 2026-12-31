"""
I luoghi dei cartoni. Ogni ambiente nominato nei copioni ha qui la sua costruzione: cielo, luce, terreno, case, acqua, fuochi.
Si recita intorno all'origine: x da -5 a 5 (sinistra-destra), y verso il fondo, z in alto; la macchina guarda di solito verso +y.
"""
import numpy as np

from . import geo as G
from . import kit as K
from . import natura as N
from .gl import lin, norm

V = lambda *a: np.array(a, float)

LUCI = {
    # cielo: zenit, metà, orizzonte, verso il sole, nuvole chiare/scure, sotto; sole = direzione da cui viene la luce
    'alba': dict(cielo=dict(top='#3a6cb6', mid='#97b2dc', low='#ffd6a0', glo='#ffc878', cl='#ffe6cb', cd='#c4a0b6', nad='#c09a80', cover=.40, disk=1.0), astro=(-.34, .92, .10),
                 sole=(-.74, -.36, .44), col=('#ffd0a0', 2.9), su=('#8fa6d8', .58), giu=('#c98f6a', .34), aria=('#f6d2ab', .0050, 26), alone=('#ffc98a', .42), orlo=('#ffc68a', 1.5, (.30, .85, .35)), look=dict(sat=1.10, contrast=1.13, exposure=-.14)),
    'giorno': dict(cielo=dict(top='#2b6fc0', mid='#7fb5e6', low='#dcecf2', glo='#fff0cc', cl='#ffffff', cd='#aebfd8', nad='#b7a58a', cover=.42), astro=(-.55, .60, .60),
                   sole=(-.52, -.56, .70), col=('#fff0d6', 2.9), su=('#7fa8e0', .66), giu=('#c9a070', .36), aria=('#cfe0ec', .0032, 40), alone=('#fff0d0', .15), orlo=('#fff2d8', .9, (.45, .75, .45)), look=dict(sat=1.10, contrast=1.13, exposure=-.16)),
    'meriggio': dict(cielo=dict(top='#2a6fc2', mid='#79b2e6', low='#dfe9ea', glo='#fff2d2', cl='#ffffff', cd='#b9c4d4', nad='#b7a484', cover=.34), astro=(-.40, .55, .72),
                     sole=(-.42, -.50, .86), col=('#fff1d8', 2.85), su=('#86b0ea', .66), giu=('#c89c68', .32), aria=('#dbe4e6', .0040, 34), alone=('#fff0d0', .12), orlo=('#fff2d8', .9, (.4, .75, .45)), look=dict(sat=1.14, contrast=1.16, exposure=-.42)),
    'tramonto': dict(cielo=dict(top='#36508e', mid='#c08a9c', low='#ffb066', glo='#ff9a4a', cl='#ffcf9e', cd='#8f6a8c', nad='#8a6250', cover=.50, disk=.8), astro=(.40, .90, .07),
                     sole=(.64, -.48, .42), col=('#ffc898', 2.8), su=('#9a98cc', .76), giu=('#b07c62', .40), aria=('#dca48c', .0060, 24), alone=('#ff9c50', .42), orlo=('#ffa860', 1.6, (-.35, .85, .32)), look=dict(sat=1.03, contrast=1.09, exposure=.02)),
    'notte': dict(cielo=dict(top='#060d24', mid='#122250', low='#35518a', glo='#7f9ad0', cl='#4a6296', cd='#121c3e', nad='#16203a', cover=.26, stars=1.0, band=1.2), astro=(.45, .70, .50),
                  sole=(.42, -.48, .72), col=('#9ab8ff', 1.05), su=('#3f5fa8', .52), giu=('#26304e', .40), aria=('#24386a', .0060, 22), alone=('#5f7ec0', .22), orlo=('#a8c4ff', 1.25, (-.40, .82, .42)), look=dict(sat=1.06, contrast=1.06, exposure=.42)),
    'tempesta': dict(cielo=dict(top='#101a28', mid='#25364a', low='#4a6274', glo='#6a7f8e', cl='#5f7484', cd='#101824', nad='#141e28', cover=.95), astro=(.35, .70, .55),
                     sole=(.30, -.60, .70), col=('#b4cdea', 1.45), su=('#6a8bac', .85), giu=('#2f4250', .60), aria=('#3f5566', .0110, 40), alone=('#5a6e7e', .1), orlo=('#b8d0ec', 1.1, (.35, .85, .40)), look=dict(sat=1.04, contrast=1.07, exposure=.42)),
    'coperto': dict(cielo=dict(top='#5a7088', mid='#8a9aa8', low='#c4bfb2', glo='#e0d4bc', cl='#b8bcc0', cd='#5f6a78', nad='#7a7064', cover=.85), astro=(-.50, .75, .35),
                    sole=(-.55, -.50, .62), col=('#e8dcc8', 1.75), su=('#8a9ab0', .74), giu=('#7a6a58', .42), aria=('#b0aca2', .0110, 26), alone=('#d8c8a8', .1), orlo=('#e8dcc8', .7, (.4, .8, .4)), look=dict(sat=1.0, contrast=1.08, exposure=.0)),
    # interni: la luce principale è una lampada (o una finestra) in un punto
    'stanza': dict(dentro=True, faro=((-2.6, -2.3, 2.55), 112), raggio=4.6, col=('#ffe8c8', 4.4), su=('#a8b0c4', .34), giu=('#b48a62', .34), aria=('#c8b090', .0, 30), orlo=('#ffe6c0', .8, (.5, .8, .4)), look=dict(sat=1.10, contrast=1.08, exposure=.06)),
    'lucerna': dict(dentro=True, faro=((-1.9, -1.9, 2.0), 120), raggio=2.9, col=('#ffb872', 5.6), su=('#4a5a94', .30), giu=('#7a4a32', .30), aria=('#3a2c34', .0, 30), orlo=('#7f9ae0', 1.0, (.55, .75, .35)), look=dict(sat=1.10, contrast=1.06, exposure=.18)),
    'carcere': dict(dentro=True, faro=((-1.6, 1.4, 3.3), 118), raggio=3.4, col=('#cfe0ff', 4.6), su=('#5a6e9a', .34), giu=('#4a4648', .34), aria=('#2c3444', .010, 30), orlo=('#cfe0ff', 1.3, (-.5, .8, .4)), look=dict(sat=1.02, contrast=1.08, exposure=.28)),
}


class Lampade(list):
    """le luci accese: si riconoscono per identità (dentro hanno vettori, che non si confrontano)"""

    def __contains__(self, x):
        return any(y is x for y in self)

    def remove(self, x):
        for i, y in enumerate(self):
            if y is x:
                del self[i]
                return


class Luogo:
    """un ambiente costruito nel disegnatore: maglie ferme, cose che si muovono, luci, fuochi"""

    def __init__(self, gl, nome, seme=0, stile='israele'):
        self.gl, self.nome, self.seme, self.stile = gl, nome, seme, stile
        self.r = np.random.default_rng(1000 + seme)
        self.maglie, self.moto, self.part, self.lampade = [], [], [], Lampade()
        self.suolo = lambda x, y: np.zeros_like(np.asarray(x, float))
        self.interno = False
        self.limiti = (-9, 9, -14, 7)       # dove può stare la macchina
        self.posti = {}
        self.suoni = []
        self.vento = .25
        self.bagnato = 0.0
        self.onde = None
        self.tinta_luce('giorno')

    # --- luce ---
    def tinta_luce(self, nome, **k):
        L = {**LUCI[nome], **k}
        self.L, self.ora = L, nome
        self.interno = bool(L.get('dentro'))
        if 'cielo' in L:
            c = dict(L['cielo'])
            sd = norm(V(*L['astro']))
            q = dict(top='#2b6fc0', mid='#7fb5e6', low='#dcecf2', glo='#fff0cc', cl='#ffffff', cd='#aebfd8', nad='#b7a58a')
            q.update({a: b for a, b in c.items() if isinstance(b, str)})
            self.cielo = dict(sundir=sd, cover=c.get('cover', .4), stars=c.get('stars', 0.0), seed=1.0 + (self.seme % 13) * 1.37, disk=c.get('disk', 0.0), band=c.get('band', 0.0), **{a: lin(b) for a, b in q.items()})
        else:
            self.cielo = dict(sundir=V(0, 0, 1), cover=0.0, stars=0.0, seed=1.0, disk=0.0, band=0.0, **{a: lin(b) for a, b in dict(top='#1a1614', mid='#1a1614', low='#1a1614', glo='#1a1614', cl='#1a1614', cd='#1a1614', nad='#1a1614').items()})
            if L.get('fuori'):
                self.cielo.update({a: lin(b) for a, b in L['fuori'].items() if isinstance(b, str)}, **{a: b for a, b in L['fuori'].items() if not isinstance(b, str)})
        return self

    def dipingi_cielo(self):
        gl = self.gl
        gl.full('cielo', gl.skyf, **self.cielo)
        gl.sky.build_mipmaps()

    def luce(self, t, fuoco=(0, 0, .9), r=3.0, lampo=0.0, chiave=None, schiarita=None):
        """luce del fotogramma; fuoco = centro della scena recitata, r = raggio dell'ombra fitta;
        chiave = (azimut, altezza) da cui illuminare il volto nei piani stretti; schiarita = (punto, forza) luce morbida vicino alla macchina"""
        L = self.L
        c, k = L['col']
        a, d, h = L['aria']
        o, ow, od = L['orlo']
        q = dict(color=lin(c) * k, up=lin(L['su'][0]) * L['su'][1], down=lin(L['giu'][0]) * L['giu'][1], fog=lin(a), dens=d, fogh=h, rim=lin(o) * ow, rimd=od, line=L.get('riga', .80), soft=L.get('morbido', .58), wet=self.bagnato, flash=lampo, ao=L.get('ao', 1.0))
        if 'alone' in L:
            q['glow'] = lin(L['alone'][0]) * L['alone'][1]
        R = L.get('R', 26.0)
        if self.interno:
            p, ap = L['faro']
            if chiave is not None:                       # la lampada si sposta quanto basta per dare luce al volto
                a, e = np.radians(chiave[0]), np.radians(chiave[1])
                dd = np.clip(np.linalg.norm(V(*p) - V(*fuoco)), 1.9, 4.2)
                p = V(*fuoco) + V(np.cos(a) * np.cos(e), np.sin(a) * np.cos(e), np.sin(e)) * dd
                m = self.limiti                              # sempre dentro la stanza: fuori la coprirebbero i muri
                p = (float(np.clip(p[0], m[0] + .15, m[1] - .15)), float(np.clip(p[1], m[2] + .15, m[3] - .15)), float(min(p[2], getattr(self, 'alto', 2.75) - .1)))
            q.update(dir=norm(V(*p) - V(*fuoco)), spot=(V(*p), ap), spotk=1.0, bend=L['raggio'], focus=(V(0, .3, .3), V(0, .3, .3)))
        else:
            so = norm(V(*L['sole']))
            if chiave is not None:
                a, e = np.radians(chiave[0]), np.radians(chiave[1])
                so = V(np.cos(a) * np.cos(e), np.sin(a) * np.cos(e), np.sin(e))
            q.update(dir=so, focus=(V(*fuoco), V(*L.get('centro', (0, 3, 0)))), r=r, R=R)
        pts = []
        for l in self.lampade:
            f = 1.0
            if l.get('trema', 0):
                f = 1 + l['trema'] * (.5 * np.sin(t * 11.3 + l['fase']) + .3 * np.sin(t * 17.9 + l['fase'] * 2) + .35 * np.sin(t * 5.1 + l['fase'] * 3))
            k = l.get('k', 1.0) if not callable(l.get('k')) else l['k'](t)
            if k > .002:
                pts.append(dict(at=V(*l['at']), color=lin(l['c']) * l['f'] * f * k, r=l.get('r', 6.0)))
        n = 4
        fill = []
        if schiarita is not None:
            fill = [dict(at=V(*schiarita[0]), color=(lin(c) * .7 + .3) * schiarita[1], r=schiarita[2] if len(schiarita) > 2 else 5.0)]
            n = 3
        q['points'] = sorted(pts, key=lambda p: np.linalg.norm(p['at'] - V(*fuoco)) - .25 * np.sum(p['color']))[:n] + fill
        return q

    # --- costruzione ---
    def metti(self, P, gruppo='fermo', una=False, ombra=True, **uni):
        """mette in scena dei pezzi (già in coordinate del mondo)"""
        if isinstance(P, G.Forma):
            raise TypeError('serve un insieme di pezzi')
        for mat, f in P.uniti().items():
            prog, u = K.MAT[mat]
            sh = ombra and mat not in ('luce',)
            m = self.gl.mesh(prog, f.v, f.n, f.t, np.concatenate([f.c, f.ao[:, None]], 1), tex=f.x if prog == 'legno' else f.v, uni={**u, **uni}, group=gruppo, una=una, shadow=sh, name=f'{self.nome}-{mat}')
            self.maglie.append(m)
        return self

    def forma(self, f, mat, gruppo='fermo', ombra=True, inst=None, uni=None, **k):
        prog, u = K.MAT.get(mat, (mat, {}))
        ao = getattr(f, 'ao', np.ones(len(f.v)))
        m = self.gl.mesh(prog, f.v, f.n, f.t, np.concatenate([f.c, ao[:, None]], 1), tex=f.x if prog == 'legno' else f.v, uni={**u, **(uni or {})}, group=gruppo, shadow=ombra, inst=inst, name=f'{self.nome}-{mat}', **k)
        self.maglie.append(m)
        return m

    def copie(self, P, M, ombra=True):
        """le stesse forme ripetute con le matrici M"""
        for mat, f in P.uniti().items():
            self.forma(f, mat, inst=M, ombra=ombra)
        return self

    def terra(self, h, c0='#a67c48', c1='#8a6538', c2='#c6a26c', pth=(0, 0, 1.6, 0), pang=0.0, ripple=0.0, rough=.95, scale=1.0, near=9.0, far=240.0, n=130, y0=-34.0, mare=None):
        self.suolo = h
        def smorza(c):                                    # la terra non deve brillare più dei volti
            c = lin(c) * .74
            l = float(c @ np.array([.2126, .7152, .0722]))
            return l + (c - l) * .80
        c0, c1, c2 = smorza(c0), smorza(c1), smorza(c2)
        f = N.terreno(h, near, far, n, y0)
        self.maglie.append(self.gl.mesh('terra', f.v, f.n, f.t, (1, 1, 1), uni=dict(c0=lin(c0), c1=lin(c1), c2=lin(c2), pth=pth, pang=pang, scale=scale, ripple=ripple, rough=rough), group='fermo', shadow=False, name='terra'))
        return self

    def alberi(self, forme, pos, scala=(.8, 1.25), seed=0, vento=.6):
        """forme = lista di (tronco, foglie); le posizioni si dividono fra le varianti; lontano bastano poche foglie più grandi"""
        pos = np.asarray(pos, float).reshape(-1, 3)
        if callable(forme):
            d = np.hypot(pos[:, 0], pos[:, 1] + 6)
            self.alberi(forme(1.0), pos[d < 17], scala, seed, vento)
            self.alberi(forme(.30), pos[(d >= 17) & (d < 38)], scala, seed + 31, vento)
            return self.alberi(forme(.12)[:1], pos[d >= 38], scala, seed + 57, vento)
        for i, (a, b) in enumerate(forme):
            q = pos[i::len(forme)]
            if len(q):
                M = N.matrici(q, scala, None, .02, seed + i)
                self.forma(a, 'liscio', inst=M, uni=dict(rough=.95, grain=.7, relief=.05, scale=3.0))
                M2 = M.copy()
                M2[:, 15] = vento
                self.forma(b, 'foglie', inst=M2)
        return self

    def erba(self, n, area, c='#8a8a4a', h=.20, seed=0, vuoto=None, vento=1.0, scala=(.7, 1.4), lame=9):
        p = N.sparsi(n, area, seed, vuoto, self.suolo)
        # più fitta in primo piano
        self.forma(N.ciuffo(seed, lame, h, c), 'foglie', inst=N.matrici(p, scala, None, .12, seed, None, vento), ombra=False)
        return self

    def sassi(self, n, area, c='#b09a78', r=(.05, .30), seed=0, vuoto=None):
        p = N.sparsi(n, area, seed + 50, vuoto, self.suolo)
        for k in range(3):
            q = p[k::3]
            if len(q):
                self.forma(G.roccia(1.0, c, seed * 7 + k, 2, .24, (1, .9, .62)), 'roccia', inst=N.matrici(q, r, None, .10, seed + k))
        return self

    def fuoco(self, at, dim=.5, luce=3.2, r=7.0, n=5, fumo=True, c='#ff9a4a', scintille=True, on=None):
        """fiamme, scintille, fumo e luce tremolante. on(t) = forza da 0 a 1"""
        at = V(*at)
        s = self.r.uniform(0, 9, (n, 3))
        rg = np.random.default_rng(int(abs(at[0] * 97 + at[1] * 31)) + 5)
        off = rg.normal(0, .16, (n, 2)) * dim
        sp = rg.uniform(0, 1, (12, 4))
        on = on or (lambda t: 1.0)

        def p(t):
            k = on(t)
            if k < .01:
                return None
            c0, ss, kk = [], [], []
            for i in range(n):
                w = dim * (.85 + .3 * np.sin(t * 7 + s[i, 0])) * (1 if i else 1.25) * k
                c0.append([at[0] + off[i, 0], at[1] + off[i, 1], at[2], 1]), ss.append([w * .85, w * 1.75, .06 * np.sin(t * 5 + i), s[i, 1] * .1]), kk.append([2.6, 2.2, 2.0, 1.0])
            c0.append([*at[:2], at[2] + dim * .5, 0]), ss.append([dim * 5, dim * 5, 0, 0]), kk.append([.55 * k, .22 * k, .07 * k, .55])
            if scintille and dim > .18:
                for q in sp:
                    a = (t * (.35 + .3 * q[0]) + q[1]) % 1
                    c0.append([at[0] + (q[2] - .5) * dim + .25 * np.sin(t * 2 + q[3] * 9) * a, at[1] + (q[3] - .5) * dim, at[2] + dim * .6 + a * dim * 3.2, 3])
                    ss.append([.022, .022, 0, 0]), kk.append([4.5 * (1 - a) * k, 1.9 * (1 - a) * k, .5 * (1 - a) * k, 1])
            if fumo and dim > .25:
                for i in range(4):
                    a = (t * .16 + i / 4) % 1
                    c0.append([at[0] + .35 * a * dim * np.sin(i), at[1], at[2] + dim * 1.5 + a * dim * 3.4, 2])
                    ss.append([dim * (.8 + 2.2 * a), dim * (.8 + 2.2 * a), i, i * .3 + 1]), kk.append([.10, .09, .09, .22 * np.sin(np.pi * a) * k])
            return np.array(c0), np.array(ss), np.array(kk)
        self.part.append(p)
        if luce:
            self.lampade.append(dict(at=at + V(0, -.12, dim * .8), c=c, f=luce, r=r, trema=.14, fase=float(s[0, 0]), k=on))
        return self

    def fiammella(self, at, luce=1.1, r=4.5, dim=.055):
        at = V(*at)
        ph = float(self.r.uniform(0, 9))
        self.part.append(lambda t: (np.array([[*at, 1], [at[0], at[1], at[2] + dim, 0]]), np.array([[dim * 1.1, dim * (2.5 + .25 * np.sin(t * 9 + ph)), .05 * np.sin(t * 4 + ph), ph], [dim * 9, dim * 9, 0, 0]]), np.array([[3.4, 2.8, 2.2, 1], [.60, .30, .10, .55]])))
        if luce:
            self.lampade.append(dict(at=at + V(0, -.06, dim * 1.4), c='#ffa75c', f=luce, r=r, trema=.09, fase=ph))
        return self

    def polvere(self, n=60, area=(-4, 4, -3, 4, .2, 2.8), c=(1.0, .85, .6), k=.35, d=.012, giu=.03):
        """pulviscolo che danza nella luce"""
        r = np.random.default_rng(self.seme + 3)
        q = r.uniform(0, 1, (n, 6))

        def p(t):
            x = area[0] + (area[1] - area[0]) * ((q[:, 0] + t * .006 * (q[:, 3] - .3)) % 1)
            y = area[2] + (area[3] - area[2]) * q[:, 1]
            z = area[4] + (area[5] - area[4]) * ((q[:, 2] - t * giu * .2 * (.4 + q[:, 4]) + .02 * np.sin(t * .7 + q[:, 5] * 9)) % 1)
            a = .5 + .5 * np.sin(t * (.6 + q[:, 3]) + q[:, 5] * 20)
            return np.stack([x, y, z, np.full(n, 3.0)], 1), np.stack([d * (.6 + q[:, 4]), d * (.6 + q[:, 4]), 0 * x, 0 * x], 1), np.concatenate([np.tile(np.array(c) * 1.6, (n, 1)) * (k * a)[:, None], np.ones((n, 1))], 1)
        self.part.append(p)
        return self

    def raggio(self, a, larg=1.6, lung=5.0, c=(1.0, .86, .6), k=.20, rot=-.35, on=None):
        """fascio di luce obliquo (da una finestra, fra le nuvole, fra i rami)"""
        a = V(*a)
        self.part.append(lambda t: (np.array([[*a, 4]]), np.array([[larg, lung, rot, a[0]]]), np.array([[*(np.array(c) * k * (1 if on is None else on(t))), 1.0]])))
        return self

    def acqua(self, z=0.0, area=(-120, 120, -30, 200), mare=.35, vento_=(.6, .8), fondo='#123f5e', basso='#4a9aa0', schiuma=.8, fine=1.0, prof=None, n=150, lung=(1.2, 26.0), y_near=None, seed=3, varco=False):
        """specchio d'acqua vivo; prof(x, y) = profondità in metri (0 = riva)"""
        x0, x1, y0, y1 = area
        u = np.linspace(-1, 1, n)
        X = np.sinh(u * 3.4) / np.sinh(3.4)
        X = np.where(X < 0, -X * x0, X * x1) if x0 < 0 < x1 else np.linspace(x0, x1, n)
        w = np.linspace(0, 1, n + 30)
        Y = y0 + (y1 - y0) * (np.exp(w * 3.4) - 1) / (np.exp(3.4) - 1) if y1 - y0 > 60 else np.linspace(y0, y1, n + 30)
        x, y = np.meshgrid(X, Y, indexing='ij')
        f = G.telo(np.stack([x, y, 0 * x + z], -1))
        f.t = f.t[:, ::-1]
        if varco:                                    # due metà che si toccano in mezzo: il mare può aprirsi
            q = np.sign(f.v[:, 0])
            f.v[np.abs(f.v[:, 0]) < np.abs(X).min() * 1.01, 0] *= 1e-4
            f.t = f.t[q[f.t].min(1) == q[f.t].max(1)]
        f.n = np.tile([0, 0, 1.0], (len(f.v), 1))
        d = np.ones(len(f.v)) if prof is None else np.clip(prof(f.v[:, 0], f.v[:, 1]) / 1.6, 0, 1)
        r = np.random.default_rng(seed)
        W = np.zeros((10, 4))
        d0 = np.arctan2(vento_[1], vento_[0])
        for i in range(10):
            l = lung[0] * (lung[1] / lung[0]) ** (i / 9)
            a = d0 + r.normal(0, .55)
            W[i] = [np.cos(a), np.sin(a), .030 * l ** .92, l]
        self.onde, self.mare, self.pelo = W, mare, z
        m = self.gl.mesh('acqua', f.v, f.n, f.t, np.concatenate([np.ones((len(f.v), 3)), d[:, None]], 1), uni=dict(onda=W, mare=mare, fondo=lin(fondo), basso=lin(basso), schiuma=schiuma, fine=fine, scafi=np.zeros((9, 4)), misure=np.zeros((3, 4))), group='fermo', shadow=False, vert='onde', name='acqua')
        m.sphere = None
        self.specchi = getattr(self, 'specchi', []) + [m]
        self.maglie.append(m)
        return m

    def quota(self, x, y, t):
        """altezza dell'acqua e inclinazione in un punto: ci galleggiano barche e persone"""
        if self.onde is None:
            return 0.0, V(0, 0, 1)
        d, A, l = self.onde[:, :2], self.onde[:, 2] * self.mare, self.onde[:, 3]
        k = 2 * np.pi / l
        f = (d @ V(x, y)) * k - np.sqrt(9.81 * k) * t * .82 + np.arange(10) * 1.7
        z = (A * np.sin(f)).sum()
        s = (d * (k * A * np.cos(f))[:, None]).sum(0)
        return self.pelo + z, norm(V(-s[0], -s[1], 1))

    # --- a ogni fotogramma ---
    def aggiorna(self, t, dt=1 / 24):
        for f in self.moto:
            f(t, dt)

    def particelle(self, t, extra=()):
        out = [q for q in ((f(t) if callable(f) else f) for f in [*self.part, *extra]) if q is not None]
        if out:
            self.gl.particelle(*(np.concatenate([np.asarray(o[i], float) for o in out]) for i in range(3)))

    def mostra(self, on):
        for m in self.maglie:
            m.visible = on
        self.gl.sm_still = False

    def butta(self):
        for m in self.maglie:
            if m in self.gl.items:
                self.gl.drop(m)
        self.maglie = []
        self.gl.sm_still = False


REG = {}


def luogo(*nomi):
    def d(f):
        for n in nomi:
            REG[n] = f
        return f
    return d


def costruisci(gl, nome, seme=0, stile='israele', vuole=None):
    L = Luogo(gl, nome, seme, stile)
    L.vuole = vuole                                              # la luce chiesta dalla regia: serve a chi dipinge ciò che si vede fuori
    REG[nome](L)
    L.dipingi_cielo()
    return L


# ---------------------------------------------------------------------------------------------------------------- aperti
STRADA = [(0, -1, 7.5, 6.5)]            # ellisse da lasciare libera per la recitazione (x, y, rx, ry)


def campagna(L, luce='giorno', c0='#9c8a4e', c1='#76803f', c2='#cbb07c', alto=9, seme=0, sentiero=(0, .10, 1.5, .9), ulivi=16, cipressi=6, querce=0, palme=0, erba=900, erbac='#8f9a4c', sassi=60, monti=('#8a93b0', 90, 620), valle=0.0, muretti=True, fiori=0, piano=(9, 6), cespugli=26, verde=0.0):
    """colline con ulivi, cipressi, muretti a secco e un sentiero"""
    L.tinta_luce(luce)
    h = N.rilievo(piano, alto, seme, .040, .22, valle)
    L.terra(h, c0, c1, c2, pth=sentiero)
    vuoto = [(0, -1.5, 8.0, 5.0), (0, -16, 5.5, 13)]
    if ulivi:
        L.alberi(lambda q: [N.ulivo(seme + k, int(1900 * q)) for k in range(3)], N.sparsi(ulivi, (-46, 46, 4.5, 64), seme, vuoto, h, 3.2), seed=seme)
    if querce:
        L.alberi(lambda q: [N.quercia(seme + k, int(2400 * q)) for k in range(2)], N.sparsi(querce, (-50, 50, 5, 70), seme + 9, vuoto, h, 5), seed=seme)
    if cipressi:
        L.alberi(lambda q: [N.cipresso(seme, n=int(2400 * q))], N.sparsi(cipressi, (-38, 38, 9, 60), seme + 4, vuoto, h, 2.5), seed=seme, vento=.15)
    if palme:
        L.alberi([N.palma(seme + k) for k in range(2)], N.sparsi(palme, (-34, 34, 5, 46), seme + 6, vuoto, h, 3), seed=seme, vento=.10)
    if cespugli:
        f = N.cespuglio(seme, erbac)
        L.forma(f, 'foglie', inst=N.matrici(N.sparsi(cespugli, (-30, 30, 1, 40), seme + 2, [(0, -1.5, 6.0, 4.2), (0, -16, 5.5, 13)], h), (.6, 1.6), None, .05, seme, None, .3))
    if erba:
        L.erba(int(erba * .55), (-9, 9, -6, 8), erbac, .17, seme, [(0, -.5, 4.6, 2.6)] if sentiero[3] else None)
        L.erba(int(erba * .45), (-24, 24, 5, 34), erbac, .30, seme + 1)
    if sassi:
        L.sassi(sassi, (-16, 16, -5, 26), '#bba687', (.04, .22), seme, [(0, -1.0, 5.2, 3.2)])
        L.sassi(9, (-26, 26, 7, 40), '#b09c80', (.5, 1.5), seme + 1)
    if muretti:
        M = np.concatenate([K.muretto((-15, 6.2), (-3.4, 7.0), .72, seme=seme), K.muretto((4.4, 7.0), (17, 5.6), .72, seme=seme + 1)])
        M[:, 11] += h(M[:, 3], M[:, 7])
        L.forma(G.roccia(1.0, '#bfab8a', seme, 2, .22, (1, .85, .66)), 'roccia', inst=M)
    if fiori:
        for k, c in enumerate(('#e8d25a', '#d8604a', '#f2ede0')):
            f = G.unisci(*[G.sfera(1, c, 4, 6).move((np.cos(a) * .018, np.sin(a) * .018, .19), None, (.020, .020, .010)) for a in range(0, 6)], G.sfera(1, '#c98a2a', 4, 6).move((0, 0, .195), None, .010))
            L.forma(f, 'liscio', inst=N.matrici(N.sparsi(fiori, (-9, 9, -5, 10), seme + 20 + k, None, h), (.7, 1.5), None, .15, seme + k, None, 1.0), ombra=False)
    if monti:
        f = N.monti(monti[2], monti[1], seme + 2, monti[0])
        L.forma(f, 'liscio', uni=dict(rough=.97, grain=.25, relief=.0, scale=.05), ombra=False)
    return h


def ombra_b(f):
    return K.ombra_base(f, 2.0, .35)


def paese(L, h, dove=(18, 60), n=26, seme=0, larg=26, c=None, luci=None):
    """villaggio in lontananza sul pendio"""
    r = np.random.default_rng(seme)
    P = Pezzi_lontani(seme, luci)
    for i, q in enumerate(P):
        p = np.stack([dove[0] + r.normal(0, larg * .33, n // 3), dove[1] + r.normal(0, larg * .28, n // 3), np.zeros(n // 3)], 1)
        p[:, 2] = h(p[:, 0], p[:, 1]) - .3
        L.copie(q, N.matrici(p, (1.0, 1.7), r.uniform(-30, 30, n // 3), 0, seme + i), ombra=False)


def Pezzi_lontani(seme, luci=None):
    out = []
    for k in range(3):
        w, d, h = [(4, 4, 3), (3.2, 4.5, 4.4), (5, 3.6, 2.8)][k]
        P = K.Pezzi().add('intonaco', G.scatola(w, d, h, K.PIETRE[(seme + k) % 7], .06), G.scatola(w + .1, d + .1, .25, K.PIETRE[(seme + k + 1) % 7], .04).move((0, 0, h)))
        for x in (-w * .25, w * .22):
            P.add('luce' if luci else 'scuro', G.scatola(.45, .06, .7, '#ffb65c' if luci else '#4a382c').move((x, -d / 2 - .01, h * .48)))
        P.add('scuro', G.scatola(.8, .06, 1.6, '#4a382c').move((0, -d / 2 - .01, 0)))
        out.append(P)
    return out


@luogo('dawn')
def _dawn(L):
    """l'ora del messaggio: colline all'alba, ogni storia con il suo paesaggio"""
    s = L.seme
    k = s % 5
    if k == 0:
        h = campagna(L, 'alba', '#a3945a', '#7d8446', '#dcc08a', 10, s, (0, .10, 1.5, .85), 18, 7, erbac='#a0a254', fiori=60)
    elif k == 1:
        h = campagna(L, 'alba', '#8f9450', '#6d8040', '#d8bd88', 12, s, (.4, -.12, 1.4, .8), 6, 12, querce=7, erbac='#98a850', fiori=110, valle=5)
    elif k == 2:
        h = campagna(L, 'alba', '#c2a05c', '#a8874a', '#e0c490', 8, s, (0, .05, 1.3, .8), 10, 3, palme=6, erba=700, erbac='#c0a860', fiori=20, muretti=False)
    elif k == 3:
        h = campagna(L, 'alba', '#96904e', '#7a8444', '#d9be88', 7, s, (-.3, .2, 1.4, .85), 12, 9, erbac='#9aa252', fiori=80)
        paese(L, h, (-17, 46), 27, s)
    else:
        riva(L, 'alba')
        return
    L.raggio((-6, 30, 9), 9, 26, (1.0, .78, .5), .10, -.5)
    L.polvere(50, k=.5)
    L.suoni = ['uccelli', 'brezza']


@luogo('path', 'touch')
def _path(L):
    s = L.seme
    st = L.stile
    ora = 'giorno' if s % 3 else 'meriggio'
    h = campagna(L, ora, '#b09a5c', '#8a8a48', '#dcc394', 9, s, (0, .16 if s % 2 else -.14, 1.9, 1.0), 20, 8, querce=3 if s % 2 else 0, palme=5 if s % 3 == 0 else 0, erba=900, erbac='#98a052', fiori=30)
    paese(L, h, (22 if s % 2 else -24, 66), 30, s)
    L.suoni = ['uccelli', 'brezza', 'cicale' if ora == 'meriggio' else 'brezza']


@luogo('field')
def _field(L):
    s = L.seme
    h = campagna(L, 'giorno', '#c9a34e', '#b08a3e', '#d8bd84', 8, s, (0, .05, 1.8, .9), 7, 5, erba=200, erbac='#c0a24a', sassi=20, muretti=False, cespugli=8)
    for k in range(3):
        a = N.spiga(s + k)
        p = N.sparsi(620, (-15, 15, 2.6, 15), s + k * 3, None, h)
        p = np.concatenate([p, N.sparsi(150, (-12, -4.6, -4, 3), s + k * 5 + 1, None, h), N.sparsi(150, (4.6, 12, -4, 3), s + k * 7 + 2, None, h)])
        L.forma(a, 'foglie', inst=N.matrici(p, (.85, 1.15), None, .05, s + k, None, 1.2), ombra=k == 0)
    L.suoni = ['cicale', 'brezza']


@luogo('garden', 'olive')
def _garden(L):
    s = L.seme
    h = campagna(L, 'alba', '#7d9048', '#5f7a3a', '#d6bf92', 6, s, (0, .06, 1.2, .9), 14, 9, querce=3, erba=1300, erbac='#86a048', fiori=220, sassi=30, cespugli=46)
    L.raggio((3, 10, 5), 5, 14, (1.0, .82, .55), .16, .5)
    L.polvere(60, k=.6)
    L.suoni = ['uccelli']


@luogo('flock', 'bush', 'shepherds')
def _flock(L):
    s = L.seme
    n = L.nome
    if n == 'shepherds':
        h = campagna(L, 'notte', '#6f7a48', '#54633a', '#9a8a68', 9, s, (0, .1, 1.4, .3), 12, 4, erba=900, erbac='#76864c', fiori=0)
        L.fuoco((2.3, .9, .08), .42, 3.4, 7)
        P, f = K.falo(.40, s)
        L.metti(P.move((2.3, .9, 0)))
        paese(L, h, (-16, 44), 21, s, luci=True)
        L.suoni = ['grilli', 'fuoco']
        pecore_intorno(L, h, s, True)
    elif n == 'bush':
        L.tinta_luce('tramonto')
        h = campagna(L, 'tramonto', '#a8794e', '#8f6440', '#c99a68', 24, s, (0, 0, 1.4, 0), 0, 0, erba=160, erbac='#a88a4e', sassi=140, muretti=False, cespugli=10, monti=('#7d5a62', 230, 420), piano=(8, 5))
        L.sassi(26, (-22, 22, 6, 30), '#a87e5c', (.6, 2.4), s + 3)
        roveto(L, (2.6, 1.6, 0))
        L.posti['fulcro'] = (2.6, 1.6, .85, 1.0)
        L.suoni = ['vento']
    else:
        h = campagna(L, 'giorno', '#8f9c4c', '#74883e', '#cdb482', 9, s, (0, .1, 1.4, .3), 9, 3, querce=3, erba=1500, erbac='#8ea84c', fiori=90, sassi=40)
        L.suoni = ['uccelli', 'pecore', 'brezza']
        pecore_intorno(L, h, s)


def pecore_intorno(L, h, s, notte=False):
    """il gregge al pascolo dietro ai personaggi e ai lati; di notte quasi tutte sono accucciate"""
    from .animali import gregge, occupato
    r = np.random.default_rng(s + 40)
    libero = occupato(L, h)
    vive = []
    for x, y, yaw, posa in ((-5.2, 4.6, 24, 'bruca'), (-3.3, 5.7, 160, 'giace' if notte else 'sta'), (4.3, 5.0, 200, 'giace' if notte else 'bruca'), (6.0, 5.9, 150, 'giace' if notte else 'sta'), (.9, 6.0, 10, 'giace' if notte else 'bruca'), (-6.9, 2.6, -18, 'giace' if notte else 'bruca')):
        for k in range(60):                                       # il posto libero più vicino a quello scelto
            a, q = k * 2.4, .20 * np.sqrt(k)
            X, Y = x + np.cos(a) * q, y + np.sin(a) * q
            if libero(X, Y) > .62 and all(np.hypot(X - v[0], Y - v[1]) > 1.5 for v in vive):
                vive.append((X, Y, yaw, posa))
                break
    P = []
    for _ in range(900):
        x, y = r.uniform(-15, 15), 6.5 + 17 * r.uniform() ** 1.4
        if len(P) < 36 and not (abs(x) < 1.5 and r.uniform() < .5) and libero(x, y) > .60 and all(np.hypot(x - a, (y - b) * 1.2) > 1.7 for a, b in P) and all(np.hypot(x - v[0], y - v[1]) > 1.8 for v in vive):
            P.append((x, y))
    gregge(L, h, vive, P, s, pose=('giace', 'giace', 'sta') if notte else ('bruca', 'bruca', 'sta'))


def roveto(L, at, on=None):
    """il roveto che arde e non si consuma"""
    x, y, _ = at
    f = N.cespuglio(5, '#6f8040', 1500, .95)
    f.v = f.v * [1, 1, 1.25]
    tr = [N._tronco([[0, 0, 0], [.25 * np.cos(a), .25 * np.sin(a), .5], [.6 * np.cos(a), .6 * np.sin(a), 1.15]], .045, .015, lin('#5a4230'), a, 6) for a in range(6)]
    g = f.move((x, y, 0))
    g.ao = f.ao
    L.forma(g, 'foglie')
    L.metti(K.Pezzi().add('legno', *[q.move((x, y, 0)) for q in tr]))
    for i, (dx, dz, d) in enumerate(((-.45, .30, .55), (0, .55, .75), (.45, .30, .55), (-.2, .95, .5), (.25, 1.0, .5))):
        L.fuoco((x + dx, y - .15 + .1 * (i % 2), dz), d, 4.6 if i == 1 else 0, 10, 4, fumo=False, on=on)


@luogo('desert', 'broom', 'ashes', 'rephidim', 'manna', 'bones', 'mountain')
def _desert(L):
    s, n = L.seme, L.nome
    ora = {'broom': 'tramonto', 'ashes': 'coperto', 'manna': 'alba', 'bones': 'coperto', 'rephidim': 'giorno', 'mountain': 'alba' if s % 2 else 'coperto'}.get(n, ['meriggio', 'tramonto', 'giorno'][s % 3])
    L.tinta_luce(ora)
    dune = n == 'desert' and s % 2 == 0
    h0 = N.rilievo((8, 5), 7 if dune else 13, s, .034 if dune else .055, .20, 0 if dune else 4.0)
    h = h0 if n != 'rephidim' else (lambda x, y: h0(x, y) * .4 - 13 * np.clip((np.asarray(y, float) - 3.2) / 15, 0, 1) ** 1.15)
    c = dict(meriggio=('#d3a765', '#b98a4c', '#e2bf84'), tramonto=('#bf9468', '#a07a56', '#d2ae82'), giorno=('#cfa468', '#b3854c', '#dfbb82'), alba=('#cda473', '#b08454', '#e2c092'), coperto=('#a8977e', '#8c7c68', '#bfae94'))[ora]
    if n == 'ashes':
        c = ('#8f867c', '#6f675f', '#a39a8e')
    L.terra(h, *c, pth=(0, .12, 1.7, .45 if n in ('desert', 'rephidim') else 0), ripple=1.0 if dune else .25)
    L.sassi(110, (-18, 18, -6, 26), c[0], (.03, .20), s, [(0, -1, 4.6, 2.8)])
    # rocce alte ai lati e in fondo
    if not dune:
        p = np.concatenate([N.sparsi(10, (-34, -8, 5, 40), s, None, h, 3), N.sparsi(10, (8, 34, 5, 40), s + 1, None, h, 3)])
        for k in range(2):
            L.forma(rupe(s + k, {'coperto': '#a08c76'}.get(ora, '#c08f64')), 'roccia', inst=N.matrici(p[k::2], (1.4, 4.2), None, .10, s + k))
    f = N.monti(480, 150 if n in ('mountain', 'rephidim', 'broom') else 90, s + 3, {'meriggio': '#b59a86', 'tramonto': '#8a6478', 'giorno': '#a89a9c', 'alba': '#a58a9c', 'coperto': '#8a8a8c'}[ora])
    L.forma(f, 'liscio', uni=dict(rough=.97, grain=.25, relief=.0, scale=.05), ombra=False)
    L.forma(N.cespuglio(s, '#8f8a4e', 260), 'foglie', inst=N.matrici(N.sparsi(24, (-20, 20, -3, 30), s + 2, [(0, -1, 5.5, 3.2)], h), (.4, 1.1), None, .08, s, None, .5))
    L.erba(220, (-14, 14, -5, 20), '#b09a58', .20, s, [(0, -1, 4.5, 2.4)])
    if n == 'broom':
        ginestra(L, (1.4, .9, 0))
    if n == 'manna':
        r = np.random.default_rng(s)
        p = N.sparsi(2600, (-9, 9, -6, 10), s + 7, None, h)
        L.forma(G.sfera(1, '#fbf4e2', 4, 6).move((0, 0, .012), None, (.022, .022, .012)), 'liscio', inst=N.matrici(p, (.6, 1.5), None, 0, s), ombra=False)
        accampamento(L, h, s)
    if n == 'rephidim':
        battaglia_lontana(L, h, s)
    if n == 'bones':
        ossa(L, h, s)
    if n == 'ashes':
        mucchio(L, (.3, .6), s)
        for k, x in enumerate((-3.2, 3.6)):
            L.part.append(fumo((x, 2.4 + k, .2), .7, seme=k))
    L.vento = .5
    L.suoni = {'ashes': ['vento'], 'bones': ['vento'], 'mountain': ['vento forte'], 'manna': ['brezza', 'uccelli']}.get(n, ['vento'])


def rupe(seed, c):
    """gruppo di rocce spaccate, più alte che larghe"""
    r = np.random.default_rng(seed)
    out = []
    for i in range(5):
        q = G.roccia(1.0, lin(c) * r.uniform(.85, 1.08), seed * 5 + i, 3, .10, (r.uniform(.45, .8), r.uniform(.4, .7), r.uniform(.6, 1.35)))
        q.v = np.sign(q.v) * np.abs(q.v) ** .82
        q = G.Forma(q.v, q.t, None, q.c, smooth=False)
        out.append(q.move((r.uniform(-.8, .8), r.uniform(-.5, .5), r.uniform(-.1, .35)), G.giro(r.uniform(0, 360)) @ G.giro(r.uniform(-14, 14), 'x')))
    f = G.unisci(*out)
    f.ao = np.clip(.55 + f.v[:, 2] * .5, .5, 1)
    return f


def fumo(at, dim=.8, c=(.30, .28, .27), k=.30, seme=0, alto=4.5, on=None, n=8):
    at = V(*at)

    def p(t):
        o = 1.0 if on is None else on(t)
        if o < .01:
            return None
        a = (t * .07 + np.arange(n) / n + seme * .13) % 1
        s = dim * (.6 + 2.4 * a)
        z = at[2] + a * alto
        x = at[0] + np.sin(a * 4 + seme) * .4 * a * alto * .35 + a * a * alto * .22
        return np.stack([x, np.full(n, at[1]), z, np.full(n, 2.0)], 1), np.stack([s, s, np.arange(n) * 1.0, np.arange(n) * .37 + seme], 1), np.concatenate([np.tile(np.array(c), (n, 1)), (k * o * np.sin(np.pi * a) ** .8)[:, None]], 1)
    return p


def ginestra(L, at):
    x, y, z = at
    f = N.cespuglio(3, '#8a9a4a', 1500, 1.1)
    f.v = f.v * [1, 1, 1.35] + [x, y, .75]
    L.forma(f, 'foglie')
    L.metti(K.Pezzi().add('legno', *[N._tronco([[x, y, -.05], [x + .2 * np.cos(a), y + .2 * np.sin(a), .6], [x + .7 * np.cos(a), y + .7 * np.sin(a), 1.35]], .06, .018, lin('#6a523a'), int(a * 3), 6) for a in np.linspace(0, 5.5, 6)]))
    fi = N.sparsi(160, (x - 1.1, x + 1.1, y - 1.0, y + 1.0), 4)
    fi[:, 2] = L.r.uniform(.8, 2.1, len(fi))
    L.forma(G.sfera(1, '#f2c93a', 4, 6).move((0, 0, 0), None, .030), 'liscio', inst=N.matrici(fi, (.7, 1.3), None, 0, 2), ombra=False)


def accampamento(L, h, s, n=26, luci=None, area=(-34, 34, 10, 48)):
    p = N.sparsi(n, area, s + 11, None, h, 5.0)
    for k, c in enumerate(('#6a4a38', '#8a6a48', '#c9ad80')):
        q = p[k::3]
        L.copie(K.tenda_beduina(4.6, 3.4, 2.3, c, '#a88a60'), N.matrici(q, (.85, 1.15), L.r.uniform(-25, 25, len(q)), 0, s + k), ombra=False)


def ossa(L, h, s, n=210):
    r = np.random.default_rng(s)
    c = '#efe6d0'
    lungo = G.unisci(G.tubo([[-.20, 0, .03], [0, 0, .035], [.20, 0, .03]], [.018, .014, .018], c, 7), *[G.sfera(.030, c, 6, 8).move((sx * .21, sy * .018, .032)) for sx in (-1, 1) for sy in (-1, 1)])
    cost = G.unisci(*[G.tubo(np.stack([np.sin(a) * .14, 0 * a + k * .05, .015 + .13 * (1 - np.cos(a)) * .5 + .02], 1), .008, c, 5) for k in range(5) for a in [np.linspace(-1.9, 1.9, 9)]])
    te = G.unisci(G.sfera(1, c, 10, 14).move((0, 0, .095), None, (.075, .095, .080)), G.sfera(1, c, 7, 10).move((0, -.075, .050), None, (.045, .040, .040)), *[G.sfera(1, '#2a211a', 6, 8).move((sg * .030, -.082, .090), None, (.018, .016, .018)) for sg in (-1, 1)])
    for f, m, k in ((lungo, n, 1.0), (cost, n // 3, 1.0), (te, n // 5, 1.0)):
        p = N.sparsi(m, (-11, 11, -4.5, 16), s + m, [(0, -1.2, 1.3, 1.0)], h)
        L.forma(f, 'liscio', inst=N.matrici(p, (.8, 1.25), None, .12, s + m), uni=dict(rough=.75, grain=.2, relief=.0, scale=2.0))


def mucchio(L, at, s):
    """la cenere e i cocci fuori della città"""
    def f(x, y):
        d = np.hypot(x - at[0], y - at[1] - 2.2)
        return .55 * np.exp(-(d / 1.9) ** 2)
    n = 40
    x, y = np.meshgrid(np.linspace(-4, 4, n) + at[0], np.linspace(-3.5, 3.5, n) + at[1] + 2.2, indexing='ij')
    g = G.telo(np.stack([x, y, f(x, y) - .012 + .02 * G.rumore2(x, y, s, 3, 2.0) * f(x, y)], -1), '#7d756c')
    if g.n[len(g.n) // 2, 2] < 0:
        g.t, g.n = g.t[:, ::-1], -g.n
    L.metti(K.Pezzi().add('paglia', g))
    p = N.sparsi(60, (-3, 3.4, -1.0, 4.2), s, [(0, -1.4, 1.3, .8)], lambda x, y: f(x, y))
    q = K.vaso(.5, 0).uniti()['cotto']
    k = q.v[q.t][:, :, 0].min(1) > .02
    q.t = q.t[k]
    L.forma(q, 'cotto', inst=N.matrici(p[:24], (.3, .7), None, .8, s))
    L.sassi(40, (-4, 4, -1, 5), '#6a625a', (.03, .10), s + 4, [(0, -1.4, 1.3, .8)])


def battaglia_lontana(L, h, s):
    """giù nella valle: due schiere che si affrontano, viste dall'alto"""
    P = K.Pezzi().add('panno', G.tornito([(0, 0), (.20, 0), (.15, .5), (.21, 1.15), (.08, 1.32)], (1, 1, 1), 7), G.sfera(.11, '#a87850', 5, 7).move((0, 0, 1.46)))
    P.add('legno', G.tubo([[.26, 0, .2], [.28, -.05, 2.1]], .018, lin('#6a4a30'), 5))
    r = np.random.default_rng(s)
    n = 90
    x = np.concatenate([r.normal(-5, 3.2, n), r.normal(5, 3.2, n)])
    y = r.uniform(17, 34, 2 * n)
    z = h(x, y)
    ti = np.concatenate([np.tile(lin('#c8a878') * 1.0, (n, 1)), np.tile(lin('#8a4a3e'), (n, 1))])
    M = N.matrici(np.stack([x, y, z], 1), (1.0, 1.25), None, .05, s, ti)
    ms = [L.forma(f, mat, inst=M, ombra=False) for mat, f in P.uniti().items()]
    b0 = M.copy()
    ph = r.uniform(0, 7, 2 * n)

    def mv(t, dt):
        A = b0.copy()
        A[:, 3] += np.sin(t * .5 + ph) * .6 + np.where(x < 0, 1, -1) * 1.2 * np.sin(t * .16)
        A[:, 7] += np.cos(t * .7 + ph) * .4
        A[:, 11] += np.abs(np.sin(t * 5 + ph)) * .12
        for m in ms:
            m.sposta(A)
    L.moto.append(mv)
    for k in range(5):
        L.part.append(fumo((r.uniform(-8, 8), r.uniform(18, 30), h(np.array(0.), np.array(24.)) + .2), 2.6, (.75, .62, .46), .20, k, 3.0))


@luogo('night', 'star', 'gethsemane', 'jabbok', 'ladder', 'torches')
def _night(L):
    s, n = L.seme, L.nome
    if n == 'gethsemane':
        h = campagna(L, 'notte', '#5f6a42', '#4a5836', '#8a8468', 6, s, (0, .10, 1.3, .8), 26, 5, erba=1000, erbac='#6a7a46', piano=(7, 4))
        L.alberi([N.ulivo(s + 40 + k, 3200, 4.4) for k in range(3)], [[-4.6, 2.4, 0], [4.9, 2.9, 0], [.6, 5.6, 0], [-7.8, 5.2, 0], [8.2, 6.0, 0]], (1.0, 1.25), s)
        L.raggio((-1.5, 4, 3.2), 3.2, 8.5, (.55, .70, 1.0), .16, -.30)
        L.raggio((3.5, 6, 3.4), 2.4, 8.5, (.55, .70, 1.0), .11, -.30)
        paese(L, h, (17, 52), 27, s, luci=True)
        L.suoni = ['grilli', 'brezza']
    elif n == 'jabbok':
        h0 = N.rilievo((9, 4.5), 9, s, .05, .2, 5.0)
        ri = lambda x, y: np.abs(y - 5.6 - .6 * np.sin(x * .25)) 
        h = lambda x, y: h0(x, y) - 1.1 * np.exp(-(ri(x, y) / 2.0) ** 2)
        L.tinta_luce('notte')
        L.terra(h, '#6a6a4a', '#55583c', '#8a8468', pth=(0, 0, 1.5, 0))
        L.acqua(-.30, (-60, 60, 1.5, 11), .12, (1, .1), '#0e2444', '#3f6a8a', .5, prof=lambda x, y: np.clip(-.30 - h(x, y), 0, 9), n=110, lung=(.6, 5))
        L.alberi([N.ulivo(s + k, 1700) for k in range(2)], N.sparsi(12, (-30, 30, 10, 40), s, None, h, 3), seed=s)
        L.sassi(90, (-14, 14, 2.4, 9), '#8f8a80', (.08, .42), s)
        L.sassi(50, (-12, 12, -5, 4), '#8f8a80', (.03, .12), s + 2, [(0, -1, 4, 2.2)])
        L.forma(N.canna(s), 'foglie', inst=N.matrici(N.sparsi(46, (-16, 16, 3.0, 4.1), s, [(0, 3.5, 3.0, 2)], h), (.6, 1.0), None, .06, s, None, 1.0))
        L.erba(500, (-12, 12, -5, 9), '#68784a', .20, s)
        f = N.monti(300, 70, s, '#1c2a4c')
        L.forma(f, 'liscio', uni=dict(rough=.97, grain=.2, relief=.0, scale=.05), ombra=False)
        L.suoni = ['ruscello', 'grilli']
    else:
        h = campagna(L, 'notte', '#7a7250', '#5f6240', '#a39272', 9, s, (0, .12, 1.5, .8), 14, 6, erba=800, erbac='#76804c')
        if n == 'star':
            astro(L, (-9, 60, 34), 9.0)
        if n == 'torches':
            accampamento(L, lambda x, y: h(x, y), s, 24)
            r = np.random.default_rng(s)
            for k in range(9):
                L.fuoco((r.uniform(-16, 16), r.uniform(12, 30), .2), .7, 0, 5, 3, fumo=False)
        elif s % 2:
            paese(L, h, (-17, 44), 24, s, luci=True)
        if n == 'ladder':
            scala_di_luce(L)
        L.suoni = ['grilli', 'brezza']


def astro(L, at, dim=6.0, on=None):
    """la stella più luminosa"""
    at = V(*at)

    def p(t):
        k = 1.0 if on is None else on(t)
        q = (.9 + .1 * np.sin(t * 2.3)) * k
        return np.array([[*at, 5], [*at, 0]]), np.array([[dim * 1.9 * q, dim * 1.9 * q, 0, 0], [dim * 1.7, dim * 1.7, 0, 0]]), np.array([[1.5, 1.6, 1.9, 1], [.28 * k, .32 * k, .48 * k, 1]])
    L.part.append(p)


def scala_di_luce(L, base=(1.6, 7.0, 0), cima=(5.5, 26, 19), n=34):
    """la scala che va dalla terra al cielo: gradini di luce"""
    a, b = V(*base), V(*cima)
    P = K.Pezzi()
    for i in range(n):
        u = i / (n - 1)
        p = a * (1 - u) + b * u + V(.6 * np.sin(u * 3), 0, 0)
        w = 3.0 * (1 - .45 * u)
        P.add('luce', G.scatola(w, .85, .12, lin('#ffe6b0') * (.55 + .45 * u), .02).move(p))
    L.metti(P, ombra=False, power=2.2)
    L.raggio((4.4, 22, 12), 9, 32, (1.0, .86, .58), .22, -.25)

    def p(t):
        q = np.random.default_rng(4).uniform(0, 1, (70, 4))
        u = (q[:, 0] + t * .03 * (.5 + q[:, 1])) % 1
        c = a[None] * (1 - u[:, None]) + b[None] * u[:, None] + (q[:, 1:4] - .5) * [3.4, 1.5, 1.6] + [0, 0, .7]
        k = np.sin(np.pi * u)
        return np.c_[c, np.full(70, 3.0)], np.c_[np.full((70, 2), .10), np.zeros((70, 2))], np.c_[np.outer(k, [2.6, 2.1, 1.3]), np.ones(70)]
    L.part.append(p)
    L.lampade.append(dict(at=(2.2, 5.0, 3.0), c='#ffdca0', f=9.0, r=16, trema=.03, fase=0))


# ------------------------------------------------------------------------------------------------------------- il pozzo
@luogo('well')
def _well(L):
    s = L.seme
    h = campagna(L, 'meriggio', '#a99c58', '#7e8c45', '#d6bf94', 10, s, (.6, .10, 2.0, .9), 16, 8, erba=1100, erbac='#90a04a', sassi=80, valle=3.0, monti=('#8e9cb4', 150, 520), palme=0, muretti=True, fiori=46)
    L.metti(K.pozzo(.95, .78, s).move((0, 1.15, 0)))
    r = np.random.default_rng(s)
    # lastre consumate intorno al pozzo
    P = K.Pezzi()
    for i in range(26):
        a, d = r.uniform(0, 6.28), r.uniform(1.25, 2.6)
        P.add('roccia', G.scatola(r.uniform(.4, .8), r.uniform(.35, .6), .07, lin('#d2bb94') * r.uniform(.85, 1.08), .025).move((np.cos(a) * d, 1.15 + np.sin(a) * d, -.035), G.giro(np.degrees(a) + r.uniform(-15, 15))))
    P += K.vaso(.62, 0, '#b8693e').move((1.75, 1.9, 0))
    P += K.vaso(.46, 2, '#c07a4a').move((2.15, 1.55, 0))
    L.metti(P)
    L.alberi([N.quercia(s + 3, 4200, 5.6, '#6f8a42', 1.15)], [[-3.7, 3.4, 0]], (1.0, 1.02), s)
    paese(L, h, (21, 72), 36, s, 30)
    L.posti['pozzo'] = (0, 1.15)
    L.suoni = ['cicale', 'brezza', 'uccelli']


# ---------------------------------------------------------------------------------------------------------------- acqua
def riva(L, luce='giorno', mare=.16, reti=True, barche=1):
    """la spiaggia del lago: sabbia in primo piano, acqua verso il fondo"""
    s = L.seme
    L.tinta_luce(luce)
    b = lambda x: 3.1 + .5 * np.sin(x * .22 + s)
    h = lambda x, y: np.where(y < b(x), .012 * np.clip(b(x) - y, 0, 40) + .02 * G.rumore2(x, y, s, 3, .5) * np.clip((np.abs(x) - 5) / 5, 0, 1), -.16 * (y - b(x))) + np.clip(np.abs(x) - 16, 0, 60) * .05 * np.clip((4 - y) / 6, 0, 1)
    L.terra(h, '#cbb084', '#b39a6e', '#ddc79c', pth=(0, 0, 1, 0), ripple=.35)
    L.acqua(-.02, (-190, 190, 1.8, 330), mare, (-.25, -.95), '#1c5674', '#5fb0ae', .8, prof=lambda x, y: np.clip(-.02 - h(x, y), 0, 9), n=140, lung=(.9, 14))
    L.sassi(150, (-14, 14, -5, 4.2), '#a89a84', (.02, .12), s, [(0, -1.2, 4.2, 2.6)])
    L.sassi(26, (-20, 20, 2.0, 6.5), '#9a8e7c', (.15, .6), s + 5, [(0, 3, 5, 3)])
    L.forma(N.canna(s), 'foglie', inst=N.matrici(np.concatenate([N.sparsi(34, (-15, -8.2, 3.3, 5.6), s, None, h), N.sparsi(26, (8.8, 15, 3.3, 5.6), s + 1, None, h)]), (.7, 1.05), None, .06, s, None, 1.0))
    f = N.monti(270, 40, s + 5, {'alba': '#8a86ac', 'tramonto': '#7a5f82'}.get(luce, '#8f9cb4'), 2, -2)
    L.forma(f, 'liscio', uni=dict(rough=.97, grain=.25, relief=.0, scale=.05), ombra=False)
    L.erba(260, (-14, 14, -7, .5), '#a8a060', .22, s, [(0, -1.2, 5.0, 2.8)])
    L.riva = b
    L.suoni = ['risacca', 'gabbiani' if luce != 'notte' else 'grilli']
    return h


@luogo('shore')
def _shore(L):
    riva(L, ['alba', 'giorno', 'tramonto'][L.seme % 3])


@luogo('sea', 'storm', 'waves', 'redsea', 'redshore')
def _sea(L):
    n, s = L.nome, L.seme
    if n in ('redshore', 'redsea'):
        L.tinta_luce('tramonto' if n == 'redshore' else 'tempesta')
        if n == 'redshore':
            riva(L, 'tramonto', .30)
            return
        mar_rosso(L)
        return
    st = n in ('storm', 'waves')
    L.tinta_luce('tempesta' if st else ['giorno', 'alba', 'tramonto'][s % 3])
    if n == 'waves':
        L.L = {**L.L, 'look': dict(sat=1.05, contrast=1.06, exposure=.45)}
    L.acqua(0, (-230, 230, -34, 420), 1.35 if n == 'storm' else .85 if n == 'waves' else .22, (-.8, -.45), '#0e3344' if st else '#17567a', '#2f6a78' if st else '#3f94a4', 1.0 if st else .45, n=190, lung=(1.6, 34) if st else (1.2, 20))
    if not st:
        f = N.monti(420, 46, s + 5, '#8f9cb8', 2, -3)
        L.forma(f, 'liscio', uni=dict(rough=.97, grain=.25, relief=.0, scale=.05), ombra=False)
    else:
        pioggia(L, 420 if n == 'storm' else 260)
        L.bagnato = .55
        L.lampi = [2.1, 6.7, 11.9, 17.3, 23.4]
    L.vento = 1.2 if st else .3
    L.suoni = ['onde forti', 'vento forte', 'pioggia', 'tuoni'] if st else ['risacca', 'gabbiani']


def pioggia(L, n=400, k=.42, area=9.0):
    r = np.random.default_rng(5)
    q = r.uniform(0, 1, (n, 5))

    def p(t):
        e = np.asarray(L.gl.cam['at'], float) if hasattr(L.gl, 'cam') else np.zeros(3)
        f = norm(np.asarray(L.gl.cam['to'], float) - e) if hasattr(L.gl, 'cam') else V(0, 1, 0)
        c = e + f * 6
        z = 1 - (q[:, 2] + t * (1.5 + .5 * q[:, 3])) % 1
        x = c[0] + (q[:, 0] - .5) * area * 2 - z * 1.6
        y = c[1] + (q[:, 1] - .5) * area * 1.5
        return np.stack([x, y, c[2] - 4.5 + z * 9, np.full(n, 6.0)], 1), np.stack([np.full(n, .010), .30 + .3 * q[:, 4], np.full(n, .17), 0 * x], 1), np.concatenate([np.tile([.62, .72, .84], (n, 1)) * k, np.ones((n, 1))], 1)
    L.part.append(p)


def mar_rosso(L):
    """il mare davanti alla riva (y > 3): quando si apre resta un corridoio di fondo asciutto fra due muraglie d'acqua"""
    s = L.seme
    L.tinta_luce('alba')
    Y0, Y1 = 3.0, 118.0
    S = lambda x: np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1))
    h = lambda x, y: -1.5 * S((np.asarray(y, float) - Y0) / 9.0) + .03 * G.rumore2(x, y, s, 3, .7) * np.clip((np.abs(x) - 1.5) / 3, 0, 1) + np.clip(np.abs(x) - 16, 0, 60) * .05 * np.clip((4 - np.asarray(y, float)) / 6, 0, 1)
    L.terra(h, '#cbb084', '#b39a6e', '#ddc79c', pth=(0, 0, 1, 0), ripple=.55)
    L.sassi(150, (-14, 14, -5, 3.4), '#a89a84', (.02, .12), s, [(0, -1.2, 4.2, 2.6)])
    L.sassi(150, (-4.6, 4.6, 4, 46), '#8f8a7c', (.03, .22), s + 2, [(0, 10, 1.6, 40)])
    L.apre = lambda t: 1.0
    # le due muraglie: dal fondo asciutto fino al pelo dell'acqua alta, più basse dove il corridoio tocca la riva
    n, m = 44, 230
    v, u = np.meshgrid(np.linspace(0, 1, n), np.linspace(0, 1, m), indexing='ij')
    y = Y0 - .6 + (Y1 - Y0) * u ** 1.7
    ALTO = 6.4
    sale = S((y - Y0 + .6) / 5.0)
    fo = h(5.0 + 0 * y, y)
    # il profilo: piede largo, ventre, cresta che si sporge sul corridoio e ricade all'indietro sul mare alto
    w = np.linspace(0, 1, 201)
    liscio = lambda q: np.convolve(np.pad(q, 9, 'edge'), np.hanning(21)[1:-1] / np.hanning(21).sum(), 'valid')
    K = np.array([0, .10, .30, .55, .75, .87, .94, 1.0])
    PX = liscio(np.interp(w, K, [.30, -.05, -.22, .05, -.14, -.55, -.10, 1.7]))
    PZ = liscio(np.interp(w, K, [0, .08, .30, .58, .82, .97, 1.06, .93]))
    fx, fz = np.interp(v, w, PX), np.interp(v, w, PZ)
    ms = []
    for sg in (-1, 1):
        f = G.telo(np.stack([sg * (5.2 + 0 * u), y, v * 6], -1))
        if sg < 0:
            f.t = f.t[:, ::-1]
        tx = np.stack([y, v, 0 * y + (.0 if sg < 0 else .37)], -1).reshape(-1, 3)
        g = L.gl.mesh('muraglia', f.v, f.n, f.t, (1, 1, 1), tex=tx, uni=dict(fondo=lin('#0f5872'), basso=lin('#2b93a4'), chiaro=lin('#8fdccf')), group='mobile', shadow=False, cull=False, name='muraglia')
        L.maglie.append(g)
        ms.append((g, sg, f.t))
    largo = lambda k, y_: (3.4 * k) * (1 + .50 * (1 - S((y_ - Y0) / 7.0)))          # verso la riva il varco si allarga

    def mv(t, dt):
        k = float(np.clip(L.apre(t), 0, 1))
        for g, sg, tri in ms:
            q = sg * .9
            ventre = .24 * np.sin(y * .83 + t * 1.0 + v * 2.2 + q) + .13 * np.sin(y * 2.05 - t * 1.6 + v * 4 + 2 * q) + .06 * np.sin(y * 4.3 + t * 2.4 - v * 6)
            cresta = .24 * np.sin(y * .66 + t * .8 + 3 * q) + .14 * np.sin(y * 1.85 - t * 1.3) + .08 * np.sin(y * 3.9 + t * 2.2 + q)
            x = sg * (largo(k, y) + fx * k + ventre * (.35 + .65 * v) * np.clip((1 - v) * 6, 0, 1) * k)
            H = ALTO * k * sale - fo - .06                          # altezza della muraglia sopra il fondo
            z = fo + fz * H + cresta * np.clip((v - .5) / .4, 0, 1) ** 2 * np.clip((1 - v) / .07, 0, 1) * k * sale
            p = np.stack([x, y, z if k > .01 else fo - 1.0], -1).reshape(-1, 3).astype(np.float32)
            g.update(p, G.normali(p, tri).astype(np.float32))
    L.moto.append(mv)
    mv(0, 0)
    # il mare: calmo a riva, alto ai lati quando si apre
    q = L.acqua(-.05, (-170, 170, Y0 - .75, 330), .26, (.2, 1), '#1c5674', '#5fb0ae', .8, .55, prof=lambda x, y_: np.clip((y_ - Y0) * .75 - .02, 0, 9), n=110, lung=(.9, 14), varco=True)
    L.onde = None                                                           # la gente e la macchina stanno sulla riva e sul fondo, non sull'acqua
    b0 = q.dyn[:, :3].copy()
    b = b0.copy()
    su_ = S((b0[:, 1] - Y0 + .6) / 5.0)
    e_ = np.clip((b0[:, 1] - Y0 + .6) / 5.0, 0, 1)
    pend = 6 * e_ * (1 - e_) / 5.0

    def su(t, dt):
        k = float(np.clip(L.apre(t), 0, 1))
        w = np.abs(b0[:, 0])
        lim = largo(k, b0[:, 1]) + .9 * k
        b[:, 0] = np.sign(b0[:, 0] + 1e-9) * np.maximum(w, lim)
        b[:, 2] = -.05 + ALTO * k * su_
        nr = np.stack([0 * w, -ALTO * k * pend, 1 + 0 * w], 1)                # il fronte che sale davanti alla riva
        q.update(b, (nr / np.linalg.norm(nr, axis=1)[:, None]).astype(np.float32))
        q.sphere = None
    L.moto.append(su)

    def schiuma(t):                                                         # spruzzi lungo il varco mentre l'acqua si muove
        k0, k1 = float(np.clip(L.apre(t - .25), 0, 1)), float(np.clip(L.apre(t), 0, 1))
        f = max(min(1.0, abs(k1 - k0) * 9), .20 * k1)                       # a mare aperto resta un velo di spruzzi
        urto = float(np.clip((L.apre(t - 1.6) - k1) * 2.2, 0, 1)) * float(np.clip((.5 - k1) / .3, 0, 1))      # le due muraglie che si scontrano
        f = max(f, urto)
        if f < .03:
            return None
        r = np.random.default_rng(6)
        q_ = r.uniform(0, 1, (120, 5))
        a_ = (t * (.7 + .5 * q_[:, 0]) + q_[:, 1]) % 1
        yy = Y0 + 2 + 42 * q_[:, 2] ** 1.6
        x = np.where(q_[:, 3] > .5, 1, -1) * (largo(k1, yy) + .3 * (1 - urto) + urto * 1.2 * (q_[:, 4] - .3) * a_)
        z = -1.0 * (1 - urto) + (ALTO * k1 + .6 * (1 - .4 * urto)) * q_[:, 4] + (1.6 + 2.2 * urto * q_[:, 0]) * a_ * (1 - a_)
        g = 1 + .15 * urto
        return np.stack([x, yy, z, np.full(120, 2.0)], 1), np.stack([(.5 + 1.6 * a_) * g, (.4 + 1.3 * a_) * g, q_[:, 1] * 6, q_[:, 2]], 1), np.concatenate([np.tile(np.array([.86, .93, .96]) * (1 + .35 * urto), (120, 1)), ((.42 - .20 * urto) * f * np.sin(np.pi * a_))[:, None]], 1)
    L.part.append(schiuma)
    f = N.monti(300, 40, s + 5, '#8a86ac', 2, -3)
    L.forma(f, 'liscio', uni=dict(rough=.97, grain=.25, relief=.0, scale=.05), ombra=False)
    L.limiti = (-4.4, 4.4, -13, 24)
    L.tondo = True                                                          # si può guardare anche verso la riva
    L.vento = .9
    L.suoni = ['onde forti', 'vento forte']


@luogo('river', 'pool')
def _river(L):
    s = L.seme
    if L.nome == 'pool':
        betesda(L)
        return
    L.tinta_luce('alba')
    h0 = N.rilievo((9, 4), 8, s, .05, .2, 3.0)
    ri = lambda x, y: np.abs(y - 8.0 - .8 * np.sin(x * .16))
    h = lambda x, y: h0(x, y) * np.clip(ri(x, y) / 9, 0, 1) - 1.5 * np.exp(-(ri(x, y) / 3.4) ** 4)
    L.terra(h, '#9aa05a', '#7a8a48', '#d3bd8c', pth=(0, 0, 1.6, .5))
    q = L.acqua(-.34, (-90, 90, 2.0, 15.0), .14, (1, .1), '#1f5a66', '#6fae98', .5, prof=lambda x, y: np.clip(-.34 - h(x, y), 0, 9), n=140, lung=(.7, 7))
    b0 = q.dyn[:, :3].copy()                                     # il Giordano si ferma: a monte l'acqua si alza, qui il letto resta asciutto
    b, giu = b0.copy(), np.clip((b0[:, 0] + 17) / 5.0, 0, 1)
    giu = giu * giu * (3 - 2 * giu)
    L.apre = lambda t: 0.0
    era = [0.0]

    def letto(t, dt):
        k = float(np.clip(L.apre(t), 0, 1))
        if k == era[0]:
            return
        era[0] = k
        b[:, 2] = b0[:, 2] + k * (1.1 * (1 - giu) - 1.45 * giu)
        q.update(b, np.tile(np.array([0, 0, 1], np.float32), (len(b), 1)))
        q.sphere = None
    L.moto.append(letto)
    L.alberi(lambda q: [N.quercia(s + k, int(2400 * q), 5.0, '#6f8f48') for k in range(2)], N.sparsi(14, (-36, 36, 14, 40), s, None, h, 4), seed=s)
    L.alberi([N.palma(s + k) for k in range(2)], [[-8, 4.0, 0], [9.5, 3.8, 0], [-13, 14, 0], [15, 15, 0], [5, 16, 0]], seed=s, vento=.1)
    L.forma(N.canna(s), 'foglie', inst=N.matrici(np.concatenate([N.sparsi(70, (-18, -3.6, 3.7, 5.2), s, None, h), N.sparsi(60, (3.8, 18, 3.7, 5.2), s + 1, None, h), N.sparsi(90, (-20, 20, 11, 12.6), s + 2, None, h)]), (.7, 1.15), None, .06, s, None, 1.0))
    L.erba(900, (-13, 13, -6, 5), '#8ca050', .20, s, [(0, -1, 4.6, 2.2)])
    L.sassi(60, (-14, 14, -4, 5), '#b0a28a', (.04, .22), s, [(0, -1, 4.6, 2.6)])
    f = N.monti(420, 80, s + 5, '#a3a0b8')
    L.forma(f, 'liscio', uni=dict(rough=.97, grain=.25, relief=.0, scale=.05), ombra=False)
    L.raggio((-3, 14, 6), 5, 16, (1.0, .84, .6), .12, -.4)
    L.suoni = ['ruscello', 'uccelli']


@luogo('torrente')
def _torrente(L):
    """la piana di un torrente, con lo sfondo di colline: con la tempesta piove, lampeggia e l'acqua sale nel letto"""
    s, st = L.seme, L.vuole == 'tempesta'
    L.tinta_luce(L.vuole or 'giorno')
    h0 = N.rilievo((10, 6), 7, s, .045, .22, 0)
    letto = lambda x: 9.6 + 1.0 * np.sin(x * .2)
    h = lambda x, y: h0(x, y) * np.clip(np.hypot(x, y - 1) / 15, 0, 1) - .75 * np.exp(-(np.abs(y - letto(x)) / 2.3) ** 4)
    L.terra(h, '#b09866', '#97825a', '#dcc598', pth=(0, 0, 1.6, 0))
    L.sassi(170, (-18, 18, 7.4, 11.8), '#b0a28a', (.05, .28), s)
    L.sassi(40, (-15, 15, -4, 5), '#bba687', (.04, .17), s + 1, [(0, -1, 5.2, 3.2)])
    L.erba(260, (-22, 22, 13, 32), '#8c9250', .26, s)
    L.erba(120, (-14, 14, -5, 6), '#97955a', .16, s + 1, [(0, -.5, 4.8, 2.8)])
    L.alberi(lambda q: [N.ulivo(s + k, int(1900 * q)) for k in range(2)], N.sparsi(14, (-42, 42, 17, 62), s, None, h, 3.5), seed=s)
    L.forma(N.monti(420, 70, s + 5, '#8a93b0'), 'liscio', uni=dict(rough=.97, grain=.25, relief=.0, scale=.05), ombra=False)
    if st:
        q = L.acqua(-.55, (-60, 60, 6.6, 13.0), .28, (1, .1), '#43503f', '#748468', .9, n=110, lung=(.6, 5))
        b0 = q.dyn[:, :3].copy()

        def sale(t, dt):
            b = b0.copy()
            b[:, 2] = b0[:, 2] + .72 * float(np.clip(t / 5.0, 0, 1))
            q.update(b, np.tile(np.array([0, 0, 1], np.float32), (len(b), 1)))
            q.sphere = None
        L.moto.append(sale)
        pioggia(L, 420)
        L.bagnato = .55
        L.lampi = [1.6, 5.2, 9.4, 14.0, 19.5]
        L.vento = 1.3
        L.suoni = ['pioggia', 'vento forte', 'tuoni', 'ruscello']
    else:
        L.acqua(-.66, (-60, 60, 6.6, 13.0), .10, (1, .1), '#4c6a66', '#93aaa2', .35, n=80, lung=(.5, 3))      # il torrente tranquillo
        L.vento = .35
        L.suoni = ['uccelli', 'ruscello']


# ------------------------------------------------------------------------------------------------------- case e città
STILI = {
    'israele': dict(muri=None, tende=[('#b5533c', '#ead9b4'), ('#3f6f8a', '#ead9b4'), ('#c08a2e', '#efe2c0')], terra=('#cdb184', '#b89a6c', '#dcc598')),
    'babilonia': dict(muri=['#c89a5c', '#d4a868', '#bd8c52', '#dcb478'], tende=[('#2f5a9a', '#e0b94a'), ('#8a2f3a', '#e0b94a')], terra=('#c9a468', '#b08c54', '#dcbc82')),
    'egitto': dict(muri=['#dfc08a', '#d3b078', '#e6cc9a'], tende=[('#2f7a8a', '#efe0b4'), ('#b8602e', '#efe0b4')], terra=('#dcbc80', '#c8a468', '#e8cc96')),
    'persia': dict(muri=['#d8b48a', '#cfa87a', '#e0c29a'], tende=[('#6a3f8a', '#e0b94a'), ('#2f6f6a', '#e8d9b0')], terra=('#cfae7c', '#b89464', '#dec291')),
}


def via(L, luce='giorno', seme=0, larga=5.6, lunga=5, fondo='arco', luci=None, mercato=True):
    """una via di città con case ai lati, scale, tende, vasi e un arco in fondo"""
    st = STILI.get(L.stile, STILI['israele'])
    L.tinta_luce(luce)
    h = lambda x, y: np.zeros_like(np.asarray(x, float) + np.asarray(y, float))
    L.terra(h, *st['terra'], pth=(0, 0, 2.2, .5), n=70, far=120)
    r = np.random.default_rng(seme)
    P = K.Pezzi()
    muri = st['muri'] or K.PIETRE
    for sg in (-1, 1):
        y = -5.5
        for i in range(lunga):
            w, hh, d = r.uniform(3.6, 5.2), r.uniform(2.8, 4.0), r.uniform(3.4, 4.6)
            q = K.casa(w, d, hh, int(r.integers(1e6)), muri[int(r.integers(len(muri)))], scala=bool(r.random() < .4), tenda=st['tende'][int(r.integers(len(st['tende'])))] if mercato and r.random() < .6 else None, porte=1, finestre=2, piano=bool(r.random() < .5), cupola=bool(r.random() < .14), luci=luci)
            off = larga + d / 2 + r.uniform(0, .5) + (.0 if i != 1 else .3)
            P += q.move((sg * off, y + w / 2, 0), G.giro(90 * sg if sg > 0 else -90) @ np.eye(3) if False else G.giro(-90 if sg > 0 else 90))
            y += w + (r.uniform(.0, .5) if r.random() < .7 else 1.6)
    for i in range(12):
        sg = r.choice([-1, 1])
        P += K.vaso(r.uniform(.4, .8), int(r.integers(3)), ['#b8693e', '#c07a4a', '#a85f3a'][int(r.integers(3))]).move((sg * (larga - r.uniform(.3, .8)), r.uniform(-2.5, 12), 0), G.giro(r.uniform(0, 360)))
    for i in range(5):
        sg = r.choice([-1, 1])
        p = (sg * (larga - r.uniform(.5, 1.1)), r.uniform(0, 11), 0)
        P += K.cesta(.30, .26).move(p)
        P.add('liscio', *[G.sfera(.055, ['#c0452e', '#d99a2e', '#7a9a3a'][i % 3], 6, 8).move((p[0] + r.normal(0, .10), p[1] + r.normal(0, .10), .23 + r.uniform(0, .05))) for _ in range(12)])
    y = 13.5
    if fondo == 'arco':
        P += K.arco(3.0, 2.7, 1.1, 3.6, muri[0], 1.2, 'conci', True).move((0, y, 0))
    elif fondo == 'mura':
        P += K.mura((-14, y + 2), (-2.6, y + 2), 5.5, torri=2)
        P += K.mura((2.6, y + 2), (14, y + 2), 5.5, torri=2)
        P += K.arco(3.0, 3.0, 1.8, 1.4, '#d3b68a', 1.4, 'conci', True).move((0, y + 2, 0))
    elif fondo == 'ziggurat':
        for k in range(4):
            a = 20 - k * 4.6
            P.add('mattoni', G.scatola(a, a * .8, 3.0, lin('#c08a50') * (1 + .05 * k), .1).move((0, y + 24, k * 3.0)))
        P += K.arco(3.2, 3.6, 2.0, 3.0, '#2f5a8a', 1.6, 'mattoni', True).move((0, y + 1, 0))
    L.metti(P)
    # case sullo sfondo, in salita
    r2 = np.random.default_rng(seme + 5)
    for i, q in enumerate(Pezzi_lontani(seme, luci)):
        p = np.stack([r2.uniform(-34, 34, 16), r2.uniform(20, 52, 16), 0 * r2.uniform(0, 1, 16)], 1)
        p[:, 2] = np.clip(p[:, 1] - 20, 0, 99) * .16
        L.copie(q, N.matrici(p, (1.1, 1.8), r2.uniform(-20, 20, 16), 0, seme + i), ombra=False)
    f = N.monti(380, 60, seme, '#a39aac' if luce != 'notte' else '#1c2a4c')
    L.forma(f, 'liscio', uni=dict(rough=.97, grain=.25, relief=.0, scale=.05), ombra=False)
    L.alberi([N.palma(seme)], [[-larga - .4, 11.5, 0], [larga + 1.2, 16.0, 0]], (.9, 1.2), seme, .1)
    L.limiti = (-larga + .6, larga - .6, -13, 10)
    L.suoni = ['piazza', 'uccelli'] if luce != 'notte' else ['grilli']


@luogo('city')
def _city(L):
    via(L, 'giorno' if L.seme % 2 else 'alba' if L.stile == 'israele' and L.seme % 4 == 0 else 'giorno', L.seme, fondo='ziggurat' if L.stile == 'babilonia' else ['arco', 'mura'][L.seme % 2])


@luogo('jar')
def _jar(L):
    via(L, 'meriggio', L.seme + 3, 5.0, 4, 'mura', mercato=False)


@luogo('courtyard')
def _courtyard(L):
    s = L.seme
    via(L, 'notte', s + 7, 6.2, 3, 'arco', luci=.6, mercato=False)
    P, f = K.falo(.46, s)
    L.metti(P.move((1.0, .9, 0)))
    L.fuoco((1.0, .9, .10), .55, 5.2, 9.0, 6)
    P = K.Pezzi()
    for i, x in enumerate((-5.4, 5.4)):
        P += K.colonna(3.6, .28).move((x, 6.4, 0))
        q, f = K.fiaccola_muro()
        P += q.move((x, 6.05, 2.0))
        L.fuoco((x + f[0], 6.05 + f[1], 2.0 + f[2]), .20, 1.5, 5.0, 3, fumo=False)
    L.metti(P)
    L.suoni = ['fuoco', 'grilli', 'brusio']


@luogo('pinnacle')
def _pinnacle(L):
    """il punto più alto del tempio: una terrazza di pietra, e sotto la città (Matteo 4:5)"""
    s = L.seme
    L.tinta_luce('meriggio')
    h0 = N.rilievo((6, 8), 10, s, .03, .10, 0)
    h = lambda x, y: h0(x, y) - 14.0
    L.terra(h, '#cfb07e', '#b29468', '#e0c596', ripple=.15)
    paese(L, h, (0, 36), 150, s, 60)
    paese(L, h, (0, 14), 60, s + 3, 30)
    P = K.Pezzi().add('conci', ombra_b(G.scatola(7.4, 5.8, 14.0, lin('#cdb48c'), .1)).move((0, -.55, -14.02)))
    for a, b in (((-3.7, 2.2), (3.7, 2.2)), ((-3.7, -3.3), (-3.7, 2.2)), ((3.7, -3.3), (3.7, 2.2))):
        P += K.mura(a, b, .5, .34, merli=False)
    for x in (-3.7, -1.25, 1.25, 3.7):                                              # pinnacoli dorati sul parapetto
        P.add('oro', G.tornito([(0, 0), (.11, 0), (.05, .10), (.09, .20), (.02, .36), (0, .50)], '#e3b34c', 12).move((x, 2.2, .5)))
    L.metti(P)
    L.suolo = lambda x, y: np.asarray(x, float) * 0 + np.asarray(y, float) * 0
    L.limiti = (-3.0, 3.0, -5.2, 1.7)
    L.vento = .6
    L.suoni = ['vento forte']


@luogo('jericho', 'walls', 'gate', 'chariots')
def _walls(L):
    s, n = L.seme, L.nome
    ora = {'jericho': 'giorno', 'walls': 'giorno', 'gate': 'meriggio', 'chariots': 'alba'}[n]
    if n == 'chariots':
        h = campagna(L, ora, '#a89058', '#86884a', '#d8bd88', 15, s, (0, .1, 1.6, .7), 10, 6, erba=700, valle=9.0, monti=('#9a86a0', 120, 460), muretti=False)
        P = K.mura((-15, 4.2), (15, 4.2), 1.05, .7, torri=0, merli=False)
        L.metti(P)
        carri_di_fuoco(L, h)
        L.suoni = ['vento']
        return
    h = campagna(L, ora, '#cba870', '#b08f58', '#dfc490', 6, s, (0, 0, 2.0, .9), 5, 0, palme=9 if n == 'jericho' else 0, erba=380, erbac='#a8a058', sassi=70, muretti=False, cespugli=12, piano=(14, 20))
    P = K.Pezzi()
    if n == 'jericho':
        P += K.mura((-44, 11), (-15.5, 11), 6.2, torri=3)
        P += K.mura((15.5, 11), (44, 11), 6.2, torri=3)
        n0 = len(L.maglie)
        L.metti(K.mura((-15.5, 11), (-2.4, 11), 6.2, torri=2) + K.mura((2.4, 11), (15.5, 11), 6.2, torri=2) + K.arco(2.8, 3.0, 2.0, 1.0, '#d3b68a', 2.0, 'conci', True).move((0, 11, 0)))
        L.muri = L.maglie[n0:]
    elif n == 'gate':                                                       # la porta della città, vista da fuori: la strada ci passa in mezzo
        P += K.mura((-32, 7.5), (-2.5, 7.5), 4.6, torri=4)
        P += K.mura((2.5, 7.5), (32, 7.5), 4.6, torri=4)
        P += K.arco(3.0, 3.0, 2.0, 1.2, '#d3b68a', 1.6, 'conci', True).move((0, 7.5, 0))
        for x, y, g in ((-5.2, 6.2, 0), (5.6, 6.3, 1), (6.3, 6.0, 2)):
            P += K.vaso((.55, .7, .45)[g], g, '#b8693e').move((x, y, 0))
    else:
        P += K.mura((-30, 7.5), (30, 7.5), 5.0, torri=7)
        P += K.gradini(6, 3.0).move((-6.2, 4.4, 0))
    L.metti(P)
    r = np.random.default_rng(s)
    for i, q in enumerate(Pezzi_lontani(s)):
        p = np.stack([r.uniform(-26, 26, 15), r.uniform(16, 34, 15), 0 * r.uniform(0, 1, 15)], 1)
        p[:, 2] = 1.5 + (p[:, 1] - 16) * .16
        L.copie(q, N.matrici(p, (1.1, 1.8), r.uniform(-20, 20, 15), 0, s + i), ombra=False)
    L.suoni = ['uccelli', 'brezza']


def cocchio_di_fuoco(L):
    """due cavalli al galoppo e un carro, tutto di luce"""
    from . import oggetti as O
    n0, F = len(L.maglie), []
    for k, sg in enumerate((-1, 1)):
        a = O.Animale(L, 'cavallo', seme=k)
        a.muovi(.3, (1.95, sg * .36, 0), 0, .55 + k * .62, 'corre')
        F += [G.Forma(m.dyn[:, :3].copy(), f.t, m.dyn[:, 3:].copy(), f.c) for m, f in a.m.values()]
    for m in L.maglie[n0:]:
        L.gl.drop(m)
    del L.maglie[n0:]
    for P in (O.carro(), O.ruota().move((-.1, -.82, .50)), O.ruota().move((-.1, .82, .50))):
        F += list(P.uniti().values())
    f = G.unisci(*F)
    w = np.clip(.5 + .5 * (f.n @ norm(V(-.25, -.65, .70))), 0, 1)[:, None] ** 1.4
    f.c = lin('#f07a1e') * (1 - w) + lin('#fff0b4') * w
    return f


def carri_di_fuoco(L, h):
    """i monti pieni di cavalli e di carri di fuoco: L.carri(t) = quanto si vedono, da 0 a 1"""
    r = np.random.default_rng(3)
    P = []
    for riga, (y, n) in enumerate(((13.5, 5), (19, 7), (26, 8), (35, 9), (46, 10))):
        d = 1 if riga % 2 else -1
        for i in range(n):
            x = (i - (n - 1) / 2) * (5.6 + riga * .9) + r.uniform(-1.2, 1.2)
            P.append((x, y + r.uniform(-1.2, 1.2), d, r.uniform(1.15, 1.45) + .10 * riga, r.uniform(0, 1)))
    P = np.array(P)
    L.carri = 0.0
    M0 = N.matrici(np.c_[P[:, :2], 0 * P[:, 0]], P[:, 3], np.where(P[:, 2] > 0, 0, 180), 0, 3)
    M0[:, 12:15] = 1.0
    g = L.forma(cocchio_di_fuoco(L), 'luce', gruppo='mobile', inst=M0, ombra=False, cull=False)
    quanto = lambda t: float(L.carri(t) if callable(L.carri) else L.carri)
    dove = lambda t: np.c_[P[:, 0] + P[:, 2] * .55 * (t % 60 - 30) * .35, P[:, 1]]

    def mv(t, dt):
        k = quanto(t)
        q = dove(t)
        e = np.clip(k * 1.7 - .7 * P[:, 4], 0, 1)                         # non tutti insieme: si accendono uno dopo l'altro
        M = M0.copy()
        M[:, 0:3], M[:, 4:7], M[:, 8:11] = M0[:, 0:3] * (.6 + .4 * e[:, None]), M0[:, 4:7] * (.6 + .4 * e[:, None]), M0[:, 8:11] * (.6 + .4 * e[:, None])
        M[:, 3], M[:, 7], M[:, 11] = q[:, 0], q[:, 1], h(q[:, 0], q[:, 1]) + .05 + .10 * np.abs(np.sin(t * 4.4 + P[:, 4] * 9)) - 60 * (e < .02)
        M[:, 12:15] = (e * (.62 + .10 * np.sin(t * 7 + P[:, 4] * 20)))[:, None]
        g.sposta(M)
    L.moto.append(mv)

    def p(t):
        k = quanto(t)
        if k < .01:
            return None
        q = dove(t)
        z = h(q[:, 0], q[:, 1])
        e = np.clip(k * 1.7 - .7 * P[:, 4], 0, 1)
        c, s_, o = [], [], []
        for i, (x, y) in enumerate(q):
            d, K_, v_ = P[i, 3], e[i], P[i, 2]
            for j, (dx, dz, l, a_) in enumerate(((2.55, 1.55, .75, 1.0), (1.75, 1.25, 1.15, 1.35), (.95, 1.15, 1.10, 1.25), (-.15, .95, 1.15, 1.75), (-.95, .10, 1.35, 1.55))):
                tr = np.sin(t * (6 + j) + i * 2.1 + j)
                c.append([x + v_ * dx * d, y + (.25 if j % 2 else -.25), z[i] + (dz - .12) * d, 1]), s_.append([d * l * (1 + .08 * tr), d * a_ * (1 + .16 * tr), .38 * v_, i * .31 + j * .7]), o.append([1.7 * K_, 1.25 * K_, .8 * K_, .8])
            c.append([x, y, z[i] + d * .8, 0]), s_.append([d * 6.5, d * 4.4, 0, 0]), o.append([.34 * K_, .15 * K_, .045 * K_, .55])
        return np.array(c), np.array(s_), np.array(o)
    L.part.append(p)
    L.lampade.append(dict(at=(-1.5, -3.5, 3.6), c='#ffb468', f=9.0, r=12, trema=.16, fase=0, k=quanto))      # il bagliore arriva fino ai due che guardano
    L.lampade.append(dict(at=(2.5, 7.0, 3.6), c='#ff9a48', f=16.0, r=14, trema=.16, fase=2, k=quanto))


@luogo('ruins')
def _ruins(L):
    s = L.seme
    L.tinta_luce('coperto' if s % 2 else 'tramonto')
    h = N.rilievo((9, 6), 5, s, .05, .2)
    L.terra(h, '#a8906c', '#8a7458', '#bfa680', pth=(0, .05, 2.0, .6))
    r = np.random.default_rng(s)
    P = K.Pezzi()
    for (a, b, hh) in (((-9, 5.5), (-3.2, 6.4), 3.2), ((2.6, 7.2), (9.5, 5.6), 2.6), ((-4, 11), (5, 11.5), 4.2), ((-11, 1), (-8.4, 5), 2.2), ((8.6, 4.6), (11, .4), 1.9)):
        a, b = np.array(a, float), np.array(b, float)
        n = max(3, int(np.linalg.norm(b - a) / .85))
        for i in range(n):
            u = (i + .5) / n
            k = hh * (.35 + .65 * abs(np.sin(u * 5.2 + s + hh))) * r.uniform(.75, 1.05)
            q = a * (1 - u) + b * u
            ang = np.degrees(np.arctan2(b[1] - a[1], b[0] - a[0]))
            P.add('conci', K.ombra_base(G.scatola(np.linalg.norm(b - a) / n * 1.02, .62, k, lin('#c4a67c') * r.uniform(.82, 1.05), .05, 1, .03, i).move((q[0], q[1], float(h(q[0], q[1])) - .1), G.giro(ang)), 1.4, .4))
    for i in range(46):
        x, y = r.uniform(-10, 10), r.uniform(1.2, 11)
        if abs(x) < 4.6 and y < 2.6:
            continue
        P.add('conci', G.scatola(r.uniform(.3, .9), r.uniform(.25, .6), r.uniform(.2, .5), lin('#bfa27a') * r.uniform(.75, 1.05), .05, 1, .02, i).move((x, y, float(h(x, y)) - .05), G.giro(r.uniform(0, 180)) @ G.giro(r.uniform(-22, 22), 'x')))
    for i in range(7):
        x = r.uniform(-7, 7)
        y = r.uniform(4.2, 9)
        a = r.uniform(0, 6.28)
        P.add('legno', G.tubo([[x, y, 0], [x + np.cos(a) * 1.5, y + np.sin(a) * .8, r.uniform(.9, 2.2)]], .075, lin('#3a2a20'), 8))
    L.metti(P)
    paese(L, h, (12, 40), 18, s)
    for k in range(4):
        L.part.append(fumo((r.uniform(-9, 9), r.uniform(8, 18), .5), 1.4, (.34, .31, .30), .22, k, 8.0))
    L.erba(260, (-10, 10, -5, 10), '#98905c', .20, s, [(0, -1, 4.4, 2.2)])
    f = N.monti(420, 70, s, '#8a8088')
    L.forma(f, 'liscio', uni=dict(rough=.97, grain=.25, relief=.0, scale=.05), ombra=False)
    L.suoni = ['vento']


@luogo('valley', 'winepress', 'mountaintop')
def _valley(L):
    s = L.seme
    if L.nome == 'winepress':
        h = campagna(L, 'giorno', '#a8944e', '#838842', '#d8bd88', 9, s, (0, .1, 1.6, .7), 10, 5, querce=1, erba=800, fiori=30)
        L.alberi([N.quercia(4, 4200, 5.8, '#6a8040', 1.1)], [[4.3, 3.6, 0]], (1.0, 1.02), s)
        P = K.Pezzi()
        for i in range(18):                # il tino scavato nella roccia
            a = 2 * np.pi * i / 18
            P.add('roccia', G.scatola(.62, .42, .52, lin('#cbb28a') * (1 + .06 * np.sin(i * 7)), .05).move((np.cos(a) * 1.55 - 2.2, 2.3 + np.sin(a) * 1.15, 0), G.giro(np.degrees(np.arctan2(np.cos(a) * 1.15, -np.sin(a) * 1.55)))))
        P += K.sacco(.66, seme=1).move((-4.2, 1.5, 0))
        P += K.cesta(.34, .30).move((-.6, 1.6, 0))
        P += K.vaso(.6, 0).move((-4.7, 2.2, 0))
        L.metti(P)
        L.suoni = ['uccelli', 'cicale']
        return
    h = campagna(L, 'giorno', '#a39a52', '#838a44', '#d3b988', 13, s, (0, .02, 2.2, .7), 12, 0, querce=9, erba=1100, erbac='#98a04e', sassi=110, valle=16.0, monti=('#93a0a8', 90, 520), muretti=False, piano=(11, 9))
    if s % 2 == 0:
        accampamento(L, h, s, 30, area=(-52, 52, 30, 70))
    L.suoni = ['vento', 'uccelli']


# ------------------------------------------------------------------------------------------------------------- interni
def arredo(L, P, s, ricco=False):
    """vasi, ceste, stuoie: la vita di una casa"""
    r = np.random.default_rng(s + 77)
    for i in range(5):
        P += K.vaso(r.uniform(.35, .75), int(r.integers(3)), ['#b8693e', '#c58a5a', '#9c5a38'][i % 3]).move((r.choice([-1, 1]) * r.uniform(2.5, 3.1), r.uniform(1.3, 2.5), 0), G.giro(r.uniform(0, 360)))
    P += K.cesta(.28, .24).move((r.choice([-1, 1]) * 2.4, 2.35, 0))
    P += K.sacco(.55, seme=s).move((-2.95, .9, 0))


def finestra_luce(L, at, w=1.0, c=(1.0, .88, .66), k=.32, rot=-.62, lung=5.2):
    L.raggio((at[0] + 1.25, at[1] - .7, at[2] - 1.15), w * 1.25, lung, c, k, rot)


@luogo('house')
def _house(L):
    s = L.seme
    L.tinta_luce('stanza')
    A, B = K.stanza(7.2, 5.6, 2.95, ['#dcc095', '#d6b88c', '#e0c8a0'][s % 3], '#b9966a', finestre=[('o', .6, .75, 1.25, 1.95, True), ('n', -1.7, .6, 1.35, 1.95, True)], porte=[('n', 1.55, 1.05, 0, 1.95, True)], pavmat='lastre')
    L.metti(A, una=True, ombra=False)
    P = B
    arredo(L, P, s)
    P += K.tappeto(2.4, 1.5, seme=s).move((0, .5, 0))
    P += K.panca(1.3, .36, .42).move((-1.9, 2.3, 0))
    P += K.tavolo(.9, .5, .62).move((2.75, .6, 0), G.giro(90))
    for i in range(3):
        P += K.pane(.10, seme=i).move((2.75, .35 + i * .22, .62))
    q, f = K.lampada(0)
    P += q.move((-.55, 2.72, 1.55))
    P.add('intonaco', G.scatola(.6, .3, .07, '#c9a878', .02).move((-.5, 2.80, 1.48)))
    P.add('panno', *[G.tubo([[x, 2.85, 2.72], [x + .02, 2.82, 2.35], [x, 2.84, 2.2]], [.012, .035, .02], lin(c), 6) for x, c in ((.35, '#8a3f2e'), (.5, '#b8862e'), (.65, '#7a8a3e'))])
    L.metti(P)
    fondale(L)
    finestra_luce(L, (-3.6, .8, 2.3))
    L.fiammella((-.55 + f[0], 2.72, 1.55 + f[2]), .5)
    L.polvere(70, (-3, 2.5, -1, 2.5, .3, 2.6), k=.55)
    L.limiti = (-3.2, 3.2, -5.5, 2.4)
    L.suoni = ['casa']


_FONDALI = {}


def fondale(L, luce='giorno'):
    """quello che si vede fuori da porte e finestre: un paese fra le colline, con la luce già dipinta nei colori"""
    if luce not in _FONDALI:
        _FONDALI[luce] = _dipingi(luce)
    P = K.Pezzi().add('luce', _FONDALI[luce].copy())
    L.metti(P, ombra=False, power={'giorno': 1.9, 'notte': 1.05, 'sera': 1.6}[luce])


def _dipingi(luce):
    sole, cielo, aria, alto, basso, k = dict(
        giorno=((1.0, .84, .58), (.34, .42, .54), '#d9dccb', '#5f96cf', '#dfe3d8', norm(V(-.55, -.45, .62))),
        notte=((.20, .28, .50), (.07, .10, .22), '#33426e', '#0f1a40', '#3a4a7c', norm(V(.5, -.35, .7))),
        sera=((1.0, .56, .30), (.30, .26, .38), '#d89a70', '#6a6aa0', '#f0a870', norm(V(-.8, -.4, .32))))[luce]
    sole, cielo, aria = np.array(sole), np.array(cielo), lin(aria)

    def h(x, y):
        d = np.maximum(np.hypot(x, y) - 7, 0)
        return -.32 + .030 * d + 2.6 * (d / 40) ** 1.3 * (G.rumore2(x, y, 4, 3, .045) - .28)

    def dip(f, foglia=False, su=0.0):
        f = f.copy()
        n = f.n
        q = np.clip(n @ k, 0, 1)[:, None]
        if foglia:
            q = .30 + .70 * q
        d = np.maximum(np.hypot(f.v[:, 0], f.v[:, 1])[:, None] - 9, 0)
        w = 1 - np.exp(-d / 85)
        ao = getattr(f, 'ao', np.ones(len(f.v)))[:, None]
        c = f.c * (sole * q + cielo * (.62 + .38 * n[:, 2:3])) * (.45 + .55 * ao) + su
        f.c = np.clip(c * (1 - w) + aria * w * (1.0 if luce != 'notte' else .55), 0, 1)
        return f
    X = []
    # il cielo: più chiaro all'orizzonte, qualche nuvola
    u, v = np.meshgrid(np.linspace(0, 2 * np.pi, 97), np.linspace(-.04, 1.25, 34))
    p = np.stack([np.cos(u) * np.cos(v), np.sin(u) * np.cos(v), np.sin(v)], -1) * 95
    f = G.telo(p[::-1])
    e = np.clip(f.v[:, 2] / 95, 0, 1)[:, None]
    nu = np.clip(G.rumore2(f.v[:, 0] * .5 + 9, f.v[:, 1] * .5 + f.v[:, 2] * 1.6, 8, 4, .030) * 2.4 - 1.05, 0, 1)[:, None] * np.clip(1 - e * 1.5, 0, 1)
    c = lin(basso) * (1 - e ** .55) + lin(alto) * e ** .55
    f.c = np.clip(c * (1 - .6 * nu) + lin('#f6efe2' if luce == 'giorno' else '#ffc79a' if luce == 'sera' else '#4c5c92') * .6 * nu, 0, 1)
    f.n = -norm(f.v)
    X.append(f)
    # il suolo: prati, terra chiara, un sentiero che si allontana
    r_ = np.concatenate([np.linspace(2.6, 24, 34), np.linspace(26, 94, 22)])
    a_ = np.linspace(0, 2 * np.pi, 121)
    R_, A_ = np.meshgrid(r_, a_)
    x, y = R_ * np.cos(A_), R_ * np.sin(A_)
    f = G.telo(np.stack([x, y, h(x, y)], -1))
    if f.n[:, 2].mean() < 0:
        f.n, f.t = -f.n, f.t[:, ::-1]
    m = np.clip(G.rumore2(f.v[:, 0], f.v[:, 1], 6, 4, .16) * 1.8 - .4, 0, 1)[:, None]
    z = np.clip(1.3 - np.abs(f.v[:, 0] - 1.55 - 1.6 * np.sin(f.v[:, 1] * .16)) / 1.1, 0, 1)[:, None] * (f.v[:, 1:2] > 0)
    c = lin('#8f9a52') * (1 - m) + lin('#c2a670') * m
    f.c = c * (1 - z) + lin('#dcc698') * z
    X.append(dip(f))
    # case, cipressi, ulivi, muretti
    r = np.random.default_rng(12)
    posti = [(-5.6, 13.5, 8), (5.4, 15.5, -12), (-1.6, 24, 4), (9.5, 22, -20), (-12, 21, 16), (-14.5, 5.5, 82), (-17, -3, 96), (14.5, 4.5, -84), (17, -5, -98), (3.5, 33, 0), (-8, 34, 10)]
    for i, (x, y, g) in enumerate(posti):
        w = r.uniform(3.6, 5.2)
        for mat, f in K.casa(w, r.uniform(3.4, 4.4), r.uniform(2.7, 3.4), i + 3, luci=.8 if luce != 'giorno' else None, piano=i % 3 == 1, dettagli=i < 7).uniti().items():
            f = f.move((x, y, float(h(np.array(x), np.array(y))) - .15), G.giro(g))
            X.append(dip(f) if mat != 'luce' else f.paint('#ffc070', 1.0))
    def pianta(forma, x, y, s, g):
        z = float(h(np.array(x), np.array(y))) - .05
        for q, fo in zip(forma, (False, True)):
            f = q.move((x, y, z), G.giro(g), s)
            f.ao = q.ao
            X.append(dip(f, fo))
    U, C = N.ulivo(3, 420, 3.6, 6), N.cipresso(2, 6.5, 420)
    for i, (x, y) in enumerate([(-3.0, 10.4), (3.8, 11.5), (-8.8, 17), (1.0, 19.5), (12, 14.5), (-13, 11), (13.5, 9.5), (-11.5, 1.0), (11.8, -.5), (-13.5, -7), (-20, 16), (7, 27)]):
        pianta(U, x, y, r.uniform(.8, 1.2), r.uniform(0, 360))
    for x, y in ((-7.6, 16.4), (7.6, 18.5), (8.7, 19.0), (-3.6, 26), (-15.5, 9.5), (15.8, 1.2)):
        pianta(C, x, y, r.uniform(.8, 1.15), 0)
    for x, y, l, g in ((-5.3, 9.5, 7.4, 4), (8.3, 9.0, 7.4, -9), (-10.4, .5, 11, 88), (10.5, 0, 12, 91)):          # muretti a secco
        X.append(dip(G.scatola(l, .42, .55, lin('#bfae90'), .06, 14, .05, 5).move((x, y, float(h(np.array(x), np.array(y))) - .08), G.giro(g))))
    for q in X:
        q.ao = np.ones(len(q.v))
    f = G.unisci(*X)
    f.ao = np.ones(len(f.v))
    return f


@luogo('lamp', 'upperroom', 'table', 'roof')
def _lamp(L):
    s, n = L.seme, L.nome
    sera = n in ('lamp', 'upperroom', 'table')
    L.tinta_luce('lucerna' if sera else 'stanza')
    w = 8.2 if n != 'lamp' else 6.6
    A, B = K.stanza(w, 5.8, 3.1, '#cfae80' if sera else '#dcc095', '#a8845c', finestre=[('n', -1.6, .7, 1.2, 1.9, True), ('n', 1.6, .7, 1.2, 1.9, True)] if n != 'roof' else [('o', .6, .75, 1.25, 1.95, True)], porte=[('e', -.4, 1.05, 0, 1.95, True)] if n != 'roof' else [('n', 2.4, 1.1, 0, 1.95, True)], soffitto=n != 'roof')
    L.metti(A, una=True, ombra=False)
    P = B
    x = w / 2 - .7
    if n == 'roof':
        soffitto_rotto(P, w, 5.8, 3.1)
        L.raggio((.35, .2, 2.0), 1.7, 4.4, (1.0, .92, .72), .42, .0)
        L.lampade.append(dict(at=(0.3, -.5, 2.7), c='#fff0d0', f=7.0, r=6.5))
        L.polvere(110, (-1, 1.4, -.6, 1.2, .2, 3.0), k=1.0)
    for i, (a, b) in enumerate(((-x, 1.9), (x, 2.1), (-x + .5, 2.35), (x - .45, 2.45))):
        P += K.vaso([.7, .55, .42, .6][i], i, ['#b8693e', '#c58a5a', '#9c5a38', '#b8693e'][i]).move((a, b, 0), G.giro(i * 70))
    P += K.tappeto(2.6, 1.6, ('#7a2f2a', '#d9a94e', '#2f4a6a', '#e8d9b8') if s % 2 else ('#2f4a6a', '#d9a94e', '#8a2f2a', '#e8d9b8'), s).move((0, .6, 0))
    if n in ('upperroom', 'table'):
        if n == 'table':
            tavolata(L, P)
        else:
            P += K.panca(2.0, .36, .40).move((0, 2.45, 0))
    if n == 'lamp':
        P += K.stuoia(.85, 1.9).move((-2.1, 1.7, 0), G.giro(90))
        P += K.sgabello().move((2.1, 1.7, 0))
        P += K.drappo(1.2, 2.3, '#7a3f3a', seme=s).move((2.9, 2.62, .3))
    for (u, v, hh, k) in ((-2.2, 1.15, 1.05, 1.5), (2.55, 1.0, 1.05, 1.1)) if n != 'roof' else ():
        q, f = K.lampada(hh)
        P += q.move((u, v, 0))
        L.fiammella((u + f[0], v, f[2]), k, 5.0, .06)
    L.metti(P)
    fondale(L, 'notte' if sera else 'giorno')
    L.polvere(36, (-3, 3, -1, 2.5, .3, 2.6), (1.0, .7, .4), .4)
    L.limiti = (-w / 2 + .5, w / 2 - .5, -5.6, 2.4)
    L.suoni = ['casa', 'grilli'] if sera else ['brusio']


def soffitto_rotto(P, w, d, h):
    """il tetto aperto: travi, canne spezzate, il vano da cui calano il lettuccio"""
    for y in np.linspace(-2.2, 2.8, 6):
        if abs(y - .1) < .85:
            for sg in (-1, 1):
                P.add('legno', G.scatola(w / 2 - 1.1, .16, .18, '#5f422c', .02).move((sg * (w / 4 + .55), y, h - .18)))
        else:
            P.add('legno', G.scatola(w, .16, .18, '#5f422c', .02).move((0, y, h - .18)))
    r = np.random.default_rng(2)
    for i in range(int(w / .10)):
        x = -w / 2 + (i + .5) * .10
        if abs(x) < 1.05:
            for (a, b) in ((-2.6, -.75 + r.uniform(-.2, .15)), (.95 + r.uniform(-.15, .2), 3.2)):
                P.add('paglia', G.tubo([[x, a, h + .03], [x + r.normal(0, .02), b, h + .03 - r.uniform(0, .10)]], .035, lin('#b0925a') * r.uniform(.7, 1.1), 5))
        else:
            P.add('paglia', G.tubo([[x, -2.6, h + .03], [x, 3.2, h + .03]], .045, lin('#b0925a') * r.uniform(.7, 1.1), 5))
    return P


def tavolata(L, P):
    """mensa imbandita: tavolo basso e lungo, pani, coppe, frutta"""
    P += K.tavolo(3.4, .85, .46, '#7a5030').move((0, .75, 0))
    r = np.random.default_rng(3)
    for i in range(7):
        P += K.pane(.095, seme=i).move((-1.4 + i * .46, .75 + .16 * np.sin(i * 2.1), .46))
    for i in range(6):
        x = -1.2 + i * .5
        P.add('oro', G.tornito([(0, 0), (.035, 0), (.012, .02), (.010, .07), (.04, .10), (.045, .15), (.038, .15), (.03, .10), (0, .09)], '#d9a94e', 14).move((x, .98 if i % 2 else .52, .46)))
    P += K.cesta(.22, .13).move((.15, .75, .46))
    P.add('liscio', *[G.sfera(.045, ['#7a2f4a', '#c0452e', '#d9a23a'][i % 3], 7, 9).move((.15 + r.normal(0, .08), .75 + r.normal(0, .08), .58 + r.uniform(0, .05))) for i in range(16)])


@luogo('palace', 'egypt')
def _palace(L):
    s = L.seme
    st = 'egitto' if L.nome == 'egypt' else L.stile
    L.tinta_luce('stanza', faro=((-3.6, -2.6, 3.6), 112), raggio=6.0, col=('#ffe2b8', 4.4))
    col = dict(egitto=('#dcbf8a', 'egizio', '#2f7a8a'), babilonia=('#c9a068', 'semplice', '#2f4f8a'), persia=('#d8bc92', 'semplice', '#6a2f5a'), israele=('#e0cba2', 'semplice', '#8a2f3a'))[st if st in ('egitto', 'babilonia', 'persia') else 'israele']
    A, B = K.stanza(12, 9.5, 5.2, col[0], '#cbb189', finestre=[('o', 1.0, 1.0, 2.2, 3.6, True), ('n', -3.6, .9, 2.4, 3.6, True), ('n', 3.6, .9, 2.4, 3.6, True)], porte=[], pavmat='marmo', avanti=4.2, travi_=False)
    L.metti(A, una=True, ombra=False)
    P = B
    for x in (-4.4, 4.4):
        for y in (-.2, 2.2, 4.4):
            P += K.colonna(5.1, .36, ['#d9bb86', '#e6d6b8'][st != 'egitto'], col[1]).move((x, y, 0))
    P += K.gradini(3, 4.6, .15, .42, '#d9c29a', 'marmo').move((0, 2.6, 0))
    P.add('marmo', G.scatola(4.6, 1.6, .45, '#d9c29a', .02).move((0, 4.4, 0)))
    # tappeto che porta ai gradini
    P += K.tappeto(1.7, 6.0, (col[2], '#d9a94e', '#2a2238', '#efe0b8')).move((0, -.4, 0))
    for x in (-2.7, 2.7):
        P += K.drappo(1.5, 3.8, col[2], seme=s).move((x, 5.12, .9))
        q, f = K.braciere(1.0, .32)
        P += q.move((x * 1.02, 2.3, 0))
        L.fuoco((x * 1.02, 2.3, f[2]), .34, 2.0, 5.5, 4, fumo=False)
    L.metti(P)
    fondale(L)
    finestra_luce(L, (-6, .6, 4.0), 1.3, k=.28, lung=8)
    L.raggio((-1.6, 3.8, 2.6), 1.4, 6.4, (1.0, .85, .6), .16, -.5)
    L.polvere(80, (-4, 4, -2, 4, .3, 4), k=.5)
    L.posti['trono'] = (0, 4.2, .45)
    L.limiti = (-5.2, 5.2, -7, 3.5)
    L.suoni = ['sala']


@luogo('temple', 'sanctuary')
def _temple(L):
    s = L.seme
    notte = L.nome == 'sanctuary'
    L.tinta_luce('lucerna' if notte else 'stanza', faro=((-2.4, -1.6, 2.6), 118) if notte else ((-3.4, -2.6, 3.6), 112), raggio=3.4 if notte else 5.8)
    A, B = K.stanza(10, 8.5, 5.0, '#cdb283' if notte else '#dcc69c', '#c2a77c', finestre=[('o', 1.0, .8, 2.6, 3.8, True)], porte=[], pavmat='marmo', avanti=4.0)
    L.metti(A, una=True, ombra=False)
    P = B
    for x in (-3.6, 3.6):
        for y in (1.75, 3.35):
            P += K.colonna(4.8, .34).move((x, y, 0))
    P += K.gradini(3, 5.4, .15, .40, '#d6c096', 'marmo').move((0, 2.3, 0))
    P.add('marmo', G.scatola(5.4, 1.4, .45, '#d6c096', .02).move((0, 4.0, 0)))
    P += K.drappo(3.2, 3.9, '#5a2f6a', 11, '#d9a94e', s).move((0, 4.36, .5))
    P += menora(1.35).move((-1.9, 3.5, .45))
    for k in range(7):
        a = (k - 3) * .17
        L.fiammella((-1.9 + a, 3.5, .45 + 1.37), .9 if k == 3 else 0, 5.0, .04)
    P.add('oro', G.scatola(.7, .5, .75, '#c9963e', .02).move((1.9, 3.5, .45)))
    L.part.append(fumo((1.9, 3.5, 1.25), .22, (.7, .66, .6), .20, 1, 2.6))
    if notte:
        P += K.stuoia(.85, 1.95).move((0, .9, 0), G.giro(90))
        P += K.stuoia(.85, 1.95, '#b0905c').move((-3.0, -.2, 0), G.giro(8)) if False else K.Pezzi()
        q, f = K.lampada(1.0)
        P += q.move((-1.7, 1.5, 0))
        L.fiammella((-1.7 + f[0], 1.5, f[2]), 1.5, 5.0, .06)
    L.metti(P)
    fondale(L, 'notte' if notte else 'giorno')
    if not notte:
        finestra_luce(L, (-5, 1.2, 4.0), 1.2, k=.34, lung=8)
        L.raggio((-1.0, 3.4, 2.5), 1.1, 6.0, (1.0, .87, .62), .18, -.55)
    L.polvere(70, (-3.5, 3.5, -2, 3.5, .3, 4), k=.5)
    L.limiti = (-4.4, 4.4, -6.6, 2.4)
    L.suoni = ['sala']


def menora(h=1.4):
    P = K.Pezzi()
    c = '#d9a23a'
    P.add('oro', G.tornito([(0, 0), (.20, 0), (.18, .04), (.05, .10), (.03, .3)], c, 18), G.tubo([[0, 0, .1], [0, 0, h]], .022, lin(c), 8))
    for k in (1, 2, 3):
        a = np.linspace(-np.pi / 2, np.pi / 2, 17)
        P.add('oro', G.tubo(np.stack([np.sin(a) * .17 * k, 0 * a, h - np.cos(a) * .20 * k], 1), .017, lin(c), 7))
    for k in range(-3, 4):
        P.add('oro', G.tornito([(0, 0), (.02, 0), (.034, .03), (.028, .035), (0, .02)], c, 10).move((k * .17, 0, h)))
    return P


@luogo('prison', 'cave', 'lions', 'furnace', 'deep', 'belly', 'ark')
def _prison(L):
    s, n = L.seme, L.nome
    if n == 'furnace':
        return fornace(L)
    if n == 'deep':
        return abisso(L)
    if n == 'belly':
        return ventre(L)
    if n == 'ark':
        return dentro_arca(L)
    if n in ('cave', 'lions'):
        return grotta(L)
    L.tinta_luce('carcere')
    A, B = K.stanza(7.0, 5.2, 3.2, '#8f8272', '#7a6e60', finestre=[('n', -.9, .55, 2.1, 2.65, False)], porte=[('n', 2.2, 1.1, 0, 2.0, True)], mat='conci', pavmat='lastre', travi_=False)
    L.metti(A, una=True, ombra=False)
    P = B
    for x in np.linspace(-.18, .18, 3):
        P.add('ferro', G.cilindro(.018, .56, '#4a4440', 7).move((-.9 + x, 2.72, 2.1)))
    r = np.random.default_rng(s)
    f = N.ciuffo(3, 16, .30, '#c2a45c', .007)
    f.v[:, 2] *= .10
    L.forma(f, 'paglia', inst=N.matrici(N.sparsi(260, (-3.2, 3.2, .1, 2.4), s), (.7, 1.6), None, 0, s), ombra=False)
    for x in (-2.6, 2.95):
        P.add('ferro', G.anello(.07, .014, '#4f4945', 14, 6).move((x, 2.55, 1.35), G.giro(90, 'x')))
        for k in range(9):
            P.add('ferro', G.anello(.030, .009, '#5a534e', 10, 5, Ry=.045).move((x, 2.53, 1.24 - k * .062), G.giro(90 * (k % 2), 'z') @ G.giro(90, 'x')))
    P += K.vaso(.42, 0, '#7a5a44').move((-2.7, 1.9, 0))
    q, f = K.fiaccola_muro()
    P += q.move((1.25, 2.56, 1.75))
    L.fuoco((1.25 + f[0], 2.56 + f[1], 1.75 + f[2]), .22, 2.2, 5.0, 4, fumo=False)
    L.metti(P)
    fondale(L, 'notte')
    L.raggio((-.55, 1.6, 1.55), .7, 3.6, (.70, .82, 1.0), .42, -.28)
    L.polvere(50, (-2, 1.5, 0, 2.4, .2, 2.6), (.7, .85, 1.0), .6)
    L.limiti = (-3.0, 3.0, -5.0, 2.1)
    L.suoni = ['grotta', 'fuoco']


def volta(w=11, d=9, h=4.2, c='#8a7a68', seed=0, avanti=5.0, n=70, buco=None):
    """interno di una grotta: superficie di roccia vista da dentro"""
    th = np.linspace(0, np.pi, n)
    y = np.linspace(-avanti, d - avanti, 46)
    T, Y = np.meshgrid(th, y, indexing='ij')
    q = 1 + .10 * G.rumore2(T * 3, Y * .8, seed, 4, 1.2)
    fine = np.sqrt(np.clip((d - avanti - Y) / 1.6, 0, 1))
    k = .01 + .99 * fine
    x = -np.cos(T) * w / 2 * q * k
    z = np.sin(T) ** .7 * h * q * (.10 + .90 * fine) - .15
    f = G.telo(np.stack([x, Y, z], -1), c)
    m = f.v[len(f.v) // 2] - np.array([0, 0, 1.4])
    if np.dot(f.n[len(f.n) // 2], m) > 0:
        f.t, f.n = f.t[:, ::-1], -f.n
    if buco:
        t = f.v[f.t].mean(1)
        f.t = f.t[np.hypot(t[:, 0] - buco[0], t[:, 1] - buco[1]) > buco[2]]
    return f


def grotta(L):
    s, leoni = L.seme, L.nome == 'lions'
    L.tinta_luce('carcere', col=('#ffd9a0' if leoni else '#cfe0ff', 4.8), faro=((-.2, .9, 4.6), 120), raggio=3.8)
    c = '#9a8468' if leoni else '#8a7d70'
    L.metti(K.Pezzi().add('roccia', volta(11, 9, 4.4, c, s, buco=(0, 1.2, 1.15) if leoni else None)), una=True, ombra=False)
    h = lambda x, y: .03 * G.rumore2(x, y, s, 3, 1.0) * np.clip((np.abs(x) - 2.5) / 2, 0, 1)
    L.terra(h, '#8f7a5e', '#75634c', '#a48e70', n=60, far=24, y0=-8)
    L.sassi(50, (-5, 5, -1.5, 3.6), c, (.05, .45), s, [(0, -.6, 3.4, 1.9)])
    L.raggio((0, 1.3, 2.3), 1.9, 5.2, (1.0, .86, .6) if leoni else (.72, .84, 1.0), .42, .0)
    L.polvere(90, (-1.4, 1.4, .3, 2.2, .1, 4), (1, .85, .6) if leoni else (.75, .87, 1.0), .9)
    if leoni:
        L.lampade.append(dict(at=(0, -.6, 3.0), c='#ffd9a0', f=5.0, r=8))
        from . import oggetti as O                       # i leoni ci sono sempre: sdraiati intorno, tranquilli
        B = [O.Animale(L, sp, (x, y, 0), yaw, 1.0, 3 + i, posa) for i, (sp, x, y, yaw, posa) in enumerate((('leone', -2.35, 1.15, -28, 'giace'), ('leonessa', 2.45, 1.05, 205, 'giace'), ('leonessa', -1.05, 2.45, -62, 'giace'), ('leone', 1.35, 2.35, 236, 'sta')))]
        L.moto.append(lambda t, dt: [a.muovi(t) for a in B])
    else:
        P, f = K.falo(.34, s)
        L.metti(P.move((-2.1, 1.0, 0)))
        L.fuoco((-2.1, 1.0, .08), .38, 3.4, 7)
    L.limiti = (-3.8, 3.8, -4.4, 2.6)
    L.suoni = ['grotta', 'fuoco'] if not leoni else ['grotta']


def fornace(L):
    s = L.seme
    L.tinta_luce('lucerna', col=('#ffa24e', 5.0), faro=((-.4, 2.0, 3.4), 130), raggio=5.0, su=('#a04a24', .55), giu=('#e0702a', .60), aria=('#a83c12', .020, 30), orlo=('#ffb060', 2.4, (0, .95, .2)))
    A, B = K.stanza(9.5, 6.5, 5.0, '#7a4a34', '#6a3f2c', porte=[], mat='mattoni', pavmat='mattoni', avanti=3.2, travi_=False)
    L.metti(A, una=True, ombra=False)
    P = B
    P += K.arco(3.6, 2.4, .7, 1.4, '#7f4a32', .5, 'mattoni').move((0, 2.9, 0))
    r = np.random.default_rng(s)
    for i in range(40):
        a = r.uniform(0, np.pi)
        x, y = r.uniform(-4, 4), r.uniform(1.3, 2.7)
        P.add('legno', G.tubo([[x, y, .05], [x + np.cos(a) * .9, y + np.sin(a) * .4, r.uniform(.05, .35)]], .06, lin('#2f1c14'), 6))
    P.add('luce', *[G.sfera(1, ['#ff5a14', '#ff8a2a', '#ffb04a'][i % 3], 5, 8).move((r.uniform(-4.2, 4.2), r.uniform(.9, 2.9), .04), None, (r.uniform(.12, .4), r.uniform(.12, .3), .05)) for i in range(50)])
    L.metti(P)
    for i in range(9):
        x = -4 + i
        L.fuoco((x + r.uniform(-.2, .2), 1.6 + .8 * (i % 2), .05), r.uniform(.9, 1.5), 5.0 if i in (2, 6) else 0, 11, 4, fumo=False)
    for i in range(4):
        L.fuoco((-3.9 + i * 2.6, -1.6, .02), .55, 0, 5, 3, fumo=False)
    L.limiti = (-4.2, 4.2, -5.5, .6)
    L.suoni = ['fuoco forte']


def abisso(L):
    """nel fondo del mare: buio azzurro, raggi, bolle, il ventre del pesce"""
    s = L.seme
    L.tinta_luce('carcere', col=('#7fd0e0', 4.0), faro=((-.6, .6, 4.2), 130), raggio=4.4, su=('#2f7f94', .60), giu=('#12384a', .50), aria=('#0e4a60', .070, 60), orlo=('#a8ecf4', 1.6, (.2, .8, .6)), fuori=dict(top='#48b4c8', mid='#1f7d98', low='#0e4a60', nad='#0e4a60', glo='#0e4a60', cl='#2a8ca4', cd='#17647c'))
    h = lambda x, y: .12 * G.rumore2(x, y, s, 3, .7) * np.clip((np.abs(x) - 2) / 2, 0, 1)
    L.terra(h, '#4a6a68', '#3a5658', '#5f7a74', n=70, far=40, y0=-9)
    L.sassi(40, (-7, 7, 1, 9), '#4f6a68', (.15, .9), s)
    L.forma(N.ciuffo(2, 12, 1.7, '#3f8a62', .028), 'foglie', inst=N.matrici(N.sparsi(46, (-7, 7, .8, 8), s, [(0, 0, 2.2, 1.5)]), (.6, 1.4), None, .1, s, None, .35))
    L.raggio((-.8, 2, 3.0), 2.2, 8, (.45, .9, 1.0), .22, -.2)
    L.raggio((1.4, 3, 3.0), 1.4, 8, (.45, .9, 1.0), .15, -.12)
    r = np.random.default_rng(s)
    q = r.uniform(0, 1, (60, 5))

    def bolle(t):
        z = (q[:, 2] + t * (.07 + .05 * q[:, 3])) % 1
        return np.stack([(q[:, 0] - .5) * 7 + .15 * np.sin(t * 2 + q[:, 4] * 9), q[:, 1] * 4 - 1.5, z * 5, np.full(60, 3.0)], 1), np.stack([.03 + .05 * q[:, 4], .03 + .05 * q[:, 4], 0 * z, 0 * z], 1), np.concatenate([np.tile([.5, .95, 1.05], (60, 1)) * (.8 * np.sin(np.pi * z))[:, None], np.ones((60, 1))], 1)
    L.part.append(bolle)
    L.limiti = (-3.5, 3.5, -5, 3)
    L.vento = .25
    L.suoni = ['sotto acqua']


def ventre(L):
    """dentro il grande pesce: una volta di carne e costole nella penombra, un poco d'acqua, la luce che filtra dal mare"""
    s = L.seme
    L.tinta_luce('carcere', col=('#ffcf9e', 4.6), faro=((-1.3, -1.7, 3.0), 116), raggio=2.7, su=('#4f4668', .50), giu=('#4a2430', .42), aria=('#1c1420', .045, 40), orlo=('#7fdcec', 2.6, (.25, .85, .45)), look=dict(sat=1.05, contrast=1.10, exposure=.18))
    f = volta(8.4, 12, 4.1, '#6e343c', s, avanti=6.0, n=80)
    a = np.arctan2(f.v[:, 2] + .15, f.v[:, 0])
    pieghe = np.sin(f.v[:, 1] * 6.2 + .8 * np.sin(a * 3))
    f.v[:, :3] += -f.n * (.07 * pieghe)[:, None]                             # la parete è a pieghe
    f = G.Forma(f.v, f.t, None, f.c * (1 + .30 * pieghe)[:, None] * (1 + .25 * G.rumore2(a * 4, f.v[:, 1] * 2, s, 3, 1.5))[:, None])
    if (f.n @ V(0, 0, 1) * (f.v[:, 2] > 2.5)).sum() > 0:
        f.n = -f.n
    L.metti(K.Pezzi().add('cuoio', f), una=True, ombra=False)
    P = K.Pezzi()
    for i in range(9):                                                      # le costole: larghe in alto, sottili a terra
        y = -4.2 + i * 1.05
        th = np.linspace(.06, np.pi - .06, 30)
        k = np.sqrt(np.clip((5.6 - y) / 2.4, .05, 1))
        P.add('liscio', G.tubo(np.stack([-np.cos(th) * 3.98 * k, y + .5 * np.sin(th), np.sin(th) ** .75 * 3.92 * (.10 + .90 * k) - .10], 1), .055 + .085 * np.sin(th) ** .6, lin('#a98274'), 9))
    L.metti(P)
    h = lambda x, y: .05 * G.rumore2(x, y, s, 3, 1.2) * np.clip((np.abs(x) - .9) / 1.2, 0, 1) + .10 * np.clip(np.abs(x) - 1.4, 0, 3) ** 1.5 - .22 * np.exp(-((np.asarray(x, float) - .2) / 1.9) ** 2 - ((np.asarray(y, float) - 2.3) / .95) ** 2)
    L.terra(h, '#5e2e36', '#472128', '#784044', n=80, far=22, y0=-9, rough=.45)
    L.acqua(-.075, (-3.4, 3.8, .9, 4.4), .05, (.3, 1), '#12343e', '#2a5f68', 0, .5, n=60, lung=(.4, 3), prof=lambda x, y: np.clip((-.075 - h(x, y)) * 9, 0, 1))
    L.onde = None
    L.forma(N.ciuffo(2, 12, .8, '#2f6a4c', .024), 'foglie', inst=N.matrici(N.sparsi(26, (-3.0, 3.0, 1.1, 3.6), s, None, h), (.5, 1.1), None, .35, s, None, .25))        # le alghe
    from . import oggetti as O
    P = K.Pezzi()
    r = np.random.default_rng(s)
    for i in range(9):
        x, y = r.uniform(-2.4, 2.4), r.uniform(.8, 1.4)
        P += O.pesce(['#9ab4bc', '#b8a07a', '#8fb0a0'][i % 3], .22, i).move((x, y, float(h(x, y)) + .03), G.giro(r.uniform(0, 360)) @ G.giro(80, 'x'))
    L.metti(P)
    L.raggio((-1.3, 2.6, 2.2), 1.5, 5.5, (.45, .9, 1.0), .16, -.28)
    L.raggio((1.1, 3.2, 2.1), 1.0, 5.0, (.45, .9, 1.0), .11, .16)
    L.lampade.append(dict(at=(-1.2, 3.0, 2.2), c='#7fdcec', f=4.2, r=6, trema=.10, fase=1))
    L.polvere(60, (-2.4, 2.4, -1, 3.4, .2, 3), (.6, .95, 1.0), .7)
    L.limiti = (-2.9, 2.9, -5.4, 2.6)
    L.vento = .15
    L.suoni = ['sotto acqua', 'grotta']


def dentro_arca(L):
    s = L.seme
    L.tinta_luce('lucerna', raggio=3.6)
    P = K.Pezzi()
    n = 30
    for i in range(n):                  # fasciame ricurvo
        a0, a1 = -np.pi * .06 + (i / n) * np.pi * 1.12, -np.pi * .06 + ((i + .94) / n) * np.pi * 1.12
        v = []
        for a in (a0, a1):
            for y in (-5.5, 4.2):
                v.append([-np.cos(a) * 4.6, y, max(np.sin(a), -.02) ** 1 * 3.7 if np.sin(a) > 0 else np.sin(a) * 2.0])
        f = G.Forma(v, [[0, 1, 3], [0, 3, 2]], c=lin('#8a5f3c') * L.r.uniform(.75, 1.15))
        if np.dot(f.n[0], f.v.mean(0) - V(0, -.6, 1.2)) > 0:
            f.t, f.n = f.t[:, ::-1], -f.n
        f.x = f.v[:, [1, 0, 2]] + i
        P.add('legno', f)
    L.metti(P, una=True, ombra=False)
    P = K.Pezzi()
    f = G.scatola(9.4, 9.7, .2, '#8a6240').move((0, -.65, -.2))
    f.x = f.v[:, [1, 0, 2]]
    P.add('legno', f)
    f = G.scatola(9.4, .2, 5, '#7a5436').move((0, 4.2, -.2))
    f.x = f.v[:, [2, 0, 1]]
    P.add('legno', f)
    for y in (-3.4, -1.2, 1.0, 3.2):
        a = np.linspace(-.05, np.pi + .05, 24)
        g = G.tubo(np.stack([-np.cos(a) * 4.45, 0 * a + y, np.sin(a) * 3.55], 1), .13, lin('#6a4629'), 8)
        P.add('legno', g)
    for sg in (-1, 1):                  # recinti
        for x in (2.2, 2.9, 3.6):
            P.add('legno', G.scatola(.09, .09, 1.15, '#7a5436', .01).move((sg * x, 1.7, 0)))
        for z in (.45, .95):
            P.add('legno', G.scatola(1.7, .06, .10, '#8a6240', .01).move((sg * 3.0, 1.66, z)))
    P += K.sacco(.7).move((-1.4, 3.3, 0))
    P += K.vaso(.6).move((1.3, 3.4, 0))
    q, ff = K.lampada(0)
    P += q.move((-.5, 3.7, 1.7))
    L.metti(P)
    L.fiammella((-.5 + ff[0], 3.6, 1.75), 1.6, 6, .07)
    fi = N.ciuffo(3, 16, .30, '#c2a45c', .007)
    fi.v[:, 2] *= .12
    L.forma(fi, 'paglia', inst=N.matrici(N.sparsi(300, (-3.6, 3.6, -.5, 3.6), s), (.7, 1.6), None, 0, s), ombra=False)
    L.raggio((.9, 1.6, 2.2), .9, 4.4, (.75, .86, 1.0), .28, .30)
    L.limiti = (-3.2, 3.2, -5, 2.5)
    L.suoni = ['legno', 'pioggia lontana']
    from . import oggetti as O                                    # gli animali nei recinti, a due a due
    B = [O.Animale(L, sp, (x, y, 0), yaw, k, i, posa) for i, (sp, x, y, yaw, k, posa) in enumerate((('pecora', -2.95, 2.25, -62, .95, 'sta'), ('pecora', -3.55, 2.75, -48, .90, 'bruca'), ('asino', 3.05, 2.75, 232, .85, 'sta'), ('asino', 3.75, 3.05, 250, .80, 'bruca'), ('leone', -2.05, 3.35, -40, .80, 'giace'), ('leonessa', 1.55, 3.35, 215, .80, 'giace')))]

    def mv(t, dt):
        for a in B:
            a.muovi(t)
    L.moto.append(mv)
    mv(0, 0)


@luogo('stable')
def _stable(L):
    s = L.seme
    L.tinta_luce('lucerna', raggio=3.4)
    L.metti(K.Pezzi().add('roccia', volta(10, 8.6, 3.9, '#a08564', s)), una=True, ombra=False)
    h = lambda x, y: 0 * np.asarray(x, float)
    L.terra(h, '#a88a5c', '#8a6e48', '#bc9c6c', n=50, far=20, y0=-7)
    P = K.Pezzi()
    for x in (-2.7, 2.7):
        P.add('legno', G.tubo([[x, 1.7, 0], [x, 1.7, 2.7]], .09, lin('#6b4a30'), 9), G.tubo([[x, 1.7, 2.0], [x * .72, 1.7, 2.7]], .055, lin('#6b4a30'), 7))
    P.add('legno', G.tubo([[-3.3, 1.7, 2.75], [3.3, 1.7, 2.75]], .10, lin('#6b4a30'), 9))
    P += K.sacco(.7).move((-3.0, 2.2, 0))
    P += K.vaso(.6).move((-2.4, 2.4, 0))
    L.metti(P)
    fi = N.ciuffo(3, 18, .34, '#d2b264', .007)
    fi.v[:, 2] *= .22
    L.forma(fi, 'paglia', inst=N.matrici(N.sparsi(620, (-3.8, 3.8, -1.6, 3.2), s), (.6, 1.6), None, .1, s), ombra=False)
    q, f = K.lampada(0)
    L.metti(q.move((1.85, 1.45, 1.9)).add('panno', G.tubo([[1.85, 1.45, 1.95], [1.85, 1.6, 2.75]], .008, lin('#8a7a5a'), 5)))
    L.fiammella((1.85 + f[0], 1.45, 1.9 + f[2]), 2.4, 6.5, .08)
    L.lampade.append(dict(at=(-.45, .55, .95), c='#ffd08a', f=1.6, r=4.0, trema=.04, fase=2))
    L.polvere(70, (-2.5, 2.5, -1, 2.5, .2, 2.6), (1.0, .8, .5), .6)
    L.limiti = (-3.6, 3.6, -4.8, 2.0)
    L.suoni = ['grilli', 'stalla']
    from . import oggetti as O                                    # il bue e l'asinello: tradizione del presepe, dietro alla mangiatoia
    B = [O.Animale(L, 'bue', (1.55, 3.05, 0), 196, .92, 2, 'giace'), O.Animale(L, 'asino', (-1.55, 2.95, 0), -24, .95, 1, 'sta')]

    def mv(t, dt):
        for a in B:
            a.muovi(t)
    L.moto.append(mv)
    mv(0, 0)


# --------------------------------------------------------------------------------------------------------- luoghi unici
@luogo('tent')
def _tent(L):
    s = L.seme
    notte = s % 3 != 1
    h = campagna(L, 'notte' if s % 2 == 0 else 'tramonto', '#a48a58', '#867a48', '#c9ad7c', 8, s, (0, .1, 1.6, .6), 4, 0, querce=6, erba=700, erbac='#98925a', muretti=False, sassi=60)
    L.metti(K.tenda_beduina(5.6, 3.8, 2.6, '#5a4030', '#a07a50').move((-3.4, 3.4, 0), G.giro(14)))
    L.metti(K.tenda_beduina(4.6, 3.4, 2.3, '#7a5a3e', '#c9a878').move((7.5, 9.0, 0), G.giro(-20)))
    P = K.tappeto(2.6, 1.8).move((-3.2, 2.7, 0), G.giro(14))
    P += K.vaso(.6, 0).move((-1.0, 3.0, 0))
    P += K.vaso(.42, 1).move((-.6, 3.2, 0))
    q, f = K.falo(.42, s)
    P += q.move((1.9, 1.5, 0))
    L.metti(P)
    L.fuoco((1.9, 1.5, .10), .46, 4.2, 8, 5)
    L.alberi([N.quercia(s + 2, 4000, 6.4, '#5f7a40', 1.2)], [[4.6, 4.6, 0]], (1.0, 1.02), s)
    q, f = K.lampada(.9)
    L.metti(q.move((-3.9, 2.9, 0)))
    L.fiammella((-3.9 + f[0], 2.9, f[2]), 2.2, 5.5, .06)
    L.suoni = ['grilli', 'fuoco'] if L.ora == 'notte' else ['uccelli', 'fuoco']


@luogo('tomb')
def _tomb(L):
    """sepolcro scavato nella roccia, con la pietra che rotola"""
    s = L.seme
    st = L.nome
    h0 = campagna(L, 'alba', '#9a9258', '#7a8446', '#d6bd90', 7, s, (.3, .05, 1.4, .9), 12, 8, erba=900, erbac='#90a052', fiori=130, sassi=50, muretti=False, cespugli=34, piano=(10, 9))
    P = K.Pezzi()
    r = np.random.default_rng(s)
    # parete di roccia con l'apertura
    n, m = 60, 90
    v, u = np.meshgrid(np.linspace(0, 1, n), np.linspace(-1, 1, m), indexing='ij')
    x = u * 9.5 + 1.6
    z = v * 4.8 * (1 - .55 * np.abs(u) ** 2.2) - .2
    y = 3.0 + .9 * np.abs(u) ** 2 * 3 + 1.4 * v ** 2 + .30 * G.rumore2(x, z, s + 1, 4, .9) * np.clip(np.hypot(x - 1.2, z - .8) - 1.0, 0, 1)
    f = G.telo(np.stack([x, y, z], -1), '#c2a684')
    if f.n[len(f.n) // 2, 1] > 0:
        f.t, f.n = f.t[:, ::-1], -f.n
    q = f.v[f.t].mean(1)
    f.t = f.t[~((np.abs(q[:, 0] - 1.2) < .62) & (q[:, 2] < 1.55))]
    P.add('roccia', f)
    P.add('intonaco', G.scatola(.22, .5, 1.62, '#c9ad88', .04).move((1.2 - .72, 2.95, 0)), G.scatola(.22, .5, 1.62, '#c9ad88', .04).move((1.2 + .72, 2.95, 0)), G.scatola(1.75, .5, .26, '#c9ad88', .05).move((1.2, 2.95, 1.6)))
    P.add('scuro', G.scatola(1.3, .05, 1.7, '#120d0c').move((1.2, 4.6, 0)), G.scatola(.05, 1.6, 1.7, '#1c1512').move((.55, 3.8, 0)), G.scatola(.05, 1.6, 1.7, '#1c1512').move((1.85, 3.8, 0)), G.scatola(1.3, 1.6, .05, '#1c1512').move((1.2, 3.8, 1.62)))
    P.add('intonaco', G.scatola(3.8, .55, .16, '#bfa27e', .03).move((2.3, 2.62, -.08)))
    P += K.gradini(2, 1.6, .10, .4, '#c9ad88').move((1.2, 1.7, -.12))
    L.metti(P)
    g = N.cespuglio(s, '#7f9048', 520)
    p = np.stack([r.uniform(-7, 10, 26), np.zeros(26), np.zeros(26)], 1)
    p[:, 1] = 3.1 + 2.6 * ((p[:, 0] - 1.6) / 9.5) ** 2 + r.uniform(.4, 1.6, 26)
    p[:, 2] = 4.0 * (1 - .55 * np.abs((p[:, 0] - 1.6) / 9.5) ** 2.2) + r.uniform(-.6, .2, 26)
    L.forma(g, 'foglie', inst=N.matrici(p, (.6, 1.3), None, .1, s, None, .4))
    L.posti['tomba'] = (1.2, 2.9)
    L.raggio((-4, 9, 6), 5, 14, (1.0, .84, .6), .15, -.5)
    L.polvere(50, k=.5)
    L.suoni = ['uccelli']


@luogo('sycamore')
def _syc(L):
    s = L.seme
    via(L, 'giorno', s + 2, 6.4, 4, 'mura')
    tr, fo = sicomoro()
    L.forma(tr, 'legno', uni=dict(rough=.9, scale=.8))
    L.forma(fo, 'foglie')
    L.posti['ramo'] = (2.75, 1.35, 2.42)


def sicomoro(x=2.6, y=2.1):
    """il sicomoro di Zaccheo: tronco grosso e un ramo robusto su cui sedersi"""
    P = [N._tronco([[x + .3, y + .3, -.1], [x + .15, y + .15, .9], [x, y, 1.9], [x - .1, y + .1, 2.9]], .46, .30, lin('#8a7258'), 1, 14)]
    rami = [[[x, y, 1.75], [x - .1, y - .5, 2.15], [x + .15, y - 1.0, 2.32], [x + .9, y - 1.35, 2.55]], [[x, y, 2.4], [x - 1.0, y - .2, 3.0], [x - 2.1, y - .4, 3.6]], [[x, y, 2.6], [x + 1.0, y + .4, 3.3], [x + 2.0, y + .7, 4.0]], [[x, y, 2.8], [x + .1, y + .6, 3.9], [x + .2, y + 1.0, 4.8]], [[x - .1, y, 2.8], [x - .9, y + .7, 3.8], [x - 1.4, y + 1.0, 4.6]]]
    for i, q in enumerate(rami):
        P.append(N._tronco(q, .20 if i == 0 else .15, .06, lin('#8a7258'), i, 9))
    cc = [q[-1] for q in rami[1:]] + [[x - 1.5, y, 4.4], [x + 1.2, y, 4.9], [x - .2, y + .3, 5.4], [x + 2.2, y - .2, 4.6], [x + 1.6, y - 1.3, 3.5], [x - 2.4, y + .4, 4.2]]
    fo = N._foglie(cc, [[1.15, 1.05, .75]] * len(cc), 5200, .12, lin('#6f8f40'), 3, 1.25)
    t = N._merge(*P)
    return t, fo


@luogo('loaves')
def _loaves(L):
    s = L.seme
    h = campagna(L, 'giorno', '#7f9a46', '#6a883c', '#c9b484', 9, s, (0, .1, 1.4, .3), 5, 3, querce=2, erba=1800, erbac='#86a848', fiori=170, sassi=30, muretti=False, piano=(16, 12))
    folla_lontana(L, h, s, 230, (-20, 20, 6.5, 27), seduti=True)
    L.suoni = ['brezza', 'uccelli', 'brusio']


def folla_lontana(L, h, s, n=200, area=(-20, 20, 8, 26), seduti=False):
    """gente lontana: gli stessi personaggi della folla, fermi in posa e semplificati, rivolti verso chi parla"""
    from .comparse import figura
    r = np.random.default_rng(s)
    p = N.sparsi(n, area, s, None, h, .95 if seduti else .75)
    g = np.degrees(np.arctan2(-p[:, 1] - 1, -p[:, 0])) + r.normal(0, 16, len(p))
    pose_ = (['sit', 'sittalk', 'siteat', 'sit'] if seduti else ['stand', 'talk', 'stand', 'praise'])
    for k in range(8):
        for vicino, cella in ((True, .042), (False, .075)):
            i = np.flatnonzero((np.arange(len(p)) % 8 == k) & ((p[:, 1] < area[2] + 5) == vicino))
            if len(i):
                f = figura(L.gl, f'folla{k}', pose_[k % 4], cella, k, **(dict(terra=1) if seduti else {}))
                L.forma(f, 'panno', inst=N.matrici(p[i], (.94, 1.05), g[i], 0, s + k), ombra=vicino)


def betesda(L):
    """la vasca dai cinque portici"""
    s = L.seme
    L.tinta_luce('giorno')
    h = lambda x, y: np.where((np.abs(x) < 7.6) & (y > 2.0) & (y < 9.0), -1.2, 0.0)
    P = K.Pezzi()
    P.add('lastre', G.scatola(30, 12, .4, '#d3bb94').move((0, -4.0, -.4)), G.scatola(30, 8, .4, '#d3bb94').move((0, 13.0, -.4)), G.scatola(7.4, 7, .4, '#d3bb94').move((-11.3, 5.5, -.4)), G.scatola(7.4, 7, .4, '#d3bb94').move((11.3, 5.5, -.4)))
    for i in range(3):
        P.add('intonaco', G.scatola(15.2, .4, .18, '#dcc6a0', .02).move((0, 2.2 + i * .38, -.18 - i * .18)))
    P.add('intonaco', G.scatola(15.4, 7.2, .1, '#8fb0a4').move((0, 5.5, -1.3)))
    for x in np.linspace(-8.6, 8.6, 7):
        P += K.colonna(3.9, .30).move((x, 10.2, 0))
    for y in (3.0, 6.4):
        for x in (-8.6, 8.6):
            P += K.colonna(3.9, .30).move((x, y, 0))
    P.add('intonaco', G.scatola(19.4, 1.0, .5, '#e0cca4', .04).move((0, 10.2, 3.9)), G.scatola(1.0, 9, .5, '#e0cca4', .04).move((-8.6, 6.2, 3.9)), G.scatola(1.0, 9, .5, '#e0cca4', .04).move((8.6, 6.2, 3.9)))
    P.add('conci', G.scatola(26, .6, 4.6, '#d3b68a').move((0, 14.0, 0)))
    P += K.vaso(.6).move((-5.2, 1.0, 0))
    L.metti(P)
    L.suolo = lambda x, y: 0 * np.asarray(x, float)
    L.acqua(-.36, (-7.6, 7.6, 2.4, 9.0), .06, (.5, 1), '#2a7f8a', '#7fcac0', .15, n=90, lung=(.5, 4))
    for i, q in enumerate(Pezzi_lontani(s)):
        r = np.random.default_rng(s + i)
        p = np.stack([r.uniform(-30, 30, 14), r.uniform(18, 44, 14), 0 * r.uniform(0, 1, 14)], 1)
        p[:, 2] = np.clip(p[:, 1] - 18, 0, 99) * .16
        L.copie(q, N.matrici(p, (1.1, 1.8), r.uniform(-20, 20, 14), 0, s + i), ombra=False)
    f = N.monti(380, 60, s, '#a39aac')
    L.forma(f, 'liscio', uni=dict(rough=.97, grain=.25, relief=.0, scale=.05), ombra=False)
    L.alberi([N.cipresso(s)], [[-12, 16, 0], [12.5, 17, 0], [5, 18, 0]], (1.0, 1.3), s, .1)
    L.suoni = ['piazza', 'fontana']


def acque_fuori(L, sera=False):
    """fuori dalla finestra dell'arca: il cielo, le acque e le prime cime che spuntano (colori già dipinti, come nei fondali)"""
    alto, basso, mare, riva, sole = ('#5c5aa0', '#f2a062', '#3a5c78', '#e09a6a', '#ffd9a0') if sera else ('#3f7fc8', '#cfe3ec', '#256b88', '#8fbcc4', '#fff3d6')
    X = []
    u, v = np.meshgrid(np.linspace(0, 2 * np.pi, 97), np.linspace(-.06, 1.25, 34))
    f = G.telo((np.stack([np.cos(u) * np.cos(v), np.sin(u) * np.cos(v), np.sin(v)], -1) * 180)[::-1])
    e = np.clip(f.v[:, 2] / 180, 0, 1)[:, None]
    nu = np.clip(G.rumore2(f.v[:, 0] * .26 + 4, f.v[:, 1] * .26 + f.v[:, 2] * .9, 5, 4, .030) * 2.5 - 1.05, 0, 1)[:, None] * np.clip(1 - e * 1.4, 0, 1)
    f.c = np.clip((lin(basso) * (1 - e ** .5) + lin(alto) * e ** .5) * (1 - .65 * nu) + lin('#fff6ea' if not sera else '#ffcf9e') * .65 * nu, 0, 1)
    f.n = -norm(f.v)
    X.append(f)
    x, y = np.meshgrid(np.linspace(-150, 150, 160), np.r_[np.linspace(3.4, 40, 60), np.linspace(42, 176, 50)])
    f = G.telo(np.stack([x, y, 0 * x - 3.4], -1))
    if f.n[:, 2].mean() < 0:
        f.n, f.t = -f.n, f.t[:, ::-1]
    d = np.clip(f.v[:, 1:2] / 170, 0, 1) ** .6
    o = np.clip(G.rumore2(f.v[:, 0] * .35, f.v[:, 1] * 1.6, 9, 3, .30) * 1.6 - .55, 0, 1)[:, None]
    lu = np.exp(-((f.v[:, :1] - f.v[:, 1:2] * .16) / (3 + f.v[:, 1:2] * .10)) ** 2) * np.clip(G.rumore2(f.v[:, 0] * .9, f.v[:, 1] * 3.0, 11, 2, .5) * 2.6 - 1.2, 0, 1)[:, None]
    f.c = np.clip((lin(mare) * (1 - d) + lin(riva) * d) * (.86 + .34 * o) + lin(sole) * lu * .9, 0, 1)
    X.append(f)
    r = np.random.default_rng(7)
    k = norm(V(-.6, -.35, .55) if not sera else V(.7, -.2, .30))
    for i, (cx, cy, R, H) in enumerate(((-7, 74, 9, 2.7), (17, 96, 14, 4.4), (-22, 124, 22, 6.2), (40, 142, 26, 7.6), (5, 156, 18, 3.4), (-58, 150, 30, 8.0), (13, 52, 4, .9))):
        a, q = np.meshgrid(np.linspace(0, 2 * np.pi, 49), np.linspace(0, 1, 20))
        q2 = q * (1 + .22 * np.sin(a * 3 + i) + .12 * np.sin(a * 7 + i * 2))
        z = H * (1 - q) ** 1.35 * (1 + .55 * (G.rumore2(np.cos(a) * q * 3 + i, np.sin(a) * q * 3, 4, 4, 1.1) - .5) * np.clip(q * 5, 0, 1)) - .3
        f = G.telo(np.stack([cx + np.cos(a) * q2 * R, cy + np.sin(a) * q2 * R, z - 3.4], -1))
        if f.n[:, 2].mean() < 0:
            f.n, f.t = -f.n, f.t[:, ::-1]
        li = np.clip(f.n @ k, 0, 1)[:, None]
        w = 1 - np.exp(-np.hypot(cx, cy) / 330)
        c = lin('#8f8466') * (1 - np.clip((f.v[:, 2:3] + 3.4) / H, 0, 1)) + lin('#7d8a5a') * np.clip((f.v[:, 2:3] + 3.4) / H, 0, 1)
        f.c = np.clip(c * (lin('#ffe2b8' if not sera else '#ffb27a') * li * 1.25 + lin('#7f95b5') * .55) * (1 - w) + lin(basso) * w * .92, 0, 1)
        X.append(f)
    f = G.unisci(*X)
    f.ao = np.ones(len(f.v))
    L.metti(K.Pezzi().add('luce', f), ombra=False, power=1.25 if sera else 1.3)


@luogo('dove')
def _dove(L):
    """la stanza alta dell'arca con la finestra aperta sulle acque: da qui Noè manda fuori la colomba"""
    s = L.seme
    sera, L.luce_sua = L.vuole == 'tramonto', True
    L.tinta_luce('stanza', faro=((1.6, 1.2, 2.3), 110), raggio=4.4, **(dict(col=('#ffc48a', 4.0)) if sera else {}))
    A, B = K.stanza(7.6, 5.2, 3.0, '#8a603c', '#7d5737', finestre=[('n', 1.25, 1.75, .98, 2.20, False)], mat='legno', pavmat='legno', avanti=2.6)
    L.metti(A, una=True, ombra=False)
    P = B
    for x in (.30, 2.20):                                        # lo stipite e l'imposta aperta
        P.add('legno', G.scatola(.12, .16, 1.46, '#5f3f28', .02).move((x, 2.56, .86)))
    P.add('legno', G.scatola(2.10, .18, .12, '#5f3f28', .02).move((1.25, 2.55, 2.20)), G.scatola(2.16, .30, .09, '#6b4a30', .02).move((1.25, 2.50, .89)))
    P.add('legno', G.scatola(.94, .06, 1.24, '#7a5436', .02).move((2.74, 2.44, .97), G.giro(-14)))
    for x in (-3.4, -1.75, 3.55):                                # le costole dello scafo
        P.add('legno', G.tubo([[x, 2.52, 0], [x, 2.50, 1.7], [x * .97, 2.36, 2.7], [x * .9, 1.9, 3.0]], .10, lin('#5a3b25'), 9))
    P += K.sacco(.75).move((-2.7, 1.9, 0))
    P += K.sacco(.62).move((-3.05, 1.35, 0))
    P += K.vaso(.62, 1).move((-2.0, 2.15, 0))
    P += K.cesta(.24, .26).move((3.0, 1.7, 0))
    L.metti(P)
    fi = N.ciuffo(3, 14, .28, '#c2a45c', .007)
    fi.v[:, 2] *= .14
    L.forma(fi, 'paglia', inst=N.matrici(N.sparsi(170, (-3.5, 3.5, -1.0, 2.3), s), (.6, 1.4), None, 0, s), ombra=False)
    acque_fuori(L, sera)
    finestra_luce(L, (1.25, 2.55, 1.75), 1.5, (1.0, .74, .48) if sera else (1.0, .93, .78), k=.17, rot=.35)
    L.polvere(70, (-1.5, 2.6, -.5, 2.4, .3, 2.6), k=.7)
    L.posti['colomba'] = ((1.0, 1.55, 1.42), (1.35, 2.75, 1.72), (9.0, 62.0, 13.0))      # mano di Noè, finestra, lontano
    L.limiti = (-3.2, 3.2, -5.2, 2.2)
    L.suoni = ['legno', 'vento']


@luogo('moriah', 'fire', 'cross', 'rainbow')
def _moriah(L):
    s, n = L.seme, L.nome
    ora = {'moriah': 'alba', 'fire': 'coperto', 'cross': 'tempesta', 'rainbow': 'giorno'}[n]
    if n == 'cross':
        L.tinta_luce('tramonto')
        h = lambda x, y: 1.6 * np.exp(-((x / 9) ** 2 + ((y - 9) / 6) ** 2)) * 1.6 + .04 * G.rumore2(x, y, s, 3, .6) * np.clip((np.abs(x) - 4) / 4, 0, 1)
        L.terra(h, '#8a7258', '#6f5a46', '#a08a6c', pth=(0, 0, 1.5, .5))
        P = K.Pezzi()
        for (x, y, k) in ((0, 9, 1.25), (-3.6, 9.8, 1.0), (3.6, 9.8, 1.0)):
            z = float(h(np.array(x), np.array(y)))
            for f in (G.scatola(.24, .20, 3.6 * k, '#5a3f2c', .02).move((x, y, z - .1)), G.scatola(1.9 * k, .18, .22, '#5a3f2c', .02).move((x, y - .02, z + 2.5 * k))):
                f.x = f.v[:, [2, 0, 1]]
                P.add('legno', f)
        L.metti(P)
        L.sassi(80, (-12, 12, -4, 14), '#8a7864', (.05, .4), s, [(0, -1, 4.2, 2.4)])
        L.erba(260, (-10, 10, -4, 12), '#8a8052', .2, s)
        paese(L, h, (-16, 40), 20, s)
        f = N.monti(420, 60, s, '#5f4a66')
        L.forma(f, 'liscio', uni=dict(rough=.97, grain=.25, relief=.0, scale=.05), ombra=False)
        L.suoni = ['vento']
        return
    h = campagna(L, ora, '#b09a66', '#8f8a50', '#d3ba8a', 16, s, (0, .1, 1.5, .5), 4 if n != 'rainbow' else 0, 0, querce=2 if n == 'moriah' else 0, erba=600, erbac='#9aa054' , sassi=150, muretti=False, valle=2.0, monti=('#9a8aa4', 150, 430), fiori=120 if n == 'rainbow' else 0)
    L.sassi(16, (-20, 20, 5, 24), '#b39a7c', (.6, 2.0), s + 3)
    if n == 'rainbow':
        arcobaleno(L)
    if n == 'rainbow':
        arca_ferma(L, (-9.5, 17, 0), h)
    if n == 'fire':
        altare_grande(L, (0, 1.6, 0))
    L.suoni = ['vento'] if n == 'fire' else ['uccelli', 'brezza']


def arcobaleno(L, on=None):
    n, m = 60, 9
    a = np.linspace(.03, np.pi - .03, n)
    c = [lin(k) for k in ('#d83a3a', '#e87a2e', '#f2cf3a', '#4fb04a', '#3a8ad0', '#4a4ab0', '#8a4ab0')]
    pc, ps, pk = [], [], []
    for j in range(7):
        R = 62 - j * 1.5
        for i in range(n):
            pc.append([-np.cos(a[i]) * R + 4, 120, np.sin(a[i]) * R - 8, 0]), ps.append([7.5, 7.5, 0, 0]), pk.append([*(c[j] * .20), .0])
    pc, ps, pk = np.array(pc), np.array(ps), np.array(pk)
    pk[:, 3] = .5
    L.part.append(lambda t: (pc, ps, pk * (1.0 if on is None else on(t))))


def arca_ferma(L, at, h=None):
    P = scafo_arca()
    z = 0 if h is None else float(h(np.array(at[0]), np.array(at[1])))
    L.metti(P.move((at[0], at[1], z - .4), G.giro(18) @ G.giro(3, 'x')))


def scafo_arca(k=1.0):
    """l'arca di Noè: grande scafo di legno con la casa sopra"""
    P = K.Pezzi()
    n, m = 9, 40
    v, u = np.meshgrid(np.linspace(0, 1, n), np.linspace(-1, 1, m), indexing='ij')
    larg = 2.1 * (1 - np.abs(u) ** 3.2 * .75)
    for sg in (-1, 1):
        y = sg * larg * (.55 + .45 * v ** .7)
        z = v * 2.6 + .75 * np.abs(u) ** 3
        f = G.telo(np.stack([u * 7.5 * (1 + .05 * v), y, z], -1), '#8a5f3c')
        if (f.n[:, 1] * sg).mean() < 0:
            f.t, f.n = f.t[:, ::-1], -f.n
        f.x = f.v * [1, 0, 0] + np.stack([0 * f.v[:, 0], f.v[:, 2] * 1.0, f.v[:, 2]], 1)
        f.c = f.c * (.82 + .30 * (np.floor(v * 12) % 2))[..., None].reshape(-1, 1)
        P.add('legno', f)
    f = G.scatola(13.4, 3.6, .15, '#7a5234').move((0, 0, 2.45))
    P.add('legno', f)
    for kk in range(2):
        f = G.scatola(10.5 - kk * .6, 2.9 - kk * .3, 1.25, lin('#9a6c44') * (1 - .06 * kk), .04).move((0, 0, 2.6 + kk * 1.25))
        P.add('legno', f)
        for x in np.linspace(-4.4, 4.4, 9):
            P.add('scuro', G.scatola(.42, .04, .42, '#22160f').move((x, -(1.45 - kk * .15) - .02, 3.05 + kk * 1.25)))
    for sg in (-1, 1):
        q = np.array([[-5.6, sg * 1.9, 4.9], [5.6, sg * 1.9, 4.9], [5.6, 0, 6.0], [-5.6, 0, 6.0]])
        f = G.Forma(q, [[0, 1, 2], [0, 2, 3]], c='#6f4a30')
        if f.n[0, 2] < 0:
            f.t, f.n = f.t[:, ::-1], -f.n
        P.add('legno', f)
    P.add('legno', G.scatola(1.5, .12, 1.9, '#5f3f28', .02).move((1.0, -2.1, .75)))
    return P.move(s=k)


def altare_grande(L, at):
    """l'altare di dodici pietre con la legna sopra"""
    P = K.Pezzi()
    r = np.random.default_rng(12)
    x, y, z = at
    for i in range(12):
        a = i % 6
        b = i // 6
        P.add('roccia', G.scatola(.50, .85, .46, lin('#c2ac8a') * r.uniform(.8, 1.08), .07, 1, .02, i).move((x - 1.25 + a * .50, y + r.normal(0, .02), z + b * .46), G.giro(r.uniform(-4, 4))))
    for i in range(9):
        P.add('legno', G.tubo([[x - 1.1, y - .3 + .08 * i, z + .97 + .08 * (i % 2)], [x + 1.1, y - .32 + .08 * i, z + 1.0 + .06 * (i % 2)]], .055, lin('#6a4a32'), 7))
    L.metti(P)
    L.posti['altare'] = (x, y, z + 1.05)
