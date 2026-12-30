/** Ordine di ascolto: in fila com'è, oppure mescolato (Fisher-Yates) con il primo scelto in testa. */
export function playOrder(n: number, shuffle: boolean, first = 0, rand: () => number = Math.random): number[] {
  const all = Array.from({ length: n }, (_, i) => i);
  if (!shuffle || n < 2) return all;
  const rest = all.filter((i) => i !== first);
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  return [first, ...rest];
}
