"""
I materiali della produzione dentro il repository, in forma leggera: voci dei personaggi, musiche, suoni, copioni, piani di
ripresa. Così ogni computer della fabbrica (.github/workflows/cartoni.yml) può girare un cartone partendo da zero.

  python materiali.py salva                da studio/out a studio/materiali (solo ciò che manca o è cambiato)
  python materiali.py voci                 conserva solo le battute nuove
  python materiali.py stendi [storia …]    da studio/materiali a studio/out, più i piani già approvati in studio/regia
  python materiali.py piano <storia …>     conserva in studio/regia tempi, inquadrature e provino di una storia
"""
import gzip
import lzma
import shutil
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
STUDIO = HERE.parent
OUT, MAT, REGIA = STUDIO / 'out', STUDIO / 'materiali', STUDIO / 'regia'
PIANO = ('linea.json', 'piano.json', 'provino.jpg')


def ff(a, b, *k):
    b.parent.mkdir(parents=True, exist_ok=True)
    t = b.with_name('_' + b.name)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(a), *k, str(t)], check=True)
    t.replace(b)


def nuovo(a, b):
    return not b.exists() or b.stat().st_mtime < a.stat().st_mtime


def voci():
    """le battute registrate che non sono ancora nei materiali"""
    (MAT / 'voci').mkdir(parents=True, exist_ok=True)
    n = 0
    for f in sorted((OUT / 'serie' / 'voci').glob('*.json')):
        a = MAT / 'voci' / f'{f.stem}.flac'
        if not a.exists() or not (MAT / 'voci' / f.name).exists() or (MAT / 'voci' / f.name).read_bytes() != f.read_bytes():
            ff(f.with_suffix('.wav'), a, '-c:a', 'flac', '-compression_level', '12')
            shutil.copyfile(f, MAT / 'voci' / f.name)
            n += 1
    print(n, 'battute nuove,', len(list((MAT / 'voci').glob('*.flac'))), 'in tutto')


def salva():
    MAT.mkdir(exist_ok=True)
    voci()
    L = []
    for f in sorted((OUT / 'serie' / 'musica').glob('*.flac')):
        a = MAT / 'musica' / f'{f.stem}.opus'
        if nuovo(f, a):
            L.append((f, a, '-c:a', 'libopus', '-b:a', '192k'))
    for f in sorted((OUT / 'suoni').glob('*.flac')):
        a = MAT / 'suoni' / f'{f.stem}.opus'
        if nuovo(f, a):
            L.append((f, a, '-c:a', 'libopus', '-b:a', '112k'))
    with ThreadPoolExecutor(4) as ex:
        list(ex.map(lambda x: ff(*x), L))
    for f in ('battute.json', 'tagli.json'):
        shutil.copyfile(OUT / 'serie' / f, MAT / f)
    sys.path[:0] = [str(HERE), str(STUDIO)]
    import guardaroba
    G = MAT / 'guardaroba'                                  # gli abiti già tagliati: le altre macchine non hanno bisogno di Blender
    G.mkdir(exist_ok=True)
    servono = {f.name + '.xz': f for f in guardaroba.capi()}
    for f in G.iterdir():
        if f.name not in servono:
            f.unlink()
    with ThreadPoolExecutor(4) as ex:
        list(ex.map(lambda x: (G / x[0]).write_bytes(lzma.compress(x[1].read_bytes(), preset=9)), [x for x in servono.items() if not (G / x[0]).exists()]))
    (MAT / 'caratteri').mkdir(exist_ok=True)
    for f in (OUT / 'caratteri').glob('*.ttf'):             # Cormorant Garamond (licenza OFL), convertito dal pacchetto dell'app
        shutil.copyfile(f, MAT / 'caratteri' / f.name)
    (MAT / 'app.json.gz').write_bytes(gzip.compress((OUT / 'app.json').read_bytes(), 9, mtime=0))
    print(len(L), 'file audio aggiornati,', round(sum(f.stat().st_size for f in MAT.rglob('*') if f.is_file()) / 1e6, 1), 'MB in tutto')


def stendi(storie=()):
    L = [(f, OUT / 'serie' / 'voci' / f'{f.stem}.wav') for f in (MAT / 'voci').glob('*.flac')]
    L += [(f, OUT / 'serie' / 'musica' / f'{f.stem}.flac') for f in (MAT / 'musica').glob('*.opus')]
    L += [(f, OUT / 'suoni' / f'{f.stem}.flac') for f in (MAT / 'suoni').glob('*.opus')]
    with ThreadPoolExecutor(4) as ex:
        list(ex.map(lambda x: ff(*x, '-c:a', 'pcm_s16le' if x[1].suffix == '.wav' else 'flac', '-sample_fmt', 's16'), [x for x in L if not x[1].exists()]))
    (OUT / 'serie' / 'voci').mkdir(parents=True, exist_ok=True)
    for f in (MAT / 'voci').glob('*.json'):
        shutil.copyfile(f, OUT / 'serie' / 'voci' / f.name)
    for f in ('battute.json', 'tagli.json'):
        shutil.copyfile(MAT / f, OUT / 'serie' / f)
    for f in (MAT / 'guardaroba').glob('*.xz'):
        g = OUT / 'guardaroba' / f.stem
        g.parent.mkdir(exist_ok=True)
        if not g.exists():
            g.write_bytes(lzma.decompress(f.read_bytes()))
    (OUT / 'caratteri').mkdir(parents=True, exist_ok=True)
    for f in (MAT / 'caratteri').glob('*.ttf'):
        shutil.copyfile(f, OUT / 'caratteri' / f.name)
    (OUT / 'app.json').write_bytes(gzip.decompress((MAT / 'app.json.gz').read_bytes()))
    for d in REGIA.glob('*'):
        if (d / 'piano.json').exists() and (not storie or d.name in storie):
            (OUT / 'serie' / d.name / 'q').mkdir(parents=True, exist_ok=True)
            for n in PIANO:
                shutil.copyfile(d / n, OUT / 'serie' / d.name / n)
    print(len(L), 'file audio pronti')


def piano(storie):
    for s in storie:
        d = REGIA / s
        d.mkdir(parents=True, exist_ok=True)
        for n in PIANO:
            shutil.copyfile(OUT / 'serie' / s / n, d / n)


if __name__ == '__main__':
    a = sys.argv[1:]
    {'salva': lambda: salva(), 'voci': lambda: voci(), 'stendi': lambda: stendi(a[1:]), 'piano': lambda: piano(a[1:])}[a[0]]()
