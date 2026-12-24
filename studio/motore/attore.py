"""Un personaggio in scena: a ogni fotogramma prende la posa e l'espressione e muove corpo, occhi, capelli e stoffe."""
import numpy as np

from lp import act
from lp.human import FACE_UNITS, norm, rot

from . import calcolo as K
from .corpo import ossa

FI = {n: i for i, n in enumerate(FACE_UNITS)}
# quando si provano le inquadrature: 0 = tutto per davvero, 1 = stoffe assestate in fretta, 2 = stoffe che seguono il corpo
BOZZA = [0]


def palla(n=20, m=28):
    """sfera unitaria con le facce più fitte davanti (-y)"""
    th, ph = np.linspace(0, np.pi, n), np.linspace(0, 2 * np.pi, m, endpoint=False)
    t, p = np.meshgrid(th, ph, indexing='ij')
    v = np.stack([np.sin(t) * np.cos(p), -np.cos(t), np.sin(t) * np.sin(p)], -1).reshape(-1, 3)
    f = []
    for i in range(n - 1):
        for j in range(m):
            a, b, c, d = i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j
            f += [(a, b, c), (a, c, d)]
    return v, np.array(f, np.int32)


class HeadInfo:
    pass


class Attore:
    """gl = disegnatore; m = modello costruito da corpo.costruisci (con gli abiti già dentro)"""

    def __init__(self, gl, m, lod=0):
        self.gl, self.m, self.spec, self.lod = gl, m, m['spec'], lod
        self.h = m['h']
        self.H = HeadInfo()
        self.H.__dict__.update(m['H'])
        self.head_y = m['head_y']
        b, p, e = m['body'], m['parts'], m['eyes']
        self.meshes = []
        ao = b.get('ao', np.ones(len(b['v'])))
        self.body = gl.mesh('pelle', b['v'], b['n'], b['tri'], np.concatenate([b['col'], ao[:, None]], 1), tex=b['v'], cull=False)
        self.parts = gl.mesh('liscio', p['v'], p['v'] * 0 + 1, p['tri'], p['col'], uni=dict(rough=.35, grain=0.0, relief=0.0, scale=1.0), cull=False, shadow=False)
        s, f = palla()
        self.ball = s.astype(np.float32)
        R = e['R'] * .985
        v = np.concatenate([s * R, s * R])
        self.eyes = gl.mesh('occhio', v, v, np.concatenate([f, f + len(s)]), (1, 1, 1), tex=v, uni=dict(iris=e['col'], R=R), cull=False, shadow=False)
        self.R = R
        self.buf = {}
        self.locks = []
        hc = m['spec']['colors']['hair']
        from .gl import lin
        for l in m['locks']:
            if lod >= 2 and l['kind'] == 'sopracciglia':
                pass
            n, k = l['P'].shape[:2]
            nv = n * k * 3
            u = np.tile(np.array([-1, 0, 1.0]), n * k)
            t = np.repeat(np.tile(np.linspace(0, 1, k), n), 3)
            i = np.repeat(l['id'], k * 3)
            j = (np.arange(n)[:, None, None] * k + np.arange(k - 1)[None, :, None]) * 3 + np.arange(2)[None, None]
            j = j.reshape(-1)
            tr = np.stack([np.stack([j, j + 1, j + 4], 1), np.stack([j, j + 4, j + 3], 1)], 1).reshape(-1, 3)
            grey = m['spec']['colors'].get('grey', 0.0)
            par = np.zeros((nv, 4))
            par[:, 3] = grey
            au = np.repeat(l['ao'], 3) if 'ao' in l else np.ones(nv)
            dark, light = lin(hc[0]), lin(hc[1])
            if l['kind'] == 'sopracciglia':
                light = dark * .6 + light * .4
            g = gl.mesh('capelli', np.zeros((nv, 3)), np.zeros((nv, 3)), tr, np.concatenate([np.ones((nv, 3)), au[:, None]], 1), tex=np.stack([u, t, i], 1), par=par, uni=dict(dark=dark, light=light, streak=1.0 if l['kind'] != 'sopracciglia' else .3, gloss=dict(capelli=.55, barba=.22, sopracciglia=.0)[l['kind']]), cull=False)
            self.locks.append((l, g, np.zeros((nv, 3), np.float32), np.zeros((nv, 3), np.float32)))
        self.cloth = []
        for g in m['garments'].values():
            if len(g.get('vista', g['tri'])):
                self.cloth.append(Stoffa(gl, self, g))
        self.things = []          # oggetti rigidi agganciati a un osso: (maglia, osso, punti, normali)
        for q in m.get('rigid', ()):
            me = gl.mesh(q['mat'], q['v'], q['n'], q['tri'], q['col'], uni=q.get('uni'), cull=False)
            self.things.append((me, q))
        self.t = None

    def show(self, on):
        for x in [self.body, self.parts, self.eyes, *[l[1] for l in self.locks], *[c.mesh for c in self.cloth], *[t[0] for t in self.things]]:
            x.visible = on

    def tmp(self, k, like):
        if k not in self.buf:
            self.buf[k] = (np.zeros_like(like), np.zeros_like(like), np.zeros_like(like))
        return self.buf[k]

    def apply(self, pose, face=None, gaze=(0, 0), t=0.0, wind=((1, 0, 0), 0.0), dt=1 / 24, scala=1.0, piano=0.0):
        """scala = grandezza della persona (la posa è calcolata a grandezza naturale e poi ingrandita); piano = altezza del suolo già divisa per la scala"""
        h = self.h
        self.sc, self.piano = float(scala), float(piano)
        face = dict(face or {})
        gx, gy = gaze
        for s in ('Left', 'Right'):
            face[f'eyeLookDown{s}'] = face.get(f'eyeLookDown{s}', 0) + max(0, -gy) / 32
            face[f'eyeLookUp{s}'] = face.get(f'eyeLookUp{s}', 0) + max(0, gy) / 38
        w = np.zeros(len(FACE_UNITS), np.float32)
        for k, x in face.items():
            w[FI[k]] = x
        M = self.M = ossa(h, pose)
        # corpo
        b = self.m['body']
        r, o, n = self.tmp('body', b['v'])
        K.viso(b['v'], b['fi'], b['U'], w, r)
        K.pelle(r, b['B'], b['W'], M, o)
        K.normali(o, b['tri'], n)
        self._su(self.body, o, n)
        self.skin_now = o
        # occhi, ciglia, denti
        p = self.m['parts']
        r, o, n = self.tmp('parts', p['v'])
        K.viso(p['v'], p['fi'], p['U'], w, r)
        Rh, Ph = pose.R['head'], pose.P['head']
        Hh = h.head_['head']
        o[:] = (r - Hh) @ Rh.T + Ph
        K.normali(o, p['tri'], n)
        self._su(self.parts, o, n)
        vs, ns = [], []
        for c, sg in zip(self.m['eyes']['c'], (-1.2, 1.2)):
            Q = Rh @ rot((0, 0, 1), gx + sg) @ rot((1, 0, 0), -gy)
            q = self.ball @ Q.T.astype(np.float32)
            vs.append(q * self.R + ((c - Hh) @ Rh.T + Ph))
            ns.append(q)
        self._su(self.eyes, np.concatenate(vs), np.concatenate(ns))
        self.eye_at = [Ph + Rh @ (c - Hh) for c in self.m['eyes']['c']]
        # capelli
        act.H_Y[0] = self.head_y
        d, f = wind
        blow = act.hair_dyn(t, np.asarray(d, float), f, Rh, id(self) % 7, None)
        c0 = self.m['H']['c'] - np.array([0, 0, .03])
        for l, g, V, N in self.locks:
            P = l['P'] + np.tensordot(w, l['U'], 1)[:, None]
            if l['kind'] != 'sopracciglia':
                P = blow(P.astype(float), l['kind'])
                e = P - c0
                e = e / (np.linalg.norm(e, axis=2, keepdims=True) + 1e-9)
                e = .55 * l['n0'][:, None] + .75 * e if l['kind'] == 'capelli' else l['n0'][:, None] + .2 * e
            else:
                e = np.repeat(l['n0'][:, None], P.shape[1], 1)
            Q = ((P - Hh) @ Rh.T + Ph).astype(np.float32)
            K.ciocche(Q, (e @ Rh.T).astype(np.float32), l['w'], .22 if l['kind'] == 'capelli' else .4, V, N)
            self._su(g, V, N)
        # abiti
        for c in self.cloth:
            c.apply(M, pose, t, wind, dt)
        for me, q in self.things:
            R, P0 = pose.R[q['bone']], pose.P[q['bone']]
            self._su(me, (q['v'] - h.head_[q['bone']]) @ R.T + P0, q['n'] @ R.T)
        self.t = t

    def _su(self, mesh, v, n):
        mesh.update(v if self.sc == 1.0 else v * self.sc, n)

    def butta(self):
        for x in [self.body, self.parts, self.eyes, *[l[1] for l in self.locks], *[c.mesh for c in self.cloth], *[t[0] for t in self.things]]:
            self.gl.drop(x)


CAPS = (('thigh', 'calf', .080, .060), ('calf', 'foot', .058, .046), ('upperarm', 'lowerarm', .050, .042), ('lowerarm', 'hand', .042, .032))


def capsule(P, k=1.0):
    out = []
    for a, b, r0, r1 in CAPS:
        for s in 'lr':
            out.append([*P[f'{a}_{s}'], *P[f'{b}_{s}'], r0 * k, r1 * k])
    out.append([*P['thigh_l'], *P['thigh_r'], .098 * k, .098 * k])
    return np.array(out, np.float32)


class Stoffa:
    def __init__(self, gl, a, g):
        self.a, self.g = a, g
        n = len(g['v'])
        col = np.ones((n, 4))
        col[:, 3] = g.get('ao', 1.0)
        par = np.zeros((n, 4))
        par[:, 0] = np.clip(g['hem'] * 10, 0, 1)
        z = g['v'][:, 2]
        par[:, 1] = np.clip((.42 - z) / .42, 0, 1) ** 2 * g.get('dust', .5)
        self.mesh = gl.mesh(g.get('mat', 'stoffa'), g['v'], np.ones((n, 3)), g.get('vista', g['tri']), col, tex=g.get('tex', g['v']), par=par, uni=g['uni'], cull=False)
        self.T, self.Tn, self.N, self.Tg = (np.zeros((n, 3), np.float32) for _ in range(4))
        self.giu = np.tile(np.array([0, 0, -1], np.float32), (n, 1))
        self.x = None
        self.k = a.spec.get('bulk', 1.0)
        c = capsule(a.h.head_, self.k)
        self.cr = np.zeros((n, len(c)), np.float32)
        K.distanze(g['v'], c, 0.0, self.cr)
        r = g['rad']
        self.goal = np.clip(.22 - .62 * r, .045, .22).astype(np.float32)
        self.sotto = None
        t = next((c for c in a.cloth if c.g.get('name') == 'tunica'), None)
        manto = g.get('name') == 'manto' and 'corazza' not in a.m['garments'] if hasattr(a, 'm') else False
        if (g.get('name') == 'mantello' or manto) and t is not None:      # da seduti o distesi il mantello si posa sulla tunica invece di gonfiarsi
            v, u = np.asarray(g['v']), np.asarray(t.g['v'])
            J, D = np.empty((n, 4), int), np.empty((n, 4))
            for i in range(0, n, 512):
                d = np.linalg.norm(v[i:i + 512, None] - u[None], axis=2)
                J[i:i + 512] = np.argpartition(d, 4, 1)[:, :4]
                D[i:i + 512] = np.take_along_axis(d, J[i:i + 512], 1)
            q = 1 / (D + .006)
            w = [np.clip(np.where(np.isin(g['B'], [a.h.bi[f'thigh_{s}'], a.h.bi[f'calf_{s}']]), g['W'], 0).sum(1) * 1.7, 0, 1) for s in 'lr']
            if manto:                                              # sulle spalle il manto resta appoggiato alla tunica anche quando le braccia si muovono
                w = [np.clip((.050 - D.min(1)) / .030, 0, 1) * np.clip((v[:, 2] - .75 * v[:, 2].max()) / (.12 * v[:, 2].max()), 0, 1), None]
            self.sotto = (t, J, (q / q.sum(1, keepdims=True)).astype(np.float32), w)

    def apply(self, M, pose, t, wind, dt):
        g = self.g
        K.pelle(g['v'], g['B'], g['W'], M, self.T)
        if self.sotto is not None:
            t0, J, q, w = self.sotto
            u = [pose.P[f'calf_{s}'] - pose.P[f'thigh_{s}'] for s in 'lr']
            giu = pose.R['pelvis'] @ np.array([0, 0, -1.0])       # quanto la coscia è piegata rispetto al bacino, e quanto è orizzontale
            k = [float(np.clip(min((np.hypot(d[0], d[1]) / (np.linalg.norm(d) + 1e-9) - .62) / .30, (.72 - giu @ d / (np.linalg.norm(d) + 1e-9)) / .45), 0, 1)) for d in u]
            if w[1] is None:
                X, N = (t0.x if t0.x is not None else t0.T), t0.N
                self.T += ((X[J] * q[..., None]).sum(1) + N[J[:, 0]] * .017 - self.T) * w[0][:, None].astype(np.float32)
            elif max(k) > 0:
                k = [x * x * (3 - 2 * x) for x in k]
                X, N = (t0.x if t0.x is not None else t0.T), t0.N
                f = np.minimum(1, w[0] * k[0] + w[1] * k[1])[:, None].astype(np.float32)
                self.T += ((X[J] * q[..., None]).sum(1) + N[J[:, 0]] * .016 - self.T) * f
        if self.a.lod >= 2 or g.get('rigid') or BOZZA[0] == 2:
            K.normali(self.T, g['tri'], self.N)
            self.a._su(self.mesh, self.T, self.N)
            self.x = None
            return
        K.gira(g['out'], g['B'], g['W'], M, self.Tn)
        K.gira(self.giu, g['B'], g['W'], M, self.Tg)
        d, f = wind
        wv = np.asarray(d, np.float32) * f * 16
        cp = capsule(pose.P, self.k)
        first = self.x is None or self.a.t is None or abs(t - self.a.t) > .4
        if first:
            self.x, self.xp = self.T.copy(), self.T.copy()
        for k in range((8 if BOZZA[0] else 22) if first else 1):
            K.stoffa(self.x, self.xp, self.T, self.Tn, self.Tg, g['rad'], g['back'], g['inv'], self.goal, g['E'], g['L'], g['ks'], cp, self.cr, self.a.piano + .004, 6.5, wv, .93 if not first else .85, 5, dt, t)
        K.normali(self.x, g['tri'], self.N)
        self.a._su(self.mesh, self.x, self.N)
