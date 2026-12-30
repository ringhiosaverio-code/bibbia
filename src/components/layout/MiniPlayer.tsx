import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { Pause, Play, SkipBack, SkipForward, Square, Volume2, X } from 'lucide-react';
import { Cover } from '@/components/listen/Cover';
import { FullPlayer } from '@/components/listen/FullPlayer';
import { useAudiobook } from '@/lib/audiobook';
import { useTts } from '@/lib/tts';

const BAR = 'fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+5.3rem)] z-50 px-3';
const PANEL = 'mx-auto flex max-w-md animate-fade-up items-center gap-1 rounded-[1.4rem] bg-night/95 py-2 pr-2 pl-3.5 text-white shadow-lift ring-1 ring-white/10 backdrop-blur-xl';

/** La barra dell'ascolto continuo («Ascolta»): toccandola si apre il lettore a tutto schermo. */
function BookBar() {
  const { queue, order, pos, status, time, duration, resume, pause, next, stop } = useAudiobook();
  const { pathname, search, hash, state } = useLocation();
  const navigate = useNavigate();
  // il lettore aperto è una voce della cronologia: «indietro» lo richiude
  const wanted = !!(state as { player?: boolean } | null)?.player;
  const active = !!queue && status !== 'idle';
  const closing = useRef(false);
  const close = () => {
    if (closing.current) return;
    closing.current = true;
    navigate(-1);
  };
  useEffect(() => {
    if (!wanted) closing.current = false;
    else if (!active) close();
  });
  if (!active) return null;
  const t = queue.tracks[order[pos]];
  const open = () => navigate({ pathname, search, hash }, { state: { player: true } });
  if (wanted) return <FullPlayer onClose={close} />;
  return (
    <div className={BAR}>
      <div className={`${PANEL} relative gap-2 overflow-hidden pl-2`}>
        <button onClick={open} className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-label={`Apri il lettore: ${t.title}`}>
          <Cover track={t} queue={queue} small />
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">{t.title}</span>
            <span className="block truncate text-[0.72rem] text-white/70">
              {pos + 1} di {queue.tracks.length} · {queue.title}
            </span>
          </span>
        </button>
        <button onClick={status === 'playing' ? pause : resume} className="rounded-full bg-gold-soft p-2.5 text-night" aria-label={status === 'playing' ? 'Pausa' : 'Riprendi'}>
          {status === 'playing' ? <Pause className="size-4 fill-current" /> : <Play className="size-4 fill-current" />}
        </button>
        <button onClick={next} className="rounded-full p-2 hover:bg-white/10" aria-label="Brano successivo">
          <SkipForward className="size-5" />
        </button>
        <button onClick={stop} className="rounded-full p-1.5 text-white/60 hover:bg-white/10" aria-label="Interrompi ascolto">
          <X className="size-4" />
        </button>
        <span aria-hidden className="absolute bottom-0 left-4 right-4 h-[2px] rounded-full bg-white/15">
          <span className="block h-full rounded-full bg-gold-soft" style={{ width: `${Math.min(100, (time / Math.max(1, duration)) * 100)}%` }} />
        </span>
      </div>
    </div>
  );
}

/** Lettore audio sempre visibile durante l'ascolto: si può navigare nell'app mentre si ascolta. */
export function MiniPlayer() {
  const { status, engine, title, index, segments, sourceId, list, listPos, pause, resume, stop, next, prev } = useTts();
  // i video-racconti hanno i loro comandi sullo schermo
  if (status === 'idle' || sourceId?.startsWith('video:')) return <BookBar />;
  return (
    <div className={BAR}>
      <div className={PANEL}>
        <Volume2 className="mr-1.5 size-5 shrink-0 text-gold-soft" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{title}</p>
          <p className="truncate text-[0.72rem] text-white/70">
            {list.length > 1 ? `Passo ${listPos + 1} di ${list.length}` : `Parte ${Math.min(index + 1, segments.length)} di ${segments.length}`} · {engine === 'recorded' ? 'voce registrata' : 'voce del dispositivo'}
          </p>
        </div>
        <button onClick={prev} className="rounded-full p-2 hover:bg-white/10" aria-label="Paragrafo precedente">
          <SkipBack className="size-4" />
        </button>
        {status === 'playing' ? (
          <button onClick={pause} className="rounded-full bg-gold-soft p-2.5 text-night" aria-label="Pausa">
            <Pause className="size-4" />
          </button>
        ) : (
          <button onClick={resume} className="rounded-full bg-gold-soft p-2.5 text-night" aria-label="Riprendi">
            <Play className="size-4" />
          </button>
        )}
        <button onClick={next} className="rounded-full p-2 hover:bg-white/10" aria-label="Paragrafo successivo">
          <SkipForward className="size-4" />
        </button>
        <button onClick={stop} className="rounded-full p-2 hover:bg-white/10" aria-label="Interrompi ascolto">
          <Square className="size-4" />
        </button>
      </div>
    </div>
  );
}
