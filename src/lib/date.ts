/** Chiave data locale "YYYY-MM-DD" */
export function dayKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function fromDayKey(k: string): Date {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Numero di giorni dall'1/1/2000 (locale): base per la rotazione dei contenuti quotidiani. */
export function dayNumber(d: Date = new Date()): number {
  const utc = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.floor((utc - Date.UTC(2000, 0, 1)) / 86400000);
}

const fmtLong = new Intl.DateTimeFormat('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });
const fmtFull = new Intl.DateTimeFormat('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const fmtShort = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'short', year: 'numeric' });
const fmtTime = new Intl.DateTimeFormat('it-IT', { hour: '2-digit', minute: '2-digit' });

export const formatLongDate = (d: Date) => fmtLong.format(d);
export const formatFullDate = (d: Date) => fmtFull.format(d);
export const formatShortDate = (d: Date | number) => fmtShort.format(d);
export const formatTime = (d: Date | number) => fmtTime.format(d);

export function greeting(d: Date = new Date()): string {
  const h = d.getHours();
  if (h < 5) return 'Buona notte';
  if (h < 13) return 'Buongiorno';
  if (h < 18) return 'Buon pomeriggio';
  return 'Buonasera';
}

export function relativeTime(ts: number, now = Date.now()): string {
  const diff = Math.round((now - ts) / 1000);
  if (diff < 60) return 'adesso';
  if (diff < 3600) return `${Math.floor(diff / 60)} min fa`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} h fa`;
  const days = Math.floor(diff / 86400);
  if (days === 1) return 'ieri';
  if (days < 7) return `${days} giorni fa`;
  return formatShortDate(ts);
}
