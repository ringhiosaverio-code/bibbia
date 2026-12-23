"""
La catena di montaggio: quanti processi si vogliono, ognuno prende il prossimo lavoro libero.

  python fabbrica.py ok <storia> [altre…]    il provino è stato guardato e va bene: la storia si può girare
  python fabbrica.py lavora                  gira e monta le storie approvate, nell'ordine di ordine.txt; si ferma quando non c'è altro
  python fabbrica.py lavora sempre           come sopra, ma resta in attesa di nuove approvazioni
  python fabbrica.py stato                   a che punto è ogni storia
"""
import json
import os
import subprocess
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / 'out' / 'serie'
ORDINE = [s for r in (HERE / 'ordine.txt').read_text().splitlines() if not r.startswith('#') for s in r.split()]


def conta(sid):
    d = OUT / sid
    if not (d / 'piano.json').exists():
        return 0, 0
    n = len(json.loads((d / 'piano.json').read_text())['q'])
    return sum((d / 'q' / f'{k:03d}.mp4').exists() for k in range(n)), n


def vivo(f):
    """un lavoro è preso se il processo che l'ha preso esiste ancora"""
    try:
        return Path(f"/proc/{int(f.read_text() or 0)}").exists()
    except (ValueError, FileNotFoundError):
        return False


def prendi(f):
    if f.exists() and not vivo(f):
        f.unlink(missing_ok=True)
    try:
        with open(f, 'x') as h:
            h.write(str(os.getpid()))
        return True
    except FileExistsError:
        return False


def corri(cmd, log):
    with open(log, 'a') as f:
        return subprocess.run([sys.executable, str(HERE / 'gira.py'), *cmd], stdout=f, stderr=subprocess.STDOUT).returncode


def lavora(sempre=False):
    guasti = {}
    while True:
        fatto = False
        for sid in ORDINE:
            d = OUT / sid
            if not (d / 'ok').exists() or (d / f'{sid}.mp4').exists() or guasti.get(sid, 0) > 2:
                continue
            a, n = conta(sid)
            if a < n:
                libere = n - a - sum(vivo(f) for f in (d / 'q').glob('*.presa'))
                if libere <= 0:
                    continue
                if corri(['gira', sid], d / f'gira-{os.getpid()}.log'):
                    guasti[sid] = guasti.get(sid, 0) + 1
                fatto = True
                break
            if n and prendi(d / 'monta.presa'):
                if corri(['monta', sid], d / 'monta.log'):
                    guasti[sid] = guasti.get(sid, 0) + 1
                    print(sid, 'montaggio non riuscito: vedi monta.log', flush=True)
                (d / 'monta.presa').unlink(missing_ok=True)
                fatto = True
                break
        if not fatto:
            if not sempre and all((OUT / s / f'{s}.mp4').exists() or not (OUT / s / 'ok').exists() or guasti.get(s, 0) > 2 for s in ORDINE):
                return
            time.sleep(4)


def stato():
    man = json.loads((HERE.parent.parent / 'src' / 'content' / 'cartoons.json').read_text())['episodes']
    for sid in ORDINE:
        d = OUT / sid
        a, n = conta(sid)
        c = d / 'controllo.json'
        e = json.loads(c.read_text())['errori'] if c.exists() and (d / f'{sid}.mp4').exists() else None
        print(f"{sid:20s}", 'pubblicata' if sid in man else f'montata {e or "buona"}' if e is not None else f'girate {a}/{n}' if (d / 'ok').exists() else f'provino pronto ({n} inquadrature)' if n and (d / 'provino.jpg').exists() else '-')


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'ok':
        for s in a[1:]:
            assert s in ORDINE and (OUT / s / 'provino.jpg').exists(), s
            (OUT / s / 'ok').write_text('')
    elif a[0] == 'lavora':
        lavora('sempre' in a)
    else:
        stato()
