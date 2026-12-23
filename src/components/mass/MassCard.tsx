import { Link } from 'react-router';
import { CalendarDays, Church } from 'lucide-react';
import { SceneArt } from '@/components/SceneArt';
import { gospelInfo, massChip, massDate, massNoun, whenLabel } from '@/lib/massInfo';
import { celebrationsOn, readingsOf, upcomingCelebrations } from '@/lib/liturgy';
import type { Celebration } from '@/types/liturgy';

/** In Home: la Messa di oggi o la prossima, con le letture e le celebrazioni che seguono. */
export function MassCard() {
  const now = new Date();
  const upcoming = upcomingCelebrations(now, 5);
  const c = upcoming[0];
  const r = readingsOf(c.id, c.year);
  const gospel = gospelInfo(c.id, c.year);
  const when = whenLabel(c.date, now);
  return (
    <section className={`lit-${c.color} card mt-5 overflow-hidden`} aria-label="Santa Messa">
      <Link to="/messa" className="relative block h-40 overflow-hidden">
        <SceneArt scene={gospel.scene} className="absolute inset-0 h-full w-full" />
        <span className="absolute inset-0" style={{ background: 'linear-gradient(180deg, color-mix(in srgb, var(--lit-band) 22%, transparent), color-mix(in srgb, var(--lit-band) 90%, #000 10%))' }} />
        <span className="absolute inset-x-0 bottom-0 block p-5 text-white">
          <span className="block text-[0.7rem] font-semibold tracking-[0.14em] uppercase opacity-95">
            Santa Messa{when && ` · ${when}`}
          </span>
          <span className="mt-0.5 block font-display text-[1.65rem] leading-tight font-semibold text-balance">{c.name}</span>
          <span className="mt-0.5 block text-sm opacity-95">
            {massDate(c.date)}
            {c.detail && ` · ${c.detail}`}
          </span>
        </span>
      </Link>
      <div className="p-5">
        <p className="font-display text-xl leading-snug font-semibold">{gospel.title}</p>
        <p className="mt-1 text-sm leading-relaxed text-muted">
          {r.first.label} · {r.psalm.label} · {r.second.label} · <span className="font-medium text-ink-soft">{r.gospel.label}</span>
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link to={`/messa/${c.key}?passo=${firstStep(c)}`} className="btn-primary">
            <Church className="size-4" />
            Segui la {massNoun(c)}
          </Link>
          <Link to="/messa" className="btn-ghost">
            Letture
          </Link>
        </div>
      </div>
      <div className="no-scrollbar flex gap-2 overflow-x-auto border-t border-line px-5 py-3">
        {upcoming.slice(1).map((u) => (
          <Link key={u.key} to={`/messa/${u.key}`} className="chip shrink-0">
            <span className={`lit-${u.color} size-2 rounded-full bg-[var(--lit-band)]`} />
            {massChip(u.date)} · {u.name}
          </Link>
        ))}
        <Link to="/messa/anno" className="chip shrink-0">
          <CalendarDays className="size-3.5" />
          Tutto l'anno
        </Link>
      </div>
    </section>
  );
}

/** Il primo passo della celebrazione guidata. */
const firstStep = (c: Celebration) => (c.id === 'venerdi' ? 'silenzio-iniziale' : c.id === 'veglia' ? 'luce' : 'segno');

/** Collegamento alla Messa di un giorno preciso (calendario, contenuti del giorno). */
export function MassDayLinks({ date }: { date: Date }) {
  const list = celebrationsOn(date);
  if (!list.length) return null;
  return (
    <div className="mt-4 space-y-2">
      {list.map((c) => (
        <Link key={c.key} to={`/messa/${c.key}`} className={`lit-${c.color} flex items-center gap-3 rounded-2xl bg-[var(--lit-bg)] p-3.5`}>
          <Church className="size-5 shrink-0 text-[var(--lit)]" />
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-ink">
              {c.id === 'venerdi' ? 'Celebrazione della Passione' : 'Santa Messa'} · {c.name}
            </span>
            <span className="block text-sm text-muted">
              {gospelInfo(c.id, c.year).title} ({readingsOf(c.id, c.year).gospel.label})
            </span>
          </span>
        </Link>
      ))}
    </div>
  );
}
