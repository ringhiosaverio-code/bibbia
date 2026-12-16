import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { Link, useParams } from 'react-router';
import { BookOpen, ChevronRight, Captions, CaptionsOff, Info, LifeBuoy, ListVideo, Maximize, Minimize, Pause, Play, RotateCcw, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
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
import { ttsSupported, useTts } from '@/lib/tts';
import { KIND_LABEL, sceneDuration, sceneMotion, sceneNarration, sceneRefLabel, sceneText, videoMinutes } from '@/lib/video';
import { useUser } from '@/store/userStore';
import type { VideoStory } from '@/types/content';

type Phase = 'ready' | 'playing' | 'paused' | 'ended';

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
            Video-racconto animato · circa {videoMinutes(video)} min · {formatPassage(video.passage)}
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
            Video-racconto creato dall'app: illustrazioni originali, sottotitoli e narrazione con la voce sintetica del dispositivo (si cambia in{' '}
            <Link to="/profilo/impostazioni" className="font-medium text-gold">
              Impostazioni
            </Link>
            ). Solo le scene «Testo biblico · Riveduta» sono citazioni della Bibbia; il resto è racconto semplice, riflessione o preghiera.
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

function Player({ video }: { video: VideoStory }) {
  const sourceId = `video:${video.id}`;
  const scenes = video.scenes;
  const last = scenes.length - 1;
  const rate = useUser((s) => s.settings.ttsRate);
  const canSpeak = useMemo(() => ttsSupported(), []);

  const [voice, setVoice] = useState(canSpeak);
  const [subs, setSubs] = useState(true);
  const [phase, setPhase] = useState<Phase>('ready');
  const [idx, setIdx] = useState(0);
  const [run, setRun] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [layers, setLayers] = useState([{ i: 0, k: 0 }]);
  const [isFs, setIsFs] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  /** true mentre aspettiamo che la voce legga questo video (per riconoscere la fine naturale) */
  const expecting = useRef(false);
  const idxRef = useRef(0);
  idxRef.current = idx;

  const segments = useMemo(() => scenes.map((s, i) => ({ id: String(i), text: sceneNarration(s, video, i) })), [scenes, video]);
  const durations = useMemo(() => scenes.map((s) => sceneDuration(s, voice ? rate : 1)), [scenes, voice, rate]);

  const show = useCallback((i: number) => {
    setIdx(i);
    setRun((r) => r + 1);
    setElapsed(0);
  }, []);

  const speakFrom = useCallback(
    (i: number) => {
      expecting.current = true;
      setElapsed(0);
      useTts.getState().play(sourceId, video.title, segments, i);
    },
    [sourceId, video.title, segments],
  );

  const silenceVoice = useCallback(() => {
    expecting.current = false;
    const t = useTts.getState();
    if (t.sourceId === sourceId) t.stop();
  }, [sourceId]);

  const fallbackToSubtitles = useCallback(
    (msg: string) => {
      silenceVoice();
      setVoice(false);
      setSubs(true);
      setElapsed(0);
      toast(msg, 'info');
    },
    [silenceVoice],
  );

  // Dissolvenza: la scena precedente resta sotto finché la nuova non è comparsa.
  useEffect(() => {
    setLayers((ls) => (ls[ls.length - 1]?.k === run ? ls : [...ls.slice(-1), { i: idx, k: run }]));
    const t = window.setTimeout(() => setLayers((ls) => ls.slice(-1)), 1000);
    return () => window.clearTimeout(t);
  }, [run, idx]);

  // Orologio del video: fa avanzare la barra e, senza voce, cambia scena dopo il tempo di lettura.
  useEffect(() => {
    if (phase !== 'playing') return;
    let prev = performance.now();
    const t = window.setInterval(() => {
      const now = performance.now();
      setElapsed((e) => e + (now - prev));
      prev = now;
    }, 200);
    return () => window.clearInterval(t);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'playing') return;
    if (!voice) {
      if (elapsed >= durations[idx]) {
        if (idx < last) show(idx + 1);
        else setPhase('ended');
      }
    } else if (elapsed > durations[idx] * 3 + 8000) {
      // la voce del dispositivo si è bloccata: il video continua con i sottotitoli
      fallbackToSubtitles('La voce del dispositivo non risponde: il video continua con i sottotitoli.');
    }
  }, [elapsed, phase, voice, idx, durations, last, show, fallbackToSubtitles]);

  // Con la voce, la scena segue il paragrafo letto; alla fine della lettura il video termina.
  const ttsStatus = useTts((s) => s.status);
  const ttsSource = useTts((s) => s.sourceId);
  const ttsIndex = useTts((s) => s.index);
  const ttsError = useTts((s) => s.error);
  useEffect(() => {
    if (!voice) return;
    if (ttsSource === sourceId && ttsStatus !== 'idle') {
      if (ttsIndex !== idxRef.current) show(ttsIndex);
      return;
    }
    if (ttsStatus === 'idle' && expecting.current) {
      expecting.current = false;
      if (ttsError) fallbackToSubtitles('La voce non è disponibile: il video continua con i sottotitoli.');
      else setPhase('ended');
    }
  }, [ttsStatus, ttsSource, ttsIndex, ttsError, voice, sourceId, show, fallbackToSubtitles]);

  // Uscendo dalla pagina la voce si ferma.
  useEffect(
    () => () => {
      expecting.current = false;
      const t = useTts.getState();
      if (t.sourceId === sourceId) t.stop();
    },
    [sourceId],
  );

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

  const fsEnabled = typeof document !== 'undefined' && !!document.fullscreenEnabled;
  useEffect(() => {
    const on = () => setIsFs(!!boxRef.current && document.fullscreenElement === boxRef.current);
    document.addEventListener('fullscreenchange', on);
    return () => document.removeEventListener('fullscreenchange', on);
  }, []);
  const toggleFs = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else boxRef.current?.requestFullscreen().catch(() => toast('Lo schermo intero non è disponibile', 'info'));
  };

  const play = () => {
    if (phase === 'ended') {
      show(0);
      if (voice) speakFrom(0);
      setPhase('playing');
      return;
    }
    if (voice) {
      const t = useTts.getState();
      if (phase === 'paused' && t.sourceId === sourceId && t.status === 'paused') {
        expecting.current = true;
        t.resume();
      } else speakFrom(idx);
    }
    setPhase('playing');
  };

  const pause = () => {
    if (voice) {
      const t = useTts.getState();
      if (t.sourceId === sourceId) t.pause();
    }
    setPhase('paused');
  };

  const end = () => {
    silenceVoice();
    setPhase('ended');
  };

  const goTo = (i: number) => {
    if (i > last) return end();
    const target = Math.max(0, i);
    show(target);
    if (phase === 'playing') {
      if (voice) speakFrom(target);
    } else {
      silenceVoice();
      setPhase('paused');
    }
  };

  const toggle = () => (phase === 'playing' ? pause() : play());

  const toggleVoice = () => {
    if (!voice && !canSpeak) {
      toast('La voce non è disponibile su questo browser: il video usa i sottotitoli', 'info');
      return;
    }
    const next = !voice;
    setVoice(next);
    setElapsed(0);
    if (!next) {
      silenceVoice();
      setSubs(true);
    } else if (phase === 'playing') speakFrom(idx);
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === ' ' || e.key === 'k') {
      e.preventDefault();
      toggle();
    } else if (e.key === 'ArrowRight') goTo(idx + 1);
    else if (e.key === 'ArrowLeft') goTo(idx - 1);
    else if (e.key === 'f' && fsEnabled) toggleFs();
  };

  const scene = scenes[idx];
  const text = sceneText(scene);
  const refLabel = sceneRefLabel(scene);
  const pct = phase === 'ended' ? 100 : Math.min(voice ? 96 : 100, (elapsed / durations[idx]) * 100);
  const nextVideo = VIDEOS[(VIDEOS.findIndex((v) => v.id === video.id) + 1) % VIDEOS.length];

  return (
    <>
      <div
        ref={boxRef}
        tabIndex={0}
        onKeyDown={onKey}
        role="region"
        aria-label={`Video-racconto: ${video.title}`}
        className={`scroll-mt-20 overflow-hidden bg-[#0d1224] text-[#f3ebdd] shadow-soft outline-none focus-visible:ring-2 focus-visible:ring-gold-soft ${isFs ? 'flex h-full flex-col' : 'rounded-3xl'}`}
      >
        {/* Schermo */}
        <div className={`relative overflow-hidden ${isFs ? 'min-h-0 flex-1' : 'aspect-video'} ${phase === 'playing' ? '' : 'kb-paused'}`}>
          {layers.map((l, j) => (
            <div key={l.k} className={`absolute inset-0 ${j > 0 ? 'scene-in' : ''}`}>
              <div className={`kb kb-${sceneMotion(scenes[l.i], l.i)} h-full w-full`} style={{ '--kb-dur': `${durations[l.i] + 1500}ms` } as CSSProperties}>
                <SceneArt scene={scenes[l.i].scene} className="block h-full w-full" />
              </div>
            </div>
          ))}

          {/* tocco sullo schermo = play/pausa */}
          {(phase === 'playing' || phase === 'paused') && <button className="absolute inset-0 cursor-pointer" onClick={toggle} aria-label={phase === 'playing' ? 'Pausa' : 'Riproduci'} tabIndex={-1} />}

          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2.5">
            <span className="rounded-full bg-black/55 px-2.5 py-1 text-[0.68rem] font-semibold tracking-wide text-white uppercase backdrop-blur-sm">{KIND_LABEL[scene.kind]}</span>
            <span className="rounded-full bg-black/55 px-2 py-1 text-[0.68rem] font-medium text-white tabular-nums backdrop-blur-sm">
              {idx + 1}/{scenes.length}
            </span>
          </div>

          {scene.kind === 'intro' && phase !== 'ready' && (
            <div key={`t${run}`} className="caption-in pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-4 pt-10 pb-3">
              <p className="font-display text-2xl leading-tight font-semibold text-white sm:text-3xl">{video.title}</p>
              <p className="text-sm text-white/80">{video.tagline}</p>
            </div>
          )}

          {phase === 'ready' && (
            <button onClick={play} className="absolute inset-0 flex flex-col items-center justify-end bg-gradient-to-t from-black/75 via-black/25 to-black/10 p-4 text-center">
              <span className="mb-auto" />
              <span className="grid size-16 place-items-center rounded-full bg-white/95 text-night shadow-soft">
                <Play className="ml-1 size-7 fill-current" />
              </span>
              <span className="mt-auto pt-3">
                <span className="block font-display text-2xl leading-tight font-semibold text-white">{video.title}</span>
                <span className="block text-sm text-white/80">
                  Guarda · circa {videoMinutes(video)} min · {canSpeak ? 'con voce e sottotitoli' : 'con sottotitoli'}
                </span>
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

        {/* Avanzamento: un segmento per scena */}
        <div className="flex gap-1 px-3 pt-2.5" aria-hidden="true">
          {scenes.map((_, i) => (
            <button key={i} tabIndex={-1} onClick={() => goTo(i)} className="flex-1 py-1.5">
              <span className="block h-1 overflow-hidden rounded-full bg-white/20">
                <span className="block h-full rounded-full bg-gold-soft transition-[width] duration-200 ease-linear" style={{ width: `${i < idx ? 100 : i === idx ? pct : 0}%` }} />
              </span>
            </button>
          ))}
        </div>

        {/* Sottotitoli */}
        <div className={`px-4 pt-1 pb-3 sm:px-5 ${isFs ? 'min-h-[7rem]' : 'min-h-[9.5rem]'}`}>
          {subs ? (
            <div key={run} className="caption-in" data-testid="video-caption">
              {scene.kind === 'word' ? (
                <>
                  <p className="font-display text-[1.18rem] leading-snug text-[#f8f0df] italic">{text}</p>
                  {refLabel && scene.ref && (
                    <Link to={readerHref(scene.ref)} className="mt-1.5 inline-block text-sm font-semibold text-gold-soft hover:underline">
                      {refLabel} · Riveduta
                    </Link>
                  )}
                </>
              ) : (
                <p className={scene.kind === 'prayer' ? 'font-display text-[1.15rem] leading-snug italic' : 'text-[1.02rem] leading-relaxed'}>{text}</p>
              )}
            </div>
          ) : (
            <p className="pt-2 text-sm text-white/50">Sottotitoli nascosti</p>
          )}
        </div>

        {/* Comandi */}
        <div className="flex items-center gap-1 border-t border-white/10 px-2 py-2">
          <CtrlButton label="Scena precedente" onClick={() => goTo(idx - 1)} disabled={idx === 0}>
            <SkipBack className="size-5" />
          </CtrlButton>
          <button onClick={toggle} className="grid size-11 place-items-center rounded-full bg-gold-soft text-night transition hover:brightness-105" aria-label={phase === 'playing' ? 'Pausa' : 'Riproduci'}>
            {phase === 'playing' ? <Pause className="size-5 fill-current" /> : <Play className="ml-0.5 size-5 fill-current" />}
          </button>
          <CtrlButton label="Scena successiva" onClick={() => goTo(idx + 1)}>
            <SkipForward className="size-5" />
          </CtrlButton>
          <span className="ml-1 hidden text-xs text-white/60 tabular-nums sm:inline">
            Scena {idx + 1} di {scenes.length}
          </span>
          <span className="flex-1" />
          <CtrlButton label={voice ? 'Disattiva la voce' : 'Attiva la voce'} pressed={voice} onClick={toggleVoice}>
            {voice ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
          </CtrlButton>
          <CtrlButton label={subs ? 'Nascondi i sottotitoli' : 'Mostra i sottotitoli'} pressed={subs} onClick={() => setSubs((s) => !s)}>
            {subs ? <Captions className="size-5" /> : <CaptionsOff className="size-5" />}
          </CtrlButton>
          {fsEnabled && (
            <CtrlButton label={isFs ? 'Esci dallo schermo intero' : 'Schermo intero'} onClick={toggleFs}>
              {isFs ? <Minimize className="size-5" /> : <Maximize className="size-5" />}
            </CtrlButton>
          )}
        </div>
      </div>
      {!canSpeak && <p className="mt-2 px-1 text-xs text-muted">Su questo browser la voce sintetica non è disponibile: il video scorre da solo con i sottotitoli.</p>}

      <Section eyebrow="Il testo del video" title="Trascrizione">
        <ol className="space-y-2">
          {scenes.map((s, i) => {
            const ref = sceneRefLabel(s);
            return (
              <li key={i}>
                <button
                  onClick={() => {
                    goTo(i);
                    boxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  aria-current={i === idx ? 'step' : undefined}
                  className={`w-full rounded-2xl border p-3 text-left transition ${i === idx ? 'border-gold-soft bg-gold-bg/60' : 'border-line bg-card hover:border-gold-soft'}`}
                >
                  <span className="eyebrow">
                    {i + 1}. {KIND_LABEL[s.kind]}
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
