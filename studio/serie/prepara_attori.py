"""Prepara una volta per tutte i modelli vestiti di tutti i personaggi della serie.  python prepara_attori.py [K/N]"""
import collections
import json
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from motore.gl import GL  # noqa: E402
from motore.personaggi import FOLLA, scheda  # noqa: E402
from motore.vesti import vesti  # noqa: E402

A = json.loads((Path(__file__).resolve().parents[1] / 'out' / 'app.json').read_text())
n = collections.Counter(e.split()[0] for v in A['videos'] for c in v['cast'] for e in c.split(';') if e.strip())
tutti = [f'folla{k}' for k in range(len(FOLLA))] + [x for x, _ in n.most_common() if x in A['looks']]
k, m = map(int, (sys.argv[1] if len(sys.argv) > 1 else '1/1').split('/'))
gl = GL(320, 180, 1.0, 512, 512)
for x in tutti[k - 1::m]:
    t = time.time()
    try:
        vesti(x, scheda(x), gl)
        print(f'{x} {time.time() - t:.1f} s', flush=True)
    except Exception as e:
        print('ERRORE', x, repr(e), flush=True)
