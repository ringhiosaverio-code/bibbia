import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useNavigationType, useParams, useSearchParams } from 'react-router';
import { BookOpen, CalendarDays, Check, ChevronLeft, ChevronRight, Church, Headphones, Info, Pause } from 'lucide-react';
import { GuidedMass } from '@/components/mass/GuidedMass';
import { MassStepBlocks } from '@/components/mass/MassBlocks';
import { NotFoundBlock } from '@/components/blocks';
import { SceneArt } from '@/components/SceneArt';
import { ShareButton } from '@/components/ShareSheet';
import { TopBar, Page } from '@/components/layout/TopBar';
import { toast } from '@/components/ui/toast';
import { DISCLAIMER } from '@/content/liturgy/ordinary';
import { buildMass, massMinutes, PART_TITLE, properOf } from '@/lib/mass';
import { gospelInfo, massChip, massDate, massNoun, whenLabel } from '@/lib/massInfo';
import { loadVerses, massRefs, stepSegments, type Verses } from '@/lib/massListen';
import { celebrationByKey, dateKey, followingCelebration, nextCelebration, previousCelebration, readingsOf, upcomingCelebrations, YEAR_GOSPEL } from '@/lib/liturgy';
import { formatShortDate } from '@/lib/date';
import { useTitle, useTrackView } from '@/lib/hooks';
import { ttsSupported, useTts, type TtsItem } from '@/lib/tts';
import { useUser } from '@/store/userStore';
import type { Celebration, MassStep } from '@/types/liturgy';

/** Il giorno corrente, aggiornato quando si torna sull'app dopo la mezzanotte. */
function useToday(): Date {
  const [today, setToday] = useState(() => new Date());
  useEffect(() => {
    const check = () => setToday((d) => (dateKey(d) === dateKey(new Date()) ? d : new Date()));
    document.addEventListener('visibilitychange', check);
    const t = window.setInterval(check, 60000);
    return () => {
      document.removeEventListener('visibilitychange', check);
      window.clearInterval(t);
    };
  }, []);
  return today;
}

function useMassVerses(steps: MassStep[]): { verses: Verses | null; failed: boolean; retry: () => void } {
  const [verses, setVerses] = useState<Verses | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let alive = true;
    setFailed(false);
    loadVerses(massRefs(steps))
      .then((v) => {
        if (!alive) return;
        if (Object.values(v).some((l) => l.length === 0)) setFailed(true);
        else setVerses(v);
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [steps, attempt]);
  return { verses, failed, retry: () => setAttempt((n) => n + 1) };
}

/** Santa Messa della domenica o della festa: la prossima, oppure quella del giorno indicato. */
export function MassPage() {
  const { key } = useParams();
  const today = useToday();
  const c = useMemo(() => (key ? celebrationByKey(key) : nextCelebration(today)), [key, today]);
  if (!c)
    return (
      <>
        <TopBar title="Santa Messa" back="/messa" />
        <Page>
          <NotFoundBlock what="Giorno" />
        </Page>
      </>
    );
  return <Mass key={c.key} c={c} today={today} />;
}

const sourceOf = (c: Celebration, step: MassStep) => `messa:${c.key}:${step.id}`;

function Mass({ c, today }: { c: Celebration; today: Date }) {
  useTitle(`${c.name} · Santa Messa`);
  useTrackView({ key: `mass:${c.key}`, type: 'mass', title: c.name, subtitle: massDate(c.date, true), href: `/messa/${c.key}` }, 'read');
  const steps = useMemo(() => buildMass(c), [c]);
  const { proper } = useMemo(() => properOf(c), [c]);
  const { verses, failed, retry } = useMassVerses(steps);
  const readings = useMemo(() => readingsOf(c.id, c.year), [c]);
  const gospel = gospelInfo(c.id, c.year);
  const note = useUser((s) => s.mass[c.key]);
  const setMassNote = useUser((s) => s.setMassNote);
  const logActivity = useUser((s) => s.logActivity);

  const items: TtsItem[] = useMemo(() => (verses ? steps.map((s) => ({ sourceId: sourceOf(c, s), title: s.title, segments: stepSegments(s, verses) })) : []), [c, steps, verses]);
  const minutes = useMemo(() => massMinutes(steps, items.reduce((n, it) => n + it.segments.reduce((m, s) => m + s.text.split(' ').length, 0), 0)), [steps, items]);

  const { status, sourceId, index: segIndex, segments, playList } = useTts();
  const playingStep = status !== 'idle' ? steps.findIndex((s) => sourceOf(c, s) === sourceId) : -1;
  const isPlaying = playingStep >= 0 && status === 'playing';
  const activeId = playingStep >= 0 ? (segments[segIndex]?.id ?? null) : null;

  /* --- celebrazione guidata: il passo sta anche nell'indirizzo (?passo=vangelo) --- */
  const navigate = useNavigate();
  const navigation = useNavigationType();
  const [params, setParams] = useSearchParams();
  const wanted = params.get('passo');
  const fromUrl = wanted ? Math.max(0, steps.findIndex((s) => s.id === wanted)) : -1;
  const [guided, setGuided] = useState(fromUrl);
  /** la guida è stata aperta da questa pagina: il tasto indietro la chiude */
  const pushed = useRef(false);
  useEffect(() => {
    // tasto indietro (o avanti) del telefono: comanda l'indirizzo
    if (navigation !== 'POP') return;
    setGuided(fromUrl);
    if (fromUrl < 0) pushed.current = false;
  }, [navigation, fromUrl]);
  const goTo = useCallback(
    (i: number) => {
      const target = steps[i];
      if (!target) return;
      setGuided(i);
      setParams({ passo: target.id }, { replace: true });
    },
    [steps, setParams],
  );
  const open = () => {
    pushed.current = true;
    setGuided(0);
    setParams({ passo: steps[0].id });
  };
  const close = useCallback(() => {
    setGuided(-1);
    if (pushed.current) {
      pushed.current = false;
      navigate(-1);
    } else setParams({}, { replace: true });
  }, [navigate, setParams]);

  // durante l'ascolto la pagina guidata segue la voce
  useEffect(() => {
    if (guided >= 0 && playingStep >= 0 && playingStep !== guided) goTo(playingStep);
    // solo quando cambia il passo letto
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playingStep]);

  const listenFrom = useCallback(
    (i: number) => {
      if (!items.length) return;
      if (!ttsSupported(items[i].segments)) {
        toast('La lettura ad alta voce non è disponibile su questo browser', 'info');
        return;
      }
      const now = useTts.getState();
      if (now.status !== 'idle' && now.sourceId === items[i].sourceId) {
        if (now.status === 'playing') now.pause();
        else now.resume();
      } else now.playList(items, i);
    },
    [items],
  );
  const move = (i: number) => {
    // chi sta ascoltando e va avanti a mano continua ad ascoltare dal nuovo passo
    if (isPlaying && items.length) playList(items, i);
    goTo(i);
  };
  const finish = () => {
    setMassNote(c.key, { done: Date.now() });
    logActivity('prayed');
    close();
    toast(c.sunday ? 'Buona domenica: la pace del Signore ti accompagni.' : 'La pace del Signore ti accompagni.');
  };

  const prev = previousCelebration(c);
  const next = followingCelebration(c);
  const upcoming = useMemo(() => upcomingCelebrations(today, 7), [today]);
  const chips = useRef<HTMLElement>(null);
  useEffect(() => {
    // la celebrazione aperta è sempre visibile nella fila delle prossime
    const el = chips.current?.querySelector<HTMLElement>('[aria-current="page"]');
    if (el && chips.current) chips.current.scrollLeft = el.offsetLeft - 16;
  }, []);
  const when = whenLabel(c.date, today);
  const list = [
    { id: c.id === 'veglia' ? 'veglia1' : 'prima', label: c.id === 'veglia' ? 'Antico Testamento' : 'Prima lettura', text: c.id === 'veglia' ? 'Gen 1; Gen 22; Es 14' : readings.first.label },
    { id: 'salmo', label: 'Salmo', text: readings.psalm.label },
    { id: 'seconda', label: c.id === 'veglia' ? 'Epistola' : 'Seconda lettura', text: readings.second.label },
    { id: 'vangelo', label: 'Vangelo', text: readings.gospel.label },
  ];
  const scrollTo = (id: string) => document.getElementById(`passo-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className={`lit-${c.color}`}>
      <TopBar
        title="Santa Messa"
        actions={
          <>
            <Link to="/messa/anno" className="rounded-full p-2 text-ink hover:bg-card-2" aria-label="Calendario dell'anno liturgico">
              <CalendarDays className="size-5" />
            </Link>
            <ShareButton title={`Letture di ${massDate(c.date)}`} text={`${c.name} (${massDate(c.date, true)})\nPrima lettura: ${readings.first.label}\nSalmo: ${readings.psalm.label}\nSeconda lettura: ${readings.second.label}\nVangelo: ${readings.gospel.label} – ${gospel.title}\n— La Parola`} />
          </>
        }
      />
      <Page>
        <nav ref={chips} className="no-scrollbar relative -mx-4 mb-4 flex gap-2 overflow-x-auto px-4" aria-label="Prossime celebrazioni">
          {upcoming.map((u) => (
            <Link key={u.key} to={`/messa/${u.key}`} className={`chip shrink-0 ${u.key === c.key ? 'chip-active' : ''}`} aria-current={u.key === c.key ? 'page' : undefined}>
              <span className={`lit-${u.color} size-2 rounded-full bg-[var(--lit-band)]`} />
              {massChip(u.date)}
              {u.key.endsWith('-aurora') ? ' · aurora' : u.key.endsWith('-notte') ? ' · notte' : ''}
            </Link>
          ))}
        </nav>

        <article className="card overflow-hidden">
          <div className="relative h-44 w-full overflow-hidden">
            <SceneArt scene={gospel.scene} className="absolute inset-0 h-full w-full" />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, color-mix(in srgb, var(--lit-band) 30%, transparent), color-mix(in srgb, var(--lit-band) 88%, #000 12%))' }} />
            <div className="absolute inset-x-0 bottom-0 p-5 text-white">
              <p className="mb-1 text-[0.72rem] font-semibold tracking-[0.12em] uppercase opacity-95">
                {massDate(c.date, true)}
                {when && ` · ${when}`}
              </p>
              <h2 className="font-display text-[1.75rem] leading-[1.1] font-semibold text-balance">{c.name}</h2>
              {c.detail && <p className="mt-0.5 font-display text-lg italic opacity-95">{c.detail}</p>}
            </div>
          </div>
          <div className="space-y-4 p-5">
            <p className="text-sm text-muted">
              Anno {c.year}, quello di {YEAR_GOSPEL[c.year]} · colore {c.color}
              {minutes > 0 && ` · circa ${minutes} minuti`}
            </p>
            <div>
              <p className="eyebrow !text-[var(--lit)]">Il Vangelo</p>
              <p className="font-display text-[1.45rem] leading-snug font-semibold">{gospel.title}</p>
              <p className="reading mt-1 italic">{proper.theme}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={open} disabled={!verses} className="btn-primary">
                <Church className="size-4" />
                Inizia la {massNoun(c)}
              </button>
              <button onClick={() => (playingStep >= 0 ? listenFrom(playingStep) : listenFrom(0))} disabled={!items.length} className="btn-ghost">
                {isPlaying ? <Pause className="size-4" /> : <Headphones className="size-4" />}
                {isPlaying ? 'Pausa' : playingStep >= 0 ? 'Riprendi' : 'Ascolta tutto'}
              </button>
            </div>
            {note?.done && (
              <p className="flex items-center gap-1.5 text-sm text-sage">
                <Check className="size-4" />
                L'hai pregata il {formatShortDate(note.done)}
              </p>
            )}
          </div>
          <ul className="divide-y divide-line border-t border-line">
            {list.map((r) => (
              <li key={r.id}>
                <button onClick={() => scrollTo(r.id)} className="flex w-full items-center gap-3 px-5 py-3 text-left transition hover:bg-card-2">
                  <BookOpen className="size-4 shrink-0 text-[var(--lit)]" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-ink">{r.label}</span>
                    <span className="block text-sm text-muted">{r.text}</span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-muted" />
                </button>
              </li>
            ))}
          </ul>
        </article>

        <p className="mt-4 flex gap-2.5 rounded-2xl bg-card-2 p-4 text-[0.82rem] leading-relaxed text-muted">
          <Info className="mt-0.5 size-4 shrink-0 text-[var(--lit)]" />
          {DISCLAIMER}
        </p>

        {failed && (
          <div className="card mt-6 p-5 text-center">
            <p className="reading">Le letture non si sono caricate. Controlla la connessione e riprova.</p>
            <button onClick={retry} className="btn-primary mt-3">
              Riprova
            </button>
          </div>
        )}
        {!verses && !failed && (
          <div className="mt-6 space-y-3" role="status" aria-label="Caricamento delle letture">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-32 animate-pulse rounded-[var(--radius-card)] bg-card-2" />
            ))}
          </div>
        )}

        {verses &&
          steps.map((s, i) => (
            <section key={s.id} id={`passo-${s.id}`} className="scroll-mt-20">
              {(i === 0 || steps[i - 1].part !== s.part) && (
                <div className="mt-10 mb-4 flex items-center gap-3">
                  <span className="h-px flex-1 bg-[var(--lit)] opacity-40" />
                  <h2 className="font-display text-xl font-semibold text-[var(--lit)] italic">{PART_TITLE[s.part]}</h2>
                  <span className="h-px flex-1 bg-[var(--lit)] opacity-40" />
                </div>
              )}
              <StepCard step={s} index={i} title={s.id === 'vangelo' ? `Vangelo · ${gospel.title}` : s.title} verses={verses} massKey={c.key} active={playingStep === i ? activeId : null} playing={playingStep === i && isPlaying} onListen={listenFrom} />
            </section>
          ))}

        <nav className="mt-10 grid grid-cols-2 gap-3" aria-label="Altre celebrazioni">
          {prev ? (
            <Link to={`/messa/${prev.key}`} className="card flex items-center gap-2 p-4 transition hover:border-gold-soft">
              <ChevronLeft className="size-5 shrink-0 text-muted" />
              <span className="min-w-0">
                <span className="block text-xs text-muted">{massChip(prev.date)}</span>
                <span className="block text-sm leading-tight font-medium text-ink">{prev.name}</span>
              </span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link to={`/messa/${next.key}`} className="card flex items-center justify-end gap-2 p-4 text-right transition hover:border-gold-soft">
              <span className="min-w-0">
                <span className="block text-xs text-muted">{massChip(next.date)}</span>
                <span className="block text-sm leading-tight font-medium text-ink">{next.name}</span>
              </span>
              <ChevronRight className="size-5 shrink-0 text-muted" />
            </Link>
          )}
        </nav>
        <Link to="/messa/anno" className="btn-ghost mt-3 w-full">
          <CalendarDays className="size-4" />
          Tutte le domeniche dell'anno
        </Link>
      </Page>

      {guided >= 0 && verses && (
        <GuidedMass c={c} steps={steps} verses={verses} index={guided} active={playingStep === guided ? activeId : null} playing={isPlaying && playingStep === guided} onIndex={move} onListen={() => listenFrom(guided)} onClose={close} onFinish={finish} />
      )}
    </div>
  );
}

/** Un passo nella pagina intera. Si ridisegna solo se cambia il paragrafo in lettura. */
const StepCard = memo(function StepCard({
  step,
  index,
  title,
  verses,
  massKey,
  active,
  playing,
  onListen,
}: {
  step: MassStep;
  index: number;
  title: string;
  verses: Verses;
  massKey: string;
  active: string | null;
  playing: boolean;
  onListen: (i: number) => void;
}) {
  return (
    <div className="card mt-3 p-5">
      <header className="mb-4 flex items-start justify-between gap-3">
        <div>
          {step.posture && <p className="text-[0.68rem] font-semibold tracking-[0.12em] text-[var(--lit)] uppercase">{step.posture}</p>}
          <h3 className={`title-display text-[1.45rem] leading-tight ${active === 'titolo' ? 'tts-active' : ''}`}>{title}</h3>
        </div>
        <button onClick={() => onListen(index)} className={`-mt-1 -mr-1 rounded-full p-2 hover:bg-card-2 ${active ? 'text-[var(--lit)]' : 'text-muted'}`} aria-label={playing ? 'Pausa' : `Ascolta da: ${step.title}`}>
          {playing ? <Pause className="size-5" /> : <Headphones className="size-5" />}
        </button>
      </header>
      <MassStepBlocks step={step} verses={verses} massKey={massKey} active={active} />
    </div>
  );
});
