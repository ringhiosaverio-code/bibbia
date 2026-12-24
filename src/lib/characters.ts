import { CHARACTERS, CHARACTER_BY_ID, characterIdsOf, otherCharactersOf } from '@/content/characters';
import { STORIES } from '@/content';
import type { Character, StoryHead, StoryLight } from '@/types/content';

export { CHARACTER_BY_ID, otherCharactersOf };

/** Per ogni personaggio, le storie in cui compare (nell'ordine del catalogo). */
export const STORIES_OF_CHARACTER: Map<string, StoryLight[]> = (() => {
  const m = new Map<string, StoryLight[]>();
  for (const s of STORIES) {
    for (const id of characterIdsOf(s)) {
      const list = m.get(id);
      if (list) list.push(s);
      else m.set(id, [s]);
    }
  }
  return m;
})();

/** I personaggi del catalogo che compaiono in una storia. */
export function charactersOf(story: StoryHead): Character[] {
  return characterIdsOf(story).flatMap((id) => {
    const c = CHARACTER_BY_ID.get(id);
    return c ? [c] : [];
  });
}

/** Personaggi che compaiono in almeno una storia, nell'ordine in cui si incontrano leggendo la Bibbia. */
export const LISTED_CHARACTERS: Character[] = (() => {
  const first = new Map<string, number>();
  STORIES.forEach((s, i) => characterIdsOf(s).forEach((id) => !first.has(id) && first.set(id, i)));
  return CHARACTERS.filter((c) => first.has(c.id)).sort((a, b) => first.get(a.id)! - first.get(b.id)!);
})();

export const storiesOfCharacter = (id: string): StoryLight[] => STORIES_OF_CHARACTER.get(id) ?? [];

/** I volti da cui si comincia: i personaggi più presenti e più cercati. */
const FIRST = ['gesu', 'maria-madre-di-gesu', 'pietro', 'mose', 'davide', 'abramo', 'maria-maddalena', 'giuseppe', 'ester', 'elia', 'rut', 'daniele', 'giovanni', 'noe', 'paolo', 'giobbe', 'eva', 'samuele', 'giona', 'marta'];
export const FEATURED_CHARACTERS: Character[] = FIRST.flatMap((id) => (STORIES_OF_CHARACTER.has(id) ? [CHARACTER_BY_ID.get(id)!] : []));

/** Chi compare più spesso nelle stesse storie. */
export function companionsOf(id: string, limit = 12): Character[] {
  const n = new Map<string, number>();
  for (const s of storiesOfCharacter(id)) for (const c of characterIdsOf(s)) if (c !== id) n.set(c, (n.get(c) ?? 0) + 1);
  return [...n]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .flatMap(([k]) => {
      const c = CHARACTER_BY_ID.get(k);
      return c ? [c] : [];
    });
}
