"""
Le formule della Messa che si ripetono («Parola di Dio.», «Il Signore sia con voi.»…) sono brevi, e la voce ogni
tanto le storpia. Si prende quindi, per ciascuna, la presa riconosciuta meglio tra quelle già registrate e la si
riusa nelle letture nuove (build_readings.py le legge da studio/materiali/formule). Per quelle mai registrate si
provano più prese e si tiene la migliore.

Uso: python scripts/video-audio/formule.py <letture.json> <cartella-modelli>
<cartella-modelli> contiene chatterbox/ e whisper/ (come per build_readings.py --narratrice).
"""
import collections
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).resolve().parent))
import voice as V  # noqa: E402
from build_readings import MANIFEST, OUT_DIR, REFERENZA, formula_file  # noqa: E402

SR = 24000
# l'inverso della correzione di tono data in uscita (CALDA), così sulla formula riusata non si somma due volte
PRIMA = 'equalizer=f=220:t=q:w=1:g=-1.5,equalizer=f=3400:t=q:w=1.2:g=1.5,highshelf=f=7500:g=2'


def ffmpeg(args, data=None):
    return subprocess.run(['ffmpeg', '-loglevel', 'error', *args], input=data, capture_output=True, check=True).stdout


def segmento(items, i, e):
    """Il parlato del paragrafo i di una lettura registrata (e = la sua voce nel registro)."""
    w = np.frombuffer(ffmpeg(['-i', str(OUT_DIR / f"{items['key']}.mp3"), '-f', 's16le', '-ac', '1', '-ar', str(SR), '-']), '<i2')
    seg = items['segments'][i]
    pausa = (seg.get('pause') or 0) if isinstance(seg, dict) else 0
    a = e['s'][i] + 0.1 if i else 0.25
    b = (e['s'][i + 1] + 0.1 - 0.6 if i < len(items['segments']) - 1 else e['d'] - 0.8) - pausa
    i0, i1 = int(max(0, a - 0.15) * SR), min(len(w), int((b + 0.15) * SR))
    x = w[i0:i1].astype(np.float32) / 32767
    on = [j for j in range(0, len(x) - 240, 240) if np.sqrt(np.mean(x[j:j + 240] ** 2)) > 0.008]
    return w[i0 + max(0, on[0] - int(0.05 * SR)): i0 + min(len(x), on[-1] + 240 + int(0.1 * SR))].copy()


def main():
    letture, modelli = sys.argv[1:3]
    from faster_whisper import WhisperModel
    asr = WhisperModel(str(Path(modelli) / 'whisper'), device='cpu', compute_type='int8', cpu_threads=4)

    def giudica(x, t):
        """Quanto quello che si sente è lontano dal testo (media di due riascolti), e cosa si è sentito."""
        p = np.frombuffer(ffmpeg(['-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-f', 'f32le', '-ar', '16000', '-'], x.tobytes()), '<f4').copy()
        sentiti = [' '.join(s.text.strip() for s in asr.transcribe(p, language='it', condition_on_previous_text=False, **kw)[0])
                   for kw in ({}, {'temperature': 0.0})]
        return sum(V.cer(V.clean(t), h) for h in sentiti) / 2, sentiti[0]

    def salva(t, y):
        f = formula_file(t)
        f.parent.mkdir(parents=True, exist_ok=True)
        sf.write(str(f), y, SR, format='FLAC', subtype='PCM_16')
    items = json.loads(Path(letture).read_text())['items']
    registro = json.loads(MANIFEST.read_text())['items']
    testo = lambda s: s if isinstance(s, str) else s['t']
    parlati = lambda it: [(i, testo(s)) for i, s in enumerate(it['segments']) if isinstance(s, str) or not s.get('all')]
    nuove = collections.Counter(t for it in items if it['key'] not in registro for _, t in parlati(it))
    occorrenze = collections.defaultdict(list)
    for it in items:
        if it['key'] in registro:
            for i, t in parlati(it):
                if nuove[t] >= 3 and len(t) < 90:
                    occorrenze[t].append((it, i))
    for t, dove in sorted(occorrenze.items()):
        if formula_file(t).exists():
            continue
        migliore = (9.0, None, '')
        for it, i in dove[:8]:
            x = segmento(it, i, registro[it['key']])
            voto, sentito = giudica(x, t)
            if voto < migliore[0]:
                migliore = (voto, x, sentito)
            if voto == 0:
                break
        print(f'{migliore[0]:.2f} {t!r} -> {migliore[2]}', flush=True)
        if migliore[0] <= 0.06:
            salva(t, np.frombuffer(ffmpeg(['-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', PRIMA, '-f', 's16le', '-'], migliore[1].tobytes()), '<i2'))

    mancanti = sorted(t for t, n in nuove.items() if n >= 3 and len(t) < 90 and not formula_file(t).exists())
    if not mancanti:
        return
    V.ATTEMPTS, V.REFERENCE = 6, REFERENZA
    voce = V.Voice(modelli)
    for t in mancanti:
        migliore = (9.0, None, '')
        for giro in range(5):
            voce.seed = 50000 + 977 * giro
            y = (np.clip(voce.chunk(t, 'calma'), -1, 1) * 32767).astype('<i2')
            voto, sentito = giudica(y, t)
            if voto < migliore[0]:
                migliore = (voto, y, sentito)
            if voto <= 0.03:
                break
        print(f'nuova {migliore[0]:.2f} {t!r} -> {migliore[2]}', flush=True)
        if migliore[0] <= 0.1:
            salva(t, migliore[1])


if __name__ == '__main__':
    main()
