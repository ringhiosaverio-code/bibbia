"""
Il suono di un cartone: voci (la narratrice dell'app e i personaggi), musica della serie, ambiente e rumori.
Tutto è originale o di pubblico dominio (registrazioni CC0): l'elenco è in studio/serie/suoni.json.
"""
import json
import sys
import zlib
from functools import lru_cache
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, resample_poly, sosfilt

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
sys.path.insert(0, str(HERE))
import tempi  # noqa: E402

SR = 48000
OUT = tempi.OUT
CLIP = HERE.parent / 'out' / 'suoni'


def filtro(x, lo=None, hi=None, o=2):
    if lo:
        x = sosfilt(butter(o, lo, 'highpass', fs=SR, output='sos'), x, axis=0)
    if hi:
        x = sosfilt(butter(o, hi, 'lowpass', fs=SR, output='sos'), x, axis=0)
    return x


def db(x):
    return 10 ** (x / 20)


@lru_cache(None)
def eco(tipo):
    """risposta all'impulso di un luogo: (durata, quanto è scuro)"""
    rt, dark, pre = {'stanza': (.42, 4200, .006), 'sala': (1.5, 4800, .018), 'grotta': (1.9, 3000, .022), 'cielo': (3.0, 5200, .040), 'aperto': (.30, 5200, .012), 'acqua': (1.4, 900, .01)}[tipo]
    r = np.random.default_rng(zlib.crc32(tipo.encode()))
    n = int(rt * 1.2 * SR)
    t = np.arange(n) / SR
    y = r.normal(0, 1, (n, 2)) * np.exp(-6.9 * t / rt)[:, None]
    y = filtro(y, 180, dark) * (1 - np.exp(-t / .004))[:, None]
    y = np.concatenate([np.zeros((int(pre * SR), 2)), y])
    return (y / np.sqrt((y ** 2).sum(0))).astype(np.float32)


ECHI = {'sala': ('sala', .20), 'sala ': ('sala', .16), 'grotta': ('grotta', .20), 'casa': ('stanza', .16), 'brusio': ('stanza', .16), 'legno': ('stanza', .18), 'sotto acqua': ('grotta', .30), 'stalla': ('stanza', .14)}


def luogo_eco(s):
    for n in s['suoni']:
        if n in ECHI:
            return ECHI[n]
    return ('stanza', .15) if s['interno'] else ('aperto', .05)


def pan(x, p):
    a = (np.clip(p, -1, 1) + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], 1) * 1.414


def carica(f, sr=SR):
    x, r = sf.read(str(f), dtype='float32')
    if r != sr:
        g = np.gcd(r, sr)
        x = resample_poly(x, sr // g, r // g, axis=0).astype(np.float32)
    return x


def forza(x):
    """volume medio di ciò che si sente davvero"""
    q = np.abs(x)
    k = q > .02 * q.max()
    return float(np.sqrt((x[k] ** 2).mean())) if k.any() else 1.0


def voci(L, suoni):
    n = int(L['durata'] * SR)
    y, sala = np.zeros((n + SR, 2), np.float32), {}
    x = resample_poly(tempi.narratrice(L['id']), 2, 1).astype(np.float32)
    x = x / forza(x) * .095
    presenza = np.zeros(n + SR, np.float32)

    def metti(w, t, p, luogo, quanto):
        a = int(t * SR)
        b = min(len(y), a + len(w))
        if b <= a:
            return
        s = pan(w[: b - a], p)
        y[a:b] += s
        presenza[a:b] = np.maximum(presenza[a:b], (np.abs(w[: b - a]) > 1e-4))
        sala.setdefault(luogo, np.zeros((n + SR, 2), np.float32))[a:b] += s * quanto
    lati = {}
    for s in L['scene']:
        su = suoni[str(s['i'])] if str(s['i']) in suoni else suoni[s['i']]
        lu, qu = luogo_eco(su)
        for e in s['eventi']:
            if e['tipo'] == 'narra':
                w = x[int(e['da'] * SR): int(e['a'] * SR)].copy()
                f = min(int(.012 * SR), len(w) // 4)
                w[:f] *= np.linspace(0, 1, f)
                w[-f:] *= np.linspace(1, 0, f)
                metti(w, e['t0'], 0.0, 'aperto', .02)
            else:
                chi = e['chi']
                if chi not in lati:
                    lati[chi] = [0.0, -.16, .16, -.24, .24][min(len(lati) + (chi != 'gesu'), 4)] if chi != 'dio' else 0.0
                fl = [('', lati[chi], 1.0)] if chi != 'folla' else [('-persona', -.35, .7), ('-servo', .30, .62), ('-operaio', .05, .66)]
                for k, (suf, p, g) in enumerate(fl):
                    f = OUT / 'voci' / f"{e['id']}{suf}.wav"
                    if not f.exists():
                        continue
                    w = carica(f)
                    w = w if w.ndim == 1 else w.mean(1)
                    w = w / forza(w) * .100 * g * {'grido': 1.12, 'piano': .86}.get(e['modo'], 1.0)
                    if chi == 'dio':
                        metti(w, e['t0'], 0.0, 'cielo', .42)
                    else:
                        metti(w, e['t0'] + k * .05, p, lu, qu)
    for l, z in sala.items():
        h = eco(l)
        y += np.stack([fftconvolve(z[:, c], h[:, c])[: len(y)] for c in (0, 1)], 1).astype(np.float32)
    return y[:n], presenza[:n]


def musica(L, presenza):
    """i brani della serie uno dopo l'altro, sotto le voci"""
    n = int(L['durata'] * SR)
    y = np.zeros((n, 2), np.float32)
    M = L['musica']
    for k, m in enumerate(M):
        x = carica(OUT / 'musica' / f"{m['brano']}.flac")
        a, b = m['a'], m['b'] + (1.6 if k + 1 < len(M) else 0)
        a = max(0, a - (1.2 if k else 0))
        d = int((b - a) * SR)
        ov = int(3.4 * SR)
        z = np.zeros((d + ov, 2), np.float32)                             # più lungo del brano: si ripete con una dissolvenza
        p = 0
        while p < d:
            q = min(len(x), len(z) - p)
            seg = x[:q].copy()
            if p:
                f = min(int(1.2 * SR), q)
                seg[:f] *= np.linspace(0, 1, f)[:, None] ** .7
            z[p:p + q] += seg
            p += len(x) - ov
        z = z[:d]
        f = min(int((1.8 if k else .3) * SR), d // 2)
        z[:f] *= np.sin(np.linspace(0, np.pi / 2, f))[:, None]
        f = min(int((2.4 if k + 1 < len(M) else 2.8) * SR), d // 2)
        z[-f:] *= np.cos(np.linspace(0, np.pi / 2, f))[:, None]
        i = int(a * SR)
        e = min(n, i + d)
        y[i:e] += z[: e - i]
    # la musica si abbassa quando qualcuno parla e risale nelle pause
    h = SR // 100
    pr = presenza[: n // h * h].reshape(-1, h).max(1)
    g = np.zeros(len(pr))
    v = 0.0
    futuro = np.array([pr[i:i + 22].max() for i in range(len(pr))])
    for i in range(len(pr)):
        v += (futuro[i] - v) * (.075 if futuro[i] > v else .018)
        g[i] = v
    g = np.interp(np.arange(n) / h, np.arange(len(g)), g)
    return y * db(-2.0 - 11.0 * g)[:, None].astype(np.float32)


# --- ambiente --------------------------------------------------------------------------------------------------------------
def rumore(n, seme, lo, hi, lento=.0, quanto=.0):
    r = np.random.default_rng(seme)
    x = filtro(r.normal(0, 1, (n, 2)).astype(np.float32), lo, hi)
    if quanto:
        k = np.interp(np.arange(n) / SR, np.arange(0, n / SR + 1 / lento, 1 / lento), 1 + quanto * r.normal(0, 1, len(np.arange(0, n / SR + 1 / lento, 1 / lento))))
        x *= np.clip(k, .05, 3)[:, None]
    return x / (np.sqrt((x ** 2).mean()) + 1e-9)


def gocce(n, seme, ogni, f0, f1, dur, forma='grillo'):
    """richiami brevi sparsi nel tempo: grilli, cicale, uccelli, scoppiettii"""
    r = np.random.default_rng(seme)
    y = np.zeros((n, 2), np.float32)
    t = 0.0
    while t < n / SR:
        d = dur * r.uniform(.7, 1.3)
        m = int(d * SR)
        q = np.arange(m) / SR
        f = r.uniform(f0, f1)
        if forma == 'grillo':
            w = np.sin(2 * np.pi * f * q) * (np.sin(2 * np.pi * 31 * q) > .2) * np.sin(np.pi * q / d) ** .5
        elif forma == 'uccello':
            fr = f * (1 + .22 * np.sin(2 * np.pi * r.uniform(6, 13) * q + r.uniform(0, 6)) * np.linspace(1, .4, m) + r.uniform(-.2, .2) * q / d)
            w = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * q / d) ** 2 * (np.sin(2 * np.pi * r.uniform(3, 7) * q) > -.3)
        else:
            w = r.normal(0, 1, m) * np.exp(-q / (d * .16))
        g = r.uniform(.25, 1.0)
        a = int(t * SR)
        b = min(n, a + m)
        if b > a:
            y[a:b] += (pan(w, r.uniform(-.8, .8)) * g)[: b - a]
        t += r.exponential(ogni) + (d if forma != 'scoppio' else 0)
    return y


@lru_cache(None)
def registrati():
    f = CLIP / 'suoni.json'
    return json.loads(f.read_text()) if f.exists() else {}


def clip(nome, n, seme):
    """una registrazione di pubblico dominio, allungata finché serve con dissolvenze"""
    R = registrati().get(nome)
    if not R:
        return None
    r = np.random.default_rng(seme)
    y = np.zeros((n, 2), np.float32)
    p = 0
    ov = int(.6 * SR)
    j = int(r.integers(len(R)))
    while p < n:
        x = carica(CLIP / R[j % len(R)]['file'])
        x = x if x.ndim == 2 else np.stack([x, x], 1)
        x = x / (np.sqrt((x ** 2).mean()) + 1e-6)
        x = np.clip(x, -6, 6)
        f = min(ov, len(x) // 3)
        x = x.copy()
        x[:f] *= np.sin(np.linspace(0, np.pi / 2, f))[:, None]
        x[-f:] *= np.cos(np.linspace(0, np.pi / 2, f))[:, None]
        q = min(len(x), n - p)
        y[p:p + q] += x[:q]
        p += len(x) - f
        j += 1
    return y


def letto(nome, n, seme):
    """un suono di fondo lungo n campioni, a volume medio 1 circa"""
    c = clip(nome, n, seme)
    if nome == 'brezza':
        return rumore(n, seme, 180, 900, .25, .5) * db(-44)
    if nome == 'vento':
        return (c * db(-34)) if c is not None else rumore(n, seme, 120, 700, .3, .6) * db(-36)
    if nome == 'vento forte':
        return (c * db(-28)) if c is not None else rumore(n, seme, 90, 900, .5, .6) * db(-29)
    if nome == 'grilli':
        return gocce(n, seme, .55, 4200, 4900, .7) * db(-40) + gocce(n, seme + 1, 1.1, 3600, 3900, 1.1) * db(-44)
    if nome == 'cicale':
        x = rumore(n, seme, 4800, 7600, 1.2, .45)
        t = np.arange(n) / SR
        return x * (1 + .8 * np.sin(2 * np.pi * 43 * t))[:, None] * db(-51)
    if nome == 'uccelli':
        return gocce(n, seme, 1.5, 2600, 4300, .32, 'uccello') * db(-37) if c is None else c * db(-38)
    if nome in ('fuoco', 'fuoco forte'):
        g = 0 if nome == 'fuoco' else 9
        return rumore(n, seme, 60, 420, 2.5, .3) * db(-42 + g) + filtro(gocce(n, seme, .10, 0, 1, .035, 'scoppio'), 900, 7000) * db(-30 + g)
    if nome in ('ruscello', 'fontana'):
        x = c if c is not None else rumore(n, seme, 500, 5000, 8, .25)
        return x * db(-37)
    if nome in ('risacca', 'onde forti'):
        x = c if c is not None else rumore(n, seme, 100, 2200, .16, .8)
        return x * db(-33 if nome == 'risacca' else -25)
    if nome == 'gabbiani':
        return c * db(-41) if c is not None else None
    if nome in ('pioggia', 'pioggia lontana'):
        x = c if c is not None else rumore(n, seme, 700, 9000)
        return x * db(-33 if nome == 'pioggia' else -40)
    if nome in ('piazza', 'brusio'):
        # voci lontane indistinte
        r = np.random.default_rng(seme)
        y = np.zeros((n, 2), np.float32)
        for k in range(9):
            x = rumore(n, seme + 30 + k, 160 * 1.12 ** k, 320 * 1.13 ** k, 4.2, .9)
            y += x * r.uniform(.5, 1)
        return filtro(y, 180, 1500) * db(-49 if nome == 'piazza' else -51)
    if nome in ('sala', 'casa', 'stalla'):
        return rumore(n, seme, 60, 260) * db(-52)
    if nome == 'grotta':
        return rumore(n, seme, 50, 220, .2, .3) * db(-46) + filtro(gocce(n, seme, 2.6, 900, 1500, .05, 'grillo'), 500, 4000) * db(-44)
    if nome == 'sotto acqua':
        return rumore(n, seme, 30, 260, .3, .5) * db(-30)
    if nome == 'legno':
        return (c * db(-40)) if c is not None else rumore(n, seme, 80, 400, .4, .5) * db(-42)
    if nome == 'pecore':
        return None
    return None


def tuono(seme, forte=1.0):
    c = clip('tuoni', int(5.0 * SR), seme)
    if c is None:
        c = rumore(int(5 * SR), seme, 30, 300)
    t = np.arange(len(c)) / SR
    return c * (np.minimum(1, t / .05) * np.exp(-t / 1.9))[:, None] * db(-20) * forte


def ambiente(L, suoni):
    n = int(L['durata'] * SR)
    y = np.zeros((n, 2), np.float32)
    S = L['scene']
    k = 0
    while k < len(S):                                        # scene di fila nello stesso posto: un suono solo, senza stacchi
        j = k
        su = suoni[str(S[k]['i'])]
        while j + 1 < len(S) and suoni[str(S[j + 1]['i'])]['suoni'] == su['suoni']:
            j += 1
        a, b = max(0, S[k]['t0'] - .4), min(L['durata'], S[j]['t1'] + .4)
        i, m = int(a * SR), int((b - a) * SR)
        m = min(m, n - i)
        z = np.zeros((m, 2), np.float32)
        for q, nome in enumerate(dict.fromkeys(su['suoni'])):
            x = letto(nome, m, zlib.crc32(f"{L['id']}{k}{nome}".encode()) % 9973 + q)
            if x is not None:
                z += x[:m]
            if nome == 'tuoni':
                r = np.random.default_rng(k)
                t = r.uniform(1.5, 3)
                while t < b - a - 3:
                    w = tuono(int(r.integers(99)), r.uniform(.5, 1.0))
                    p = int(t * SR)
                    e = min(m, p + len(w))
                    z[p:e] += w[: e - p]
                    t += r.uniform(4.5, 8)
        f = min(int(.8 * SR), m // 3)
        z[:f] *= np.linspace(0, 1, f)[:, None]
        z[-f:] *= np.linspace(1, 0, f)[:, None]
        y[i:i + m] += z
        k = j + 1
    return y


def passi(L, suoni):
    """i passi di chi cammina, piano"""
    n = int(L['durata'] * SR)
    y = np.zeros((n + SR, 2), np.float32)
    for s in L['scene']:
        su = suoni[str(s['i'])]
        for w, (nome, ta, tb, v) in enumerate(su['passi'][:3]):
            r = np.random.default_rng(zlib.crc32(nome.encode()) + s['i'])
            ta, tb = max(ta, s['t0']), min(tb, s['t1'])
            t = ta + .1
            corsa = v > 1.8
            while t < tb - .1:
                m = int(.13 * SR)
                q = np.arange(m) / SR
                x = filtro(r.normal(0, 1, m), 90, 900 if not su['interno'] else 1600) * np.exp(-q / .028) + .5 * filtro(r.normal(0, 1, m), 1800, 6000) * np.exp(-q / .05) * (.5 if su['interno'] else 1)
                i = int(t * SR)
                y[i:i + m] += pan(x.astype(np.float32), -.1 + .2 * (w % 2)) * db(-35 if not corsa else -30) * r.uniform(.7, 1.1)
                t += (.31 if corsa else .53) * r.uniform(.95, 1.05)
    return y[:n]


def fatti(L, suoni):
    """rumori di ciò che accade: porte, pietre, mura, luce che scende"""
    n = int(L['durata'] * SR)
    y = np.zeros((n + 8 * SR, 2), np.float32)

    def metti(w, t, g):
        i = int(max(0, t) * SR)
        w = w if w.ndim == 2 else np.stack([w, w], 1)
        e = min(len(y), i + len(w))
        y[i:e] += w[: e - i] * db(g)
    for s in L['scene']:
        su = suoni[str(s['i'])]
        for chi, t, h, posa in su['fatti']:
            r = np.random.default_rng(zlib.crc32(f"{s['i']}{chi}".encode()))
            if t is None:
                continue
            if chi in ('mura', 'pietratomba'):
                d = 5.0 if chi == 'mura' else 2.6
                m = int(d * SR)
                q = np.arange(m) / SR
                x = rumore(m, 3, 28, 170, 6, .5) * (np.minimum(1, q / .3) * np.exp(-np.maximum(0, q - d * .5) / .7))[:, None]
                metti(x, t, -21 if chi == 'mura' else -28)
                if chi == 'mura':
                    metti(filtro(gocce(m, 5, .05, 0, 1, .22, 'scoppio'), 120, 2600) * np.exp(-q / 1.7)[:, None], t + .2, -20)
            elif chi == 'fuococielo':
                m = int(4 * SR)
                q = np.arange(m) / SR
                metti(rumore(m, 5, 60, 1800, 7, .5) * (np.minimum(1, q / .12) * np.exp(-q / 1.2))[:, None], t, -22)
            elif chi in ('porta', 'catene'):
                for k in range(3 if chi == 'catene' else 2):
                    m = int(.30 * SR)
                    q = np.arange(m) / SR
                    x = sum(np.sin(2 * np.pi * f * q) * np.exp(-q / .05) for f in ((820, 1310, 2170) if chi == 'catene' else (110, 165, 240)))
                    metti((x * .1).astype(np.float32), t + k * .16 + r.uniform(0, .05), -14)
            elif chi in ('luce', 'gloria', 'stella', 'colomba', 'angelo'):
                m = int(3.4 * SR)
                q = np.arange(m) / SR
                x = np.stack([sum(np.sin(2 * np.pi * f * (1 + .0007 * c) * q + k) / (k + 2) for k, f in enumerate((1174.7, 1760, 2349.3, 3520))) for c in (0, 1)], 1)
                metti((x * (np.minimum(1, q / .9) * np.exp(-np.maximum(0, q - 1) / .8))[:, None]).astype(np.float32), t - .3, -40)
            elif chi == 'acque':
                m = int(6 * SR)
                q = np.arange(m) / SR
                x = letto('onde forti', m, 7)
                metti(x * (np.minimum(1, q / 1.2) * np.exp(-np.maximum(0, q - 3.4) / 1.2))[:, None], t, 2)
            elif chi in ('sasso_volo', 'sasso'):
                m = int(.5 * SR)
                q = np.arange(m) / SR
                metti(rumore(m, 9, 700, 5000) * (np.sin(np.pi * q / .5) ** 2)[:, None], t, -36)
    return y[:n]


def mix(sid, L, suoni, file):
    import pyloudnorm as pl
    v, pr = voci(L, suoni)
    m = musica(L, pr)
    a = ambiente(L, suoni) + passi(L, suoni) + fatti(L, suoni)
    h = SR // 50                                             # anche l'ambiente fa spazio alle parole, ma poco
    q = pr[: len(pr) // h * h].reshape(-1, h).max(1)
    q = np.convolve(q, np.ones(30) / 30, 'same')
    q = np.interp(np.arange(len(pr)) / h, np.arange(len(q)), q)
    a = a * db(-3.5 * q)[:, None].astype(np.float32)
    y = v + m + a
    n = len(y)
    f = int(1.8 * SR)
    y[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.3
    y[: int(.03 * SR)] *= np.linspace(0, 1, int(.03 * SR))[:, None]
    M = pl.Meter(SR)
    l = M.integrated_loudness(y.astype(np.float64))
    y = y * db(-16 - l)
    # limitatore morbido sui picchi
    p = np.abs(y).max(1)
    b = int(.004 * SR)
    from scipy.ndimage import maximum_filter1d, uniform_filter1d
    g = np.minimum(1, .84 / np.maximum(maximum_filter1d(p, 2 * b + 1), 1e-6))
    y = y * uniform_filter1d(g, 2 * b + 1)[:, None]
    y = np.clip(y, -.89, .89)
    sf.write(str(file), y.astype(np.float32), SR, subtype='PCM_16')
    k = pr > 0
    rms = lambda x, k: float(20 * np.log10(np.sqrt((x[k] ** 2).mean()) + 1e-9))
    return dict(volume=round(float(M.integrated_loudness(y.astype(np.float64))), 1), picco=round(float(20 * np.log10(np.abs(y).max())), 1), voce_su_musica=round(rms(v, k) - rms(m, k), 1), voce_su_ambiente=round(rms(v, k) - rms(a, k), 1), durata=round(n / SR, 2))
