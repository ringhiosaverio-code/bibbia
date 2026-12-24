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

/** I racconti scritti qui, per file: dall'elenco nasce anche la versione leggera dell'app (scripts/build-light.mjs). */
const FILES: Record<string, Story[]> = {
  ot1: STORIES_OT1,
  ot2: STORIES_OT2,
  ot3: STORIES_OT3,
  ot4: STORIES_OT4,
  nt1: STORIES_NT1,
  nt2: STORIES_NT2,
  nt3: STORIES_NT3,
  nt4: STORIES_NT4,
  ot5: STORIES_OT5,
  ot6: STORIES_OT6,
  ot7: STORIES_OT7,
  ot8: STORIES_OT8,
  ot9: STORIES_OT9,
  ot10: STORIES_OT10,
  nt5: STORIES_NT5,
  nt6: STORIES_NT6,
  nt7: STORIES_NT7,
  nt8: STORIES_NT8,
  nt9: STORIES_NT9,
};

export const STORY_FILES: Record<string, string> = Object.fromEntries(Object.entries(FILES).flatMap(([file, list]) => list.map((s) => [s.id, file])));

/** Alle storie scritte per prime si aggiunge la scheda completa (spiegazione semplice, domande, emozioni) di storyExtras.ts. */
const ALL: Story[] = Object.values(FILES).flatMap((list) => list.map((s) => ({ ...s, ...STORY_EXTRAS[s.id] })));

const byId = new Map(ALL.map((s) => [s.id, s]));
/** Tutte le storie, in ordine cronologico secondo il catalogo (src/content/catalog.ts). */
export const STORIES: Story[] = [...CATALOG_ORDER.flatMap((id) => (byId.has(id) ? [byId.get(id)!] : [])), ...ALL.filter((s) => !CATALOG_ORDER.includes(s.id))];
