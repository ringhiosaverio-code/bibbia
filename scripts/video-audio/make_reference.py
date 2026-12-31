"""
Crea i brevi audio di riferimento da cui Chatterbox prende il timbro (vedi voice.py): voci sintetiche di
Kokoro (licenza Apache 2.0), nessuna voce di persona reale viene imitata.
- voce-riferimento.wav: la narratrice dei video-racconti, Kokoro «Sara» (if_sara);
- voce-letture.wav: la voce delle letture dell'app, Kokoro «Heart» (af_heart).

Uso: python make_reference.py <cartella-kokoro> [file-di-uscita] [--letture]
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


# voce, pausa tra le due frasi, campioni di silenzio lasciati attorno a ciascuna, pausa anche in coda
VOCI = {'voce-riferimento.wav': ('if_sara', 0.45, 960, False), 'voce-letture.wav': ('af_heart', 0.35, 0, True)}


def main():
    args = [a for a in sys.argv[1:] if a != '--letture']
    nome = 'voce-letture.wav' if '--letture' in sys.argv else 'voce-riferimento.wav'
    voce, pausa, margine, coda = VOCI[nome]
    folder = Path(args[0])
    dest = Path(args[1]) if len(args) > 1 else Path(__file__).with_name(nome)
    k = Kokoro(str(folder / 'kokoro-v1.0.onnx'), str(folder / 'voices-v1.0.bin'))
    out, sr = [], 24000
    for p in PARTS:
        s, sr = k.create(p, voice=voce, speed=0.9, lang='it')
        idx = np.where(np.abs(s) > 0.008)[0]           # toglie il silenzio prima e dopo
        s = s[max(0, idx[0] - margine): idx[-1] + (margine or 1)]
        out += [s, np.zeros(int(sr * pausa), np.float32)]
    w = np.concatenate(out if coda else out[:-1])
    sf.write(str(dest), w, sr)
    print(f'{dest}: {len(w) / sr:.1f} s, {sr} Hz')


if __name__ == '__main__':
    main()
