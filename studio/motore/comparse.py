"""
Comparse: personaggi veri, messi in posa una volta sola e ridotti a poche facce. Servono per la gente lontana (la folla seduta
sull'erba) e per chi non si vede mai da vicino (l'auriga sul carro): stessi volti e stessi abiti, ma costano quasi nulla.
"""
import hashlib
from pathlib import Path

import numpy as np

from . import geo as G
from . import pose as P

_PRONTE = {}
CASSA = Path(__file__).resolve().parents[1] / 'materiali' / 'comparse'      # già pronte: farne una costa cinque secondi


def riduci(v, n, c, t, cella):
    """unisce i punti che cadono nella stessa celletta: poche facce, stessa figura"""
    k = np.floor(np.asarray(v, float) / cella).astype(np.int64)
    k -= k.min(0)
    m = k.max(0) + 1
    u, i = np.unique(k[:, 0] + m[0] * (k[:, 1] + m[1] * k[:, 2]), return_inverse=True)
    i = i.ravel()
    q = np.bincount(i).astype(float)
    media = lambda a: np.stack([np.bincount(i, a[:, j], len(u)) / q for j in range(3)], 1)
    T = i[np.asarray(t).reshape(-1, 3)]
    T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]
    if len(T):                                                      # le facce doppie si tolgono, il verso resta
        g = T.argmin(1)
        T = np.unique(np.stack([np.take_along_axis(T, ((g + j) % 3)[:, None], 1)[:, 0] for j in range(3)], 1), axis=0)
    N = media(np.asarray(n, float))
    return G.Forma(media(np.asarray(v, float)), T, N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-9), media(np.asarray(c, float)))


def figura(gl, nome, posa='sit', cella=.045, seme=0, t=1.3, umore='sorriso', **o):
    """una Forma sola, piedi nell'origine, rivolta verso +x"""
    chiave = (nome, posa, cella, seme, umore, tuple(sorted(o.items())))
    if chiave in _PRONTE:
        return _PRONTE[chiave].copy()
    from .attore import Attore
    from .personaggi import scheda
    from .vesti import VERP, tinta, vesti
    fn = CASSA / f'{nome}-{posa}-{hashlib.sha1(repr((chiave, VERP)).encode()).hexdigest()[:8]}.npz'
    if fn.exists():
        z = np.load(fn)
        f = _PRONTE[chiave] = G.Forma(z['v'].astype(float), z['t'], z['n'].astype(float) / 127, z['c'].astype(float))
        return f.copy()
    m = vesti(nome, scheda(nome), gl)
    a = Attore(gl, m, 0)
    mis = P.Misure(a.h)
    p, g = P.componi(a.h, a.H, P.posa(posa, mis, t, seme, **o), (0.0, 0.0), 0.0, 0.0, t, seme, None, None, None)
    a.apply(p, P.volto({umore: 1.0}, t, seme, None), g, t, ((.9, .35, 0), 0.0))
    L = []

    def togli(maglia, tri, c, passo=1.0):
        d = maglia.dyn
        c = np.asarray(c, float)
        L.append(riduci(d[:, :3], d[:, 3:], np.tile(c[:3], (len(d), 1)) if c.ndim == 1 else c[:, :3], tri, cella * passo))
    togli(a.body, m['body']['tri'], m['body']['col'], .72)
    for l, g_, V, N in a.locks:
        n, k = l['P'].shape[:2]
        j = ((np.arange(n)[:, None, None] * k + np.arange(k - 1)[None, :, None]) * 3 + np.arange(2)[None, None]).reshape(-1)
        dark, light = np.asarray(g_.uni['dark'], float), np.asarray(g_.uni['light'], float)
        togli(g_, np.stack([np.stack([j, j + 1, j + 4], 1), np.stack([j, j + 4, j + 3], 1)], 1).reshape(-1, 3), dark * .45 + light * .55, .6)
    for s in a.cloth:
        togli(s.mesh, s.g.get('vista', s.g['tri']), tinta_di(s.g['uni'], tinta))
    for me, q in a.things:
        togli(me, q['tri'], q['col'], .6)
    e = a.eyes.dyn                                                 # gli occhi: due punti scuri fra le palpebre
    n = len(e) // 2
    for i in range(2):
        L.append(G.sfera(.0125, '#1d120c', 5, 7).move(e[i * n:(i + 1) * n, :3].mean(0) + p.R['head'] @ np.array([0, -.006, 0])))
    a.butta()
    f = _PRONTE[chiave] = G.unisci(*[x for x in L if len(x.t)])
    CASSA.mkdir(parents=True, exist_ok=True)
    np.savez_compressed(fn, v=f.v.astype(np.float16 if np.abs(f.v).max() < 4 else np.float32), t=f.t.astype(np.uint16), n=np.round(f.n * 127).astype(np.int8), c=f.c.astype(np.float16))
    return f.copy()


def tinta_di(uni, tinta):
    """il colore medio di una stoffa"""
    return np.asarray(tinta(np.asarray(uni['base'], float))['base'], float) if 'base' in uni else np.array([.5, .45, .4])
