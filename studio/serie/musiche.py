"""
La musica della serie: un tema solo («La strada con te») e undici modi di suonarlo, composti per l'app e suonati dall'orchestra di audio/orchestra.py.
Ogni brano dura un minuto abbondante, comincia e finisce piano e si può unire agli altri con una dissolvenza.

  python musiche.py [nome …]      → studio/out/serie/musica/<nome>.flac
"""
import sys
from itertools import product
from pathlib import Path

import numpy as np
import soundfile as sf

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from audio.orchestra import SR, Score, band, concert  # noqa: E402

OUT = HERE.parent / 'out' / 'serie' / 'musica'
MAGG, MIN, DOR, LID, HIJ = (0, 2, 4, 5, 7, 9, 11), (0, 2, 3, 5, 7, 8, 10), (0, 2, 3, 5, 7, 9, 10), (0, 2, 4, 6, 7, 9, 11), (0, 1, 4, 5, 7, 8, 10)
# il tema: (grado, quarti); 8 battute di 4 quarti, più l'attacco in levare
TEMA_A = [(5, 1), (8, 2), (7, 1), (6, 1), (5, 2), (3, 2), (4, 2), (5, 1), (6, 1), (5, 3)]
TEMA_B = [(5, 1), (8, 2), (9, 1), (10, 1), (9, 2), (8, 1), (6, 1), (7, 2), (6, 1), (7, 1), (8, 3)]
GIRO_A, GIRO_B = ['1', '6', '4', '5'], ['1', '2', '5', '1']


class Tono:
    """tonalità: gradi → note, accordi → voci ben condotte"""
    ESTESE = ((43, 55), (52, 64), (59, 70), (64, 77))

    def __init__(self, tonica, scala):
        self.t, self.s = tonica % 12, scala
        self.ora = (50, 57, 64, 69)

    def nota(self, g, ottava=5):
        """grado (1 = tonica; 8 = ottava sopra; 0 = settimo sotto) nell'ottava data; '#7' = sensibile"""
        d = 0
        if isinstance(g, str):
            d = {'#': 1, 'b': -1}[g[0]]
            g = int(g[1:])
        o, k = divmod(g - 1, 7)
        return 12 * (ottava + o) + self.t + self.s[k] + d

    def classi(self, nome):
        """accordo: grado romano in cifre + eventuali aggiunte: '5' '57' '1+9' '4M' (maggiore) '4m' '5M'"""
        g = int(nome[0])
        c = [self.nota(g + k) % 12 for k in (0, 2, 4)]
        r = c[0]
        for q in nome[1:]:
            if q == 'M':
                c[1] = (r + 4) % 12
                c[2] = (r + 7) % 12
            elif q == 'm':
                c[1] = (r + 3) % 12
            elif q == '7':
                c.append(self.nota(g + 6) % 12)
            elif q == '9':
                c.append(self.nota(g + 8) % 12)
            elif q == 's':
                c[1] = self.nota(g + 3) % 12
        return c

    def basso(self, nome, giu=36):
        r = self.classi(nome)[0]
        return next(p for p in range(giu - 3, giu + 9) if p % 12 == r)

    def voci(self, nome):
        pcs = self.classi(nome)
        c = [[p for p in range(a, b + 1) if p % 12 in pcs] for a, b in self.ESTESE]
        need = set(pcs[:3])
        k = [v for v in product(*c) if len(set(v)) == 4 and list(v) == sorted(v) and {p % 12 for p in v} >= need]
        v = min(k, key=lambda v: sum(abs(a - b) for a, b in zip(v, self.ora)) + (3 if v[1] - v[0] > 12 else 0) + (3 if v[2] - v[1] > 10 else 0))
        self.ora = v
        return v


class Brano:
    def __init__(self, tonica, scala, bpm, battute, quarti=4, seme=5):
        self.k, self.q = Tono(tonica, scala), 60 / bpm
        self.b = self.q * quarti
        self.n, self.quarti = battute, quarti
        self.len = self.b * battute + 3.0
        self.s = Score(self.len, seme)

    def T(self, bat, quarto=0.0):
        return .15 + bat * self.b + quarto * self.q

    def archi(self, bat, giro, vel=52, su=False, basso=True, chi=('celli', 'viole', 'violini2', 'violini'), oltre=.35, ogni=1):
        for i, n in enumerate(giro):
            v = self.k.voci(n)
            t = self.T(bat + i * ogni)
            for w, p in zip(chi, v):
                self.s.note(w, t, p + (12 if su and w == 'violini' else 0), self.b * ogni + oltre, vel)
            if basso:
                self.s.note('bassi', t, self.k.basso(n), self.b * ogni + oltre, vel)

    def coro(self, bat, giro, vel=54, chi='coro', ogni=1):
        for i, n in enumerate(giro):
            v = self.k.voci(n)
            for p in v[1:]:
                self.s.note(chi, self.T(bat + i * ogni), p, self.b * ogni + .5, vel)

    def arpa(self, bat, giro, vel=48, disegno=(0, 1, 2, 3, 2, 1, 2, 1), chi='arpa', passo=.5, base=48, ogni=1):
        for i, n in enumerate(giro):
            pcs = self.k.classi(n)
            b = self.k.basso(n, base - 3)
            su = [b] + [p for p in range(b + 5, b + 30) if p % 12 in pcs]
            m = int(round(self.quarti * ogni / passo))
            for j in range(m):
                p = su[disegno[j % len(disegno)]]
                self.s.note(chi, self.T(bat + i * ogni, j * passo), p, self.q * passo * 2.6, vel + (7 if j == 0 else 0))

    def canto(self, chi, bat, seq, ottava=5, vel=70, levare=0.0, legato=1.05):
        """melodia in gradi; levare = quarti prima della battuta"""
        t = self.T(bat, -levare)
        for g, d in seq:
            if g is not None:
                self.s.note(chi, t, self.k.nota(g, ottava), d * self.q * legato, vel, .6)
            t += d * self.q
        return t

    def onda(self, chi, *ks):
        """dinamica: (battuta, valore)"""
        for w in (chi if isinstance(chi, tuple) else (chi,)):
            self.s.swell(w, *[(max(0, self.T(b)), v) for b, v in ks])


ARCHI = ('celli', 'viole', 'violini2', 'violini', 'bassi')


def cammino():
    """la strada: pizzicati, arpa e oboe; il passo è tranquillo e sicuro"""
    m = Brano(62, MAGG, 88, 24)
    g1, g2 = GIRO_A + GIRO_B, ['4', '1', '2', '5', '6', '4', '57', '1']
    m.onda(ARCHI, (0, 18), (3, 30), (8, 36), (12, 44), (16, 40), (22, 30), (24, 4))
    for bat, g in ((0, ['1', '1', '4', '5']), (4, g1), (12, g2), (20, ['4', '5', '1', '1'])):
        m.archi(bat, g, 48)
        for i, n in enumerate(g):
            v = m.k.classi(n)
            b = m.k.basso(n, 45)
            su = [p for p in range(b + 4, b + 20) if p % 12 in v]
            for j, p in ((0, b), (1, su[0]), (1.5, su[1]), (2, b), (3, su[1]), (3.5, su[0])):
                m.s.note('pizzicato-bassi' if p == b else 'pizzicato', m.T(bat + i, j), p, .35, 54 if j == 0 else 40)
    m.arpa(4, g1, 40), m.arpa(12, g2, 44)
    m.onda('oboe', (3, 60), (6, 78), (12, 60))
    m.canto('oboe', 4, TEMA_A + TEMA_B, 5, 72, 1)
    m.onda('violini', (11, 40), (14, 62), (19, 52), (20, 34))
    m.onda('flauto', (11, 58), (15, 80), (20, 50))
    m.canto('flauto', 12, [(6, 2), (8, 1), (6, 1), (5, 3), (3, 1), (4, 2), (6, 1), (4, 1), (5, 4), (6, 2), (8, 2), (9, 1), (8, 1), (6, 2), (7, 2), (9, 1), (7, 1), (8, 4)], 5, 70)
    m.canto('corno-inglese', 20, [(6, 2), (5, 2), (4, 1), (2, 1), (5, 2), (3, 4)], 4, 60)
    m.onda('corno-inglese', (20, 60), (22, 70), (24, 20))
    return m


def pace():
    """il messaggio: tre quarti lenti, arpa, archi larghi, flauto e poi violoncello"""
    m = Brano(67, MAGG, 76, 28, 3)
    a = ['1', '6', '4', '5s', '1', '2', '57', '1']
    b = ['4', '3', '2', '6', '4', '1', '57', '1']
    m.onda(ARCHI, (0, 14), (4, 34), (12, 40), (18, 48), (24, 34), (28, 3))
    m.archi(0, ['1', '4'], 46, ogni=2)
    m.archi(4, a, 48), m.archi(12, b, 52, su=True), m.archi(20, ['4', '4', '1', '6', '4', '57', '1', '1'], 46)
    for bat, g in ((0, ['1', '1', '4', '4']), (4, a), (12, b), (20, ['4', '4', '1', '6', '4', '57', '1', '1'])):
        m.arpa(bat, g, 44, (0, 1, 2, 3, 2, 1))
    mel = [(5, 2), (3, 1), (3, 2), (1, 1), (6, 2), (5, 1), (5, 3), (5, 2), (8, 1), (6, 2), (4, 1), (7, 2), (6, 1), (5, 3)]
    m.onda('flauto', (4, 56), (8, 76), (12, 52))
    m.canto('flauto', 4, mel, 5, 68)
    m.onda('cello-solo', (12, 50), (16, 78), (20, 46))
    m.canto('cello-solo', 12, [(8, 2), (6, 1), (7, 2), (5, 1), (6, 2), (4, 1), (8, 3), (6, 2), (8, 1), (5, 2), (3, 1), (4, 1), (2, 1), (7, 1), (8, 3)], 4, 72)
    m.canto('celesta', 20, [(6, 1), (8, 1), (6, 1), (4, 3), (5, 1), (8, 1), (5, 1), (3, 3), (4, 1), (6, 1), (4, 1), (2, 1), (4, 1), (7, 1), (8, 6)], 6, 34)
    return m


def notte():
    """la solitudine: pianoforte rado e violoncello solo"""
    m = Brano(64, MIN, 60, 18)
    g = ['1', '6', '4', '1', '6', '3', '4', '5M', '1', '6', '7', '3', '4', '1', '4', '5M', '1', '1']
    m.onda(ARCHI, (0, 8), (4, 26), (10, 34), (15, 26), (18, 2))
    m.archi(0, g, 40, basso=False)
    for i, n in enumerate(g):
        b = m.k.basso(n, 38)
        pcs = m.k.classi(n)
        su = [p for p in range(b + 9, b + 34) if p % 12 in pcs]
        for j, p, v in ((0, b, 44), (.5, su[0], 32), (1, su[1], 34), (2, su[2], 36), (3, su[1], 28)):
            m.s.note('piano', m.T(i, j), p, m.q * 3, v)
    m.onda('cello-solo', (1.5, 40), (4, 74), (8, 44), (9, 60), (12, 80), (16, 40))
    m.canto('cello-solo', 2, [(5, 3), (4, 1), (3, 2), (1, 2), (3, 2), (5, 1), (3, 1), (2, 4), (4, 3), (3, 1), ('#7', 4)][:-1] + [(2, 4)], 4, 68)
    m.canto('cello-solo', 8, [(5, 1), (8, 3), (7, 1), (6, 2), (5, 1), (4, 1), (7, 3), (5, 1), (5, 4), (4, 1), (6, 2), (5, 1), (3, 4), (4, 2), (3, 1), (1, 1), (2, 4), (1, 6)], 4, 70, 1)
    m.canto('flauto', 16, [(5, 1), (3, 1), (2, 1), (1, 4)], 5, 46)
    m.onda('flauto', (16, 40), (17, 50), (18, 10))
    return m


def attesa():
    """qualcosa sta per succedere: tremoli, un battito basso, frammenti del tema"""
    m = Brano(62, MIN, 72, 20)
    g = ['1', '1', '6', '6', '4', '4', '5M', '5M', '1', '1', '6', '7', '4', '4', '5M', '5M', '6', '4', '1', '1']
    TR = ('celli-tremolo', 'viole-tremolo', 'violini2', 'violini')
    m.onda(('celli-tremolo', 'viole-tremolo'), (0, 6), (3, 34), (7, 46), (8, 28), (13, 46), (16, 60), (17, 30), (20, 2))
    m.onda(('violini2', 'violini'), (0, 4), (4, 22), (8, 34), (9, 18), (15, 44), (17, 20), (20, 2))
    m.archi(0, g, 50, basso=False, chi=TR)
    for i, n in enumerate(g[:-1]):
        b = m.k.basso(n, 33)
        for j, v in ((0, 58), (.5, 36), (2, 48)):
            m.s.note('pizzicato-bassi', m.T(i, j), b + 12, .5, v)
        if i % 2 == 0:
            m.s.note('timpani', m.T(i), 38 if g[i][0] in '1645' else 45, 1.6, 34)
            m.s.note('bassi', m.T(i), b, m.b * 2, 46)
    m.onda('bassi', (0, 10), (4, 34), (16, 48), (20, 4))
    m.onda('clarinetto', (2, 50), (5, 66), (8, 40), (10, 60), (14, 74), (16, 40))
    m.canto('clarinetto', 2, [(5, 1), (8, 2), (7, 1), (6, 4), (None, 1), (6, 1), (5, 1), (4, 5)], 4, 62)
    m.canto('clarinetto', 10, [(6, 1), (8, 2), (7, 1), (7, 3), (6, 1), (4, 6), (None, 2), ('#7', 6)], 4, 64)
    m.canto('corno-inglese', 16, [(6, 2), (5, 2), (4, 2), (2, 2), (1, 5)], 4, 56)
    m.onda('corno-inglese', (16, 50), (18, 60), (20, 10))
    return m


def pericolo():
    """la prova: ostinati veloci, tamburi, corni; il tema in minore"""
    m = Brano(60, MIN, 132, 40)
    g = (['1', '1', '6', '7'] * 2) + ['4', '4', '1', '1', '6', '6', '5M', '5M'] + ['1', '7', '6', '5M'] * 2 + ['4', '6', '1', '7', '6', '4', '5M', '5M'] + ['1', '1', '6', '7', '4', '5M', '1', '1']
    for i, n in enumerate(g[:38]):
        pcs = m.k.classi(n)
        b = m.k.basso(n, 45)
        su = [p for p in range(b + 3, b + 26) if p % 12 in pcs]
        f = 1.0 if i < 36 else .7
        for j in range(8):
            a = 80 if j in (0, 3, 6) else 56
            m.s.note('celli-svelti', m.T(i, j * .5), b if j in (0, 3, 6) else b + 12 if j % 2 else su[1], .22, a * f)
            if i >= 4:
                m.s.note('viole-svelte', m.T(i, j * .5), su[2 + (j % 3)] if su[2 + (j % 3)] < 76 else su[1], .20, (a - 12) * f)
        m.s.note('bassi-svelti', m.T(i), b - 12, .5, 84 * f), m.s.note('bassi-svelti', m.T(i, 1.5), b - 12, .3, 70 * f), m.s.note('bassi-svelti', m.T(i, 3), b - 12, .4, 74 * f)
        if i >= 2:
            for j, v in ((0, 78), (1.5, 54), (2, 40), (3, 62), (3.5, 46)):
                m.s.note('tamburi', m.T(i, j), 45 if j else 41, .5, v * f)
        if i % 4 == 0 and i:
            m.s.note('timpani', m.T(i), 36 if g[i][0] in '146' else 43, 1.4, 86)
            m.s.note('grancassa', m.T(i), 36, 1.5, 70)
    m.onda('corni', (6, 60), (9, 96), (15, 80), (16, 98), (24, 86), (32, 98), (36, 60))
    ma = [(g_ if g_ != 7 else 7, d) for g_, d in TEMA_A]
    m.canto('corni', 8, [(x, d * 2) for x, d in ma], 4, 88, 2)
    m.onda(('violini', 'violini2'), (15, 40), (17, 88), (24, 92), (30, 100), (34, 80), (38, 10))
    mel = [(5, 4), (4, 2), (2, 2), (3, 4), ('#7', 4), (5, 4), (4, 2), (2, 2), (8, 4), ('#7', 4), (6, 4), (8, 4), (8, 2), (7, 2), (7, 4), (8, 4), (6, 4), (5, 8)]
    m.canto('violini', 16, mel, 5, 90), m.canto('violini2', 16, mel, 4, 80)
    m.onda('tromboni', (23, 40), (25, 84), (31, 92), (35, 70), (38, 8))
    for i in range(24, 38):
        v = m.k.voci(g[i])
        m.s.note('tromboni', m.T(i), v[0], m.b, 80), m.s.note('tromboni', m.T(i), v[1], m.b, 76)
    m.s.note('piatti', m.T(16), 57, 3, 62), m.s.note('piatti', m.T(32), 57, 3, 70)
    m.archi(32, g[32:], 60)
    m.onda(('celli', 'viole', 'bassi'), (31, 40), (34, 78), (37, 46), (40, 2))
    return m


def dolore():
    """il pianto: violino solo su archi scuri"""
    m = Brano(57, MIN, 58, 16)
    g = ['1', '4', '1', '5M', '6', '4', '2', '5M', '1', '6', '3', '7', '6', '4', '5M', '1']
    m.onda(ARCHI, (0, 14), (3, 36), (7, 48), (8, 36), (12, 54), (14, 40), (16, 2))
    m.archi(0, g, 50)
    m.onda('violino-solo', (.8, 40), (3, 80), (6, 70), (8, 50), (11, 92), (14, 60), (16, 8))
    m.canto('violino-solo', 1, [(4, 2), (6, 1), (5, 1), (5, 3), (3, 1), (2, 2), ('#7', 2), (3, 1), (8, 2), (6, 1), (6, 2), (4, 2), (4, 1), (3, 1), (2, 2), ('#7', 3)], 5, 72)
    m.canto('violino-solo', 8, [(5, 1), (8, 2), (7, 1), (6, 1), (6, 3), (3, 1), (5, 2), (3, 2), (4, 2), (5, 1), (7, 1), (8, 3), (6, 1), (6, 2), (4, 2), (3, 1), (2, 2), ('#7', 1), (1, 5)], 5, 76, 1)
    m.canto('cello-solo', 8, [(1, 4), (1, 4), (5, 4), (4, 4), (3, 4), (6, 2), (4, 2), (5, 4), (1, 4)], 3, 56)
    m.onda('cello-solo', (8, 40), (12, 62), (16, 8))
    m.arpa(0, g[:-1], 34, (0, 1, 2, 3), passo=1.0)
    return m


def meraviglia():
    """la presenza di Dio: voci, celesta, archi altissimi; quasi senza tempo"""
    m = Brano(65, LID, 60, 18)
    g = ['1', '2', '1', '2', '6', '2', '4m', '5', '1', '2', '6', '3', '2', '5', '1', '2', '1', '1']
    g = ['1', '2', '1', '2', '6', '2', '5', '5', '1', '2', '6', '3', '2', '5', '1', '2', '1', '1']
    m.onda(ARCHI, (0, 6), (4, 30), (9, 52), (12, 60), (15, 34), (18, 2))
    m.archi(0, g, 46, su=True)
    m.onda('voci', (0, 4), (3, 40), (8, 56), (11, 72), (15, 40), (18, 2))
    m.coro(0, g, 52, 'voci')
    m.onda('coro', (7, 4), (10, 60), (13, 58), (16, 4))
    m.coro(8, g[8:16], 50, 'coro')
    r = np.random.default_rng(4)
    for i, n in enumerate(g[:-1]):
        pcs = m.k.classi(n)
        su = [p for p in range(77, 101) if p % 12 in pcs]
        for j in (0, .75, 1.5, 2.5, 3.25):
            m.s.note('celesta', m.T(i, j), int(r.choice(su)), 1.2, int(r.integers(24, 38)))
    m.arpa(0, g[:-1], 38, (0, 1, 2, 3, 4, 3, 2, 1))
    m.onda('corni', (7, 40), (10, 74), (14, 56), (17, 6))
    m.canto('corni', 8, [(5, 1), (8, 2), (7, 1), (6, 1), (6, 3), (5, 1), (3, 3), (5, 1), (6, 2), (5, 2), (6, 2), (5, 1), (2, 1), (5, 5)], 4, 66, 1)
    return m


def gioia():
    """la festa: danza in sei ottavi, tutta l'orchestra leggera"""
    m = Brano(62, MAGG, 126, 40, 3)
    g = ['1', '1', '4', '1', '2', '5', '1', '5'] + ['1', '6', '4', '5', '1', '2', '57', '1'] * 2 + ['4', '1', '5', '6', '4', '1', '57', '1'] + ['1', '4', '1', '5', '1', '4', '1', '1']
    m.onda(ARCHI, (0, 20), (4, 40), (8, 54), (24, 72), (32, 60), (37, 50), (40, 4))
    m.archi(0, g, 54)
    for i, n in enumerate(g[:39]):
        pcs = m.k.classi(n)
        b = m.k.basso(n, 45)
        su = [p for p in range(b + 4, b + 22) if p % 12 in pcs]
        m.s.note('pizzicato-bassi', m.T(i), b, .4, 62), m.s.note('pizzicato', m.T(i, 1), su[1], .3, 46), m.s.note('pizzicato', m.T(i, 2), su[2], .3, 46)
        if i >= 8:
            for j, v in ((0, 52), (1, 30), (1.5, 26), (2, 38)):
                m.s.note('tamburi', m.T(i, j), 50 if j else 47, .3, v)
    m.arpa(8, g[8:39], 42, (0, 2, 1, 3, 2, 4))
    fr = [(5, 1), (8, 1), (7, .5), (8, .5), (9, 1), (8, 1), (6, 1), (6, 1), (5, .5), (6, .5), (4, 1), (5, 2), (5, 1), (8, 1), (9, 1), (10, 1), (9, 1), (8, .5), (9, .5), (6, 1), (7, 1), (8, .5), (7, .5), (6, 1), (8, 3)]
    m.onda('flauto', (7, 66), (12, 84), (24, 88), (33, 60)), m.onda('clarinetto', (15, 60), (20, 80), (25, 50)), m.onda('oboe', (15, 60), (20, 78), (25, 50))
    m.canto('flauto', 8, fr, 5, 76, legato=.96)
    m.canto('flauto', 16, fr, 5, 78, legato=.96), m.canto('oboe', 16, fr, 5, 66, legato=.96), m.canto('clarinetto', 16, fr, 4, 70, legato=.96)
    s2 = [(6, 2), (8, 1), (5, 2), (8, 1), (7, 2), (9, 1), (8, 3), (6, 1), (8, 1), (6, 1), (5, 2), (3, 1), (4, 1), (2, 1), (7, 1), (8, 3)]
    m.canto('violini', 24, s2, 5, 84), m.canto('flauto', 24, s2, 6, 66), m.canto('corni', 24, s2, 4, 60)
    m.onda('corni', (23, 50), (28, 76), (33, 40))
    m.canto('flauto', 32, [(8, 1), (5, 1), (3, 1), (6, 2), (8, 1), (5, 1), (3, 1), (5, 1), (2, 3), (8, 1), (5, 1), (3, 1), (6, 2), (4, 1), (3, 1), (2, 1), (3, 1), (1, 5)], 5, 66)
    m.s.note('piatti', m.T(24), 57, 2.5, 44)
    return m


def maesta():
    """la vittoria di Dio: ottoni, timpani, coro e il tema intero"""
    m = Brano(63, MAGG, 80, 22)
    a, b = GIRO_A + GIRO_B, ['4', '1', '2', '5', '6', '4', '57', '1']
    m.onda(ARCHI, (0, 30), (1.8, 74), (8, 84), (10, 78), (16, 100), (18, 96), (20, 60), (22, 3))
    m.archi(0, ['1', '5'], 66), m.archi(2, a, 74), m.archi(10, b, 80, su=True), m.archi(18, ['1', '4', '1', '1'], 74)
    for i in range(0, 2):
        for j in np.arange(0, 4, .25):
            m.s.note('timpani', m.T(i, j), 39 if i == 0 else 46, .3, 26 + (i * 4 + j) * 6)
    for i, n in enumerate(a + b + ['1', '4', '1']):
        p = m.k.basso(n, 41)
        m.s.note('timpani', m.T(2 + i), p, 1.2, 74), m.s.note('timpani', m.T(2 + i, 3), p, .8, 46)
        m.s.note('tuba', m.T(2 + i), p - 12 if p > 40 else p, m.b, 70)
    m.onda(('corni', 'tromboni', 'tuba'), (0, 40), (2, 84), (9, 80), (11, 90), (17, 100), (19, 70), (22, 4))
    m.canto('corni', 2, TEMA_A + TEMA_B, 4, 88, 1)
    m.canto('violini2', 2, TEMA_A + TEMA_B, 5, 74, 1)
    m.onda(('coro', 'voci'), (1, 20), (4, 60), (10, 84), (16, 100), (19, 60), (22, 2))
    m.coro(2, a, 60), m.coro(10, b, 72)
    m.coro(18, ['1', '4', '1', '1'], 60)
    alto = [(6, 2), (8, 1), (9, 1), (10, 3), (8, 1), (9, 2), (8, 1), (6, 1), (7, 4), (8, 2), (10, 2), (11, 1), (10, 1), (8, 2), (9, 2), (8, 1), (7, 1), (8, 5)]
    m.canto('violini', 10, alto, 5, 92), m.canto('corni', 10, alto, 4, 90)
    for i, n in enumerate(b):
        v = m.k.voci(n)
        m.s.note('tromboni', m.T(10 + i), v[0], m.b, 80), m.s.note('tromboni', m.T(10 + i), v[1], m.b, 76)
    m.arpa(2, a + b, 60, (0, 2, 4, 3, 5, 4, 3, 2))
    m.s.note('piatti', m.T(2), 57, 3.5, 66), m.s.note('piatti', m.T(10), 57, 3.5, 74), m.s.note('piatti', m.T(18), 57, 4, 64)
    m.canto('campane', 10, [(8, 4), (5, 4), (6, 4), (5, 4), (8, 4), (6, 4), (7, 4), (8, 8)], 5, 44)
    return m


def preghiera():
    """in ginocchio: voci e archi come un organo, cadenze di 'amen'"""
    m = Brano(65, MAGG, 63, 18)
    g = ['1', '4', '1', '5s', '6', '4', '1', '5', '4', '1', '2', '6', '4', '57', '1', '1', '4', '1']
    m.onda(ARCHI, (0, 8), (3, 32), (8, 42), (12, 50), (15, 32), (18, 2))
    m.archi(0, g, 46)
    m.onda('voci', (0, 2), (4, 34), (9, 50), (13, 58), (16, 36), (18, 2))
    m.coro(0, g, 50, 'voci')
    m.arpa(4, g[4:16], 34, (0, 1, 2, 3), passo=1.0)
    m.onda('corno-inglese', (3, 50), (6, 72), (8, 50)), m.onda('violino-solo', (7.5, 40), (11, 76), (15, 40), (16, 10))
    m.canto('corno-inglese', 4, [(8, 2), (6, 1), (5, 1), (6, 2), (4, 2), (5, 2), (3, 1), (1, 1), (2, 4)], 4, 64)
    m.canto('violino-solo', 8, [(6, 2), (5, 1), (4, 1), (5, 3), (3, 1), (4, 2), (6, 2), (8, 3), (6, 1), (6, 2), (5, 1), (4, 1), (4, 1), (2, 2), (7, 1), (8, 6)], 5, 66)
    return m


def piazza():
    """la città: tamburello, corde pizzicate e clarinetto con un colore d'Oriente"""
    m = Brano(62, DOR, 104, 28)
    g = ['1', '1', '7', '1', '1', '4', '7', '1', '1', '1', '3', '7', '4', '1', '7', '1', '3', '7', '1', '1', '4', '4', '7', '1', '1', '7', '1', '1']
    m.onda(('celli', 'viole', 'bassi'), (0, 18), (4, 32), (14, 42), (24, 30), (28, 3)), m.onda(('violini', 'violini2'), (0, 4), (8, 22), (16, 36), (24, 20), (28, 2))
    m.archi(0, g, 46)
    for i, n in enumerate(g[:27]):
        pcs = m.k.classi(n)
        b = m.k.basso(n, 45)
        su = [p for p in range(b + 5, b + 22) if p % 12 in pcs]
        for j, p, v in ((0, b, 58), (.75, su[0], 40), (1.5, su[1], 46), (2, b, 48), (2.5, su[1], 38), (3, su[2], 44), (3.5, su[1], 36)):
            m.s.note('pizzicato-bassi' if p == b else 'pizzicato', m.T(i, j), p, .3, v)
        for j, k_, v in ((0, 47, 58), (.75, 55, 26), (1.5, 55, 40), (2, 47, 44), (3, 55, 42), (3.5, 55, 26)):
            m.s.note('tamburi', m.T(i, j), k_, .25, v)
    a = [(5, 1), (5, .5), (6, .5), (7, 1), (5, 1), (4, .5), (5, .5), (4, .5), (3, .5), (4, 2), (3, 1), (4, .5), (5, .5), (4, .5), (3, .5), (2, 1), (1, 3), (None, 1)]
    b = [(5, 1), (8, 1.5), (7, .5), (6, .5), (7, .5), (5, 2), (4, .5), (5, .5), (6, 2), (5, .5), (4, .5), (3, .5), (4, .5), (5, 1), (4, .5), (3, .5), (2, .5), (3, .5), (1, 4)]
    m.onda('clarinetto', (3, 60), (6, 80), (12, 56), (19, 60), (22, 80), (25, 40)), m.onda('oboe', (11, 60), (14, 78), (19, 50))
    m.canto('clarinetto', 4, a, 5, 70, legato=.98), m.canto('oboe', 12, b, 5, 68, legato=.98), m.canto('clarinetto', 20, a, 5, 66, legato=.98), m.canto('flauto', 20, a, 6, 50, legato=.98)
    m.onda('flauto', (20, 56), (24, 60))
    return m


BRANI = dict(cammino=cammino, pace=pace, notte=notte, attesa=attesa, pericolo=pericolo, dolore=dolore, meraviglia=meraviglia, gioia=gioia, maesta=maesta, preghiera=preghiera, piazza=piazza)


def suona(nome):
    import pyloudnorm as pl
    m = BRANI[nome]()
    x = concert(m.s, OUT / 'parti' / nome)
    n = int(m.len * SR)
    x = band(x[:n], lo=32)
    f = np.ones(n)
    a, b = int(.05 * SR), int(3.2 * SR)
    f[:a] = np.linspace(0, 1, a)
    f[-b:] = np.cos(np.linspace(0, np.pi / 2, b)) ** 1.4
    x = x * f[:, None]
    l = pl.Meter(SR).integrated_loudness(x)
    x *= 10 ** ((-20 - l) / 20)
    p = np.abs(x).max()
    if p > .89:
        x = np.tanh(x / .89) * .89
    OUT.mkdir(parents=True, exist_ok=True)
    sf.write(str(OUT / f'{nome}.flac'), x.astype(np.float32), SR)
    print(f'{nome}: {len(x) / SR:.1f} s, {len(m.s.notes)} strumenti, picco {p:.2f}, volume {l:.1f} LUFS', flush=True)


if __name__ == '__main__':
    for n in sys.argv[1:] or BRANI:
        suona(n)
