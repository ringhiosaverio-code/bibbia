import { Suspense, use, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ArrowRight, Check, ChevronRight, RefreshCw, Trophy } from 'lucide-react';
import { TopBar, Page, PageTitle } from '@/components/layout/TopBar';
import { PrayerBlock } from '@/components/blocks';
import { VerseCard } from '@/components/VerseCard';
import { ContentIcon } from '@/components/ContentIcon';
import { ListenButton } from '@/components/ListenButton';
import { CartoonPlayer } from '@/pages/videos/CartoonPlayer';
import { STORY_BY_ID } from '@/content';
import { loadStory } from '@/content/loadStory';
import { cartoonOf } from '@/lib/cartoons';
import { useTitle } from '@/lib/hooks';
import { storySegments } from '@/lib/listen';
import { dayKey } from '@/lib/date';
import { MOODS } from '@/lib/moods';
import { useTts } from '@/lib/tts';
import { savedIds } from '@/lib/offlineCartoons';
import { CHOICES, FIRST_CHOICES, MATCH, planFor, type MomentPlan } from '@/lib/myMoment';
import { useUser } from '@/store/userStore';

const STEPS = ['Respiro', 'Versetto', 'Cartone', 'Preghiera', 'Diario'];

export function MyMomentPage() {
  useTitle('Il mio momento');
  const [params, setParams] = useSearchParams();
  const id = params.get('come');
  const plan = id ? planFor(id, dayKey()) : null;
  return (
    <>
      <TopBar title="Il mio momento" />
      <Page>
        {plan ? (
          <Flow key={plan.id} plan={plan} onChange={() => setParams({}, { replace: true })} />
        ) : (
          <Choice onPick={(come) => setParams({ come })} />
        )}
      </Page>
    </>
  );
}

function Choice({ onPick }: { onPick: (id: string) => void }) {
  const [all, setAll] = useState(false);
  const list = all ? CHOICES : CHOICES.filter((c) => FIRST_CHOICES.includes(c.id));
  return (
    <>
      <PageTitle title="Come ti senti adesso?" text="Scegli, poi lasciati guidare: un minuto di respiro, un versetto, un cartone, una preghiera e una riga di diario. Circa cinque minuti." />
      <button onClick={() => onPick(MATCH.id)} className="card-tap mb-3 flex w-full items-center gap-3 p-4 text-left">
        <span className="ico tinta">
          <Trophy className="size-5" strokeWidth={1.6} aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{MATCH.label}</span>
          <span className="block text-[0.82rem] leading-snug text-muted">Per scendere in campo con più leggerezza.</span>
        </span>
        <ChevronRight className="size-5 shrink-0 text-muted" />
      </button>
      <ul className="grid grid-cols-2 gap-2.5">
        {list.map((c) => (
          <li key={c.id}>
            <button onClick={() => onPick(c.id)} className="card-tap flex h-full w-full items-center gap-2.5 p-3.5 text-left">
              <ContentIcon name={c.icon} className="size-5 shrink-0 text-accent" />
              <span className="text-[0.92rem] leading-snug font-semibold">{c.label}</span>
            </button>
          </li>
        ))}
      </ul>
      {!all && (
        <button onClick={() => setAll(true)} className="chip mt-3">
          Altri modi di sentirsi
        </button>
      )}
    </>
  );
}

function Flow({ plan, onChange }: { plan: MomentPlan; onChange: () => void }) {
  const [step, setStep] = useState(0);
  const [saved, setSaved] = useState<boolean | null>(null);
  const done = saved !== null;

  // passando oltre, la lettura avviata in questo momento si ferma
  const go = (n: number) => {
    const { sourceId, status, stop } = useTts.getState();
    if (status !== 'idle' && (sourceId?.startsWith('mymoment:') || sourceId === `prayer-text:${plan.prayer.id}`)) stop();
    setStep(n);
    window.scrollTo(0, 0);
  };
  const next = () => go(step + 1);

  if (done) return <Done saved={saved} onAgain={onChange} />;
  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-[0.82rem] font-semibold text-muted">
          {plan.label} · passo {step + 1} di {STEPS.length}: {STEPS[step]}
        </p>
        <button onClick={onChange} className="shrink-0 text-[0.82rem] font-semibold text-accent">
          Cambia
        </button>
      </div>
      <div className="mb-5 flex gap-1.5" aria-hidden="true">
        {STEPS.map((s, i) => (
          <span key={s} className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-brand' : 'bg-line'}`} />
        ))}
      </div>

      {step === 0 && <Breathing onDone={next} />}

      {step === 1 && (
        <>
          <VerseCard refId={plan.verse} label="Una parola per questo momento" variant="hero" />
          <p className="mt-3 text-[0.9rem] text-muted">Leggilo una volta piano. Poi fermati sulla parola che ti colpisce.</p>
          <Next onClick={next} label="Avanti" />
        </>
      )}

      {step === 2 && <CartoonStep plan={plan} onNext={next} />}

      {step === 3 && (
        <>
          <PrayerBlock
            id={plan.prayer.id}
            title={plan.prayer.title}
            paragraphs={plan.prayer.text}
            fav={{ key: plan.prayer.favKey, type: 'prayer', title: plan.prayer.title, subtitle: plan.label, href: plan.prayer.href }}
          />
          <Next onClick={next} label="Avanti" />
        </>
      )}

      {step === 4 && <Diary plan={plan} onDone={setSaved} />}
    </>
  );
}

function Next({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button onClick={onClick} className="btn-primary mt-5 w-full justify-center">
      {label}
      <ArrowRight className="size-4" />
    </button>
  );
}

/** Un minuto: cinque respiri lenti (dentro 4 secondi, pausa 2, fuori 6). */
function Breathing({ onDone }: { onDone: () => void }) {
  const [s, setS] = useState(0);
  const [started, setStarted] = useState(false);
  useEffect(() => {
    const raf = requestAnimationFrame(() => setStarted(true));
    const timer = setInterval(() => setS((x) => x + 1), 1000);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(timer);
    };
  }, []);
  useEffect(() => {
    if (s >= 60) onDone();
  }, [s, onDone]);

  const t = s % 12;
  const phase = t < 4 ? 'Inspira' : t < 6 ? 'Trattieni' : 'Espira';
  const big = started && t < 6;
  return (
    <div className="card flex flex-col items-center p-6 text-center">
      <p className="text-[0.95rem] text-muted">Un minuto per respirare con calma. Appoggia i piedi a terra e rilassa le spalle.</p>
      <div className="relative my-7 grid size-52 place-items-center">
        <span
          className={`absolute inset-0 rounded-full bg-accent-bg transition-transform ease-in-out motion-reduce:scale-100 motion-reduce:transition-none ${big ? 'scale-100' : 'scale-55'}`}
          style={{ transitionDuration: t < 6 ? '4s' : '6s' }}
          aria-hidden="true"
        />
        <p className="relative font-display text-[1.5rem] font-semibold" aria-live="polite">
          {phase}
        </p>
      </div>
      <p className="text-[0.82rem] font-semibold tabular-nums text-muted">{s === 0 ? '1:00' : `0:${String(Math.max(0, 60 - s)).padStart(2, '0')}`}</p>
      <button onClick={onDone} className="chip mt-4">
        Salta il respiro
      </button>
    </div>
  );
}

function CartoonStep({ plan, onNext }: { plan: MomentPlan; onNext: () => void }) {
  const [i, setI] = useState(0);
  const [videos, setVideos] = useState(plan.videos);
  // senza rete si propongono per primi i cartoni salvati sul telefono
  useEffect(() => {
    if (navigator.onLine) return;
    void savedIds().then((ids) => setVideos([...plan.videos].sort((a, b) => Number(ids.includes(b.id)) - Number(ids.includes(a.id)))));
  }, [plan.videos]);
  const video = videos[i % videos.length];
  const cartoon = video && cartoonOf(video);
  const storyId = video?.storyId && STORY_BY_ID.has(video.storyId) ? video.storyId : undefined;
  if (!video || !cartoon) return <Next onClick={onNext} label="Avanti" />;
  return (
    <>
      <h2 className="title-display mb-1 text-[1.25rem]">{video.title}</h2>
      <p className="mb-3 text-[0.9rem] text-muted">{video.tagline}</p>
      <CartoonPlayer key={video.id} video={video} cartoon={cartoon} />
      <div className="mt-3 flex flex-wrap gap-2">
        {videos.length > 1 && (
          <button onClick={() => setI(i + 1)} className="chip">
            <RefreshCw className="size-4" />
            Un altro cartone
          </button>
        )}
        {storyId && (
          <Suspense fallback={null}>
            <StoryListen id={storyId} />
          </Suspense>
        )}
      </div>
      <Next onClick={onNext} label="Vai alla preghiera" />
    </>
  );
}

/** Il racconto in ascolto, per chi preferisce non guardare. */
function StoryListen({ id }: { id: string }) {
  const story = use(loadStory(id));
  return <ListenButton sourceId={`mymoment:${story.id}`} title={story.title} segments={storySegments(story)} label="Solo ascolto" />;
}

function Diary({ plan, onDone }: { plan: MomentPlan; onDone: (saved: boolean) => void }) {
  const [text, setText] = useState('');
  const [mood, setMood] = useState<string>();
  const saveJournal = useUser((s) => s.saveJournal);
  const save = () => {
    saveJournal({ title: `Il mio momento · ${plan.label}`, text: text.trim(), mood, ref: plan.verse });
    onDone(true);
  };
  return (
    <>
      <label htmlFor="riga" className="title-display block text-[1.25rem]">
        Una riga, solo per te
      </label>
      <p className="mt-1 mb-3 text-[0.9rem] text-muted">Che cosa ti porti via? Resta soltanto su questo dispositivo.</p>
      <textarea id="riga" value={text} onChange={(e) => setText(e.target.value)} rows={3} className="input w-full resize-y leading-relaxed" placeholder="Oggi mi porto via…" />
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Come mi sento ora">
        {MOODS.map((m) => (
          <button key={m} onClick={() => setMood(mood === m ? undefined : m)} className={`chip ${mood === m ? 'chip-active' : ''}`} aria-pressed={mood === m}>
            {m}
          </button>
        ))}
      </div>
      <button onClick={save} disabled={!text.trim()} className="btn-primary mt-5 w-full justify-center disabled:opacity-50">
        <Check className="size-4" />
        Salva e concludi
      </button>
      <button onClick={() => onDone(false)} className="mt-2 w-full py-2 text-[0.9rem] font-semibold text-accent">
        Concludi senza scrivere
      </button>
    </>
  );
}

function Done({ saved, onAgain }: { saved: boolean; onAgain: () => void }) {
  return (
    <div className="card p-6 text-center">
      <span className="ico tinta mx-auto">
        <Check className="size-6" strokeWidth={2.2} aria-hidden="true" />
      </span>
      <h2 className="title-display mt-3 text-[1.35rem]">Il tuo momento è finito</h2>
      <p className="mt-1.5 text-muted">{saved ? 'La tua riga è nel diario.' : 'Puoi tornare quando vuoi.'}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <Link to="/" className="btn-primary">
          Torna a Oggi
        </Link>
        {saved && (
          <Link to="/profilo/diario" className="chip">
            Apri il diario
          </Link>
        )}
        <button onClick={onAgain} className="chip">
          Un altro momento
        </button>
      </div>
    </div>
  );
}
