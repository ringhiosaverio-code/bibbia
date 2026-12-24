#!/bin/bash
# Gira una parte di un cartone già approvato: ripresa.sh <storia> <i/n>. Le inquadrature finite restano in girato/.
set -uo pipefail
cd "$(dirname "$0")/.."
s="$1"; p="$2"; d="out/serie/$s"
[ -f "$d/piano.json" ] || { echo "::error::$s: manca il piano di ripresa"; exit 1; }
t0=$(date +%s)
python -m compileall -q motore serie
n=$(python serie/gira.py pronte "$s" "$p") || exit 1
echo "$s $p: inquadrature da girare $n"
touch out/prima
if [ "$n" != 0 ]; then
  for k in 1 2 3 4; do
    python serie/gira.py gira "$s" "$p" > "$d/gira-$k.log" 2>&1 &
    if [ $k = 1 ]; then                                # il primo prepara attori e calcoli che servono anche agli altri
      for _ in $(seq 45); do ls "$d"/q/*.tmp.mp4 >/dev/null 2>&1 && break; sleep 1; done
    fi
  done
  wait
  tail -qn 1 "$d"/gira-*.log
  m=$(python -c "
import json,sys; sys.path.insert(0,'serie')
import gira as G
P=json.load(open('$d/piano.json')); mie=json.load(open('$d/parte.json'))
print(sum(not (G.cartella('$s')/'girato'/(G.firma(P,q)+'.mp4')).exists() for q in P['q'] if q['k'] in mie))")
  [ "$m" = 0 ] || { grep -hv fotogrammi "$d"/gira-*.log | tail -n 40; echo "::error::$s $p: mancano $m inquadrature"; exit 1; }
fi
mkdir -p out/nuovo
find "$d/girato" -name '*.mp4' -newer out/prima -exec cp {} out/nuovo/ \;
echo "$s $p: riprese in $(($(date +%s) - t0)) s"
