"""
I personaggi pronti per il motore: corpo, viso, ciocche di capelli, abiti. Si costruiscono una volta (qualche secondo) e si conservano.
La forma viene da studio/lp (MakeHuman CC0); qui diventa una serie di vettori leggeri da muovere a ogni fotogramma.
"""
import copy
import hashlib
import json
import pickle
from pathlib import Path

import numpy as np
from scipy.spatial import cKDTree

from lp import hair as hairlib
from lp.human import FACE_UNITS, Human, base, norm, region, smooth

from . import calcolo as K
from .gl import lin

CACHE = Path(__file__).resolve().parents[1] / 'out' / 'attori'
VER = 'a3'
MANO = ('hand', 'index', 'middle', 'ring', 'pinky', 'thumb')


def tri_of(faces):
    out = []
    for f in faces:
        for k in range(1, len(f) - 1):
            out.append((f[0], f[k], f[k + 1]))
    return np.array(out, np.int32)


def pick(faces, keep):
    fs = [f for f in faces if all(keep[i] for i in f)]
    used = np.unique(np.concatenate([np.array(f) for f in fs]))
    inv = -np.ones(len(keep), int)
    inv[used] = np.arange(len(used))
    return used, tri_of([[int(inv[i]) for i in f] for f in fs])


def quattro(h, v, W):
    """pesi: al massimo 4 ossa per punto; l'avambraccio ha tre stazioni in più per torcersi senza strozzarsi"""
    n = len(h.bones)
    X = np.zeros((len(v), n + 6), np.float32)
    X[:, :n] = W
    for k, s in enumerate('lr'):
        i = h.bi[f'lowerarm_{s}']
        e, w = h.head_[f'lowerarm_{s}'], h.head_[f'hand_{s}']
        f = np.clip((v - e) @ norm(w - e) / np.linalg.norm(w - e), 0, 1) * 3
        a = X[:, i].copy()
        for j in range(4):
            q = a * np.maximum(0, 1 - np.abs(f - j))
            if j == 0:
                X[:, i] = q
            else:
                X[:, n + 3 * k + j - 1] = q
    B = np.argsort(-X, 1)[:, :4].astype(np.int32)
    w = np.take_along_axis(X, B, 1)
    s = w.sum(1, keepdims=True)
    return B, (w / np.maximum(s, 1e-6)).astype(np.float32)


def ossa(h, pose):
    """matrici 3x4 di tutte le ossa per la posa (con le stazioni di torsione)"""
    n = len(h.bones)
    M = np.zeros((n + 6, 3, 4), np.float32)
    for b, i in h.bi.items():
        R = pose.R[b]
        M[i, :, :3], M[i, :, 3] = R, pose.P[b] - R @ h.head_[b]
    for k, s in enumerate('lr'):
        b = f'lowerarm_{s}'
        R, P = pose.R[b], pose.P[b]
        ax, ang = pose.twist.get(s, ((0, 0, 1.0), 0.0))
        x, y, z = ax
        for j in (1, 2, 3):
            a = np.radians(ang * (j / 3) ** 1.3)
            c, q = np.cos(a), np.sin(a)
            C = 1 - c
            T = np.array([[c + x * x * C, x * y * C - z * q, x * z * C + y * q], [y * x * C + z * q, c + y * y * C, y * z * C - x * q], [z * x * C - y * q, z * y * C + x * q, c + z * z * C]])
            Q = T @ R
            M[n + 3 * k + j - 1, :, :3], M[n + 3 * k + j - 1, :, 3] = Q, P - Q @ h.head_[b]
    return M


def fili(faces, n):
    """fili della stoffa: bordi delle facce e diagonali"""
    e, d = [], []
    for f in faces:
        m = len(f)
        for k in range(m):
            e.append((f[k], f[(k + 1) % m]))
        if m == 4:
            d += [(f[0], f[2]), (f[1], f[3])]
    e = np.unique(np.sort(np.array(e), 1), axis=0)
    d = np.unique(np.sort(np.array(d), 1), axis=0) if d else np.zeros((0, 2), int)
    return e.astype(np.int32), d.astype(np.int32)


def _pick_col(h, H, spec):
    """colori della pelle punto per punto: guance, naso, orecchie, labbra, ombra della barba e dei capelli"""
    v, cols = h.v, spec['colors']
    col = np.tile(lin(cols['skin']), (len(v), 1))

    def mix(c, w):
        w = np.clip(w, 0, 1)[:, None]
        return col * (1 - w) + lin(c) * w
    nose, cheek = region('nose/nose-volume-incr'), region('cheek/l-cheek-volume-incr', 'cheek/r-cheek-volume-incr')
    col = mix(cols.get('blush', '#b1654b'), cheek * .46 * spec.get('rosy', 1.0) + nose * .30 + H.ears * .40)
    eye_d = np.minimum(np.linalg.norm(v - H.eyeL, axis=1), np.linalg.norm(v - H.eyeR, axis=1))
    col = mix(cols.get('shade', '#8f5a41'), (1 - smooth(eye_d, H.re * 1.15, H.re * 2.1)) * .34)
    col = mix(cols.get('lips', '#a0574a'), smooth(H.lips, .05, .55) * .85)
    if spec.get('hair'):
        s = spec['hair']
        col = mix(cols['hair'][0], H.scalp(front=s.get('front', .068), recede=s.get('recede', 0)) * (.92 if not s.get('bald') else .25))
    if spec.get('beard'):
        b = spec['beard']
        col = mix(cols['hair'][0], H.beard(high=b.get('high', 0), mustache=b.get('mustache', 1), neck=b.get('neck', .03)) * b.get('under', .72))
    return col


def _ciocche(g, H, width, kind):
    """dalle ciocche generate (punti) ai dati per disegnarle: larghezza lungo la ciocca, direzione verso l'esterno"""
    P = g['pts'].astype(np.float32)
    n, k = P.shape[:2]
    t = np.linspace(0, 1, k)
    prof = (.55 + .45 * smooth(t, 0, .25)) * np.sqrt(np.maximum(1 - t ** 3.2, 0)) if kind != 'sopracciglia' else np.sqrt(np.maximum(1 - t ** 2, 0)) * (.7 + .3 * smooth(t, 0, .3))
    rng = np.random.default_rng(5)
    w = width * prof[None] * rng.uniform(.7, 1.3, (n, 1))
    return dict(P=P, tri=g['tri'].astype(np.int32), bary=g['bary'].astype(np.float32), w=w.astype(np.float32), id=rng.random(n).astype(np.float32), kind=kind)


def costruisci(name, spec, fresh=False):
    """tutto ciò che serve per muovere e disegnare un personaggio"""
    CACHE.mkdir(parents=True, exist_ok=True)
    sig = hashlib.sha1(json.dumps([spec, VER], sort_keys=True, default=str).encode()).hexdigest()[:12]
    fn = CACHE / f'{name}-{sig}.pkl'
    if fn.exists() and not fresh:
        return pickle.loads(fn.read_bytes())
    h = Human(spec['shape'], **spec.get('style', {}))
    H = hairlib.Head(h)
    B = base()
    rng = np.random.default_rng(spec.get('seed', 1))
    v = h.v
    m = dict(name=name, spec=spec)
    col = _pick_col(h, H, spec)
    # --- parti visibili del corpo ---
    keep = np.zeros(len(v), bool)
    keep[h.G['body']] = True
    W = h.W
    arm = np.zeros(len(v))
    for s in 'lr':
        e, w_ = h.head_[f'lowerarm_{s}'], h.head_[f'hand_{s}']
        ax = norm(w_ - e)
        f = ((v - e) @ ax) / np.linalg.norm(w_ - e)
        hand = sum(W[:, h.bi[b]] for b in h.bones if b.endswith(f'_{s}') and b.split('_')[0] in MANO)
        bare = spec.get('bare', (spec.get('tunic') or {}).get('sleeve', .80) - .12)
        up = (W[:, h.bi[f'upperarm_{s}']] > .3) & (bare < 0)
        arm = np.maximum(arm, np.maximum(hand > .02, np.maximum((W[:, h.bi[f'lowerarm_{s}']] > .3) & (f > bare), up)))
    legs = v[:, 2] < spec.get('legs', .42)
    neck = v[:, 2] > h.head_['neck_01'][2] - .19
    torso = np.abs(v[:, 0]) < .21
    keep &= (neck & torso) | (arm > 0) | legs
    fb = [f for f, g in zip(B['faces'], B['group']) if g == 'body']
    bi, bt = pick(fb, keep)
    b4, w4 = quattro(h, v[bi], W[bi])
    # il viso si muove con le espressioni
    U = h.units(FACE_UNITS)
    U = np.stack([U[n] for n in FACE_UNITS])
    mv = np.abs(U[:, bi]).max((0, 2)) > 1e-6
    fi = np.where(mv)[0].astype(np.int32)
    n0 = np.zeros((len(bi), 3), np.float32)
    K.normali(v[bi].astype(np.float32), bt, n0)
    m['body'] = dict(v=v[bi].astype(np.float32), tri=bt, B=b4, W=w4, col=col[bi].astype(np.float32), n=n0, fi=fi, U=U[:, bi][:, fi].astype(np.float32))
    # --- ciglia, denti, lingua ---
    pv, pt, pc, pU = [], [], [], []
    o = 0
    for groups, c in ((('helper-l-eyelashes-2', 'helper-r-eyelashes-2'), (.012, .007, .005)), (('helper-upper-teeth', 'helper-lower-teeth'), (.66, .60, .50)), (('helper-tongue',), (.36, .10, .08))):
        k = np.zeros(len(v), bool)
        for g in groups:
            k[h.G[g]] = True
        i, f = pick([f for f, g in zip(B['faces'], B['group']) if g in groups], k)
        pv.append(v[i])
        pt.append(f + o)
        pc.append(np.tile(c, (len(i), 1)))
        pU.append(U[:, i])
        o += len(i)
    pv = np.concatenate(pv).astype(np.float32)
    m['parts'] = dict(v=pv, tri=np.concatenate(pt), col=np.concatenate(pc).astype(np.float32), U=np.concatenate(pU, 1).astype(np.float32), fi=np.arange(len(pv), dtype=np.int32))
    m['eyes'] = dict(c=np.stack([H.eyeL, H.eyeR]), R=float(H.re), col=lin(spec['colors'].get('eyes', '#6b4423')))
    # --- capelli e barba a ciocche ---
    locks = []
    if spec.get('hair'):
        s = dict(spec['hair'])
        kind = s.get('kind', 'short')
        n = int(s.get('locks', {'long': 1150, 'short': 1300, 'curly': 1100}[kind]))
        s.update(count=n, clumps=int(s.get('groups', n * .30)), pull=s.get('pull', .8) * .62, points={'long': 16, 'short': 9, 'curly': 13}[kind], frizz=0)
        g = hairlib.grow_hair(H, s, rng)
        if s.get('sotto'):                 # sotto un copricapo restano solo i capelli che si vedono
            r = g['pts'][:, 0]
            alto = r[:, 2] - H.ze
            fronte = (r[:, 1] < H.ye + .062) & (np.abs(r[:, 0]) < .075)
            ok = {'veil': fronte | (alto < .02), 'cloth': (alto < .035), 'helmet': alto < .018, 'turban': alto < .035, 'mitre': alto < .035}[s['sotto']]
            g = {k: x[ok] for k, x in g.items()}
        locks.append(_ciocche(g, H, s.get('width', {'long': .0056, 'short': .0050, 'curly': .0040}[kind]), 'capelli'))
    if spec.get('beard'):
        s = dict(spec['beard'])
        n = int(s.get('locks', 1250))
        s.update(count=n, clumps=int(n * .22), pull=s.get('pull', .55) * .8, wave=s.get('wave', .0018) * .5, points=6 if not s.get('curl') else 11, frizz=0)
        locks.append(_ciocche(hairlib.grow_beard(H, s, rng), H, s.get('width', .0019), 'barba'))
    if spec.get('brows') is not False:
        s = dict(spec.get('brows') or {})
        s['count'] = int(s.get('count', 700) * .55)
        locks.append(_ciocche(hairlib.grow_brows(H, s, rng), H, .00062, 'sopracciglia'))
    # per seguire il viso: spostamento medio del triangolo della pelle a cui è agganciata ogni ciocca
    S = H.S
    for l in locks:
        T = S.t[l['tri']]
        l['U'] = np.einsum('unkc,nk->unc', U[:, T], l['bary']).astype(np.float32)
        root = l['P'][:, 0]
        l['n0'] = norm(np.einsum('nkc,nk->nc', S.vn[T], l['bary'])).astype(np.float32)
    m['locks'] = locks
    sc_ = v[h.G['body']]
    sc_ = sc_[sc_[:, 2] > H.ze + .02]
    m['head_y'] = float((sc_[:, 1].min() + sc_[:, 1].max()) / 2)
    m['H'] = dict(ye=float(H.ye), ze=float(H.ze), re=float(H.re), c=H.c, mouth=H.mouth, top=float(sc_[:, 2].max()), eyeL=H.eyeL, eyeR=H.eyeR)
    # testa e spalle intere: servono per cappucci, veli e ombra propria
    hb = np.zeros(len(v), bool)
    hb[h.G['body']] = True
    i, t = pick(fb, hb)
    m['full'] = dict(v=v[i].astype(np.float32), tri=t)
    b4f, w4f = quattro(h, v[i], W[i])
    m['full'].update(B=b4f, W=w4f)
    # scheletro leggero
    s = copy.copy(h)
    s.v = s.W = s.G = s.unit_scale = None
    m['h'] = s
    m['garments'] = {}
    fn.write_bytes(pickle.dumps(m, protocol=5))
    return m


def abito(h, v, faces, W, pin, rad, back, name, hem=None, stiff=1.0):
    """dati di un abito per il motore: superficie, ossa, fili"""
    from lp.cloth import hem_distance
    v = np.asarray(v, float)
    tri = tri_of(faces)
    B4, W4 = quattro(h, v, W)
    e, d = fili(faces, len(v))
    E = np.concatenate([e, d]).astype(np.int32)
    L = np.linalg.norm(v[E[:, 0]] - v[E[:, 1]], axis=1).astype(np.float32)
    ks = np.concatenate([np.full(len(e), .9), np.full(len(d), .35)]).astype(np.float32) * stiff
    r = np.random.default_rng(3).permutation(len(E))         # ordine sparso: la tensione non corre in una direzione sola
    deg = np.bincount(e.ravel(), minlength=len(v)).astype(np.float32)
    # verso l'esterno, senza le pieghe: serve a tenere la stoffa fuori dal corpo
    o = np.zeros((len(v), 3), np.float32)
    K.normali(v.astype(np.float32), tri, o)
    K.liscia(o, e, deg, .9, 40)
    o = norm(o).astype(np.float32)
    # ogni punto è legato al punto fermo più vicino lungo la stoffa: il peso non la allunga come un elastico
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import dijkstra
    inv = 1 - np.clip(pin, 0, 1)
    fermi = np.where(inv <= 0)[0]
    if len(fermi):
        l = np.linalg.norm(v[E[:, 0]] - v[E[:, 1]], axis=1)
        G = coo_matrix((l, (E[:, 0], E[:, 1])), shape=(len(v), len(v)))
        dist, _, src = dijkstra(G, directed=False, indices=fermi, min_only=True, return_predecessors=True)
        src = np.where(src < 0, 0, src)
        dist = np.where(np.isfinite(dist), dist, 9)
    else:
        src, dist = np.zeros(len(v), int), np.full(len(v), 9.0)
    return dict(anc=src.astype(np.int32), lung=dist.astype(np.float32), out=o, name=name, v=v.astype(np.float32), tri=tri, B=B4, W=W4, E=E[r], L=L[r], ks=ks[r], inv=(1 - np.clip(pin, 0, 1)).astype(np.float32), rad=np.asarray(rad, np.float32), back=np.asarray(back, np.float32),
                hem=(hem_distance(v, faces) if hem is None else hem).astype(np.float32), deg=deg, edge=e)
