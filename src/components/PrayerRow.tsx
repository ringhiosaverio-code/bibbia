import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';
import { ContentIcon } from './ContentIcon';
import type { Prayer } from '@/types/content';

/** Riga di una preghiera negli elenchi. */
export function PrayerRow({ prayer: p }: { prayer: Prayer }) {
  return (
    <Link to={`/preghiere/${p.id}`} className="flex items-center gap-3 px-4 py-3.5 transition hover:bg-card-2">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold-bg text-gold">
        <ContentIcon name={p.icon} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium">
          {p.title}
          {p.short && <span className="label-badge ml-2 bg-card-2 align-middle text-muted">Breve</span>}
        </span>
        <span className="line-clamp-2 text-sm text-muted">{p.intro}</span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-muted" />
    </Link>
  );
}
