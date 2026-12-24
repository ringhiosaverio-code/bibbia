import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { BookOpen, ChevronRight, Search as SearchIcon, X } from 'lucide-react';
import { TopBar, Page, PageTitle } from '@/components/layout/TopBar';
import { VerseCard } from '@/components/VerseCard';
import { EmptyState, Section } from '@/components/ui/primitives';
import { RESULT_LABEL, bibleSearchReady, highlightTerms, prepareBibleSearch, searchBible, searchContent, type BibleHit, type ResultType } from '@/services/search';
import { parseUserReference, queryRefHref, queryRefLabel } from '@/lib/bible/reference';
import { chapterName } from '@/lib/bible/books';
import { useTitle } from '@/lib/hooks';

const TYPE_ORDER: ResultType[] = ['moment', 'story', 'video', 'psalm', 'prayer', 'mass', 'theme', 'path', 'verse'];
const EXAMPLES = ['paura', 'Salmo 23', 'perdono', 'Giovanni 3:16', 'Zaccheo', 'pace', '"non temere"'];

function useDebounced<T>(value: T, ms = 220): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = window.setTimeout(() => setV(value), ms);
    return () => window.clearTimeout(t);
  }, [value, ms]);
  return v;
}

export function SearchPage() {
  useTitle('Cerca');
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get('q') ?? '');
  const dq = useDebounced(q.trim());
  const [bibleOn, setBibleOn] = useState(params.get('bibbia') === '1');
  const [progress, setProgress] = useState<number | null>(null);
  const [ready, setReady] = useState(bibleSearchReady());
  const [error, setError] = useState('');
  const [testament, setTestament] = useState<'all' | 'AT' | 'NT'>('all');
  const [wholeWord, setWholeWord] = useState(true);

  // L'URL riflette la ricerca (si può condividere o tornare indietro)...
  const lastWritten = useRef(params.get('q') ?? '');
  useEffect(() => {
    const next = new URLSearchParams();
    if (dq) next.set('q', dq);
    if (bibleOn) next.set('bibbia', '1');
    lastWritten.current = dq;
    setParams(next, { replace: true });
  }, [dq, bibleOn, setParams]);
  // ...e se l'URL cambia dall'esterno (link, pulsante indietro) la ricerca lo segue.
  const urlQ = params.get('q') ?? '';
  const urlBible = params.get('bibbia') === '1';
  useEffect(() => {
    if (urlQ !== lastWritten.current) {
      lastWritten.current = urlQ;
      setQ(urlQ);
    }
    if (urlBible) setBibleOn(true);
  }, [urlQ, urlBible]);

  useEffect(() => {
    if (!bibleOn || ready) return;
    let alive = true;
    setProgress(0);
    setError('');
    prepareBibleSearch((d, t) => alive && setProgress(Math.round((d / t) * 100)))
      .then(() => alive && setReady(true))
      .catch(() => alive && setError('Non è stato possibile scaricare il testo completo. Controlla la connessione e riprova.'))
      .finally(() => alive && setProgress(null));
    return () => {
      alive = false;
    };
  }, [bibleOn, ready]);

  const ref = useMemo(() => (dq.length > 1 ? parseUserReference(dq.replace(/"/g, '')) : null), [dq]);
  const content = useMemo(() => (dq.length > 1 ? searchContent(dq) : []), [dq]);
  const grouped = useMemo(() => TYPE_ORDER.map((t) => ({ type: t, items: content.filter((r) => r.type === t).slice(0, t === 'verse' ? 8 : 6) })).filter((g) => g.items.length), [content]);
  const bible = useMemo(() => (ready && bibleOn && dq.length > 1 ? searchBible(dq, { testament, wholeWord }) : null), [ready, bibleOn, dq, testament, wholeWord]);

  const canonical = ref?.chapter && ref.verse ? `${ref.book} ${ref.chapter}:${ref.verse}${ref.verseEnd && ref.verseEnd !== ref.verse ? `-${ref.verseEnd}` : ''}` : null;

  return (
    <>
      <TopBar title="Cerca" search={false} />
      <Page>
        <PageTitle title="Cerca" />
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" />
          <input
            className="input pr-11 pl-12"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Parola, tema, personaggio o riferimento"
            aria-label="Cerca"
            autoFocus
            enterKeyHint="search"
          />
          {q && (
            <button onClick={() => setQ('')} className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-muted hover:bg-card-2" aria-label="Cancella">
              <X className="size-4" />
            </button>
          )}
        </div>

        {dq.length < 2 && (
          <div className="mt-6">
            <h2 className="title-display mb-3 text-[1.15rem]">Prova con</h2>
            <div className="flex flex-wrap gap-2">
              {EXAMPLES.map((e) => (
                <button key={e} className="chip" onClick={() => setQ(e)}>
                  {e}
                </button>
              ))}
            </div>
            <p className="mt-6 text-sm text-muted">
              Cerca tra momenti, storie, salmi, preghiere, Messe, temi, percorsi e versetti spiegati. Puoi anche cercare una parola in tutto il testo della Bibbia, oppure scrivere un riferimento come
              «Isaia 41:10» o «gv 3,16».
            </p>
          </div>
        )}

        {ref && (
          <Section title="Riferimento">
            {canonical ? (
              <VerseCard refId={canonical} />
            ) : (
              <Link to={queryRefHref(ref)} className="card-tap flex items-center gap-3 p-4">
                <BookOpen className="size-5 text-accent" />
                <span className="flex-1 font-display text-[1.05rem] font-semibold">Apri {queryRefLabel(ref)}</span>
                <ChevronRight className="size-5 text-muted" />
              </Link>
            )}
          </Section>
        )}

        {dq.length > 1 &&
          grouped.map((g) => (
            <Section key={g.type} title={RESULT_LABEL[g.type]}>
              <div className="card divide-y divide-line overflow-hidden">
                {g.items.map((r) => (
                  <Link key={r.id} to={r.href} className="flex items-center gap-3 px-4 py-3 transition hover:bg-card-2">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{r.title}</span>
                      {r.subtitle && <span className="line-clamp-2 text-[0.87rem] leading-snug text-muted">{r.subtitle}</span>}
                    </span>
                    <ChevronRight className="size-4 shrink-0 text-muted" />
                  </Link>
                ))}
              </div>
            </Section>
          ))}

        {dq.length > 1 && !grouped.length && !ref && !bibleOn && (
          <div className="mt-6">
            <EmptyState icon={<SearchIcon className="size-6" />} title="Nessun contenuto trovato" text="Prova con un'altra parola, oppure cerca nel testo completo della Bibbia." />
          </div>
        )}

        {dq.length > 1 && (
          <Section title="Nel testo della Bibbia">
            {!bibleOn ? (
              <button className="btn-primary w-full" onClick={() => setBibleOn(true)}>
                <BookOpen className="size-4" />
                Cerca «{dq}» in tutta la Bibbia
              </button>
            ) : progress !== null ? (
              <div className="card p-5">
                <p className="text-sm">Preparo la ricerca nel testo completo (la prima volta scarica circa 4 MB, poi resta disponibile offline)…</p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-card-2">
                  <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${progress}%` }} />
                </div>
              </div>
            ) : error ? (
              <div className="card p-5 text-sm">
                <p>{error}</p>
                <button
                  className="btn-ghost mt-3"
                  onClick={() => {
                    setBibleOn(false);
                    setTimeout(() => setBibleOn(true));
                  }}
                >
                  Riprova
                </button>
              </div>
            ) : (
              bible && (
                <>
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    {(['all', 'AT', 'NT'] as const).map((t) => (
                      <button key={t} onClick={() => setTestament(t)} className={`chip ${testament === t ? 'chip-active' : ''}`}>
                        {t === 'all' ? 'Tutta' : t === 'AT' ? 'Antico T.' : 'Nuovo T.'}
                      </button>
                    ))}
                    <label className="chip cursor-pointer">
                      <input type="checkbox" checked={wholeWord} onChange={(e) => setWholeWord(e.target.checked)} className="accent-[var(--accent)]" />
                      Parola intera
                    </label>
                  </div>
                  <p className="mb-3 text-sm text-muted">
                    {bible.total === 0
                      ? 'Nessun versetto trovato. Prova senza «Parola intera» o con una forma diversa (es. «temere» invece di «temi»).'
                      : `${bible.total} ${bible.total === 1 ? 'versetto' : 'versetti'}${bible.total > bible.hits.length ? ` · mostrati i primi ${bible.hits.length}` : ''}`}
                  </p>
                  <div className="card divide-y divide-line overflow-hidden">
                    {bible.hits.map((h) => (
                      <BibleResult key={`${h.book}-${h.chapter}-${h.verse}`} hit={h} query={dq} />
                    ))}
                  </div>
                  <p className="mt-3 text-xs text-muted">Suggerimento: metti una frase tra virgolette per cercarla esattamente, es. "non temere".</p>
                </>
              )
            )}
          </Section>
        )}
      </Page>
    </>
  );
}

function BibleResult({ hit, query }: { hit: BibleHit; query: string }) {
  const parts = highlightTerms(hit.text.replace(/\s*\n\s*/g, ' '), query);
  return (
    <Link to={`/bibbia/${hit.book}/${hit.chapter}?v=${hit.verse}`} className="block px-4 py-3 transition hover:bg-card-2">
      <p className="text-[0.87rem] font-semibold text-accent">
        {chapterName(hit.book)} {hit.chapter}:{hit.verse}
      </p>
      <p className="mt-0.5 font-serif text-[1.08rem] leading-relaxed text-ink-soft">
        {parts.map((p, i) =>
          p.hit ? (
            <mark key={i} className="rounded bg-gold-soft/35 px-0.5 text-ink">
              {p.t}
            </mark>
          ) : (
            <span key={i}>{p.t}</span>
          ),
        )}
      </p>
    </Link>
  );
}
