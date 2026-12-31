import { create } from 'zustand';

/** Diventa vero la prima volta che parte un ascolto: solo allora l'app scarica la barra e il lettore. */
export const usePlayerShown = create<{ shown: boolean }>(() => ({ shown: false }));

export function showPlayer(status: string) {
  if (status !== 'idle' && !usePlayerShown.getState().shown) usePlayerShown.setState({ shown: true });
}
