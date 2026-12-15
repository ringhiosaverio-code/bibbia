import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Search } from 'lucide-react';
import { TopBar, Page } from '@/components/layout/TopBar';
import { StoryCard } from '@/components/blocks';
import { EmptyState } from '@/components/ui/primitives';
import { STORIES } from '@/content';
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

export function StoriesList() {
  useTitle('Storie bibliche');
  const [params, setParams] = useSearchParams();
  const testament = (params.get('t') as 'AT' | 'NT' | null) ?? null;
  const facet = (params.get('per') as Facet | null) ?? 'periodo';
  const value = params.get('val');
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
      if (value) {
        if (facet === 'periodo' && s.period !== value) return false;
        if (facet === 'personaggio' && !s.characters.includes(value)) return false;
        if (facet === 'insegnamento' && !s.teachings.includes(value)) return false;
      }
      if (nq) return normalize([s.title, s.summary, ...s.characters, ...s.teachings, s.period].join(' ')).includes(nq);
      return true;
    });
  }, [testament, facet, value, q]);

  return (
    <>
      <TopBar title="Storie bibliche" back="/bibbia" />
      <Page>
        <p className="reading px-1">
          {STORIES.length} racconti dell'Antico e del Nuovo Testamento, narrati per intero con le parole chiave della Scrittura, il contesto, il significato e una preghiera.
        </p>

        <div className="relative mt-4">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" />
          <input className="input pl-12" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cerca una storia o un personaggio" aria-label="Filtra le storie" />
        </div>

        <div className="mt-4 flex gap-2">
          {[
            [null, 'Tutte'],
            ['AT', 'Antico Testamento'],
            ['NT', 'Nuovo Testamento'],
          ].map(([t, label]) => (
            <button key={label} onClick={() => set({ t: t })} className={`chip ${testament === t ? 'chip-active' : ''}`}>
              {label}
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-2 text-sm">
          <span className="text-muted">Sfoglia per</span>
          {(['periodo', 'personaggio', 'insegnamento'] as Facet[]).map((f) => (
            <button key={f} onClick={() => set({ per: f, val: null })} className={`font-medium capitalize ${facet === f ? 'text-gold underline underline-offset-4' : 'text-ink-soft'}`}>
              {f}
            </button>
          ))}
        </div>
        <div className="no-scrollbar -mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-1">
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
