import { findBookByName, getBook, chapterCount, chapterName, verseCount } from './books';
import type { Ref } from '@/types/content';

export interface ParsedRef {
  book: string;
  chapter: number;
  from: number;
  to: number;
}

const REF_RE = /^([1-3]?[A-Z]{2,3}) (\d{1,3}):(\d{1,3})(?:-(\d{1,3}))?$/;

/** "ISA 41:10-12" → { book: 'ISA', chapter: 41, from: 10, to: 12 } */
export function parseRef(ref: Ref): ParsedRef | null {
  const m = REF_RE.exec(ref.trim());
  if (!m) return null;
  const from = Number(m[3]);
  return { book: m[1], chapter: Number(m[2]), from, to: m[4] ? Number(m[4]) : from };
}

export function isValidRef(ref: Ref): boolean {
  const p = parseRef(ref);
  if (!p || !getBook(p.book)) return false;
  const vc = verseCount(p.book, p.chapter);
  return p.from >= 1 && p.to >= p.from && p.to <= vc;
}

/** "ISA 41:10" → "Isaia 41:10" */
export function formatRef(ref: Ref, short = false): string {
  const p = parseRef(ref);
  if (!p) return formatPassage(ref, short);
  const b = getBook(p.book);
  const name = b ? (short ? b.abbr : chapterName(b.id)) : p.book;
  return `${name} ${p.chapter}:${p.from}${p.to !== p.from ? `-${p.to}` : ''}`;
}

/** Passaggio per l'apertura nel lettore: "GEN 37-50", "LUK 15:11-32", "JHN 11" */
export interface ParsedPassage {
  book: string;
  chapter: number;
  verse?: number;
  endChapter?: number;
  endVerse?: number;
}
export function parsePassage(p: string): ParsedPassage | null {
  const m = /^([1-3]?[A-Z]{2,3}) (\d{1,3})(?::(\d{1,3}))?(?:-(\d{1,3})(?::(\d{1,3}))?)?$/.exec(p.trim());
  if (!m) return null;
  const chapter = Number(m[2]);
  const verse = m[3] ? Number(m[3]) : undefined;
  let endChapter: number | undefined;
  let endVerse: number | undefined;
  if (m[4]) {
    if (m[5]) {
      endChapter = Number(m[4]);
      endVerse = Number(m[5]);
    } else if (verse !== undefined) {
      endChapter = chapter;
      endVerse = Number(m[4]);
    } else {
      endChapter = Number(m[4]);
    }
  }
  return { book: m[1], chapter, verse, endChapter, endVerse };
}

export function formatPassage(p: string, short = false): string {
  const pp = parsePassage(p);
  if (!pp) return p;
  const b = getBook(pp.book);
  const multi = pp.endChapter !== undefined && pp.endChapter !== pp.chapter;
  const name = b ? (short ? b.abbr : multi ? b.name : chapterName(b.id)) : pp.book;
  let s = `${name} ${pp.chapter}`;
  if (pp.verse) s += `:${pp.verse}`;
  if (pp.endChapter !== undefined) {
    if (pp.endChapter === pp.chapter && pp.endVerse) s += `-${pp.endVerse}`;
    else s += `–${pp.endChapter}${pp.endVerse ? `:${pp.endVerse}` : ''}`;
  }
  return s;
}

export function isValidPassage(p: string): boolean {
  const pp = parsePassage(p);
  if (!pp || !getBook(pp.book)) return false;
  const cc = chapterCount(pp.book);
  if (pp.chapter < 1 || pp.chapter > cc) return false;
  if (pp.verse && pp.verse > verseCount(pp.book, pp.chapter)) return false;
  if (pp.endChapter !== undefined) {
    if (pp.endChapter > cc || pp.endChapter < pp.chapter) return false;
    if (pp.endVerse && pp.endVerse > verseCount(pp.book, pp.endChapter)) return false;
  }
  return true;
}

/** Percorso del lettore per un riferimento o passaggio. */
export function readerHref(refOrPassage: string): string {
  const r = parseRef(refOrPassage);
  if (r) return `/bibbia/${r.book}/${r.chapter}?v=${r.from}${r.to !== r.from ? `-${r.to}` : ''}`;
  const p = parsePassage(refOrPassage);
  if (p) return `/bibbia/${p.book}/${p.chapter}${p.verse ? `?v=${p.verse}${p.endVerse && p.endChapter === p.chapter ? `-${p.endVerse}` : ''}` : ''}`;
  return '/bibbia';
}

export interface QueryRef {
  book: string;
  chapter?: number;
  verse?: number;
  verseEnd?: number;
}

/**
 * Interpreta un riferimento scritto dall'utente:
 * "Giovanni 3:16", "gv 3,16", "1 cor 13", "sal 23", "Isaia 41 10", "genesi".
 */
export function parseUserReference(input: string): QueryRef | null {
  const s = input.trim().replace(/\s+/g, ' ');
  const m = /^((?:[1-3]|i{1,3})?\s?[a-zA-ZàèéìòùÀÈÉÌÒÙ.' ]+?)\s*(?:(\d{1,3})(?:\s*[:,.\s]\s*(\d{1,3})(?:\s*-\s*(\d{1,3}))?)?)?$/i.exec(s);
  if (!m) return null;
  const book = findBookByName(m[1].replace(/\./g, ''));
  if (!book) return null;
  const chapter = m[2] ? Number(m[2]) : undefined;
  if (chapter !== undefined && (chapter < 1 || chapter > chapterCount(book.id))) return null;
  const verse = m[3] ? Number(m[3]) : undefined;
  if (chapter !== undefined && verse !== undefined && (verse < 1 || verse > verseCount(book.id, chapter))) return null;
  let verseEnd = m[4] ? Number(m[4]) : undefined;
  if (chapter !== undefined && verseEnd !== undefined) verseEnd = Math.min(verseEnd, verseCount(book.id, chapter));
  return { book: book.id, chapter, verse, verseEnd };
}

export function queryRefLabel(q: QueryRef): string {
  const b = getBook(q.book);
  let s = q.chapter ? chapterName(q.book) : (b?.name ?? q.book);
  if (q.chapter) s += ` ${q.chapter}`;
  if (q.chapter && q.verse) s += `:${q.verse}`;
  if (q.verseEnd && q.verseEnd !== q.verse) s += `-${q.verseEnd}`;
  return s;
}

export function queryRefHref(q: QueryRef): string {
  if (!q.chapter) return `/bibbia/${q.book}`;
  return `/bibbia/${q.book}/${q.chapter}${q.verse ? `?v=${q.verse}${q.verseEnd && q.verseEnd !== q.verse ? `-${q.verseEnd}` : ''}` : ''}`;
}
