#!/bin/bash
# Le risposte dell'assemblea per le letture della Messa, registrate una volta sola (voci Kokoro, Apache 2.0).
set -euo pipefail
cd "$(dirname "$0")/../.."
python -m pip install -q onnxruntime==1.32.0 numpy==2.5.5 soundfile==0.14.0 kokoro-onnx==0.6.1
mkdir -p "$HOME/kokoro"
base=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
for f in kokoro-v1.0.onnx voices-v1.0.bin; do curl -fsSL --retry 3 -o "$HOME/kokoro/$f" "$base/$f"; done
gzip -dc studio/materiali/letture.json.gz > /tmp/letture.json
python scripts/video-audio/coro.py /tmp/letture.json "$HOME/kokoro" studio/out/coro
