import { useEffect } from 'react';
import { useUser } from '@/store/userStore';

/** Applica tema chiaro/scuro e dimensione del testo di lettura. */
export function useApplyTheme() {
  const theme = useUser((s) => s.settings.theme);
  const fontScale = useUser((s) => s.settings.fontScale);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && mq.matches);
      document.documentElement.classList.toggle('dark', dark);
      document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', dark ? '#10162B' : '#FAF6EE'));
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);

  useEffect(() => {
    document.documentElement.style.setProperty('--reading-scale', String(fontScale));
  }, [fontScale]);
}
