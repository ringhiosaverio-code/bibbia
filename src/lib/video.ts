import type { VideoMotion, VideoScene, VideoSceneKind, VideoStory } from '@/types/content';
import { quotedText } from '@/lib/bible/quoted';
import { formatRef } from '@/lib/bible/reference';

/** Etichetta mostrata sullo schermo per ogni tipo di scena (distingue Bibbia, racconto e riflessione). */
export const KIND_LABEL: Record<VideoSceneKind, string> = {
  intro: 'Per te',
  story: 'La storia · racconto semplice',
  word: 'Testo biblico · Riveduta',
  message: 'Il messaggio per oggi',
  prayer: 'Preghiera',
};

const OPEN_QUOTE = /(^|[\s:(])'(?=[A-ZÀ-Ý])/g;
// chiusura: dopo . ! ? oppure prima di . ! ? ; : (non le elisioni come «de' baccelli» o «Va',»)
const CLOSE_QUOTE = /(?<=[.!?])'|'(?=[.!?;:](?:\s|$))|'$/g;
const opens = (t: string) => [...t.matchAll(OPEN_QUOTE)].map((m) => m.index + m[1].length);
const closes = (t: string) => [...t.matchAll(CLOSE_QUOTE)].map((m) => m.index);

/**
 * Ritocchi SOLO tipografici per mostrare un versetto isolato: le parole restano quelle della Riveduta.
 * - versetto che inizia a metà frase → "…" davanti
 * - frase che continua nel versetto successivo (; , :) → "…"
 * - virgolette aperte in un versetto precedente o chiuse in uno successivo → bilanciate
 */
export function tidyQuote(raw: string): string {
  let t = raw.replace(/\s*\n\s*/g, ' ').trim();
  // chiusa senza essere aperta (la citazione comincia in un versetto precedente): si toglie
  const firstOpen = opens(t)[0] ?? Infinity;
  const orphan = closes(t).find((c) => c < firstOpen);
  if (orphan !== undefined) t = (t.slice(0, orphan) + t.slice(orphan + 1)).replace(/\s+-$/, '');
  // aperta e non chiusa (la citazione continua nel versetto successivo): si chiude
  const lastOpen = opens(t).at(-1);
  const unclosed = lastOpen !== undefined && !closes(t).some((c) => c > lastOpen);
  if (unclosed) t = /[;,:]$/.test(t) ? t.replace(/[;,:]$/, "…'") : `${t}'`;
  else if (/[;,:]$/.test(t)) t = t.replace(/[;,:]$/, '…');
  if (/^[a-zà-ù]/.test(t)) t = `…${t}`;
  return t;
}

/** Testo da mostrare come sottotitolo. */
export function sceneText(s: VideoScene): string {
  if (s.kind === 'word') return s.ref ? tidyQuote(quotedText(s.ref) ?? '') : '';
  return s.text ?? '';
}

/** Testo da leggere con la voce del dispositivo (le virgolette non si pronunciano). */
export function sceneNarration(s: VideoScene, video: VideoStory, index: number): string {
  const text = sceneText(s)
    .replace(/[«»…]/g, ' ')
    .replace(/(^|[\s:])'|'(?=[\s.,;:!?]|$)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  return index === 0 && s.kind === 'intro' ? `${video.title}. ${text}` : text;
}

export function sceneRefLabel(s: VideoScene): string | null {
  return s.kind === 'word' && s.ref ? formatRef(s.ref) : null;
}

const MOTIONS: VideoMotion[] = ['in', 'left', 'out', 'right'];
export function sceneMotion(s: VideoScene, index: number): VideoMotion {
  return s.motion ?? MOTIONS[index % MOTIONS.length];
}

const words = (t: string) => (t.trim() ? t.trim().split(/\s+/).length : 0);

/**
 * Durata di una scena in millisecondi: tempo di lettura dei sottotitoli in modalità muta,
 * stima del parlato con la voce (la velocità della voce la accorcia o allunga).
 */
export function sceneDuration(s: VideoScene, rate = 1): number {
  const ms = words(sceneText(s)) * 400 + 1800;
  return Math.round(Math.min(32000, Math.max(4500, ms)) / Math.max(0.5, rate));
}

export function videoDuration(video: VideoStory, rate = 1): number {
  return video.scenes.reduce((sum, s) => sum + sceneDuration(s, rate), 0);
}

export function videoMinutes(video: VideoStory): number {
  return Math.max(1, Math.round(videoDuration(video) / 60000));
}
