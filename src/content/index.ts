import { VERSES } from './verses';
import { MOMENTS } from './moments';
import type { PsalmLight, StoryLight } from '@/types/content';
import stories from '@/generated/stories.json';
import salmi from '@/generated/salmi.json';
import { PSALM_TOPICS } from './psalmTopics';
import { PRAYERS, PRAYER_GROUPS } from './prayers';
import { THEMES } from './themes';
import { PATHS } from './paths';
import { THOUGHTS } from './thoughts';
import { VIDEOS, VIDEO_BY_ID, VIDEO_ALSO, VIDEO_BY_STORY, VIDEO_THEMES } from './videoIndex';

/** Le storie per elenchi e filtri; il testo completo si carica con loadStory (./loadStory.ts). */
export const STORIES = stories as unknown as StoryLight[];

/** I 150 Salmi per elenchi e collegamenti; la scheda completa si carica con loadPsalms (./loadPsalm.ts). */
export const PSALMS = salmi as unknown as PsalmLight[];

export { VERSES, MOMENTS, PSALM_TOPICS, PRAYERS, PRAYER_GROUPS, THEMES, PATHS, THOUGHTS, VIDEOS, VIDEO_BY_ID, VIDEO_ALSO, VIDEO_BY_STORY, VIDEO_THEMES };

export const VERSE_BY_REF = new Map(VERSES.map((v) => [v.ref, v]));
export const MOMENT_BY_ID = new Map(MOMENTS.map((m) => [m.id, m]));
export const STORY_BY_ID = new Map(STORIES.map((s) => [s.id, s]));
export const PSALM_BY_NUMBER = new Map(PSALMS.map((p) => [p.number, p]));
export const PRAYER_BY_ID = new Map(PRAYERS.map((p) => [p.id, p]));
export const THEME_BY_ID = new Map(THEMES.map((t) => [t.id, t]));
export const PATH_BY_ID = new Map(PATHS.map((p) => [p.id, p]));
