"""Prova dell'ambiente: python set_test.py <cielo> <uscita.png> [altezza onde] [tempo] [vista]"""
import os
import sys
import time
import warnings

warnings.filterwarnings('ignore')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import mathutils
import numpy as np

from lp.boat import WATER, Boat
from lp.render import setup_cycles
from lp.sea import Sea, Water, water_material
from lp.sky import SKIES, Sky, hills

kind, out = sys.argv[1], sys.argv[2]
hs = float(sys.argv[3]) if len(sys.argv) > 3 else .25
t = float(sys.argv[4]) if len(sys.argv) > 4 else 3.0
view = sys.argv[5] if len(sys.argv) > 5 else 'largo'
bpy.ops.wm.read_factory_settings(use_empty=True)
T0 = time.time()
sky = Sky(kind)
hills(sky)
storm = kind == 'tempesta'
sea = Sea(height=hs, longest=18 if storm else 7, shortest=.5 if storm else .25, wind=2.6, chop=.9 if storm else .5)
mat = water_material(*(('#0a1c22', '#2f6664') if storm else ('#0a2430', '#1f5a68')), rough=.12 if storm else .06, haze=sky.haze, haze_dist=140 if storm else 1500, bump=.9 if storm else .35)
water = Water(sea, mat)
b = Boat(wet=.7 if storm else 0, sail='giu' if storm else 'su', lamp=14 if kind in ('notte', 'tempesta', 'quiete', 'crepuscolo') else 0)
loc, R = sea.ride((0, 0), .0, t)
b.place(loc + R @ np.array([0, 0, -WATER]), R)
b.lamp_power(14 if kind in ('notte', 'tempesta', 'quiete', 'crepuscolo') else 0, t)
b.sail_state(0.0 if storm else 1.0, t, .55, .25)
water.update(t, b, foam=1.0 if storm else .25)
sky.update(t)
print('scena', round(time.time() - T0, 1), 's', len(water.x), 'punti')
sc = setup_cycles(int(os.environ.get('SPP', 8)), 960, 540)
cam = bpy.data.cameras.new('c')
co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
cam.clip_end = 9000
V = {'largo': ((8.5, -10.5, 3.2), (-.4, 0, 1.9), 35), 'poppa': ((1.9, -1.2, 2.5), (-3.2, .1, .8), 32), 'alto': ((-2, -4, 9), (0, 0, .5), 32), 'prua': ((-3.4, .5, 2.2), (3, 0, 1.2), 28)}
p, tg, cam.lens = V[view]
co.location = p
co.rotation_euler = (mathutils.Vector(tg) - mathutils.Vector(p)).to_track_quat('-Z', 'Y').to_euler()
sc.render.filepath = out
if not os.environ.get('PROFILO'):
    T0 = time.time(); bpy.ops.render.render(write_still=True); print('render', round(time.time() - T0, 1), 's')
if os.environ.get('DUE'):
    water.update(t + .1, b); T0 = time.time(); bpy.ops.render.render(write_still=True); print('secondo', round(time.time() - T0, 1), 's')
if os.environ.get('PROFILO'):
    from lp import film
    film.passes()
    c = sc.cycles
    vl = bpy.context.view_layer
    def go(n, move=True):
        global t
        if move:
            t += .1; water.update(t, b)
        sc.render.filepath = '/tmp/claude-0/s/200390039471/scratchpad/bl/st/x.exr'
        T0 = time.time(); bpy.ops.render.render(write_still=True); print(f'{n:44s}', round(time.time() - T0, 2), 's', flush=True)
    c.samples = 4
    go('base'); go('base')
    def plain(m, col=(.2, .2, .2, 1)):
        nt = m.node_tree; b_ = nt.nodes['Principled BSDF']
        for k in ('Base Color', 'Normal', 'Roughness'):
            for l in list(b_.inputs[k].links): nt.links.remove(l)
        b_.inputs['Base Color'].default_value = col
    for n in ('acqua', 'colline0', 'colline1'): plain(bpy.data.materials[n])
    go('acqua e colline semplici')
    for n in ('legno-scafo', 'legno-interno', 'legno-albero', 'corda'): plain(bpy.data.materials[n])
    go('legno semplice')
    bg = sc.world.node_tree.nodes['Background']
    for l in list(bg.inputs[0].links): sc.world.node_tree.links.remove(l)
    go('cielo semplice')
    c.max_bounces = 1; c.diffuse_bounces = 1; c.glossy_bounces = 1; go('un rimbalzo')
