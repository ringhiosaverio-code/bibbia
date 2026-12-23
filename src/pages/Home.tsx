import { Link, useParams } from 'react-router';
import { BookMarked, BookOpen, CalendarDays, ChevronLeft, ChevronRight, Compass, HeartHandshake, Lightbulb, MessageCircleHeart, Music2, Route, Search, Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';
import { ExplainedVerse } from '@/components/VerseCard';
import { PrayerBlock, NotFoundBlock } from '@/components/blocks';
import { SceneArt } from '@/components/SceneArt';
import { ShareButton } from '@/components/ShareSheet';
import { FavoriteButton } from '@/components/FavoriteButton';
import { VideosSection } from '@/components/VideoCard';
import { ForYouCard } from '@/components/ForYouCard';
import { MassCard, MassDayLinks } from '@/components/mass/MassCard';
import { Section, SeeAll, SourceBadge } from '@/components/ui/primitives';
import { TopBar, Page } from '@/components/layout/TopBar';
import { dailyFor, type Daily } from '@/lib/daily';
import { dayKey, formatFullDate, formatLongDate, fromDayKey, greeting } from '@/lib/date';
import { feastOn, seasonOf } from '@/lib/liturgical';
import { formatPassage, formatRef, readerHref } from '@/lib/bible/reference';
import { chapterName, getBook } from '@/lib/bible/books';
import { useTitle } from '@/lib/hooks';
import { useUser } from '@/store/userStore';
import { PATH_BY_ID } from '@/content';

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
          <SceneArt scene={story.scene} className="h-40 w-full" />
          <div className="space-y-4 p-5">
            <div className="flex flex-wrap items-center gap-2">
              <Link to={readerHref(story.passage)} className="font-display text-lg font-semibold text-gold hover:underline">
                {formatPassage(story.passage)}
              </Link>
              <SourceBadge kind="parafrasi" />
            </div>
            <p className="reading">{story.summary}</p>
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
            <div className="rounded-2xl bg-gold-bg/60 p-4">
              <h3 className="eyebrow mb-1">Riflessione finale</h3>
              <p className="reading italic">{story.meaning[story.meaning.length - 1]}</p>
            </div>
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
        <article className="card relative overflow-hidden bg-night p-6 text-[#f3ebdd] dark:bg-card-2">
          <Lightbulb className="absolute top-5 right-5 size-6 text-gold-soft/60" />
          <div className="mb-3">
            <span className="label-badge bg-white/10 text-gold-soft">Riflessione</span>
          </div>
          <p className="pr-8 font-display text-[1.45rem] leading-snug">{thought.text}</p>
          <div className="mt-4 flex items-center justify-between gap-2">
            {thought.ref ? (
              <Link to={readerHref(thought.ref)} className="text-sm font-medium text-gold-soft hover:underline">
                Leggi {formatRef(thought.ref)}
              </Link>
            ) : (
              <span />
            )}
            <div className="flex items-center text-[#f3ebdd] [&_button]:text-[#d8cfbf]">
              <ShareButton title="Pensiero del giorno" text={`${thought.text}\n— La Parola`} />
              <FavoriteButton fav={{ key: `thought:${thought.text.slice(0, 40)}`, type: 'thought', title: 'Pensiero', subtitle: thought.text, href: `/giorno/${dayKey(daily.date)}` }} />
            </div>
          </div>
        </article>
      </Section>
    </>
  );
}

function QuickLink({ to, icon, title }: { to: string; icon: ReactNode; title: string }) {
  return (
    <Link to={to} className="card flex min-h-[6.5rem] flex-col items-start gap-2.5 p-3.5 transition hover:border-gold-soft active:scale-[0.97]">
      <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold-bg text-gold">{icon}</div>
      <p className="text-[0.85rem] leading-tight font-semibold text-ink">{title}</p>
    </Link>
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
    <Section eyebrow="Riprendi da dove eri">
      <div className="grid gap-3">
        {book && bookmark && (
          <Link to={`/bibbia/${bookmark.book}/${bookmark.chapter}${bookmark.verse ? `?v=${bookmark.verse}` : ''}`} className="card flex items-center gap-3 p-4 transition hover:border-gold-soft">
            <div className="grid size-11 place-items-center rounded-xl bg-gold-bg text-gold">
              <BookMarked className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted">Continua a leggere</p>
              <p className="font-display text-xl font-semibold">
                {chapterName(book.id)} {bookmark.chapter}
                {bookmark.verse ? `:${bookmark.verse}` : ''}
              </p>
            </div>
            <ChevronRight className="size-5 text-muted" />
          </Link>
        )}
        {active?.path && (
          <Link to={`/percorsi/${active.path.id}`} className="card flex items-center gap-3 p-4 transition hover:border-gold-soft">
            <div className="grid size-11 place-items-center rounded-xl bg-gold-bg text-gold">
              <Route className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted">Il tuo percorso</p>
              <p className="truncate font-display text-xl font-semibold">{active.path.title}</p>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-card-2">
                <div className="h-full rounded-full bg-gold" style={{ width: `${(active.p.completed.length / active.path.days.length) * 100}%` }} />
              </div>
            </div>
            <span className="text-sm font-semibold text-gold">
              {active.p.completed.length}/{active.path.days.length}
            </span>
          </Link>
        )}
      </div>
    </Section>
  );
}

export function HomePage() {
  useTitle();
  const now = new Date();
  const daily = dailyFor(now);
  const season = seasonOf(now);
  const feast = feastOn(now);
  const name = useUser((s) => s.settings.name);
  return (
    <>
      <header className="safe-top relative overflow-hidden bg-night text-[#f3ebdd]">
        <SceneArt scene={season.id === 'avvento' || season.id === 'natale' ? 'star' : 'dawn'} className="absolute inset-0 h-full w-full opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-b from-night/30 via-night/50 to-night" />
        <div className="relative mx-auto max-w-2xl px-5 pt-5 pb-8">
          <div className="flex items-center justify-between">
            <p className="font-display text-lg tracking-[0.2em] text-gold-soft uppercase">La Parola</p>
            <div className="flex items-center gap-1">
              <Link to="/profilo/calendario" className="rounded-full p-2 hover:bg-white/10" aria-label="Calendario spirituale">
                <CalendarDays className="size-5" />
              </Link>
              <Link to="/cerca" className="rounded-full p-2 hover:bg-white/10" aria-label="Cerca">
                <Search className="size-5" />
              </Link>
            </div>
          </div>
          <p className="mt-8 text-sm text-[#c9c0b0] capitalize">{formatLongDate(now)}</p>
          <h1 className="font-display text-[2.4rem] leading-tight font-semibold">
            {greeting(now)}
            {name ? `, ${name}` : ''}
          </h1>
          <p className="mt-1 text-[0.95rem] text-[#d8cfbf]">Ogni giorno con Dio: un versetto, una preghiera, una storia, un pensiero.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="label-badge bg-white/10 text-[#f3ebdd]">
              <span className="size-2 rounded-full" style={{ background: season.color }} />
              {season.name}
            </span>
            {feast && <span className="label-badge bg-gold-soft/25 text-gold-soft">{feast.name}</span>}
          </div>
        </div>
      </header>

      <Page className="-mt-4 rounded-t-3xl bg-bg pt-2">
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          <QuickLink to="/momenti" icon={<HeartHandshake className="size-5" />} title="Momenti della vita" />
          <QuickLink to="/parla" icon={<MessageCircleHeart className="size-5" />} title="Parla con la Parola" />
          <QuickLink to="/storie" icon={<BookOpen className="size-5" />} title="Storie bibliche" />
          <QuickLink to="/salmi" icon={<Music2 className="size-5" />} title="Salmi per tema" />
          <QuickLink to="/percorsi" icon={<Compass className="size-5" />} title="Percorsi spirituali" />
          <QuickLink to="/motivazione" icon={<Sparkles className="size-5" />} title="Motivazione e fede" />
        </div>

        <MassCard />

        <ForYouCard />

        <VideosSection />

        <ContinueCards />

        <DailyContent daily={daily} isToday />

        <div className="mt-8 flex justify-center">
          <Link to={`/giorno/${dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1))}`} className="btn-ghost">
            <ChevronLeft className="size-4" />
            Contenuti di ieri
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
            <p className="font-display text-2xl font-semibold capitalize">{formatFullDate(d)}</p>
            <p className="mt-0.5 text-xs text-muted">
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
            <Link to="/" className="text-sm font-medium text-gold">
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
