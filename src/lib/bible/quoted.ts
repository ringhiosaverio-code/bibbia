import quotedJson from '@/generated/quotedVerses.json';
import { parseRef } from './reference';
import { loadChapter } from './loader';
import type { Ref } from '@/types/content';

/** [numero versetto, testo] */
export type VerseLine = [number, string];

/**
 * Testi dei versetti citati nei contenuti, estratti in fase di build
 * (scripts/build-quoted-verses.mjs) dalla Riveduta: disponibili subito e offline.
 */
const QUOTED = { ...quotedJson } as unknown as Record<string, VerseLine[]>;

/** I versetti di una storia arrivano con la storia (src/content/loadStory.ts). */
export function addQuotes(more: Record<string, VerseLine[]>): void {
  Object.assign(QUOTED, more);
}

export function getQuoted(ref: Ref): VerseLine[] | undefined {
  return QUOTED[ref];
}

/** Testo continuo del riferimento (senza numeri di versetto). */
export function quotedText(ref: Ref): string | undefined {
  const lines = QUOTED[ref];
  return lines?.map((l) => l[1]).join(' ');
}

/** Come getQuoted ma, se manca, carica il capitolo dalla Bibbia. */
export async function resolveVerses(ref: Ref): Promise<VerseLine[] | undefined> {
  const q = QUOTED[ref];
  if (q) return q;
  const p = parseRef(ref);
  if (!p) return undefined;
  const ch = await loadChapter(p.book, p.chapter);
  if (!ch) return undefined;
  const out: VerseLine[] = [];
  for (let v = p.from; v <= p.to; v++) if (ch.v[v - 1]) out.push([v, ch.v[v - 1]]);
  return out;
}
