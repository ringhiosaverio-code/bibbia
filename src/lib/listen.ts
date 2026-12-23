import { getQuoted } from '@/lib/bible/quoted';
import { formatPassage, formatRef } from '@/lib/bible/reference';
import { textHash } from '@/lib/hash';
import type { Ref, Story } from '@/types/content';

/**
 * Testi da ascoltare: costruiti qui, una volta sola, sia per le pagine sia per lo script che
 * registra la narrazione (scripts/video-audio/export-readings.mjs). Se il testo cambia,
 * cambia l'impronta e l'audio registrato non viene usato (si torna alla voce del dispositivo).
 */

export interface ListenSegment {
  /** identificatore del paragrafo da evidenziare */
  id: string;
  text: string;
  /** secondi di silenzio dopo il paragrafo (preghiera, meditazione) */
  pause?: number;
  /** parole dette da tutta l'assemblea (celebrazione della Messa) */
  all?: boolean;
}

function storyBlockText(b: Story['narrative'][number]): string {
  if (typeof b === 'string') return b;
  const lines = getQuoted(b.v) ?? [];
  return `${lines
    .map((l) => l[1])
    .join(' ')
    .replace(/\s*\n\s*/g, ' ')} (${formatRef(b.v)}).`;
}

export function storySegments(story: Story): ListenSegment[] {
  return [{ id: 'title', text: `${story.title}. ${formatPassage(story.passage)}.` }, ...story.narrative.map((b, i) => ({ id: String(i), text: storyBlockText(b) }))];
}

export function prayerSegments(paragraphs: string[]): ListenSegment[] {
  return paragraphs.map((t, i) => ({ id: String(i), text: t }));
}

/** Versetti di un capitolo (lettore della Bibbia e pagine dei Salmi). */
export function chapterSegments(verses: string[]): ListenSegment[] {
  return verses.map((t, i) => ({ id: String(i + 1), text: t }));
}

export function verseSegments(refId: Ref, text: string): ListenSegment[] {
  return [{ id: refId, text: `${text}. ${formatRef(refId)}.` }];
}

/** Chiave dell'audio registrato per questi testi. */
export function readingKey(segments: ListenSegment[]): string {
  return textHash(segments.map((s) => s.text).join('\u0001'));
}

const ORDINAL_BOOKS: Record<string, string> = {
  '1 Samuele': 'primo libro di Samuele',
  '2 Samuele': 'secondo libro di Samuele',
  '1 Re': 'primo libro dei Re',
  '2 Re': 'secondo libro dei Re',
  '1 Cronache': 'primo libro delle Cronache',
  '2 Cronache': 'secondo libro delle Cronache',
  '1 Corinzi': 'prima lettera ai Corinzi',
  '2 Corinzi': 'seconda lettera ai Corinzi',
  '1 Tessalonicesi': 'prima lettera ai Tessalonicesi',
  '2 Tessalonicesi': 'seconda lettera ai Tessalonicesi',
  '1 Timoteo': 'prima lettera a Timoteo',
  '2 Timoteo': 'seconda lettera a Timoteo',
  '1 Pietro': 'prima lettera di Pietro',
  '2 Pietro': 'seconda lettera di Pietro',
  '1 Giovanni': 'prima lettera di Giovanni',
  '2 Giovanni': 'seconda lettera di Giovanni',
  '3 Giovanni': 'terza lettera di Giovanni',
};
const ORDINAL_RE = new RegExp(`\\b(${Object.keys(ORDINAL_BOOKS).join('|')})(?= \\d)`, 'g');

/**
 * Forma "da leggere" di un testo: riferimenti biblici a parole (1 Re 19:4 → primo libro dei Re 19, versetto 4),
 * niente virgolette tipografiche. Usata sia dalla voce registrata sia da quella del dispositivo.
 */
export function spokenText(text: string): string {
  return text
    .replace(ORDINAL_RE, (m) => ORDINAL_BOOKS[m])
    .replace(/(\d+):(\d+)\s*[-–]\s*(\d+):(\d+)/g, '$1, versetto $2, fino al capitolo $3, versetto $4')
    .replace(/(\d+):(\d+)\s*[-–]\s*(\d+)/g, '$1, versetti da $2 a $3')
    .replace(/([A-ZÀ-Ý][a-zà-ù]+) (\d+)\s*[-–]\s*(\d+)\b/g, '$1, capitoli da $2 a $3')
    .replace(/(\d+):(\d+)/g, '$1, versetto $2')
    .replace(/[«»“”]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
