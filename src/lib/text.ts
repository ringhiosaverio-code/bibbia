/** Normalizza il testo per la ricerca: minuscolo, senza accenti, apostrofi e punteggiatura come spazi. */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’'`´]/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Parole significative (senza articoli/preposizioni brevi). */
const STOP = new Set(
  'il lo la i gli le un uno una di a da in con su per tra fra e o ma che chi non mi ti si ci vi ne del dello della dei degli delle al allo alla ai agli alle dal dallo dalla dai dagli dalle nel nello nella nei negli nelle sul sullo sulla sui sugli sulle col coi sono sei e ho hai ha abbiamo avete hanno io tu lui lei noi voi loro mio mia miei mie tuo tua suo sua come piu cosa quando perche anche molto oggi sto sta stai'.split(
    ' ',
  ),
);
export function tokens(s: string): string[] {
  return normalize(s)
    .split(' ')
    .filter((w) => w.length > 1 && !STOP.has(w));
}

/** Hash stabile di una stringa (per scelte deterministiche). */
export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function plural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}

/** «Quando Dio sembra lontano» → «quando Dio sembra lontano»: minuscola solo la prima lettera, i nomi restano maiuscoli. */
export function lowerFirst(s: string): string {
  return s.charAt(0).toLowerCase() + s.slice(1);
}
