import type { MassProper } from '@/types/liturgy';
import { PROPER_NATALE } from './natale';
import { PROPER_B1 } from './annoB';
import { PROPER_B2 } from './annoB2';
import { PROPER_B_AVVENTO } from './annoBavvento';

/** Testi originali scritti apposta per una celebrazione: chiave "id-ANNO" oppure "id" se valgono sempre. */
export const PROPERS: Record<string, MassProper> = { ...PROPER_NATALE, ...PROPER_B1, ...PROPER_B2, ...PROPER_B_AVVENTO };
