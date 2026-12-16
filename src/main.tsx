import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import { App } from './App';
import { listenForInstallPrompt } from './lib/install';
import './index.css';

// Service worker: rende l'app installabile e disponibile offline e si aggiorna da solo.
// Le app installate (soprattutto su iPhone) restano aperte a lungo: si controlla se c'è una
// versione nuova a ogni ritorno nell'app e comunque ogni 30 minuti.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  registerSW({
    immediate: true,
    onRegisteredSW(_url, reg) {
      if (!reg) return;
      const check = () => reg.update().catch(() => {});
      window.setInterval(check, 30 * 60 * 1000);
      document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && check());
    },
  });
}

listenForInstallPrompt();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
