"""
Dopo aver registrato la narratrice di un video: trova nella registrazione i punti in cui parlano i personaggi e mette
tutto in out/pezzi, da dove lo raccoglie il computer che unisce il lavoro degli altri (remoto/raccogli.py).

  python narra.py <cartella-modelli> <video>
"""
import json
import shutil
import sys

import tempi


def main(modelli, sid):
    R, O = tempi.REPO, tempi.STUDIO / 'out'
    voce = json.loads((R / 'src' / 'content' / 'videoAudio.json').read_text())['videos'][sid]
    app = json.loads((O / 'app.json').read_text())
    v = next(v for v in app['videos'] if v['id'] == sid)
    v['audio'] = dict(src=f'/video-audio/{sid}.mp3', duration=voce['duration'], starts=voce['starts'], cues=voce['cues'])
    (O / 'app.json').write_text(json.dumps(app, ensure_ascii=False))
    pezzo = dict(audio=voce)
    if json.loads((O / 'serie' / 'battute.json').read_text()).get(sid):
        tempi.tagli(modelli, [sid])
        pezzo['tagli'] = json.loads((O / 'serie' / 'tagli.json').read_text())[sid]
    d = O / 'pezzi'
    d.mkdir(parents=True, exist_ok=True)
    (d / f'{sid}.json').write_text(json.dumps(pezzo, ensure_ascii=False))
    shutil.copyfile(R / 'public' / 'video-audio' / f'{sid}.mp3', d / f'{sid}.mp3')


if __name__ == '__main__':
    main(*sys.argv[1:])
