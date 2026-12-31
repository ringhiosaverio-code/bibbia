import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Play, Search, SlidersHorizontal, X } from 'lucide-react';
import { ListenCard } from '@/components/ListenCard';
import { TopBar, Page, PageTitle } from '@/components/layout/TopBar';
import { StoryCard, StoryTile } from '@/components/blocks';
import { ContentIcon } from '@/components/ContentIcon';
import { FaceRow } from '@/components/Face';
import { EmptyState, Section, SeeAll } from '@/components/ui/primitives';
import { Sheet } from '@/components/ui/Sheet';
import { STORIES, STORY_BY_ID } from '@/content';
import { CATALOG } from '@/content/catalog';
import { EMOTIONS, EMOTION_BY_ID } from '@/content/emotions';
import { FEATURED_CHARACTERS, LISTED_CHARACTERS } from '@/lib/characters';
import { useTitle } from '@/lib/hooks';
import { FILTER_KEYS, STORY_BOOKS, STORY_THEMES, filterLabel, filterStories, hasCartoon, readFilter, type FilterKey } from '@/lib/storyFilters';
import { useUser } from '@/store/userStore';
import type { Emotion } from '@/types/content';

const WITH_CARTOON = STORIES.filter(hasCartoon).length;

/** I filtri più usati, sempre a portata di dito. */
const QUICK: { k: FilterKey; v: string; label: string; play?: boolean }[] = [
  { k: 'formato', v: 'cartone', label: 'Con il cartone', play: true },
  { k: 't', v: 'AT', label: 'Antico Testamento' },
  { k: 't', v: 'NT', label: 'Nuovo Testamento' },
  { k: 'stato', v: 'nuove', label: 'Ancora da leggere' },
];

export function StoriesList() {
  useTitle('Storie bibliche');
  const [params, setParams] = useSearchParams();
  const seen = useUser((s) => s.seen);
  const [open, setOpen] = useState(false);
  const f = useMemo(() => readFilter(params), [params]);
  const active = FILTER_KEYS.flatMap((k) => {
    const label = f[k] ? filterLabel(k, f[k]) : undefined;
    return label ? [{ k, label }] : [];
  });
  const browsing = !active.length && !f.q.trim();
  const list = useMemo(() => (browsing ? STORIES : filterStories(f, seen)), [browsing, f, seen]);
  const emotion = f.emozione ? EMOTION_BY_ID.get(f.emozione as Emotion) : undefined;

  // l'indirizzo è già aggiornato anche quando la pagina non si è ancora ridisegnata: si parte da lì,
  // così due scelte in rapida successione non si cancellano a vicenda
  const current = () => new URLSearchParams(window.location.hash.split('?')[1] ?? '');
  const set = (patch: Partial<Record<FilterKey | 'q', string | null>>) => {
    const next = current();
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    setParams(next, { replace: true });
  };
  const toggle = (k: FilterKey, v: string) => set({ [k]: current().get(k) === v ? null : v });

  return (
    <>
      <TopBar title="Storie bibliche" back="/bibbia" />
      <Page>
        <PageTitle title="Storie bibliche" text={`${STORIES.length} racconti spiegati in parole semplici, ${WITH_CARTOON} anche in cartone animato.`} />

        <ListenCard to="/ascolta?raccolta=racconti" title="Ascolta i racconti" text="Come un audiolibro, in ordine o a caso." className="mb-4" />

        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" />
            <input className="input pl-12" value={f.q} onChange={(e) => set({ q: e.target.value })} placeholder="Titolo, personaggio, tema…" aria-label="Cerca tra le storie" enterKeyHint="search" />
          </div>
          <button onClick={() => setOpen(true)} className="relative grid size-12 shrink-0 place-items-center rounded-2xl border border-line bg-card text-ink transition hover:bg-card-2 active:scale-95" aria-label={active.length ? `Filtri, ${active.length} attivi` : 'Filtri'}>
            <SlidersHorizontal className="size-5" />
            {active.length > 0 && <span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-brand text-[0.7rem] font-bold text-brand-ink">{active.length}</span>}
          </button>
        </div>

        <div className="fila mt-3 pb-1">
          {QUICK.map((x) => {
            const on = f[x.k] === x.v;
            return (
              <button key={x.v} onClick={() => toggle(x.k, x.v)} className={`chip shrink-0 ${on ? 'chip-active' : ''}`} aria-pressed={on}>
                {x.play && <Play className="size-3.5 fill-current" />}
                {x.label}
              </button>
            );
          })}
        </div>

        {browsing ? (
          <Browse seen={seen} />
        ) : (
          <>
            {active.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-2">
                {active.map(({ k, label }) => (
                  <button key={k} onClick={() => set({ [k]: null })} className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-accent-bg py-1.5 pr-2.5 pl-3.5 text-[0.85rem] font-semibold text-accent" aria-label={`Togli il filtro ${label}`}>
                    {label}
                    <X className="size-4" />
                  </button>
                ))}
                {active.length > 1 && (
                  <button onClick={() => setParams({}, { replace: true })} className="min-h-9 px-2 text-[0.85rem] font-semibold text-muted">
                    Togli tutti
                  </button>
                )}
              </div>
            )}
            {emotion && (
              <p className="mt-4 text-[0.97rem] leading-relaxed text-ink-soft">
                {emotion.heavy ? `Chi vive queste storie è passato da lì. Possono farti compagnia quando senti ${emotion.id === 'colpa' ? 'il peso di una colpa' : emotion.id}.` : `Storie in cui si impara ${{ speranza: 'a sperare', fiducia: 'a fidarsi', coraggio: 'il coraggio', perdono: 'a perdonare', pace: 'a trovare pace', gioia: 'la gioia', gratitudine: 'a dire grazie', amore: 'ad amare' }[emotion.id as string]}.`}
              </p>
            )}
            <p className="mt-4 mb-3 text-[0.85rem] font-medium text-muted" aria-live="polite">
              {list.length} {list.length === 1 ? 'storia' : 'storie'}
            </p>
            {list.length ? (
              <div className="grid gap-3">
                {list.map((s) => (
                  <StoryCard key={s.id} story={s} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<Search className="size-6" />}
                title="Nessuna storia trovata"
                text="Prova a togliere un filtro o a cercare con un'altra parola."
                action={
                  <button className="btn-ghost" onClick={() => setParams({}, { replace: true })}>
                    Mostra tutte le storie
                  </button>
                }
              />
            )}
          </>
        )}
      </Page>

      <Sheet open={open} onClose={() => setOpen(false)} title="Filtra le storie">
        <div className="space-y-6">
          <Choice label="Formato" options={[['formato', 'cartone', 'Con il cartone']]} f={f} toggle={toggle} />
          <Choice label="Lettura" options={[['stato', 'nuove', 'Ancora da leggere'], ['stato', 'lette', 'Già lette']]} f={f} toggle={toggle} />
          <Choice label="Emozione" options={EMOTIONS.map((e) => ['emozione', e.id, e.label])} f={f} toggle={toggle} />
          <Choice label="Epoca" options={CATALOG.map((c) => ['epoca', c.id, c.title])} f={f} toggle={toggle} />
          <div className="grid gap-3">
            <Pick label="Personaggio" value={f.personaggio} onChange={(v) => set({ personaggio: v })} options={[...LISTED_CHARACTERS].sort((a, b) => a.name.localeCompare(b.name, 'it')).map((c) => [c.id, c.name])} />
            <Pick label="Libro della Bibbia" value={f.libro} onChange={(v) => set({ libro: v })} options={STORY_BOOKS.map((b) => [b.id, b.name])} />
            <Pick label="Insegnamento" value={f.tema} onChange={(v) => set({ tema: v })} options={STORY_THEMES.map((t) => [t, t])} />
          </div>
          <div className="sticky bottom-0 -mx-5 flex gap-2 bg-bg px-5 pt-3 after:absolute after:inset-x-0 after:top-full after:h-16 after:bg-bg">
            <button className="btn-ghost" onClick={() => setParams(f.q ? { q: f.q } : {}, { replace: true })} disabled={!active.length}>
              Azzera
            </button>
            <button className="btn-primary flex-1" onClick={() => setOpen(false)}>
              Mostra {list.length} {list.length === 1 ? 'storia' : 'storie'}
            </button>
          </div>
        </div>
      </Sheet>
    </>
  );
}

/** Senza filtri: si sfoglia. Prima come ci si sente, poi i volti, poi la Bibbia in ordine di tempo. */
function Browse({ seen }: { seen: Record<string, number> }) {
  return (
    <>
      <Section title="Parti da quello che senti" className="mt-7">
        <div className="no-scrollbar -mx-5 overflow-x-auto px-5 pb-1">
          <div className="grid w-max grid-flow-col grid-rows-2 gap-2">
            {EMOTIONS.map((e) => (
              <Link key={e.id} to={`/storie?emozione=${e.id}`} className="chip tinta-momenti">
                <ContentIcon name={e.icon} className="size-4 text-tinta" />
                {e.label}
              </Link>
            ))}
          </div>
        </div>
      </Section>
      <Section title="Personaggi" action={<SeeAll to="/personaggi" label={`Tutti e ${LISTED_CHARACTERS.length}`} />}>
        <FaceRow characters={FEATURED_CHARACTERS} />
      </Section>
      {CATALOG.map((c) => (
        <Section key={c.id} id={c.id} title={c.title} action={<SeeAll to={`/storie?epoca=${c.id}`} label={`Tutte e ${c.items.length}`} />}>
          <p className="-mt-2 mb-3.5 text-[0.92rem] leading-relaxed text-muted">{c.description}</p>
          <div className="fila pb-1">
            {c.items.map((i) => {
              const id = typeof i === 'string' ? i : i.id;
              const s = STORY_BY_ID.get(id);
              return s ? <StoryTile key={id} story={s} title={typeof i === 'string' ? undefined : i.as} seen={!!seen[`story:${id}`]} className="w-[11.75rem] shrink-0" /> : null;
            })}
          </div>
        </Section>
      ))}
    </>
  );
}

function Choice({ label, options, f, toggle }: { label: string; options: [FilterKey, string, string][]; f: ReturnType<typeof readFilter>; toggle: (k: FilterKey, v: string) => void }) {
  return (
    <fieldset>
      <legend className="title-display mb-2 text-[1.02rem]">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(([k, v, text]) => (
          <button key={v} onClick={() => toggle(k, v)} className={`chip ${f[k] === v ? 'chip-active' : ''}`} aria-pressed={f[k] === v}>
            {text}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function Pick({ label, value, onChange, options }: { label: string; value?: string; onChange: (v: string | null) => void; options: [string, string][] }) {
  return (
    <label className="block">
      <span className="title-display mb-2 block text-[1.02rem]">{label}</span>
      <select className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value || null)}>
        <option value="">Tutti</option>
        {options.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </select>
    </label>
  );
}
