"""
Tutti i personaggi delle storie: dal loro aspetto nell'app (colori, barba, copricapo, età: src/components/Figures.tsx) al modello completo.
La Bibbia quasi mai descrive l'aspetto delle persone: queste sono scelte dell'app, sempre uguali in ogni episodio.
"""
import colorsys
import json
import zlib
from functools import lru_cache
from pathlib import Path

import numpy as np

from lp.characters import CHARACTERS as PILOTA
from lp.human import both, macro

APP = Path(__file__).resolve().parents[1] / 'out' / 'app.json'
R1 = (('caucasian', .60), ('african', .16), ('asian', .24))
R2 = (('caucasian', .34), ('african', .46), ('asian', .20))


def media(a, b, k):
    """forma a metà fra due"""
    return {x: a.get(x, 0) * (1 - k) + b.get(x, 0) * k for x in {*a, *b}}


CORPI = {
    'uomo': dict(shape=macro(gender=1, race=R1, muscle=.58, weight=.46, height=.56, ideal=.62, old=.18), style=dict(head=1.12, eyes=1.17, hands=1.05), bulk=1.06),
    'robusto': dict(shape=macro(gender=1, race=R1, muscle=.82, weight=.60, height=.60, ideal=.50, old=.22), style=dict(head=1.10, eyes=1.13, hands=1.08), bulk=1.22),
    'vecchio': dict(shape=macro(gender=1, race=R1, muscle=.36, weight=.44, height=.48, ideal=.40, old=.86), style=dict(head=1.14, eyes=1.15, hands=1.06), bulk=.98),
    'giovane': dict(shape=macro(gender=.94, race=R1, muscle=.44, weight=.36, height=.46, ideal=.78, old=0), style=dict(head=1.14, eyes=1.23, hands=1.04), bulk=.94),
    'donna': dict(shape=macro(gender=0, race=R1, muscle=.40, weight=.44, height=.44, ideal=.70, old=.06), style=dict(head=1.14, eyes=1.24, hands=1.0), bulk=.96),
    'vecchia': dict(shape=macro(gender=0, race=R1, muscle=.34, weight=.52, height=.38, ideal=.40, old=.80), style=dict(head=1.15, eyes=1.18, hands=1.02), bulk=1.0),
    'ragazzo': dict(shape=media(macro(age='child', gender=1, race=R1, height=.6), macro(gender=.9, race=R1, muscle=.4, weight=.35, height=.4, ideal=.7), .42), style=dict(head=1.12, eyes=1.24, hands=1.04), bulk=.80),
    'ragazza': dict(shape=media(macro(age='child', gender=0, race=R1, height=.6), macro(gender=.05, race=R1, muscle=.36, weight=.36, height=.4, ideal=.7), .42), style=dict(head=1.12, eyes=1.27, hands=1.0), bulk=.78),
    'bambino': dict(shape=macro(age='child', gender=.8, race=R1, height=.42), style=dict(head=1.12, eyes=1.24, hands=1.05), bulk=.70),
}
# quanto è lunga la tunica e la manica
TUNICHE = {
    'lunga': dict(sleeve=.84, sleeve_w=.088, hem=.075, flare=.17),
    'media': dict(sleeve=.58, sleeve_w=.080, hem=.27, flare=.15),
    'corta': dict(sleeve=.18, sleeve_w=.074, hem=.44, flare=.15),
}
PELLE = {'#c98f63': ('#b98560', '#b0674f', '#a25f50', '#8c5c45'), '#b57b52': ('#a8754f', '#a25c45', '#93544a', '#7c513c'), '#d9a77c': ('#c99570', '#c0745c', '#b4665a', '#9c6a50'),
         '#a86c47': ('#8a5a3a', '#8a4e3a', '#7c463c', '#64402c')}
VOLTI = ['head/head-oval', 'head/head-round', 'head/head-rectangular', 'head/head-square', 'head/head-triangular', 'head/head-diamond', 'head/head-invertedtriangular']
CANON = {   # volti pensati uno per uno per i protagonisti
    'mose': dict(body='vecchio', face={'head/head-rectangular': .55, 'nose/nose-hump-incr': .5, 'nose/nose-scale-vert-incr': .3, 'eyebrows/eyebrows-trans-forward': .7, 'chin/chin-prominent-incr': .3}, eyes='#5a4630', beard=.17),
    'abramo': dict(body='vecchio', face={'head/head-oval': .4, 'nose/nose-scale-vert-incr': .35, 'eyebrows/eyebrows-trans-forward': .5, **both('cheek/cheek-bones-incr', .4)}, eyes='#6b4a2c', beard=.13),
    'elia': dict(body='vecchio', face={'head/head-diamond': .5, 'nose/nose-hump-incr': .7, 'eyebrows/eyebrows-trans-forward': .9, 'eyebrows/eyebrows-angle-down': .3, **both('cheek/cheek-volume-decr', .6)}, eyes='#4a3a26', beard=.15),
    'davide': dict(body='giovane', face={'head/head-oval': .5, **both('eyes/eye-scale-incr', .5), 'nose/nose-scale-vert-decr': .15}, eyes='#7a5a34'),
    'giuseppe': dict(body='giovane', face={'head/head-oval': .55, **both('eyes/eye-scale-incr', .6)}, eyes='#6a4a2a'),
    'paolo': dict(body='uomo', face={'head/head-round': .3, 'nose/nose-hump-incr': .7, 'nose/nose-scale-vert-incr': .3, 'eyebrows/eyebrows-trans-forward': .8}, eyes='#4c3a28'),
    'mariamadre': dict(body='donna', face={'head/head-oval': .7, **both('eyes/eye-scale-incr', .5), 'mouth/mouth-scale-horiz-decr': .1}, eyes='#6a4a2c'),
    'maddalena': dict(body='donna', face={'head/head-oval': .4, 'head/head-diamond': .2, **both('eyes/eye-scale-incr', .5), **both('cheek/cheek-bones-incr', .3)}, eyes='#5c4a2c'),
    'samaritana': dict(body='donna', face={'head/head-diamond': .4, **both('eyes/eye-scale-incr', .45), **both('eyes/eye-corner2-up', .2), 'nose/nose-hump-incr': .2}, eyes='#5a3d20'),
    'rut': dict(body='donna', face={'head/head-round': .4, **both('eyes/eye-scale-incr', .55)}, eyes='#6d4d2a'),
    'ester': dict(body='donna', face={'head/head-oval': .6, **both('eyes/eye-scale-incr', .6), **both('eyes/eye-corner2-up', .25)}, eyes='#4f6a4a'),
    'golia': dict(body='robusto', face={'head/head-square': .9, 'eyebrows/eyebrows-trans-forward': 1.0, 'eyebrows/eyebrows-angle-down': .6, 'nose/nose-volume-incr': .8, 'chin/chin-width-incr': .9, 'neck/neck-scale-horiz-incr': 1.0}, eyes='#3a2a1c', scale=1.62),
    'zaccheo': dict(body='uomo', face={'head/head-round': .8, 'nose/nose-volume-incr': .4, **both('cheek/cheek-volume-incr', .5), **both('eyes/eye-scale-incr', .4)}, eyes='#5a4a2a', scale=.89),
    'giona': dict(body='uomo', face={'head/head-triangular': .3, 'nose/nose-scale-vert-incr': .3, **both('eyes/eye-scale-incr', .4)}, eyes='#5a4a34'),
    'daniele': dict(body='uomo', face={'head/head-oval': .5, 'nose/nose-hump-incr': .3}, eyes='#4a3522'),
    'giobbe': dict(body='vecchio', face={'head/head-rectangular': .3, **both('cheek/cheek-volume-decr', .5), 'eyebrows/eyebrows-angle-up': .3}, eyes='#5a4a3a'),
    'sadrac': dict(body='robusto', face={'head/head-square': .55, 'nose/nose-hump-incr': .4, 'eyebrows/eyebrows-trans-forward': .7, 'chin/chin-width-incr': .4}, eyes='#4a3420'),
    'mesac': dict(body='giovane', face={'head/head-round': .7, 'nose/nose-volume-incr': .35, **both('cheek/cheek-volume-incr', .4), **both('eyes/eye-scale-incr', .3)}, eyes='#3a281a'),
    'abednego': dict(body='uomo', face={'head/head-rectangular': .6, 'nose/nose-scale-vert-incr': .5, **both('cheek/cheek-bones-incr', .5)}, eyes='#6a5030', beard=.045),
    'angelo': dict(body='giovane', face={'head/head-oval': .7, **both('eyes/eye-scale-incr', .6), 'nose/nose-scale-horiz-decr': .2}, eyes='#5a7a94'),
}
# personaggi che esistono solo nei cartoni: stessa persona vestita diversamente, o comparse che nel disegno dell'app erano uguali fra loro
DI_SCENA = {
    'giuseppeservo': dict(robe='#b59b74', skin='#d9a77c', hair='#4a3020', head='hair', s=.92, belt='#5a4030'),                       # dopo che i fratelli gli hanno tolto la veste
    'sadrac': dict(robe='#b08a5a', skin='#c98f63', hair='#2e2018', head='hair', beard='short', s=.95, belt='#7a2f2a'),
    'mesac': dict(robe='#5a8a7a', skin='#a86c47', hair='#2a1c14', head='curly', s=.93, belt='#4a3326'),
    'mosegiovane': dict(robe='#8a6a94', skin='#c98f63', hair='#2e2018', head='hair', beard='short', s=.98, belt='#c49a52', mantle='#c49a52'),                 # quando fugge dall'Egitto
    'estergiovane': dict(robe='#7f9a86', skin='#d9a77c', hair='#3b2a1e', head='long', dress=True, s=.93, belt='#c9a05a'),                                  # prima di diventare regina
    'auriga': dict(robe='#efe6d0', skin='#a86c47', hair='#2a1c14', head='cloth', headc='#3d78a8', s=.95, belt='#d9a23a'),                                   # l'egiziano sul carro da guerra
    'abednego': dict(robe='#8a5a7a', skin='#d9a77c', hair='#5a3a24', head='turban', headc='#c9b48a', beard='short', s=.90, belt='#3f3a5a'),
}
ALIAS = {'mosegiovane': 'mose', 'estergiovane': 'ester', 'giuseppeservo': 'giuseppe', 'giobbemalato': 'giobbe', 'giacobbevecchio': 'giacobbe', 'davideuomo': 'davide', 'davidere': 'davide', 'giuseppere': 'giuseppe', 'figliostracci': 'figlio', 'mardocheosacco': 'mardocheo', 'giacobbezoppo': 'giacobbe',
         'mefibambino': 'mefibosheth', 'samuelegiovane': 'samuele', 'isaccogiovane': 'isacco'}


def misto(a, b, k):
    f = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)])
    return '#' + ''.join(f'{int(np.clip(x, 0, 255)):02x}' for x in f(a) * (1 - k) + f(b) * k)


def vivo(h, sat=.98, val=.84):
    """i colori piatti dei disegni diventano tinture di stoffa: un poco più piene"""
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))
    a, s, v = colorsys.rgb_to_hsv(r, g, b)
    r, g, b = colorsys.hsv_to_rgb(a, min(1, s * sat), min(1, v * val))
    return f'#{int(r * 255):02x}{int(g * 255):02x}{int(b * 255):02x}'


@lru_cache(None)
def app():
    A = json.loads(APP.read_text())
    A['looks'].update(DI_SCENA)
    return A


def corpo_di(name, L):
    c = CANON.get(name, {}).get('body')
    if c:
        return c
    s = L.get('s', 1.0)
    if L.get('dress') and not L.get('wings') and not L.get('glow'):
        return 'ragazza' if s < .8 else 'vecchia' if L.get('hair') == '#e9e4da' else 'donna'
    if s < .6:
        return 'bambino'
    if s < .82 and name != 'zaccheo':
        return 'ragazza' if L.get('head') == 'long' else 'ragazzo'
    if L.get('hair') == '#e9e4da' or L.get('beardc') in ('#e9e4da', '#d8d0c2'):
        return 'vecchio'
    if L.get('armor') or s > 1.05:
        return 'robusto'
    if not L.get('beard') and s < .99 or L.get('wings') or L.get('glow'):
        return 'giovane'
    return 'uomo'


def scheda(name):
    """la scheda completa di un personaggio: forma, colori, capelli, barba, abiti"""
    if name == 'gesu_croce':                        # sulla croce: la sola tunica chiara, senza mantello (le vesti gli furono tolte)
        s = dict(scheda('gesu'))
        s['clothes'] = dict(s['clothes'], mantle=None, robe='#eee8da')
        return s
    if name.startswith('folla'):
        L = FOLLA[int(name[5:]) % len(FOLLA)]
    else:
        L = app()['looks'][name]
    base_name = ALIAS.get(name, name)
    seed = zlib.crc32(base_name.encode()) % 100000
    r = np.random.default_rng(seed)
    body = corpo_di(name, L)
    B = CORPI[body]
    can = CANON.get(base_name, {})
    donna, piccolo = body in ('donna', 'vecchia', 'ragazza'), body in ('ragazzo', 'ragazza', 'bambino')
    # --- volto: una forma generale, poi naso, mento, guance, occhi un poco diversi per ognuno
    f = {}
    if can.get('face'):
        f.update(can['face'])
    else:
        a, b = r.choice(len(VOLTI), 2, replace=False)
        f[VOLTI[a]], f[VOLTI[b]] = r.uniform(.25, .7), r.uniform(.0, .35)
        k = .45 if donna or piccolo else 1.0
        pm = lambda n, i, d, m: f.__setitem__(f'{n}-{i}' if (x := r.normal(0, m)) > 0 else f'{n}-{d}', min(abs(x), 1.0))
        pm('nose/nose-scale-vert', 'incr', 'decr', .30)
        pm('nose/nose-scale-horiz', 'incr', 'decr', .28)
        f['nose/nose-hump-incr'] = abs(r.normal(.2, .30)) * k
        f['nose/nose-volume-incr'] = max(0, r.normal(.10, .30)) * k
        pm('chin/chin-width', 'incr', 'decr', .35 * k)
        f['chin/chin-prominent-incr'] = max(0, r.normal(.1, .25)) * k
        f['eyebrows/eyebrows-trans-forward'] = max(0, r.normal(.45, .3)) * k
        x = r.normal(0, .35)
        f.update(both('cheek/cheek-bones-incr', max(0, x)))
        f.update(both('cheek/cheek-volume-incr' if x < 0 else 'cheek/cheek-volume-decr', min(.6, abs(x))))
        f.update(both('eyes/eye-scale-incr', r.uniform(.2, .6)))
        x = r.normal(0, .22)
        f.update(both('eyes/eye-corner2-up' if x > 0 else 'eyes/eye-corner2-down', abs(x)))
    # --- colori
    sk, bl, lp, sh = PELLE.get(L.get('skin', '#c98f63'), PELLE['#c98f63'])
    if name in ('lebbroso', 'lazzaro', 'lottatore', 'quarto'):
        sk, bl, lp, sh = {'quarto': ('#e2bc98', '#d99a78', '#c98470', '#c09070')}.get(name, ('#c6ab92', '#b89080', '#a07a70', '#96785f'))
    j = r.uniform(-.10, .10)
    sk = misto(sk, '#5a3a24' if j < 0 else '#e0b08a', abs(j))
    hc = L.get('hair', '#3b2a1e') if not (L.get('beardc') and L.get('head') in ('bald', 'turban', 'cloth') and not donna) else L['beardc']
    bianco = hc in ('#e9e4da', '#d8d0c2')
    hair = ('#8d877c', '#efeae0') if bianco else (misto(hc, '#000000', .52), misto(hc, '#c08a50', .24))
    colors = dict(skin=sk, blush=bl, lips=lp if not donna else misto(lp, '#b4524c', .4), shade=sh, eyes=can.get('eyes') or ['#5a3d22', '#4a331e', '#6b4a28', '#3f2c1c', '#6d5a34'][r.integers(5)], hair=hair, grey=.35 if not bianco and body == 'vecchio' else 0.0)
    head = L.get('head', 'hair')
    coperto = head in ('cloth', 'veil', 'turban', 'helmet', 'mitre')
    # --- capelli
    if donna:
        hs = dict(kind='long', length=.30 if not coperto else .085, back=.7 if not coperto else 1.5, volume=.016 if not coperto else .001, wave=.008, front=.066, part=.0, locks=1150 if not coperto else 700, width=.0056)
        if body == 'ragazza' and not coperto:
            hs.update(length=.24)
    elif head == 'long':
        hs = dict(kind='long', length=.26, back=.62, volume=.017, wave=.010, front=.066, recede=.004, part=.004)
    elif head == 'curly' or (head in ('crown',) and r.random() < .5):
        hs = dict(kind='curly', length=float(r.uniform(.045, .062)), curl=float(r.uniform(.0042, .0052)), pitch=.016, lift=.9, gravity=.35, messy=.35, volume=.012, front=.066, recede=.006)
    elif head == 'bald':
        hs = dict(kind='short', length=.040, volume=.008, bald=1.0, lift=.35, gravity=.9, front=.066, locks=900)
    else:
        l = float(r.uniform(.055, .085)) if not coperto else .055
        hs = dict(kind='short', length=l, lift=.70 if not coperto else .15, gravity=.85, messy=float(r.uniform(.18, .34)), wave=.006, turns=8, volume=.015 if not coperto else .002, front=float(r.uniform(.060, .070)), recede=0 if body != 'vecchio' else .016, locks=1300 if not coperto else 800)
    if name == 'angelo':
        hs = dict(kind='long', length=.17, back=.75, volume=.018, wave=.012, turns=11, front=.064, part=.01, locks=1150)
        colors['hair'] = ('#7d5a2e', '#d9b06a')
    hs['sotto'] = head if coperto else None
    # --- barba
    bs = None
    if L.get('beard'):
        lungo = L['beard'] == 'long'
        ln = can.get('beard') or (float(r.uniform(.10, .15)) if lungo else float(r.uniform(.018, .034)))
        bs = dict(length=ln, short=.020 if lungo else .012, wave=.004 if lungo else .002, neck=.026, high=.002, width=.0030 if lungo else .0021, pull=.7 if lungo else .5, locks=1250)
        if r.random() < .3 and not lungo:
            bs.update(curl=.0028, pitch=.011)
    brows = dict(thick=float(r.uniform(.95, 1.35)) * (.62 if donna else .8 if piccolo else 1.0), arch=.0058 if donna else .0035, low=.001 if donna else .0035, count=700)
    # --- abiti
    lungo = L.get('dress') or body in ('vecchio', 'donna', 'vecchia', 'ragazza') or head in ('crown', 'mitre', 'turban') or name in ('gesu', 'giuseppere')
    tg = 'corta' if L.get('armor') or body == 'ragazzo' and r.random() < .0 else 'lunga' if lungo else 'media'
    ab = dict(tunica=tg, robe=vivo(L['robe']), belt=L.get('belt') or ['#5a4030', '#6e5236', '#463626'][r.integers(3)], mantle=vivo(L['mantle']) if L.get('mantle') else None, stripes=L.get('stripes'),
              head=head, headc=vivo(L['headc'], .95, .92) if L.get('headc') and head in ('cloth', 'veil', 'turban', 'mitre') else L.get('headc'), armor=bool(L.get('armor')), wings=bool(L.get('wings')), glow=bool(L.get('glow')))
    regale = head in ('crown', 'tiara') or L.get('armor') or name in ('pilato', 'faraone', 'giuseppere')
    ab['kind'] = 'manto' if regale else 'mantello'
    P = PILOTA.get(name)
    spec = dict(shape={**B['shape'], **f}, style=dict(B['style']), seed=seed, colors=colors, hair=hs, beard=bs, brows=brows, tunic=dict(TUNICHE[tg]), body=body, clothes=ab, scale=can.get('scale', {'eliab': 1.06}.get(name, 1.0)), bulk=B['bulk'],
                rosy=1.5 if donna or piccolo else 1.0, legs=.62 if tg == 'corta' else .46)
    if P:      # i protagonisti dell'episodio pilota mantengono il volto già scelto
        v = {k: x for k, x in P['shape'].items() if not k.startswith('macrodetails')}
        spec['shape'] = {**B['shape'], **v}
        spec['colors'] = {**colors, **{k: x for k, x in P['colors'].items() if k != 'grey'}, 'grey': P['colors'].get('grey', 0) * .5}
        spec['hair'] = {k: x for k, x in P['hair'].items() if k not in ('count', 'points', 'clumps', 'radius', 'frizz')}
        if P.get('beard'):
            spec['beard'] = {k: x for k, x in P['beard'].items() if k not in ('count', 'points', 'clumps', 'frizz')}
        spec['brows'] = {k: x for k, x in P['brows'].items() if k != 'count'}
        ab['robe'], ab['belt'] = P['clothes']['tunic'], P['clothes']['belt']
        if ab['mantle']:
            ab['mantle'] = P['clothes']['mantle']
    return spec


def _f(robe, **k):
    return dict(dict(robe=robe, skin='#c98f63', hair='#3b2a1e', head='cloth', headc='#e8dcc4', beard='short'), **k)


FOLLA = [
    _f('#8a7a5a'), dict(robe='#7a5a6a', skin='#d9a77c', hair='#3b2a1e', head='veil', headc='#efe4cf', dress=True), _f('#5a6a7a', head='hair'),
    dict(robe='#6a7a5a', skin='#d9a77c', hair='#3b2a1e', head='veil', headc='#d8cdb5', dress=True), _f('#6a5a4a', hair='#e9e4da', beard='long', beardc='#e9e4da'), _f('#9a5a3f', headc='#c8bc9a'),
    dict(robe='#7a8a9a', skin='#d9a77c', hair='#4a3020', head='hair', s=.86), dict(robe='#a07a4a', skin='#b57b52', hair='#3b2a1e', head='veil', headc='#e8d8c0', dress=True),
]
