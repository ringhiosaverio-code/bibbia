import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { BookMarked, ChevronRight, Info, Search } from 'lucide-react';
import { TopBar, Page } from '@/components/layout/TopBar';
import { Tile } from '@/components/blocks';
import { Section } from '@/components/ui/primitives';
import { STORIES } from '@/content';
import { BOOKS, CATEGORIES_ORDER, chapterCount, chapterName, getBook } from '@/lib/bible/books';
import { parseUserReference, queryRefHref, queryRefLabel } from '@/lib/bible/reference';
import { useTitle } from '@/lib/hooks';
import { useUser } from '@/store/userStore';

export function BibleHome() {
  useTitle('Bibbia');
  const navigate = useNavigate();
  const bookmark = useUser((s) => s.bookmark);
  const [tab, setTab] = useState<'AT' | 'NT'>('AT');
  const [q, setQ] = useState('');
  const [error, setError] = useState('');
  const parsed = useMemo(() => (q.trim().length > 1 ? parseUserReference(q) : null), [q]);

  const groups = useMemo(() => {
    const list = BOOKS.filter((b) => b.t === tab);
    return CATEGORIES_ORDER.map((cat) => ({ cat, books: list.filter((b) => b.cat === cat) })).filter((g) => g.books.length);
  }, [tab]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    if (parsed) navigate(queryRefHref(parsed));
    else if (q.trim().length >= 2) navigate(`/cerca?q=${encodeURIComponent(q.trim())}&bibbia=1`);
    else setError('Scrivi un riferimento (es. Giovanni 3:16) o una parola da cercare.');
  };

  const bookmarkBook = bookmark ? getBook(bookmark.book) : undefined;

  return (
    <>
      <TopBar title="Bibbia" back={false} />
      <Page>
        <form onSubmit={submit} className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" />
          <input
            className="input pl-12"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setError('');
            }}
            placeholder="Giovanni 3:16, Salmo 23, «pace»…"
            aria-label="Vai a un riferimento o cerca una parola"
            enterKeyHint="go"
          />
        </form>
        {q.trim().length > 1 && (
          <div className="mt-2 px-1 text-[0.93rem]">
            {parsed ? (
              <Link to={queryRefHref(parsed)} className="flex min-h-10 items-center gap-1 font-semibold text-accent">
                Apri {queryRefLabel(parsed)} <ChevronRight className="size-4" />
              </Link>
            ) : (
              <Link to={`/cerca?q=${encodeURIComponent(q.trim())}&bibbia=1`} className="flex min-h-10 items-center gap-1 font-semibold text-accent">
                Cerca «{q.trim()}» nel testo della Bibbia <ChevronRight className="size-4" />
              </Link>
            )}
          </div>
        )}
        {error && <p className="mt-2 px-1 text-sm text-rose">{error}</p>}

        {bookmarkBook && bookmark && (
          <Link
            to={`/bibbia/${bookmark.book}/${bookmark.chapter}${bookmark.verse ? `?v=${bookmark.verse}` : ''}`}
            className="mt-5 flex items-center gap-4 rounded-[var(--radius-card)] bg-brand p-4 text-white shadow-lift transition active:scale-[0.98] dark:bg-card"
          >
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white/15">
              <BookMarked className="size-[1.35rem]" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[0.82rem] text-white/80">Riprendi la lettura</span>
              <span className="block truncate font-display text-[1.25rem] leading-tight font-bold tracking-tight">
                {chapterName(bookmarkBook.id)} {bookmark.chapter}
                {bookmark.verse ? `:${bookmark.verse}` : ''}
              </span>
            </span>
            <ChevronRight className="size-5 text-white/80" />
          </Link>
        )}

        <div className="mt-5 grid grid-cols-2 gap-3">
          <Tile to="/storie" icon="book-open" scene="tent" title="Storie bibliche" subtitle={`${STORIES.length} racconti spiegati`} />
          <Tile to="/salmi" icon="feather" scene="valley" title="Salmi per tema" subtitle="Le preghiere della Bibbia" />
        </div>

        <Section title="Libri">
          <div className="mb-6 grid grid-cols-2 rounded-full bg-card-2 p-1" role="tablist">
            {(['AT', 'NT'] as const).map((t) => (
              <button
                key={t}
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`min-h-11 rounded-full text-[0.92rem] font-semibold transition ${tab === t ? 'bg-card text-ink shadow-soft' : 'text-muted'}`}
              >
                {t === 'AT' ? 'Antico Testamento' : 'Nuovo Testamento'}
              </button>
            ))}
          </div>
          <div className="space-y-7">
            {groups.map((g) => (
              <div key={g.cat}>
                <h3 className="title-display mb-2.5 text-[1.05rem]">{g.cat}</h3>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {g.books.map((b) => (
                    <Link key={b.id} to={`/bibbia/${b.id}`} className="card-tap flex min-h-13 items-center justify-between gap-2 rounded-2xl! px-4 py-2.5">
                      <span className="min-w-0 text-[0.95rem] leading-tight font-semibold">{b.name}</span>
                      <span className="shrink-0 text-[0.8rem] font-medium text-muted" aria-label={`${chapterCount(b.id)} capitoli`}>
                        {chapterCount(b.id)}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Link to="/info#bibbia" className="mt-9 flex items-start gap-2.5 text-[0.82rem] leading-relaxed text-muted">
          <Info className="mt-0.5 size-4 shrink-0" />
          <span>
            Testo: La Sacra Bibbia, versione Riveduta di Giovanni Luzzi (1924), di pubblico dominio. Tocca per sapere di più sulla traduzione e sulle sue caratteristiche.
          </span>
        </Link>
      </Page>
    </>
  );
}
