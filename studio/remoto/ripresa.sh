#!/bin/bash
# Gira e monta un cartone già approvato, controlla il risultato e lo consegna.
set -uo pipefail
cd "$(dirname "$0")/.."
s="$1"; d="out/serie/$s"; r="regia/$s"
[ -f "$d/piano.json" ] || { echo "::error::$s: manca il piano di ripresa"; exit 1; }
t0=$(date +%s)
for k in 1 2 3 4; do
  python serie/gira.py gira "$s" > "$d/gira-$k.log" 2>&1 &
  [ $k = 1 ] && sleep 45                              # il primo prepara attori e calcoli che servono anche agli altri
done
wait
tail -qn 3 "$d"/gira-*.log
n=$(python -c "import json;print(len(json.load(open('$d/piano.json'))['q']))")
f=$(ls "$d"/q/[0-9][0-9][0-9].mp4 | wc -l)
if [ "$n" != "$f" ]; then
  cat "$d"/gira-*.log | grep -v fotogrammi | tail -n 60
  echo "::error::$s: girate $f inquadrature su $n"; exit 1
fi
t1=$(date +%s)
python serie/gira.py monta "$s" || exit 1
python serie/controllo_finale.py "$s" || exit 1
mkdir -p ../public/cartoni "$r"
cp "$d/$s.mp4" "$d/$s.vtt" ../public/cartoni/
cp "$d/copertina.jpg" "../public/cartoni/$s.jpg"
cp "$d/controllo.json" "$d/finale.jpg" "$r/"
echo "$s: riprese $((t1 - t0)) s, montaggio $(($(date +%s) - t1)) s"
remoto/consegna.sh "Cartone girato: $s" "public/cartoni/$s.mp4" "public/cartoni/$s.vtt" "public/cartoni/$s.jpg" "studio/$r"
