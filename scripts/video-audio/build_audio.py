"""
Genera l'audio dei video-racconti con la voce narrante neurale (Chatterbox, offline e gratuita, vedi voice.py).

Uso:
  node scripts/video-audio/export-narration.mjs /tmp/narration.json
  python scripts/video-audio/build_audio.py /tmp/narration.json <cartella-voce> [--worker K/N] [id ...]

Scrive public/video-audio/<id>.mp3 e aggiorna src/content/videoAudio.json con l'inizio di ogni scena
e di ogni sottotitolo. Rigenera solo i video il cui testo è cambiato (o quelli indicati).
Con --worker K/N più processi si dividono i video (ognuno con VOICE_THREADS core): il manifest è
aggiornato sotto lock, un video alla volta, così il lavoro può essere interrotto e ripreso.
Ogni frase registrata resta nella cache della <cartella-voce>: si rigenera solo ciò che manca.
AUDIO_BITRATE cambia la qualità dell'MP3 (predefinita 64k). Il registro di ogni processo è
scripts/video-audio/.build-K.log (K del --worker, oppure BUILD_LOG=nome se si lanciano processi
con elenchi di video diversi).
"""
import fcntl, hashlib, json, os, subprocess, sys, time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from voice import Voice, VOICE  # noqa: E402
from mp3pack import ripacca  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
OUT_DIR = ROOT / 'public' / 'video-audio'
MANIFEST = ROOT / 'src' / 'content' / 'videoAudio.json'
LOCK = ROOT / 'src' / 'content' / '.videoAudio.lock'

LEAD = 0.8       # silenzio prima della prima scena (compare il titolo)
TAIL = 2.0       # silenzio finale
# pausa dopo ogni tipo di scena e tra un sottotitolo e l'altro: la Parola e la preghiera respirano di più
SCENE_GAP = {'intro': 0.8, 'story': 0.76, 'word': 1.08, 'message': 0.88, 'prayer': 0.96}
CUE_GAP = {'intro': 0.4, 'story': 0.36, 'word': 0.52, 'message': 0.44, 'prayer': 0.52}


def main():
    args = sys.argv[1:]
    worker = None
    if '--worker' in args:
        k = args.index('--worker')
        worker = tuple(int(x) for x in args[k + 1].split('/'))
        del args[k:k + 2]
    narration = json.loads(Path(args[0]).read_text())
    vdir = Path(args[1])
    only = set(args[2:])
    # BUILD_LOG=nome: un registro a parte per ogni processo lanciato con un proprio elenco di video
    log_name = os.environ.get('BUILD_LOG') or str(worker[0] if worker else 0)
    log_file = open(ROOT / 'scripts' / 'video-audio' / f'.build-{log_name}.log', 'a')

    def log(msg):
        log_file.write(msg + '\n')
        log_file.flush()

    voice = Voice(vdir, log=log)
    sr = voice.sr
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    silence = lambda sec: b'\x00\x00' * int(sr * sec)
    todo = []
    current = load()
    # con un elenco di video, i processi (--worker K/N) si dividono quell'elenco; senza, tutti i video
    selected = [v for v in narration['videos'] if not only or v['id'] in only]
    for n, v in enumerate(selected):
        if worker and n % worker[1] != worker[0]:
            continue
        old = current.get(v['id'])
        mp3 = OUT_DIR / f"{v['id']}.mp3"
        if not only and old and old.get('hash') == v['hash'] and old.get('voice') == VOICE and mp3.exists():
            continue
        todo.append(v)
    for v in todo:
        t0 = time.time()
        log(f"== {v['id']}")
        voice.scores.clear()
        pcm = bytearray(silence(LEAD))
        starts, cues = [], []
        now = lambda: len(pcm) / 2 / sr
        kinds = v.get('kinds') or ['story'] * len(v['scenes'])
        for i, scene in enumerate(v['scenes']):
            kind = kinds[i]
            starts.append(round(now() - SCENE_GAP[kinds[i - 1]] / 2, 3) if i else 0.0)
            cue_starts = []
            for j, text in enumerate(scene):
                cue_starts.append(round(max(0.0, now() - 0.12), 3) if (i or j) else 0.0)
                pcm += cached(voice, vdir, text, kind if not (i == 0 and j == 0) else 'intro')
                if j < len(scene) - 1:
                    pcm += silence(CUE_GAP[kind])
            cues.append(cue_starts)
            pcm += silence(SCENE_GAP[kind] if i < len(v['scenes']) - 1 else TAIL)
        duration = round(len(pcm) / 2 / sr, 3)
        mp3 = OUT_DIR / f"{v['id']}.mp3"
        subprocess.run(
            ['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(sr), '-ac', '1', '-i', '-',
             '-af', 'highpass=f=60,equalizer=f=220:t=q:w=1:g=1.5,equalizer=f=3400:t=q:w=1.2:g=-1.5,highshelf=f=7500:g=-2,alimiter=limit=0.9:level=disabled',
             '-codec:a', 'libmp3lame', '-b:a', os.environ.get('AUDIO_BITRATE', '64k'), '-ar', '24000', '-ac', '1', str(mp3)],
            input=bytes(pcm), check=True)
        compatto = ripacca(mp3.read_bytes())            # stesso audio, meno byte (mp3pack.py)
        if compatto:
            mp3.write_bytes(compatto)
        save(v['id'], {'hash': v['hash'], 'voice': VOICE, 'duration': duration, 'starts': starts, 'cues': cues})
        bad = sum(1 for s in voice.scores if s > 0.04)
        msg = f"{v['id']}: {duration:.1f} s, {mp3.stat().st_size // 1024} KB, {len(voice.scores)} frasi, {bad} da riascoltare, {time.time() - t0:.0f} s"
        log(msg)
        print(msg, flush=True)
    if not worker and not only:
        ids = {v['id'] for v in narration['videos']}
        prune(ids)


def cached(voice, vdir, text, kind):
    """Una frase già registrata (stessa voce, stesso stile) non si rigenera: se il lavoro si interrompe,
    alla ripresa si riparte dalla frase successiva."""
    key = hashlib.sha1(f'{VOICE}\x01{kind}\x01{text}'.encode()).hexdigest()[:20]
    f = Path(vdir) / 'cache' / f'{key}.pcm'
    if f.exists():
        return f.read_bytes()
    pcm = voice.pcm(text, kind)
    f.parent.mkdir(exist_ok=True)
    tmp = f.with_suffix('.tmp')
    tmp.write_bytes(pcm)
    os.replace(tmp, f)
    return pcm


def load():
    """Tutte le registrazioni presenti; ognuna dice con quale voce è stata fatta (le vecchie, senza
    il campo, sono della voce precedente e vengono rifatte alla prossima esecuzione)."""
    m = json.loads(MANIFEST.read_text()) if MANIFEST.exists() else {}
    return m.get('videos', {})


def save(vid, entry):
    with open(LOCK, 'w') as lk:
        fcntl.flock(lk, fcntl.LOCK_EX)
        videos = load()
        videos[vid] = entry
        write(videos)


def prune(ids):
    """Tiene solo i video che esistono ancora."""
    with open(LOCK, 'w') as lk:
        fcntl.flock(lk, fcntl.LOCK_EX)
        videos = load()
        for gone in set(videos) - ids:
            videos.pop(gone)
            (OUT_DIR / f'{gone}.mp3').unlink(missing_ok=True)
        write(videos)


def write(videos):
    tmp = MANIFEST.with_suffix('.tmp')
    tmp.write_text(json.dumps({'voice': VOICE, 'videos': dict(sorted(videos.items()))}, indent=1, ensure_ascii=False) + '\n')
    os.replace(tmp, MANIFEST)


if __name__ == '__main__':
    main()
