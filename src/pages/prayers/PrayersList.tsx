import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ChevronRight, Compass, Search, Sparkles } from 'lucide-react';
import { TopBar, Page } from '@/components/layout/TopBar';
import { ContentIcon } from '@/components/ContentIcon';
import { PrayerRow } from '@/components/PrayerRow';
import { EmptyState, Section } from '@/components/ui/primitives';
import { PATHS, PRAYERS, PRAYER_GROUPS } from '@/content';
import { FEELINGS, FEELING_LABEL } from '@/content/prayerTags';
import { normalize } from '@/lib/text';
import { useTitle } from '@/lib/hooks';
import { useUser } from '@/store/userStore';
import type { FeelingId, PrayerCategory } from '@/types/content';

/** Solo le categorie che hanno almeno una preghiera: nessuna sezione vuota. */
const GROUPS = PRAYER_GROUPS.map((g) => ({ ...g, items: PRAYERS.filter((p) => p.group === g.id) })).filter((g) => g.items.length);
const PREVIEW = 4;

const HAYSTACK = new Map(PRAYERS.map((p) => [p.id, normalize([p.title, p.intro, ...p.text, ...(p.feelings ?? []).map((f) => FEELING_LABEL.get(f) ?? '')].join(' '))]));

export function PrayersList() {
  useTitle('Preghiere');
  const paths = useUser((s) => s.paths);
  const started = PATHS.filter((p) => paths[p.id]).length;
  const [params, setParams] = useSearchParams();
  const feeling = params.get('sento') as FeelingId | null;
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<PrayerCategory[]>([]);

  const filtering = !!feeling || q.trim().length > 1;
  const found = useMemo(() => {
    const words = normalize(q).split(' ').filter(Boolean);
    return PRAYERS.filter((p) => (!feeling || p.feelings?.includes(feeling)) && words.every((w) => HAYSTACK.get(p.id)!.includes(w)));
  }, [feeling, q]);

  const setFeeling = (f: FeelingId | null) => setParams(f ? { sento: f } : {}, { replace: true });

  return (
    <>
      <TopBar title="Preghiere" back={false} />
      <Page>
        <h1 className="title-display px-1 text-[2.2rem] leading-tight">Parlare con Dio</h1>
        <p className="reading mt-1 px-1">
          {PRAYERS.length} preghiere originali, semplici e profonde, collegate alla Parola. Non sono formule da recitare a memoria: sono tracce da far diventare tue, con parole tue.
        </p>

        <Link to="/preghiere/per-te" className="mt-5 flex items-center gap-4 rounded-3xl bg-night p-5 text-[#f3ebdd] shadow-soft transition hover:opacity-95 dark:bg-card-2">
          <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/10 text-gold-soft">
            <Sparkles className="size-6" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-display text-xl font-semibold">Preghiere per te</p>
            <p className="text-sm text-[#d8cfbf]">Mattina, sera, ansia, partita: scelte sul tuo carattere e su quello che provi</p>
          </div>
          <ChevronRight className="size-5 text-gold-soft" />
        </Link>

        <Link to="/percorsi" className="card mt-3 flex items-center gap-4 p-4 transition hover:border-gold-soft">
          <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gold-bg text-gold">
            <Compass className="size-6" />
          </div>
          <div className="flex-1">
            <p className="font-display text-xl font-semibold">Percorsi spirituali</p>
            <p className="text-sm text-muted">{started ? `Hai ${started} ${started === 1 ? 'percorso' : 'percorsi'} in corso` : 'Cammini guidati di 7, 21 e 30 giorni'}</p>
          </div>
          <ChevronRight className="size-5 text-muted" />
        </Link>

        <div className="relative mt-6">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" />
          <input className="input pl-12" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cerca una preghiera" aria-label="Cerca una preghiera" />
        </div>
        <p className="mt-4 px-1 text-sm text-muted">Come ti senti?</p>
        <div className="no-scrollbar -mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Filtra per stato d'animo">
          {FEELINGS.map((f) => (
            <button key={f.id} onClick={() => setFeeling(feeling === f.id ? null : f.id)} className={`chip shrink-0 ${feeling === f.id ? 'chip-active' : ''}`} aria-pressed={feeling === f.id}>
              <ContentIcon name={f.icon} className="size-3.5" />
              {f.label}
            </button>
          ))}
        </div>

        {filtering ? (
          <Section eyebrow={`${found.length} ${found.length === 1 ? 'preghiera' : 'preghiere'}`} title={feeling ? (FEELING_LABEL.get(feeling) ?? 'Preghiere') : 'Risultati'}>
            {found.length ? (
              <div className="card divide-y divide-line overflow-hidden">
                {found.map((p) => (
                  <PrayerRow key={p.id} prayer={p} />
                ))}
              </div>
            ) : (
              <EmptyState icon={<Search className="size-6" />} title="Nessuna preghiera trovata" text="Prova con un'altra parola, oppure togli il filtro." />
            )}
          </Section>
        ) : (
          <>
            <nav className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto border-t border-line px-4 pt-4" aria-label="Categorie di preghiere">
              {GROUPS.map((g) => (
                <a key={g.id} href={`#${g.id}`} onClick={(e) => (e.preventDefault(), document.getElementById(g.id)?.scrollIntoView({ behavior: 'smooth' }))} className="chip shrink-0">
                  <ContentIcon name={g.icon} className="size-3.5" />
                  {g.title}
                </a>
              ))}
            </nav>

            {GROUPS.map((g) => {
              const all = open.includes(g.id) || g.items.length <= PREVIEW + 1;
              return (
                <Section key={g.id} eyebrow={`${g.items.length} ${g.items.length === 1 ? 'preghiera' : 'preghiere'}`} title={g.title} className="scroll-mt-20">
                  <span id={g.id} className="block -translate-y-20" />
                  <p className="mb-3 px-1 text-sm text-muted">{g.description}</p>
                  <div className="card divide-y divide-line overflow-hidden">
                    {(all ? g.items : g.items.slice(0, PREVIEW)).map((p) => (
                      <PrayerRow key={p.id} prayer={p} />
                    ))}
                    {!all && (
                      <button onClick={() => setOpen([...open, g.id])} className="block w-full px-4 py-3.5 text-center text-sm font-medium text-gold transition hover:bg-card-2">
                        Mostra tutte ({g.items.length})
                      </button>
                    )}
                  </div>
                </Section>
              );
            })}
          </>
        )}
      </Page>
    </>
  );
}
