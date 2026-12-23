"""
Modelli permanenti dei personaggi: forma del corpo e del viso, capelli, colori, abiti, voce.
Nota: la Bibbia non descrive l'aspetto di queste persone. Le scelte qui sotto sono dell'app (uomini della Galilea
del I secolo: pelle olivastra, capelli scuri) e restano le stesse in tutti gli episodi.
"""
from .human import both, macro

GALILEA = (('caucasian', .60), ('african', .16), ('asian', .24))


def face(**k):
    return k


CHARACTERS = {
    'gesu': dict(
        label='Gesù', seed=11,
        shape={
            **macro(gender=1, race=GALILEA, muscle=.55, weight=.42, height=.60, ideal=.80, old=.20),
            'head/head-oval': .35, 'head/head-rectangular': .35,
            **both('eyes/eye-scale-incr', .45), **both('eyes/eye-height2-incr', .25), **both('eyes/eye-corner2-down', .18),
            'eyebrows/eyebrows-trans-forward': .55, 'eyebrows/eyebrows-trans-down': .35,
            'nose/nose-scale-vert-incr': .30, 'nose/nose-hump-incr': .30, 'nose/nose-scale-depth-incr': .25, 'nose/nose-width2-incr': .12, 'nose/nose-point-down': .15,
            **both('cheek/cheek-bones-incr', .45), **both('cheek/cheek-volume-decr', .30),
            'chin/chin-width-incr': .30, 'chin/chin-prominent-incr': .25, 'chin/chin-height-incr': .15,
            'mouth/mouth-scale-horiz-incr': .12, 'mouth/mouth-upperlip-height-decr': .15,
            'neck/neck-scale-horiz-incr': .25,
        },
        style=dict(head=1.06, eyes=1.14, hands=1.04),
        colors=dict(skin='#b27d58', blush='#a9624a', lips='#99564a', shade='#875640', eyes='#7a4c26', hair=('#21140c', '#54331e')),
        hair=dict(kind='long', count=9500, points=22, length=.275, clumps=280, wave=.0105, turns=9, pull=.80, front=.066, recede=.004, part=.004, volume=.017, back=.62),
        beard=dict(count=5200, length=.030, short=.012, clumps=420, pull=.55, wave=.0022, neck=.022, high=-.002),
        brows=dict(thick=1.15, arch=.0035, low=.0045, count=850),
        clothes=dict(tunic='#e2d6bd', mantle='#7a2f25', belt='#6a4a30'),
        mantle={},
    ),
    'pietro': dict(
        label='Pietro', seed=23,
        shape={
            **macro(gender=1, race=GALILEA, muscle=.78, weight=.62, height=.50, ideal=.45, old=.42),
            'head/head-square': .55, 'head/head-fat-incr': .10,
            **both('eyes/eye-scale-incr', .25), 'eyebrows/eyebrows-trans-forward': .8, 'eyebrows/eyebrows-trans-down': .3,
            'nose/nose-volume-incr': .45, 'nose/nose-scale-horiz-incr': .35, 'nose/nose-hump-incr': .25,
            'chin/chin-width-incr': .55, 'chin/chin-jaw-drop-incr': .2, 'neck/neck-scale-horiz-incr': .5,
            'forehead/forehead-scale-vert-incr': .1, **both('cheek/cheek-bones-incr', .3),
        },
        style=dict(head=1.07, eyes=1.10, hands=1.07),
        colors=dict(skin='#a9744f', blush='#a55a42', lips='#8f5245', shade='#7c4d38', eyes='#5a4630', hair=('#2b2019', '#6a5341'), grey=.28),
        hair=dict(kind='curly', count=5200, points=20, length=.060, clumps=420, pull=.70, lift=.9, gravity=.35, messy=.35, curl=.0050, pitch=.017, front=.068, recede=.014, volume=.012, radius=.00021, frizz=.0008),
        beard=dict(count=6200, points=14, length=.052, short=.020, clumps=420, pull=.6, curl=.0032, pitch=.012, neck=.028, high=.004, frizz=.0006),
        brows=dict(thick=1.35, arch=.0032, low=.0015, count=950, length=.0092),
        clothes=dict(tunic='#516073', mantle='#86602f', belt='#3f3024'),
        tunic=dict(sleeve=.55, sleeve_w=.080, hem=.24),
    ),
    'giovanni': dict(
        label='Giovanni', seed=31,
        shape={
            **macro(gender=.94, race=GALILEA, muscle=.42, weight=.38, height=.46, ideal=.75, old=0),
            'head/head-oval': .5, **both('eyes/eye-scale-incr', .7), **both('eyes/eye-height2-incr', .35),
            'nose/nose-scale-horiz-decr': .15, 'nose/nose-hump-incr': .12, 'nose/nose-scale-vert-incr': .1,
            'eyebrows/eyebrows-trans-forward': .25, 'chin/chin-width-incr': .1,
        },
        style=dict(head=1.08, eyes=1.17, hands=1.03),
        colors=dict(skin='#ba855e', blush='#b76a50', lips='#a65f50', shade='#8f5d45', eyes='#5b7050', hair=('#2a180e', '#6b4226')),
        hair=dict(kind='short', count=8200, points=16, length=.080, clumps=300, pull=.80, lift=.75, gravity=.85, messy=.25, wave=.0075, turns=8, front=.063, volume=.018),
        brows=dict(thick=.95, arch=.0042, low=.0030, count=650),
        clothes=dict(tunic='#95583c', mantle='#c9b48c', belt='#54402c'),
        tunic=dict(sleeve=.72, sleeve_w=.080, hem=.20),
    ),
    'andrea': dict(
        label='Andrea', seed=47,
        shape={
            **macro(gender=1, race=GALILEA, muscle=.62, weight=.46, height=.62, ideal=.55, old=.28),
            'head/head-rectangular': .6, **both('eyes/eye-scale-incr', .35),
            'eyebrows/eyebrows-trans-forward': .6, 'nose/nose-scale-vert-incr': .35, 'nose/nose-hump-incr': .55, 'nose/nose-scale-horiz-decr': .1,
            **both('cheek/cheek-volume-decr', .5), **both('cheek/cheek-bones-incr', .5), 'chin/chin-height-incr': .25,
        },
        style=dict(head=1.06, eyes=1.12, hands=1.05),
        colors=dict(skin='#a5714c', blush='#a15a43', lips='#8d5144', shade='#7b4d39', eyes='#5a3a22', hair=('#2c1a10', '#74482a')),
        hair=dict(kind='long', count=8600, points=18, length=.165, clumps=300, pull=.80, wave=.0095, turns=8, front=.066, recede=.008, part=-.018, back=1.15, volume=.016),
        beard=dict(count=4600, length=.020, short=.010, clumps=420, pull=.5, wave=.0015, neck=.020),
        brows=dict(thick=1.2, arch=.003, low=.0045, count=850),
        clothes=dict(tunic='#6b7253', mantle='#b79a68', belt='#46331f'),
        tunic=dict(sleeve=.48, sleeve_w=.075, hem=.30),
    ),
    'giacomo': dict(
        label='Giacomo', seed=59,
        shape={
            **macro(gender=1, race=(('caucasian', .5), ('african', .28), ('asian', .22)), muscle=.7, weight=.5, height=.55, ideal=.6, old=.15),
            'head/head-square': .3, 'head/head-diamond': .25, **both('eyes/eye-scale-incr', .3), **both('eyes/eye-corner2-up', .2),
            'eyebrows/eyebrows-trans-forward': .75, 'eyebrows/eyebrows-angle-down': .35, 'nose/nose-width2-incr': .25, 'nose/nose-hump-incr': .35,
            'chin/chin-width-incr': .4, 'chin/chin-prominent-incr': .3,
        },
        style=dict(head=1.06, eyes=1.10, hands=1.05),
        colors=dict(skin='#96633f', blush='#8f4e38', lips='#80473b', shade='#6b412e', eyes='#3f2a1a', hair=('#0f0b09', '#2c211b')),
        hair=dict(kind='curly', count=5600, points=20, length=.050, clumps=460, pull=.72, lift=.9, gravity=.3, messy=.3, curl=.0042, pitch=.014, front=.064, volume=.012, radius=.00021, frizz=.0007),
        beard=dict(count=6000, length=.024, short=.013, clumps=480, pull=.5, wave=.0015, neck=.024, high=.002),
        brows=dict(thick=1.6, arch=.0020, low=.0055, count=1000, tilt=.004),
        clothes=dict(tunic='#8a7350', mantle='#7a4a34', belt='#2f241b'),
        tunic=dict(sleeve=.36, sleeve_w=.072, hem=.34),
    ),
}
