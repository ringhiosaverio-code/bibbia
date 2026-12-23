"""Il palcoscenico di un'inquadratura: cielo, lago, barca, attori, luci, macchina da presa. frame(t) prepara il fotogramma."""
import bpy
import mathutils
import numpy as np

from . import act
from .act import Body, cloth_wind, ride
from .actor import Actor, mesh_object
from .boat import BENCH, FLOOR, STERN, WATER, Boat
from .characters import CHARACTERS
from .human import norm, rot, smooth
from .sea import Sea, Water, water_material
from .sky import Sky, hills

# mare, acqua e barca per ogni momento
MOMENTS = {
    'tramonto': dict(sea=dict(height=.16, longest=7, shortest=.25, chop=.5, seed=3), water=dict(deep='#0a2430', crest='#1f5a68', rough=.07, bump=.35), haze=520, wet=0, foam=.2, damp=1.0, wind=((.3, 1, 0), .16)),
    'crepuscolo': dict(sea=dict(height=.24, longest=8, shortest=.28, chop=.55, seed=4), water=dict(deep='#081a2c', crest='#1b4660', rough=.07, bump=.4), haze=520, wet=0, foam=.3, damp=1.0, wind=((1, .35, 0), .32)),
    'notte': dict(sea=dict(height=.10, longest=7, shortest=.25, chop=.4, seed=5), water=dict(deep='#050d1a', crest='#12304a', rough=.07, bump=.3), haze=520, wet=0, foam=.1, damp=1.0, wind=((1, .2, 0), .05)),
    'tempesta': dict(sea=dict(height=2.7, longest=18, shortest=.5, chop=3.3, spread=.55, seed=6, speed=1.05), water=dict(deep='#0b1b21', crest='#426a6c', rough=.13, bump=.8, streaks=.30), haze=150, wet=.8, foam=1.0, damp=.82, wind=((-.9, .45, 0), 1.15)),
    'quiete': dict(sea=dict(height=.035, longest=6, shortest=.22, chop=.3, seed=7), water=dict(deep='#06122a', crest='#16365e', rough=.035, bump=.14), haze=620, wet=.7, foam=.0, damp=1.0, wind=((1, .2, 0), .03)),
    'alba': dict(sea=dict(height=.12, longest=7, shortest=.25, chop=.45, seed=8), water=dict(deep='#0e3242', crest='#2f7484', rough=.06, bump=.3), haze=520, wet=.15, foam=.15, damp=1.0, wind=((1, .3, 0), .20)),
}


def box(x0, x1, y0, y1, z0, z1):
    v = np.array([[x, y, z] for z in (z0, z1) for y in (y0, y1) for x in (x0, x1)], float)
    return v, [[0, 2, 3, 1], [4, 5, 7, 6], [0, 1, 5, 4], [2, 6, 7, 3], [0, 4, 6, 2], [1, 3, 7, 5]]


SOLIDS = {
    'poppa': box(-3.9, -1.94, -1.1, 1.1, STERN - .05, STERN),
    'pagliolo': box(-3.2, 3.2, -.75, .75, FLOOR - .06, FLOOR),
    'banco0': box(-1.47, -1.23, -1.1, 1.1, BENCH - .05, BENCH),
    'banco1': box(1.43, 1.67, -1.0, 1.0, BENCH - .05, BENCH),
    'banco2': box(2.43, 2.67, -.8, .8, BENCH - .05, BENCH),
}


class Stage:
    def __init__(self, shot, voices, fast=False):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        self.shot, self.voices, self.fast = shot, voices, fast
        m = dict(MOMENTS[shot.sky])
        m.update(shot.moment or {})
        self.m = m
        self.sky = Sky(shot.sky, shot.sun)
        hills(self.sky)
        self.sea = Sea(wind=shot.wave_dir, **m['sea'])
        self.water = Water(self.sea, water_material(haze=self.sky.haze, haze_dist=m['haze'], wind=shot.wave_dir, **m['water']))
        self.boat = Boat(wet=m['wet'], sail='su' if shot.sail > .5 else 'giu', lamp=0)
        self.actors = {}
        for i, (n, o) in enumerate(shot.cast.items()):
            a = Actor(n, CHARACTERS[n], detail=o.get('detail', 1.0))
            self.actors[n] = (a, Body(a, 1 + list(CHARACTERS).index(n)))
        self.lights = []
        for k, l in enumerate(shot.lights):
            d = bpy.data.lights.new(f'luce{k}', 'AREA')
            d.size, d.color, d.energy = l.get('size', 1.0), l['color'], l['power'] if not callable(l['power']) else 0
            d.use_shadow = l.get('shadow', True)
            o = bpy.data.objects.new(f'luce{k}', d)
            bpy.context.scene.collection.objects.link(o)
            self.lights.append((o, l))
        self.cam = bpy.data.cameras.new('macchina')
        self.cam.clip_start, self.cam.clip_end, self.cam.sensor_width = .05, 9000, 36
        self.co = bpy.data.objects.new('macchina', self.cam)
        self.co.rotation_mode = 'QUATERNION'
        bpy.context.scene.collection.objects.link(self.co)
        bpy.context.scene.camera = self.co
        self.extra = shot.props(self) if shot.props else None
        self.drapes()

    # --- barca sulle onde ---
    def ride(self, t):
        s = self.shot
        t = t + s.t0
        g = s.calm(t - s.t0) if s.calm else 1.0
        self.sea.gain = g
        x = s.speed * t
        yaw = np.radians(s.heading)
        loc, R = self.sea.ride((x * np.cos(yaw), x * np.sin(yaw)), yaw, t, self.m['damp'])
        return loc + R @ np.array([0, 0, -WATER + (.0 if g > .3 else 0)]), R, t

    def state(self, n, t):
        s = self.shot
        st = s.cast[n]['act'](t, s) if callable(s.cast[n].get('act')) else dict(s.cast[n]['act'])
        for k, a in s.said.items():
            if self.voices.lines[k]['who'] == n:
                m = self.voices.mouth(k, t - a)
                if m:
                    st['mouth'] = m
                    e = m.get('jawOpen', 0)
                    h = np.asarray(st.get('head', (0, 0, 0)), float)
                    st['head'] = h + np.array([1.2 * np.sin(t * 3.1), -2.6 * e, .9 * np.sin(t * 2.3)]) * st.get('nod', 1.0)
                    st['extra'] = dict(st.get('extra') or {})
                    st['extra']['browInnerUp'] = st['extra'].get('browInnerUp', 0) + .16 * e
        return st

    def pose(self, n, t, R):
        a, b = self.actors[n]
        st = self.state(n, t)
        tilt = (np.degrees(np.arcsin(-R[2, 0])), np.degrees(np.arcsin(R[2, 1])))
        p, g = b.pose(st, t, tilt, self.follow(n, t, st))
        return st, p, g

    def follow(self, n, t, st):
        """la testa segue lo sguardo con un poco di ritardo e senza scatti: media dei puntamenti fra .34 s prima e .14 s dopo"""
        if st.get('look') is None or st.get('head_follow') == 0:
            return None
        track = self.__dict__.setdefault('track', {}).setdefault(n, {})
        fps, tot, acc = 16, 0.0, np.zeros(2)
        for k in range(int(np.ceil((t - .34) * fps)), int(np.floor((t + .14) * fps)) + 1):
            if k not in track:
                q = max(k / fps, 0.0)
                a, b = self.actors[n]
                b.pose(self.state(n, q), q)
                track[k] = b.want
            u = (k / fps - t + .10) / .24
            w = .5 + .5 * np.cos(np.pi * np.clip(u, -1, 1))
            acc, tot = acc + track[k] * w, tot + w
        return acc / tot

    def drapes(self):
        """la stoffa cade nella posa di questa inquadratura (simulata una volta e conservata)"""
        for n, (a, b) in self.actors.items():
            o = self.shot.cast[n]
            if o.get('drape') is False or self.fast:
                continue
            ref = o.get('ref', self.shot.dur * .5)
            _, R, _ = self.ride(ref)
            _, p, _ = self.pose(n, ref, np.eye(3))
            for g in a.garments:
                if g.name != 'cintura':
                    g.drape('posa', p, extra=[SOLIDS[k] for k in o.get('on', ())], frames=o.get('frames', 30))
                    g.mix['posa'] = 1.0

    def frame(self, t):
        s, m = self.shot, self.m
        loc, R, T = self.ride(t)
        self.boat.place(loc, R)
        b = self.boat
        w_dir, w_force = m['wind']
        if s.wind:
            w_force = s.wind(t)
        lamp = s.lamp(t) if callable(s.lamp) else s.lamp
        b.lamp_power(lamp, T)
        b.sail_state(*(s.sail_fn(t) if s.sail_fn else (s.sail, T, .62, .22, 0.0)))
        if s.oars:
            s.oars(b, t)
        else:
            b.rest_oars()
        self.water.center = loc[:2]
        self.water.update(T, b, foam=m['foam'] * (min(1, self.sea.gain * 1.2) if s.calm else 1))
        self.sky.update(T, s.flash(t) if s.flash else 0.0)
        self.now = {}
        for i, (n, (a, body)) in enumerate(self.actors.items()):
            st, p, g = self.pose(n, t, R)
            st['_eye'] = p.P['head'] + p.R['head'] @ (np.array([0, a.H.ye, a.H.ze]) - a.h.head_['head'])
            ride(p, b.loc, b.R)
            f = st.get('windy', 1.0) * w_force
            a.apply(p, body.face(st, t), g, wind=act.hair_dyn(T, np.asarray(w_dir, float), f, p.R['head'], i, st.get('hair_floor')), cloth=cloth_wind(T, w_dir, f * st.get('cloth_wind', 1.0), i))
            self.now[n] = st
            if 'steer' in st:
                b.steer(st['steer'])
        for o, l in self.lights:
            q = b.world(l['at'](t) if callable(l['at']) else l['at'])
            o.location = q
            o.rotation_euler = mathutils.Vector((b.world(l['to']) - q).tolist()).to_track_quat('-Z', 'Y').to_euler()
            if callable(l['power']):
                o.data.energy = l['power'](t)
        if self.extra:
            self.extra(t, T)
        self.camera(t)

    def camera(self, t):
        s, b = self.shot, self.boat
        c = s.camera(t, s)
        p, q = np.asarray(c['at'], float), np.asarray(c['to'], float)
        up = np.array([0, 0, 1.0])
        if c.get('space', 'barca') == 'barca':
            p, q = b.world(p), b.world(q)
            up = norm(up * (1 - c.get('tied', .45)) + b.R[:, 2] * c.get('tied', .45))
        elif c['space'] == 'segue':                       # segue la barca senza beccheggiare con lei
            o = np.array([b.loc[0], b.loc[1], 0])
            p, q = p + o, q + o
        k = c.get('hand', .35)                            # macchina a mano: piccole oscillazioni
        sd = s.seed
        d = np.linalg.norm(q - p)
        q = q + np.array([act.noise(t, sd, .5), act.noise(t, sd + 1, .47), act.noise(t, sd + 2, .55)]) * .010 * k * d
        p = p + np.array([act.noise(t, sd + 3, .3), act.noise(t, sd + 4, .33), act.noise(t, sd + 5, .28)]) * .012 * k
        z = norm(p - q)
        x = norm(np.cross(up, z))
        y = np.cross(z, x)
        r = np.radians(c.get('roll', 0) + .5 * k * act.noise(t, sd + 6, .3))
        x, y = x * np.cos(r) + y * np.sin(r), y * np.cos(r) - x * np.sin(r)
        self.co.location = p
        self.co.rotation_quaternion = mathutils.Matrix(np.stack([x, y, z], 1).tolist()).to_quaternion()
        self.cam.lens = c.get('lens', 45)
        # la sfocatura dello sfondo si fa in sviluppo (mappa di profondità): qui si annotano solo fuoco e diaframma
        self.focus = (float(d), float(c.get('fstop') or 0))


class Shot:
    """Un'inquadratura. lines = [(battuta, attesa prima)], vo = [(battuta, inizio)] voce fuori campo che può proseguire nella successiva."""

    def __init__(self, id, sky, camera, cast=None, lines=(), vo=(), dur=None, lead=.5, tail=.6, sail=1.0, lamp=0.0, t0=0.0, speed=0.0, heading=0.0,
                 wave_dir=2.6, wind=None, sail_fn=None, oars=None, flash=None, calm=None, lights=(), props=None, sun=None, moment=None, post=None, fps=12, seed=0, note=''):
        self.__dict__.update({k: v for k, v in locals().items() if k != 'self'})
        self.cast = cast or {}

    def time(self, voices):
        """tempi delle battute e durata"""
        t, self.said = self.lead, {}
        for k, gap in self.lines:
            t += gap
            self.said[k] = t
            t += voices.dur(k)
        self.free = {k: a for k, a in self.vo}
        need = t + self.tail if self.lines else 0
        self.dur = max(self.dur or 0, need) or max(a + voices.dur(k) for k, a in self.vo) + self.tail
        self.dur = round(self.dur * self.fps) / self.fps
        return self

    def start(self, k):
        return self.said[k]
