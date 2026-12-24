#!/bin/bash
# Consegna i file finiti sul ramo del progetto: consegna.sh "messaggio" file…
# Molti computer consegnano insieme: chi trova il ramo cambiato si riallinea e riprova.
set -uo pipefail
cd "$(git rev-parse --show-toplevel)"
m="$1"; shift
git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
git add -f --sparse -- "$@" || exit 1
git diff --cached --quiet && { echo 'niente di nuovo'; exit 0; }
git commit -qm "$m"
git checkout -q -- .                                # questa copia è usa e getta: si consegna solo ciò che è stato chiesto
for i in $(seq 1 25); do
  git fetch -q origin "$GITHUB_REF_NAME" && git rebase -X theirs -q FETCH_HEAD && git push -q origin "HEAD:$GITHUB_REF_NAME" && { echo "consegnato al tentativo $i"; exit 0; }
  git rebase --abort 2>/dev/null
  sleep $((RANDOM % 9 + 2))
done
echo 'consegna non riuscita'; exit 1
