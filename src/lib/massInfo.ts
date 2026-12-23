import { GOSPELS } from '@/content/liturgy/gospels';
import type { SceneName } from '@/types/content';
import type { Celebration, LiturgicalTime, YearLetter } from '@/types/liturgy';

/** Titolo breve del Vangelo e scena che lo illustra. */
export function gospelInfo(id: string, year: YearLetter): { title: string; scene: SceneName } {
  const [title, scene] = GOSPELS[`${id}-${year}`] ?? GOSPELS[id] ?? ['Il Vangelo di oggi', 'lamp'];
  return { title, scene };
}

export const TIME_NAME: Record<LiturgicalTime, string> = {
  avvento: 'Avvento',
  natale: 'Tempo di Natale',
  ordinario: 'Tempo Ordinario',
  quaresima: 'Quaresima',
  pasqua: 'Tempo di Pasqua',
  triduo: 'Triduo pasquale',
};

/** Parola con cui si chiama la celebrazione: il Venerdì Santo e il 2 novembre non sono "domeniche". */
export const massNoun = (c: Celebration) => (c.id === 'venerdi' ? 'celebrazione' : c.id === 'veglia' ? 'Veglia' : 'Messa');

const dayFmt = new Intl.DateTimeFormat('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });
const dayYearFmt = new Intl.DateTimeFormat('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const chipFmt = new Intl.DateTimeFormat('it-IT', { weekday: 'short', day: 'numeric', month: 'short' });
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const massDate = (d: Date, withYear = false) => cap((withYear ? dayYearFmt : dayFmt).format(d));
export const massChip = (d: Date) => cap(chipFmt.format(d));

/** "Oggi", "Domani", "Fra 4 giorni"... rispetto a un giorno di riferimento. */
export function whenLabel(date: Date, today = new Date()): string {
  const a = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const b = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const n = Math.round((a - b) / 86400000);
  if (n === 0) return 'Oggi';
  if (n === 1) return 'Domani';
  if (n === -1) return 'Ieri';
  if (n > 1 && n < 14) return `Fra ${n} giorni`;
  if (n >= 14 && n < 60) return `Fra ${Math.round(n / 7)} settimane`;
  if (n < 0 && n > -14) return `${-n} giorni fa`;
  return '';
}
