"""
Voce delle letture dell'app (storie, preghiere, salmi, versetti del giorno; usata da build_readings.py):
Kokoro (modello neurale con licenza Apache 2.0), voce italiana "if_sara".
Funziona offline sul computer di chi genera i file; l'app riproduce solo gli MP3 già pronti.
I video-racconti usano invece la voce narrante di voice.py (Chatterbox).

File del modello (dalla pagina dei rilasci di github.com/thewh1teagle/kokoro-onnx, "model-files-v1.0"):
  kokoro-v1.0.int8.onnx  e  voices-v1.0.bin   nella <cartella-voce> passata agli script.
"""
import re
from pathlib import Path

import numpy as np
import onnxruntime as ort
from kokoro_onnx import Kokoro

VOICE = 'kokoro-if_sara'
SPEAKER = 'if_sara'
SPEED = 0.9           # <1 = lettura più calma
SAMPLE_RATE = 24000
SENTENCE = 0.32       # pausa tra le frasi
COMMA_TRIM = True

_SPLIT = re.compile(r'(?<=[.!?…;:])\s+')


class Voice:
    def __init__(self, folder, threads=0, model='kokoro-v1.0.int8.onnx'):
        """threads=0: tutti i processori; con più processi in parallelo conviene 1."""
        d = Path(folder)
        opts = ort.SessionOptions()
        opts.intra_op_num_threads = threads
        session = ort.InferenceSession(str(d / model), opts, providers=['CPUExecutionProvider'])
        self.k = Kokoro.from_session(session, str(d / 'voices-v1.0.bin'))
        self.sr = SAMPLE_RATE

    def _clean(self, text):
        t = text.replace('«', '').replace('»', '').replace('“', '').replace('”', '').replace('"', '')
        t = t.replace('—', ', ').replace('–', ', ').replace('…', '.')
        return re.sub(r'\s+', ' ', t).strip()

    def pcm(self, text, sentence=SENTENCE):
        """Restituisce PCM 16 bit mono a 24 kHz; frase per frase, con una breve pausa tra l'una e l'altra."""
        parts = [p for p in _SPLIT.split(self._clean(text)) if re.search(r'\w', p)]
        out = bytearray()
        for i, p in enumerate(parts):
            samples, sr = self.k.create(p, voice=SPEAKER, speed=SPEED, lang='it')
            assert sr == self.sr
            samples = _trim(samples, sr)
            out += (np.clip(samples, -1, 1) * 32767).astype('<i2').tobytes()
            if i < len(parts) - 1:
                out += b'\x00\x00' * int(sr * sentence)
        return bytes(out)


def _trim(s, sr, thr=0.008):
    """Toglie il silenzio all'inizio e alla fine di una frase (lasciandone un filo)."""
    idx = np.where(np.abs(s) > thr)[0]
    if len(idx) == 0:
        return s[:0]
    pad = int(sr * 0.04)
    return s[max(0, idx[0] - pad): idx[-1] + pad]
