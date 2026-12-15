/**
 * Calendario liturgico essenziale (comune alle principali tradizioni cristiane occidentali).
 * Pasqua calcolata con l'algoritmo gregoriano anonimo (Meeus/Jones/Butcher).
 */

export function easter(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const same = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

/** Prima domenica di Avvento: la quarta domenica prima di Natale. */
export function adventStart(year: number): Date {
  const christmas = new Date(year, 11, 25);
  const dow = christmas.getDay(); // 0 = domenica
  const lastSundayBefore = addDays(christmas, dow === 0 ? -7 : -dow);
  return addDays(lastSundayBefore, -21);
}

/** Battesimo del Signore: domenica dopo il 6 gennaio (fine del tempo di Natale). */
function baptismOfLord(year: number): Date {
  const epiphany = new Date(year, 0, 6);
  const dow = epiphany.getDay();
  return addDays(epiphany, dow === 0 ? 7 : 7 - dow);
}

export interface Feast {
  date: Date;
  name: string;
  description: string;
}

export function feastsOfYear(year: number): Feast[] {
  const e = easter(year);
  return [
    { date: new Date(year, 0, 1), name: 'Capodanno', description: 'Un anno nuovo affidato a Dio.' },
    { date: new Date(year, 0, 6), name: 'Epifania', description: 'I Magi adorano Gesù: la luce per tutti i popoli (Matteo 2).' },
    { date: addDays(e, -46), name: 'Mercoledì delle Ceneri', description: 'Inizio della Quaresima: quaranta giorni di conversione.' },
    { date: addDays(e, -7), name: 'Domenica delle Palme', description: 'Gesù entra a Gerusalemme (Matteo 21).' },
    { date: addDays(e, -3), name: 'Giovedì Santo', description: "L'ultima cena e il comandamento dell'amore (Giovanni 13)." },
    { date: addDays(e, -2), name: 'Venerdì Santo', description: 'La croce di Gesù (Giovanni 19).' },
    { date: e, name: 'Pasqua di Risurrezione', description: 'Cristo è risorto (Luca 24).' },
    { date: addDays(e, 39), name: 'Ascensione', description: 'Gesù sale al cielo (Atti 1).' },
    { date: addDays(e, 49), name: 'Pentecoste', description: 'Il dono dello Spirito Santo (Atti 2).' },
    { date: adventStart(year), name: 'Prima domenica di Avvento', description: "Inizia l'attesa del Natale." },
    { date: new Date(year, 11, 24), name: 'Vigilia di Natale', description: 'La notte santa.' },
    { date: new Date(year, 11, 25), name: 'Natale del Signore', description: 'Il Verbo si è fatto carne (Luca 2; Giovanni 1).' },
  ].sort((a, b) => a.date.getTime() - b.date.getTime());
}

export interface Season {
  id: 'avvento' | 'natale' | 'ordinario' | 'quaresima' | 'settimana-santa' | 'pasqua';
  name: string;
  color: string;
  description: string;
}

const SEASONS: Record<Season['id'], Season> = {
  avvento: { id: 'avvento', name: 'Avvento', color: '#6b4fa0', description: "Tempo di attesa e di speranza: ci prepariamo ad accogliere Gesù che viene." },
  natale: { id: 'natale', name: 'Tempo di Natale', color: '#c9a227', description: 'Celebriamo Dio che si fa vicino nascendo come uno di noi.' },
  ordinario: { id: 'ordinario', name: 'Tempo ordinario', color: '#4f7d5c', description: 'Il cammino di ogni giorno con Gesù, nella vita normale.' },
  quaresima: { id: 'quaresima', name: 'Quaresima', color: '#6b4fa0', description: 'Quaranta giorni di conversione, preghiera e carità verso la Pasqua.' },
  'settimana-santa': { id: 'settimana-santa', name: 'Settimana Santa', color: '#9b2c2c', description: 'I giorni della passione, morte e risurrezione di Gesù.' },
  pasqua: { id: 'pasqua', name: 'Tempo di Pasqua', color: '#c9a227', description: 'Cinquanta giorni di gioia per la risurrezione, fino a Pentecoste.' },
};

export function seasonOf(d: Date): Season {
  const y = d.getFullYear();
  const day = new Date(y, d.getMonth(), d.getDate());
  const e = easter(y);
  const ashes = addDays(e, -46);
  const palms = addDays(e, -7);
  const pentecost = addDays(e, 49);
  const advent = adventStart(y);
  if (day >= advent && day < new Date(y, 11, 25)) return SEASONS.avvento;
  if (day >= new Date(y, 11, 25)) return SEASONS.natale;
  if (day <= baptismOfLord(y)) return SEASONS.natale;
  if (day >= ashes && day < palms) return SEASONS.quaresima;
  if (day >= palms && day < e) return SEASONS['settimana-santa'];
  if (day >= e && day <= pentecost) return SEASONS.pasqua;
  return SEASONS.ordinario;
}

export function feastOn(d: Date): Feast | undefined {
  return feastsOfYear(d.getFullYear()).find((f) => same(f.date, d));
}

export function upcomingFeasts(from: Date, count = 4): Feast[] {
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const list = [...feastsOfYear(from.getFullYear()), ...feastsOfYear(from.getFullYear() + 1)];
  return list.filter((f) => f.date >= start).slice(0, count);
}
