"""Mette nell'app le letture registrate dai computer della fabbrica (studio/out/letture): MP3 e registro."""
import json
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PARTI = ROOT / 'studio' / 'out' / 'letture'
MAN = ROOT / 'src' / 'content' / 'readAudio.json'

man = json.loads(MAN.read_text())
n = 0
for info in sorted(PARTI.glob('*.json')):
    mp3 = info.with_suffix('.mp3')
    if not mp3.exists():
        continue
    shutil.move(mp3, ROOT / 'public' / 'read-audio' / mp3.name)
    man['items'][info.stem] = json.loads(info.read_text())
    n += 1
man['items'] = dict(sorted(man['items'].items()))
MAN.write_text(json.dumps(man, separators=(',', ':'), ensure_ascii=False) + '\n')
print(f'{n} letture con la voce della narratrice')
