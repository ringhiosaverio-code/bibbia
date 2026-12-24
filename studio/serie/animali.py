"""
Scolpisce gli animali: masse morbide fuse fra loro (campi di distanza), poi ossa, colori e ombre morbide.
Si lancia a mano solo quando si cambia una forma: il motore usa i file pronti in studio/materiali/animali.

  python serie/animali.py [specie…]        serve scikit-image (solo qui)
"""
import sys
import time
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from motore.gl import lin  # noqa: E402

DEST = HERE.parent / 'materiali' / 'animali'
V = lambda *a: np.array(a, float)
SEGNI = ((1, 's'), (-1, 'd'))                       # sinistra (y > 0) e destra


class Creta:
    """masse di creta: ellissoidi e coni smussati, ognuna con il suo osso e il suo colore"""

    def __init__(self):
        self.P = []

    def ell(self, c, r, osso, col, k=.03, R=None, lati=False):
        c, r, col = np.asarray(c, float), np.asarray(r, float) * np.ones(3), lin(col) if isinstance(col, str) else np.asarray(col, float)
        for sg, n in (SEGNI if lati else ((1, ''),)):
            m = V(1, sg, 1)
            Q = np.eye(3) if R is None else (np.diag(m) @ R @ np.diag(m))
            self.P.append(dict(t='e', c=c * m, r=r, R=Q, osso=osso + n if lati and osso[-1] == '_' else osso, col=col, k=k, box=(c * m - r.max() * 1.02, c * m + r.max() * 1.02)))
        return self

    def cono(self, a, b, ra, rb, osso, col, k=.03, sy=1.0, lati=False):
        a, b, col = np.asarray(a, float), np.asarray(b, float), lin(col) if isinstance(col, str) else np.asarray(col, float)
        for sg, n in (SEGNI if lati else ((1, ''),)):
            m = V(1, sg, 1)
            A, B = a * m, b * m
            q = max(ra, rb) * max(1, sy)
            self.P.append(dict(t='c', a=A, b=B, ra=ra, rb=rb, sy=sy, osso=osso + n if lati and osso[-1] == '_' else osso, col=col, k=k, box=(np.minimum(A, B) - q, np.maximum(A, B) + q)))
        return self

    def catena(self, punti, raggi, osso, col, k=.02, sy=1.0, lati=False):
        for i in range(len(punti) - 1):
            self.cono(punti[i], punti[i + 1], raggi[i], raggi[i + 1], osso if isinstance(osso, str) else osso[i], col if isinstance(col, str) or np.ndim(col) == 1 else col[i], k, sy, lati)
        return self

    @staticmethod
    def dist(p, X):
        if p['t'] == 'e':
            q = (X - p['c']) @ p['R']
            k0 = np.sqrt(((q / p['r']) ** 2).sum(-1))
            k1 = np.sqrt(((q / p['r'] ** 2) ** 2).sum(-1)) + 1e-9
            return np.where(k0 < 1e-6, -p['r'].min(), k0 * (k0 - 1) / k1)
        s = V(1, 1 / p['sy'], 1)
        A, B, Y = p['a'] * s, p['b'] * s, X * s
        d = B - A
        # cono smussato esatto quanto basta: il raggio cambia lungo l'asse
        h = np.clip(((Y - A) @ d) / (d @ d + 1e-12), 0, 1)
        r = p['ra'] + (p['rb'] - p['ra']) * h
        return (np.linalg.norm(Y - A - h[..., None] * d, axis=-1) - r) * min(1, p['sy'])

    def campo(self, X):
        """distanza dalla superficie, con tutte le masse fuse nell'ordine in cui sono state messe"""
        o = np.full(X.shape[:-1], 9.0)
        for p in self.P:
            m = p['k'] + .05
            I = np.all((X > p['box'][0] - m) & (X < p['box'][1] + m), -1)
            if not I.any():
                continue
            a, b = o[I], self.dist(p, X[I])
            h = np.clip(.5 + .5 * (a - b) / p['k'], 0, 1)
            o[I] = a * (1 - h) + b * h - p['k'] * h * (1 - h)
        return o

    def griglia(self, passo):
        lo, hi = np.min([p['box'][0] for p in self.P], 0) - .05, np.max([p['box'][1] for p in self.P], 0) + .05
        lo[2] = -.03
        n = np.ceil((hi - lo) / passo).astype(int) + 1
        o = np.full(n, 9.0, np.float32)
        ax = [lo[i] + passo * np.arange(n[i]) for i in range(3)]
        for p in self.P:
            m = p['k'] + 3.5 * passo
            i0 = np.clip(np.floor((p['box'][0] - m - lo) / passo).astype(int), 0, n - 1)
            i1 = np.clip(np.ceil((p['box'][1] + m - lo) / passo).astype(int) + 1, 1, n)
            s = tuple(slice(a, b) for a, b in zip(i0, i1))
            X = np.stack(np.meshgrid(*[ax[i][s[i]] for i in range(3)], indexing='ij'), -1)
            a, b = o[s], self.dist(p, X)
            h = np.clip(.5 + .5 * (a - b) / p['k'], 0, 1)
            o[s] = a * (1 - h) + b * h - p['k'] * h * (1 - h)
        z = ax[2][None, None, :]                                 # i piedi poggiano in piano
        return np.maximum(o, -z), lo


def cuoci(nome, C, J, passo=.0125, facce=9000, tau=.022, tc=.012, extra=()):
    """dalla creta alla maglia: superficie, ossa (pesi), colori, ombre"""
    from skimage.measure import marching_cubes
    t0 = time.time()
    g, lo = C.griglia(passo)
    v, t, _, _ = marching_cubes(g, 0.0, spacing=(passo,) * 3)
    v = v + lo
    t = t[:, ::-1]
    v, t = semplifica(v, t, facce)
    e = .004                                                     # normali vere dal campo
    n = np.stack([C.campo(v + e * np.eye(3)[i]) - C.campo(v - e * np.eye(3)[i]) for i in range(3)], 1)
    n[v[:, 2] < .002] = (0, 0, -1)
    n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
    f = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    if (f * n[t].sum(1)).sum(1).mean() < 0:
        t = t[:, ::-1]
    D = np.stack([C.dist(p, v) for p in C.P], 1)
    ossa = list(J)
    Db = np.stack([np.min(np.c_[D[:, [i for i, p in enumerate(C.P) if p['osso'] == b]], np.full(len(v), 9.0)], 1) for b in ossa], 1)
    W = np.exp(-(Db - Db.min(1, keepdims=True)) / tau)
    q = np.sort(W, 1)[:, -4][:, None]
    W[W < q] = 0
    W /= W.sum(1, keepdims=True)
    K = np.exp(-(D - D.min(1, keepdims=True)) / tc)
    c = (K @ np.stack([p['col'] for p in C.P])) / K.sum(1, keepdims=True)
    ao = np.ones(len(v))
    for h in (.03, .07, .13):
        d = np.minimum(C.campo(v + n * h), np.maximum(v[:, 2] + n[:, 2] * h, 0) + .0)
        ao *= np.clip(.55 + .45 * d / h, 0, 1)
    ao = np.clip(ao ** .8, .25, 1)
    ex = [np.zeros((0, 3)), np.zeros((0, 3), int), np.zeros((0, 3)), np.zeros((0, 3)), np.zeros((0, len(ossa)))]
    for fo, osso in extra:                                      # occhi, narici: pezzi lucidi, fissi al loro osso
        w = np.zeros((len(fo.v), len(ossa)))
        w[:, ossa.index(osso)] = 1
        ex = [np.r_[ex[0], fo.v], np.r_[ex[1], fo.t + len(ex[0])], np.r_[ex[2], fo.n], np.r_[ex[3], fo.c], np.r_[ex[4], w]]
    DEST.mkdir(parents=True, exist_ok=True)
    np.savez_compressed(DEST / f'{nome}.npz', v=v.astype(np.float32), t=t.astype(np.uint16), n=np.round(n * 127).astype(np.int8), c=c.astype(np.float16), w=np.round(W * 255).astype(np.uint8), ao=np.round(ao * 255).astype(np.uint8),
                        ossa=np.array(ossa), giunti=np.array([J[b] for b in ossa], np.float32), ve=ex[0].astype(np.float32), te=ex[1].astype(np.uint16), ne=ex[2].astype(np.float32), ce=ex[3].astype(np.float32), we=np.round(ex[4] * 255).astype(np.uint8))
    print(f'{nome}: {len(v)} punti, {len(t)} facce, {len(C.P)} masse, {time.time() - t0:.1f} s, {(DEST / f"{nome}.npz").stat().st_size // 1024} KB', flush=True)


def semplifica(v, t, facce):
    import bpy
    me = bpy.data.meshes.new('m')
    me.from_pydata(v.tolist(), [], t.tolist())
    ob = bpy.data.objects.new('m', me)
    bpy.context.scene.collection.objects.link(ob)
    m = ob.modifiers.new('d', 'DECIMATE')
    m.ratio = min(1.0, facce / len(t))
    e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    e.calc_loop_triangles()
    a, b = np.empty(len(e.vertices) * 3), np.empty(len(e.loop_triangles) * 3, int)
    e.vertices.foreach_get('co', a)
    e.loop_triangles.foreach_get('vertices', b)
    bpy.data.objects.remove(ob)
    return a.reshape(-1, 3), b.reshape(-1, 3)


def occhio(at, r, iride='#2a1a10', lati=True, avanti=(.62, .74, .18), pupilla=None):
    """occhi lucidi con un punto di luce"""
    from motore import geo as G
    o = []
    for sg in (1, -1):
        c = V(at[0], sg * at[1], at[2])
        d = V(avanti[0], sg * avanti[1], avanti[2])
        d /= np.linalg.norm(d)
        o.append(G.sfera(r, iride, 12, 16).move(c))
        if pupilla:
            o.append(G.sfera(r * .62, pupilla, 10, 14).move(c + d * r * .50))
        o.append(G.sfera(r * .20, '#ffffff', 6, 8).move(c + d * r * .90 + V(.0, 0, r * .38)))
    return G.unisci(*o)


def pelle(C, o, d, lungo=.45):
    """il punto della pelle più esterno lungo la direzione d a partire da o"""
    d = np.asarray(d, float) / np.linalg.norm(d)
    u = np.linspace(0, lungo, 90)
    f = C.campo(np.asarray(o, float) + u[:, None] * d)
    i = np.nonzero(f < 0)[0]
    return np.asarray(o, float) + d * (u[i[-1]] if len(i) else 0.0)


def posa(C, P, giri=5):
    """porta i punti sulla pelle"""
    P, e = np.array(P, float), .003
    for _ in range(giri):
        g = np.stack([C.campo(P + e * np.eye(3)[i]) - C.campo(P - e * np.eye(3)[i]) for i in range(3)], 1) / (2 * e)
        P -= C.campo(P)[:, None] * g / (np.linalg.norm(g, axis=1, keepdims=True) + 1e-6)
    return P


def linea(C, P, r, col):
    """una riga scura sul muso: bocca, narici"""
    from motore import geo as G
    Q = []
    for a, b in zip(P[:-1], P[1:]):
        Q += [np.asarray(a, float) * (1 - u) + np.asarray(b, float) * u for u in np.linspace(0, 1, 6)[:-1]]
    return G.tubo(posa(C, Q + [np.asarray(P[-1], float)]), r, lin(col), 6)


def palpebre(at, r, col, avanti, chiusa=.30):
    """la palpebra di sopra: dà uno sguardo calmo"""
    from motore import geo as G
    o = []
    for sg in (1, -1):
        d = V(avanti[0], sg * avanti[1], avanti[2])
        d /= np.linalg.norm(d)
        u = V(0, 0, 1) - d * d[2] - d * .25
        u /= np.linalg.norm(u)
        f = G.sfera(r * 1.13, lin(col), 18, 26)
        ok = (f.v @ u) > r * chiusa
        f.t = f.t[ok[f.t].all(1)]
        o.append(f.move((at[0], sg * at[1], at[2])))
    return G.unisci(*o)


# --- zampe --------------------------------------------------------------------------------------------------------------
def zampe_ungulato(C, J, q, c, sotto, zoccolo):
    """q = misure: x davanti e dietro, distanza y, altezze e spessori"""
    xf, xh, y, zs, zg, zn, r = q['xf'], q['xh'], q['y'], q['spalla'], q['ginocchio'], q['nocca'], q['r']
    # davanti: spalla-ginocchio-nocca-zoccolo
    J['af_s'], J['bf_s'], J['pf_s'] = V(xf, y, zs), V(xf + .005, y, zg), V(xf, y, zn)
    C.cono((xf - .01, y * .96, zs), (xf, y, zg + r * .5), r * 1.75, r * 1.02, 'af_', c, .05, lati=True)
    C.ell((xf + .006, y, zg), (r * 1.02, r * .92, r * 1.30), 'bf_', c, .025, lati=True)
    C.cono((xf, y, zg - r * .6), (xf, y, zn + r), r * .74, r * .66, 'bf_', sotto, .025, lati=True)
    C.ell((xf + .004, y, zn), (r * .92, r * .86, r * .86), 'pf_', sotto, .02, lati=True)
    C.cono((xf + .006, y, zn), (xf + q['z'] * .55, y, zn * .42), r * .72, r * .80, 'pf_', sotto, .02, lati=True)
    C.cono((xf + q['z'] * .52, y, zn * .46), (xf + q['z'] * .70, y, .012), r * .92, r * 1.28, 'pf_', zoccolo, .006, lati=True)
    # dietro: anca-ginocchio-garretto-nocca-zoccolo
    zh, zk, zc = q['anca'], q['ginocchio2'], q['garretto']
    xk, xc = xh + q['avanti'], xh - q['dietro']
    J['ah_s'], J['bh_s'], J['ch_s'], J['ph_s'] = V(xh, y, zh), V(xk, y, zk), V(xc, y, zc), V(xc + q['z'] * .55, y, zn)
    C.cono((xh, y * .92, zh), (xk, y, zk), r * 2.9, r * 1.75, 'ah_', c, .07, lati=True)
    C.cono((xk, y, zk), (xc + .01, y, zc + r * .6), r * 1.70, r * .98, 'bh_', c, .04, lati=True)
    C.ell((xc, y, zc), (r * 1.02, r * .84, r * 1.25), 'ch_', c, .022, lati=True)
    C.cono((xc + .004, y, zc - r * .4), (xc + q['z'] * .55, y, zn + r), r * .80, r * .70, 'ch_', sotto, .025, lati=True)
    C.ell((xc + q['z'] * .56, y, zn), (r * .95, r * .88, r * .88), 'ph_', sotto, .02, lati=True)
    C.cono((xc + q['z'] * .58, y, zn), (xc + q['z'] * 1.1, y, zn * .42), r * .74, r * .80, 'ph_', sotto, .02, lati=True)
    C.cono((xc + q['z'] * 1.06, y, zn * .46), (xc + q['z'] * 1.24, y, .012), r * .92, r * 1.26, 'ph_', zoccolo, .006, lati=True)


def specchia(J):
    """le giunture di destra dalle sinistre"""
    for k in [k for k in J if k.endswith('_s')]:
        J[k[:-1] + 'd'] = J[k] * V(1, -1, 1)
    return J


def ciocche(C, base, punta, r0, r1, osso, col, k=.012, sy=1.0):
    C.cono(base, (np.asarray(base) + np.asarray(punta)) / 2 + V(0, 0, .012), r0, (r0 + r1) * .58, osso, col, k, sy)
    C.cono((np.asarray(base) + np.asarray(punta)) / 2 + V(0, 0, .012), punta, (r0 + r1) * .58, r1, osso, col, k, sy)


# --- specie -------------------------------------------------------------------------------------------------------------
def leone(maschio=True):
    C, J = Creta(), {}
    c, chiaro, muso = '#c2965c', '#dcc090', '#efe0c4'
    J['corpo'], J['collo'], J['testa'] = V(0, 0, .66), V(.46, 0, .76), V(.70, 0, .93)
    J['coda1'], J['coda2'], J['coda3'] = V(-.68, 0, .74), V(-.86, 0, .52), V(-.97, 0, .28)
    # tronco: spalle alte, schiena che scende appena, ventre raccolto
    C.ell((.27, 0, .650), (.35, .190, .235), 'corpo', c, .06)
    C.ell((-.10, 0, .660), (.38, .158, .170), 'corpo', c, .08)
    C.ell((.06, 0, .560), (.40, .120, .100), 'corpo', chiaro, .07)
    C.ell((-.47, 0, .690), (.25, .168, .190), 'corpo', c, .08)
    C.ell((.36, 0, .830), (.17, .115, .085), 'corpo', c, .07)
    C.ell((.52, 0, .650), (.15, .140, .18), 'corpo', chiaro, .06)
    C.cono((.44, 0, .755), (.68, 0, .905), .180, .148, 'collo', c, .06)
    # zampe davanti
    J['af_s'], J['bf_s'], J['pf_s'] = V(.38, .135, .62), V(.37, .140, .33), V(.385, .140, .085)
    C.ell((.38, .130, .60), (.130, .066, .20), 'af_', c, .06, lati=True)
    C.cono((.38, .137, .54), (.37, .140, .33), .088, .064, 'af_', c, .05, lati=True)
    C.cono((.37, .140, .33), (.385, .140, .10), .064, .052, 'bf_', c, .03, lati=True)
    C.ell((.425, .140, .050), (.102, .072, .054), 'pf_', chiaro, .03, lati=True)
    for dy in (-.048, -.016, .016, .048):
        C.ell((.508, .140 + dy, .037), (.030, .0170, .029), 'pf_', chiaro, .008, lati=True)
    # zampe dietro
    J['ah_s'], J['bh_s'], J['ch_s'], J['ph_s'] = V(-.46, .125, .68), V(-.36, .140, .42), V(-.57, .135, .235), V(-.535, .135, .075)
    C.ell((-.44, .118, .58), (.178, .086, .210), 'ah_', c, .07, lati=True)
    C.cono((-.41, .132, .50), (-.37, .140, .42), .102, .082, 'ah_', c, .05, lati=True)
    C.cono((-.37, .140, .42), (-.56, .135, .245), .080, .048, 'bh_', c, .04, lati=True)
    C.cono((-.57, .135, .235), (-.535, .135, .09), .047, .045, 'ch_', c, .025, lati=True)
    C.ell((-.485, .135, .048), (.100, .067, .051), 'ph_', chiaro, .03, lati=True)
    for dy in (-.044, -.015, .015, .044):
        C.ell((-.405, .135 + dy, .035), (.028, .0160, .027), 'ph_', chiaro, .008, lati=True)
    # coda
    C.catena([(-.66, 0, .745), (-.78, 0, .66), (-.86, 0, .52), (-.92, 0, .39), (-.97, 0, .28), (-1.03, 0, .20)], [.042, .034, .027, .024, .022, .020], ['coda1', 'coda1', 'coda2', 'coda2', 'coda3'], c, .03)
    C.cono((-1.02, 0, .21), (-1.12, 0, .135), .034, .048, 'coda3', '#5e3820', .02)
    C.cono((-1.12, 0, .135), (-1.20, 0, .10), .048, .012, 'coda3', '#4e2c18', .02)
    # testa: fronte larga, canna del naso piatta, muso corto e quadrato
    C.ell((.800, 0, .975), (.142, .126, .122), 'testa', c, .05)
    C.ell((.840, .078, .925), (.078, .058, .066), 'testa', c, .04, lati=True)
    C.cono((.880, 0, .985), (1.000, 0, .935), .060, .040, 'testa', c, .03, 1.15)
    C.ell((.965, 0, .905), (.066, .062, .050), 'testa', c, .03)
    C.ell((.990, .030, .893), (.045, .040, .034), 'testa', muso, .016, lati=True)
    C.ell((.962, 0, .852), (.044, .038, .026), 'testa', muso, .018)
    C.cono((.900, .028, 1.034), (.918, .092, 1.016), .022, .018, 'testa', '#d2ab72', .018, lati=True)
    e = .120 if maschio else .098
    C.ell((.745, e, 1.075), (.030, .048, .054), 'testa', '#a87a48', .015, lati=True)
    C.ell((.768, e, 1.075), (.020, .032, .037), 'testa', '#6a4830', .004, lati=True)
    base = [dict(p) for p in C.P]
    if maschio:
        r = np.random.default_rng(4)
        giri = ((.805, .950, .112, .122, 19, .120, .034, '#b57838'), (.755, .940, .130, .142, 20, .150, .040, '#a0642f'), (.690, .915, .142, .160, 21, .175, .044, '#875029'),
                (.610, .875, .152, .176, 21, .195, .047, '#734223'), (.520, .825, .160, .190, 20, .205, .048, '#63381f'), (.440, .760, .160, .200, 17, .190, .046, '#59321c'))
        for giro, (x, z, ry, rz, n, lu, ra, col) in enumerate(giri):
            for i in range(n):
                a = (i + .5 * (giro % 2)) / n * 2 * np.pi + r.normal(0, .07)
                y, w = np.cos(a), np.sin(a)
                if giro == 5 and w > .55:                            # sul dorso la criniera si assottiglia
                    continue
                p = V(x + r.normal(0, .012), y * ry, z + w * rz)
                l = lu * r.uniform(.80, 1.25) * (1.35 if w < -.35 else 1.0)
                d = V(-.75 - .05 * giro + (.30 if w < -.3 else 0), y * (.62 - .05 * giro), w * .42 - .46)
                d /= np.linalg.norm(d)
                m = p + d * l * .5 + V(0, y * .030, .022)
                k = r.uniform(.70, 1.16)
                C.cono(p, m, ra, ra * .80, 'testa' if giro < 2 else 'collo' if giro < 5 else 'corpo', lin(col) * k, .010)
                C.cono(m, p + d * l + V(0, 0, -.30 * l * (.5 + .5 * abs(y))), ra * .80, .007, 'testa' if giro < 2 else 'collo' if giro < 5 else 'corpo', lin(col) * k * .92, .010)
        for i in range(9):                                       # barba sotto il mento
            y = (i - 4) * .022
            ciocche(C, V(.905, y, .860), V(.868 - abs(y) * .4, y * 1.35, .715 + abs(y) * 1.1), .025, .007, 'testa', lin('#a8703a') * r.uniform(.8, 1.12), .010)
        for i in range(11):                                      # ciuffo sulla fronte, pettinato all'indietro
            y = (i - 5) * .021
            ciocche(C, V(.850, y, 1.078 - abs(y) * .30), V(.690, y * 1.8, 1.160 - abs(y) * .5), .030, .009, 'testa', lin('#b57838') * r.uniform(.8, 1.12), .010)
    B = Creta()
    B.P = base
    at, r_, av = (.928, .066, .982), .0225, (.86, .46, .14)
    from motore import geo as G
    naso = G.sfera(1.0, lin('#5a3530'), 12, 18).move((0, 0, 0), None, (.021, .031, .018)).move((1.030, 0, .932))
    righe = [linea(B, [(1.045, 0, .920), (1.040, 0, .876)], .0030, '#3a2019')] + [linea(B, [(1.038, 0, .876), (1.020, sg * .034, .861), (.978, sg * .068, .866), (.930, sg * .088, .882)], .0032, '#3a2019') for sg in (1, -1)]
    baffi = [G.sfera(.0034, lin('#4a3020'), 5, 7).move(q) for q in posa(B, [(1.020 - .012 * i, sg * (.040 + .010 * i), .900 - .012 * j) for i in range(3) for j in range(2) for sg in (1, -1)])]
    ex = [(occhio(at, r_, '#d29a34', avanti=av, pupilla='#140c08'), 'testa'), (palpebre(at, r_, '#a87a48' if maschio else '#b58a54', av, .34), 'testa'), (G.unisci(naso, *righe, *baffi), 'testa')]
    return C, specchia(J), ex, dict(passo=.0112, facce=17000 if maschio else 10000)


def equino(asino=False):
    C, J = Creta(), {}
    if asino:
        c, sotto, chiaro, crine, muso = '#8f867c', '#a89e92', '#d6cdbf', '#3a322d', '#e2dacd'
    else:
        c, sotto, chiaro, crine, muso = '#7a4e30', '#3a2519', '#8a5c3a', '#2c1910', '#5a3826'
    J['corpo'] = V(0, 0, 1.0)
    C.ell((.24, 0, 1.03), (.44, .225, .290), 'corpo', c, .07)
    C.ell((-.12, 0, 1.005), (.46, .220, .250), 'corpo', c, .10)
    C.ell((-.06, 0, .88), (.42, .150, .130), 'corpo', chiaro, .10)
    C.ell((-.50, 0, 1.095), (.28, .215, .235), 'corpo', c, .10)
    C.ell((.34, 0, 1.265), (.24, .085, .105), 'corpo', c, .09)
    C.ell((.56, 0, 1.02), (.15, .155, .200), 'corpo', c, .07)
    C.ell((.44, .135, 1.03), (.15, .085, .245), 'corpo', c, .07, lati=True)
    zampe_ungulato(C, J, dict(xf=.46, xh=-.53, y=.135, spalla=.86, ginocchio=.50, nocca=.165, r=.050, z=.075, anca=1.02, ginocchio2=.76, garretto=.52, avanti=.10, dietro=.12), c, sotto, '#2a1f18' if not asino else '#4a423a')
    # collo e testa
    if asino:
        J['collo'], J['testa'] = V(.50, 0, 1.16), V(.86, 0, 1.48)
        nc, nt, tz, dx, dz, k = (.52, 0, 1.13), (.80, 0, 1.44), 0, -.02, -.10, 1.06
    else:
        J['collo'], J['testa'] = V(.50, 0, 1.18), V(.88, 0, 1.60)
        nc, nt, tz, dx, dz, k = (.52, 0, 1.14), (.82, 0, 1.55), 0, 0, 0, 1.0
    C.cono(nc, nt, .225, .130, 'collo', c, .08, .60)
    C.cono((.42, 0, 1.28), (.76 + dx, 0, 1.62 + dz), .085, .062, 'collo', c, .06, .62)
    T = lambda x, y, z: (.88 + dx + (x - .88) * k, y * k, 1.60 + dz + (z - 1.60) * k)
    C.ell(T(.905, 0, 1.655), (.130 * k, .092 * k, .110 * k), 'testa', c, .05)
    C.ell(T(.935, 0, 1.565), (.115 * k, .072 * k, .105 * k), 'testa', c, .04)
    C.cono(T(.985, 0, 1.605), T(1.215, 0, 1.405), .086 * k, .060 * k, 'testa', c, .04, .82)
    C.cono(T(.97, 0, 1.680), T(1.215, 0, 1.445), .048 * k, .040 * k, 'testa', c, .03, .80)
    C.ell(T(1.235, 0, 1.392), (.064 * k, .058 * k, .056 * k), 'testa', muso, .03)
    C.ell(T(1.185, 0, 1.345), (.050 * k, .040 * k, .032 * k), 'testa', muso, .022)
    C.ell(T(1.272, .030, 1.408), (.016 * k, .011 * k, .018 * k), 'testa', '#1c1310', .004, lati=True)
    C.cono(T(.945, .066, 1.706), T(1.018, .072, 1.692), .017 * k, .013 * k, 'testa', c, .020, lati=True)
    if asino:
        C.cono(T(.845, .060, 1.735), T(.800, .125, 1.900), .036, .050, 'testa', c, .02, .7, lati=True)
        C.cono(T(.800, .125, 1.900), T(.770, .160, 2.040), .050, .008, 'testa', c, .02, .7, lati=True)
        C.cono(T(.876, .070, 1.780), T(.826, .140, 1.960), .018, .022, 'testa', '#4a4038', .004, lati=True)
    else:
        C.cono(T(.850, .050, 1.735), T(.845, .066, 1.810), .030, .034, 'testa', c, .02, .8, lati=True)
        C.cono(T(.845, .066, 1.810), T(.850, .066, 1.875), .034, .007, 'testa', c, .02, .8, lati=True)
        C.cono(T(.872, .057, 1.760), T(.868, .068, 1.835), .014, .014, 'testa', '#2a1a12', .004, lati=True)
    r = np.random.default_rng(7)
    B = Creta()
    B.P = list(C.P)
    a0, a1 = V(.47, 0, 1.22), V(.80 + dx, 0, 1.60 + dz)          # l'asse del collo
    ax = (a1 - a0) / np.linalg.norm(a1 - a0)
    su = np.cross(ax, V(0, 1, 0)) * -1                           # verso la cresta
    su = su * np.sign(su[2])
    for i in range(19):                                          # criniera: parte dalla cresta e scende stesa sul collo
        u = i / 18
        o, kk = a0 * (1 - u) + a1 * u, lin(crine) * r.uniform(.75, 1.7)
        if asino:
            p = pelle(B, o, su)
            ciocche(C, p - su * .010, p + su * .060 + ax * r.normal(0, .010), .024, .011, 'collo', kk, .012)
            continue
        for sg, n in ((1, 2), (-1, 1)):
            for _ in range(n):
                g = np.radians([0, 38, 72, r.uniform(92, 118)])
                P = [pelle(B, o + ax * (r.normal(0, .012) - .035 * k), su * np.cos(x) + V(0, sg, 0) * np.sin(x)) + (su * np.cos(x) + V(0, sg, 0) * np.sin(x)) * .010 for k, x in enumerate(g)]
                C.catena(P, [.026, .028, .022, .007], 'collo' if u < .93 else 'testa', kk, .009)
    if not asino:
        for i in range(5):                                       # ciuffo
            y = (i - 2) * .016
            ciocche(C, V(.875, y, 1.755), V(.985 + r.normal(0, .010), y * 1.9, 1.655), .020, .007, 'testa', lin(crine) * r.uniform(.8, 1.5), .010)
    # coda
    J['coda1'], J['coda2'], J['coda3'] = V(-.76, 0, 1.22), V(-.88, 0, .98), V(-.92, 0, .72)
    if asino:
        C.catena([(-.74, 0, 1.20), (-.83, 0, 1.10), (-.88, 0, .95), (-.90, 0, .74)], [.040, .030, .024, .020], ['coda1', 'coda1', 'coda2'], c, .03)
        for i in range(6):
            ciocche(C, V(-.90, (i - 2.5) * .010, .75), V(-.93, (i - 2.5) * .020, .47 + r.uniform(0, .05)), .024, .008, 'coda3', lin(crine) * r.uniform(.8, 1.4), .010)
    else:
        C.catena([(-.74, 0, 1.225), (-.84, 0, 1.14), (-.90, 0, .98)], [.045, .050, .050], ['coda1', 'coda1'], crine, .03)
        for i in range(16):
            y, dxx = r.normal(0, .028), r.normal(0, .022)
            p, q, z = V(-.87 + dxx * .5, y * .6, 1.07), V(-.93 + dxx, y * 1.3, .76), V(-.90 + dxx * 1.6, y * 1.6, .40 + r.uniform(-.05, .16))
            kk = lin(crine) * r.uniform(.75, 1.7)
            C.cono(p, q, .036, .036, 'coda2', kk, .010)
            C.cono(q, z, .036, .008, 'coda3', kk, .010)
    at, av = T(.980, .074, 1.664), (.50, .86, .10)
    ex = [(occhio(at, .0225 * k, '#1c110b', avanti=av), 'testa'), (palpebre(at, .0225 * k, c, av, .30), 'testa'), (linea(B, [T(1.225, sg * .046, 1.355) for sg in (1,)] + [T(1.150, .056, 1.372)], .0034 * k, '#20140e'), 'testa'), (linea(B, [T(1.225, -.046, 1.355), T(1.150, -.056, 1.372)], .0034 * k, '#20140e'), 'testa')]
    if asino:                                                    # più piccolo del cavallo
        C, J, ex = scala(C, J, ex, .78)
    return C, specchia(J), ex, dict(passo=.0128, facce=13500 if not asino else 10000)


def scala(C, J, ex, k):
    for p in C.P:
        for a in ('c', 'r', 'a', 'b', 'ra', 'rb', 'k'):
            if a in p and not (a == 'c' and p['t'] == 'c'):
                p[a] = p[a] * k
        p['box'] = tuple(x * k for x in p['box'])
    return C, {a: b * k for a, b in J.items()}, [(f.move(s=k), o) for f, o in ex]


def pecora(corna=False):
    C, J = Creta(), {}
    c = '#efe6d2' if not corna else '#e3d4b4'
    pelo, scuro = ('#8c6449', '#6b4a36') if not corna else ('#7d5a42', '#5c4232')
    J['corpo'], J['collo'], J['testa'] = V(0, 0, .46), V(.25, 0, .52), V(.43, 0, .685)
    J['coda1'], J['coda2'], J['coda3'] = V(-.38, 0, .50), V(-.43, 0, .42), V(-.44, 0, .36)
    zampe_ungulato(C, J, dict(xf=.23, xh=-.24, y=.095, spalla=.40, ginocchio=.215, nocca=.075, r=.0265, z=.036, anca=.43, ginocchio2=.33, garretto=.215, avanti=.05, dietro=.055), scuro, scuro, '#2c211a')
    C.ell((.02, 0, .47), (.345, .175, .165), 'corpo', c, .05)
    C.ell((.22, 0, .465), (.165, .155, .165), 'corpo', c, .05)
    C.ell((-.22, 0, .475), (.185, .170, .170), 'corpo', c, .05)
    C.cono((.27, 0, .50), (.40, 0, .625), .125, .095, 'collo', c, .05)
    r = np.random.default_rng(11 if not corna else 12)
    # riccioli di lana su tutto il corpo
    nuclei = [(V(.02, 0, .47), V(.355, .185, .175), 'corpo', 210), (V(.22, 0, .465), V(.175, .165, .175), 'corpo', 64), (V(-.23, 0, .475), V(.190, .178, .178), 'corpo', 76), (V(.34, 0, .565), V(.118, .116, .122), 'collo', 60)]
    for ce, ra, osso, n in nuclei:
        i = np.arange(n) + .5
        ph, th = np.arccos(1 - 2 * i / n), np.pi * (1 + 5 ** .5) * i
        for x, y, z in np.stack([np.cos(th) * np.sin(ph), np.sin(th) * np.sin(ph), np.cos(ph)], 1):
            d = V(x, y, z) + r.normal(0, .075, 3)
            p = ce + ra * d / np.linalg.norm(d) * r.uniform(.91, 1.0)
            C.ell(p, r.uniform(.030, .060), osso, lin(c) * r.uniform(.88, 1.06), .012)
    C.ell((-.415, 0, .43), (.050, .070, .100), 'coda1', c, .03)
    C.ell((-.430, 0, .365), (.040, .050, .060), 'coda2', c, .02)
    # testa
    C.ell((.455, 0, .705), (.080, .066, .072), 'testa', pelo, .03)
    C.cono((.475, 0, .695), (.568, 0, .632), .062, .042, 'testa', pelo, .03, .90)
    C.ell((.576, 0, .625), (.034, .035, .031), 'testa', scuro, .018)
    C.ell((.551, 0, .601), (.028, .027, .020), 'testa', scuro, .015)
    C.ell((.606, .012, .633), (.006, .006, .008), 'testa', '#1a110c', .003, lati=True)
    C.cono((.430, .055, .715), (.410, .125, .690), .018, .024, 'testa', pelo, .015, lati=True)
    C.cono((.410, .125, .690), (.400, .165, .660), .024, .008, 'testa', scuro, .015, lati=True)
    for i in range(20 if not corna else 9):                      # il ciuffo di lana sulla fronte
        d = V(r.normal(0, 1), r.normal(0, 1), abs(r.normal(0, 1)))
        C.ell(V(.428, 0, .738) + V(.046, .056, .042) * d / np.linalg.norm(d), r.uniform(.019, .029), 'testa', lin(c) * r.uniform(.92, 1.05), .012)
    if corna:
        a = np.linspace(0, 1.72 * np.pi, 20)
        P = np.stack([.425 - np.cos(a) * .082 * (1 - a * .055) + .055 - .02 * a / 5, .048 + a * .0165, .735 + np.sin(a) * .082 * (1 - a * .055) + .012], 1)
        P[:, 0] = .435 - .010 - .095 * np.sin(a) * (1 - a * .06)
        P[:, 2] = .770 - .085 * (1 - np.cos(a)) * (1 - a * .06) + .0
        for i in range(len(P) - 1):
            C.cono(P[i], P[i + 1], .039 * (1 - i / 25), .039 * (1 - (i + 1) / 25), 'testa', lin('#b59a6c') * (1.12 if i % 2 else .82), .004, lati=True)
    at, av = (.503, .052, .720), (.58, .80, .10)
    ex = [(occhio(at, .0155, '#1a100b', avanti=av), 'testa'), (palpebre(at, .0155, pelo, av, .30), 'testa')]
    if corna:
        C, J, ex = scala(C, J, ex, 1.14)
    return C, specchia(J), ex, dict(passo=.0092 if not corna else .0102, facce=12500, tau=.016)


def ingrandisci(C, n0, o, k):
    """le masse da n0 in poi (la testa) crescono attorno a un punto"""
    for p in C.P[n0:]:
        for a in ('c', 'a', 'b'):
            if a in p:
                p[a] = o + (p[a] - o) * k
        for a in ('r', 'ra', 'rb'):
            if a in p:
                p[a] = p[a] * k
        p['box'] = tuple(o + (x - o) * k for x in p['box'])


def bue():
    C, J = Creta(), {}
    c, sotto, chiaro = '#a06c42', '#7a4e30', '#d2ab80'
    J['corpo'] = V(0, 0, .88)
    C.ell((.24, 0, .90), (.44, .255, .300), 'corpo', c, .08)
    C.ell((-.14, 0, .88), (.48, .265, .275), 'corpo', c, .10)
    C.ell((-.10, 0, .73), (.44, .180, .130), 'corpo', chiaro, .10)
    C.ell((-.52, 0, .955), (.25, .235, .225), 'corpo', c, .10)
    C.ell((.36, 0, 1.115), (.22, .110, .110), 'corpo', c, .09)
    C.ell((.57, 0, .84), (.16, .150, .220), 'corpo', c, .07)
    zampe_ungulato(C, J, dict(xf=.44, xh=-.54, y=.150, spalla=.72, ginocchio=.400, nocca=.135, r=.054, z=.062, anca=.86, ginocchio2=.62, garretto=.425, avanti=.10, dietro=.085), c, sotto, '#2a1f18')
    J['collo'], J['testa'] = V(.52, 0, .98), V(.80, 0, 1.12)
    n0 = 0
    C.cono((.50, 0, .98), (.79, 0, 1.10), .225, .150, 'collo', c, .08, .74)
    C.cono((.56, 0, .80), (.80, 0, .985), .075, .050, 'collo', chiaro, .06, .42)
    n0 = len(C.P)
    C.ell((.845, 0, 1.145), (.135, .122, .128), 'testa', c, .05)
    C.cono((.90, 0, 1.125), (1.105, 0, .960), .098, .078, 'testa', c, .05, .92)
    C.ell((1.125, 0, .945), (.066, .078, .062), 'testa', chiaro, .03)
    C.ell((1.075, 0, .885), (.052, .054, .036), 'testa', chiaro, .025)
    C.ell((1.178, .036, .958), (.016, .014, .016), 'testa', '#20140f', .004, lati=True)
    C.ell((1.165, 0, .970), (.028, .040, .026), 'testa', '#4a332a', .015)
    C.cono((.815, .105, 1.165), (.790, .225, 1.140), .024, .036, 'testa', c, .02, lati=True)
    C.cono((.790, .225, 1.140), (.780, .280, 1.105), .036, .010, 'testa', sotto, .02, lati=True)
    C.catena([(.815, .070, 1.245), (.815, .165, 1.275), (.850, .245, 1.330), (.900, .275, 1.420)], [.034, .029, .021, .006], 'testa', '#e6dcc0', .008, lati=True)
    r = np.random.default_rng(3)
    for i in range(9):
        y = (i - 4) * .018
        ciocche(C, V(.855, y, 1.262), V(.945 + r.normal(0, .010), y * 1.4, 1.185), .024, .008, 'testa', lin(c) * r.uniform(.75, 1.1), .010)
    ingrandisci(C, n0, J['testa'], 1.20)
    J['coda1'], J['coda2'], J['coda3'] = V(-.74, 0, 1.06), V(-.84, 0, .84), V(-.86, 0, .58)
    C.catena([(-.72, 0, 1.08), (-.80, 0, 1.00), (-.845, 0, .84), (-.86, 0, .60)], [.034, .026, .021, .018], ['coda1', 'coda1', 'coda2'], c, .03)
    for i in range(6):
        ciocche(C, V(-.86, (i - 2.5) * .009, .61), V(-.88, (i - 2.5) * .022, .36 + r.uniform(0, .05)), .023, .008, 'coda3', lin('#3a2418') * r.uniform(.8, 1.4), .010)
    at, av = J['testa'] + (V(.925, .100, 1.172) - J['testa']) * 1.20, (.52, .85, .08)
    ex = [(occhio(at, .0265, '#1c110b', avanti=av), 'testa'), (palpebre(at, .0265, c, av, .26), 'testa')]
    return C, specchia(J), ex, dict(passo=.0128, facce=12000)


def cammello():
    C, J = Creta(), {}
    c, sotto, scuro = '#c49a62', '#b0854f', '#8f6638'
    J['corpo'] = V(0, 0, 1.32)
    C.ell((.24, 0, 1.33), (.46, .245, .300), 'corpo', c, .09)
    C.ell((-.16, 0, 1.36), (.48, .235, .265), 'corpo', c, .12)
    C.ell((-.52, 0, 1.40), (.24, .190, .215), 'corpo', c, .10)
    C.ell((-.08, 0, 1.60), (.34, .180, .27), 'corpo', c, .12)
    C.ell((-.10, 0, 1.79), (.20, .125, .17), 'corpo', c, .10)
    C.ell((-.12, 0, 1.93), (.095, .070, .070), 'corpo', scuro, .06)
    C.ell((.60, 0, 1.25), (.15, .150, .200), 'corpo', c, .08)
    zampe_ungulato(C, J, dict(xf=.46, xh=-.54, y=.150, spalla=1.10, ginocchio=.62, nocca=.185, r=.062, z=.070, anca=1.30, ginocchio2=.94, garretto=.62, avanti=.11, dietro=.09), c, sotto, scuro)
    J['collo'], J['testa'] = V(.58, 0, 1.30), V(1.14, 0, 2.00)
    C.catena([(.56, 0, 1.30), (.82, 0, 1.24), (1.02, 0, 1.44), (1.09, 0, 1.74), (1.10, 0, 1.98)], [.200, .155, .128, .108, .104], 'collo', c, .08, .76)
    r = np.random.default_rng(5)
    for i in range(12):
        u = i / 11
        p = V(.80 + .22 * u, 0, 1.13 + .20 * u * u)
        ciocche(C, p, p + V(-.02, r.normal(0, .02), -.13), .034, .010, 'collo', lin(scuro) * r.uniform(.8, 1.2), .012)
    n0 = len(C.P)
    C.ell((1.135, 0, 2.045), (.125, .094, .102), 'testa', c, .05)
    C.cono((1.18, 0, 2.030), (1.400, 0, 1.955), .078, .056, 'testa', c, .04, .88)
    C.ell((1.425, 0, 1.945), (.056, .056, .050), 'testa', c, .03)
    C.ell((1.385, 0, 1.895), (.056, .044, .030), 'testa', sotto, .025)
    C.ell((1.468, .022, 1.965), (.014, .009, .010), 'testa', '#2a1c12', .003, lati=True)
    C.cono((1.070, .070, 2.115), (1.040, .105, 2.165), .020, .012, 'testa', c, .015, lati=True)
    C.cono((1.195, .070, 2.082), (1.262, .074, 2.062), .021, .017, 'testa', c, .016, lati=True)
    for i in range(8):
        C.ell((1.09 + r.normal(0, .025), r.normal(0, .030), 2.13 + r.uniform(-.01, .012)), r.uniform(.024, .032), 'testa', lin(scuro) * r.uniform(.85, 1.15), .012)
    ingrandisci(C, n0, J['testa'], 1.14)
    J['coda1'], J['coda2'], J['coda3'] = V(-.74, 0, 1.44), V(-.80, 0, 1.24), V(-.81, 0, 1.06)
    C.catena([(-.72, 0, 1.45), (-.785, 0, 1.36), (-.805, 0, 1.24), (-.81, 0, 1.06)], [.034, .026, .022, .018], ['coda1', 'coda1', 'coda2'], c, .03)
    for i in range(5):
        ciocche(C, V(-.81, (i - 2) * .009, 1.07), V(-.825, (i - 2) * .020, .88 + r.uniform(0, .04)), .022, .008, 'coda3', lin(scuro) * r.uniform(.7, 1.1), .010)
    at, av = J['testa'] + (V(1.215, .080, 2.052) - J['testa']) * 1.14, (.50, .86, .06)
    ex = [(occhio(at, .0235, '#1c110b', avanti=av), 'testa'), (palpebre(at, .0235, c, av, .10), 'testa')]
    return C, specchia(J), ex, dict(passo=.0145, facce=11500)


SPECIE = {'leone': lambda: leone(True), 'leonessa': lambda: leone(False), 'cavallo': lambda: equino(False), 'asino': lambda: equino(True), 'pecora': lambda: pecora(False), 'montone': lambda: pecora(True), 'bue': bue, 'cammello': cammello}

if __name__ == '__main__':
    for s in sys.argv[1:] or SPECIE:
        C, J, ex, k = SPECIE[s]()
        cuoci(s, C, J, extra=ex, **k)
        if s in ('pecora', 'montone'):                           # la versione leggera per le greggi lontane
            cuoci(s + '_lontana', C, J, extra=ex, **dict(k, passo=k['passo'] * 1.5, facce=2600))
