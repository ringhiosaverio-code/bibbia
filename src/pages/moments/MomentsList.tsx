import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';
import { TopBar, Page } from '@/components/layout/TopBar';
import { AskBox } from '@/components/AskBox';
import { ContentIcon } from '@/components/ContentIcon';
import { Tile } from '@/components/blocks';
import { VideosPromo } from '@/components/VideoCard';
import { Section } from '@/components/ui/primitives';
import { MOMENTS, THEMES } from '@/content';
import { useTitle } from '@/lib/hooks';

const EXAMPLES = ['Ho paura di non farcela', 'Nessuno mi capisce', 'Ho sbagliato', 'Domani ho una prova importante'];

export function MomentsList() {
  useTitle('Momenti');
  return (
    <>
      <TopBar title="Momenti" back={false} />
      <Page>
        <section className="tinta-momenti rounded-[1.75rem] bg-brand p-5 text-white shadow-lift dark:bg-card" aria-labelledby="come-stai">
          <h2 id="come-stai" className="font-display text-[1.35rem] leading-tight font-bold tracking-[-0.028em]">
            Come stai, davvero?
          </h2>
          <p className="mt-1 text-[0.93rem] leading-relaxed text-white/80">Scrivilo con parole tue: trovi versetti, una storia e una preghiera per te.</p>
          <AskBox className="mt-4 dark:bg-card-2" />
          <div className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5">
            {EXAMPLES.map((e) => (
              <Link key={e} to="/parla" state={{ text: e }} className="flex min-h-10 shrink-0 items-center rounded-full bg-white/14 px-4 text-[0.85rem] font-medium transition active:scale-95">
                {e}
              </Link>
            ))}
          </div>
        </section>

        <Section title="Che cosa stai vivendo?" className="mt-8">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {MOMENTS.map((m) => (
              <Tile key={m.id} to={`/momenti/${m.id}`} icon={m.icon} scene={m.scene} title={m.title} />
            ))}
          </div>
        </Section>

        <Section title="Da guardare quando sei giù">
          <VideosPromo />
        </Section>

        <Section title="Motivazione e fede">
          <div className="card tinta-fede divide-y divide-line overflow-hidden">
            {THEMES.map((t) => (
              <Link key={t.id} to={`/motivazione/${t.id}`} className="flex items-center gap-3.5 px-4 py-2.5 transition hover:bg-card-2 active:bg-card-2">
                <span className="ico">
                  <ContentIcon name={t.icon} className="size-5" />
                </span>
                <span className="min-w-0 flex-1 leading-snug font-semibold">{t.title}</span>
                <ChevronRight className="size-5 shrink-0 text-muted" />
              </Link>
            ))}
          </div>
        </Section>
      </Page>
    </>
  );
}
