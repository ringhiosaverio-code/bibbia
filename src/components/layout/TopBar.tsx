import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { ChevronLeft, Search } from 'lucide-react';

/** Barra superiore delle pagine interne. */
export function TopBar({ title, back = true, actions, search = true }: { title?: string; back?: boolean | string; actions?: ReactNode; search?: boolean }) {
  const navigate = useNavigate();
  const goBack = () => {
    if (typeof back === 'string') navigate(back);
    else if (window.history.length > 1) navigate(-1);
    else navigate('/');
  };
  return (
    <header className="safe-top sticky top-0 z-40 border-b border-line/60 bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-2xl items-center gap-1 px-2">
        {back ? (
          <button onClick={goBack} className="rounded-full p-2 text-ink hover:bg-card-2" aria-label="Indietro">
            <ChevronLeft className="size-6" />
          </button>
        ) : (
          <span className="w-2" />
        )}
        <h1 className="min-w-0 flex-1 truncate font-display text-xl font-semibold text-ink">{title}</h1>
        {actions}
        {search && (
          <Link to="/cerca" className="rounded-full p-2 text-ink hover:bg-card-2" aria-label="Cerca">
            <Search className="size-5" />
          </Link>
        )}
      </div>
    </header>
  );
}

export function Page({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <main className={`mx-auto w-full max-w-2xl px-4 pt-4 pb-32 ${className}`}>{children}</main>;
}
