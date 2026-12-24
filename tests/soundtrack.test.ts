import { describe, expect, it } from 'vitest';
import { VIDEOS } from '@/content/videos';
import { loadVideos } from '@/content/loadVideos';
import { VIDEO_MUSIC } from '@/content/videoCamera';
import { AMBS, composeScore, sceneMood, type Mood } from '@/lib/soundtrack';
import { estimatedTimeline } from '@/lib/videoTimeline';
import { videoAudio } from '@/lib/videoAudio';

await loadVideos(); // con i versetti citati nei copioni

const MOODS: Mood[] = ['peace', 'hope', 'tension', 'sorrow', 'triumph', 'sacred', 'prayer', 'night', 'wonder'];
const timeline = (v: (typeof VIDEOS)[number]) => videoAudio(v) ?? estimatedTimeline(v);

describe('colonna sonora dei video-racconti', () => {
  it('ogni video ha musica valida su tutta la durata, scena per scena', () => {
    for (const v of VIDEOS) {
      const tl = timeline(v);
      const score = composeScore(v, tl.starts, tl.duration);
      expect(score.sections, v.id).toHaveLength(v.scenes.length);
      score.sections.forEach((sec, i) => {
        // le parti si toccano senza buchi e coprono tutto il video
        expect(sec.start).toBe(i === 0 ? 0 : score.sections[i - 1].end);
        expect(sec.end).toBeGreaterThan(sec.start);
        expect(MOODS, `${v.id} scena ${i}`).toContain(sec.mood);
        for (const [amb, level] of Object.entries(sec.amb)) {
          expect(AMBS).toContain(amb);
          expect(level).toBeGreaterThan(0);
          expect(level).toBeLessThanOrEqual(1);
        }
        // in ogni scena suona almeno un accordo
        expect(score.notes.some((n) => n.kind === 'pad' && n.t >= sec.start - 0.5 && n.t < sec.end), `${v.id} scena ${i}`).toBe(true);
      });
      expect(score.sections.at(-1)!.end).toBe(tl.duration);
      for (const n of score.notes) {
        for (const x of [n.t, n.d, n.f, n.v]) expect(Number.isFinite(x), `${v.id} ${n.kind}`).toBe(true);
        expect(n.t).toBeGreaterThan(-1);
        expect(n.t).toBeLessThan(tl.duration + 3);
        expect(n.d).toBeGreaterThan(0);
        expect(n.v).toBeGreaterThan(0);
        expect(n.v).toBeLessThanOrEqual(1.2);
        if (n.kind !== 'thunder') expect(n.f).toBeGreaterThan(20);
      }
      expect(score.notes.map((n) => n.t)).toEqual([...score.notes.map((n) => n.t)].sort((a, b) => a - b));
      // abbastanza leggera da essere programmata nel telefono senza scatti
      expect(score.notes.length, v.id).toBeLessThan(5000);
      expect(score.swells).toEqual(tl.starts.slice(1));
    }
  });

  it('la musica è sempre la stessa per lo stesso video (lettore e MP4 coincidono)', () => {
    for (const v of VIDEOS.slice(0, 8)) {
      const tl = timeline(v);
      expect(composeScore(v, tl.starts, tl.duration)).toEqual(composeScore(v, tl.starts, tl.duration));
    }
  });

  it('le atmosfere seguono il tipo di scena', () => {
    let word = 0;
    let prayer = 0;
    for (const v of VIDEOS) {
      v.scenes.forEach((sc, i) => {
        if (VIDEO_MUSIC[v.id]?.[i]) return;
        if (sc.kind === 'word') {
          expect(sceneMood(v, i)).toBe('sacred');
          word++;
        }
        if (sc.kind === 'prayer') {
          expect(sceneMood(v, i)).toBe('prayer');
          prayer++;
        }
      });
    }
    expect(word).toBeGreaterThan(20);
    expect(prayer).toBeGreaterThan(5);
    // non tutto uguale: nei video si sentono atmosfere diverse
    const used = new Set(VIDEOS.flatMap((v) => v.scenes.map((_, i) => sceneMood(v, i))));
    expect(used.size).toBeGreaterThanOrEqual(8);
  });

  it('le atmosfere scritte a mano riguardano scene e video esistenti', () => {
    for (const [id, scenes] of Object.entries(VIDEO_MUSIC)) {
      const v = VIDEOS.find((x) => x.id === id);
      expect(v, id).toBeDefined();
      for (const [i, mood] of Object.entries(scenes)) {
        expect(Number(i)).toBeLessThan(v!.scenes.length);
        expect(MOODS).toContain(mood);
      }
    }
  });
});
