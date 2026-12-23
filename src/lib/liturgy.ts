import lectionaryJson from '@/content/liturgy/lectionary.json';
import { adventStart, easter } from '@/lib/liturgical';
import type { Celebration, LiturgicalColor, LiturgicalTime, MassPsalm, MassReading, MassReadings, YearLetter } from '@/types/liturgy';

/**
 * Calendario delle domeniche e delle feste per qualunque anno, secondo l'uso della Chiesa in Italia
 * (Ascensione e Corpus Domini di domenica), e letture corrispondenti del Lezionario festivo.
 * Tutto è calcolato: la pagina della Messa si aggiorna da sola, senza dati scaricati.
 */

type RawReading = [string, string];
type RawForm = [RawReading, [string, string, string, string], RawReading, RawReading, string];
const LECTIONARY = lectionaryJson as unknown as Record<string, Record<string, RawForm>>;

const DAY = 86400000;
export const at = (y: number, m: number, d: number) => new Date(y, m - 1, d);
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const diffDays = (a: Date, b: Date) => Math.round((Date.UTC(a.getFullYear(), a.getMonth(), a.getDate()) - Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) / DAY);
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

export const dateKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function parseDateKey(s: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (!m) return null;
  const d = at(+m[1], +m[2], +m[3]);
  return d.getMonth() === +m[2] - 1 && d.getDate() === +m[3] ? d : null;
}

/** Anno liturgico (indicato con l'anno civile in cui finisce) a cui appartiene un giorno. */
export function liturgicalYear(d: Date): number {
  const y = d.getFullYear();
  return startOfDay(d) >= adventStart(y) ? y + 1 : y;
}

/** Anno del Lezionario festivo: 2026 = A, 2027 = B, 2028 = C... */
export function yearLetter(d: Date): YearLetter {
  return (['C', 'A', 'B'] as const)[liturgicalYear(d) % 3];
}

export const YEAR_GOSPEL: Record<YearLetter, string> = { A: 'Matteo', B: 'Marco', C: 'Luca' };

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI', 'XXII', 'XXIII', 'XXIV', 'XXV', 'XXVI', 'XXVII', 'XXVIII', 'XXIX', 'XXX', 'XXXI', 'XXXII', 'XXXIII', 'XXXIV'];

interface Info {
  name: string;
  detail?: string;
  time: LiturgicalTime;
  color: LiturgicalColor;
}

const FIXED: Record<string, Info> = {
  'natale-notte': { name: 'Natale del Signore', detail: 'Messa della notte', time: 'natale', color: 'bianco' },
  'natale-aurora': { name: 'Natale del Signore', detail: "Messa dell'aurora", time: 'natale', color: 'bianco' },
  natale: { name: 'Natale del Signore', detail: 'Messa del giorno', time: 'natale', color: 'bianco' },
  famiglia: { name: 'Santa Famiglia di Gesù, Maria e Giuseppe', time: 'natale', color: 'bianco' },
  madre: { name: 'Maria Santissima Madre di Dio', time: 'natale', color: 'bianco' },
  natale2: { name: 'II Domenica dopo Natale', time: 'natale', color: 'bianco' },
  epifania: { name: 'Epifania del Signore', time: 'natale', color: 'bianco' },
  battesimo: { name: 'Battesimo del Signore', time: 'natale', color: 'bianco' },
  ceneri: { name: 'Mercoledì delle Ceneri', time: 'quaresima', color: 'viola' },
  palme: { name: 'Domenica delle Palme', detail: 'Passione del Signore', time: 'quaresima', color: 'rosso' },
  giovedi: { name: 'Giovedì Santo', detail: 'Cena del Signore', time: 'triduo', color: 'bianco' },
  venerdi: { name: 'Venerdì Santo', detail: 'Passione del Signore', time: 'triduo', color: 'rosso' },
  veglia: { name: 'Veglia pasquale', detail: 'Nella notte santa', time: 'pasqua', color: 'bianco' },
  pasqua: { name: 'Pasqua di Risurrezione', time: 'pasqua', color: 'bianco' },
  ascensione: { name: 'Ascensione del Signore', time: 'pasqua', color: 'bianco' },
  pentecoste: { name: 'Pentecoste', time: 'pasqua', color: 'rosso' },
  trinita: { name: 'Santissima Trinità', time: 'ordinario', color: 'bianco' },
  corpus: { name: 'Santissimo Corpo e Sangue di Cristo', detail: 'Corpus Domini', time: 'ordinario', color: 'bianco' },
  re: { name: "Nostro Signore Gesù Cristo Re dell'universo", time: 'ordinario', color: 'bianco' },
  immacolata: { name: 'Immacolata Concezione', detail: 'della Beata Vergine Maria', time: 'avvento', color: 'bianco' },
  presentazione: { name: 'Presentazione del Signore', time: 'ordinario', color: 'bianco' },
  giovanni: { name: 'Natività di san Giovanni Battista', time: 'ordinario', color: 'bianco' },
  pietro: { name: 'Santi Pietro e Paolo', time: 'ordinario', color: 'rosso' },
  trasfigurazione: { name: 'Trasfigurazione del Signore', time: 'ordinario', color: 'bianco' },
  assunta: { name: 'Assunzione della Beata Vergine Maria', time: 'ordinario', color: 'bianco' },
  croce: { name: 'Esaltazione della Santa Croce', time: 'ordinario', color: 'rosso' },
  santi: { name: 'Tutti i Santi', time: 'ordinario', color: 'bianco' },
  defunti: { name: 'Commemorazione dei fedeli defunti', time: 'ordinario', color: 'viola' },
  laterano: { name: 'Dedicazione della Basilica Lateranense', time: 'ordinario', color: 'bianco' },
};

function infoOf(id: string): Info {
  if (FIXED[id]) return FIXED[id];
  const m = /^(avv|quar|pasqua|to)(\d+)$/.exec(id);
  if (!m) throw new Error(`Celebrazione sconosciuta: ${id}`);
  const n = +m[2];
  if (m[1] === 'avv') return { name: `${ROMAN[n]} Domenica di Avvento`, time: 'avvento', color: n === 3 ? 'rosa' : 'viola' };
  if (m[1] === 'quar') return { name: `${ROMAN[n]} Domenica di Quaresima`, time: 'quaresima', color: n === 4 ? 'rosa' : 'viola' };
  if (m[1] === 'pasqua') return { name: `${ROMAN[n]} Domenica di Pasqua`, detail: n === 2 ? 'della Divina Misericordia' : undefined, time: 'pasqua', color: 'bianco' };
  return { name: `${ROMAN[n]} Domenica del Tempo Ordinario`, detail: n === 3 ? 'della Parola di Dio' : undefined, time: 'ordinario', color: 'verde' };
}

function make(id: string, date: Date, suffix = ''): Celebration {
  return { key: dateKey(date) + suffix, date, id, year: yearLetter(date), sunday: date.getDay() === 0, ...infoOf(id) };
}

/** Quale celebrazione cade in una domenica. */
export function sundayId(d: Date): string {
  const y = d.getFullYear();
  const m = d.getMonth() + 1;
  const g = d.getDate();
  const e = easter(y);
  const fromEaster = diffDays(d, e);
  const advent = adventStart(y);

  // Avvento e Natale
  const w = diffDays(d, advent);
  if (w >= 0 && w <= 21) {
    // L'8 dicembre in Italia si celebra l'Immacolata anche quando cade nella II di Avvento
    if (m === 12 && g === 8) return 'immacolata';
    return `avv${w / 7 + 1}`;
  }
  if (m === 12 && g === 25) return 'natale';
  if (m === 12 && g > 25) return 'famiglia';
  if (m === 1 && g === 1) return 'madre';
  if (m === 1 && g < 6) return 'natale2';
  if (m === 1 && g === 6) return 'epifania';
  if (m === 1 && g <= 13) return 'battesimo';

  // Quaresima, Pasqua e domeniche che seguono
  if (fromEaster >= -42 && fromEaster <= -14) return `quar${(fromEaster + 49) / 7}`;
  if (fromEaster === -7) return 'palme';
  if (fromEaster === 0) return 'pasqua';
  if (fromEaster >= 7 && fromEaster <= 35) return `pasqua${fromEaster / 7 + 1}`;
  if (fromEaster === 42) return 'ascensione';
  if (fromEaster === 49) return 'pentecoste';
  if (fromEaster === 56) return 'trinita';
  if (fromEaster === 63) return 'corpus';

  // Feste che prendono il posto di una domenica del Tempo Ordinario
  const fixed: Record<string, string> = { '2-2': 'presentazione', '6-24': 'giovanni', '6-29': 'pietro', '8-6': 'trasfigurazione', '8-15': 'assunta', '9-14': 'croce', '11-1': 'santi', '11-2': 'defunti', '11-9': 'laterano' };
  const special = fixed[`${m}-${g}`];
  if (special) return special;

  // Tempo Ordinario: dal Battesimo alla Quaresima si conta in avanti, dopo Pentecoste all'indietro da Cristo Re
  const beforeAdvent = diffDays(advent, d) / 7;
  if (fromEaster > 0) return beforeAdvent === 1 ? 're' : `to${35 - beforeAdvent}`;
  const epiphany = at(y, 1, 6);
  const baptism = addDays(epiphany, epiphany.getDay() === 0 ? 7 : 7 - epiphany.getDay());
  return `to${diffDays(d, baptism) / 7 + 1}`;
}

/** Celebrazioni festive di un giorno: domeniche, feste di precetto, Ceneri, Triduo, defunti. */
export function celebrationsOn(date: Date): Celebration[] {
  const d = startOfDay(date);
  const y = d.getFullYear();
  const m = d.getMonth() + 1;
  const g = d.getDate();
  const e = easter(y);
  const out: Celebration[] = [];
  if (m === 12 && g === 25) return [make('natale-aurora', d, '-aurora'), make('natale', d)];
  if (d.getDay() === 0) out.push(make(sundayId(d), d));
  if (m === 12 && g === 24) out.push(make('natale-notte', d, d.getDay() === 0 ? '-notte' : ''));
  if (d.getDay() !== 0) {
    const fromEaster = diffDays(d, e);
    const fixed: Record<string, string> = { '1-1': 'madre', '1-6': 'epifania', '8-15': 'assunta', '11-1': 'santi', '11-2': 'defunti', '12-8': 'immacolata' };
    const id = fixed[`${m}-${g}`];
    if (id) out.push(make(id, d));
    // Se Natale è di domenica, la Santa Famiglia si celebra il 30 dicembre
    if (m === 12 && g === 30 && at(y, 12, 25).getDay() === 0) out.push(make('famiglia', d));
    if (fromEaster === -46) out.push(make('ceneri', d));
    if (fromEaster === -3) out.push(make('giovedi', d));
    if (fromEaster === -2) out.push(make('venerdi', d));
    if (fromEaster === -1) out.push(make('veglia', d));
  }
  return out;
}

export function celebrationByKey(key: string): Celebration | null {
  const d = parseDateKey(key);
  if (!d) return null;
  const list = celebrationsOn(d);
  return list.find((c) => c.key === key) ?? null;
}

/** La celebrazione di oggi o la prossima (domenica o festa). */
export function nextCelebration(from = new Date()): Celebration {
  return upcomingCelebrations(from, 1)[0];
}

export function upcomingCelebrations(from: Date, count: number): Celebration[] {
  const today = celebrationsOn(from);
  // due Messe nello stesso giorno: a Natale quella dell'aurora lascia il posto a quella del giorno,
  // e il 24 dicembre di pomeriggio la domenica di Avvento lascia il posto alla notte santa
  if (today.length === 2 && from.getHours() >= (from.getDate() === 25 ? 9 : 15)) today.shift();
  const out: Celebration[] = [...today];
  for (let i = 1; out.length < count && i < 400; i++) out.push(...celebrationsOn(addDays(from, i)));
  return out.slice(0, count);
}

export function previousCelebration(c: Celebration): Celebration | null {
  const same = celebrationsOn(c.date);
  const at0 = same.findIndex((x) => x.key === c.key);
  if (at0 > 0) return same[at0 - 1];
  for (let i = 1; i < 30; i++) {
    const l = celebrationsOn(addDays(c.date, -i));
    if (l.length) return l[l.length - 1];
  }
  return null;
}

export function followingCelebration(c: Celebration): Celebration | null {
  const same = celebrationsOn(c.date);
  const at0 = same.findIndex((x) => x.key === c.key);
  if (at0 >= 0 && at0 < same.length - 1) return same[at0 + 1];
  return upcomingCelebrations(addDays(c.date, 1), 1)[0] ?? null;
}

/** Tutte le celebrazioni di un anno liturgico, dalla I di Avvento a Cristo Re. */
export function liturgicalYearCelebrations(year: number): Celebration[] {
  const start = adventStart(year - 1);
  const end = adventStart(year);
  const out: Celebration[] = [];
  for (let d = start; d < end; d = addDays(d, 1)) out.push(...celebrationsOn(d));
  return out;
}

const reading = ([label, refs]: RawReading | [string, string, string, string]): MassReading =>
  refs.startsWith('@') ? { label, refs: [], deutero: refs.slice(1) } : { label, refs: refs.split(';') };

export function readingsOf(id: string, year: YearLetter): MassReadings {
  const raw = LECTIONARY[id]?.[year] ?? LECTIONARY[id]?.['*'];
  if (!raw) throw new Error(`Letture mancanti: ${id} ${year}`);
  const [first, psalm, second, gospel, acclamation] = raw;
  const ps: MassPsalm = { ...reading(psalm), refrain: psalm[2], refrainRef: psalm[3].startsWith('@') ? null : psalm[3] };
  return { first: reading(first), psalm: ps, second: reading(second), gospel: reading(gospel), acclamation: acclamation.split(';') };
}

/** Chiavi disponibili nel Lezionario (per i test). */
export const lectionaryForms = () => Object.entries(LECTIONARY).flatMap(([id, ys]) => Object.keys(ys).map((y) => ({ id, year: y })));

/** Vangelo dell'ingresso in Gerusalemme, prima della processione delle Palme. */
export const PALM_ENTRANCE: Record<YearLetter, MassReading> = {
  A: { label: 'Mt 21,1-11', refs: ['MAT 21:1-11'] },
  B: { label: 'Mc 11,1-10', refs: ['MRK 11:1-10'] },
  C: { label: 'Lc 19,28-40', refs: ['LUK 19:28-40'] },
};

const BOOK_INTRO: Record<string, string> = {
  Gen: 'Dal libro della Genesi', Es: "Dal libro dell'Esodo", Lv: 'Dal libro del Levitico', Nm: 'Dal libro dei Numeri', Dt: 'Dal libro del Deuteronomio', Gs: 'Dal libro di Giosuè',
  '1Sam': 'Dal primo libro di Samuele', '2Sam': 'Dal secondo libro di Samuele', '1Re': 'Dal primo libro dei Re', '2Re': 'Dal secondo libro dei Re', '2Cr': 'Dal secondo libro delle Cronache',
  Ne: 'Dal libro di Neemia', '2Mac': 'Dal secondo libro dei Maccabei', Gb: 'Dal libro di Giobbe', Pr: 'Dal libro dei Proverbi', Qo: 'Dal libro del Qoèlet (Ecclesiaste)', Sap: 'Dal libro della Sapienza', Sir: 'Dal libro del Siracide',
  Is: 'Dal libro del profeta Isaia', Ger: 'Dal libro del profeta Geremia', Bar: 'Dal libro del profeta Baruc', Ez: 'Dal libro del profeta Ezechiele', Dn: 'Dal libro del profeta Daniele', Os: 'Dal libro del profeta Osea', Gl: 'Dal libro del profeta Gioele', Am: 'Dal libro del profeta Amos', Gn: 'Dal libro del profeta Giona', Mi: 'Dal libro del profeta Michea', Ab: 'Dal libro del profeta Abacuc', Sof: 'Dal libro del profeta Sofonia', Zc: 'Dal libro del profeta Zaccaria', Ml: 'Dal libro del profeta Malachia',
  Mt: 'Dal Vangelo secondo Matteo', Mc: 'Dal Vangelo secondo Marco', Lc: 'Dal Vangelo secondo Luca', Gv: 'Dal Vangelo secondo Giovanni', At: 'Dagli Atti degli Apostoli',
  Rm: 'Dalla lettera di san Paolo apostolo ai Romani', '1Cor': 'Dalla prima lettera di san Paolo apostolo ai Corinzi', '2Cor': 'Dalla seconda lettera di san Paolo apostolo ai Corinzi', Gal: 'Dalla lettera di san Paolo apostolo ai Galati', Ef: 'Dalla lettera di san Paolo apostolo agli Efesini', Fil: 'Dalla lettera di san Paolo apostolo ai Filippesi', Col: 'Dalla lettera di san Paolo apostolo ai Colossesi', '1Ts': 'Dalla prima lettera di san Paolo apostolo ai Tessalonicesi', '2Ts': 'Dalla seconda lettera di san Paolo apostolo ai Tessalonicesi', '1Tm': 'Dalla prima lettera di san Paolo apostolo a Timoteo', '2Tm': 'Dalla seconda lettera di san Paolo apostolo a Timoteo', Tt: 'Dalla lettera di san Paolo apostolo a Tito', Fm: 'Dalla lettera di san Paolo apostolo a Filemone',
  Eb: 'Dalla lettera agli Ebrei', Gc: 'Dalla lettera di san Giacomo apostolo', '1Pt': 'Dalla prima lettera di san Pietro apostolo', '2Pt': 'Dalla seconda lettera di san Pietro apostolo', '1Gv': 'Dalla prima lettera di san Giovanni apostolo', Ap: "Dal libro dell'Apocalisse di san Giovanni apostolo",
};

export function readingIntro(r: MassReading): string {
  const abbr = r.label.split(' ')[0];
  return BOOK_INTRO[abbr] ?? r.label;
}
