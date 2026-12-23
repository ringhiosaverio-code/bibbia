"""Un personaggio pronto per la scena: corpo, occhi, capelli, abiti come oggetti di Blender, e come aggiornarli a ogni fotogramma."""
import bpy
import numpy as np

from . import hair as hairlib
from . import materials as M
from .human import FACE_UNITS, Human, Pose, base, norm, region, rot, skin, smooth


def mesh_object(name, v, faces, mat=None, smooth_=True, sub=0, coll=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata(np.asarray(v).tolist(), [], [list(map(int, f)) for f in faces])
    me.update()
    if smooth_:
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    ob = bpy.data.objects.new(name, me)
    (coll or bpy.context.scene.collection).objects.link(ob)
    if mat:
        me.materials.append(mat)
    if sub:
        s = ob.modifiers.new('sub', 'SUBSURF')
        s.levels, s.render_levels = 0, sub
    return ob


def point_attr(ob, name, x):
    """dato fisso per vertice (posizione a riposo, distanza dall'orlo…) da usare nei materiali"""
    x = np.asarray(x, np.float32)
    a = ob.data.attributes.new(name, 'FLOAT_VECTOR' if x.ndim == 2 else 'FLOAT', 'POINT')
    a.data.foreach_set('vector' if x.ndim == 2 else 'value', x.ravel())


def set_verts(ob, v):
    ob.data.vertices.foreach_set('co', np.asarray(v, np.float32).ravel())
    ob.data.update()


def curves_object(name, pts, radius, mat, coll=None):
    n, k = pts.shape[:2]
    cu = bpy.data.hair_curves.new(name)
    cu.add_curves([k] * n)
    ob = bpy.data.objects.new(name, cu)
    (coll or bpy.context.scene.collection).objects.link(ob)
    cu.materials.append(mat)
    t = np.linspace(0, 1, k)
    r = cu.attributes.get('radius') or cu.attributes.new('radius', 'FLOAT', 'POINT')
    r.data.foreach_set('value', np.tile(radius * (1 - .7 * t ** 2.2), n).astype(np.float32))
    set_curves(ob, pts)
    return ob


def set_curves(ob, pts):
    ob.data.attributes['position'].data.foreach_set('vector', np.asarray(pts, np.float32).ravel())
    ob.data.update_tag()


def pick(faces, keep):
    """facce i cui vertici sono tutti in keep, rinumerate"""
    fs = [f for f in faces if all(keep[i] for i in f)]
    used = np.unique(np.concatenate([np.array(f) for f in fs]))
    inv = -np.ones(len(keep), int)
    inv[used] = np.arange(len(used))
    return used, [[int(inv[i]) for i in f] for f in fs]


class Actor:
    def __init__(self, name, spec, clothes=True, detail=1.0):
        self.name, self.spec = name, spec
        self.h = h = Human(spec['shape'], **spec.get('style', {}))
        self.H = H = hairlib.Head(h)
        self.coll = bpy.data.collections.new(name)
        bpy.context.scene.collection.children.link(self.coll)
        B = base()
        rng = np.random.default_rng(spec.get('seed', 1))
        v = h.v

        # --- pelle ---
        cols = spec['colors']
        col = np.tile(M.lin(cols['skin']), (len(v), 1))
        mix = lambda c, w: col * (1 - np.clip(w, 0, 1)[:, None]) + M.lin(c) * np.clip(w, 0, 1)[:, None]
        nose, cheek = region('nose/nose-volume-incr'), region('cheek/l-cheek-volume-incr', 'cheek/r-cheek-volume-incr')
        col = mix(cols.get('blush', '#b1654b'), cheek * .34 + nose * .26 + H.ears * .38)
        eye_d = np.minimum(np.linalg.norm(v - H.eyeL, axis=1), np.linalg.norm(v - H.eyeR, axis=1))
        col = mix(cols.get('shade', '#8f5a41'), (1 - smooth(eye_d, H.re * 1.15, H.re * 2.1)) * .30)
        col = mix(cols.get('lips', '#a0574a'), smooth(H.lips, .05, .55) * .85)
        if spec.get('hair'):
            col = mix(cols['hair'][0], H.scalp(front=spec['hair'].get('front', .068), recede=spec['hair'].get('recede', 0)) * (.8 if not spec['hair'].get('bald') else .25))
        if spec.get('beard'):
            b = spec['beard']
            col = mix(cols['hair'][0], H.beard(high=b.get('high', 0), mustache=b.get('mustache', 1), neck=b.get('neck', .03)) * b.get('under', .55))
        self.skin_col = col
        self.m_skin = M.skin(f'pelle-{name}', sss=spec.get('sss', .14))

        # parti visibili del corpo: il resto è coperto dagli abiti
        keep = np.zeros(len(v), bool)
        keep[h.G['body']] = True
        if clothes:
            W = h.W
            arm = np.zeros(len(v))
            for s in 'lr':
                e, w_ = h.head_[f'lowerarm_{s}'], h.head_[f'hand_{s}']
                ax = norm(w_ - e)
                f = ((v - e) @ ax) / np.linalg.norm(w_ - e)
                hand = sum(W[:, h.bi[b]] for b in h.bones if b.endswith(f'_{s}') and b.split('_')[0] in ('hand', 'index', 'middle', 'ring', 'pinky', 'thumb'))
                arm = np.maximum(arm, np.maximum(hand > .02, (W[:, h.bi[f'lowerarm_{s}']] > .3) & (f > spec.get('sleeve', .5) - .2)))
            legs = v[:, 2] < .42
            neck = v[:, 2] > h.head_['neck_01'][2] - .19
            torso = np.abs(v[:, 0]) < .21
            keep &= (neck & torso) | (arm > 0) | legs
        self.keep = keep
        fb = [f for f, g in zip(B['faces'], B['group']) if g == 'body']
        self.body_i, fs = pick(fb, keep)
        self.body = mesh_object(f'{name}-corpo', v[self.body_i], fs, self.m_skin, sub=1, coll=self.coll)
        a = self.body.data.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
        a.data.foreach_set('color', np.concatenate([col[self.body_i], np.ones((len(self.body_i), 1))], 1).ravel())
        point_attr(self.body, 'riposo', v[self.body_i])

        # --- viso: ciglia, denti, lingua ---
        def part(groups, mat, n):
            k = np.zeros(len(v), bool)
            for g in groups:
                k[h.G[g]] = True
            i, f = pick([f for f, g in zip(B['faces'], B['group']) if g in groups], k)
            return i, mesh_object(f'{name}-{n}', v[i], f, mat, coll=self.coll)
        self.parts = [
            part(['helper-l-eyelashes-2', 'helper-r-eyelashes-2'], M.new('ciglia', Base_Color=(.010, .006, .004, 1), Roughness=.6)[0], 'ciglia'),
            part(['helper-upper-teeth', 'helper-lower-teeth'], M.new('denti', Base_Color=(.80, .74, .64, 1), Roughness=.25)[0], 'denti'),
            part(['helper-tongue'], M.new('lingua', Base_Color=(.42, .11, .09, 1), Roughness=.35)[0], 'lingua'),
        ]
        # --- occhi ---
        self.eyes = {}
        em = M.eye(cols.get('eyes', '#6b4423'), H.re, f'occhio-{name}')
        for s, c in (('l', H.eyeL), ('r', H.eyeR)):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, radius=H.re * .985)
            o = bpy.context.object
            o.name = f'{name}-occhio-{s}'
            for p in o.data.polygons:
                p.use_smooth = True
            o.data.materials.append(em)
            for cc in o.users_collection:
                cc.objects.unlink(o)
            self.coll.objects.link(o)
            o.rotation_mode = 'QUATERNION'
            self.eyes[s] = (o, c)

        # --- capelli ---
        self.strands = []
        hm = M.hair(*cols['hair'], name=f'capelli-{name}', grey=cols.get('grey', 0))
        if spec.get('hair'):
            hs = dict(spec['hair'])
            hs['count'] = int(hs.get('count', 8000) * detail)
            self.strands.append((hairlib.grow_hair(H, hs, rng), hs.get('radius', .00017) / detail ** .4, 'capelli'))
        if spec.get('beard'):
            bs = dict(spec['beard'])
            bs['count'] = int(bs.get('count', 5000) * detail)
            self.strands.append((hairlib.grow_beard(H, bs, rng), .00015 / detail ** .4, 'barba'))
        self.strands.append((hairlib.grow_brows(H, spec.get('brows', {}), rng), .00016, 'sopracciglia'))
        self.curves = [curves_object(f'{name}-{n}', s['pts'], r, hm, self.coll) for s, r, n in self.strands]

        sc_ = v[h.G['body']]
        sc_ = sc_[sc_[:, 2] > H.ze + .02]
        self.head_y = float((sc_[:, 1].min() + sc_[:, 1].max()) / 2)
        self.units = h.units(FACE_UNITS)
        self.garments = []
        if clothes:
            self.dress()

    def dress(self):
        from . import cloth as C
        h, c = self.h, self.spec['clothes']
        v, f, W, _ = C.make_tunic(h, self.spec.get('tunic', {}), [self.spec['shape'], self.spec.get('style')])
        z = h.head_['spine_01'][2] + .045
        g = C.Garment(self, 'tunica', v, f, W, M.cloth(c['tunic'], f'tunica-{self.name}'))
        r = np.exp(-((v[:, 2] - z) / .02) ** 2) * (np.abs(v[:, 0]) < .24)
        top = smooth(v[:, 2], h.head_['neck_01'][2] - .13, h.head_['neck_01'][2] - .07)
        g.pin = np.clip(np.maximum(r * .95, top * .95), 0, 1)
        self.garments.append(g)
        self.tunic = g
        bv, bf = C.belt_mesh(h, v, f, z)
        self.belt = C.Garment(self, 'cintura', bv, bf, C._weights(h, bv, bf, rounds=6), M.cloth(c['belt'], f'cintura-{self.name}', sheen=.05, rough=.7, wrinkle=.3, hem=False), thick=.002)
        self.garments.append(self.belt)
        if self.spec.get('mantle') is not None:
            mv, mf, mw, mp = C.make_mantle(h, self.spec['mantle'], (v, f), [self.spec['shape'], self.spec.get('style')])
            m = C.Garment(self, 'mantello', mv, mf, mw, M.cloth(c['mantle'], f'mantello-{self.name}', rough=.88), thick=.006)
            m.pin = mp
            self.garments.append(m)
            self.mantle = m

    # --- aggiornamento ---
    def face_shape(self, face):
        """vertici a riposo con l'espressione applicata"""
        v = self.h.v.copy()
        for k, w in face.items():
            if abs(w) > 1e-4:
                v += self.units[k] * w
        return v

    def apply(self, pose: Pose, face=None, gaze=(0, 0), wind=None, cloth=None):
        """gaze: gradi (destra-sinistra, su-giù) rispetto alla testa"""
        h = self.h
        face = dict(face or {})
        gx, gy = gaze
        # le palpebre accompagnano lo sguardo
        for s, sg in (('Left', 1), ('Right', -1)):
            face[f'eyeLookDown{s}'] = face.get(f'eyeLookDown{s}', 0) + max(0, -gy) / 32
            face[f'eyeLookUp{s}'] = face.get(f'eyeLookUp{s}', 0) + max(0, gy) / 38
        v = self.face_shape(face)
        # gli occhi veri girano: si toglie lo spostamento delle palpebre dal globo
        self.last = (pose, v)
        out = skin(h, pose, v[self.body_i], h.W[self.body_i])
        set_verts(self.body, out)
        for i, ob in self.parts:
            set_verts(ob, skin(h, pose, v[i], h.W[i]))
        Rh, Ph = pose.R['head'], pose.P['head']
        to = lambda p: Ph + (p - h.head_['head']) @ Rh.T
        import mathutils
        for s, (o, c) in self.eyes.items():
            o.location = to(c)
            vergence = 1.2 if s == 'r' else -1.2
            R = Rh @ rot((0, 0, 1), gx + vergence) @ rot((1, 0, 0), -gy)
            o.rotation_quaternion = mathutils.Matrix(R.tolist()).to_quaternion()
        S = self.H.S
        from . import act
        act.H_Y[0] = self.head_y
        for (s, _, n), ob in zip(self.strands, self.curves):
            off = S.at(s['tri'], s['bary'], v - h.v)
            p = s['pts'] + off[:, None]
            if wind is not None and n != 'sopracciglia':
                p = wind(p, n)
            set_curves(ob, to(p.reshape(-1, 3)).reshape(p.shape))
        for g in self.garments:
            g.apply(pose, cloth)
