"""
Mette un cartone finito nell'app.

  python pubblica.py <storia> [altre…]        copia <storia>.mp4, .jpg, .vtt in public/cartoni e aggiorna src/content/cartoons.json
  python pubblica.py --visto <storia> […]     come sopra, per un cartone guardato per intero: accetta l'avviso sui volti (è una media)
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


def fonte(sid):
    """Dove sta l'episodio: consegnato dalla fabbrica (public/cartoni + studio/regia) oppure girato qui (out/serie)."""
    d = OUT / sid
    c = HERE.parent / 'regia' / sid / 'controllo.json'
    if c.exists() and (DEST / f'{sid}.mp4').exists():
        return c, DEST / f'{sid}.mp4', DEST / f'{sid}.jpg', DEST / f'{sid}.vtt'
    return d / 'controllo.json', d / f'{sid}.mp4', d / 'copertina.jpg', d / f'{sid}.vtt'


def pubblica(sid, visto=False):
    controllo, video, locandina, testi = fonte(sid)
    c = json.loads(controllo.read_text())
    errori = [e for e in c['errori'] if not (visto and e == 'volti poco visibili')]
    if errori:
        raise SystemExit(f'{sid}: controllo non superato: {errori}')
    DEST.mkdir(parents=True, exist_ok=True)
    for a, est in ((video, 'mp4'), (locandina, 'jpg'), (testi, 'vtt')):
        if a.parent != DEST:
            shutil.copyfile(a, DEST / f'{sid}.{est}')
    m = json.loads(MAN.read_text())
    copione = json.loads((ROOT / 'src' / 'content' / 'videoAudio.json').read_text())['videos'][sid]['hash']
    v = hashlib.sha1(video.read_bytes() + testi.read_bytes() + locandina.read_bytes()).hexdigest()[:8]
    # l'ordine nel file è quello di pubblicazione: l'app mostra per primi gli ultimi arrivati
    m['episodes'][sid] = dict(v=v, hash=copione, bytes=video.stat().st_size, duration=round(c['durata'], 1))
    m['status'].pop(sid, None)
    scrivi(MAN, m)
    o = json.loads(VECCHI.read_text())
    if o['videos'].pop(sid, None):
        scrivi(VECCHI, o)
    (ROOT / 'public' / 'video-files' / f'{sid}.mp4').unlink(missing_ok=True)
    print(f"{sid}: pubblicato, {video.stat().st_size / 1e6:.1f} MB, {c['durata']:.0f} s")


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'stato':
        assert a[2] in STATI, STATI
        m = json.loads(MAN.read_text())
        m['status'][a[1]] = a[2]
        scrivi(MAN, m)
    else:
        for x in a:
            if x != '--visto':
                pubblica(x, '--visto' in a)
        from miniature import tutte
        tutte()
