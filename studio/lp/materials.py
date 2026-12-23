"""Materiali dei personaggi e degli abiti (Cycles)."""
import bpy
import numpy as np


def lin(h):
    """colore #rrggbb → valori lineari"""
    c = np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)


def rgba(h):
    return (*lin(h), 1.0)


def new(name, **k):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    for a, v in k.items():
        b.inputs[a.replace('_', ' ')].default_value = v
    return m, m.node_tree, b


def ramp(nt, stops, src, interp='LINEAR'):
    r = nt.nodes.new('ShaderNodeValToRGB')
    e = r.color_ramp
    e.interpolation = interp
    while len(e.elements) < len(stops):
        e.elements.new(.5)
    for el, (p, c) in zip(e.elements, stops):
        el.position = p
        el.color = rgba(c) if isinstance(c, str) else (c, c, c, 1)
    nt.links.new(src, r.inputs[0])
    return r.outputs[0]


def skin(name='pelle', sss=.14):
    m, nt, b = new(name, Roughness=.52)
    a = nt.nodes.new('ShaderNodeVertexColor')
    a.layer_name = 'Col'
    n = nt.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value = 34
    n.inputs['Detail'].default_value = 4
    mix = nt.nodes.new('ShaderNodeMix')
    mix.data_type = 'RGBA'
    mix.blend_type = 'SOFT_LIGHT'
    mix.inputs[0].default_value = .22
    nt.links.new(a.outputs[0], mix.inputs[6])
    nt.links.new(n.outputs[0], mix.inputs[7])
    nt.links.new(mix.outputs[2], b.inputs['Base Color'])
    b.inputs['Subsurface Weight'].default_value = sss
    b.inputs['Subsurface Radius'].default_value = (1, .34, .18)
    b.inputs['Subsurface Scale'].default_value = .010
    b.inputs['Specular IOR Level'].default_value = .38
    f = nt.nodes.new('ShaderNodeTexNoise')
    f.inputs['Scale'].default_value = 420
    bump = nt.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = .035
    bump.inputs['Distance'].default_value = .002
    nt.links.new(f.outputs[0], bump.inputs['Height'])
    nt.links.new(bump.outputs[0], b.inputs['Normal'])
    return m


def eye(iris='#6b4423', radius=.016, name='occhio'):
    """iride e pupilla disegnate attorno all'asse di sguardo (-Y dell'oggetto)"""
    m, nt, b = new(name, Roughness=.14)
    b.inputs['Coat Weight'].default_value = 1
    b.inputs['Coat Roughness'].default_value = .02
    b.inputs['Specular IOR Level'].default_value = .5
    tc = nt.nodes.new('ShaderNodeTexCoord')
    s = nt.nodes.new('ShaderNodeSeparateXYZ')
    c = nt.nodes.new('ShaderNodeCombineXYZ')
    nt.links.new(tc.outputs['Object'], s.inputs[0])
    nt.links.new(s.outputs[0], c.inputs[0])
    nt.links.new(s.outputs[2], c.inputs[2])
    ln = nt.nodes.new('ShaderNodeVectorMath')
    ln.operation = 'LENGTH'
    nt.links.new(c.outputs[0], ln.inputs[0])
    d = nt.nodes.new('ShaderNodeMath')
    d.operation = 'DIVIDE'
    d.inputs[1].default_value = radius
    nt.links.new(ln.outputs['Value'], d.inputs[0])
    base = np.array([int(iris[i:i + 2], 16) for i in (1, 3, 5)])
    h = lambda k: '#' + ''.join(f'{int(np.clip(v * k, 0, 255)):02x}' for v in base)
    col = ramp(nt, [(0, '#040302'), (.205, '#040302'), (.235, h(.55)), (.36, h(1.25)), (.44, h(1.0)), (.50, h(.38)), (.525, '#5e4c40'), (.56, '#e8dfd4'), (1, '#dccabd')], d.outputs[0])
    nt.links.new(col, b.inputs['Base Color'])
    return m


def hair(dark, light, name='capelli', grey=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    i = nt.nodes.new('ShaderNodeHairInfo')
    stops = [(0, dark), (1 - grey * .9, light)] + ([(1, '#b9b2a8')] if grey else [])
    nt.links.new(ramp(nt, stops, i.outputs['Random']), b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .46
    b.inputs['Specular IOR Level'].default_value = .5
    return m


def cloth(color, name='stoffa', weave=1400, dark=None, sheen=.25, rough=.92):
    """lino/lana: trama sottile, leggere differenze di tinta, bordi appena più chiari"""
    m, nt, b = new(name, Roughness=rough)
    c0 = lin(color)
    n = nt.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value = 5.5
    n.inputs['Detail'].default_value = 6
    r = nt.nodes.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = .3, .72
    r.color_ramp.elements[0].color = (*(c0 * .80), 1)
    r.color_ramp.elements[1].color = (*np.clip(c0 * 1.12, 0, 1), 1)
    nt.links.new(n.outputs[0], r.inputs[0])
    nt.links.new(r.outputs[0], b.inputs['Base Color'])
    b.inputs['Sheen Weight'].default_value = sheen
    b.inputs['Sheen Roughness'].default_value = .5
    b.inputs['Specular IOR Level'].default_value = .2
    tc = nt.nodes.new('ShaderNodeTexCoord')
    w = [nt.nodes.new('ShaderNodeTexWave') for _ in range(2)]
    for k, x in enumerate(w):
        x.bands_direction = 'Z' if k else 'X'
        x.inputs['Scale'].default_value = weave / 10
        x.inputs['Distortion'].default_value = 1.2
        nt.links.new(tc.outputs['Object'], x.inputs[0])
    ad = nt.nodes.new('ShaderNodeMath')
    ad.operation = 'ADD'
    nt.links.new(w[0].outputs[1], ad.inputs[0])
    nt.links.new(w[1].outputs[1], ad.inputs[1])
    bump = nt.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = .10
    bump.inputs['Distance'].default_value = .0015
    nt.links.new(ad.outputs[0], bump.inputs['Height'])
    nt.links.new(bump.outputs[0], b.inputs['Normal'])
    return m
