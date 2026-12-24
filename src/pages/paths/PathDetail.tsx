import { Link, useParams } from 'react-router';
import { Check, Play, RotateCcw } from 'lucide-react';
import { TopBar, Page } from '@/components/layout/TopBar';
import { Hero, NotFoundBlock } from '@/components/blocks';
import { FavoriteButton } from '@/components/FavoriteButton';
import { Section } from '@/components/ui/primitives';
import { toast } from '@/components/ui/toast';
import { PATH_BY_ID } from '@/content';
import { formatRef } from '@/lib/bible/reference';
import { formatShortDate } from '@/lib/date';
import { useTitle } from '@/lib/hooks';
import { useUser } from '@/store/userStore';

export function PathDetail() {
  const { id = '' } = useParams();
  const path = PATH_BY_ID.get(id);
  const progress = useUser((s) => s.paths[id]);
  const resetPath = useUser((s) => s.resetPath);
  useTitle(path?.title ?? 'Percorsi');
  if (!path)
    return (
      <>
        <TopBar title="Percorsi" back="/percorsi" />
        <Page>
          <NotFoundBlock what="Percorso" />
        </Page>
      </>
    );
  const done = progress?.completed ?? [];
  const nextDay = path.days.findIndex((_, i) => !done.includes(i + 1)) + 1; // 0 se tutto completato
  const pct = (done.length / path.days.length) * 100;
  const fav = { key: `path:${path.id}`, type: 'path' as const, title: path.title, subtitle: path.subtitle, href: `/percorsi/${path.id}` };

  return (
    <>
      <TopBar title={path.title} back="/percorsi" actions={<FavoriteButton fav={fav} />} />
      <Page>
        <Hero scene={path.scene} eyebrow={`Percorso · ${path.days.length} giorni`} title={path.title} subtitle={path.subtitle}>
          <p className="reading mt-3">{path.description}</p>
          <div className="mt-4">
            <div className="flex items-center gap-3">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-card-2">
                <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${pct}%` }} />
              </div>
              <span className="text-sm font-semibold text-accent">
                {done.length}/{path.days.length}
              </span>
            </div>
            {progress && <p className="mt-1 text-xs text-muted">Iniziato il {formatShortDate(progress.startedAt)}</p>}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {nextDay > 0 ? (
              <Link to={`/percorsi/${path.id}/${nextDay}`} className="btn-primary">
                <Play className="size-4" />
                {done.length ? `Continua: giorno ${nextDay}` : 'Inizia il percorso'}
              </Link>
            ) : (
              <span className="btn-soft">
                <Check className="size-4" /> Percorso completato
              </span>
            )}
            {done.length > 0 && (
              <button
                className="btn-ghost"
                onClick={() => {
                  if (window.confirm('Vuoi ricominciare il percorso da capo? I giorni completati verranno azzerati.')) {
                    resetPath(path.id);
                    toast('Percorso azzerato', 'info');
                  }
                }}
              >
                <RotateCcw className="size-4" />
                Ricomincia
              </button>
            )}
          </div>
        </Hero>

        <Section title="I giorni">
          <ol className="card divide-y divide-line overflow-hidden">
            {path.days.map((d, i) => {
              const n = i + 1;
              const isDone = done.includes(n);
              return (
                <li key={n}>
                  <Link to={`/percorsi/${path.id}/${n}`} className="flex items-center gap-3 px-4 py-3 transition hover:bg-card-2">
                    <span
                      className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-semibold ${isDone ? 'bg-accent text-night' : n === nextDay ? 'border-2 border-accent text-accent' : 'bg-card-2 text-muted'}`}
                    >
                      {isDone ? <Check className="size-4" /> : n}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{d.title}</span>
                      <span className="block text-xs text-muted">{formatRef(d.ref)}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </Section>
      </Page>
    </>
  );
}
