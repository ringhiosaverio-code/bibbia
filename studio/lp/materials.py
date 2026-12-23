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


def rest(nt):
    """coordinate del modello a riposo: la trama resta attaccata alla superficie quando si muove"""
    a = nt.nodes.new('ShaderNodeAttribute')
    a.attribute_name = 'riposo'
    return a.outputs['Vector']


def skin(name='pelle', sss=.14):
    m, nt, b = new(name, Roughness=.52)
    q = rest(nt)
    a = nt.nodes.new('ShaderNodeVertexColor')
    a.layer_name = 'Col'
    n = nt.nodes.new('ShaderNodeTexNoise')
    nt.links.new(q, n.inputs[0])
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
    nt.links.new(q, f.inputs[0])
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
    b.inputs['Coat Weight'].default_value = .45
    b.inputs['Coat Roughness'].default_value = .02
    b.inputs['Specular IOR Level'].default_value = .30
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
    col = ramp(nt, [(0, '#040302'), (.205, '#040302'), (.235, h(.55)), (.36, h(1.25)), (.44, h(1.0)), (.50, h(.38)), (.525, '#57463b'), (.56, '#c6b9ac'), (1, '#b7a598')], d.outputs[0])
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


def cloth(color, name='stoffa', sheen=.25, rough=.92, wrinkle=1.0, slub=1.0, hem=True):
    """lino/lana: tinta irregolare, fili più grossi (fiammature), pieghe fini, orlo cucito"""
    m, nt, b = new(name, Roughness=rough)
    N, K = nt.nodes, nt.links
    c0 = lin(color)
    q = rest(nt)

    def noise(scale, detail, stretch=None, rough_=.5):
        n = N.new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value, n.inputs['Detail'].default_value, n.inputs['Roughness'].default_value = scale, detail, rough_
        if stretch:
            mp = N.new('ShaderNodeVectorMath')
            mp.operation = 'MULTIPLY'
            mp.inputs[1].default_value = stretch
            K.new(q, mp.inputs[0])
            K.new(mp.outputs[0], n.inputs[0])
        else:
            K.new(q, n.inputs[0])
        return n.outputs[0]

    def math(op, a, v):
        x = N.new('ShaderNodeMath')
        x.operation = op
        for k, y in enumerate((a, v)):
            if isinstance(y, (int, float)):
                x.inputs[k].default_value = y
            else:
                K.new(y, x.inputs[k])
        return x.outputs[0]
    big = noise(5.5, 4)
    warp = noise(1.0, 2, (260, 260, 16))               # fili verticali
    weft = noise(1.0, 2, (14, 14, 230))                # fili orizzontali
    threads = math('ADD', warp, weft)                  # ~1 in media
    r = N.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = .3, .72
    r.color_ramp.elements[0].color = (*(c0 * .80), 1)
    r.color_ramp.elements[1].color = (*np.clip(c0 * 1.12, 0, 1), 1)
    K.new(math('ADD', big, math('MULTIPLY', math('SUBTRACT', threads, 1.0), .42 * slub)), r.inputs[0])
    out = r.outputs[0]
    fine = noise(1.0, 3, (34, 34, 15), .55)             # piegoline cadenti
    height = math('ADD', math('MULTIPLY', fine, 1.0 * wrinkle), math('MULTIPLY', threads, .10 * slub))
    if hem:
        a = N.new('ShaderNodeAttribute')
        a.attribute_name = 'orlo'
        k = ramp(nt, [(0, .86), (.30, .96), (.40, .55), (.47, .60), (.56, 1.0)], math('MULTIPLY', a.outputs['Fac'], 30.0))
        mx = N.new('ShaderNodeMix')
        mx.data_type, mx.blend_type = 'RGBA', 'MULTIPLY'
        mx.inputs[0].default_value = 1
        K.new(out, mx.inputs[6])
        K.new(k, mx.inputs[7])
        out = mx.outputs[2]
        height = math('ADD', height, math('MULTIPLY', k, .35))
    K.new(out, b.inputs['Base Color'])
    b.inputs['Sheen Weight'].default_value = sheen
    b.inputs['Sheen Roughness'].default_value = .5
    b.inputs['Specular IOR Level'].default_value = .2
    bump = N.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = .55
    bump.inputs['Distance'].default_value = .010
    K.new(height, bump.inputs['Height'])
    K.new(bump.outputs[0], b.inputs['Normal'])
    return m
