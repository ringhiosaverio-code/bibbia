import type { SceneName, VideoSceneKind } from '@/types/content';
import { useMemo, type CSSProperties, type Ref } from 'react';
import { SCENE_LIGHT, type Motes } from './sceneLight';

/**
 * Effetti cinematografici sopra le illustrazioni del lettore video, in HTML/CSS (non dentro l'SVG):
 * solo opacità e trasformazioni, composte dalla GPU, quindi leggere anche su iPhone.
 *
 * SceneLight: luce della scena (alone, raggi, colore dell'ora, particelle, lampi), dentro lo
 *   stesso contenitore della scena, così segue i movimenti di camera e la dissolvenza.
 * ScreenFX: vignettatura e grana della pellicola, fisse sopra tutto il video.
 */
export function SceneLight({ scene, kind, rootRef }: { scene: SceneName; kind?: VideoSceneKind; rootRef?: Ref<HTMLDivElement> }) {
  const L = SCENE_LIGHT[scene];
  const vars = {
    '--lx': `${(L.x / 400) * 100}%`,
    '--ly': `${(L.y / 220) * 100}%`,
    '--lc': L.color ?? '255 236 196',
    '--ra': String(+(0.1 * (L.rays ?? 0)).toFixed(3)),
    '--rb': String(+(0.06 * (L.rays ?? 0)).toFixed(3)),
  } as CSSProperties;
  // nella Parola di Dio la luce si fa un poco più calda e intensa
  const holy = kind === 'word';
  return (
    <div ref={rootRef} className={`cine cine-${L.mood} ${holy ? 'cine-word' : ''}`} style={vars} aria-hidden="true">
      <div className="cine-grade" />
      <div className="cine-bloom" />
      {(L.rays ?? 0) > 0 && <div className="cine-rays cine-a" />}
      {holy && <div className="cine-halo cine-a" />}
      {L.motes && <Particles kind={L.motes} />}
      {L.flash && <div className="cine-flash cine-a" />}
    </div>
  );
}

const COUNT: Record<Motes, number> = { dust: 14, embers: 16, rain: 0, bubbles: 12, sparkles: 12, spray: 12 };

function Particles({ kind }: { kind: Motes }) {
  if (kind === 'rain')
    return (
      <>
        <div className="cine-rain cine-a" />
        <div className="cine-rain cine-rain-near cine-a" />
      </>
    );
  return (
    <>
      {Array.from({ length: COUNT[kind] }, (_, i) => {
        // posizioni e tempi deterministici (stessi a ogni rendering)
        const a = (i * 37) % 100;
        const b = (i * 61 + 17) % 100;
        const style = {
          '--px': `${a}%`,
          '--py': `${b}%`,
          '--pd': `${-((i * 1.7) % 9)}s`,
          '--pt': `${7 + (i % 5) * 1.6}s`,
          '--ps': `${0.6 + ((i * 13) % 10) / 10}`,
        } as CSSProperties;
        return <i key={i} className={`cine-p cine-p-${kind} cine-a`} style={style} />;
      })}
    </>
  );
}

let grainUrl: string | null = null;
/** Grana della pellicola: rumore generato una volta sola in un canvas 128×128 (puntini chiari e scuri trasparenti). */
function grain(): string | null {
  if (grainUrl !== null || typeof document === 'undefined') return grainUrl;
  try {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const ctx = c.getContext('2d');
    if (!ctx) return (grainUrl = '');
    const img = ctx.createImageData(128, 128);
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = rnd();
      const light = v > 0.5;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = light ? 255 : 0;
      img.data[i + 3] = Math.round(Math.abs(v - 0.5) * 2 * (light ? 20 : 24));
    }
    ctx.putImageData(img, 0, 0);
    grainUrl = c.toDataURL('image/png');
  } catch {
    grainUrl = '';
  }
  return grainUrl;
}

/** grana e vignettatura sopra il video; senza grana nei file MP4 (il rumore peserebbe molto sulla compressione) */
export function ScreenFX({ grain: withGrain = true }: { grain?: boolean }) {
  const url = useMemo(() => (withGrain ? grain() : null), [withGrain]);
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {url && <div className="cine-grain cine-a" style={{ backgroundImage: `url(${url})` }} />}
      <div className="cine-vignette" />
    </div>
  );
}
