"""
Uno sguardo al cartone finito: 24 fotogrammi in un foglio (finale.jpg) e gli errori trovati dal montaggio.

  python controllo_finale.py <storia>
"""
import json
import sys
from pathlib import Path

import cv2
import numpy as np

OUT = Path(__file__).resolve().parents[1] / 'out' / 'serie'


def foglio(f, out, n=24, cols=6, w=426):
    c = cv2.VideoCapture(str(f))
    tot = int(c.get(cv2.CAP_PROP_FRAME_COUNT))
    fps = c.get(cv2.CAP_PROP_FPS)
    vuoi = [int((i + .35) / n * tot) for i in range(n)]
    C, k = [], 0
    while len(C) < n:
        ok = c.grab()
        if not ok:
            break
        if k == vuoi[len(C)]:
            im = cv2.resize(c.retrieve()[1], (w, w * 9 // 16), interpolation=cv2.INTER_AREA)
            cv2.rectangle(im, (0, 0), (52, 17), (0, 0, 0), -1)
            cv2.putText(im, f'{int(k / fps) // 60}:{int(k / fps) % 60:02d}', (4, 13), cv2.FONT_HERSHEY_SIMPLEX, .42, (255, 255, 255), 1, cv2.LINE_AA)
            C.append(im)
        k += 1
    if len(C) < n:
        raise SystemExit(f'{f}: il video si interrompe al fotogramma {k} su {tot}')
    cv2.imwrite(str(out), np.concatenate([np.concatenate(C[i:i + cols], 1) for i in range(0, n, cols)], 0), [cv2.IMWRITE_JPEG_QUALITY, 82])


if __name__ == '__main__':
    for s in sys.argv[1:]:
        d = OUT / s
        foglio(d / f'{s}.mp4', d / 'finale.jpg')
        e = json.loads((d / 'controllo.json').read_text())
        print(s, 'errori:', e['errori'] or 'nessuno', '| durata', e['durata'], '| peso', e['peso'])
