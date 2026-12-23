#!/bin/bash
# Una parte delle battute ancora da registrare: voci.sh K/N. Stessi modelli, stesse voci di riferimento, stesso controllo
# di pronuncia usati finora (Chatterbox multilingue, licenza MIT; ascolto di verifica con Whisper).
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
        ('onnx-community/chatterbox-multilingual-ONNX', 'chatterbox', ['tokenizer.json', 'tokenizer_config.json', 'generation_config.json', *[f'onnx/{n}.onnx{x}' for n in ('speech_encoder', 'embed_tokens', 'language_model') for x in ('', '_data')]]),
        ('ResembleAI/chatterbox-turbo-ONNX', 'turbo', ['onnx/conditional_decoder.onnx', 'onnx/conditional_decoder.onnx_data']),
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
python studio/serie/materiali.py stendi nessuna
cd studio
for k in 1 2 3; do
  QUOTA="$1" OMP_NUM_THREADS=1 VOICE_THREADS=2 python serie/voci_serie.py battute "$M" $k/3 > voci-$k.log 2>&1 &
done
wait
cat voci-?.log
rm -f out/serie/voci/*.presa
python serie/materiali.py salva
remoto/consegna.sh "Voci dei personaggi, parte $1" studio/materiali/voci
