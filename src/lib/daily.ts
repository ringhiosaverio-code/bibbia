import { VERSES, PRAYERS, MOMENTS, STORIES, THOUGHTS } from '@/content';
import { dayNumber } from './date';
import { hashString } from './text';
import type { Ref, Story, Thought, VerseEntry } from '@/types/content';

/** Mescola in modo deterministico (stesso ordine su tutti i dispositivi). */
function seededOrder<T>(items: T[], seed: string, key: (t: T) => string): T[] {
  return [...items].sort((a, b) => hashString(seed + key(a)) - hashString(seed + key(b)));
}

const verseOrder = seededOrder(VERSES, 'v1', (v) => v.ref);
const storyOrder = seededOrder(STORIES, 's1', (s) => s.id);
const thoughtOrder = seededOrder(THOUGHTS, 't1', (t) => t.text);

export interface DailyPrayer {
  id: string;
  title: string;
  theme: string;
  text: string[];
  verses: Ref[];
  href: string;
}

/** Preghiere disponibili per la "preghiera del giorno": raccolta + preghiere dei Momenti (tema diverso ogni giorno). */
const prayerPool: DailyPrayer[] = seededOrder(
  [
    ...PRAYERS.map((p) => ({ id: `prayer:${p.id}`, title: p.title, theme: p.title.replace(/^Preghiera\s+/i, ''), text: p.text, verses: p.verses, href: `/preghiere/${p.id}` })),
    ...MOMENTS.map((m) => ({ id: `moment:${m.id}`, title: `Preghiera ${m.title.charAt(0).toLowerCase()}${m.title.slice(1)}`, theme: m.title, text: m.prayer, verses: m.verses.slice(0, 1), href: `/momenti/${m.id}#preghiera` })),
  ],
  'p1',
  (p) => p.id,
);

export interface Daily {
  date: Date;
  verse: VerseEntry;
  prayer: DailyPrayer;
  story: Story;
  thought: Thought;
}

export function dailyFor(date: Date = new Date()): Daily {
  const n = dayNumber(date);
  return {
    date,
    verse: verseOrder[n % verseOrder.length],
    prayer: prayerPool[(n * 7 + 3) % prayerPool.length],
    story: storyOrder[(n + 11) % storyOrder.length],
    thought: thoughtOrder[(n * 3 + 5) % thoughtOrder.length],
  };
}
