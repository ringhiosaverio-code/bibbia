import { addQuotes, type VerseLine } from '@/lib/bible/quoted';
import type { Story } from '@/types/content';
import { STORY_BY_ID } from './index';

interface StoryFile {
  stories: Story[];
  quotes: Record<string, VerseLine[]>;
}

const FILES = import.meta.glob<{ default: StoryFile }>('../generated/storie/*.json');
const loaded = new Map<string, Promise<Map<string, Story>>>();

function loadFile(file: string): Promise<Map<string, Story>> {
  let p = loaded.get(file);
  if (!p) {
    p = FILES[`../generated/storie/${file}.json`]().then(({ default: d }) => {
      addQuotes(d.quotes);
      return new Map(d.stories.map((s) => [s.id, s]));
    });
    p.catch(() => loaded.delete(file)); // senza rete: si riprova alla prossima apertura
    loaded.set(file, p);
  }
  return p;
}

const stories = new Map<string, Promise<Story>>();

/** La storia completa, con i versetti che cita già pronti. La stessa promessa a ogni chiamata: si può passare a use(). */
export function loadStory(id: string): Promise<Story> {
  let p = stories.get(id);
  if (!p) {
    p = loadFile(STORY_BY_ID.get(id)!.file).then((m) => m.get(id)!);
    p.catch(() => stories.delete(id));
    stories.set(id, p);
  }
  return p;
}

/** Tutte le storie complete (ricerca, registrazione delle letture, controlli). */
export async function loadAllStories(): Promise<Story[]> {
  return Promise.all([...STORY_BY_ID.keys()].map(loadStory));
}
