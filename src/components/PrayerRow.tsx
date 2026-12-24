import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';
import { ContentIcon } from './ContentIcon';
import type { Prayer } from '@/types/content';

/** Riga di una preghiera negli elenchi. */
export function PrayerRow({ prayer: p }: { prayer: Prayer }) {
  return (
    <Link to={`/preghiere/${p.id}`} className="tinta-preghiere flex items-center gap-3.5 px-4 py-3 transition hover:bg-card-2 active:bg-card-2">
      <span className="ico">
        <ContentIcon name={p.icon} className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block leading-snug font-semibold">
          {p.title}
          {p.short && <span className="label-badge ml-2 bg-card-2 align-middle text-muted">Breve</span>}
        </span>
        <span className="mt-0.5 line-clamp-2 text-[0.87rem] leading-snug text-muted">{p.intro}</span>
      </span>
      <ChevronRight className="size-5 shrink-0 text-muted" />
    </Link>
  );
}
