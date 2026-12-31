import { useEffect, useState } from 'react';
import { Check, Download, Trash2 } from 'lucide-react';
import { canSave, removeCartoon, saveCartoon, savedState, type SavedState } from '@/lib/offlineCartoons';
import { toast } from '@/components/ui/toast';
import type { Cartoon } from '@/lib/cartoons';

const mega = (bytes: number) => `${Math.max(1, Math.round(bytes / 1_000_000))} MB`;

/** «Salva»: il cartone resta nell'app e si rivede senza rete. */
export function CartoonSave({ cartoon }: { cartoon: Cartoon }) {
  const [state, setState] = useState<SavedState>('no');
  const [progress, setProgress] = useState<number | null>(null);
  useEffect(() => {
    let alive = true;
    savedState(cartoon)
      .then((s) => alive && setState(s))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [cartoon]);
  if (!canSave()) return null;

  async function save() {
    setProgress(0);
    try {
      await saveCartoon(cartoon, setProgress);
      setState('si');
    } catch {
      toast(navigator.onLine ? 'Non è stato possibile salvare il cartone: controlla lo spazio libero e riprova.' : 'Per salvarlo serve la connessione a Internet.');
    }
    setProgress(null);
  }
  async function remove() {
    await removeCartoon(cartoon);
    setState('no');
  }

  if (progress !== null)
    return (
      <span className="chip" role="status">
        Salvataggio… {Math.round(progress * 100)}%
      </span>
    );
  if (state === 'si')
    return (
      <>
        <span className="chip" role="status">
          <Check className="size-4" />
          Salvato: si vede senza rete
        </span>
        <button onClick={remove} className="chip" aria-label="Togli il cartone salvato">
          <Trash2 className="size-4" />
          Togli
        </button>
      </>
    );
  return (
    <button onClick={save} className="chip">
      <Download className="size-4" />
      {state === 'vecchio' ? 'Aggiorna la copia salvata' : `Salva per dopo (${mega(cartoon.bytes)})`}
    </button>
  );
}
