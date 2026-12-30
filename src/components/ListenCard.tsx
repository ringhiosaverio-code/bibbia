import { Link } from 'react-router';
import { ChevronRight, Headphones } from 'lucide-react';

/** Invito all'ascolto continuo («Ascolta»), dalle pagine di preghiere e racconti. */
export function ListenCard({ to, title, text, className = '' }: { to: string; title: string; text: string; className?: string }) {
  return (
    <Link to={to} className={`card-tap flex items-center gap-3 p-4 ${className}`}>
      <span className="ico tinta">
        <Headphones className="size-5" strokeWidth={1.6} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        <span className="block text-[0.82rem] leading-snug text-muted">{text}</span>
      </span>
      <ChevronRight className="size-5 shrink-0 text-muted" />
    </Link>
  );
}
