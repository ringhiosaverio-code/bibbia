"""
Corpo umano parametrico (MakeHuman / MPFB2 e "Face Units", entrambi CC0) tutto in numpy:
forma, stilizzazione da film d'animazione, scheletro, pelle che segue le ossa, espressioni del viso.

Unità: metri, Z in alto, il personaggio guarda verso -Y; piedi a terra (z = 0).
Ogni osso ha un sistema di riferimento parallelo al mondo nella posa di riposo: una rotazione locale
si scrive quindi con gli assi del mondo (X = piega avanti/indietro, Y = inclina di lato, Z = gira).
"""
import gzip
import json
from functools import lru_cache
from pathlib import Path

import numpy as np

ASSETS = Path(__file__).resolve().parents[1] / 'assets'
MH = ASSETS / 'mpfb2'
UNITS = ASSETS / 'faceunits01/targets/faceunits'


def smooth(x, a, b):
    t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def norm(a):
    a = np.asarray(a, float)
    return a / (np.linalg.norm(a, axis=-1, keepdims=True) + 1e-12)


def rot(axis, angle):
    """matrice di rotazione (asse, angolo in gradi)"""
    x, y, z = norm(axis)
    a = np.radians(angle)
    c, s, C = np.cos(a), np.sin(a), 1 - np.cos(a)
    return np.array([[c + x * x * C, x * y * C - z * s, x * z * C + y * s],
                     [y * x * C + z * s, c + y * y * C, y * z * C - x * s],
                     [z * x * C - y * s, z * y * C + x * s, c + z * z * C]])


def euler(x=0.0, y=0.0, z=0.0):
    """gradi: X piega (positivo = in avanti), Y inclina (positivo = verso la destra dello schermo), Z gira"""
    return rot((0, 0, 1), z) @ rot((0, 1, 0), y) @ rot((1, 0, 0), x)


def frame(d, p):
    """base ortonormale: primo asse d, secondo asse la parte di p perpendicolare a d"""
    d = norm(d)
    q = np.asarray(p, float) - d * np.dot(p, d)
    if np.linalg.norm(q) < 1e-6:
        q = np.array([0, 0, 1.0]) - d * d[2]
    q = norm(q)
    return np.stack([d, q, np.cross(d, q)], 1)


def _conv(v):
    return np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1) * 0.1


@lru_cache(None)
def base():
    """maglia di partenza: vertici, coordinate della texture, facce, gruppo di ogni faccia"""
    v, vt, faces, ftex, fgroup, g = [], [], [], [], [], None
    for line in open(MH / '3dobjs/base.obj'):
        p = line.split()
        if not p:
            continue
        if p[0] == 'v':
            v.append([float(x) for x in p[1:4]])
        elif p[0] == 'vt':
            vt.append([float(x) for x in p[1:3]])
        elif p[0] in 'og' and len(p) > 1:
            g = p[1]
        elif p[0] == 'f':
            c = [q.split('/') for q in p[1:]]
            faces.append([int(q[0]) - 1 for q in c])
            ftex.append([int(q[1]) - 1 if len(q) > 1 and q[1] else 0 for q in c])
            fgroup.append(g)
    groups = json.load(open(MH / 'mesh_metadata/basemesh_vertex_groups.json'))
    idx = {k: np.concatenate([np.arange(a, b + 1) for a, b in r]) for k, r in groups.items()}
    return dict(v=np.array(v), vt=np.array(vt), faces=faces, ftex=ftex, group=np.array(fgroup), verts=idx)


@lru_cache(None)
def target(path):
    """spostamenti di una forma: (indici, delta) in unità MakeHuman; 'face:nome' per le espressioni"""
    f = open(UNITS / f'{path[5:]}.target') if path.startswith('face:') else gzip.open(MH / 'targets' / f'{path}.target.gz', 'rt')
    idx, d = [], []
    with f:
        for line in f:
            if line.strip() and not line.startswith('#'):
                p = line.split()
                idx.append(int(p[0]))
                d.append([float(x) for x in p[1:4]])
    return np.array(idx, int), np.array(d).reshape(-1, 3)


FACE_UNITS = sorted(p.stem for p in UNITS.glob('*.target')) if UNITS.exists() else []


def region(*names, p=1.0):
    """zona del corpo (0-1 per vertice) ricavata da quanto la muove una forma"""
    r = np.zeros(len(base()['v']))
    for n in names:
        i, d = target(n)
        m = np.linalg.norm(d, axis=1)
        r[i] = np.maximum(r[i], m / m.max())
    return r ** p


def macro(gender=1.0, age='young', old=0.0, race=(('caucasian', 1.0),), muscle=0.5, weight=0.5, height=0.5, ideal=0.5):
    """pesi delle forme generali: gender 1 uomo, 0 donna; age young/child/baby; old = parte anziana; il resto fra 0 e 1"""
    out = {}
    ages = [(age, 1 - old), ('old', old)] if old else [(age, 1.0)]
    genders = [(n, w) for n, w in (('male', gender), ('female', 1 - gender)) if w > 0]

    def three(x, name):
        if x >= 0.5:
            return [(f'average{name}', 1 - (x - 0.5) * 2), (f'max{name}', (x - 0.5) * 2)]
        return [(f'min{name}', 1 - x * 2), (f'average{name}', x * 2)]

    for g, gw in genders:
        for a, aw in ages:
            for r, rw in race:
                out[f'macrodetails/{r}-{g}-{a}'] = gw * aw * rw
            for m, mw in three(muscle, 'muscle'):
                for w, ww in three(weight, 'weight'):
                    k = gw * aw * mw * ww
                    if k <= 1e-6:
                        continue
                    out[f'macrodetails/universal-{g}-{a}-{m}-{w}'] = k
                    h, p = (height - 0.5) * 2, (ideal - 0.5) * 2
                    if h:
                        out[f"macrodetails/height/{g}-{a}-{m}-{w}-{'max' if h > 0 else 'min'}height"] = k * abs(h)
                    if p:
                        out[f"macrodetails/proportions/{g}-{a}-{m}-{w}-{'ideal' if p > 0 else 'uncommon'}proportions"] = k * abs(p)
    return out


def both(name, w):
    """la stessa forma a sinistra e a destra: 'eyes/eye-scale-incr' -> l- e r-"""
    d, n = name.split('/')
    return {f'{d}/l-{n}': w, f'{d}/r-{n}': w}


class Human:
    """Un corpo con la sua forma. head/eyes = quanto ingrandire testa e occhi rispetto al vero (stile cartone)."""

    def __init__(self, shape, head=1.05, eyes=1.12, hands=1.03):
        B = base()
        raw = B['v'].copy()
        for k, w in shape.items():
            if abs(w) > 1e-6:
                i, d = target(k)
                np.add.at(raw, i, d * w)
        v = _conv(raw)
        self.G = B['verts']
        self.unit_scale = np.ones(len(v))
        J = self._joints(v)
        # occhi più grandi: si allarga la zona intorno al centro di ogni occhio
        for s in 'lr':
            c = v[self.G[f'helper-{s}-eye']].mean(0)
            r = np.linalg.norm((v - c) * [1, .8, 1], axis=1)
            k = 1 + (eyes - 1) * (1 - smooth(r, .017, .042))
            near = (v[:, 0] * c[0] > 0) | (np.abs(v[:, 0]) < .004)
            k = np.where(near, k, 1)
            v = c + (v - c) * k[:, None]
            self.unit_scale *= k
        # testa: si scala dal collo in su
        c = J['head'][0]
        k = 1 + (head - 1) * smooth(v[:, 2], c[2] - .03, c[2] + .06)
        k = np.where(np.abs(v[:, 0]) < .16, k, 1)
        v = c + (v - c) * k[:, None]
        self.unit_scale *= k
        for s in ('l', 'r'):
            c = J[f'hand_{s}'][0]
            sgn = 1 if s == 'l' else -1
            d = norm(J[f'middle_01_{s}'][0] - c)
            w = smooth((v - c) @ d, -.01, .03) * (v[:, 0] * sgn > .3)
            v = c + (v - c) * (1 + (hands - 1) * w)[:, None]
        v[:, 2] -= v[self.G['body'], 2].min()
        self.v = v
        self._skeleton()

    # --- scheletro ---
    @staticmethod
    def _joints(v):
        rig = json.load(open(MH / 'rigs/standard/rig.game_engine.json'))
        G = base()['verts']

        def at(j):
            if j['strategy'] == 'CUBE':
                return v[G[j['cube_name']]].mean(0)
            return v[j['vertex_indices']].mean(0)

        return {k: (at(b['head']), at(b['tail']), b['parent']) for k, b in rig.items()}

    def _skeleton(self):
        J = self._joints(self.v)
        order, done = [], set()
        while len(order) < len(J):
            for k, (_, _, p) in J.items():
                if k not in done and (not p or p in done):
                    order.append(k)
                    done.add(k)
        self.bones = order
        self.bi = {k: i for i, k in enumerate(order)}
        self.head_ = {k: J[k][0] for k in order}
        self.tail_ = {k: J[k][1] for k in order}
        self.parent = {k: J[k][2] or None for k in order}
        w = json.load(open(MH / 'rigs/standard/weights.game_engine.json'))['weights']
        W = np.zeros((len(self.v), len(order)), np.float32)
        for k, l in w.items():
            if l:
                a = np.array(l)
                W[a[:, 0].astype(int), self.bi[k]] = a[:, 1]
        # gli elementi del viso (occhi, denti, lingua, ciglia) seguono la testa
        for g in ('helper-l-eye', 'helper-r-eye', 'helper-upper-teeth', 'helper-lower-teeth', 'helper-tongue',
                  'helper-l-eyelashes-1', 'helper-l-eyelashes-2', 'helper-r-eyelashes-1', 'helper-r-eyelashes-2'):
            W[self.G[g]] = 0
            W[self.G[g], self.bi['head']] = 1
        s = W.sum(1, keepdims=True)
        self.W = np.where(s > 0, W / np.maximum(s, 1e-6), 0)
        # mani: direzione delle dita e normale del palmo a riposo
        self.hand = {}
        for s, sg in (('l', 1), ('r', -1)):
            h = self.head_[f'hand_{s}']
            d = norm(self.head_[f'middle_01_{s}'] - h)
            a = self.head_[f'index_01_{s}'] - self.head_[f'pinky_01_{s}']
            n = norm(np.cross(d, a)) * sg
            self.hand[s] = (d, n)

    def units(self, names):
        """spostamenti (per tutti i vertici) delle espressioni richieste, adattati alla stilizzazione"""
        out = {}
        for n in names:
            i, d = target(f'face:{n}')
            full = np.zeros_like(self.v)
            full[i] = _conv(d) * self.unit_scale[i][:, None]
            out[n] = full
        return out


class Pose:
    """Posa: rotazioni locali per osso, posizione del bacino, mani e piedi guidati da un bersaglio (IK)."""

    def __init__(self, h: Human):
        self.h = h
        self.L = {}
        self.root = np.zeros(3)      # spostamento del bacino
        self.turn = np.eye(3)        # orientamento generale
        self.arm = {}                # 'l'/'r' -> dict(to, pole, dir, palm, curl)
        self.leg = {}                # 'l'/'r' -> dict(to, pole, toe)
        self.fingers = {'l': 0.25, 'r': 0.25}

    def set(self, bone, R):
        self.L[bone] = R
        return self

    def solve(self):
        h, H = self.h, self.h.head_
        R, P = {}, {}
        for b in h.bones:
            p = h.parent[b]
            if p is None:
                R[b], P[b] = np.eye(3), H[b].copy()
                continue
            if b == 'pelvis':
                P[b] = H[b] + self.root
                R[b] = self.turn @ self.L.get(b, np.eye(3))
                continue
            P[b] = P[p] + R[p] @ (H[b] - H[p])
            R[b] = R[p] @ self.L.get(b, np.eye(3))
        self.twist = {}
        for s in 'lr':
            if s in self.leg:
                self._ik(R, P, f'thigh_{s}', f'calf_{s}', f'foot_{s}', self.leg[s], rest_pole=(0, -1, 0))
                toe = self.leg[s].get('toe')
                if toe is not None:
                    up = self.leg[s].get('up', (0, 0, 1))
                    rest = norm(H[f'ball_{s}'] - H[f'foot_{s}'])
                    rest = norm(rest * [1, 1, 0])
                    R[f'foot_{s}'] = frame(toe, up) @ frame(rest, (0, 0, 1)).T
                    self._down(R, P, f'foot_{s}')
            if s in self.arm:
                a = self.arm[s]
                self._ik(R, P, f'upperarm_{s}', f'lowerarm_{s}', f'hand_{s}', a, rest_pole=(0, 1, -.25))
                d0, n0 = h.hand[s]
                fore = R[f'lowerarm_{s}']
                d = a.get('dir')
                n = a.get('palm')
                if d is None:
                    d = fore @ d0
                if n is None:
                    n = fore @ n0
                R[f'hand_{s}'] = frame(d, n) @ frame(d0, n0).T
                self._down(R, P, f'hand_{s}', skip_self=True)
                # torsione dell'avambraccio distribuita lungo il braccio
                ax = norm(P[f'hand_{s}'] - P[f'lowerarm_{s}'])
                rel = R[f'hand_{s}'] @ fore.T
                u = np.cross(ax, [0, 0, 1.0])
                u = norm(u if np.linalg.norm(u) > .05 else np.cross(ax, [0, 1.0, 0]))
                w = rel @ u
                w = w - ax * np.dot(w, ax)
                if np.linalg.norm(w) > 1e-3:
                    w = norm(w)
                    self.twist[s] = (ax, np.degrees(np.arctan2(np.dot(np.cross(u, w), ax), np.dot(u, w))))
            c = self.fingers.get(s)
            if c is not None:
                self._curl(R, P, s, c)
        self.R, self.P = R, P
        return self

    def _down(self, R, P, b, skip_self=False):
        """ricalcola i discendenti di un osso"""
        h, H = self.h, self.h.head_
        moved = {b}
        for c in h.bones:
            p = h.parent[c]
            if p in moved:
                P[c] = P[p] + R[p] @ (H[c] - H[p])
                R[c] = R[p] @ self.L.get(c, np.eye(3))
                moved.add(c)

    def _ik(self, R, P, up, lo, end, spec, rest_pole):
        h, H = self.h, self.h.head_
        a0, b0, c0 = H[up], H[lo], H[end]
        l1, l2 = np.linalg.norm(b0 - a0), np.linalg.norm(c0 - b0)
        A = P[up]
        d = np.asarray(spec['to'], float) - A
        dist = np.clip(np.linalg.norm(d), abs(l1 - l2) + 1e-3, (l1 + l2) * .9985)
        d = norm(d)
        pole = np.asarray(spec.get('pole', R[h.parent[up]] @ np.array(rest_pole, float)), float)
        q = pole - d * np.dot(pole, d)
        q = norm(q)
        ca = np.clip((l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist), -1, 1)
        E = A + d * l1 * ca + q * l1 * np.sqrt(1 - ca * ca)
        C = A + d * dist
        du, dl = norm(E - A), norm(C - E)
        n = norm(np.cross(du, q))
        du0, dl0 = norm(b0 - a0), norm(c0 - b0)
        n0 = norm(np.cross(du0, np.array(rest_pole, float) - du0 * np.dot(rest_pole, du0)))
        R[up] = frame(du, np.cross(n, du)) @ frame(du0, np.cross(n0, du0)).T
        R[lo] = frame(dl, np.cross(n, dl)) @ frame(dl0, np.cross(n0, dl0)).T
        P[lo], P[end] = E, C
        R[end] = R[lo] @ self.L.get(end, np.eye(3))
        self._down(R, P, end)

    def _curl(self, R, P, s, c):
        """chiude le dita: numero unico o [pollice, indice, medio, anulare, mignolo] fra 0 (tese) e 1 (pugno)"""
        h, H = self.h, self.h.head_
        c = [c] * 5 if np.isscalar(c) else list(c)
        d0, n0 = h.hand[s]
        ax = norm(np.cross(d0, n0))
        for f, k in zip(('index', 'middle', 'ring', 'pinky'), c[1:]):
            for j, deg in ((1, 68), (2, 92), (3, 58)):
                self.L[f'{f}_0{j}_{s}'] = rot(ax, deg * k)
        t = norm(H[f'thumb_03_{s}'] - H[f'thumb_01_{s}'])
        axt = norm(np.cross(t, n0) * .75 + np.cross(n0, d0) * -.25)
        for j, deg in ((1, 26), (2, 34), (3, 48)):
            self.L[f'thumb_0{j}_{s}'] = rot(axt, deg * c[0])
        self._down(R, P, f'hand_{s}')


def skin(h: Human, pose: Pose, v, W):
    """Porta i punti v (a riposo) nella posa: media pesata delle ossa, con la torsione degli avambracci."""
    out = np.zeros_like(v)
    for b, i in h.bi.items():
        w = W[:, i]
        m = w > 1e-4
        if not m.any():
            continue
        rel = v[m] - h.head_[b]
        q = rel @ pose.R[b].T
        s = b[-1]
        if b.startswith('lowerarm') and s in pose.twist:
            ax, ang = pose.twist[s]
            l = np.linalg.norm(h.head_[f'hand_{s}'] - h.head_[b])
            t = np.radians(np.clip((q @ ax) / l, 0, 1) ** 1.3 * ang)
            q = q * np.cos(t)[:, None] + np.cross(ax, q) * np.sin(t)[:, None] + ax * ((q @ ax) * (1 - np.cos(t)))[:, None]
        out[m] += (q + pose.P[b]) * w[m][:, None]
    return out


def unskin(h: Human, pose: Pose, d, W):
    """Riporta a riposo degli spostamenti misurati nella posa (per le pieghe degli abiti)."""
    M = np.zeros((len(d), 3, 3))
    for b, i in h.bi.items():
        M += W[:, i][:, None, None] * pose.R[b][None]
    return np.linalg.solve(M, d[:, :, None])[:, :, 0]
