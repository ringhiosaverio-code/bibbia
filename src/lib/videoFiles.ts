import manifest from '@/content/videoFiles.json';
import { cartoonOf } from '@/lib/cartoons';
import { audioEntry, audioVoice, narrationHash } from '@/lib/videoAudio';
import type { VideoStory } from '@/types/content';

/**
 * File MP4 scaricabili dei video-racconti: le stesse immagini dell'app (modalità «Video») con la narrazione
 * registrata, la musica e i suoni d'ambiente,
 * creati da scripts/video-render/render-mp4.mjs e pubblicati in public/video-files.
 * Un file viene offerto solo se è stato creato con il copione e la voce attuali del video:
 * se il testo cambia, «Scarica» e «Condividi il video» spariscono finché il file non viene rifatto.
 */
/**
 * Versione del motore di registrazione (deve coincidere con ENGINE in scripts/video-render/render-mp4.mjs):
 * 2 = regia di camera, profondità di campo, musica e suoni d'ambiente, 24 fotogrammi al secondo.
 * I file registrati con un motore precedente non vengono offerti finché non sono rifatti.
 */
export const VIDEO_ENGINE = 2;

interface FileEntry {
  /** versione del motore con cui è stato registrato il file */
  engine?: number;
  /** impronta del copione letto (la stessa dell'audio registrato) */
  hash: string;
  /** voce della narrazione contenuta nel file */
  voice: string;
  /** impronta dell'MP3 della narrazione usato (controllata dai test) */
  audio: string;
  /** dimensione del file in byte */
  bytes: number;
  /** durata in secondi */
  duration: number;
}

const FILES = (manifest as unknown as { videos: Record<string, FileEntry> }).videos;

export interface VideoFile {
  src: string;
  /** nome con cui il file viene salvato sul telefono */
  filename: string;
  bytes: number;
  duration: number;
}

/** Il file MP4 del video, solo se corrisponde al copione e alla voce attuali: il cartone animato, quando c'è. */
export function videoFile(video: VideoStory): VideoFile | null {
  const c = cartoonOf(video);
  if (c) return { src: c.src, filename: c.filename, bytes: c.bytes, duration: c.duration };
  const f = FILES[video.id];
  const audio = audioEntry(video.id);
  if (!f || !audio) return null;
  const hash = narrationHash(video);
  if (f.engine !== VIDEO_ENGINE || f.hash !== hash || audio.hash !== hash || f.voice !== audioVoice(video.id)) return null;
  return { src: `${import.meta.env.BASE_URL}video-files/${video.id}.mp4`, filename: `la-parola-${video.id}.mp4`, bytes: f.bytes, duration: f.duration };
}

/** «2,4 MB» */
export function formatMB(bytes: number): string {
  return `${(bytes / 1048576).toLocaleString('it-IT', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} MB`;
}
