import { Pause, Play, Volume2 } from 'lucide-react';
import { useTts, ttsSupported, type TtsSegment } from '@/lib/tts';
import { toast } from '@/components/ui/toast';

/** Avvia la lettura vocale di un contenuto (sintesi vocale del dispositivo). */
export function ListenButton({ sourceId, title, segments, label = 'Ascolta', compact = false }: { sourceId: string; title: string; segments: TtsSegment[]; label?: string; compact?: boolean }) {
  const { status, sourceId: current, play, pause, resume } = useTts();
  const isThis = current === sourceId && status !== 'idle';
  const onClick = () => {
    if (!ttsSupported()) {
      toast('La lettura vocale non è disponibile su questo browser', 'info');
      return;
    }
    if (!isThis) play(sourceId, title, segments);
    else if (status === 'playing') pause();
    else resume();
  };
  const Icon = isThis ? (status === 'playing' ? Pause : Play) : Volume2;
  const text = isThis ? (status === 'playing' ? 'Pausa' : 'Riprendi') : label;
  if (compact)
    return (
      <button onClick={onClick} className={`rounded-full p-2 hover:bg-card-2 ${isThis ? 'text-gold' : 'text-muted'}`} aria-label={text}>
        <Icon className="size-5" />
      </button>
    );
  return (
    <button onClick={onClick} className={isThis ? 'btn-gold' : 'btn-ghost'}>
      <Icon className="size-4" />
      {text}
    </button>
  );
}

/** Indice del paragrafo in lettura per una certa fonte (per evidenziare la trascrizione). */
export function useActiveSegment(sourceId: string): number | null {
  return useTts((s) => (s.sourceId === sourceId && s.status !== 'idle' ? s.index : null));
}
