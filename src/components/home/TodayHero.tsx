import { Link } from 'react-router';
import { Check, Play, Search } from 'lucide-react';
import { Avatar } from '@/components/layout/Avatar';
import { FavoriteButton } from '@/components/FavoriteButton';
import { ListenButton } from '@/components/ListenButton';
import { ShareButton } from '@/components/ShareSheet';
import { plainVerse, useVerses } from '@/components/VerseCard';
import { sceneSrc, skyNow } from '@/components/SceneImage';
import { WeekStrip } from './WeekStrip';
import { STEPS } from './steps';
import { formatRef, readerHref } from '@/lib/bible/reference';
import type { Daily } from '@/lib/daily';
import { dayKey, formatLongDate, greeting } from '@/lib/date';
import { feastOn, seasonOf } from '@/lib/liturgical';
import { verseSegments } from '@/lib/listen';
import { useUser } from '@/store/userStore';

/** Grandezza del versetto secondo la lunghezza: sempre leggibile, mai più alto dello schermo. */
export function verseSize(n: number): string {
  if (n < 90) return 'text-[1.85rem] leading-[1.26]';
  if (n < 150) return 'text-[1.55rem] leading-[1.32]';
  if (n < 230) return 'text-[1.3rem] leading-[1.4]';
  return 'text-[1.12rem] leading-[1.48]';
}

/** Apertura della Home: il paesaggio cambia con l'ora, il versetto è al centro, un solo pulsante per cominciare. */
export function TodayHero({ daily, now }: { daily: Daily; now: Date }) {
  const name = useUser((s) => s.settings.name.trim());
  const done = useUser((s) => s.daily[dayKey(now)]?.length ?? 0);
  const season = seasonOf(now);
  const feast = feastOn(now);
  const ref = daily.verse.ref;
  const lines = useVerses(ref);
  const text = plainVerse(lines);
  const reference = formatRef(ref);
  const sky = skyNow(now, season.id === 'avvento' || season.id === 'natale');
  return (
    <section className="relative isolate overflow-hidden rounded-b-[2.25rem] bg-night text-white" aria-label="Versetto di oggi">
      <img src={sceneSrc(`cielo-${sky}`)} alt="" width={1080} height={1500} fetchPriority="high" className="absolute inset-0 -z-20 h-full w-full origin-bottom animate-respiro object-cover object-bottom" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(9_13_46/0.66),rgb(9_13_46/0.46)_52%,rgb(9_13_46/0.06)_78%,rgb(9_13_46/0.42))]" />
      <div className="safe-top mx-auto max-w-2xl px-5 pb-5">
        <div className="flex items-center gap-2 pt-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[0.8rem] font-medium text-white/85 first-letter:uppercase">
              {formatLongDate(now)} · {feast?.name ?? season.name}
            </p>
            <h1 className="su-foto truncate font-display text-[1.6rem] leading-tight font-bold tracking-[-0.028em]">
              {greeting(now)}
              {name ? `, ${name}` : ''}
            </h1>
          </div>
          <Link to="/cerca" className="grid size-10 shrink-0 place-items-center rounded-full bg-white/20 backdrop-blur-md transition active:scale-95" aria-label="Cerca">
            <Search className="size-5" strokeWidth={2.1} />
          </Link>
          <Avatar className="bg-white/20 text-white backdrop-blur-md" />
        </div>

        <div className="mt-4">
          <WeekStrip now={now} />
        </div>

        <article className="mt-8 animate-fade-up">
          <p className="mb-2.5 text-[0.82rem] font-semibold text-gold-soft">Versetto di oggi</p>
          <blockquote className={`su-foto font-serif text-pretty ${verseSize(text.length)}`}>{text ? `«${text}»` : <span className="block h-24 w-full animate-pulse rounded-2xl bg-white/15" />}</blockquote>
          <div className="mt-3 flex items-center gap-1 [&_button]:text-white [&_button]:hover:bg-white/15">
            <Link to={readerHref(ref)} className="su-foto mr-auto font-semibold hover:underline">
              {reference}
            </Link>
            <ListenButton compact sourceId={`verse:${ref}`} title={reference} segments={verseSegments(ref, text)} />
            <ShareButton title={reference} text={`«${text}»\n— ${reference} (Riveduta)`} verseImage={{ text, reference }} />
            <FavoriteButton fav={{ key: `verse:${ref}`, type: 'verse', title: reference, subtitle: text.slice(0, 120), href: readerHref(ref) }} />
          </div>
        </article>

        <Link to="/oggi" className="mt-24 flex items-center gap-3 rounded-full bg-white p-2 pr-6 text-night shadow-lift transition active:scale-[0.98]">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-night text-white">{done >= STEPS.length ? <Check className="size-6" strokeWidth={2.6} /> : <Play className="ml-0.5 size-5 fill-current" />}</span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-bold tracking-tight">{done >= STEPS.length ? 'Il momento di oggi è completo' : done ? 'Continua il momento di oggi' : 'Inizia il momento di oggi'}</span>
            <span className="block truncate text-[0.8rem] font-medium text-night/65">{done >= STEPS.length ? 'Puoi rileggerlo quando vuoi' : done ? `${done} di ${STEPS.length} passi fatti` : 'Versetto, storia, pensiero e preghiera'}</span>
          </span>
        </Link>
      </div>
    </section>
  );
}
