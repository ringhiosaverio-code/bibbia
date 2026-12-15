import type { Story } from '@/types/content';
import { STORIES_OT1 } from './ot1';
import { STORIES_OT2 } from './ot2';
import { STORIES_OT3 } from './ot3';
import { STORIES_OT4 } from './ot4';
import { STORIES_NT1 } from './nt1';
import { STORIES_NT2 } from './nt2';
import { STORIES_NT3 } from './nt3';
import { STORIES_NT4 } from './nt4';

/** Biblioteca delle storie bibliche, in ordine canonico approssimativo. */
export const STORIES: Story[] = [
  ...STORIES_OT1,
  ...STORIES_OT2,
  ...STORIES_OT3,
  ...STORIES_OT4,
  ...STORIES_NT1,
  ...STORIES_NT2,
  ...STORIES_NT3,
  ...STORIES_NT4,
];
