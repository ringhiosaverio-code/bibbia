"""
Abiti: tunica e mantello costruiti attorno al corpo e fatti cadere con la simulazione della stoffa di Blender.

1. la forma: volume attorno al corpo (busto, gonna, maniche) → superficie → tagli netti (collo, polsi, orlo);
2. la caduta: simulazione con gravità e collisioni col corpo, cintura stretta in vita: nascono le pieghe;
3. in scena la stoffa segue lo scheletro; per le pose molto diverse (seduto, sdraiato) si simula una caduta apposta.
I risultati sono salvati in studio/out/abiti e riusati.
"""
import hashlib
import json
from pathlib import Path

try:
    import bpy
    import bmesh  # noqa: I001  (esiste solo dopo bpy)
except ImportError:                                 # serve solo per tagliare abiti nuovi: quelli pronti sono in studio/materiali/guardaroba
    bpy = bmesh = None
import numpy as np
from scipy.spatial import cKDTree

from .human import Human, Pose, norm, skin, smooth, unskin

CACHE = Path(__file__).resolve().parents[1] / 'out' / 'abiti'


def _smin(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)


class Shape:
    """campo di distanza della tunica a riposo"""

    def __init__(self, h: Human, ease=.022, hem=.10, sleeve=.86, sleeve_w=.095, flare=.16, waist=None):
        self.h, self.ease, self.hem = h, ease, hem
        v, W = h.v, h.W
        body = h.G['body']
        arms = np.zeros(len(v))
        for b, i in h.bi.items():
            if b.split('_')[0] in ('upperarm', 'lowerarm', 'hand', 'index', 'middle', 'ring', 'pinky', 'thumb'):
                arms += W[:, i]
        self.arms = arms
        t = body[(arms[body] < .35) & (v[body, 2] < h.head_['neck_01'][2] - .01)]
        self.tree_i = body[v[body, 2] < h.head_['neck_01'][2] + .10]
        self.tree = cKDTree(v[self.tree_i])
        self.vn = self._normals()
        self.waist = waist or h.head_['spine_01'][2] + .045
        # profilo del busto e della gonna: raggio dell'inviluppo convesso, per altezza e angolo
        self.zs = np.arange(.0, h.head_['neck_01'][2] + .02, .02)
        self.th = np.linspace(-np.pi, np.pi, 73)
        dirs = np.stack([np.sin(self.th), -np.cos(self.th)], 1)
        R, C = [], []
        p = v[t]
        for z in self.zs:
            q = p[np.abs(p[:, 2] - z) < .025][:, :2]
            if len(q) < 8:
                R.append(R[-1] if R else np.full(73, .12)); C.append(C[-1] if C else np.zeros(2)); continue
            c = np.array([0, (q[:, 1].max() + q[:, 1].min()) / 2])
            s = ((q - c) @ dirs.T).max(0)                 # funzione di sostegno
            # raggio dell'inviluppo lungo ogni direzione
            dd = np.cos(self.th[None] - self.th[:, None])
            r = np.where(dd > .08, s[None] / np.maximum(dd, .08), 9).min(1)
            R.append(r); C.append(c)
        self.R, self.C = np.array(R), np.array(C)
        # la gonna scende dai fianchi: non rientra mai, e si allarga verso l'orlo
        hip = np.argmin(np.abs(self.zs - h.head_['pelvis'][2]))
        for i in range(hip - 1, -1, -1):
            self.R[i] = np.maximum(self.R[i], self.R[i + 1] * .985)
            self.C[i] = self.C[i + 1] * .8 + self.C[i] * .2
        self.flare = flare
        self.sl = {}
        for s in 'lr':
            a, e, w = h.head_[f'upperarm_{s}'], h.head_[f'lowerarm_{s}'], h.head_[f'hand_{s}']
            self.sl[s] = (a, e, e + (w - e) * 1.12, w, sleeve, sleeve_w)

    def _normals(self):
        from .hair import triangles
        v, t = self.h.v, triangles()
        n = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
        o = np.zeros_like(v)
        for k in range(3):
            np.add.at(o, t[:, k], n)
        return norm(o)

    def radius(self, z, th):
        i = np.clip((z - self.zs[0]) / .02, 0, len(self.zs) - 1.001)
        j = np.clip((th + np.pi) / (2 * np.pi) * 72, 0, 71.999)
        i0, j0 = i.astype(int), j.astype(int)
        fi, fj = i - i0, j - j0
        R = self.R
        r = (R[i0, j0] * (1 - fi) + R[i0 + 1, j0] * fi) * (1 - fj) + (R[i0, j0 + 1] * (1 - fi) + R[i0 + 1, j0 + 1] * fi) * fj
        c = self.C[i0] * (1 - fi)[:, None] + self.C[i0 + 1] * fi[:, None]
        return r, c

    def field(self, p):
        z = p[:, 2]
        _, c = self.radius(z, np.zeros(len(z)))
        d = p[:, :2] - c
        th = np.arctan2(d[:, 0], -d[:, 1])
        r, _ = self.radius(z, th)
        down = np.clip((self.waist - z) / (self.waist - self.hem), 0, 1.1)
        bl = np.exp(-((z - self.waist - .07) / .07) ** 2) * .018          # sbuffo sopra la cintura
        fold = np.cos(th * 11 + 1.3 * np.sin(th * 3)) * .010 * down + np.cos(th * 17 + .8) * .005 * down
        r = r + self.ease + bl + self.flare * down ** 1.25 * .55 + fold
        torso = (np.hypot(d[:, 0], d[:, 1]) - r) * .9
        top = z - (self.h.head_['neck_01'][2] - .115)
        torso = np.maximum(torso, top)
        # spalle e schiena: aderenti al corpo
        dist, k = self.tree.query(p, distance_upper_bound=.25)
        ok = np.isfinite(dist)
        bd = np.full(len(p), .25)
        i = self.tree_i[k[ok]]
        sg = ((p[ok] - self.h.v[i]) * self.vn[i]).sum(1)
        bd[ok] = np.where(sg < 0, -dist[ok], dist[ok]) - self.ease * .62
        # niente stoffa aderente sotto le ascelle, sulle mani e sulle gambe
        far = smooth(z, self.waist - .02, self.waist + .12)
        bd = np.where(z < self.waist - .05, .25, bd + (1 - far) * .1)
        for s in 'lr':
            a, e, w, w0, sl, sw = self.sl[s]
            bd = np.where(((p - w0) @ norm(w0 - e) > -.06) & (np.linalg.norm(p - w0, axis=1) < .35), .25, bd)
        f = _smin(torso, bd, .03)
        for s in 'lr':
            a, e, w, w0, sl, sw = self.sl[s]
            for (q0, q1, r0, r1) in ((a, e, .060, .056 + sw * .12), (e, w, .056 + sw * .12, sw)):
                ax = q1 - q0
                l = np.linalg.norm(ax)
                u = ax / l
                t = np.clip((p - q0) @ u / l, 0, 1)
                rr = r0 + (r1 - r0) * t
                ce = q0 + ax * t[:, None] - np.array([0, 0, 1.0]) * np.maximum(0, rr - .054)[:, None]
                f = _smin(f, np.linalg.norm(p - ce, axis=1) - rr, .030)
        return f


def _surface(field, lo, hi, step):
    """superficie di livello zero come maglia regolare di quadrilateri (surface nets)"""
    lo = np.array(lo, float)
    ax = [np.arange(a, b, step) for a, b in zip(lo, hi)]
    g = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3)
    n = [len(a) for a in ax]
    f = np.concatenate([field(c) for c in np.array_split(g, 12)]).reshape(n)
    for k in range(3):                                      # volume chiuso anche sul bordo
        ix = [slice(None)] * 3
        for e in (0, -1):
            ix[k] = e
            f[tuple(ix)] = np.maximum(f[tuple(ix)], step)
    neg = f < 0
    m = [k - 1 for k in n]
    acc, cnt = np.zeros([*m, 3]), np.zeros(m)
    corners = [(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)]
    at = lambda a, c: a[c[0]:c[0] + m[0], c[1]:c[1] + m[1], c[2]:c[2] + m[2]]
    for c in corners:
        for d in range(3):
            if c[d]:
                continue
            e = list(c)
            e[d] = 1
            fa, fb = at(f, c), at(f, e)
            x = at(neg, c) != at(neg, e)
            t = np.where(x, fa / np.where(x, fa - fb, 1), 0)
            p = np.zeros([*m, 3])
            p[...] = c
            p[..., d] += t
            acc += p * x[..., None]
            cnt += x
    cell = np.where(cnt > 0)
    idx = -np.ones(m, int)
    idx[cell] = np.arange(len(cell[0]))
    v = lo + (np.stack(cell, 1) + acc[cell] / cnt[cell][:, None]) * step
    quads = []
    for d in range(3):                                      # uno spigolo attraversato → un quadrilatero fra le 4 celle vicine
        a, b = [k for k in range(3) if k != d]
        s0, s1 = [slice(None)] * 3, [slice(None)] * 3
        s0[d], s1[d] = slice(0, -1), slice(1, None)
        x = neg[tuple(s0)] != neg[tuple(s1)]
        I = np.stack(np.where(x), 1)
        I = I[(I[:, a] > 0) & (I[:, b] > 0) & (I[:, a] < n[a] - 1) & (I[:, b] < n[b] - 1)]
        flip = neg[tuple(s0)][tuple(I.T)]
        o = []
        for da, db in ((1, 1), (0, 1), (0, 0), (1, 0)):
            J = I.copy()
            J[:, a] -= da
            J[:, b] -= db
            o.append(idx[tuple(J.T)])
        q = np.stack(o, 1)
        if d == 1:
            flip = ~flip
        q[~flip] = q[~flip][:, ::-1]
        quads.append(q)
    q = np.concatenate(quads)
    return v, q[(q >= 0).all(1)]


def _cut(v, faces, planes):
    """tagli netti: tiene il lato negativo di ogni piano (punto, normale, zona di validità)"""
    me = bpy.data.meshes.new('taglio')
    me.from_pydata(v.tolist(), [], [list(map(int, f)) for f in faces])
    bm = bmesh.new()
    bm.from_mesh(me)
    for co, no, where in planes:
        bm.verts.ensure_lookup_table()
        sel = [x for x in bm.verts if where(np.array(x.co))]
        ss = set(sel)
        geom = sel + [e for e in bm.edges if e.verts[0] in ss and e.verts[1] in ss] + [f for f in bm.faces if all(x in ss for x in f.verts)]
        bmesh.ops.bisect_plane(bm, geom=geom, plane_co=co, plane_no=no, clear_outer=True)
    # solo il pezzo più grande
    bm.verts.ensure_lookup_table()
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0015)
    seen, best = set(), []
    for x in bm.verts:
        if x in seen:
            continue
        st, comp = [x], []
        seen.add(x)
        while st:
            y = st.pop()
            comp.append(y)
            for e in y.link_edges:
                o = e.other_vert(y)
                if o not in seen:
                    seen.add(o)
                    st.append(o)
        if len(comp) > len(best):
            best = comp
    keep = set(best)
    bmesh.ops.delete(bm, geom=[x for x in bm.verts if x not in keep], context='VERTS')
    bm.verts.index_update()
    out = np.array([x.co[:] for x in bm.verts]), [[x.index for x in f.verts] for f in bm.faces]
    bm.free()
    bpy.data.meshes.remove(me)
    return out


def _largest(v, faces):
    """tiene solo il pezzo più grande e toglie i vertici non usati"""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    F = [list(map(int, f)) for f in faces]
    a = np.concatenate([f for f in F])
    b = np.concatenate([np.roll(f, -1) for f in F])
    _, lab = connected_components(coo_matrix((np.ones(len(a)), (a, b)), shape=(len(v), len(v))), directed=False)
    top = np.bincount(lab[a]).argmax()
    F = [f for f in F if lab[f[0]] == top]
    used = np.unique(np.concatenate([np.array(f) for f in F]))
    inv = -np.ones(len(v), int)
    inv[used] = np.arange(len(used))
    return v[used], [[int(inv[i]) for i in f] for f in F]


def _border(faces, n):
    """vertici sul bordo libero"""
    e = np.concatenate([np.stack([np.array(f), np.roll(f, -1)], 1) for f in faces])
    e = np.sort(e, 1)
    u, c = np.unique(e, axis=0, return_counts=True)
    b = np.zeros(n, bool)
    b[u[c == 1].ravel()] = True
    return b, u[c == 1]


def _even_border(v, faces, where, fit, rounds=6):
    """rende regolare il bordo scelto: lo porta sulla curva voluta e lo liscia"""
    b, e = _border(faces, len(v))
    b &= where
    e = e[b[e[:, 0]] & b[e[:, 1]]]
    v = v.copy()
    v[b] = fit(v[b])
    for _ in range(rounds):
        S, n = np.zeros_like(v), np.zeros(len(v))
        for x, y in ((0, 1), (1, 0)):
            np.add.at(S, e[:, x], v[e[:, y]])
            np.add.at(n, e[:, x], 1)
        k = n > 1
        v[k] = v[k] * .5 + .5 * S[k] / n[k][:, None]
    v[b] = fit(v[b])
    return v


def _relax(v, faces, rounds=4):
    """liscia la maglia senza restringerla (Taubin)"""
    F = np.asarray(faces)
    e = np.unique(np.sort(np.concatenate([F[:, [i, (i + 1) % 4]] for i in range(4)]), 1), axis=0)
    n = np.zeros(len(v))
    np.add.at(n, e[:, 0], 1)
    np.add.at(n, e[:, 1], 1)
    for k in range(rounds * 2):
        S = np.zeros_like(v)
        np.add.at(S, e[:, 0], v[e[:, 1]])
        np.add.at(S, e[:, 1], v[e[:, 0]])
        v = v + (S / np.maximum(n, 1)[:, None] - v) * (.5 if k % 2 == 0 else -.52)
    return v


def _weights(h, v, faces, rounds=14):
    """pesi dello scheletro presi dal corpo vicino e poi sfumati lungo la stoffa"""
    src = np.concatenate([h.G['body'], h.G['helper-tights'], h.G['helper-skirt']])
    d, k = cKDTree(h.v[src]).query(v, k=6)
    w = 1 / (d + .004) ** 2
    W = (h.W[src][k] * w[:, :, None]).sum(1) / w.sum(1)[:, None]
    # le dita e la mano non trascinano la manica
    for s in 'lr':
        i = [h.bi[b] for b in h.bones if b.endswith(f'_{s}') and b.split('_')[0] in ('hand', 'index', 'middle', 'ring', 'pinky', 'thumb')]
        W[:, h.bi[f'lowerarm_{s}']] += W[:, i].sum(1)
        W[:, i] = 0
    for a in ('head',):
        W[:, h.bi['neck_01']] += W[:, h.bi[a]]
        W[:, h.bi[a]] = 0
    e = np.unique(np.sort(np.concatenate([np.stack([np.array(f), np.roll(f, -1)], 1) for f in faces]), 1), axis=0)
    n = np.zeros(len(v))
    np.add.at(n, e[:, 0], 1)
    np.add.at(n, e[:, 1], 1)
    for _ in range(rounds):
        S = np.zeros_like(W)
        np.add.at(S, e[:, 0], W[e[:, 1]])
        np.add.at(S, e[:, 1], W[e[:, 0]])
        W = W * .45 + .55 * S / np.maximum(n, 1)[:, None]
    return (W / W.sum(1, keepdims=True)).astype(np.float32)


def simulate(v, faces, body, body_faces, pin=None, frames=40, colliders=(), quality=6, mass=.22, stiff=(12, 5, .35), wind=None, thick=.006, damping=4.0, start=None):
    """fa cadere la stoffa; pin = quanto ogni punto resta fermo (0-1). Restituisce le posizioni finali."""
    sc = bpy.context.scene
    f0 = sc.frame_current
    cob = []
    for cv, cf in [(body, body_faces), *colliders]:
        me = bpy.data.meshes.new('c')
        me.from_pydata(cv.tolist(), [], cf)
        o = bpy.data.objects.new('c', me)
        sc.collection.objects.link(o)
        o.modifiers.new('col', 'COLLISION')
        o.collision.thickness_outer = thick
        o.collision.cloth_friction = 12
        cob.append(o)
    me = bpy.data.meshes.new('s')
    me.from_pydata(v.tolist(), [], faces)
    ob = bpy.data.objects.new('s', me)
    sc.collection.objects.link(ob)
    if pin is not None:
        g = ob.vertex_groups.new(name='pin')
        for i in np.where(pin > .01)[0]:
            g.add([int(i)], float(pin[i]), 'REPLACE')
    m = ob.modifiers.new('cloth', 'CLOTH')
    s = m.settings
    s.quality, s.mass, s.air_damping = quality, mass, damping
    s.tension_stiffness = s.compression_stiffness = stiff[0]
    s.shear_stiffness, s.bending_stiffness = stiff[1], stiff[2]
    if pin is not None:
        s.vertex_group_mass = 'pin'
        s.pin_stiffness = 1.0
    m.collision_settings.collision_quality = 3
    m.collision_settings.distance_min = thick
    m.collision_settings.use_self_collision = False
    m.point_cache.frame_start, m.point_cache.frame_end = 1, frames
    if wind is not None:
        bpy.ops.object.effector_add(type='WIND')
        wd = bpy.context.object
        wd.field.strength, wd.field.noise = wind[1], wind[2]
        import mathutils
        wd.rotation_euler = mathutils.Vector(wind[0]).to_track_quat('Z', 'Y').to_euler()
        cob.append(wd)
    dg = bpy.context.evaluated_depsgraph_get()
    for f in range(1, frames + 1):
        sc.frame_set(f)
    e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get())
    out = np.zeros(len(v) * 3, np.float32)
    e.data.vertices.foreach_get('co', out)
    for o in [ob, *cob]:
        bpy.data.objects.remove(o)
    sc.frame_set(f0)
    return out.reshape(-1, 3).astype(float)


def _key(*a):
    return hashlib.sha1(json.dumps(a, sort_keys=True, default=str).encode()).hexdigest()[:12]


def body_mesh():
    from .human import base
    B = base()
    return [f for f, g in zip(B['faces'], B['group']) if g == 'body']


def _body_low(h, v):
    f = body_mesh()
    return v[:13380], f


def make_tunic(h: Human, spec, shape_key, step=.0175):
    """tunica a riposo, già caduta: (vertici, facce, pesi, bordo del collo)"""
    CACHE.mkdir(parents=True, exist_ok=True)
    par = dict(ease=.018, hem=.12, sleeve=.80, sleeve_w=.085, flare=.16, neck=.012, vee=.035)
    par.update(spec)
    fn = CACHE / f"tunica-{_key(shape_key, par, step, 'v9')}.npz"
    if fn.exists():
        z = np.load(fn, allow_pickle=True)
        return z['v'], [list(f) for f in z['f']], z['w'], z['base']
    S = Shape(h, par['ease'], par['hem'], par['sleeve'], par['sleeve_w'], par['flare'])
    n = h.head_['neck_01']
    lo = np.array([-.62, -.50, par['hem'] - .06])
    hi = np.array([.62, .36, n[2] + .06])
    v, t = _surface(S.field, lo, hi, step)
    v = _relax(v, t)
    nc = np.array([0, n[1] - .004, n[2] - .035])
    planes = [((0, 0, par['hem']), (0, 0, -1), lambda c: c[2] < par['hem'] + .1)]
    for s in 'lr':
        a, e, _, w0, sl, sw = S.sl[s]
        u = norm(w0 - e)
        co = e + (w0 - e) * sl
        sg = 1 if s == 'l' else -1
        planes.append((co, u, lambda c, co=co, u=u, sg=sg: c[0] * sg > .2 and np.linalg.norm(c - co) < .24))
    v, f = _cut(v, t, planes)
    # scollo: cilindro attorno al collo, più profondo davanti
    d = v[:, :2] - nc[:2]
    th = np.arctan2(d[:, 0], -d[:, 1])
    neck = h.v[h.G['body']]
    ring = neck[np.abs(neck[:, 2] - (n[2] + .02)) < .012]
    rn = np.hypot(ring[:, 0], ring[:, 1] - nc[1]).mean()
    rad = rn + par['neck'] + par['vee'] * np.exp(-(th / .55) ** 2)
    inside = (np.hypot(d[:, 0], d[:, 1]) < rad) & (v[:, 2] > n[2] - .20)
    keep = ~inside
    v, f = _largest(v, [q for q in f if all(keep[i] for i in q)])

    def ring_fit(p):
        d = p[:, :2] - nc[:2]
        th = np.arctan2(d[:, 0], -d[:, 1])
        q = p.copy()
        q[:, :2] = nc[:2] + np.stack([np.sin(th), -np.cos(th)], 1) * (rn + par['neck'] + par['vee'] * np.exp(-(th / .55) ** 2))[:, None]
        return q
    v = _even_border(v, f, (np.hypot(*(v[:, :2] - nc[:2]).T) < rn + .11) & (v[:, 2] > n[2] - .22), ring_fit)
    # cintura: la stoffa è raccolta in vita
    base_v = v.copy()
    r = np.exp(-((v[:, 2] - S.waist) / .016) ** 2)
    th = np.arctan2(v[:, 0], -(v[:, 1] - S.C[np.argmin(np.abs(S.zs - S.waist))][1]))
    rr, c = S.radius(np.full(len(v), S.waist), th)
    tgt = np.stack([c[:, 0] + np.sin(th) * (rr + .008), c[:, 1] - np.cos(th) * (rr + .008), v[:, 2]], 1)
    torso = (np.abs(v[:, 0]) < .22)
    r = r * torso
    v = v * (1 - r[:, None]) + tgt * r[:, None]
    d = v[:, :2] - nc[:2]
    near = np.hypot(d[:, 0], d[:, 1])
    top = smooth(v[:, 2], n[2] - .115, n[2] - .060) * (near < rn + .075) * .9
    pin = np.clip(np.maximum(r, top), 0, 1)
    bv, bf = _body_low(h, h.v)
    v = simulate(v, f, bv, bf, pin=pin, frames=46)
    W = _weights(h, base_v, f)
    np.savez(fn, v=v, f=np.array(f, dtype=object), w=W, base=base_v)
    return v, f, W, base_v


def make_mantle(h: Human, spec, tunic, shape_key, step=.0175):
    """mantello: avvolge la schiena, passa sulla spalla sinistra e in diagonale verso il fianco destro"""
    CACHE.mkdir(parents=True, exist_ok=True)
    par = dict(hem=.42, sleeve=.98, top=(.050, 1.0), side=-.215, low=.03, off=.020)
    par.update(spec)
    fn = CACHE / f"mantello-{_key(shape_key, par, step, tunic[0].sum().round(4), 'm5')}.npz"
    if fn.exists():
        z = np.load(fn, allow_pickle=True)
        return z['v'], [list(f) for f in z['f']], z['w'], z['pin']
    S = Shape(h, .022 + par['off'], par['hem'] - .02, .9, .10, .15)
    n = h.head_['neck_01']
    waist = S.waist
    A = np.array([par['top'][0], 0, n[2] - .03])
    B = np.array([par['side'], 0, waist + par['low']])
    along = norm(B - A)
    out = norm(np.array([along[2], 0, -along[0]]))
    if out[0] > 0:
        out = -out

    def field(p):
        # pieghe oblique lungo il drappeggio, più ampie in basso
        s = (p - A) @ -out
        d = (p - A) @ along
        w = .0120 * np.sin(s * 62 + 2.6 * np.sin(d * 4.2)) + .0060 * np.sin(s * 118 + d * 7 + 1.1)
        f = S.field(p) - w * smooth(np.abs(p[:, 0]), -.05, .10) * 1.0
        # la manica destra non fa parte del mantello
        a, e, w1, w0, _, _ = S.sl['r']
        return np.where((p - A) @ out > .10, .2, f)
    v, t = _surface(field, np.array([-.62, -.52, par['hem'] - .05]), np.array([.64, .40, n[2] + .06]), step)
    v = _relax(v, t, 2)
    a, e, _, w0, _, _ = S.sl['l']
    u = norm(e - a)
    ce = a + (e - a) * par['sleeve']
    planes = [((0, 0, par['hem']), (0, 0, -1), lambda c: c[2] < par['hem'] + .1),
              (tuple(A), tuple(out), lambda c: True),
              (tuple(ce), tuple(u), lambda c: c[0] > .2 and np.linalg.norm(c - ce) < .22)]
    v, f = _cut(v, t, planes)
    nc = np.array([0, n[1] - .004])
    ring = h.v[h.G['body']]
    ring = ring[np.abs(ring[:, 2] - (n[2] + .02)) < .012]
    rn = np.hypot(ring[:, 0], ring[:, 1] - nc[1]).mean()
    keep = ~((np.hypot(v[:, 0] - nc[0], v[:, 1] - nc[1]) < rn + .026) & (v[:, 2] > n[2] - .16))
    v, f = _largest(v, [q for q in f if all(keep[i] for i in q)])

    def ring_fit(p):
        d = p[:, :2] - nc
        q = p.copy()
        q[:, :2] = nc + d / np.linalg.norm(d, axis=1)[:, None] * (rn + .030)
        return q
    v = _even_border(v, f, (np.hypot(*(v[:, :2] - nc).T) < rn + .055) & (v[:, 2] > n[2] - .16) & (np.abs((v - A) @ out) > .012), ring_fit)
    # resta fermo sulla spalla e dove è infilato nella cintura
    sh = smooth(v[:, 2], n[2] - .13, n[2] - .06) * (v[:, 0] > -.02)
    edge = np.exp(-(((v - A) @ out) / .03) ** 2) * (v[:, 2] < waist + .10) * .7
    pin = np.clip(np.maximum(sh * .95, edge), 0, 1)
    out_v = simulate(v, f, h.v[:13380], body_mesh(), pin=pin, frames=40, colliders=[(tunic[0], tunic[1])], stiff=(14, 6, .25), thick=.007)
    W = _weights(h, v, f)
    np.savez(fn, v=out_v, f=np.array(f, dtype=object), w=W, pin=pin)
    return out_v, f, W, pin


class Garment:
    """stoffa in scena: segue lo scheletro, con pieghe proprie per le famiglie di pose e movimento del vento"""

    def __init__(self, actor, name, v, faces, W, mat, thick=.004, sub=1):
        from .actor import mesh_object, point_attr
        self.a, self.v, self.f, self.W, self.name = actor, v, faces, W, name
        self.drapes = {}
        self.mix = {}
        self.ob = mesh_object(f'{actor.name}-{name}', v, faces, mat, coll=actor.coll)
        point_attr(self.ob, 'riposo', v)
        point_attr(self.ob, 'orlo', hem_distance(v, faces))
        so = self.ob.modifiers.new('spessore', 'SOLIDIFY')
        so.thickness, so.offset = thick, 1
        if sub:
            s = self.ob.modifiers.new('sub', 'SUBSURF')
            s.levels, s.render_levels = 0, sub

    def rest(self):
        v = self.v
        for k, w in self.mix.items():
            if w and k in self.drapes:
                v = v + self.drapes[k] * w
        return v

    def apply(self, pose, flutter=None):
        from .actor import set_verts
        out = skin(self.a.h, pose, self.rest(), self.W)
        if flutter is not None:
            out = flutter(out, self)
        set_verts(self.ob, out)
        self.now = out

    def drape(self, key, pose, extra=(), frames=34, wind=None, pin=None):
        """simula la caduta in una posa e la conserva come correzione a riposo"""
        CACHE.mkdir(parents=True, exist_ok=True)
        h = self.a.h
        sig = _key(self.name, len(self.v), float(np.abs(self.v).sum().round(4)), {b: np.round(r, 3).tolist() for b, r in pose.R.items() if r is not None}, np.round(pose.root, 3).tolist(), frames, 'd3')
        fn = CACHE / f'caduta-{sig}.npy'
        if fn.exists():
            self.drapes[key] = np.load(fn)
            return
        start = skin(h, pose, self.v, self.W)
        bv, bf = _body_low(h, np.concatenate([skin(h, pose, h.v[:13380], h.W[:13380]), np.zeros((0, 3))]))
        p = self.pin if pin is None else pin
        out = simulate(start, self.f, bv, bf, pin=p, frames=frames, colliders=extra)
        self.drapes[key] = unskin(h, pose, out - start, self.W)
        np.save(fn, self.drapes[key])


def hem_distance(v, faces):
    """distanza (metri) di ogni vertice dal bordo più vicino: serve a disegnare l'orlo cucito"""
    from scipy.spatial import cKDTree
    e = np.concatenate([np.stack([f, np.roll(f, -1)], 1) for f in map(np.asarray, faces)])
    k, i, n = np.unique(np.sort(e, 1), axis=0, return_index=True, return_counts=True)
    b = e[i[n == 1]]
    if not len(b):
        return np.full(len(v), 9.0)
    a, c = v[b[:, 0]], v[b[:, 1]]
    p = np.concatenate([a * (1 - u) + c * u for u in np.linspace(0, 1, 6)])
    return cKDTree(p).query(v)[0]


def belt_mesh(h, v, faces, z, width=.020, thick=.007):
    """cintura: anello attorno alla vita, sopra la stoffa"""
    b = v[(np.abs(v[:, 2] - z) < .03) & (np.abs(v[:, 0]) < .24)]
    c = np.array([0, (b[:, 1].max() + b[:, 1].min()) / 2])
    th = np.linspace(0, 2 * np.pi, 49)[:-1]
    dirs = np.stack([np.sin(th), -np.cos(th)], 1)
    q = b[:, :2] - c
    an = np.arctan2(q[:, 0], -q[:, 1])
    r = np.array([np.quantile(np.hypot(*q[np.abs(np.angle(np.exp(1j * (an - t)))) < .22].T), .75) if (np.abs(np.angle(np.exp(1j * (an - t)))) < .22).any() else .15 for t in th])
    r = np.convolve(np.concatenate([r[-3:], r, r[:3]]), np.ones(5) / 5, 'same')[3:-3] + .003
    prof = [(-width, 0), (-width * .8, thick), (0, thick * 1.25), (width * .8, thick), (width, 0)]
    vs = np.concatenate([np.concatenate([c + dirs * (r + o)[:, None], np.full((48, 1), z + dz + .006 * np.sin(th + 1)[:, None])], 1) for dz, o in prof])
    fs = [[k * 48 + i, k * 48 + (i + 1) % 48, (k + 1) * 48 + (i + 1) % 48, (k + 1) * 48 + i] for k in range(4) for i in range(48)]
    return vs, fs
