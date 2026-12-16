import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { Link, useParams } from 'react-router';
import { BookOpen, ChevronRight, Captions, CaptionsOff, Info, LifeBuoy, ListVideo, Maximize, Minimize, Pause, Play, RotateCcw, RotateCw, Volume2, VolumeX } from 'lucide-react';
import { TopBar, Page } from '@/components/layout/TopBar';
import { NotFoundBlock } from '@/components/blocks';
import { SceneArt } from '@/components/SceneArt';
import { FavoriteButton } from '@/components/FavoriteButton';
import { ShareButton } from '@/components/ShareSheet';
import { VideoCard } from '@/components/VideoCard';
import { RowLink, Section } from '@/components/ui/primitives';
import { toast } from '@/components/ui/toast';
import { MOMENT_BY_ID, STORY_BY_ID, VIDEOS, VIDEO_BY_ID } from '@/content';
import { formatPassage, readerHref } from '@/lib/bible/reference';
import { useTitle, useTrackView } from '@/lib/hooks';
import { KIND_LABEL, sceneCues, sceneMotion, sceneRefLabel, sceneText } from '@/lib/video';
import { videoAudio, videoLength } from '@/lib/videoAudio';
import { useTts } from '@/lib/tts';
import { cachedAudioUrl } from '@/lib/audioCache';
import { VIDEO_CAST } from '@/content/videoCast';
import type { VideoStory } from '@/types/content';

export function VideoPage() {
  const { id = '' } = useParams();
  const video = VIDEO_BY_ID.get(id);
  useTitle(video?.title ?? 'Video-racconto');
  useTrackView(video ? { key: `video:${video.id}`, type: 'video', title: video.title, subtitle: video.tagline, href: `/video/${video.id}` } : null, 'read');

  if (!video)
    return (
      <>
        <TopBar title="Video-racconti" back="/video" />
        <Page>
          <NotFoundBlock what="Video" />
        </Page>
      </>
    );

  const story = video.storyId ? STORY_BY_ID.get(video.storyId) : undefined;
  const fav = { key: `video:${video.id}`, type: 'video' as const, title: video.title, subtitle: video.tagline, href: `/video/${video.id}` };
  // i quattro video che seguono questo (lo stesso ordine del pulsante «Prossimo» a fine video)
  const at = VIDEOS.findIndex((v) => v.id === video.id);
  const others = [1, 2, 3, 4].map((k) => VIDEOS[(at + k) % VIDEOS.length]);

  return (
    <>
      <TopBar
        title="Video-racconto"
        back="/video"
        actions={
          <>
            <ShareButton title={video.title} text={`${video.title}: ${video.tagline.toLowerCase()}.\nUn video-racconto da «La Parola» (${formatPassage(video.passage)})\n\n${window.location.href}`} />
            <FavoriteButton fav={fav} />
          </>
        }
      />
      <Page>
        <header className="mb-4 px-1">
          <p className="eyebrow mb-1">{video.tagline}</p>
          <h1 className="title-display text-[2.1rem] leading-[1.1]">{video.title}</h1>
          <p className="mt-1 text-sm text-muted">
            Video-racconto animato · circa {videoLength(video)} min · {formatPassage(video.passage)}
          </p>
        </header>

        <Player key={video.id} video={video} />

        {video.care && (
          <aside className="card mt-5 flex gap-3 border-rose/40 p-4 text-sm">
            <LifeBuoy className="mt-0.5 size-5 shrink-0 text-rose" />
            <div>
              <p>{video.care}</p>
              <Link to="/info#aiuto" className="mt-1.5 inline-block font-medium text-rose">
                Numeri utili e aiuto
              </Link>
            </div>
          </aside>
        )}

        <aside className="card mt-5 flex gap-3 p-4 text-sm text-muted">
          <Info className="mt-0.5 size-5 shrink-0 text-gold" />
          <p>
            Video-racconto creato dall'app: disegni e animazioni originali, sottotitoli e narrazione registrata con una voce sintetica italiana (non è una persona reale). Solo le scene «Testo biblico
            · Riveduta» sono citazioni della Bibbia; il resto è racconto semplice, riflessione o preghiera. Le animazioni sono illustrative: i fatti sono quelli raccontati dalla voce.
          </p>
        </aside>

        <Section title="Approfondisci">
          <div className="card divide-y divide-line overflow-hidden">
            {story && <RowLink to={`/storie/${story.id}`} icon={<BookOpen className="size-5" />} title="Leggi la storia completa" subtitle={story.title} />}
            <RowLink to={readerHref(video.passage)} icon={<BookOpen className="size-5" />} title="Leggi il testo nella Bibbia" subtitle={formatPassage(video.passage)} />
            <RowLink to="/video" icon={<ListVideo className="size-5" />} title="Tutti i video-racconti" subtitle={`${VIDEOS.length} storie per i momenti della vita`} />
          </div>
        </Section>

        <Section title="Per questi momenti">
          <div className="flex flex-wrap gap-2">
            {video.moments.map((m) => {
              const moment = MOMENT_BY_ID.get(m);
              return moment ? (
                <Link key={m} to={`/momenti/${m}`} className="chip">
                  {moment.title}
                </Link>
              ) : null;
            })}
          </div>
        </Section>

        <Section title="Altri video-racconti">
          <div className="grid gap-3">
            {others.map((v) => (
              <VideoCard key={v.id} video={v} compact />
            ))}
          </div>
          <Link to="/video" className="mt-3 inline-flex items-center gap-1 px-1 text-sm font-medium text-gold">
            Tutti i {VIDEOS.length} video-racconti <ChevronRight className="size-4" />
          </Link>
        </Section>
      </Page>
    </>
  );
}

type Phase = 'ready' | 'playing' | 'paused' | 'ended';

interface Timeline {
  duration: number;
  /** inizio di ogni scena (secondi) */
  starts: number[];
  /** inizio di ogni sottotitolo, scena per scena */
  cues: number[][];
  src: string | null;
}

const countWords = (t: string) => (t.trim() ? t.trim().split(/\s+/).length : 0);

/** Senza audio registrato: tempi stimati sulla lettura dei sottotitoli. */
function estimatedTimeline(video: VideoStory): Timeline {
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

const lastAtOrBefore = (arr: number[], t: number) => {
  let k = 0;
  for (let i = 0; i < arr.length; i++) if (arr[i] <= t + 0.001) k = i;
  return k;
};

function fmtTime(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

interface Layer {
  i: number;
  key: number;
  off: number;
}

function Player({ video }: { video: VideoStory }) {
  const scenes = video.scenes;
  const recorded = useMemo(() => videoAudio(video), [video]);
  const [audioFailed, setAudioFailed] = useState(false);
  // se il file è già salvato sul telefono si usa quello (offline e più rapido)
  const [audioSrc, setAudioSrc] = useState(recorded?.src);
  useEffect(() => {
    if (!recorded) return;
    let url: string | null = null;
    let alive = true;
    cachedAudioUrl(recorded.src).then((u) => {
      url = u;
      if (u && alive && audioRef.current && audioRef.current.paused && audioRef.current.currentTime === 0) setAudioSrc(u);
    });
    return () => {
      alive = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [recorded]);
  const tl: Timeline = useMemo(() => (recorded && !audioFailed ? { ...recorded, src: recorded.src } : estimatedTimeline(video)), [recorded, audioFailed, video]);
  const useAudio = !!tl.src;
  const cueLists = useMemo(() => scenes.map((s, i) => sceneCues(s, video, i)), [scenes, video]);

  const [phase, setPhase] = useState<Phase>('ready');
  const [sceneIdx, setSceneIdx] = useState(0);
  const [cueIdx, setCueIdx] = useState(0);
  const [sec, setSec] = useState(0);
  const [layers, setLayers] = useState<Layer[]>([{ i: 0, key: 0, off: 0 }]);
  const [subs, setSubs] = useState(true);
  const [muted, setMuted] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [isFs, setIsFs] = useState(false);
  const [pseudoFs, setPseudoFs] = useState(false);

  const boxRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const rangeRef = useRef<HTMLInputElement>(null);
  const tRef = useRef(0);
  const sceneRef = useRef(0);
  const cueRef = useRef(0);
  const keyRef = useRef(0);

  const sceneDur = useCallback((i: number) => (i < scenes.length - 1 ? tl.starts[i + 1] : tl.duration) - tl.starts[i], [scenes.length, tl]);

  /** aggiorna scena, sottotitolo e barra in base al tempo; `jump` = salto (non dissolvenza) */
  const sync = useCallback(
    (t: number, jump = false) => {
      tRef.current = t;
      const pct = tl.duration ? (t / tl.duration) * 100 : 0;
      if (barRef.current) barRef.current.style.width = `${Math.min(100, pct)}%`;
      if (rangeRef.current && document.activeElement !== rangeRef.current) rangeRef.current.value = String(t);
      const si = lastAtOrBefore(tl.starts, t);
      const ci = lastAtOrBefore(tl.cues[si] ?? [0], t);
      if (si !== sceneRef.current || jump) {
        sceneRef.current = si;
        setSceneIdx(si);
        const layer = { i: si, key: ++keyRef.current, off: Math.max(0, t - tl.starts[si]) };
        setLayers((ls) => (jump ? [layer] : [...ls.slice(-1), layer]));
      }
      if (ci !== cueRef.current || jump || si !== sceneRef.current) {
        cueRef.current = ci;
        setCueIdx(ci);
      }
      setSec((s) => (Math.floor(t) !== s ? Math.floor(t) : s));
    },
    [tl],
  );

  // la scena precedente sparisce dopo la dissolvenza
  useEffect(() => {
    if (layers.length < 2) return;
    const t = window.setTimeout(() => setLayers((ls) => ls.slice(-1)), 1000);
    return () => window.clearTimeout(t);
  }, [layers]);

  // orologio: con l'audio segue l'audio, altrimenti il tempo reale
  useEffect(() => {
    if (phase !== 'playing') return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const a = audioRef.current;
      let t = useAudio && a ? a.currentTime : tRef.current + (now - last) / 1000;
      last = now;
      if (!useAudio && t >= tl.duration) {
        t = tl.duration;
        sync(t);
        setPhase('ended');
        return;
      }
      sync(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [phase, useAudio, tl, sync]);

  const fallbackToSilent = useCallback(() => {
    if (audioFailed) return;
    setAudioFailed(true);
    setBuffering(false);
    toast("L'audio non è disponibile (sei offline?): il video continua con i sottotitoli.", 'info');
  }, [audioFailed]);

  const play = () => {
    // un'eventuale lettura in corso (storia, preghiera...) si ferma
    if (useTts.getState().status !== 'idle') useTts.getState().stop();
    if (phase === 'ended') {
      sync(0, true);
      if (audioRef.current) audioRef.current.currentTime = 0;
    }
    const a = audioRef.current;
    if (useAudio && a) {
      a.muted = muted;
      const p = a.play();
      p?.catch((e: DOMException) => {
        if (e?.name === 'NotAllowedError') {
          setPhase('paused');
          toast('Tocca di nuovo ▶ per avviare il video', 'info');
        } else if (e?.name !== 'AbortError') fallbackToSilent();
      });
    }
    setPhase('playing');
  };

  const pause = () => {
    audioRef.current?.pause();
    setPhase('paused');
  };

  const toggle = () => (phase === 'playing' ? pause() : play());

  const seek = (t: number) => {
    const to = Math.max(0, Math.min(tl.duration - 0.05, t));
    if (audioRef.current && useAudio) audioRef.current.currentTime = to;
    sync(to, true);
    if (phase === 'ended' || phase === 'ready') setPhase('paused');
  };

  const goScene = (i: number) => seek(tl.starts[Math.max(0, Math.min(scenes.length - 1, i))] + (i > 0 ? 0.05 : 0));

  // quando l'audio cambia (per esempio dopo un errore), il tempo resta quello di prima
  useEffect(() => {
    sync(tRef.current, true);
  }, [tl, sync]);

  // Uscendo dalla pagina l'audio si ferma.
  useEffect(() => () => audioRef.current?.pause(), []);

  // Comandi dalla schermata di blocco / cuffie
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    const ms = navigator.mediaSession;
    try {
      ms.metadata = new MediaMetadata({
        title: video.title,
        artist: 'La Parola · video-racconto',
        album: video.tagline,
        artwork: [{ src: `${import.meta.env.BASE_URL}icons/icon-512.png`, sizes: '512x512', type: 'image/png' }],
      });
      ms.setActionHandler('seekbackward', () => seek(tRef.current - 10));
      ms.setActionHandler('seekforward', () => seek(tRef.current + 10));
    } catch {
      /* non supportato */
    }
    return () => {
      try {
        ms.setActionHandler('seekbackward', null);
        ms.setActionHandler('seekforward', null);
      } catch {
        /* */
      }
    };
  });

  // Durante la visione lo schermo resta acceso (dove il browser lo permette).
  useEffect(() => {
    if (phase !== 'playing' || !('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let cancelled = false;
    navigator.wakeLock
      .request('screen')
      .then((l) => {
        if (cancelled) l.release().catch(() => {});
        else lock = l;
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      lock?.release().catch(() => {});
    };
  }, [phase]);

  // L'audio viene salvato anche per l'uso offline (una volta sola).
  useEffect(() => {
    if (!recorded || !('caches' in window)) return;
    const t = window.setTimeout(() => {
      caches
        .match(recorded.src)
        .then((hit) => (hit ? null : fetch(recorded.src).catch(() => null)))
        .catch(() => {});
    }, 2500);
    return () => window.clearTimeout(t);
  }, [recorded]);

  const fsEnabled = typeof document !== 'undefined' && !!document.fullscreenEnabled;
  useEffect(() => {
    const on = () => setIsFs(!!boxRef.current && document.fullscreenElement === boxRef.current);
    document.addEventListener('fullscreenchange', on);
    return () => document.removeEventListener('fullscreenchange', on);
  }, []);
  const toggleFs = () => {
    if (!fsEnabled) {
      setPseudoFs((v) => !v);
      return;
    }
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else
      boxRef.current
        ?.requestFullscreen()
        .then(() => (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> })?.lock?.('landscape').catch(() => {}))
        .catch(() => setPseudoFs(true));
  };
  const full = isFs || pseudoFs;

  const onKey = (e: KeyboardEvent) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === ' ' || e.key === 'k') {
      e.preventDefault();
      toggle();
    } else if (e.key === 'ArrowRight') seek(tRef.current + 10);
    else if (e.key === 'ArrowLeft') seek(tRef.current - 10);
    else if (e.key === 'f') toggleFs();
    else if (e.key === 'Escape' && pseudoFs) setPseudoFs(false);
  };

  const scene = scenes[sceneIdx];
  const cues = cueLists[sceneIdx];
  const cue = cues[Math.min(cueIdx, cues.length - 1)];
  const refLabel = sceneRefLabel(scene);
  const showTitle = sceneIdx === 0 && (cue?.title || phase === 'ready');
  const nextVideo = VIDEOS[(VIDEOS.findIndex((v) => v.id === video.id) + 1) % VIDEOS.length];
  const moving = phase === 'playing' && !buffering;

  return (
    <>
      <div
        ref={boxRef}
        tabIndex={0}
        onKeyDown={onKey}
        role="region"
        aria-label={`Video: ${video.title}`}
        className={`scroll-mt-20 overflow-hidden bg-black text-[#f3ebdd] shadow-soft outline-none focus-visible:ring-2 focus-visible:ring-gold-soft ${full ? 'flex flex-col' : 'rounded-3xl'} ${pseudoFs ? 'fixed inset-0 z-[100]' : ''} ${isFs ? 'h-full' : ''}`}
      >
        {/* Schermo del video */}
        <div className={`video-frame relative overflow-hidden bg-[#0d1224] ${full ? 'min-h-0 flex-1' : 'aspect-video'} ${moving ? '' : 'kb-paused'}`}>
          <div className={full ? 'absolute inset-0 grid place-items-center' : 'absolute inset-0'}>
            <div className={full ? 'relative aspect-video max-h-full w-full max-w-[calc(100dvh*16/9)]' : 'absolute inset-0'}>
              {layers.map((l, j) => (
                <div key={l.key} className={`absolute inset-0 ${j > 0 ? 'scene-in' : ''}`}>
                  <div className={`kb kb-${sceneMotion(scenes[l.i], l.i)} h-full w-full`} style={{ '--kb-dur': `${sceneDur(l.i) + 1.5}s`, animationDelay: `-${l.off}s` } as CSSProperties}>
                    <SceneArt scene={scenes[l.i].scene} cast={VIDEO_CAST[video.id]?.[l.i]} animated className="block h-full w-full" style={{ '--dur': `${Math.max(4, sceneDur(l.i))}s`, '--off': `${l.off}s` } as CSSProperties} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* tocco sullo schermo = play/pausa */}
          {phase !== 'ready' && phase !== 'ended' && <button className="absolute inset-0 cursor-pointer" onClick={toggle} aria-label={phase === 'playing' ? 'Pausa' : 'Riproduci'} tabIndex={-1} />}

          {phase !== 'ready' && (
            <div className="pointer-events-none absolute top-0 left-0 p-2.5">
              <span className="inline-block rounded-full bg-black/55 px-2.5 py-1 text-[0.66rem] font-semibold tracking-wide text-white uppercase backdrop-blur-sm">
                {scene.kind === 'word' && refLabel ? `Bibbia · ${refLabel}` : KIND_LABEL[scene.kind]}
              </span>
            </div>
          )}

          {/* Titolo all'inizio */}
          {showTitle && (
            <div key="title" className="caption-in pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-[5%] pt-12 pb-[6%]">
              <p className="eyebrow !text-gold-soft">Video-racconto</p>
              <p className="font-display leading-tight font-semibold text-white" style={{ fontSize: 'clamp(1.5rem, 7cqw, 3.4rem)' }}>
                {video.title}
              </p>
              <p className="text-white/85" style={{ fontSize: 'clamp(0.85rem, 3cqw, 1.4rem)' }}>
                {video.tagline}
              </p>
            </div>
          )}

          {/* Sottotitoli in alto, nel cielo: i personaggi della scena stanno nella parte bassa */}
          {subs && phase !== 'ready' && phase !== 'ended' && cue && !cue.title && (
            <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center px-[3%] pt-[max(2.4rem,9%)]">
              <div key={`${sceneIdx}-${cueIdx}`} data-testid="video-caption" className="caption-in max-w-[96%] rounded-lg bg-black/50 px-2.5 py-1 text-center [text-shadow:0_1px_3px_rgb(0_0_0/0.8)]">
                <p
                  className={
                    scene.kind === 'word' ? 'font-display leading-snug text-[#fbf3e2] italic' : scene.kind === 'prayer' ? 'font-display leading-snug text-white italic' : 'leading-snug text-white'
                  }
                  style={{ fontSize: scene.kind === 'word' || scene.kind === 'prayer' ? 'clamp(0.84rem, 3.7cqw, 1.9rem)' : 'clamp(0.78rem, 3.4cqw, 1.75rem)' }}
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

          {buffering && phase === 'playing' && (
            <div className="pointer-events-none absolute inset-0 grid place-items-center" role="status" aria-label="Caricamento">
              <div className="size-10 animate-spin rounded-full border-2 border-white/80 border-t-transparent" />
            </div>
          )}

          {phase === 'paused' && (
            <div className="pointer-events-none absolute inset-0 grid place-items-center">
              <span className="grid size-16 place-items-center rounded-full bg-black/45 text-white backdrop-blur-sm">
                <Play className="ml-1 size-8 fill-current" />
              </span>
            </div>
          )}

          {phase === 'ready' && (
            <button onClick={play} className="absolute inset-0 grid place-items-center" aria-label={`Guarda il video: ${video.title}`}>
              <span className="mb-10 grid size-[4.5rem] place-items-center rounded-full bg-white/95 text-night shadow-soft transition hover:scale-105">
                <Play className="ml-1 size-8 fill-current" />
              </span>
            </button>
          )}

          {phase === 'ended' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/70 p-4 text-center">
              <p className="font-display text-2xl font-semibold text-white">Fine del video-racconto</p>
              <div className="flex flex-wrap justify-center gap-2">
                <button onClick={play} className="btn-gold">
                  <RotateCcw className="size-4" /> Rivedi
                </button>
                <Link
                  to={`/video/${nextVideo.id}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/40 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
                >
                  Prossimo: {nextVideo.title} <ChevronRight className="size-4" />
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Barra del tempo */}
        <div className="relative bg-[#0d1224] px-3 pt-2">
          <div className="relative h-5">
            <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-white/20">
              <div ref={barRef} className="h-full rounded-full bg-gold-soft" style={{ width: '0%' }} />
            </div>
            {tl.starts.slice(1).map((st, i) => (
              <span key={i} className="pointer-events-none absolute top-1/2 h-2 w-0.5 -translate-y-1/2 bg-[#0d1224]/80" style={{ left: `${(st / tl.duration) * 100}%` }} />
            ))}
            <input
              ref={rangeRef}
              type="range"
              min={0}
              max={tl.duration}
              step={0.1}
              defaultValue={0}
              onChange={(e) => seek(Number(e.currentTarget.value))}
              aria-label="Posizione nel video"
              aria-valuetext={`${fmtTime(sec)} di ${fmtTime(tl.duration)}`}
              className="video-range absolute inset-0 h-full w-full cursor-pointer"
            />
          </div>
        </div>

        {/* Comandi */}
        <div className="flex items-center gap-0.5 bg-[#0d1224] px-1.5 pt-0.5 pb-2">
          <button onClick={toggle} className="grid size-10 place-items-center rounded-full text-white transition hover:bg-white/10" aria-label={phase === 'playing' ? 'Pausa' : 'Riproduci'}>
            {phase === 'playing' ? <Pause className="size-5 fill-current" /> : <Play className="ml-0.5 size-5 fill-current" />}
          </button>
          <CtrlButton label="Indietro di 10 secondi" onClick={() => seek(tRef.current - 10)}>
            <RotateCcw className="size-5" />
          </CtrlButton>
          <CtrlButton label="Avanti di 10 secondi" onClick={() => seek(tRef.current + 10)}>
            <RotateCw className="size-5" />
          </CtrlButton>
          <span className="ml-1 text-xs text-white/75 tabular-nums" aria-live="off">
            {fmtTime(sec)} / {fmtTime(tl.duration)}
          </span>
          <span className="flex-1" />
          {useAudio && (
            <CtrlButton
              label={muted ? "Attiva l'audio" : "Disattiva l'audio"}
              pressed={!muted}
              onClick={() => {
                setMuted((m) => {
                  if (audioRef.current) audioRef.current.muted = !m;
                  return !m;
                });
              }}
            >
              {muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
            </CtrlButton>
          )}
          <CtrlButton label={subs ? 'Nascondi i sottotitoli' : 'Mostra i sottotitoli'} pressed={subs} onClick={() => setSubs((v) => !v)}>
            {subs ? <Captions className="size-5" /> : <CaptionsOff className="size-5" />}
          </CtrlButton>
          <CtrlButton label={full ? 'Esci dallo schermo intero' : 'Schermo intero'} onClick={() => (pseudoFs ? setPseudoFs(false) : toggleFs())}>
            {full ? <Minimize className="size-5" /> : <Maximize className="size-5" />}
          </CtrlButton>
        </div>

        {recorded && !audioFailed && (
          <audio
            ref={audioRef}
            src={audioSrc}
            preload="auto"
            onEnded={() => {
              sync(tl.duration);
              setPhase('ended');
            }}
            onWaiting={() => setBuffering(true)}
            onPlaying={() => setBuffering(false)}
            onCanPlay={() => setBuffering(false)}
            onPause={() => {
              if (phase === 'playing' && audioRef.current && !audioRef.current.ended) setPhase('paused');
            }}
            onError={fallbackToSilent}
          />
        )}
      </div>
      {!useAudio && <p className="mt-2 px-1 text-xs text-muted">Audio non disponibile: il video scorre con i sottotitoli.</p>}

      <Section eyebrow="Capitoli e testo del video" title="Trascrizione">
        <ol className="space-y-2">
          {scenes.map((s, i) => {
            const ref = sceneRefLabel(s);
            return (
              <li key={i}>
                <button
                  onClick={() => {
                    goScene(i);
                    boxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  aria-current={i === sceneIdx ? 'step' : undefined}
                  className={`w-full rounded-2xl border p-3 text-left transition ${i === sceneIdx ? 'border-gold-soft bg-gold-bg/60' : 'border-line bg-card hover:border-gold-soft'}`}
                >
                  <span className="eyebrow">
                    <span className="tabular-nums">{fmtTime(tl.starts[i])}</span> · {KIND_LABEL[s.kind]}
                    {ref ? ` · ${ref}` : ''}
                  </span>
                  <span className={`mt-1 block ${s.kind === 'word' ? 'scripture italic' : 'text-[0.95rem]'}`}>{sceneText(s)}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </Section>
    </>
  );
}

function CtrlButton({ label, onClick, disabled, pressed, children }: { label: string; onClick: () => void; disabled?: boolean; pressed?: boolean; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      className="rounded-full p-2 text-[#f3ebdd] transition hover:bg-white/10 disabled:opacity-35 disabled:hover:bg-transparent"
    >
      {children}
    </button>
  );
}
