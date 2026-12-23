"""
Mette un cartone finito nell'app.

  python pubblica.py <storia> [altre…]        copia <storia>.mp4, .jpg, .vtt in public/cartoni e aggiorna src/content/cartoons.json
  python pubblica.py stato <storia> <stato>   da-produrre | in-produzione | in-revisione | completato

Pubblica solo se il controllo automatico (controllo.json) è superato; il vecchio MP4 illustrato della stessa storia viene
tolto, perché il cartone lo sostituisce (la versione illustrata resta visibile nell'app, disegnata al momento).
"""
import hashlib
import json
import re
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
OUT = HERE.parent / 'out' / 'serie'
MAN = ROOT / 'src' / 'content' / 'cartoons.json'
VECCHI = ROOT / 'src' / 'content' / 'videoFiles.json'
DEST = ROOT / 'public' / 'cartoni'
STATI = ('da-produrre', 'in-produzione', 'in-revisione', 'completato')


def scrivi(f, d):
    f.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n')


def pubblica(sid):
    d = OUT / sid
    c = json.loads((d / 'controllo.json').read_text())
    if c['errori']:
        raise SystemExit(f"{sid}: controllo non superato: {c['errori']}")
    DEST.mkdir(parents=True, exist_ok=True)
    f = d / f'{sid}.mp4'
    for a, b in ((f, f'{sid}.mp4'), (d / 'copertina.jpg', f'{sid}.jpg'), (d / f'{sid}.vtt', f'{sid}.vtt')):
        shutil.copyfile(a, DEST / b)
    m = json.loads(MAN.read_text())
    copione = json.loads((ROOT / 'src' / 'content' / 'videoAudio.json').read_text())['videos'][sid]['hash']
    v = hashlib.sha1(f.read_bytes() + (d / f'{sid}.vtt').read_bytes() + (d / 'copertina.jpg').read_bytes()).hexdigest()[:8]
    m['episodes'][sid] = dict(v=v, hash=copione, bytes=f.stat().st_size, duration=round(c['durata'], 1))
    m['episodes'] = dict(sorted(m['episodes'].items()))
    m['status'].pop(sid, None)
    scrivi(MAN, m)
    o = json.loads(VECCHI.read_text())
    if o['videos'].pop(sid, None):
        scrivi(VECCHI, o)
    (ROOT / 'public' / 'video-files' / f'{sid}.mp4').unlink(missing_ok=True)
    print(f"{sid}: pubblicato, {f.stat().st_size / 1e6:.1f} MB, {c['durata']:.0f} s")


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'stato':
        assert a[2] in STATI, STATI
        m = json.loads(MAN.read_text())
        m['status'][a[1]] = a[2]
        scrivi(MAN, m)
    else:
        for x in a:
            pubblica(x)
