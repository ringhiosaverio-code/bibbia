import { Suspense, use } from 'react';
import { Link, useParams } from 'react-router';
import { BookMarked, BookOpen, ChevronLeft, ChevronRight, Compass, Lightbulb, Wind } from 'lucide-react';
import { ExplainedVerse } from '@/components/VerseCard';
import { PrayerBlock, NotFoundBlock } from '@/components/blocks';
import { SceneImage } from '@/components/SceneImage';
import { ShareButton } from '@/components/ShareSheet';
import { FavoriteButton } from '@/components/FavoriteButton';
import { CartoonRow } from '@/components/VideoCard';
import { DailyJourney } from '@/components/home/DailyJourney';
import { Explore } from '@/components/home/Explore';
import { FeelingPills } from '@/components/home/FeelingPills';
import { TodayHero } from '@/components/home/TodayHero';
import { ForYouCard } from '@/components/ForYouCard';
import { MassCard, MassDayLinks } from '@/components/mass/MassCard';
import { ListenCard } from '@/components/ListenCard';
import { Section, SeeAll, SourceBadge } from '@/components/ui/primitives';
import { TopBar, Page } from '@/components/layout/TopBar';
import { dailyFor, type Daily } from '@/lib/daily';
import { dayKey, dayNumber, formatFullDate, formatLongDate, fromDayKey } from '@/lib/date';
import { feastOn, seasonOf } from '@/lib/liturgical';
import { nextCelebration } from '@/lib/liturgy';
import { formatPassage, formatRef, readerHref } from '@/lib/bible/reference';
import { chapterName, getBook } from '@/lib/bible/books';
import { useTitle } from '@/lib/hooks';
import { useUser } from '@/store/userStore';
import { PATH_BY_ID } from '@/content';
import { loadStory } from '@/content/loadStory';

/** I quattro blocchi quotidiani: versetto, preghiera, storia, pensiero. */
function DailyContent({ daily, isToday }: { daily: Daily; isToday: boolean }) {
  const { verse, prayer, story, thought } = daily;
  const label = isToday ? 'di oggi' : 'del giorno';
  const prayerFavKey = prayer.id.startsWith('moment:') ? `momentprayer:${prayer.id.slice(7)}` : prayer.id;
  return (
    <>
      <Section eyebrow={`Versetto ${label}`} title="La Parola per te">
        <ExplainedVerse refId={verse.ref} variant="hero" open />
      </Section>

      <Section eyebrow={`Preghiera ${label}`} title={prayer.theme} action={<SeeAll to={prayer.href} label="Apri" />}>
        <PrayerBlock
          id={`daily-${prayer.id}`}
          title={prayer.title}
          paragraphs={prayer.text}
          fav={{ key: prayerFavKey, type: 'prayer', title: prayer.title, subtitle: prayer.theme, href: prayer.href }}
        />
      </Section>

      <Section eyebrow={`Storia ${label}`} title={story.title}>
        <article className="card overflow-hidden">
          <SceneImage scene={story.scene} className="aspect-video w-full" />
          <div className="space-y-4 p-5">
            <div className="flex flex-wrap items-center gap-2">
              <Link to={readerHref(story.passage)} className="font-display text-base font-semibold text-accent hover:underline">
                {formatPassage(story.passage)}
              </Link>
              <SourceBadge kind="parafrasi" />
            </div>
            <p className="reading">{story.summary}</p>
            <Suspense fallback={<div className="skeleton h-64 rounded-2xl" />}>
              <StoryLines id={story.id} />
            </Suspense>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Link to={`/storie/${story.id}`} className="btn-primary">
                <BookOpen className="size-4" />
                Leggi il racconto completo
              </Link>
              <FavoriteButton fav={{ key: `story:${story.id}`, type: 'story', title: story.title, subtitle: formatPassage(story.passage), href: `/storie/${story.id}` }} />
            </div>
          </div>
        </article>
      </Section>

      <Section eyebrow={`Pensiero ${label}`}>
        <article className="relative overflow-hidden rounded-[var(--radius-card)] bg-night p-6 text-white shadow-soft dark:bg-card-2">
          <Lightbulb className="absolute top-5 right-5 size-6 text-gold-soft/70" />
          <div className="mb-3">
            <span className="label-badge bg-white/12 text-gold-soft">Riflessione</span>
          </div>
          <p className="pr-6 font-serif text-[1.4rem] leading-[1.42]">{thought.text}</p>
          <div className="mt-4 flex items-center justify-between gap-2">
            {thought.ref ? (
              <Link to={readerHref(thought.ref)} className="text-sm font-medium text-gold-soft hover:underline">
                Leggi {formatRef(thought.ref)}
              </Link>
            ) : (
              <span />
            )}
            <div className="flex items-center [&_button]:text-white/80 [&_button]:hover:bg-white/10">
              <ShareButton title="Pensiero del giorno" text={`${thought.text}\n— La Parola`} />
              <FavoriteButton fav={{ key: `thought:${thought.text.slice(0, 40)}`, type: 'thought', title: 'Pensiero', subtitle: thought.text, href: `/giorno/${dayKey(daily.date)}` }} />
            </div>
          </div>
        </article>
      </Section>
    </>
  );
}

function ContinueCards() {
  const bookmark = useUser((s) => s.bookmark);
  const paths = useUser((s) => s.paths);
  const active = Object.entries(paths)
    .map(([id, p]) => ({ path: PATH_BY_ID.get(id), p }))
    .filter((x) => x.path && x.p.completed.length < x.path.days.length)
    .sort((a, b) => b.p.updatedAt - a.p.updatedAt)[0];
  const book = bookmark ? getBook(bookmark.book) : undefined;
  if (!book && !active) return null;
  return (
    <Section title="Riprendi da dove eri">
      <div className="grid gap-2.5">
        {book && bookmark && (
          <Link to={`/bibbia/${bookmark.book}/${bookmark.chapter}${bookmark.verse ? `?v=${bookmark.verse}` : ''}`} className="card-tap tinta-bibbia flex items-center gap-3.5 p-3 pr-4">
            <span className="ico">
              <BookMarked className="size-5" strokeWidth={2} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[0.8rem] text-muted">Continua a leggere</span>
              <span className="block truncate font-semibold">
                {chapterName(book.id)} {bookmark.chapter}
                {bookmark.verse ? `:${bookmark.verse}` : ''}
              </span>
            </span>
            <ChevronRight className="size-5 text-muted" />
          </Link>
        )}
        {active?.path && (
          <Link to={`/percorsi/${active.path.id}`} className="card-tap tinta-percorsi flex items-center gap-3.5 p-3 pr-4">
            <span className="ico">
              <Compass className="size-5" strokeWidth={2} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{active.path.title}</span>
              <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-card-2">
                <span className="block h-full rounded-full bg-tinta" style={{ width: `${(active.p.completed.length / active.path.days.length) * 100}%` }} />
              </span>
            </span>
            <span className="text-[0.88rem] font-semibold text-muted">
              {active.p.completed.length}/{active.path.days.length}
            </span>
          </Link>
        )}
      </div>
    </Section>
  );
}

/** La pagina di apertura: il versetto, i quattro passi di oggi, e poi tutto il resto dell'app a un tocco. */
/** Contesto, insegnamento e riflessione della storia del giorno: si caricano dopo il resto della pagina. */
function StoryLines({ id }: { id: string }) {
  const story = use(loadStory(id));
  return (
    <>
      <div>
        <h3 className="eyebrow mb-1">Il contesto</h3>
        <p className="reading">{story.context[0]}</p>
      </div>
      <div>
        <h3 className="eyebrow mb-1">Insegnamento principale</h3>
        <p className="reading">{story.lessons[0]}</p>
      </div>
      <div>
        <h3 className="eyebrow mb-1">Cosa impariamo oggi</h3>
        <p className="reading">{story.application[0]}</p>
      </div>
      <div className="rounded-2xl bg-card-2 p-4">
        <h3 className="eyebrow mb-1">Riflessione finale</h3>
        <p className="reading italic">{story.meaning[story.meaning.length - 1]}</p>
      </div>
    </>
  );
}

export function HomePage() {
  useTitle();
  const now = new Date();
  const daily = dailyFor(now);
  const mass = nextCelebration(now);
  // la Messa sale in alto quando è vicina: oggi o domani
  const massSoon = dayNumber(mass.date) - dayNumber(now) <= 1;
  const massSection = (
    <Section title="Santa Messa" action={<SeeAll to="/messa/anno" label="Tutto l'anno" />}>
      <MassCard />
    </Section>
  );
  return (
    <>
      <TodayHero daily={daily} now={now} />
      <Page className="pt-5!">
        <Link to="/il-mio-momento" className="mb-4 flex items-center gap-3 rounded-[var(--radius-card)] bg-night p-4 text-white shadow-soft transition active:scale-[0.99] dark:bg-card-2">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gold-soft text-night">
            <Wind className="size-5" strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-bold tracking-tight">Il mio momento</span>
            <span className="block text-[0.82rem] leading-snug text-white/75">Come ti senti? Cinque minuti guidati, anche prima di una partita.</span>
          </span>
          <ChevronRight className="size-5 shrink-0 text-white/70" />
        </Link>
        <DailyJourney daily={daily} />

        <Section title="Come ti senti oggi?" action={<SeeAll to="/momenti" label="Tutti" />}>
          <FeelingPills />
        </Section>

        {massSoon && massSection}

        <Section title="Cartoni della Bibbia" action={<SeeAll to="/video" label="Tutti" />}>
          <CartoonRow />
        </Section>

        <Section title="Da ascoltare">
          <ListenCard to="/ascolta" title="Ascolta come un audiolibro" text="Preghiere e racconti uno dopo l’altro, in ordine o a caso, anche senza rete." />
        </Section>

        <Section title="La preghiera di adesso" action={<SeeAll to="/preghiere" label="Tutte" />}>
          <ForYouCard />
        </Section>

        <ContinueCards />

        {!massSoon && massSection}

        <Section title="Esplora">
          <Explore />
        </Section>

        <div className="mt-8 flex justify-center">
          <Link to={`/giorno/${dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1))}`} className="btn-ghost">
            <ChevronLeft className="size-4" />
            La Parola di ieri
          </Link>
        </div>
      </Page>
    </>
  );
}

/** Contenuti di un giorno specifico (dal calendario spirituale o dalla navigazione tra i giorni). */
export function DayPage() {
  const { date = '' } = useParams();
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(fromDayKey(date).getTime());
  const d = valid ? fromDayKey(date) : new Date();
  useTitle(valid ? formatLongDate(d) : 'Giorno');
  if (!valid)
    return (
      <>
        <TopBar title="Giorno" />
        <Page>
          <NotFoundBlock what="Giorno" />
        </Page>
      </>
    );
  const prev = dayKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1));
  const next = dayKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1));
  const isToday = date === dayKey();
  const season = seasonOf(d);
  const feast = feastOn(d);
  return (
    <>
      <TopBar title={isToday ? 'Oggi' : formatLongDate(d)} />
      <Page>
        <div className="flex items-center justify-between gap-2">
          <Link to={`/giorno/${prev}`} className="rounded-full p-2 text-muted hover:bg-card-2" aria-label="Giorno precedente">
            <ChevronLeft className="size-5" />
          </Link>
          <div className="text-center">
            <h1 className="title-display text-[1.25rem] leading-tight first-letter:uppercase">{formatFullDate(d)}</h1>
            <p className="mt-0.5 text-[0.85rem] text-muted">
              {season.name}
              {feast ? ` · ${feast.name}` : ''}
            </p>
          </div>
          <Link to={`/giorno/${next}`} className="rounded-full p-2 text-muted hover:bg-card-2" aria-label="Giorno successivo">
            <ChevronRight className="size-5" />
          </Link>
        </div>
        {!isToday && (
          <div className="mt-3 text-center">
            <Link to="/" className="text-sm font-medium text-accent">
              Torna a oggi
            </Link>
          </div>
        )}
        <MassDayLinks date={d} />
        <DailyContent daily={dailyFor(d)} isToday={isToday} />
      </Page>
    </>
  );
}
