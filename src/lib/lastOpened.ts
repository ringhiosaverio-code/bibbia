import { useMemo } from 'react';
import { useUser } from '@/store/userStore';

/** Quando è stato aperto l'ultima volta ogni contenuto (chiave → istante), dalla cronologia del dispositivo. */
export function useLastOpened(): Record<string, number> {
  const history = useUser((s) => s.history);
  return useMemo(() => Object.fromEntries(history.map((h) => [h.key, h.at])), [history]);
}
