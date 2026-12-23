import { CHARACTERS, CHARACTER_BY_ID, characterIdsOf, otherCharactersOf } from '@/content/characters';
import { STORIES } from '@/content';
import type { Character, Story } from '@/types/content';

export { CHARACTER_BY_ID, otherCharactersOf };

/** Per ogni personaggio, le storie in cui compare (nell'ordine del catalogo). */
export const STORIES_OF_CHARACTER: Map<string, Story[]> = (() => {
  const m = new Map<string, Story[]>();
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
export function charactersOf(story: Story): Character[] {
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

export const storiesOfCharacter = (id: string): Story[] => STORIES_OF_CHARACTER.get(id) ?? [];
