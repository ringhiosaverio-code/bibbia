"""
Le registrazioni d'ambiente (tutte CC0, pubblico dominio, da FSD50K/Freesound) pronte per il montaggio.
  python prepara_suoni.py <cartella-fsd>     → studio/out/suoni/*.flac e suoni.json (con autori, per i crediti)
"""
import json
import sys
from pathlib import Path

import numpy as np
import pyloudnorm as pl
import soundfile as sf
from scipy.signal import butter, resample_poly, sosfilt

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / 'out' / 'suoni'
SR = 48000
USO = {'risacca': [55041, 82270, 425072], 'onde forti': [77468, 392647, 425074], 'vento': [393004, 420321, 422864], 'vento forte': [400992, 411846, 420324], 'tuoni': [424136, 394070, 394071, 399326, 399327, 414064, 240791, 414050, 434352],
       'pioggia': [427549, 405460], 'pioggia lontana': [401719], 'gabbiani': [174892, 379086, 192766], 'uccelli': [414710, 427085], 'legno': [159645], 'ruscello': [224011, 254130], 'fontana': [254130], 'remi': [316579, 316580, 316593, 316597], 'ali': [240469], 'tuffo': [425824, 398038], 'secchio': [417752, 417992]}


def main(folder):
    folder = Path(folder)
    meta = {str(x[1]): x for x in json.loads((folder / 'cc0.json').read_text())}
    OUT.mkdir(parents=True, exist_ok=True)
    out, crediti = {}, {}
    for nome, ids in USO.items():
        for i in ids:
            f = folder / 'clips' / f'{i}.wav'
            if not f.exists():
                print('manca', nome, i)
                continue
            x, r = sf.read(str(f), dtype='float32', always_2d=True)
            g = np.gcd(r, SR)
            x = resample_poly(x, SR // g, r // g, axis=0).astype(np.float32)
            x = sosfilt(butter(2, 45, 'highpass', fs=SR, output='sos'), x, axis=0).astype(np.float32)
            k = np.where(np.abs(x).max(1) > .004)[0]
            x = x[k[0]: k[-1] + 1]
            rms = 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
            pk = 20 * np.log10(np.abs(x).max() + 1e-9)
            sf.write(str(OUT / f'{i}.flac'), x / np.abs(x).max() * .9, SR)
            m = meta.get(str(i))
            out.setdefault(nome, []).append(dict(file=f'{i}.flac', d=round(len(x) / SR, 1), cresta=round(float(pk - rms), 1)))
            crediti[str(i)] = dict(titolo=m[4], autore=m[5], licenza='CC0 1.0', fonte=f'https://freesound.org/s/{i}/') if m else {}
            print(nome, i, round(len(x) / SR, 1), 's cresta', round(float(pk - rms), 1), m[4] if m else '')
    (OUT / 'suoni.json').write_text(json.dumps(out, indent=1))
    (HERE / 'suoni.json').write_text(json.dumps(crediti, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    main(sys.argv[1])
