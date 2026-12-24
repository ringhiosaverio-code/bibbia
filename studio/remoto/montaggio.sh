#!/bin/bash
# Raccoglie le inquadrature girate dagli altri computer, monta il cartone, lo controlla e lo consegna.
set -uo pipefail
cd "$(dirname "$0")/.."
s="$1"; d="out/serie/$s"; r="regia/$s"
t0=$(date +%s)
n=$(python serie/gira.py pronte "$s") || exit 1
if [ "$n" != 0 ]; then
  echo "::warning::$s: $n inquadrature non arrivate, si girano qui"
  remoto/ripresa.sh "$s" 1/1 || exit 1
fi
python serie/gira.py monta "$s" || exit 1
python serie/controllo_finale.py "$s" || exit 1
mkdir -p ../public/cartoni "$r"
cp "$d/$s.mp4" "$d/$s.vtt" ../public/cartoni/
# la locandina scelta a mano (locandine.py) non si sostituisce
git cat-file -e "HEAD:public/cartoni/$s.jpg" 2>/dev/null || cp "$d/copertina.jpg" "../public/cartoni/$s.jpg"
cp "$d/controllo.json" "$d/finale.jpg" "$r/"
echo "$s: montaggio in $(($(date +%s) - t0)) s"
f=("public/cartoni/$s.mp4" "public/cartoni/$s.vtt" "studio/$r")
[ -e "../public/cartoni/$s.jpg" ] && f+=("public/cartoni/$s.jpg")
remoto/consegna.sh "Cartone girato: $s" "${f[@]}"
