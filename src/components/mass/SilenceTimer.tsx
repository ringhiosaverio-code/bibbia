import { useEffect, useState } from 'react';
import { prepareBell, ringBell } from '@/lib/bell';

const label = (s: number) => (s < 60 ? `${s} secondi` : s === 60 ? '1 minuto' : `${Math.floor(s / 60)} minuti`);
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const R = 26;
const LEN = 2 * Math.PI * R;

/** Tempo di silenzio: parte con un tocco e finisce con un rintocco. */
export function SilenceTimer({ text, seconds, active }: { text: string; seconds: number; active?: boolean }) {
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [left, setLeft] = useState(seconds);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (endsAt === null) return;
    const tick = () => {
      const s = Math.max(0, (endsAt - Date.now()) / 1000);
      setLeft(s);
      if (s === 0) {
        setEndsAt(null);
        setDone(true);
        ringBell();
        navigator.vibrate?.(60);
      }
    };
    const t = window.setInterval(tick, 200);
    return () => window.clearInterval(t);
  }, [endsAt]);

  const running = endsAt !== null;
  const start = () => {
    prepareBell();
    setDone(false);
    setLeft(seconds);
    setEndsAt(Date.now() + seconds * 1000);
  };
  const stop = () => {
    setEndsAt(null);
    setLeft(seconds);
  };
  return (
    <div className={`flex items-center gap-4 rounded-2xl border border-line bg-card-2 p-4 ${active ? 'tts-active' : ''}`}>
      <button onClick={running ? stop : start} className="relative grid size-16 shrink-0 place-items-center rounded-full" aria-label={running ? 'Interrompi il silenzio' : `Inizia ${label(seconds)} di silenzio`}>
        <svg viewBox="0 0 64 64" className="absolute inset-0 -rotate-90" aria-hidden="true">
          <circle cx="32" cy="32" r={R} fill="none" stroke="var(--line)" strokeWidth="3" />
          <circle cx="32" cy="32" r={R} fill="none" stroke="var(--lit)" strokeWidth="3" strokeLinecap="round" strokeDasharray={LEN} strokeDashoffset={LEN * (done ? 0 : 1 - (running ? left / seconds : 0))} className="transition-[stroke-dashoffset] duration-200 ease-linear" />
        </svg>
        <span className="font-display text-base font-semibold text-[var(--lit)] tabular-nums">{running ? clock(Math.ceil(left)) : done ? '✓' : clock(seconds)}</span>
      </button>
      <div className="min-w-0">
        <p className="text-[0.68rem] font-semibold tracking-[0.14em] text-[var(--lit)] uppercase">Silenzio</p>
        <p className="reading leading-relaxed italic">{text}</p>
        <p className="mt-1 text-xs text-muted" aria-live="polite">
          {running ? 'Un rintocco ti avvisa quando finisce.' : done ? 'Quando vuoi, vai avanti.' : `Tocca il cerchio per iniziare (${label(seconds)}).`}
        </p>
      </div>
    </div>
  );
}
