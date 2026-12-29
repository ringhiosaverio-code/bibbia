#!/bin/bash
# Programmi e modelli della voce (Chatterbox multilingue, licenza MIT; Whisper per il controllo di pronuncia). Restano in
# ~/modelli, che la fabbrica tiene in cache: si scaricano una volta sola.
set -euo pipefail
cd "$(dirname "$0")/../.."
M=$HOME/modelli
sudo apt-get update -qq && sudo apt-get install -y -qq --no-install-recommends ffmpeg >/dev/null
python -m pip install -q --only-binary :all: onnxruntime==1.32.0 onnx==1.23.2 onnx-ir==1.2.0 tokenizers==0.23.3 numpy==2.5.5 scipy==1.18.1 soundfile==0.14.0 faster-whisper==1.2.1 huggingface_hub
python -m pip install -q num2words==0.5.14
if [ ! -f "$M/pronto" ]; then
  python - "$M" <<'PY'
import sys
from pathlib import Path
from huggingface_hub import hf_hub_download as g
m = Path(sys.argv[1])
for repo, dove, ff in (
        ('onnx-community/chatterbox-multilingual-ONNX', 'chatterbox', ['tokenizer.json', 'tokenizer_config.json', 'generation_config.json', *[f'onnx/{n}.onnx{x}' for n in ('speech_encoder', 'embed_tokens', 'language_model', 'conditional_decoder') for x in ('', '_data')]]),
        ('Systran/faster-whisper-small', 'whisper', ['config.json', 'model.bin', 'tokenizer.json', 'vocabulary.txt'])):
    for f in ff:
        g(repo, f, local_dir=str(m / dove))
sys.path.insert(0, 'scripts/video-audio')
import voice as V
cb = m / 'chatterbox' / 'onnx'
V.quantize_lm(cb / 'language_model.onnx', cb / 'language_model_q8.onnx')
for f in ('language_model.onnx', 'language_model.onnx_data'):
    (cb / f).unlink()
(m / 'pronto').write_text('ok')
PY
fi
