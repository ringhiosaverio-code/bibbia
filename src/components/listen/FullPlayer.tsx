import { useEffect, useRef, useState, type CSSProperties, type TouchEvent } from 'react';
import { useNavigate } from 'react-router';
import { ChevronDown, FileText, ListMusic, Moon, Pause, Play, Repeat, Shuffle, SkipBack, SkipForward, Square } from 'lucide-react';
import { RATES, useAudiobook } from '@/lib/audiobook';
import { clock } from '@/lib/cartoons';
import { Cover, tint } from './Cover';

const TIMERS = [10, 20, 30, 60] as const;
const pill = 'inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[0.82rem] font-semibold';

/** Il lettore a tutto schermo: si apre toccando la barra in basso e si chiude con la freccia, con «indietro» o trascinandolo giù. */
export function FullPlayer({ onClose }: { onClose: () => void }) {
  const { queue, order, pos, status, time, duration, shuffle, repeat, rate, sleep, resume, pause, next, prev, stop, seek, jumpTo, setShuffle, setRepeat, setRate, setSleep } = useAudiobook();
  const navigate = useNavigate();
  const [timers, setTimers] = useState(false);
  const [pull, setPull] = useState(0);
  const from = useRef<number | null>(null);
  const box = useRef<HTMLElement>(null);
  const queueBox = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    box.current?.focus();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && close.current();
    window.addEventListener('keydown', key);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener('keydown', key);
    };
  }, []);

  if (!queue) return null;
  const t = queue.tracks[order[pos]];
  const playing = status === 'playing';
  const [a, b] = tint(queue.section);
  const nexts = order.slice(pos + 1, pos + 31);
  const sleepLabel = sleep === 'track' ? 'Fine brano' : sleep ? `${Math.max(1, Math.ceil((sleep.until - Date.now()) / 60000))} min` : 'Timer';
  const on = (active: boolean) => `relative grid size-12 place-items-center rounded-full ${active ? 'text-gold-soft after:absolute after:bottom-1 after:size-1 after:rounded-full after:bg-gold-soft' : 'text-white/70'}`;

  const touch = {
    onTouchStart: (e: TouchEvent) => {
      from.current = box.current?.scrollTop ? null : e.touches[0].clientY;
    },
    onTouchMove: (e: TouchEvent) => {
      if (from.current !== null) setPull(e.touches[0].clientY - from.current);
    },
    onTouchEnd: () => {
      from.current = null;
      if (pull > 110) onClose();
      else if (pull < -60) queueBox.current?.scrollIntoView({ behavior: 'smooth' });
      setPull(0);
    },
  };

  return (
    <section
      ref={box}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Ora in ascolto"
      className="fixed inset-0 z-[60] animate-sheet-up overflow-y-auto overscroll-contain text-white outline-none"
      style={{ background: `linear-gradient(180deg, ${a} 0%, ${b} 45%, #0b1020 100%)`, transform: pull > 0 ? `translateY(${pull}px)` : undefined }}
    >
      <div className="mx-auto flex min-h-full max-w-md flex-col px-6 pt-[calc(env(safe-area-inset-top)+0.6rem)] pb-4">
        <div {...touch} className="touch-none">
          <header className="flex items-center gap-3">
            <button onClick={onClose} className="-ml-2 rounded-full p-2 hover:bg-white/10" aria-label="Chiudi il lettore">
              <ChevronDown className="size-7" />
            </button>
            <p className="min-w-0 flex-1 text-center">
              <span className="block text-[0.65rem] font-semibold tracking-[0.18em] text-white/60 uppercase">In ascolto da</span>
              <span className="block truncate text-sm font-semibold">{queue.title}</span>
            </p>
            <button onClick={() => queueBox.current?.scrollIntoView({ behavior: 'smooth' })} className="-mr-2 rounded-full p-2 hover:bg-white/10" aria-label="Brani in coda">
              <ListMusic className="size-6" />
            </button>
          </header>
          <div className={`mx-auto mt-5 w-[min(100%,42dvh)] transition-transform duration-700 ${playing ? 'scale-100' : 'scale-90 opacity-90'}`}>
            <Cover track={t} queue={queue} />
          </div>
        </div>

        <div className="mt-auto pt-6">
          <h2 className="line-clamp-2 font-display text-[1.45rem] leading-snug font-bold">{t.title}</h2>
          <p className="mt-0.5 truncate text-sm text-white/65">
            {[t.kicker === queue.title ? '' : t.kicker, `${pos + 1} di ${queue.tracks.length}`].filter(Boolean).join(' · ')}
          </p>
          <input
            type="range"
            min={0}
            max={Math.max(1, Math.floor(duration))}
            value={Math.floor(time)}
            onChange={(e) => seek(Number(e.target.value))}
            aria-label="Posizione nel brano"
            className="barra-audio mt-4"
            style={{ '--p': `${Math.min(100, (time / Math.max(1, duration)) * 100)}%` } as CSSProperties}
          />
          <div className="flex justify-between text-[0.72rem] tabular-nums text-white/60">
            <span>{clock(time)}</span>
            <span>-{clock(Math.max(0, duration - time))}</span>
          </div>

          <div className="mt-2 flex items-center justify-between">
            <button onClick={() => setShuffle(!shuffle)} className={on(shuffle)} aria-pressed={shuffle} aria-label="Casuale">
              <Shuffle className="size-5" />
            </button>
            <button onClick={prev} className="rounded-full p-3 hover:bg-white/10" aria-label="Brano precedente">
              <SkipBack className="size-8 fill-current" />
            </button>
            <button onClick={playing ? pause : resume} className="grid size-[4.6rem] place-items-center rounded-full bg-white text-night shadow-lift active:scale-95" aria-label={playing ? 'Pausa' : 'Riprendi'}>
              {playing ? <Pause className="size-8 fill-current" /> : <Play className="ml-1 size-8 fill-current" />}
            </button>
            <button onClick={next} className="rounded-full p-3 hover:bg-white/10" aria-label="Brano successivo">
              <SkipForward className="size-8 fill-current" />
            </button>
            <button onClick={() => setRepeat(!repeat)} className={on(repeat)} aria-pressed={repeat} aria-label="Ripeti la raccolta">
              <Repeat className="size-5" />
            </button>
          </div>

          <div className="mt-4 flex items-center justify-between gap-2">
            <button onClick={() => setRate(RATES[(RATES.indexOf(rate) + 1) % RATES.length])} className={`${pill} bg-white/10 tabular-nums`} aria-label={`Velocità ${String(rate).replace('.', ',')}: cambia`}>
              {String(rate).replace('.', ',')}×
            </button>
            <button onClick={() => setTimers(!timers)} className={`${pill} ${sleep ? 'bg-gold-soft text-night' : 'bg-white/10'}`} aria-expanded={timers} aria-label="Timer per addormentarsi">
              <Moon className="size-4" /> {sleepLabel}
            </button>
            <button onClick={() => navigate(t.href, { replace: true })} className={`${pill} bg-white/10`}>
              <FileText className="size-4" /> Testo
            </button>
            <button
              onClick={() => {
                onClose();
                stop();
              }}
              className={`${pill} bg-white/10`}
              aria-label="Interrompi ascolto"
            >
              <Square className="size-4" />
            </button>
          </div>
          {timers && (
            <div className="mt-3 flex flex-wrap justify-center gap-2" role="group" aria-label="Spegni dopo">
              {[...TIMERS, 'track' as const, null].map((v) => (
                <button
                  key={String(v)}
                  onClick={() => {
                    setSleep(v);
                    setTimers(false);
                  }}
                  className="rounded-full bg-white/10 px-3.5 py-1.5 text-[0.8rem] font-semibold"
                >
                  {v === null ? 'Spento' : v === 'track' ? 'Fine brano' : `${v} min`}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div ref={queueBox} className="mx-auto max-w-md px-4 pb-[calc(env(safe-area-inset-bottom)+2rem)]">
        <div className="rounded-3xl bg-white/[0.07] p-3">
          <h3 className="px-2 pb-1 text-sm font-bold">{nexts.length ? 'Prossimi in coda' : 'Questo è l’ultimo brano'}</h3>
          <ol>
            {nexts.map((n, i) => (
              <li key={n}>
                <button onClick={() => jumpTo(pos + 1 + i)} className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-white/10">
                  <Cover track={queue.tracks[n]} queue={queue} small />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[0.9rem] font-medium">{queue.tracks[n].title}</span>
                    <span className="block truncate text-[0.72rem] text-white/55">{queue.tracks[n].kicker}</span>
                  </span>
                  <span className="text-[0.72rem] tabular-nums text-white/55">{clock(queue.tracks[n].duration)}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
