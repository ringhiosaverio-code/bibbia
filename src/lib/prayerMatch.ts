import { PRAYERS } from '@/content';
import { FEELING_LINES, OPENINGS, CLOSINGS, TRAIT_LINES, WITH_NAME, type PrayerMoment } from '@/content/prayerBlocks';
import type { PrayerProfile } from '@/content/prayerTags';
import { hashString } from '@/lib/text';
import { dayKey } from '@/lib/date';
import type { FeelingId, Prayer, PrayerCategory, Ref, TraitId } from '@/types/content';

export const MOMENTS_OF_DAY: { id: PrayerMoment; label: string }[] = [
  { id: 'mattino', label: 'Mattina' },
  { id: 'sera', label: 'Sera' },
  { id: 'ansia', label: 'Ansia' },
  { id: 'partita', label: 'Partita' },
  { id: 'sempre', label: 'Adesso' },
];

/** Il momento proposto quando si apre la pagina, in base all'ora. */
export function momentNow(d: Date = new Date()): PrayerMoment {
  const h = d.getHours();
  if (h >= 4 && h < 12) return 'mattino';
  if (h >= 19 || h < 4) return 'sera';
  return 'sempre';
}

const GROUPS_OF: Record<PrayerMoment, PrayerCategory[] | null> = {
  mattino: ['mattino'],
  sera: ['sera', 'notte'],
  ansia: ['ansia', 'paura'],
  partita: ['partita'],
  sempre: null,
};

/** Le preghiere dei soli momenti particolari non si propongono «adesso», a metà giornata. */
const NOT_ANYTIME = new Set<PrayerCategory>(['mattino', 'sera', 'notte', 'partita', 'esame']);

const DAY = 86_400_000;

export interface Match {
  prayer: Prayer;
  /** stati d'animo e tratti in comune con il profilo */
  feelings: FeelingId[];
  traits: TraitId[];
  score: number;
}

/**
 * Ordina le preghiere dalla più vicina alla meno vicina a chi prega: contano prima gli stati d'animo,
 * poi il carattere; quelle aperte negli ultimi giorni scendono, e a parità decide il giorno,
 * così la proposta cambia ogni giorno. Le preghiere che presuppongono un fatto preciso (una sconfitta,
 * un infortunio) restano nell'elenco dopo le altre.
 */
export function matchPrayers(profile: PrayerProfile, moment: PrayerMoment, lastOpened: Record<string, number> = {}, now: Date = new Date()): Match[] {
  const groups = GROUPS_OF[moment];
  const day = dayKey(now);
  return PRAYERS.filter((p) => (groups ? groups.includes(p.group) : !NOT_ANYTIME.has(p.group)))
    .map((prayer) => {
      const feelings = (prayer.feelings ?? []).filter((f) => profile.feelings.includes(f));
      const traits = (prayer.traits ?? []).filter((t) => profile.traits.includes(t));
      const last = lastOpened[`prayer:${prayer.id}`];
      const recent = last ? Math.max(0, 1 - (now.getTime() - last) / (10 * DAY)) : 0;
      const luck = (hashString(day + prayer.id) % 1000) / 1000;
      const today = prayer.weekday === undefined ? 0 : prayer.weekday === now.getDay() ? 5 : -12;
      return { prayer, feelings, traits, score: feelings.length * 3 + traits.length * 1.5 + today - (prayer.occasion ? 9 : 0) - recent * 12 + luck * 2.5 };
    })
    .sort((a, b) => b.score - a.score);
}

/** Preghiere vicine a una preghiera data (stessi stati d'animo, stessa categoria). */
export function similarPrayers(p: Prayer, n = 6): Prayer[] {
  return PRAYERS.filter((x) => x.id !== p.id)
    .map((x) => ({
      x,
      s:
        (x.group === p.group ? 2 : 0) +
        (x.feelings ?? []).filter((f) => p.feelings?.includes(f)).length * 1.5 +
        (x.traits ?? []).filter((t) => p.traits?.includes(t)).length * 0.5 +
        (hashString(p.id + x.id) % 100) / 200,
    }))
    .sort((a, b) => b.s - a.s)
    .slice(0, n)
    .map((r) => r.x);
}

export interface ComposedPrayer {
  key: string;
  title: string;
  paragraphs: string[];
  verses: Ref[];
}

const TITLES: Record<PrayerMoment, string> = {
  mattino: 'La mia preghiera di stamattina',
  sera: 'La mia preghiera di stasera',
  ansia: 'La mia preghiera quando ho l\'ansia',
  partita: 'La mia preghiera prima della partita',
  sempre: 'La mia preghiera di adesso',
};

/**
 * Compone una preghiera su misura mettendo insieme frasi scritte a mano per il momento, gli stati
 * d'animo e il carattere scelti. `turn` cambia la combinazione («Componine un'altra»).
 */
export function composePrayer(profile: PrayerProfile, moment: PrayerMoment, name = '', turn = 0, now: Date = new Date()): ComposedPrayer {
  const seed = `${dayKey(now)}|${moment}|${turn}`;
  const pick = <T,>(list: T[], salt: string): T => list[(hashString(salt + moment) + turn + hashString(dayKey(now) + salt)) % list.length];
  // a rotazione, così ogni volta entrano aspetti diversi di quelli scelti
  const rotate = <T,>(list: T[], n: number, salt: string): T[] => {
    if (list.length <= n) return list;
    const start = hashString(seed + salt) % list.length;
    return Array.from({ length: n }, (_, i) => list[(start + i) % list.length]);
  };
  const feelings = rotate(profile.feelings, 3, 'f');
  const traits = rotate(profile.traits, feelings.length >= 3 ? 1 : 2, 't');
  const first = pick(OPENINGS[moment], 'open') + (name.trim() ? ` ${pick(WITH_NAME, 'name')(name.trim())}` : '');
  const paragraphs = [first];
  if (traits.length) paragraphs.push(traits.map((t) => pick(TRAIT_LINES[t], t)).join(' '));
  for (const f of feelings) paragraphs.push(pick(FEELING_LINES[f].lines, f));
  paragraphs.push(pick(CLOSINGS[moment], 'close'));
  return {
    key: hashString(paragraphs.join('|')).toString(36),
    title: TITLES[moment],
    paragraphs,
    verses: [...new Set(feelings.map((f) => FEELING_LINES[f].ref))],
  };
}
