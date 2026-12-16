import { sceneCues } from '@/lib/video';
import type { VideoStory } from '@/types/content';

/** Tempi di un video-racconto: dall'audio registrato o stimati sui sottotitoli. */
export interface Timeline {
  duration: number;
  /** inizio di ogni scena (secondi) */
  starts: number[];
  /** inizio di ogni sottotitolo, scena per scena */
  cues: number[][];
  src: string | null;
}

const countWords = (t: string) => (t.trim() ? t.trim().split(/\s+/).length : 0);

/** Senza audio registrato: tempi stimati sulla lettura dei sottotitoli. */
export function estimatedTimeline(video: VideoStory): Timeline {
  let t = 0.6;
  const starts: number[] = [];
  const cues: number[][] = [];
  video.scenes.forEach((s, i) => {
    starts.push(i ? t - 0.45 : 0);
    cues.push(
      sceneCues(s, video, i).map((c, j) => {
        const at = i || j ? t - 0.1 : 0;
        t += Math.max(2.4, countWords(c.show) * 0.42 + 0.8) + 0.3;
        return at;
      }),
    );
    t += 0.9;
  });
  return { duration: t + 1, starts, cues, src: null };
}

export const lastAtOrBefore = (arr: number[], t: number) => {
  let k = 0;
  for (let i = 0; i < arr.length; i++) if (arr[i] <= t + 0.001) k = i;
  return k;
};

/** una scena sullo schermo: `off` = secondi già trascorsi della scena quando compare */
export interface Layer {
  i: number;
  key: number;
  off: number;
}
