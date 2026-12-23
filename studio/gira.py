"""
Gira le inquadrature di un episodio (si può interrompere e riprendere: i fotogrammi già fatti si saltano).

  python gira.py tempesta --prova [--shots 1a,1b] [--istanti 3]     provini piccoli e veloci: out/tempesta/prova/<inquadratura>.jpg
  python gira.py tempesta [--shots 1a,1b] [--worker 1/2]             fotogrammi definitivi: out/tempesta/girato/<inquadratura>/00001.png
"""
import argparse
import importlib.util
import json
import os
import sys
import time
import warnings
from pathlib import Path

warnings.filterwarnings('ignore')
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import bpy  # noqa: E402
import numpy as np  # noqa: E402

from lp import film  # noqa: E402
from lp.lips import Voices  # noqa: E402
from lp.render import setup_cycles  # noqa: E402
from lp.stage import Stage  # noqa: E402


def episode(name):
    d = HERE / 'episodes' / name
    sp = importlib.util.spec_from_file_location(f'regia_{name}', d / 'regia.py')
    m = importlib.util.module_from_spec(sp)
    sp.loader.exec_module(m)
    v = Voices(HERE / 'out' / name / 'voci', d / 'copione.json')
    return [s.time(v) for s in m.SHOTS], v


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('episodio')
    ap.add_argument('--shots')
    ap.add_argument('--prova', action='store_true')
    ap.add_argument('--istanti', type=int, default=3)
    ap.add_argument('--tempi')
    ap.add_argument('--anima', action='store_true', help='anteprima animata piccola: out/<episodio>/anteprima/<inquadratura>/')
    ap.add_argument('--cadute', action='store_true', help='nei provini simula anche la stoffa')
    ap.add_argument('--worker', default='1/1')
    ap.add_argument('--dim', default='960x540')
    ap.add_argument('--spp', type=int, default=4)
    a = ap.parse_args()
    shots, voices = episode(a.episodio)
    if a.shots:
        shots = [s for s in shots if s.id in a.shots.split(',')]
    k, n = map(int, a.worker.split('/'))
    out = HERE / 'out' / a.episodio / ('prova' if a.prova else 'girato')
    out.mkdir(parents=True, exist_ok=True)
    if a.prova:
        import cv2
        from lp.grade import develop
        from lp.post import LOOKS
        for s in shots[k - 1::n]:
            t0 = time.time()
            st = Stage(s, voices, fast=not a.cadute)
            w, h = (480, 270) if a.dim == '960x540' else map(int, a.dim.split('x'))
            setup_cycles(a.spp if a.spp != 4 else 3, w, h)
            film.passes()
            ts = [float(x) for x in a.tempi.split(',')] if a.tempi else [s.dur * (i + .5) / a.istanti for i in range(a.istanti)]
            ims = []
            for t in ts:
                st.frame(t)
                img = film.shoot(out / f'{s.id}.png', 'high')
                ims.append((develop(img, **LOOKS[s.sky])[..., ::-1] * 255).astype(np.uint8))
                (out / f'{s.id}.png').unlink()
            im = np.concatenate(ims, 1)
            cv2.putText(im, f'{s.id}  {s.dur:.1f}s', (8, 20), cv2.FONT_HERSHEY_SIMPLEX, .55, (255, 255, 255), 1, cv2.LINE_AA)
            cv2.imwrite(str(out / f'{s.id}.jpg'), im, [cv2.IMWRITE_JPEG_QUALITY, 90])
            print(f'{s.id}: {time.time() - t0:.1f} s', flush=True)
        return
    # ogni processo prende la prima inquadratura libera
    if a.anima:
        a.dim, a.spp = '480x270', 2
        out = HERE / 'out' / a.episodio / 'anteprima'
        out.mkdir(parents=True, exist_ok=True)
    w, h = map(int, a.dim.split('x'))
    for s in shots:
        d = out / s.id
        d.mkdir(exist_ok=True)
        N = int(round(s.dur * s.fps)) + 1
        todo = [i for i in range(N) if not (d / f'{i:05d}.png').exists()]
        if not todo:
            continue
        lock = d / 'in-corso'
        if lock.exists():
            try:
                os.kill(int(lock.read_text()), 0)
                continue
            except (ProcessLookupError, ValueError):
                pass
        lock.write_text(str(os.getpid()))
        t0 = time.time()
        st = Stage(s, voices, fast=a.anima and not a.cadute)
        setup_cycles(a.spp, w, h)
        film.passes(depth=True)
        print(f'{s.id}: {len(todo)} fotogrammi, scena pronta in {time.time() - t0:.0f} s', flush=True)
        meta = json.loads((d / 'camera.json').read_text()) if (d / 'camera.json').exists() else {}
        for i in todo:
            t1 = time.time()
            st.frame(i / s.fps)
            bpy.context.view_layer.update()
            meta[str(i)] = dict(m=[list(r) for r in st.co.matrix_world], lens=st.cam.lens, focus=st.focus, loc=st.boat.loc.tolist(), R=st.boat.R.tolist(), flash=float(s.flash(i / s.fps)) if s.flash else 0.0)
            film.shoot(d / f'{i:05d}.png', 'balanced' if a.anima else 'high', depth=d / f'{i:05d}.z.png')
            if i % 12 == 0:
                (d / 'camera.json').write_text(json.dumps(meta))
                print(f'  {s.id} {i}/{N} {time.time() - t1:.1f} s', flush=True)
        (d / 'camera.json').write_text(json.dumps(meta))
        lock.unlink()


if __name__ == '__main__':
    main()
