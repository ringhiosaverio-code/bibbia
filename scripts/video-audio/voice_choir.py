"""
Risposte dell'assemblea nella Messa ("Amen", "Rendiamo grazie a Dio", il ritornello del salmo, il Padre nostro):
più voci dicono insieme la stessa frase, come in chiesa. Tutte le voci sono sintetiche (Kokoro, Apache 2.0):
timbri diversi, ottenuti mescolando le voci del modello, guidati dalla voce delle letture.

Le altre voci vengono allineate a chi guida suono per suono (confronto degli spettri, DTW) e adattate senza
cambiarne il timbro (WSOLA): così le parole restano chiare. Restano pochi centesimi di secondo di differenza,
come succede tra persone vere, e un riverbero leggero le unisce.
"""
import re

import numpy as np

from voice_kokoro import SPEAKER, SPEED, _trim

# (timbro, volume, ritardo in secondi): la voce delle letture guida
GROUP = [
    ({SPEAKER: 1.0}, 1.0, 0.0),
    ({'im_nicola': 1.0}, 0.62, 0.010),
    ({'if_sara': 0.45, 'ef_dora': 0.55}, 0.46, 0.021),
    ({'im_nicola': 0.5, 'em_alex': 0.5}, 0.44, 0.016),
    ({'if_sara': 0.5, 'bf_emma': 0.5}, 0.34, 0.028),
]
PHRASE = 0.22  # pausa tra le frasi dette insieme (più breve di quella delle letture)
_CUT = re.compile(r'(?<=[.!?…;:,])\s+')


def phrases(text, longest=70):
    """Frasi brevi; le virgole contano solo quando la frase è lunga."""
    out = []
    for p in re.split(r'(?<=[.!?…;:])\s+', text):
        if len(p) <= longest:
            out.append(p)
            continue
        cur = ''
        for q in _CUT.split(p):
            if cur and len(cur) + len(q) > longest * 0.75:
                out.append(cur)
                cur = q
            else:
                cur = f'{cur} {q}'.strip()
        out.append(cur)
    return [p for p in out if re.search(r'\w', p)]


def _room(sr, seconds=0.5, seed=7):
    """Riverbero di una piccola chiesa: rumore che si spegne."""
    rng = np.random.default_rng(seed)
    n = int(sr * seconds)
    t = np.arange(n) / sr
    ir = rng.standard_normal(n) * np.exp(-t * 11.0)
    ir[: int(sr * 0.012)] = 0
    # toglie gli acuti con una media mobile: il riverbero vero è scuro
    ir = np.convolve(ir, np.ones(9) / 9, mode='same')
    return ir / np.sqrt(np.sum(ir ** 2))


HOP = 240  # 10 ms


def _features(x):
    """Spettro a bande (scala mel), senza il timbro medio della voce."""
    n = 720
    win = np.hanning(n)
    pad = np.concatenate([np.zeros(n // 2), x, np.zeros(n)])
    frames = np.stack([pad[i: i + n] * win for i in range(0, len(x), HOP)])
    mag = np.abs(np.fft.rfft(frames, 1024)) + 1e-5
    hz = np.fft.rfftfreq(1024, 1 / 24000)
    mel = lambda f: 2595 * np.log10(1 + f / 700)
    edges = np.interp(np.linspace(mel(90), mel(7000), 26), mel(hz), np.arange(len(hz)))
    bands = np.stack([mag[:, int(edges[i]): max(int(edges[i]) + 1, int(edges[i + 2]))].mean(1) for i in range(24)], 1)
    f = np.log(bands)
    loud = f.mean(1, keepdims=True)
    f = f - loud
    f = (f - f.mean(0)) / (f.std(0) + 1e-3)
    loud = (loud - loud.mean()) / (loud.std() + 1e-3)
    return np.concatenate([f, loud * 3.0], 1)


def _path(a, b):
    """Per ogni istante di a, l'istante corrispondente di b (DTW con passi limitati)."""
    A, B = _features(a), _features(b)
    n, m = len(A), len(B)
    d = np.sqrt(np.maximum(0, (A ** 2).sum(1)[:, None] + (B ** 2).sum(1)[None] - 2 * A @ B.T))
    cost = np.full((n + 2, m + 2), np.inf)
    cost[1, 1] = 0
    back = np.zeros((n + 2, m + 2), dtype=np.int8)
    for i in range(2, n + 2):
        row = d[i - 2]
        c0 = cost[i - 1, 1:-1]                 # (1,1)
        c1 = cost[i - 2, 1:-1] + 0.5 * (d[i - 3] if i > 2 else 0)   # (2,1): b più lenta
        c2 = np.concatenate([[np.inf], cost[i - 1, 1:-2]])          # (1,2): b più veloce
        c2 = c2 + 0.5 * np.concatenate([[0], row[:-1]])
        stack = np.stack([c0, c1, c2])
        k = np.argmin(stack, 0)
        cost[i, 2:] = stack[k, np.arange(m)] + row
        back[i, 2:] = k
    j = 2 + int(np.argmin(cost[n + 1, 2:] + 0.02 * np.arange(m)[::-1]))
    if not np.isfinite(cost[n + 1, j]):
        return np.linspace(0, m - 1, n)
    pts, i = [], n + 1
    while i > 1 and j > 1:
        pts.append((i - 2, j - 2))
        k = back[i, j]
        i, j = (i - 1, j - 1) if k == 0 else (i - 2, j - 1) if k == 1 else (i - 1, j - 2)
    pts = np.array(pts[::-1])
    y = np.interp(np.arange(n), pts[:, 0], pts[:, 1])
    # movimento graduale: niente scatti
    k = np.hanning(9)
    ext = np.concatenate([y[0] + np.arange(-4, 0), y, y[-1] + np.arange(1, 5)])
    return np.convolve(ext, k / k.sum(), mode='valid')


def _warp(x, path, length):
    """Segue i tempi di chi guida senza cambiare l'altezza della voce (WSOLA)."""
    n, hop, reach = 960, 480, 200
    win = np.hanning(n + 1)[:n]
    pad = np.concatenate([np.zeros(n), x, np.zeros(3 * n)])
    out = np.zeros(length + 2 * n)
    norm = np.zeros(length + 2 * n)
    prev = None
    for t in range(0, length + hop, hop):
        want = int(np.interp(t / HOP, np.arange(len(path)), path) * HOP) + n - n // 2
        want = min(max(want, reach), len(pad) - n - reach - hop - 1)
        at = want
        if prev is not None:
            nat = pad[prev + hop: prev + hop + n]
            if nat.any():
                seg = pad[want - reach: want + reach + n]
                c = np.correlate(seg, nat, mode='valid')
                e = np.convolve(seg ** 2, np.ones(n), mode='valid')
                at = want - reach + int(np.argmax(c / np.sqrt(e + 1e-6)))
        out[t: t + n] += pad[at: at + n] * win
        norm[t: t + n] += win
        prev = at
    y = out / np.maximum(norm, 1e-3)
    return y[n // 2: n // 2 + length].astype(np.float32)


class Choir:
    def __init__(self, voice):
        self.v = voice
        self.k = voice.k
        self.sr = voice.sr
        self.styles = [sum(w * self.k.get_voice_style(n) for n, w in mix.items()) for mix, _, _ in GROUP]
        self.ir = _room(self.sr)
        self.cache = {}
        # quanto è più lenta (o veloce) ogni voce rispetto a chi guida: si impara dalle prime frasi
        self.ratio = [1.0] * len(GROUP)

    def _say(self, text, style, speed):
        s, sr = self.k.create(text, voice=style, speed=speed, lang='it')
        return _trim(s, sr)

    def _phrase(self, text):
        lead = self._say(text, self.styles[0], SPEED)
        out = np.zeros(len(lead) + int(self.sr * 0.12), dtype=np.float32)
        ref = np.sqrt(np.mean(lead ** 2)) + 1e-6
        for i, ((_, gain, delay), style) in enumerate(zip(GROUP, self.styles)):
            if i == 0:
                s = lead
            else:
                s = self._say(text, style, SPEED * self.ratio[i])
                off = len(s) / max(1, len(lead))
                self.ratio[i] = float(np.clip(self.ratio[i] * (0.6 + 0.4 * off), 0.75, 1.35))
                s = _warp(s, _path(lead, s), len(lead))
            s = s * (ref / (np.sqrt(np.mean(s ** 2)) + 1e-6)) * gain
            at = int(self.sr * delay)
            n = min(len(s), len(out) - at)
            out[at: at + n] += s[:n]
        return out

    def pcm(self, text):
        """PCM 16 bit mono della frase detta da tutti."""
        if text in self.cache:
            return self.cache[text]
        parts = phrases(self.v._clean(text))
        gap = np.zeros(int(self.sr * PHRASE), dtype=np.float32)
        dry = np.concatenate([x for i, p in enumerate(parts) for x in ([gap] if i else []) + [self._phrase(p)]])
        tail = np.concatenate([dry, np.zeros(int(self.sr * 0.45), dtype=np.float32)])
        n = len(tail) + len(self.ir) - 1
        wet = np.fft.irfft(np.fft.rfft(tail, n) * np.fft.rfft(self.ir, n), n)[: len(tail)]
        mix = tail + 0.16 * wet.astype(np.float32)
        mix *= 0.86 / max(1e-6, float(np.max(np.abs(mix))))
        pcm = (np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes()
        self.cache[text] = pcm
        return pcm
