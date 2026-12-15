import { create } from 'zustand';

/**
 * Installazione della PWA.
 * - Android/Chrome/Edge: l'evento `beforeinstallprompt` permette di mostrare il pulsante "Installa".
 * - iPhone/iPad (Safari): non esiste un pulsante programmabile; si mostrano le istruzioni
 *   (Condividi → Aggiungi alla schermata Home).
 */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface InstallState {
  promptEvent: BeforeInstallPromptEvent | null;
  installed: boolean;
}

export const useInstall = create<InstallState>(() => ({
  promptEvent: null,
  installed: false,
}));

export function isStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

export function isIos(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

export function listenForInstallPrompt() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    useInstall.setState({ promptEvent: e as BeforeInstallPromptEvent });
  });
  window.addEventListener('appinstalled', () => useInstall.setState({ promptEvent: null, installed: true }));
}

export async function promptInstall(): Promise<boolean> {
  const ev = useInstall.getState().promptEvent;
  if (!ev) return false;
  await ev.prompt();
  const choice = await ev.userChoice;
  useInstall.setState({ promptEvent: null });
  return choice.outcome === 'accepted';
}
