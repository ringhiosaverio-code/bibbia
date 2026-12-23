"""Oggetti di scena che si muovono: altre barche, corda in mano, secchio, acqua sul fondo della barca."""
import bpy
import numpy as np

from . import materials as M
from .actor import mesh_object, set_verts
from .boat import FLOOR, WATER, Builder, rope_mat, side, wood
from .human import norm, rot


class Fleet:
    """copie leggere della barca, ognuna col suo dondolio"""

    def __init__(self, st, places):
        self.st, self.places, self.roots = st, places, []
        for k, _ in enumerate(places):
            r = bpy.data.objects.new(f'altra{k}', None)
            r.rotation_mode = 'QUATERNION'
            bpy.context.scene.collection.objects.link(r)
            for o in st.boat.coll.objects:
                if o.type == 'MESH' and o.name not in ('lucerna', 'cuscino', 'rete', 'gancio'):
                    c = o.copy()
                    c.parent = r
                    bpy.context.scene.collection.objects.link(c)
            self.roots.append(r)

    def __call__(self, t, T):
        import mathutils
        s = self.st
        o = s.boat.loc
        for r, (x, y, h) in zip(self.roots, self.places):
            yaw = np.radians(s.shot.heading + h)
            loc, R = s.sea.ride((o[0] + x, o[1] + y), yaw, T, s.m['damp'])
            r.location = loc + R @ np.array([0, 0, -WATER])
            r.rotation_quaternion = mathutils.Matrix(R.tolist()).to_quaternion()


class HandRope:
    """corda raccolta in spire fra le mani di un attore"""

    def __init__(self, st, who):
        self.st, self.who = st, who
        b = Builder()
        for k in range(5):
            th = np.linspace(0, 2 * np.pi, 30)
            b.pole(np.stack([.012 * k + 0 * th, (.10 + .006 * k) * np.sin(th), -.13 + (.14 + .008 * k) * np.cos(th)], 1), .011, 6)
        b.pole(np.stack([np.linspace(.03, .10, 14), np.linspace(0, .16, 14), np.linspace(0, -.78, 14)], 1), .011, 6)
        self.ob = b.object('cima', rope_mat(), st.boat.coll, st.boat.root)

    def __call__(self, t, T):
        self.ob.location = self.st.now[self.who]['hands']['l']['to'] + np.array([-.03, .03, .02])


class Bailing:
    """secchio di legno in mano e acqua che sciaborda sul fondo"""

    def __init__(self, st, who):
        self.st, self.who = st, who
        b = Builder()
        th = np.linspace(0, 2 * np.pi, 25)
        z = np.array([0, .02, .24])
        r = np.array([.0, .10, .135])
        b.grid(np.stack([np.stack([r_ * np.cos(th), r_ * np.sin(th), np.full(25, z_)], 1) for r_, z_ in zip(r, z)], 1))
        b.grid(np.stack([np.stack([(r_ - .014) * np.cos(th), (r_ - .014) * np.sin(th), np.full(25, z_ + .012)], 1) for r_, z_ in zip(r + [.014, 0, 0], z)], 1), flip=True)
        for zz in (.06, .19):
            b.pole(np.stack([(.112 + .13 * zz) * np.cos(th), (.112 + .13 * zz) * np.sin(th), np.full(25, zz)], 1), .006, 6)
        self.ob = b.object('secchio', wood('legno-secchio', '#4a3320', '#8a6540', .6), st.boat.coll, st.boat.root)
        self.ob.rotation_mode = 'QUATERNION'
        n, m = 60, 16
        self.x = np.linspace(-3.0, 3.0, n)
        self.c = np.linspace(-1, 1, m)
        f = [[i * m + j, (i + 1) * m + j, (i + 1) * m + j + 1, i * m + j + 1] for i in range(n - 1) for j in range(m - 1)]
        mt, nt, bs = M.new('acqua-dentro', Base_Color=(.02, .06, .07, 1), Roughness=.08)
        self.w = mesh_object('acqua-dentro', np.zeros((n * m, 3)), f, mt, coll=st.boat.coll)
        self.w.parent = st.boat.root

    def __call__(self, t, T):
        import mathutils
        p, d = self.st.now[self.who]['bucket']
        z = norm(-np.asarray(d, float))
        x = norm(np.cross([0, 1.0, .2], z))
        R = np.stack([x, np.cross(z, x), z], 1)
        self.ob.location = p - z * .10
        self.ob.rotation_quaternion = mathutils.Matrix(R.tolist()).to_quaternion()
        R = self.st.boat.R
        lv = FLOOR + .10
        X, C = np.meshgrid(self.x, self.c, indexing='ij')
        h = lv + .55 * (-R[2, 0]) * X * .35 + .018 * np.sin(X * 5 - t * 7) + .012 * np.sin(X * 9 + C * 5 + t * 9)
        Y = C * np.maximum(side(X, h, .03), .02) 
        h = h + .5 * (-R[2, 1]) * Y
        set_verts(self.w, np.stack([X, Y, h], -1).reshape(-1, 3))
