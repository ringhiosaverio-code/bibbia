#!/bin/bash
# Tempi, inquadrature e provino di alcune storie; ogni piano finito viene consegnato subito.
cd "$(dirname "$0")/.."
r=0
for s in "$@"; do
  mkdir -p "out/serie/$s" "regia/$s"
  rm -f "out/serie/$s/linea.json" "out/serie/$s/piano.json"
  if python serie/gira.py linea "$s" > "regia/$s/registro.txt" 2>&1 && python serie/gira.py piano "$s" >> "regia/$s/registro.txt" 2>&1; then
    python serie/materiali.py piano "$s"
  else
    echo "::error::$s: provino non riuscito"; r=1
  fi
  tail -n 40 "regia/$s/registro.txt"
  remoto/consegna.sh "Provino: $s" "studio/regia/$s" || r=1
done
exit $r
