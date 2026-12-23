"""Impostazioni di rendering e luci (Cycles su processore, con riduzione del rumore Open Image Denoise)."""
import bpy
import mathutils
import numpy as np


def setup_cycles(samples=8, w=960, h=540, world=None, look='AgX - Medium High Contrast', exposure=0.0, quality='FAST'):
    sc = bpy.context.scene
    r, c = sc.render, sc.cycles
    r.engine = 'CYCLES'
    r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100
    r.use_persistent_data = True
    c.samples = samples
    c.use_adaptive_sampling = False
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces = 4, 2, 2
    c.transmission_bounces, c.transparent_max_bounces, c.volume_bounces = 3, 6, 0
    c.caustics_reflective = c.caustics_refractive = False
    c.sample_clamp_indirect = 3
    c.sample_clamp_direct = 6
    c.use_denoising = True
    c.denoiser = 'OPENIMAGEDENOISE'
    c.denoising_quality = quality
    c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'
    sc.cycles_curves.shape = 'RIBBONS'
    sc.cycles_curves.subdivisions = 2
    vs = sc.view_settings
    vs.view_transform = 'AgX'
    try:
        vs.look = look
    except TypeError:
        pass
    vs.exposure = exposure
    if world:
        wd = bpy.data.worlds.new('mondo')
        sc.world = wd
        wd.use_nodes = True
        b = wd.node_tree.nodes['Background']
        b.inputs[0].default_value = (*world[0], 1)
        b.inputs[1].default_value = world[1]
    return sc


def light_area(loc, size, power, color, target, name='luce'):
    l = bpy.data.lights.new(name, 'AREA')
    l.energy, l.size, l.color = power, size, color
    o = bpy.data.objects.new(name, l)
    o.location = loc
    o.rotation_euler = mathutils.Vector(np.array(target, float) - np.array(loc, float)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(o)
    return o
