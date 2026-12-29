#!/bin/bash
# Una parte delle battute ancora da registrare: voci.sh K/N. Stessi modelli, stesse voci di riferimento, stesso controllo
# di pronuncia usati finora (Chatterbox multilingue, licenza MIT; ascolto di verifica con Whisper).
set -euo pipefail
cd "$(dirname "$0")/../.."
M=$HOME/modelli
studio/remoto/modelli.sh
python studio/serie/materiali.py stendi nessuna
cd studio
for k in 1 2 3; do
  QUOTA="$1" OMP_NUM_THREADS=1 VOICE_THREADS=2 python serie/voci_serie.py battute "$M" $k/3 > voci-$k.log 2>&1 &
done
wait
cat voci-?.log
rm -f out/serie/voci/*.presa
python serie/materiali.py voci
remoto/consegna.sh "Voci dei personaggi, parte $1" studio/materiali/voci
