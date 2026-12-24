#!/bin/bash
# Tempi, inquadrature e provino di alcune storie, lavorate insieme (un processo ciascuna) e consegnate tutte alla fine:
# la consegna riporta questa copia allo stato del ramo, quindi non deve avvenire mentre un'altra storia è in lavorazione.
cd "$(dirname "$0")/.."

uno() {
  mkdir -p "out/serie/$1" "regia/$1"
  python serie/gira.py linea "$1" > "regia/$1/registro.txt" 2>&1 \
    && python serie/gira.py piano "$1" >> "regia/$1/registro.txt" 2>&1 \
    && python serie/materiali.py piano "$1"
}

r=0
p=()
c=()
for s in "$@"; do uno "$s" & p+=($!); c+=("studio/regia/$s"); done
i=0
for s in "$@"; do
  wait "${p[$i]}" || { echo "::error::$s: provino non riuscito"; r=1; }
  i=$((i + 1))
  tail -n 40 "regia/$s/registro.txt"
done
remoto/consegna.sh "Provini: $*" "${c[@]}" || r=1
exit $r
