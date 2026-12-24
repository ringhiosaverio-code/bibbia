import { BookOpenText, HandHeart, Lightbulb, Sparkle, type LucideIcon } from 'lucide-react';
import type { Daily } from '@/lib/daily';
import { formatPassage, formatRef } from '@/lib/bible/reference';
import type { DailyStep } from '@/store/userStore';

export interface StepInfo {
  id: DailyStep;
  label: string;
  Icon: LucideIcon;
  tinta: string;
  title: (d: Daily) => string;
  detail: (d: Daily) => string;
}

/** Il momento quotidiano, sempre nello stesso ordine: ascolto, racconto, pensiero, preghiera. */
export const STEPS: StepInfo[] = [
  { id: 'versetto', label: 'Versetto', Icon: Sparkle, tinta: 'tinta-percorsi', title: (d) => formatRef(d.verse.ref), detail: () => 'La Parola di oggi, spiegata' },
  { id: 'storia', label: 'Storia', Icon: BookOpenText, tinta: 'tinta-storie', title: (d) => d.story.title, detail: (d) => formatPassage(d.story.passage) },
  { id: 'pensiero', label: 'Pensiero', Icon: Lightbulb, tinta: 'tinta-salmi', title: (d) => firstWords(d.thought.text), detail: () => 'Una riflessione da portare con te' },
  { id: 'preghiera', label: 'Preghiera', Icon: HandHeart, tinta: 'tinta-preghiere', title: (d) => d.prayer.title, detail: (d) => d.prayer.theme },
];

function firstWords(t: string, max = 46): string {
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.]$/, '')}…`;
}
