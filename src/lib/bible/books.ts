import booksJson from '@/data/books.json';
import structureJson from '@/data/bible-structure.json';
import { normalize } from '@/lib/text';

export interface BookMeta {
  id: string;
  n: number;
  name: string;
  abbr: string;
  aliases: string[];
  t: 'AT' | 'NT';
  cat: string;
}

export const BOOKS = booksJson as BookMeta[];
/** Numero di versetti per capitolo, per libro (generato da scripts/build-bible.mjs) */
export const STRUCTURE = structureJson as Record<string, number[]>;

const byId = new Map(BOOKS.map((b) => [b.id, b]));
export function getBook(id: string): BookMeta | undefined {
  return byId.get(id);
}
export function chapterCount(id: string): number {
  return STRUCTURE[id]?.length ?? 0;
}
export function verseCount(id: string, chapter: number): number {
  return STRUCTURE[id]?.[chapter - 1] ?? 0;
}
/** Nome da usare davanti a un capitolo: «Salmo 23», ma «Genesi 1». */
export function chapterName(id: string): string {
  if (id === 'PSA') return 'Salmo';
  return byId.get(id)?.name ?? id;
}
export function bookIndex(id: string): number {
  return BOOKS.findIndex((b) => b.id === id);
}

export const CATEGORIES_ORDER = [
  'Pentateuco',
  'Libri storici',
  'Libri poetici e sapienziali',
  'Profeti maggiori',
  'Profeti minori',
  'Vangeli',
  'Atti degli Apostoli',
  'Lettere di Paolo',
  'Lettere generali',
  'Apocalisse',
];

/** Indice nome/abbreviazione normalizzati (senza spazi) → id libro */
const NAME_INDEX: [string, string][] = (() => {
  const list: [string, string][] = [];
  for (const b of BOOKS) {
    const keys = new Set<string>([b.name, b.abbr, b.id, ...b.aliases].map((k) => normalize(k).replace(/\s/g, '')));
    for (const k of keys) list.push([k, b.id]);
  }
  // le chiavi più lunghe per prime
  return list.sort((a, b) => b[0].length - a[0].length);
})();

export function findBookByName(input: string): BookMeta | undefined {
  const key = normalize(input).replace(/\s/g, '');
  if (!key) return undefined;
  const exact = NAME_INDEX.find(([k]) => k === key);
  if (exact) return byId.get(exact[1]);
  // prefisso del nome completo (es. "deuteron")
  if (key.length >= 3) {
    const pref = BOOKS.find((b) => normalize(b.name).replace(/\s/g, '').startsWith(key));
    if (pref) return pref;
  }
  return undefined;
}
