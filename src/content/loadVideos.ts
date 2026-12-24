import { addQuotes, type VerseLine } from '@/lib/bible/quoted';
import type { VideoStory } from '@/types/content';

let all: Promise<Map<string, VideoStory>> | undefined;

/** I copioni dei video-racconti, con i versetti che citano già pronti. */
export function loadVideos(): Promise<Map<string, VideoStory>> {
  if (!all) {
    all = Promise.all([import('./videos'), import('@/generated/quotedVideos.json')]).then(([v, q]) => {
      addQuotes(q.default as unknown as Record<string, VerseLine[]>);
      return v.VIDEO_BY_ID;
    });
    all.catch(() => (all = undefined)); // senza rete: si riprova alla prossima apertura
  }
  return all;
}
