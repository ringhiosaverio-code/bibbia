import { NavLink, useLocation } from 'react-router';
import { BookOpen, HandHeart, House, HeartHandshake, MonitorPlay, UserRound } from 'lucide-react';

const ITEMS = [
  { to: '/', label: 'Home', Icon: House, match: (p: string) => p === '/' || p.startsWith('/giorno') },
  { to: '/bibbia', label: 'Bibbia', Icon: BookOpen, match: (p: string) => /^\/(bibbia|storie|salmi)/.test(p) },
  { to: '/video', label: 'Video', Icon: MonitorPlay, match: (p: string) => p.startsWith('/video') },
  { to: '/momenti', label: 'Momenti', Icon: HeartHandshake, match: (p: string) => /^\/(momenti|motivazione|parla)/.test(p) },
  { to: '/preghiere', label: 'Preghiere', Icon: HandHeart, match: (p: string) => /^\/(preghiere|percorsi|messa)/.test(p) },
  { to: '/profilo', label: 'Profilo', Icon: UserRound, match: (p: string) => p.startsWith('/profilo') },
];

export function BottomNav() {
  const { pathname } = useLocation();
  return (
    <nav className="safe-bottom fixed inset-x-0 bottom-0 z-50 border-t border-line/70 bg-bg/90 backdrop-blur-md" aria-label="Navigazione principale">
      <ul className="mx-auto flex max-w-2xl items-stretch justify-around px-1">
        {ITEMS.map(({ to, label, Icon, match }) => {
          const active = match(pathname);
          return (
            <li key={to} className="flex-1">
              <NavLink
                to={to}
                className={`group flex flex-col items-center gap-0.5 pt-2.5 pb-2 text-[0.68rem] font-medium tracking-wide transition ${active ? 'text-gold' : 'text-muted hover:text-ink'}`}
                aria-current={active ? 'page' : undefined}
              >
                <span className={`grid h-7 w-12 place-items-center rounded-full transition ${active ? 'bg-gold-bg' : ''}`}>
                  <Icon className="size-[1.3rem]" strokeWidth={active ? 2 : 1.6} />
                </span>
                {label}
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
