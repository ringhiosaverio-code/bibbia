import { Link } from 'react-router';
import { Check, ChevronRight } from 'lucide-react';
import { STEPS } from './steps';
import type { Daily } from '@/lib/daily';
import { dayKey } from '@/lib/date';
import { useUser } from '@/store/userStore';

/** I quattro passi di oggi: si vede che cosa è fatto e che cosa resta. */
export function DailyJourney({ daily }: { daily: Daily }) {
  const done = useUser((s) => s.daily[dayKey(daily.date)]);
  const n = done?.length ?? 0;
  return (
    <section className="card p-2" aria-label="I passi di oggi">
      <div className="flex items-center gap-3 px-3 pt-2.5 pb-1.5">
        <h2 className="title-display flex-1 text-[1.15rem]">I tuoi passi di oggi</h2>
        <span className="flex gap-1" role="img" aria-label={`${n} di ${STEPS.length} fatti`}>
          {STEPS.map((s, i) => (
            <span key={s.id} className={`h-1.5 w-5 rounded-full transition-colors ${i < n ? 'bg-brand' : 'bg-line'}`} />
          ))}
        </span>
      </div>
      <ol>
        {STEPS.map(({ id, label, Icon, tinta, title }) => {
          const ok = done?.includes(id);
          return (
            <li key={id}>
              <Link to={`/oggi?passo=${id}`} className="flex items-center gap-3 rounded-2xl p-2.5 transition hover:bg-card-2 active:scale-[0.99]">
                <span className={`ico ${tinta}`}>
                  <Icon className="size-5" strokeWidth={2} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[0.76rem] font-medium text-muted">{label}</span>
                  <span className="line-clamp-2 text-[0.95rem] leading-snug font-semibold">{title(daily)}</span>
                </span>
                {ok ? (
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand text-brand-ink" role="img" aria-label="Fatto">
                    <Check className="size-3.5" strokeWidth={3} />
                  </span>
                ) : (
                  <ChevronRight className="size-5 shrink-0 text-muted" />
                )}
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
