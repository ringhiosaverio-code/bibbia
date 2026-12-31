"""
Le pose dei cartoni: ogni posa è una funzione del tempo che restituisce un vettore di numeri (bacino, schiena, piedi, mani, testa).
Due pose si mescolano sommando i vettori: così si passa dall'una all'altra senza scatti. I nomi sono quelli dei copioni dell'app.
Coordinate della persona: (avanti, sinistra, alto); mani rispetto alla spalla: (fuori, avanti, su) in lunghezze di braccio.
"""
import numpy as np

from lp.act import FACE, blinks, both, ease, noise, saccade
from lp.human import Pose, norm, rot

UP = np.array([0, 0, 1.0])
D = {}          # nome del campo -> fetta del vettore
_n = 0
for _k, _s in (('pel', 3), ('giro', 3), ('lean', 3), ('shrug', 1), ('head', 3), ('segue', 1), ('vivo', 1), ('fiato', 1), ('sulviso', 1)):
    D[_k] = slice(_n, _n + _s)
    _n += _s
for _l in 'lr':
    for _k, _s in (('foot', 3), ('pole', 3), ('toe', 3), ('fup', 3), ('hand', 3), ('hpole', 3), ('dir', 3), ('palm', 3), ('curl', 5), ('abs', 3), ('wabs', 1), ('wbocca', 1)):
        D[_k + _l] = slice(_n, _n + _s)
        _n += _s
NV = _n


def crea(**k):
    v = np.zeros(NV)
    for n, x in k.items():
        if n in D:
            v[D[n]] = x
        else:                      # senza lato: vale per tutti e due
            v[D[n + 'l']] = x
            v[D[n + 'r']] = x
    return v


def metti(v, **k):
    v = v.copy()
    for n, x in k.items():
        if n in D:
            v[D[n]] = x
        else:
            v[D[n + 'l']] = x
            v[D[n + 'r']] = x
    return v


# --- mani: (dove, dita verso, palmo verso, chiusura) ------------------------------------------------------------------
MANI = {
    'giu': ((.17, .10, -.94), (0, .12, -1), (-1, 0, 0), .30),
    'giu2': ((.15, .18, -.90), (-.1, .3, -1), (-1, -.2, 0), .34),
    'stanga': ((.10, .04, -.95), (0, .05, -1), (-1, 0, 0), .92),
    'ventre': ((-.20, .47, -.60), (-.85, .45, -.15), (0, -1, -.1), .32),
    'vita': ((.02, .50, -.55), (-.35, .9, -.1), (-1, 0, -.1), .38),
    'aperta': ((.20, .58, -.40), (.18, .92, .28), (-.35, -.25, .9), .14),
    'aperta2': ((.42, .48, -.42), (.55, .78, .15), (-.35, -.05, .95), .12),
    'cuore': ((-.30, .40, -.26), (-.86, .15, .36), (0, -1, .1), .14),
    'cielo': ((.08, .46, .06), (0, .22, 1), (-.35, .9, 0), (.55, .0, .85, .92, .92)),
    'indica': ((.06, .96, -.03), (0, 1, .04), (-.35, 0, -1), (.45, .0, .85, .92, .92)),
    'conta': ((.0, .50, -.22), (-.2, .55, .8), (-.95, -.1, .1), .30),
    'ferma': ((.10, .72, -.02), (0, .25, 1), (0, 1, -.1), .06),
    'benedice': ((.10, .58, .22), (-.05, .30, 1), (-.1, 1, -.12), (.15, .04, .04, .58, .62)),
    'preghiera': ((-.265, .44, -.20), (-.12, .42, .9), (-1, 0, .05), .06),
    'stretta': ((-.235, .42, -.24), (-.35, .5, .75), (-1, 0, .1), .62),
    'alto': ((.26, .34, .82), (.10, .15, 1), (-.25, .85, .3), .12),
    'alto2': ((.40, .30, .70), (.35, .1, 1), (-.4, .7, .5), .10),
    'viso': ((-.27, .40, .27), (-.25, .05, 1), (0, -1, .05), .16),
    'fronte': ((-.22, .36, .36), (-.75, .0, .55), (0, -1, -.1), .22),
    'pugno': ((.20, .50, .30), (0, .3, 1), (-.3, .9, 0), .95),
    'paura': ((-.02, .55, .22), (.05, .15, 1), (0, 1, .05), .12),
    'regge': ((-.12, .56, -.42), (-.55, .82, .05), (-.15, -.1, 1), .30),
    'porge': ((-.08, .82, -.26), (-.12, 1, .05), (-.25, 0, 1), .16),
    'offre': ((.02, .86, -.10), (0, 1, .18), (-.2, 0, 1), .10),
    'bastone': ((.22, .52, -.22), (-.25, 1, .1), (-1, -.25, 0), 1.0),
    'porta': ((.02, .52, -.50), (-.15, .95, -.1), (-.9, 0, -.35), .80),
    'ginocchio': ((-.02, .62, -.68), (-.15, .85, -.45), (0, -.45, -1), .22),
    'coscia': ((-.06, .50, -.695), (-.35, .9, -.12), (0, -.2, -1), .24),
    'grembo': ((-.20, .66, -.545), (-.35, .80, -.42), (-.75, -.1, -.6), .30),
    'appesa': ((-.22, .74, -.62), (-.25, .55, -.8), (-1, -.2, 0), .30),
    'abbraccia': ((-.16, .66, -.10), (-.95, .25, .05), (0, -1, 0), .14),
    'tocca': ((.02, .86, -.30), (0, .9, -.35), (0, -.1, -1), .10),
    'tende': ((.02, .97, -.10), (0, 1, -.05), (-.3, 0, -1), .12),
    'saluta': ((.36, .36, .66), (.1, .1, 1), (0, 1, 0), .05),
    'bocca': ((-.24, .30, .22), (-.55, -.2, .8), (.1, -1, .1), .20),
    'cibo': ((-.26, .34, .16), (-.7, -.35, .5), (0, -1, .3), .55),
    'lavora': ((-.02, .74, -.60), (0, .8, -.6), (-.6, 0, -.8), .70),
    'braccioli': ((.20, .52, -.60), (0, 1, -.12), (0, 0, -1), .45),
}
CENTRO = dict(hpole=(-.55, .60, -.75))


def mano(nome, lato=None):
    p, d, n, c = MANI[nome]
    return dict(hand=p, dir=d, palm=n, curl=[c] * 5 if np.isscalar(c) else c, hpole=(-.45, .62, -.78))


def mani(v, l=None, r=None):
    for s, q in (('l', l), ('r', r)):
        if q:
            v = metti(v, **{k + s: x for k, x in (mano(q) if isinstance(q, str) else q).items()})
    return v


def fra(a, b, w):
    return a * (1 - w) + b * w


# --- gambe -----------------------------------------------------------------------------------------------------------
class Misure:
    """le proporzioni di un corpo"""

    def __init__(self, h):
        H = h.head_
        self.pel = float(H['pelvis'][2])
        self.coscia = float(np.linalg.norm(H['calf_l'] - H['thigh_l']))
        self.stinco = float(np.linalg.norm(H['foot_l'] - H['calf_l']))
        self.gamba = self.coscia + self.stinco
        self.caviglia = float(H['foot_l'][2])
        self.anca = float(H['pelvis'][2] - H['thigh_l'][2])
        self.lato = float(abs(H['thigh_l'][0]))
        self.k = self.gamba / .82


def gambe_dritte(b, larga=.0, avanti=.0, giu=.026, verso=.24, sinistra=0.0):
    v = crea(pel=(0, 0, b.pel - giu), pole=(1, 0, 0), fup=(0, 0, 1), segue=1, vivo=1, fiato=1)
    for s, g in (('l', 1), ('r', -1)):
        v[D['foot' + s]] = (.015 + avanti * g, g * (b.lato + .012 + larga), b.caviglia)
        v[D['pole' + s]] = (1, g * verso, 0)
        v[D['toe' + s]] = (1, g * verso, 0)
    return v


def gambe_ginocchio(b, su=0.0, sedute=0.0):
    """in ginocchio; sedute = 1: seduto sui talloni"""
    z = b.coscia + b.anca + .045 - sedute * (b.coscia - .16)
    a = np.sqrt(max(b.coscia ** 2 - (z - b.anca - .055) ** 2, 0))
    v = crea(pel=(-a * .85, 0, z), segue=1, vivo=1, fiato=1)
    for s, g in (('l', 1), ('r', -1)):
        k = a * .15 + 0
        v[D['foot' + s]] = (k - b.stinco * .985, g * (b.lato + .035), b.caviglia * .55 + .035)
        v[D['pole' + s]] = (1, g * .15, -.8)
        v[D['toe' + s]] = (-.28, 0, -1)
        v[D['fup' + s]] = (-1, 0, 0)
    return v


def gambe_sedia(b, alt=.42, avanti=.43):
    v = crea(pel=(0, 0, alt + .115), segue=1, vivo=1, fiato=1, fup=(0, 0, 1))
    for s, g in (('l', 1), ('r', -1)):
        v[D['foot' + s]] = (avanti * b.k + (.05 if g > 0 else -.03), g * (b.lato + .045), b.caviglia)
        v[D['pole' + s]] = (1, g * .30, .5)
        v[D['toe' + s]] = (1, g * .26, 0)
    return v


def gambe_terra(b):
    """seduto a terra a gambe incrociate"""
    v = crea(pel=(0, 0, .135), segue=1, vivo=1, fiato=1, fup=(0, 0, 1))
    for s, g in (('l', 1), ('r', -1)):
        v[D['foot' + s]] = ((.36 if g > 0 else .27) * b.k, -g * .15 * b.k, .075 if g > 0 else .070)
        v[D['pole' + s]] = (.55, g * 1.0, .45)
        v[D['toe' + s]] = (.25, -g * 1.0, -.1)
        v[D['fup' + s]] = (.1, g * .5, .8)
    return v


def gambe_steso(b, pancia=False, alt=.0):
    """sdraiato: testa indietro (supino) o in avanti (prono)"""
    if pancia:
        v = crea(pel=(0, 0, .125 + alt), giro=(88, 0, 0), segue=0, vivo=.2, fiato=1)
        for s, g in (('l', 1), ('r', -1)):
            v[D['foot' + s]] = (-b.gamba * .97, g * .13, .10 + alt)
            v[D['pole' + s]] = (0, g * .4, -1)
            v[D['toe' + s]] = (-1, g * .4, -.25)
            v[D['fup' + s]] = (.2, 0, -1)
        return v
    v = crea(pel=(0, 0, .115 + alt), giro=(-87, 0, 0), segue=0, vivo=.15, fiato=1)
    for s, g in (('l', 1), ('r', -1)):
        v[D['foot' + s]] = (b.gamba * (.985 if g > 0 else .93), g * .12, .075 + alt)
        v[D['pole' + s]] = (0, g * .35, 1)
        v[D['toe' + s]] = (.35, g * .5, 1)
        v[D['fup' + s]] = (-1, 0, .3)
    return v


# --- gesti di chi parla -----------------------------------------------------------------------------------------------
GESTI_D = ['aperta', 'aperta', 'conta', 'cuore', 'aperta2', 'vita', 'aperta', 'cielo']
GESTI_S = ['giu', 'vita', 'vita', 'aperta2', 'ventre']


def gesti(v, t, seme, forza=1.0, riposo=('vita', 'vita'), destra=GESTI_D, sinistra=GESTI_S, lento=1.0):
    """le mani accompagnano la voce: un gesto ogni due o tre secondi, con piccoli colpi sulle parole"""
    r = np.random.default_rng(seme * 7 + 3)
    x, a, b = -.2, riposo, riposo
    t0 = x
    while x < t:
        a, t0 = b, x
        x += r.uniform(1.7, 3.1) * lento
        b = (sinistra[r.integers(len(sinistra))] if r.random() < .55 else a[0], destra[r.integers(len(destra))])
    w = ease((t - t0) / .55, 'back')
    v = fra(mani(v, *a), mani(v, *b), w)
    k = .030 * forza * max(0, noise(t, seme + 60, .25) + .45)
    beat = np.sin(t * 2 * np.pi * 1.35 + seme) * k
    v[D['handr']] += (0.0, beat * .6, beat + .02 * noise(t, seme + 61, .5))
    v[D['handl']] += (0.0, beat * .3, beat * .5 + .02 * noise(t, seme + 62, .5))
    v[D['head']] += (2.5 * noise(t, seme + 63, .35) * forza, 2.4 * noise(t, seme + 64, .55) * forza, 2.0 * noise(t, seme + 65, .3) * forza)
    v[D['lean']] += (1.6 * noise(t, seme + 66, .28) * forza, 0, 2.6 * noise(t, seme + 67, .24) * forza)
    return v


def peso(v, t, seme, k=1.0):
    """il peso passa piano da una gamba all'altra: nessuno sta fermo come una statua"""
    w = np.tanh(2.2 * noise(t * .5, seme + 40, .22))
    v[D['pel']] += (0, .022 * w * k, -.006 * abs(w) * k)
    v[D['lean']] += (0, -1.6 * w * k, 0)
    v[D['head']] += (0, 0, 1.2 * w * k)
    return v


def singhiozzo(v, t, seme, k=1.0):
    r = np.maximum(0, np.sin(t * 2 * np.pi * .42 + seme))
    s = np.sin(t * 2 * np.pi * 3.1 + seme * 2) * r
    v[D['lean']] += (1.6 * s * k, 0, 0)
    v[D['shrug']] += 3.0 * s * k + 1.5 * r * k
    v[D['head']] += (0, -2.2 * r * k, 0)
    return v


def tremito(v, t, seme, k=1.0):
    q = np.array([np.sin(t * 41 + seme), np.sin(t * 37 + 1), np.sin(t * 46 + 2)])
    v[D['handl']] += q * .010 * k
    v[D['handr']] += q[::-1] * .010 * k
    v[D['lean']] += (.5 * q[0] * k, 0, .4 * q[1] * k)
    return v


OND = lambda t, f, p=0.0: np.sin(2 * np.pi * (f * t + p))


# --- le pose ------------------------------------------------------------------------------------------------------------
def posa(nome, b, t, seme=0, **o):
    """t = secondi dall'inizio della posa"""
    r = np.random.default_rng(seme + 5)
    lento = r.uniform(.88, 1.12)
    seggio = o.get('seggio', .42)
    dritto = lambda **k: peso(gambe_dritte(b, **k), t, seme)
    if nome in ('stand', 'idle'):
        tipo = o.get('mani_', r.integers(4))
        v = dritto(avanti=r.uniform(-.05, .05))
        return mani(v, *[('giu', 'giu'), ('ventre', 'ventre'), ('vita', 'giu2'), ('giu2', 'giu')][tipo]) if tipo != 1 else mani(v, dict(mano('ventre'), hand=(-.18, .44, -.62)), dict(mano('ventre'), hand=(-.17, .52, -.55)))
    if nome in ('hold', 'holdwalk'):
        return mani(dritto(), 'giu', o.get('presa', 'porta'))
    if nome == 'guard':
        return mani(dritto(larga=.05), 'giu', 'bastone')
    if nome == 'talk':
        return gesti(dritto(avanti=.06), t, seme)
    if nome == 'call':
        v = metti(dritto(avanti=.10), lean=(5, 0, 0), head=(0, 6, 0))
        v = mani(v, 'bocca' if o.get('bocca', 1) else 'giu', 'saluta')
        if o.get('bocca', 1):
            v[D['handl']] += (.125, -.02, -.02)
            v[D['wboccal']] = 1                              # accanto alla bocca, non davanti: segue la testa
        v[D['handr']] += (.10 * OND(t, 1.25), 0, .02 * OND(t, 2.5))
        return v
    if nome == 'shout':
        v = metti(dritto(avanti=.14, giu=.05), lean=(9, 0, 0), head=(0, 4, 0))
        v = mani(v, 'pugno', 'pugno')
        k = max(0, OND(t, .9 * lento, seme * .37))
        v[D['handr']] += (.02, .10 * k, .22 * k)
        v[D['handl']] += (.0, .06 * (1 - k), .12 * (1 - k) - .12)
        v[D['lean']] += (3 * k, 0, 6 * OND(t, .45, seme * .2))
        return v
    if nome == 'point':
        v = mani(metti(dritto(avanti=-.08), lean=(3, 0, 5)), 'giu2', 'indica')
        v[D['handr']] += (0, .01 * OND(t, .6), .015 * noise(t, seme, .4))
        return v
    if nome == 'stretch':
        v = mani(metti(dritto(avanti=-.10), lean=(2, 0, 0), head=(0, 6, 0)), 'giu2', 'tende')
        v[D['handr']] = (.06, .92, .30 + .012 * OND(t, .3))
        return v
    if nome == 'reach':
        v = mani(metti(dritto(avanti=-.12, giu=.07), lean=(16, 0, 6)), 'aperta2', 'tende')
        v[D['handr']] += (0, 0, -.22)
        return v
    if nome == 'touch':
        v = mani(metti(dritto(avanti=-.08, giu=.05), lean=(11, 0, 3)), 'vita', 'tocca')
        return v
    if nome == 'give':
        return mani(metti(dritto(avanti=.05), lean=(6, 0, 0)), 'porge', 'porge')
    if nome == 'bless':
        v = mani(dritto(), 'vita', 'benedice')
        v[D['handr']] += (.02 * OND(t, .22), 0, .02 * OND(t, .31))
        return v
    if nome == 'raise':
        v = mani(metti(dritto(), head=(0, 16, 0), lean=(-5, 0, 0)), 'alto', 'alto')
        a = .03 * OND(t, .28)
        v[D['handl']] += (a, 0, .02 * OND(t, .4))
        v[D['handr']] += (a, 0, .02 * OND(t, .4, .3))
        return v
    if nome == 'praise':
        v = mani(metti(dritto(), head=(0, 10, 0), lean=(-3, 0, 0)), 'alto2', 'alto2')
        h = abs(OND(t, .95 * lento, seme * .21))
        v[D['pel']] += (0, 0, .030 * h - .035)
        v[D['handl']] += (.06 * OND(t, .95 * lento), 0, .08 * h)
        v[D['handr']] += (.06 * OND(t, .95 * lento, .5), 0, .08 * h)
        return v
    if nome == 'dance':
        v = mani(metti(dritto(larga=.03), head=(0, 4, 0)), 'alto2', 'aperta2')
        f = 1.0 * lento
        p = seme * .27
        k = OND(t, f, p)
        q = OND(t, f / 2, p)
        v[D['pel']] += (.03 * q, .055 * k, -.05 + .035 * abs(OND(t, f, p + .25)))
        v[D['footl']] += (0, 0, .11 * max(0, k))
        v[D['footr']] += (0, 0, .11 * max(0, -k))
        v[D['lean']] += (0, -6 * k, 14 * q)
        v[D['handl']] += (.12 * k, .10 * q, .10 * q)
        v[D['handr']] += (.12 * k, -.10 * q, .55 * max(0, -q))
        return v
    if nome == 'pray':
        return mani(metti(dritto(), head=(0, -17, 0), lean=(4, 0, 0), segue=.15), 'preghiera', 'preghiera')
    if nome == 'chino':                                       # in piedi, a capo chino, senza osare alzare gli occhi
        return singhiozzo(mani(metti(dritto(giu=.02), head=(0, -22, 0), lean=(10, 0, 0), segue=.15), 'ventre', 'ventre'), t, seme, .10)
    if nome == 'batte':                                       # si batte il petto, a capo chino
        v = mani(metti(dritto(giu=.02), head=(0, -20, 0), lean=(8, 0, 0), segue=.2), 'giu', 'cuore')
        k = max(0.0, float(np.sin(2 * np.pi * .75 * t))) ** 3
        v[D['handr']] += (0, .10 * k, .015 * k)
        return v
    if nome == 'weep':
        v = metti(dritto(giu=.045), head=(0, -24, 4), lean=(11, 0, 0), segue=.2)
        v = mani(v, 'viso', 'viso') if seme % 3 else mani(v, 'cuore', 'viso')
        v[D['sulviso']] = 1
        return singhiozzo(v, t, seme)
    if nome == 'fear':
        v = mani(metti(dritto(avanti=-.12, giu=.09), lean=(-7, 0, 8), head=(0, -3, 0)), 'paura', 'paura')
        return tremito(v, t, seme)
    if nome in ('carry', 'carrywalk'):
        return mani(metti(dritto(), head=(0, -6, 0)), 'stanga', 'stanga')
    if nome == 'redini':
        v = mani(metti(dritto(avanti=.10, giu=.05), lean=(9, 0, 0)), dict(mano('regge'), hand=(-.26, .44, -.34)), dict(mano('regge'), hand=(-.16, .52, -.48)))
        return v
    if nome == 'hug':
        v = mani(metti(dritto(giu=.04), lean=(7, 0, 0), head=(0, -6, 14)), 'abbraccia', 'abbraccia')
        v[D['handr']] += (0, .02, -.22)
        v[D['handl']] += (0, .02, .06)
        v[D['lean']] += (0, 2.0 * OND(t, .22), 0)
        return v
    if nome == 'sling':
        v = mani(metti(dritto(avanti=.16, giu=.06), lean=(-2, 0, -10)), 'tende', 'saluta')
        a = 2 * np.pi * 1.5 * t
        v[D['handr']] = (.20 + .16 * np.cos(a), .10 + .16 * np.sin(a), .72)
        return v
    if nome == 'throw':
        w = ease(t / .35, 'out')
        return fra(posa('sling', b, 0, seme), mani(metti(dritto(avanti=.2, giu=.08), lean=(16, 0, 14)), 'giu2', 'tende'), w)
    if nome == 'fight':
        v = mani(metti(dritto(avanti=.17, giu=.09), lean=(8, 0, 0)), 'paura', 'pugno')
        c = (t * .85 * lento + seme * .37) % 1
        k = ease(c / .45) * (1 - ease((c - .45) / .16, 'in'))
        v[D['handr']] = (.22 - .16 * (1 - k), .30 + .52 * (1 - k), .62 * k - .22 * (1 - k))
        v[D['lean']] += (7 * (1 - k), 0, 16 * k - 10)
        v[D['pel']] += (.05 * (1 - k), 0, 0)
        return v
    if nome in ('work', 'glean', 'kneelwork'):
        if nome == 'kneelwork':
            v = metti(gambe_ginocchio(b, sedute=.45), lean=(26, 0, 0), head=(0, -8, 0), segue=.3)
        else:
            v = metti(dritto(larga=.06, giu=.12 if nome == 'work' else .20), lean=(34, 0, 0) if nome == 'work' else (46, 0, 0), giro=(12 if nome == 'work' else 30, 0, 0), head=(0, 6, 0), segue=.3)
            v[D['pel']] += (-.10 if nome == 'work' else -.16, 0, 0)
        v = mani(v, 'lavora', 'lavora')
        k, q = OND(t, .55 * lento, seme * .3), OND(t, .55 * lento, seme * .3 + .25)
        v[D['handr']] += (.10 * q, .10 * k, .10 * max(0, k))
        v[D['handl']] += (-.06 * q, -.08 * k, .05 * max(0, -k))
        v[D['lean']] += (3 * k, 0, 4 * q)
        return v
    if nome == 'build':
        v = mani(metti(dritto(avanti=.10, giu=.05), lean=(12, 0, 0)), 'regge', 'pugno')
        c = (t * 1.0 * lento + seme * .3) % 1
        k = ease(c / .5) * (1 - ease((c - .5) / .16, 'in'))
        v[D['handr']] = (.06, .62 - .12 * k, -.22 + .52 * k)
        v[D['handl']] = (-.10, .72, -.30)
        v[D['lean']] += (3 * (1 - k), 0, 5 * k)
        return v
    if nome == 'thresh':
        v = mani(metti(dritto(avanti=.12, giu=.07), lean=(14, 0, 0)), 'pugno', 'pugno')
        c = (t * .62 * lento) % 1
        k = ease(c / .55) * (1 - ease((c - .55) / .2, 'in'))
        v[D['handr']] = (-.10, .42 + .30 * (1 - k), .70 * k - .32 * (1 - k))
        v[D['handl']] = (-.24, .52 + .26 * (1 - k), .52 * k - .42 * (1 - k))
        v[D['lean']] += (14 * (1 - k) - 8 * k, 0, 0)
        return v
    if nome == 'pour':
        v = mani(metti(dritto(avanti=.06), lean=(9, 0, 0), head=(0, -8, 0), segue=.5), 'regge', 'regge')
        v[D['handr']], v[D['handl']] = (.0, .74, -.02), (-.22, .66, -.14)
        return v
    if nome == 'blow':
        v = mani(metti(dritto(larga=.02), lean=(-7, 0, 0), head=(0, 9, 0), segue=.3), 'regge', 'regge')
        v[D['handr']], v[D['handl']] = (-.20, .52, .22), (-.28, .74, .30)
        v[D['curll']] = v[D['curlr']] = .85
        v[D['fiato']], v[D['sulviso']] = 2.2, 1
        return v
    if nome in ('swim', 'sink'):
        v = gambe_dritte(b)
        a, f = 2 * np.pi * .7 * t + seme, .7
        for s, g in (('l', 0), ('r', .5)):
            q = OND(t, f, g)
            v[D['foot' + s]] = (-.12 + .26 * q, (1 if s == 'l' else -1) * .14, b.pel - b.gamba * .90 + .06 * OND(t, f, g + .25))
        if nome == 'swim':
            v = mani(metti(v, lean=(14, 0, 0), head=(0, 12, 0)), 'aperta2', 'aperta2')
            for s, g in (('l', 0), ('r', .5)):
                q, c = OND(t, .55, g), OND(t, .55, g + .25)
                v[D['hand' + s]] = (.32 + .12 * q, .55 + .28 * c, -.02 + .16 * max(0, q))
                v[D['palm' + s]] = (0, -.3, -1)
        else:
            v = mani(metti(v, lean=(-4, 5, 0), head=(0, 18, 0)), 'aperta2', 'alto')
            v[D['handr']] = (.08 + .03 * OND(t, 1.1), .50, .74 + .04 * OND(t, 1.7))
            v[D['handl']] = (.50, .42 + .1 * OND(t, 1.3), .18 + .14 * OND(t, 1.5))
        v[D['pel']] += (0, 0, .02 * OND(t, .5))
        return v
    # --- in ginocchio
    if nome == 'kneel':
        return mani(metti(gambe_ginocchio(b, sedute=.10), head=(0, -14, 0), lean=(5, 0, 0), segue=.35), 'preghiera', 'preghiera')
    if nome == 'beg':
        v = mani(metti(gambe_ginocchio(b), head=(0, 10, 0), lean=(9, 0, 0)), 'offre', 'offre')
        v[D['handr']] += (0, .02 * OND(t, .5), .03 * OND(t, .7))
        v[D['handl']] += (0, .02 * OND(t, .55), .03 * OND(t, .6, .3))
        return v
    if nome == 'kneelraise':
        v = mani(metti(gambe_ginocchio(b), head=(0, 17, 0), lean=(-4, 0, 0)), 'alto', 'alto')
        v[D['handl']] += (.02 * OND(t, .3), 0, .02 * OND(t, .4))
        v[D['handr']] += (.02 * OND(t, .3), 0, .02 * OND(t, .4, .3))
        return v
    if nome == 'kneelweep':
        return singhiozzo(mani(metti(gambe_ginocchio(b, sedute=.95), head=(0, -20, 0), lean=(24, 0, 0), segue=.1, sulviso=1), 'viso', 'viso'), t, seme)
    if nome in ('bow', 'prostrate'):
        k = 1.0 if nome == 'prostrate' else .82
        v = metti(gambe_ginocchio(b, sedute=.98), lean=(46 * k, 0, 0), giro=(44 * k, 0, 0), head=(0, -16, 0), segue=0, vivo=.4)
        v = mani(v, 'tende', 'tende')
        for s, g in (('l', 1), ('r', -1)):
            v[D['abs' + s]], v[D['wabs' + s]] = (.62 * b.k, g * .17, .035), 1
            v[D['dir' + s]], v[D['palm' + s]] = (0, .8, .8), (0, 1, -.8)
            v[D['hpole' + s]] = (-.1, 1.0, .4)
        return v
    # --- seduti
    basso = o.get('terra')
    gs = (lambda: gambe_terra(b)) if basso else (lambda: gambe_sedia(b, seggio))
    if nome in ('sit', 'throne'):
        v = gs()
        if nome == 'throne':
            return mani(metti(v, lean=(-4, 0, 0)), 'braccioli', 'braccioli')
        return mani(metti(v, lean=(6, 0, 0)), *(('coscia', 'coscia') if not basso else ('ventre', 'coscia')))
    if nome in ('sittalk', 'thronetalk', 'tabletalk'):
        v = metti(gs(), lean=(5, 0, 0))
        rip = {'sittalk': ('coscia', 'coscia'), 'thronetalk': ('braccioli', 'braccioli'), 'tabletalk': ('vita', 'vita')}[nome]
        return gesti(v, t, seme, .9, rip, sinistra=[rip[0], rip[0], 'vita', 'aperta2'])
    if nome == 'thronepoint':
        return mani(metti(gs(), lean=(3, 0, 6)), 'braccioli', 'indica')
    if nome in ('siteat', 'tableeat'):
        v = metti(gs(), lean=(9, 0, 0))
        c = (t / (3.4 * lento) + seme * .37) % 1
        k = ease(c / .22) * (1 - ease((c - .45) / .22))
        v = fra(mani(v, 'regge', 'regge'), mani(v, 'regge', 'cibo'), k)
        v[D['head']] += (0, -7 * (1 - k), 0)
        v[D['segue']], v[D['sulviso']] = .7, 1
        return v
    if nome == 'sad':
        v = metti(gs(), lean=(27, 0, 0), head=(0, -20, 5), segue=.15)
        return singhiozzo(mani(v, 'grembo', 'grembo'), t, seme, .18)
    if nome == 'sitweep':
        return singhiozzo(mani(metti(gs(), lean=(29, 0, 0), head=(0, -18, 0), segue=.1, sulviso=1), 'viso', 'viso'), t, seme)
    if nome == 'sitraise':
        v = mani(metti(gs(), lean=(-3, 0, 0), head=(0, 17, 0)), 'alto', 'alto')
        v[D['handl']] += (.02 * OND(t, .3), 0, .02 * OND(t, .4))
        return v
    if nome == 'sitpray':
        return mani(metti(gs(), lean=(9, 0, 0), head=(0, -17, 0), segue=.1), 'preghiera', 'preghiera')
    if nome == 'sitbeg':
        v = mani(metti(gs(), lean=(7, 0, 0), head=(0, 8, 0)), 'coscia', 'offre')
        v[D['handr']] += (0, .03 * OND(t, .4), .03 * OND(t, .6))
        return v
    if nome == 'croce':                                      # sulla croce, vista da lontano: braccia distese sul legno, capo chino
        v = metti(gambe_dritte(b, larga=-.045), head=(9, -26, 0))
        return mani(v, dict(mano('giu'), hand=(.985, .0, .07), dir=(1, 0, 0), palm=(0, 1, 0), curl=[.25] * 5), dict(mano('giu'), hand=(.985, .0, .07), dir=(1, 0, 0), palm=(0, 1, 0), curl=[.25] * 5))
    if nome == 'cavalca':                                    # in sella: ginocchia larghe attorno al dorso, redini in mano
        v = gambe_sedia(b, .52)
        for s, g in (('l', 1), ('r', -1)):
            v[D['foot' + s]] = (.12, g * .335, b.caviglia)
            v[D['pole' + s]] = (1, g * .85, .35)
            v[D['toe' + s]] = (1, g * .22, .1)
        return mani(metti(v, lean=(8, 0, 0), head=(0, 4, 0)), dict(mano('regge'), hand=(-.24, .46, -.30)), dict(mano('regge'), hand=(-.16, .50, -.34)))
    if nome == 'cala':                                       # sull'orlo del tetto: lascia scorrere la corda, una mano dopo l'altra
        v = mani(metti(gambe_ginocchio(b, sedute=.20), lean=(15, 0, 0), head=(0, -24, 0), segue=.25), 'pugno', 'pugno')
        for s, g in (('l', 0), ('r', .5)):
            k, su = OND(t, .40 * lento, g + seme * .07), max(0, OND(t, .40 * lento, g + .25 + seme * .07))
            v[D['hand' + s]] = (-.30 + .16 * su, .62 - .06 * su, -.36 + .15 * k)
            v[D['dir' + s]], v[D['palm' + s]] = (-.35, 1, .10), (-1, -.35, 0)
        v[D['lean']] += (2.5 * OND(t, .40 * lento, seme * .07), 0, 0)
        return v
    if nome == 'row':
        v = metti(gs(), lean=(10, 0, 0))
        k, q = OND(t, .5, seme * .02), OND(t, .5, seme * .02 + .25)
        v = mani(v, 'pugno', 'pugno')
        for s in 'lr':
            v[D['hand' + s]] = (-.02, .62 + .26 * k, -.28 + .07 * q)
            v[D['dir' + s]], v[D['palm' + s]] = (0, 1, 0), (0, 0, -1)
        v[D['lean']] += (17 * k, 0, 0)
        return v
    # --- a terra
    if nome in ('sleep', 'lie'):
        v = gambe_steso(b, alt=o.get('letto', 0.0))
        v = metti(v, head=(12 if seme % 2 else -12, -13, 0), lean=(-3, 0, 0), sulviso=1)
        return mani(v, dict(mano('giu'), hand=(.24, .02, -.93)), dict(mano('cuore'), hand=(-.10, .30, -.56), hpole=(-.2, 1.0, -.3)) if nome == 'sleep' else dict(mano('giu'), hand=(.24, .02, -.93)))
    if nome in ('fallen', 'full'):
        v = metti(gambe_steso(b, True), head=(35, 0, 0), lean=(-3, 0, 0), sulviso=1)
        v = mani(v, 'alto', 'alto')
        v[D['handl']], v[D['handr']] = (.48, .02, .62), (.62, .02, .25)
        v[D['palml']] = v[D['palmr']] = (0, 1, 0)
        return v
    raise KeyError(nome)


FERME = {'sleep', 'lie', 'fallen'}
SEDUTE = {'sit', 'sittalk', 'sad', 'sitweep', 'sitraise', 'sitpray', 'sitbeg', 'siteat', 'row'}
TRONO = {'throne', 'thronetalk', 'thronepoint', 'tableeat', 'tabletalk'}
GINOCCHIO = {'kneel', 'beg', 'cala', 'kneelraise', 'kneelweep', 'kneelwork', 'bow', 'prostrate'}
CAMMINO = {'walk', 'run', 'limp', 'march', 'carrywalk', 'holdwalk'}


# --- camminare -----------------------------------------------------------------------------------------------------------
def passo(b, s, modo='walk', braccia=None, t=0.0, seme=0):
    """la posa a metà strada: s = metri già percorsi. I piedi appoggiati restano fermi a terra."""
    corsa = modo == 'run'
    zoppo = modo == 'limp'
    L = b.k * {'run': 1.02, 'limp': .40}.get(modo, .62)
    d = .38 if corsa else .60
    f = s / (2 * L) + seme * .13
    v = gambe_dritte(b, giu=.05 if not corsa else .085, verso=.10)
    c, q = np.cos(2 * np.pi * f), np.sin(2 * np.pi * f)
    for lato, g, o in (('l', 1, 0.0), ('r', -1, .5)):
        p = (f + o) % 1
        X = L * d
        if p < d:                                              # appoggio
            x = X * (1 - 2 * p / d)
            pitch = -17 * (1 - ease(p / (.16 * d))) + 42 * ease((p - .62 * d) / (.38 * d), 'in')
            z = .085 * ease((p - .62 * d) / (.38 * d), 'in')
        else:                                                  # il piede vola in avanti
            u = (p - d) / (1 - d)
            x = -X + 2 * X * (u + .10 * np.sin(2 * np.pi * u) * -1)
            pitch = 42 * (1 - ease(u / .55)) - 17 * ease((u - .45) / .55)
            z = .085 * (1 - ease(u / .7)) + (.055 if not corsa else .20) * np.sin(np.pi * u)
        if zoppo and lato == 'r':
            x, z, pitch = x * .55, z * .35, pitch * .4
        a = np.radians(pitch)
        v[D['foot' + lato]] = (x + .03, g * (b.lato * .72), b.caviglia + z)
        v[D['toe' + lato]] = (np.cos(a), g * .10, -np.sin(a))
        v[D['fup' + lato]] = (np.sin(a), 0, np.cos(a))
        v[D['pole' + lato]] = (1, g * .08, 0)
    v[D['pel']] += (0, .016 * q, -.018 * np.cos(4 * np.pi * f) * (1 if not corsa else -1.9))
    v[D['giro']] = (3 if not corsa else 8, 0, -5 * c)
    v[D['lean']] = (2 if not corsa else 7, -1.5 * q, 9 * c)
    v[D['head']] = (-2 * c, 1.0 * np.cos(4 * np.pi * f), 0)
    if zoppo:
        v[D['lean']] += (8, 5 * q, 0)
        v[D['pel']] += (0, 0, -.03 * max(0, q))
    if corsa:
        v = mani(v, 'pugno', 'pugno')
        for lato, g in (('l', -1), ('r', 1)):
            k = g * c
            v[D['hand' + lato]] = (.06, .30 + .34 * k, -.34 + .20 * k)
            v[D['dir' + lato]], v[D['palm' + lato]] = (-.15, .8, .5 + .4 * k), (-1, 0, 0)
            v[D['curl' + lato]] = .7
    else:
        v = mani(v, 'giu', 'giu')
        for lato, g in (('l', -1), ('r', 1)):
            v[D['hand' + lato]] = (.16, .12 + .23 * g * c, -.93 + .05 * abs(c))
    if braccia:                                               # le mani sono occupate: tengono ciò che portano
        w = mani(v, *braccia)
        k = .015 * np.cos(4 * np.pi * f)
        for lato, n in zip('lr', braccia):
            if n:
                v[D['hand' + lato]] = w[D['hand' + lato]] + (0, 0, k)
                for x in ('hpole', 'dir', 'palm', 'curl'):
                    v[D[x + lato]] = w[D[x + lato]]
    v[D['segue']], v[D['vivo']], v[D['fiato']] = .8, .5, 1.4 if corsa else 1
    return v


# --- dal vettore alla posa completa -----------------------------------------------------------------------------------------
def componi(h, H, v, at, piano, yaw, t, seme=0, look=None, look2=None, mani_mondo=None):
    """
    at = (x, y) dove si trova, piano = altezza del suolo, yaw = gradi (0 = verso x), look = punto guardato dagli occhi,
    look2 = punto seguito dalla testa (in ritardo), mani_mondo = {lato: (punto, peso)} per toccare qualcosa o qualcuno
    """
    p = Pose(h)
    vivo, fiato = v[D['vivo']][0], v[D['fiato']][0]
    a = np.radians(yaw)
    F, Lf = np.array([np.cos(a), np.sin(a), 0]), np.array([-np.sin(a), np.cos(a), 0])
    B = np.stack([F, Lf, UP], 1)
    O = np.array([at[0], at[1], piano])
    pit, rol, yw = v[D['giro']]
    T = rot((0, 0, 1), yaw + 90 + yw) @ rot((1, 0, 0), pit) @ rot((0, 0, 1), rol)
    br = np.sin(2 * np.pi * t / 3.6 * (1 if fiato < 1.3 else 1.5) + seme * 1.7)
    pel = O + B @ v[D['pel']] + UP * .003 * br * fiato
    p.turn, p.root = T, pel - h.head_['pelvis']
    fl, sl, tw = v[D['lean']]
    fl += .7 * vivo * noise(t, seme + 1, .22)
    sl += .8 * vivo * noise(t, seme + 2, .19)
    tw += .7 * vivo * noise(t, seme + 3, .17) - yw
    for b, w in (('spine_01', .34), ('spine_02', .36), ('spine_03', .30)):
        e = -.45 * br * fiato if b != 'spine_01' else 0
        p.set(b, rot((1, 0, 0), fl * w + e) @ rot((0, 1, 0), sl * w) @ rot((0, 0, 1), tw * w))
    for s, g in (('l', 1), ('r', -1)):
        hz = v[D['hand' + s]][2]                                # la spalla sale quando il braccio è alto
        p.set(f'clavicle_{s}', rot((0, 1, 0), -g * (v[D['shrug']][0] + .6 * br * fiato + 16 * np.clip(hz - .1, 0, .8))))
        p.leg[s] = dict(to=O + B @ v[D['foot' + s]], pole=B @ v[D['pole' + s]], toe=norm(B @ v[D['toe' + s]]), up=norm(B @ v[D['fup' + s]]))
    p.solve()
    arm = np.linalg.norm(h.head_['lowerarm_l'] - h.head_['upperarm_l']) + np.linalg.norm(h.head_['hand_l'] - h.head_['lowerarm_l'])
    Rc = p.R['spine_03']
    cf, cl, cu = Rc @ np.array([0, -1.0, 0]), Rc @ np.array([1.0, 0, 0]), Rc @ UP
    for s, g in (('l', 1), ('r', -1)):
        w = lambda q: cl * g * q[0] + cf * q[1] + cu * q[2]
        to = p.P[f'upperarm_{s}'] + w(v[D['hand' + s]]) * arm
        d, n, pole = w(v[D['dir' + s]]), w(v[D['palm' + s]]), v[D['hpole' + s]]
        k = v[D['wabs' + s]][0]
        if k > 0:
            to = to * (1 - k) + (O + B @ v[D['abs' + s]]) * k
        if mani_mondo and s in mani_mondo:
            q, k = mani_mondo[s][:2]
            to = to * (1 - k) + np.asarray(q, float) * k
            if len(mani_mondo[s]) > 2 and mani_mondo[s][2] is not None:
                dm, nm = mani_mondo[s][2]
                d, n = norm(norm(d) * (1 - k) + norm(np.asarray(dm, float)) * k + 1e-6), norm(norm(n) * (1 - k) + norm(np.asarray(nm, float)) * k + 1e-6)
        d = norm(d + 1e-6)
        n = norm(n - d * np.dot(n, d) + 1e-6)
        pw = cf * pole[0] + cl * g * pole[1] + (cu * .5 + UP * .5) * pole[2]
        p.arm[s] = dict(to=to + UP * .004 * noise(t, seme + 9 + g, .3) * vivo, pole=pw, dir=d, palm=n)
        c = v[D['curl' + s]]
        p.fingers[s] = list(np.clip(c, 0, 1))
    eye = p.P['head'] + p.R['head'] @ (np.array([0, H.ye, H.ze]) - h.head_['head'])
    hy, hp, hr = v[D['head']]
    seg = v[D['segue']][0]
    res = np.zeros(2)

    def verso(q):
        d = Rc.T @ (np.asarray(q, float) - eye)
        return np.degrees(np.arctan2(d[0], -d[1])), np.degrees(np.arctan2(d[2], np.hypot(d[0], d[1])))
    if look is not None and seg > .02:
        wy, wp = verso(look2 if look2 is not None else look)
        hy += np.clip(wy * .80, -62, 62) * seg
        hp += np.clip(wp * .80, -27, 34) * seg - v[D['head']][1] * .55 * seg
        gy, gp = verso(look)
        res = np.array([(gy - hy + 180) % 360 - 180, gp - hp]) * min(1, seg * 1.5)
        su = .85 * max(0.0, res[1] - 9.0)                        # per guardare in alto si alza la testa: gli occhi non spariscono sotto le palpebre
        hp, res[1] = hp + su, res[1] - su
    hy += .8 * vivo * noise(t, seme + 5, .33)
    hp += .7 * vivo * noise(t, seme + 6, .29)
    hr += .6 * vivo * noise(t, seme + 7, .21)
    for b, w in (('neck_01', .40), ('head', .60)):
        p.set(b, rot((0, 0, 1), hy * w) @ rot((1, 0, 0), -hp * w) @ rot((0, 1, 0), hr * w))
    scosta(p, h, H, v)
    p.solve()
    x = float(np.clip(res[0], -22, 22))
    return p, np.array([x, np.clip(res[1], -22, 13 - 5 * abs(x) / 22)])


def scosta(p, h, H, v):
    """le mani restano fuori da una sfera intorno al volto, tranne nelle pose in cui lo toccano; chi chiama tiene la mano accanto alla bocca"""
    libere = 1 - v[D['sulviso']][0]
    Rn = p.R['spine_03'] @ p.L['neck_01']                    # dove sarà la testa: collo e capo appena girati
    Ph = p.P['neck_01'] + Rn @ (h.head_['head'] - h.head_['neck_01'])
    Rh = Rn @ p.L['head']
    su = lambda x, y, z: Ph + Rh @ (np.array([x, y, z]) - h.head_['head'])
    cen = su(0, H.ye + .070, H.ze - .035)
    S_ = {}
    for s, g in (('l', 1), ('r', -1)):
        a = p.arm[s]
        w = v[D['wbocca' + s]][0]
        if w > .02:
            a['to'] = a['to'] * (1 - w) + su(g * .122, H.ye - .040, H.ze - .165) * w
            a['dir'] = norm(a['dir'] * (1 - w) + w * (Rh @ np.array([g * .10, -.42, .90])))
            n = a['palm'] * (1 - w) + w * (Rh @ np.array([-g * 1.0, -.15, .0]))
            a['palm'] = norm(n - a['dir'] * np.dot(n, a['dir']) + 1e-6)
        elif libere > .05:
            m = np.zeros(3)
            for k, r in ((0.0, .150), (.085, .175), (.165, .170)):
                e = a['to'] + a['dir'] * k - cen
                d = np.linalg.norm(e)
                if d < r:
                    q = norm(e / (d + 1e-6) + Rh @ np.array([g * .55, -.45, -.25])) * (r - d) * 1.25      # verso l'esterno, avanti e in basso
                    m = q if np.linalg.norm(q) > np.linalg.norm(m) else m
            if m.any():
                S_[s] = m * libere
    if S_ and np.linalg.norm(p.arm['l']['to'] - p.arm['r']['to']) < .18:          # mani giunte: si spostano insieme
        m = max(S_.values(), key=np.linalg.norm)
        x = Rh @ np.array([1.0, 0, 0])
        S_ = dict.fromkeys('lr', m - x * np.dot(m, x))
    for s, m in S_.items():
        p.arm[s]['to'] = p.arm[s]['to'] + m


# --- volti -------------------------------------------------------------------------------------------------------------------
FACE.update({
    'pianto': {'browInnerUp': 1.0, **both('eyeBlink', .55), **both('eyeSquint', .5), **both('mouthFrown', .75), **both('mouthStretch', .35), **both('cheekSquint', .4), 'jawOpen': .08, **both('browDown', .15)},
    'triste': {'browInnerUp': .85, **both('mouthFrown', .55), **both('eyeBlink', .22), 'mouthShrugLower': .2},
    'gioia': {**both('mouthSmile', .95), **both('cheekSquint', .75), **both('eyeSquint', .40), 'jawOpen': .20, 'browInnerUp': .25, **both('browOuterUp', .3)},
    'raccolto': {**both('eyeBlink', .96), 'browInnerUp': .30, **both('mouthSmile', .10)},
    'severo': {**both('browDown', .8), **both('eyeSquint', .35), **both('mouthFrown', .30), **both('mouthPress', .3), **both('noseSneer', .15)},
    'fiero': {**both('browDown', .35), **both('mouthSmile', .15), 'mouthShrugLower': .15, **both('eyeSquint', .2)},
    'ira': {**both('browDown', 1.0), **both('eyeSquint', .3), **both('eyeWide', .3), **both('noseSneer', .6), **both('mouthUpperUp', .35), **both('mouthFrown', .3), 'jawOpen': .22},
    'sofferenza': {'browInnerUp': .8, **both('browDown', .5), **both('eyeSquint', .6), **both('mouthStretch', .4), **both('mouthFrown', .35)},
    'attento': {**both('browOuterUp', .15), 'browInnerUp': .22, **both('eyeWide', .10)},
})
UMORE = {
    'talk': 'calmo', 'sittalk': 'calmo', 'thronetalk': 'autorevole', 'tabletalk': 'sorriso', 'call': 'sorriso', 'shout': 'ira', 'point': 'serio', 'thronepoint': 'autorevole', 'stretch': 'autorevole', 'reach': 'tenerezza', 'touch': 'tenerezza',
    'give': 'tenerezza', 'bless': 'tenerezza', 'raise': 'supplica', 'praise': 'gioia', 'dance': 'gioia', 'pray': 'raccolto', 'weep': 'pianto', 'fear': 'paura', 'hug': 'commosso', 'sling': 'sforzo', 'throw': 'sforzo', 'fight': 'sforzo', 'guard': 'serio',
    'march': 'serio', 'work': 'serio', 'build': 'serio', 'thresh': 'sforzo', 'swim': 'sofferenza', 'sink': 'paura', 'kneel': 'raccolto', 'beg': 'smarrito', 'kneelraise': 'supplica', 'kneelweep': 'pianto', 'bow': 'raccolto', 'prostrate': 'raccolto',
    'sad': 'triste', 'batte': 'triste', 'chino': 'triste', 'sitweep': 'pianto', 'sitraise': 'supplica', 'sitpray': 'raccolto', 'sitbeg': 'smarrito', 'sleep': 'sonno', 'lie': 'stanco', 'fallen': 'sonno', 'run': 'sforzo', 'limp': 'sofferenza', 'siteat': 'calmo', 'tableeat': 'sorriso', 'carry': 'tenerezza',
    'throne': 'serio', 'walk': 'calmo', 'glean': 'calmo', 'row': 'sforzo', 'cala': 'serio',
}
FACE['supplica'] = {'browInnerUp': .75, **both('eyeWide', .12), **both('mouthSmile', .12), 'jawOpen': .06}
FACE['commosso'] = {**both('mouthSmile', .55), **both('cheekSquint', .5), 'browInnerUp': .75, **both('eyeBlink', .55), **both('eyeSquint', .3)}


def volto(umori, t, seme, bocca=None, sguardo=True):
    """umori = {nome: peso}; bocca = movimenti delle labbra quando parla"""
    f = {}
    for n, w in umori.items():
        for k, x in FACE[n].items():
            f[k] = f.get(k, 0) + x * w
    if bocca:
        k = bocca.get('_', 1.0)                         # quanto sta parlando: la bocca si libera dall'espressione
        for n in ('mouthFrownLeft', 'mouthFrownRight', 'mouthPressLeft', 'mouthPressRight', 'mouthStretchLeft', 'mouthStretchRight', 'jawOpen'):
            f[n] = f.get(n, 0) * (1 - .65 * k)
        for n, x in bocca.items():
            if n != '_':
                f[n] = f.get(n, 0) + x
    b = blinks(t, seme * 13 + 5, 3.4)
    for s in ('Left', 'Right'):
        f[f'eyeBlink{s}'] = max(f.get(f'eyeBlink{s}', 0), b)
    f['browInnerUp'] = f.get('browInnerUp', 0) + .06 * noise(t, seme + 21, .3)
    return {k: float(np.clip(x, 0, 1.1)) for k, x in f.items()}


__all__ = ['posa', 'passo', 'componi', 'volto', 'Misure', 'saccade', 'fra', 'metti', 'mani', 'D', 'UMORE', 'FERME', 'SEDUTE', 'TRONO', 'GINOCCHIO', 'CAMMINO']
