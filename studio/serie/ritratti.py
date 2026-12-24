"""
Il ritratto di ogni personaggio del catalogo, con lo stesso volto e gli stessi abiti dei cartoni.

  python serie/ritratti.py parte/totale [id…]     scrive public/personaggi/<id>.jpg (288×288)

I gruppi («gli Israeliti») non hanno un volto solo: restano senza ritratto.
"""
import json
import os
import re
import sys
import time
from pathlib import Path

os.environ.setdefault('LP_NUM_THREADS', '1')
HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent)]
import cv2
import numpy as np

ROOT = HERE.parent.parent
DEST = ROOT / 'public' / 'personaggi'
LATO = 288
SFONDI = {                                                   # dove incontriamo ciascuno, sempre sfocato
    'palace': 'saul davide gionata mefiboset salomone regina-di-sceba hiram acab gezabele nabucodonosor dario ester mardocheo haman assuero artaserse erode pilato candace daniele',
    'egypt': 'faraone potifar giuseppe',
    'temple': 'eli samuele isaia zaccaria simone-il-fariseo nicodemo giuseppe-d-arimatea esdra fariseo-della-parabola aaronne stefano',
    'shore': 'pietro andrea giacomo giovanni filippo natanaele giona giulio-il-centurione aristarco',
    'desert': 'mose elia giovanni-battista agar magi eliu amici-di-giobbe giobbe miriam ministro-etiope',
    'house': 'maria-madre-di-gesu elisabetta marta maria-di-betania figlia-di-giairo vedova-di-sarepta rebecca naomi giuseppe-sposo-di-maria anania sara',
    'city': 'giairo zaccheo bartimeo donna-con-emorragia centurione-di-cafarnao servo-del-centurione lebbroso paralitico cieco-nato uomo-zoppo barabba giovane-ricco neemia sanballat tobia rahab pubblicano-della-parabola paolo sila carceriere',
    'garden': 'adamo eva maria-maddalena angelo-del-signore angelo-gabriele tommaso il-quarto-uomo gesu',
}
SERI = set('golia haman erode sanballat tobia gezabele acab faraone nabucodonosor caino saul barabba giuda-iscariota giobbe fariseo-della-parabola pilato'.split())
RACCOLTI = set('giobbe lebbroso paralitico cieco-nato malfattore-pentito agar pubblicano-della-parabola'.split())


def catalogo():
    s = (ROOT / 'src' / 'content' / 'characters.ts').read_text()
    out = []
    for r in re.findall(r"^  \{ id: .*\},?$", s, re.M):
        g = lambda k: (re.search(rf"\b{k}: '([^']+)'", r) or [None, None])[1]
        if g('look') and g('kind') != 'gruppo':
            out.append((g('id'), g('look')))
    return out


def main():
    i, n = map(int, sys.argv[1].split('/'))
    solo = set(sys.argv[2:])
    dove = {x: k for k, v in SFONDI.items() for x in v.split()}
    J = sorted(((dove.get(a, 'field'), a, b) for a, b in catalogo() if not solo or a in solo))
    J = [j for k, j in enumerate(J) if k * n // len(J) == i]
    if not J:
        return
    import gira
    from motore import pose
    from motore.camera import Operatore
    from motore.gl import GL
    from motore.scena import Regia
    d = gira.cartella(f'ritratti{i}')
    d.mkdir(parents=True, exist_ok=True)
    sc = [dict(i=k, k=str(k), tipo='story', luogo=l, rif=None, t0=5.0 * k, t1=5.0 * k + 5, eventi=[], frasi=[], cues=[], vecchi=[], punti=[], cast=f'{b} stand 200', luce=None) for k, (l, a, b) in enumerate(J)]
    (d / 'linea.json').write_text(json.dumps(dict(id=d.name, titolo='', sotto='', passo='', durata=5.0 * len(sc), scene=sc, intere=[], musica=[], riferimento='')))
    gl = GL(1280, 720, 1.25, 2048, 3072)
    R = Regia(gl, d.name)
    O = Operatore(R)
    DEST.mkdir(parents=True, exist_ok=True)
    for k, (l, a, b) in enumerate(J):
        t0 = time.time()
        pose.UMORE['stand'] = 'severo' if a in SERI and a not in RACCOLTI else 'triste' if a in RACCOLTI else 'sorriso'
        S = R.metti(k)
        q = dict(k=k, a=5.0 * k + 1.0, b=5.0 * k + 4.0, scena=k, tipo='primo', chi=S.persone[:1], film=5)
        O.scegli(S, q)
        t = next((x for x in np.arange(q['a'] + 1, q['b'], .15) if pose.blinks(x, S.persone[0].seme * 13 + 5, 3.4) < .03), q['a'] + 1.5)
        S.aggiorna(t - .04)
        S.aggiorna(t)
        cam, dist, st, cen = O.camera(S, q, t)
        look = dict(S.L.L.get('look') or {})
        look['exposure'] = look.get('exposure', 0) + q['luce']
        gl.formato('pieno')
        im = gl.frame(cam, O.luce(S, q, t, cam, cen), t, dof=(dist, st), look=look, extra=lambda g: S.particelle(t)).copy()[..., ::-1]
        # il quadrato intorno al volto
        m = S.persone[0].misura(t)
        at, to = np.asarray(cam['at'], float), np.asarray(cam['to'], float)
        f = (to - at) / np.linalg.norm(to - at)
        r_ = np.cross(f, [0, 0, 1])
        r_ /= np.linalg.norm(r_)
        u_ = np.cross(r_, f)
        p = np.asarray(m['viso'], float) - at
        x = 640 + p @ r_ / (p @ f) * cam['lens'] / 36 * 1280
        y = 360 - p @ u_ / (p @ f) * cam['lens'] / 36 * 1280
        alto = np.linalg.norm(np.asarray(m['cima'], float) - np.asarray(m['viso'], float)) / (p @ f) * cam['lens'] / 36 * 1280
        z = float(np.clip(alto * 4.6, 420, 720))
        x0 = int(np.clip(x - z / 2, 0, 1280 - z))
        y0 = int(np.clip(y - z * .47, 0, 720 - z))
        q_ = cv2.resize(im[y0:y0 + int(z), x0:x0 + int(z)], (LATO, LATO), interpolation=cv2.INTER_AREA)
        cv2.imwrite(str(DEST / f'{a}.jpg'), q_, [cv2.IMWRITE_JPEG_QUALITY, 84, cv2.IMWRITE_JPEG_PROGRESSIVE, 1, cv2.IMWRITE_JPEG_OPTIMIZE, 1])
        print(a, b, l, round(time.time() - t0, 1), 's', flush=True)


if __name__ == '__main__':
    main()
