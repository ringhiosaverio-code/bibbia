import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Check, ChevronRight, Search } from 'lucide-react';
import { TopBar, Page, PageTitle } from '@/components/layout/TopBar';
import { ContentIcon } from '@/components/ContentIcon';
import { SceneImage } from '@/components/SceneImage';
import { EmptyState, Section } from '@/components/ui/primitives';
import { PSALMS, PSALM_TOPICS } from '@/content';
import { useTitle } from '@/lib/hooks';
import { greekPsalmNumber, PSALM_NUMBERING_INTRO } from '@/lib/psalms';
import { normalize } from '@/lib/text';
import { useUser } from '@/store/userStore';
import type { PsalmLight, PsalmTopic } from '@/types/content';

const TOPIC_TITLE = new Map(PSALM_TOPICS.map((t) => [t.id, t.title]));
const COUNT = new Map(PSALM_TOPICS.map((t) => [t.id, PSALMS.filter((p) => p.topics.includes(t.id)).length]));

function haystack(p: PsalmLight): string {
  const g = greekPsalmNumber(p.number);
  return normalize([`salmo ${p.number}`, g ? `salmo ${g} greco latino` : '', p.title, p.summary, ...p.topics.map((t) => TOPIC_TITLE.get(t) ?? t)].join(' '));
}
const HAY = new Map(PSALMS.map((p) => [p.number, haystack(p)]));

function PsalmRow({ p, seen }: { p: PsalmLight; seen: boolean }) {
  const g = greekPsalmNumber(p.number);
  return (
    <Link to={`/salmi/${p.number}`} className="tinta-salmi flex items-center gap-3.5 px-4 py-3 transition hover:bg-card-2 active:bg-card-2">
      <span className="ico text-[1.02rem] font-bold tabular-nums">{p.number}</span>
      <div className="min-w-0 flex-1">
        <p className="leading-snug font-semibold">{p.title}</p>
        <p className="line-clamp-1 text-[0.87rem] text-muted">{p.summary}</p>
        <p className="mt-0.5 text-[0.75rem] text-muted">
          {p.topics.map((t) => TOPIC_TITLE.get(t)).join(' · ')}
          {g ? ` · greco-latino ${g}` : ''}
        </p>
      </div>
      {seen && <Check className="size-4 shrink-0 text-sage" aria-label="Già letto" />}
      <ChevronRight className="size-4 shrink-0 text-muted" />
    </Link>
  );
}

export function PsalmsList() {
  useTitle('Salmi');
  const [params, setParams] = useSearchParams();
  const topic = (params.get('argomento') as PsalmTopic | null) ?? null;
  const q = params.get('q') ?? '';
  const state = params.get('stato') ?? 'tutti'; // tutti | letti | nuovi
  const seen = useUser((s) => s.seen);
  const isSeen = (n: number) => !!seen[`psalm:${n}`];

  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === '') next.delete(k);
      else next.set(k, v);
    }
    setParams(next, { replace: true });
  };

  const filtering = !!topic || !!q.trim() || state !== 'tutti';
  const list = useMemo(() => {
    const nq = normalize(q.trim());
    return PSALMS.filter((p) => {
      if (topic && !p.topics.includes(topic)) return false;
      if (state === 'letti' && !seen[`psalm:${p.number}`]) return false;
      if (state === 'nuovi' && seen[`psalm:${p.number}`]) return false;
      if (!nq) return true;
      if (/^\d+$/.test(nq)) return String(p.number) === nq || greekPsalmNumber(p.number) === nq;
      return (HAY.get(p.number) ?? '').includes(nq);
    });
  }, [topic, q, state, seen]);

  const activeTopic = PSALM_TOPICS.find((t) => t.id === topic);

  return (
    <>
      <TopBar title="Salmi" back="/bibbia" />
      <Page>
        <PageTitle title="Salmi" text={`Le preghiere della Bibbia: gioia, dolore, fiducia. Tutti e ${PSALMS.length} i Salmi per argomento, con il testo intero, una spiegazione semplice e una preghiera. Non sono formule magiche: sono parole con cui affidarsi a Dio.`} />

        <details className="rounded-3xl bg-card-2 px-4 py-3 text-[0.9rem] leading-relaxed">
          <summary className="cursor-pointer font-semibold">Quale numerazione usiamo?</summary>
          <p className="mt-2 text-muted">{PSALM_NUMBERING_INTRO}</p>
        </details>

        <Link to="/salmi/91/approfondimento" className="relative isolate mt-4 block overflow-hidden rounded-[1.75rem] bg-night text-white shadow-soft transition active:scale-[0.99]">
          <SceneImage scene="night" className="absolute inset-0 -z-20 h-full w-full" />
          <span className="absolute inset-0 -z-10 bg-night/55" />
          <div className="su-foto p-5">
            <p className="eyebrow text-gold-soft">Approfondimento</p>
            <h2 className="mt-0.5 font-display text-[1.45rem] leading-tight font-bold tracking-[-0.028em]">Salmo 91: la protezione di Dio</h2>
            <p className="mt-1.5 text-[0.93rem] leading-relaxed text-white/90">Che cosa promette davvero, e che cosa no. Una lettura onesta e piena di speranza.</p>
            <span className="mt-3 inline-flex items-center gap-1 text-[0.93rem] font-semibold text-gold-soft">
              Leggi <ChevronRight className="size-4" />
            </span>
          </div>
        </Link>

        <div className="relative mt-5">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" />
          <input className="input pl-12" value={q} onChange={(e) => set({ q: e.target.value })} placeholder="Cerca per numero, titolo o parola" aria-label="Cerca un salmo" inputMode="search" />
        </div>

        <div className="mt-4">
          <h2 className="title-display mb-2.5 text-[1.15rem]">Argomenti</h2>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Argomenti dei salmi">
            <button onClick={() => set({ argomento: null })} className={`chip ${!topic ? 'chip-active' : ''}`}>
              Tutti ({PSALMS.length})
            </button>
            {PSALM_TOPICS.map((t) => (
              <button key={t.id} onClick={() => set({ argomento: topic === t.id ? null : t.id })} className={`chip ${topic === t.id ? 'chip-active' : ''}`} aria-pressed={topic === t.id}>
                <ContentIcon name={t.icon} className="size-3.5" />
                {t.title} ({COUNT.get(t.id)})
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Stato di lettura">
          {[
            ['tutti', 'Tutti'],
            ['nuovi', 'Da leggere'],
            ['letti', 'Già letti'],
          ].map(([v, label]) => (
            <button key={v} onClick={() => set({ stato: v === 'tutti' ? null : v })} className={`chip ${state === v ? 'chip-active' : ''}`} aria-pressed={state === v}>
              {label}
            </button>
          ))}
        </div>

        {activeTopic && <p className="mt-4 text-sm text-muted">{activeTopic.description}</p>}

        {filtering ? (
          <div className="mt-4">
            <p className="mb-2 text-sm text-muted">
              {list.length} {list.length === 1 ? 'salmo' : 'salmi'}
            </p>
            {list.length ? (
              <div className="card divide-y divide-line overflow-hidden">
                {list.map((p) => (
                  <PsalmRow key={p.number} p={p} seen={isSeen(p.number)} />
                ))}
              </div>
            ) : (
              <EmptyState icon={<Search className="size-6" />} title="Nessun salmo trovato" text="Prova a cambiare argomento o a cercare con altre parole." />
            )}
          </div>
        ) : (
          PSALM_TOPICS.map((t) => {
            const items = PSALMS.filter((p) => p.topics[0] === t.id);
            if (!items.length) return null;
            return (
              <Section key={t.id} title={t.title}>
                <p className="-mt-2.5 mb-3.5 text-[0.93rem] text-muted">{t.description}</p>
                <div className="card divide-y divide-line overflow-hidden">
                  {items.map((p) => (
                    <PsalmRow key={p.number} p={p} seen={isSeen(p.number)} />
                  ))}
                </div>
              </Section>
            );
          })
        )}

        <p className="mt-8 text-sm text-muted">
          Preferisci leggerli di seguito?{' '}
          <Link to="/bibbia/PSA" className="font-medium text-accent">
            Apri il libro dei Salmi
          </Link>
        </p>
      </Page>
    </>
  );
}
