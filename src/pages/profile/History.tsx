import { Link } from 'react-router';
import { History } from 'lucide-react';
import { TopBar, Page, PageTitle } from '@/components/layout/TopBar';
import { EmptyState } from '@/components/ui/primitives';
import { toast } from '@/components/ui/toast';
import { useTitle } from '@/lib/hooks';
import { relativeTime } from '@/lib/date';
import { useUser, type HistoryItem } from '@/store/userStore';

const KIND: Record<HistoryItem['type'], string> = {
  chapter: 'Bibbia',
  verse: 'Versetto',
  story: 'Storia',
  psalm: 'Salmo',
  prayer: 'Preghiera',
  moment: 'Momento',
  theme: 'Tema',
  path: 'Percorso',
  thought: 'Pensiero',
  video: 'Video-racconto',
  assistant: 'Parla con la Parola',
  mass: 'Santa Messa',
};

export function HistoryPage() {
  useTitle('Cronologia');
  const history = useUser((s) => s.history);
  const clearHistory = useUser((s) => s.clearHistory);
  return (
    <>
      <TopBar
        title="Cronologia"
        back="/profilo"
        actions={
          history.length > 0 && (
            <button
              className="rounded-full px-3 py-1.5 text-sm font-medium text-accent hover:bg-card-2"
              onClick={() => {
                if (window.confirm('Cancellare tutta la cronologia di lettura?')) {
                  clearHistory();
                  toast('Cronologia cancellata', 'info');
                }
              }}
            >
              Cancella
            </button>
          )
        }
      />
      <Page>
        <PageTitle title="Cronologia di lettura" />
        {history.length === 0 ? (
          <EmptyState icon={<History className="size-6" />} title="Nessuna lettura recente" text="Qui troverai i capitoli, le storie, i salmi e le preghiere che hai aperto." />
        ) : (
          <ul className="card divide-y divide-line overflow-hidden">
            {history.map((h) => (
              <li key={h.key}>
                <Link to={h.href} className="flex items-center gap-3 px-4 py-3 transition hover:bg-card-2">
                  <span className="min-w-0 flex-1">
                    <span className="block text-[0.78rem] font-semibold text-accent">{KIND[h.type]}</span>
                    <span className="block truncate font-semibold">{h.title}</span>
                    {h.subtitle && <span className="block truncate text-[0.87rem] text-muted">{h.subtitle}</span>}
                  </span>
                  <span className="shrink-0 text-xs text-muted">{relativeTime(h.at)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Page>
    </>
  );
}
