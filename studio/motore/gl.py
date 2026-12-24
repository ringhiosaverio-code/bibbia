"""
Il disegno: un fotogramma in circa mezzo secondo su un solo processore, senza scheda grafica (OpenGL in software, Mesa llvmpipe).
Luce differita: prima forme e colori, poi luci e ombre, contorni a inchiostro, acqua e particelle, infine lo sviluppo (bagliori, fuoco, colore).
"""
import os

os.environ.setdefault('LP_NUM_THREADS', '1')
os.environ.setdefault('GALLIUM_DRIVER', 'llvmpipe')
from pathlib import Path  # noqa: E402

import moderngl  # noqa: E402
import numpy as np  # noqa: E402

HERE = Path(__file__).resolve().parent
SH = HERE / 'shader'
MAXL = 4


def lin(h):
    """colore #rrggbb → valori lineari"""
    if not isinstance(h, str):
        return np.asarray(h, float)
    c = np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)


def norm(a):
    a = np.asarray(a, float)
    return a / (np.linalg.norm(a, axis=-1, keepdims=True) + 1e-12)


def persp(lens, aspect, near, far, sensor=36.0):
    """ottica in millimetri come in una macchina da presa vera (sensore largo 36 mm)"""
    f = lens / sensor * 2
    M = np.zeros((4, 4))
    M[0, 0], M[1, 1] = f, f * aspect
    M[2, 2], M[2, 3] = -(far + near) / (far - near), -2 * far * near / (far - near)
    M[3, 2] = -1
    return M


def ortho(rx, ry, near, far):
    M = np.eye(4)
    M[0, 0], M[1, 1], M[2, 2], M[2, 3] = 1 / rx, 1 / ry, -2 / (far - near), -(far + near) / (far - near)
    return M


def view(p, q, up=(0, 0, 1.0), roll=0.0):
    p, q = np.asarray(p, float), np.asarray(q, float)
    z = norm(p - q)
    if abs(np.dot(z, norm(up))) > .999:
        up = (0, 1.0, 0)
    x = norm(np.cross(up, z))
    y = np.cross(z, x)
    if roll:
        r = np.radians(roll)
        x, y = x * np.cos(r) + y * np.sin(r), y * np.cos(r) - x * np.sin(r)
    M = np.eye(4)
    M[:3, :3] = np.stack([x, y, z])
    M[:3, 3] = -M[:3, :3] @ p
    return M


FMT = [('in_pos', '3f'), ('in_nrm', '3f')]
FIX = [('in_col', '4f1'), ('in_tex', '3f'), ('in_par', '4f1')]


class Mesh:
    """una maglia nella memoria del disegnatore; dinamica = posizioni e normali aggiornate a ogni fotogramma"""

    def __init__(self, gl, prog, v, n, tri, col, tex=None, par=None, inst=None, uni=None, shadow=True, group='mobile', cull=None, name='', una=False, vert='maglia'):
        self.una, self.vert = una, vert
        self.gl, self.name, self.uni, self.shadow, self.group = gl, name, dict(uni or {}), shadow, group
        c = gl.ctx
        v, n = np.asarray(v, np.float32), np.asarray(n, np.float32)
        self.count, self.prog = np.asarray(tri).size, prog
        col = np.asarray(col, float)
        if col.ndim == 1:
            col = np.tile(col, (len(v), 1))
        if col.shape[1] == 3:
            col = np.concatenate([col, np.ones((len(v), 1))], 1)
        c8 = np.concatenate([np.sqrt(np.clip(col[:, :3], 0, 1)), np.clip(col[:, 3:4], 0, 1)], 1)
        tex = v if tex is None else np.asarray(tex, np.float32)
        par = np.zeros((len(v), 4)) if par is None else np.asarray(par, float)
        if par.ndim == 1:
            par = np.tile(par, (len(v), 1))
        fix = np.zeros(len(v), dtype=[('c', 'u1', 4), ('t', 'f4', 3), ('p', 'u1', 4)])
        fix['c'], fix['t'], fix['p'] = (c8 * 255 + .5).astype(np.uint8), tex, (np.clip(par, 0, 1) * 255 + .5).astype(np.uint8)
        self.dyn = np.concatenate([v, n], 1).astype(np.float32)
        self.vbo = c.buffer(self.dyn.tobytes(), dynamic=True)
        self.fbo = c.buffer(fix.tobytes())
        self.ibo = c.buffer(np.asarray(tri, np.uint32).ravel().tobytes())
        self.inst = None
        self.n = 1
        if inst is not None:
            inst = np.asarray(inst, np.float32).reshape(-1, 16)
            self.n = len(inst)
            self.inst = c.buffer(inst.tobytes())
        self.vao, self.svao = None, None
        self.giro, self.M, self.mz = 0, None, None         # quante volte si è mossa; copie; memoria per i fotogrammi in mezzo
        c0 = self.copie = None
        if cull is None:
            c0 = v.mean(0)
            r = float(np.linalg.norm(v - c0, axis=1).max())
            cull = (c0, r) if inst is None else None
            if inst is not None and self.n > 3:       # copie: a ogni fotogramma si disegnano solo quelle inquadrate, dalla più vicina
                A = inst[:, :12].reshape(-1, 3, 4)
                self.copie = (inst, A[:, :, :3] @ c0 + A[:, :, 3], np.linalg.norm(A[:, :, :3], axis=1).max(1) * r * 1.08 + .02)
                self.viste = c.buffer(reserve=inst.nbytes, dynamic=True)
        self.c0 = c0
        self.sphere = cull or None
        self.moving = cull is False
        self.visible = True

    def _vao(self, prog, shadow=False):
        c = self.gl.ctx
        L = [(self.vbo, '3f 3x4' if shadow else '3f 3f', *(['in_pos'] if shadow else ['in_pos', 'in_nrm']))]
        if not shadow:
            names = [m for m in ('in_col', 'in_tex', 'in_par')]
            L.append((self.fbo, '4f1 3f 4f1', *names))
        if self.inst is not None:
            L.append((self.inst if self.copie is None else self.viste, '4f 4f 4f 4f/i', 'in_m0', 'in_m1', 'in_m2', 'in_tint') if not shadow else (self.inst, '4f 4f 4f 4x4/i', 'in_m0', 'in_m1', 'in_m2'))
        return c.vertex_array(prog, L, self.ibo, index_element_size=4, skip_errors=True)

    def inquadrate(self, planes, eye, px):
        """mette in memoria le copie visibili, in ordine di distanza; px = pixel di un metro visto da un metro"""
        inst, C, r = self.copie
        d = np.linalg.norm(C - eye, axis=1)
        ok = (C @ planes[:, :3].T + planes[:, 3] > -r[:, None]).all(1) & (r * px > .9 * np.maximum(d - r, .01))
        i = np.flatnonzero(ok)
        if len(i):
            i = i[np.argsort(d[i] - r[i])]
            self.viste.write(inst[i].tobytes())
        return len(i)

    def sposta(self, M):
        """nuove posizioni delle copie"""
        M = np.array(M, np.float32).reshape(-1, 16)
        self.inst.write(M.tobytes())
        self.M, self.giro = M, self.giro + 1
        if self.copie is not None:
            A = M[:, :12].reshape(-1, 3, 4)
            self.copie = (M, A[:, :, :3] @ self.c0 + A[:, :, 3], self.copie[2])

    def update(self, v, n):
        self.giro += 1
        self.dyn[:, :3], self.dyn[:, 3:] = v, n
        self.vbo.write(self.dyn)
        if self.moving:
            a, b = v.min(0), v.max(0)
            self.sphere = ((a + b) / 2, float(np.linalg.norm(b - a)) / 2)

    def release(self):
        for b in (self.vao, self.svao, self.vbo, self.fbo, self.ibo, self.inst, getattr(self, 'viste', None), *(self.mz or {}).get('buf', ()), (self.mz or {}).get('vao')):
            if b is not None:
                b.release()


class GL:
    def __init__(self, W=1280, H=720, ss=1.25, shadow=2048, still=3072):
        self.ctx = c = moderngl.create_standalone_context(backend='egl', require=430)
        self.common = (SH / 'comune.glsl').read_text()
        self.programs = {}
        self.ubo = c.buffer(reserve=16 * 64, dynamic=True)
        self.ubo.bind_to_uniform_block(0)
        self.formati = {}
        self.formato('pieno', W, H, ss)
        # --- ombre: una mappa per ciò che si muove, una (fatta una volta sola) per ciò che sta fermo ---
        self.sm = []
        for s in (shadow, still):
            t = c.depth_texture((s, s))
            t.compare_func = '<='
            t.filter = (moderngl.LINEAR, moderngl.LINEAR)
            t.repeat_x = t.repeat_y = False
            self.sm.append((t, c.framebuffer(depth_attachment=t), s))
        self.sm_still = False
        self.noise = self._noise()
        self.sky = c.texture((1024, 512), 4, dtype='f2')
        self.sky.repeat_x, self.sky.repeat_y = True, False
        self.skyf = c.framebuffer([self.sky])
        q = np.array([-1, -1, 3, -1, -1, 3], np.float32)
        self.tri = c.buffer(q.tobytes())
        self.quads = {}
        self.items = []

    def formato(self, nome, W=None, H=None, ss=1.0):
        """cambia le dimensioni del fotogramma: 'pieno' per il cartone, 'prova' per i controlli veloci"""
        K = ('W', 'H', 'w', 'h', 'g0', 'g1', 'zt', 'gbuf', 'hdr', 'lit', 'litz', 'aow', 'aoh', 'ao0', 'ao1', 'aof', 'aof1', 'out', 'outf', 'b', 'bf', 'dof0', 'dof1', 'doff', 'doff1')
        if nome in self.formati:
            self.__dict__.update(self.formati[nome])
            return self
        c = self.ctx
        self.W, self.H = W, H
        self.w, self.h = w, h = int(round(W * ss / 2)) * 2, int(round(H * ss / 2)) * 2
        T = lambda s, k, d: c.texture(s, k, dtype=d)
        self.g0, self.g1 = T((w, h), 4, 'f1'), T((w, h), 4, 'f2')
        self.zt = c.depth_texture((w, h))
        self.zt.compare_func = ''
        self.zt.filter = (moderngl.NEAREST, moderngl.NEAREST)
        for x in (self.g0, self.g1):
            x.filter = (moderngl.NEAREST, moderngl.NEAREST)
        self.gbuf = c.framebuffer([self.g0, self.g1], self.zt)
        self.hdr = T((w, h), 4, 'f2')
        self.lit = c.framebuffer([self.hdr])
        self.litz = c.framebuffer([self.hdr], self.zt)
        self.aow, self.aoh = w // 2, h // 2
        self.ao0, self.ao1 = T((self.aow, self.aoh), 2, 'f2'), T((self.aow, self.aoh), 2, 'f2')
        self.aof, self.aof1 = c.framebuffer([self.ao0]), c.framebuffer([self.ao1])
        self.ao0.filter = self.ao1.filter = (moderngl.NEAREST, moderngl.NEAREST)
        self.out = T((W, H), 3, 'f1')
        self.outf = c.framebuffer([self.out])
        self.b = [T((max(1, W >> k), max(1, H >> k)), 4, 'f2') for k in (1, 2, 3, 4, 5)]
        self.bf = [c.framebuffer([x]) for x in self.b]
        self.dof0, self.dof1 = T((w // 2, h // 2), 4, 'f2'), T((w // 2, h // 2), 4, 'f2')
        self.doff, self.doff1 = c.framebuffer([self.dof0]), c.framebuffer([self.dof1])
        for x in [*self.b, self.hdr, self.dof0, self.dof1]:
            x.repeat_x = x.repeat_y = False
        self.formati[nome] = {k: self.__dict__[k] for k in K}
        return self

    def distanze(self):
        """la distanza dalla macchina di ogni punto dell'ultimo fotogramma (per i controlli)"""
        d = np.frombuffer(self.zt.read(alignment=1), np.float32).reshape(self.h, self.w)
        n, f = self.cam.get('near', .08), self.cam.get('far', 4000.0)
        return 2 * f * n / (f + n - (2 * d - 1) * (f - n))

    def su_schermo(self, p):
        """punti del mondo → colonna, riga (dal basso) in pixel interni, distanza"""
        p = np.atleast_2d(np.asarray(p, float))
        q = np.c_[p, np.ones(len(p))] @ self.VP.T
        w = np.where(np.abs(q[:, 3]) < 1e-6, 1e-6, q[:, 3])
        return (q[:, 0] / w * .5 + .5) * self.w, (q[:, 1] / w * .5 + .5) * self.h, q[:, 3]

    # --- programmi ---
    def program(self, frag, inst=False, vert='maglia', **defs):
        k = (frag, inst, vert, tuple(sorted(defs.items())))
        if k not in self.programs:
            d = ''.join(f'#define {a} {b}\n' for a, b in defs.items()) + ('#define COPIE\n' if inst else '')
            src = lambda f: '#version 430 core\n' + d + self.common + (SH / f).read_text().replace('#include materia', (SH / 'materia.glsl').read_text())
            p = self.ctx.program(vertex_shader=src(f'{vert}.vert'), fragment_shader=src(f'{frag}.frag'))
            for n in p:
                if isinstance(p[n], moderngl.UniformBlock):
                    p[n].binding = 0
            for i, n in enumerate(('T_noise', 'T_g0', 'T_g1', 'T_z', 'T_ao', 'T_sh0', 'T_sh1', 'T_sky', 'T_src', 'T_lut', 'T_b0', 'T_b1', 'T_b2', 'T_b3', 'T_dof', 'T_flat')):
                if n in p:
                    p[n].value = i
            self.programs[k] = p
        return self.programs[k]

    def full(self, frag, target, **uni):
        """passata a tutto schermo"""
        p = self.program(frag, vert='schermo')
        if frag not in self.quads:
            self.quads[frag] = self.ctx.vertex_array(p, [(self.tri, '2f', 'in_q')])
        for k, v in uni.items():
            if k in p:
                p[k].value = v if np.isscalar(v) else tuple(np.asarray(v).ravel().tolist())
        target.use()
        self.quads[frag].render(moderngl.TRIANGLES)

    def _noise(self, n=64):
        """quattro rumori ripetibili in una sola texture 3D, dal largo al fine"""
        f = HERE.parent / 'out' / 'rumore.npy'
        if not f.exists():
            f.parent.mkdir(parents=True, exist_ok=True)
            r = np.random.default_rng(7)
            k = np.fft.fftfreq(n) * n
            K = np.sqrt(k[:, None, None] ** 2 + k[None, :, None] ** 2 + k[None, None, :] ** 2)
            out = []
            for lo, p in ((1.5, 2.6), (4, 2.2), (9, 1.9), (18, 1.2)):
                w = np.where(K >= lo, 1 / np.maximum(K, 1e-6) ** p, 0) * np.exp(-(K / 26) ** 6)
                x = np.fft.ifftn(np.fft.fftn(r.normal(size=(n, n, n))) * w).real
                x = x / x.std()
                out.append(np.clip(.5 + x * .19, 0, 1))
            np.save(f, (np.stack(out, -1) * 255 + .5).astype(np.uint8))
        t = self.ctx.texture3d((n, n, n), 4, np.load(f).tobytes())
        t.repeat_x = t.repeat_y = t.repeat_z = True
        t.build_mipmaps()
        t.filter = (moderngl.LINEAR_MIPMAP_NEAREST, moderngl.LINEAR)
        # lo stesso rumore in piano, per i terreni (molto più svelto)
        f2 = f.with_name('rumore2.npy')
        if not f2.exists():
            m = 512
            r = np.random.default_rng(9)
            k = np.fft.fftfreq(m) * m
            K = np.sqrt(k[:, None] ** 2 + k[None, :] ** 2)
            out = []
            for lo, p in ((1.5, 1.9), (6, 1.7), (22, 1.5), (60, 1.0)):
                w = np.where(K >= lo, 1 / np.maximum(K, 1e-6) ** p, 0) * np.exp(-(K / 200) ** 6)
                x = np.fft.ifft2(np.fft.fft2(r.normal(size=(m, m))) * w).real
                out.append(np.clip(.5 + x / x.std() * .19, 0, 1))
            np.save(f2, (np.stack(out, -1) * 255 + .5).astype(np.uint8))
        q = self.ctx.texture((512, 512), 4, np.load(f2).tobytes())
        q.build_mipmaps()
        q.filter = (moderngl.LINEAR_MIPMAP_NEAREST, moderngl.LINEAR)
        self.noise2 = q
        return t

    # --- scena ---
    def mesh(self, mat, v, n, tri, col, inst=None, **k):
        m = Mesh(self, (mat, inst is not None), v, n, tri, col, inst=inst, **k)
        self.items.append(m)
        if m.group == 'fermo':
            self.sm_still = False
        return m

    def drop(self, m):
        if m in self.items:                                       # una scena rimasta a metà si smonta senza trascinare le altre
            self.items.remove(m)
            m.release()

    def clear(self):
        for m in self.items:
            m.release()
        self.items = []
        self.sm_still = False

    def _draw(self, items, prog_of, shadow=False, planes=None, eye=None, px=1000.0):
        for m in items:
            copie = m.n
            if planes is not None and m.sphere is not None:
                c, r = m.sphere
                if (planes[:, :3] @ c + planes[:, 3] < -r).any():
                    continue
            elif planes is not None and m.copie is not None:
                copie = m.inquadrate(planes, eye, px)
                if not copie:
                    continue
            if m.una and not shadow:             # superfici che si vedono da una parte sola (la quarta parete)
                self.ctx.enable(moderngl.CULL_FACE)
            key = 'svao' if shadow else 'vao'
            if getattr(m, key) is None:
                setattr(m, key, m._vao(prog_of(m), shadow))
            if not shadow:
                p = prog_of(m)
                for k, x in m.uni.items():
                    if k in p:
                        if np.ndim(x) == 2:
                            p[k].write(np.asarray(x, np.float32).tobytes())
                        else:
                            p[k].value = x if np.isscalar(x) else tuple(np.asarray(x, float).ravel().tolist())
            getattr(m, key).render(moderngl.TRIANGLES, vertices=getattr(m, 'show', None) or -1, instances=copie)
            if m.una and not shadow:
                self.ctx.disable(moderngl.CULL_FACE)

    def particelle(self, c, s, k):
        """c: centro + tipo; s: larghezza, altezza, rotazione, fase; k: colore + forza. Da chiamare dentro extra"""
        a = np.concatenate([np.asarray(x, np.float32).reshape(-1, 4) for x in (c, s, k)], 1)
        if not len(a):
            return
        p = self.program('particelle', vert='particelle')
        if not hasattr(self, 'pq'):
            self.pq = self.ctx.buffer(np.array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1], np.float32).tobytes())
            self.pb = self.ctx.buffer(reserve=48 * 6000, dynamic=True)
            self.pv = self.ctx.vertex_array(p, [(self.pq, '2f', 'in_q'), (self.pb, '4f 4f 4f/i', 'in_c', 'in_s', 'in_k')], skip_errors=True)
        a = a[:6000]
        self.pb.write(a.astype(np.float32).tobytes())
        self.zt.use(3)
        self.pv.render(moderngl.TRIANGLES, instances=len(a))

    def shadows(self, d, focus, r_mob, r_still, depth=60.0, spot=None):
        """matrici delle due mappe d'ombra e loro disegno. spot = (posizione, apertura) per una lampada"""
        c = self.ctx
        M = []
        for k, (r, foc) in enumerate(((r_mob, focus[0]), (r_still, focus[1]))):
            if spot is None:
                s = self.sm[k][2]
                V = view(np.asarray(foc) + d * depth, foc)
                # la mappa si muove a passi interi: le ombre non tremano
                q = V[:3, :3] @ np.asarray(foc, float)
                st = 2 * r / s
                V[:2, 3] += (np.round(q[:2] / st) * st - q[:2]) * -1 * 0
                P = ortho(r, r, .1, depth * 2.2)
            else:
                V = view(spot[0], foc)
                P = persp(36 / 2 / np.tan(np.radians(spot[1] / 2)), 1.0, .12, 40)
            M.append(P @ V)
        c.enable_only(moderngl.DEPTH_TEST)
        c.polygon_offset = 1.6, 3.0
        for k, grp in enumerate(('mobile', 'fermo')):
            if grp == 'fermo' and self.sm_still is not False and np.allclose(self.sm_still, M[1]):
                continue
            self.sm[k][1].use()
            self.sm[k][1].clear(depth=1.0)
            for inst in (False, True):
                it = [m for m in self.items if m.shadow and m.visible and m.group == grp and (m.inst is not None) == inst]
                if it:
                    p = self.program('ombra', inst=inst, vert='ombra')
                    p['M'].write(M[k].T.astype(np.float32).tobytes())
                    self._draw(it, lambda m: p, shadow=True)
            if grp == 'fermo':
                self.sm_still = M[1].copy()
        c.polygon_offset = 0, 0
        return M

    def frame(self, cam, light, t=0.0, dof=None, look=None, water=None, extra=None, read=True):
        """
        cam: dict(at, to, lens, up, roll, near, far); light: dict(dir, color, up, down, shade, fog, rim, points, …)
        water: funzione chiamata dopo le luci; extra: particelle e bagliori
        """
        c = self.ctx
        asp = self.w / self.h
        near, far = cam.get('near', .08), cam.get('far', 4000.0)
        V = view(cam['at'], cam['to'], cam.get('up', (0, 0, 1.0)), cam.get('roll', 0))
        P = persp(cam.get('lens', 45), asp, near, far)
        VP = P @ V
        d = norm(light['dir'])
        M = self.shadows(d, light['focus'], light.get('r', 5.0), light.get('R', 30.0), spot=light.get('spot'))
        pts = list(light.get('points', ()))[:MAXL]
        pack = lambda *a: np.array([*np.asarray(a[0], float).ravel()[:3], *a[1:]], np.float32)
        z4 = np.zeros(4, np.float32)
        rows = [VP.T, np.linalg.inv(VP).T, M[0].T, M[1].T, V.T]
        vecs = [pack(cam['at'], t), pack(d, light.get('dark', 1.0)), pack(light['color'], light.get('soft', .55)), pack(light['up'], light.get('ao', 1.0)), pack(light['down'], light.get('skin', 1.0)),
                pack(light.get('fog', (0, 0, 0)), light.get('dens', 0.0)), pack(light.get('rim', (0, 0, 0)), light.get('rimw', 3.0)), pack(norm(light.get('rimd', (0, 1, .3))), light.get('line', .75)),
                pack((self.w, self.h, 1 / self.w), 1 / self.h), pack((near, far, light.get('fogh', 60.0)), light.get('flash', 0.0)), pack(light.get('shade', (.10, .12, .2)), light.get('spotk', 0.0)),
                pack(light.get('glow', (0, 0, 0)), len(pts)), pack(light.get('spot', ((0, 0, 0), 0))[0], light.get('sky', 1.0)), pack((light.get('skyturn', 0.0), light.get('indoor', 0.0), light.get('bend', 0.0)), light.get('wet', 0.0))]
        for k in range(MAXL):
            vecs.append(pack(pts[k]['at'], pts[k].get('r', 6.0)) if k < len(pts) else z4)
        for k in range(MAXL):
            vecs.append(pack(pts[k]['color'], 0) if k < len(pts) else z4)
        self.ubo.write(np.concatenate([np.concatenate([r.astype(np.float32).ravel() for r in rows]), np.concatenate(vecs)]).astype(np.float32).tobytes())
        self.VP, self.V, self.cam = VP, V, cam
        F = np.stack([VP[3] + VP[0], VP[3] - VP[0], VP[3] + VP[1], VP[3] - VP[1], VP[3] + VP[2]])
        F /= np.linalg.norm(F[:, :3], axis=1, keepdims=True)
        # 1. forme e colori
        self.noise.use(0)
        self.noise2.use(15)
        self.gbuf.use()
        self.gbuf.clear(0, 0, 0, 0, depth=1.0)
        c.enable_only(moderngl.DEPTH_TEST)
        vis = [m for m in self.items if m.visible and m.prog[0] is not None]
        eye = np.asarray(cam['at'], float)
        vis.sort(key=lambda m: 0 if m.group == 'mobile' else (np.linalg.norm(m.sphere[0] - eye) - m.sphere[1]) if m.sphere is not None else 40)
        self._draw(vis, lambda m: self.program(m.prog[0], inst=m.prog[1], vert=m.vert), planes=F, eye=eye, px=self.w * cam.get('lens', 45) / 36.0)
        # 2. ombra di contatto
        c.disable(moderngl.DEPTH_TEST)
        for i, x in enumerate((self.g0, self.g1, self.zt)):
            x.use(i + 1)
        self.full('contatto', self.aof)
        self.ao0.use(8)
        self.full('sfuma', self.aof1)
        self.ao1.use(4)
        self.sm[0][0].use(5)
        self.sm[1][0].use(6)
        self.sky.use(7)
        # 3. luci
        self.full('luce', self.lit)
        # 4. acqua, particelle, bagliori
        if water:
            water(self)
        if extra:
            c.enable(moderngl.BLEND)
            c.blend_func = moderngl.ONE, moderngl.ONE_MINUS_SRC_ALPHA
            self.lit.use()
            extra(self)
            c.disable(moderngl.BLEND)
        c.disable(moderngl.DEPTH_TEST)
        # 5. fuoco
        lk = dict(exposure=0.0, sat=1.0, tint=(1, 1, 1), glow=.065, vignette=.22, contrast=1.0, lift=0.0)
        lk.update(look or {})
        use_dof = 0.0
        if dof and dof[1]:
            f = cam.get('lens', 45) / 1000
            A = min(f / dof[1], .020)
            self.hdr.use(8)
            self.full('fuoco0', self.doff1, A=A * f / max(dof[0] - f, .05) / .036 * self.w * .5, D=float(dof[0]))
            self.dof1.use(8)
            self.full('fuoco', self.doff)
            use_dof = 1.0
        self.dof0.use(14)
        # 6. bagliori
        self.hdr.use(8)
        self.full('riduci', self.bf[0], first=1.0, thr=lk.get('thr', 1.0))
        for a, b in zip(range(4), range(1, 5)):
            self.b[a].use(8)
            self.full('riduci', self.bf[b], first=0.0, thr=0.0)
        for i in range(4):
            self.b[i + 1].use(10 + i)
        self.hdr.use(8)
        self.full('sviluppo', self.outf, exposure=lk['exposure'], sat=lk['sat'], tint=lk['tint'], glow=lk['glow'], vignette=lk['vignette'], contrast=lk['contrast'], lift=lk['lift'], dofk=use_dof,
                  focusD=float(dof[0]) if use_dof else 0.0, focusA=(min(cam.get('lens', 45) / 1000 / dof[1], .020) * cam.get('lens', 45) / 1000 / max(dof[0] - cam.get('lens', 45) / 1000, .05) / .036 * self.w * .5) if use_dof else 0.0, fade=lk.get('fade', 1.0))
        if not read:
            c.finish()
            return None
        a = np.frombuffer(self.outf.read(components=3, alignment=1), np.uint8).reshape(self.H, self.W, 3)
        return a[::-1]

    # --- fotogrammi in mezzo ---------------------------------------------------------------------------------------------
    def istante(self, cam, t, prima=None):
        """ricorda dov'è ogni cosa adesso (le posizioni si copiano solo se qualcosa si è mosso)"""
        V = view(cam['at'], cam['to'], cam.get('up', (0, 0, 1.0)), cam.get('roll', 0))
        VP = persp(cam.get('lens', 45), self.w / self.h, cam.get('near', .08), cam.get('far', 4000.0)) @ V
        pr = prima['forme'] if prima else {}
        F = {}
        for m in self.items:
            if m.visible and m.prog[0] is not None:
                e = pr.get(m)
                F[m] = e if e is not None and e[0] == m.giro else (m.giro, None if not m.giro else m.dyn.copy() if m.inst is None else m.M)
        return dict(VP=VP, t=t, forme=F, eye=np.asarray(cam['at'], float), lens=cam.get('lens', 45))

    def ricorda(self, q):
        """tiene da parte l'ultimo fotogramma disegnato (colori e distanze) insieme al suo istante"""
        c = self.ctx
        if not hasattr(self, 'memo'):
            self.memo = []
            for _ in range(2):
                a, d = c.texture((self.W, self.H), 3, dtype='f1'), c.texture((self.W, self.H), 2, dtype='f2')
                d.filter = (moderngl.NEAREST, moderngl.NEAREST)
                for x in (a, d):
                    x.repeat_x = x.repeat_y = False
                self.memo.append((a, d, c.framebuffer([a]), c.framebuffer([d])))
            x = c.texture((self.W, self.H), 3, dtype='f1')
            self.mezf = c.framebuffer([x], c.depth_renderbuffer((self.W, self.H)))
        k = self.quale = 1 - getattr(self, 'quale', 0)
        a, d, af, df = self.memo[k]
        c.copy_framebuffer(af, self.outf)
        c.disable(moderngl.DEPTH_TEST)
        self.zt.use(3)
        self.full('distanza', df)
        q['memo'] = (a, d)
        return q

    def mezzo(self, A, B, J):
        """il fotogramma dell'istante J, fra i due disegnati A e B: forme esatte, colori presi dai vicini"""
        c = self.ctx
        W = lambda M: M.T.astype(np.float32).tobytes()
        for i, x in enumerate((*A['memo'], *B['memo'])):
            x.use(20 + i)
        VP = J['VP']
        F = np.stack([VP[3] + VP[0], VP[3] - VP[0], VP[3] + VP[1], VP[3] - VP[1], VP[3] + VP[2]])
        F /= np.linalg.norm(F[:, :3], axis=1, keepdims=True)
        pronti = set()

        def prog(**k):
            p = self.program('moto', inst='COPIE' in k, vert='moto', **{a: b for a, b in k.items() if a != 'COPIE'})
            if p not in pronti:
                pronti.add(p)
                for n, v in (('V0', A['VP']), ('V1', VP), ('V2', B['VP']), ('I1', np.linalg.inv(VP))):
                    if n in p:
                        p[n].write(W(v))
                for n, v in (('T_c0', 20), ('T_d0', 21), ('T_c2', 22), ('T_d2', 23), ('quando', (J['t'] - A['t']) / max(B['t'] - A['t'], 1e-6)), ('T', (A['t'], J['t'], B['t']))):
                    if n in p:
                        p[n].value = v
            return p
        self.mezf.use()
        self.mezf.clear(0, 0, 0, 0, depth=1.0)
        c.enable_only(moderngl.DEPTH_TEST)
        eye, px = J['eye'], self.W * J['lens'] / 36.0
        L = sorted(J['forme'], key=lambda m: 0 if m.group == 'mobile' else (np.linalg.norm(m.sphere[0] - eye) - m.sphere[1]) if m.sphere is not None else 40)
        for m in L:
            e = J['forme'][m]
            n = m.n
            if m.sphere is not None and (F[:, :3] @ m.sphere[0] + F[:, 3] < -(m.sphere[1] * 1.15 + .15)).any():
                continue
            onde, mosse = m.vert == 'onde', m.inst is not None and m.M is not None
            if m.copie is not None and not mosse:
                n = m.inquadrate(F, eye, px)
                if not n:
                    continue
            if m.una:
                c.enable(moderngl.CULL_FACE)
            z = m.mz
            p = prog(ONDE=1) if onde else prog(MOSSE=1) if mosse else prog(COPIE=1) if m.inst is not None else prog()
            mossa = not onde and (m.inst is None and m.giro > 0 or mosse)
            if z is None or z['mossa'] != mossa:
                if z is not None:
                    z['vao'].release()
                z = m.mz = dict(mossa=mossa, buf=[], ora=[None] * 3)
                if onde:
                    a = [(m.vbo, '3f 3x4', 'in_pos'), (m.fbo, '4f1 3x4 4x1', 'in_col')]
                elif mosse:
                    z['buf'] = [c.buffer(reserve=m.inst.size, dynamic=True) for _ in range(3)]
                    a = [(m.vbo, '3f 3x4', 'in_pos'), *[(b, '4f 4f 4f 4x4/i', f'{x}0', f'{x}1', f'{x}2') for b, x in zip(z['buf'], 'abd')]]
                elif m.inst is not None:
                    a = [(m.vbo, '3f 3x4', 'in_pos'), (m.inst if m.copie is None else m.viste, '4f 4f 4f 4f/i', 'in_m0', 'in_m1', 'in_m2', 'in_tint')]
                else:
                    if mossa:
                        z['buf'] = [c.buffer(reserve=m.vbo.size, dynamic=True) for _ in range(3)]
                    a = [(b, '3f 3x4', f'p{i}') for i, b in enumerate(z['buf'] or [m.vbo] * 3)]
                z['vao'] = c.vertex_array(p, a, m.ibo, index_element_size=4, skip_errors=True)
            if mossa:
                for i, q in enumerate((A['forme'].get(m, e), e, B['forme'].get(m, e))):
                    if z['ora'][i] != q[0]:
                        z['buf'][i].write(q[1] if q[1] is not None else m.dyn if m.inst is None else m.M)
                        z['ora'][i] = q[0]
            if onde:
                for k in ('onda', 'mare'):
                    x = m.uni[k]
                    if np.ndim(x) == 2:
                        p[k].write(np.asarray(x, np.float32).tobytes())
                    else:
                        p[k].value = float(x)
            z['vao'].render(moderngl.TRIANGLES, instances=n)
            if m.una:
                c.disable(moderngl.CULL_FACE)
        p = prog(CIELO=1)
        if not hasattr(self, 'cieloq'):
            self.cieloq = c.vertex_array(p, [(self.tri, '2f', 'in_q')])
        c.depth_func = '<='
        self.cieloq.render(moderngl.TRIANGLES)
        c.depth_func = '<'
        a = np.frombuffer(self.mezf.read(components=3, alignment=1), np.uint8).reshape(self.H, self.W, 3)
        return a[::-1]
