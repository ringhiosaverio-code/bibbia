"""Scheda di un personaggio: python look.py <personaggio> <uscita.png> [viso|corpo] [espressione] — per controllare l'aspetto."""
import os
import sys
import time
import warnings

warnings.filterwarnings('ignore')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import mathutils
import numpy as np

from lp.actor import Actor
from lp.characters import CHARACTERS
from lp.human import Pose
from lp.render import light_area, setup_cycles

FACES = {
    'neutro': {}, 'sorriso': dict(mouthSmileLeft=.7, mouthSmileRight=.7, cheekSquintLeft=.5, cheekSquintRight=.5, eyeSquintLeft=.25, eyeSquintRight=.25),
    'paura': dict(browInnerUp=1, eyeWideLeft=.8, eyeWideRight=.8, jawOpen=.35, mouthStretchLeft=.5, mouthStretchRight=.5, mouthFrownLeft=.3, mouthFrownRight=.3),
    'grida': dict(browDownLeft=.8, browDownRight=.8, jawOpen=.8, mouthUpperUpLeft=.4, mouthUpperUpRight=.4, noseSneerLeft=.5, noseSneerRight=.5, eyeSquintLeft=.3, eyeSquintRight=.3),
    'chiusi': dict(eyeBlinkLeft=1, eyeBlinkRight=1), 'a': dict(jawOpen=.55), 'o': dict(jawOpen=.35, mouthFunnel=.7), 'u': dict(jawOpen=.12, mouthPucker=.8), 'm': dict(mouthClose=.0, mouthPressLeft=.5, mouthPressRight=.5),
}
who, out = sys.argv[1], sys.argv[2]
mode = sys.argv[3] if len(sys.argv) > 3 else 'viso'
exprs = (sys.argv[4] if len(sys.argv) > 4 else 'neutro').split(',')
bpy.ops.wm.read_factory_settings(use_empty=True)
t0 = time.time()
A = Actor(who, CHARACTERS[who], clothes=os.environ.get('NUDO') is None)
print('costruito in', round(time.time() - t0, 1), 's')
H = A.H
T = np.array([0, H.ye + .05, H.ze - .035])
light_area((-.9, -1.3, H.ze + .7), .6, 24, (1, .86, .68), T)
light_area((1.4, -.9, H.ze + .1), 1.2, 7, (.62, .76, 1), T)
light_area((.7, 1.1, H.ze + .7), .5, 26, (1, .8, .55), T)
sc = bpy.context.scene
setup_cycles(int(os.environ.get('SPP', 10)), 480, 600, world=((.10, .13, .20), .6))
cam = bpy.data.cameras.new('c'); cam.lens = 85
co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
views = {'fronte': (0, -1.42, 0), 'tre': (.62, -1.28, .02), 'lato': (1.40, -.1, 0)}
names = os.environ.get('VISTE', 'fronte,tre,lato').split(',')
imgs = []
p = Pose(A.h)
if mode == 'corpo':
    h = A.h
    T = np.array([0, 0, .92])
    cam.lens = 60
    views = {'fronte': (0, -3.6, .1), 'tre': (2.2, -2.9, .25), 'lato': (3.6, -.2, .1), 'dietro': (-1.6, 3.2, .25)}
    for s, sg in (('l', 1), ('r', -1)):
        sh = h.head_[f'upperarm_{s}']
        p.arm[s] = dict(to=sh + np.array([sg * .10, -.10, -.50]), pole=(sg * .5, 1, 0))
    light_area((-1.6, -2.4, 2.6), 1.2, 110, (1, .86, .68), T); light_area((2.4, -1.4, 1.4), 1.5, 30, (.62, .76, 1), T); light_area((1.0, 2.0, 2.4), 1, 90, (1, .8, .55), T)
p.solve()
for e in exprs:
    A.apply(p, FACES[e])
    for n in names:
        pos = T + np.array(views[n]) + [0, 0, .02]
        co.location = pos
        co.rotation_euler = (mathutils.Vector(T) - mathutils.Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
        f = f'{out}.{e}.{n}.png'
        sc.render.filepath = f
        t0 = time.time(); bpy.ops.render.render(write_still=True); print(e, n, round(time.time() - t0, 1), 's', flush=True)
        imgs.append(f)
from PIL import Image
a = [Image.open(f).convert('RGB') for f in imgs]
cols = len(names) if len(exprs) == 1 else len(names) * min(len(exprs), max(1, 4 // len(names)))
rows = -(-len(a) // cols)
W = Image.new('RGB', (480 * cols, 600 * rows))
for i, im in enumerate(a):
    W.paste(im, (480 * (i % cols), 600 * (i // cols)))
W.save(out)
for f in imgs:
    os.remove(f)
