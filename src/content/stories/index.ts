import type { Story } from '@/types/content';
import { CATALOG_ORDER } from '../catalog';
import { STORY_EXTRAS } from '../storyExtras';
import { STORIES_OT1 } from './ot1';
import { STORIES_OT2 } from './ot2';
import { STORIES_OT3 } from './ot3';
import { STORIES_OT4 } from './ot4';
import { STORIES_NT1 } from './nt1';
import { STORIES_NT2 } from './nt2';
import { STORIES_NT3 } from './nt3';
import { STORIES_NT4 } from './nt4';
import { STORIES_OT5 } from './ot5';
import { STORIES_OT6 } from './ot6';
import { STORIES_OT7 } from './ot7';
import { STORIES_OT8 } from './ot8';
import { STORIES_OT9 } from './ot9';
import { STORIES_OT10 } from './ot10';
import { STORIES_NT5 } from './nt5';
import { STORIES_NT6 } from './nt6';
import { STORIES_NT7 } from './nt7';
import { STORIES_NT8 } from './nt8';
import { STORIES_NT9 } from './nt9';

/** Storie scritte per prime: la scheda completa (spiegazione semplice, domande, emozioni) sta in storyExtras.ts. */
const FIRST: Story[] = [...STORIES_OT1, ...STORIES_OT2, ...STORIES_OT3, ...STORIES_OT4, ...STORIES_NT1, ...STORIES_NT2, ...STORIES_NT3, ...STORIES_NT4].map((s) => ({
  ...s,
  ...STORY_EXTRAS[s.id],
}));

/** Tutte le storie, in ordine cronologico secondo il catalogo (src/content/catalog.ts). */
const ALL: Story[] = [...FIRST, ...STORIES_OT5, ...STORIES_OT6, ...STORIES_OT7, ...STORIES_OT8, ...STORIES_OT9, ...STORIES_OT10, ...STORIES_NT5, ...STORIES_NT6, ...STORIES_NT7, ...STORIES_NT8, ...STORIES_NT9];

const byId = new Map(ALL.map((s) => [s.id, s]));
export const STORIES: Story[] = [...CATALOG_ORDER.flatMap((id) => (byId.has(id) ? [byId.get(id)!] : [])), ...ALL.filter((s) => !CATALOG_ORDER.includes(s.id))];
