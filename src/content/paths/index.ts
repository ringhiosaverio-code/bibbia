import type { SpiritualPath } from '@/types/content';
import { SHORT_PATHS } from './short';
import { LONG_PATHS } from './long';

export const PATHS: SpiritualPath[] = [...SHORT_PATHS, ...LONG_PATHS];
