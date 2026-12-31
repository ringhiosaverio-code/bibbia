import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Captions, CaptionsOff, Maximize, Play, RotateCcw, SkipForward } from 'lucide-react';
import { clock, type Cartoon } from '@/lib/cartoons';
import { useTts } from '@/lib/tts';
import { releaseCartoon, savedCartoon } from '@/lib/offlineCartoons';
import { CartoonSave } from './CartoonSave';
import { DEFAULT_VIDEO_PREFS, useUser } from '@/store/userStore';
import type { VideoLight } from '@/types/content';

type Stage = 'poster' | 'on' | 'ended' | 'error';

const key = (id: string) => `cartone:${id}`;

/** Punto in cui si era arrivati a guardare (solo per la sessione in corso). */
function resumeAt(id: string, duration: number): number {
  try {
    const t = Number(sessionStorage.getItem(key(id)));
    return t > 8 && t < duration - 12 ? t : 0;
  } catch {
    return 0;
  }
}

/**
 * Lettore dei cartoni animati: il video vero e proprio (MP4) con i comandi del telefono, locandina,
 * sottotitoli e, alla fine, l'episodio successivo.
 */
export function CartoonPlayer({ video, cartoon, next, onEnded }: { video: VideoLight; cartoon: Cartoon; next?: VideoLight; onEnded?: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [stage, setStage] = useState<Stage>('poster');
  const prefs = useUser((s) => s.settings.video) ?? DEFAULT_VIDEO_PREFS;
  const updateSettings = useUser((s) => s.updateSettings);
  const [resume, setResume] = useState(() => resumeAt(video.id, cartoon.duration));
  const subs = prefs.subs;

  // se il cartone è salvato sul telefono si guarda quella copia (anche senza rete)
  const [source, setSource] = useState(cartoon);
  useEffect(() => {
    let alive = true;
    let local: Cartoon | null = null;
    void savedCartoon(cartoon).then((c) => {
      if (!c) return;
      // non si cambia sorgente sotto i piedi a chi sta già guardando
      if (!alive || (ref.current && !ref.current.paused)) return releaseCartoon(c);
      local = c;
      setSource(c);
    });
    return () => {
      alive = false;
      if (local) releaseCartoon(local);
    };
  }, [cartoon]);

  // i sottotitoli seguono la preferenza, anche quando il video è già partito
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const apply = () => {
      for (const t of Array.from(el.textTracks)) t.mode = subs ? 'showing' : 'disabled';
    };
    apply();
    el.textTracks.addEventListener?.('addtrack', apply);
    el.addEventListener('loadedmetadata', apply);
    return () => {
      el.textTracks.removeEventListener?.('addtrack', apply);
      el.removeEventListener('loadedmetadata', apply);
    };
  }, [subs, source]);

  function play(from: number) {
    const el = ref.current;
    if (!el) return;
    if (useTts.getState().status !== 'idle') useTts.getState().stop(); // una voce alla volta
    setStage('on');
    if (el.error) el.load();
    if (Math.abs(el.currentTime - from) > 0.5) el.currentTime = from;
    el.play().catch((e: DOMException) => {
      // il telefono ha rifiutato l'avvio automatico: restano i comandi del video
      if (e.name !== 'NotAllowedError' && e.name !== 'AbortError') setStage('error');
    });
  }

  function fullscreen() {
    const el = ref.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (!el) return;
    if (el.requestFullscreen) void el.requestFullscreen().catch(() => el.webkitEnterFullscreen?.());
    else el.webkitEnterFullscreen?.();
  }

  return (
    <div>
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-night shadow-soft" data-cartoon={stage}>
        <video
          key={source.src}
          ref={ref}
          className="absolute inset-0 h-full w-full"
          poster={source.poster}
          preload="none"
          playsInline
          controls={stage === 'on'}
          onTimeUpdate={(e) => {
            try {
              sessionStorage.setItem(key(video.id), String(Math.floor(e.currentTarget.currentTime)));
            } catch {
              /* memoria non disponibile: si riparte dall'inizio */
            }
          }}
          onEnded={() => {
            try {
              sessionStorage.removeItem(key(video.id));
            } catch {
              /* nulla da togliere */
            }
            setResume(0);
            if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
            setStage('ended');
            onEnded?.();
          }}
          onError={() => stage === 'on' && setStage('error')}
          aria-label={`Cartone animato: ${video.title}`}
        >
          <source src={source.src} type="video/mp4" />
          <track kind="subtitles" src={source.subtitles} srcLang="it" label="Italiano" default={subs} />
        </video>

        {stage === 'poster' && (
          <button onClick={() => play(resume)} className="group absolute inset-0 grid place-items-center bg-gradient-to-t from-black/60 via-black/10 to-transparent" aria-label={`Guarda episodio: ${video.title}`}>
            <span className="grid size-16 place-items-center rounded-full bg-white/92 text-night shadow-soft transition group-hover:scale-105">
              <Play className="ml-1 size-7 fill-current" />
            </span>
            <span className="absolute inset-x-4 bottom-3 flex items-center justify-between text-sm font-medium text-white">
              <span>{resume ? `Riprendi da ${clock(resume)}` : 'Guarda episodio'}</span>
              <span className="rounded-md bg-black/55 px-1.5 py-0.5 text-[0.78rem]">{clock(cartoon.duration)}</span>
            </span>
          </button>
        )}

        {stage === 'ended' && (
          <div className="absolute inset-0 grid place-items-center bg-night/80 p-4 text-center text-white">
            <div className="grid gap-2.5">
              <p className="font-display text-[1.05rem] font-semibold">Fine dell'episodio</p>
              <div className="flex flex-wrap justify-center gap-2">
                <button onClick={() => play(0)} className="inline-flex items-center gap-1.5 rounded-full border border-white/40 px-4 py-2 text-sm font-medium">
                  <RotateCcw className="size-4" />
                  Rivedi
                </button>
                {next && (
                  <Link to={`/video/${next.id}`} className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-medium text-night">
                    <SkipForward className="size-4" />
                    {next.title}
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}

        {stage === 'error' && (
          <div className="absolute inset-0 grid place-items-center bg-night/85 p-4 text-center text-white" role="alert">
            <div>
              <p className="text-sm">{navigator.onLine ? 'Non è stato possibile caricare il cartone.' : 'Per vedere il cartone serve la connessione a Internet.'}</p>
              <button onClick={() => play(resume)} className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-medium text-night">
                <RotateCcw className="size-4" />
                Riprova
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {stage === 'poster' && (
          <button onClick={() => play(resume)} className="btn-primary">
            <Play className="size-4 fill-current" />
            {resume ? 'Riprendi episodio' : 'Guarda episodio'}
          </button>
        )}
        <button onClick={() => updateSettings({ video: { ...prefs, subs: !subs } })} className="chip" aria-pressed={subs}>
          {subs ? <Captions className="size-4" /> : <CaptionsOff className="size-4" />}
          Sottotitoli: {subs ? 'sì' : 'no'}
        </button>
        <CartoonSave cartoon={cartoon} />
        {stage === 'on' && (
          <button onClick={fullscreen} className="chip">
            <Maximize className="size-4" />
            Schermo intero
          </button>
        )}
      </div>
    </div>
  );
}
