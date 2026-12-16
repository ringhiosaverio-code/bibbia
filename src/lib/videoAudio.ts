import manifest from '@/content/videoAudio.json';
import { sceneCues, videoMinutes } from '@/lib/video';
import { textHash } from '@/lib/hash';
import type { VideoStory } from '@/types/content';

/**
 * Audio dei video-racconti: la narrazione è registrata in anticipo con una voce neurale italiana
 * (scripts/video-audio) e servita come normale file MP3, così si sente su qualunque telefono,
 * senza dipendere dalla sintesi vocale del dispositivo.
 */

interface AudioEntry {
  /** impronta del testo letto: se il copione cambia, l'audio va rigenerato */
  hash: string;
  /** durata totale in secondi */
  duration: number;
  /** inizio di ogni scena in secondi */
  starts: number[];
  /** inizio di ogni sottotitolo, scena per scena, in secondi */
  cues: number[][];
  /** voce usata per questo video (se manca, quella generale del manifesto) */
  voice?: string;
}

const VIDEOS_AUDIO = (manifest as unknown as { voice: string; videos: Record<string, AudioEntry> }).videos;
export const AUDIO_VOICE = (manifest as { voice: string }).voice;

/** Testo letto in ogni scena, sottotitolo per sottotitolo. */
export function narrationFor(video: VideoStory): string[][] {
  return video.scenes.map((s, i) => sceneCues(s, video, i).map((c) => c.say));
}

/** Impronta del testo letto: se il copione cambia, l'audio registrato non viene più usato. */
export function narrationHash(video: VideoStory): string {
  return textHash(
    narrationFor(video)
      .map((cues) => cues.join('\u0001'))
      .join('\n'),
  );
}

export interface VideoAudio {
  src: string;
  duration: number;
  starts: number[];
  cues: number[][];
}

/** Audio registrato del video, solo se corrisponde al copione attuale. */
export function videoAudio(video: VideoStory): VideoAudio | null {
  const e = VIDEOS_AUDIO[video.id];
  if (!e || e.hash !== narrationHash(video) || e.starts.length !== video.scenes.length) return null;
  return { src: `${import.meta.env.BASE_URL}video-audio/${video.id}.mp3`, duration: e.duration, starts: e.starts, cues: e.cues };
}

/** Durata in minuti: quella dell'audio registrato se c'è, altrimenti la stima sulla lettura. */
export function videoLength(video: VideoStory): number {
  const a = videoAudio(video);
  return a ? Math.max(1, Math.round(a.duration / 60)) : videoMinutes(video);
}

export function audioEntry(id: string): AudioEntry | undefined {
  return VIDEOS_AUDIO[id];
}

/** Voce con cui è stata registrata la narrazione del video. */
export function audioVoice(id: string): string | undefined {
  const e = VIDEOS_AUDIO[id];
  return e ? (e.voice ?? AUDIO_VOICE) : undefined;
}
