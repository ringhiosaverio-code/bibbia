"""
Controllo di qualità del movimento, senza disegnare nulla:
  python controlla.py tempesta [--shots 1f,2c]
Per ogni attore di ogni inquadratura misura la velocità di mani, testa e bacino (nelle coordinate della barca) e quanto le mani
arrivano davvero dove devono. Segnala gli scatti: un braccio che si muove a più di 4,5 m/s o una testa che gira a più di 330°/s
nella vita vera quasi non esistono, e sullo schermo sembrano errori.
"""
import sys

import numpy as np

import gira
from lp.act import Body
from lp.characters import CHARACTERS
from lp.hair import Head
from lp.human import Human

LIMITS = dict(mano=4.5, testa=330, bacino=1.6, polso=.05)


class Lite:
    """attore senza corpo visibile: solo ossa e misure"""

    def __init__(self, name):
        s = CHARACTERS[name]
        self.h = Human(s['shape'], **s['style'])
        self.H = Head(self.h)


def angle(a, b):
    return np.degrees(np.arccos(np.clip((np.trace(a.T @ b) - 1) / 2, -1, 1)))


def check(shot, voices, actors, fps=24):
    from lp.stage import Stage
    st = Stage.__new__(Stage)
    st.shot, st.voices = shot, voices
    out = []
    for n in shot.cast:
        a = actors.setdefault(n, Lite(n))
        b = Body(a, 1 + list(CHARACTERS).index(n))
        st.actors = {n: (a, b)}
        T = np.arange(0, shot.dur, 1 / fps)
        P = {k: [] for k in ('hand_l', 'hand_r', 'head', 'pelvis')}
        R, miss = [], (0, 0, '')
        for t in T:
            s, p, _ = st.pose(n, t, np.eye(3))
            for k in P:
                P[k].append(p.P[k])
            R.append(p.R['head'])
            for h in 'lr':
                q = (s.get('hands') or {}).get(h) or {}
                if 'to' in q and 'rel' not in q:
                    miss = max(miss, (float(np.linalg.norm(p.P[f'hand_{h}'] - p.arm[h]['to'])), t, h))
        v = {k: np.linalg.norm(np.diff(np.array(x), axis=0), axis=1) * fps for k, x in P.items()}
        w = np.array([angle(x, y) for x, y in zip(R[:-1], R[1:])]) * fps
        row = dict(mano=max(v['hand_l'].max(), v['hand_r'].max()), testa=w.max(), bacino=v['pelvis'].max(), polso=miss[0])
        when = dict(mano=T[int(np.argmax(np.maximum(v['hand_l'], v['hand_r'])))], testa=T[int(w.argmax())], bacino=T[int(v['pelvis'].argmax())], polso=miss[1])
        row['lato'] = miss[2]
        out.append((shot.id, n, row, when))
    return out


if __name__ == '__main__':
    ep = sys.argv[1]
    ids = sys.argv[sys.argv.index('--shots') + 1].split(',') if '--shots' in sys.argv else None
    k, m = (int(x) for x in (sys.argv[sys.argv.index('--worker') + 1] if '--worker' in sys.argv else '1/1').split('/'))
    shots, voices = gira.episode(ep)
    bad, actors = 0, {}
    for s in [s for s in shots if not ids or s.id in ids][k - 1::m]:
        try:
            rows = check(s, voices, actors)
        except ValueError as e:
            print(s.id, 'ERRORE', e)
            bad += 1
            continue
        for i, n, row, when in rows:
            over = [f'{q} {row[q]:.2f} (a {when[q]:.2f} s)' for q in LIMITS if row[q] > LIMITS[q]]
            if over or ids:
                bad += bool(over)
                print(f'{i} {n:9s}', ' · '.join(over) or 'a posto', row['lato'] if row['polso'] > LIMITS['polso'] else '', '' if not ids else {q: round(float(row[q]), 2) for q in LIMITS})
    print('movimenti da rivedere:', bad)
