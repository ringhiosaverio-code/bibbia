import { useMemo } from 'react';
import { Link } from 'react-router';
import { HandHeart, Sparkles } from 'lucide-react';
import { matchPrayers, momentNow } from '@/lib/prayerMatch';
import { useLastOpened } from '@/lib/lastOpened';
import { useUser } from '@/store/userStore';

function whenLabel(d = new Date()): string {
  const m = momentNow(d);
  if (m === 'mattino') return 'Per stamattina';
  if (m === 'sera') return d.getHours() >= 22 || d.getHours() < 4 ? 'Per questa notte' : 'Per stasera';
  return 'Per questo momento';
}

/** In Home: la preghiera più vicina a chi usa l'app, scelta per l'ora e per come si sente. */
export function ForYouCard() {
  const profile = useUser((s) => s.prayerProfile);
  const lastOpened = useLastOpened();
  const moment = momentNow();
  const p = useMemo(() => matchPrayers(profile, moment, lastOpened)[0].prayer, [profile, moment, lastOpened]);
  return (
    <section className="card mt-5 overflow-hidden" aria-label="Preghiere per te">
      <div className="p-5">
        <p className="eyebrow mb-1">Preghiere per te · {whenLabel()}</p>
        <h2 className="title-display text-[1.65rem] leading-tight">{p.title}</h2>
        <p className="reading mt-2 line-clamp-3 italic">{p.text[0]}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link to={`/preghiere/${p.id}`} className="btn-primary">
            <HandHeart className="size-4" />
            Prega adesso
          </Link>
          <Link to="/preghiere/per-te" className="btn-ghost">
            <Sparkles className="size-4" />
            Su misura per te
          </Link>
        </div>
      </div>
      <div className="grid grid-cols-4 divide-x divide-line border-t border-line text-center text-sm font-medium text-gold">
        {(
          [
            ['mattino', 'Mattina'],
            ['sera', 'Sera'],
            ['ansia', 'Ansia'],
            ['partita', 'Partita'],
          ] as const
        ).map(([id, label]) => (
          <Link key={id} to={`/preghiere/per-te?momento=${id}`} className="py-3 transition hover:bg-card-2">
            {label}
          </Link>
        ))}
      </div>
    </section>
  );
}
