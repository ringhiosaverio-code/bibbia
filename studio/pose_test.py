"""Prova delle posture sulla barca: python pose_test.py <uscita.png> <scena> [vista]"""
import os
import sys
import time
import warnings

warnings.filterwarnings('ignore')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import mathutils
import numpy as np

from lp import act, film
from lp.act import Body, hair_dyn as hair_wind, cloth_wind, lying, ride
from lp.actor import Actor
from lp.boat import STERN, WATER, Boat
from lp.characters import CHARACTERS
from lp.render import setup_cycles
from lp.sea import Sea, Water, water_material
from lp.sky import Sky, hills

out, scene = sys.argv[1], sys.argv[2]
view = sys.argv[3] if len(sys.argv) > 3 else 'a'
bpy.ops.wm.read_factory_settings(use_empty=True)
T0 = time.time()
kind = {'sera': 'tramonto', 'notte': 'quiete', 'remi': 'tempesta'}[scene]
sky = Sky(kind); hills(sky)
sea = Sea(height=.2 if kind != 'tempesta' else 1.4, longest=9, shortest=.3, wind=2.6, chop=.5)
water = Water(sea, water_material(haze=sky.haze, haze_dist=900, rough=.08, bump=.4))
b = Boat(sail='su' if scene == 'sera' else 'giu', lamp=16 if scene != 'sera' else 0)
t = 2.0
loc, R = sea.ride((0, 0), 0, t)
b.place(loc + R @ np.array([0, 0, -WATER]), R); water.update(t, b); sky.update(t)
eye = lambda x, y, z: np.array([x, y, z])
P = {
    'sera': {
        'gesu': dict(kind='sit', at=(-1.98, .10), seat=STERN, face=20, look=eye(6, 3.5, 1.2), mood={'stanco': .4, 'calmo': 1}, lean=(8, 0, 0),
                     hands=dict(l=dict(to=(-1.55, .32, .80), aim=((.1, .8, -.5), (0, -.3, -1)), curl=.35), r=dict(to=(-1.60, -.06, .80), aim=((-.2, .8, -.4), (0, -.3, -1)), curl=.3))),
        'pietro': dict(kind='stand', at=(-.55, -.35), face=160, look=eye(-2, .1, 1.35), mood={'preoccupato': .5}, stance=.17, hands=dict(l=dict(rel=(.25, .55, -.35), aim=((.4, .8, .3), (0, .2, 1)), curl=.2))),
        'giovanni': dict(kind='sit', at=(-1.35, -.55), seat=.66, face=115, look=eye(-2, .1, 1.3), mood={'sorriso': .8}),
    },
    'notte': {
        'gesu': dict(kind='none', body=lying((-1, 0, .10), (0, 1, .42)), at=(-2.42, -.02, STERN + .155), mood={'sonno': 1}, noblink=True, sway=.2, head=(6, -6, -8),
                     feet=dict(l=dict(to=(-1.86, .34, STERN + .10), pole=(.3, 1, .0), toe=(.5, .6, -.1), up=(-.4, 0, 1)), r=dict(to=(-1.74, .16, STERN + .17), pole=(.3, 1, .35), toe=(.6, .5, -.2), up=(-.4, .1, 1))),
                     hands=dict(l=dict(to=(-3.02, .34, STERN + .11), pole=(0, 1, -.3), dir=(-.9, -.2, 0), palm=(0, 0, -1), curl=.35), r=dict(to=(-2.58, .30, STERN + .13), pole=(.7, .3, .6), dir=(-.5, .8, -.2), palm=(0, 0, -1), curl=.3))),
        'giovanni': dict(kind='kneel', at=(-2.25, .78), floor=.30, face=235, look=eye(-3, .05, .75), mood={'tenerezza': 1}, lean=(20, 0, 0), crouch=.14, hands=dict(l=dict(to=(-2.35, .25, .86), curl=.3), r=dict(to=(-2.62, .32, .84), curl=.3))),
    },
    'remi': {
        'andrea': dict(kind='sit', at=(-1.33, .36), seat=.66, face=180, look=eye(-6, 0, 1.9), mood={'sforzo': 1}, lean=(28, 0, 0), hands=dict(l=dict(to=(-1.95, .12, 1.12), curl=.8), r=dict(to=(-1.95, .42, 1.12), curl=.8))),
        'giacomo': dict(kind='sit', at=(1.57, -.36), seat=.66, face=180, look=eye(-6, 0, 1.9), mood={'sforzo': 1}, lean=(20, 0, 0), hands=dict(l=dict(to=(.95, -.42, 1.12), curl=.8), r=dict(to=(.95, -.12, 1.12), curl=.8))),
        'pietro': dict(kind='stand', at=(-2.9, -.25), floor=STERN, face=10, look=eye(6, 1, 2.0), mood={'paura': .7, 'sforzo': .4}, stance=.24, crouch=.08, lean=(14, 0, 0), hands=dict(l=dict(to=(-2.75, .05, 1.55), curl=.8), r=dict(to=(-3.0, -.55, 1.55), curl=.8))),
    },
}[scene]
who = os.environ.get('CHI')
tilt = (np.degrees(np.arcsin(-R[2, 0])), np.degrees(np.arcsin(R[2, 1])))
for i, (n, st) in enumerate(P.items()):
    if who and n not in who.split(','):
        continue
    A = Actor(n, CHARACTERS[n]); B = Body(A, i + 1)
    p, g = B.pose(st, t, tilt)
    if os.environ.get('CADUTA'):
        for G in A.garments:
            if G.name != 'cintura':
                t1 = time.time(); G.drape('p', p, extra=[]); G.mix['p'] = 1; print(n, G.name, 'caduta', round(time.time() - t1, 1), 's', flush=True)
    ride(p, b.loc, b.R)
    A.apply(p, B.face(st, t), g, wind=hair_wind(t, (.8, .5, 0), .9 if scene == 'remi' else .25, p.R['head'], i))
print('scena', round(time.time() - T0, 1), 's')
sc = setup_cycles(int(os.environ.get('SPP', 6)), *map(int, os.environ.get('DIM', '960x540').split('x')))
film.passes()
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; cam.clip_end = 9000
V = {'sera': {'a': ((-.6, 2.3, 1.75), (-1.62, -.15, 1.22), 34), 'b': ((-.4, 1.2, 1.5), (-1.95, .05, 1.38), 55)},
     'notte': {'a': ((-1.2, 2.5, 1.9), (-2.6, .15, .85), 40), 'b': ((-2.4, 1.5, 1.35), (-2.95, .05, .72), 55)},
     'remi': {'a': ((-5.4, 1.2, 2.6), (-.4, -.1, 1.2), 30), 'b': ((-4.6, .9, 2.0), (-2.7, -.2, 1.75), 50)}}[scene][view]
p, tg, cam.lens = V
p, tg = b.world(p), b.world(tg)
co.location = p
co.rotation_euler = (mathutils.Vector(tg) - mathutils.Vector(p)).to_track_quat('-Z', 'Y').to_euler()
film.shoot(out.replace('.png', '-raw.png'), 'high', log=lambda m: print(m, flush=True))
from lp.grade import finish
finish(out.replace('.png', '-raw.png'), out)
