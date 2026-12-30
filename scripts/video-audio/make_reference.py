"""
Crea voce-riferimento.wav: il breve audio di riferimento da cui Chatterbox prende il timbro della
voce narrante (vedi voice.py). È una voce sintetica, Kokoro «Sara» (if_sara, licenza Apache 2.0):
nessuna voce di persona reale viene imitata.

Uso: python make_reference.py <cartella-kokoro> [file-di-uscita]
<cartella-kokoro> contiene kokoro-v1.0.onnx (non la versione a 8 bit, che suona metallica) e voices-v1.0.bin (da github.com/thewh1teagle/kokoro-onnx).
Pacchetti Python: kokoro-onnx numpy soundfile
"""
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

PARTS = [
    'Ti racconto una storia antica, una storia di fiducia e di speranza.',
    'Mettiti comodo, respira con calma, e ascolta: Dio non si dimentica di te.',
]


def main():
    folder = Path(sys.argv[1])
    dest = Path(sys.argv[2]) if len(sys.argv) > 2 else Path(__file__).with_name('voce-riferimento.wav')
    k = Kokoro(str(folder / 'kokoro-v1.0.onnx'), str(folder / 'voices-v1.0.bin'))
    out, sr = [], 24000
    for p in PARTS:
        s, sr = k.create(p, voice='if_sara', speed=0.9, lang='it')
        idx = np.where(np.abs(s) > 0.008)[0]           # toglie il silenzio prima e dopo
        s = s[max(0, idx[0] - 960): idx[-1] + 960]
        out += [s, np.zeros(int(sr * 0.45), np.float32)]
    w = np.concatenate(out[:-1])
    sf.write(str(dest), w, sr)
    print(f'{dest}: {len(w) / sr:.1f} s, {sr} Hz')


if __name__ == '__main__':
    main()
