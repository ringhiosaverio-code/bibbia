"""python audio/musica.py tempesta → out/tempesta/audio/musica.wav"""
import importlib
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
import numpy as np
import soundfile as sf


def times(ep):
    import gira
    from lp.edit import spoken, timeline
    shots, v = gira.episode(ep)
    at, tot = timeline(shots)
    return shots, v, {**at, 'fine': tot}, {k: (a, b) for k, a, b, _ in spoken(shots, v)}


if __name__ == '__main__':
    ep = sys.argv[1]
    from audio.orchestra import SR, concert
    _, _, T, L = times(ep)
    out = ROOT / 'out' / ep / 'audio'
    out.mkdir(parents=True, exist_ok=True)
    s = importlib.import_module(f'episodes.{ep}.musica').compose(T, L, T['fine'] + 6.5)
    x = concert(s, out / 'parti', log=print)
    x *= .5 / np.quantile(np.abs(x), .9995)
    sf.write(out / 'musica.wav', x.astype(np.float32), SR, subtype='FLOAT')
    print('durata', round(len(x) / SR, 1), 'note', sum(len(n) for n in s.notes.values()))
