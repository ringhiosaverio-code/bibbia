"""
Registra le letture dell'app (storie, preghiere, salmi, versetti del giorno) con la voce neurale
Kokoro «Sara» (voice_kokoro.py, offline e gratuita). Per passare alla voce narrante dei video
(Chatterbox, voice.py) basta importare da `voice`: tutte le letture verrebbero rifatte (molte ore).

Uso:
  node scripts/video-audio/export-readings.mjs /tmp/readings.json
  python scripts/video-audio/build_readings.py /tmp/readings.json <cartella-voce>

Scrive public/read-audio/<chiave>.mp3 e src/content/readAudio.json (durata e inizio di ogni paragrafo).
Registra solo le letture nuove; elimina i file delle letture che non esistono più.
"""
import json, subprocess, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from voice_kokoro import Voice, VOICE  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
OUT_DIR = ROOT / 'public' / 'read-audio'
MANIFEST = ROOT / 'src' / 'content' / 'readAudio.json'

LEAD = 0.25      # silenzio iniziale
SEG_GAP = 0.6    # pausa tra un paragrafo (o versetto) e il successivo
TAIL = 0.8       # silenzio finale


def main():
    data = json.loads(Path(sys.argv[1]).read_text())
    vdir = Path(sys.argv[2])
    voice = Voice(vdir)
    sr = voice.sr
    manifest = json.loads(MANIFEST.read_text()) if MANIFEST.exists() else {}
    items = manifest.get('items', {}) if manifest.get('voice') == VOICE else {}
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    silence = lambda sec: b'\x00\x00' * int(sr * sec)
    keys = {it['key'] for it in data['items']}
    done = 0
    for it in data['items']:
        mp3 = OUT_DIR / f"{it['key']}.mp3"
        if it['key'] in items and mp3.exists():
            continue
        pcm = bytearray(silence(LEAD))
        starts = []
        for i, text in enumerate(it['segments']):
            starts.append(round(max(0.0, len(pcm) / 2 / sr - 0.1), 3) if i else 0.0)
            pcm += voice.pcm(text)
            pcm += silence(SEG_GAP if i < len(it['segments']) - 1 else TAIL)
        duration = round(len(pcm) / 2 / sr, 2)
        subprocess.run(
            ['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(sr), '-ac', '1', '-i', '-',
             '-codec:a', 'libmp3lame', '-b:a', '32k', '-ar', '24000', '-ac', '1', str(mp3)],
            input=bytes(pcm), check=True)
        items[it['key']] = {'d': duration, 's': starts}
        done += 1
        print(f"{it['label']}: {duration:.1f} s, {mp3.stat().st_size // 1024} KB", flush=True)
        if done % 20 == 0:
            write(items, keys)
    write(items, keys)


def write(items, keys):
    for gone in set(items) - keys:
        items.pop(gone)
        (OUT_DIR / f'{gone}.mp3').unlink(missing_ok=True)
    MANIFEST.write_text(json.dumps({'voice': VOICE, 'items': dict(sorted(items.items()))}, separators=(',', ':'), ensure_ascii=False) + '\n')


if __name__ == '__main__':
    main()
