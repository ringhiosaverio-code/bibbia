import { useEffect } from 'react';
import { useUser, type HistoryItem } from '@/store/userStore';

const APP = 'La Parola';

/** Imposta il titolo della scheda/finestra. */
export function useTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${APP}` : `${APP} – Ogni giorno con Dio`;
  }, [title]);
}

/** Registra la visita di un contenuto nella cronologia di lettura. */
export function useTrackView(item: Omit<HistoryItem, 'at'> | null, activity?: 'read' | 'prayed') {
  const addHistory = useUser((s) => s.addHistory);
  const logActivity = useUser((s) => s.logActivity);
  const markSeen = useUser((s) => s.markSeen);
  const key = item?.key;
  useEffect(() => {
    if (!item) return;
    const t = window.setTimeout(() => {
      addHistory(item);
      markSeen(item.key);
      if (activity) logActivity(activity);
    }, 1500);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}
