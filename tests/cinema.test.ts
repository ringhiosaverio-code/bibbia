import { describe, expect, it } from 'vitest';
import { SELF_TIMED, THINGS } from '@/components/Figures';
import { VIDEOS } from '@/content/videos';
import { loadVideos } from '@/content/loadVideos';
import { VIDEO_CAMERA } from '@/content/videoCamera';
import { VIDEO_CAST } from '@/content/videoCast';
import { castAnchorProblems, castOf } from '@/lib/sceneCast';
import { buildPlan, frameAt, sceneEvents, trackedX, videoPlans, SCENE_H, SCENE_W, VIEW_W, Z_MAX } from '@/lib/camera';
import { estimatedTimeline } from '@/lib/videoTimeline';
import { videoAudio } from '@/lib/videoAudio';

await loadVideos(); // con i versetti citati nei copioni

const durations = (v: (typeof VIDEOS)[number]) => {
  const tl = videoAudio(v) ?? estimatedTimeline(v);
  return v.scenes.map((_, i) => (i < v.scenes.length - 1 ? tl.starts[i + 1] : tl.duration) - tl.starts[i]);
};

describe('regia dei video-racconti', () => {
  it('ogni scena di ogni video ha una regia valida e le inquadrature restano dentro il disegno', () => {
    for (const v of VIDEOS) {
      const durs = durations(v);
      const plans = videoPlans(v, durs);
      expect(plans).toHaveLength(v.scenes.length);
      plans.forEach((plan, i) => {
        for (let k = 0; k <= 40; k++) {
          const sec = (durs[i] * k) / 40;
          for (const style of ['cine', 'soft', 'still'] as const) {
            const f = frameAt(plan, sec, durs[i], style);
            const w = VIEW_W / f.z;
            const h = SCENE_H / f.z;
            expect(f.z, `${v.id} scena ${i}`).toBeGreaterThanOrEqual(1);
            expect(f.z).toBeLessThanOrEqual(Z_MAX);
            expect(f.x - w / 2).toBeGreaterThanOrEqual(-0.01);
            expect(f.x + w / 2).toBeLessThanOrEqual(SCENE_W + 0.01);
            expect(f.y - h / 2).toBeGreaterThanOrEqual(-0.01);
            expect(f.y + h / 2).toBeLessThanOrEqual(SCENE_H + 0.01);
          }
        }
      });
    }
  });

  it('la regia scritta a mano nomina solo personaggi presenti nella scena', () => {
    for (const [id, scenes] of Object.entries(VIDEO_CAMERA)) {
      const v = VIDEOS.find((x) => x.id === id);
      expect(v, id).toBeTruthy();
      for (const [i, spec] of Object.entries(scenes)) expect(() => buildPlan(spec, v!, Number(i), 10)).not.toThrow();
    }
  });

  it('nelle carrellate chi cammina resta sempre nell’inquadratura', () => {
    let tracks = 0;
    for (const v of VIDEOS) {
      const durs = durations(v);
      videoPlans(v, durs).forEach((plan, i) => {
        let from = 0;
        for (const seg of plan.segs) {
          if (seg.track) {
            tracks++;
            // dopo il breve aggancio iniziale (18% della carrellata)
            for (let k = 0; k <= 20; k++) {
              const u = from + (seg.end - from) * (0.2 + 0.8 * (k / 20));
              const f = frameAt(plan, u * durs[i], durs[i]);
              const w = VIEW_W / f.z;
              const x = trackedX(seg, u)!;
              // chi è già uscito di scena (opzione h) non va più seguito
              if (u > seg.track!.s.v1) continue;
              // chi esce dal disegno (entra o esce di scena) non si può seguire oltre il bordo
              if (x < 12 || x > SCENE_W - 12) continue;
              expect(x, `${v.id} scena ${i}`).toBeGreaterThan(f.x - w / 2);
              expect(x).toBeLessThan(f.x + w / 2);
            }
          }
          from = seg.end;
        }
      });
    }
    expect(tracks).toBeGreaterThan(20);
  });

  it('i gesti agganciati alla voce trovano la loro parola nel racconto della scena', () => {
    const problems = VIDEOS.flatMap((v) => castAnchorProblems(v));
    expect(problems).toEqual([]);
    // gli agganci diventano frazioni valide della scena
    let anchored = 0;
    for (const v of VIDEOS)
      v.scenes.forEach((_, i) => {
        const spec = castOf(v, i);
        if (!spec) return;
        expect(spec, `${v.id} scena ${i}`).not.toContain('@');
        if (VIDEO_CAST[v.id]?.[i]?.includes('@')) anchored++;
      });
    expect(anchored).toBeGreaterThan(100);
  });

  it('la camera inquadra i gesti e le entrate agganciati alla voce', () => {
    const missed: string[] = [];
    let events = 0;
    for (const v of VIDEOS) {
      const durs = durations(v);
      const plans = videoPlans(v, durs);
      v.scenes.forEach((_, i) => {
        for (const e of sceneEvents(v, i)) {
          // chi entra da fuori del disegno compare nel quadro camminando
          if (e.x < 0 || e.x > SCENE_W) continue;
          events++;
          const f = frameAt(plans[i], e.u * durs[i], durs[i]);
          const w = VIEW_W / f.z;
          const h = SCENE_H / f.z;
          const inX = Math.abs(e.x - f.x) < w / 2 - 4;
          const inY = Math.min(e.bottom, f.y + h / 2) - Math.max(e.top, f.y - h / 2) > 0.45 * (e.bottom - e.top);
          if (!inX || !inY) missed.push(`${v.id} scena ${i}: ${e.who} ${e.what}`);
        }
      });
    }
    expect(events).toBeGreaterThan(150);
    // pochissime eccezioni (camera ancora in movimento verso chi entra)
    expect(missed.length / events, missed.join('; ')).toBeLessThan(0.03);
  });

  it('le inquadrature sono varie: primi piani, campi lunghi, carrellate', () => {
    const kinds = new Map<string, number>();
    for (const v of VIDEOS) for (const p of videoPlans(v, durations(v))) for (const part of p.spec.split(',')) kinds.set(part.trim().split(' ')[0], (kinds.get(part.trim().split(' ')[0]) ?? 0) + 1);
    for (const k of ['crane', 'push', 'track', 'two', 'group', 'light', 'pan']) expect(kinds.get(k) ?? 0, k).toBeGreaterThan(5);
  });

  it('stesso tempo, stessa inquadratura (il file MP4 è identico al video nell’app)', () => {
    const v = VIDEOS[0];
    const durs = durations(v);
    const a = videoPlans(v, durs);
    const b = videoPlans(v, durs);
    expect(frameAt(a[3], 4.2, durs[3])).toEqual(frameAt(b[3], 4.2, durs[3]));
  });

  it('gli oggetti con un evento al tempo t (mura, catene, porta…) sono in scena prima dell’evento', () => {
    // un oggetto che usa t per un suo evento deve stare in SELF_TIMED, altrimenti comparirebbe solo in quel momento
    // (le mura spunterebbero dal nulla mentre crollano); questi due invece compaiono davvero al tempo t
    const appearAtT = new Set(['gloria', 'calato']);
    const timed = Object.entries(THINGS)
      .filter(([, draw]) => /\bit\.t\b/.test(draw.toString()))
      .map(([k]) => k);
    expect(timed).toEqual(expect.arrayContaining(['mura', 'catene', 'porta', 'acque', 'pietratomba', 'altare']));
    for (const k of timed) if (!appearAtT.has(k)) expect(SELF_TIMED.test(k), k).toBe(true);
  });
});
