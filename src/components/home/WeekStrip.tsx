import { Link } from 'react-router';
import { Check } from 'lucide-react';
import { dayKey, formatLongDate } from '@/lib/date';
import { celebrationsOn } from '@/lib/liturgy';
import { useUser } from '@/store/userStore';

const LETTERS = ['L', 'M', 'M', 'G', 'V', 'S', 'D'];

/** La settimana a colpo d'occhio: i giorni passati con la Parola e, con un puntino, quelli della Messa. */
export function WeekStrip({ now = new Date(), onPhoto = true }: { now?: Date; onPhoto?: boolean }) {
  const activity = useUser((s) => s.activity);
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
  const today = dayKey(now);
  return (
    <ol className="grid grid-cols-7 gap-1" aria-label="La tua settimana">
      {LETTERS.map((letter, i) => {
        const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
        const key = dayKey(d);
        const done = Object.values(activity[key] ?? {}).some((n) => (n ?? 0) > 0);
        const isToday = key === today;
        const mass = celebrationsOn(d).length > 0;
        const disc = done
          ? onPhoto
            ? 'bg-white text-night'
            : 'bg-brand text-brand-ink'
          : onPhoto
            ? 'bg-white/15 text-white backdrop-blur-sm'
            : 'bg-card-2 text-ink-soft';
        return (
          <li key={key}>
            <Link
              to={`/giorno/${key}`}
              className="flex flex-col items-center gap-1.5 rounded-2xl py-1 transition active:scale-95"
              aria-label={`${formatLongDate(d)}${isToday ? ', oggi' : ''}${done ? ', fatto' : ''}${mass ? ', giorno di Messa' : ''}`}
              aria-current={isToday ? 'date' : undefined}
            >
              <span className={`text-[0.7rem] leading-none font-semibold ${onPhoto ? 'text-white/80' : 'text-muted'}`}>{letter}</span>
              <span className={`relative grid size-9 place-items-center rounded-full text-[0.85rem] font-bold ${disc} ${isToday ? (onPhoto ? 'ring-2 ring-gold-soft ring-offset-0' : 'ring-2 ring-accent ring-offset-2 ring-offset-bg') : ''}`}>
                {done ? <Check className="size-4" strokeWidth={3} /> : d.getDate()}
                {mass && <span className="absolute -bottom-0.5 size-1.5 rounded-full bg-gold-soft" />}
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
