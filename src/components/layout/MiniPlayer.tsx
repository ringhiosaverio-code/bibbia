import { Headphones, Pause, Play, SkipBack, SkipForward, Square, Volume2 } from 'lucide-react';
import { Link } from 'react-router';
import { useAudiobook } from '@/lib/audiobook';
import { useTts } from '@/lib/tts';

const BAR = 'fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+5.3rem)] z-50 px-3';
const PANEL = 'mx-auto flex max-w-md animate-fade-up items-center gap-1 rounded-[1.4rem] bg-night/95 py-2 pr-2 pl-3.5 text-white shadow-lift ring-1 ring-white/10 backdrop-blur-xl';

/** Barra dell'ascolto continuo («Ascolta»): il titolo porta alla pagina con tutti i comandi. */
function BookBar() {
  const { queue, order, pos, status, resume, pause, next, prev, stop } = useAudiobook();
  if (!queue || status === 'idle') return null;
  return (
    <div className={BAR}>
      <div className={PANEL}>
        <Headphones className="mr-1.5 size-5 shrink-0 text-gold-soft" />
        <Link to="/ascolta" className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{queue.tracks[order[pos]].title}</p>
          <p className="truncate text-[0.72rem] text-white/70">
            {pos + 1} di {queue.tracks.length} · {queue.title}
          </p>
        </Link>
        <button onClick={prev} className="rounded-full p-2 hover:bg-white/10" aria-label="Brano precedente">
          <SkipBack className="size-4" />
        </button>
        <button onClick={status === 'playing' ? pause : resume} className="rounded-full bg-gold-soft p-2.5 text-night" aria-label={status === 'playing' ? 'Pausa' : 'Riprendi'}>
          {status === 'playing' ? <Pause className="size-4" /> : <Play className="size-4" />}
        </button>
        <button onClick={next} className="rounded-full p-2 hover:bg-white/10" aria-label="Brano successivo">
          <SkipForward className="size-4" />
        </button>
        <button onClick={stop} className="rounded-full p-2 hover:bg-white/10" aria-label="Interrompi ascolto">
          <Square className="size-4" />
        </button>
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
