"""Unisce le narrazioni registrate dagli altri computer (studio/out/pezzi) nei file dell'app e dello studio."""
import gzip
import json
import shutil
from pathlib import Path

STUDIO = Path(__file__).resolve().parent.parent
REPO = STUDIO.parent
PEZZI, MAT = STUDIO / 'out' / 'pezzi', STUDIO / 'materiali'
MAN = REPO / 'src' / 'content' / 'videoAudio.json'

man = json.loads(MAN.read_text())
tagli = json.loads((MAT / 'tagli.json').read_text())
app = json.loads(gzip.decompress((MAT / 'app.json.gz').read_bytes()))
video = {v['id']: v for v in app['videos']}
fatti = sorted(f.stem for f in PEZZI.glob('*.json'))
for sid in fatti:
    p = json.loads((PEZZI / f'{sid}.json').read_text())
    a = man['videos'][sid] = p['audio']
    man['voice'] = a['voice']
    video[sid]['audio'] = dict(src=f'/video-audio/{sid}.mp3', duration=a['duration'], starts=a['starts'], cues=a['cues'])
    if 'tagli' in p:
        tagli[sid] = p['tagli']
    shutil.copyfile(PEZZI / f'{sid}.mp3', REPO / 'public' / 'video-audio' / f'{sid}.mp3')
man['videos'] = dict(sorted(man['videos'].items()))
MAN.write_text(json.dumps(man, indent=1, ensure_ascii=False) + '\n')
(MAT / 'tagli.json').write_text(json.dumps(tagli, ensure_ascii=False, indent=1))
(MAT / 'app.json.gz').write_bytes(gzip.compress(json.dumps(app, ensure_ascii=False).encode(), 9, mtime=0))
attesi = [v['id'] for v in json.loads((MAT / 'narrazione.json').read_text())['videos']]
mancano = [s for s in attesi if man['videos'].get(s, {}).get('voice') != man.get('voice')]
print(len(fatti), 'narrazioni raccolte;', 'mancano: ' + ' '.join(mancano) if mancano else 'nessuna mancante')
