"""
Animali scolpiti (serie/animali.py): una sola pelle continua mossa dalle ossa. I piedi poggiano davvero: la posizione degli zoccoli
decide le zampe, non il contrario. Camminano, corrono, brucano, si accucciano, si siedono. Guardano verso +x.
"""
from pathlib import Path

import numpy as np

from . import geo as G

V = lambda *a: np.array(a, float)
CASSA = Path(__file__).resolve().parents[1] / 'materiali' / 'animali'
_PRONTI = {}

# passo e corsa: metri per ciclo; alza: altezza del piede in aria; giu: di quanto scende il corpo da accucciato; collo e testa quando bruca
MODI = {
    'leone': dict(tipo='felino', passo=1.15, corsa=2.7, alza=.075, giu=-.395, collo=-100, testa=-50),
    'leonessa': dict(tipo='felino', passo=1.12, corsa=2.7, alza=.075, giu=-.395, collo=-100, testa=-50),
    'cavallo': dict(tipo='ungulato', passo=1.55, corsa=3.7, alza=.13, giu=-.70, collo=-108, testa=-48),
    'asino': dict(tipo='ungulato', passo=1.10, corsa=2.5, alza=.09, giu=-.55, collo=-104, testa=-46),
    'pecora': dict(tipo='ungulato', passo=.62, corsa=1.35, alza=.045, giu=-.235, collo=-82, testa=-34),
    'montone': dict(tipo='ungulato', passo=.70, corsa=1.5, alza=.05, giu=-.265, collo=-82, testa=-34),
    'bue': dict(tipo='ungulato', passo=1.25, corsa=2.7, alza=.09, giu=-.585, collo=-86, testa=-40),
    'cammello': dict(tipo='ungulato', passo=1.75, corsa=3.6, alza=.14, giu=-.98, collo=-95, testa=-30),
}


def esiste(nome):
    return nome in MODI and (CASSA / f'{nome}.npz').exists()


def carica(nome):
    if nome not in _PRONTI:
        z = np.load(CASSA / f'{nome}.npz')
        d = dict(ossa=[str(x) for x in z['ossa']], J=z['giunti'].astype(float))
        for a, (v, t, n, c, w) in dict(pelle=('v', 't', 'n', 'c', 'w'), occhi=('ve', 'te', 'ne', 'ce', 'we')).items():
            W = z[w].astype(np.float32)
            i = np.argsort(-W, 1)[:, :4]
            q = np.take_along_axis(W, i, 1)
            f = G.Forma(z[v].astype(float), z[t].astype(int), z[n].astype(float) / (127 if a == 'pelle' else 1), z[c].astype(float))
            if a == 'pelle':
                f.ao = z['ao'].astype(float) / 255
            if a == 'pelle':                                     # dove si monta in sella
                k = (np.abs(f.v[:, 0] - .06) < .10) & (np.abs(f.v[:, 1]) < .06)
                d['sella'] = np.array([.06, 0, f.v[k, 2].max() if k.any() else d['J'][0][2]])
            d[a] = dict(f=f, i=i, w=(q / q.sum(1, keepdims=True)).astype(np.float32), v=f.v.astype(np.float32), n=f.n.astype(np.float32))
        _PRONTI[nome] = d
    return _PRONTI[nome]


def rot(g):
    """giro nel piano del corpo: positivo = il muso sale"""
    a = np.radians(g)
    c, s = np.cos(a), np.sin(a)
    return np.array([[c, 0, -s], [0, 1, 0], [s, 0, c]])


def morbido(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def piega(H, T, a, b, verso):
    """due segmenti da H a T: angoli assoluti del primo e del secondo; verso = da che parte va il ginocchio"""
    d = T - H
    L = float(np.clip(np.hypot(*d), abs(a - b) + 1e-3, a + b - 1e-4))
    th = np.arctan2(d[1], d[0])
    k = np.arccos(np.clip((a * a + L * L - b * b) / (2 * a * L), -1, 1))
    t1 = th + verso * k
    K = H + a * V(np.cos(t1), np.sin(t1))
    e = H + L * V(np.cos(th), np.sin(th)) - K
    return t1, float(np.arctan2(e[1], e[0])), K


class Animale:
    def __init__(self, L, specie, at=(0, 0, 0), yaw=0.0, scala=1.0, seme=0, posa='sta', guarda=None):
        self.L, self.nome, self.at, self.yaw, self.k, self.seme, self.posa = L, specie, V(*at), yaw, scala, seme, posa
        self.testa_at = self.at + V(0, 0, .8 * scala)      # serve a chi lo guarda prima del primo movimento
        self.d, self.o = carica(specie), MODI[specie]
        self.J = {b: self.d['J'][i] for i, b in enumerate(self.d['ossa'])}
        r = np.random.default_rng(seme * 7 + 1)
        tono = r.uniform(.86, 1.12) * (1 + V(.04, 0, -.05) * r.uniform(-1, 1))
        self.m = {}
        for a, uni in (('pelle', dict(rough=.90, grain=.26, relief=.020, scale=5.0)), ('occhi', dict(rough=.16, grain=0.0, relief=0.0, scale=1.0))):
            f = self.d[a]['f'].copy()
            if a == 'pelle':
                f.c, f.ao = f.c * tono, self.d[a]['f'].ao
            self.m[a, 0] = (L.forma(f, 'cuoio', gruppo='mobile', cull=False, ombra=a == 'pelle', uni=uni), f)
        self.visibile = True
        self.guarda = guarda
        self.zampe = []
        for i, (z, s) in enumerate((('f', 's'), ('f', 'd'), ('h', 's'), ('h', 'd'))):
            J = self.J
            n = [f'{x}{z}_{s}' for x in ('abp' if z == 'f' else 'abcp')]
            P = [J[x][[0, 2]] for x in n]
            seg = [P[k + 1] - P[k] for k in range(len(P) - 1)]
            self.zampe.append(dict(n=n, P=P, l=[float(np.hypot(*q)) for q in seg], a=[float(np.arctan2(q[1], q[0])) for q in seg], y=J[n[0]][1], dietro=z == 'h'))

    def mostra(self, on):
        self.visibile = on
        for m, _ in self.m.values():
            m.visible = on

    def piedi(self, posa, fase, corsa):
        """per ogni zampa: spostamento del piede (x, z), giro del piede, giro dello stinco di dietro"""
        o, out = self.o, []
        S = o['corsa'] if corsa else o['passo']
        D = .30 if corsa else .62
        off = (0, .13, .52, .66) if corsa else (.25, .75, 0, .5)
        for i, z in enumerate(self.zampe):
            u = (fase + off[i]) % 1
            A = S * D * (1.0 if not corsa else .92)
            if u < D:
                k = u / D
                x, h = A * (.5 - k), 0.0
                g = -26 * morbido((k - .72) / .28) * (1.4 if corsa else 1)
                c = -x / (z['l'][-1] * 3.2) * 57
            else:
                w = (u - D) / (1 - D)
                x = A * (-.5 + morbido(w))
                h = o['alza'] * (2.1 if corsa else 1.0) * np.sin(np.pi * w ** .85)
                g = -(74 if corsa else 58) * np.sin(np.pi * min(1, w * 1.12)) ** 1.2 * (1 - w * .5)
                c = -x / (z['l'][-1] * 3.2) * 57 + (30 if corsa else 20) * np.sin(np.pi * w)
            out.append((x, h, g, c))
        return out

    def muovi(self, t, at=None, yaw=None, passo=None, posa=None):
        """passo = metri percorsi (None = fermo)"""
        if at is not None:
            self.at = V(*at)
        if yaw is not None:
            self.yaw = yaw
        posa = posa or self.posa
        o, J, ph = self.o, self.J, self.seme * 1.7
        k = self.k
        corsa = posa == 'corre' and passo is not None
        fel = o['tipo'] == 'felino'
        alt = J['corpo'][2]
        giro = (passo or 0.0) / k / (o['corsa'] if corsa else o['passo']) + self.seme * .37
        an = 2 * np.pi * giro
        dz, dx, pit, rol = 0.0, 0.0, 0.0, 0.0
        ncol, ntes = .8 * np.sin(t * .9 + ph) + 1.2 * np.sin(t * .37 + ph * 2), 1.2 * np.sin(t * .8 + ph + 1)
        yawt = 17 * np.sin(t * .43 + ph) * morbido(.5 + 1.2 * np.sin(t * .19 + ph * 3))
        coda = 9 * np.sin(t * 1.3 + ph)
        if passo is not None:
            P = self.piedi(posa, giro, corsa)
            yawt *= .25
            if corsa:
                dz, pit = .055 * alt * np.sin(an + 1.2), 4.6 * np.sin(an + 2.6)
                ncol, ntes = -7 * np.sin(an + 2.2) - 6, 4 * np.sin(an + 1.8) + 4
                coda = 30 + 8 * np.sin(an * 1.0)
            else:
                dz, pit, rol = -.012 * alt + .010 * alt * np.sin(an * 2), .7 * np.sin(an * 2 + .6), 1.3 * np.sin(an)
                ncol, ntes = 3.0 * np.sin(an * 2 + .4) + (-9 if fel else 0), -1.6 * np.sin(an * 2 + .4) + (5 if fel else 0)
                coda = 6 + 5 * np.sin(an)
        elif posa == 'giace':
            dz = o['giu']
            if fel:
                P = [(.34, 0, 0, 0), (.38, 0, 0, 0), (.30, 0, 0, 83), (.27, 0, 0, 83)]
                pit, ncol, ntes = 3.0, 6 + ncol, 2 + ntes
                if self.seme % 3 == 1:                               # testa sulle zampe
                    ncol, ntes, yawt = -52 + ncol * .5, -14 + ntes, yawt * .3
            else:
                a = self.zampe[0]['l'][0]
                P = [(-.10 * a, .02 * a, -120, 0), (-.2 * a, .02 * a, -120, 0), (.62 * a, 0, 0, 80), (.55 * a, 0, 0, 80)]
            coda = 34 + 6 * np.sin(t * .8 + ph) * morbido(np.sin(t * .31 + ph) * 2)
        elif posa == 'siede':
            dz, pit, dx = -.265 * alt / .66, 33.0, .02
            P = [(-.10, 0, 0, 0), (-.06, 0, 0, 0), (.33, 0, 0, 80), (.30, 0, 0, 80)]
            ncol, ntes = -14 + ncol, -2 + ntes
            coda = 62 + 5 * np.sin(t * .8 + ph)
        else:
            P = [(0, 0, 0, 0)] * 4
            dz, rol = -.004 * alt + .002 * np.sin(t * 1.7 + ph), .5 * np.sin(t * .5 + ph)
            if posa == 'bruca':
                b = .5 + .5 * np.tanh(4 * np.sin(t * .35 + ph))
                ncol, ntes, yawt = ncol + o['collo'] * b, ntes + o['testa'] * b + 4 * b * np.sin(t * 5.2), yawt * (1 - b * .6)
                pit, dz = -5.0 * b, dz - .03 * alt * b
        # il corpo
        W = G.giro(self.yaw) * k
        R0 = rot(pit) @ G.giro(rol, 'x')
        r0 = J['corpo'] + V(dx, 0, dz)
        resp = 1 + .014 * np.sin(t * 1.7 + ph) if passo is None else 1.0
        M = {'corpo': (R0 * V(1, resp, resp), r0)}

        def figlio(n, padre, R):
            Rp, pp = M[padre]
            M[n] = (R, pp + (R0 if padre == 'corpo' else Rp) @ (J[n] - J[padre]))
        figlio('collo', 'corpo', G.giro(yawt * .45) @ rot(pit * .4 + ncol) @ G.giro(rol * .5, 'x'))
        figlio('testa', 'collo', G.giro(yawt) @ rot(ntes + (ncol * .35 if abs(ncol) < 20 else 0)))
        lato = 13 * np.sin(t * 1.1 + ph)
        for n, (p, q) in dict(coda1=('corpo', .45), coda2=('coda1', .85), coda3=('coda2', 1.15)).items():
            figlio(n, p, G.giro(lato * q) @ rot(pit * .6 - coda * q if posa in ('giace', 'siede') else pit - coda * q))
        # le zampe: dal piede in su
        Hc = lambda z: (r0 + R0 @ (J[z['n'][0]] - J['corpo']))
        for z, (x, h, g, c) in zip(self.zampe, P):
            H3 = Hc(z)
            H, y = H3[[0, 2]], H3[1]
            F = z['P'][-1] + V(x, h)
            if not z['dietro']:
                t1, t2, K = piega(H, F, z['l'][0], z['l'][1], 1)
                A = (t1, t2)
                Q = [H, K, K + z['l'][1] * V(np.cos(t2), np.sin(t2))]
            else:
                a3 = z['a'][2] - np.radians(c)                       # lo stinco: dal garretto al piede
                C = F - z['l'][2] * V(np.cos(a3), np.sin(a3))
                t1, t2, K = piega(H, C, z['l'][0], z['l'][1], 1)
                C = K + z['l'][1] * V(np.cos(t2), np.sin(t2))
                A = (t1, t2, a3)
                Q = [H, K, C, C + z['l'][2] * V(np.cos(a3), np.sin(a3))]
            for n, p, a, a0 in zip(z['n'], Q, A, z['a']):
                M[n] = (rot(np.degrees(a - a0)), V(p[0], y, p[1]))
            M[z['n'][-1]] = (rot(g), V(Q[-1][0], y, Q[-1][1]))
        # alla scena
        B = np.empty((len(self.d['ossa']), 3, 4), np.float32)
        for i, b in enumerate(self.d['ossa']):
            R, p = M[b]
            B[i, :, :3] = W @ R
            B[i, :, 3] = self.at + W @ (p - R @ J[b])
        for a in ('pelle', 'occhi'):
            q = self.d[a]
            T = np.einsum('vk,vkij->vij', q['w'], B[q['i']])
            self.m[a, 0][0].update(np.einsum('vij,vj->vi', T[:, :, :3], q['v']) + T[:, :, 3], np.einsum('vij,vj->vi', T[:, :, :3], q['n']))
        self.testa_at = self.at + W @ M['testa'][1]
        self.sella = self.at + W @ (r0 + R0 @ (self.d['sella'] - J['corpo'])), W @ R0 / k      # punto e direzione della sella


def fermo(L, specie, posa='bruca', t=4.5, seme=0):
    """la forma di un animale fermo in una posa: per le greggi lontane, tante copie di poche figure"""
    nome = specie + '_lontana' if (CASSA / f'{specie}_lontana.npz').exists() else specie
    if nome not in MODI:
        MODI[nome] = MODI[specie]
    n0 = len(L.maglie)
    a = Animale(L, nome, seme=seme, posa=posa)
    a.muovi(t, (0, 0, 0), 0, None, posa)
    F = []
    for m, f in a.m.values():
        g = G.Forma(m.dyn[:, :3].astype(float).copy(), f.t, m.dyn[:, 3:].astype(float).copy(), f.c)
        g.ao = getattr(f, 'ao', None) if getattr(f, 'ao', None) is not None else np.ones(len(g.v))
        F.append(g)
    ao = np.concatenate([g.ao for g in F])
    for m in L.maglie[n0:]:
        L.gl.drop(m)
    del L.maglie[n0:]
    u = G.unisci(*F)
    u.ao = ao
    return u


def occupato(L, h):
    """dove ci sono già alberi, sassi e muretti: restituisce f(x, y) = metri liberi attorno"""
    from scipy.spatial import cKDTree
    P, D = [], []
    for m in L.maglie:
        if m.inst is None:
            v = m.dyn[:, :3]
            k = v[:, 2] > h(v[:, 0], v[:, 1]) + .14
            if k.any() and np.ptp(v[:, 0]) < 60:
                P.append(v[k][::3, :2])
        elif m.copie is not None:
            I, _, r = m.copie
            k = r > .32
            if k.any():
                D.append(np.c_[I[k, 3], I[k, 7], np.minimum(.95, r[k] * .75)])
    T = cKDTree(np.concatenate(P)) if P else None
    D = np.concatenate(D) if D else np.zeros((0, 3))

    def f(x, y):
        a = T.query((x, y))[0] if T is not None else 9.0
        b = float((np.hypot(D[:, 0] - x, D[:, 1] - y) - D[:, 2]).min()) if len(D) else 9.0
        return min(a, b)
    return f


def gregge(L, h, vive, lontane, seme=0, specie='pecora', pose=('bruca', 'bruca', 'sta'), notte=False):
    """vive: [(x, y, verso, posa)] si muovono davvero; lontane: [(x, y)] sono copie ferme, piccole nell'inquadratura"""
    from . import natura as N
    r = np.random.default_rng(seme + 5)
    B = [Animale(L, specie, (x, y, float(h(x, y))), yaw, r.uniform(.90, 1.06), seme * 3 + i, posa) for i, (x, y, yaw, posa) in enumerate(vive)]

    def mv(t, dt):
        for a in B:
            a.muovi(t)
    if B:
        L.moto.append(mv)
        mv(0, 0)
        L.bestie = getattr(L, 'bestie', []) + B
    P = np.array(lontane, float).reshape(-1, 2)
    if len(P):
        k = r.integers(0, len(pose), len(P))
        for i, posa in enumerate(pose):
            q = P[k == i]
            if len(q):
                L.forma(fermo(L, specie, posa, 4.5 if posa == 'bruca' else 1.0 + i, i + 1), 'cuoio', gruppo='fermo', cull=False, uni=dict(rough=.90, grain=.26, relief=.020, scale=5.0),
                        inst=N.matrici(np.c_[q, h(q[:, 0], q[:, 1])], (.86, 1.06), None, 0, seme + i))
    return B
