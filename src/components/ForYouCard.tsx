import { useMemo } from 'react';
import { Link } from 'react-router';
import { HandHeart, HeartPulse, Moon, SlidersHorizontal, Sunrise, Trophy } from 'lucide-react';
import { matchPrayers, momentNow } from '@/lib/prayerMatch';
import { useLastOpened } from '@/lib/lastOpened';
import { useUser } from '@/store/userStore';

function whenLabel(d = new Date()): string {
  const m = momentNow(d);
  if (m === 'mattino') return 'Per stamattina';
  if (m === 'sera') return d.getHours() >= 22 || d.getHours() < 4 ? 'Per questa notte' : 'Per stasera';
  return 'Per questo momento';
}

const MOMENTS = [
  ['mattino', 'Mattina', Sunrise],
  ['sera', 'Sera', Moon],
  ['ansia', 'Ansia', HeartPulse],
  ['partita', 'Partita', Trophy],
] as const;

/** In Home: la preghiera più vicina a chi usa l'app, scelta per l'ora e per come si sente. */
export function ForYouCard() {
  const profile = useUser((s) => s.prayerProfile);
  const lastOpened = useLastOpened();
  const moment = momentNow();
  const p = useMemo(() => matchPrayers(profile, moment, lastOpened)[0].prayer, [profile, moment, lastOpened]);
  return (
    <div className="tinta-preghiere">
      <div className="card p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[0.8rem] font-semibold text-tinta">{whenLabel()}</p>
          <Link to="/preghiere/per-te" className="-my-2 -mr-1 flex items-center gap-1.5 rounded-full p-2 text-[0.8rem] font-semibold text-muted transition hover:text-ink">
            <SlidersHorizontal className="size-4" />
            Su misura
          </Link>
        </div>
        <h3 className="title-display mt-1 text-[1.25rem] leading-tight">{p.title}</h3>
        <p className="reading mt-2 line-clamp-3 italic">{p.text[0]}</p>
        <Link to={`/preghiere/${p.id}`} className="btn-primary mt-4 w-full">
          <HandHeart className="size-[1.15rem]" />
          Prega adesso
        </Link>
      </div>
      <div className="mt-2.5 grid grid-cols-4 gap-2">
        {MOMENTS.map(([id, label, Icon]) => (
          <Link key={id} to={`/preghiere/per-te?momento=${id}`} className="card-tap flex flex-col items-center gap-1.5 py-3 text-[0.8rem] font-semibold">
            <Icon className="size-5 text-tinta" strokeWidth={2} />
            {label}
          </Link>
        ))}
      </div>
    </div>
  );
}
