import { Suspense, use, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { ArrowLeft, ArrowRight, BookOpen, House, PenLine, X } from 'lucide-react';
import { FavoriteButton } from '@/components/FavoriteButton';
import { ListenButton, useActiveSegment } from '@/components/ListenButton';
import { SceneImage, sceneSrc, skyNow } from '@/components/SceneImage';
import { ShareButton } from '@/components/ShareSheet';
import { VideoCard, videoOfDay } from '@/components/VideoCard';
import { plainVerse, useVerses } from '@/components/VerseCard';
import { STEPS } from '@/components/home/steps';
import { verseSize } from '@/components/home/TodayHero';
import { WeekStrip } from '@/components/home/WeekStrip';
import { SourceBadge } from '@/components/ui/primitives';
import { toast } from '@/components/ui/toast';
import { formatPassage, formatRef, readerHref } from '@/lib/bible/reference';
import { dailyFor, type Daily } from '@/lib/daily';
import { dayKey } from '@/lib/date';
import { loadStory } from '@/content/loadStory';
import { useTitle } from '@/lib/hooks';
import { seasonOf } from '@/lib/liturgical';
import { prayerSegments, storySegments, verseSegments } from '@/lib/listen';
import { currentStreak } from '@/lib/stats';
import { useUser } from '@/store/userStore';
import type { SceneName } from '@/types/content';

/** Immagine in alto con il testo sopra; sotto, il foglio da leggere. */
function StoryLessons({ id }: { id: string }) {
  const story = use(loadStory(id));
  return (
    <>
      <h3 className="title-display mt-6 mb-1.5 text-[1.15rem]">Che cosa insegna</h3>
      <p className="reading">{story.lessons[0]}</p>
      <h3 className="title-display mt-6 mb-1.5 text-[1.15rem]">Che cosa impariamo oggi</h3>
      <p className="reading">{story.application[0]}</p>
    </>
  );
}

function ListenStory({ id }: { id: string }) {
  const story = use(loadStory(id));
  return <ListenButton sourceId={`story:${id}`} title={story.title} segments={storySegments(story)} label="Ascoltalo" />;
}

function Frame({ image, eyebrow, children, sheet }: { image: ReactNode; eyebrow: string; children: ReactNode; sheet: ReactNode }) {
  return (
    <>
      <div className="relative isolate flex min-h-[58dvh] flex-col justify-end overflow-hidden bg-night px-6 pt-28 pb-14 text-white">
        {image}
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(9_13_46/0.62),rgb(9_13_46/0.22)_38%,rgb(9_13_46/0.82))]" />
        <div className="mx-auto w-full max-w-2xl animate-fade-up">
          <p className="mb-2 text-[0.85rem] font-semibold text-gold-soft">{eyebrow}</p>
          {children}
        </div>
      </div>
      <div className="relative -mt-7 min-h-[42dvh] rounded-t-[2rem] bg-bg px-6 pt-7 pb-40">
        <div className="mx-auto max-w-2xl">{sheet}</div>
      </div>
    </>
  );
}

const photo = (scene: SceneName) => <SceneImage scene={scene} eager className="absolute inset-0 -z-20 h-full w-full" />;

function VerseStep({ daily }: { daily: Daily }) {
  const { verse } = daily;
  const lines = useVerses(verse.ref);
  const text = plainVerse(lines);
  const reference = formatRef(verse.ref);
  const season = seasonOf(daily.date).id;
  return (
    <Frame
      eyebrow="Versetto di oggi"
      image={<img src={sceneSrc(`cielo-${skyNow(new Date(), season === 'avvento' || season === 'natale')}`)} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-bottom" />}
      sheet={
        <>
          <div className="mb-6 flex flex-wrap items-center gap-2">
            <ListenButton sourceId={`verse:${verse.ref}`} title={reference} segments={verseSegments(verse.ref, text)} />
            <span className="ml-auto flex items-center">
              <ShareButton title={reference} text={`«${text}»\n— ${reference} (Riveduta)`} verseImage={{ text, reference }} />
              <FavoriteButton fav={{ key: `verse:${verse.ref}`, type: 'verse', title: reference, subtitle: text.slice(0, 120), href: readerHref(verse.ref) }} />
            </span>
          </div>
          <SourceBadge kind="interpretazione" />
          <h3 className="title-display mt-3 mb-1.5 text-[1.15rem]">In parole semplici</h3>
          <p className="reading">{verse.explanation}</p>
          <h3 className="title-display mt-6 mb-1.5 text-[1.15rem]">Che cosa significa</h3>
          <p className="reading">{verse.meaning}</p>
          <h3 className="title-display mt-6 mb-1.5 text-[1.15rem]">Nella tua giornata</h3>
          <p className="reading">{verse.application}</p>
        </>
      }
    >
      <blockquote className={`su-foto font-serif text-pretty ${verseSize(text.length)}`}>{text && `«${text}»`}</blockquote>
      <Link to={readerHref(verse.ref)} className="su-foto mt-3 inline-block font-semibold hover:underline">
        {reference}
      </Link>
    </Frame>
  );
}

function StoryStep({ daily }: { daily: Daily }) {
  const { story } = daily;
  return (
    <Frame
      eyebrow="Storia di oggi"
      image={photo(story.scene)}
      sheet={
        <>
          <SourceBadge kind="parafrasi" />
          <p className="reading mt-3">{story.summary}</p>
          <Suspense fallback={null}>
            <StoryLessons id={story.id} />
          </Suspense>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link to={`/storie/${story.id}`} className="btn-ghost">
              <BookOpen className="size-[1.15rem]" />
              Il racconto completo
            </Link>
            <Suspense fallback={null}>
              <ListenStory id={story.id} />
            </Suspense>
          </div>
        </>
      }
    >
      <h2 className="su-foto font-display text-[2rem] leading-[1.1] font-bold tracking-[-0.03em] text-balance">{story.title}</h2>
      <Link to={readerHref(story.passage)} className="su-foto mt-2 inline-block font-semibold hover:underline">
        {formatPassage(story.passage)}
      </Link>
    </Frame>
  );
}

function ThoughtStep({ daily }: { daily: Daily }) {
  const { thought } = daily;
  const saveJournal = useUser((s) => s.saveJournal);
  const [text, setText] = useState('');
  return (
    <Frame
      eyebrow="Pensiero di oggi"
      image={photo('olive')}
      sheet={
        <>
          <div className="flex items-center gap-2">
            <SourceBadge kind="riflessione" />
            <span className="ml-auto flex items-center">
              <ShareButton title="Pensiero del giorno" text={`${thought.text}\n— La Parola`} />
              <FavoriteButton fav={{ key: `thought:${thought.text.slice(0, 40)}`, type: 'thought', title: 'Pensiero', subtitle: thought.text, href: `/giorno/${dayKey(daily.date)}` }} />
            </span>
          </div>
          {thought.ref && (
            <p className="mt-3 text-[0.95rem] text-ink-soft">
              Nasce da{' '}
              <Link to={readerHref(thought.ref)} className="font-semibold text-accent hover:underline">
                {formatRef(thought.ref)}
              </Link>
              .
            </p>
          )}
          <label className="mt-6 block">
            <span className="title-display mb-2 block text-[1.15rem]">Che cosa dice a te, oggi?</span>
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} className="input resize-y" placeholder="Se vuoi, scrivi una riga…" />
          </label>
          <button
            className="btn-soft mt-3"
            disabled={!text.trim()}
            onClick={() => {
              saveJournal({ title: 'Pensiero di oggi', text: `${text.trim()}\n\n«${thought.text}»`, ref: thought.ref });
              setText('');
              toast('Salvato nel tuo diario');
            }}
          >
            <PenLine className="size-[1.15rem]" />
            Salva nel diario
          </button>
          <p className="mt-2 text-[0.8rem] text-muted">Resta solo su questo dispositivo.</p>
        </>
      }
    >
      <p className={`su-foto font-serif text-pretty ${verseSize(thought.text.length + 40)}`}>{thought.text}</p>
    </Frame>
  );
}

function PrayerStep({ daily }: { daily: Daily }) {
  const { prayer } = daily;
  const sourceId = `prayer-text:daily-${prayer.id}`;
  const active = useActiveSegment(sourceId);
  return (
    <Frame
      eyebrow="Preghiera di oggi"
      image={photo('garden')}
      sheet={
        <>
          <div className="flex flex-wrap items-center gap-2">
            <SourceBadge kind="preghiera" />
            <span className="ml-auto">
              <ListenButton sourceId={sourceId} title={prayer.title} segments={prayerSegments(prayer.text)} />
            </span>
          </div>
          <div className="reading mt-4 text-[calc(1.24rem*var(--reading-scale))] text-ink">
            {prayer.text.map((p, i) => (
              <p key={i} className={active === i ? 'tts-active' : ''}>
                {p}
              </p>
            ))}
          </div>
        </>
      }
    >
      <h2 className="su-foto font-display text-[2rem] leading-[1.1] font-bold tracking-[-0.03em] text-balance">{prayer.title}</h2>
    </Frame>
  );
}

function DoneStep() {
  const activity = useUser((s) => s.activity);
  const streak = currentStreak(activity);
  return (
    <Frame
      eyebrow="Fatto"
      image={photo('dawn')}
      sheet={
        <>
          <WeekStrip onPhoto={false} />
          <p className="mt-5 text-center text-[0.95rem] text-ink-soft">
            {streak > 1 ? `${streak} giorni di fila con la Parola.` : 'Il primo passo di questa settimana.'} Domani ce n'è una nuova.
          </p>
          <h3 className="title-display mt-8 mb-3 text-[1.15rem]">Se hai ancora qualche minuto</h3>
          <VideoCard video={videoOfDay()} compact />
          <Link to="/" className="btn-primary mt-6 w-full">
            <House className="size-[1.15rem]" />
            Torna alla Home
          </Link>
        </>
      }
    >
      <h2 className="su-foto font-display text-[2rem] leading-[1.1] font-bold tracking-[-0.03em] text-balance">Oggi hai fatto spazio a Dio</h2>
      <p className="su-foto mt-2 font-serif text-[1.2rem] leading-snug text-white/95">Porta con te una sola cosa di quelle che hai letto. Basta quella.</p>
    </Frame>
  );
}

/** Il momento di oggi: quattro passi a schermo intero, uno alla volta. */
export function TodayPage() {
  useTitle('Il momento di oggi');
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const daily = useMemo(() => dailyFor(new Date()), []);
  const done = useUser((s) => s.daily[dayKey(daily.date)]);
  const markDaily = useUser((s) => s.markDaily);
  // senza un passo nell'indirizzo si riparte dal primo non ancora fatto
  const [start] = useState(() => Math.max(0, STEPS.findIndex((s) => !done?.includes(s.id))));
  const asked = params.get('passo');
  const end = asked === 'fine';
  const found = STEPS.findIndex((s) => s.id === asked);
  const index = end ? STEPS.length : found >= 0 ? found : start;
  const body = useRef<HTMLElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);

  const go = (i: number) => {
    if (i < 0 || i > STEPS.length) return;
    if (i > index && !end) markDaily(STEPS[index].id);
    setParams({ passo: i === STEPS.length ? 'fine' : STEPS[i].id }, { replace: true });
  };
  const close = () => navigate('/');

  useEffect(() => {
    body.current?.scrollTo({ top: 0 });
  }, [index]);
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.closest('textarea, input, [role="dialog"]')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') go(index + 1);
      if (e.key === 'ArrowLeft') go(index - 1);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });

  const Step = [VerseStep, StoryStep, ThoughtStep, PrayerStep][index];
  return (
    <div className="fixed inset-0 z-40 bg-bg">
      <main
        ref={body}
        className="h-full overflow-y-auto overscroll-contain"
        onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
        onTouchEnd={(e) => {
          const from = touch.current;
          touch.current = null;
          // il bordo sinistro resta al gesto «indietro» del telefono
          if (!from || from.x < 28 || end) return;
          const dx = e.changedTouches[0].clientX - from.x;
          if (Math.abs(dx) < 80 || Math.abs(e.changedTouches[0].clientY - from.y) > 60) return;
          go(index + (dx < 0 ? 1 : -1));
        }}
      >
        <div key={index} className="animate-fade-in">
          {Step ? <Step daily={daily} /> : <DoneStep />}
        </div>
      </main>

      <div className="safe-top pointer-events-none absolute inset-x-0 top-0">
        <div className="pointer-events-auto mx-auto max-w-2xl px-4 pt-3">
          <div className="flex gap-1.5" aria-hidden="true">
            {STEPS.map((s, i) => (
              <span key={s.id} className="h-1 flex-1 overflow-hidden rounded-full bg-white/30">
                <span className="block h-full rounded-full bg-white transition-[width] duration-500" style={{ width: i < index ? '100%' : i === index ? '50%' : '0%' }} />
              </span>
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between">
            <p className="rounded-full bg-night/35 px-3 py-1.5 text-[0.8rem] font-semibold text-white backdrop-blur-md">{end ? 'Completato' : `${STEPS[index].label} · ${index + 1} di ${STEPS.length}`}</p>
            <button onClick={close} className="grid size-10 place-items-center rounded-full bg-night/35 text-white backdrop-blur-md transition active:scale-95" aria-label="Chiudi">
              <X className="size-5" strokeWidth={2.3} />
            </button>
          </div>
        </div>
      </div>

      {!end && (
        <div className="safe-bottom pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-bg via-bg/85 to-transparent pt-10">
          <div className="pointer-events-auto mx-auto flex max-w-2xl items-center gap-2.5 px-5 pb-5">
            {index > 0 && (
              <button onClick={() => go(index - 1)} className="btn-ghost size-13 shrink-0 px-0!" aria-label="Passo precedente">
                <ArrowLeft className="size-5" />
              </button>
            )}
            <button onClick={() => go(index + 1)} className="btn-primary min-h-13 flex-1 text-base">
              {index === STEPS.length - 1 ? 'Amen' : 'Avanti'}
              {index < STEPS.length - 1 && <ArrowRight className="size-5" />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
