"""
Regia de «La tempesta sul lago». Coordinate della barca: x verso prua, y a sinistra, z in alto (metri).
Ogni funzione di recitazione riceve il tempo dell'inquadratura e restituisce lo stato dell'attore (vedi lp/act.py).
"""
import numpy as np

from lp.act import key, lying, noise
from lp.boat import BENCH, FLOOR, L, STERN, beam, sheer, tiller as bar
from lp.stage import Shot

V = lambda *a: np.array(a, float)
HELM = V(-3.38, -.18)                      # dove sta il timoniere

# --- luci ricorrenti (coordinate della barca) -----------------------------------------------------------------------
WARM, GOLD, SKYB, MOON, LAMP, COLD = (1, .80, .58), (1, .66, .34), (.55, .70, 1), (.60, .76, 1), (1, .56, .24), (.55, .72, .92)


def light(at, to, power, color, size=.9, **k):
    return dict(at=V(*at) if not callable(at) else at, to=V(*to), power=power, color=color, size=size, **k)


def cam(a, to, lens=45, b=None, tb=None, lens_b=None, **k):
    """macchina da a a b con partenza e arrivo morbidi"""
    b = a if b is None else b
    tb = to if tb is None else tb

    def f(t, s):
        w = [(0, 0.0), (max(s.dur, .1), 1.0)]
        u = key(t, *w)
        u = .35 * u + .65 * t / s.dur
        return dict(at=V(*a) * (1 - u) + V(*b) * u, to=V(*to) * (1 - u) + V(*tb) * u, lens=lens * (1 - u) + (lens_b or lens) * u, **k)
    return f


def flashes(*ts):
    """lampi: doppio colpo di luce"""
    def f(t):
        v = 0
        for x, p in ts:
            d = t - x
            if 0 <= d < .9:
                v = max(v, p * (np.exp(-d * 9) + .7 * np.exp(-abs(d - .22) * 16) * (d > .12) + .25 * np.exp(-d * 3.5)))
        return float(v)
    f.times = ts
    return f


def lampflame(p):
    return lambda t: p


# --- gesti -----------------------------------------------------------------------------------------------------------
KNEES = lambda x, y: dict(l=dict(to=V(x + .42, y + .22, .82), aim=((.05, .85, -.5), (0, -.35, -1)), curl=.35), r=dict(to=V(x + .38, y - .16, .82), aim=((-.1, .85, -.5), (0, -.35, -1)), curl=.32))
FAR = V(-14, 11, 1.2)


def grip(p, d, n, curl=.80):
    """mano chiusa attorno a un punto: d direzione delle dita, n direzione del palmo"""
    d, n = np.array(d, float) / np.linalg.norm(d), np.array(n, float) / np.linalg.norm(n)
    return dict(to=np.asarray(p, float) - d * .082 - n * .030, dir=d, palm=n, curl=curl)


def glance(t, eye, *ks):
    """lo sguardo passa da un punto all'altro girando attorno agli occhi (non attraversando la testa): chiavi (tempo, punto)"""
    eye, out, y0 = np.asarray(eye, float), [], None
    for x, p in ks:
        d = np.asarray(p, float) - eye
        y = np.degrees(np.arctan2(d[1], d[0]))
        if y0 is not None:
            y = y0 + (y - y0 + 180) % 360 - 180
        y0 = y
        out.append((x, V(y, np.degrees(np.arctan2(d[2], np.hypot(d[0], d[1]))), np.log(np.linalg.norm(d)))))
    y, p, d = key(t, *out)
    y, p, d = np.radians(y), np.radians(p), np.exp(d)
    return eye + d * V(np.cos(y) * np.cos(p), np.sin(y) * np.cos(p), np.sin(p))


def helm(t, s, look=V(8, 0, 1.6), mood=None, lean=(7, 0, 0), k=1.0, **o):
    """al timone: tutte e due le mani sulla barra, che si muove con lui"""
    a = 5 * k * noise(t, 5, .28)
    st = dict(kind='stand', at=HELM + V(0, .012 * a * .3), floor=STERN, face=o.pop('face', -30), look=look, mood=mood or {'calmo': .6}, stance=.17, crouch=.03, lean=lean, steer=a, **o)
    st['hands'] = dict(l=grip(bar(.08, a), (.25, -.93, -.25), (.05, .15, -1)) | dict(pole=(-.1, .75, -.7)), r=grip(bar(.36, a), (.35, -.90, -.25), (.05, .15, -1)) | dict(pole=(-.75, -.2, -.7)))
    return st


SLEEP = dict(kind='none', body=lying((-1, .06, .10), (.10, 1, .50)), at=V(-2.38, .04, STERN + .150), mood={'sonno': 1}, noblink=True, sway=.15, breath=4.6, breath_amp=1.7, head=(4, -4, -6),
             feet=dict(l=dict(to=V(-1.97, .36, STERN + .09), pole=(.2, 1, .0), toe=(.6, .5, -.2), up=(-.4, .2, 1)), r=dict(to=V(-1.90, .22, STERN + .15), pole=(.2, 1, .40), toe=(.7, .4, -.3), up=(-.4, .1, 1))),
             hands=dict(l=dict(to=V(-2.96, .38, STERN + .10), pole=(0, 1, -.3), dir=(-.9, -.25, 0), palm=(0, 0, -1), curl=.35),
                        r=dict(to=V(-2.54, .35, STERN + .12), pole=(.7, .3, .6), dir=(-.45, .85, -.2), palm=(0, 0, -1), curl=.3)), windy=.25)


def asleep(t, s):
    return dict(SLEEP)


# =====================================================================================================================
SHOTS = []


def shot(*a, **k):
    k.setdefault('seed', len(SHOTS) * 7 + 3)
    SHOTS.append(Shot(*a, **k))


# --- 1. FATTOSI SERA -----------------------------------------------------------------------------------------------
SUN1 = (-.86, .46, .20)


def g_sit(t, s, look=FAR, mood=None, **o):
    return dict(kind='sit', at=(-1.98, .10), seat=STERN, face=o.pop('face', 24), look=look, mood=mood or {'calmo': 1, 'stanco': .35}, lean=o.pop('lean', (7, 0, 0)), hands=KNEES(-1.98, .10), **o)


def fleet(places):
    from lp.props import Fleet
    return lambda st: Fleet(st, places)


shot('1a', 'tramonto', cam((17.5, -15, 5.6), (0, 0, 1.5), 52, (13.2, -12.2, 3.6), (-.2, 0, 1.6), space='segue', hand=.1), dur=10.0, vo=[('n1', 5.3)], sail=0.0, sun=SUN1, t0=4,
     cast={'gesu': dict(act=lambda t, s: g_sit(t, s), detail=.35, drape=False), 'pietro': dict(act=lambda t, s: dict(kind='stand', at=(-.45, -.25), face=150, look=FAR), detail=.35, drape=False),
           'giovanni': dict(act=lambda t, s: dict(kind='stand', at=(.15, .42), face=100, look=FAR, hands=dict(r=dict(rel=(.35, .35, .75 + .02 * np.sin(6 * t)), aim=((.2 + .3 * np.sin(6 * t), .1, 1), (0, 1, .1)), curl=.1))), detail=.35, drape=False),
           'andrea': dict(act=lambda t, s: dict(kind='sit', at=(1.55, -.3), seat=BENCH, face=170, look=V(0, 0, 1)), detail=.35, drape=False)},
     props=fleet([(-34, 26, 40), (-52, -8, 10), (24, 48, 80)]), note='il lago al tramonto, la barca vicino a riva')

shot('1b', 'tramonto', cam((-.62, 1.28, 1.50), (-1.98, .06, 1.33), 52, (-.80, 1.06, 1.46), (-1.98, .08, 1.36), 56, hand=.3, fstop=2.4), dur=6.0, vo=[('n2', .5)], sail=0.0, sun=SUN1, t0=20,
     cast={'gesu': dict(act=lambda t, s: g_sit(t, s, extra={'eyeBlinkLeft': key(t, (2.2, 0), (2.9, .95), (3.7, .95), (4.4, 0)), 'eyeBlinkRight': key(t, (2.2, 0), (2.9, .95), (3.7, .95), (4.4, 0))}, noblink=True,
                                            shrug=key(t, (1.6, 0), (2.8, 3.5), (4.2, -.5)), head=(0, key(t, (2, 0), (3, -5), (4.6, 0)), 0)), on=['poppa', 'pagliolo'])},
     lights=[light((-.1, .55, 2.15), (-1.98, .08, 1.35), 13, WARM, 1.0), light((-1.4, -1.9, 1.9), (-1.98, .1, 1.3), 9, SKYB, 1.2)], note='Gesù seduto a poppa, stanco e sereno')


def wave_bye(t, s):
    a = np.sin(t * 6.2) * key(t, (0, 1), (3.6, 1), (4.6, .1))
    up = key(t, (3.8, .82), (4.9, -.55))
    return dict(kind='stand', at=(-.95, .46), face=key(t, (3.3, 118), (4.8, 158)), look=glance(t, (-.95, .46, 1.9), (3.4, FAR), (4.9, V(-2.2, .1, 1.5))), mood={'sorriso': 1}, lean=(4, 0, 0),
                hands=dict(l=dict(rel=(.42, .30, up), aim=((.15 + .42 * a, .05, 1), (0, 1, .1)), curl=.08), r=dict(to=V(-.74, .94, sheer(-.17) + .07), aim=((.1, .9, -.4), (0, -.4, -1)), curl=.5)))


def coil(t, s):
    c = 2 * np.pi * t / 1.7
    return dict(kind='stand', at=(.10, -.32), face=165, look=V(-.38, -.18, 1.12) + V(0, .10 * np.sin(c), .06 * np.cos(c)), mood={'calmo': .6, 'serio': .3}, lean=(17, 0, 0), crouch=.05,
                hands=dict(l=dict(to=V(-.32, -.38, 1.14), curl=.7, pole=(.3, -.8, -.7)), r=dict(to=V(-.22, -.10 + .11 * np.sin(c), 1.24 + .10 * np.cos(c)), curl=.7, pole=(.4, .8, -.6))))


shot('1c', 'tramonto', cam((-2.75, -1.05, 1.95), (-.45, .16, 1.62), 34, (-2.62, -.85, 1.92), (-.55, .18, 1.62), 36, hand=.35, fstop=4), dur=5.6, sail=0.0, sun=SUN1, t0=33,
     cast={'giovanni': dict(act=wave_bye), 'andrea': dict(act=coil)}, props=lambda st: __import__('lp.props', fromlist=['x']).HandRope(st, 'andrea'),
     lights=[light((-2.4, -.2, 2.6), (-.6, .2, 1.6), 24, WARM, 1.2)], note='Giovanni saluta la gente che torna a casa, Andrea raccoglie la cima')

shot('1d', 'tramonto', cam((-.98, .62, 1.47), (-1.96, .08, 1.385), 62, (-1.05, .52, 1.46), (-1.96, .08, 1.39), 66, hand=.25, fstop=2.0), lines=[('g1', 1.5)], tail=1.5, lead=.2, sail=0.0, sun=SUN1, t0=45,
     cast={'gesu': dict(act=lambda t, s: g_sit(t, s, look=glance(t, (-1.95, .1, 1.42), (0, FAR), (1.6, V(-.35, -.30, 1.62))), face=key(t, (0, 30), (1.7, 4)), mood={'calmo': 1, 'tenerezza': key(t, (1.2, 0), (2.4, .85))}, gaze=(0, 0), noblink=.6 < t < 1.2 and False), on=['poppa', 'pagliolo'])},
     lights=[light((-.2, .15, 2.05), (-1.96, .08, 1.38), 13, WARM, .9), light((-1.4, -1.9, 1.9), (-1.98, .1, 1.3), 8, SKYB, 1.2)], note='«Passiamo all\'altra riva»')


def p_1e(t, s):
    a = s.start('p1')
    return dict(kind='stand', at=(-.52, -.26), face=178, look=key(t, (a - .1, V(-1.98, .1, 1.4)), (a + .55, V(-6, 5, 5.2)), (a + 1.5, V(-6, 5, 5.0)), (a + 2.1, V(-1.98, .1, 1.4))), mood={'preoccupato': .55, 'serio': .3},
                lean=(key(t, (a, 2), (a + .5, -4), (a + 2, 3)), 0, 0), extra=dict(browOuterUpLeft=.5, browOuterUpRight=.25),
                hands=dict(l=dict(to=V(-.20, -.05, 1.05) if False else None, rel=(.22, .10, -.92)) if False else dict(rel=(.16, .12, -.93)),
                           r=dict(rel=key(t, (a + .1, V(.16, .14, -.92)), (a + .7, V(.42, .52, .05)), (a + 1.7, V(.42, .52, 0)), (a + 2.6, V(.18, .18, -.88))), aim=((.35, .8, .35), (.1, -.2, 1)), curl=.18)))


def a_1e(t, s):
    a = s.start('a1')
    h = key(t, (a - .75, 0.0), (a + .15, 1.0))
    sh = V(-.50, -.06, 1.76)
    rest = V(-.42, .22, 1.20)
    return dict(kind='stand', at=(-.24, .40), face=196, look=key(t, (a - .7, V(-1.98, .1, 1.4)), (a - .1, V(-.5, -.25, 1.95))), mood={'calmo': 1, 'mezzo-sorriso': key(t, (a, .2), (a + .6, 1))}, lean=(3, 0, 0),
                hands=dict(l=dict(to=rest * (1 - h) + sh * h, pole=(-.2, .9, -.6), dir=(-.25, -.95, .05), palm=(0, 0, -1), curl=.25)))


shot('1e', 'tramonto', cam((-2.45, .62, 1.98), (-.45, .03, 1.80), 46, (-2.30, .55, 1.96), (-.45, .03, 1.82), 48, hand=.4, fstop=2.8), lines=[('p1', .5), ('a1', .9)], tail=.7, sail=0.0, sun=SUN1, t0=52,
     cast={'pietro': dict(act=p_1e), 'andrea': dict(act=a_1e)}, lights=[light((-2.6, 1.2, 2.9), (-.45, 0, 1.8), 34, WARM, 1.2)], note='Pietro guarda il cielo che si fa buio; Andrea gli mette una mano sulla spalla')


def p_1f(t, s):
    a = s.start('p2')
    u = a + 1.35
    return dict(kind='stand', at=(-.52, -.26), face=key(t, (u - .2, 182), (u + .8, 128)), look=glance(t, (-.55, -.25, 1.95), (.3, V(-.35, .35, 1.95)), (1.1, V(-1.98, .1, 1.4)), (u - .25, V(-1.98, .1, 1.4)), (u + .75, V(.6, 1.6, 3.4))), mood={'mezzo-sorriso': 1, 'sorriso': key(t, (a + .8, 0), (a + 2, .75))},
                extra=dict(browOuterUpLeft=.35, browOuterUpRight=.35), lean=(2, 0, 0),
                hands=dict(l=dict(rel=key(t, (a - .35, V(.2, .2, -.88)), (a + .25, V(.34, .46, -.14)), (u - .2, V(.34, .46, -.18)), (u + .5, V(.2, .22, -.86))), aim=((.45, .6, .55), (0, .5, 1)), curl=.15),
                           r=dict(rel=key(t, (a - .35, V(.2, .2, -.88)), (a + .25, V(.34, .46, -.14)), (u - .2, V(.34, .46, -.20)), (u + .55, V(.36, .44, .76), 'back')), aim=((.3, .45, .8), (0, .9, .3)), curl=.15)))


shot('1f', 'tramonto', cam((-1.62, .30, 1.96), (-.52, -.22, 1.92), 50, (-1.66, .34, 1.98), (-.50, -.20, 1.95), 46, hand=.5, fstop=2.4), lines=[('p2', .5)], tail=.7, sail=0.0, sun=SUN1, t0=60,
     cast={'pietro': dict(act=p_1f)}, lights=[light((-1.7, .75, 1.95), (-.5, -.25, 1.92), 17, WARM, .9), light((-1.2, -1.6, 2.4), (-.5, -.2, 1.9), 10, SKYB, 1.0)], note='«E va bene! Su la vela!»')


def hoist(phase, at, face):
    def f(t, s):
        c = (t / 1.25 + phase) % 1
        pull = key(c, (0, 0.0), (.62, 1.0), (1, 0.0))
        z = 2.16 - .78 * pull
        w = key(t, (4.4, 0), (5.2, 1))
        return dict(kind='stand', at=at, face=face, look=V(.75, 0, 4.4), mood={'sforzo': .55 * (1 - w), 'sorriso': .8 * w}, lean=(2 + 13 * pull, 0, 0), crouch=.02 + .12 * pull, stance=.18,
                    hands=dict(l=dict(to=V(.33, .05, z), curl=.85, pole=(-.6, .7, -.6)), r=dict(to=V(.33, .01, z - .24), curl=.85, pole=(-.6, -.7, -.6))))
    return f


shot('1g', 'tramonto', cam((-2.35, -.62, 1.05), (.45, .0, 2.75), 24, (-2.05, -.55, .98), (.5, .05, 3.25), 23, hand=.35, tied=.7), dur=6.6, vo=[('n3', .9)], sail=1.0, sun=SUN1, t0=70, post=dict(dissolve=.9),
     sail_fn=lambda t: (key(t, (.2, .10), (3.9, 1.0)), t + 70, key(t, (2.8, .04), (5.2, .62)), .22, key(t, (1.0, .35), (4.6, .9), (5.6, .12))),
     cast={'andrea': dict(act=hoist(0, (.02, .34), -32), ref=1.0), 'giacomo': dict(act=hoist(.06, (-.02, -.31), 44), ref=1.0)}, lights=[light((-2.0, .2, 2.2), (.2, 0, 2.0), 26, WARM, 1.4)], note='la vela sale e prende il vento')

# --- 2. UN CUSCINO A POPPA --------------------------------------------------------------------------------------------
SUN2 = (-.80, .58, .10)
shot('2a', 'crepuscolo', cam((10.5, -10.5, 2.3), (-.6, 0, 1.9), 42, (8.6, -12.2, 2.6), (.2, 0, 1.9), 42, space='segue', hand=.12), dur=6.4, vo=[('n4', 1.2)], lamp=16, sun=SUN2, speed=1.3, t0=10,
     cast={'pietro': dict(act=lambda t, s: helm(t, s), detail=.35, drape=False), 'andrea': dict(act=lambda t, s: dict(kind='sit', at=(-1.35, .45), seat=BENCH, face=10, look=V(9, 2, 2)), detail=.35, drape=False),
           'gesu': dict(act=lambda t, s: g_sit(t, s, look=V(9, -1, 1.5)), detail=.35, drape=False), 'giacomo': dict(act=lambda t, s: dict(kind='stand', at=(2.2, .1), face=10, look=V(14, 1, 2)), detail=.35, drape=False)},
     props=fleet([(-24, 22, 8), (-38, -6, -6)]), note='la barca naviga nel crepuscolo, altre barche con lei (Marco 4:36)')

shot('2b', 'crepuscolo', cam((-1.62, .74, 1.98), (-3.16, -.26, 1.96), 38, (-1.45, .52, 1.95), (-3.10, -.27, 1.98), 38, hand=.5, fstop=3.2), dur=5.4, lamp=15, sun=SUN2, speed=1.3, t0=22,
     cast={'pietro': dict(act=lambda t, s: helm(t, s, look=V(9, key(t, (1.5, 3), (3, -2)), 2.6), mood={'calmo': 1, 'mezzo-sorriso': .7})), 'andrea': dict(act=lambda t, s: dict(kind='stand', at=(-1.72, -.60), face=20, look=key(t, (2.2, V(7, 3, 3.6)), (3.4, V(-3.4, -.2, 2.2))), mood={'calmo': 1, 'mezzo-sorriso': key(t, (3, 0), (4, .8))}, lean=(3, 0, 0), hands=dict(r=dict(to=V(-1.60, -1.02, sheer(-.4) + .05), aim=((.3, .8, -.4), (0, -.4, -1)), curl=.6))))},
     lights=[light((-1.9, 1.1, 2.4), (-3.35, -.2, 2.0), 20, GOLD, 1.0), light((-1.4, -2.0, 2.4), (-3.0, -.3, 1.9), 14, SKYB, 1.2)], note='Pietro al timone, sicuro di sé')


def g_2c(t, s):
    a = s.start('v1')
    rub = key(t, (.1, 0), (.7, 1), (1.7, 1), (2.4, 0))
    k = KNEES(-1.98, .10)
    face_pt = V(-1.80, .02, 1.36)
    k['r'] = dict(to=k['r']['to'] * (1 - rub) + (face_pt + V(.015 * np.sin(9 * t), 0, 0)) * rub, dir=None, palm=None, curl=.30 + .2 * rub, pole=(.4, -.7, -.7))
    if rub > .02:
        k['r'].update(dir=(-.45, .25, .85), palm=(-.9, 0, -.35))
    return g_sit(t, s, look=key(t, (2.0, V(1.5, .6, .8)), (2.9, V(-1.36, .60, 1.26))), face=30, mood={'stanco': key(t, (2.4, 1), (3.8, .45)), 'calmo': .7, 'tenerezza': key(t, (a + 1.0, 0), (a + 2.2, .9))}, head=(0, key(t, (.3, -9), (2.4, 0)), key(t, (a + 2.4, 0), (a + 3.2, 4)))) | dict(hands=k)


def v_2c(t, s):
    a = s.start('v1')
    pt = key(t, (a + 1.9, 0), (a + 2.4, 1), (a + 3.4, 1), (a + 4.2, 0))
    return dict(kind='kneel', at=(-1.44, .66), face=222, crouch=.16, look=key(t, (a + 1.9, V(-1.94, .08, 1.36)), (a + 2.3, V(-2.9, .1, .9)), (a + 3.1, V(-2.9, .1, .9)), (a + 3.5, V(-1.94, .08, 1.36))), mood={'tenerezza': .9, 'preoccupato': .25}, lean=(7, 0, 0),
                hands=dict(l=dict(to=V(-1.60, .32, .84), curl=.35, dir=(-.8, -.4, -.3), palm=(0, 0, -1)), r=dict(rel=V(.20, .22, -.80) * (1 - pt) + V(.12, .84, -.20) * pt, aim=((.0, 1, -.1), (0, .1, 1)), curl=[.3, .12, .3, .4, .45])))


shot('2c', 'crepuscolo', cam((-.42, -.22, 1.50), (-1.76, .34, 1.20), 36, (-.56, -.16, 1.47), (-1.76, .34, 1.23), 39, hand=.35, fstop=3.2), lines=[('v1', 1.5)], tail=1.2, lead=.3, lamp=17, sun=SUN2, speed=1.2, t0=34,
     cast={'gesu': dict(act=g_2c, on=['poppa', 'pagliolo']), 'giovanni': dict(act=v_2c, on=['pagliolo'])}, lights=[light((-.4, -.5, 2.3), (-1.8, .25, 1.25), 19, WARM, 1.0), light((-1.4, 1.9, 2.4), (-1.75, .2, 1.2), 14, SKYB, 1.2)], note='Giovanni offre il cuscino')


def v_2d(t, s):
    h = key(t, (1.9, 1.0), (3.2, 0.0))
    return dict(kind='kneel', at=(-1.60, .40), floor=FLOOR, face=186, crouch=.02, look=V(-2.9, .1, .80), mood={'tenerezza': 1}, lean=(key(t, (1.8, 40), (3.4, 14)), 0, 0),
                hands=dict(r=dict(to=V(-2.20, .20, .96) * h + V(-1.98, .30, 1.00) * (1 - h), dir=(-.8, -.55, -.15), palm=(0, 0, -1), curl=.2, pole=(.3, 1, .2)), l=dict(to=V(-2.14, .36, .88) * h + V(-1.92, .50, .86) * (1 - h), dir=(-.8, -.5, -.2), palm=(0, 0, -1), curl=.25)))


shot('2d', 'crepuscolo', cam((-2.20, 1.42, 2.36), (-2.42, .20, .86), 40, (-2.36, 1.26, 2.20), (-2.62, .16, .84), 44, hand=.3, fstop=3.2), dur=4.4, lamp=17, sun=SUN2, speed=1.2, t0=46,
     cast={'gesu': dict(act=asleep, on=['poppa', 'pagliolo'], frames=40), 'giovanni': dict(act=v_2d, on=['pagliolo'])}, lights=[light((-1.5, 1.7, 2.7), (-2.6, .1, .8), 27, WARM, 1.0), light((-3.0, -1.6, 2.4), (-2.5, .1, .9), 16, SKYB, 1.2)], note='Gesù si addormenta; Giovanni gli sistema il mantello')


def p_2e(t, s):
    a = s.start('p3')
    return helm(t, s, look=key(t, (.5, V(8, 0, 2.4)), (1.2, V(-2.85, .15, .8)), (a + 3.0, V(-2.85, .15, .8)), (a + 3.8, V(9, 1, 2.6))), mood={'calmo': .8, 'tenerezza': key(t, (1, .2), (2, .9), (a + 3, .9), (a + 4, .1)), 'mezzo-sorriso': key(t, (a + 3.2, 0), (a + 4.2, 1))},
                shrug=key(t, (a + 2.8, 0), (a + 4, 3)))


def a_2e(t, s):
    a = s.start('a2')
    return dict(kind='stand', at=(-2.34, -.58), floor=STERN, face=key(t, (a + .4, 128), (a + 1.6, 146)), look=key(t, (a + .5, V(-2.9, .05, .8)), (a + 1.3, V(-3.35, -.15, 2.2))), mood={'tenerezza': .9, 'sorriso': key(t, (a + 1, .2), (a + 2.2, .6))}, lean=(7, 0, 0),
                hands=dict(l=dict(rel=(.12, .20, -.90)), r=dict(rel=(.10, .34, -.52), aim=((-.55, .75, .1), (-.2, -1, 0)), curl=.4)))


shot('2e', 'crepuscolo', cam((-1.12, .62, 1.98), (-2.92, -.36, 1.92), 36, (-1.26, .54, 1.98), (-2.96, -.34, 1.95), 38, hand=.35, fstop=3.2), lines=[('a2', .6), ('p3', .7)], tail=1.5, post=dict(dissolve=1.0), lamp=17, sun=SUN2, speed=1.2, t0=55,
     cast={'pietro': dict(act=p_2e), 'andrea': dict(act=a_2e), 'gesu': dict(act=asleep, on=['poppa', 'pagliolo'], frames=40)}, lights=[light((-1.4, 1.2, 2.7), (-2.9, -.35, 2.0), 27, WARM, 1.0), light((-1.6, -2.0, 2.4), (-2.7, -.3, 1.9), 16, SKYB, 1.2)], note='«Alla barca pensiamo noi»')

# --- 3. IL SILENZIO PRIMA DEL VENTO ----------------------------------------------------------------------------------
LIMP = lambda t: (1.0, t + 9, key(t, (0, .10), (3, .03)), .2, .0)


def c_bow(t, s, **o):
    """Giacomo a prua: una mano sul dritto di prua finché guarda avanti (hold = 1), poi la lascia"""
    h = o.pop('hold', 0.0)
    return dict(kind='stand', at=(2.22, .06), face=o.pop('face', 60), stance=.16, lean=o.pop('lean', (3, 0, 0)),
                hands=dict(r=dict(to=V(2.54, -.28, 1.40) * h + V(2.12, .30, 1.20) * (1 - h), curl=.7 * h + .25 * (1 - h)), l=dict(rel=(.15, .12, -.93))), **o)


def c_3a(t, s):
    a = s.start('c1')
    return c_bow(t, s, hold=key(t, (a - 1.0, 1.0), (a - .1, 0.0)), face=key(t, (a - 1.1, 62), (a + .15, 150)), look=glance(t, (2.2, .06, 1.95), (a - 1.15, V(9, 9, 3)), (a, V(-3.4, -.2, 2.2))), mood={'preoccupato': .8, 'serio': .3})


shot('3a', 'notte', cam((.88, .62, 1.92), (2.22, .08, 1.84), 48, (.98, .56, 1.92), (2.22, .08, 1.86), 50, hand=.3, fstop=2.8), lines=[('c1', 1.1)], tail=.5, lead=.3, lamp=18, sail_fn=LIMP, speed=.3, t0=8,
     cast={'giacomo': dict(act=c_3a)}, lights=[light((.5, .9, 2.4), (2.2, 0, 1.85), 17, LAMP, .7), light((2.7, 1.8, 2.7), (2.2, 0, 1.8), 30, MOON, 1.0), light((3.4, -1.6, 2.6), (2.2, 0, 1.8), 22, MOON, .8)], note='Giacomo a prua si volta')

shot('3b', 'notte', cam((-2.40, .30, 2.08), (-3.34, -.18, 2.14), 54, hand=.3, fstop=2.2), lines=[('p4', .35)], tail=.7, lead=.2, lamp=18, sail_fn=LIMP, speed=.3, t0=13,
     cast={'pietro': dict(act=lambda t, s: helm(t, s, look=key(t, (.0, V(6, 2, 2.4)), (.5, V(2.2, .1, 2.0)), (1.3, V(2.2, .1, 2.0)), (1.9, V(1, 0, 4.6))), mood={'serio': .4, 'preoccupato': key(t, (.8, .2), (1.8, .8))}))},
     lights=[light((-2.2, .9, 2.7), (-3.35, -.2, 2.15), 17, MOON, .9), light((-3.3, 1.2, 2.3), (-3.35, -.2, 2.15), 9, LAMP, .5)], note='«Che cosa?»')

shot('3c', 'notte', cam((1.30, .54, 1.96), (2.22, .07, 1.93), 50, (1.36, .50, 1.95), (2.22, .07, 1.94), 53, hand=.25, fstop=2.0), lines=[('c2', .5)], tail=1.3, lead=.2, lamp=18, sail_fn=LIMP, speed=.2, t0=16,
     cast={'giacomo': dict(act=lambda t, s: c_bow(t, s, face=145, look=key(t, (.9, V(-3.4, -.2, 2.2)), (2.0, V(-1, 3, 3.5)), (s.dur - .9, V(1, 4, 3.4)), (s.dur - .2, V(8, 8, 2.6))), mood={'preoccupato': .9, 'paura': key(t, (1.5, 0), (4, .35))}))},
     lights=[light((.7, .9, 2.5), (2.2, 0, 1.9), 15, LAMP, .6), light((2.6, 1.6, 2.7), (2.2, 0, 1.85), 28, MOON, 1.0), light((3.3, -1.4, 2.6), (2.2, 0, 1.85), 20, MOON, .8)], note='«Non si sente più niente»')

shot('3d', 'tempesta', cam((13, -9, .9), (-1, 1, 3.6), 30, (12, -8.6, 1.0), (-1, 1, 3.9), 30, space='segue', hand=.12), dur=3.6, lamp=18, sail_fn=lambda t: (1.0, t, key(t, (1.8, .05), (3.2, .5)), .2, key(t, (1.8, 0), (3.2, .8))), speed=.2, t0=2,
     moment=dict(sea=dict(height=.32, longest=9, shortest=.3, chop=.7, seed=5), haze=420, foam=.35, wet=0, damp=1.0), flash=flashes((.9, .5), (2.4, .9)), wind=lambda t: key(t, (1.6, .1), (3.2, .8)),
     cast={'pietro': dict(act=lambda t, s: helm(t, s, look=V(4, 6, 6)), detail=.35, drape=False), 'giacomo': dict(act=lambda t, s: c_bow(t, s, look=V(4, 6, 6)), detail=.35, drape=False)}, note='un muro di nuvole copre le stelle')


def a_3e(t, s):
    a = s.start('a3')
    p = key(t, (a + .55, 0), (a + .95, 1, 'back'), (a + 1.9, .85))
    return dict(kind='stand', at=(-.38, .30), face=key(t, (0, 135), (.8, 172)), look=glance(t, (-.4, .3, 1.95), (0, V(1, 6, 3)), (.62, V(-3.4, -.2, 2.2)), (a + .7, V(-3.4, -.2, 2.2)), (a + 1.3, V(.5, 7, 4)), (a + 2.1, V(-3.4, -.2, 2.2))), mood={'grido': .7, 'paura': .55}, lean=(8, 0, 0), stance=.24, crouch=.07,
                hands=dict(r=dict(to=V(-.44, .96, 1.66), curl=.85, pole=(.4, .6, -.8)), l=dict(rel=V(.25, .30, -.6) * (1 - p) + V(.60, .60, .40) * p, aim=((.6, .5, .4), (0, -.2, -1)), curl=[.4, .05, .5, .6, .6])))


FLAP = lambda t: (1.0, t * 1.5 + 5, .55, .30, 1.5)
STORM_L = [light((-1.8, 1.9, 3.6), (-1.5, 0, 1.5), 60, COLD, 1.8), light((-4.4, .4, 2.6), (-1.5, 0, 1.5), 26, LAMP, .5)]
shot('3e', 'tempesta', cam((-1.98, -.42, 1.86), (-.40, .30, 1.82), 40, (-2.05, -.46, 1.80), (-.36, .32, 1.86), 40, hand=1.3, tied=.7, fstop=3.5), lines=[('a3', .3)], tail=.5, lead=.2, lamp=20, sail_fn=FLAP, speed=.4, t0=6,
     moment=dict(sea=dict(height=.9, longest=12, shortest=.4, chop=.9, seed=6), wet=.35), flash=flashes((.35, .9),), cast={'andrea': dict(act=a_3e)}, lights=STORM_L, note='la raffica: «Il vento! Viene giù dalle colline!»')


def p_storm(t, s, look, mood, amp=1.0, **o):
    st = helm(t, s, look=look, mood=mood, lean=(o.pop('fwd', 15) + 5 * amp * noise(t, 61, .7), 6 * amp * noise(t, 62, .6), 8 * amp * noise(t, 63, .5)), k=2.2, **o)
    st.update(stance=.26, crouch=.10 + .03 * noise(t, 64, .8))
    return st


shot('3f', 'tempesta', cam((-2.04, .66, 1.82), (-3.26, -.22, 1.97), 40, (-2.12, .56, 1.76), (-3.26, -.22, 1.98), 43, hand=1.4, tied=.7, fstop=3.0), lines=[('p5', .25)], tail=.45, lead=.15, lamp=20, sail_fn=FLAP, speed=.4, t0=12,
     moment=dict(sea=dict(height=1.2, longest=13, shortest=.4, chop=.9, seed=6), wet=.5), flash=flashes((1.6, .8),),
     cast={'pietro': dict(act=lambda t, s: p_storm(t, s, key(t, (.5, V(0, .5, 4.0)), (1.6, V(-.4, .3, 1.9))), {'grido': .9, 'sforzo': .3}))}, lights=STORM_L, note='«Giù la vela!»')

# --- 4. IL TURBINE --------------------------------------------------------------------------------------------------
DOWN = lambda t: (0.0, t, .1, .25, .5)


def huddle(at, face, look=V(-6, 0, 2), kind='sit'):
    def f(t, s):
        o = dict(kind=kind, at=at, face=face, look=look, mood={'paura': 1}, lean=(24 + 6 * noise(t, int(at[0] * 10) + 50, .6), 8 * noise(t, 51, .5), 0))
        if kind == 'sit':
            o['seat'] = BENCH
        return o
    return f


shot('4a', 'tempesta', cam((13.5, -8.5, 2.6), (-.2, 0, 1.6), 38, (10.5, -7.8, 1.5), (-.2, 0, 1.9), 38, space='segue', hand=.5), dur=6.4, vo=[('n5', .5)], lamp=24, sail_fn=DOWN, speed=.6, t0=20, heading=-12, flash=flashes((.5, 1.0), (3.6, .8), (5.4, .6)),
     cast={'pietro': dict(act=lambda t, s: p_storm(t, s, V(6, 0, 2), {'sforzo': 1}), detail=.4, drape=False), 'andrea': dict(act=huddle((-1.35, .4), 180), detail=.4, drape=False), 'giacomo': dict(act=huddle((1.57, -.36), 180), detail=.4, drape=False),
           'giovanni': dict(act=huddle((-.35, .25), 200, kind='kneel'), detail=.4, drape=False)}, lights=[light((3, -4, 6), (0, 0, 1.2), 420, COLD, 3.0)], note='la barca fra le onde')


def rower(at, side, oar):
    """voga con forza: il remo passa fra gli scalmi"""
    x0, y0 = at

    def stroke(t):
        c = (t / 1.55) % 1
        return key(c, (0, 0.0), (.58, 1.0), (1.0, 0.0)), np.sin(2 * np.pi * c)

    def f(t, s):
        p, q = stroke(t)
        hx = x0 - .66 + .42 * p
        hz = 1.16 + .10 * q
        return dict(kind='sit', at=at, seat=BENCH, face=180, look=V(-5, 0, 2.2), mood={'sforzo': 1, 'paura': .3}, lean=(30 - 38 * p, 0, 0), reach=.52, head=(0, 0, 3 * side),
                    hands=dict(l=dict(to=V(hx, side * .50 - .11, hz), curl=.85, pole=(.5, -.6, -.7)), r=dict(to=V(hx, side * .50 + .11, hz), curl=.85, pole=(.5, .6, -.7))))

    def o(b, t):
        p, q = stroke(t)
        hx = x0 - .66 + .42 * p
        hz = 1.16 + .10 * q
        piv = V(x0 + .38, side * beam((x0 + .38) / (L / 2)), sheer((x0 + .38) / (L / 2)) + .05)
        h = V(hx - .05, side * .28, hz)
        d = piv - h
        b.set_oar(oar, h, h + d / np.linalg.norm(d) * 3.4)
    return f, o


C_ROW, C_OAR = rower((1.57, -.34), -1, 0)
A_ROW, A_OAR = rower((-1.33, .40), 1, 1)


def oars(b, t):
    b.rest_oars()
    C_OAR(b, t)
    A_OAR(b, t)


shot('4b', 'tempesta', cam((.34, .50, 2.46), (1.46, -.26, 1.42), 32, (.40, .44, 2.36), (1.44, -.27, 1.44), 34, hand=1.5, tied=.75, fstop=3.5), lines=[('c3', .5)], tail=.5, lead=.2, lamp=22, sail_fn=DOWN, oars=oars, speed=.6, t0=31, flash=flashes((.7, .8),),
     cast={'giacomo': dict(act=C_ROW, on=['banco1', 'pagliolo'])}, lights=[light((.7, 1.6, 3.4), (1.5, -.2, 1.4), 84, COLD, 1.6), light((-.2, .3, 2.7), (1.5, -.3, 1.4), 26, LAMP, .5)], note='«La prua non tiene!»')

shot('4c', 'tempesta', cam((-2.05, .60, 1.70), (-3.28, -.22, 2.00), 40, hand=1.6, tied=.7, fstop=3.0), lines=[('p6', .25)], tail=.5, lead=.1, lamp=22, sail_fn=DOWN, speed=.6, t0=37, flash=flashes((1.3, .7),),
     cast={'pietro': dict(act=lambda t, s: p_storm(t, s, V(0, .2, 1.6), {'grido': 1, 'sforzo': .4}, fwd=20))}, lights=STORM_L, note='«Remate! Non fermatevi!»')


def bail(t, s):
    c = (t / 1.75 + .10) % 1
    th = key(c, (0, 0.0), (.22, 0.0), (.64, 1.0, 'back'), (1, 0.0))
    b = V(-.60, .12, .73) * (1 - th) + V(-.44, .56, 1.36) * th
    d = V(0, -.1, -1) * (1 - th) + V(0, 1, .1) * th
    return dict(kind='stand', at=(-.22, .04), face=key(c, (0, 168), (.2, 168), (.62, 122), (1, 168)), look=key(c, (0, V(-.6, .1, .5)), (.2, V(-.6, .1, .5)), (.6, V(-1.2, 1.7, 1.3)), (1, V(-.6, .1, .5))), mood={'sforzo': .6, 'paura': .7}, stance=.24,
                lean=(54 - 40 * th, 0, 0), crouch=.27 - .17 * th, bucket=(b, d),
                hands=dict(l=dict(to=b + V(.02, -.10, .02) * 1.0, curl=.7, pole=(.6, -.7, .2)), r=dict(to=b + V(-.02, .11, .02), curl=.7, pole=(-.2, .9, .3))))


shot('4d', 'tempesta', cam((-2.15, -.62, 1.98), (-.40, .16, 1.12), 34, (-2.05, -.55, 1.90), (-.42, .18, 1.16), 36, hand=1.5, tied=.75, fstop=4), lines=[('v2', .55)], tail=.5, lead=.2, lamp=22, sail_fn=DOWN, speed=.6, t0=42, flash=flashes((2.2, .8),),
     cast={'giovanni': dict(act=bail, ref=.35)}, props=lambda st: __import__('lp.props', fromlist=['x']).Bailing(st, 'giovanni'), lights=[light((-1.0, 2.2, 3.4), (-.4, .1, 1.2), 60, COLD, 1.6), light((-3.2, -.2, 2.2), (-.4, .1, 1.2), 24, LAMP, .5)], note='Giovanni butta fuori l\'acqua')


def brace(at, face, seat, k, hold=None):
    """si aggrappa e si ripara mentre l'onda arriva"""
    def f(t, s):
        w = key(t, (.55, 0), (.95, 1, 'out'), (2.0, .8), (3, .45))
        o = dict(kind='sit' if seat else 'kneel', at=at, face=face, look=V(at[0] - .4, -4 if w < .5 else at[1] + .3 * k, 1.7 if w < .5 else .5), mood={'paura': 1, 'sforzo': .7 * w}, lean=(10 + 36 * w, k * 15 * w, 0), shrug=9 * w,
                 hands=dict(l=dict(rel=(-.10, .42, .10 + .38 * w), aim=((-.85, .1, .5), (.1, 1, .1)), curl=.35), r=dict(rel=(-.05, .40, .02 + .34 * w), aim=((-.85, .1, .5), (.1, 1, .1)), curl=.35)))
        if hold:
            side_, p = hold
            o['hands'][side_] = dict(to=V(*p), curl=.8, dir=(0, np.sign(p[1]) * .8, -.6), palm=(0, 0, -1))
        if seat:
            o['seat'] = BENCH
        return o
    return f


shot('4e', 'tempesta', cam((-3.35, .62, 2.35), (-.2, -.30, 1.32), 27, (-3.30, .66, 2.30), (-.1, -.25, 1.30), 27, hand=2.6, tied=.85), dur=2.9, lamp=22, sail_fn=DOWN, speed=.6, t0=47.5, flash=flashes((.75, 1.0),),
     cast={'andrea': dict(act=brace((-1.33, .40), 172, True, -1, ('r', (-1.42, 1.02, 1.28)))), 'giovanni': dict(act=brace((-.36, -.14), 186, False, -1)), 'giacomo': dict(act=brace((1.57, .1), 180, True, -1, ('r', (1.42, .78, 1.26))), detail=.7)}, lights=[light((-1.0, 2.2, 3.8), (-.4, .1, 1.2), 80, COLD, 1.8), light((-3.2, .5, 2.5), (-.4, .1, 1.2), 34, LAMP, .5)],
     post=dict(splash=[dict(t=.72, at=(-.6, -1.25, 1.35), dir=(.1, .75, .95), n=2600, speed=5.2, spread=.42)]), note='un\'onda si rovescia dentro la barca')


def v_4f(t, s):
    return dict(kind='stand', at=(-2.80, .47), floor=STERN, face=230, look=V(-3.36, -.16, 2.22), mood={'paura': 1, 'grido': .3}, stance=.22, crouch=.08, lean=(14 + 4 * noise(t, 71, .7), 5 * noise(t, 72, .6), 0),
                hands=dict(r=dict(to=V(-3.13, .05, 1.96), dir=(-.55, -.80, .05), palm=(-.1, -.15, -1), curl=.45, pole=(-.4, .9, -.5)), l=dict(to=V(-3.02, -.06, 1.72), dir=(-.75, -.55, .15), palm=(-.4, .3, -.8), curl=.5, pole=(.7, .1, -.8))))


shot('4f', 'tempesta', cam((-1.62, -.52, 2.04), (-3.08, .16, 2.06), 40, (-1.74, -.46, 2.04), (-3.08, .16, 2.08), 43, hand=1.3, tied=.7, fstop=3.2), lines=[('v3', .3)], tail=.6, lead=.1, lamp=22, sail_fn=DOWN, speed=.6, t0=53, flash=flashes((1.9, .7),),
     cast={'giovanni': dict(act=v_4f), 'pietro': dict(act=lambda t, s: p_storm(t, s, key(t, (.7, V(3, 0, 1.6)), (1.3, V(-2.76, .55, 2.1))), {'sforzo': .6, 'smarrito': .5}))},
     lights=[light((-1.4, -1.6, 3.5), (-3.0, .1, 2.0), 60, COLD, 1.5), light((-3.7, 1.2, 2.5), (-3.0, .1, 2.0), 20, LAMP, .4)], note='«E adesso, che cosa facciamo?»')


def p_4g(t, s):
    a, b = s.start('p7'), s.start('p8')
    st = p_storm(t, s, key(t, (.3, V(-2.7, .6, 2.12)), (1.1, V(-2.7, .6, 2.12)), (a + 1.0, V(-2.9, -.35, 1.5)), (b + 1.5, V(-2.9, -.35, 1.5)), (b + 2.2, V(1, 3, 2.0)), (b + 3.0, V(1, 3, 2.0)), (b + 3.8, V(-2.6, .6, 2.05))), {'smarrito': key(t, (0, .6), (1.4, 1)), 'preoccupato': .3}, amp=.45, fwd=9)
    st['breath_amp'] = 1.8
    st['breath'] = 2.2
    st['extra'] = dict(jawOpen=key(t, (.2, .10), (a - .4, .02)), mouthFrownLeft=.2, mouthFrownRight=.2)
    return st


shot('4g', 'tempesta', cam((-2.30, .36, 2.08), (-3.32, -.18, 1.98), 46, (-2.44, .28, 2.11), (-3.32, -.18, 2.03), 54, hand=.8, tied=.75, fstop=2.2), lines=[('p7', 1.7), ('p8', 1.2)], tail=1.2, lead=.1, lamp=22, sail_fn=DOWN, speed=.6, t0=58, flash=flashes((4.4, .7),),
     cast={'pietro': dict(act=p_4g)}, lights=[light((-1.8, 1.2, 3.3), (-3.3, -.2, 2.1), 42, COLD, 1.2), light((-3.5, 1.2, 2.4), (-3.35, -.2, 2.1), 15, LAMP, .4)], note='«Ho passato la vita su questo lago, e non lo so»')

# --- 5. IL MAESTRO DORMIVA --------------------------------------------------------------------------------------------
SWAY = lambda p: (lambda t: p * (1 + .25 * np.sin(2.3 * t)))
shot('5a', 'tempesta', cam((-1.92, 1.02, 2.10), (-2.66, .14, .80), 40, (-2.34, .62, 1.46), (-2.92, .10, .80), 48, hand=.8, tied=.92, fstop=2.8), dur=5.0, vo=[('n6', .8)], lamp=24, sail_fn=DOWN, speed=.6, t0=70, flash=flashes((2.9, .6),),
     cast={'gesu': dict(act=asleep, on=['poppa', 'pagliolo'], frames=40)}, lights=[light((-2.6, 1.3, 2.4), (-2.8, .1, .8), SWAY(11), LAMP, .5), light((-1.6, -1.6, 2.6), (-2.7, .1, .8), 26, COLD, 1.4)], note='Gesù dorme nella tempesta')

shot('5b', 'tempesta', cam((-2.72, .10, 1.22), (-1.74, .46, 1.28), 40, (-2.64, .14, 1.22), (-1.74, .46, 1.30), 43, hand=1.0, tied=.85, fstop=2.4), lines=[('v4', .7)], tail=.8, lead=.1, lamp=22, sail_fn=DOWN, speed=.6, t0=77, flash=flashes((.4, .6),),
     cast={'giovanni': dict(act=lambda t, s: dict(kind='kneel', at=(-1.62, .46), face=194, crouch=.04, look=key(t, (s.dur - 1.1, V(-2.95, .08, .80)), (s.dur - .5, V(-3.3, -.2, 2.0))), mood={'smarrito': .8, 'stupore': .4}, lean=(16 + 4 * noise(t, 81, .6), 4 * noise(t, 82, .5), 0),
                                      hands=dict(l=dict(to=V(-1.95, .22, .70), curl=.3, dir=(-.9, -.3, 0), palm=(0, 0, -1)), r=dict(to=V(-2.02, .72, .66), curl=.3, dir=(-.9, .2, 0), palm=(0, 0, -1)))), on=['pagliolo'])},
     lights=[light((-3.2, .7, 1.95), (-1.7, .45, 1.3), SWAY(11), LAMP, .4), light((-2.2, -1.7, 3.0), (-1.7, .45, 1.3), 42, COLD, 1.2)], note='«Come fa a dormire?»')


def p_5c(t, s):
    a = s.start('p9')
    sh = .035 * np.sin(t * 13) * key(t, (a - .5, 0), (a - .2, 1), (a + 1.0, 1), (a + 1.6, .2))
    return dict(kind='kneel', at=(-2.42, -.50), floor=STERN, face=118, crouch=.21, look=V(-2.92, .06, .84), mood={'paura': .8, 'grido': .5, 'smarrito': .4}, lean=(34, 0, 0), breath=1.9, breath_amp=1.8,
                hands=dict(l=dict(to=V(-2.74 + sh, -.04, .99), dir=(-.35, .9, -.1), palm=(0, -.1, -1), curl=.35, pole=(-.7, -.3, .1)), r=dict(to=V(-2.42 + sh, .02, .95), dir=(-.2, .95, -.1), palm=(0, -.1, -1), curl=.35, pole=(.8, -.3, .1))))


def g_5c(t, s):
    st = dict(SLEEP)
    a = s.start('p9')
    j = key(t, (a - .5, 0), (a - .2, 1), (a + 1.0, 1), (a + 1.6, 0))
    st['at'] = V(*SLEEP['at']) + V(.018 * np.sin(t * 13) * j, 0, 0)
    st['head'] = (4, -4, -6 + 3 * np.sin(t * 13 - .8) * j)
    return st


shot('5c', 'tempesta', cam((-1.56, .84, 1.66), (-2.64, -.16, 1.16), 32, (-1.66, .78, 1.60), (-2.66, -.14, 1.16), 34, hand=1.3, tied=.85, fstop=3.2), lines=[('p9', .9)], tail=.6, lead=.1, lamp=23, sail_fn=DOWN, speed=.6, t0=82, flash=flashes((1.2, .7),),
     cast={'pietro': dict(act=p_5c, on=['pagliolo']), 'gesu': dict(act=g_5c, on=['poppa', 'pagliolo'], frames=40)}, lights=[light((-1.9, 1.4, 2.5), (-2.6, -.1, 1.1), SWAY(21), LAMP, .5), light((-1.2, -1.4, 3.0), (-2.5, 0, 1.0), 52, COLD, 1.4)], note='«Maestro, non ti curi tu che noi periamo?»')


def g_5d(t, s):
    st = dict(SLEEP)
    o = key(t, (.8, 1.0), (1.5, .38), (1.9, .62), (2.5, 0.0))
    st.update(mood={'sonno': o, 'calmo': 1 - o, 'tenerezza': key(t, (2.4, 0), (3.4, .6))}, head=(4 - key(t, (1.8, 0), (3.0, 16)), -4 + key(t, (1.8, 0), (3.0, 6)), -6), gaze=(key(t, (1.6, 0), (2.4, -10)), key(t, (1.6, 0), (2.4, 9))))
    return st


shot('5d', 'tempesta', cam((-2.30, .70, 1.30), (-2.93, .10, .80), 54, (-2.40, .62, 1.22), (-2.93, .10, .81), 60, hand=.5, tied=.95, fstop=2.0), dur=4.2, lamp=23, sail_fn=DOWN, speed=.6, t0=88, flash=flashes((2.0, .5),),
     cast={'gesu': dict(act=g_5d, on=['poppa', 'pagliolo'], frames=40)}, lights=[light((-2.4, 1.2, 2.2), (-2.9, .2, .8), SWAY(10), LAMP, .45), light((-1.8, -1.4, 2.4), (-2.8, .1, .8), 24, COLD, 1.2)], note='Gesù apre gli occhi')


def g_5e(t, s):
    u = key(t, (.0, 0.0), (2.6, 1.0))
    return dict(kind='stand', at=(-2.62, .08), floor=STERN, face=key(t, (.4, 30), (3, 6)), crouch=.42 * (1 - u), lean=(38 * (1 - u) + 2, 0, 0), look=key(t, (1.4, V(-1.2, -.3, .9)), (3.0, V(14, 3, 3.4))), mood={'calmo': 1 - .5 * u, 'autorevole': .6 * u, 'serio': .4 * u}, stance=.19, blink=6,
                hands=dict(l=dict(rel=key(t, (.6, V(.30, .42, -.70)), (2.6, V(.20, .14, -.92)))), r=dict(rel=key(t, (.6, V(.26, .42, -.72)), (2.6, V(.20, .14, -.92))))), cloth_wind=1.25)


shot('5e', 'tempesta', cam((-1.18, -.74, 1.10), (-2.60, .06, 1.42), 27, (-1.26, -.68, 1.02), (-2.60, .06, 2.00), 29, hand=1.0, tied=.7), dur=4.6, lamp=22, sail_fn=DOWN, speed=.6, t0=94, flash=flashes((2.7, 1.0), (4.0, .5)),
     cast={'gesu': dict(act=g_5e, ref=4.2)}, lights=[light((-.4, -1.6, 2.7), (-2.6, .1, 1.7), 62, COLD, 1.4), light((-3.6, 1.6, 2.6), (-2.6, .1, 1.9), 22, LAMP, .5)], note='Gesù si alza in piedi nella barca')

# --- 6. TACI, CALMATI! ----------------------------------------------------------------------------------------------
def g_stand(t, s, up=0.0, look=V(14, 2, 2.6), mood=None, **o):
    r = V(.20, .14, -.92) * (1 - up) + V(.36, .62, .46) * up
    return dict(kind='stand', at=(-2.62, .08), floor=STERN, face=o.pop('face', 6), look=look, mood=mood or {'autorevole': .8, 'calmo': .4}, stance=.19, lean=o.pop('lean', (2, 0, 0)), blink=7,
                hands=dict(l=dict(rel=(.20, .14, -.92)), r=dict(rel=r, aim=((.05, .28, .2 + .8 * up), (-.1, 1, -.25 * up)) if up > .02 else ((.0, .2, -1), (-1, 0, 0)), curl=.28 - .20 * up)), cloth_wind=1.25, **o)


HUD = {'andrea': dict(act=huddle((-1.33, .38), 180, V(-2.6, 0, 2.2)), detail=.4, drape=False), 'giovanni': dict(act=huddle((-.6, -.2), 180, V(-2.6, 0, 2.2), 'kneel'), detail=.4, drape=False), 'giacomo': dict(act=huddle((1.55, -.1), 180, V(-2.6, 0, 2.2)), detail=.4, drape=False),
       'pietro': dict(act=huddle((-1.75, -.45), 180, V(-2.6, 0, 2.2), 'kneel'), detail=.4, drape=False)}
shot('6a', 'tempesta', cam((6.4, 6.4, 2.6), (-1.7, .0, 2.3), 60, (5.6, 5.7, 2.5), (-1.9, .0, 2.35), 64, space='segue', hand=.6), dur=4.0, lamp=24, sail_fn=DOWN, speed=.4, t0=102, flash=flashes((.6, 1.0), (2.8, .8)),
     cast={'gesu': dict(act=lambda t, s: g_stand(t, s), detail=.6), **HUD}, lights=[light((2, 5, 5), (-1.5, 0, 1.6), 340, COLD, 2.5)], moment=dict(sea=dict(height=3.3, longest=20, shortest=.5, chop=3.3, spread=.5, seed=11, speed=1.05)), note='in piedi davanti alla tempesta')

shot('6b', 'tempesta', cam((-1.00, .52, 2.06), (-2.60, -.06, 2.20), 36, (-1.16, .42, 2.08), (-2.60, -.05, 2.30), 38, hand=.6, tied=.85, fstop=2.6), lines=[('g2', 1.9)], tail=1.5, lead=.1, lamp=22, sail_fn=DOWN, speed=.4, t0=108,
     flash=flashes((.8, .8),), calm=lambda t: key(t, (3.7, 1.0), (6.5, .7)), wind=lambda t: key(t, (3.4, 1.15), (4.8, .1)),
     cast={'gesu': dict(act=lambda t, s: g_stand(t, s, up=key(t, (.7, 0), (1.9, 1, 'back')), look=V(9, 3.0, 2.6)) | dict(noblink=t > .5), ref=2.6)}, lights=[light((-.5, 1.6, 3.2), (-2.6, .05, 2.2), 54, COLD, 1.3), light((-3.5, 1.4, 2.6), (-2.7, .05, 2.2), 16, LAMP, .4)], note='«Taci, calmati!»')

shot('6c', 'tempesta', cam((-5.4, 1.35, 3.25), (1.5, -.4, 1.4), 28, (-5.9, 1.5, 3.6), (1.5, -.4, 1.5), 28, hand=.3, tied=.5), dur=5.4, lamp=22, sail_fn=lambda t: (0.0, t, .05, .25, key(t, (0, .3), (2, 0))), speed=.3, t0=113.4,
     calm=lambda t: key(t, (0, .95), (4.2, .02)), wind=lambda t: key(t, (0, .1), (1.5, .0)), cast={'gesu': dict(act=lambda t, s: g_stand(t, s, up=key(t, (1.2, 1), (3.6, 0)), look=V(12, 1, 1.0), mood={'calmo': 1}), ref=.8), **HUD},
     lights=[light((-2, 3.5, 5), (-1.5, 0, 1.4), 260, COLD, 2.0)], post=dict(dissolve=1.4), note='le onde si abbassano, il vento cessa')

shot('6d', 'quiete', sun=(-.52, .83, .17), camera=cam((9.4, -9.6, 1.1), (-.6, 0, 1.7), 40, (11.6, -10.6, 3.4), (-.4, 0, 1.6), 40, space='segue', hand=.05), dur=6.2, vo=[('n7', 1.0)], lamp=20, sail_fn=lambda t: (0.0, t, 0, .25, 0), t0=4,
     cast={'gesu': dict(act=lambda t, s: g_stand(t, s, mood={'calmo': 1}, look=V(6, -4, 1.4)), detail=.4, drape=False), **HUD}, lights=[light((2.0, -4.0, 3.6), (-2.4, 0, 1.5), 150, MOON, 1.6)], post=dict(look=dict(exposure=.12)), note='gran bonaccia: il lago è uno specchio di stelle')

# --- 7. CHI È DUNQUE COSTUI? ------------------------------------------------------------------------------------------
CALM_SAIL = lambda t: (0.0, t, 0, .25, 0)
MOON_L = [light((.2, 2.0, 3.0), (-1.6, 0, 1.6), 26, MOON, 1.2)]


def pant(at, face, kind, look, mood, **o):
    def f(t, s):
        return dict(kind=kind, at=at, face=face, look=look(t) if callable(look) else look, mood=mood(t) if callable(mood) else mood, lean=o.get('lean', (12, 0, 0)), breath=1.7, breath_amp=2.4, extra=dict(jawOpen=.10 + .05 * np.sin(2 * np.pi * t / 1.7)), **({'seat': BENCH} if kind == 'sit' else {}), **{k: v for k, v in o.items() if k != 'lean'})
    return f


shot('7a', 'quiete', cam((-2.86, .10, 1.66), (-1.33, .40, 1.46), 36, (-2.70, -.05, 1.62), (-.62, -.26, 1.44), 38, hand=.3, fstop=3.0), dur=5.0, lamp=20, sail_fn=CALM_SAIL, t0=14,
     cast={'andrea': dict(act=pant((-1.33, .46), 178, 'sit', lambda t: key(t, (.7, V(-4, 3.2, .8)), (2.0, V(-2.8, .5, 2.3))), {'stupore': .9})), 'giovanni': dict(act=pant((-.62, -.36), 176, 'kneel', lambda t: key(t, (1.8, V(-3, -3.2, .8)), (3.2, V(-2.8, .1, 2.2))), {'stupore': 1, 'smarrito': .2}, crouch=.02)),
           'giacomo': dict(act=pant((-.42, .16), 180, 'kneel', lambda t: key(t, (2.2, V(-3, 1.5, 4)), (3.6, V(-2.8, .1, 2.2))), {'stupore': .9}, lean=(6, 0, 0)))},
     lights=[light((-2.4, 1.3, 2.9), (-1.0, .05, 1.4), 30, MOON, 1.2), light((-3.6, -.5, 2.2), (-1.0, .05, 1.4), 24, LAMP, .5)], note='i discepoli, senza fiato')


def g_7b(t, s):
    a = s.start('g3')
    return g_stand(t, s, look=key(t, (.6, V(9, 5, 1.4)), (1.7, V(-.6, .15, 1.78)), (a + 1.6, V(-.6, .15, 1.78)), (a + 2.4, V(-.8, -.55, 1.72))), face=key(t, (.6, 24), (1.9, 2)), lean=(key(t, (1, 2), (2.4, 6)), 0, 0), mood={'calmo': .8, 'tenerezza': key(t, (1.2, .2), (2.6, .9)), 'serio': .22}, head=(0, 0, key(t, (a + 1.4, 0), (a + 2.6, 5))), up=0.0) | dict(blink=3.4, cloth_wind=.4)


shot('7b', 'quiete', cam((-1.36, .50, 2.02), (-2.58, .06, 2.15), 48, (-1.46, .44, 2.03), (-2.56, .07, 2.17), 54, hand=.25, fstop=2.2), lines=[('g3', 1.8)], tail=1.5, lead=.2, lamp=20, sail_fn=CALM_SAIL, t0=24,
     cast={'gesu': dict(act=g_7b, ref=3.0)}, lights=[light((-.9, 1.3, 2.7), (-2.6, .05, 2.2), 24, MOON, 1.0), light((-1.3, -1.3, 2.3), (-2.6, .05, 2.15), 9, LAMP, .6)], note='«Perché siete così paurosi?»')


def p_7c(t, s):
    return dict(kind='kneel', at=(-1.34, -.20), face=168, crouch=.10, look=key(t, (.5, V(-1.9, .05, 1.45)), (1.4, V(-1.6, -.15, .6)), (3.3, V(-1.6, -.15, .6)), (4.4, V(-1.94, .04, 1.47))), mood={'vergogna': key(t, (.6, .4), (1.5, 1), (3.4, 1), (4.6, .15)), 'tenerezza': key(t, (3.6, 0), (4.9, .9))}, lean=(key(t, (.5, 6), (1.5, 15), (3.4, 15), (4.6, 6)), 0, 0), breath=2.6, breath_amp=1.6,
                hands=dict(l=dict(rel=(.10, .30, -.84)), r=dict(rel=(.10, .30, -.84))))


def g_7c(t, s):
    h = key(t, (1.5, 0.0), (2.6, 1.0))
    return dict(kind='sit', at=(-1.99, .06), seat=STERN, face=-14, look=V(-1.42, -.18, 1.38), mood={'tenerezza': 1, 'calmo': .5, 'mezzo-sorriso': key(t, (3.8, 0), (5, .6))}, lean=(11 + 5 * h, 0, 0), stance=.16,
                hands=dict(r=dict(to=V(-1.60, -.12, .82), aim=((.05, .85, -.5), (0, -.35, -1)), curl=.35), l=dict(to=V(-1.60, .30, .86) * (1 - h) + V(-1.50, .10, 1.315) * h, dir=(.92, -.28, -.12), palm=(.05, -.1, -1), curl=.25, pole=(-.2, .55, -1))))


shot('7c', 'quiete', cam((-1.26, 1.44, 1.80), (-1.70, -.04, 1.34), 40, (-1.36, 1.28, 1.72), (-1.69, -.06, 1.36), 42, hand=.25, fstop=2.8), dur=5.8, lamp=20, sail_fn=CALM_SAIL, t0=34,
     cast={'pietro': dict(act=p_7c, on=['pagliolo']), 'gesu': dict(act=g_7c, ref=4, on=['poppa', 'pagliolo'])}, lights=[light((-1.0, 1.7, 2.8), (-1.7, -.05, 1.35), 20, MOON, 1.0), light((-2.9, 1.0, 2.3), (-1.7, -.05, 1.35), 16, LAMP, .5)], note='una mano sulla spalla')


def c_7d(t, s):
    a = s.start('c4')
    return dict(kind='stand', at=(.02, .30), face=196, look=key(t, (a + .9, V(-2.5, .1, 2.2)), (a + 1.7, V(-.30, -.28, 1.9)), (a + 3.0, V(-.30, -.28, 1.9)), (a + 3.8, V(-2.5, .1, 2.2))), mood={'stupore': .85, 'smarrito': .2}, lean=(5, 0, 0), hands=dict(l=dict(rel=(.12, .14, -.93)), r=dict(rel=(.05, .42, -.42), aim=((-.5, .5, .5), (-.4, -1, 0)), curl=.4)))


shot('7d', 'quiete', cam((-1.42, .72, 1.90), (-.12, .04, 1.84), 46, (-1.34, .66, 1.90), (-.12, .04, 1.86), 48, hand=.25, fstop=2.6), lines=[('c4', .8)], tail=1.1, lead=.1, lamp=20, sail_fn=CALM_SAIL, t0=44,
     cast={'giacomo': dict(act=c_7d), 'giovanni': dict(act=lambda t, s: dict(kind='stand', at=(-.22, -.30), face=170, look=key(t, (2.0, V(-2.5, .1, 2.2)), (2.8, V(.0, .3, 1.95)), (4.2, V(-2.5, .1, 2.2))), mood={'stupore': .8, 'tenerezza': .3}, lean=(4, 0, 0)))},
     lights=[light((-1.2, 1.9, 3.0), (-.1, 0, 1.8), 26, MOON, 1.0), light((-2.9, -.7, 2.2), (-.1, 0, 1.8), 20, LAMP, .5)], note='«Chi è dunque costui?»')


def p_7e(t, s):
    a, b = s.start('p10'), s.start('v5')
    return dict(kind='sit', at=(-1.33, .32), seat=BENCH, face=184, look=key(t, (a - .3, V(-1.9, .2, .6)), (b - .2, V(-1.9, .2, .7)), (b + .5, V(-1.38, -.3, 1.42)), (b + 2.0, V(-1.38, -.3, 1.42)), (b + 2.8, V(-3.4, .5, 1.6))), mood={'vergogna': key(t, (b, .8), (b + 1.8, .1)), 'tenerezza': key(t, (b + 1, 0), (b + 2.6, .9))}, lean=(17, 0, 0),
                hands=dict(l=dict(to=V(-1.82, .24, .98), curl=.45, dir=(-.5, -.8, -.1), palm=(0, 0, -1)), r=dict(to=V(-1.82, .40, .98), curl=.45, dir=(-.5, .7, -.1), palm=(0, 0, -1))))


def v_7e(t, s):
    b = s.start('v5')
    return dict(kind='sit', at=(-1.33, -.34), seat=BENCH, face=176, look=key(t, (b - .5, V(-3.4, .5, 1.6)), (b + .1, V(-1.38, .3, 1.42)), (b + 1.4, V(-1.38, .3, 1.42)), (b + 2.4, V(-3.4, .5, 1.6))), mood={'tenerezza': .9, 'sorriso': key(t, (b + .6, 0), (b + 2, .55))}, lean=(9, 0, 0),
                hands=dict(l=dict(to=V(-1.78, -.42, .84), aim=((.1, .8, -.4), (0, -.4, -1)), curl=.3), r=dict(to=V(-1.78, -.22, .84), aim=((.1, .8, -.4), (0, -.4, -1)), curl=.3)))


shot('7e', 'quiete', cam((-2.78, .14, 1.56), (-1.36, -.02, 1.36), 40, (-2.66, .10, 1.53), (-1.36, -.02, 1.37), 42, hand=.25, fstop=2.8), lines=[('p10', .8), ('v5', .7)], tail=2.2, lead=.1, post=dict(dissolve=1.6), lamp=20, sail_fn=CALM_SAIL, t0=54,
     cast={'pietro': dict(act=p_7e, on=['banco0', 'pagliolo']), 'giovanni': dict(act=v_7e, on=['banco0', 'pagliolo'])}, lights=[light((-2.6, 1.5, 2.8), (-1.35, 0, 1.3), 24, MOON, 1.0), light((-3.3, -.9, 2.0), (-1.35, 0, 1.3), 17, LAMP, .5)], note='«Era nella barca con noi»')

# --- 8. L'ALTRA RIVA ------------------------------------------------------------------------------------------------
SUN8 = (.92, .20, .17)
SAIL8 = lambda t: (1.0, t + 3, .55, .18, .05)
shot('8a', 'alba', cam((-14, -9.5, 3.4), (1.5, 0, 2.0), 40, (-11.2, -10.8, 2.5), (1.8, 0, 2.0), 40, space='segue', hand=.08), dur=10.7, vo=[('n8', 2.0)], sail_fn=SAIL8, sun=SUN8, speed=1.2, t0=5,
     cast={'pietro': dict(act=lambda t, s: helm(t, s), detail=.35, drape=False), 'gesu': dict(act=lambda t, s: dict(kind='stand', at=(2.2, .05), face=0, look=V(20, 3, 3)), detail=.35, drape=False), 'andrea': dict(act=lambda t, s: dict(kind='sit', at=(-1.35, .45), seat=BENCH, face=10, look=V(9, 2, 2)), detail=.35, drape=False)},
     props=fleet([(-18, 20, 5), (16, 34, -4)]), note='l\'alba sull\'altra riva')

shot('8b', 'alba', cam((-1.66, .74, 2.00), (-3.24, -.22, 1.98), 40, (-1.92, .56, 2.04), (-3.28, -.20, 2.08), 46, hand=.3, fstop=2.8), dur=8.4, sail_fn=SAIL8, sun=SUN8, speed=1.2, t0=18, vo=[('n9', 1.0)],
     cast={'pietro': dict(act=lambda t, s: helm(t, s, look=key(t, (1.4, V(-2.5, -.4, 1.2)), (3.0, V(2.2, .1, 2.0)), (6, V(2.4, .1, 2.0))), mood={'calmo': 1, 'tenerezza': key(t, (2.4, .1), (4, .7)), 'sorriso': key(t, (4, 0), (6, .5))}))}, lights=[light((-1.6, 1.1, 2.6), (-3.3, -.2, 2.0), 21, WARM, 1.0)], note='Pietro guarda verso prua')


def nap(at, face, side, head):
    def f(t, s):
        return dict(kind='sit', at=at, seat=BENCH if at[0] > -1.6 else STERN, face=face, mood={'sonno': 1}, noblink=True, sway=.2, breath=4.4, breath_amp=1.6, lean=(6, side * 15, 0), head=head, reach=.55,
                    hands=dict(l=dict(rel=(.02, .34, -.62), aim=((-.7, .6, -.2), (0, -.4, -1)), curl=.4), r=dict(rel=(.02, .36, -.60), aim=((-.7, .6, -.2), (0, -.4, -1)), curl=.4)))
    return f


shot('8c', 'alba', cam((-2.55, .10, 1.86), (-1.30, .10, 1.20), 36, (-2.45, .0, 1.84), (-1.30, .10, 1.22), 38, hand=.25, fstop=3.2), dur=6.4, sail_fn=SAIL8, sun=SUN8, speed=1.2, t0=28, vo=[('n10', .8)],
     cast={'giovanni': dict(act=nap((-1.33, .28), 176, 1, (6, -14, 10)), on=['banco0', 'pagliolo']), 'giacomo': dict(act=nap((-1.33, -.38), 184, -1, (-4, -16, -9)), on=['banco0', 'pagliolo'])}, lights=[light((-2.7, 1.0, 2.6), (-1.3, .05, 1.2), 34, WARM, 1.1), light((-2.4, -1.6, 2.6), (-1.3, .05, 1.2), 22, SKYB, 1.2)], note='ora dormono loro')


def g_8d(t, s):
    return dict(kind='stand', at=(2.18, .02), face=key(t, (1.1, 18), (3.3, 122)), look=glance(t, (2.18, .02, 1.9), (1.0, V(16, 3, 3)), (3.0, V(-1.3, .1, 1.3)), (5.2, V(-1.3, .1, 1.3))), mood={'calmo': 1, 'tenerezza': key(t, (2, .2), (3.6, 1)), 'sorriso': key(t, (3, 0), (5, .5))}, stance=.16, lean=(2, 0, 0),
                hands=dict(l=dict(rel=(.16, .14, -.93)), r=dict(rel=(.16, .14, -.93))))


shot('8d', 'alba', cam((.72, .72, 1.80), (2.18, .04, 1.86), 46, (.86, .64, 1.84), (2.18, .04, 1.90), 52, hand=.25, fstop=2.6), dur=7.6, sail_fn=SAIL8, sun=SUN8, speed=1.2, t0=38,
     cast={'gesu': dict(act=g_8d, ref=5)}, lights=[light((.2, .9, 2.6), (2.2, 0, 1.85), 12, WARM, 1.0)], note='Gesù veglia su di loro')

shot('8e', 'alba', cam((-9.5, 1.6, 4.2), (4, .2, 2.0), 34, (-15, 2.6, 8.4), (6, .4, 1.4), 34, space='segue', hand=.05), dur=13.5, sail_fn=SAIL8, sun=SUN8, speed=1.2, t0=50, vo=[('n11', 1.4), ('n12', 7.2)],
     cast={'pietro': dict(act=lambda t, s: helm(t, s), detail=.35, drape=False), 'gesu': dict(act=lambda t, s: dict(kind='stand', at=(2.2, .05), face=0, look=V(20, 3, 3)), detail=.35, drape=False)}, props=fleet([(14, 26, -4), (30, -22, 6)]),
     post=dict(verse='n12', fade=1.6), note='verso la luce')

BY_ID = {s.id: s for s in SHOTS}
