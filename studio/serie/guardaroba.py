"""
Taglia gli abiti di tutti i personaggi di tutte le storie (serve Blender come modulo: si fa sul computer di studio) e
controlla che nessuno manchi. Le macchine della fabbrica ricevono gli abiti già tagliati con materiali.py, senza Blender.

  python guardaroba.py            taglia ciò che manca
"""
import json
import sys
from multiprocessing import get_context
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent)]


def personaggi():
    """tutti i nomi che compaiono nelle scene, più i volti della folla"""
    from motore.personaggi import DI_SCENA, FOLLA
    A = json.loads((HERE.parent / 'out' / 'app.json').read_text())
    N = {e.split()[0] for v in A['videos'] for c in v['cast'] for e in c.split(';') if e.strip()}
    return [f'folla{k}' for k in range(len(FOLLA))] + sorted({x for x in N if x in A['looks']} | set(DI_SCENA))


def capi():
    """ogni abito tagliato che serve: file → un personaggio che lo porta"""
    from motore import personaggi as P
    from motore import vesti as V
    D = {}
    for n in personaggi():
        for c in V.capi(n, P.scheda(n)):
            D.setdefault(V.scaffale(*c), n)
    return D


def fai(n):
    from motore import personaggi as P
    from motore import vesti as V
    try:
        V.vesti(n, P.scheda(n), fresh=True)
        return n, 'ok'
    except Exception as e:                                          # noqa: BLE001
        return n, f'ERRORE {type(e).__name__}: {e}'


if __name__ == '__main__':
    D = capi()
    M = sorted({n for f, n in D.items() if not f.exists()})
    print(len(personaggi()), 'personaggi,', len(D), 'abiti; da tagliare:', M, flush=True)
    if M:
        with get_context('spawn').Pool(3) as p:
            for x in p.imap_unordered(fai, M):
                print(*x, flush=True)
        manca = [f.name for f in capi() if not f.exists()]
        print('mancano ancora:', manca or 'nessuno')
