import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { ArrowLeft, Search } from 'lucide-react';
import { Avatar } from './Avatar';

function useScrolled(px: number): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const check = () => setOn(window.scrollY > px);
    check();
    window.addEventListener('scroll', check, { passive: true });
    return () => window.removeEventListener('scroll', check);
  }, [px]);
  return on;
}

const ROUND = 'grid size-10 shrink-0 place-items-center rounded-full text-ink transition active:scale-95';

/**
 * Barra superiore. Nelle pagine principali (`back={false}`) porta il titolo grande, la ricerca e il profilo;
 * nelle pagine interne il titolo compare solo quando quello della pagina è uscito dallo schermo.
 */
export function TopBar({ title, back = true, actions, search = true }: { title?: string; back?: boolean | string; actions?: ReactNode; search?: boolean }) {
  const navigate = useNavigate();
  const scrolled = useScrolled(6);
  const bar = useRef<HTMLElement>(null);
  const [showTitle, setShowTitle] = useState(false);
  useEffect(() => {
    const h1 = back ? document.querySelector('main h1') : null;
    if (!h1) return setShowTitle(true);
    const io = new IntersectionObserver(([e]) => setShowTitle(!e.isIntersecting && e.boundingClientRect.top < 100), { rootMargin: '-56px 0px 0px 0px' });
    io.observe(h1);
    return () => io.disconnect();
  }, [back, title]);

  const goBack = () => {
    if (typeof back === 'string') navigate(back);
    else if (window.history.length > 1) navigate(-1);
    else navigate('/');
  };
  const surface = scrolled ? 'bg-bg/85 shadow-[0_1px_0_var(--line)] backdrop-blur-xl' : 'bg-bg/0';

  if (!back)
    return (
      <header ref={bar} className={`safe-top sticky top-0 z-40 transition-[background,box-shadow] duration-200 ${surface}`}>
        <div className={`mx-auto flex max-w-2xl items-center gap-2 px-5 transition-[height] duration-200 ${scrolled ? 'h-14' : 'h-[4.5rem]'}`}>
          <h1 className={`title-display min-w-0 flex-1 truncate transition-[font-size] duration-200 ${scrolled ? 'text-[1.15rem]' : 'text-[1.85rem]'}`}>{title}</h1>
          {actions}
          <Link to="/cerca" className={`${ROUND} bg-card-2`} aria-label="Cerca">
            <Search className="size-5" strokeWidth={2} />
          </Link>
          <Avatar />
        </div>
      </header>
    );
  return (
    <header ref={bar} className={`safe-top sticky top-0 z-40 transition-[background,box-shadow] duration-200 ${surface}`}>
      <div className="mx-auto flex h-14 max-w-2xl items-center gap-1 px-3">
        <button onClick={goBack} className={`${ROUND} hover:bg-card-2`} aria-label="Indietro">
          <ArrowLeft className="size-[1.35rem]" strokeWidth={2.1} />
        </button>
        <p className={`min-w-0 flex-1 truncate font-display text-base font-bold tracking-tight text-ink transition duration-200 ${showTitle ? '' : 'translate-y-1 opacity-0'}`} aria-hidden={!showTitle}>
          {title}
        </p>
        {actions}
        {search && (
          <Link to="/cerca" className={`${ROUND} hover:bg-card-2`} aria-label="Cerca">
            <Search className="size-5" strokeWidth={2} />
          </Link>
        )}
      </div>
    </header>
  );
}

/** Titolo grande in cima alle pagine interne che non ne hanno uno loro. */
export function PageTitle({ title, text }: { title: string; text?: ReactNode }) {
  return (
    <header className="mb-5">
      <h1 className="title-display text-[1.7rem] leading-tight">{title}</h1>
      {text && <p className="mt-1.5 text-[0.95rem] leading-relaxed text-muted">{text}</p>}
    </header>
  );
}

export function Page({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <main className={`mx-auto w-full max-w-2xl px-5 pt-2 pb-36 ${className}`}>{children}</main>;
}
