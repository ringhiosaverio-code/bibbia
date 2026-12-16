"""
Genera l'audio dei video-racconti con una voce neurale italiana (Piper, offline e gratuita).

Uso:
  node scripts/video-audio/export-narration.mjs /tmp/narration.json
  python scripts/video-audio/build_audio.py /tmp/narration.json <cartella-voce> [id ...]

<cartella-voce> contiene it_IT-paola-medium.onnx e .onnx.json (voce "paola" di Piper).
Scrive public/video-audio/<id>.mp3 e aggiorna src/content/videoAudio.json con l'inizio di ogni scena.
Rigenera solo i video il cui testo è cambiato (o quelli indicati).
"""
import json, os, subprocess, sys
from pathlib import Path

from piper_tts import PiperVoice, SynthesisConfig

ROOT = Path(__file__).resolve().parents[2]
OUT_DIR = ROOT / 'public' / 'video-audio'
MANIFEST = ROOT / 'src' / 'content' / 'videoAudio.json'
VOICE = 'it_IT-paola-medium'

LEAD = 0.6       # silenzio prima della prima scena (compare il titolo)
GAP = 0.9        # pausa tra una scena e l'altra
TAIL = 1.6       # silenzio finale
SENTENCE = 0.32  # pausa tra le frasi di uno stesso sottotitolo
CUE_GAP = 0.34   # pausa tra un sottotitolo e il successivo
LENGTH = 1.1     # >1 = lettura più lenta e pacata


def main():
    narration = json.loads(Path(sys.argv[1]).read_text())
    vdir = Path(sys.argv[2])
    only = set(sys.argv[3:])
    voice = PiperVoice.load(str(vdir / f'{VOICE}.onnx'), config_path=str(vdir / f'{VOICE}.onnx.json'))
    sr = voice.config.sample_rate
    cfg = SynthesisConfig(length_scale=LENGTH, sentence_silence=SENTENCE)
    manifest = json.loads(MANIFEST.read_text()) if MANIFEST.exists() else {}
    videos = manifest.get('videos', {}) if manifest.get('voice') == VOICE else {}
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    silence = lambda sec: b'\x00\x00' * int(sr * sec)
    ids = {v['id'] for v in narration['videos']}
    for v in narration['videos']:
        mp3 = OUT_DIR / f"{v['id']}.mp3"
        old = videos.get(v['id'])
        if not only and old and old.get('hash') == v['hash'] and mp3.exists():
            continue
        if only and v['id'] not in only:
            continue
        pcm = bytearray(silence(LEAD))
        starts, cues = [], []
        now = lambda: len(pcm) / 2 / sr
        for i, scene in enumerate(v['scenes']):
            starts.append(round(now() - GAP / 2, 3) if i else 0.0)
            cue_starts = []
            for j, text in enumerate(scene):
                cue_starts.append(round(max(0.0, now() - 0.12), 3) if (i or j) else 0.0)
                for chunk in voice.synthesize(text, syn_config=cfg):
                    pcm += chunk.audio_int16_bytes
                if j < len(scene) - 1:
                    pcm += silence(CUE_GAP)
            cues.append(cue_starts)
            pcm += silence(GAP if i < len(v['scenes']) - 1 else TAIL)
        duration = round(len(pcm) / 2 / sr, 3)
        subprocess.run(
            ['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(sr), '-ac', '1', '-i', '-',
             '-codec:a', 'libmp3lame', '-b:a', '48k', '-ar', '22050', '-ac', '1', str(mp3)],
            input=bytes(pcm), check=True)
        videos[v['id']] = {'hash': v['hash'], 'duration': duration, 'starts': starts, 'cues': cues}
        print(f"{v['id']}: {duration:.1f} s, {mp3.stat().st_size // 1024} KB", flush=True)
    # tiene solo i video che esistono ancora
    for gone in set(videos) - ids:
        videos.pop(gone)
        (OUT_DIR / f'{gone}.mp3').unlink(missing_ok=True)
    MANIFEST.write_text(json.dumps({'voice': VOICE, 'videos': dict(sorted(videos.items()))}, indent=1, ensure_ascii=False) + '\n')


if __name__ == '__main__':
    main()
