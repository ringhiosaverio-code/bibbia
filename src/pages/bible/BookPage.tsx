import { Link, useParams } from 'react-router';
import { TopBar, Page } from '@/components/layout/TopBar';
import { NotFoundBlock } from '@/components/blocks';
import { STRUCTURE, getBook } from '@/lib/bible/books';
import { useTitle } from '@/lib/hooks';
import { useUser } from '@/store/userStore';
import { STORIES } from '@/content';
import { parsePassage } from '@/lib/bible/reference';
import { StoryCard } from '@/components/blocks';
import { Section } from '@/components/ui/primitives';

export function BookPage() {
  const { book: id = '' } = useParams();
  const book = getBook(id.toUpperCase());
  useTitle(book?.name ?? 'Libro');
  const bookmark = useUser((s) => s.bookmark);
  if (!book)
    return (
      <>
        <TopBar title="Bibbia" back="/bibbia" />
        <Page>
          <NotFoundBlock what="Libro" />
        </Page>
      </>
    );
  const chapters = STRUCTURE[book.id] ?? [];
  const stories = STORIES.filter((s) => parsePassage(s.passage)?.book === book.id);
  const isPsalms = book.id === 'PSA';
  return (
    <>
      <TopBar title={book.name} back="/bibbia" />
      <Page>
        <p className="eyebrow px-1">
          {book.t === 'AT' ? 'Antico Testamento' : 'Nuovo Testamento'} · {book.cat}
        </p>
        <h1 className="title-display mt-1 px-1 text-4xl">{book.name}</h1>
        <p className="mt-1 px-1 text-sm text-muted">
          {chapters.length} {isPsalms ? 'salmi' : chapters.length === 1 ? 'capitolo' : 'capitoli'} · {chapters.reduce((a, b) => a + b, 0)} versetti
        </p>
        {isPsalms && (
          <Link to="/salmi" className="btn-gold mt-4">
            Salmi spiegati per tema
          </Link>
        )}
        <div className="mt-6 grid grid-cols-5 gap-2 sm:grid-cols-8">
          {chapters.map((_, i) => {
            const n = i + 1;
            const here = bookmark?.book === book.id && bookmark.chapter === n;
            return (
              <Link
                key={n}
                to={`/bibbia/${book.id}/${n}`}
                className={`grid aspect-square place-items-center rounded-2xl border text-[0.95rem] font-medium transition active:scale-95 ${
                  here ? 'border-gold bg-gold-bg text-gold' : 'border-line bg-card text-ink hover:border-gold-soft'
                }`}
                aria-label={`${isPsalms ? 'Salmo' : 'Capitolo'} ${n}${here ? ' (segnalibro)' : ''}`}
              >
                {n}
              </Link>
            );
          })}
        </div>
        {stories.length > 0 && (
          <Section title="Storie da questo libro">
            <div className="grid gap-3">
              {stories.map((s) => (
                <StoryCard key={s.id} story={s} compact />
              ))}
            </div>
          </Section>
        )}
      </Page>
    </>
  );
}
