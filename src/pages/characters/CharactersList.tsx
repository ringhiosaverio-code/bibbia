import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Search } from 'lucide-react';
import { TopBar, Page, PageTitle } from '@/components/layout/TopBar';
import { Face, shortName } from '@/components/Face';
import { EmptyState } from '@/components/ui/primitives';
import { LISTED_CHARACTERS, storiesOfCharacter } from '@/lib/characters';
import { useTitle } from '@/lib/hooks';
import { normalize } from '@/lib/text';
import type { Character } from '@/types/content';

const GROUPS: { id: string; label: string; test: (c: Character) => boolean }[] = [
  { id: 'at', label: 'Antico Testamento', test: (c) => c.testament !== 'NT' && c.kind !== 'parabola' },
  { id: 'nt', label: 'Nuovo Testamento', test: (c) => c.testament !== 'AT' && c.kind !== 'parabola' },
  { id: 'parabole', label: 'Nelle parabole', test: (c) => c.kind === 'parabola' },
];
const HAY = new Map(LISTED_CHARACTERS.map((c) => [c.id, normalize([c.name, c.role, ...(c.aliases ?? [])].join(' '))]));

export function CharactersList() {
  useTitle('Personaggi');
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const group = GROUPS.find((g) => g.id === params.get('gruppo'));
  const set = (k: string, v: string | null) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    setParams(next, { replace: true });
  };
  const list = useMemo(() => {
    const words = normalize(q).split(' ').filter(Boolean);
    return LISTED_CHARACTERS.filter((c) => (!group || group.test(c)) && words.every((w) => HAY.get(c.id)!.includes(w)));
  }, [q, group]);

  return (
    <>
      <TopBar title="Personaggi" back />
      <Page>
        <PageTitle title="Personaggi" text={`${LISTED_CHARACTERS.length} volti da conoscere, nell'ordine in cui si incontrano nella Bibbia.`} />
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" />
          <input className="input pl-12" value={q} onChange={(e) => set('q', e.target.value)} placeholder="Cerca un nome…" aria-label="Cerca tra i personaggi" enterKeyHint="search" />
        </div>
        <div className="fila mt-3 pb-1">
          <button onClick={() => set('gruppo', null)} className={`chip shrink-0 ${group ? '' : 'chip-active'}`} aria-pressed={!group}>
            Tutti
          </button>
          {GROUPS.map((g) => (
            <button key={g.id} onClick={() => set('gruppo', group === g ? null : g.id)} className={`chip shrink-0 ${group === g ? 'chip-active' : ''}`} aria-pressed={group === g}>
              {g.label}
            </button>
          ))}
        </div>
        {list.length ? (
          <ul className="mt-6 grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-4">
            {list.map((c) => {
              const n = storiesOfCharacter(c.id).length;
              return (
                <li key={c.id}>
                  <Link to={`/personaggi/${c.id}`} className="group block text-center transition active:scale-95">
                    <Face character={c} className="mx-auto size-[6.2rem] ring-[3px] ring-card shadow-soft transition duration-300 group-hover:scale-[1.04]" />
                    <span className="mt-2 block text-[0.9rem] leading-tight font-semibold text-balance">{shortName(c)}</span>
                    <span className="mt-0.5 block text-[0.76rem] text-muted">
                      {n} {n === 1 ? 'storia' : 'storie'}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="mt-6">
            <EmptyState icon={<Search className="size-6" />} title="Nessun personaggio trovato" text="Prova con un altro nome, oppure guarda tutti i gruppi." />
          </div>
        )}
        <FaceNote />
      </Page>
    </>
  );
}

/** I volti sono disegni nostri: va detto. */
export function FaceNote() {
  return (
    <p className="mt-9 text-[0.82rem] leading-relaxed text-muted">
      I volti sono disegnati per i cartoni dell'app: la Bibbia non descrive quasi mai l'aspetto delle persone, quindi sono un'interpretazione e non un ritratto storico.
    </p>
  );
}
