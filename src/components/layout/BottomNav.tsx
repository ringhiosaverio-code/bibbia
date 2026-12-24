import { NavLink, useLocation } from 'react-router';
import { BookOpen, Clapperboard, HandHeart, HeartHandshake, SunMedium } from 'lucide-react';

const ITEMS = [
  { to: '/', label: 'Oggi', Icon: SunMedium, match: (p: string) => p === '/' || p.startsWith('/giorno') },
  { to: '/bibbia', label: 'Bibbia', Icon: BookOpen, match: (p: string) => /^\/(bibbia|storie|salmi|personaggi)/.test(p) },
  { to: '/video', label: 'Cartoni', Icon: Clapperboard, match: (p: string) => p.startsWith('/video') },
  { to: '/momenti', label: 'Momenti', Icon: HeartHandshake, match: (p: string) => /^\/(momenti|motivazione|parla)/.test(p) },
  { to: '/preghiere', label: 'Preghiere', Icon: HandHeart, match: (p: string) => /^\/(preghiere|percorsi|messa)/.test(p) },
];

/** Cinque voci in una barra sospesa, a portata di pollice. Il percorso guidato di oggi usa tutto lo schermo. */
export function BottomNav() {
  const { pathname } = useLocation();
  if (pathname.startsWith('/oggi')) return null;
  return (
    <nav className="safe-bottom pointer-events-none fixed inset-x-0 bottom-0 z-50 bg-gradient-to-t from-bg via-bg/70 to-transparent px-3 pt-6" aria-label="Navigazione principale">
      <ul className="pointer-events-auto mx-auto mb-3 flex max-w-md items-stretch gap-0.5 rounded-[1.8rem] bg-card/90 p-1.5 shadow-lift ring-1 ring-[var(--card-line)] backdrop-blur-xl">
        {ITEMS.map(({ to, label, Icon, match }) => {
          const active = match(pathname);
          return (
            <li key={to} className="flex-1">
              <NavLink
                to={to}
                className={`flex flex-col items-center gap-1 rounded-[1.35rem] pt-2 pb-1.5 text-[0.68rem] leading-none font-semibold transition duration-200 active:scale-95 ${active ? 'bg-brand text-brand-ink' : 'text-muted hover:text-ink'}`}
                aria-current={active ? 'page' : undefined}
              >
                <Icon className="size-[1.35rem]" strokeWidth={active ? 2.2 : 1.9} />
                {label}
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
