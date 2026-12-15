import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

/** Foglio modale dal basso (stile mobile). */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title?: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);
  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label={title}>
      <button className="absolute inset-0 animate-fade-in bg-night/50 backdrop-blur-[2px]" aria-label="Chiudi" onClick={onClose} />
      <div className="relative max-h-[88dvh] w-full max-w-lg animate-sheet-up overflow-y-auto rounded-t-3xl border border-line bg-bg px-5 pt-3 pb-[calc(env(safe-area-inset-bottom)+1.25rem)] shadow-soft sm:rounded-3xl">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line sm:hidden" />
        <div className="mb-3 flex items-center justify-between gap-3">
          {title && <h2 className="title-display text-2xl">{title}</h2>}
          <button onClick={onClose} className="ml-auto rounded-full p-2 text-muted hover:bg-card-2" aria-label="Chiudi">
            <X className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
