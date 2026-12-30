import manifest from '@/content/readAudio.json';
import { readingKey, type ListenSegment } from '@/lib/listen';

/**
 * Letture registrate (storie, preghiere, salmi dell'app, versetti del giorno): la stessa voce neurale
 * italiana dei video-racconti, generata in anticipo (scripts/video-audio/build_readings.py).
 * Ogni file corrisponde a un elenco preciso di testi: se un testo cambia, la chiave non coincide
 * più e si usa la voce del dispositivo.
 */

interface Entry {
  /** durata in secondi */
  d: number;
  /** inizio di ogni paragrafo in secondi */
  s: number[];
  /** presente se il brano è stato registrato di nuovo: entra nell'indirizzo, così i telefoni non tengono la voce di prima */
  v?: number;
}

const ITEMS = (manifest as unknown as { items: Record<string, Entry> }).items;

export interface RecordedReading {
  key: string;
  src: string;
  duration: number;
  starts: number[];
}

export function recordedReading(segments: ListenSegment[]): RecordedReading | null {
  if (!segments.length) return null;
  const key = readingKey(segments);
  const e = ITEMS[key];
  if (!e || e.s.length !== segments.length) return null;
  return { key, src: `${import.meta.env.BASE_URL}read-audio/${key}.mp3${e.v ? `?v=${e.v}` : ''}`, duration: e.d, starts: e.s };
}

export const recordedReadingsCount = () => Object.keys(ITEMS).length;
