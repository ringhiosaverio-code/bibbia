import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ChevronRight, Compass, HeartPulse, Moon, Search, Sunrise, Trophy, X } from 'lucide-react';
import { ListenCard } from '@/components/ListenCard';
import { TopBar, Page } from '@/components/layout/TopBar';
import { ContentIcon } from '@/components/ContentIcon';
import { PrayerRow } from '@/components/PrayerRow';
import { sceneSrc, skyNow } from '@/components/SceneImage';
import { EmptyState, Section } from '@/components/ui/primitives';
import { PATHS, PRAYERS, PRAYER_GROUPS } from '@/content';
import { FEELINGS, FEELING_LABEL } from '@/content/prayerTags';
import { normalize } from '@/lib/text';
import { useTitle } from '@/lib/hooks';
import { useUser } from '@/store/userStore';
import type { FeelingId } from '@/types/content';

/** Solo le categorie che hanno almeno una preghiera: nessuna sezione vuota. */
const GROUPS = PRAYER_GROUPS.map((g) => ({ ...g, items: PRAYERS.filter((p) => p.group === g.id) })).filter((g) => g.items.length);

const HAYSTACK = new Map(PRAYERS.map((p) => [p.id, normalize([p.title, p.intro, ...p.text, ...(p.feelings ?? []).map((f) => FEELING_LABEL.get(f) ?? '')].join(' '))]));

const MOMENTS = [
  ['mattino', 'Mattina', Sunrise],
  ['sera', 'Sera', Moon],
  ['ansia', 'Ansia', HeartPulse],
  ['partita', 'Partita', Trophy],
] as const;

const howMany = (n: number) => `${n} ${n === 1 ? 'preghiera' : 'preghiere'}`;

export function PrayersList() {
  useTitle('Preghiere');
  const paths = useUser((s) => s.paths);
  const started = PATHS.filter((p) => paths[p.id]).length;
  const [params, setParams] = useSearchParams();
  const feeling = params.get('sento') as FeelingId | null;
  const group = GROUPS.find((g) => g.id === params.get('categoria'));
  const [q, setQ] = useState('');

  const searching = !!feeling || q.trim().length > 1;
  const found = useMemo(() => {
    const words = normalize(q).split(' ').filter(Boolean);
    return PRAYERS.filter((p) => (!feeling || p.feelings?.includes(feeling)) && words.every((w) => HAYSTACK.get(p.id)!.includes(w)));
  }, [feeling, q]);

  const setFeeling = (f: FeelingId | null) => setParams(f ? { sento: f } : {}, { replace: true });

  return (
    <>
      <TopBar title="Preghiere" back={false} />
      <Page>
        {!group && !searching && (
          <section className="relative isolate overflow-hidden rounded-[1.75rem] bg-night p-5 text-white shadow-lift" aria-labelledby="adesso">
            <img src={sceneSrc(`cielo-${skyNow()}`)} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-[50%_62%]" />
            <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(9_13_46/0.55),rgb(9_13_46/0.72))]" />
            <h2 id="adesso" className="su-foto font-display text-[1.5rem] leading-tight font-bold tracking-[-0.028em]">
              La preghiera di adesso
            </h2>
            <p className="su-foto mt-1 max-w-[19rem] text-[0.93rem] leading-relaxed text-white/90">Per il mattino, la sera, l’ansia o prima di una partita.</p>
            <div className="mt-4 grid grid-cols-4 gap-2">
              {MOMENTS.map(([id, label, Icon]) => (
                <Link key={id} to={`/preghiere/per-te?momento=${id}`} className="flex flex-col items-center gap-1.5 rounded-2xl bg-white/18 py-3 text-[0.78rem] font-semibold backdrop-blur-md transition active:scale-95">
                  <Icon className="size-5" strokeWidth={2} />
                  {label}
                </Link>
              ))}
            </div>
            <Link to="/preghiere/per-te" className="mt-3 flex min-h-12 items-center justify-center gap-1.5 rounded-full bg-white font-bold text-night transition active:scale-[0.98]">
              Trova una preghiera
              <ChevronRight className="size-5" strokeWidth={2.4} />
            </Link>
          </section>
        )}

        {!group && !searching && <ListenCard to="/ascolta?raccolta=preghiere" title="Ascolta le preghiere" text="Una dopo l’altra, da sole, anche a schermo spento." className="mt-3" />}

        {!group && (
          <>
            <div className="relative mt-5">
              <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" />
              <input className="input pl-12" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Cerca fra ${PRAYERS.length} preghiere`} aria-label="Cerca una preghiera" />
            </div>
            <div className="fila mt-3 pb-1" role="group" aria-label="Filtra per stato d'animo">
              {FEELINGS.map((f) => (
                <button key={f.id} onClick={() => setFeeling(feeling === f.id ? null : f.id)} className={`chip shrink-0 ${feeling === f.id ? 'chip-active' : ''}`} aria-pressed={feeling === f.id}>
                  <ContentIcon name={f.icon} className="size-4" />
                  {f.label}
                </button>
              ))}
            </div>
          </>
        )}

        {group ? (
          <section>
            <button onClick={() => setParams({}, { replace: true })} className="chip chip-active">
              <X className="size-4" />
              {group.title}
            </button>
            <h2 className="title-display mt-5 text-[1.7rem] leading-tight">{group.title}</h2>
            <p className="mt-1.5 mb-4 text-[0.95rem] leading-relaxed text-muted">{group.description}</p>
            <PrayerRows items={group.items} />
          </section>
        ) : searching ? (
          <Section eyebrow={howMany(found.length)} title={feeling ? (FEELING_LABEL.get(feeling) ?? 'Preghiere') : 'Risultati'} className="mt-6">
            {found.length ? <PrayerRows items={found} /> : <EmptyState icon={<Search className="size-6" />} title="Nessuna preghiera trovata" text="Prova con un'altra parola, oppure togli il filtro." />}
          </Section>
        ) : (
          <>
            <Section title="Categorie" className="mt-7">
              <div className="tinta-preghiere grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {GROUPS.map((g) => (
                  <Link key={g.id} to={`/preghiere?categoria=${g.id}`} className="card-tap flex min-h-[4.25rem] items-center gap-3 p-2.5">
                    <span className="ico">
                      <ContentIcon name={g.icon} className="size-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[0.92rem] leading-tight font-semibold">{g.title.replace('Ringraziamento', 'Ringrazia\u00admento')}</span>
                      <span className="mt-0.5 block text-[0.78rem] text-muted">{howMany(g.items.length)}</span>
                    </span>
                  </Link>
                ))}
              </div>
            </Section>

            <Section title="Pregare ogni giorno">
              <Link to="/percorsi" className="card-tap tinta-percorsi flex items-center gap-3.5 p-3 pr-4">
                <span className="ico">
                  <Compass className="size-5" strokeWidth={2} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">Percorsi spirituali</span>
                  <span className="block text-[0.87rem] text-muted">{started ? `Hai ${started} ${started === 1 ? 'percorso' : 'percorsi'} in corso` : 'Cammini guidati di 7, 21 e 30 giorni'}</span>
                </span>
                <ChevronRight className="size-5 text-muted" />
              </Link>
            </Section>

            <p className="mt-8 text-[0.87rem] leading-relaxed text-muted">
              Sono preghiere originali, collegate alla Parola: non formule da recitare a memoria, ma tracce da far diventare tue, con parole tue.
            </p>
          </>
        )}
      </Page>
    </>
  );
}

function PrayerRows({ items }: { items: typeof PRAYERS }) {
  return (
    <div className="card divide-y divide-line overflow-hidden">
      {items.map((p) => (
        <PrayerRow key={p.id} prayer={p} />
      ))}
    </div>
  );
}
