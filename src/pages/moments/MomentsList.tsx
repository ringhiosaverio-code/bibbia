import { Link } from 'react-router';
import { MessageCircleHeart, Sparkles } from 'lucide-react';
import { TopBar, Page } from '@/components/layout/TopBar';
import { Tile } from '@/components/blocks';
import { VideosPromo } from '@/components/VideoCard';
import { Section } from '@/components/ui/primitives';
import { MOMENTS } from '@/content';
import { useTitle } from '@/lib/hooks';

export function MomentsList() {
  useTitle('Momenti');
  return (
    <>
      <TopBar title="Momenti" back={false} />
      <Page>
        <h1 className="title-display px-1 text-[2.2rem] leading-tight">Che cosa stai vivendo?</h1>
        <p className="reading mt-1 px-1">Scegli il momento più vicino a ciò che senti: troverai versetti spiegati, storie, una riflessione, un incoraggiamento e una preghiera.</p>

        <Link to="/parla" className="card mt-5 flex items-center gap-4 bg-night p-4 text-[#f3ebdd] transition hover:brightness-110 dark:bg-card-2">
          <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gold-soft/20 text-gold-soft">
            <MessageCircleHeart className="size-6" />
          </div>
          <div>
            <p className="font-display text-xl font-semibold">Parla con la Parola</p>
            <p className="text-sm text-[#d8cfbf]">Scrivi con parole tue come ti senti: ti proporremo versetti, una storia e una preghiera.</p>
          </div>
        </Link>

        <VideosPromo className="mt-3" />

        <div className="mt-6 grid grid-cols-2 gap-3">
          {MOMENTS.map((m) => (
            <Tile key={m.id} to={`/momenti/${m.id}`} icon={m.icon} scene={m.scene} title={m.title} />
          ))}
        </div>

        <Section eyebrow="Anche" title="Motivazione e fede">
          <Link to="/motivazione" className="card flex items-center gap-4 p-4 transition hover:border-gold-soft">
            <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gold-bg text-gold">
              <Sparkles className="size-6" />
            </div>
            <div>
              <p className="font-medium">Credere in sé stessi, non arrendersi, i tempi di Dio…</p>
              <p className="text-sm text-muted">13 temi con versetti, storie, riflessioni e preghiere.</p>
            </div>
          </Link>
        </Section>
      </Page>
    </>
  );
}
