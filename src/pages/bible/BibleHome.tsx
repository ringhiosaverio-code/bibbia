import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { BookMarked, BookOpen, ChevronRight, Info, Music2, Search } from 'lucide-react';
import { TopBar, Page } from '@/components/layout/TopBar';
import { Section } from '@/components/ui/primitives';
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
          <div className="mt-2 px-1 text-sm">
            {parsed ? (
              <Link to={queryRefHref(parsed)} className="flex items-center gap-1 font-medium text-gold">
                Apri {queryRefLabel(parsed)} <ChevronRight className="size-4" />
              </Link>
            ) : (
              <Link to={`/cerca?q=${encodeURIComponent(q.trim())}&bibbia=1`} className="flex items-center gap-1 font-medium text-gold">
                Cerca «{q.trim()}» nel testo della Bibbia <ChevronRight className="size-4" />
              </Link>
            )}
          </div>
        )}
        {error && <p className="mt-2 px-1 text-sm text-rose">{error}</p>}

        {bookmarkBook && bookmark && (
          <Link to={`/bibbia/${bookmark.book}/${bookmark.chapter}${bookmark.verse ? `?v=${bookmark.verse}` : ''}`} className="card mt-5 flex items-center gap-3 p-4 transition hover:border-gold-soft">
            <div className="grid size-11 place-items-center rounded-xl bg-gold-bg text-gold">
              <BookMarked className="size-5" />
            </div>
            <div className="flex-1">
              <p className="text-xs text-muted">Riprendi la lettura</p>
              <p className="font-display text-xl font-semibold">
                {chapterName(bookmarkBook.id)} {bookmark.chapter}
                {bookmark.verse ? `:${bookmark.verse}` : ''}
              </p>
            </div>
            <ChevronRight className="size-5 text-muted" />
          </Link>
        )}

        <div className="mt-5 grid grid-cols-2 gap-3">
          <Link to="/storie" className="card flex items-center gap-3 p-4 transition hover:border-gold-soft">
            <BookOpen className="size-5 text-gold" />
            <span className="text-sm font-semibold">Storie bibliche</span>
          </Link>
          <Link to="/salmi" className="card flex items-center gap-3 p-4 transition hover:border-gold-soft">
            <Music2 className="size-5 text-gold" />
            <span className="text-sm font-semibold">Salmi per tema</span>
          </Link>
        </div>

        <Section title="Libri">
          <div className="mb-4 grid grid-cols-2 rounded-full border border-line bg-card p-1" role="tablist">
            {(['AT', 'NT'] as const).map((t) => (
              <button
                key={t}
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`rounded-full py-2 text-sm font-medium transition ${tab === t ? 'bg-night text-[#f3ebdd] dark:bg-gold dark:text-night' : 'text-muted'}`}
              >
                {t === 'AT' ? 'Antico Testamento' : 'Nuovo Testamento'}
              </button>
            ))}
          </div>
          <div className="space-y-5">
            {groups.map((g) => (
              <div key={g.cat}>
                <h3 className="eyebrow mb-2 px-1">{g.cat}</h3>
                <div className="card divide-y divide-line overflow-hidden">
                  {g.books.map((b) => (
                    <Link key={b.id} to={`/bibbia/${b.id}`} className="flex items-center gap-3 px-4 py-3 transition hover:bg-card-2">
                      <span className="w-10 text-xs font-semibold text-gold">{b.abbr}</span>
                      <span className="flex-1 font-medium">{b.name}</span>
                      <span className="text-xs text-muted">{chapterCount(b.id)} cap.</span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Link to="/info#bibbia" className="mt-8 flex items-start gap-2 px-1 text-xs text-muted">
          <Info className="mt-0.5 size-4 shrink-0" />
          <span>
            Testo: La Sacra Bibbia, versione Riveduta di Giovanni Luzzi (1924), di pubblico dominio. Tocca per sapere di più sulla traduzione e sulle sue caratteristiche.
          </span>
        </Link>
      </Page>
    </>
  );
}
