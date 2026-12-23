"""Cielo, nuvole, stelle, luci e colline lontane, per ogni momento della storia."""
import hashlib
import json
from pathlib import Path

import bpy
import mathutils
import numpy as np

from . import materials as M
from .human import norm, smooth
from .sea import add_haze

SKIES = {
    # zenit, metà, orizzonte, colore verso il sole, nuvole chiare/scure, copertura, luce solare (colore, forza, direzione), forza del cielo
    'tramonto': dict(top='#24406e', mid='#8a7a94', low='#f0b070', glow='#ffb45e', cl='#ffcf9a', cd='#8c6478', cover=.46, sun=((1, .58, .28), 3.4, (-.92, .32, .20)), power=.95, stars=0),
    'crepuscolo': dict(top='#0d1a3c', mid='#2f3f6e', low='#c4774f', glow='#ff9a55', cl='#b98a8c', cd='#2b3358', cover=.44, sun=((1, .55, .32), .7, (-.95, .25, .10)), power=.62, stars=.35),
    'notte': dict(top='#070d20', mid='#111d3c', low='#28385c', glow='#3a4d78', cl='#2a3858', cd='#0b1228', cover=.40, sun=((.55, .70, 1), .95, (.45, -.55, .62)), power=.55, stars=1),
    'tempesta': dict(top='#0a1018', mid='#1a2430', low='#33424c', glow='#46565e', cl='#4a5a66', cd='#0a0f16', cover=.92, sun=((.60, .74, 1), .55, (.35, -.60, .72)), power=.80, stars=0),
    'quiete': dict(top='#081230', mid='#16295a', low='#4a6690', glow='#88a8d0', cl='#42588a', cd='#101c3c', cover=.24, sun=((.66, .80, 1), 1.9, (.62, .42, .52)), power=.85, stars=1),
    'alba': dict(top='#3a5f98', mid='#a9a6bc', low='#ffd29a', glow='#ffd98c', cl='#ffe6c4', cd='#a08098', cover=.42, sun=((1, .74, .44), 4.2, (.90, .30, .20)), power=1.1, stars=0),
}


CACHE = Path(__file__).resolve().parents[1] / 'out' / 'cieli'


class Sky:
    def __init__(self, kind, sun_dir=None, bake=True):
        self.k = k = SKIES[kind]
        sc = bpy.context.scene
        w = bpy.data.worlds.new(f'cielo-{kind}')
        sc.world = w
        w.use_nodes = True
        nt = w.node_tree
        N, K = nt.nodes, nt.links
        bg = N['Background']
        bg.inputs[1].default_value = k['power']
        tc = N.new('ShaderNodeTexCoord')
        sp = N.new('ShaderNodeSeparateXYZ')
        K.new(tc.outputs['Generated'], sp.inputs[0])
        grad = M.ramp(nt, [(0, k['low']), (.06, k['low']), (.24, k['mid']), (.75, k['top'])], sp.outputs[2])
        self.dir = d = norm(np.array(sun_dir if sun_dir is not None else k['sun'][2], float))
        # alone verso il sole, schiacciato sull'orizzonte
        dt = N.new('ShaderNodeVectorMath')
        dt.operation = 'DOT_PRODUCT'
        K.new(tc.outputs['Generated'], dt.inputs[0])
        dt.inputs[1].default_value = d
        gl = M.ramp(nt, [(0, 0.0), (.55, .06), (.86, .35), (.985, .85), (1, 1.0)], dt.outputs['Value'])
        m1 = N.new('ShaderNodeMix')
        m1.data_type = 'RGBA'
        K.new(gl, m1.inputs[0])
        K.new(grad, m1.inputs[6])
        m1.inputs[7].default_value = M.rgba(k['glow'])
        # nuvole su un piano alto, in prospettiva
        ad = N.new('ShaderNodeMath')
        ad.operation = 'ADD'
        ad.inputs[1].default_value = .13
        K.new(sp.outputs[2], ad.inputs[0])
        dv = N.new('ShaderNodeVectorMath')
        dv.operation = 'DIVIDE'
        cb = N.new('ShaderNodeCombineXYZ')
        for i in range(3):
            K.new(ad.outputs[0], cb.inputs[i])
        K.new(tc.outputs['Generated'], dv.inputs[0])
        K.new(cb.outputs[0], dv.inputs[1])
        mp = N.new('ShaderNodeMapping')
        mp.name = 'moto'
        K.new(dv.outputs[0], mp.inputs[0])
        self.move = mp
        n1 = N.new('ShaderNodeTexNoise')
        n1.inputs['Scale'].default_value = .95
        n1.inputs['Detail'].default_value = 9
        n1.inputs['Roughness'].default_value = .56
        n1.inputs['Distortion'].default_value = .35
        K.new(mp.outputs[0], n1.inputs[0])
        c = k['cover']
        dens = M.ramp(nt, [(max(0, .70 - c * .55), 0.0), (min(.98, .92 - c * .45), 1.0)], n1.outputs[0])
        n2 = N.new('ShaderNodeTexNoise')
        n2.inputs['Scale'].default_value = 1.9
        n2.inputs['Detail'].default_value = 7
        K.new(mp.outputs[0], n2.inputs[0])
        ccol = M.ramp(nt, [(.34, k['cd']), (.66, k['cl'])], n2.outputs[0])
        cg = N.new('ShaderNodeMix')
        cg.data_type = 'RGBA'
        cg.blend_type = 'ADD'
        K.new(gl, cg.inputs[0])
        K.new(ccol, cg.inputs[6])
        cg.inputs[7].default_value = tuple(M.lin(k['glow']) * .55) + (1,)
        fade = M.ramp(nt, [(0, 0.0), (.02, .35), (.12, 1.0)], sp.outputs[2])
        md = N.new('ShaderNodeMath')
        md.operation = 'MULTIPLY'
        K.new(dens, md.inputs[0])
        K.new(fade, md.inputs[1])
        m2 = N.new('ShaderNodeMix')
        m2.data_type = 'RGBA'
        K.new(md.outputs[0], m2.inputs[0])
        K.new(m1.outputs[2], m2.inputs[6])
        K.new(cg.outputs[2], m2.inputs[7])
        last = m2.outputs[2]
        if k['stars']:
            v = N.new('ShaderNodeTexVoronoi')
            v.inputs['Scale'].default_value = 95
            K.new(tc.outputs['Generated'], v.inputs[0])
            st = M.ramp(nt, [(0, 1.0), (.018, .85), (.05, 0.0)], v.outputs['Distance'])
            vv = N.new('ShaderNodeSeparateColor')
            K.new(v.outputs['Color'], vv.inputs[0])
            br = M.ramp(nt, [(.55, 0.0), (1, 1.0)], vv.outputs[0])
            inv = N.new('ShaderNodeMath')
            inv.operation = 'SUBTRACT'
            inv.inputs[0].default_value = 1
            K.new(md.outputs[0], inv.inputs[1])
            x = st
            for y in (br, inv.outputs[0], M.ramp(nt, [(.02, 0.0), (.25, 1.0)], sp.outputs[2])):
                mu = N.new('ShaderNodeMath')
                mu.operation = 'MULTIPLY'
                K.new(x, mu.inputs[0])
                K.new(y, mu.inputs[1])
                x = mu.outputs[0]
            m3 = N.new('ShaderNodeMix')
            m3.data_type = 'RGBA'
            m3.blend_type = 'ADD'
            m3.clamp_result = False
            K.new(x, m3.inputs[0])
            K.new(last, m3.inputs[6])
            s = 2.6 * k['stars']
            m3.inputs[7].default_value = (s, s * 1.05, s * 1.2, 1)
            last = m3.outputs[2]
        if bake:
            last, ccol = self._bake(nt, bg, last, ccol, kind)
        # lampo: schiarisce le nuvole
        fl = N.new('ShaderNodeMix')
        fl.data_type = 'RGBA'
        fl.blend_type = 'ADD'
        fl.clamp_result = False
        fl.inputs[0].default_value = 0
        K.new(last, fl.inputs[6])
        K.new(ccol, fl.inputs[7])
        self.flash_mix = fl
        K.new(fl.outputs[2], bg.inputs[0])
        w.cycles.sampling_method = 'MANUAL'
        w.cycles.sample_map_resolution = 256
        # sole o luna
        col, force, _ = k['sun']
        l = bpy.data.lights.new('sole', 'SUN')
        l.color, l.energy, l.angle = col, force, .06
        self.sun = bpy.data.objects.new('sole', l)
        sc.collection.objects.link(self.sun)
        self.aim(self.sun, d)
        self.force = force
        l = bpy.data.lights.new('lampo', 'SUN')
        l.color, l.energy, l.angle = (.72, .84, 1), 0, .12
        self.bolt = bpy.data.objects.new('lampo', l)
        sc.collection.objects.link(self.bolt)
        self.aim(self.bolt, norm(np.array([-.45, .75, .55])))

    def _bake(self, nt, bg, sky, clouds, kind):
        """cielo e nuvole disegnati una volta sola su un'immagine panoramica: il rendering è molto più veloce"""
        CACHE.mkdir(parents=True, exist_ok=True)
        key = hashlib.sha1(json.dumps([self.k, self.dir.round(4).tolist(), 'v2'], default=str).encode()).hexdigest()[:10]
        sc = bpy.context.scene
        out = []
        N, K = nt.nodes, nt.links
        for name, sock in (('cielo', sky), ('nuvole', clouds)):
            fn = CACHE / f'{kind}-{key}-{name}.exr'
            if not fn.exists():
                K.new(sock, bg.inputs[0])
                pw = bg.inputs[1].default_value
                bg.inputs[1].default_value = 1
                r, c = sc.render, sc.cycles
                keep = (r.engine, r.resolution_x, r.resolution_y, c.samples, c.use_denoising, r.filepath, sc.camera, r.image_settings.file_format, sc.view_settings.view_transform)
                cam = bpy.data.cameras.new('pano')
                cam.type = 'PANO'
                cam.panorama_type = 'EQUIRECTANGULAR'
                o = bpy.data.objects.new('pano', cam)
                sc.collection.objects.link(o)
                o.rotation_euler = (np.pi / 2, 0, -np.pi / 2)
                hidden = [x for x in sc.objects if x.type not in ('CAMERA',) and not x.hide_render]
                for x in hidden:
                    x.hide_render = True
                r.engine, r.resolution_x, r.resolution_y, c.samples, c.use_denoising, r.filepath, sc.camera = 'CYCLES', 3072, 1536, 4, False, str(fn), o
                r.image_settings.file_format = 'OPEN_EXR'
                r.image_settings.color_depth = '16'
                bpy.ops.render.render(write_still=True)
                r.engine, r.resolution_x, r.resolution_y, c.samples, c.use_denoising, r.filepath, sc.camera = keep[:7]
                r.image_settings.file_format = keep[7]
                for x in hidden:
                    x.hide_render = False
                bpy.data.objects.remove(o)
                bg.inputs[1].default_value = pw
            e = N.new('ShaderNodeTexEnvironment')
            e.image = bpy.data.images.load(str(fn))
            tc = N.new('ShaderNodeTexCoord')
            m = N.new('ShaderNodeMapping')
            K.new(tc.outputs['Generated'], m.inputs[0])
            K.new(m.outputs[0], e.inputs[0])
            self.turn = getattr(self, 'turn', []) + [m]
            out.append(e.outputs[0])
        for l in list(bg.inputs[0].links):
            K.remove(l)
        return out

    @staticmethod
    def aim(ob, d):
        ob.rotation_euler = mathutils.Vector(np.asarray(d).tolist()).to_track_quat('Z', 'Y').to_euler()

    def update(self, t, flash=0.0, drift=(.012, .004)):
        self.move.inputs['Location'].default_value = (t * drift[0], t * drift[1], 0)
        for m in getattr(self, 'turn', []):
            m.inputs['Rotation'].default_value = (0, 0, t * drift[0] * .12)
        self.flash_mix.inputs[0].default_value = min(1, flash) * .9
        self.bolt.data.energy = 7.5 * flash

    @property
    def haze(self):
        return self.k['low']


def hills(sky: Sky, dist=2600.0, height=330.0, seed=5, gap=(.0, .0), color='#6b5a48', haze_dist=2100.0, green=.3):
    """colline attorno al lago: due file di creste"""
    out = []
    rng = np.random.default_rng(seed)
    for row in range(2):
        n, m = 420, 12
        th = np.linspace(-np.pi, np.pi, n)
        h = np.zeros(n)
        for f in range(2, 42):
            h += rng.normal() / f ** 1.15 * np.sin(f * th + rng.random() * 7)
        h = (h - h.min()) / (h.max() - h.min())
        R = dist * (1 + .55 * row)
        H = height * (.55 + .75 * row) * (.25 + .75 * h)
        a = np.linspace(0, 1, m)
        P = np.zeros((n, m, 3))
        for j in range(m):
            wob = 1 + .05 * np.sin(th * 23 + j) * a[j]
            P[:, j, 0] = np.cos(th) * R * (1 + .25 * a[j]) * wob
            P[:, j, 1] = np.sin(th) * R * (1 + .25 * a[j]) * wob
            P[:, j, 2] = H * a[j] ** .8 * (1 + .10 * np.sin(th * 61 + 3 * j)) - 3
        f = [[i * m + j, i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j] for i in range(n - 1) for j in range(m - 1)]
        mt, nt, b = M.new(f'colline{row}', Roughness=1.0)
        tn = nt.nodes.new('ShaderNodeTexNoise')
        tn.inputs['Scale'].default_value = .008
        tn.inputs['Detail'].default_value = 8
        g = nt.nodes.new('ShaderNodeNewGeometry')
        nt.links.new(g.outputs['Position'], tn.inputs[0])
        nt.links.new(M.ramp(nt, [(.35, '#4a4a34'), (.65, color)], tn.outputs[0]), b.inputs['Base Color'])
        add_haze(mt, sky.haze, haze_dist, sky.k['power'] * .9)
        from .actor import mesh_object
        out.append(mesh_object(f'colline{row}', P.reshape(-1, 3), f, mt))
    return out
