import { useUser } from '@/store/userStore';
import { dailyFor } from '@/lib/daily';
import { dayKey } from '@/lib/date';
import { formatRef } from '@/lib/bible/reference';
import { quotedText } from '@/lib/bible/quoted';
import { buildDailyIcs, downloadFile, type DailyReminder } from '@/lib/ics';

/**
 * Promemoria (versetto del giorno, preghiera).
 *
 * Limiti reali del web, dichiarati anche nelle Impostazioni:
 * - senza un server di notifiche push, una PWA non può programmare notifiche quando è chiusa;
 * - qui le notifiche vengono mostrate all'orario scelto se l'app è aperta o in background recente;
 * - per un promemoria affidabile anche ad app chiusa si può aggiungere un evento ricorrente
 *   al Calendario del telefono (file .ics), soluzione gratuita e senza server.
 */

export function notificationsSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function notificationPermission(): NotificationPermission | 'unsupported' {
  return notificationsSupported() ? Notification.permission : 'unsupported';
}

export async function requestNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (!notificationsSupported()) return 'unsupported';
  if (Notification.permission !== 'default') return Notification.permission;
  return Notification.requestPermission();
}

function appUrl(path: string): string {
  return `${location.origin}${import.meta.env.BASE_URL}#${path}`;
}

export async function showNotification(title: string, body: string, path = '/'): Promise<boolean> {
  if (!notificationsSupported() || Notification.permission !== 'granted') return false;
  const options: NotificationOptions = {
    body,
    icon: `${import.meta.env.BASE_URL}icons/icon-192.png`,
    badge: `${import.meta.env.BASE_URL}icons/icon-192.png`,
    data: { url: appUrl(path) },
    tag: title,
  };
  try {
    const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : undefined;
    if (reg) await reg.showNotification(title, options);
    else new Notification(title, options);
    return true;
  } catch {
    return false;
  }
}

function minutesOf(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function verseBody(): string {
  const d = dailyFor(new Date());
  const t = quotedText(d.verse.ref) ?? '';
  return `«${t.length > 160 ? `${t.slice(0, 157)}…` : t}» — ${formatRef(d.verse.ref)}`;
}

/** Controlla se è l'ora di un promemoria (chiamata periodicamente mentre l'app è aperta). */
export async function checkReminders(now = new Date()) {
  const { settings, updateSettings } = useUser.getState();
  const today = dayKey(now);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const last = { ...settings.lastNotified };
  let changed = false;

  // finestra di 3 ore: se l'app viene aperta poco dopo l'orario, il promemoria arriva comunque
  const due = (time: string) => nowMin >= minutesOf(time) && nowMin - minutesOf(time) < 180;

  if (settings.dailyVerse.enabled && last.verse !== today && due(settings.dailyVerse.time)) {
    if (await showNotification('Il versetto di oggi', verseBody(), '/')) {
      last.verse = today;
      changed = true;
    }
  }
  if (settings.prayerReminder.enabled) {
    for (const t of settings.prayerReminder.times) {
      const key = `prayer-${t}`;
      if (last[key] !== today && due(t)) {
        if (await showNotification('Un momento di preghiera', 'Fermati un istante con Dio. Ti aspetta la preghiera di oggi.', '/preghiere')) {
          last[key] = today;
          changed = true;
        }
      }
    }
  }
  if (changed) updateSettings({ lastNotified: last });
}

let timer: number | undefined;
export function startReminderScheduler() {
  if (timer || !notificationsSupported()) return;
  const tick = () => void checkReminders();
  tick();
  timer = window.setInterval(tick, 30_000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') tick();
  });
}

/** Esporta i promemoria attivi come eventi ricorrenti per il Calendario. */
export function exportRemindersIcs(): boolean {
  const { settings } = useUser.getState();
  const reminders: DailyReminder[] = [];
  const url = `${location.origin}${import.meta.env.BASE_URL}`;
  if (settings.dailyVerse.enabled || !settings.prayerReminder.enabled)
    reminders.push({ uid: 'la-parola-versetto', title: 'La Parola – Versetto del giorno', description: 'Apri La Parola e leggi il versetto di oggi.', time: settings.dailyVerse.time, url });
  if (settings.prayerReminder.enabled)
    settings.prayerReminder.times.forEach((t, i) =>
      reminders.push({ uid: `la-parola-preghiera-${i}`, title: 'La Parola – Momento di preghiera', description: 'Fermati un istante con Dio.', time: t, url }),
    );
  if (!reminders.length) return false;
  downloadFile(buildDailyIcs(reminders), 'la-parola-promemoria.ics', 'text/calendar');
  return true;
}
