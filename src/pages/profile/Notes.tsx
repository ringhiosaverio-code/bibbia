import { useState } from 'react';
import { Link } from 'react-router';
import { Highlighter, NotebookPen, Trash2 } from 'lucide-react';
import { TopBar, Page, PageTitle } from '@/components/layout/TopBar';
import { useVerses, plainVerse } from '@/components/VerseCard';
import { EmptyState } from '@/components/ui/primitives';
import { toast } from '@/components/ui/toast';
import { useTitle } from '@/lib/hooks';
import { formatShortDate } from '@/lib/date';
import { formatRef, parseRef, readerHref } from '@/lib/bible/reference';
import { bookIndex } from '@/lib/bible/books';
import { useUser, type HighlightColor } from '@/store/userStore';

const SWATCH: Record<HighlightColor, string> = { gold: '#e9c86a', sage: '#8fbf9f', sky: '#8fb4e3', rose: '#e3a3a0', lilac: '#b9a3e3' };

/** Ordine biblico dei riferimenti. */
function refOrder(a: string, b: string): number {
  const pa = parseRef(a);
  const pb = parseRef(b);
  if (!pa || !pb) return a.localeCompare(b);
  return bookIndex(pa.book) - bookIndex(pb.book) || pa.chapter - pb.chapter || pa.from - pb.from;
}

function VersePreview({ refId }: { refId: string }) {
  const lines = useVerses(refId);
  const text = plainVerse(lines);
  return <p className="line-clamp-2 font-serif text-[1.05rem] leading-snug text-ink-soft">{lines ? text : '…'}</p>;
}

export function NotesPage() {
  useTitle('Note ed evidenziazioni');
  const notes = useUser((s) => s.notes);
  const highlights = useUser((s) => s.highlights);
  const setNote = useUser((s) => s.setNote);
  const setHighlight = useUser((s) => s.setHighlight);
  const [tab, setTab] = useState<'note' | 'evidenziati'>('note');
  const noteKeys = Object.keys(notes).sort(refOrder);
  const hlKeys = Object.keys(highlights).sort(refOrder);

  return (
    <>
      <TopBar title="Note ed evidenziazioni" back="/profilo" />
      <Page>
        <PageTitle title="Note ed evidenziazioni" />
        <div className="grid grid-cols-2 rounded-full bg-card-2 p-1" role="tablist">
          {(['note', 'evidenziati'] as const).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`min-h-11 rounded-full text-[0.92rem] font-semibold capitalize transition ${tab === t ? 'bg-card text-ink shadow-soft' : 'text-muted'}`}
            >
              {t} · {t === 'note' ? noteKeys.length : hlKeys.length}
            </button>
          ))}
        </div>

        {tab === 'note' &&
          (noteKeys.length === 0 ? (
            <div className="mt-5">
              <EmptyState
                icon={<NotebookPen className="size-6" />}
                title="Nessuna nota"
                text="Nella Bibbia tocca un versetto e scegli «Nota» per scrivere un pensiero personale."
                action={
                  <Link to="/bibbia" className="btn-primary">
                    Apri la Bibbia
                  </Link>
                }
              />
            </div>
          ) : (
            <ul className="mt-5 space-y-3">
              {noteKeys.map((k) => (
                <li key={k} className="card p-4">
                  <div className="flex items-start justify-between gap-2">
                    <Link to={readerHref(k)} className="font-semibold text-accent hover:underline">
                      {formatRef(k)}
                    </Link>
                    <button
                      onClick={() => {
                        if (window.confirm('Eliminare questa nota?')) {
                          setNote(k, '');
                          toast('Nota eliminata', 'info');
                        }
                      }}
                      className="rounded-full p-1.5 text-muted hover:bg-card-2 hover:text-rose"
                      aria-label={`Elimina nota su ${formatRef(k)}`}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                  <VersePreview refId={k} />
                  <p className="mt-2.5 rounded-2xl bg-card-2 p-3.5 text-[0.93rem] leading-relaxed whitespace-pre-line">{notes[k].text}</p>
                  <p className="mt-1.5 text-[0.76rem] text-muted">{formatShortDate(notes[k].updatedAt)}</p>
                </li>
              ))}
            </ul>
          ))}

        {tab === 'evidenziati' &&
          (hlKeys.length === 0 ? (
            <div className="mt-5">
              <EmptyState icon={<Highlighter className="size-6" />} title="Nessun versetto evidenziato" text="Nella Bibbia tocca un versetto e scegli un colore." />
            </div>
          ) : (
            <ul className="card mt-5 divide-y divide-line overflow-hidden">
              {hlKeys.map((k) => (
                <li key={k} className="flex items-start gap-3 px-4 py-3">
                  <span className="mt-1.5 size-3 shrink-0 rounded-full" style={{ background: SWATCH[highlights[k]] }} />
                  <Link to={readerHref(k)} className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-accent">{formatRef(k)}</p>
                    <VersePreview refId={k} />
                  </Link>
                  <button onClick={() => setHighlight(k, null)} className="rounded-full p-1.5 text-muted hover:bg-card-2 hover:text-rose" aria-label={`Rimuovi evidenziazione ${formatRef(k)}`}>
                    <Trash2 className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          ))}
      </Page>
    </>
  );
}
