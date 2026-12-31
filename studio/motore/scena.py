"""
Una scena messa in piedi dal copione dell'app: chi c'è, dove sta, come cammina, chi guarda, che cosa tiene in mano, che faccia fa.
Tutto è funzione del tempo: ogni pezzo del cartone può essere disegnato da un processo diverso e combacia con gli altri.

Copione:  chi posa[/posa2.frazione] x[>x2] [f = verso sinistra] [s scala] [y altezza nel disegno] [t compare] [h scompare] [n quanti] [+oggetto]
"""
import json
import re
import sys
import zlib
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'serie'))
import tempi  # noqa: E402
from adatta import adatta  # noqa: E402
from lp import lips  # noqa: E402
from lp.act import ease, noise, saccade  # noqa: E402

from . import cose as C  # noqa: E402
from . import geo as G  # noqa: E402
from . import kit as K  # noqa: E402
from . import oggetti as O  # noqa: E402
from . import pose as P  # noqa: E402
from .attore import Attore  # noqa: E402
from .vesti import prepara
from .personaggi import FOLLA, app, scheda  # noqa: E402

V = lambda *a: np.array(a, float)
PX = .0215                                      # metri per punto del vecchio disegno
PROPRIO = re.compile(r'^(sasso_volo|fuococielo|luce|altare|porta|acque|mura|catene|pietratomba|carrifuoco|pescione|casaroccia|casarena|freccia_volo)$')
VEL = {'walk': 1.02, 'run': 2.75, 'limp': .50, 'march': .95, 'carrywalk': .82, 'holdwalk': .95}
# dove si può camminare: x0, x1, y0, y1, strada che va verso il fondo
AREE = {'city': (-2.3, 2.3, -4, 11, 1), 'jar': (-2.1, 2.1, -4, 9, 1), 'courtyard': (-2.7, 2.7, -3, 7, 1), 'house': (-3.0, 3.0, -2.4, 1.9, 0), 'lamp': (-2.9, 2.9, -2.4, 1.9, 0), 'upperroom': (-3.0, 3.0, -2.4, 1.9, 0),
        'table': (-3.4, 3.4, -2.4, 1.9, 0), 'roof': (-3.4, 3.4, -2.4, 1.9, 0), 'palace': (-4.6, 4.6, -3.4, 3.0, 0), 'egypt': (-4.6, 4.6, -3.4, 3.0, 0), 'temple': (-4.0, 4.0, -3, 2.4, 0), 'sanctuary': (-4.0, 4.0, -3, 2.4, 0),
        'prison': (-2.9, 2.9, -2.4, 1.9, 0), 'cave': (-3.2, 3.2, -2.4, 1.9, 0), 'lions': (-3.2, 3.2, -2.4, 1.9, 0), 'furnace': (-3.8, 3.8, -2.4, .7, 0), 'deep': (-2.6, 2.6, -2, 1.5, 0), 'belly': (-2.4, 2.4, -2, .7, 0), 'ark': (-2.7, 2.7, -2, 1.7, 0),
        'stable': (-3.1, 3.1, -2.4, 1.7, 0), 'tent': (-2.6, 2.6, -2.6, 1.6, 0)}
APERTO = (-8.5, 8.5, -3.2, 5, 0)
MARE = {'sea', 'storm', 'waves'}
STILE = {**{k: 'babilonia' for k in ('daniele', 'fornace', 'giona')}, **{k: 'persia' for k in ('ester', 'neemia')}, **{k: 'egitto' for k in ('giuseppe', 'mose', 'mar-rosso')}}
RACCOLTE = {'batte', 'chino', 'pray', 'kneel', 'weep', 'kneelweep', 'sad', 'sitweep', 'sitpray', 'bow', 'prostrate', 'sleep', 'lie', 'fallen', 'full'}      # la testa la decide la posa
PORTA = {'giu': (None, 'porta'), 'asta': (None, 'bastone'), 'fiaccola': (None, 'bastone'), 'lama': (None, 'porta'), 'scettro': (None, 'bastone'), 'tromba': (None, 'porta'), 'fionda': (None, 'giu2'), 'pugno': (None, 'giu2'), 'palmo': ('vita', 'regge'),
         'braccia': ('regge', 'regge'), 'leggere': ('regge', 'regge'), 'spalla': (None, 'pugno'), 'sulla spalla': (None, 'pugno'), 'collo': ('regge', 'regge'), 'cullare': ('regge', 'regge'), 'coppa': (None, 'regge'), 'olio': (None, 'porta')}
LIBERE = {'stand', 'idle', 'walk', 'talk', 'sit', 'sittalk', 'march', 'hold', 'holdwalk', 'guard', 'call', 'fear', 'run', 'throne', 'thronetalk', 'carry', 'carrywalk'}   # pose in cui le mani possono tenere altro
MODI = {'calmo': {'calmo': .55, 'tenerezza': .35}, 'vivo': {'sorriso': .42, 'stupore': .10}, 'piano': {'tenerezza': .70}, 'normale': {'calmo': .9}, 'stanco': {'stanco': .5, 'triste': .35}, 'grido': {'grido': .8}, 'comando': {'autorevole': .85}}


class Voce:
    """una riga del copione, con i tempi già in secondi"""

    def __init__(self, S, testo, i):
        w = testo.split()
        self.i, self.testo, self.chi = i, testo, w[0]
        self.f, self.s, self.y, self.t, self.h, self.n, self.ogg = False, 1.0, None, None, None, 1, []
        self.y1 = None                                              # y214>-180: cammina in profondità, verso il fondo della scena
        self.pose = []
        for k, p in enumerate(w[1].split('/')):
            m = re.match(r'^([a-z]+)(?:\.(\d+))?$', p)
            quando = m[2] or ('5' if k else None)              # posa/altra senza momento: cambia a metà scena, come nell'app
            self.pose.append((m[1], None if not quando else S.tempo(float('0.' + quando))))
        a, _, b = w[2].partition('>')
        self.x, self.x1 = float(a), float(b) if b else float(a)
        for q in w[3:]:
            if q == 'f':
                self.f = True
            elif q[0] == '+':
                self.ogg.append(q[1:])
            elif q[0] == 'n':
                self.n = int(q[1:])
            elif q[0] == 'y' and '>' in q:
                self.y, self.y1 = (float(z) for z in q[1:].split('>'))
            else:
                v = float(q[1:])
                setattr(self, q[0], v if q[0] in 'sy' else S.tempo(v))
        self.t_proprio = bool(PROPRIO.match(self.chi))
        self.posa = self.pose[0][0]
        self.mosso = self.x != self.x1 or self.y1 is not None


class Percorso:
    """un tragitto a passo naturale: parte da A al tempo ta e arriva in B al tempo tb"""

    def __init__(self, A, B, ta, tb, parte=False, arriva=True):
        self.A, self.B, self.ta, self.tb = np.asarray(A, float)[:2], np.asarray(B, float)[:2], ta, max(tb, ta + .1)
        d = self.B - self.A
        self.len = float(np.linalg.norm(d))
        self.dir = d / self.len if self.len > 1e-6 else V(1, 0)
        T = self.tb - self.ta
        self.ra, self.rb = (min(.5, T / 3) if parte else 0.0), (min(.65, T / 3) if arriva else 0.0)
        self.v = self.len / max(T - self.ra / 2 - self.rb / 2, .05)

    def __call__(self, t):
        T = self.tb - self.ta
        u = t - self.ta
        if u <= 0:
            s, v = (0.0, 0.0) if self.ra else (u * self.v, self.v)      # chi è già in cammino lo era anche prima dello stacco
        elif u < self.ra:
            s, v = self.v * u * u / (2 * self.ra), self.v * u / self.ra
        elif u < T - self.rb:
            s, v = self.v * (u - self.ra / 2), self.v
        elif u < T:
            r = T - u
            s, v = self.len - self.v * r * r / (2 * self.rb), self.v * r / self.rb
        else:
            s, v = (self.len, 0.0) if self.rb else (self.len + (u - T) * self.v, self.v)
        p = self.A + self.dir * s
        return V(p[0], p[1], 0), float(np.degrees(np.arctan2(self.dir[1], self.dir[0]))), s, v


def gira_verso(a, b, w):
    """angolo a metà strada fra due direzioni, dalla parte più corta"""
    d = (b - a + 180) % 360 - 180
    return a + d * w


def classe(nome, terra=False):
    if nome in P.SEDUTE or nome in P.TRONO:
        return 'T' if terra else 'E'
    if nome in ('bow', 'prostrate'):
        return 'P'
    if nome in P.GINOCCHIO:
        return 'G'
    if nome in ('sleep', 'lie'):
        return 'L'
    if nome in ('fallen', 'full'):
        return 'F'
    if nome in ('swim', 'sink'):
        return 'A'
    return 'S'


VIA = {('S', 'P'): [('kneel', .95)], ('P', 'S'): [('kneel', .8)], ('S', 'L'): [('kneel', .9), ('sit_t', .8)], ('L', 'S'): [('sit_t', 1.0), ('kneel', .75)], ('L', 'G'): [('sit_t', 1.0)], ('L', 'E'): [], ('S', 'F'): [('kneel', .55)], ('F', 'S'): [('kneel', 1.0)],
       ('E', 'P'): [('kneel', .9)], ('P', 'E'): [('kneel', .8)], ('S', 'T'): [('kneel', .85)], ('T', 'S'): [('kneel', .8)], ('L', 'P'): [('sit_t', .9), ('kneel', .7)], ('F', 'G'): [], ('E', 'S'): [], ('G', 'L'): [('sit_t', .8)]}
DURATA = {('S', 'S'): .62, ('S', 'E'): 1.15, ('E', 'S'): 1.05, ('S', 'G'): 1.05, ('G', 'S'): 1.0, ('E', 'E'): .65, ('G', 'G'): .65, ('T', 'T'): .65, ('L', 'L'): .8, ('G', 'P'): .9, ('P', 'G'): .9}


class Persona:
    """un personaggio in una scena"""

    def __init__(self, S, q, nome, k=0, barca=None):
        self.S, self.q, self.nome, self.k, self.barca = S, q, nome, k, barca
        self.seme = (zlib.crc32(nome.encode()) % 641 + k * 17 + q.i * 29) % 997
        self.a = q.t if q.t is not None else -1e9
        self.b = q.h if q.h is not None else 1e9
        folla = nome.startswith('folla')
        self.att = S.regia.prendi(nome, 2 if (folla and S.n_folla > 2) or S.n_persone > 6 and k > 0 else 0, self.a, self.b, self)
        self.scala = self.att.spec.get('scale', 1.0) or 1.0
        self.mis = P.Misure(self.att.h)
        self.alta = float(self.att.h.head_['head'][2] + .10) * self.scala
        self.pose, self.occhi, self.ultimo = None, None, None
        self.folla = folla
        self.mani_occ, self.presa = None, []
        self.battute = []
        self.appoggio = None
        self.misure = {}
        self.bara = self.tocca = None

    # --- dove sta ------------------------------------------------------------------------------------------------
    def colloca(self, at, rot):
        """at = posizione di arrivo, rot = direzione del corpo quando è fermo"""
        S, q = self.S, self.q
        self.casa, self.rot = np.asarray(at, float), rot
        self.path = None
        cam = [(p, t) for p, t in q.pose if p in P.CAMMINO]
        if q.mosso and self.barca is None:
            ta = S.t0 if q.t is None else q.t
            k = next((i for i, (p, _) in enumerate(q.pose) if p in P.CAMMINO), None)
            if k is not None and q.pose[k][1] is not None:
                ta = q.pose[k][1]
            tb = S.t1 if q.h is None else q.h
            fine = k is not None and k + 1 < len(q.pose)
            if fine:
                tb = q.pose[k + 1][1]
            if k is None:                                             # si sposta senza camminare (nuota, si trascina)
                A = S.dove(q, q.x, self.k)
                self.path = Percorso(A, at, ta, tb, False, True)
                return
            modo = q.pose[k][0]
            v = VEL[modo] * (.90 + .20 * ((self.seme * 37) % 100) / 100 if q.n == 1 else 1.0) * (self.mis.k * self.scala) ** .6
            d = np.sign(q.x1 - q.x)
            esce = not -15 <= q.x1 <= 392 and -15 <= q.x <= 415
            ar = S.area
            strada = ar[4]
            L = v * (tb - ta)
            if q.y1 is not None:                                      # cammina in profondità
                A = np.asarray(S.dove(q, q.x, self.k), float)[:2]
                d = V((S.X(q.x1) - S.X(q.x)) * (.74 if strada else 1), (q.y - q.y1) / 40)
                Lb = float(np.linalg.norm(d))
                L = min(L, Lb)
                self.path = Percorso(A, A + d / max(Lb, 1e-6) * L, ta, ta + L / v + (.4 if L == Lb else 0), parte=k > 0, arriva=L == Lb)
                self.casa = V(*(A + d / max(Lb, 1e-6) * min(L, 5) * .5), 0)
                return
            if k > 0 and not esce:                                    # prima sta qui, poi si muove: parte da dov'era
                A = np.asarray(S.dove(q, q.x, self.k), float)[:2]
                lx = abs(S.X(q.x1) - S.X(q.x))
                if strada and L > lx + 2.0 and not fine:              # scappa lungo la strada
                    dr, L, arr = V(.22 * d, .975), min(L, 10.5), False
                else:
                    dr, L, arr = P.norm(V(d, -.04)), min(L, lx), True
                self.path = Percorso(A, A + dr * L, ta, min(tb, ta + L / v + (.6 if arr else 0)), parte=True, arriva=arr)
                self.casa = V(*A, 0)
                return
            if esce:
                A = S.dove(q, q.x, self.k)
                dr = V(.22 * d, .975) if strada else V(d, .10)
                parte = ta > S.t0 + .3
                L = min(L, 11 if strada else 16)
                if not strada and not parte:                         # chi se ne va attraversa la scena: non è già lontano a metà
                    A[:2] = A[:2] - dr * max(0, L - abs(S.X(q.x1) - S.X(q.x)) - 1.2) * .62
                self.path = Percorso(A, A[:2] + dr * L, ta, ta + L / v, parte=parte, arriva=False)
            else:
                B = np.asarray(at, float)[:2]
                if strada:                                       # arriva dal fondo della strada, senza sbucare dalle case
                    lato = max(0.0, ((B[0] - ar[0]) if d > 0 else (ar[1] - B[0])) - .5)
                    L = min(L, max(1.2, (ar[3] - B[1]) / .92))
                    dr = P.norm(V(d * min(.42, lato / max(L * .92, .1)), -1.0))
                else:
                    dr = P.norm(V(d, -.16 if S.L.interno is False else -.05))
                    lim = (B[0] - ar[0]) if d > 0 else (ar[1] - B[0])
                    L = min(L, max(.9, lim / abs(dr[0])))
                A = B - dr * L
                t_b = tb if not fine or True else tb
                T = L / v + (.35 if L / v < tb - ta - .5 else 0)
                if S.L.interno and not fine:                          # in casa si arriva presto e poi si resta
                    t_b = min(tb, max(ta + T, ta + min(tb - ta, 1.2 + T)))
                arr = fine or q.h is None and (S.L.interno or S.ultimo_arrivo) or q.h is not None
                self.path = Percorso(A, B, max(ta, t_b - T), t_b, parte=t_b - T > ta + .3, arriva=arr)
            self.casa = V(*self.path.B, 0)
        del cam

    def base(self, t):
        """(x, y, z del suolo, direzione del corpo, metri percorsi, velocità)"""
        S = self.S
        if self.barca is not None:
            c, lx, ly, r = self.barca
            p, yaw = c.bordo(t, lx, ly)
            banco = .42 if c.a_riva and any(x in P.SEDUTE for x, _ in self.q.pose) else 0.0      # a riva siede sul banco: si deve vedere
            return p[0], p[1], p[2] + banco, r + yaw, 0.0, 0.0
        if self.bara is not None:                                     # porta la bara: cammina con lei, fra le stanghe
            x, y, yaw, s, v = self.bara[0].capo(t, self.bara[1])
            return x, y, S.piano(x, y, t, self), yaw, s, v
        if self.path is not None:
            p, yaw, s, v = self.path(t)
            yaw = gira_verso(yaw, -90, 0.0 if not S.area[4] else 0.0)
            if v > 0 or t < self.path.ta:
                r = yaw
                if self.path.rb and t > self.path.tb - .55:
                    r = gira_verso(yaw, self.rot, ease((t - self.path.tb + .55) / 1.0))
                elif t < self.path.ta and self.path.ra:
                    r = gira_verso(self.rot, yaw, ease((t - self.path.ta + .5) / .6))
            else:
                r = gira_verso(yaw, self.rot, ease((t - self.path.tb + .55) / 1.0)) if self.path.rb else yaw
            z = S.piano(p[0], p[1], t, self)
            return p[0], p[1], z, r, s, v
        x, y = self.casa[:2]
        z = self.casa[2] if len(self.casa) > 2 and self.casa[2] else S.piano(x, y, t, self)
        return x, y, z, self.rot, 0.0, 0.0

    # --- che cosa fa -----------------------------------------------------------------------------------------------
    def recita(self):
        """dal copione alla successione delle pose, con i passaggi intermedi e i momenti in cui parla"""
        S, q = self.S, self.q
        st = []
        for i, (n, t) in enumerate(q.pose):
            st.append((-1e9 if i == 0 else t, n))
        if self.path is not None and self.path.rb and q.pose[-1][0] in P.CAMMINO:
            st.append((self.path.tb - .25, 'stand'))
        if self.path is not None and self.path.ra and q.pose[0][0] in P.CAMMINO:
            st.insert(0, (-1e9, 'stand'))
            st[1] = (self.path.ta - .05, st[1][1])
        # la posa "parla" senza battuta sua: ascolta o accompagna con le mani il racconto
        parla = []
        for e in S.eventi:
            if e['tipo'] == 'dice' and self in e['persone']:
                parla.append((e['t0'] - .22, e['t1'] + .30, e))
        self.battute = parla
        new = []
        for i, (t, n) in enumerate(st):
            fine = st[i + 1][0] if i + 1 < len(st) else 1e9
            new.append((t, n))
            for a, b, e in parla:
                if a >= fine or b <= t:
                    continue
                m = {'stand': 'talk', 'idle': 'talk', 'hold': 'talk', 'guard': 'talk', 'sit': 'sittalk', 'throne': 'thronetalk', 'siteat': 'sittalk', 'tableeat': 'tabletalk',
                     'weep': 'talk', 'sad': 'sittalk', 'sitweep': 'sittalk', 'bow': 'beg', 'prostrate': 'beg', 'kneelweep': 'beg', 'kneel': 'beg' if len(S.persone) > 1 else None}.get(n)
                if m:
                    new.append((max(a, t + .05), m))
                    if b < fine - .3:
                        new.append((b, n))
        # passaggi intermedi: da terra ci si alza un poco alla volta
        new.sort(key=lambda x: x[0])
        out = [(new[0][0], new[0][1], .01)]
        for t, n in new[1:]:
            c0, c1 = classe(out[-1][1], self.terra), classe(n, self.terra)
            if out[-1][1] == n:
                continue
            for m, d in VIA.get((c0, c1), []):
                out.append((t, m, d))
                t += d
                c0 = 'T' if m == 'sit_t' else 'G'
            d = DURATA.get((c0, c1), .9)
            if n in P.CAMMINO:
                d = .45
            out.append((t, n, d))
        self.stati = out

    @property
    def terra(self):
        """siede per terra o su qualcosa"""
        q = self.q
        return self.barca is None and not self.appoggio and any(p in P.SEDUTE for p, _ in q.pose)

    def _vettore(self, n, t, t0, s, v):
        """la posa n al tempo t (cominciata a t0)"""
        o = {}
        if n == 'sit_t':
            n, o = 'sit', dict(terra=1)
        elif self.terra and n in P.SEDUTE:
            o = dict(terra=1)
        if self.appoggio:
            o['seggio'] = self.appoggio
        if self.letto:
            o['letto'] = self.letto
        if n in P.CAMMINO:
            br = None
            if self.mani_occ:
                br = self.mani_occ
            elif n == 'carrywalk':
                br = ('stanga', 'stanga')
            elif n == 'march':
                br = None
            w = float(np.clip(v / (.55 * VEL.get(n, 1)), 0, 1))
            a = P.passo(self.mis, s / self.scala, {'march': 'walk', 'carrywalk': 'walk', 'holdwalk': 'walk'}.get(n, n), br, t, self.seme)
            if w < 1:
                z = P.posa('stand', self.mis, t, self.seme, mani_=0)
                if self.mani_occ:
                    z = P.mani(z, *self.mani_occ)
                a = P.fra(z, a, w)
            return a
        a = P.posa(n, self.mis, max(0, t - t0) if t0 > -1e8 else t - self.S.t0 + 3, self.seme, **o)
        if self.mani_occ and n in LIBERE:
            if n in ('talk', 'sittalk', 'thronetalk'):                       # una mano tiene, l'altra parla
                l = 'l' if self.mani_occ[0] is None else None
                z = P.mani(a, *self.mani_occ)
                a = z if l else z
            else:
                a = P.mani(a, *self.mani_occ)
        return a

    OFF = {'E': -.41, 'T': -.12, 'G': .22, 'P': .22, 'L': 0.0, 'F': 0.0}

    def corpo(self, t):
        """vettore della posa mescolata, spostamento in avanti, umore, quanto è alzato da terra"""
        x, y, z, yaw, s, v = self.base(t)
        i = max(k for k, e in enumerate(self.stati) if e[0] <= t)
        n = self.stati[i][1]
        cl = 'T' if n == 'sit_t' else classe(n, self.terra)
        a = self._vettore(n, t, self.stati[i][0], s, v)
        off = self.OFF.get(cl, 0.0) * self.mis.k
        um = {P.UMORE.get(n, 'calmo'): 1.0}
        if i and t < self.stati[i][0] + self.stati[i][2]:
            w = float(ease((t - self.stati[i][0]) / self.stati[i][2], 'io'))
            m = self.stati[i - 1][1]
            c0 = 'T' if m == 'sit_t' else classe(m, self.terra)
            b = self._vettore(m, t, self.stati[i - 1][0], s, v)
            a = P.fra(b, a, w)
            off = self.OFF.get(c0, 0.0) * self.mis.k * (1 - w) + off * w
            u0 = P.UMORE.get(m, 'calmo')
            um = {k: um.get(k, 0) * w for k in um}
            um[u0] = um.get(u0, 0) + 1 - w
            if c0 == 'S' and cl == 'S' and abs(w - .5) < .5 and v < .05:       # cambiando gesto si sposta un poco il peso
                a[P.D['pel']] += (0, 0, -.012 * np.sin(np.pi * w))
        c = np.radians(yaw)
        off *= self.scala
        return a, (x + np.cos(c) * off, y + np.sin(c) * off, z), yaw, um, n, v

    # --- chi guarda --------------------------------------------------------------------------------------------------
    def occhi_a(self, t):
        """punto degli occhi, approssimato se non è ancora stato calcolato"""
        if self.occhi is not None and self.ultimo is not None and abs(t - self.ultimo) < .3:
            return self.occhi
        x, y, z = self.corpo(t)[1]
        n = self.stati[max(k for k, e in enumerate(self.stati) if e[0] <= t)][1]
        h = {'S': .94, 'E': .70, 'T': .46, 'G': .68, 'P': .22, 'L': .12, 'F': .12, 'A': .20}['T' if n == 'sit_t' else classe(n, self.terra)] * self.alta
        return V(x, y, z + h)

    def segui(self):
        """chi o che cosa guarda, momento per momento"""
        S = self.S
        r = np.random.default_rng(self.seme + 9)
        g = [(-1e9, self.bersaglio())]
        for e in S.eventi:
            if e['tipo'] == 'dice':
                if self in e['persone']:
                    a = self.compagno()
                    g.append((e['t0'] - .35, a))
                    # ogni tanto abbassa gli occhi, poi torna a guardare
                    x = e['t0'] + r.uniform(1.8, 3.0)
                    while x < e['t1'] - 1.2 and a is not None:
                        g += [(x, ('giu', a)), (x + r.uniform(.45, .8), a)]
                        x += r.uniform(2.6, 4.2)
                else:
                    c = e['persone'][0] if e['persone'] else None
                    if c is not None:
                        g.append((e['t0'] + r.uniform(.12, .55), c))
            else:
                x = e['t0'] + r.uniform(.3, 1.2)
                while x < e['t1']:
                    g.append((x, self.bersaglio() if r.random() < .72 else ('altrove', r.uniform(-1, 1), r.uniform(-.3, .3))))
                    x += r.uniform(1.6, 3.4)
        for c in S.cose:                                       # quando succede qualcosa tutti si voltano
            if c.q.t is not None and (c.q.t_proprio or c.q.chi in ('stella', 'montone', 'nuvola', 'pesci', 'gloria')):
                if c.q.chi == 'luce':                          # la luce su una persona: si guarda la persona, e lei non guarda in alto
                    v = [p for p in S.persone if np.linalg.norm(p.casa[:2] - np.asarray(c.at)[:2]) < .9]
                    if self in v:
                        continue
                    if v:
                        g.append((c.q.t + r.uniform(.15, .5), v[0]))
                        continue
                g.append((c.q.t + r.uniform(.15, .5), c))
                if c.q.chi in ('luce', 'porta', 'catene', 'pietratomba'):
                    g.append((c.q.t + r.uniform(3.0, 4.2), self.bersaglio()))
        for p in S.persone:
            if p is not self and p.q.t is not None and not p.folla and p.nome != self.nome:
                g.append((p.q.t + r.uniform(.2, .6), p))
        g = [x for x in g if x[1] is not self]
        g.sort(key=lambda x: x[0])
        self.guarda = g

    def compagno(self):
        """la persona a cui si rivolge"""
        S = self.S
        o = [p for p in S.persone if p is not self and p.a < S.t1 - .3]
        if not o:
            return self.bersaglio()
        me = self.casa
        dx = 1 if np.cos(np.radians(self.rot)) > 0 else -1
        def costo(p):
            d = p.casa[:2] - me[:2]
            dietro = 2.6 if d[0] * dx < -.1 else 0
            return np.linalg.norm(d) + dietro + (1.4 if p.folla else 0) + (.8 if p.nome in S.minori else 0)
        return min(o, key=costo)

    def bersaglio(self):
        """dove tende lo sguardo quando nessuno parla"""
        S = self.S
        if self.path is not None and S.n_persone == self.q.n:
            return ('avanti',)
        for c in S.cose:
            if c.q.chi in ('colomba', 'gloria', 'arca', 'sasso_volo', 'nuvola') and c.q.t is None:
                return c
        o = self.compagno() if any(p is not self and p.a < S.t1 - .3 for p in S.persone) else None
        if o is None:
            for c in S.cose:
                if c.q.chi in ('mura', 'statua', 'altare', 'pietratomba', 'trono', 'pecora', 'leone', 'carro', 'mangiatoia', 'pesci'):
                    return c
            return ('avanti',)
        return o

    def punto(self, g, t, x, y, z, yaw):
        """il punto del mondo che corrisponde a un bersaglio"""
        c, s = np.cos(np.radians(yaw)), np.sin(np.radians(yaw))
        h = z + self.alta * .93
        if g is None or g[0:1] == ('avanti',) if isinstance(g, tuple) else g is None:
            return V(x + c * 7, y + s * 7, h - .25 + .5 * noise(t, self.seme + 3, .12))
        if isinstance(g, tuple):
            if g[0] == 'giu':
                p = self.punto(g[1], t, x, y, z, yaw)
                return V(p[0] * .45 + x * .55, p[1] * .45 + y * .55, z + .35)
            if g[0] == 'altrove':
                a = np.radians(yaw + 42 * g[1])
                return V(x + np.cos(a) * 6, y + np.sin(a) * 6, h + 1.6 * g[2])
            if g[0] == 'cielo':
                return V(x + c * 5, y + s * 5, h + 4.5)
            if g[0] == 'punto':
                return V(*g[1])
        if isinstance(g, Persona):
            return g.occhi_a(t)
        if hasattr(g, 'testa'):
            return np.asarray(g.testa(), float)
        p = np.asarray(g.at, float).copy()
        p[2] += 1.0 if g.q.chi != 'luce' else 2.2
        return p

    def sguardo(self, t, x, y, z, yaw):
        i = max(k for k, e in enumerate(self.guarda) if e[0] <= t)
        a = self.punto(self.guarda[i][1], t, x, y, z, yaw)
        if i == 0:
            return a, a
        d = t - self.guarda[i][0]
        if d > .8:
            return a, a
        b = self.punto(self.guarda[i - 1][1], t, x, y, z, yaw)
        w, w2 = float(ease(d / .16)), float(ease((d - .10) / .60, 'io'))
        return b * (1 - w) + a * w, b * (1 - w2) + a * w2

    # --- la bocca e il volto --------------------------------------------------------------------------------------------
    def bocca(self, t):
        for a, b, e in self.battute:
            if a - .1 <= t <= b + .2:
                k = e['tracce'].get(self.voce_folla if e['chi'] == 'folla' else '', None)
                f = {}
                if k is not None:
                    i = np.clip((t - e['t0']) * lips.RATE, 0, len(k) - 1.001)
                    if t >= e['t0'] - .05:
                        j = int(i)
                        v = k[j] * (1 - i + j) + k[j + 1] * (i - j)
                        f = {n: float(x) for n, x in zip(lips.NAMES, v) if x > .004}
                f['_'] = float(ease((t - a) / .25) * (1 - ease((t - b + .1) / .25)))
                return f, e
        return None, None

    @property
    def voce_folla(self):
        return ('persona', 'servo', 'operaio')[self.k % 3]

    def aggiorna(self, t, dt, fuori=False):
        """calcola la posa e muove il modello"""
        vivo = self.a - .02 <= t < self.b
        self.vivo = vivo
        if not vivo:
            return
        S = self.S
        vec, (x, y, z), yaw, um, n, v = self.corpo(t)
        k = self.scala
        look = look2 = None
        if n not in RACCOLTE or n == 'lie' and self.occhi is not None and False:
            look, look2 = self.sguardo(t, x, y, z, yaw)
            q = saccade(t, self.seme, .9)
            d = np.linalg.norm(look - V(x, y, z + self.alta * .9))
            look = look + V(np.sin(np.radians(q[0])) * d, 0, np.sin(np.radians(q[1])) * d)
        mm = self.contatti(t, n)
        if k != 1:
            look = None if look is None else look / k
            look2 = None if look2 is None else look2 / k
            mm = None if mm is None else {s: (np.asarray(q[0]) / k, *q[1:]) for s, q in mm.items()}
        p, g = P.componi(self.att.h, self.att.H, vec, (x / k, y / k), z / k, yaw, t, self.seme, look, look2, mm)
        self.pose, self.ultimo, self.yaw, self.at = p, t, yaw, V(x, y, z)
        # espressione: quella della posa, della voce, del momento
        b, e = self.bocca(t)
        f = dict(um)
        if b is not None:
            w = b['_']
            f = {a: c * (1 - .72 * w) for a, c in f.items()}
            for a, c in MODI.get(e['modo'], MODI['normale']).items():
                f[a] = f.get(a, 0) + c * w
        elif n in ('stand', 'idle', 'sit', 'walk', 'hold', 'guard', 'throne'):
            f = {a: c * .35 for a, c in f.items()}
            for a, c in S.clima.items():
                f[a] = f.get(a, 0) + c
        face = P.volto(f, t, self.seme, b)
        if fuori:
            return
        a = self.att
        if a.chi is not self:
            a.t, a.chi = None, self
        w = S.L.vento
        a.apply(p, face, g, t, ((.9, .35, 0), w * (.10 + .09 * noise(t, 5, .5))), dt, k, max(z, -50) / k)
        self.occhi = (a.eye_at[0] + a.eye_at[1]) / 2 * k
        for x_ in self.presa:
            x_.segui(self, t, n)

    def misura(self, t):
        """dove sono testa, petto, mani e volto a un certo momento, senza muovere il modello"""
        k = round(float(t), 3)
        if k not in self.misure:
            self.misure[k] = self._misura(t)
        return self.misure[k]

    def _misura(self, t):
        vec, (x, y, z), yaw, um, n, v = self.corpo(t)
        k = self.scala
        lk = (None, None) if n in RACCOLTE else tuple(q / k for q in self.sguardo(t, x, y, z, yaw))
        p, _ = P.componi(self.att.h, self.att.H, vec, (x / k, y / k), z / k, yaw, t, self.seme, *lk)
        h, H = self.att.h, self.att.H
        R, c = p.R['head'], p.P['head']
        o = lambda q: (c + R @ (V(*q) - h.head_['head'])) * k
        occhi = o((0, H.ye, H.ze))
        return dict(occhi=occhi, viso=o((0, H.ye + .035, H.ze - .035)), nuca=o((0, .05, H.ze)), cima=o((0, .02, H.ze + .13)), verso=R @ V(0, -1.0, 0), petto=p.P['spine_03'] * k, bacino=p.P['pelvis'] * k, mani=(p.P['hand_l'] + p.P['hand_r']) / 2 * k,
                    piedi=V(x, y, z), rot=yaw, posa=n, v=v, spalle=(p.P['upperarm_l'] * k, p.P['upperarm_r'] * k))

    def contatti(self, t, n):
        """le mani che toccano davvero"""
        S = self.S
        U = V(0, 0, 1)
        if self.bara is not None:                                     # i pugni chiusi sulle stanghe
            x, y, yaw, _, _ = self.bara[0].capo(t, self.bara[1])
            c, s = np.cos(np.radians(yaw)), np.sin(np.radians(yaw))
            F, Lf = V(c, s, 0), V(-s, c, 0)
            o = V(x, y, self.bara[0].quota(t) + .02 + .085) + F * .03
            return {'l': (o + Lf * .33, 1.0, (F * .05 - U, -Lf)), 'r': (o - Lf * .33, 1.0, (F * .05 - U, Lf))}
        if n == 'touch' and self.tocca is not None:                   # la mano posata sulla bara
            b = self.tocca
            p = b.dove(t)[0]
            i = max(k for k, e in enumerate(self.stati) if e[0] <= t)
            w = float(ease((t - self.stati[i][0]) / max(1.4, self.stati[i][2]), 'io'))
            me = self.at if self.pose is not None else self.casa
            return {'r': (V(me[0] - .10, p[1] + .30, b.quota(t) + .30), .95 * w, (V(-.05, -1, -.28), V(0, -.1, -1)))}
        if n not in ('touch', 'hug', 'reach', 'give'):
            return None
        i = max(k for k, e in enumerate(self.stati) if e[0] <= t)
        w = float(ease((t - self.stati[i][0]) / max(.9, self.stati[i][2])))
        o = [p for p in S.persone if p is not self and p.pose is not None and p.vivo]
        if not o:
            return None
        o = min(o, key=lambda p: np.linalg.norm(p.at[:2] - self.at[:2]) if self.pose is not None else np.linalg.norm(p.casa[:2] - self.casa[:2]))
        J, k = o.pose.P, o.scala
        me = self.at if self.pose is not None else self.casa
        d = P.norm((o.at - me) * [1, 1, 0])
        if np.linalg.norm((o.at - me)[:2]) > 1.5:
            return None
        side = V(-d[1], d[0], 0)
        if n == 'hug':
            c = J['spine_03'] * k
            return {'l': (c + d * .10 + side * .13 + V(0, 0, .02), .85 * w, (P.norm(-side * .8 + d * .3 + V(0, 0, .15)), -d)), 'r': (c + d * .10 - side * .11 - V(0, 0, .12), .85 * w, (P.norm(side * .8 + d * .3 - V(0, 0, .1)), -d))}
        if n == 'touch':
            h = J['head'] * k
            m = self.stati[i][1]
            del m
            if h[2] < me[2] + self.alta * .80:
                return {'r': (h + V(0, 0, .215) - d * .07, .95 * w, (P.norm(d + V(0, 0, -.25)), V(0, 0, -1)))}
            s = J['upperarm_l' if np.dot(J['upperarm_l'] - J['upperarm_r'], side) < 0 else 'upperarm_r'] * k
            return {'r': (s + V(0, 0, .085) - d * .05, .92 * w, (P.norm(d + V(0, 0, -.2)), V(0, 0, -1)))}
        if n == 'reach':
            q = J['hand_r'] * k
            if np.linalg.norm(q - (self.pose.P['upperarm_r'] * self.scala if self.pose is not None else me + V(0, 0, 1.3))) < .85:
                return {'r': (q + V(0, 0, .06), .9 * w, (P.norm(d + V(0, 0, -.3)), V(0, 0, -1)))}
        return None


class Presa:
    """un oggetto tenuto in mano"""

    def __init__(self, S, nome):
        self.S, self.nome = S, nome
        n0 = len(S.L.maglie)
        pz, self.modo = O.in_mano(nome)
        self.m = O.Rigido(S.L, pz)
        self.maglie = S.L.maglie[n0:]
        del S.L.maglie[n0:]
        self.fiamma = None
        self.lamp = None
        if nome == 'fiaccola':
            buio = S.L.interno or S.L.ora in ('notte', 'tempesta')
            self.lamp = dict(at=V(0, 0, -50), c='#ff9a4a', f=4.6 if buio else .7, r=8.0 if buio else 3.0, trema=.14, fase=1.0)          # di giorno la fiamma rischiara appena
            S.L.lampade.append(self.lamp)

    def mostra(self, on):
        for m in self.maglie:
            m.visible = on
        if self.lamp is not None and not on:
            self.lamp['at'] = V(0, 0, -50)
            self.fiamma = None

    def segui(self, p, t, posa):
        J, R, k = p.pose.P, p.pose.R, p.scala
        c, s = np.cos(np.radians(p.yaw)), np.sin(np.radians(p.yaw))
        F, Lf, U = V(c, s, 0), V(-s, c, 0), V(0, 0, 1)

        def pugno(l):
            """centro del pugno, dita, palmo"""
            q = p.pose.arm[l]
            return (J[f'hand_{l}'] + q['dir'] * .085 + q['palm'] * .030) * k, q['dir'], q['palm']
        g, d, n = pugno('r')
        g2, d2, n2 = pugno('l')
        M = lambda x, y, z: np.stack([P.norm(x), P.norm(y), P.norm(z)], 1)
        mo = self.modo
        if mo in ('asta', 'scettro', 'fiaccola'):
            z = P.norm(U + F * .07 - Lf * .04 if posa not in ('raise', 'stretch', 'sitraise', 'march') else U * .92 + F * (.25 if posa != 'raise' else .02))
            if mo == 'fiaccola':
                z = P.norm(U + F * .22)
            y = P.norm(np.cross(z, F))
            self.m.muovi(g, M(F, y, z), k)
            if mo == 'fiaccola':
                self.fiamma = g + z * .44 * k
                self.lamp['at'] = self.fiamma + V(0, -.12, .10)
            return
        if mo == 'giu':
            sw = .10 * np.sin(t * 2.1 + p.seme)
            z = P.norm(U + F * sw)
            self.m.muovi(g + V(0, 0, -.02), M(F, P.norm(np.cross(z, F)), z), k)
            return
        if mo == 'lama':
            z = P.norm(F * .80 - U * .50 - Lf * .25)
            if posa in ('fight', 'shout', 'raise', 'praise', 'stretch', 'point'):
                z = P.norm(np.cross(d, n) * -1.0 + d * .35)
                z = P.norm((z if z[2] > 0 else -z) - Lf * .45)               # dritta verso l'alto ma di lato, mai davanti al volto
            self.m.muovi(g, M(np.cross(np.cross(z, F + U * .01), z), np.cross(z, F + U * .01), z), k)
            return
        if mo == 'tromba':
            if posa == 'blow':
                b = J['head'] * k + R['head'] @ V(0, -.115, .012) * k
                x = P.norm(F + U * .42)
                self.m.muovi(b, M(x, Lf, np.cross(x, Lf)), k)
            else:
                x = P.norm(F * .5 - U)
                self.m.muovi(g - x * .20 * k, M(x, Lf, np.cross(x, Lf)), k)
            return
        if mo == 'fionda':
            z = U
            if posa == 'sling':
                a = 2 * np.pi * 1.5 * t
                z = -P.norm(V(np.cos(a), np.sin(a), .1))
            self.m.muovi(g, M(np.cross(np.cross(z, F + U * .013), z), np.cross(z, F + U * .013), z), k)
            return
        if mo in ('pugno', 'coppa', 'olio'):
            x = F
            z = U if mo != 'olio' or posa != 'pour' else P.norm(U * -.35 + F)
            self.m.muovi(g + (V(0, 0, .02) if mo == 'pugno' else 0), M(np.cross(Lf, z), Lf, z), k)
            return
        if mo == 'palmo':
            q = (J['hand_r'] + p.pose.arm['r']['dir'] * .09 + p.pose.arm['r']['palm'] * .035) * k
            if posa in ('give', 'beg', 'pray'):
                q = (g + g2) / 2 + V(0, 0, .01)
            self.m.muovi(q, M(F, Lf, U), k)
            return
        if mo in ('braccia', 'leggere', 'cullare', 'sulla spalla', 'spalla', 'collo'):
            ch = J['spine_03'] * k
            if mo == 'braccia':
                q = (g + g2) / 2
                self.m.muovi(q + U * -.03 + F * .02, M(F, Lf, U), k)
            elif mo == 'leggere':
                q = (g + g2) / 2 + U * .13 + F * .02
                y = P.norm(F + U * .45)                       # il testo è rivolto verso chi legge
                x = -Lf
                self.m.muovi(q, M(x, y, np.cross(x, y)), k)
            elif mo == 'cullare':
                q = (g + g2) / 2 + U * .05
                self.m.muovi(q, M(-Lf, F, U), k)
            elif mo == 'collo':
                self.m.muovi(ch + U * .29 - F * .045, M(F, Lf, U), k * 1.12)
            else:
                q = ch + U * .20 - Lf * .16 - F * .03
                self.m.muovi(q, M(F, Lf, U), k)
            return
        self.m.muovi(g, M(F, Lf, U), k)

    def part(self, t):
        if self.fiamma is None:
            return None
        f = self.fiamma
        n = 3
        w = .15 * (1 + .1 * np.sin(t * 9 + np.arange(n)))
        return np.concatenate([np.c_[np.tile(f, (n, 1)) + np.stack([.02 * np.sin(t * 5 + np.arange(n) * 2), 0 * np.arange(n), 0 * np.arange(n)], 1), np.ones(n)], [[*f, 0]]]), np.concatenate([np.c_[w, w * 2.3, .1 * np.sin(t * 4 + np.arange(n)), np.arange(n) * .31], [[1.6, 1.6, 0, 0]]]), np.array([[2.8, 2.3, 2.0, 1]] * n + [[.55, .25, .08, .55]])


class Scena:
    """una scena del copione dentro il suo luogo"""

    def __init__(self, regia, sc, cast=None):
        self.regia, self.sc = regia, sc
        self.i, self.t0, self.t1 = sc['i'], sc['t0'], sc['t1']
        self.eventi = [dict(e) for e in sc['eventi']]
        self.L = regia.luogo(sc['luogo'], sc.get('luce'))
        self.area = AREE.get(self.L.nome, APERTO)
        self.lampo, self.maglie_n = 0.0, len(self.L.maglie)
        self.moto_n, self.part_n, self.lamp_n = len(self.L.moto), len(self.L.part), len(self.L.lampade)
        self.vento0, self.apre0 = self.L.vento, getattr(self.L, 'apre', None)
        self.polvere_c = {'desert': '#d8b07a', 'ashes': '#a39a8e'}.get(self.L.nome, '#cbb28c')
        cast = sc['cast'] if cast is None else cast
        self.voci = [Voce(self, e.strip(), k) for k, e in enumerate(cast.split(';')) if e.strip()]
        self.voci = [q for q in self.voci if q.chi not in C.IGNORA]
        looks = app()['looks']
        gente = [q for q in self.voci if q.chi in looks or q.chi == 'folla']
        roba = [q for q in self.voci if q not in gente]
        self.n_persone = sum(q.n for q in gente)
        self.n_folla = sum(q.n for q in gente if q.chi == 'folla')
        self.minori = {'persona', 'servo', 'soldato', 'operaio', 'discepolo', 'discepolo2', 'ragazzo'}
        self.ultimo_arrivo = True
        self.persone, self.cose, self.appoggi = [], [], []
        self._centri(gente)
        for q in roba:
            if q.chi not in C.COSE:
                raise KeyError(f'oggetto sconosciuto: {q.chi}')
            self.cose.append(C.COSE[q.chi](self, q))
        if self.L.nome == 'prison' and not any(isinstance(c, C.Porta) for c in self.cose):          # in prigione la porta è chiusa
            self.cose.append(C.Porta(self, Voce(self, 'porta closed 330', len(self.voci))))
        ruoli = [(q, k, q.chi if q.chi != 'folla' else f'folla{(q.i * 3 + k + regia.seme) % len(FOLLA)}') for q in gente for k in range(q.n)]
        prepara([nome for _, _, nome in ruoli])
        for q, k, nome in ruoli:
            self.persone.append(Persona(self, q, nome, k, self._a_bordo(q, k)))
        for c in self.cose:
            if isinstance(c, C.Imbarcazione):
                self._equipaggio(c)
            elif isinstance(c, C.Bestia):
                self._monta(c)
        for p in self.persone:
            self._colloca(p)
        self._coppie()
        for e in self.eventi:
            if e['tipo'] == 'dice':
                e['persone'] = self._chi_parla(e)
                e['tracce'] = regia.tracce(e)
        self.clima = self._clima()
        for p in self.persone:
            self._mobili(p)
            p.recita()
        for p in self.persone:
            p.segui()

    # --- tempi e luoghi ---
    def tempo(self, f):
        return tempi.nuovo(self.sc, f)

    def X(self, x):
        return (x - 200) * PX

    def piano(self, x, y, t=None, p=None):
        L = self.L
        if L.onde is not None and p is not None and getattr(L, 'riva', None) is None and L.nome in MARE:
            z = np.mean([L.quota(x + a, y + b, t or 0)[0] for a, b in ((0, 0), (.5, 0), (-.5, 0), (0, .5))])
            n = p.q.posa
            for m, tt in p.q.pose:
                if tt is None or t is not None and tt <= t:
                    n = m
            fondo = {'swim': -.80, 'sink': -.92}
            d = fondo.get(n, 0.0) * p.alta / 1.62
            if len(p.q.pose) > 1 and p.q.pose[0][0] in fondo and p.q.pose[1][1] is not None:       # riemerge, sorretto
                w = float(ease((t - p.q.pose[1][1]) / 1.6, 'io')) if t is not None else 0
                d = fondo[p.q.pose[0][0]] * p.alta / 1.62 * (1 - w)
            return float(z + d)
        z = float(np.asarray(L.suolo(np.array(float(x)), np.array(float(y)))))
        if L.nome == 'deep' and p is not None and p.q.posa in ('swim', 'sink'):              # sott'acqua si sta sospesi, non sul fondo
            return 1.30 + .10 * np.sin((t or 0) * .9)
        if L.onde is not None and L.pelo > z + .05 and p is not None and p.q.posa in ('swim', 'sink'):
            z = L.pelo - .80 * p.alta / 1.62
        return z

    def _centri(self, gente):
        """il punto intorno a cui si svolge la scena"""
        x = [self.X(q.x1) for q in gente if -10 <= q.x1 <= 410] or [0.0]
        self.cx = float(np.clip(np.mean([min(x), max(x)]), -3, 3))

    def dove(self, q, x, k=0):
        """posizione a terra di una persona del copione; k = numero nella folla"""
        L, n, y = self.L, self.L.nome, q.y
        X = self.X(x)
        Y = 0.0 if y is None else float(np.clip((196 - y) / 40, -1.0, 2.2))
        if n in ('ark', 'deep', 'rephidim') or y is not None and y < 140:
            Y = 0.0
        ar = self.area
        if ar[4]:                                          # nella strada ci si dispone anche in profondità
            X *= .74
        if q.n > 1:
            r = np.random.default_rng(q.i * 7 + k * 3 + 1)
            per = 2 if q.n <= 4 else 3
            row, col = k // per, k % per
            lato = np.sign(self.X(x) - self.cx) or 1.0
            if q.y1 is not None:
                X += (col - (per - 1) / 2) * .95 + .10 * r.normal()
                Y -= np.sign(q.y - q.y1) * (row * 1.05 + .15 * r.normal())
            elif q.mosso:
                X += -np.sign(q.x1 - q.x) * (row * .85 + .10 * r.normal())
                Y += .10 + (col - (per - 1) / 2) * .82 + .12 * r.normal() + .2
            else:
                X += lato * (row * .72 + col * .26 + .05 * r.normal())
                Y += .15 + col * .74 + (row % 2) * .30 + .07 * r.normal()
        elif q.chi in self.minori:
            Y += .35
        X = float(np.clip(X, ar[0] + .25, ar[1] - .25)) if -20 <= x <= 420 else X
        return V(X, float(np.clip(Y, ar[2], ar[3] - .3)), 0)

    def posto(self, q):
        """posizione di un oggetto"""
        L, n = self.L, self.L.nome
        X, y = self.X(q.x), q.y
        if q.chi in ('barca', 'nave', 'arcanoe'):
            d = 2.6 if y is None else float(np.clip((176 - y) * .30, .4, 9)) + (1 / max(q.s, .3) - 1) * 14
            return V(X * 1.75, d, 0)
        if q.chi == 'stella':
            return V(X, 0, 0)
        if q.chi == 'luce' and y is not None and y < 90:
            return V(X * 2, 12, 4)
        if q.chi == 'altare' and L.posti.get('altare') is not None:
            return V(*L.posti['altare'])
        Y = {'trono': 1.5, 'mangiatoia': .55, 'altare': .9, 'legna': .9, 'statua': 4.6, 'covone': 1.1, 'brace': -.15, 'pietre': .3, 'ceste': .1, 'cisterna': .9, 'stele': .8, 'tavola': .95, 'muro': 1.4, 'nuvola': 1.5, 'arca': .4, 'bara': .5,
             'pecora': .9, 'montone': 1.0, 'maiale': .9, 'leone': 1.0, 'leonessa': 1.6, 'cavallo': 1.5, 'cavaliere': 1.5, 'asino': 1.2, 'bue': 1.5, 'cammello': 1.8, 'carro': 1.2, 'pescione': .2, 'vaso': .5, 'orcio': .3, 'brocca': -.2, 'sasso': .1, 'cuore': .1, 'ceppi': .35, 'luce': .45, 'pesci': .2, 'gloria': 0, 'lettuccio': 0, 'stuoia': 0}.get(q.chi, .3)
        if self.area[4]:
            X *= .74
        x0, x1 = self.area[:2]
        X = float(np.clip(X, x0 + .4, x1 - .4)) if 0 <= q.x <= 400 else X
        z = 0.0 if L.onde is not None and getattr(L, 'riva', None) is None else float(np.asarray(L.suolo(np.array(X), np.array(Y))))
        if q.chi == 'trono' and L.posti.get('trono'):
            return V(*L.posti['trono'])
        return V(X, Y, z)

    def cammino(self, q, t, v):
        """tragitto di un oggetto che si muove (arca, bara, carri, greggi)"""
        if not hasattr(q, 'path'):
            B = self.posto(q)
            if not q.mosso:
                q.path = None
                q.casa = B
            else:
                ta, tb = q.t if q.t is not None else self.t0, q.h if q.h is not None else self.t1
                if q.y1 is not None:                                  # in profondità: dentro il mare aperto, lungo una strada
                    A = V(self.X(q.x), (196 - q.y) / 40)
                    e = V(self.X(q.x1), (196 - q.y1) / 40) - A
                    Lb = float(np.linalg.norm(e))
                    L = min(v * (tb - ta), Lb)
                    q.path = Percorso(A, A + e / Lb * L, ta, ta + L / v, False, L == Lb)
                    return q.path(t)
                d = np.sign(q.x1 - q.x)
                X1 = self.X(q.x1) if -15 <= q.x1 <= 415 else self.X(q.x1) * 1.6
                L = v * (tb - ta)
                D = V(X1, B[1])
                q.path = Percorso(D - V(d, -.05) * min(L, 26), D, ta, ta + min(L, 26) / v, False, False)
        if q.path is None:
            return q.casa, 180.0 if q.f else 0.0, 0.0, 0.0
        return q.path(t)

    def trova(self, nomi):
        for n in nomi:
            for p in self.persone:
                if p.nome == n or p.nome.startswith(n):
                    return p
        return None

    # --- persone sulle barche ---
    def _a_bordo(self, q, k):
        if q.y is None or self.L.nome not in ('sea', 'storm', 'waves', 'shore', 'river'):
            return None
        for c in self.cose:
            if isinstance(c, C.Imbarcazione):
                if q.y <= (170 if self.L.nome == 'shore' else 160) and abs(c.q.x - q.x) < 70:
                    n = c.nave
                    verso = -1 if abs(c.yaw) > 90 else 1
                    lx = float(np.clip((q.x - c.q.x) * PX * verso * (1.0 if not n else 1.2), -1.75 if not n else -2.2, 1.75 if not n else 5))
                    return [c, lx, .0 if not n else -.75, 0.0]
        return None

    def _monta(self, c):
        """chi è nominato fra gli oggetti di un animale lo cavalca: «asino walk 300>100 +gesu»"""
        for k, n in enumerate(o for o in c.q.ogg if o in app()['looks']):
            v = Voce(self, f'{n} cavalca {int(c.q.x)}', 40 + k)
            v.t, v.h = c.q.t, c.q.h
            self.persone.append(Persona(self, v, n, 0, [c, 0.0, 0.0, 0.0]))

    def _equipaggio(self, c):
        """chi sta sulla barca senza essere nominato riga per riga"""
        q = c.q
        nomi = [o for o in q.ogg if o in app()['looks']]
        tem = q.posa == 'storm'
        disc = ['discepolo', 'discepolo2', 'giovanni', 'andrea', 'giacomo'] if any(p in regola for p in ('gesu', 'pietro') for regola in [app_nomi(self.regia.sid)]) else ['marinaio', 'operaio', 'persona', 'servo', 'marinaio']
        disc = [d for d in disc if d in app()['looks'] and d not in nomi] or ['persona']
        occ = {round(p.barca[1], 1) for p in self.persone if p.barca and p.barca[0] is c}
        posti = ([(-1.57, .30), (.11, -.28), (1.62, .08), (.11, .34), (-1.57, -.34), (1.02, -.26)] if not c.nave else [(3.2, -.9), (.4, -1.2), (-1.8, -1.1), (4.6, .3), (2.0, .9), (-1.0, .8)])
        if nomi:
            posti = [p for p in posti if p[0] > -1.0 or c.nave]
        r = np.random.default_rng(q.i + 3)
        for k, n in enumerate(nomi):
            if c.nave:
                posa, lx, ly, r_ = 'stand' if tem else 'talk', 2.4 - 1.5 * k, -1.0, 0.0
            elif n == 'gesu' or k == 0:                                      # a poppa: Gesù siede, o dorme durante la tempesta
                posa, lx, ly, r_ = ('sleep' if n == 'gesu' else 'sitbeg') if tem else 'sittalk', -.55 if tem and n == 'gesu' else -1.62, 0.0, 0.0
            else:                                                            # gli altri nominati stanno davanti a lui, rivolti a lui
                posa, lx, ly, r_ = 'sitbeg' if tem else 'sit', *[(.11, -.28), (1.62, .08), (.11, .34)][(k - 1) % 3], 180.0
                posti = [p for p in posti if np.hypot(p[0] - lx, p[1] - ly) > .4]
            v = Voce(self, f'{n} {posa} {int(q.x)}', 40 + k)
            self.persone.append(Persona(self, v, n, 0, [c, lx, ly, r_]))
        j = 0
        for k in range(q.n if q.n > 1 else (0 if occ or nomi else 2)):
            if j >= len(posti):
                break
            while j < len(posti) and any(abs(posti[j][0] - o) < .45 for o in occ) and not c.nave:
                j += 1
            if j >= len(posti):
                break
            lx, ly = posti[j]
            j += 1
            posa = (['fear', 'sitbeg', 'fear', 'row', 'sitbeg'] if not c.nave else ['fear', 'build', 'fear', 'work', 'fear'])[k % 5] if tem else (['row', 'row', 'sit', 'sit', 'sit'] if not c.nave else ['stand', 'work', 'stand', 'point', 'stand'])[k % 5]
            if tem and not c.nave and posa == 'fear':
                posa = 'sitbeg'
            v = Voce(self, f'{disc[k % len(disc)]} {posa} {int(q.x)}', 50 + k)
            self.persone.append(Persona(self, v, disc[k % len(disc)], k, [c, lx, ly, 0.0 if posa == 'row' else (180.0 if lx > 0 else 0.0) + float(r.uniform(-24, 24)) if tem and not c.nave else float(r.uniform(-60, 60))]))

    # --- collocazione ---
    def _colloca(self, p):
        q, L, n = p.q, self.L, self.L.nome
        p.letto = 0.0
        verso = 180.0 if q.f else 0.0
        if p.barca is not None and isinstance(p.barca[0], C.Bestia):
            posto, yaw = p.barca[0].bordo(0.0)
            p.casa, p.rot, p.path, p.appoggio = V(posto[0], posto[1], 0), yaw, None, None
            return
        if p.barca is not None:
            c, lx, ly, r = p.barca
            flip = abs(c.yaw) > 90
            if q.i < 40:
                p.barca[3] = (verso + (180 if flip else 0)) + (0 if c.nave else 0)
            p.casa = c.b.punto(lx, ly) if hasattr(c.b, 'p') else V(0, 0, 0)
            p.rot = p.barca[3] + c.yaw
            p.path = None
            p.appoggio = .38 if not c.nave else .42
            return
        at = self.dove(q, q.x1, p.k)
        b = next((c for c in self.cose if isinstance(c, C.Bara)), None)
        if b is not None:
            pose_ = {x for x, _ in q.pose}
            if any(x.startswith('carry') for x in pose_):
                k = sum(o.bara is not None for o in self.persone)
                p.bara = (b, (1.36, -1.36)[k % 2])
                x, y, yaw, _, _ = b.capo(self.t1, p.bara[1])
                p.casa, p.rot, p.path, p.fisso = V(x, y, 0), yaw, None, True
                return
            c = b.dove(self.t1)[0]
            if b.q.posa == 'open' and pose_ & P.SEDUTE:                   # si è levato a sedere sulla bara
                p.casa, p.rot, p.path, p.fisso, p.sulletto = V(c[0] + .12, c[1], b.ALTA + .07), -52.0, None, True, True
                return
            if q.chi == 'gesu' and not q.mosso and abs(q.x - b.q.x) < 75:  # dietro la bara, con il volto verso di noi
                p.casa, p.rot, p.path, p.fisso = V(c[0] - .38, c[1] + .66, 0), -76.0, None, True
                p.tocca = b
                return
        if n == 'sycamore' and q.y is not None and q.y < 150:
            x, y, z = L.posti['ramo']
            at, verso = V(x, y, z), 205.0
            p.appoggio = .46                              # seduto sul ramo, con le gambe giù
            p.ramo = True
            p.casa, p.rot, p.path = V(x, y, z - .46), verso, None
            return
        if q.y is not None and q.y < 140 and n in ('star', 'ladder', 'shepherds', 'dawn', 'night'):          # in cielo
            u = (196 - q.y) / 160
            if n == 'ladder':
                b, c = V(1.6, 7.0, 0), V(5.5, 26, 19)
                at = b + (c - b) * u
            else:
                d = 4.5 + 5.5 * (1 / max(q.s, .35) - 1)
                at = V(self.X(q.x) * (1 + d * .16), d, .9 + (196 - q.y) / 40 / max(q.s, .35) * .62)
            p.casa, p.rot, p.path = at, (-90 + (25 if q.x < 200 else -25)), None
            return
        if n == 'roof' and q.y is not None and q.y < 120:                                                    # sul tetto, attorno al vano
            p.casa, p.rot, p.path = V(self.X(q.x), .80 - (q.y - 40) * .044, 3.16), verso, None
            return
        if n == 'tomb' and q.y is not None and q.y < 150:
            at = V(L.posti['tomba'][0] + 1.7, L.posti['tomba'][1] - .75, 0)
            p.appoggio = .55
        elif n == 'tomb' and q.y is not None and q.y < 192:
            at = V(L.posti['tomba'][0] + (self.X(q.x) - self.X(200)) * .5 - .2, L.posti['tomba'][1] - .75, 0)
        if any(x in P.TRONO and x.startswith('throne') for x, _ in q.pose) and L.posti.get('trono'):
            at = V(*L.posti['trono']) + V(0, -.36, 0)              # seduto il bacino sta .41 m dietro ai piedi: così la schiena tocca appena lo schienale
            verso = -90.0
            p.appoggio = .52
        p.colloca(at, verso)

    def _coppie(self):
        """distanze giuste fra chi si tocca, e corpi rivolti l'uno verso l'altro, un poco aperti verso di noi"""
        T = [p for p in self.persone if p.barca is None and p.casa[2] < .4 and not getattr(p, 'fisso', False)]
        for p in T:
            n = {x for x, _ in p.q.pose}
            d0 = .43 if 'hug' in n else .62 if n & {'touch', 'reach'} else .86 if 'give' in n else None
            if d0 is None:
                continue
            o = [x for x in T if x is not p and abs(x.casa[0] - p.casa[0]) < 2.4]
            if not o:
                continue
            o = min(o, key=lambda x: abs(x.casa[0] - p.casa[0]) + (0 if 'hug' in {y for y, _ in x.q.pose} else .5))
            if p.path is not None:
                continue
            s = np.sign(p.casa[0] - o.casa[0]) or -1.0
            lie = any(x in ('lie', 'sleep') for x, _ in o.q.pose)
            if 'hug' in n and 'hug' in {y for y, _ in o.q.pose} and T.index(o) < T.index(p):
                pass
            if lie:
                p.casa[:2] = o.casa[0] + s * .15 * 0 - .35, o.casa[1] - .62
                p.rot = 60.0
                p.fisso = True
                continue
            p.casa[:2] = o.casa[0] + s * d0, o.casa[1] + (.05 if 'hug' in n else -.02)
        # più persone sdraiate a terra: sfalsate, non una sull'altra
        G_ = [p for p in T if p.path is None and {x for x, _ in p.q.pose} & {'lie', 'sleep', 'fallen'} and not p.folla]
        if len(G_) > 1:
            for k, p in enumerate(sorted(G_, key=lambda x: x.casa[0])):
                p.casa[1] += (0.0, .95, .10)[k % 3]
                p.storto = (-9.0, 14.0, 5.0)[k % 3]
        # chi sta fermo non si sovrappone
        F = [p for p in T if p.path is None or p.path.rb]
        for _ in range(12):
            for i, a in enumerate(F):
                for b in F[i + 1:]:
                    if a.b <= b.a or b.b <= a.a:                     # non sono mai in scena insieme
                        continue
                    na, nb = {x for x, _ in a.q.pose}, {x for x, _ in b.q.pose}
                    m = .42 if 'hug' in na or 'hug' in nb else .60 if (na | nb) & {'touch', 'reach'} else .74
                    if (na | nb) & {'lie', 'sleep'}:
                        m = .60
                    d = b.casa[:2] - a.casa[:2]
                    l = np.linalg.norm(d)
                    if l < m - .005:
                        u = d / l if l > .02 else V(.6, .8)
                        for x, sg in ((a, -.5), (b, .5)):
                            x.casa[:2] = x.casa[:2] + u * (m - l) * sg
                            if x.path is not None:
                                x.path.B, x.path.A = x.path.B + u * (m - l) * sg, x.path.A + u * (m - l) * sg
        W = [p for p in T if p.path is not None]
        for _ in range(6):
            for i, a in enumerate(W):
                for b in T:
                    if b is a or b.path is not None and T.index(b) < T.index(a) or a.b <= b.a or b.b <= a.a:
                        continue
                    t0, t1 = max(a.path.ta, a.a, self.t0), min(a.path.tb, a.b, self.t1)
                    if t1 <= t0:
                        continue
                    tt = np.linspace(t0, t1, 24)
                    d = np.array([a.path(t)[0][:2] - (b.path(t)[0][:2] if b.path is not None else b.casa[:2]) for t in tt])
                    l = np.linalg.norm(d, axis=1)
                    k = int(l.argmin())
                    vicini = b.path is None and np.linalg.norm(a.path.B - b.casa[:2]) < 1.0          # va proprio da lui: si ferma prima, non lo schiva
                    m = .56 if 'touch' in {x for x, _ in a.q.pose} | {x for x, _ in b.q.pose} else .78     # per toccare il mantello si arriva vicino
                    if l[k] < m - .02 and not vicini:
                        n_ = V(-a.path.dir[1], a.path.dir[0])
                        sg = np.sign(d[k] @ n_) or (1.0 if a.casa[1] >= b.casa[1] else -1.0)
                        u = n_ * sg * (m - l[k]) * (.5 if b.path is not None else 1.0)
                        for x, w in ((a, u), (b, -u if b.path is not None else None)):
                            if w is not None:
                                x.path.A, x.path.B = x.path.A + w, x.path.B + w
                                x.casa[:2] = x.casa[:2] + w
        for p in self.persone:
            if p.barca is not None or getattr(p, 'fisso', False) or getattr(p, 'ramo', False):
                if p.barca is not None:
                    self._gira_bordo(p)
                continue
            n = {x for x, _ in p.q.pose}
            if n & {'lie', 'sleep', 'throne', 'thronetalk', 'thronepoint', 'fallen', 'full'} or p.casa[2] > .5 and p.path is None:
                if n & {'lie', 'sleep', 'fallen', 'full'}:
                    p.rot = (0.0 if not p.q.f else 180.0) + (-12 if not p.q.f else 12) + getattr(p, 'storto', 0.0)
                continue
            dx = -1 if p.q.f else 1
            if p.path is not None and p.path.rb:
                dx = np.sign(p.path.dir[0]) or dx
            cand = [o for o in self.persone if o is not p and o.a < p.b and o.b > p.a and (o.casa[0] - p.casa[0]) * dx > -.15 and np.linalg.norm(o.casa[:2] - p.casa[:2]) > .2]
            ap = -90.0
            if cand:
                o = min(cand, key=lambda x: np.linalg.norm(x.casa[:2] - p.casa[:2]) + (1.5 if x.folla else 0) + (.8 if x.nome in self.minori else 0))
                d = o.casa[:2] - p.casa[:2]
                a = float(np.degrees(np.arctan2(d[1], d[0])))
                l = np.linalg.norm(d)
                ch = 6 if 'hug' in n else 14 if n & {'touch', 'reach', 'give'} else 30 if l > 1.0 else 24
                p.rot = gira_verso(a, ap, ch / max(1e-6, abs((ap - a + 180) % 360 - 180)))
            else:
                p.rot = (0 if dx > 0 else 180) + (-38 if dx > 0 else 38)

    def _gira_bordo(self, p):
        c = p.barca[0]
        if isinstance(c, C.Bestia):
            return
        if p.q.i < 40 or p.q.posa in ('sittalk', 'stand', 'sit', 'talk'):
            o = [x for x in self.persone if x is not p and x.barca and x.barca[0] is c]
            w = 0.0
            if o:
                m = np.mean([x.barca[1] for x in o])
                w = 0.0 if m > p.barca[1] else 180.0
            p.barca[3] = w + (-1 if w == 0 else 1) * (28 if abs(c.yaw) < 90 else -28)
        p.rot = p.barca[3] + c.yaw

    def _mobili(self, p):
        """su che cosa siede, che cosa tiene in mano, dov'è sdraiato"""
        L, q = self.L, p.q
        n = [x for x, _ in q.pose]
        if p.barca is None and not getattr(p, 'ramo', False) and p.appoggio is None and any(x in P.SEDUTE or x in P.TRONO for x in n):
            tavola = any(x.startswith('table') for x in n)
            if getattr(p, 'sulletto', False) or p.folla and not L.interno or q.n > 1 and not L.interno or L.nome in ('ashes', 'bones', 'jabbok') or {'sleep', 'lie'} & set(n):
                pass                                                        # per terra
            else:
                h = .42
                r = np.radians(p.rot)
                x, y = p.casa[0] - np.cos(r) * .41 * p.mis.k * p.scala, p.casa[1] - np.sin(r) * .41 * p.mis.k * p.scala
                z = self.piano(x, y)
                n0 = len(L.maglie)
                if L.nome in ('palace', 'egypt'):
                    pz, h = K.sgabello(.46, .23), .46
                elif L.interno:
                    pz = K.panca(.62, .36, .42) if tavola or p.seme % 2 else K.sgabello(.42, .20)
                else:
                    pz = K.pietrone(.42, .60, p.seme)
                L.metti(pz.move((x, y, z), G.giro(p.rot + 90)), gruppo='mobile')
                self.appoggi += L.maglie[n0:]
                del L.maglie[n0:]
                p.appoggio = h
        if getattr(p, 'ramo', False):
            p.appoggio = .46
        for c in self.cose:
            if c.q.chi in ('stuoia', 'lettuccio') and any(x in ('lie', 'sleep', 'sit', 'sad', 'sitweep', 'sitbeg') for x in n) and abs(c.q.x - q.x) < 30:
                p.letto = .36 if c.q.chi == 'stuoia' else .075
                if any(x in ('lie', 'sleep') for x in n):
                    p.casa[:2] = c.at[:2]
                    p.casa[1] += .0
                    p.rot = 180.0 if c.q.f else 0.0
                    if c.q.chi == 'stuoia':
                        p.appoggio = None
            if c.q.chi == 'calato' and p.nome.startswith('paralitico'):
                p.calato = c
        for o in q.ogg:
            if o in app()['looks'] or o in ('nosail', 'novela', 'nomast', 'fuoco'):
                continue
            if o == 'gesu' or p.k > 0 and o in ('rete', 'cesta', 'pani'):
                continue
            pr = Presa(self, o)
            p.presa.append(pr)
            p.mani_occ = PORTA.get(pr.modo)

    # --- voci e clima ---
    def _chi_parla(self, e):
        if e['chi'] == 'folla':
            return [p for p in self.persone if p.folla or p.nome in self.minori][:6] or self.persone[:1]
        from voci_serie import STESSO
        al = {e['chi'], STESSO.get(e['chi'], e['chi'])}
        o = [p for p in self.persone if p.nome in al or STESSO.get(p.nome) in al or p.nome.startswith(e['chi'])]
        o = [p for p in o if p.a <= e['t0'] + .5 and p.b >= e['t1'] - .5] or o
        return o[:1]

    def _clima(self):
        """l'aria che tira: chi ascolta la porta sul volto"""
        n = [x for q in self.voci for x, _ in q.pose]
        q = lambda *a: sum(x in a for x in n)
        if q('weep', 'kneelweep', 'sitweep', 'sad'):
            return {'triste': .45, 'tenerezza': .2}
        if q('fear', 'sink', 'swim', 'storm', 'fallen'):
            return {'preoccupato': .6}
        if q('praise', 'dance', 'hug', 'tableeat', 'tabletalk'):
            return {'sorriso': .6}
        if q('shout', 'fight', 'march', 'sling', 'guard'):
            return {'serio': .7}
        if q('kneel', 'pray', 'bless', 'raise', 'kneelraise'):
            return {'attento': .5, 'tenerezza': .35}
        return {'attento': .55, 'calmo': .4}

    # --- a ogni fotogramma ---
    def entra(self):
        """la scena diventa visibile"""
        for m in self.L.maglie:
            m.visible = True

    def aggiorna(self, t, dt=1 / 24):
        self.lampo = 0.0
        L = self.L
        L.aggiorna(t, dt)
        for c in self.cose:
            on = c.visto(t)
            c.mostra(on)
            if on:
                c.muovi(t, dt)
        vivi = [p for p in self.persone if p.a - .02 <= t < p.b]
        for p in self.persone:
            for x in p.presa:
                x.mostra(p in vivi)
        nuovo = any(p.pose is None or p.ultimo is None or abs(t - p.ultimo) > .3 for p in vivi)
        if nuovo:                                                     # prima posa dopo uno stacco: serve sapere dove sono gli altri
            for _ in range(2):
                for p in vivi:
                    p.aggiorna(t, dt, fuori=True)
                    p.occhi = p.pose.P['head'] * p.scala + V(0, 0, .08 * p.scala)
        for p in vivi:
            if getattr(p, 'calato', None) is not None:
                q = p.calato.p
                p.casa = V(q[0], q[1], q[2] + .04)
            p.aggiorna(t, dt)
        for p in self.persone:
            if p not in vivi:
                p.vivo = False
        usati = {id(p.att) for p in vivi}
        for a in self.regia.compagnia:
            a.show(id(a) in usati)

    def particelle(self, t):
        X = [f for c in self.cose if c.mostrato for f in [c.part(t)] if f is not None]
        X += [f for p in self.persone if getattr(p, 'vivo', False) for x in p.presa for f in [x.part(t)] if f is not None]
        self.L.particelle(t, X)

    def butta(self):
        L = self.L
        for c in self.cose:
            c.butta()
            for l in getattr(c, 'll', []):
                if l in L.lampade:
                    L.lampade.remove(l)
        for m in self.appoggi:
            L.gl.drop(m)
        for p in self.persone:
            for x in p.presa:
                for m in x.maglie:
                    L.gl.drop(m)
                if x.lamp in L.lampade:
                    L.lampade.remove(x.lamp)
        del L.moto[self.moto_n:], L.part[self.part_n:], L.lampade[self.lamp_n:]
        L.vento = self.vento0
        if self.apre0 is not None:
            L.apre = self.apre0
        for a in self.regia.compagnia:
            a.presi = [x for x in a.presi if x[2].S is not self]
            a.show(False)


def app_nomi(sid):
    v = next(v for v in app()['videos'] if v['id'] == sid)
    return {e.split()[0] for c in v['cast'] for e in c.split(';') if e.strip()}


class Regia:
    """tiene pronti luoghi e attori, e li passa di scena in scena"""

    def __init__(self, gl, sid, luoghi_=None):
        from . import luoghi
        self.gl, self.sid = gl, sid
        self.costruisci = luoghi.costruisci
        self.stile = STILE.get(sid, 'israele')
        self.seme = zlib.crc32(sid.encode()) % 97
        f = tempi.OUT / sid / 'linea.json'                    # i tempi fissati quando comincia la lavorazione
        self.linea = json.loads(f.read_text()) if f.exists() else adatta(sid, tempi.linea(sid))
        self.compagnia, self.luoghi = [], {}
        self.ora = None
        self.scena = None

    def luogo(self, nome, luce=None):
        k = (nome, self.seme, self.stile, luce)
        if k not in self.luoghi:
            L = self.costruisci(self.gl, nome, self.seme, self.stile, luce)
            if luce and not getattr(L, 'luce_sua', False):
                L.tinta_luce(luce)
            self.luoghi[k] = L
        L = self.luoghi[k]
        if self.ora is not L:
            for x in self.luoghi.values():
                x.mostra(x is L)
            self.ora = L
            L.dipingi_cielo()
            self.gl.sm_still = False
        return L

    def prendi(self, nome, lod, a, b, chi):
        """un attore libero per quel ruolo; se serve se ne prepara un altro"""
        for x in self.compagnia:
            if x.ruolo == nome and all(b <= p or a >= q for p, q, _ in x.presi):
                x.presi.append((a, b, chi))
                x.lod = lod
                return x
        from .vesti import tinta, vesti
        m = vesti(nome, scheda(nome), self.gl)
        for g in m['garments'].values():                              # vale anche per i modelli già conservati
            for c in ('base', 'band', 's1', 's2', 's3'):
                if c in g['uni']:
                    g['uni'][c] = tinta(np.array(g['uni'][c]))['base']
        x = Attore(self.gl, m, lod)
        x.ruolo, x.presi, x.chi = nome, [(a, b, chi)], None
        self.compagnia.append(x)
        return x

    def tracce(self, e):
        """i movimenti delle labbra della battuta"""
        import soundfile as sf
        out = {}
        pow_ = dict(grido=1.35, comando=.80, piano=.85).get(e['modo'], 1.0)
        for k, suf in ([('', '')] if e['chi'] != 'folla' else [(w, '-' + w) for w in ('persona', 'servo', 'operaio')]):
            f = tempi.OUT / 'voci' / f"{e['id']}{suf}"
            if f.with_suffix('.wav').exists() or Path(str(f) + '.wav').exists():
                w, sr = sf.read(str(f) + '.wav')
                w = w if w.ndim == 1 else w.mean(1)
                out[k] = lips.track(w, sr, json.loads(Path(str(f) + '.json').read_text())['words'], pow_)
            else:                                                    # la voce non c'è ancora: parole ai tempi stimati
                ps = e['testo'].split()
                d = e['t1'] - e['t0']
                n = np.cumsum([0] + [len(p) + 1 for p in ps]) / sum(len(p) + 1 for p in ps) * (d - .3)
                w = np.concatenate([np.full(int(24000 * (d - .3)), .1) * np.random.default_rng(1).normal(size=int(24000 * (d - .3))), np.zeros(int(24000 * .3))])
                out[k] = lips.track(w, 24000, [(p, float(a), float(b)) for p, a, b in zip(ps, n[:-1], n[1:])], pow_)
        return out

    def metti(self, i, cast=None):
        """prepara la scena i"""
        if self.scena is not None:
            self.scena.butta()
        self.scena = Scena(self, self.linea['scene'][i], cast)
        return self.scena
