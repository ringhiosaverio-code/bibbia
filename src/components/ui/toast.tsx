import { create } from 'zustand';
import { Check, Info } from 'lucide-react';

interface Toast {
  id: number;
  text: string;
  kind: 'ok' | 'info';
}
interface ToastState {
  toasts: Toast[];
  push: (text: string, kind?: Toast['kind']) => void;
  remove: (id: number) => void;
}
let n = 0;
export const useToasts = create<ToastState>((set) => ({
  toasts: [],
  push: (text, kind = 'ok') => {
    const id = ++n;
    set((s) => ({ toasts: [...s.toasts.slice(-2), { id, text, kind }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 2600);
  },
  remove: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export const toast = (text: string, kind?: Toast['kind']) => useToasts.getState().push(text, kind);

export function Toaster() {
  const toasts = useToasts((s) => s.toasts);
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+0.75rem)] z-[80] flex flex-col items-center gap-2 px-4" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto flex max-w-md animate-fade-up items-center gap-2 rounded-full bg-night px-4 py-2.5 text-sm text-[#f3ebdd] shadow-soft dark:bg-card-2 dark:text-ink">
          {t.kind === 'ok' ? <Check className="size-4 text-gold-soft" /> : <Info className="size-4 text-gold-soft" />}
          {t.text}
        </div>
      ))}
    </div>
  );
}
