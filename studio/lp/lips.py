"""Labiale: dalle battute registrate (parole con i tempi) alle posizioni della bocca, fotogramma per fotogramma."""
import json
import re
import unicodedata
from pathlib import Path

import numpy as np

RATE = 60

V = {
    'a': dict(jawOpen=.62, mouthLowerDownLeft=.30, mouthLowerDownRight=.30, mouthUpperUpLeft=.12, mouthUpperUpRight=.12),
    'e': dict(jawOpen=.38, mouthSmileLeft=.16, mouthSmileRight=.16, mouthStretchLeft=.18, mouthStretchRight=.18, mouthLowerDownLeft=.18, mouthLowerDownRight=.18),
    'i': dict(jawOpen=.20, mouthSmileLeft=.30, mouthSmileRight=.30, mouthStretchLeft=.24, mouthStretchRight=.24),
    'o': dict(jawOpen=.42, mouthFunnel=.55, mouthPucker=.12),
    'u': dict(jawOpen=.20, mouthPucker=.62, mouthFunnel=.28),
    'M': dict(jawOpen=.0, mouthPressLeft=.42, mouthPressRight=.42, mouthRollLower=.28, mouthRollUpper=.18),
    'F': dict(jawOpen=.08, mouthRollLower=.52, mouthUpperUpLeft=.20, mouthUpperUpRight=.20),
    'T': dict(jawOpen=.20, mouthLowerDownLeft=.10, mouthLowerDownRight=.10),
    'S': dict(jawOpen=.10, mouthStretchLeft=.22, mouthStretchRight=.22, mouthLowerDownLeft=.14, mouthLowerDownRight=.14),
    'C': dict(jawOpen=.12, mouthFunnel=.42),
    'K': dict(jawOpen=.24),
    '_': dict(),
}
NAMES = sorted({k for d in V.values() for k in d})


def phones(word):
    """lettere italiane → posizioni della bocca, con un peso di durata"""
    w = ''.join(c for c in unicodedata.normalize('NFKD', word.lower()) if c.isalpha() or c in "'")
    accent = [i for i, c in enumerate(unicodedata.normalize('NFC', word.lower())) if c in 'àèéìòóù']
    out, i = [], 0
    w = w.replace("'", '')
    n = len(w)
    vow = [k for k, c in enumerate(w) if c in 'aeiou']
    stress = vow[-1] if accent else (vow[-2] if len(vow) > 1 else (vow[0] if vow else -1))
    while i < n:
        c, nx = w[i], w[i + 1] if i + 1 < n else ''
        if c in 'aeiou':
            out.append((c, 1.45 if i == stress else .95))
        elif c in 'mbp':
            out.append(('M', .8))
        elif c in 'fv':
            out.append(('F', .75))
        elif c == 's' and nx == 'c' and i + 2 < n and w[i + 2] in 'ei':
            out.append(('C', .9))
            i += 1
        elif c in 'cg' and nx in 'ei':
            out.append(('C', .7))
        elif c in 'sz':
            out.append(('S', .75))
        elif c in 'tdnlr':
            out.append(('T', .55))
        elif c in 'cgqkxjyw':
            out.append(('K', .55))
        elif c == 'h':
            pass
        i += 1
    return out


def track(wav, sr, words, power=1.0):
    """pesi delle espressioni a RATE campioni al secondo"""
    n = int(len(wav) / sr * RATE) + 8
    wav = np.concatenate([wav, np.zeros(int(sr * 12 / RATE))])      # la bocca si richiude dopo l'ultima parola
    X = np.zeros((n, len(NAMES)))
    for w, a, b in words:
        ph = phones(w)
        if not ph:
            continue
        d = np.array([p[1] for p in ph])
        e = a + np.concatenate([[0], np.cumsum(d)]) / d.sum() * max(b - a, .06)
        for (p, _), x, y in zip(ph, e[:-1], e[1:]):
            i, j = int(round((x - .035) * RATE)), int(round((y - .035) * RATE))
            i = max(i, 0)
            j = max(j, i + 1)
            for k, v in V[p].items():
                X[i:min(j, n), NAMES.index(k)] = v
    # la voce decide quanto si apre la bocca
    hop = sr / RATE
    env = np.array([np.sqrt(np.mean(wav[int(k * hop):int((k + 2) * hop)] ** 2) + 1e-9) for k in range(n)])
    env = env / (np.quantile(env, .92) + 1e-6)
    g = np.exp(-.5 * (np.arange(-6, 7) / 1.9) ** 2)
    g /= g.sum()
    env = np.convolve(env, g, 'same')
    closed = [NAMES.index(k) for k in ('mouthPressLeft', 'mouthPressRight', 'mouthRollLower', 'mouthRollUpper')]
    Y = np.stack([np.convolve(X[:, i], g, 'same') for i in range(X.shape[1])], 1)
    jaw = NAMES.index('jawOpen')
    Y[:, jaw] *= np.clip(.45 + .75 * env, .3, 1.35) * power
    sil = np.clip(env * 6, 0, 1)
    for i in range(Y.shape[1]):
        if i not in closed:
            Y[:, i] *= sil
    # m, b, p: labbra davvero chiuse
    shut = Y[:, closed[0]] / .42
    Y[:, jaw] *= 1 - np.clip(shut, 0, 1) ** 1.5
    return Y


class Voices:
    def __init__(self, folder, script):
        self.dir = Path(folder)
        self.lines = {l['id']: dict(l, scene=s['id']) for s in json.loads(Path(script).read_text())['scenes'] for l in s['lines']}
        self.info = {}
        for k in self.lines:
            f = self.dir / f'{k}.json'
            if f.exists():
                self.info[k] = json.loads(f.read_text())
        self.cache = {}

    def dur(self, k):
        if k in self.info:
            return self.info[k]['d']
        return .35 + len(self.lines[k]['text']) / 14.5      # stima finché la battuta non è registrata

    def mouth(self, k, t):
        """bocca della battuta k al tempo t dal suo inizio"""
        if k not in self.info or t < -.1 or t > self.dur(k) + .15:
            return {}
        if k not in self.cache:
            import soundfile as sf
            w, sr = sf.read(str(self.dir / f'{k}.wav'))
            power = dict(grido=1.35, comando=.80, piano=.85).get(self.lines[k].get('manner'), 1.0)      # chi comanda con calma non spalanca la bocca
            self.cache[k] = track(w, sr, self.info[k]['words'], power)
        X = self.cache[k]
        i = np.clip(t * RATE, 0, len(X) - 1.001)
        a = int(i)
        v = X[a] * (1 - i + a) + X[a + 1] * (i - a)
        return {n: float(x) for n, x in zip(NAMES, v) if x > .004}

    def energy(self, k, t):
        """intensità della voce, per accompagnare le parole con testa e sopracciglia"""
        m = self.mouth(k, t)
        return m.get('jawOpen', 0)
