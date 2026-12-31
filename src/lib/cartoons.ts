import manifest from '@/content/cartoons.json';
import { CARTOON_CATEGORIES, CARTOON_INFO, CARTOON_ONLY_NAMES, type CartoonCategoryId, type CartoonInfo } from '@/content/cartoonInfo';
import { CHARACTER_BY_ID } from '@/content/characters';
import { VIDEOS, VIDEO_BY_ID } from '@/content/videoIndex';
import type { VideoLight } from '@/types/content';

/**
 * Cartoni animati prodotti dallo studio (cartella `studio/`, pubblicati da studio/serie/pubblica.py in public/cartoni):
 * personaggi che si muovono e parlano, voce narrante, musica e suoni. Un episodio compare nell'app solo quando il file
 * esiste ed è stato fatto con il copione attuale: finché non c'è, la storia resta visibile nella versione illustrata.
 */
interface Episode {
  /** impronta del file (cambia l'indirizzo quando l'episodio viene rifatto) */
  v: string;
  /** impronta del copione con cui è stato fatto */
  hash: string;
  bytes: number;
  /** secondi */
  duration: number;
}

export type CartoonStatus = 'da-produrre' | 'in-produzione' | 'in-revisione' | 'completato' | 'pubblicato';

export const CARTOON_STATUS_LABEL: Record<CartoonStatus, string> = {
  'da-produrre': 'Da produrre',
  'in-produzione': 'In produzione',
  'in-revisione': 'In revisione',
  completato: 'Completato',
  pubblicato: 'Pubblicato',
};

const DATA = manifest as unknown as { episodes: Record<string, Episode>; status: Record<string, CartoonStatus>; posters: Record<string, string> };

export interface Cartoon {
  src: string;
  poster: string;
  subtitles: string;
  filename: string;
  bytes: number;
  duration: number;
}

const cache = new Map<string, Cartoon | null>();

/**
 * Dove stanno i filmati. Di base accanto all'app; il sito pubblicato può pesare al massimo circa 1 GB, perciò
 * VITE_CARTONI_URL (deploy.yml) li prende da un secondo sito sullo stesso indirizzo. Locandine e sottotitoli restano qui.
 */
const FILMATI: string = import.meta.env.VITE_CARTONI_URL || `${import.meta.env.BASE_URL}cartoni/`;

/** Il cartone animato del video-racconto, se è pubblicato e corrisponde al copione attuale. */
export function cartoonOf(video: { id: string }): Cartoon | null {
  const known = cache.get(video.id);
  if (known !== undefined) return known;
  const e = DATA.episodes[video.id];
  const base = `${import.meta.env.BASE_URL}cartoni/${video.id}`;
  const c =
    e && e.hash === VIDEO_BY_ID.get(video.id)?.hash
      ? { src: `${FILMATI}${video.id}.mp4?v=${e.v}`, poster: `${base}.jpg?v=${e.v}`, subtitles: `${base}.vtt?v=${e.v}`, filename: `la-parola-${video.id}.mp4`, bytes: e.bytes, duration: e.duration }
      : null;
  cache.set(video.id, c);
  return c;
}

/** L'immagine di una storia: un fotogramma suo, quando più storie si guardano nello stesso cartone (studio/serie/locandine.py). */
export function posterOf(video: { id: string }, storyId?: string): string | undefined {
  const own = storyId ? DATA.posters[storyId] : undefined;
  const c = cartoonOf(video);
  return c && own ? `${import.meta.env.BASE_URL}cartoni/storie/${storyId}.jpg?v=${own}` : c?.poster;
}

/** La stessa locandina in due misure (studio/serie/miniature.py): negli elenchi basta quella piccola, che pesa un quarto. */
export const posterSet = (poster: string) => `${poster.replace('/cartoni/', '/cartoni/mini/').replace('.jpg', '.webp')} 640w, ${poster} 1280w`;

/** A che punto è la produzione del cartone. */
export function cartoonStatus(video: { id: string }): CartoonStatus {
  return cartoonOf(video) ? 'pubblicato' : (DATA.status[video.id] ?? 'da-produrre');
}

export const cartoonInfo = (id: string): CartoonInfo | undefined => CARTOON_INFO[id];

export const characterName = (id: string): string => CHARACTER_BY_ID.get(id)?.name ?? CARTOON_ONLY_NAMES[id] ?? id;

/** I video con il cartone pubblicato, in ordine di pubblicazione (l'ultimo è il più recente). */
export const PUBLISHED_CARTOONS: VideoLight[] = Object.keys(DATA.episodes)
  .map((id) => VIDEOS.find((v) => v.id === id))
  .filter((v): v is VideoLight => !!v && !!cartoonOf(v));

export { CARTOON_CATEGORIES };

export function cartoonsIn(category: CartoonCategoryId, list: VideoLight[] = PUBLISHED_CARTOONS): VideoLight[] {
  return list.filter((v) => CARTOON_INFO[v.id]?.categories.includes(category));
}

/** Episodi vicini: stessi personaggi, poi stesse categorie; prima quelli già pubblicati come cartone. */
export function relatedVideos(video: VideoLight, n = 4): VideoLight[] {
  const me = CARTOON_INFO[video.id];
  if (!me) return [];
  const main = me.characters.filter((c) => c !== 'gesu');
  return VIDEOS.filter((v) => v.id !== video.id)
    .map((v, i) => {
      const o = CARTOON_INFO[v.id];
      const shared = o ? o.characters.filter((c) => main.includes(c)).length : 0;
      const cats = o ? o.categories.filter((c) => c !== 'antico-testamento' && me.categories.includes(c)).length : 0;
      return { v, k: (cartoonOf(v) ? 2 : 0) + shared * 3 + cats * 2 + (v.theme === video.theme ? 1 : 0) - i / 1000 };
    })
    .sort((a, b) => b.k - a.k)
    .slice(0, n)
    .map((x) => x.v);
}

/** «2:32» */
export function clock(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
