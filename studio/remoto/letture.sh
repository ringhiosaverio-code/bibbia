#!/bin/bash
# Una parte delle letture con la voce della narratrice: letture.sh <preghiere|resto|""> K/N.
# Tre processi da due fili rendono più di uno solo da quattro (stessa scelta di voci.sh).
set -euo pipefail
cd "$(dirname "$0")/../.."
studio/remoto/modelli.sh
gzip -dc studio/materiali/letture.json.gz > /tmp/letture.json
k=${2%/*}; n=${2#*/}
for j in 1 2 3; do
  OMP_NUM_THREADS=1 VOICE_THREADS=2 python scripts/video-audio/build_readings.py /tmp/letture.json "$HOME/modelli" \
    --narratrice ${1:+--gruppo "$1"} --parts studio/out/letture --worker $(((k - 1) * 3 + j))/$((n * 3)) > letture-$j.log 2>&1 &
  pid[$j]=$!
done
ok=1
for j in 1 2 3; do wait "${pid[$j]}" || ok=0; done
grep -h -E "da riascoltare|->" letture-?.log || true
[ $ok = 1 ] || { for f in letture-?.log; do tail -n 30 "$f"; done; exit 1; }
