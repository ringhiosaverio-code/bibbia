import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Check, ChevronRight, HandHeart, Play } from 'lucide-react';
import { SceneImage } from './SceneImage';
import { Cover, PlayDot } from './VideoCard';
import { ContentIcon } from './ContentIcon';
import { ListenButton, useActiveSegment } from './ListenButton';
import { FavoriteButton, type FavInput } from './FavoriteButton';
import { SourceBadge } from './ui/primitives';
import { VIDEO_BY_STORY } from '@/content';
import { formatPassage } from '@/lib/bible/reference';
import { cartoonOf, clock } from '@/lib/cartoons';
import { prayerSegments } from '@/lib/listen';
import { useUser } from '@/store/userStore';
import { toast } from './ui/toast';
import type { IconName, SceneName, StoryHead, VideoLight } from '@/types/content';

/** Intestazione illustrata delle pagine di dettaglio. */
export function Hero({ scene, video, story, eyebrow, title, subtitle, children }: { scene: SceneName; video?: VideoLight; story?: string; eyebrow?: string; title: string; subtitle?: string; children?: ReactNode }) {
  const cartoon = video && cartoonOf(video);
  return (
    <header>
      {cartoon ? (
        <Link to={`/video/${video.id}`} aria-label={`Guarda il cartone: ${video.title}`} className="group relative block aspect-[16/9] w-full overflow-hidden rounded-[1.75rem] shadow-soft transition active:scale-[0.99]">
          <Cover video={video} story={story} eager className="transition duration-700 group-hover:scale-105" />
          <span className="absolute inset-0 bg-gradient-to-t from-night/70 to-transparent to-55%" />
          <span className="absolute inset-0 grid place-items-center">
            <PlayDot />
          </span>
          <span className="su-foto absolute inset-x-4 bottom-3 flex items-end justify-between gap-3 text-white">
            <span className="text-[0.95rem] font-semibold">Guarda il cartone</span>
            <span className="text-[0.8rem] font-semibold">{clock(cartoon.duration)}</span>
          </span>
        </Link>
      ) : (
        <SceneImage scene={scene} eager className="aspect-[16/9] w-full rounded-[1.75rem] shadow-soft" />
      )}
      <div className="pt-5">
        {eyebrow && <p className="eyebrow mb-1">{eyebrow}</p>}
        <h1 className="title-display text-[1.95rem] leading-[1.12] text-balance">{title}</h1>
        {subtitle && <p className="mt-2 text-[0.97rem] leading-relaxed text-muted">{subtitle}</p>}
        {children}
      </div>
    </header>
  );
}

/** Intestazione semplice (senza illustrazione) con icona. */
export function IconHeader({ icon, eyebrow, title, subtitle, children }: { icon: IconName; eyebrow?: string; title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <header>
      <div className="mb-3.5 grid size-14 place-items-center rounded-[1.15rem] bg-accent-bg text-accent">
        <ContentIcon name={icon} className="size-7" />
      </div>
      {eyebrow && <p className="eyebrow mb-1">{eyebrow}</p>}
      <h1 className="title-display text-[1.95rem] leading-[1.12] text-balance">{title}</h1>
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
      <div className="px-5 pt-5">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
          <span className="eyebrow">{eyebrow}</span>
          <SourceBadge kind="preghiera" />
        </div>
        <h3 className="title-display text-[1.35rem] leading-tight text-balance">{title}</h3>
      </div>
      <div className="reading px-5 pt-3 pb-5 text-[calc(1.2rem*var(--reading-scale))] text-ink">
        {paragraphs.map((p, i) => (
          <p key={i} className={active === i ? 'tts-active' : ''}>
            {p}
          </p>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2 px-4 pb-4">
        <ListenButton sourceId={sourceId} title={title} segments={prayerSegments(paragraphs)} />
        {prayedButton && (
          <button
            className={prayed ? 'btn-soft' : 'btn-ghost'}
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

export function StoryCard({ story, compact = false }: { story: StoryHead; compact?: boolean }) {
  const video = VIDEO_BY_STORY.get(story.id);
  const cartoon = video && cartoonOf(video);
  return (
    <Link to={`/storie/${story.id}`} className="card-tap flex items-center gap-3.5 p-2.5 pr-3">
      {cartoon ? (
        <span className={`relative block ${compact ? 'size-20' : 'size-[6.25rem]'} shrink-0 overflow-hidden rounded-2xl`}>
          <Cover video={video} story={story.id} sizes="11rem" />
          <span className="absolute right-1.5 bottom-1.5 grid size-7 place-items-center rounded-full bg-white/95 text-night shadow-lift" role="img" aria-label="Con il cartone animato">
            <Play className="ml-0.5 size-3 fill-current" />
          </span>
        </span>
      ) : (
        <SceneImage scene={story.scene} className={`${compact ? 'size-20' : 'size-[6.25rem]'} shrink-0 rounded-2xl`} />
      )}
      <span className="min-w-0 flex-1 py-1">
        <span className="tinta-storie block text-[0.78rem] font-semibold text-tinta">{formatPassage(story.passage)}</span>
        <span className="mt-0.5 block text-[1.02rem] leading-snug font-bold tracking-tight">{story.title}</span>
        {!compact && <span className="mt-1 line-clamp-2 text-[0.87rem] leading-snug text-muted">{story.summary}</span>}
      </span>
      <ChevronRight className="size-5 shrink-0 text-muted" />
    </Link>
  );
}

/** Anteprima di una storia per le file che scorrono: immagine, passo biblico e titolo. */
export function StoryTile({ story, title, seen = false, className = '' }: { story: StoryHead; title?: string; seen?: boolean; className?: string }) {
  const video = VIDEO_BY_STORY.get(story.id);
  const cartoon = video && cartoonOf(video);
  return (
    <Link to={`/storie/${story.id}`} className={`group block transition active:scale-[0.98] ${className}`}>
      <span className="relative block aspect-[4/3] overflow-hidden rounded-[1.35rem] bg-bg-soft shadow-soft">
        {cartoon ? (
          <Cover video={video} story={story.id} sizes="15rem" className="transition duration-700 group-hover:scale-105" />
        ) : (
          <SceneImage scene={story.scene} className="absolute inset-0 h-full w-full transition duration-700 group-hover:scale-105" />
        )}
        {cartoon && (
          <span className="absolute right-2 bottom-2 grid size-8 place-items-center rounded-full bg-white/95 text-night shadow-lift" role="img" aria-label="Con il cartone animato">
            <Play className="ml-0.5 size-3.5 fill-current" />
          </span>
        )}
        {seen && (
          <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-night/70 px-2 py-1 text-[0.68rem] leading-none font-semibold text-white">
            <Check className="size-3" strokeWidth={3} /> Letta
          </span>
        )}
      </span>
      <span className="mt-2 block px-1">
        <span className="tinta-storie block truncate text-[0.76rem] font-semibold text-tinta">{formatPassage(story.passage)}</span>
        <span className="mt-0.5 line-clamp-2 text-[0.95rem] leading-snug font-semibold">{title ?? story.title}</span>
      </span>
    </Link>
  );
}

/** Riquadro per le griglie di categorie: il paesaggio con il titolo sopra, oppure un'icona nella tinta della sezione. */
export function Tile({ to, icon, scene, title, subtitle }: { to: string; icon: IconName; scene?: SceneName; title: string; subtitle?: string }) {
  if (scene)
    return (
      <Link to={to} className="group relative isolate flex min-h-[9.25rem] flex-col justify-between overflow-hidden rounded-[1.5rem] bg-night p-3.5 text-white shadow-soft transition active:scale-[0.98]">
        <SceneImage scene={scene} className="absolute inset-0 -z-20 h-full w-full transition duration-700 group-hover:scale-105" />
        <span className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(9_13_46/0.16),rgb(9_13_46/0.8)_88%)]" />
        <span className="grid size-9 place-items-center rounded-full bg-night/45 backdrop-blur-sm">
          <ContentIcon name={icon} className="size-[1.1rem]" />
        </span>
        <span>
          <span className="su-foto block text-[1rem] leading-tight font-bold tracking-tight text-balance">{title}</span>
          {subtitle && <span className="su-foto mt-0.5 line-clamp-2 text-[0.78rem] leading-snug text-white/90">{subtitle}</span>}
        </span>
      </Link>
    );
  return (
    <Link to={to} className="card-tap flex min-h-[7.5rem] flex-col justify-between p-3.5">
      <span className="ico">
        <ContentIcon name={icon} className="size-5" />
      </span>
      <span className="mt-3">
        <span className="block text-[0.97rem] leading-tight font-bold tracking-tight">{title}</span>
        {subtitle && <span className="mt-0.5 line-clamp-2 text-[0.8rem] leading-snug text-muted">{subtitle}</span>}
      </span>
    </Link>
  );
}

/** Blocco con titolo piccolo ed etichetta della fonte. */
export function Labeled({ title, kind = 'riflessione', children, id }: { title: string; kind?: 'riflessione' | 'bibbia' | 'preghiera' | 'parafrasi'; children: ReactNode; id?: string }) {
  return (
    <section id={id} className="card scroll-mt-20 p-5">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h3 className="title-display text-[1.12rem]">{title}</h3>
        <SourceBadge kind={kind} />
      </div>
      {children}
    </section>
  );
}

export function NotFoundBlock({ what = 'Contenuto' }: { what?: string }) {
  return (
    <div className="card mt-6 p-8 text-center">
      <h2 className="title-display text-xl">{what} non trovato</h2>
      <p className="mt-2 text-sm text-muted">Il collegamento potrebbe essere errato o il contenuto non esiste più.</p>
      <Link to="/" className="btn-primary mt-5">
        Torna alla Home
      </Link>
    </div>
  );
}
