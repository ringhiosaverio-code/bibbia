"""
Registra le letture dell'app (storie, preghiere, salmi, versetti del giorno) con la voce neurale
Kokoro «Sara» (voice_kokoro.py, offline e gratuita). Per passare alla voce narrante dei video
(Chatterbox, voice.py) basta importare da `voice`: tutte le letture verrebbero rifatte (molte ore).

Uso semplice (un solo processo):
  node scripts/video-audio/export-readings.mjs /tmp/readings.json
  python scripts/video-audio/build_readings.py /tmp/readings.json <cartella-voce>

In parallelo (N processi, ciascuno scrive in una cartella di lavoro; alla fine si uniscono):
  python scripts/video-audio/build_readings.py /tmp/readings.json <cartella-voce> --parts /tmp/parti --worker 1/3
  python scripts/video-audio/build_readings.py /tmp/readings.json <cartella-voce> --parts /tmp/parti --merge

Scrive public/read-audio/<chiave>.mp3 e src/content/readAudio.json (durata e inizio di ogni paragrafo).
Registra solo le letture nuove; elimina i file delle letture che non esistono più.
"""
import argparse, json, shutil, subprocess, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from voice_kokoro import Voice, VOICE  # noqa: E402
from voice_choir import Choir  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
OUT_DIR = ROOT / 'public' / 'read-audio'
MANIFEST = ROOT / 'src' / 'content' / 'readAudio.json'

LEAD = 0.25      # silenzio iniziale
SEG_GAP = 0.6    # pausa tra un paragrafo (o versetto) e il successivo
TAIL = 0.8       # silenzio finale


_choir = None


def record(voice, it, mp3):
    """Sintetizza una lettura e la salva in MP3; restituisce durata e inizio dei paragrafi.

    Un segmento è un testo oppure {t, pause, all}: pause = secondi di silenzio dopo (preghiera),
    all = parole dette da tutta l'assemblea (voice_choir.py).
    """
    global _choir
    sr = voice.sr
    silence = lambda sec: b'\x00\x00' * int(sr * sec)
    pcm = bytearray(silence(LEAD))
    starts = []
    for i, seg in enumerate(it['segments']):
        seg = seg if isinstance(seg, dict) else {'t': seg}
        starts.append(round(max(0.0, len(pcm) / 2 / sr - 0.1), 3) if i else 0.0)
        if seg.get('all'):
            _choir = _choir or Choir(voice)
            pcm += _choir.pcm(seg['t'])
        else:
            pcm += voice.pcm(seg['t'])
        pcm += silence(seg.get('pause') or 0)
        pcm += silence(SEG_GAP if i < len(it['segments']) - 1 else TAIL)
    duration = round(len(pcm) / 2 / sr, 2)
    tmp = mp3.with_suffix('.tmp.mp3')
    subprocess.run(
        ['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(sr), '-ac', '1', '-i', '-',
         '-codec:a', 'libmp3lame', '-b:a', '32k', '-ar', '24000', '-ac', '1', str(tmp)],
        input=bytes(pcm), check=True)
    tmp.rename(mp3)
    print(f"{it['label']}: {duration:.1f} s, {mp3.stat().st_size // 1024} KB", flush=True)
    return {'d': duration, 's': starts}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('readings')
    ap.add_argument('voice')
    ap.add_argument('--parts', help='cartella di lavoro per i processi in parallelo')
    ap.add_argument('--worker', help='K/N: registra solo una lettura ogni N')
    ap.add_argument('--merge', action='store_true', help='sposta nel progetto le letture della cartella di lavoro')
    a = ap.parse_args()

    data = json.loads(Path(a.readings).read_text())
    manifest = json.loads(MANIFEST.read_text()) if MANIFEST.exists() else {}
    items = manifest.get('items', {}) if manifest.get('voice') == VOICE else {}
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    keys = {it['key'] for it in data['items']}
    todo = [it for it in data['items'] if not (it['key'] in items and (OUT_DIR / f"{it['key']}.mp3").exists())]
    parts = Path(a.parts) if a.parts else None

    if a.merge:
        n = 0
        for it in todo:
            info, mp3 = parts / f"{it['key']}.json", parts / f"{it['key']}.mp3"
            if info.exists() and mp3.exists():
                shutil.move(mp3, OUT_DIR / mp3.name)
                items[it['key']] = json.loads(info.read_text())
                info.unlink()
                n += 1
        write(items, keys)
        print(f'{n} letture aggiunte, {len(todo) - n} ancora da registrare')
        return

    if a.worker:
        k, n = map(int, a.worker.split('/'))
        parts.mkdir(parents=True, exist_ok=True)
        voice = Voice(a.voice, threads=1)
        for it in todo[k - 1::n]:
            info = parts / f"{it['key']}.json"
            if not info.exists():
                info.write_text(json.dumps(record(voice, it, parts / f"{it['key']}.mp3")))
        return

    voice = Voice(a.voice)
    for done, it in enumerate(todo, 1):
        items[it['key']] = record(voice, it, OUT_DIR / f"{it['key']}.mp3")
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
