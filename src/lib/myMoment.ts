/**
 * «Il mio momento»: cinque minuti guidati (respiro, versetto, cartone o ascolto, preghiera, una riga di diario)
 * con i contenuti che l'app ha già, scelti in base a come ci si sente.
 */
import { MOMENTS, MOMENT_BY_ID, PRAYER_BY_ID } from '@/content';
import { PUBLISHED_CARTOONS, cartoonOf } from '@/lib/cartoons';
import { hashString } from '@/lib/text';
import type { IconName, Ref, VideoLight } from '@/types/content';

export const MATCH = { id: 'partita', label: 'Prima di una partita', icon: 'trophy' as IconName, moments: ['sfida', 'paura-di-fallire'] };

/** Preghiere da dire prima di giocare (quelle per il dopo partita restano nell'elenco delle preghiere). */
export const PRE_MATCH_PRAYERS = [
  'partita',
  'p-mattina-della-partita',
  'p-nello-spogliatoio',
  'p-prima-di-entrare',
  'p-non-all-altezza',
  'p-sbagliare-davanti-a-tutti',
  'p-la-mia-squadra',
  'p-gli-avversari',
  'p-non-perdere-la-testa',
  'p-nessuno-si-faccia-male',
  'p-gioia-di-giocare',
];

/** Le scelte mostrate per prime; le altre si aprono a richiesta. */
export const FIRST_CHOICES = ['ansia', 'paura-di-fallire', 'solo', 'non-abbastanza', 'scoraggiato', 'triste', 'arrabbiato', 'colpa', 'momento-difficile', 'pace', 'gratitudine'];

export const CHOICES = [...MOMENTS].sort((a, b) => rank(a.id) - rank(b.id)).map((m) => ({ id: m.id, label: m.short, icon: m.icon }));

function rank(id: string): number {
  const i = FIRST_CHOICES.indexOf(id);
  return i < 0 ? FIRST_CHOICES.length : i;
}

export interface MomentPlan {
  id: string;
  label: string;
  verse: Ref;
  /** i cartoni adatti, nell'ordine di oggi: il primo è quello proposto */
  videos: VideoLight[];
  prayer: { id: string; title: string; text: string[]; favKey: string; href: string };
}

/** I cartoni brevi (che stanno nei cinque minuti) vengono prima; l'ordine cambia ogni giorno. */
function videosFor(moments: string[], day: string): VideoLight[] {
  return PUBLISHED_CARTOONS.filter((v) => v.moments.some((m) => moments.includes(m)))
    .map((v) => ({ v, long: (cartoonOf(v)?.duration ?? 0) > 170 ? 1 : 0, luck: hashString(day + v.id) % 1000 }))
    .sort((a, b) => a.long - b.long || a.luck - b.luck)
    .map((x) => x.v);
}

const pick = <T>(list: T[], seed: string): T => list[hashString(seed) % list.length];

export function planFor(id: string, day: string): MomentPlan | null {
  if (id === MATCH.id) {
    const p = PRAYER_BY_ID.get(pick(PRE_MATCH_PRAYERS, day))!;
    return {
      id,
      label: MATCH.label,
      verse: pick(MOMENT_BY_ID.get('sfida')!.verses, day + id),
      videos: videosFor(MATCH.moments, day),
      prayer: { id: p.id, title: p.title, text: p.text, favKey: `prayer:${p.id}`, href: `/preghiere/${p.id}` },
    };
  }
  const m = MOMENT_BY_ID.get(id);
  if (!m) return null;
  return {
    id,
    label: m.short,
    verse: pick(m.verses, day + id),
    videos: videosFor([m.id], day),
    prayer: { id: `moment-${m.id}`, title: `Preghiera · ${m.short}`, text: m.prayer, favKey: `momentprayer:${m.id}`, href: `/momenti/${m.id}#preghiera` },
  };
}
