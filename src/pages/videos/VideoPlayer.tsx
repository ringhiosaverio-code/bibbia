import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Link, useParams } from 'react-router';
import { BookOpen, ChevronRight, Captions, CaptionsOff, Clapperboard, Headphones, Image as ImageIcon, Info, LifeBuoy, ListVideo, Maximize, Minimize, Pause, Play, RotateCcw, SkipBack, SkipForward, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import { TopBar, Page } from '@/components/layout/TopBar';
import { NotFoundBlock } from '@/components/blocks';
import { FavoriteButton } from '@/components/FavoriteButton';
import { ShareButton } from '@/components/ShareSheet';
import { VideoCard } from '@/components/VideoCard';
import { RowLink, Section, SourceBadge } from '@/components/ui/primitives';
import { toast } from '@/components/ui/toast';
import { MOMENT_BY_ID, STORY_BY_ID, VIDEOS, VIDEO_BY_ID } from '@/content';
import { formatPassage, readerHref } from '@/lib/bible/reference';
import { useTitle, useTrackView } from '@/lib/hooks';
import { lowerFirst } from '@/lib/text';
import { KIND_LABEL, sceneCues, sceneRefLabel, sceneText, type Cue } from '@/lib/video';
import { composeScore, SoundtrackPlayer } from '@/lib/soundtrack';
import { SceneArt } from '@/components/SceneArt';
import { DEFAULT_VIDEO_PREFS, useUser, type VideoMode, type VideoPrefs } from '@/store/userStore';
import { videoAudio, videoLength } from '@/lib/videoAudio';
import { useTts } from '@/lib/tts';
import { cachedAudioUrl } from '@/lib/audioCache';
import type { VideoStory } from '@/types/content';
import { estimatedTimeline, lastAtOrBefore, type Layer, type Timeline } from '@/lib/videoTimeline';
import { VideoScreen, type CameraDriver } from './VideoScreen';
import { VideoShare } from './VideoShare';
import { CartoonPlayer } from './CartoonPlayer';
import { CARTOON_CATEGORIES, CARTOON_STATUS_LABEL, cartoonInfo, cartoonOf, cartoonStatus, characterName, clock, relatedVideos } from '@/lib/cartoons';

/** Il video-racconto disegnato resta a disposizione sotto al cartone; si prepara solo quando qualcuno lo apre. */
function IllustratedVersion({ video }: { video: VideoStory }) {
  const [open, setOpen] = useState(false);
  return (
    <Section title="Versione illustrata e solo audio">
      <details className="card overflow-hidden" onToggle={(e) => setOpen(e.currentTarget.open)} data-testid="versione-illustrata">
        <summary className="cursor-pointer px-4 py-3.5 text-sm text-ink-soft">La stessa storia con disegni animati e narrazione: si può ascoltare anche a schermo bloccato.</summary>
        <div className="px-3 pb-4">{open && <Player video={video} />}</div>
      </details>
    </Section>
  );
}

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
  const cartoon = cartoonOf(video);
  const info = cartoonInfo(video.id);
  const others = relatedVideos(video);
  // dopo un cartone si propone il cartone più vicino; se non ce n'è un altro pubblicato, nessun invito
  const next = others.find((v) => cartoonOf(v));
  const kind = cartoon ? 'Cartone animato' : 'Video-racconto';

  return (
    <>
      <TopBar
        title={kind}
        back="/video"
        actions={
          <>
            <ShareButton title={video.title} text={`${video.title}: ${lowerFirst(video.tagline)}.\nUn ${lowerFirst(kind)} da «La Parola» (${formatPassage(video.passage)})\n\n${window.location.href}`} />
            <FavoriteButton fav={fav} />
          </>
        }
      />
      <Page>
        <header className="mb-4 px-1">
          <p className="eyebrow mb-1">{video.tagline}</p>
          <h1 className="title-display text-[2.1rem] leading-[1.1]">{video.title}</h1>
          <p className="mt-1 text-sm text-muted">
            {cartoon ? `Cartone animato · ${clock(cartoon.duration)} min` : `Video-racconto animato · circa ${videoLength(video)} min`} · {formatPassage(video.passage)}
          </p>
        </header>

        {cartoon ? <CartoonPlayer key={`cartone-${video.id}`} video={video} cartoon={cartoon} next={next} /> : <Player key={`racconto-${video.id}`} video={video} />}

        {info && (
          <div className="mt-4 px-1">
            <p className="reading">{info.about}</p>
            <h2 className="mt-3 text-xs font-semibold tracking-wide text-muted uppercase">Personaggi</h2>
            <ul className="mt-1.5 flex flex-wrap gap-1.5">
              {info.characters.map((c) => (
                <li key={c} className="rounded-full bg-card-2 px-3 py-1 text-sm text-ink-soft">
                  {characterName(c)}
                </li>
              ))}
            </ul>
          </div>
        )}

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

        {info && (
          <section className="card mt-5 p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h2 className="title-display text-xl">Che cosa ci insegna</h2>
              <SourceBadge kind="riflessione" />
            </div>
            <p className="reading">{info.teaching}</p>
          </section>
        )}

        <VideoShare video={video} />

        <Section title="Approfondisci">
          <div className="card divide-y divide-line overflow-hidden">
            {story && <RowLink to={`/storie/${story.id}`} icon={<BookOpen className="size-5" />} title="Leggi la storia completa" subtitle={story.title} />}
            <RowLink to={readerHref(video.passage)} icon={<BookOpen className="size-5" />} title="Leggi il testo nella Bibbia" subtitle={formatPassage(video.passage)} />
            <RowLink to="/video" icon={<ListVideo className="size-5" />} title="Tutti i cartoni e i video-racconti" subtitle={`${VIDEOS.length} storie per i momenti della vita`} />
          </div>
        </Section>

        {cartoon && <IllustratedVersion key={`illustrata-${video.id}`} video={video} />}

        <aside className="card mt-5 flex gap-3 p-4 text-sm text-muted">
          <Info className="mt-0.5 size-5 shrink-0 text-gold" />
          {cartoon ? (
            <p>
              Cartone animato originale dell'app: personaggi, ambienti, animazioni e musica sono creati apposta; le voci sono sintetiche (non sono persone reali). Le frasi dette dai personaggi sono parole della Bibbia (Riveduta); il racconto della narratrice
              è una parafrasi, la riflessione e la preghiera sono originali. Volti, abiti e luoghi sono una ricostruzione: la Bibbia raramente li descrive.
            </p>
          ) : (
            <p>
              Video-racconto creato dall'app: disegni, animazioni e regia originali, musica e suoni d'ambiente composti dall'app, sottotitoli e narrazione registrata con una voce sintetica italiana (non è una persona reale). Solo le scene «Testo biblico
              · Riveduta» sono citazioni della Bibbia; il resto è racconto semplice, riflessione o preghiera. Le animazioni sono illustrative: i fatti sono quelli raccontati dalla voce. Il cartone animato di questa storia: {lowerFirst(CARTOON_STATUS_LABEL[cartoonStatus(video)])}.
            </p>
          )}
        </aside>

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
            {info &&
              CARTOON_CATEGORIES.filter((c) => info.categories.includes(c.id)).map((c) => (
                <Link key={c.id} to={`/video?categoria=${c.id}`} className="chip">
                  {c.title}
                </Link>
              ))}
          </div>
        </Section>

        <Section title="Episodi collegati">
          <div className="grid gap-3">
            {others.map((v) => (
              <VideoCard key={v.id} video={v} compact />
            ))}
          </div>
          <Link to="/video" className="mt-3 inline-flex items-center gap-1 px-1 text-sm font-medium text-gold">
            Tutte le {VIDEOS.length} storie in video <ChevronRight className="size-4" />
          </Link>
        </Section>
      </Page>
    </>
  );
}

type Phase = 'ready' | 'playing' | 'paused' | 'ended';

function fmtTime(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

const MODES: { id: VideoMode; label: string; hint: string; icon: ReactNode }[] = [
  { id: 'cinema', label: 'Video', hint: 'scene animate con regia, voce, musica e suoni', icon: <Clapperboard className="size-4" /> },
  { id: 'illustrato', label: 'Illustrato', hint: 'immagini con movimenti leggeri e testo narrato', icon: <ImageIcon className="size-4" /> },
  { id: 'audio', label: 'Solo audio', hint: 'ascolto della storia, anche a schermo bloccato', icon: <Headphones className="size-4" /> },
];

/** su iPhone il volume degli elementi audio non si può cambiare dalla pagina (si usano i tasti) */
function useVoiceVolumeSupported() {
  return useMemo(() => {
    if (typeof document === 'undefined') return false;
    try {
      const a = document.createElement('audio');
      a.volume = 0.5;
      return Math.abs(a.volume - 0.5) < 0.01;
    } catch {
      return false;
    }
  }, []);
}

function useReducedMotion() {
  return useMemo(() => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches, []);
}

function Player({ video }: { video: VideoStory }) {
  const scenes = video.scenes;
  const prefs = useUser((s) => s.settings.video) ?? DEFAULT_VIDEO_PREFS;
  const updateSettings = useUser((s) => s.updateSettings);
  const setPrefs = (patch: Partial<VideoPrefs>) => updateSettings({ video: { ...prefs, ...patch } });
  const mode = prefs.mode;
  const reduced = useReducedMotion();
  const voiceVolOK = useVoiceVolumeSupported();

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
  const [muted, setMuted] = useState(false);
  const [mixer, setMixer] = useState(false);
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
  const phaseRef = useRef<Phase>('ready');
  phaseRef.current = phase;
  const camRef: CameraDriver = useRef(null);

  // colonna sonora (musica e ambiente), sugli stessi tempi della voce
  const score = useMemo(() => composeScore(video, tl.starts, tl.duration), [video, tl]);
  const music = useRef<SoundtrackPlayer | null>(null);
  const stalled = useRef(false);
  /** fa partire la musica da t; con lo schermo bloccato (timer rallentati) programma subito tutto il resto */
  const startMusic = (t: number) => {
    music.current?.play(t);
    if (document.hidden) music.current?.scheduleAll();
  };
  useEffect(() => {
    const p = new SoundtrackPlayer(score);
    music.current = p;
    if (phaseRef.current === 'playing') {
      p.play(tRef.current);
      if (document.hidden) p.scheduleAll();
    }
    return () => p.stop();
  }, [score]);
  useEffect(() => {
    music.current?.setVolumes(muted ? 0 : prefs.music / DEFAULT_VIDEO_PREFS.music, muted ? 0 : prefs.amb / DEFAULT_VIDEO_PREFS.amb);
  }, [muted, prefs.music, prefs.amb, score]);
  useEffect(() => {
    if (audioRef.current && voiceVolOK) audioRef.current.volume = Math.max(0, Math.min(1, prefs.voice));
  }, [prefs.voice, voiceVolOK, audioSrc]);

  const sceneDur = useCallback((i: number) => (i < scenes.length - 1 ? tl.starts[i + 1] : tl.duration) - tl.starts[i], [scenes.length, tl]);

  /** aggiorna scena, sottotitolo, barra e inquadratura in base al tempo; `jump` = salto (non dissolvenza) */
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
      camRef.current?.(t);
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
        music.current?.stop(1.5);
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
    let from = tRef.current;
    if (phase === 'ended') {
      from = 0;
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
          music.current?.stop();
          toast('Tocca di nuovo ▶ per avviare il video', 'info');
        } else if (e?.name !== 'AbortError') fallbackToSilent();
      });
    }
    // la musica parte nello stesso tocco (i browser lo richiedono)
    startMusic(from);
    setPhase('playing');
  };

  const pause = () => {
    audioRef.current?.pause();
    music.current?.stop();
    setPhase('paused');
  };

  const toggle = () => (phase === 'playing' ? pause() : play());

  const seek = (t: number) => {
    const to = Math.max(0, Math.min(tl.duration - 0.05, t));
    if (audioRef.current && useAudio) audioRef.current.currentTime = to;
    sync(to, true);
    if (phase === 'playing') startMusic(to);
    if (phase === 'ended' || phase === 'ready') setPhase('paused');
  };

  const goScene = (i: number) => seek(tl.starts[Math.max(0, Math.min(scenes.length - 1, i))] + (i > 0 ? 0.05 : 0));
  /** come nei lettori musicali: se la scena è iniziata da più di 3 secondi si torna al suo inizio */
  const prevScene = () => {
    const si = sceneRef.current;
    goScene(tRef.current - tl.starts[si] > 3 ? si : si - 1);
  };
  const nextScene = () => {
    const si = sceneRef.current;
    if (si < scenes.length - 1) goScene(si + 1);
  };

  // per la schermata di blocco e le cuffie (funzioni sempre aggiornate)
  const api = useRef({ play, pause, seek, prevScene, nextScene });
  api.current = { play, pause, seek, prevScene, nextScene };

  // quando l'audio cambia (per esempio dopo un errore), il tempo resta quello di prima
  useEffect(() => {
    sync(tRef.current, true);
  }, [tl, sync]);

  // Uscendo dalla pagina l'audio si ferma.
  useEffect(() => () => audioRef.current?.pause(), []);

  // Schermo bloccato o app in secondo piano: si programma subito il resto della musica
  useEffect(() => {
    const on = () => {
      if (document.hidden && phaseRef.current === 'playing') music.current?.scheduleAll();
    };
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);

  // Comandi dalla schermata di blocco / cuffie / auto: riproduci, pausa, scene, salti
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    const ms = navigator.mediaSession;
    const actions: [MediaSessionAction, MediaSessionActionHandler][] = [
      ['play', () => api.current.play()],
      ['pause', () => api.current.pause()],
      ['seekbackward', (d) => api.current.seek(tRef.current - (d.seekOffset ?? 10))],
      ['seekforward', (d) => api.current.seek(tRef.current + (d.seekOffset ?? 10))],
      ['seekto', (d) => d.seekTime !== undefined && api.current.seek(d.seekTime)],
      ['previoustrack', () => api.current.prevScene()],
      ['nexttrack', () => api.current.nextScene()],
    ];
    try {
      ms.metadata = new MediaMetadata({
        title: video.title,
        artist: 'La Parola · video-racconto',
        album: video.tagline,
        artwork: [{ src: `${import.meta.env.BASE_URL}icons/icon-512.png`, sizes: '512x512', type: 'image/png' }],
      });
    } catch {
      /* non supportato */
    }
    for (const [a, h] of actions) {
      try {
        ms.setActionHandler(a, h);
      } catch {
        /* azione non supportata da questo browser */
      }
    }
    return () => {
      for (const [a] of actions) {
        try {
          ms.setActionHandler(a, null);
        } catch {
          /* */
        }
      }
    };
  }, [video]);
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    const ms = navigator.mediaSession;
    ms.playbackState = phase === 'playing' ? 'playing' : phase === 'ready' ? 'none' : 'paused';
    try {
      ms.setPositionState?.({ duration: tl.duration, position: Math.min(tl.duration, Math.max(0, tRef.current)), playbackRate: 1 });
    } catch {
      /* */
    }
  }, [phase, sec, tl.duration]);

  // Durante la visione lo schermo resta acceso (dove il browser lo permette); in «Solo audio» si può bloccare.
  useEffect(() => {
    if (phase !== 'playing' || mode === 'audio' || !('wakeLock' in navigator)) return;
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
  }, [phase, mode]);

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
  // in «Solo audio» non c'è niente da vedere a schermo intero
  useEffect(() => {
    if (mode !== 'audio') return;
    setPseudoFs(false);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }, [mode]);

  const onKey = (e: KeyboardEvent) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === ' ' || e.key === 'k') {
      e.preventDefault();
      toggle();
    } else if (e.key === 'ArrowRight') seek(tRef.current + 10);
    else if (e.key === 'ArrowLeft') seek(tRef.current - 10);
    else if (e.key === 'PageDown' || e.key === 'n') nextScene();
    else if (e.key === 'PageUp' || e.key === 'p') prevScene();
    else if (e.key === 'f' && mode !== 'audio') toggleFs();
    else if (e.key === 'Escape' && pseudoFs) setPseudoFs(false);
  };

  const cues = cueLists[sceneIdx];
  const cue = cues[Math.min(cueIdx, cues.length - 1)];
  const showTitle = sceneIdx === 0 && (!!cue?.title || phase === 'ready');
  const nextVideo = VIDEOS[(VIDEOS.findIndex((v) => v.id === video.id) + 1) % VIDEOS.length];
  const moving = phase === 'playing' && !buffering;
  const scene = scenes[sceneIdx];
  const refLabel = sceneRefLabel(scene);

  return (
    <>
      {/* Modalità di visione */}
      <div role="radiogroup" aria-label="Modalità di visione" className="mb-3 grid grid-cols-3 gap-1 rounded-2xl border border-line bg-card p-1">
        {MODES.map((m) => (
          <button
            key={m.id}
            role="radio"
            aria-checked={mode === m.id}
            title={`${m.label}: ${m.hint}`}
            onClick={() => setPrefs({ mode: m.id })}
            className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-sm font-medium transition ${mode === m.id ? 'bg-gold text-white shadow-soft' : 'text-muted hover:text-ink'}`}
          >
            {m.icon}
            {m.label}
          </button>
        ))}
      </div>
      <p className="-mt-1 mb-3 px-1 text-xs text-muted">{MODES.find((m) => m.id === mode)?.hint}</p>

      <div
        ref={boxRef}
        tabIndex={0}
        onKeyDown={onKey}
        role="region"
        aria-label={`Video: ${video.title}`}
        data-mode={mode}
        data-music={phase === 'playing' && music.current?.running ? 'on' : 'off'}
        className={`scroll-mt-20 overflow-hidden bg-black text-[#f3ebdd] shadow-soft outline-none focus-visible:ring-2 focus-visible:ring-gold-soft ${full ? 'flex flex-col' : 'rounded-3xl'} ${pseudoFs ? 'fixed inset-0 z-[100]' : ''} ${isFs ? 'h-full' : ''}`}
      >
        {/* Schermo del video */}
        <div className={`video-frame relative overflow-hidden bg-[#0d1224] ${full ? 'min-h-0 flex-1' : 'aspect-video'} ${moving ? '' : 'kb-paused'}`}>
          {mode === 'audio' ? (
            <AudioCover video={video} sceneIdx={sceneIdx} cue={phase === 'ready' ? undefined : cue} refLabel={refLabel} />
          ) : (
            <VideoScreen
              video={video}
              layers={layers}
              sceneDur={sceneDur}
              starts={tl.starts}
              camRef={camRef}
              camStyle={reduced ? 'still' : mode === 'cinema' ? 'cine' : 'soft'}
              depth={mode === 'cinema'}
              full={full}
              sceneIdx={sceneIdx}
              cueIdx={cueIdx}
              cueLists={cueLists}
              badge={phase !== 'ready'}
              title={showTitle}
              captions={mode === 'cinema' && prefs.subs && phase !== 'ready' && phase !== 'ended'}
            />
          )}

          {/* tocco sullo schermo = play/pausa */}
          {phase !== 'ready' && phase !== 'ended' && <button className="absolute inset-0 cursor-pointer" onClick={toggle} aria-label={phase === 'playing' ? 'Pausa' : 'Riproduci'} tabIndex={-1} />}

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
            <button onClick={play} className="absolute inset-0 grid place-items-center" aria-label={`${mode === 'audio' ? 'Ascolta' : 'Guarda il video'}: ${video.title}`}>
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

        {/* Barra del tempo (i segni sono gli inizi delle scene) */}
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
          <CtrlButton label="Scena precedente" onClick={prevScene}>
            <SkipBack className="size-5" />
          </CtrlButton>
          <button onClick={toggle} className="grid size-10 place-items-center rounded-full text-white transition hover:bg-white/10" aria-label={phase === 'playing' ? 'Pausa' : 'Riproduci'}>
            {phase === 'playing' ? <Pause className="size-5 fill-current" /> : <Play className="ml-0.5 size-5 fill-current" />}
          </button>
          <CtrlButton label="Scena successiva" onClick={nextScene} disabled={sceneIdx >= scenes.length - 1}>
            <SkipForward className="size-5" />
          </CtrlButton>
          <span className="ml-1 text-xs text-white/75 tabular-nums" aria-live="off">
            {fmtTime(sec)} / {fmtTime(tl.duration)}
          </span>
          <span className="flex-1" />
          <CtrlButton label="Volume di voce, musica e suoni" pressed={mixer} onClick={() => setMixer((v) => !v)}>
            <SlidersHorizontal className="size-5" />
          </CtrlButton>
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
          {mode === 'cinema' && (
            <CtrlButton label={prefs.subs ? 'Nascondi i sottotitoli' : 'Mostra i sottotitoli'} pressed={prefs.subs} onClick={() => setPrefs({ subs: !prefs.subs })}>
              {prefs.subs ? <Captions className="size-5" /> : <CaptionsOff className="size-5" />}
            </CtrlButton>
          )}
          {mode !== 'audio' && (
            <CtrlButton label={full ? 'Esci dallo schermo intero' : 'Schermo intero'} onClick={() => (pseudoFs ? setPseudoFs(false) : toggleFs())}>
              {full ? <Minimize className="size-5" /> : <Maximize className="size-5" />}
            </CtrlButton>
          )}
        </div>

        {mixer && (
          <div className="grid gap-2.5 border-t border-white/10 bg-[#0d1224] px-4 pt-3 pb-4 text-sm" data-testid="video-mixer">
            {voiceVolOK ? (
              <VolumeSlider label="Voce" value={prefs.voice} onChange={(v) => setPrefs({ voice: v })} />
            ) : (
              <p className="text-xs text-white/60">Voce: il volume si regola con i tasti del telefono; qui sotto puoi abbassare o alzare musica e suoni rispetto alla voce.</p>
            )}
            <VolumeSlider label="Musica" value={prefs.music} onChange={(v) => setPrefs({ music: v })} />
            <VolumeSlider label="Suoni d'ambiente" value={prefs.amb} onChange={(v) => setPrefs({ amb: v })} />
          </div>
        )}

        {/* Racconto illustrato: il testo narrato sotto le immagini, con la frase che si sta ascoltando */}
        {mode === 'illustrato' && (
          <div className="border-t border-white/10 bg-[#0d1224] px-4 pt-3 pb-4" data-testid="video-narration">
            <p className="text-[0.68rem] font-semibold tracking-wide text-gold-soft uppercase">
              Scena {sceneIdx + 1} di {scenes.length} · {scene.kind === 'word' && refLabel ? `Bibbia · ${refLabel} · Riveduta` : KIND_LABEL[scene.kind]}
            </p>
            <p className={`mt-1.5 text-[1.02rem] leading-relaxed ${scene.kind === 'word' || scene.kind === 'prayer' ? 'font-display italic' : ''}`}>
              {cues
                .filter((c) => !c.title)
                .map((c, i, arr) => {
                  const k = cues.indexOf(c);
                  const now = phase !== 'ready' && k === Math.min(cueIdx, cues.length - 1);
                  return (
                    <span key={i} className={now ? 'text-white' : 'text-white/50'} aria-current={now ? 'true' : undefined}>
                      {c.show}
                      {i < arr.length - 1 ? ' ' : ''}
                    </span>
                  );
                })}
            </p>
          </div>
        )}

        {recorded && !audioFailed && (
          <audio
            ref={audioRef}
            src={audioSrc}
            preload="auto"
            onEnded={() => {
              sync(tl.duration);
              setPhase('ended');
              music.current?.stop(1.5);
            }}
            onWaiting={() => {
              setBuffering(true);
              if (phaseRef.current === 'playing') {
                stalled.current = true;
                music.current?.stop(0.15);
              }
            }}
            onPlaying={() => {
              setBuffering(false);
              if (stalled.current && phaseRef.current === 'playing') startMusic(audioRef.current?.currentTime ?? tRef.current);
              stalled.current = false;
            }}
            onCanPlay={() => setBuffering(false)}
            onPause={() => {
              if (phaseRef.current === 'playing' && audioRef.current && !audioRef.current.ended) {
                setPhase('paused');
                music.current?.stop();
              }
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

/** «Solo audio»: nessuna animazione, il titolo, la scena e la frase che si sta ascoltando */
function AudioCover({ video, sceneIdx, cue, refLabel }: { video: VideoStory; sceneIdx: number; cue?: Cue; refLabel: string | null }) {
  const scene = video.scenes[sceneIdx];
  return (
    <div className="absolute inset-0 overflow-hidden bg-gradient-to-b from-[#1b2340] to-[#0d1224]">
      <SceneArt scene={scene.scene} className="absolute inset-0 h-full w-full opacity-20 blur-[3px]" />
      <div className="relative flex h-full flex-col items-center justify-center gap-[1.6cqw] px-[7%] text-center">
        <Headphones className="text-gold-soft" style={{ width: 'clamp(1.2rem, 5cqw, 2.2rem)', height: 'clamp(1.2rem, 5cqw, 2.2rem)' }} />
        <p className="font-semibold tracking-[0.2em] text-gold-soft uppercase" style={{ fontSize: 'clamp(0.6rem, 2cqw, 0.9rem)' }}>
          Solo audio · scena {sceneIdx + 1} di {video.scenes.length}
        </p>
        <p className="font-display leading-tight font-semibold text-white" style={{ fontSize: 'clamp(1.15rem, 5.2cqw, 2.4rem)' }}>
          {video.title}
        </p>
        {cue && !cue.title ? (
          <p key={cue.show} data-testid="video-caption" className={`caption-in max-w-[92%] text-white/90 ${scene.kind === 'word' || scene.kind === 'prayer' ? 'font-display italic' : ''}`} style={{ fontSize: 'clamp(0.8rem, 3.2cqw, 1.4rem)' }}>
            {cue.show}
            {scene.kind === 'word' && refLabel && <span className="mt-1 block font-sans text-[0.8em] font-semibold text-gold-soft not-italic">{refLabel} · Riveduta</span>}
          </p>
        ) : (
          <p className="text-white/75 italic" style={{ fontSize: 'clamp(0.8rem, 3cqw, 1.3rem)' }}>
            {video.tagline}
          </p>
        )}
      </div>
    </div>
  );
}

function VolumeSlider({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="grid grid-cols-[7.5rem_1fr_2.6rem] items-center gap-3 text-white/85">
      <span>{label}</span>
      <input
        type="range"
        min={0}
        max={100}
        step={5}
        value={Math.round(value * 100)}
        onChange={(e) => onChange(Number(e.currentTarget.value) / 100)}
        aria-label={`Volume: ${label.toLowerCase()}`}
        className="w-full accent-[var(--gold)]"
      />
      <span className="text-right text-xs text-white/60 tabular-nums">{Math.round(value * 100)}%</span>
    </label>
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
