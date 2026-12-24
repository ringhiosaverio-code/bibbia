"""
Le locandine: il momento che si riconosce a colpo d'occhio, scelto a mano in locandine.json e ridisegnato dal motore, senza scritte sopra.

  python locandine.py [nome…]                              rifà le immagini (tutte, o quelle indicate)
  python locandine.py prova foglio.jpg storia:secondi …    foglio di confronto per scegliere il momento
  python locandine.py versioni                             aggiorna solo il manifesto

In locandine.json ogni voce dice il secondo del film e il riquadro (x, y, larghezza in frazioni del fotogramma, sempre 16:9):
  cartoni   la locandina del cartone → public/cartoni/<storia>.jpg (cambia anche la versione nel manifesto)
  storie    l'immagine propria di una storia che si guarda dentro il cartone di un'altra (VIDEO_ALSO in src/content/videos.ts):
            «La chiamata di Abramo» e «Abramo e la promessa» stanno in «Abramo sotto le stelle», ma non sono la stessa scena
            → public/cartoni/storie/<storia>.jpg

Quando un cartone viene girato di nuovo, monta.py usa la stessa scelta: se le scene cambiano di posto si aggiorna il secondo.
"""
import hashlib
import json
import os
import sys
from concurrent.futures import ProcessPoolExecutor
from multiprocessing import get_context
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
CART = ROOT / 'public' / 'cartoni'
MAN = ROOT / 'src' / 'content' / 'cartoons.json'
SCELTE = json.loads((HERE / 'locandine.json').read_text())
W, H = 1600, 900


def ritaglia(im, x, y, w, largo):
    """il riquadro scelto, alla larghezza richiesta"""
    import cv2
    h, l = im.shape[:2]
    a, b = round(x * l), round(y * h)
    return cv2.resize(im[b:b + round(w * h), a:a + round(w * l)], (largo, largo * 9 // 16), interpolation=cv2.INTER_AREA)


def fermi(lavoro):
    """(cartone, secondi, larghezza) → i fotogrammi del film a quei secondi, disegnati di nuovo dal piano approvato"""
    sid, tempi, largo = lavoro
    os.environ.setdefault('LP_NUM_THREADS', '1')
    sys.path[:0] = [str(HERE), str(HERE.parent)]
    import gira as G
    from motore.camera import Operatore
    from motore.gl import GL
    from motore.scena import Regia
    gl = GL(largo, largo * 9 // 16, 1.25, 2048, 3072)
    R = Regia(gl, sid)
    O = Operatore(R)
    P = json.loads((G.cartella(sid) / 'piano.json').read_text())
    out = []
    for s in tempi:
        q = next((q for q in P['q'] if q['f0'] / G.FPS <= s < (q['f0'] + q['n']) / G.FPS), P['q'][-1])
        S = R.metti(q['scena'])
        t = q['a'] + s - q['f0'] / G.FPS                    # un ricordo mostra un altro momento della storia
        q = dict(q, chi=[S.persone[i] for i in q['ci']])
        for k in (3, 2, 1, 0):
            S.aggiorna(t - k / G.FPS)
        cam, d, st, cen = O.camera(S, q, t)
        look = dict(S.L.L.get('look') or {})
        look['exposure'] = look.get('exposure', 0) + q['luce']
        gl.formato('pieno')
        out.append(gl.frame(cam, O.luce(S, q, t, cam, cen), t, dof=(d, st), look=look, extra=lambda g: S.particelle(t)).copy()[..., ::-1].copy())
    return sid, out


def disegna(lavori):
    with ProcessPoolExecutor(2, mp_context=get_context('spawn'), max_tasks_per_child=1) as ex:            # un film per processo: la memoria torna libera
        yield from ex.map(fermi, lavori)


def prova(foglio, scelte, colonne=5):
    import cv2
    import numpy as np
    per = {}
    for x in scelte:
        sid, s = x.split(':')
        per.setdefault(sid, []).append(float(s))
    C = []
    for sid, ims in disegna([(s, t, 480) for s, t in per.items()]):
        for s, im in zip(per[sid], ims):
            cv2.rectangle(im, (0, 0), (9 * len(f'{sid} {s}') + 8, 20), (0, 0, 0), -1)
            cv2.putText(im, f'{sid} {s}', (4, 14), cv2.FONT_HERSHEY_SIMPLEX, .46, (255, 255, 255), 1, cv2.LINE_AA)
            C.append(im)
    while len(C) % colonne:
        C.append(C[0] * 0)
    cv2.imwrite(foglio, np.concatenate([np.concatenate(C[i:i + colonne], 1) for i in range(0, len(C), colonne)], 0))


def versione(sid):
    return hashlib.sha1(b''.join((CART / f'{sid}.{e}').read_bytes() for e in ('mp4', 'vtt', 'jpg'))).hexdigest()[:8]


def main(nomi):
    import cv2
    per = {}
    for sid, (s, *r) in SCELTE['cartoni'].items():
        if not nomi or sid in nomi:
            per.setdefault(sid, []).append((s, r, CART / f'{sid}.jpg', 960, None))
    for st, (sid, s, *r) in SCELTE['storie'].items():
        if not nomi or st in nomi:
            per.setdefault(sid, []).append((s, r, CART / 'storie' / f'{st}.jpg', 800, st))
    (CART / 'storie').mkdir(exist_ok=True)
    for sid, ims in disegna([(sid, [x[0] for x in L], W) for sid, L in per.items()]):
        for (s, r, f, largo, storia), im in zip(per[sid], ims):
            cv2.imwrite(str(f), ritaglia(im, *r, largo), [cv2.IMWRITE_JPEG_QUALITY, 84, cv2.IMWRITE_JPEG_PROGRESSIVE, 1, cv2.IMWRITE_JPEG_OPTIMIZE, 1])
            print(storia or sid, s, f.stat().st_size // 1000, 'KB', flush=True)
    versioni()


def versioni():
    """nel manifesto, l'impronta dei file come sono adesso: chi ha l'app riceve subito le immagini nuove"""
    m = json.loads(MAN.read_text())
    m['posters'] = {f.stem: hashlib.sha1(f.read_bytes()).hexdigest()[:8] for f in sorted((CART / 'storie').glob('*.jpg'))}
    for sid, e in m['episodes'].items():
        e['v'] = versione(sid)
    MAN.write_text(json.dumps(m, ensure_ascii=False, indent=1) + '\n')


if __name__ == '__main__':
    a = sys.argv[1:]
    prova(a[1], a[2:]) if a[:1] == ['prova'] else versioni() if a == ['versioni'] else main(a)
