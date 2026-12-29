#!/bin/bash
# La narratrice di un video, registrata da capo, con i punti in cui entrano le voci dei personaggi: narrazione.sh <video>
set -euo pipefail
cd "$(dirname "$0")/../.."
studio/remoto/modelli.sh
python studio/serie/materiali.py stendi nessuna
VOICE_THREADS=4 python scripts/video-audio/build_audio.py studio/materiali/narrazione.json "$HOME/modelli" "$1"
python studio/serie/narra.py "$HOME/modelli" "$1"
