import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Check, ChevronRight, HandHeart } from 'lucide-react';
import { SceneArt } from './SceneArt';
import { ContentIcon } from './ContentIcon';
import { ListenButton, useActiveSegment } from './ListenButton';
import { FavoriteButton, type FavInput } from './FavoriteButton';
import { SourceBadge } from './ui/primitives';
import { formatPassage } from '@/lib/bible/reference';
import { prayerSegments } from '@/lib/listen';
import { useUser } from '@/store/userStore';
import { toast } from './ui/toast';
import type { IconName, SceneName, Story } from '@/types/content';

/** Intestazione illustrata delle pagine di dettaglio. */
export function Hero({ scene, eyebrow, title, subtitle, children }: { scene: SceneName; eyebrow?: string; title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <header className="card relative overflow-hidden">
      <SceneArt scene={scene} className="h-44 w-full" />
      <div className="p-5">
        {eyebrow && <p className="eyebrow mb-1">{eyebrow}</p>}
        <h1 className="title-display text-[2.1rem] leading-[1.1]">{title}</h1>
        {subtitle && <p className="mt-2 text-[0.95rem] text-muted">{subtitle}</p>}
        {children}
      </div>
    </header>
  );
}

/** Intestazione semplice (senza illustrazione) con icona. */
export function IconHeader({ icon, eyebrow, title, subtitle, children }: { icon: IconName; eyebrow?: string; title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <header className="px-1">
      <div className="mb-3 grid size-14 place-items-center rounded-2xl bg-gold-bg text-gold">
        <ContentIcon name={icon} className="size-7" />
      </div>
      {eyebrow && <p className="eyebrow mb-1">{eyebrow}</p>}
      <h1 className="title-display text-[2.1rem] leading-[1.1]">{title}</h1>
      {subtitle && <p className="reading mt-2">{subtitle}</p>}
      {children}
    </header>
  );
}

/**
 * Preghiera originale (mai presentata come testo biblico).
 * Si può ascoltare, salvare e segnare come pregata (statistiche del calendario spirituale).
 */
export function PrayerBlock({ id, title, paragraphs, fav, eyebrow = 'Preghiera', prayedButton = true }: { id: string; title: string; paragraphs: string[]; fav?: FavInput; eyebrow?: string; prayedButton?: boolean }) {
  const sourceId = `prayer-text:${id}`;
  const active = useActiveSegment(sourceId);
  const logActivity = useUser((s) => s.logActivity);
  const [prayed, setPrayed] = useState(false);
  return (
    <article className="card overflow-hidden">
      <div className="border-b border-line bg-card-2/60 px-5 py-4">
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <span className="eyebrow">{eyebrow}</span>
          <SourceBadge kind="preghiera" />
        </div>
        <h3 className="title-display text-2xl leading-tight">{title}</h3>
      </div>
      <div className="reading px-5 py-4 italic">
        {paragraphs.map((p, i) => (
          <p key={i} className={active === i ? 'tts-active' : ''}>
            {p}
          </p>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-3">
        <ListenButton sourceId={sourceId} title={title} segments={prayerSegments(paragraphs)} />
        {prayedButton && (
          <button
            className={prayed ? 'btn-gold' : 'btn-ghost'}
            disabled={prayed}
            onClick={() => {
              logActivity('prayed');
              setPrayed(true);
              toast('Annotato nel tuo calendario spirituale');
            }}
          >
            {prayed ? <Check className="size-4" /> : <HandHeart className="size-4" />}
            {prayed ? 'Pregata' : 'Ho pregato'}
          </button>
        )}
        {fav && (
          <div className="ml-auto">
            <FavoriteButton fav={fav} />
          </div>
        )}
      </div>
    </article>
  );
}

export function StoryCard({ story, compact = false }: { story: Story; compact?: boolean }) {
  return (
    <Link to={`/storie/${story.id}`} className="card group flex overflow-hidden transition hover:border-gold-soft">
      <SceneArt scene={story.scene} className={`${compact ? 'w-24' : 'w-28'} shrink-0 self-stretch object-cover`} />
      <div className="min-w-0 flex-1 p-4">
        <p className="eyebrow mb-0.5">{story.testament === 'AT' ? 'Antico Testamento' : 'Nuovo Testamento'}</p>
        <h3 className="title-display text-xl leading-tight">{story.title}</h3>
        <p className="mt-0.5 text-xs font-medium text-gold">{formatPassage(story.passage)}</p>
        {!compact && <p className="mt-1.5 line-clamp-2 text-sm text-muted">{story.summary}</p>}
      </div>
      <ChevronRight className="mr-3 size-4 shrink-0 self-center text-muted transition group-hover:translate-x-0.5" />
    </Link>
  );
}

/** Riquadro con un'icona e un titolo, per le griglie di categorie. */
export function Tile({ to, icon, scene, title, subtitle }: { to: string; icon: IconName; scene?: SceneName; title: string; subtitle?: string }) {
  return (
    <Link to={to} className="card group relative flex min-h-[8.5rem] flex-col overflow-hidden transition hover:border-gold-soft active:scale-[0.98]">
      {scene && <SceneArt scene={scene} className="absolute inset-0 h-full w-full opacity-[0.16] transition group-hover:opacity-25 dark:opacity-25" />}
      <div className="relative flex flex-1 flex-col p-4">
        <div className="mb-auto grid size-10 place-items-center rounded-xl bg-gold-bg text-gold">
          <ContentIcon name={icon} className="size-5" />
        </div>
        <h3 className="mt-3 font-display text-[1.2rem] leading-tight font-semibold text-ink">{title}</h3>
        {subtitle && <p className="mt-0.5 line-clamp-2 text-xs text-muted">{subtitle}</p>}
      </div>
    </Link>
  );
}

/** Blocco con titolo piccolo ed etichetta della fonte. */
export function Labeled({ title, kind = 'riflessione', children, id }: { title: string; kind?: 'riflessione' | 'bibbia' | 'preghiera' | 'parafrasi'; children: ReactNode; id?: string }) {
  return (
    <section id={id} className="card scroll-mt-20 p-5">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h3 className="eyebrow">{title}</h3>
        <SourceBadge kind={kind} />
      </div>
      {children}
    </section>
  );
}

export function NotFoundBlock({ what = 'Contenuto' }: { what?: string }) {
  return (
    <div className="card mt-6 p-8 text-center">
      <h2 className="title-display text-2xl">{what} non trovato</h2>
      <p className="mt-2 text-sm text-muted">Il collegamento potrebbe essere errato o il contenuto non esiste più.</p>
      <Link to="/" className="btn-primary mt-5">
        Torna alla Home
      </Link>
    </div>
  );
}
