import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { BookOpen, ChevronLeft, ChevronRight, Compass, HandHeart, PenLine } from 'lucide-react';
import { TopBar, Page, PageTitle } from '@/components/layout/TopBar';
import { Section } from '@/components/ui/primitives';
import { MassDayLinks } from '@/components/mass/MassCard';
import { useTitle } from '@/lib/hooks';
import { dayKey, formatFullDate, formatShortDate, fromDayKey } from '@/lib/date';
import { feastOn, feastsOfYear, seasonOf, upcomingFeasts } from '@/lib/liturgical';
import { currentStreak } from '@/lib/stats';
import { useUser } from '@/store/userStore';

const WEEKDAYS = ['L', 'M', 'M', 'G', 'V', 'S', 'D'];
const monthFmt = new Intl.DateTimeFormat('it-IT', { month: 'long', year: 'numeric' });

export function CalendarPage() {
  useTitle('Calendario spirituale');
  const activity = useUser((s) => s.activity);
  const journal = useUser((s) => s.journal);
  const today = new Date();
  const [cursor, setCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState(dayKey(today));

  const cells = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const offset = (first.getDay() + 6) % 7; // lunedì = 0
    const days = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
    const out: (Date | null)[] = Array.from({ length: offset }, () => null);
    for (let d = 1; d <= days; d++) out.push(new Date(cursor.getFullYear(), cursor.getMonth(), d));
    return out;
  }, [cursor]);

  const feastKeys = useMemo(() => new Set(feastsOfYear(cursor.getFullYear()).map((f) => dayKey(f.date))), [cursor]);
  const monthActive = cells.filter((d) => d && activity[dayKey(d)]).length;

  const sel = fromDayKey(selected);
  const selAct = activity[selected];
  const selSeason = seasonOf(sel);
  const selFeast = feastOn(sel);
  const selJournal = journal.filter((j) => dayKey(new Date(j.createdAt)) === selected);
  const isFuture = sel > today;

  return (
    <>
      <TopBar title="Calendario spirituale" back="/profilo" />
      <Page>
        <PageTitle title="Calendario spirituale" />
        <div className="grid grid-cols-2 gap-2.5 text-center">
          <div className="card p-4">
            <p className="title-display text-[1.9rem] leading-none tabular-nums">{currentStreak(activity)}</p>
            <p className="mt-1.5 text-[0.8rem] font-medium text-muted">giorni di fila</p>
          </div>
          <div className="card p-4">
            <p className="title-display text-[1.9rem] leading-none tabular-nums">{monthActive}</p>
            <p className="mt-1.5 text-[0.8rem] font-medium text-muted">giorni attivi questo mese</p>
          </div>
        </div>

        <div className="card mt-4 p-4">
          <div className="mb-3 flex items-center justify-between">
            <button onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))} className="rounded-full p-2 hover:bg-card-2" aria-label="Mese precedente">
              <ChevronLeft className="size-5" />
            </button>
            <p className="title-display text-[1.1rem] first-letter:uppercase">{monthFmt.format(cursor)}</p>
            <button onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))} className="rounded-full p-2 hover:bg-card-2" aria-label="Mese successivo">
              <ChevronRight className="size-5" />
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-[0.7rem] font-semibold text-muted">
            {WEEKDAYS.map((w, i) => (
              <span key={i}>{w}</span>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-1">
            {cells.map((d, i) => {
              if (!d) return <span key={i} />;
              const k = dayKey(d);
              const a = activity[k];
              const season = seasonOf(d);
              const isToday = k === dayKey(today);
              const isSel = k === selected;
              return (
                <button
                  key={k}
                  onClick={() => setSelected(k)}
                  className={`relative flex aspect-square flex-col items-center justify-center rounded-2xl text-[0.93rem] font-medium transition ${isSel ? 'bg-brand text-brand-ink' : 'hover:bg-card-2'} ${
                    isToday && !isSel ? 'ring-2 ring-accent' : ''
                  }`}
                  aria-label={`${formatFullDate(d)}${a ? ', con attività' : ''}`}
                  aria-pressed={isSel}
                >
                  <span className={feastKeys.has(k) ? 'font-bold' : ''}>{d.getDate()}</span>
                  <span className="absolute bottom-1 flex gap-0.5">
                    {a?.read ? <span className="size-1 rounded-full bg-accent" /> : null}
                    {a?.prayed ? <span className="size-1 rounded-full bg-sage" /> : null}
                    {a?.journal ? <span className="size-1 rounded-full bg-rose" /> : null}
                    {a?.path ? <span className="size-1 rounded-full bg-sky-500" /> : null}
                  </span>
                  <span className="absolute top-1 right-1 size-1 rounded-full opacity-70" style={{ background: season.color }} />
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[0.7rem] text-muted">
            <span className="flex items-center gap-1">
              <span className="size-2 rounded-full bg-accent" /> lettura
            </span>
            <span className="flex items-center gap-1">
              <span className="size-2 rounded-full bg-sage" /> preghiera
            </span>
            <span className="flex items-center gap-1">
              <span className="size-2 rounded-full bg-rose" /> diario
            </span>
            <span className="flex items-center gap-1">
              <span className="size-2 rounded-full bg-sky-500" /> percorso
            </span>
            <span>in grassetto: feste · puntino in alto: colore del tempo liturgico</span>
          </div>
        </div>

        <div className="card mt-4 p-5">
          <h2 className="title-display text-[1.25rem] first-letter:uppercase">{formatFullDate(sel)}</h2>
          <p className="mt-1 flex items-center gap-2 text-sm text-muted">
            <span className="size-2.5 rounded-full" style={{ background: selSeason.color }} />
            {selSeason.name}
            {selFeast ? ` · ${selFeast.name}` : ''}
          </p>
          {selFeast && <p className="mt-1 text-sm">{selFeast.description}</p>}
          <p className="mt-2 text-sm text-ink-soft">{selSeason.description}</p>
          {!isFuture && (
            <div className="mt-3 flex flex-wrap gap-2 text-sm">
              {selAct?.read ? (
                <span className="chip">
                  <BookOpen className="size-3.5" /> {selAct.read} letture
                </span>
              ) : null}
              {selAct?.prayed ? (
                <span className="chip">
                  <HandHeart className="size-3.5" /> {selAct.prayed} preghiere
                </span>
              ) : null}
              {selAct?.journal ? (
                <span className="chip">
                  <PenLine className="size-3.5" /> diario
                </span>
              ) : null}
              {selAct?.path ? (
                <span className="chip">
                  <Compass className="size-3.5" /> {selAct.path} tappe
                </span>
              ) : null}
              {!selAct && <span className="text-muted">Nessuna attività registrata in questo giorno.</span>}
            </div>
          )}
          {selJournal.map((j) => (
            <Link key={j.id} to={`/profilo/diario/${j.id}`} className="mt-3 block rounded-2xl bg-card-2 p-3.5 text-[0.93rem]">
              <span className="block font-semibold">{j.title || 'Pagina di diario'}</span>
              <span className="line-clamp-2 text-muted">{j.text}</span>
            </Link>
          ))}
          <MassDayLinks date={sel} />
          <Link to={selected === dayKey(today) ? '/' : `/giorno/${selected}`} className="btn-soft mt-4">
            Versetto, preghiera e storia di quel giorno
          </Link>
        </div>

        <Section title="Prossime feste">
          <ul className="card divide-y divide-line overflow-hidden">
            {upcomingFeasts(today, 5).map((f) => (
              <li key={f.name + f.date.toISOString()}>
                <button onClick={() => (setCursor(new Date(f.date.getFullYear(), f.date.getMonth(), 1)), setSelected(dayKey(f.date)))} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-card-2">
                  <span className="w-24 shrink-0 text-sm font-semibold text-accent">{formatShortDate(f.date)}</span>
                  <span>
                    <span className="block font-semibold">{f.name}</span>
                    <span className="block text-xs text-muted">{f.description}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted">Date calcolate secondo il calendario liturgico cattolico romano (Pasqua gregoriana). Le altre confessioni cristiane possono seguire calendari diversi.</p>
        </Section>
      </Page>
    </>
  );
}
