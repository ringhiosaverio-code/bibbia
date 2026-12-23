"""
Il lago: onde calcolate (somma di onde di Gerstner), uguali per la superficie visibile e per il movimento della barca.
Tutto è funzione del tempo: lo stesso fotogramma dà sempre lo stesso mare.
"""
import bpy
import numpy as np

from . import boat as boatlib
from . import materials as M
from .human import norm, rot, smooth


class Sea:
    def __init__(self, height=1.2, longest=16.0, shortest=.55, wind=0.0, spread=.55, chop=.75, n=54, seed=3, speed=1.0):
        """height: altezza significativa (m); wind: direzione di propagazione (radianti, 0 = +x)"""
        r = np.random.default_rng(seed)
        lam = longest * (shortest / longest) ** (np.arange(n) / (n - 1))
        lam *= r.uniform(.93, 1.07, n)
        k = 2 * np.pi / lam
        a = lam ** 1.15 * r.uniform(.6, 1.35, n)
        a *= height / 4 / np.sqrt((a ** 2).sum() / 2)
        th = wind + r.normal(0, spread, n) * (.45 + .75 * np.arange(n) / n)
        self.k, self.a, self.lam = k, a, lam
        self.d = np.stack([np.cos(th), np.sin(th)], 1)
        self.w = np.sqrt(9.81 * k) * speed
        self.ph = r.uniform(0, 2 * np.pi, n)
        self.q = chop / (k * a * n) * np.minimum(1, (k * a * n) ** .0)
        self.q = np.minimum(chop * 1.0, chop / np.maximum((k * a).sum(), 1e-6) / 1.0) * np.ones(n)
        self.gain = 1.0

    def displace(self, x, y, t, spacing=None):
        """spostamento (dx, dy, dz) e indice di schiuma nei punti (x, y) a riposo"""
        D = np.zeros((len(x), 3))
        jx = np.ones(len(x))
        jy = np.ones(len(x))
        jxy = np.zeros(len(x))
        for i in range(len(self.k)):
            f = 1.0 if spacing is None else smooth(self.lam[i] / np.maximum(spacing, 1e-3), 2.2, 4.5)
            A = self.a[i] * self.gain
            p = self.k[i] * (self.d[i, 0] * x + self.d[i, 1] * y) - self.w[i] * t + self.ph[i]
            s, c = np.sin(p), np.cos(p)
            h = self.q[i] * A * f
            D[:, 0] -= self.d[i, 0] * h * s
            D[:, 1] -= self.d[i, 1] * h * s
            D[:, 2] += A * f * c
            kc = h * self.k[i] * c
            jx -= self.d[i, 0] ** 2 * kc
            jy -= self.d[i, 1] ** 2 * kc
            jxy -= self.d[i, 0] * self.d[i, 1] * kc
        return D, jx * jy - jxy ** 2

    def height(self, x, y, t):
        """altezza dell'acqua nel punto del mondo (x, y): risolve lo spostamento orizzontale"""
        x, y = np.atleast_1d(np.asarray(x, float)), np.atleast_1d(np.asarray(y, float))
        X, Y = x.copy(), y.copy()
        for _ in range(4):
            D, _j = self.displace(X, Y, t)
            X, Y = x - D[:, 0], y - D[:, 1]
        return self.displace(X, Y, t)[0][:, 2]

    def ride(self, loc, yaw, t, damp=1.0, dt=.35):
        """assetto della barca: media delle altezze sotto lo scafo, ammorbidita nel tempo"""
        ca, sa = np.cos(yaw), np.sin(yaw)
        gx, gy = np.meshgrid(np.linspace(-3.4, 3.4, 9), np.linspace(-.9, .9, 5), indexing='ij')
        gx, gy = gx.ravel(), gy.ravel()
        wx, wy = loc[0] + gx * ca - gy * sa, loc[1] + gx * sa + gy * ca
        H = 0
        ws = np.array([.25, .5, .25])
        for w, o in zip(ws, (-dt, 0, dt)):
            H = H + w * self.height(wx, wy, t + o)
        A = np.stack([np.ones_like(gx), gx, gy], 1)
        c, px, py = np.linalg.lstsq(A, H, rcond=None)[0]
        pitch, roll_ = np.arctan(px) * damp, np.arctan(py) * damp * 1.15
        R = rot((0, 0, 1), np.degrees(yaw)) @ rot((0, 1, 0), -np.degrees(pitch)) @ rot((1, 0, 0), np.degrees(roll_))
        return np.array([loc[0], loc[1], c * 1.0]), R


def water_material(deep='#06222b', crest='#1f6a6c', foam='#dfe8ea', rough=.10, haze=None, bump=.5, bump_scale=2.2, haze_dist=260.0, streaks=0.0, wind=0.0):
    m, nt, b = M.new('acqua')
    N, K = nt.nodes, nt.links
    a = N.new('ShaderNodeAttribute')
    a.attribute_name = 'mare'                      # r = schiuma, g = altezza relativa
    s = N.new('ShaderNodeSeparateColor')
    K.new(a.outputs['Color'], s.inputs[0])
    base = M.ramp(nt, [(.25, deep), (.95, crest)], s.outputs[1])
    # schiuma rotta dal rumore
    g = N.new('ShaderNodeNewGeometry')
    fn = N.new('ShaderNodeTexNoise')
    fn.inputs['Scale'].default_value = 3.1
    fn.inputs['Detail'].default_value = 9
    fn.inputs['Roughness'].default_value = .68
    K.new(g.outputs['Position'], fn.inputs[0])
    ad = N.new('ShaderNodeMath')
    ad.operation = 'MULTIPLY_ADD'
    K.new(s.outputs[0], ad.inputs[0])
    ad.inputs[1].default_value = 1.15
    K.new(fn.outputs[0], ad.inputs[2])
    fm = M.ramp(nt, [(.66, 0.0), (.80, .42), (1.05 if False else .98, 1.0)], ad.outputs[0])
    if streaks:
        # strisce di schiuma stirate dal vento
        ro = N.new('ShaderNodeVectorRotate')
        ro.rotation_type = 'Z_AXIS'
        ro.inputs['Angle'].default_value = -wind
        K.new(g.outputs['Position'], ro.inputs['Vector'])
        sc = N.new('ShaderNodeVectorMath')
        sc.operation = 'MULTIPLY'
        sc.inputs[1].default_value = (.42, 2.3, .5)
        K.new(ro.outputs[0], sc.inputs[0])
        sn = N.new('ShaderNodeTexNoise')
        sn.inputs['Scale'].default_value, sn.inputs['Detail'].default_value, sn.inputs['Roughness'].default_value = 1.0, 6, .62
        K.new(sc.outputs[0], sn.inputs[0])
        st = M.ramp(nt, [(.54, 0.0), (.74, 1.0)], sn.outputs[0])
        k1 = N.new('ShaderNodeMath')
        k1.operation, k1.inputs[1].default_value = 'MULTIPLY', streaks
        K.new(st, k1.inputs[0])
        k2 = N.new('ShaderNodeMath')
        k2.operation, k2.use_clamp = 'ADD', True
        K.new(k1.outputs[0], k2.inputs[0])
        K.new(fm, k2.inputs[1])
        fm = k2.outputs[0]
    mix = N.new('ShaderNodeMix')
    mix.data_type = 'RGBA'
    K.new(fm, mix.inputs[0])
    K.new(base, mix.inputs[6])
    mix.inputs[7].default_value = M.rgba(foam)
    K.new(mix.outputs[2], b.inputs['Base Color'])
    r = N.new('ShaderNodeMix')
    r.data_type = 'FLOAT'
    K.new(fm, r.inputs[0])
    r.inputs[2].default_value, r.inputs[3].default_value = rough, .85
    K.new(r.outputs[0], b.inputs['Roughness'])
    b.inputs['IOR'].default_value = 1.33
    b.inputs['Specular IOR Level'].default_value = .5
    # increspature fini in movimento
    self_w = N.new('ShaderNodeValue')
    self_w.name = self_w.label = 'tempo'
    last = None
    for sc, st, k in ((bump_scale, 1.0, 1.0), (bump_scale * 3.7, .55, 1.7)):
        t4 = N.new('ShaderNodeTexNoise')
        t4.noise_dimensions = '4D'
        t4.inputs['Scale'].default_value = sc
        t4.inputs['Detail'].default_value = 3
        mu = N.new('ShaderNodeMath')
        mu.operation = 'MULTIPLY'
        mu.inputs[1].default_value = k
        K.new(self_w.outputs[0], mu.inputs[0])
        K.new(mu.outputs[0], t4.inputs['W'])
        K.new(g.outputs['Position'], t4.inputs['Vector'])
        bp = N.new('ShaderNodeBump')
        bp.inputs['Strength'].default_value = bump * st
        bp.inputs['Distance'].default_value = .10 / sc
        K.new(t4.outputs[0], bp.inputs['Height'])
        if last:
            K.new(last, bp.inputs['Normal'])
        last = bp.outputs[0]
    K.new(last, b.inputs['Normal'])
    if haze:
        add_haze(m, haze, haze_dist)
    return m


def add_haze(m, color, dist, strength=1.0):
    """lontananza: il colore dell'aria copre pian piano gli oggetti distanti"""
    nt = m.node_tree
    N, K = nt.nodes, nt.links
    out = N['Material Output']
    src = out.inputs[0].links[0].from_socket
    cd = N.new('ShaderNodeCameraData')
    e = N.new('ShaderNodeMath')
    e.operation = 'DIVIDE'
    e.inputs[1].default_value = -dist
    K.new(cd.outputs['View Distance'], e.inputs[0])
    x = N.new('ShaderNodeMath')
    x.operation = 'EXPONENT'
    K.new(e.outputs[0], x.inputs[0])
    em = N.new('ShaderNodeEmission')
    em.name = 'foschia'
    em.inputs[0].default_value = M.rgba(color)
    em.inputs[1].default_value = strength
    ms = N.new('ShaderNodeMixShader')
    K.new(x.outputs[0], ms.inputs[0])
    K.new(em.outputs[0], ms.inputs[1])
    K.new(src, ms.inputs[2])
    K.new(ms.outputs[0], out.inputs[0])
    return em


class Water:
    """superficie visibile: griglia ad anelli attorno alla barca, fitta vicino e larga lontano"""

    def __init__(self, sea: Sea, mat, r0=.35, r1=900.0, rings=330, spokes=420, coll=None):
        self.sea, self.mat = sea, mat
        g = (r1 / r0) ** (1 / (rings - 1))
        # anelli quasi uniformi vicino alla barca, poi sempre più larghi
        r = [r0]
        while r[-1] < r1:
            r.append(r[-1] + max(.075, r[-1] * .0215))
        r = np.array(r)
        th = np.linspace(0, 2 * np.pi, spokes, endpoint=False)
        self.x = np.concatenate([[0], (r[:, None] * np.cos(th)).ravel()])
        self.y = np.concatenate([[0], (r[:, None] * np.sin(th)).ravel()])
        self.sp = np.concatenate([[.1], np.repeat(np.maximum(np.gradient(r), r * 2 * np.pi / spokes), spokes)])
        n, m = len(r), spokes
        i, j = np.meshgrid(np.arange(n - 1), np.arange(m), indexing='ij')
        a = 1 + i * m + j
        b = 1 + i * m + (j + 1) % m
        q = np.stack([a, a + m, b + m, b], -1).reshape(-1, 4)
        t = np.stack([np.zeros(m, int), 1 + np.arange(m), 1 + (np.arange(m) + 1) % m], 1)
        me = bpy.data.meshes.new('lago')
        me.vertices.add(len(self.x))
        me.loops.add(q.size + t.size)
        me.polygons.add(len(q) + len(t))
        me.loops.foreach_set('vertex_index', np.concatenate([t.ravel(), q.ravel()]).astype(np.int32))
        me.polygons.foreach_set('loop_start', np.concatenate([np.arange(len(t)) * 3, len(t) * 3 + np.arange(len(q)) * 4]).astype(np.int32))
        me.polygons.foreach_set('use_smooth', [True] * (len(q) + len(t)))
        me.update()
        me.validate()
        me.materials.append(mat)
        self.ob = bpy.data.objects.new('lago', me)
        (coll or bpy.context.scene.collection).objects.link(self.ob)
        self.col = me.color_attributes.new('mare', 'FLOAT_COLOR', 'POINT')
        self.center = np.zeros(2)

    def update(self, t, boat=None, foam=1.0):
        x, y = self.x + self.center[0], self.y + self.center[1]
        D, J = self.sea.displace(x, y, t, self.sp)
        _, J2 = self.sea.displace(x, y, t - .35, self.sp)
        P = np.stack([x + D[:, 0], y + D[:, 1], D[:, 2]], 1)
        f = np.maximum(smooth(J, .52, -.05), .7 * smooth(J2, .45, -.05)) * foam
        amp = max(self.sea.gain * np.sqrt((self.sea.a ** 2).sum()), .02)
        hrel = np.clip(.45 + P[:, 2] / (amp * 3.2), 0, 1)
        if boat is not None:
            near = np.hypot(P[:, 0] - boat.loc[0], P[:, 1] - boat.loc[1]) < 7
            q = (P[near] - boat.loc) @ boat.R
            s = np.clip(q[:, 0] / (boatlib.L / 2), -1, 1)
            wide = boatlib.side(q[:, 0], np.clip(q[:, 2], .15, 1.3), -.02)
            d = np.abs(q[:, 1]) - wide
            end = np.abs(q[:, 0]) - boatlib.L / 2
            out = np.maximum(d, end)
            sink = smooth(out, .015, -.05)
            low = P[near]
            low[:, 2] -= sink * 1.6
            P[near] = low
            f[near] = np.maximum(f[near], smooth(out, .34, .0) * (1 - sink) * .62 * min(1, foam + .15))
        me = self.ob.data
        me.vertices.foreach_set('co', P.astype(np.float32).ravel())
        c = np.stack([f, hrel, 0 * f, 0 * f + 1], 1).astype(np.float32)
        self.col.data.foreach_set('color', c.ravel())
        me.update()
        for n in self.mat.node_tree.nodes:
            if n.label == 'tempo':
                n.outputs[0].default_value = t * .55
