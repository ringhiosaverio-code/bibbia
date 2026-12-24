import { useState } from 'react';
import { Link } from 'react-router';
import { Bookmark, Trash2 } from 'lucide-react';
import { TopBar, Page, PageTitle } from '@/components/layout/TopBar';
import { EmptyState } from '@/components/ui/primitives';
import { toast } from '@/components/ui/toast';
import { useTitle } from '@/lib/hooks';
import { useUser, type FavType } from '@/store/userStore';
import { formatShortDate } from '@/lib/date';

const LABELS: Record<FavType, string> = {
  verse: 'Versetti',
  story: 'Storie',
  psalm: 'Salmi',
  prayer: 'Preghiere',
  moment: 'Momenti',
  theme: 'Temi',
  path: 'Percorsi',
  thought: 'Pensieri',
  video: 'Video',
};

export function FavoritesPage() {
  useTitle('Preferiti');
  const favorites = useUser((s) => s.favorites);
  const removeFavorite = useUser((s) => s.removeFavorite);
  const [filter, setFilter] = useState<FavType | 'all'>('all');
  const types = (Object.keys(LABELS) as FavType[]).filter((t) => favorites.some((f) => f.type === t));
  const list = filter === 'all' ? favorites : favorites.filter((f) => f.type === filter);
  return (
    <>
      <TopBar title="Preferiti" back="/profilo" />
      <Page>
        <PageTitle title="Preferiti" />
        {favorites.length === 0 ? (
          <EmptyState
            icon={<Bookmark className="size-6" />}
            title="Nessun preferito"
            text="Tocca il segnalibro su un versetto, una storia, un salmo o una preghiera per ritrovarli qui."
            action={
              <Link to="/" className="btn-primary">
                Vai alla Home
              </Link>
            }
          />
        ) : (
          <>
            <div className="fila pb-1">
              <button onClick={() => setFilter('all')} className={`chip shrink-0 ${filter === 'all' ? 'chip-active' : ''}`}>
                Tutti · {favorites.length}
              </button>
              {types.map((t) => (
                <button key={t} onClick={() => setFilter(t)} className={`chip shrink-0 ${filter === t ? 'chip-active' : ''}`}>
                  {LABELS[t]} · {favorites.filter((f) => f.type === t).length}
                </button>
              ))}
            </div>
            <ul className="card mt-4 divide-y divide-line overflow-hidden">
              {list.map((f) => (
                <li key={f.key} className="flex items-center gap-2 pr-2">
                  <Link to={f.href} className="min-w-0 flex-1 px-4 py-3 transition hover:bg-card-2">
                    <p className="text-[0.78rem] font-semibold text-accent">{LABELS[f.type]}</p>
                    <p className="truncate font-semibold">{f.title}</p>
                    {f.subtitle && <p className="line-clamp-2 text-[0.9rem] leading-snug text-muted">{f.subtitle}</p>}
                    <p className="mt-1 text-[0.76rem] text-muted">Salvato il {formatShortDate(f.savedAt)}</p>
                  </Link>
                  <button
                    onClick={() => {
                      removeFavorite(f.key);
                      toast('Rimosso dai preferiti', 'info');
                    }}
                    className="rounded-full p-2 text-muted hover:bg-card-2 hover:text-rose"
                    aria-label={`Rimuovi ${f.title}`}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </Page>
    </>
  );
}
