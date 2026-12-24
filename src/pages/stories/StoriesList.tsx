import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Play, Search } from 'lucide-react';
import { TopBar, Page, PageTitle } from '@/components/layout/TopBar';
import { StoryCard } from '@/components/blocks';
import { EmptyState } from '@/components/ui/primitives';
import { STORIES, VIDEO_BY_STORY } from '@/content';
import { cartoonOf } from '@/lib/cartoons';
import { normalize } from '@/lib/text';
import { useTitle } from '@/lib/hooks';

type Facet = 'periodo' | 'personaggio' | 'insegnamento';

const PERIODS = [...new Set(STORIES.map((s) => s.period))];
/** Personaggi con nome proprio (si escludono "la folla", "i discepoli"...) */
const CHARACTERS = [...new Set(STORIES.flatMap((s) => s.characters).filter((c) => /^[A-ZÀ-Ý]/.test(c)))].sort((a, b) => a.localeCompare(b, 'it'));
const TEACHINGS = (() => {
  const m = new Map<string, number>();
  STORIES.forEach((s) => s.teachings.forEach((t) => m.set(t, (m.get(t) ?? 0) + 1)));
  return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'it')).map(([t]) => t);
})();

const WITH_CARTOON = new Set(STORIES.filter((s) => VIDEO_BY_STORY.has(s.id) && cartoonOf(VIDEO_BY_STORY.get(s.id)!)).map((s) => s.id));

export function StoriesList() {
  useTitle('Storie bibliche');
  const [params, setParams] = useSearchParams();
  const testament = (params.get('t') as 'AT' | 'NT' | null) ?? null;
  const facet = (params.get('per') as Facet | null) ?? 'periodo';
  const value = params.get('val');
  const cartoon = params.get('cartone') === '1';
  const [q, setQ] = useState('');

  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v === null) next.delete(k);
      else next.set(k, v);
    }
    setParams(next, { replace: true });
  };

  const values = facet === 'periodo' ? PERIODS : facet === 'personaggio' ? CHARACTERS : TEACHINGS;

  const list = useMemo(() => {
    const nq = normalize(q);
    return STORIES.filter((s) => {
      if (testament && s.testament !== testament) return false;
      if (cartoon && !WITH_CARTOON.has(s.id)) return false;
      if (value) {
        if (facet === 'periodo' && s.period !== value) return false;
        if (facet === 'personaggio' && !s.characters.includes(value)) return false;
        if (facet === 'insegnamento' && !s.teachings.includes(value)) return false;
      }
      if (nq) return normalize([s.title, s.summary, ...s.characters, ...s.teachings, s.period].join(' ')).includes(nq);
      return true;
    });
  }, [testament, cartoon, facet, value, q]);

  return (
    <>
      <TopBar title="Storie bibliche" back="/bibbia" />
      <Page>
        <PageTitle title="Storie bibliche" text={`${STORIES.length} racconti dell'Antico e del Nuovo Testamento, con le parole della Scrittura, il contesto, il significato e una preghiera.`} />

        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" />
          <input className="input pl-12" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cerca una storia o un personaggio" aria-label="Filtra le storie" />
        </div>

        <div className="fila mt-4">
          <button onClick={() => set({ t: null, cartone: null })} className={`chip shrink-0 ${!testament && !cartoon ? 'chip-active' : ''}`} aria-pressed={!testament && !cartoon}>
            Tutte
          </button>
          {WITH_CARTOON.size > 0 && (
            <button onClick={() => set({ cartone: cartoon ? null : '1' })} className={`chip shrink-0 ${cartoon ? 'chip-active' : ''}`} aria-pressed={cartoon}>
              <Play className="size-3 fill-current" /> Con il cartone
            </button>
          )}
          {(
            [
              ['AT', 'Antico Testamento'],
              ['NT', 'Nuovo Testamento'],
            ] as const
          ).map(([t, label]) => (
            <button key={t} onClick={() => set({ t: testament === t ? null : t })} className={`chip shrink-0 ${testament === t ? 'chip-active' : ''}`} aria-pressed={testament === t}>
              {label}
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-1 text-[0.93rem]">
          <span className="mr-0.5 text-muted">Per</span>
          {(['periodo', 'personaggio', 'insegnamento'] as Facet[]).map((f) => (
            <button key={f} onClick={() => set({ per: f, val: null })} className={`min-h-10 rounded-full px-2.5 font-semibold ${facet === f ? 'bg-accent-bg text-accent' : 'text-ink-soft'}`} aria-pressed={facet === f}>
              {f}
            </button>
          ))}
        </div>
        <div className="fila mt-2.5 pb-1">
          <button onClick={() => set({ val: null })} className={`chip shrink-0 ${!value ? 'chip-active' : ''}`}>
            Tutti
          </button>
          {values.map((v) => (
            <button key={v} onClick={() => set({ val: value === v ? null : v })} className={`chip shrink-0 ${value === v ? 'chip-active' : ''}`}>
              {v}
            </button>
          ))}
        </div>

        <div className="mt-5 grid gap-3">
          {list.map((s) => (
            <StoryCard key={s.id} story={s} />
          ))}
          {!list.length && <EmptyState icon={<Search className="size-6" />} title="Nessuna storia trovata" text="Prova a togliere qualche filtro o a cercare un altro nome." />}
        </div>
      </Page>
    </>
  );
}
