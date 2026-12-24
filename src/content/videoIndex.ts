import type { VideoLight } from '@/types/content';
import videos from '@/generated/videos.json';

/** I video per elenchi e schede; i copioni completi sono in ./videos.ts e si caricano solo con la versione illustrata. */
export const VIDEOS = videos as unknown as VideoLight[];

export const VIDEO_BY_ID = new Map(VIDEOS.map((v) => [v.id, v]));
/** altre storie dell'app che un video racconta, anche solo in parte: storia → video */
export const VIDEO_ALSO: Record<string, string> = {
  'chiamata-di-abramo': 'abramo',
  'abramo-e-la-promessa': 'abramo',
  'giuseppe-venduto': 'giuseppe',
  'giuseppe-in-egitto': 'giuseppe',
  'giuseppe-interpreta-i-sogni': 'giuseppe',
  'giuseppe-perdona-i-fratelli': 'giuseppe',
  'roveto-ardente': 'mose',
  'elia-sul-monte-oreb': 'elia',
  'annuncio-ai-pastori': 'natale',
  'donna-che-tocca-il-mantello': 'iairo',
  'pesca-dopo-la-risurrezione': 'pietro-rinnegamento',
};
/** il video di una storia dell'app (un video appartiene al massimo a una storia, lo controllano i test) */
export const VIDEO_BY_STORY = new Map<string, VideoLight>([
  ...Object.entries(VIDEO_ALSO).flatMap(([s, id]) => (VIDEO_BY_ID.has(id) ? [[s, VIDEO_BY_ID.get(id)!] as const] : [])),
  ...VIDEOS.flatMap((v) => (v.storyId ? [[v.storyId, v] as const] : [])),
]);

export const VIDEO_THEMES: { id: VideoLight['theme']; title: string; text: string }[] = [
  { id: 'solitudine', title: 'Quando ti senti solo', text: 'Storie di persone che si sono sentite sole, tradite o escluse, e non sono state lasciate sole.' },
  { id: 'motivazione', title: 'Quando non hai più motivazione', text: 'Storie di persone stanche, deluse o ferme da tempo, che hanno ritrovato la forza di ripartire.' },
  { id: 'difficolta', title: 'Nei momenti difficili', text: 'Storie per avere fiducia in Dio, e ritrovarla, quando tutto sembra andare storto.' },
  { id: 'insicurezza', title: 'Quando ti senti insicuro', text: 'Storie di persone che si sentivano piccole o incapaci, e hanno trovato coraggio in Dio.' },
];
