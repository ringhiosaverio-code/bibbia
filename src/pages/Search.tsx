import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { BookOpen, ChevronRight, Church, Clock, Compass, HandHeart, Search as SearchIcon, X } from 'lucide-react';
import { TopBar, Page, PageTitle } from '@/components/layout/TopBar';
import { VerseCard } from '@/components/VerseCard';
import { ContentIcon } from '@/components/ContentIcon';
import { Face, FaceRow } from '@/components/Face';
import { SceneImage } from '@/components/SceneImage';
import { Cover, PlayDot } from '@/components/VideoCard';
import { EmptyState, Section, SeeAll } from '@/components/ui/primitives';
import { MOMENTS, MOMENT_BY_ID, STORY_BY_ID, THEME_BY_ID, VIDEO_BY_ID, VIDEO_BY_STORY } from '@/content';
import { RESULT_LABEL, bibleSearchReady, contentSearchReady, highlightTerms, prepareBibleSearch, prepareContentSearch, searchBible, searchContent, type BibleHit, type ContentResult, type ResultType } from '@/services/search';
import { cartoonOf } from '@/lib/cartoons';
import { CHARACTER_BY_ID, FEATURED_CHARACTERS } from '@/lib/characters';
import { parseUserReference, queryRefHref, queryRefLabel } from '@/lib/bible/reference';
import { chapterName } from '@/lib/bible/books';
import { useTitle } from '@/lib/hooks';
import { useUser } from '@/store/userStore';

const TYPE_ORDER: ResultType[] = ['character', 'moment', 'story', 'video', 'psalm', 'prayer', 'mass', 'theme', 'path', 'verse'];
const EXAMPLES = ['perdono', 'Salmo 23', 'prima di una partita', 'Giovanni 3:16', 'speranza', 'Zaccheo', '"non temere"', 'pace'];
const FEMININE = new Set<ResultType>(['story', 'prayer', 'mass']);
/** Quanti risultati per gruppo nella vista «Tutto»: il resto è a un tocco. */
const PREVIEW: Partial<Record<ResultType, number>> = { character: 6, story: 4, video: 4, verse: 5 };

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
  // (setParams cambia a ogni indirizzo: se fosse tra le dipendenze, una ricerca nuova arrivata da un link verrebbe riscritta con la vecchia)
  const write = useRef(setParams);
  useEffect(() => {
    write.current = setParams;
  });
  useEffect(() => {
    const next = new URLSearchParams();
    if (dq) next.set('q', dq);
    if (bibleOn) next.set('bibbia', '1');
    lastWritten.current = dq;
    write.current(next, { replace: true });
  }, [dq, bibleOn]);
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
  const [indexed, setIndexed] = useState(contentSearchReady());
  useEffect(() => {
    if (indexed) return;
    let alive = true;
    prepareContentSearch().then(() => alive && setIndexed(true));
    return () => {
      alive = false;
    };
  }, [indexed]);
  const content = useMemo(() => (indexed && dq.length > 1 ? searchContent(dq, 120) : []), [indexed, dq]);
  // prima il gruppo che contiene la risposta migliore («Pietro» → il personaggio, «paura» → il momento)
  const grouped = useMemo(
    () =>
      TYPE_ORDER.map((t) => ({ type: t, items: content.filter((r) => r.type === t) }))
        .filter((g) => g.items.length)
        .sort((a, b) => b.items[0].score - a.items[0].score),
    [content],
  );
  const [only, setOnly] = useState<ResultType | null>(null);
  useEffect(() => setOnly(null), [dq]);
  const shown = only ? grouped.filter((g) => g.type === only) : grouped;
  const recent = useUser((s) => s.searches);
  const addSearch = useUser((s) => s.addSearch);
  const clearSearches = useUser((s) => s.clearSearches);
  const remember = () => addSearch(dq);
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
          <>
            {recent.length > 0 && (
              <Section
                title="Ricerche recenti"
                className="mt-6"
                action={
                  <button onClick={clearSearches} className="-my-2 py-2 text-[0.88rem] font-semibold text-accent">
                    Cancella
                  </button>
                }
              >
                <div className="flex flex-wrap gap-2">
                  {recent.map((e) => (
                    <button key={e} className="chip" onClick={() => setQ(e)}>
                      <Clock className="size-4 text-muted" />
                      {e}
                    </button>
                  ))}
                </div>
              </Section>
            )}
            <Section title="Come ti senti?" className={recent.length ? '' : 'mt-6'}>
              <div className="no-scrollbar -mx-5 overflow-x-auto px-5 pb-1">
                <div className="grid w-max grid-flow-col grid-rows-2 gap-2">
                  {MOMENTS.map((m) => (
                    <Link key={m.id} to={`/momenti/${m.id}`} className="chip tinta-momenti">
                      <ContentIcon name={m.icon} className="size-4 text-tinta" />
                      {m.short}
                    </Link>
                  ))}
                </div>
              </div>
            </Section>
            <Section title="Personaggi" action={<SeeAll to="/personaggi" label="Tutti" />}>
              <FaceRow characters={FEATURED_CHARACTERS} />
            </Section>
            <Section title="Prova con">
              <div className="flex flex-wrap gap-2">
                {EXAMPLES.map((e) => (
                  <button key={e} className="chip" onClick={() => setQ(e)}>
                    {e}
                  </button>
                ))}
              </div>
              <p className="mt-5 text-[0.88rem] leading-relaxed text-muted">
                Puoi cercare una parola in tutta la Bibbia, oppure scrivere un passo come «Isaia 41:10» o «gv 3,16».
              </p>
            </Section>
          </>
        )}

        {dq.length > 1 && grouped.length > 1 && (
          <div className="fila mt-4 pb-1" role="group" aria-label="Mostra solo">
            <button onClick={() => setOnly(null)} className={`chip shrink-0 ${only ? '' : 'chip-active'}`} aria-pressed={!only}>
              Tutto
            </button>
            {grouped.map((g) => (
              <button key={g.type} onClick={() => setOnly(only === g.type ? null : g.type)} className={`chip shrink-0 ${only === g.type ? 'chip-active' : ''}`} aria-pressed={only === g.type}>
                {RESULT_LABEL[g.type]}
                <span className="text-[0.8rem] opacity-70">{g.items.length}</span>
              </button>
            ))}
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
          shown.map((g) => {
            const max = only ? 60 : (PREVIEW[g.type] ?? 3);
            return (
              <Section
                key={g.type}
                title={RESULT_LABEL[g.type]}
                className="mt-7"
                action={
                  g.items.length > max ? (
                    <button onClick={() => setOnly(g.type)} className="-my-2 flex shrink-0 items-center gap-0.5 py-2 pl-2 text-[0.88rem] font-semibold text-accent">
                      {FEMININE.has(g.type) ? 'Tutte' : 'Tutti'} e {g.items.length}
                      <ChevronRight className="size-4" strokeWidth={2.4} />
                    </button>
                  ) : undefined
                }
              >
                {g.type === 'character' && !only ? (
                  <div onClick={remember}>
                    <FaceRow characters={g.items.slice(0, 12).flatMap((r) => CHARACTER_BY_ID.get(r.id.slice(10)) ?? [])} />
                  </div>
                ) : (
                  <div className="card divide-y divide-line overflow-hidden">
                    {g.items.slice(0, max).map((r) => (
                      <Link key={r.id} to={r.href} onClick={remember} className="flex items-center gap-3.5 px-3.5 py-3 transition hover:bg-card-2 active:bg-card-2">
                        <Thumb r={r} />
                        <span className="min-w-0 flex-1">
                          <span className="line-clamp-2 leading-snug font-semibold">{r.title}</span>
                          {r.subtitle && <span className="mt-0.5 line-clamp-2 text-[0.86rem] leading-snug text-muted">{r.subtitle}</span>}
                        </span>
                        <ChevronRight className="size-4 shrink-0 text-muted" />
                      </Link>
                    ))}
                  </div>
                )}
              </Section>
            );
          })}

        {dq.length > 1 && !indexed && (
          <div className="card mt-7 space-y-3 p-5" role="status" aria-label="Cerco">
            <div className="h-4 w-2/3 animate-pulse rounded bg-card-2" />
            <div className="h-4 w-full animate-pulse rounded bg-card-2" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-card-2" />
          </div>
        )}

        {dq.length > 1 && indexed && !grouped.length && !ref && !bibleOn && (
          <div className="mt-6">
            <EmptyState icon={<SearchIcon className="size-6" />} title="Nessun contenuto trovato" text="Prova con un'altra parola, oppure cerca nel testo completo della Bibbia." />
          </div>
        )}

        {dq.length > 1 && (
          <Section title="Nel testo della Bibbia">
            {!bibleOn ? (
              <button className="btn-primary w-full" onClick={() => { remember(); setBibleOn(true); }}>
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

/** L'immagine del risultato: il fotogramma della storia, il volto del personaggio o l'icona della sezione. */
function Thumb({ r }: { r: ContentResult }) {
  const id = r.id.slice(r.id.indexOf(':') + 1);
  const frame = 'relative block h-14 w-[4.6rem] shrink-0 overflow-hidden rounded-xl bg-bg-soft';
  if (r.type === 'character') {
    const c = CHARACTER_BY_ID.get(id);
    return c ? <Face character={c} className="size-14" /> : null;
  }
  if (r.type === 'story' || r.type === 'video') {
    const story = r.type === 'story' ? STORY_BY_ID.get(id) : undefined;
    const video = r.type === 'video' ? VIDEO_BY_ID.get(id) : VIDEO_BY_STORY.get(id);
    return (
      <span className={frame}>
        {video && (r.type === 'video' || cartoonOf(video)) ? <Cover video={video} story={story?.id} sizes="7.5rem" /> : story ? <SceneImage scene={story.scene} className="absolute inset-0 h-full w-full" /> : null}
        {r.type === 'video' && (
          <span className="absolute inset-0 grid scale-75 place-items-center">
            <PlayDot small />
          </span>
        )}
      </span>
    );
  }
  const moment = MOMENT_BY_ID.get(id);
  const theme = THEME_BY_ID.get(id);
  const look = {
    moment: ['tinta-momenti', <ContentIcon key="i" name={moment?.icon ?? 'sparkles'} />],
    theme: ['tinta-fede', <ContentIcon key="i" name={theme?.icon ?? 'sparkles'} />],
    psalm: ['tinta-salmi', <span key="i" className="text-[1.02rem] font-bold tabular-nums">{id}</span>],
    prayer: ['tinta-preghiere', <HandHeart key="i" className="size-5" />],
    mass: ['tinta-messa', <Church key="i" className="size-5" />],
    path: ['tinta-percorsi', <Compass key="i" className="size-5" />],
    verse: ['tinta-bibbia', <BookOpen key="i" className="size-5" />],
  }[r.type];
  return <span className={`ico ${look[0]}`}>{look[1]}</span>;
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
