"""
Abiti dei personaggi: tunica, cintura, mantello, manto aperto, velo e copricapi, costruiti sul corpo a riposo.
Le forme cadono una volta con la simulazione della stoffa (lp/cloth.py) e poi si muovono in scena con calcolo.stoffa.
"""
import numpy as np

from lp.human import norm, smooth

from . import calcolo as K
from .corpo import abito, tri_of
from .gl import lin


def tinta(c, band=None, pat=(0, .1, .02, .55), s1=None, s2=None, s3=None):
    def g(x):
        if x is None:
            return (0.0, 0.0, 0.0)
        q = lin(x)
        return tuple(q * min(1.0, .60 / max(q.max(), 1e-6)))        # i panni bianchi non devono bruciare al sole
    return dict(base=g(c), band=g(band or c), pat=tuple(map(float, pat)), s1=g(s1), s2=g(s2), s3=g(s3))


def vita(h):
    return h.head_['spine_01'][2] + .045


def tunica(h, spec, key, uni):
    from lp import cloth as C
    v, f, W, _ = C.make_tunic(h, spec, key)
    z, n = v[:, 2], h.head_['neck_01'][2]
    wz = vita(h)
    ax = np.abs(v[:, 0])
    torso = ax < .24
    belt = np.exp(-((z - wz) / .022) ** 2) * torso
    top = smooth(z, n - .16, n - .08)
    pin = np.clip(np.maximum(belt, top * .97), 0, 1)
    pin[pin > .85] = 1
    skirt = smooth(z, wz - .02, wz - .55)
    chest = smooth(z, wz + .01, wz + .10) * (1 - top)
    # maniche: più libere verso il polso
    slv = np.zeros(len(v))
    for s, sg in (('l', 1), ('r', -1)):
        a, w = h.head_[f'upperarm_{s}'], h.head_[f'hand_{s}']
        u = np.clip((v - a) @ norm(w - a) / np.linalg.norm(w - a), 0, 1)
        slv = np.maximum(slv, u * (v[:, 0] * sg > .20))
    rad = .010 + .010 * chest + .34 * skirt * torso + .10 * slv * (z > wz - .2)
    rad = np.where(ax > .24, np.where(z > wz + .02, .02 + .10 * slv, .36 * skirt + .03), rad)
    back = np.where(z < wz - .06, .30 * skirt + .01, .008 + .03 * slv)
    return abito(h, v, f, W, pin, rad, back, 'tunica') | dict(uni=uni, raw=(v, f))


def cintura(h, tun, color):
    from lp import cloth as C
    v, f = tun['raw']
    bv, bf = C.belt_mesh(h, v, f, vita(h))
    W = C._weights(h, bv, bf, rounds=6)
    g = abito(h, bv, bf, W, np.ones(len(bv)), 0 * bv[:, 0], 0 * bv[:, 0], 'cintura', hem=np.full(len(bv), 1.0))
    return g | dict(uni=tinta(color, pat=(4, .1, .02, .4)), rigid=True)


def mantello(h, spec, tun, key, uni):
    from lp import cloth as C
    v, f, W, mp = C.make_mantle(h, spec, tun['raw'], key)
    n = h.head_['neck_01'][2]
    wz = vita(h)
    z = v[:, 2]
    pin = np.where(mp > .6, 1, mp * .5)
    low = smooth(z, wz + .10, wz - .45)
    slv = smooth(v[:, 0], .24, .55)
    rad = .012 + .28 * low + .11 * slv
    back = .004 + .05 * low + .02 * slv
    return abito(h, v, f, W, pin, rad, back, 'mantello') | dict(uni=uni, raw=(v, f))


def ombreggia(gl, m):
    """ombra propria di pelle, stoffe e capelli, con tutto addosso"""
    from .cotto import cuoci
    b, G = m['body'], list(m['garments'].values())
    full = (m['full']['v'], m['full']['tri'])
    hair = []
    for l in m['locks']:
        if l['kind'] == 'sopracciglia':
            continue
        P = l['P']
        n, k = P.shape[:2]
        c0 = m['H']['c'] - np.array([0, 0, .03])
        e = norm(P - c0) if l['kind'] == 'capelli' else np.repeat(l['n0'][:, None], k, 1)
        V, N = np.zeros((n * k * 3, 3), np.float32), np.zeros((n * k * 3, 3), np.float32)
        K.ciocche(P, e.astype(np.float32), l['w'], .55, V, N)
        j = (np.arange(n)[:, None, None] * k + np.arange(k - 1)[None, :, None]) * 3 + np.arange(2)[None, None]
        j = j.reshape(-1)
        t = np.stack([np.stack([j, j + 1, j + 4], 1), np.stack([j, j + 4, j + 3], 1)], 1).reshape(-1, 3)
        hair.append((V, t))
        l['ao'] = .48 + .52 * smooth(cuoci(gl, P.reshape(-1, 3), e.reshape(-1, 3), [full, (V, t)], rays=64, bias=.010, key=False), .10, .75)
    cl = [(g['v'], g['tri']) for g in G]
    a = cuoci(gl, b['v'], b['n'], [full, *cl, *hair], rays=128, size=512, bias=.004, key=False)
    b['ao'] = np.clip(a * 1.18, 0, 1).astype(np.float32) ** .85
    for g in G:
        n = np.zeros_like(g['v'])
        K.normali(g['v'], g['tri'], n)
        # la stoffa si vede da fuori: contano solo le pieghe e ciò che le sta sopra
        a = cuoci(gl, g['v'] + n * .004, n, [full, *cl], rays=96, size=512, bias=.010, key=False)
        g['ao'] = np.clip(a * 1.15, 0, 1).astype(np.float32) ** .8
    return m


def vesti_provino(name, spec):
    """i cinque personaggi dell'episodio pilota, con gli abiti già tagliati"""
    from .corpo import costruisci
    m = costruisci(name, spec)
    if not m['garments']:
        from lp.human import Human
        h = Human(spec['shape'], **spec.get('style', {}))
        key = [spec['shape'], spec.get('style')]
        t = tunica(h, spec.get('tunic', {}), key, tinta(spec['clothes']['tunic']))
        m['garments']['tunica'] = t
        m['garments']['cintura'] = cintura(h, t, spec['clothes']['belt'])
        if spec.get('mantle') is not None:
            m['garments']['mantello'] = mantello(h, spec['mantle'], t, key, tinta(spec['clothes']['mantle']))
    return m


# ---------------------------------------------------------------- stoffe che cadono sulla testa e sulle spalle
class _Finto:
    pass


def in_piedi(h, H):
    """posa di prova: in piedi, braccia lungo i fianchi"""
    from lp.act import Body
    a = _Finto()
    a.h, a.H = h, _Finto()
    a.H.ye, a.H.ze = float(H.ye), float(H.ze)
    p, _ = Body(a, 0).pose(dict(at=(0, 0), floor=0.0, face=-90, sway=0, breath_amp=0, stance=.11), 0.0)
    return p


def _riposo(p, B4, W4, M):
    """dalla posa di prova alla posizione a riposo (inverso della pelle)"""
    A = np.einsum('nk,nkij->nij', W4, M[B4])
    return np.linalg.solve(A[:, :, :3], (p - A[:, :, 3])[:, :, None])[:, :, 0]


def _pesi(h, p, faces, full, W, testa=None, giri=10):
    """pesi dal corpo vicino (nella posa di prova), sfumati lungo la stoffa; testa = maschera incollata alla testa"""
    from scipy.spatial import cKDTree
    d, k = cKDTree(full).query(p, k=6)
    w = 1 / (d + .006) ** 2
    X = (W[k] * w[:, :, None]).sum(1) / w.sum(1)[:, None]
    for s in 'lr':
        i = [h.bi[b] for b in h.bones if b.endswith(f'_{s}') and b.split('_')[0] in ('hand', 'index', 'middle', 'ring', 'pinky', 'thumb')]
        X[:, h.bi[f'lowerarm_{s}']] += X[:, i].sum(1)
        X[:, i] = 0
    e = np.unique(np.sort(np.concatenate([np.stack([np.array(f), np.roll(f, -1)], 1) for f in faces]), 1), axis=0)
    n = np.bincount(e.ravel(), minlength=len(p))
    if testa is not None:
        T = np.zeros_like(X)
        T[:, h.bi['head']] = 1
    for _ in range(giri):
        if testa is not None:
            X = X * (1 - testa[:, None]) + T * testa[:, None]
        S = np.zeros_like(X)
        np.add.at(S, e[:, 0], X[e[:, 1]])
        np.add.at(S, e[:, 1], X[e[:, 0]])
        X = X * .45 + .55 * S / np.maximum(n, 1)[:, None]
    if testa is not None:
        X = X * (1 - testa[:, None]) + T * testa[:, None]
    return X / X.sum(1, keepdims=True)


def _corpo_in_posa(h, tun, gonfia=0.0, H=None):
    from lp.cloth import body_mesh
    from .corpo import ossa, quattro
    pose = in_piedi(h, H)
    M = ossa(h, pose)
    i = np.arange(13380)
    B4, W4 = quattro(h, h.v[i], h.W[i])
    v = h.v[i].astype(np.float32).copy()
    if gonfia:                        # posto per i capelli sotto la stoffa
        from lp.hair import triangles
        n = np.zeros_like(v)
        K.normali(v, triangles().astype(np.int32), n)
        v += n * (gonfia * smooth(v[:, 2], H.ze - .02, H.ze + .04) * (np.abs(v[:, 0]) < .13))[:, None].astype(np.float32)
    p = np.zeros_like(v)
    K.pelle(v, B4, W4, M, p)
    t = np.zeros_like(tun['v'])
    K.pelle(tun['v'], tun['B'], tun['W'], M, t)
    return pose, M, p.astype(float), body_mesh(), t.astype(float), tun['raw'][1]


def _cadi(p0, flat, faces, colliders, pin, frames=60, thick=.005, stiff=(10, 4, .08), mass=.18, quality=6, damping=2.0):
    """fa cadere un telo; flat = forma del telo steso, da cui nascono le pieghe"""
    import bpy
    sc = bpy.context.scene
    obs = []
    for cv, cf in colliders:
        me = bpy.data.meshes.new('c')
        me.from_pydata(cv.tolist(), [], [list(map(int, f)) for f in cf])
        o = bpy.data.objects.new('c', me)
        sc.collection.objects.link(o)
        o.modifiers.new('col', 'COLLISION')
        o.collision.thickness_outer = thick
        o.collision.cloth_friction = 18
        obs.append(o)
    me = bpy.data.meshes.new('s')
    me.from_pydata(p0.tolist(), [], faces)
    ob = bpy.data.objects.new('s', me)
    sc.collection.objects.link(ob)
    ob.shape_key_add(name='Basis')
    k = ob.shape_key_add(name='steso')
    k.data.foreach_set('co', np.asarray(flat, np.float32).ravel())
    k.value = 0.0
    g = ob.vertex_groups.new(name='pin')
    for i in np.where(pin > .01)[0]:
        g.add([int(i)], float(pin[i]), 'REPLACE')
    m = ob.modifiers.new('cloth', 'CLOTH')
    s = m.settings
    s.quality, s.mass, s.air_damping = quality, mass, damping
    s.tension_stiffness = s.compression_stiffness = stiff[0]
    s.shear_stiffness, s.bending_stiffness = stiff[1], stiff[2]
    s.rest_shape_key = k
    s.vertex_group_mass = 'pin'
    m.collision_settings.collision_quality = 3
    m.collision_settings.distance_min = thick
    m.point_cache.frame_start, m.point_cache.frame_end = 1, frames
    for f in range(1, frames + 1):
        sc.frame_set(f)
    e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get())
    out = np.zeros(len(p0) * 3, np.float32)
    e.data.vertices.foreach_get('co', out)
    for o in [ob, *obs]:
        bpy.data.objects.remove(o)
    sc.frame_set(1)
    return out.reshape(-1, 3).astype(float)


def _maglia(n, m):
    return [[i * m + j, i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j] for i in range(n - 1) for j in range(m - 1)]


def velo(h, H, tun, uni, largo=.60, dietro=.74, passo=.021, name='velo', capelli=.010):
    """telo rettangolare appoggiato sulla testa: incornicia il viso e scende su spalle e schiena"""
    pose, M, body, bf, tv, tf = _corpo_in_posa(h, tun, capelli, H)
    top = body[body[:, 2] > body[:, 2].max() - .10]
    zt, cy = body[:, 2].max(), (top[:, 1].min() + top[:, 1].max()) / 2
    headz = body[(np.abs(body[:, 0]) < .12) & (body[:, 2] > zt - .13) & (body[:, 2] < zt - .06)]
    rx, ry0, ry1 = headz[:, 0].max() + .012, cy - headz[:, 1].min() + .010, headz[:, 1].max() - cy + .012
    avanti = .118 * (ry0 / .115)
    u = np.arange(-largo, largo + 1e-6, passo)
    v = np.arange(-avanti, dietro + 1e-6, passo)
    V, U = np.meshgrid(v, u, indexing='ij')
    n, m = V.shape
    flat = np.stack([U, V, 0 * U], -1).reshape(-1, 3)
    d = np.hypot(U, V)
    ps = np.arctan2(U, V)
    ry = np.where(np.cos(ps) > 0, ry1, ry0)
    R = 1 / np.sqrt((np.sin(ps) / rx) ** 2 + (np.cos(ps) / ry) ** 2)
    q = np.pi / 2 * R * .97
    ph = np.minimum(d / R / .97, np.pi / 2)
    drop = np.maximum(d - q, 0)
    out = R * np.sin(ph) + drop * (.34 + .05 * np.sin(ps * 9))
    P = np.stack([np.sin(ps) * out, cy + np.cos(ps) * out, zt + .012 - R * .95 * (1 - np.cos(ph)) - drop * .92], -1).reshape(-1, 3)
    pin = (np.exp(-((V + avanti) / .022) ** 2) * (np.abs(U) < .085) + np.exp(-(d / .05) ** 2) * .4).ravel()
    pin = np.clip(pin, 0, 1)
    F = _maglia(n, m)
    p = _cadi(P, flat, F, [(body, bf), (tv, tf)], pin, frames=64)
    zb = body[np.argmin(np.linalg.norm(h.v[:13380] - H.eyeL, axis=1)), 2]
    testa = smooth(p[:, 2], zb - .015, zb + .035)
    W = _pesi(h, p, F, body, h.W[:13380], testa)
    from .corpo import quattro
    B4, W4 = quattro(h, h.v[:1] * 0 + p, W)
    r = _riposo(p, B4, W4, M)
    low = smooth(p[:, 2], zb + .01, zb - .35)
    side = smooth(d.ravel(), .10, .34)
    rad = .004 + .15 * low * side
    back = .002 + .004 * low
    g = abito(h, r, F, W, np.where(testa > .75, 1, testa * .6), rad, back, name, hem=np.minimum(np.minimum(V + avanti, dietro - V), largo - np.abs(U)).ravel())
    g['B'], g['W'] = B4, W4
    g['L'] = np.linalg.norm(p[g['E'][:, 0]] - p[g['E'][:, 1]], axis=1).astype(np.float32)
    g['tex'] = flat.astype(np.float32)[:, [0, 2, 1]]
    return g | dict(uni=uni, dust=0.0)


def manto(h, H, tun, uni, orlo=.13, ampio=.62, passo=.026):
    """mantello aperto: appoggiato sulle due spalle, scende dietro"""
    pose, M, body, bf, tv, tf = _corpo_in_posa(h, tun, 0, H)
    nz = pose.P['neck_01'][2]
    A = np.array([[.115, -.105, nz - .115], [.135, -.055, nz - .060], [.140, .005, nz - .035], [.105, .055, nz - .020], [.055, .085, nz - .012], [0, .095, nz - .010]])
    A[:, 0] *= h.head_['upperarm_l'][0] / .165
    A = np.concatenate([A, (A[:-1] * [-1, 1, 1])[::-1]])
    # la linea delle spalle sta appena sopra la tunica
    from scipy.spatial import cKDTree
    T = cKDTree(tv)
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(A, axis=0), axis=1))])
    nu = int(np.ceil(s[-1] * 1.75 / passo)) + 1
    t = np.linspace(0, s[-1], nu)
    top = np.stack([np.interp(t, s, A[:, k]) for k in range(3)], 1)
    L = nz - orlo
    nv = int(np.ceil(L / passo)) + 1
    w = np.linspace(0, 1, nv)
    o = norm(top * [1, 1, 0] - np.array([0, .0, 0]))
    o = norm(o + np.array([0, .55, 0]))
    pl = np.sin(np.linspace(0, 1, nu) * 2 * np.pi * 11)
    P = top[None] + o[None] * (.035 + (ampio * .40) * w[:, None, None] ** 1.1 + .018 * pl[None, :, None] * w[:, None, None] ** .5) + np.array([0, 0, -1.0]) * (w * L * .985)[:, None, None]
    P[0] += o * .004
    P = P.reshape(-1, 3)
    F = _maglia(nv, nu)
    pin = np.repeat(np.exp(-(w / .030) ** 2), nu)
    p = _cadi(P, P, F, [(body, bf), (tv, tf)], pin, frames=52, stiff=(14, 5, .25), mass=.25)
    W = _pesi(h, p, F, body, h.W[:13380])
    # il manto segue la schiena, non le braccia
    for s_ in 'lr':
        for b in ('upperarm', 'lowerarm'):
            i = h.bi[f'{b}_{s_}']
            W[:, h.bi['spine_03']] += W[:, i] * .9
            W[:, i] *= .1
    from .corpo import quattro
    B4, W4 = quattro(h, p, W)
    r = _riposo(p, B4, W4, M)
    ww = np.repeat(w, nu)
    g = abito(h, r, F, W, np.where(ww < .04, 1, 0), .010 + .46 * ww ** 1.3, .004 + .10 * ww, 'manto', hem=np.minimum(np.tile(np.minimum(t, s[-1] - t), nv), (1 - ww) * L))
    g['B'], g['W'] = B4, W4
    g['L'] = np.linalg.norm(p[g['E'][:, 0]] - p[g['E'][:, 1]], axis=1).astype(np.float32)
    return g | dict(uni=uni, dust=.6, raw=(r, F))


# ---------------------------------------------------------------- oggetti rigidi sulla testa e sul corpo
def _testa(h, H):
    """misure della testa: centro, semiassi all'altezza della fronte, cima"""
    v = h.v[:13380]
    q = v[(np.abs(v[:, 0]) < .13) & (v[:, 2] > H.ze - .01)]
    b = q[np.abs(q[:, 2] - (H.ze + .055)) < .02]
    cy = (b[:, 1].min() + b[:, 1].max()) / 2
    return np.array([0, cy, H.ze]), b[:, 0].max(), (b[:, 1].max() - b[:, 1].min()) / 2, q[:, 2].max()


def _pezzo(f, mat='liscio', bone='head', **uni):
    from . import geo as G
    f = f if isinstance(f, G.Forma) else G.unisci(f)
    return dict(mat=mat, v=f.v.astype(np.float32), n=f.n.astype(np.float32), tri=f.t.astype(np.int32), col=f.c, bone=bone, uni=uni)


STOFFA_R = lambda c, **k: tinta('#ffffff' if c is None else c, pat=(4, .1, .02, .8), **k)


def copricapo(h, H, kind, col, robe):
    """turbante, corona, diadema, elmo, mitra: pezzi agganciati alla testa"""
    from . import geo as G
    C, rx, ry, zt = _testa(h, H)
    z0 = H.ze
    out = []
    if kind in ('turban', 'mitre'):
        alto = 7 if kind == 'mitre' else 5
        ps = []
        for j in range(alto):
            u = j / (alto - 1)
            k = 1.0 - (.42 if kind == 'turban' else .22) * u ** 1.7
            R = G.giro((-1) ** j * (9 - 5 * u), 'y') @ G.giro(5 - 9 * u, 'x')
            f = G.anello((rx + .010) * k + .010, .0215, seg=44, m=10, Ry=(ry + .010) * k + .010, flat=1.05)
            th = np.arctan2(f.v[:, 1], f.v[:, 0])
            f = f.bend(lambda v, th=th, j=j: v * (1 + .012 * np.sin(th * 7 + j * 2) + .008 * np.sin(th * 13 + j))[:, None])
            ps.append(f.move(C + [0, .004, .050 + j * (.021 if kind == 'turban' else .024)], R))
        ps.append(G.sfera(1, n=10, m=30).move(C + [0, .004, .060 + alto * .012], None, ((rx + .004) * .86, (ry + .004) * .86, .062 if kind == 'turban' else .110)))
        out.append(_pezzo(G.unisci(*ps), 'stoffa', **STOFFA_R(col or '#efe6d2')))
        if kind == 'mitre':
            th = np.linspace(-.9, .9, 14) - np.pi / 2
            p = np.stack([C[0] + np.cos(th) * (rx + .036), C[1] + np.sin(th) * (ry + .036), np.full(14, z0 + .062)], 1)
            out.append(_pezzo(G.tubo(p, .013, lin('#d9a93a'), flat=1.0).move(s=(1, 1, 1)), 'metallo', rough=.35))
    elif kind in ('crown', 'tiara'):
        seg, oro = 72, lin(col if col and col != '#e8dcc4' else '#e0b04a')
        th = np.linspace(0, 2 * np.pi, seg, endpoint=False)
        r = np.array([rx + .016, ry + .016])
        alt = .050 if kind == 'crown' else .022
        punte = (np.abs(((th / (2 * np.pi) * (10 if kind == 'crown' else 1) + .25) % 1) - .5) * 2)
        cima = alt * (.55 + .75 * (1 - punte) ** 1.3) if kind == 'crown' else alt * (.6 + 1.5 * np.exp(-(((th + np.pi / 2 + np.pi) % (2 * np.pi) - np.pi) / .42) ** 2))
        rows = []
        for off, zz in ((.0, 0 * th - .004), (.005, 0 * th), (.004, 0 * th + .010), (.0015, 0 * th + .013), (.0035, cima), (-.0015, cima), (-.004, 0 * th - .004)):
            rows.append(np.stack([C[0] + np.cos(th) * (r[0] + off), C[1] + np.sin(th) * (r[1] + off), z0 + .058 + zz + .010 * np.sin(th)], 1))
        v = np.stack(rows)
        f = G.Forma(v.reshape(-1, 3), G._grid(len(rows), seg, True), c=oro)
        ps, gem = [f], []
        for k, a in enumerate(np.arange(10 if kind == 'crown' else 3) * (2 * np.pi / 10) - np.pi / 2 - (.63 if kind == 'tiara' else 0)):
            q = np.array([C[0] + np.cos(a) * (r[0] + .006), C[1] + np.sin(a) * (r[1] + .006), z0 + .071 + .010 * np.sin(a)])
            gem.append(G.sfera(.0062, lin(['#b3232c', '#2456a8', '#1f8a56'][k % 3]), 8, 12).move(q))
            if kind == 'crown':
                ps.append(G.sfera(.0055, oro, 8, 10).move([C[0] + np.cos(a) * (r[0] + .001), C[1] + np.sin(a) * (r[1] + .001), z0 + .058 + alt * 1.32 + .010 * np.sin(a)]))
        out += [_pezzo(G.unisci(*ps), 'metallo', rough=.25), _pezzo(G.unisci(*gem), 'liscio', rough=.12, grain=0.0, relief=0.0, scale=1.0)]
    elif kind == 'helmet':
        met = lin(col or '#9a9aa2') * .8
        t = np.linspace(0, np.pi / 2, 12)
        rr = np.sin(t)[::-1]
        prof = [(1.055, -.10), (1.075, -.095), (1.04, -.075), *[(a * 1.0, b) for a, b in zip(rr, np.cos(t)[::-1])]]
        f = G.tornito([(a, b) for a, b in prof], met, 40).move(s=((rx + .016), (ry + .016), zt - z0 - .010))
        f = f.move(C + [0, .002, .036], G.giro(-6, 'x'))
        ps = [f, G.anello(rx + .019, .0065, met * .8, 48, 8, ry + .019).move(C + [0, .002, .036], G.giro(-6, 'x'))]
        for sg in (-1, 1):                               # guance e nuca
            g = G.scatola(.012, .060, .085, met, .005).move(C + [sg * (rx + .008), -.028, -.062], G.giro(sg * 7, 'y'))
            ps.append(g)
        th = np.linspace(.35, np.pi - .35, 16)
        nk = G.telo(np.stack([np.stack([C[0] + np.cos(th) * (rx + .018 + k * .030), C[1] + np.sin(th) * (ry + .018 + k * .030), np.full(16, z0 + .025 - k * .075)], 1) for k in (0, .5, 1)]), met)
        ps.append(nk)
        out.append(_pezzo(G.unisci(*ps), 'metallo', rough=.35))
        if col == '#c0a050':                             # centurione: cresta di crine
            a = np.linspace(.62, np.pi + .1, 24)
            p = np.stack([0 * a, C[1] - np.cos(a) * (ry + .030), z0 + .040 + np.sin(a) * (zt - z0 + .034)], 1)
            u = np.stack([0 * a, -np.cos(a), np.sin(a)], 1) * np.minimum(1, np.minimum(a - a[0] + .12, a[-1] - a + .12) * 3)[:, None]
            g = np.stack([np.stack([p[:, 0] + s * .016, p[:, 1] + u[:, 1] * h_, p[:, 2] + u[:, 2] * h_], 1) for s, h_ in ((-1, -.008), (-1, .055), (1, .055), (1, -.008))])
            out.append(_pezzo(G.telo(g, lin('#a3231d')), 'liscio', rough=.9, grain=1.4, relief=.02, scale=9.0))
    return out


def cordone(h, H, g, col='#3a2a1e'):
    """il cordone che ferma il telo da uomo: segue la stoffa già caduta"""
    from . import geo as G
    C, rx, ry, zt = _testa(h, H)
    th = np.linspace(0, 2 * np.pi, 49)[:-1]
    v = g['v'][g['W'].max(1) > .97]
    ps = []
    for k, dz in enumerate((.052, .064)):
        r = []
        for a in th:
            d = np.array([np.cos(a), np.sin(a)])
            q = v[np.abs(v[:, 2] - (H.ze + dz)) < .014][:, :2] - C[:2]
            m = q[(q @ d) > np.cos(.22) * np.linalg.norm(q, axis=1)]
            r.append(np.quantile(np.linalg.norm(m, axis=1), .8) if len(m) > 2 else np.nan)
        r = np.array(r)
        ok = np.isfinite(r)
        r = np.interp(th, th[ok], r[ok], period=2 * np.pi) if ok.any() else np.full(48, max(rx, ry))
        r = np.convolve(np.concatenate([r[-3:], r, r[:3]]), np.ones(7) / 7, 'valid') + .003
        p = np.stack([C[0] + np.cos(th) * r, C[1] + np.sin(th) * r, np.full(48, H.ze + dz) + .006 * np.sin(th)], 1)
        ps.append(G.tubo(np.concatenate([p, p[:2]]), .0062, lin(col), 8, cap=False))
    return _pezzo(G.unisci(*ps), 'stoffa', **STOFFA_R(col))


def corazza(h, tun, col, scaglie=True):
    """corazza di scaglie sopra la tunica corta: dal petto ai fianchi, senza maniche"""
    v, f = tun['raw']
    n = np.zeros((len(v), 3), np.float32)
    K.normali(v.astype(np.float32), tri_of(f), n)
    K.liscia(n, tun['edge'], tun['deg'], .8, 12)
    n = norm(n)
    wz, nk = vita(h), h.head_['neck_01'][2]
    x = np.abs(v[:, 0])
    sh = h.head_['upperarm_l'][0]
    keep = (v[:, 2] > wz - .17) & (v[:, 2] < nk + .02) & (x < sh + .012 - .10 * smooth(v[:, 2], nk - .05, nk - .28))
    F = [q for q in f if all(keep[i] for i in q)]
    used = np.unique(np.concatenate([np.array(q) for q in F]))
    inv = -np.ones(len(v), int)
    inv[used] = np.arange(len(used))
    F = [[int(inv[i]) for i in q] for q in F]
    p = v[used] + n[used] * .016
    from .corpo import abito as ab
    from lp import cloth as C
    W = C._weights(h, p, F, rounds=8)
    c = lin(col) if isinstance(col, str) else col
    return ab(h, p, F, W, np.ones(len(p)), 0 * p[:, 0], 0 * p[:, 0], 'corazza') | dict(uni=dict(tinta(col), pat=(5.0 if scaglie else 1.0, .1, .02, .5)), rigid=True, dust=0.0)


def ali(h, H):
    """ali di piume agganciate alla schiena"""
    from . import geo as G
    P0 = h.head_['spine_03'] + np.array([0, .11, .10])
    out = []
    for sg in (-1, 1):
        ps = []
        arm = lambda u: P0 + np.array([sg * (.05 + .62 * u), .03 + .13 * np.sin(u * 2.2), .16 + .50 * np.sin(u * 1.9) - .20 * u ** 3])
        for strato, (n, l0, l1, wd, dy) in enumerate(((17, .52, 1.02, .062, .0), (15, .34, .52, .056, -.014), (13, .18, .26, .050, -.026))):
            for k in range(n):
                u = (k + .5) / n
                a = arm(u)
                L = l0 + (l1 - l0) * u ** 1.1
                d = norm(np.array([sg * (.10 + 1.0 * u ** 1.6), .10, -1.0 + .55 * u ** 2.2]))
                s = np.linspace(0, 1, 9)
                w = wd * (.55 + .45 * np.sin(np.pi * np.clip(s * 1.15, 0, 1))) * np.sqrt(np.maximum(1 - s ** 5, 0))
                side = norm(np.cross(d, [0, 1.0, 0]))
                c = a + d * (s * L)[:, None] + np.array([0, 1.0, 0]) * (dy + .10 * s ** 2 * u + .002 * k)[:, None]
                g = np.stack([c - side * w[:, None], c + np.array([0, -.006, 0]), c + side * w[:, None]], 1)
                col = np.array([.90, .88, .82]) * (1 - .06 * (k % 2)) * (1 - .05 * strato)
                x = np.zeros((27, 3))
                x[:, 0], x[:, 1] = np.repeat(s, 3), np.tile([-1, 0, 1], 9)
                ps.append(G.telo(g, col, x=x))
        u = np.linspace(0, 1, 14)
        ps.append(G.tubo(np.array([arm(q) for q in u]), .034 * (1 - .55 * u), (.92, .90, .85), 10))
        out.append(_pezzo(G.unisci(*ps), 'liscio', 'spine_03', rough=.7, grain=.25, relief=.004, scale=2.0))
    return out


def nascondi(h, m):
    """toglie la pelle coperta dagli abiti: non può spuntare dalla stoffa"""
    from scipy.spatial import cKDTree
    b = m['body']
    v, n = b['v'], b['n']
    via = np.zeros(len(v), bool)
    for k in ('tunica', 'corazza'):
        g = m['garments'].get(k)
        if g is None:
            continue
        d, i = cKDTree(g['v']).query(v, k=4)
        q = g['v'][i] - v[:, None]
        fuori = (q * n[:, None]).sum(2) > -.004
        via |= ((d < .075) & fuori & (g['hem'][i] > .030)).sum(1) >= 3
    orlo = m['spec']['tunic'].get('hem', .1)
    via |= (v[:, 2] > orlo + .16) & (v[:, 2] < .85) & (np.abs(v[:, 0]) < .30) & (b['W'][:, 0] > 0) if orlo < .3 else False
    via &= ~((v[:, 2] < orlo + .16) & (v[:, 2] < .72))
    # l'avambraccio resta: quando le mani si alzano la manica scivola e si vede; sotto la stoffa è un poco più magro, così non spunta
    v = b['v'] = v.copy()
    for k, s in enumerate('lr'):
        nb = len(h.bones) + 3 * k
        w = np.where(np.isin(b['B'], [h.bi[f'lowerarm_{s}'], nb, nb + 1, nb + 2]), b['W'], 0).sum(1)
        a, c = h.head_[f'lowerarm_{s}'], h.head_[f'hand_{s}']
        u = np.clip((v - a) @ (c - a) / ((c - a) @ (c - a)), 0, 1)
        q = (w > .5) & via
        v += ((a + u[:, None] * (c - a)) - v) * (.16 * np.clip((1 - u) / .4, 0, 1) * q)[:, None]
        via &= ~q
        # e anche il braccio verso il gomito: con le braccia alzate la manica corta si apre e dentro ci dev'essere un braccio
        nb = len(h.bones) + 3 * k
        w = np.where(np.isin(b['B'], [h.bi[f'upperarm_{s}'], h.bi[f'lowerarm_{s}'], nb, nb + 1, nb + 2]), b['W'], 0).sum(1)
        a, c = h.head_[f'upperarm_{s}'], h.head_[f'lowerarm_{s}']
        u = (v - a) @ (c - a) / ((c - a) @ (c - a))
        q = (w > .6) & (u > .42) & via
        v += ((a + np.clip(u, 0, 1)[:, None] * (c - a)) - v) * (.16 * q)[:, None]
        via &= ~q
    # lo stinco che resta sotto l'orlo della veste è più magro: camminando non buca la stoffa
    if .03 < orlo < .3:
        for s in 'lr':
            w = np.where(np.isin(b['B'], [h.bi[f'calf_{s}'], h.bi[f'foot_{s}']]), b['W'], 0).sum(1)
            a, c = h.head_[f'calf_{s}'], h.head_[f'foot_{s}']
            u = np.clip((v - a) @ (c - a) / ((c - a) @ (c - a)), 0, 1)
            q = (w > .5) & (np.linalg.norm(v - (a + u[:, None] * (c - a)), axis=1) < .11)
            v += ((a + u[:, None] * (c - a)) - v) * (.38 * np.clip((v[:, 2] - orlo - .01) / .09, 0, 1) * q)[:, None]
    f = b['tri']
    b['tri'] = f[~via[f].all(1)]


def copri(m):
    """dove un abito ne copre un altro si disegna solo quello di sopra: le stoffe non si attraversano"""
    from scipy.spatial import cKDTree
    G = m['garments']
    for sotto, sopra, marg in (('tunica', 'mantello', .045), ('tunica', 'corazza', .03), ('tunica', 'velo', .085), ('mantello', 'velo', .085), ('cintura', 'mantello', .03)):
        if sotto not in G or sopra not in G:
            continue
        a, b = G[sotto], G[sopra]
        d, i = cKDTree(b['v']).query(a['v'], k=4)
        q = b['v'][i] - a['v'][:, None]
        fuori = (q * a['out'][:, None]).sum(2) > -.012
        via = ((d < .085) & fuori & (b['hem'][i] > marg)).sum(1) >= 3
        f = a.get('vista', a['tri'])
        a['vista'] = f[~via[f].all(1)]


def sotto_velo(m):
    """le ciocche che bucherebbero il velo si tolgono: restano quelle che incorniciano il viso"""
    from scipy.spatial import cKDTree
    g = m['garments'].get('velo')
    if g is None:
        return
    T = cKDTree(g['v'])
    for l in m['locks']:
        if l['kind'] != 'capelli':
            continue
        P = l['P']
        d, i = T.query(P.reshape(-1, 3), k=3)
        sopra = ((P.reshape(-1, 1, 3) - g['v'][i]) * g['out'][i]).sum(2) > -.0045
        fora = ((d < .035) & sopra & (g['hem'][i] > .018)).sum(1) >= 2
        ok = ~fora.reshape(P.shape[:2])[:, 1:].any(1)
        for k in ('P', 'tri', 'bary', 'w', 'id', 'n0'):
            l[k] = l[k][ok]
        l['U'] = l['U'][:, ok]


def _conservato(name, spec):
    import hashlib
    import json

    from . import corpo
    sig = hashlib.sha1(json.dumps([spec, corpo.VER, VERV, VERP], sort_keys=True, default=str).encode()).hexdigest()[:12]
    return corpo.CACHE / f'{name}-vestito-{sig}.pkl'


def prepara(nomi):
    """i personaggi non ancora pronti si dividono fra i processi al lavoro: ognuno veste il primo che nessun altro ha preso"""
    import fcntl

    from .personaggi import scheda
    F = {n: _conservato(n, scheda(n)) for n in dict.fromkeys(nomi)}
    for aspetta in (fcntl.LOCK_NB, 0):                          # prima quelli liberi, poi si aspettano quelli in mano ad altri
        for n, fn in F.items():
            if fn.exists():
                continue
            fn.parent.mkdir(parents=True, exist_ok=True)
            with open(f'{fn}.lock', 'w') as L:
                try:
                    fcntl.flock(L, fcntl.LOCK_EX | aspetta)
                except BlockingIOError:
                    continue
                if not fn.exists():
                    vesti(n, scheda(n))


def vesti(name, spec, gl=None, fresh=False):
    """personaggio completo, conservato già vestito"""
    import hashlib
    import json
    import pickle

    from . import corpo
    fn = _conservato(name, spec)
    if fn.exists() and not fresh:
        return pickle.loads(fn.read_bytes())
    m = corpo.costruisci(name, spec)
    from lp import hair as hairlib
    from lp.human import Human

    from .personaggi import CORPI
    B = CORPI[spec['body']]
    h = Human(B['shape'], **B['style'])              # gli abiti si tagliano sul corpo-tipo, uguale per tutti quelli della stessa corporatura
    H = hairlib.Head(h)
    c = spec['clothes']
    key = [spec['body'], VERV]
    G = m['garments'] = {}
    uni = tinta(c['robe'])
    if c.get('stripes'):
        s = c['stripes']
        uni = tinta(c['robe'], band=s[0], pat=(2, .30, .02, .5), s1=s[1 % len(s)], s2=s[2 % len(s)], s3=s[3 % len(s)])
    elif c['head'] in ('crown', 'tiara', 'mitre') or name in ('faraone', 'giuseppere', 'haman', 'pilato'):
        uni = tinta(c['robe'], band='#d9a93a', pat=(1, .030, .016, .5))
    tun = conserva(f"{spec['body']}-tunica-{c['tunica']}", spec['tunic'], lambda: tunica(h, spec['tunic'], key, None))
    G['tunica'] = tun | dict(uni=uni)
    if c['armor']:
        G['corazza'] = corazza(h, tun, '#7a6248' if c['head'] != 'helmet' or c.get('headc') != '#c0a050' else '#9a7a3a')
    G['cintura'] = cintura(h, tun, c['belt'])
    if c['mantle']:
        mu = tinta(c['mantle'], band=misto_(c['mantle']), pat=(1, .035, .010, .6))
        if c['kind'] == 'manto' or c['armor']:
            G['manto'] = conserva(f"{spec['body']}-manto-{c['tunica']}", 0, lambda: manto(h, H, tun, None)) | dict(uni=mu)
        elif c['head'] == 'veil' and c['mantle'] == c['headc']:
            pass
        elif c['tunica'] == 'lunga' or spec['body'] in ('uomo', 'robusto', 'giovane', 'vecchio'):
            G['mantello'] = conserva(f"{spec['body']}-mantello-{c['tunica']}", 0, lambda: mantello(h, {}, tun, key + [c['tunica']], None)) | dict(uni=mu)
    m['rigid'] = []
    if c['head'] == 'veil':
        lungo = c['mantle'] == c['headc'] or name == 'mariamadre'
        vu = tinta(c['headc'], band=misto_(c['headc']), pat=(1, .028, .006, .5))
        G['velo'] = conserva(f"{spec['body']}-velo-{int(lungo)}", 0, lambda: velo(h, H, tun, None, *((.74, 1.06) if lungo else (.58, .70)))) | dict(uni=vu)
    elif c['head'] == 'cloth':
        vu = tinta(c['headc'], band=misto_(c['headc'], .5), pat=(3, .060, .10, .5))
        G['velo'] = conserva(f"{spec['body']}-telo", 0, lambda: velo(h, H, tun, None, .40, .47, capelli=.006)) | dict(uni=vu)
        m['rigid'].append(cordone(h, H, G['velo']))
    elif c['head'] in ('turban', 'crown', 'tiara', 'helmet', 'mitre'):
        m['rigid'] += copricapo(h, H, c['head'], c['headc'], c['robe'])
    if c['wings']:
        m['rigid'] += ali(h, H)
    nascondi(h, m)
    sotto_velo(m)
    copri(m)
    if gl is not None:
        ombreggia(gl, m)
    _scrivi(fn, m)
    return m


VERV = 'v4'                                   # taglio degli abiti
VERP = 'p8'                                   # vestizione (pelle nascosta, ombre)


def _scrivi(fn, x):
    """scrive in un colpo solo: altri processi non leggono mai un file a metà"""
    import os
    import pickle
    t = fn.with_suffix(f'.{os.getpid()}')
    t.write_bytes(pickle.dumps(x, protocol=5))
    t.replace(fn)


def misto_(c, k=.55):
    from .personaggi import misto
    return misto(c, '#3a2418', k)


def capi(name, spec):
    """gli abiti tagliati di un personaggio: nome e misure, come li chiede vesti()"""
    b, c = spec['body'], spec['clothes']
    L = [(f"{b}-tunica-{c['tunica']}", spec['tunic'])]
    if c['mantle']:
        if c['kind'] == 'manto' or c['armor']:
            L.append((f"{b}-manto-{c['tunica']}", 0))
        elif not (c['head'] == 'veil' and c['mantle'] == c['headc']) and (c['tunica'] == 'lunga' or b in ('uomo', 'robusto', 'giovane', 'vecchio')):
            L.append((f"{b}-mantello-{c['tunica']}", 0))
    if c['head'] == 'veil':
        L.append((f"{b}-velo-{int(c['mantle'] == c['headc'] or name == 'mariamadre')}", 0))
    elif c['head'] == 'cloth':
        L.append((f'{b}-telo', 0))
    return L


def scaffale(nome, par):
    import hashlib
    import json

    from . import corpo
    return corpo.CACHE.parent / 'guardaroba' / f"{nome}-{hashlib.sha1(json.dumps([par, VERV], sort_keys=True, default=str).encode()).hexdigest()[:8]}.pkl"


def conserva(nome, par, fa):
    """gli abiti si tagliano una volta per ogni corporatura"""
    import pickle
    fn = scaffale(nome, par)
    fn.parent.mkdir(parents=True, exist_ok=True)
    if fn.exists():
        return pickle.loads(fn.read_bytes())
    g = fa()
    _scrivi(fn, g)
    return g
