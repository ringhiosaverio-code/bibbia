import { use, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useParams, useSearchParams } from 'react-router';
import { loadVideos } from '@/content/loadVideos';
import { composeScore, renderMix } from '@/lib/soundtrack';
import { sceneCues } from '@/lib/video';
import { videoAudio } from '@/lib/videoAudio';
import { estimatedTimeline, lastAtOrBefore, type Layer } from '@/lib/videoTimeline';
import { VideoScreen, type CameraDriver } from './VideoScreen';

declare global {
  interface Window {
    /** usato da scripts/video-render/render-mp4.mjs */
    __LP_RENDER__?: {
      id: string;
      duration: number;
      starts: number[];
      cues: number[][];
      audio: string | null;
      step: (t: number) => void;
      /** mixa voce, musica e ambiente; restituisce la lunghezza del WAV, letto poi a pezzi con mixChunk */
      mix: () => Promise<number>;
      mixChunk: (from: number, to: number) => string;
    };
  }
}

/** secondi finali con il cartello «La Parola» (l'audio termina con circa due secondi di silenzio) */
const END_CARD = 2.4;
/** la scena precedente resta sotto quella nuova per la dissolvenza, come nel lettore */
const CROSSFADE = 1;

/**
 * Registrazione dei video scaricabili: lo schermo del video senza comandi, mosso da un orologio virtuale.
 * Lo script di registrazione chiama `step(t)` per ogni fotogramma e salva l'immagine: le animazioni CSS
 * sono messe in pausa e portate esattamente al tempo `t`, così il file è identico al video nell'app.
 */
export function VideoRenderPage() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  // un componente nuovo per ogni video: niente stato (scena, livelli) ereditato dal video precedente
  return <VideoRenderScreen key={id} id={id} site={params.get('site')} />;
}

function VideoRenderScreen({ id, site }: { id: string; site: string | null }) {
  const video = use(loadVideos()).get(id);
  const recorded = useMemo(() => (video ? videoAudio(video) : null), [video]);
  const tl = useMemo(() => (video ? (recorded ?? estimatedTimeline(video)) : null), [video, recorded]);
  const cueLists = useMemo(() => (video ? video.scenes.map((s, i) => sceneCues(s, video, i)) : []), [video]);

  const [layers, setLayers] = useState<Layer[]>([{ i: 0, key: 0, off: 0 }]);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [cueIdx, setCueIdx] = useState(0);
  const [ending, setEnding] = useState(false);
  const layersRef = useRef(layers);
  layersRef.current = layers;
  const sceneRef = useRef(0);
  const keyRef = useRef(0);
  const layerAt = useRef(0);
  const camRef: CameraDriver = useRef(null);

  useEffect(() => {
    if (!video || !tl) return;
    const born = new WeakMap<Animation, number>();
    const step = (t: number) => {
      flushSync(() => {
        const si = lastAtOrBefore(tl.starts, t);
        if (si !== sceneRef.current) {
          sceneRef.current = si;
          layerAt.current = t;
          setLayers((ls) => [...ls.slice(-1), { i: si, key: ++keyRef.current, off: Math.max(0, t - tl.starts[si]) }]);
        } else if (layersRef.current.length > 1 && t - layerAt.current >= CROSSFADE) setLayers((ls) => ls.slice(-1));
        setSceneIdx(si);
        setCueIdx(lastAtOrBefore(tl.cues[si] ?? [0], t));
        setEnding(t >= tl.duration - END_CARD);
      });
      // inquadrature della regia al tempo virtuale
      camRef.current?.(t);
      // ogni animazione parte quando compare (come nel lettore) e viene fermata al tempo virtuale
      for (const a of document.getAnimations()) {
        let b = born.get(a);
        if (b === undefined) {
          // il titolo è già al suo posto dal primo fotogramma, che fa da anteprima del file (WhatsApp, galleria)
          const el = (a.effect as KeyframeEffect | null)?.target;
          b = t < 0.05 && el?.closest('[data-title]') ? t - 10 : t;
          born.set(a, b);
        }
        a.pause();
        a.currentTime = (t - b) * 1000;
      }
    };
    let wav: Uint8Array | null = null;
    const mix = async () => {
      const blob = await renderMix(composeScore(video, tl.starts, tl.duration), recorded?.src ?? null);
      wav = new Uint8Array(await blob.arrayBuffer());
      return wav.length;
    };
    const mixChunk = (from: number, to: number) => {
      let s = '';
      const part = wav ? wav.subarray(from, to) : new Uint8Array();
      for (let i = 0; i < part.length; i += 0x8000) s += String.fromCharCode(...part.subarray(i, i + 0x8000));
      return btoa(s);
    };
    window.__LP_RENDER__ = { id: video.id, duration: tl.duration, starts: tl.starts, cues: tl.cues, audio: recorded?.src ?? null, step, mix, mixChunk };
    return () => {
      delete window.__LP_RENDER__;
    };
  }, [video, tl, recorded]);

  if (!video || !tl) return <p className="p-6 text-white">Video non trovato.</p>;

  const sceneDur = (i: number) => (i < video.scenes.length - 1 ? tl.starts[i + 1] : tl.duration) - tl.starts[i];
  const cues = cueLists[sceneIdx] ?? [];
  const cue = cues[Math.min(cueIdx, cues.length - 1)];

  return (
    <div className="video-frame fixed inset-0 overflow-hidden bg-[#0d1224] text-[#f3ebdd]" data-testid="video-render">
      <VideoScreen
        video={video}
        layers={layers}
        sceneDur={sceneDur}
        starts={tl.starts}
        camRef={camRef}
        sceneIdx={sceneIdx}
        cueIdx={cueIdx}
        cueLists={cueLists}
        badge={!ending}
        title={sceneIdx === 0 && !!cue?.title}
        captions={!ending}
        grain={false}
      />
      {ending && (
        <div className="caption-in absolute inset-0 flex flex-col items-center justify-center bg-[#0d1224]/88 text-center">
          <p className="font-semibold tracking-[0.3em] text-gold-soft uppercase" style={{ fontSize: '2.2cqw' }}>
            Video-racconto
          </p>
          <p className="font-display leading-tight font-semibold text-white" style={{ fontSize: '6.4cqw' }}>
            La Parola
          </p>
          <p className="text-white/85 italic" style={{ fontSize: '2.8cqw' }}>
            Ogni giorno con Dio
          </p>
          {site && (
            <p className="mt-[2cqw] text-white/70" style={{ fontSize: '2.2cqw' }}>
              {site}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
