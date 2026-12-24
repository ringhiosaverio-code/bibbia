import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, List, Pause, Play, X } from 'lucide-react';
import { MassStepBlocks } from './MassBlocks';
import { Sheet } from '@/components/ui/Sheet';
import { PART_TITLE } from '@/lib/mass';
import type { Verses } from '@/lib/massListen';
import type { Celebration, MassStep, Posture } from '@/types/liturgy';

/** Schermo acceso durante la preghiera, dove il browser lo permette. */
function useWakeLock() {
  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    let alive = true;
    const ask = () => {
      if (document.visibilityState !== 'visible') return;
      navigator.wakeLock
        ?.request('screen')
        .then((l) => (alive ? (lock = l) : void l.release()))
        .catch(() => {});
    };
    ask();
    document.addEventListener('visibilitychange', ask);
    return () => {
      alive = false;
      document.removeEventListener('visibilitychange', ask);
      void lock?.release().catch(() => {});
    };
  }, []);
}

function PostureChip({ posture }: { posture: Posture }) {
  return <span className="rounded-full border border-[var(--lit)]/40 px-2.5 py-0.5 text-[0.7rem] font-medium text-[var(--lit)]">{posture}</span>;
}

/** Celebrazione guidata a schermo intero: un passo alla volta, come seguendo la Messa. */
export function GuidedMass({
  c,
  steps,
  verses,
  index,
  active,
  playing,
  onIndex,
  onListen,
  onClose,
  onFinish,
}: {
  c: Celebration;
  steps: MassStep[];
  verses: Verses;
  index: number;
  /** paragrafo in lettura nel passo corrente */
  active: string | null;
  playing: boolean;
  onIndex: (i: number) => void;
  onListen: () => void;
  onClose: () => void;
  onFinish: () => void;
}) {
  const step = steps[index];
  const last = index === steps.length - 1;
  const body = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [menu, setMenu] = useState(false);
  useWakeLock();

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    body.current?.scrollTo({ top: 0 });
  }, [index]);

  // il paragrafo in lettura resta sempre in vista
  useEffect(() => {
    if (!active) return;
    body.current?.querySelector('.tts-active')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [active, index]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.closest('textarea, input')) return;
      if (menu) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && !last) onIndex(index + 1);
      if (e.key === 'ArrowLeft' && index > 0) onIndex(index - 1);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [index, last, menu, onClose, onIndex]);

  return createPortal(
    <div className={`lit-${c.color} fixed inset-0 z-[60] flex animate-fade-in flex-col bg-bg text-ink`} role="dialog" aria-modal="true" aria-label={`${c.name}: celebrazione passo passo`}>
      <header className="safe-top border-b border-line/70">
        <div className="mx-auto flex max-w-2xl items-center gap-1 px-2 py-2">
          <button onClick={onClose} className="rounded-full p-2 text-ink hover:bg-card-2" aria-label="Chiudi la celebrazione guidata">
            <X className="size-6" />
          </button>
          <div className="min-w-0 flex-1 text-center">
            <p className="truncate font-display text-base leading-tight font-semibold">{c.name}</p>
            <p className="text-xs text-muted">
              Passo {index + 1} di {steps.length}
            </p>
          </div>
          <button onClick={() => setMenu(true)} className="rounded-full p-2 text-ink hover:bg-card-2" aria-label="Indice della celebrazione">
            <List className="size-6" />
          </button>
        </div>
        <div className="mx-auto flex max-w-2xl gap-[3px] px-4 pb-2" aria-hidden="true">
          {steps.map((s, i) => (
            <span key={s.id} className={`h-1 flex-1 rounded-full transition-colors ${i > 0 && steps[i - 1].part !== s.part ? 'ml-1.5' : ''} ${i <= index ? 'bg-[var(--lit)]' : 'bg-line'}`} />
          ))}
        </div>
      </header>

      <div
        ref={body}
        className="flex-1 overflow-y-auto overscroll-contain"
        onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
        onTouchEnd={(e) => {
          const from = touch.current;
          touch.current = null;
          // il bordo sinistro resta al gesto "indietro" del telefono
          if (!from || from.x < 28) return;
          const dx = e.changedTouches[0].clientX - from.x;
          const dy = e.changedTouches[0].clientY - from.y;
          if (Math.abs(dx) < 80 || Math.abs(dy) > 60) return;
          if (dx < 0 && !last) onIndex(index + 1);
          if (dx > 0 && index > 0) onIndex(index - 1);
        }}
      >
        <article key={step.id} className="mx-auto max-w-2xl animate-fade-up px-5 pt-6 pb-10">
          <div className="mb-5 text-center">
            <p className="text-[0.7rem] font-semibold tracking-[0.16em] text-[var(--lit)] uppercase">{PART_TITLE[step.part]}</p>
            <h2 className={`title-display mt-1 mb-2 text-[1.55rem] leading-tight ${active === 'titolo' ? 'tts-active' : ''}`}>{step.title}</h2>
            {step.posture && <PostureChip posture={step.posture} />}
          </div>
          <MassStepBlocks step={step} verses={verses} massKey={c.key} active={active} />
        </article>
      </div>

      <footer className="safe-bottom border-t border-line/70 bg-bg/95">
        <div className="mx-auto flex max-w-2xl items-center gap-2 px-4 py-3">
          <button onClick={() => onIndex(index - 1)} disabled={index === 0} className="btn-ghost flex-1">
            <ChevronLeft className="size-4" />
            Indietro
          </button>
          <button onClick={onListen} className="grid size-12 shrink-0 place-items-center rounded-full bg-[var(--lit-bg)] text-[var(--lit)]" aria-label={playing ? "Metti in pausa l'ascolto" : 'Ascolta da qui'}>
            {playing ? <Pause className="size-5" /> : <Play className="size-5" />}
          </button>
          <button onClick={() => (last ? onFinish() : onIndex(index + 1))} className="btn-primary flex-1">
            {last ? 'Concludi' : 'Avanti'}
            {!last && <ChevronRight className="size-4" />}
          </button>
        </div>
      </footer>

      <Sheet open={menu} onClose={() => setMenu(false)} title="Indice">
        <ol className={`lit-${c.color} space-y-0.5`}>
          {steps.map((s, i) => (
            <li key={s.id}>
              {(i === 0 || steps[i - 1].part !== s.part) && <p className="mt-3 mb-1 text-[0.7rem] font-semibold tracking-[0.14em] text-[var(--lit)] uppercase">{PART_TITLE[s.part]}</p>}
              <button
                onClick={() => {
                  setMenu(false);
                  onIndex(i);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm ${i === index ? 'bg-[var(--lit-bg)] font-semibold text-ink' : 'text-ink-soft hover:bg-card-2'}`}
                aria-current={i === index ? 'step' : undefined}
              >
                <span className="w-5 shrink-0 text-xs text-muted tabular-nums">{i + 1}</span>
                {s.title}
              </button>
            </li>
          ))}
        </ol>
      </Sheet>
    </div>,
    document.body,
  );
}
