"""
Registra le risposte dell'assemblea della Messa (i segmenti «all»), una volta sola per frase, con il coro di voci
sintetiche di voice_choir.py: i computer della fabbrica che registrano le letture le prendono già pronte (CORO_DIR).

Uso: python scripts/video-audio/coro.py <letture.json> <cartella-kokoro> <cartella-uscita>
<cartella-kokoro> contiene kokoro-v1.0.onnx (non la versione a 8 bit, che suona metallica) e voices-v1.0.bin.
"""
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_readings import coro_file  # noqa: E402
from voice_choir import Choir  # noqa: E402
from voice_kokoro import Voice  # noqa: E402


def volume(w, target=0.085):
    """Stesso volume medio della narratrice (come level() in voice.py)."""
    frame = 480
    e = np.array([np.sqrt(np.mean(w[i:i + frame] ** 2)) for i in range(0, max(1, len(w) - frame), frame)])
    v = e[e > 0.02]
    if len(v) == 0:
        return w
    return np.clip(w * min(4.0, target / float(np.median(v))), -0.95, 0.95)


def main():
    letture, modello, uscita = sys.argv[1:4]
    data = json.loads(Path(letture).read_text())
    testi = sorted({s['t'] for it in data['items'] for s in it['segments'] if isinstance(s, dict) and s.get('all')})
    out = Path(uscita)
    out.mkdir(parents=True, exist_ok=True)
    (out / 'frasi.txt').write_text('\n'.join(testi) + '\n')   # la cartella non è mai vuota
    coro = Choir(Voice(modello, model='kokoro-v1.0.onnx'))
    for i, t in enumerate(testi, 1):
        f = coro_file(out, t)
        if not f.exists():
            w = np.frombuffer(coro.pcm(t), '<i2').astype(np.float32) / 32767
            sf.write(str(f), volume(w), coro.sr, subtype='PCM_16')
        print(f'{i}/{len(testi)}', flush=True)


if __name__ == '__main__':
    main()
