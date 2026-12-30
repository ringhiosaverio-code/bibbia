#!/bin/bash
# Prepara un computer di GitHub per girare i cartoni: disegno 3D via software (Mesa), modelli del corpo umano (CC0), materiali.
set -euo pipefail
cd "$(dirname "$0")/.."
rete="-o Acquire::Retries=3 -o Acquire::http::Timeout=30 -o Acquire::https::Timeout=30"   # un archivio lento non deve bloccare tutto
sudo apt-get $rete update -qq
sudo DEBIAN_FRONTEND=noninteractive apt-get $rete install -y -qq --no-install-recommends ffmpeg libegl1 libegl-mesa0 libgl1 libgl1-mesa-dri libgles2 >/dev/null
python -m pip install -q --only-binary :all: numpy==2.5.5 scipy==1.18.1 numba==0.68.1 moderngl==5.13.0 opencv-python-headless==5.1.0.95 pillow==13.0.0 soundfile==0.14.0 pyloudnorm==0.2.0 fonttools==4.69.1 brotli==1.2.1
if [ ! -e assets ]; then
  t=$(mktemp -d)
  python -m pip download -q --no-deps --only-binary :all: anny==0.6.2 -d "$t"
  (cd "$t" && python -m zipfile -e anny-*.whl corpo)
  ln -s "$t/corpo/anny/data" assets
fi
ls assets
python serie/materiali.py stendi "$@"
python - <<'PY'
import sys
sys.path.insert(0, '.')
from motore.gl import GL
g = GL(320, 180, 1.0, 512, 512)
print(g.ctx.info['GL_RENDERER'], '|', g.ctx.info['GL_VERSION'])
PY
