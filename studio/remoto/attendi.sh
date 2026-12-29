#!/bin/bash
# Aspetta che gli altri computer abbiano finito la loro parte: attendi.sh <storia> <quante parti>.
# Se una parte non riesce si va avanti lo stesso: le inquadrature che mancano si girano al montaggio.
s="$1"; n="$2"
for _ in $(seq 700); do
  f=$(gh api --paginate "repos/$GITHUB_REPOSITORY/actions/runs/$GITHUB_RUN_ID/jobs?per_page=100" --jq ".jobs[] | select(.name | startswith(\"riprese ($s,\")) | select(.status == \"completed\") | .id" | wc -l)
  [ "$f" -ge "$n" ] && { echo "$s: $f parti su $n finite"; exit 0; }
  sleep 5
done
echo "::warning::$s: le riprese non sono finite in tempo"
