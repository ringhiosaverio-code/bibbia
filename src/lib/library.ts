/**
 * Le raccolte della pagina «Ascolta»: solo testi con la voce registrata. Si costruiscono una volta,
 * quando si apre la pagina (le storie e i copioni dei video si caricano solo allora).
 */
import { MOMENTS, PRAYER_GROUPS, PRAYERS, PSALMS, STORY_BY_ID, THEMES, VERSES, VIDEO_BY_STORY, VIDEOS } from '@/content';
import { CATALOG } from '@/content/catalog';
import { loadAllStories } from '@/content/loadStory';
import { loadVideos } from '@/content/loadVideos';
import { loadBook } from '@/lib/bible/loader';
import { getQuoted } from '@/lib/bible/quoted';
import { formatRef, parseRef } from '@/lib/bible/reference';
import { chapterSegments, prayerSegments, storySegments, verseSegments, type ListenSegment } from '@/lib/listen';
import { recordedReading } from '@/lib/readAudio';
import { cartoonOf, posterOf } from '@/lib/cartoons';
import { videoAudio } from '@/lib/videoAudio';
import type { Queue, Track } from '@/lib/audiobook';
import type { IconName } from '@/types/content';

export type Section = 'tutto' | 'preghiere' | 'racconti' | 'bibbia';
export interface Collection extends Queue {
  section: Section;
  icon: IconName;
}

function reading(id: string, title: string, kicker: string, href: string, segments: ListenSegment[]): Track[] {
  const r = recordedReading(segments);
  return r ? [{ id, title, kicker, href, src: r.src, duration: r.duration }] : [];
}

const collection = (id: string, section: Section, title: string, icon: IconName, tracks: Track[]): Collection => ({ id, section, title, icon, tracks });
const unique = (tracks: Track[]) => [...new Map(tracks.map((t) => [t.src, t])).values()];

function prayers(): Collection[] {
  const groups = PRAYER_GROUPS.map((g) =>
    collection(
      `preghiere-${g.id}`,
      'preghiere',
      g.title,
      g.icon,
      PRAYERS.filter((p) => p.group === g.id).flatMap((p) => reading(p.id, p.title, g.title, `/preghiere/${p.id}`, prayerSegments(p.text))),
    ),
  );
  const feelings = collection('preghiere-come-ti-senti', 'preghiere', 'Per come ti senti', 'heart', [
    ...MOMENTS.flatMap((m) => reading(`momento-${m.id}`, m.title, 'Preghiera', `/momenti/${m.id}`, prayerSegments(m.prayer))),
    ...THEMES.flatMap((t) => (t.prayer ? reading(`tema-${t.id}`, t.title, 'Preghiera', `/motivazione/${t.id}`, prayerSegments(t.prayer)) : [])),
  ]);
  const all = collection('preghiere', 'preghiere', 'Tutte le preghiere', 'feather', unique([...groups, feelings].flatMap((c) => c.tracks)));
  return [all, feelings, ...groups];
}

async function tales(): Promise<Collection[]> {
  const stories = new Map((await loadAllStories()).map((s) => [s.id, s]));
  const track = (id: string, title?: string): Track[] => {
    const s = stories.get(id);
    if (!s) return [];
    const v = VIDEO_BY_STORY.get(id);
    const cover = v && posterOf(v, id);
    return reading(`storia-${id}`, title ?? s.title, 'Racconto', `/storie/${id}`, storySegments(s)).map((t) => (cover ? { ...t, cover } : t));
  };
  const categories = CATALOG.map((c) =>
    collection(
      `racconti-${c.id}`,
      'racconti',
      c.title,
      'book-open',
      c.items.flatMap((i) => (typeof i === 'string' ? track(i) : track(i.id, i.as.replace(/ · panoramica$/, '')))),
    ),
  );
  const all = collection('racconti', 'racconti', 'Tutte le storie', 'book-open', unique([...categories.flatMap((c) => c.tracks), ...[...STORY_BY_ID.keys()].flatMap((id) => track(id))]));
  const full = await loadVideos();
  const cartoons = collection(
    'racconti-cartoni',
    'racconti',
    'I racconti dei cartoni',
    'sparkles',
    VIDEOS.flatMap((v) => {
      const video = full.get(v.id);
      const a = video && videoAudio(video);
      return a ? [{ id: `video-${v.id}`, title: v.title, kicker: 'Racconto del cartone', href: `/video/${v.id}`, src: a.src, duration: a.duration, cover: cartoonOf(v)?.poster }] : [];
    }),
  );
  return [all, cartoons, ...categories];
}

async function bible(): Promise<Collection[]> {
  // senza rete i Salmi ci sono solo se il libro è già sul telefono
  const book = await loadBook('PSA').catch(() => null);
  const psalms = collection(
    'salmi',
    'bibbia',
    'Salmi',
    'leaf',
    book ? PSALMS.flatMap((p) => reading(`salmo-${p.number}`, `Salmo ${p.number} · ${p.title}`, 'Salmo', `/salmi/${p.number}`, chapterSegments(book.chapters[p.number - 1].v))) : [],
  );
  const verses = collection(
    'versetti',
    'bibbia',
    'Versetti del giorno',
    'sunrise',
    VERSES.flatMap((v) => {
      const lines = getQuoted(v.ref);
      const r = parseRef(v.ref);
      if (!lines || !r) return [];
      const text = lines
        .map((l) => l[1])
        .join(' ')
        .replace(/\s*\n\s*/g, ' ');
      return reading(`versetto-${v.ref}`, formatRef(v.ref), 'Versetto', `/bibbia/${r.book}/${r.chapter}`, verseSegments(v.ref, text));
    }),
  );
  return [psalms, verses];
}

let cache: Promise<Collection[]> | null = null;

export function loadLibrary(): Promise<Collection[]> {
  cache ??= Promise.all([tales().catch(() => [] as Collection[]), bible()]).then(([t, b]) => {
    const p = prayers();
    const main = (list: Collection[], ids: string[]) => list.filter((c) => ids.includes(c.id)).flatMap((c) => c.tracks);
    const everything = collection('tutto', 'tutto', 'Tutto insieme', 'star', unique([...main(p, ['preghiere']), ...main(t, ['racconti', 'racconti-cartoni']), ...main(b, ['salmi', 'versetti'])]));
    return [everything, ...p, ...t, ...b].filter((c) => c.tracks.length);
  });
  return cache;
}
