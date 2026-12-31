import type { Psalm, PsalmTopic, Ref } from '@/types/content';

/**
 * Scheda compatta di un Salmo. `topics` separati da spazio (il primo è il principale), `keyVerse` va scritto per intero
 * ('PSA 1:1': così build-quoted-verses.mjs ne estrae il testo),
 * `when` separati da «|». Contesto, «perché leggerlo» e riflessione sono facoltativi.
 */
export function s(
  number: number,
  title: string,
  topics: string,
  keyVerse: Ref,
  summary: string,
  explanation: string[],
  when: string,
  prayer: string,
  extra: { c?: string; w?: string; r?: string } = {},
): Psalm {
  return {
    number,
    title,
    topics: topics.split(' ') as PsalmTopic[],
    summary,
    keyVerse,
    explanation,
    ...(extra.c ? { context: extra.c } : {}),
    ...(extra.w ? { why: extra.w } : {}),
    when: when.split('|'),
    ...(extra.r ? { reflection: [extra.r] } : {}),
    prayer: [prayer],
  };
}
