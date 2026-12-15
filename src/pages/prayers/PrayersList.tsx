import { Link } from 'react-router';
import { ChevronRight, Compass } from 'lucide-react';
import { TopBar, Page } from '@/components/layout/TopBar';
import { ContentIcon } from '@/components/ContentIcon';
import { Section } from '@/components/ui/primitives';
import { PATHS, PRAYERS, PRAYER_GROUPS } from '@/content';
import { useTitle } from '@/lib/hooks';
import { useUser } from '@/store/userStore';

export function PrayersList() {
  useTitle('Preghiere');
  const paths = useUser((s) => s.paths);
  const started = PATHS.filter((p) => paths[p.id]).length;
  return (
    <>
      <TopBar title="Preghiere" back={false} />
      <Page>
        <h1 className="title-display px-1 text-[2.2rem] leading-tight">Parlare con Dio</h1>
        <p className="reading mt-1 px-1">
          Preghiere originali, semplici e profonde, collegate alla Parola. Non sono formule da recitare a memoria: sono tracce da far diventare tue, con parole tue.
        </p>

        <Link to="/percorsi" className="card mt-5 flex items-center gap-4 p-4 transition hover:border-gold-soft">
          <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gold-bg text-gold">
            <Compass className="size-6" />
          </div>
          <div className="flex-1">
            <p className="font-display text-xl font-semibold">Percorsi spirituali</p>
            <p className="text-sm text-muted">{started ? `Hai ${started} ${started === 1 ? 'percorso' : 'percorsi'} in corso` : 'Cammini guidati di 7, 21 e 30 giorni'}</p>
          </div>
          <ChevronRight className="size-5 text-muted" />
        </Link>

        {PRAYER_GROUPS.map((g) => (
          <Section key={g.id} eyebrow="Preghiere" title={g.title}>
            <p className="mb-3 px-1 text-sm text-muted">{g.description}</p>
            <div className="card divide-y divide-line overflow-hidden">
              {PRAYERS.filter((p) => p.group === g.id).map((p) => (
                <Link key={p.id} to={`/preghiere/${p.id}`} className="flex items-center gap-3 px-4 py-3.5 transition hover:bg-card-2">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold-bg text-gold">
                    <ContentIcon name={p.icon} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{p.title}</span>
                    <span className="block truncate text-sm text-muted">{p.intro}</span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-muted" />
                </Link>
              ))}
            </div>
          </Section>
        ))}
      </Page>
    </>
  );
}
