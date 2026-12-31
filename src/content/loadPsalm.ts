import type { Psalm } from '@/types/content';

/** Le schede complete dei Salmi: si caricano solo quando servono (pagina del salmo, ricerca). */
export const loadPsalms = (): Promise<Psalm[]> => import('./psalms').then((m) => m.PSALMS);
