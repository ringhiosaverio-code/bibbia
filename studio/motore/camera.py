"""
L'operatore: divide ogni scena in inquadrature brevi e diverse (campo lungo, gruppo, mezza figura, primo piano, di spalle, dettaglio, carrellata…),
sceglie dove mettere la macchina e la prova davvero: se il volto è coperto, troppo scuro o fuori campo, passa alla posizione successiva.
"""
import re

import numpy as np

from lp.act import ease, noise

from . import cose as C
from .scena import RACCOLTE, Persona, V

AL = 20.25                       # altezza del fotogramma 16:9 su un sensore largo 36 mm
# quanto è grande, e dov'è il centro, ciò che accade a un oggetto
INGOMBRO = {'mura': ((0, 10, 3.0), 7.5), 'pietratomba': ((0, 0, 1.1), 1.7), 'altare': ((0, 0, .9), 1.5), 'fuococielo': ((0, 0, 2.6), 3.2), 'acque': ((0, 14, 2.4), 7.0), 'porta': ((0, 0, 1.2), 1.5), 'catene': ((0, 0, .5), .7), 'barca': ((0, 0, 1.2), 2.9),
            'nave': ((0, 0, 2.6), 6.2), 'arcanoe': ((0, 0, 3.5), 9.0), 'carro': ((0, 0, 1.2), 2.4), 'leone': ((0, 0, .7), 1.1), 'pecora': ((0, 0, .45), 1.1), 'montone': ((0, 0, .5), .9), 'maiale': ((0, 0, .4), 1.0), 'pesci': ((0, .8, .4), 1.1), 'colomba': ((0, 0, 0), .7),
            'gloria': ((0, 14, 7.5), 8.0), 'nuvola': ((0, 3.2, 3.6), 4.4), 'stella': ((0, 0, 0), 0), 'arca': ((0, 0, .5), 1.4), 'bara': ((0, 0, .2), 1.4), 'calato': ((0, .35, 1.6), 1.7), 'mangiatoia': ((0, 0, .5), .75), 'statua': ((0, 0, 2.6), 3.2),
            'brace': ((0, 0, .3), .75), 'pietre': ((0, .5, .5), 1.2), 'ceste': ((0, .3, .3), 1.9), 'cuore': ((0, .35, 1.9), .5), 'covone': ((0, 0, .5), .9), 'trono': ((0, 0, .9), 1.3), 'lettere': ((0, 3, 1), 3), 'vaso': ((0, 0, .35), .6), 'orcio': ((0, 0, .25), .5)}
# parole del racconto → persone
NOMI = {'gesu': 'gesù|signore|maestro|cristo', 'samaritana': 'donna|samaritana', 'folla': 'folla|gente|tutti|popolo|folle|uomini|città|compaesani', 'discepolo': 'discepoli', 'discepolo2': 'discepoli', 'pietro': 'pietro|simone', 'mariamadre': 'maria', 'giuseppesposo': 'giuseppe',
        'maddalena': 'maria|maddalena', 'vedova': 'vedova|madre|donna', 'figlio': 'figlio|ragazzo|giovane', 'figliostracci': 'figlio', 'padre': 'padre', 'maggiore': 'maggiore|fratello', 'davideuomo': 'davide', 'davidere': 'davide|re', 'giuseppere': 'giuseppe', 'isaccogiovane': 'isacco|figlio|ragazzo',
        'samuelegiovane': 'samuele|ragazzo|bambino', 'eli': 'eli|sacerdote', 'angelo': 'angelo|angeli', 'soldato': 'soldati|guardie|soldato', 'nemico': 'nemici', 'servo': 'servo|servi', 'faraone': 'faraone', 'golia': 'golia|gigante|filisteo', 'saul': 'saul|re', 'ragazza': 'figlia|ragazza|fanciulla|bambina',
        'emorroissa': 'donna', 'quarto': 'quarto', 'giovane': 'giovani|tre', 'giovane2': 'giovani|tre', 'giovane3': 'giovani|tre', 'mefibambino': 'mefibosheth|bambino', 'giacobbezoppo': 'giacobbe', 'giacobbevecchio': 'giacobbe', 'giobbemalato': 'giobbe', 'lottatore': 'uomo|lotta', 'mardocheosacco': 'mardocheo'}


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
        fatti = [c.q.t for c in S.cose if c.q.t is not None and c.q.t_proprio and S.t0 + 1.0 < c.q.t < S.t1 - 1.0]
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
        giro = int(self.r.integers(0, 4))
        for k, s in enumerate(T):
            a, b, e = s['a'], s['b'], s['e']
            m = (a + b) / 2
            P = viv(a, b)
            fatti = [c for c in S.cose if c.q.t is not None and a - .2 < c.q.t < b - .6 and c.q.chi in INGOMBRO and c.q.chi != 'stella']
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
            elif e['tipo'] == 'dice':                       # una voce che non si vede (Dio, dal cielo): guardiamo chi ascolta
                x = sin(P) or P
                i = s['parte'][0]
                q.update(tipo=['alto', 'primo', 'basso', 'mezza'][(i + giro) % 4] if x else 'totale', chi=x[:1])
            elif fatti:
                q.update(tipo='evento', chi=(sin(P) or P)[:2], cosa=S.cose.index(fatti[0]))
            elif not P:
                q.update(tipo='evento' if S.cose and k % 2 == 0 and any(c.q.chi in INGOMBRO for c in S.cose) else 'totale', chi=[], cosa=next((i for i, c in enumerate(S.cose) if c.q.chi in INGOMBRO), None))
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
                for az, el in ((-90 + r.uniform(-14, 14), 5), (-72, 9), (-108, 9), (-90, 16)):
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
        if x.att.spec['body'] in ('bambino', 'ragazzo', 'ragazza'):
            fatt = .84
        else:
            fatt = 1.0
        fatt *= x.scala
        if tipo in ('totale', 'gruppo'):
            base = [[(-90 + r.uniform(-12, 12), r.uniform(5, 9)), (-66, 8), (-114, 8), (-78, 15)][(i + c0) % 4] for i in range(4)] + [(-60, 12), (-120, 12), (-90, 24)]
            for az, el in base:
                add(tipo, 0, 27 if tipo == 'totale' else 38, az, el)
            return out
        if tipo == 'carrellata':
            d = float(m['rot'])
            a0 = ruota(d, verso_noi, 34)
            for az, el, h in ((a0, 3, 1.9), (ruota(d, verso_noi, 58), 4, 2.1), (ruota(d, verso_noi, 20), 5, 1.8), (verso_noi, 5, 2.4), (ruota(d, verso_noi, 75), 12, 2.4)):
                add(tipo, h * fatt, 42, az, el)
            for az, el in ((-72, 8), (-108, 8)):
                add('gruppo', 0, 38, az, el)
            return out
        if tipo == 'dietro':
            for dz in (18, -18, 32, -32, 45, -45):
                add(tipo, 1.75 * fatt, 34, phi + 180 + dz, 7)
            out += self.proposte(S, {**q, 'tipo': 'mezza'})
            return out
        if tipo == 'spalla' and len(P) > 1 and np.linalg.norm(P[1].misura(t)['viso'] - m['viso']) > 3.7:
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
        giu = m['posa'] in ('kneel', 'pray', 'weep', 'kneelweep', 'sitweep', 'sad', 'sitpray')
        if giu:
            el -= 9 if m['posa'] not in ('pray',) else 5
        lati = (30, 56, 14, 40, -16)
        for i, dz in enumerate([lati[(j + c0) % 5] for j in range(5)] + [74, 90, 24]):
            az = ruota(phi, verso_noi, dz) if dz > 0 else phi + dz
            add(tipo, h * fatt * (1.0, .92, 1.10)[c0 % 3], lens, az, el + (0, 4, -3, 7)[(i + c0) % 4])
        add('gruppo', 0, 40, -90, 9)
        return out

    def ancora(self, S, q):
        """dove guarda la macchina, momento per momento: segue chi si muove, senza tremare"""
        if '_t' in q:
            return q
        c = q['cam']
        T = np.arange(q['a'] - .8, q['b'] + 1.3, .16)
        P = [S.persone[i] for i in q['ci']]
        if c['tipo'] in ('totale', 'gruppo', 'vista', 'evento') or not P:
            C_, R_ = [], []
            for t in T[::3]:
                pt = []
                for p in P[:7]:
                    tt = float(np.clip(t, max(p.a, S.t0) + .02, min(p.b, S.t1 + 1) - .02))
                    x, y, z = p.corpo(tt)[1]
                    pt += [V(x, y, z + .1), V(x, y, z + p.alta * (1.02 if p.corpo(tt)[4] not in RACCOLTE else .8)), V(x - .38, y, z + 1), V(x + .38, y, z + 1)]
                if q.get('cosa') is not None and c['tipo'] == 'evento':
                    k = S.cose[q['cosa']]
                    o, rr = INGOMBRO[k.q.chi]
                    b = np.asarray(getattr(k, 'p', None) if getattr(k, 'p', None) is not None and len(k.p) == 3 and k.q.chi != 'altare' else k.at, float) * (1 if k.q.chi not in ('mura', 'acque', 'gloria') else 0)
                    if isinstance(k, C.Imbarcazione):
                        b = V(*k.p, 0)
                    if k.q.chi == 'pietratomba':
                        b = V(k.x + .6, k.y, 0)
                    w = b + V(*o)
                    rr *= k.q.s if k.q.s < 1 else 1
                    pt = [p_ for p_ in pt if np.linalg.norm(p_[:2] - w[:2]) < 5.5] if rr < 5 else pt
                    pt += [w + V(rr, 0, 0), w - V(rr, 0, 0), w + V(0, 0, rr * .8), w - V(0, 0, min(rr * .6, w[2]))]
                if not pt:
                    pt = [V(-2.6, 1, 0), V(2.6, 1, 0), V(0, 1, 3.2)]
                C_.append(pt)
            n = min(len(x) for x in C_)
            A = np.array([x[:n] for x in C_])
            q['_t'], q['_p'] = T[::3], A
            return q
        x = P[0]
        M = [x.misura(float(np.clip(t, max(x.a, -1e8) + .02, min(x.b, 1e8) - .02))) for t in T]
        occ, vis = np.array([m['viso'] for m in M]), np.array([m['verso'] for m in M])
        pet = np.array([m['petto'] for m in M])
        man = np.array([m['mani'] for m in M])
        pie = np.array([m['piedi'] for m in M])
        g = np.exp(-.5 * (np.arange(-4, 5) / 2.6) ** 2)
        g /= g.sum()
        fil = lambda a: np.stack([np.convolve(np.pad(a[:, i], 4, 'edge'), g, 'valid') for i in range(3)], 1)
        q.update(_t=T, _v=fil(occ), _d=fil(vis), _c=fil(pet), _m=fil(man), _b=fil(pie))
        if c['tipo'] == 'spalla' and len(P) > 1:
            N = [P[1].misura(float(np.clip(t, max(P[1].a, -1e8) + .02, min(P[1].b, 1e8) - .02))) for t in T[::4]]
            q['_n'] = np.mean([m['nuca'] for m in N], 0)
        # chi è quasi fermo si riprende a macchina ferma
        for k in ('_v', '_c', '_m', '_b', '_d'):
            a = q[k]
            if np.linalg.norm(a.max(0) - a.min(0)) < .16:
                q[k] = np.repeat(a.mean(0)[None], len(a), 0)
        return q

    def camera(self, S, q, t):
        """la macchina al tempo t: (cam, distanza del fuoco, diaframma, centro della luce)"""
        self.ancora(S, q)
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
            pieno = {'totale': .58, 'gruppo': .84, 'vista': .9, 'evento': .80}[tipo]
            d = 1.0
            for p in rel:                                   # la distanza minima che fa stare tutti dentro
                z = p @ D
                d = max(d, z + abs(p @ right) * f / pieno, z + abs(p @ up) * f * asp / pieno)
            d = max(d, {'totale': 5.6 if L.interno else 8.0, 'gruppo': 3.2, 'vista': 7.5, 'evento': 2.5}[tipo]) * zoom
            to = cen + V(0, 0, {'totale': .55 if not L.interno else .25, 'vista': 1.4}.get(tipo, .0))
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
        if L.interno:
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
        w = q.get('mano', .0012)
        fr = np.linalg.norm(at - to)
        to = to + V(noise(t, 71, .35), noise(t, 72, .31), noise(t, 73, .37)) * w * fr
        return dict(at=at, to=to, lens=lens), fuoco, stop, (to if np.linalg.norm(at - to) < 14 else at + (to - at) / np.linalg.norm(to - at) * 10)

    def luce(self, S, q, t, cam, cen):
        """nei piani stretti la luce principale gira quel tanto che basta a illuminare il volto"""
        k = q.get('chiave')
        f = None
        if k is not None:
            f = (cam['at'] + V(0, 0, .45), q.get('fill', .5) * (np.linalg.norm(cam['at'] - cen) / 2.0) ** 1.2)
        return S.L.luce(t, cen, 3.2 if '_p' in q else 1.9, S.lampo, k, f)

    def _chiave(self, S, q, t):
        if q['cam']['tipo'] in ('totale', 'gruppo', 'vista', 'evento', 'dietro') or not q['chi']:
            return None
        m = q['chi'][0].misura(t)
        phi, _ = az_el(m['verso'])
        L = S.L.L
        if S.L.interno:
            s = V(*L['faro'][0]) - m['viso']
        else:
            s = V(*L['sole'])
        a, e = az_el(s)
        a = phi + float(np.clip((a - phi + 180) % 360 - 180, -40, 40))
        return (a, float(np.clip(e, 24, 46)))

    # --- prova di ogni inquadratura -------------------------------------------------------------------------------------
    def prova(self, S, q, t, ripeti=False):
        """disegna in piccolo e misura: quanto del volto si vede, quanto è luminoso, se qualcosa copre l'obiettivo"""
        gl = self.gl
        gl.formato('prova', 320, 180, 1.0)
        if not ripeti:
            S.aggiorna(t)
        cam, dist, stop, cen = self.camera(S, q, t)
        k = dict(S.L.L.get('look') or {})
        k['exposure'] = k.get('exposure', 0) + q.get('luce', 0.0)
        im = gl.frame(cam, self.luce(S, q, t, cam, cen), t, dof=(dist, stop), look=k, extra=lambda g: S.particelle(t))
        Z = gl.distanze()
        lum = im[::-1].astype(float) @ V(.2126, .7152, .0722)
        out = dict(media=float(lum.mean()), bianco=float((lum > 246).mean()), davanti=float((Z < .55).mean()), im=im)
        P = [S.persone[i] for i in q['ci']]
        voti, visi = [], []
        for p in P[:4] if q['cam']['tipo'] in ('totale', 'gruppo', 'evento') else P[:1]:
            if p.pose is None or not getattr(p, 'vivo', False):
                continue
            R, c = p.pose.R['head'], p.pose.P['head']
            H, h = p.att.H, p.att.h
            pt = [(x, H.ye + .02 + abs(x) * .6, H.ze + z) for x in (-.05, 0, .05) for z in (-.09, -.03, .03)]
            w = np.array([(c + R @ (V(*a) - h.head_['head'])) * p.scala for a in pt])
            X, Y, D = gl.su_schermo(w)
            ok = (X > 3) & (X < gl.w - 3) & (Y > 3) & (Y < gl.h - 3) & (D > .1)
            xi, yi = np.clip(X.astype(int), 0, gl.w - 1), np.clip(Y.astype(int), 0, gl.h - 1)
            vis = ok & (Z[yi, xi] > D - .16)
            voti.append(vis.mean())
            if vis.any():
                visi.append(float(lum[yi[vis], xi[vis]].mean()))
        out['visto'] = float(np.mean(voti)) if voti else 1.0
        out['viso'] = float(np.mean(visi)) if visi else None
        return out

    def fuori(self, S, q):
        """teste tagliate o corpi addosso all'obiettivo in qualche momento dell'inquadratura: chi cammina può uscire dal quadro"""
        self.ancora(S, q)
        tipo = q['cam']['tipo']
        if tipo in ('totale', 'gruppo', 'vista', 'evento', 'dettaglio') or not q['ci']:
            return 0.0
        orlo = 1.16 if tipo in ('primo', 'primissimo', 'spalla') else 1.0
        colpa = {}
        for t in np.linspace(q['a'] + .05, q['b'] - .05, 6):
            cam = self.camera(S, q, float(t))[0]
            D = cam['to'] - cam['at']
            D = D / np.linalg.norm(D)
            R = V(D[1], -D[0], 0) / (np.hypot(D[0], D[1]) + 1e-9)
            U = np.cross(R, D)
            k = cam['lens'] / 18
            for j, p in enumerate(S.persone):
                if not p.a <= t <= p.b or tipo == 'spalla' and j != q['ci'][0]:
                    continue
                a = p.misura(float(t))['viso'] - cam['at']
                z = float(a @ D)
                if z < .15:
                    continue
                x, y = float(a @ R) / z * k, float((a + V(0, 0, .17 * p.scala)) @ U) / z * k * 16 / 9
                petto = float((a - V(0, 0, .5 * p.scala)) @ U) / z * k * 16 / 9
                if j == q['ci'][0]:
                    c = .5 * (y > orlo) + .5 * (abs(x) > .94) + .3 * (z < .8)
                else:
                    c = (.35 if z < 3.5 else .15) * (y > 1.06 and abs(x) < .92 and petto > -1)
                colpa[j] = max(colpa.get(j, 0), c)
        return min(1.0, sum(colpa.values()))

    def scegli(self, S, q):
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
        migliore, voto = None, -1
        t = q['a'] + .55 * dur
        S.aggiorna(q['a'] + .25 * dur)
        prop = self.proposte(S, q)
        for n, c in enumerate(prop[:9]):
            q['cam'] = c
            for k in [k for k in q if k[0] == '_']:
                del q[k]
            q['mossa'] = [(.09, 0, 0), (.0, 5.0, 0), (.05, -3.5, 0), (.05, 0, -2.5), (-.06, 2.0, 0), (.04, 0, 2.0)][int(r.integers(6))]
            if c['tipo'] in ('totale', 'vista'):
                q['mossa'] = [(.14, 0, -2.0), (.06, 6.0, 0), (.10, -4.0, -1.5), (.03, 0, -5.0)][int(r.integers(4))]
            q['chiave'] = self._chiave(S, q, t)
            m = self.prova(S, q, t, ripeti=n > 0)
            v = m['visto'] - 2.5 * max(0, m['davanti'] - (.22 if c['tipo'] == 'spalla' else .04)) - .035 * n
            if c['tipo'] in ('dietro', 'dettaglio'):
                v = 1 - 2.5 * m['davanti'] - .035 * n
            v -= self.fuori(S, q)
            if v > voto:
                m['im'] = m['im'].copy()
                migliore, voto, mis = dict(cam=c, mossa=q['mossa'], chiave=q['chiave']), v, m
            if v > .80 - .035 * n:
                break
        q.update(migliore)
        q['tipo'] = q['cam']['tipo']
        for k in [k for k in q if k[0] == '_']:
            del q[k]
        # luce giusta: volti leggibili, niente bianchi bruciati
        ora = L.ora
        buio = ora in ('notte', 'tempesta', 'lucerna', 'carcere')
        lv, lm = (92, 58) if buio else (132, 112)
        w = 0.0
        if mis['viso'] is not None and q['tipo'] not in ('totale', 'vista', 'evento', 'dietro'):
            w = np.log2(lv / max(mis['viso'], 12)) * .55
        w2 = np.log2(lm / max(mis['media'], 12)) * .62
        w = w * .62 + w2 * .38 if w else w2
        q['luce'] = float(np.clip(w - 2.2 * max(0, mis['bianco'] - .06), -.75, .75))
        q['_im'] = mis['im']
        q['voto'] = [round(mis['visto'], 2), round(mis['media']), None if mis['viso'] is None else round(mis['viso']), round(mis['bianco'], 3)]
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
