import { Link } from 'react-router';
import { Bookmark, BookOpenText, CalendarDays, ChevronRight, Church, Compass, Music2, PenLine, Sparkles, type LucideIcon } from 'lucide-react';
import { Face } from '@/components/Face';
import { FEATURED_CHARACTERS, LISTED_CHARACTERS } from '@/lib/characters';

const PLACES: { to: string; label: string; Icon: LucideIcon; tinta: string }[] = [
  { to: '/storie', label: 'Storie bibliche', Icon: BookOpenText, tinta: 'tinta-storie' },
  { to: '/salmi', label: 'Salmi per tema', Icon: Music2, tinta: 'tinta-salmi' },
  { to: '/percorsi', label: 'Percorsi spirituali', Icon: Compass, tinta: 'tinta-percorsi' },
  { to: '/motivazione', label: 'Motivazione e fede', Icon: Sparkles, tinta: 'tinta-fede' },
  { to: '/messa', label: 'Santa Messa', Icon: Church, tinta: 'tinta-messa' },
  { to: '/profilo/diario', label: 'Il tuo diario', Icon: PenLine, tinta: 'tinta-preghiere' },
  { to: '/profilo/preferiti', label: 'Preferiti', Icon: Bookmark, tinta: 'tinta-cartoni' },
  { to: '/profilo/calendario', label: 'Calendario', Icon: CalendarDays, tinta: 'tinta-bibbia' },
];

/** Tutte le altre stanze dell'app, sempre nello stesso posto. */
export function Explore() {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
      <Link to="/personaggi" className="card-tap col-span-full overflow-hidden p-4">
        <span className="flex -space-x-3.5">
          {FEATURED_CHARACTERS.slice(0, 7).map((c) => (
            <Face key={c.id} character={c} className="size-[3.7rem] ring-[3px] ring-card" />
          ))}
        </span>
        <span className="mt-3 flex items-center justify-between gap-3">
          <span className="min-w-0">
            <span className="block text-[1.05rem] font-bold tracking-tight">I personaggi della Bibbia</span>
            <span className="mt-0.5 block text-[0.86rem] text-muted">{LISTED_CHARACTERS.length} volti, ognuno con le sue storie</span>
          </span>
          <ChevronRight className="size-5 shrink-0 text-muted" />
        </span>
      </Link>
      {PLACES.map(({ to, label, Icon, tinta }) => (
        <Link key={to} to={to} className={`card-tap flex items-center gap-3 p-2.5 sm:flex-col sm:items-start sm:p-4 ${tinta}`}>
          <span className="ico">
            <Icon className="size-5" strokeWidth={2} />
          </span>
          <span className="min-w-0 text-[0.9rem] leading-tight font-semibold">{label}</span>
        </Link>
      ))}
    </div>
  );
}
