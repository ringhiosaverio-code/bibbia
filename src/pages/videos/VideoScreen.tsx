import { useCallback, useEffect, useMemo, useRef, type CSSProperties, type MutableRefObject } from 'react';
import { ScreenFX } from '@/components/CineFX';
import { SceneStage, type CamStyle } from '@/components/SceneStage';
import { castOf } from '@/lib/sceneCast';
import { videoPlans } from '@/lib/camera';
import { KIND_LABEL, sceneRefLabel, type Cue } from '@/lib/video';
import type { Layer } from '@/lib/videoTimeline';
import type { VideoStory } from '@/types/content';

/** funzione che porta la regia (inquadrature di tutte le scene visibili) al tempo t del video */
export type CameraDriver = MutableRefObject<((t: number) => void) | null>;

/**
 * Lo schermo del video (scene animate con la regia di camera, luce, titolo, etichetta e sottotitoli),
 * senza comandi: lo usano il lettore e la registrazione dei video scaricabili (VideoRender).
 */
export function VideoScreen({
  video,
  layers,
  sceneDur,
  starts,
  full = false,
  sceneIdx,
  cueIdx,
  cueLists,
  badge,
  title,
  captions,
  grain = true,
  camStyle = 'cine',
  depth = true,
  camRef,
}: {
  video: VideoStory;
  layers: Layer[];
  sceneDur: (i: number) => number;
  starts: number[];
  full?: boolean;
  sceneIdx: number;
  cueIdx: number;
  cueLists: Cue[][];
  badge: boolean;
  title: boolean;
  captions: boolean;
  grain?: boolean;
  /** cine = regia completa; soft = movimenti ridotti (racconto illustrato); still = inquadrature ferme */
  camStyle?: CamStyle;
  /** profondità di campo e primo piano fuori fuoco */
  depth?: boolean;
  camRef?: CameraDriver;
}) {
  const scenes = video.scenes;
  const scene = scenes[sceneIdx];
  const cues = cueLists[sceneIdx];
  const cue = cues[Math.min(cueIdx, cues.length - 1)];
  const refLabel = sceneRefLabel(scene);
  const durKey = scenes.map((_, i) => sceneDur(i).toFixed(2)).join(',');
  const durs = useMemo(() => durKey.split(',').map(Number), [durKey]);
  const plans = useMemo(() => videoPlans(video, durs), [video, durs]);

  // ogni scena visibile registra la funzione che ne aggiorna l'inquadratura
  const regs = useRef(new Map<number, { i: number; apply: (sec: number) => void }>());
  const seq = useRef(0);
  const register = useCallback((i: number, apply: (sec: number) => void) => {
    const tok = ++seq.current;
    regs.current.set(tok, { i, apply });
    return () => {
      regs.current.delete(tok);
    };
  }, []);
  useEffect(() => {
    if (!camRef) return;
    camRef.current = (t: number) => {
      for (const r of regs.current.values()) r.apply(t - (starts[r.i] ?? 0));
    };
    return () => {
      camRef.current = null;
    };
  }, [camRef, starts]);

  return (
    <>
      <div className={full ? 'absolute inset-0 grid place-items-center' : 'absolute inset-0'}>
        <div className={full ? 'relative aspect-video max-h-full w-full max-w-[calc(100dvh*16/9)] overflow-hidden' : 'absolute inset-0 overflow-hidden'}>
          {layers.map((l, j) => (
            <div
              key={l.key}
              className={`absolute inset-0 ${j > 0 ? 'scene-in' : ''}`}
              style={{ '--dur': `${Math.max(4, sceneDur(l.i))}s`, '--off': `${l.off}s` } as CSSProperties}
            >
              <SceneStage
                scene={scenes[l.i].scene}
                cast={castOf(video, l.i)}
                kind={scenes[l.i].kind}
                plan={plans[l.i]}
                dur={sceneDur(l.i)}
                off={l.off}
                camStyle={camStyle}
                depth={depth && camStyle === 'cine'}
                index={l.i}
                register={register}
              />
              {j > 0 && l.off < 0.5 && (scenes[l.i].kind === 'word' || scenes[l.i].kind === 'prayer') && scenes[l.i - 1]?.kind !== scenes[l.i].kind && (
                <div className={`cine-dissolve cine-dissolve-${scenes[l.i].kind}`} />
              )}
            </div>
          ))}
          <ScreenFX grain={grain} />
        </div>
      </div>

      {badge && (
        <div className="pointer-events-none absolute top-0 left-0 p-2.5">
          <span className="inline-block rounded-full bg-black/55 px-2.5 py-1 text-[0.66rem] font-semibold tracking-wide text-white uppercase backdrop-blur-sm">
            {scene.kind === 'word' && refLabel ? `Bibbia · ${refLabel}` : KIND_LABEL[scene.kind]}
          </span>
        </div>
      )}

      {/* Titolo all'inizio */}
      {title && (
        <div key="title" data-title className="caption-in pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-[6%] pt-14 pb-[6%]">
          <p className="cine-sub font-semibold tracking-[0.28em] text-gold-soft uppercase" style={{ fontSize: 'clamp(0.6rem, 1.9cqw, 0.95rem)' }}>
            La Parola · Video-racconto
          </p>
          <p className="cine-title font-display leading-tight font-semibold text-white [text-shadow:0_2px_12px_rgb(0_0_0/0.6)]" style={{ fontSize: 'clamp(1.6rem, 7.4cqw, 3.6rem)' }}>
            {video.title}
          </p>
          <span className="cine-rule my-[1.2cqw] block h-px w-[22%] bg-gradient-to-r from-gold-soft to-transparent" />
          <p className="cine-sub text-white/85 italic" style={{ fontSize: 'clamp(0.85rem, 3cqw, 1.4rem)' }}>
            {video.tagline}
          </p>
        </div>
      )}

      {/* Sottotitoli in basso, come al cinema (la regia porta i volti nella parte alta del quadro) */}
      {captions && cue && !cue.title && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center px-[3%] pb-[3.6%]">
          <div key={`${sceneIdx}-${cueIdx}`} data-testid="video-caption" className="caption-in max-w-[94%] rounded-lg bg-black/58 px-2.5 py-1 text-center [text-shadow:0_1px_3px_rgb(0_0_0/0.8)]">
            <p
              className={
                scene.kind === 'word' ? 'font-display leading-snug text-[#fbf3e2] italic' : scene.kind === 'prayer' ? 'font-display leading-snug text-white italic' : 'leading-snug text-white'
              }
              style={{ fontSize: scene.kind === 'word' || scene.kind === 'prayer' ? 'clamp(0.84rem, 3.6cqw, 1.9rem)' : 'clamp(0.78rem, 3.3cqw, 1.75rem)' }}
            >
              {cue.show}
            </p>
            {scene.kind === 'word' && refLabel && (
              <p className="font-semibold text-gold-soft" style={{ fontSize: 'clamp(0.66rem, 2.4cqw, 1.05rem)' }}>
                {refLabel} · Riveduta
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
