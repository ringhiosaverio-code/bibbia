"""
La barca: ispirata alla barca del I secolo ritrovata nel lago di Galilea (circa 8,3 × 2,3 × 1,3 m, assi e ordinate di legno,
albero con vela quadra, quattro remi e un remo-timone). Assi locali: x verso prua, y a sinistra, z in alto; la chiglia è a z = 0.
"""
import bpy
import numpy as np

from . import materials as M
from .actor import mesh_object, set_verts
from .human import norm, rot, smooth

L, B, D = 8.4, 2.35, 1.22          # lunghezza, larghezza, altezza a metà nave
FLOOR, BENCH, STERN = .30, .66, .56  # altezze di pagliolo, banchi e piano di poppa
MAST_X = .55
WATER = .52                          # linea di galleggiamento sopra la chiglia


def beam(s):
    """mezza larghezza al bordo"""
    return B / 2 * np.clip(1 - np.abs(s) ** 2.7, 0, 1) ** .72


def keel(s):
    return .62 * np.abs(s) ** 5


def sheer(s):
    return D + .42 * np.abs(s) ** 2.6 + .10 * np.clip(s, 0, 1) ** 4


def hull(s, u, off=0.0):
    """punto dello scafo: s lungo la nave (-1 poppa, 1 prua), u dal fondo (0) al bordo (1), lato sinistro"""
    s, u = np.broadcast_arrays(np.asarray(s, float), np.asarray(u, float))
    a = u * np.pi / 2
    y = beam(s) * np.sin(a) ** .72
    z = keel(s) + (sheer(s) - keel(s)) * (1 - np.cos(a) ** .95) ** 1.0
    p = np.stack([s * L / 2, y, z], -1)
    if np.any(off):
        e = 1e-3
        ds = hull(np.clip(s + e, -1, 1), u) - hull(np.clip(s - e, -1, 1), u)
        du = hull(s, np.clip(u + e, 0, 1)) - hull(s, np.clip(u - e, 0, 1))
        n = np.cross(ds, du)
        n = n / np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-9)
        n = np.where(n[..., 1:2] < 0, -n, n)
        p = p + n * (np.asarray(off)[..., None] if np.ndim(off) else off)
    return p


def inside(x, y, z):
    """vero dove il punto (in assi della barca) è dentro lo scafo all'altezza z"""
    s = x / (L / 2)
    ok = np.abs(s) < .985
    s = np.clip(s, -.985, .985)
    k = np.clip((z - keel(s)) / (sheer(s) - keel(s)), 0, 1)
    a = np.arccos(np.clip((1 - k) ** (1 / .95), 0, 1))
    return ok & (np.abs(y) < beam(s) * np.sin(a) ** .72)


def side(x, z, inner=.05):
    """distanza dalla mezzeria della parete interna in x all'altezza z"""
    s = np.clip(x / (L / 2), -.98, .98)
    k = np.clip((z - keel(s)) / (sheer(s) - keel(s)), 0, 1)
    a = np.arccos(np.clip((1 - k) ** (1 / .95), 0, 1))
    return beam(s) * np.sin(a) ** .72 - inner


# timone: asta fissata a destra della poppa e barra che arriva alle mani del timoniere
SHAFT = np.array([-3.60, -.80, 1.84]), np.array([-4.66, -1.00, -.55])
BAR = np.array([-3.706, -.82, 1.60]), np.array([-2.92, -.47, 1.55])


def tiller(u, a=0.0):
    """punto sulla barra (0 = impugnatura, 1 = asta) quando la barra è girata di a gradi"""
    return BAR[0] + rot(tuple(norm(SHAFT[0] - SHAFT[1])), a) @ ((BAR[1] - BAR[0]) * (1 - u))


class Builder:
    def __init__(self):
        self.v, self.f, self.uv = [], [], []
        self.n = 0
        self.rng = np.random.default_rng(4)

    def add(self, v, f, uv):
        self.v.append(v)
        self.f += [[i + self.n for i in q] for q in f]
        self.uv.append(uv)
        self.n += len(v)

    def grid(self, P, flip=False):
        """P (n, m, 3): superficie; venatura lungo n"""
        n, m = P.shape[:2]
        f = [[i * m + j, i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j] for i in range(n - 1) for j in range(m - 1)]
        if flip:
            f = [q[::-1] for q in f]
        ln = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P[:, m // 2], axis=0), axis=1))])
        wd = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P[n // 2], axis=0), axis=1))])
        o = self.rng.random(2) * 40
        uv = np.stack(np.broadcast_arrays(ln[:, None] + o[0], wd[None] + o[1]), -1).reshape(-1, 2)
        self.add(P.reshape(-1, 3), f, uv)

    def beam(self, path, w, h, up=(0, 0, 1), taper=None, bevel=.18):
        """trave a sezione rettangolare smussata lungo un percorso"""
        path = np.asarray(path, float)
        t = norm(np.gradient(path, axis=0))
        up = np.broadcast_to(np.asarray(up, float), path.shape)
        s = norm(np.cross(t, up))
        q = norm(np.cross(s, t))
        k = np.ones(len(path)) if taper is None else np.asarray(taper)
        b = bevel * min(w, h)
        c = np.array([[-w / 2 + b, -h / 2], [w / 2 - b, -h / 2], [w / 2, -h / 2 + b], [w / 2, h / 2 - b], [w / 2 - b, h / 2], [-w / 2 + b, h / 2], [-w / 2, h / 2 - b], [-w / 2, -h / 2 + b]])
        P = path[:, None] + (s[:, None] * c[None, :, 0:1] + q[:, None] * c[None, :, 1:2]) * k[:, None, None]
        self._tube(P)

    def pole(self, path, r, k=10):
        path = np.asarray(path, float)
        r = np.broadcast_to(np.asarray(r, float), len(path))
        t = norm(np.gradient(path, axis=0))
        a = np.array([0, 0, 1.0]) if abs(t[0][2]) < .9 else np.array([1.0, 0, 0])
        s = norm(np.cross(t, a))
        q = np.cross(s, t)
        th = np.linspace(0, 2 * np.pi, k, endpoint=False)
        P = path[:, None] + (s[:, None] * np.cos(th)[None, :, None] + q[:, None] * np.sin(th)[None, :, None]) * r[:, None, None]
        self._tube(P)

    def _tube(self, P):
        n, m = P.shape[:2]
        f = [[i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j] for i in range(n - 1) for j in range(m)]
        f += [list(range(m))[::-1], [(n - 1) * m + j for j in range(m)]]
        ln = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P[:, 0], axis=0), axis=1))])
        o = self.rng.random(2) * 40
        wd = np.linspace(0, .5, m)
        uv = np.stack(np.broadcast_arrays(ln[:, None] + o[0], wd[None] + o[1]), -1).reshape(-1, 2)
        self.add(P.reshape(-1, 3), f, uv)

    def object(self, name, mat, coll, parent, smooth_=True, bevel=0):
        me = bpy.data.meshes.new(name)
        v = np.concatenate(self.v)
        me.from_pydata(v.tolist(), [], self.f)
        uv = np.concatenate(self.uv)
        l = me.uv_layers.new(name='UVMap')
        vi = np.zeros(len(me.loops), int)
        me.loops.foreach_get('vertex_index', vi)
        l.data.foreach_set('uv', uv[vi].astype(np.float32).ravel())
        if smooth_:
            me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
            me.set_sharp_from_angle(angle=.7)
        me.materials.append(mat)
        o = bpy.data.objects.new(name, me)
        coll.objects.link(o)
        o.parent = parent
        return o


def wood(name, dark, light, wet=0.0, rough=.62, scale=1.0):
    """legno con venature lungo l'asse (coordinata u), nodi e segni d'uso"""
    m, nt, b = M.new(name)
    uv = nt.nodes.new('ShaderNodeUVMap')
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (1.1 * scale, 15 * scale, 1)
    nt.links.new(uv.outputs[0], mp.inputs[0])
    n = nt.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value = 2.4
    n.inputs['Detail'].default_value = 8
    n.inputs['Roughness'].default_value = .62
    n.inputs['Distortion'].default_value = .7
    nt.links.new(mp.outputs[0], n.inputs[0])
    big = nt.nodes.new('ShaderNodeTexNoise')
    big.inputs['Scale'].default_value = .9
    big.inputs['Detail'].default_value = 3
    nt.links.new(uv.outputs[0], big.inputs[0])
    col = M.ramp(nt, [(.28, dark), (.50, light), (.74, dark)], n.outputs[0])
    tone = M.ramp(nt, [(.30, '#6f6a62'), (.70, '#ffffff')], big.outputs[0])
    mix = nt.nodes.new('ShaderNodeMix')
    mix.data_type, mix.blend_type = 'RGBA', 'MULTIPLY'
    mix.inputs[0].default_value = .8
    nt.links.new(col, mix.inputs[6])
    nt.links.new(tone, mix.inputs[7])
    nt.links.new(mix.outputs[2], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rough * (1 - .55 * wet)
    b.inputs['Coat Weight'].default_value = .8 * wet
    b.inputs['Coat Roughness'].default_value = .16
    bump = nt.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = .35
    bump.inputs['Distance'].default_value = .006
    nt.links.new(n.outputs[0], bump.inputs['Height'])
    nt.links.new(bump.outputs[0], b.inputs['Normal'])
    return m


def rope_mat():
    m, nt, b = M.new('corda', Roughness=.95)
    uv = nt.nodes.new('ShaderNodeUVMap')
    w = nt.nodes.new('ShaderNodeTexWave')
    w.bands_direction = 'DIAGONAL'
    w.inputs['Scale'].default_value = 26
    nt.links.new(uv.outputs[0], w.inputs[0])
    nt.links.new(M.ramp(nt, [(.1, '#5e4a30'), (.8, '#a88c5e')], w.outputs[0]), b.inputs['Base Color'])
    return m


class Boat:
    def __init__(self, wet=0.0, sail='su', lamp=0.0):
        self.coll = bpy.data.collections.new('barca')
        bpy.context.scene.collection.children.link(self.coll)
        self.root = bpy.data.objects.new('barca', None)
        self.root.rotation_mode = 'QUATERNION'
        self.coll.objects.link(self.root)
        self.m_out = wood('legno-scafo', '#38261a', '#6e4c31', wet)
        self.m_in = wood('legno-interno', '#4a3321', '#87613f', wet)
        self.m_spar = wood('legno-albero', '#4f3a26', '#8d6b46', wet, scale=.8)
        self._hull()
        self._inside()
        self._mast(sail)
        self._gear(lamp)

    # --- scafo: assi (corsi) separate, dentro e fuori ---
    def _hull(self):
        o, n = Builder(), Builder()
        u = np.array([.0, .13, .27, .40, .52, .63, .735, .83, .92, 1.0])
        S = np.sin(np.linspace(-1, 1, 61) * np.pi / 2) * .5 + np.linspace(-1, 1, 61) * .5
        S = np.clip(S, -.9995, .9995)
        for sg in (1, -1):
            for a, b in zip(u[:-1], u[1:]):
                t = np.linspace(0, 1, 6)
                uu = np.clip(a + (b - a) * (-.05 + 1.09 * t), 0, 1)
                bulge = .030 + .012 * np.sin(np.pi * np.clip(t, .02, .98)) ** .6 + .004 * t
                P = hull(S[:, None], uu[None], np.broadcast_to(bulge, (61, 6)))
                Q = hull(S[:, None], uu[None], np.broadcast_to(-.004 - .006 * np.sin(np.pi * np.clip(t, .02, .98)) ** .6 - .003 * t, (61, 6)))
                m = np.array([1, sg, 1])
                o.grid(P * m, flip=sg > 0)
                n.grid(Q * m, flip=sg < 0)
            # bordo superiore
            s = np.linspace(-.985, .985, 70)
            top = hull(s, np.ones(70)) + [0, 0, .012]
            o.beam(top * [1, sg, 1], .095, .055)
            o.beam((hull(s, np.full(70, .90), .050)) * [1, sg, 1], .040, .070)
        # dritti di prua e di poppa, chiglia
        for e in (1, -1):
            z = np.linspace(.25, sheer(1.0) + (.42 if e > 0 else .30), 14)
            x = e * (L / 2 + .02 + .16 * np.clip((z - .5) / 1.2, 0, 2) ** 1.6 * (1 if e > 0 else .7))
            o.beam(np.stack([x, 0 * z, z], 1), .10, .15, up=(e, 0, 0), taper=np.linspace(1, .8, 14))
        x = np.linspace(-L / 2 * .97, L / 2 * .97, 40)
        o.beam(np.stack([x, 0 * x, keel(x / (L / 2)) - .045], 1), .11, .12)
        self.outer = o.object('scafo', self.m_out, self.coll, self.root)
        self.inner = n.object('scafo-interno', self.m_in, self.coll, self.root)

    def _inside(self):
        b = Builder()
        # ordinate
        for x in np.arange(-3.45, 3.6, .46):
            s = x / (L / 2)
            uu = np.linspace(0, .97, 16)
            p = hull(np.full(16, s), uu, -.035)
            q = np.concatenate([(p * [1, -1, 1])[::-1], p[1:]])
            b.beam(q, .065, .06, up=(1, 0, 0))
        # pagliolo
        for y in np.arange(-.62, .63, .155):
            half = [k for k in np.linspace(-3.1, 3.1, 50) if side(k, FLOOR, .04) > abs(y) + .07]
            if len(half) > 3:
                xs = np.linspace(half[0], half[-1], 24)
                b.beam(np.stack([xs, np.full(24, y), np.full(24, FLOOR - .02)], 1), .145, .035)
        # banchi
        self.benches = [-1.35, 1.55, 2.55]
        for x in self.benches:
            w = side(x, BENCH, .02)
            b.beam(np.stack([np.full(12, x), np.linspace(-w, w, 12), np.full(12, BENCH - .025)], 1), .24, .05)
        # trave dell'albero
        w = side(MAST_X, .80, .02)
        b.beam(np.stack([np.full(12, MAST_X), np.linspace(-w, w, 12), np.full(12, .82)], 1), .20, .09)
        # piano di poppa
        for k, y in enumerate(np.arange(-.93, .94, .155)):
            half = [k_ for k_ in np.linspace(-3.75, -1.95, 40) if side(k_, STERN, .02) > abs(y) + .07]
            if len(half) > 2:
                xs = np.linspace(half[0], -1.98, 16)
                b.beam(np.stack([xs, np.full(16, y), np.full(16, STERN - .02)], 1), .148, .04)
        w = side(-1.96, STERN - .06, .03)
        b.beam(np.stack([np.full(10, -1.96), np.linspace(-w, w, 10), np.full(10, STERN - .075)], 1), .09, .10)
        # piccolo ponte di prua
        for y in np.arange(-.62, .63, .155):
            half = [k for k in np.linspace(3.0, 3.95, 30) if side(k, .98, .0) > abs(y) + .06]
            if len(half) > 2:
                xs = np.linspace(3.0, half[-1], 8)
                b.beam(np.stack([xs, np.full(8, y), np.full(8, .98)], 1), .148, .035)
        # scalmi
        for x in (-.95, 1.95):
            for sg in (1, -1):
                y = beam(x / (L / 2)) * sg
                z = sheer(x / (L / 2))
                for d in (-.06, .06):
                    b.pole([[x + d, y, z], [x + d, y, z + .17]], .016, 8)
        self.inside_ob = b.object('interni', self.m_in, self.coll, self.root)

    def _mast(self, sail):
        b = Builder()
        zt = 5.6
        z = np.linspace(.18, zt, 16)
        b.pole(np.stack([np.full(16, MAST_X), 0 * z, z], 1), np.linspace(.075, .048, 16), 14)
        self.mast = b.object('albero', self.m_spar, self.coll, self.root)
        self.yard_len, self.yard_z = 4.3, 5.05
        b = Builder()
        y = np.linspace(-self.yard_len / 2, self.yard_len / 2, 14)
        b.pole(np.stack([np.full(14, .13), y, .05 * np.cos(y)], 1), .034 + .012 * np.cos(y / self.yard_len * np.pi), 10)
        self.yard = b.object('pennone', self.m_spar, self.coll, self.root)
        self.yard.location = (MAST_X, 0, self.yard_z)
        # vela: griglia deformata a ogni fotogramma da sail()
        self.sn = (40, 34)
        n, m = self.sn
        v = np.zeros((n * m, 3))
        f = [[i * m + j, i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j] for i in range(n - 1) for j in range(m - 1)]
        me = bpy.data.meshes.new('vela')
        me.from_pydata(v.tolist(), [], f)
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
        uvl = me.uv_layers.new(name='UVMap')
        g = np.stack(np.meshgrid(np.linspace(0, 1, n), np.linspace(0, 1, m), indexing='ij'), -1).reshape(-1, 2)
        vi = np.zeros(len(me.loops), int)
        me.loops.foreach_get('vertex_index', vi)
        uvl.data.foreach_set('uv', g[vi].astype(np.float32).ravel())
        self.m_sail = self._sail_mat()
        me.materials.append(self.m_sail)
        self.sail_ob = bpy.data.objects.new('vela', me)
        self.coll.objects.link(self.sail_ob)
        self.sail_ob.parent = self.root
        self.ropes = None
        self.sail_state(1.0 if sail == 'su' else 0.0, 0, .5)

    def _sail_mat(self):
        m, nt, b = M.new('vela', Roughness=.95)
        uv = nt.nodes.new('ShaderNodeUVMap')
        s = nt.nodes.new('ShaderNodeSeparateXYZ')
        nt.links.new(uv.outputs[0], s.inputs[0])
        # teli cuciti in verticale
        mt = nt.nodes.new('ShaderNodeMath')
        mt.operation = 'MULTIPLY'
        mt.inputs[1].default_value = 7
        nt.links.new(s.outputs[1], mt.inputs[0])
        fr = nt.nodes.new('ShaderNodeMath')
        fr.operation = 'FRACT'
        nt.links.new(mt.outputs[0], fr.inputs[0])
        seam = M.ramp(nt, [(0, '#8c7a5c'), (.035, '#d8c8a4'), (.96, '#d8c8a4'), (1, '#8c7a5c')], fr.outputs[0])
        n = nt.nodes.new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value = 5
        n.inputs['Detail'].default_value = 6
        nt.links.new(uv.outputs[0], n.inputs[0])
        tone = M.ramp(nt, [(.32, '#a8987c'), (.62, '#ffffff')], n.outputs[0])
        mix = nt.nodes.new('ShaderNodeMix')
        mix.data_type, mix.blend_type = 'RGBA', 'MULTIPLY'
        mix.inputs[0].default_value = .75
        nt.links.new(seam, mix.inputs[6])
        nt.links.new(tone, mix.inputs[7])
        nt.links.new(mix.outputs[2], b.inputs['Base Color'])
        # la luce passa attraverso la tela
        tr = nt.nodes.new('ShaderNodeBsdfTranslucent')
        nt.links.new(mix.outputs[2], tr.inputs[0])
        ms = nt.nodes.new('ShaderNodeMixShader')
        ms.inputs[0].default_value = .42
        out = nt.nodes['Material Output']
        nt.links.new(b.outputs[0], ms.inputs[1])
        nt.links.new(tr.outputs[0], ms.inputs[2])
        nt.links.new(ms.outputs[0], out.inputs[0])
        return m

    def sail_state(self, up, t, wind, angle=0.0, flap=0.0):
        """up: 1 vela spiegata, 0 raccolta sul pennone abbassato; wind: gonfiore; flap: sbattere"""
        n, m = self.sn
        a = np.linspace(0, 1, n)[:, None]     # dall'alto in basso
        c = np.linspace(-1, 1, m)[None]
        H = 3.35 * (.10 + .90 * up)
        W = self.yard_len * .47
        z = -a * H + .02
        edge = 1 - c ** 2
        belly = wind * .95 * np.sin(np.pi * (a * .86 + .08)) ** .8 * (.35 + .65 * edge)
        ph = 9 * a - 6.5 * t + 2.2 * c
        fl = flap * (.10 * np.sin(ph) + .06 * np.sin(1.9 * ph + 3 * c + 1) + .03 * np.sin(3.7 * ph - 5 * c)) * a ** .7
        soft = .018 * np.sin(c * 21 + 1.5 * np.sin(5 * a)) * (1 - a * .5) * (1 - .6 * wind)
        x = .17 + belly + fl + soft + .015 * np.sin(2.1 * t + 3 * c)
        w = W * (1 - .05 * a * wind - .05 * np.abs(fl))
        if up < 1:                             # la tela raccolta fa pieghe spesse
            k = (1 - up)
            x = x * (1 - k) + k * (.10 + .13 * np.sin(a * 34 + 2 * c) + .03 * np.sin(c * 17))
            z = z * (1 - .0 * k) + k * (.05 * np.sin(c * 9 + a * 7) - .10 * edge * a)
        P = np.stack(np.broadcast_arrays(x, c * w, z), -1).reshape(-1, 3)
        ca, sa = np.cos(angle), np.sin(angle)
        R = np.array([[ca, -sa, 0], [sa, ca, 0], [0, 0, 1]])
        yz = 1.75 + (self.yard_z - 1.75) * min(1, up * 1.15)
        self.yard.location = (MAST_X, 0, yz)
        self.yard.rotation_euler = (0, 0, angle)
        P = P @ R.T + [MAST_X, 0, yz]
        self.sail_ob.data.vertices.foreach_set('co', P.astype(np.float32).ravel())
        self.sail_ob.data.update()
        self._ropes(P.reshape(n, m, 3), yz, R)

    def _ropes(self, P, yz, R):
        lines = []
        top = np.array([MAST_X, 0, 5.52])

        def sag(a, b, d, k=14):
            t = np.linspace(0, 1, k)[:, None]
            q = np.asarray(a) * (1 - t) + np.asarray(b) * t
            q[:, 2] -= d * 4 * (t * (1 - t))[:, 0]
            return q
        for sg in (1, -1):
            lines.append(sag(top, [-.55, beam(-.13) * sg, sheer(-.13)], .02))
            end = np.array([.0, sg * self.yard_len / 2 * .96, .0]) @ R.T + [MAST_X, 0, yz]
            lines.append(sag(top, end, .03))
            j = -1 if sg > 0 else 0
            lines.append(sag(P[-1, j], [-1.75, sg * beam(-.42) * .98, sheer(-.42) + .02], .10))
            lines.append(sag(end, [-2.3, sg * beam(-.55) * .97, sheer(-.55) + .03], .16))
        lines.append(sag(top, [L / 2 - .05, 0, sheer(1.0) + .20], .05))
        lines.append(sag(top, [-L / 2 + .05, 0, sheer(1.0) + .10], .05))
        lines.append(sag(top + [-.06, 0, 0], [MAST_X - .30, .05, .86], .0))
        b = Builder()
        b.rng = np.random.default_rng(1)
        for q in lines:
            b.pole(q, .011, 6)
        if self.ropes is None:
            self.ropes = b.object('sartie', rope_mat(), self.coll, self.root)
        else:
            self.ropes.data.vertices.foreach_set('co', np.concatenate(b.v).astype(np.float32).ravel())
            self.ropes.data.update()

    def _gear(self, lamp):
        rng = np.random.default_rng(8)
        # cuscino di poppa
        n, m = 30, 24
        u, v = np.meshgrid(np.linspace(0, 2 * np.pi, n, endpoint=False), np.linspace(-np.pi / 2, np.pi / 2, m), indexing='ij')
        sp = lambda c, p: np.sign(c) * np.abs(c) ** p
        x = .20 * sp(np.cos(v), .45) * sp(np.cos(u), .42)
        y = .31 * sp(np.cos(v), .45) * sp(np.sin(u), .42)
        z = .085 * sp(np.sin(v), .8) * (1 + .10 * np.cos(x * 9) * np.cos(y * 7))
        z = np.where(z > 0, z * (1 - .30 * np.exp(-((x / .11) ** 2 + (y / .13) ** 2))), z * .7)
        P = np.stack([x, y, z], -1).reshape(-1, 3)
        f = [[i * m + j, ((i + 1) % n) * m + j, ((i + 1) % n) * m + j + 1, i * m + j + 1] for i in range(n) for j in range(m - 1)]
        self.cushion = mesh_object('cuscino', P, f, M.cloth('#7c5a3a', 'cuscino', rough=.8, sheen=.1), coll=self.coll)
        self.cushion.parent = self.root
        self.cushion.location = (-3.02, 0, STERN + .058)
        # rete da pesca ammucchiata a prua, corde arrotolate, ceste, anfora
        b = Builder()
        for k in range(26):
            r = .32 * np.sqrt(rng.random())
            a = rng.random() * 7
            c = np.array([2.05 + r * np.cos(a), .0 + 1.5 * r * np.sin(a), FLOOR + .05 + .20 * (1 - r / .34) * rng.random()])
            t = np.linspace(0, 1, 40)
            rad = .10 + .16 * rng.random()
            q = c + np.stack([rad * np.cos(9 * t + a), rad * 1.5 * np.sin(11 * t + a), .06 * np.sin(17 * t + k)], 1)
            q[:, 2] = np.maximum(q[:, 2], FLOOR + .015)
            b.pole(q, .007, 5)
        for c, r0, turns in (((-.55, .42, FLOOR + .02), .16, 4), ((3.35, .18, 1.01), .13, 3)):
            t = np.linspace(0, turns * 2 * np.pi, turns * 26)
            q = np.stack([c[0] + (r0 - .006 * t) * np.cos(t), c[1] + (r0 - .006 * t) * np.sin(t), c[2] + .012 + .004 * t / 6.28 * 4], 1)
            b.pole(q, .013, 6)
        self.net = b.object('rete', rope_mat(), self.coll, self.root)
        # remi
        self.oars = []
        for k in range(5):
            b = Builder()
            t = np.linspace(0, 1, 18)
            ln = 3.5 if k < 4 else 3.1
            q = np.stack([0 * t, 0 * t, -ln * t], 1)
            b.pole(q[:14], .024, 10)
            bl = np.linspace(-ln * .70, -ln, 14)
            w = .025 + .085 * np.sin(np.clip((np.linspace(0, 1, 14)) * 1.25, 0, 1) * np.pi / 2) ** 1.3
            b.grid(np.stack([np.stack([w * c, np.full(14, .012 * d), bl], 1) for c, d in ((-1, 0), (-.5, 1), (0, 1.4), (.5, 1), (1, 0))], 1))
            b.grid(np.stack([np.stack([w * c, np.full(14, -.012 * d), bl], 1) for c, d in ((-1, 0), (-.5, 1), (0, 1.4), (.5, 1), (1, 0))], 1), flip=True)
            o = b.object(f'remo{k}', self.m_spar, self.coll, self.root)
            o.rotation_mode = 'QUATERNION'
            self.oars.append(o)
        # barra del timone e traversa che regge l'asta
        b = Builder()
        t = np.linspace(0, 1, 14)[:, None]
        q = (BAR[1] - BAR[0]) * t
        rad = np.interp(t[:, 0], [0, .1, .6, .93, .97, 1], [.030, .028, .021, .023, .026, .016])
        b.pole(np.concatenate([-(BAR[1] - BAR[0]) * .06 + 0 * q[:1], q]), np.concatenate([[.026], rad]), 10)
        self.bar = b.object('barra', self.m_spar, self.coll, self.root)
        self.bar.location = BAR[0]
        self.bar.rotation_mode = 'QUATERNION'
        b = Builder()
        for dz in (0.0, .12):
            q = SHAFT[0] + (SHAFT[1] - SHAFT[0]) * ((SHAFT[0][2] - 1.36 + dz) / (SHAFT[0][2] - SHAFT[1][2]))
            b.beam(np.linspace([q[0] + .06, -.30, 1.40 - dz], [q[0] + .06, q[1] - .12, 1.40 - dz], 6), .07, .055)
        self.brace = b.object('traversa', self.m_spar, self.coll, self.root)
        self.rest_oars()
        self.steer(0)
        # lucerna appesa a poppa
        z = np.linspace(0, 1, 9)
        r = np.array([.02, .055, .070, .072, .066, .058, .064, .040, .012])
        th = np.linspace(0, 2 * np.pi, 16, endpoint=False)
        P = np.stack([r[:, None] * np.cos(th), r[:, None] * np.sin(th), np.broadcast_to(z[:, None] * .19 - .19, (9, 16))], -1).reshape(-1, 3)
        f = [[i * 16 + j, i * 16 + (j + 1) % 16, (i + 1) * 16 + (j + 1) % 16, (i + 1) * 16 + j] for i in range(8) for j in range(16)]
        m, nt, bs = M.new('lucerna', Base_Color=(.30, .11, .04, 1), Roughness=.7)
        self.lamp_mat = bs
        self.lamp = mesh_object('lucerna', P, f, m, coll=self.coll)
        self.lamp.parent = self.root
        self.lamp.location = self.lamp_at = np.array([-3.66, .36, 1.98])
        b = Builder()
        t = np.linspace(0, 1, 10)[:, None]
        b.pole(np.array([-3.96, .06, 1.45]) * (1 - t) + np.array([-3.66, .36, 2.30]) * t + np.array([-.13, .02, .08]) * (np.sin(np.pi * t)), .017, 8)
        for a in (0, 2.1, 4.2):                 # tre cordicelle che reggono la lucerna
            b.pole(np.linspace([-3.66, .36, 2.27], [-3.66 + .064 * np.cos(a), .36 + .064 * np.sin(a), 1.925], 5), .0035, 5)
        self.hook = b.object('gancio', self.m_spar, self.coll, self.root)
        # fiammella: goccia luminosa sul beccuccio, si piega e trema
        th = np.linspace(0, 2 * np.pi, 13)
        zz = np.linspace(0, 1, 9)
        rr = .021 * np.sin(np.pi * np.clip(zz, 0, 1) ** .62) ** .9 + .0008
        self.fl0 = np.stack([np.stack([rr_ * np.cos(th), rr_ * np.sin(th), np.full(13, z_ * .085)], 1) for z_, rr_ in zip(zz, rr)]).reshape(-1, 3)
        f = [[i * 13 + j, i * 13 + j + 1, (i + 1) * 13 + j + 1, (i + 1) * 13 + j] for i in range(8) for j in range(12)]
        m, nt, self.flame_mat = M.new('fuoco', Base_Color=(0, 0, 0, 1))
        self.flame_mat.inputs['Emission Color'].default_value = (1, .50, .14, 1)
        self.tongue = mesh_object('fiammella', self.fl0, f, m, coll=self.coll)
        self.tongue.parent = self.root
        self.tongue.location = self.lamp_at + [0, 0, -.004]
        self.tongue.visible_shadow = False
        l = bpy.data.lights.new('fiamma', 'POINT')
        l.color, l.shadow_soft_size, l.energy = (1, .55, .22), .05, 0
        self.flame = bpy.data.objects.new('fiamma', l)
        self.coll.objects.link(self.flame)
        self.flame.parent = self.root
        self.flame.location = self.lamp_at + [.0, 0, .05]
        self.lamp_power(lamp)

    def lamp_power(self, w, t=0.0):
        k = 1 + .10 * np.sin(11 * t) + .07 * np.sin(23.7 * t + 1) + .05 * np.sin(41 * t)
        self.flame.data.energy = w * k
        self.lamp_mat.inputs['Emission Color'].default_value = (1, .42, .12, 1)
        self.lamp_mat.inputs['Emission Strength'].default_value = min(.30, w * .02) * k
        self.flame_mat.inputs['Emission Strength'].default_value = 7.0 * k if w > 0 else 0.0
        v = self.fl0.copy() * [1, 1, (1 + .22 * np.sin(9 * t) + .12 * np.sin(21 * t)) if w > 0 else 0.0]
        u = np.clip(v[:, 2:3] / .085, 0, 1.4)
        v[:, :2] += u ** 1.6 * .022 * np.array([np.sin(6.1 * t) + .5 * np.sin(15 * t), np.sin(7.7 * t + 1)])
        set_verts(self.tongue, v)

    def rest_oars(self):
        for k, o in enumerate(self.oars[:4]):
            sg = 1 if k % 2 else -1
            x0 = -1.7 + .35 * (k // 2)
            self.set_oar(k, (x0, sg * (.72 - .10 * (k // 2)), .82), (x0 + 3.4, sg * (.62 - .12 * (k // 2)), .80))

    def steer(self, a):
        import mathutils
        self.set_oar(4, *SHAFT, roll=a)
        self.bar.rotation_quaternion = mathutils.Matrix(rot(tuple(norm(SHAFT[0] - SHAFT[1])), a).tolist()).to_quaternion()

    def set_oar(self, k, handle, blade, roll=0.0):
        """remo k: dall'impugnatura verso la pala (assi della barca)"""
        import mathutils
        a, b = np.asarray(handle, float), np.asarray(blade, float)
        d = norm(b - a)
        z = -d
        x = np.cross([1.0, 0, 0] if abs(d[0]) < .8 else [0, 1.0, 0], z)
        x = norm(x)
        y = np.cross(z, x)
        R = np.stack([x, y, z], 1) @ rot((0, 0, 1), roll)
        o = self.oars[k]
        o.location = a
        o.rotation_quaternion = mathutils.Matrix(R.tolist()).to_quaternion()

    def place(self, loc, R):
        import mathutils
        self.root.location = loc
        self.root.rotation_quaternion = mathutils.Matrix(np.asarray(R).tolist()).to_quaternion()
        self.loc, self.R = np.asarray(loc, float), np.asarray(R, float)

    def world(self, p):
        return self.loc + np.asarray(p, float) @ self.R.T
