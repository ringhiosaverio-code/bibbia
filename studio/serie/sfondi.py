"""
Le immagini dell'app fatte con lo stesso motore dei cartoni.

  python serie/sfondi.py scene [nome…]    un paesaggio 16:9 per ogni ambiente → public/scene/<nome>.webp
  python serie/sfondi.py cieli [nome…]    gli sfondi verticali della Home, secondo l'ora → public/scene/cielo-<nome>.webp
Con «prova» come primo argomento: immagini piccole in un solo foglio (out/sfondi.jpg), senza toccare l'app.
"""
import sys
import time
from pathlib import Path

RADICE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RADICE))
import numpy as np
import cv2

from motore import luoghi as Q
from motore.gl import GL

APP = RADICE.parent / 'public/scene'
CAM = (0, -7.4, 1.75, .3, 0, 1.55, 32)
# ambiente: (seme, stile, macchina) quando la veduta comune non è la più bella
VEDUTE = {
    'dawn': dict(seme=5, cam=(0, -8.6, 2.0, .2, 0, 2.3, 32)),
    'night': dict(seme=1, cam=(0, -8.6, 2.0, -.6, 0, 2.6, 32)),
    'star': dict(seme=1, cam=(0, -8.6, 1.9, -1.4, 0, 3.1, 30)),
    'path': dict(cam=(0, -9.0, 2.0, 0, 0, 2.1, 32)),
    'shore': dict(seme=1, cam=(0, -8.0, 1.9, .2, 0, 1.9, 32)),
    'jericho': dict(cam=(-7, -15, 3.4, .6, 9, 3.6, 34)),
    'walls': dict(cam=(-9, -12, 3.2, 1.5, 7, 3.0, 34)),
    'redsea': dict(luogo='redshore', seme=3, cam=(0, -9.0, 2.2, .8, 0, 2.6, 30)),
    'sea': dict(cam=(0, -8.0, 2.6, 0, 0, 2.9, 32)),
    'rephidim': dict(cam=(0, -8.6, 2.0, 0, 0, 2.1, 32)),
    'cross': dict(cam=(0, -8.6, 1.7, .6, 0, 2.6, 30)),
    'desert': dict(cam=(0, -8.6, 2.0, 0, 0, 2.1, 32)),
    'ladder': dict(cam=(0, -9.0, 1.8, 1.4, 0, 3.0, 28)),
}
CIELI = {
    'alba': dict(luogo='shore', seme=0, cam=(0, -9, 2.0, -.7, 0, 5.0, 27)),
    'giorno': dict(luogo='path', seme=0, cam=(0, -9, 2.2, 0, 0, 4.9, 27)),
    'tramonto': dict(luogo='shore', seme=2, cam=(0, -9, 2.0, .9, 0, 5.0, 27)),
    'notte': dict(luogo='shepherds', seme=0, cam=(0, -9, 2.2, .3, 0, 5.1, 27)),
    'natale': dict(luogo='star', seme=1, cam=(0, -9, 2.2, -1.0, 0, 5.2, 27)),
}


def scatta(gl, luogo, seme=0, stile='israele', cam=CAM, t=3.0):
    L = Q.costruisci(gl, luogo, seme, stile)
    try:
        c = dict(at=cam[:3], to=cam[3:6], lens=cam[6])
        for u in (t - .2, t - .1, t):                     # i primi fotogrammi assestano ombre, foglie e particelle
            L.aggiorna(u)
            im = gl.frame(c, L.luce(u, (0, -.4, .9), 3.2), u, look=L.L.get('look'), extra=lambda g: L.particelle(u))
        return im.copy()
    finally:
        L.butta()


def main():
    a = sys.argv[1:]
    prova = a[0] == 'prova'
    cosa, nomi = a[prova], a[prova + 1:]
    cieli = cosa == 'cieli'
    tavola = CIELI if cieli else {n: dict(dict(luogo=n), **VEDUTE.get(n, {})) for n in sorted(Q.REG)}
    nomi = nomi or list(tavola)
    W, H = ((270, 375) if cieli else (320, 180)) if prova else ((1080, 1500) if cieli else (960, 540))
    gl = GL(W, H, 1.0 if prova else 1.6, 1024 if prova else 2048, 2048 if prova else 4096)
    APP.mkdir(exist_ok=True)
    fogli = []
    for n in nomi:
        t0 = time.time()
        im = scatta(gl, **tavola[n])[..., ::-1]
        if prova:
            im = im.copy()
            for c, w in (((0, 0, 0), 3), ((255, 255, 255), 1)):
                cv2.putText(im, n, (6, 15), cv2.FONT_HERSHEY_SIMPLEX, .42, c, w, cv2.LINE_AA)
            fogli.append(im)
        else:
            cv2.imwrite(str(APP / f'{"cielo-" if cieli else ""}{n}.webp'), im, [cv2.IMWRITE_WEBP_QUALITY, 82])
        print(f'{n} {time.time() - t0:.1f}s', flush=True)
    if prova:
        k = 5 if cieli else 8
        while len(fogli) % k:
            fogli.append(fogli[0] * 0)
        cv2.imwrite(str(RADICE / f'out/sfondi-{cosa}-{nomi[0]}.jpg'), np.concatenate([np.concatenate(fogli[i:i + k], 1) for i in range(0, len(fogli), k)], 0), [1, 90])


main()
