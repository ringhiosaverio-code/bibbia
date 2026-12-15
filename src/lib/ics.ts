/**
 * Crea un file .ics (calendario) con un evento giornaliero ricorrente e un avviso.
 * Alternativa gratuita e affidabile alle notifiche push: il promemoria arriva
 * dal Calendario del telefono anche quando l'app è chiusa.
 */
function pad(n: number) {
  return String(n).padStart(2, '0');
}
function stamp(d: Date) {
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
}
function escape(s: string) {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

export interface DailyReminder {
  uid: string;
  title: string;
  description: string;
  time: string; // HH:MM
  url?: string;
}

export function buildDailyIcs(reminders: DailyReminder[]): string {
  const now = new Date();
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//La Parola//Promemoria//IT', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  for (const r of reminders) {
    const [h, m] = r.time.split(':').map(Number);
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m);
    if (start.getTime() < now.getTime()) start.setDate(start.getDate() + 1);
    const local = `${start.getFullYear()}${pad(start.getMonth() + 1)}${pad(start.getDate())}T${pad(h)}${pad(m)}00`;
    const endD = new Date(start.getTime() + 10 * 60000);
    const localEnd = `${endD.getFullYear()}${pad(endD.getMonth() + 1)}${pad(endD.getDate())}T${pad(endD.getHours())}${pad(endD.getMinutes())}00`;
    lines.push(
      'BEGIN:VEVENT',
      `UID:${r.uid}@la-parola`,
      `DTSTAMP:${stamp(now)}`,
      `DTSTART:${local}`,
      `DTEND:${localEnd}`,
      'RRULE:FREQ=DAILY',
      `SUMMARY:${escape(r.title)}`,
      `DESCRIPTION:${escape(r.description + (r.url ? `\n${r.url}` : ''))}`,
      ...(r.url ? [`URL:${r.url}`] : []),
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escape(r.title)}`,
      'TRIGGER:PT0M',
      'END:VALARM',
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function downloadFile(content: BlobPart, filename: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
