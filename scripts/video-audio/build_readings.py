"""
Registra le letture dell'app (storie, preghiere, salmi, versetti del giorno) con la voce neurale
Kokoro «Sara» (voice_kokoro.py, offline e gratuita). Con --narratrice usa invece la voce dei
video-racconti (Chatterbox, voice.py): più bella ma circa 7 minuti di calcolo per minuto di audio,
perciò la registra la fabbrica (studio/remoto/letture.sh). Il timbro viene da voce-letture.wav (i video-racconti usano
voce-riferimento.wav). Quelle letture hanno il numero di versione ("v") nel registro.

Uso semplice (un solo processo):
  node scripts/video-audio/export-readings.mjs /tmp/readings.json
  python scripts/video-audio/build_readings.py /tmp/readings.json <cartella-voce>

In parallelo (N processi, ciascuno scrive in una cartella di lavoro; alla fine si uniscono):
  python scripts/video-audio/build_readings.py /tmp/readings.json <cartella-voce> --parts /tmp/parti --worker 1/3
  python scripts/video-audio/build_readings.py /tmp/readings.json <cartella-voce> --parts /tmp/parti --merge

Scrive public/read-audio/<chiave>.mp3 e src/content/readAudio.json (durata e inizio di ogni paragrafo).
Registra solo le letture nuove; elimina i file delle letture che non esistono più.
"""
import argparse, hashlib, json, os, shutil, subprocess, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from mp3pack import ripacca  # noqa: E402
try:
    from voice_kokoro import Voice, VOICE  # noqa: E402
    from voice_choir import Choir  # noqa: E402
except ImportError:  # in fabbrica è installata solo la voce della narratrice (--narratrice)
    Voice = VOICE = Choir = None

# con --narratrice: tono calmo, un poco più raccolto nelle preghiere
KINDS = {'storia': 'calma', 'preghiera': 'calma-preghiera', 'percorso': 'calma-preghiera', 'salmo': 'calma', 'versetto': 'calma', 'messa': 'calma'}
VERSIONE = 4                # cambiarla fa registrare di nuovo tutto e scarica l'audio nuovo sui telefoni (?v=)
PAUSA_FRASE = 0.6           # secondi di respiro tra una frase e l'altra
# un filo più calda e meno pungente sulle consonanti
CALDA = 'highpass=f=60,equalizer=f=220:t=q:w=1:g=1.5,equalizer=f=3400:t=q:w=1.2:g=-1.5,highshelf=f=7500:g=-2'
GRUPPI = {'preghiere': ('preghiera', 'percorso'), 'resto': ('storia', 'salmo', 'versetto', 'messa')}
REFERENZA = Path(__file__).with_name('voce-letture.wav')   # voce sintetica Kokoro «Heart» (make_reference.py)

ROOT = Path(__file__).resolve().parents[2]
OUT_DIR = ROOT / 'public' / 'read-audio'
MANIFEST = ROOT / 'src' / 'content' / 'readAudio.json'

LEAD = 0.25      # silenzio iniziale
SEG_GAP = 0.6    # pausa tra un paragrafo (o versetto) e il successivo
TAIL = 0.8       # silenzio finale


_choir = None
CORO_DIR = os.environ.get('CORO_DIR')   # risposte dell'assemblea già registrate (coro.py)


def coro_file(cartella, testo):
    return Path(cartella) / f'{hashlib.sha1(testo.encode()).hexdigest()[:16]}.wav'


def formula_file(testo):
    """La presa già pronta di una formula della Messa che si ripete (formule.py)."""
    return ROOT / 'studio' / 'materiali' / 'formule' / f'{hashlib.sha1(testo.encode()).hexdigest()[:16]}.flac'


def audio_pronto(file, sr):
    import soundfile as sf
    w, rate = sf.read(str(file), dtype='int16')
    assert rate == sr, rate
    return w.tobytes()


def record(voice, it, mp3, kind=None):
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
        if seg.get('all') and CORO_DIR:
            pcm += audio_pronto(coro_file(CORO_DIR, seg['t']), sr)
        elif seg.get('all'):
            _choir = _choir or Choir(voice)
            pcm += _choir.pcm(seg['t'])
        elif kind and formula_file(seg['t']).exists():
            pcm += audio_pronto(formula_file(seg['t']), sr)
        elif kind:
            pcm += voice.pcm(seg['t'], kind, PAUSA_FRASE)
        else:
            pcm += voice.pcm(seg['t'])
        pcm += silence(seg.get('pause') or 0)
        pcm += silence(SEG_GAP if i < len(it['segments']) - 1 else TAIL)
    duration = round(len(pcm) / 2 / sr, 2)
    tmp = mp3.with_suffix('.tmp.mp3')
    subprocess.run(
        ['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(sr), '-ac', '1', '-i', '-',
         *(['-af', CALDA] if kind else []), '-codec:a', 'libmp3lame', '-q:a', '7', '-ar', '24000', '-ac', '1', str(tmp)],
        input=bytes(pcm), check=True)
    compatto = ripacca(tmp.read_bytes())                # stesso audio, meno byte (mp3pack.py)
    if compatto:
        tmp.write_bytes(compatto)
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
    ap.add_argument('--narratrice', action='store_true', help='voce dei video-racconti, solo per le letture che non l\'hanno ancora')
    ap.add_argument('--gruppo', choices=sorted(GRUPPI), help='con --narratrice: solo queste letture')
    a = ap.parse_args()

    data = json.loads(Path(a.readings).read_text())
    manifest = json.loads(MANIFEST.read_text()) if MANIFEST.exists() else {}
    items = manifest.get('items', {}) if manifest.get('voice') == VOICE else {}
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    keys = {it['key'] for it in data['items']}
    todo = [it for it in data['items'] if not (it['key'] in items and (OUT_DIR / f"{it['key']}.mp3").exists())]
    parts = Path(a.parts) if a.parts else None
    if a.narratrice:
        return narratrice(a, data['items'], manifest.get('items', {}), parts)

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


def narratrice(a, all_items, items, parts):
    """Una parte delle letture (K/N, bilanciata per lunghezza) con la voce della narratrice, in --parts."""
    import voice as motore
    motore.ATTEMPTS = 6
    motore.REFERENCE = REFERENZA
    Narratrice = motore.Voice
    wanted = GRUPPI[a.gruppo] if a.gruppo else tuple(KINDS)
    todo = [it for it in all_items if it['label'].split()[0] in wanted and items.get(it['key'], {}).get('v') != VERSIONE]
    k, n = map(int, a.worker.split('/'))
    size = lambda it: sum(len(s if isinstance(s, str) else s['t']) for s in it['segments'])
    bins = [[] for _ in range(n)]
    load = [0] * n
    for it in sorted(todo, key=lambda it: (-size(it), it['key'])):
        j = load.index(min(load))
        bins[j].append(it)
        load[j] += size(it)
    parts.mkdir(parents=True, exist_ok=True)
    voice = Narratrice(a.voice, log=lambda m: print(m, flush=True) if '->' in m else None)
    for i, it in enumerate(bins[k - 1], 1):
        info = parts / f"{it['key']}.json"
        if not info.exists():
            res = record(voice, it, parts / f"{it['key']}.mp3", KINDS[it['label'].split()[0]])
            info.write_text(json.dumps({**res, 'v': VERSIONE}))
        print(f'{a.worker}: {i}/{len(bins[k - 1])}', flush=True)
    bad = sum(s > 0.04 for s in voice.scores)
    print(f'{a.worker}: {len(voice.scores)} frasi, {bad} da riascoltare', flush=True)


def write(items, keys):
    for gone in set(items) - keys:
        items.pop(gone)
        (OUT_DIR / f'{gone}.mp3').unlink(missing_ok=True)
    MANIFEST.write_text(json.dumps({'voice': VOICE, 'items': dict(sorted(items.items()))}, separators=(',', ':'), ensure_ascii=False) + '\n')


if __name__ == '__main__':
    main()
