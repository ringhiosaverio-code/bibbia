"""
L'operatore: divide ogni scena in inquadrature brevi e diverse (campo lungo, gruppo, mezza figura, primo piano, di spalle, dettaglio, carrellata…),
sceglie dove mettere la macchina e la prova davvero: se il volto è coperto, troppo scuro o fuori campo, passa alla posizione successiva.
"""
import re

import numpy as np

from lp.act import ease, noise

from . import attore, cose as C, geo as G
from .scena import Persona, V

AL = 20.25                       # altezza del fotogramma 16:9 su un sensore largo 36 mm
# quanto è grande, e dov'è il centro, ciò che accade a un oggetto
INGOMBRO = {'mura': ((0, 10, 3.0), 7.5), 'casaroccia': ((0, 2.6, 1.85), 1.8), 'casarena': ((0, 2.4, .9), 1.7), 'crocifissi': ((0, 9.2, 3.4), 3.3), 'spine': ((0, 0, .3), .7), 'uccelli': ((0, 0, .15), .9), 'pietratomba': ((0, 0, 1.1), 1.7), 'altare': ((0, 0, .9), 1.5), 'fuococielo': ((0, 0, 2.6), 3.2), 'acque': ((0, 10, 2.6), 6.4), 'carrifuoco': ((0, 15.5, 2.6), 5.4), 'pescione': ((-1.5, 0, .15), 4.1), 'porta': ((0, 0, 1.2), 1.5), 'catene': ((0, 0, .5), .7), 'barca': ((0, 0, 1.5), 3.2),
            'nave': ((0, 0, 3.0), 6.6), 'arcanoe': ((0, 0, 3.5), 9.0), 'carro': ((0, 0, 1.2), 2.4), 'leone': ((0, 0, .7), 1.1), 'pecora': ((0, 0, .45), 1.1), 'montone': ((0, 0, .5), .9), 'maiale': ((0, 0, .4), 1.0), 'leonessa': ((0, 0, .7), 1.2), 'cavallo': ((0, 0, .95), 1.6), 'cavaliere': ((0, 0, 1.2), 2.2), 'roveto': ((0, 0, .85), 1.0), 'asino': ((0, 0, .75), 1.2), 'bue': ((0, 0, .8), 1.5), 'cammello': ((0, 0, 1.2), 2.0), 'pesci': ((0, .8, .4), 1.1), 'colomba': ((0, 0, 1.25), 1.0),
            'gloria': ((0, 14, 7.5), 8.0), 'nuvola': ((0, 3.2, 3.6), 4.4), 'stella': ((0, 0, 0), 0), 'arca': ((0, 0, .5), 1.4), 'bara': ((0, 0, .2), 1.4), 'calato': ((0, .35, 1.6), 1.7), 'mangiatoia': ((0, 0, .5), .75), 'statua': ((0, 0, 2.6), 3.2),
            'brace': ((0, 0, .3), .75), 'pietre': ((0, .5, .5), 1.2), 'ceste': ((0, .3, .3), 1.9), 'cuore': ((0, .35, 1.9), .5), 'covone': ((0, 0, .5), .9), 'trono': ((0, 0, .9), 1.3), 'lettere': ((0, 3, 1), 3), 'vaso': ((0, 0, .35), .6), 'orcio': ((0, 0, .25), .5)}
# la luce che sfolgora (la via di Damasco) si inquadra come un fatto; quella lieve no
INGOMBRO['sfolgorio'] = ((0, 0, 1.4), 2.3)


def tipo_di(c):
    return 'sfolgorio' if getattr(c, 'forte', False) else c.q.chi


# parole del racconto → persone
NOMI = {'gesu': 'gesù|signore|maestro|cristo', 'samaritana': 'donna|samaritana', 'folla': 'folla|gente|tutti|popolo|folle|uomini|città|compaesani', 'discepolo': 'discepoli', 'discepolo2': 'discepoli', 'pietro': 'pietro|simone', 'mariamadre': 'maria', 'giuseppesposo': 'giuseppe',
        'maddalena': 'maria|maddalena', 'vedova': 'vedova|madre|donna', 'figlio': 'figlio|ragazzo|giovane', 'figliostracci': 'figlio', 'padre': 'padre', 'maggiore': 'maggiore|fratello', 'davideuomo': 'davide', 'davidere': 'davide|re', 'giuseppere': 'giuseppe', 'isaccogiovane': 'isacco|figlio|ragazzo',
        'samuelegiovane': 'samuele|ragazzo|bambino', 'eli': 'eli|sacerdote', 'angelo': 'angelo|angeli', 'soldato': 'soldati|guardie|soldato', 'nemico': 'nemici', 'servo': 'servo|servi', 'faraone': 'faraone', 'golia': 'golia|gigante|filisteo', 'saul': 'saul|re', 'ragazza': 'figlia|ragazza|fanciulla|bambina',
        'emorroissa': 'donna', 'quarto': 'quarto', 'giovane': 'giovani|tre', 'giovane2': 'giovani|tre', 'giovane3': 'giovani|tre', 'sadrac': 'sadrac|giovani|tre', 'mesac': 'mesac|meshac|giovani|tre', 'abednego': 'abed|giovani|tre', 'giuseppeservo': 'giuseppe', 'mefibambino': 'mefibosheth|bambino', 'giacobbezoppo': 'giacobbe', 'giacobbevecchio': 'giacobbe', 'giobbemalato': 'giobbe', 'lottatore': 'uomo|lotta', 'mardocheosacco': 'mardocheo'}


# cose che, quando il racconto le nomina, meritano un'inquadratura
CHIAMATE = {'sfolgorio': 'luce', 'crocifissi': 'croc', 'spine': 'spine', 'uccelli': 'uccelli', 'carro': 'carr|cavalier|esercito|egizian', 'mangiatoia': 'mangiatoia|bambino|fanciullo|figlio', 'statua': 'statua|immagine|oro', 'montone': 'montone', 'pecora': 'pecor|gregg', 'maiale': 'porci|maiali', 'ceste': 'cest|panier|pezzi',
            'altare': 'altare', 'arca': 'arca', 'arcanoe': 'arca', 'nave': 'nave', 'stele': 'pietra', 'cisterna': 'cisterna|fossa', 'bara': 'bara|morto', 'colomba': 'colomba', 'pesci': 'pesci', 'brace': 'brace|fuoco'}
STESI = {'lie', 'sleep', 'fallen', 'full'}
alato = lambda p: bool(p.att.spec.get('clothes', {}).get('wings'))                 # di spalle le ali coprirebbero tutto
# pose che, viste di spalle, coprono chi parla
BRACCIA = {'raise', 'praise', 'dance', 'kneelraise', 'sitraise', 'fear', 'call', 'hug', 'touch', 'reach', 'bow', 'prostrate', 'lie', 'sleep', 'fallen', 'kneelweep', 'sitweep', 'weep', 'bless', 'fight', 'shout', 'sling', 'throw'}
PIANTO = {'weep', 'kneelweep', 'sitweep'}
P_norm = lambda v: v / (np.linalg.norm(v) + 1e-9)
# se un taglio non riesce, quali provare
ALTRI = {'mezza': ('gruppo', 'primo', 'alto'), 'primo': ('mezza', 'gruppo', 'basso'), 'primissimo': ('primo', 'mezza', 'basso'), 'spalla': ('primo', 'mezza', 'gruppo'), 'gruppo': ('mezza', 'totale'), 'totale': ('gruppo', 'mezza'), 'alto': ('mezza', 'gruppo'),
         'basso': ('primo', 'gruppo', 'mezza'), 'dietro': ('mezza', 'gruppo'), 'carrellata': ('gruppo', 'mezza'), 'evento': ('totale', 'gruppo'), 'dettaglio': ('primo', 'mezza')}


def az_el(d):
    d = np.asarray(d, float)
    return float(np.degrees(np.arctan2(d[1], d[0]))), float(np.degrees(np.arctan2(d[2], np.hypot(d[0], d[1]))))


def ruota(a, b, m):
    """porta l'angolo a verso b, al massimo di m gradi"""
    d = (b - a + 180) % 360 - 180
    return a + np.clip(d, -m, m)


class Operatore:
    def __init__(self, regia):
        self.R, self.gl = regia, regia.gl
        self.r = np.random.default_rng(regia.seme + 11)
        self.ultimi = []                 # (scena, tipo, soggetto) delle ultime inquadrature del cartone
        self.giri = {}                   # quante volte è già stato ripreso ognuno: ogni volta si cambia lato e altezza

    # --- le inquadrature --------------------------------------------------------------------------------------------
    def tratti(self, S):
        """la scena divisa nei punti dove è naturale staccare: chi parla, le frasi del racconto, chi entra ed esce"""
        T = []
        E = S.eventi
        for k, e in enumerate(E):
            a = S.t0 if k == 0 else T[-1]['b']
            b = S.t1 if k == len(E) - 1 else (e['t1'] + E[k + 1]['t0']) / 2 + (.06 if E[k + 1]['tipo'] == 'dice' else .12)
            T.append(dict(a=a, b=b, e=e))
        if not T:
            T = [dict(a=S.t0, b=S.t1, e=dict(tipo='narra', t0=S.t0, t1=S.t1))]
        # entrate, uscite e fatti che cambiano la scena: stacco obbligato
        forti = set()
        for q in S.voci:
            for x in (q.t, q.h):
                if x is not None and S.t0 + .8 < x < S.t1 - .8:
                    if q.chi in ('luce', 'stella', 'vento') or q.t_proprio:
                        continue
                    forti.add(round(x, 3))
        cues = [c for c in S.sc['cues'] if S.t0 + 1.2 < c < S.t1 - 1.2]
        fatti = [c.q.t for c in S.cose if c.q.t is not None and c.q.t_proprio and c.q.chi != 'pescione' and S.t0 + 1.0 < c.q.t < S.t1 - 1.0]
        out = []
        for s in T:
            p = {s['a'], s['b']}
            p |= {x for x in forti if s['a'] + .7 < x < s['b'] - .7}
            if s['e']['tipo'] == 'narra':
                for c in cues:
                    if s['a'] + 1.7 < c < s['b'] - 1.7:
                        p.add(c - .10)
                for f in fatti:
                    if s['a'] + 1.6 < f < s['b'] - 1.6:
                        p = {x for x in p if x in (s['a'], s['b']) or x in forti or not (f - 1.9 < x < f + 2.2)} | {f - .9}
            p = sorted(p)
            # niente pezzi troppo corti: si uniscono al vicino
            k = 1
            while k < len(p) - 1:
                if (p[k] - p[k - 1] < 2.1 or p[k + 1] - p[k] < 2.1) and p[k] not in forti:
                    p.pop(k)
                else:
                    k += 1
            # niente pezzi troppo lunghi
            q = [p[0]]
            for x in p[1:]:
                n = int(np.ceil((x - q[-1]) / (6.4 if s['e']['tipo'] == 'narra' else 6.0)))
                a = q[-1]
                for i in range(1, n):
                    q.append(a + (x - a) * i / n + float(self.r.uniform(-.25, .25)))
                q.append(x)
            for a, b in zip(q[:-1], q[1:]):
                out.append(dict(a=a, b=b, e=s['e'], parte=(q.index(a), len(q) - 1)))
        # accosta i pezzetti
        k = 0
        while k < len(out):
            if out[k]['b'] - out[k]['a'] < 1.15 and len(out) > 1:
                if k + 1 < len(out):
                    out[k + 1]['a'] = out[k]['a']
                else:
                    out[k - 1]['b'] = out[k]['b']
                out.pop(k)
            else:
                k += 1
        return out

    def nominati(self, S, a, b):
        """le persone nominate nel racconto fra a e b"""
        cu = S.sc['cues']
        fr = S.sc['frasi']
        txt = ' '.join(f for f, c, d in zip(fr, cu, cu[1:] + [S.t1]) if c < b - .3 and d > a + .3).lower()
        o = []
        for p in S.persone:
            if p.a > b - .5 or p.b < a + .5:
                continue
            n = 'folla' if p.folla else p.nome
            m = re.search(r'\b(' + NOMI.get(n, n) + r')', txt)
            if m:
                o.append((m.start(), p))
        o.sort(key=lambda x: x[0])
        return [p for _, p in o]

    def sequenza(self, S, nuovo):
        """che tipo di inquadratura, e su chi, per ogni tratto"""
        T = self.tratti(S)
        viv = lambda a, b: [p for p in S.persone if p.a < b - .4 and p.b > a + .4]
        sin = lambda P_: [p for p in P_ if not p.folla]
        out = []
        detti = {}
        viste = {id(c) for c in S.cose if c.q.t_proprio}
        mostrati = set()
        giro = int(self.r.integers(0, 4))
        for k, s in enumerate(T):
            a, b, e = s['a'], s['b'], s['e']
            m = (a + b) / 2
            P = viv(a, b)
            prima = .9 if k and T[k - 1]['e']['tipo'] == 'dice' else .2             # ciò che accade mentre qualcuno finisce di parlare si vede subito dopo
            muta = e['tipo'] == 'dice' and not e.get('persone')                          # una voce che non si vede: ciò che dice può accadere davanti a noi
            fatti = [c for c in S.cose if c.q.t is not None and id(c) not in mostrati and a - prima < c.q.t < b - .6 and tipo_di(c) in INGOMBRO and c.q.chi != 'stella'] if e['tipo'] == 'narra' or muta else []
            mostrati |= {id(c) for c in fatti}
            if not fatti and e['tipo'] == 'narra' and b - a > 1.9 and not (k == 0 and nuovo and len(T) > 1 and not any(c.q.chi == 'carro' for c in S.cose)):
                txt = ' '.join(f for f, c0, c1 in zip(S.sc['frasi'], S.sc['cues'], S.sc['cues'][1:] + [S.t1]) if c0 < b - .3 and c1 > a + .3).lower()
                fatti = [c for c in S.cose if tipo_di(c) in CHIAMATE and tipo_di(c) in INGOMBRO and id(c) not in viste and (c.q.t is None or c.q.t < a + .3) and (c.q.h is None or c.q.h > b - .3) and re.search(r'\b(' + CHIAMATE[tipo_di(c)] + ')', txt)][:1]
                viste |= {id(c) for x in fatti for c in S.cose if c.q.chi == x.q.chi}
            q = dict(scena=S.i, a=a, b=b)
            if e['tipo'] == 'dice' and e.get('persone'):
                c = e['persone'][0]
                d = c.compagno()
                d = d if isinstance(d, Persona) and d.a < b and d.b > a else None
                n = detti.get(c.nome, 0)
                detti[c.nome] = n + 1
                i, tot = s['parte']
                if e['chi'] == 'folla':
                    q.update(tipo='gruppo', chi=e['persone'])
                elif i > 0 and tot >= 3 and i == tot - 2 and d is not None and b - a < 4.5:
                    q.update(tipo='primo', chi=[d], reazione=True)
                elif i == 0 and tot > 1:
                    q.update(tipo=('spalla' if d is not None and np.linalg.norm(d.casa[:2] - c.casa[:2]) < 4 and n % 2 == 0 else 'mezza'), chi=[c, d] if d is not None else [c])
                else:
                    q.update(tipo=['primo', 'mezza', 'primo', 'primissimo'][(n + giro) % 4] if tot == 1 else 'primo', chi=[c])
            elif e['tipo'] == 'dice' and not fatti:         # una voce che non si vede (Dio, dal cielo): guardiamo chi ascolta
                x = sin(P) or P
                i = s['parte'][0]
                q.update(tipo=['alto', 'primo', 'basso', 'mezza'][(i + giro) % 4] if x else 'totale', chi=x[:1])
                rov = next((j for j, c in enumerate(S.cose) if tipo_di(c) in ('roveto', 'crocifissi', 'sfolgorio')), None)
                croce = rov is not None and S.cose[rov].q.chi == 'crocifissi'
                if rov is not None and (i % 2 == 0 or croce):  # la voce viene dal pruno (o dalla croce): si guarda là, con chi ascolta davanti o da solo
                    q.update(tipo='evento', chi=x[:1] if not croce and (i // 2 + S.i) % 2 == 0 else [], cosa=rov)
                    if croce and e['chi'] == 'gesu':          # parla Gesù: la sua croce da vicino
                        q['vicino'] = True
            elif fatti:
                q.update(tipo='evento', chi=[] if fatti[0].q.chi == 'crocifissi' else (sin(P) or P)[:2], cosa=S.cose.index(fatti[0]))
            elif (tocco := next((p for p in sin(P) if any(n == 'touch' and tp is not None and a - .3 < tp < b - .5 for n, tp in p.q.pose)), None)) is not None:
                d = tocco.compagno()                        # la mano che tocca il mantello: si vede da vicino
                q.update(tipo='mezza', chi=[tocco] + ([d] if isinstance(d, Persona) and d.a < b and d.b > a else []), profilo=True)
            elif not P:
                bei = [i for i, c in enumerate(S.cose) if tipo_di(c) in INGOMBRO]
                corrono = [i for i in bei if S.cose[i].q.chi in ('cavaliere', 'carro')]
                q.update(tipo='evento' if bei and (k % 2 == 0 or corrono) else 'totale', chi=[], cosa=(corrono or bei or [None])[(k // 1 if corrono else 0) % max(1, len(corrono or bei))])
            else:
                N = self.nominati(S, a, b)
                cam = [p for p in P if p.path is not None and p.path.ta < b - .8 and p.path.tb > a + .8]
                if k == 0 and nuovo:
                    q.update(tipo='totale', chi=P)
                else:
                    g = sin(N) or N
                    if g:
                        x = g[(k + giro) % len(g)]
                    else:
                        z = sin(P) or P
                        x = z[(k + giro) % len(z)]
                    ub = [u[2] for u in self.ultimi[-2:]]
                    if len(ub) == 2 and ub[0] == ub[1] == x.nome:                 # da troppo sulla stessa persona: vediamo chi ascolta
                        z = [p for p in sin(P) if p is not x and p.nome != x.nome]
                        x = min(z, key=lambda p: np.linalg.norm(p.casa[:2] - x.casa[:2])) if z else x
                    v = x.misura(m)
                    if x in cam and v['v'] > .25:
                        t = ['carrellata', 'dietro', 'mezza', 'carrellata'][(k + giro) % 4]
                    elif x.folla:
                        t = ['gruppo', 'mezza', 'primo'][(k + giro) % 3]
                    elif v['posa'] in ('kneel', 'pray', 'weep', 'kneelweep', 'sitweep', 'sad', 'bow', 'prostrate', 'sleep', 'lie', 'fallen', 'kneelraise', 'raise', 'sitraise', 'beg'):
                        t = ['mezza', 'primo', 'alto', 'basso'][(k + giro) % 4]
                        if v['posa'] in ('bow', 'prostrate', 'lie', 'sleep', 'fallen') and t in ('basso', 'primo'):
                            t = 'alto'
                    else:
                        t = ['mezza', 'gruppo', 'primo', 'spalla', 'mezza', 'dietro'][(k + giro) % 6]
                    if k == 0 and t in ('primo', 'dietro', 'spalla') and len(P) > 1:
                        t = 'gruppo'
                    d = x.compagno()
                    q.update(tipo=t, chi=[x] + ([d] if isinstance(d, Persona) and d.a < b and d.b > a else []))
                    if t == 'gruppo':
                        q['chi'] = [x] + [p for p in P if p is not x]
                    if t == 'spalla' and len(q['chi']) < 2:
                        q['tipo'] = 'mezza'
                    if t == 'dietro' and alato(x) or t == 'spalla' and len(q['chi']) > 1 and alato(q['chi'][1]):
                        t = q['tipo'] = 'mezza'
                    if t == 'dietro' and len(P) > 1 and x not in cam:             # di spalle solo se davanti c'è qualcuno da vedere
                        w = V(np.cos(np.radians(v['rot'])), np.sin(np.radians(v['rot'])))
                        if not any(p is not x and np.dot(p.casa[:2] - x.casa[:2], w) > .4 for p in P):
                            q['tipo'] = 'gruppo'
                            q['chi'] = [x] + [p for p in P if p is not x]
            # mai due volte di seguito la stessa inquadratura
            u = self.ultimi[-1] if self.ultimi else None
            me = q['chi'][0].nome if q['chi'] else ''
            if u and u[1] == q['tipo'] and (u[2] == me or q['tipo'] in ('gruppo', 'totale')) and q['tipo'] not in ('evento',) and not (k == 0 and nuovo):
                q['tipo'] = {'primo': 'mezza', 'mezza': 'primo', 'gruppo': 'mezza', 'totale': 'gruppo', 'carrellata': 'mezza', 'dietro': 'mezza', 'spalla': 'primo', 'alto': 'primo', 'basso': 'primo', 'primissimo': 'mezza'}[q['tipo']]
            out.append(q)
            self.ultimi.append((S.i, q['tipo'], me))
        return out

    # --- dove sta la macchina ------------------------------------------------------------------------------------------
    def proposte(self, S, q):
        """posizioni possibili, dalla più bella alla più sicura"""
        t = (q['a'] + q['b']) / 2
        P = q['chi']
        tipo = q['tipo']
        r = self.r
        inter = S.L.interno
        out = []
        verso_noi = -90.0

        def add(tipo, h, lens, az, el, **k):
            out.append(dict(tipo=tipo, h=h, lens=lens, az=float(az), el=float(el), **k))
        c0 = self.giri.get(P[0].nome, 0) if P else 0
        if tipo == 'evento' and q.get('cosa') is not None:
            c = S.cose[q['cosa']]
            for lens in (32, 26):
                fiume = c.q.chi == 'acque' and S.L.nome == 'river'            # il letto asciutto si vede solo dall'alto
                for az, el in ((-90 + r.uniform(-14, 14), 14), (-66, 19), (-114, 19), (-90, 25)) if fiume else ((-90 + r.uniform(-14, 14), 5), (-72, 9), (-108, 9), (-90, 16)):
                    add('evento', 0, lens, az, el)
            del c
            return out
        if not P:
            for el, az in ((3, -90), (6, -80), (9, -100)):
                add('vista', 6.0, 26, az, el)
            return out
        x = P[0]
        m = x.misura(t)
        phi, _ = az_el(m['verso'])
        steso = m['posa'] in STESI
        if steso:
            c = m['viso'] - m['bacino']
            a = np.degrees(np.arctan2(c[1], c[0]))
            phi = float(min((a + 90, a - 90), key=lambda z: abs((z - verso_noi + 180) % 360 - 180)))
        if x.att.spec['body'] in ('bambino', 'ragazzo', 'ragazza'):
            fatt = .84
        else:
            fatt = 1.0
        fatt *= x.scala
        barca = x.barca is not None and not x.barca[0].nave
        if q.get('profilo') and len(P) > 1:                            # una mano che tocca: di fianco, così si vede il gesto
            v = P[1].misura(t)['bacino'] - m['bacino']
            a0 = np.degrees(np.arctan2(v[1], v[0]))
            lat = min((a0 + 90, a0 - 90), key=lambda z: abs((z - verso_noi + 180) % 360 - 180))
            for dz in (0, 12, -12, 24):
                add('mezza', 1.75 * fatt, 38, lat + dz, 9)
        if barca and tipo == 'basso':
            tipo = 'mezza'
        if tipo in ('totale', 'gruppo'):
            base = [[(-90 + r.uniform(-12, 12), r.uniform(5, 9)), (-66, 8), (-114, 8), (-78, 15)][(i + c0) % 4] for i in range(4)] + [(-60, 12), (-120, 12), (-90, 24)]
            su = 20 if S.L.nome == 'roof' and x.casa[2] > 2 else 10 if barca and tipo == 'gruppo' else 0        # chi sta sul tetto si guarda da sopra il tetto
            stella = any(c.q.chi == 'stella' and c.q.y is not None and c.q.n <= 1 for c in S.cose)      # la stella che guida: si guarda un poco da sotto
            for az, el in base:
                add(tipo, 0, 26 if stella else 29 if tipo == 'totale' else 38, az, -4.0 if stella else el + su)
            return out
        if steso:
            tipo = {'basso': 'alto', 'dietro': 'mezza', 'spalla': 'mezza', 'carrellata': 'mezza', 'primissimo': 'primo'}.get(tipo, tipo)
            h, lens, el = {'alto': (1.95, 40, 33 if inter else 38), 'mezza': (1.30, 50, 20)}.get(tipo, (.78, 68, 17))
            for i, dz in enumerate((0, 20, -20, 34, -34, 10)):
                add(tipo, h * fatt, lens, phi + dz, el + (0, 5, -4, 8, 2, 12)[(i + c0) % 6])
            for az, e_ in ((phi, 26), (-90, 16), (-70, 22)):
                add('gruppo', 0, 40, az, e_)
            return out
        if tipo == 'carrellata':
            d = float(m['rot'])
            a0 = ruota(d, verso_noi, 34)
            for az, el, h in ((a0, 3, 1.9), (ruota(d, verso_noi, 58), 4, 2.1), (ruota(d, verso_noi, 20), 5, 1.8), (verso_noi, 5, 2.4), (ruota(d, verso_noi, 75), 12, 2.4)):
                add(tipo, h * fatt, 42, az, el)
            for az, el in ((-72, 8), (-108, 8)):
                add('gruppo', 0, 38, az, el)
            return out
        if tipo == 'dietro' and alato(x):
            tipo = 'mezza'
        if tipo == 'dietro':
            for dz in (18, -18, 32, -32, 45, -45):
                add(tipo, 1.75 * fatt, 34, phi + 180 + dz, 7)
            out += self.proposte(S, {**q, 'tipo': 'mezza'})
            return out
        if tipo == 'spalla' and len(P) > 1:
            m1 = P[1].misura(t)
            if np.linalg.norm(m1['viso'] - m['viso']) > 3.7 or abs(m1['viso'][2] - m['viso'][2]) > .36 or m1['posa'] in BRACCIA or alato(P[1]):
                tipo = 'mezza'
        if tipo == 'spalla' and len(P) > 1:
            for sg in (1, -1):
                for l in (.36, .50):
                    add(tipo, 1.02 * fatt, 0, 0, 0, lato=sg, fianco=l)
            out += self.proposte(S, {**q, 'tipo': 'mezza'})
            return out
        if tipo in ('alto', 'basso'):
            el = (30 if inter else 38) if tipo == 'alto' else -11
            for dz in (32, 50, 15, -20):
                add(tipo, (1.9 if tipo == 'alto' else 1.25) * fatt, 40 if tipo == 'alto' else 42, ruota(phi, verso_noi, dz) if dz > 0 else phi + dz, el)
            for dz in (40, 60):
                add('mezza', 1.15 * fatt, 50, ruota(phi, verso_noi, dz), 8)
            return out
        h, lens, el = {'mezza': (1.08, 52, 2), 'primo': (.60, 72, 1.5), 'primissimo': (.44, 85, 0), 'dettaglio': (.46, 80, 12)}.get(tipo, (1.08, 52, 2))
        ev = az_el(m['verso'])[1]
        if m['posa'] in PIANTO:                                   # il volto è fra le mani: non serve scendere
            el += float(np.clip(.2 * ev, -5, 0))
        else:
            el += float(np.clip(.75 * ev + 5, -12 if inter else -20, 0)) if ev < -7 else float(np.clip(.35 * (ev - 14), 0, 9))
        if x.barca is not None:
            el = max(el, 11 if barca else 5)
        lati = (30, 56, 14, 40, -16)
        for i, dz in enumerate([lati[(j + c0) % 5] for j in range(5)] + [74, 90, 24]):
            az = ruota(phi, verso_noi, dz) if dz > 0 else phi + dz
            add(tipo, h * fatt * (1.0, .92, 1.10)[c0 % 3], lens, az, el + (0, 4, -3, 7)[(i + c0) % 4] + (12 if barca and i in (2, 4, 6) else 0))
        add('gruppo', 0, 40, -90, 9)
        return out

    def bordo(self, S, q):
        """su una barca sballottata la macchina sta a bordo: segue quasi tutto il moto dello scafo, il resto è il rollio che si vede"""
        if '_b0' not in q:
            tipo = q['cam']['tipo']
            b = next((S.persone[i].barca[0] for i in q['ci'] if S.persone[i].barca is not None), None)
            q['_b0'] = None
            if b is not None and b.k > 1.2 and not b.a_riva and tipo not in ('totale', 'vista', 'evento'):
                M0 = G.giro(b.rotta(.5 * (q['a'] + q['b']))[1])
                p0 = np.mean([b.b.stato(t, *b.rotta(t))[1] for t in np.linspace(q['a'], q['b'], 7)], 0)
                q['_b0'] = (b, M0, p0, .62 if tipo == 'gruppo' else .80)
        return q['_b0']

    def scafo(self, q, t):
        """quanto lo scafo è spostato e inclinato rispetto alla calma, per la parte che la macchina segue"""
        b, M0, p0, f = q['_b0']
        R, p = b.b.stato(t, *b.rotta(t))
        A = R / b.b.k @ M0.T
        a = float(np.arccos(np.clip((np.trace(A) - 1) / 2, -1, 1)))
        if a > 1e-5:
            n = V(A[2, 1] - A[1, 2], A[0, 2] - A[2, 0], A[1, 0] - A[0, 1]) / (2 * np.sin(a))
            K = np.array([[0, -n[2], n[1]], [n[2], 0, -n[0]], [-n[1], n[0], 0]])
            A = np.eye(3) + np.sin(a * f) * K + (1 - np.cos(a * f)) * K @ K
        return A, p0, p0 + (p - p0) * (.5 + .5 * f)

    def ancora(self, S, q):
        """dove guarda la macchina, momento per momento: segue chi si muove, senza tremare"""
        if '_t' in q:
            return q
        c = q['cam']
        T = np.arange(q['a'] - .8, q['b'] + 1.3, .24)
        P = [S.persone[i] for i in q['ci']]
        if c['tipo'] in ('totale', 'gruppo', 'vista', 'evento') or not P:
            C_, R_ = [], []
            for t in T[::2]:
                pt = []
                for p in P[:7]:
                    tt = float(np.clip(t, max(p.a, S.t0) + .02, min(p.b, S.t1 + 1) - .02))
                    m = p.misura(tt)
                    x, y, z = m['piedi']
                    ci = m['cima'] + V(0, 0, .10 * p.scala)
                    pt += [V(x, y, z + .1), ci, (ci + V(x, y, z)) / 2 - V(.38, 0, 0), (ci + V(x, y, z)) / 2 + V(.38, 0, 0)]
                if q.get('cosa') is not None and c['tipo'] == 'evento':
                    k = S.cose[q['cosa']]
                    o, rr = INGOMBRO[tipo_di(k)]
                    if q.get('vicino') and k.q.chi == 'crocifissi':          # la croce al centro, sul colle
                        o, rr = (0, 8.85, float(S.L.suolo(np.array(0.0), np.array(9.0))) + 2.55), 1.3
                    b = k.centro(float(np.clip(t, S.t0, S.t1))) * (1 if k.q.chi not in ('mura', 'acque', 'gloria', 'carrifuoco', 'crocifissi') else 0)
                    if isinstance(k, C.Imbarcazione):
                        b = V(*k.p, 0)
                    if k.q.chi == 'pietratomba':
                        b = V(k.x + .6, k.y, 0)
                    if k.q.chi == 'acque' and S.L.nome == 'river':
                        o, rr = (.5, 6.5, .4), 6.0
                    w = b + V(*o)
                    rr *= k.q.s if k.q.s < 1 else 1
                    pt = [p_ for p_ in pt if np.linalg.norm(p_[:2] - w[:2]) < 5.5] if rr < 5 else pt
                    pt += [w + V(rr, 0, 0), w - V(rr, 0, 0), w + V(0, 0, rr * .8), w - V(0, 0, min(rr * .6, w[2]))]
                if c['tipo'] in ('totale', 'gruppo'):
                    for k in S.cose:
                        if 'vedi' in k.q.ogg and tipo_di(k) in INGOMBRO:
                            o, rr = INGOMBRO[tipo_di(k)]
                            b = V(*k.p[:2], 0) if k.q.chi == 'arcanoe' else k.centro(float(np.clip(t, S.t0, S.t1)))
                            rr = rr * (.62 if k.q.chi == 'arcanoe' else 1.0 + .35 * max(0, k.q.n - 1))
                            w = b + V(*o)
                            pt += [w + V(rr, 0, 0), w - V(rr, 0, 0), w + V(0, 0, min(rr, 2.2)), V(w[0], w[1], 0)]
                fu = S.L.posti.get('fulcro')
                if fu is not None and len(P) <= 2 and c['tipo'] in ('totale', 'gruppo') and all(np.hypot(p.casa[0] - fu[0], p.casa[1] - fu[1]) < 5 for p in P):
                    w, rr = V(*fu[:3]), fu[3]
                    pt += [w + V(rr, 0, 0), w - V(rr, 0, 0), w + V(0, 0, rr), w - V(0, 0, min(rr, w[2]))]
                if not pt:
                    pt = [V(-2.6, 1, 0), V(2.6, 1, 0), V(0, 1, 3.2)]
                if self.bordo(S, q):
                    A, p0, pf = self.scafo(q, t)
                    pt = [A.T @ (x - pf) + p0 for x in pt]
                C_.append(pt)
            n = min(len(x) for x in C_)
            A = np.array([x[:n] for x in C_])
            q['_t'], q['_p'] = T[::2], A
            return q
        x = P[0]
        M = [x.misura(float(np.clip(t, max(x.a, -1e8) + .02, min(x.b, 1e8) - .02))) for t in T]
        occ, vis = np.array([m['viso'] for m in M]), np.array([m['verso'] for m in M])
        pet = np.array([m['petto'] for m in M])
        man = np.array([m['mani'] for m in M])
        pie = np.array([m['piedi'] for m in M])
        a_bordo = self.bordo(S, q)
        if a_bordo:
            H = [self.scafo(q, t) for t in T]
            giu = lambda a: np.array([A.T @ (x - pf) + p0 for x, (A, p0, pf) in zip(a, H)])
            vis = np.array([A.T @ x for x, (A, _, _) in zip(vis, H)])
            occ, pet, man, pie = giu(occ), giu(pet), giu(man), giu(pie)
        g = np.exp(-.5 * (np.arange(-3, 4) / 1.75) ** 2)
        g /= g.sum()
        fil = lambda a: np.stack([np.convolve(np.pad(a[:, i], 3, 'edge'), g, 'valid') for i in range(3)], 1)
        q.update(_t=T, _v=fil(occ), _d=fil(vis), _c=fil(pet), _m=fil(man), _b=fil(pie))
        if c['tipo'] == 'spalla' and len(P) > 1:
            N = [P[1].misura(float(np.clip(t, max(P[1].a, -1e8) + .02, min(P[1].b, 1e8) - .02))) for t in T[::3]]
            q['_n'] = np.mean([m['nuca'] for m in N] if not a_bordo else [A.T @ (m['nuca'] - pf) + p0 for m, (A, p0, pf) in zip(N, H[::3])], 0)
        # chi è quasi fermo si riprende a macchina ferma
        for k in ('_v', '_c', '_m', '_b', '_d'):
            a = q[k]
            if np.linalg.norm(a.max(0) - a.min(0)) < .16:
                q[k] = np.repeat(a.mean(0)[None], len(a), 0)
        return q

    def camera(self, S, q, t):
        """la macchina al tempo t: (cam, distanza del fuoco, diaframma, centro della luce)"""
        self.ancora(S, q)
        for k in S.cose:
            if isinstance(k, C.Imbarcazione):
                k.b.attrezza(q['cam']['tipo'] in ('totale', 'gruppo', 'vista', 'evento'))
        c = q['cam']
        u = float(np.clip((t - q['a']) / max(q['b'] - q['a'], .1), -.1, 1.2))
        s = u - .5
        mo = q.get('mossa', (0, 0, 0))
        az, el = np.radians(c['az'] + mo[1] * s), np.radians(np.clip(c['el'] + mo[2] * s, -24, 80))
        zoom = 1 - mo[0] * s
        L = S.L
        D = V(np.cos(az) * np.cos(el), np.sin(az) * np.cos(el), np.sin(el))
        lens = c['lens']
        lim = L.limiti
        asp = 16 / 9
        at_ = lambda a: np.array([np.interp(t, q['_t'], a[:, i]) for i in range(3)])
        if '_p' in q:
            A = np.stack([[np.interp(t, q['_t'], q['_p'][:, j, i]) for i in range(3)] for j in range(q['_p'].shape[1])])
            tipo = c['tipo']
            cen = (A.min(0) + A.max(0)) / 2
            right = V(-np.sin(az), np.cos(az), 0)
            up = np.cross(D, right) * 1.0
            up = up if up[2] > 0 else -up
            rel = A - cen
            f = lens / 36 * 2
            pieno = {'totale': .68, 'gruppo': .84, 'vista': .9, 'evento': .80}[tipo]
            d = 1.0
            for p in rel:                                   # la distanza minima che fa stare tutti dentro
                z = p @ D
                d = max(d, z + abs(p @ right) * f / pieno, z + abs(p @ up) * f * asp / pieno)
            d = max(d, {'totale': 5.0 if L.interno else 6.6, 'gruppo': 3.2, 'vista': 7.5, 'evento': 2.5}[tipo]) * zoom
            to = cen + V(0, 0, {'totale': .42 if not L.interno else .20, 'vista': 1.4}.get(tipo, .0))
            at = to + D * d
            fuoco = float(np.linalg.norm(at - cen))
            stop = 5.6 if tipo != 'totale' else 8.0
        elif c['tipo'] == 'spalla':
            v, n = at_(q['_v']), q['_n']
            d = (v - n) * [1, 1, 0]
            d /= np.linalg.norm(d) + 1e-9
            sd = V(d[1], -d[0], 0)
            sd = sd if sd[1] < 0 else -sd
            at = n - d * (.62 + .10 * s * -1) + sd * c['fianco'] * c['lato'] + V(0, 0, .10)
            dd = float(np.linalg.norm(v - at))
            lens = float(np.clip(AL * dd / c['h'], 34, 90))
            dv = (v - at) / dd
            rg = V(dv[1], -dv[0], 0)
            to = v + rg * .10 * c['h'] * asp * np.sign(np.dot(n - at, rg) or 1) * 1.0 - V(0, 0, .20 * c['h'])
            fuoco, stop = dd, 5.0
        else:
            v, dv = at_(q['_v']), at_(q['_d'])
            h = c['h']
            d = AL_d(h, lens) * zoom
            right = V(-np.sin(az), np.cos(az), 0)           # destra della macchina (guarda lungo -D)
            aria = float(np.clip(np.dot(dv, right) * 1.4, -1, 1)) * (.13 if c['tipo'] != 'dietro' else .05)
            z = {'mezza': -.21, 'primo': -.12, 'primissimo': -.08, 'carrellata': -.26, 'dietro': -.15, 'alto': -.22, 'basso': -.10, 'dettaglio': 0}.get(c['tipo'], -.2) * h
            q0 = v if c['tipo'] != 'dettaglio' else at_(q['_m'])
            if c['tipo'] in ('alto', 'basso'):
                q0 = (v + at_(q['_c'])) / 2
                z *= .5
            if c['tipo'] == 'carrellata':                    # in cammino si guida sul passo, non sulla testa
                b = at_(q['_b'])
                q0 = V(b[0], b[1], v[2])
            to = q0 + right * aria * h * asp + V(0, 0, z)
            at = to + D * d
            fuoco = float(np.linalg.norm(at - v))
            stop = {'primo': 2.8, 'primissimo': 2.8, 'mezza': 2.8, 'dettaglio': 2.8}.get(c['tipo'], 4.0)
        # dentro i limiti del luogo: se la macchina non può arretrare si usa un'ottica più larga
        p = at.copy()
        p[0], p[1] = np.clip(p[0], lim[0], lim[1]), np.clip(p[1], lim[2], lim[3])
        if L.interno and not (L.nome == 'roof' and to[2] > 2.6):                # sotto il soffitto, tranne che per guardare chi sta sul tetto
            p[2] = min(p[2], getattr(L, 'alto', 2.75))
        g = S.piano(p[0], p[1])
        if L.onde is not None and getattr(L, 'riva', None) is None or L.onde is not None and L.pelo > g:
            g = max(g if getattr(L, 'riva', None) is not None else -9, L.pelo + .25 + .75 * float((L.onde[:, 2]).sum() * L.mare))
        p[2] = max(p[2], g + .28)
        if np.linalg.norm(p - at) > .02:
            a, b = np.linalg.norm(at - to), np.linalg.norm(p - to)
            lens = float(np.clip(lens * b / max(a, .1), 20, 120))
            fuoco = max(.35, fuoco + (b - a))
            at = p
            if '_p' in q and b > .3:
                D = (to - at) / b
                R = V(D[1], -D[0], 0) / (np.hypot(D[0], D[1]) + 1e-9)
                U = np.cross(R, D)
                w = A - at
                z = np.maximum(w @ D, .3)
                X, Y = w @ R / z, w @ U / z
                x0, x1, y0, y1 = X.min(), X.max(), Y.min(), Y.max()
                to = at + P_norm(D + R * (x0 + x1) / 2 + U * (y0 + y1) / 2) * b
                lens = float(np.clip(18 * pieno / max((x1 - x0) / 2, (y1 - y0) / 2 * asp, .05), 17, max(lens, 20)))
        w = q.get('mano', .0012)
        fr = np.linalg.norm(at - to)
        to = to + V(noise(t, 71, .35), noise(t, 72, .31), noise(t, 73, .37)) * w * fr
        if q.get('_b0'):                                          # dalla calma al mare vero
            A, p0, pf = self.scafo(q, t)
            at, to = A @ (at - p0) + pf, A @ (to - p0) + pf
            at[2] = max(at[2], L.quota(at[0], at[1], t)[0] + .40)
            return dict(at=at, to=to, lens=lens, up=A @ V(0, 0, 1)), fuoco, stop, to
        return dict(at=at, to=to, lens=lens), fuoco, stop, (to if np.linalg.norm(at - to) < 14 else at + (to - at) / np.linalg.norm(to - at) * 10)

    def luce(self, S, q, t, cam, cen):
        """nei piani stretti la luce principale gira quel tanto che basta a illuminare il volto"""
        k = q.get('chiave')
        f = None
        if k is not None or q.get('fill', .5) > .6:
            d = float(np.linalg.norm(cam['at'] - cen))
            f = (cam['at'] + V(0, 0, .45), q.get('fill', .5) * (d / 2.0) ** 1.2, max(5.0, 1.7 * d))
        return S.L.luce(t, cen, 3.2 if '_p' in q else 1.9, S.lampo, k, f)

    def _chiave(self, S, q, t):
        if q['cam']['tipo'] in ('totale', 'gruppo', 'vista', 'evento', 'dietro') or not q['chi']:
            return None
        m = q['chi'][0].misura(t)
        phi, _ = az_el(m['verso'])
        if m['posa'] in STESI:
            phi = q['cam']['az']
        L = S.L.L
        if S.L.interno:
            s = V(*L['faro'][0]) - m['viso']
        else:
            s = V(*L['sole'])
        a, e = az_el(s)
        a = phi + float(np.clip((a - phi + 180) % 360 - 180, -40, 40))
        return (a, float(np.clip(e, 24, 46)))

    # --- prova di ogni inquadratura -------------------------------------------------------------------------------------
    def prova(self, S, q, t, ripeti=False, bozza=1):
        """disegna in piccolo e misura: quanto del volto si vede, quanto è luminoso, se qualcosa copre l'obiettivo"""
        gl = self.gl
        gl.formato('prova', 320, 180, 1.0)
        if not ripeti:
            attore.BOZZA[0] = bozza
            S.aggiorna(t)
            attore.BOZZA[0] = 0
        cam, dist, stop, cen = self.camera(S, q, t)
        k = dict(S.L.L.get('look') or {})
        k['exposure'] = k.get('exposure', 0) + q.get('luce', 0.0)
        im = gl.frame(cam, self.luce(S, q, t, cam, cen), t, dof=(dist, stop), look=k, extra=lambda g: S.particelle(t))
        Z = gl.distanze()
        lum = im[::-1].astype(float) @ V(.2126, .7152, .0722)
        out = dict(media=float(lum.mean()), bianco=float((lum > 246).mean()), davanti=float((Z < .55).mean()), im=im)
        P = [S.persone[i] for i in q['ci']]
        voti, visi, out['coperto'] = [], [], 0.0
        for p in P[:4] if q['cam']['tipo'] in ('totale', 'gruppo', 'evento') else P[:1]:
            if p.pose is None or not getattr(p, 'vivo', False):
                continue
            R, c = p.pose.R['head'], p.pose.P['head']
            H, h = p.att.H, p.att.h
            pt = [(x, H.ye + .02 + abs(x) * .6, H.ze + z) for x in (-.07, 0, .07) for z in (-.10, -.04, .02, .07)]
            w = np.array([(c + R @ (V(*a) - h.head_['head'])) * p.scala for a in pt])
            X, Y, D = gl.su_schermo(w)
            ok = (X > 3) & (X < gl.w - 3) & (Y > 3) & (Y < gl.h - 3) & (D > .1)
            xi, yi = np.clip(X.astype(int), 0, gl.w - 1), np.clip(Y.astype(int), 0, gl.h - 1)
            vis = ok & (Z[yi, xi] > D - .10)
            voti.append(vis.mean())
            if vis.any():
                visi.append(float(lum[yi[vis], xi[vis]].mean()))
            if q['cam']['tipo'] not in ('totale', 'gruppo', 'evento', 'vista', 'dettaglio', 'dietro') and p.misura(t)['posa'] not in PIANTO | {'lie', 'sleep', 'fallen', 'full', 'bow', 'prostrate'}:      # qualcuno o qualcosa davanti al volto e nel quadro
                x0, y0, d0 = X.mean(), Y.mean(), float(D.mean())
                r = max(4, .17 * p.scala * cam['lens'] / 36 * gl.w / max(d0, .2))
                B = Z[max(0, int(y0 - r)):int(y0 + r) + 1, max(0, int(x0 - r)):int(x0 + r) + 1]
                out['coperto'] = (float((B < d0 - .27).mean()) if B.size else 1.0) * 1.1 + .7 * max(0, float((Z < d0 * .62).mean()) - (.45 if q['cam']['tipo'] == 'spalla' else .12))
                if q['cam']['tipo'] != 'spalla':                   # una mano o una spalla sfocata a un palmo dall'obiettivo
                    out['coperto'] += 2.4 * max(0, float((Z < d0 * .58).mean()) - .035)
        out['visto'] = float(np.mean(voti)) if voti else .15 if P and q['cam']['tipo'] != 'evento' else 1.0
        out['viso'] = float(np.mean(visi)) if visi else None
        return out

    def momenti(self, q, n):
        return [float(t) for t in np.linspace(q['a'] + .06, q['b'] - .06, n)]

    def fuori(self, S, q):
        """teste tagliate o corpi addosso all'obiettivo in qualche momento dell'inquadratura: chi cammina può uscire dal quadro"""
        self.ancora(S, q)
        tipo = q['cam']['tipo']
        if tipo in ('totale', 'vista', 'evento', 'dettaglio') or not q['ci']:
            return 0.0
        orlo = 1.16 if tipo in ('primo', 'primissimo', 'spalla') else 1.0
        colpa = {}
        for t in self.momenti(q, 6):
            cam = self.camera(S, q, t)[0]
            D = cam['to'] - cam['at']
            D = D / np.linalg.norm(D)
            R = np.cross(D, cam.get('up', (0, 0, 1.0)))
            R = R / (np.linalg.norm(R) + 1e-9)
            U = np.cross(R, D)
            k = cam['lens'] / 18
            for j, p in enumerate(S.persone):
                if not p.a <= t <= p.b or tipo == 'spalla' and j != q['ci'][0]:
                    continue
                a = p.misura(t)['viso'] - cam['at']
                z = float(a @ D)
                if z < .15:
                    continue
                x, y = float(a @ R) / z * k, float((a + V(0, 0, .17 * p.scala)) @ U) / z * k * 16 / 9
                petto = float((a - V(0, 0, .5 * p.scala)) @ U) / z * k * 16 / 9
                if tipo == 'gruppo':
                    c = .30 * (j in q['ci'][:4] and (y > 1.02 or abs(x) > 1.0)) + .30 * (j not in q['ci'] and y > 1.06 and abs(x) < .92 and petto > -1)
                elif j == q['ci'][0]:
                    c = .5 * (y > orlo) + .5 * (abs(x) > .94) + .3 * (z < .8)
                else:                                             # un vicino senza testa ai bordi del quadro
                    c = (.45 if z < 3.5 else .25) * (y > 1.06 and abs(x) < .92 and petto > -1)
                colpa[j] = max(colpa.get(j, 0), c)
        return min(1.0, sum(colpa.values()))

    def girato(self, S, q):
        """volti di spalle, di profilo stretto o troppo chini rispetto alla macchina"""
        tipo = q['cam']['tipo']
        if tipo in ('totale', 'vista', 'evento', 'dettaglio', 'dietro') or not q['ci'] or q.get('profilo'):
            return 0.0                                  # nel gesto della mano il profilo è voluto
        chi = [S.persone[i] for i in q['ci'][:1 if tipo != 'gruppo' else 3]]
        z = {}
        for t in self.momenti(q, 4):
            at = self.camera(S, q, t)[0]['at']
            for p in chi:
                if p.a <= t <= p.b:
                    m = p.misura(t)
                    if m['posa'] in ('bow', 'prostrate', 'lie', 'sleep', 'fallen'):
                        continue
                    d, w = at - m['viso'], m['verso']
                    if m['posa'] in PIANTO:
                        d, w = d * [1, 1, 0], P_norm(w * [1, 1, 0])
                    z.setdefault(id(p), []).append(float(w @ d / (np.linalg.norm(d) + 1e-6)))
        if not z:
            return 0.0
        if tipo == 'gruppo':                                      # nel gruppo basta che qualcuno si veda in faccia
            c = max(np.mean(x) for x in z.values())
            return .5 * float(np.clip((.25 - c) / .6, 0, .6))
        x = next(iter(z.values()))
        return float(np.clip((.40 - .5 * (min(x) + np.mean(x))) / .55, 0, .70))

    def vuoto(self, S, q):
        """i luoghi all'aperto sono costruiti davanti a noi: guardando dalla parte opposta non c'è quasi nulla"""
        if S.L.interno or getattr(S.L, 'tondo', False):
            return 0.0
        c = self.camera(S, q, (q['a'] + q['b']) / 2)[0]
        D = c['to'] - c['at']
        k = float(np.clip(-D[1] / (np.hypot(D[0], D[1]) + 1e-6), 0, 1))
        return k * {'dietro': .36, 'totale': .36, 'gruppo': .30, 'vista': .36, 'evento': .30, 'carrellata': .20, 'mezza': .14, 'spalla': .14, 'basso': .10}.get(q['cam']['tipo'], .06)

    def scegli(self, S, q, sos=0):
        """prova le posizioni proposte finché una funziona"""
        q['ci'] = [S.persone.index(p) for p in q['chi']]
        if q['chi']:
            self.giri[q['chi'][0].nome] = self.giri.get(q['chi'][0].nome, -1) + 1
        L = S.L
        r = self.r
        dur = q['b'] - q['a']
        forte = any(x in ('storm', 'fear', 'run', 'fight', 'shout', 'fall') for v in S.voci for x, _ in v.pose)
        q['mano'] = .0030 if forte else .0011
        q['luce'] = 0.0
        t = q['a'] + .55 * dur
        buio = L.ora in ('notte', 'tempesta', 'lucerna', 'carcere')

        def mettiti(c):
            for k in [k for k in q if k[0] == '_']:
                del q[k]
            q.update({k: x for k, x in c.items() if k in ('cam', 'mossa', 'chiave') or k[0] == '_'}, fill=c.get('fill', .5))

        def prepara(c, malus):
            m = [(.09, 0, 0), (.0, 5.0, 0), (.05, -3.5, 0), (.05, 0, -2.5), (-.06, 2.0, 0), (.04, 0, 2.0)][int(r.integers(6))]
            if c['tipo'] in ('totale', 'vista'):
                m = [(.14, 0, -2.0), (.06, 6.0, 0), (.10, -4.0, -1.5), (.03, 0, -5.0)][int(r.integers(4))]
            mettiti(dict(cam=c, mossa=m))
            q['chiave'] = self._chiave(S, q, t)
            g = -malus - self.fuori(S, q) - self.girato(S, q) - self.vuoto(S, q)
            return dict(cam=c, mossa=m, chiave=q['chiave'], g=g, **{k: x for k, x in q.items() if k[0] == '_'})

        def guarda(c, t, ripeti, bozza=1):
            mettiti(c)
            m = self.prova(S, q, t, ripeti, bozza)
            tipo = c['cam']['tipo']
            v = 1.0 if tipo in ('dietro', 'dettaglio') else m['visto']
            v -= 2.5 * max(0, m['davanti'] - (.22 if tipo == 'spalla' else .04 if tipo != 'dietro' else 0))
            v -= min(.6, m['coperto'])
            if m['viso'] is not None and tipo not in ('totale', 'vista', 'evento', 'dietro'):      # volto in controluce
                v -= .45 * float(np.clip(((38 if buio else 70) - m['viso']) / 36, 0, 1))
            m['im'] = m['im'].copy()
            return v, m

        C = sorted((prepara(c, .035 * n) for n, c in enumerate(self.proposte(S, q)[:11])), key=lambda c: -c['g'])
        if C[0]['g'] < -.22:                                      # nessuna posizione va bene davvero: si prova un altro taglio
            for x in ALTRI.get(q['tipo'], ('mezza', 'gruppo')):
                C += [prepara(c, .10 + .035 * n) for n, c in enumerate(self.proposte(S, {**q, 'tipo': x})[:5])]
            C.sort(key=lambda c: -c['g'])
        fatte, buone, k = [], [], 0
        while True:
            # il momento centrale: ci si ferma quando le prossime non possono più superare le due migliori
            for j, c in enumerate(C[k:k + 4]):
                if len(fatte) >= 2 and 1 + c['g'] < sorted(x['v'] for x in fatte)[-2]:
                    break
                v, c['m'] = guarda(c, t, j > 0)
                for ch, fi in ((None, .5), (c['chiave'], 1.5), (None, 2.6)):       # volto in ombra: luce del luogo, poi un pannello che rischiara
                    if (c['m']['viso'] or 99) >= (40 if buio else 78) or c['cam']['tipo'] in ('totale', 'vista', 'evento', 'dietro') or c['cam']['tipo'] == 'gruppo' and not buio:
                        break
                    v2, m2 = guarda(dict(c, chiave=ch, fill=fi), t, True)
                    if v2 > v + .02 or abs(v2 - v) <= .02 and (m2['viso'] or 0) > c['m']['viso'] + 6:
                        c.update(chiave=ch, fill=fi, m=m2)
                        v = v2
                c['v'] = v + c['g']
                fatte.append(c)
            k += 4
            # le due migliori anche all'inizio e alla fine
            top = [c for c in sorted(fatte, key=lambda c: -c['v'])[:2] if 'vm' not in c]
            for c in top:
                c['vv'] = [c['v']]
            for u in (.12, .90) if dur > 1.6 else (.85,):
                for j, c in enumerate(top):
                    c['vv'].append(guarda(c, q['a'] + u * dur, j > 0, 2)[0] + c['g'])
            for c in top:
                c['vm'] = .6 * min(c['vv']) + .4 * float(np.mean(c['vv']))
            buone = sorted((c for c in fatte if 'vm' in c), key=lambda c: -c['vm'])
            if buone[0]['vm'] > .60 or k >= min(len(C), 12) or 1 + C[k]['g'] < buone[0]['vm']:
                break
        c = buone[0]
        mis = c['m']
        q.update(cam=c['cam'], mossa=c['mossa'], chiave=c['chiave'], fill=c.get('fill', .5))
        q['tipo'] = q['cam']['tipo']
        for k in [k for k in q if k[0] == '_']:
            del q[k]
        # luce giusta: volti leggibili, niente bianchi bruciati
        lv, lm = (116, 86) if L.ora == 'tempesta' else (92, 58) if buio else (132, 112)
        w = 0.0
        if mis['viso'] is not None and q['tipo'] not in ('totale', 'vista', 'evento', 'dietro'):
            w = np.log2(lv / max(mis['viso'], 12)) * .55
        w2 = np.log2(lm / max(mis['media'], 12)) * .62
        w = w * .62 + w2 * .38 if w else w2
        q['luce'] = float(np.clip(w - 2.2 * max(0, mis['bianco'] - .06), -.75, .75))
        q['_im'] = mis['im']
        q['voto'] = [round(c['vm'], 2), round(mis['media']), None if mis['viso'] is None else round(mis['viso']), round(mis['bianco'], 3), round(mis['visto'], 2)]
        if c['vm'] < .22 and sos < 3 and q['chi']:                  # non si vede quasi nulla (un muro, un campo vuoto): si riprova da vicino, poi su un altro
            viv = [p for p in S.persone if p.a < q['b'] - .4 and p.b > q['a'] + .4]
            n = [x for x in q['chi'][:1] + viv if x in viv] or q['chi'][:1]
            r2 = self.scegli(S, dict(q, tipo='mezza', chi=[n[0] if sos == 0 else n[sos % len(n)]], cosa=None), sos + 1)
            if r2['voto'][0] > q['voto'][0] + .1:
                q.clear()
                q.update(r2)
        return q

    def pianifica(self, S, nuovo=True):
        Q = self.sequenza(S, nuovo)
        for q in Q:
            self.scegli(S, q)
        # la luce non salta da un'inquadratura all'altra della stessa scena
        if Q:
            m = np.median([q['luce'] for q in Q])
            for q in Q:
                q['luce'] = float(m * .55 + q['luce'] * .45)
        return Q


def AL_d(h, lens):
    """distanza alla quale il fotogramma è alto h metri"""
    return h * lens / AL


def leggero(q):
    """l'inquadratura come si scrive nel piano"""
    return {k: v for k, v in q.items() if k[0] != '_' and k != 'chi'}


__all__ = ['Operatore', 'leggero', 'ease']
