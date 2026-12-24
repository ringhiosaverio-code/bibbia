import { STORIES, VIDEO_BY_STORY } from '@/content';
import { CATALOG } from '@/content/catalog';
import { EMOTIONS, EMOTION_BY_ID } from '@/content/emotions';
import { cartoonOf } from '@/lib/cartoons';
import { CHARACTER_BY_ID, charactersOf } from '@/lib/characters';
import { BOOKS, getBook } from '@/lib/bible/books';
import { formatPassage, parsePassage } from '@/lib/bible/reference';
import { normalize } from '@/lib/text';
import type { CatalogCategory, Emotion, StoryHead, StoryLight } from '@/types/content';

/** I filtri delle storie vivono nell'indirizzo della pagina: si possono salvare, condividere e ritrovare con «indietro». */
export type FilterKey = 't' | 'formato' | 'stato' | 'epoca' | 'personaggio' | 'emozione' | 'libro' | 'tema';
export const FILTER_KEYS: FilterKey[] = ['t', 'formato', 'stato', 'epoca', 'personaggio', 'emozione', 'libro', 'tema'];
export type StoryFilter = Partial<Record<FilterKey, string>> & { q: string };

export function readFilter(params: URLSearchParams): StoryFilter {
  const f: StoryFilter = { q: params.get('q') ?? '' };
  for (const k of FILTER_KEYS) {
    const v = params.get(k);
    if (v) f[k] = v;
  }
  return f;
}

export const hasCartoon = (s: StoryHead): boolean => {
  const v = VIDEO_BY_STORY.get(s.id);
  return !!v && !!cartoonOf(v);
};

const itemId = (i: CatalogCategory['items'][number]) => (typeof i === 'string' ? i : i.id);
const CATEGORY_OF = new Map(CATALOG.flatMap((c) => c.items.map((i) => [itemId(i), c] as const)));
export const categoryOf = (storyId: string) => CATEGORY_OF.get(storyId);

const bookOf = (s: StoryHead) => parsePassage(s.passage)?.book;

/** I libri da cui vengono le storie, nell'ordine della Bibbia. */
export const STORY_BOOKS = BOOKS.filter((b) => STORIES.some((s) => bookOf(s) === b.id));

/** Gli insegnamenti che tornano in più storie: gli altri si trovano scrivendoli nella ricerca. */
export const STORY_THEMES: string[] = (() => {
  const n = new Map<string, number>();
  for (const s of STORIES) for (const t of s.teachings) n.set(t, (n.get(t) ?? 0) + 1);
  return [...n].filter(([, v]) => v >= 3).map(([t]) => t).sort((a, b) => a.localeCompare(b, 'it'));
})();

const HAY = new Map(
  STORIES.map((s) => [
    s.id,
    normalize(
      [s.title, formatPassage(s.passage), s.summary, s.period, CATEGORY_OF.get(s.id)?.title ?? '', ...s.characters, ...charactersOf(s).map((c) => c.name), ...s.teachings, ...(s.emotions ?? []).map((e) => EMOTION_BY_ID.get(e)?.label ?? e)].join(' '),
    ),
  ]),
);

export function filterStories(f: StoryFilter, seen: Record<string, number>): StoryLight[] {
  const words = normalize(f.q).split(' ').filter(Boolean);
  const category = f.epoca ? CATALOG.find((c) => c.id === f.epoca) : undefined;
  const list = STORIES.filter((s) => {
    if (f.t && s.testament !== f.t) return false;
    if (f.formato === 'cartone' && !hasCartoon(s)) return false;
    if (f.stato === 'lette' && !seen[`story:${s.id}`]) return false;
    if (f.stato === 'nuove' && seen[`story:${s.id}`]) return false;
    if (category && CATEGORY_OF.get(s.id) !== category) return false;
    if (f.personaggio && !charactersOf(s).some((c) => c.id === f.personaggio)) return false;
    if (f.emozione && !s.emotions?.includes(f.emozione as Emotion)) return false;
    if (f.libro && bookOf(s) !== f.libro) return false;
    if (f.tema && !s.teachings.includes(f.tema)) return false;
    return words.every((w) => HAY.get(s.id)!.includes(w));
  });
  // nel gruppo valgono l'ordine del catalogo; altrove quello della Bibbia
  if (!category) return list;
  const order = category.items.map(itemId);
  return list.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
}

/** Come si legge un filtro attivo («Paura», «Con il cartone»…); undefined se il valore non esiste. */
export function filterLabel(k: FilterKey, v: string): string | undefined {
  if (k === 't') return { AT: 'Antico Testamento', NT: 'Nuovo Testamento' }[v];
  if (k === 'formato') return { cartone: 'Con il cartone' }[v];
  if (k === 'stato') return { nuove: 'Ancora da leggere', lette: 'Già lette' }[v];
  if (k === 'epoca') return CATALOG.find((c) => c.id === v)?.title;
  if (k === 'personaggio') return CHARACTER_BY_ID.get(v)?.name;
  if (k === 'emozione') return EMOTIONS.find((e) => e.id === v)?.label;
  if (k === 'libro') return getBook(v)?.name;
  return STORY_THEMES.includes(v) || STORIES.some((s) => s.teachings.includes(v)) ? v : undefined;
}
