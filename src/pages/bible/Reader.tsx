import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { Bookmark, BookmarkCheck, ChevronLeft, ChevronRight, Copy, Eraser, LayoutGrid, NotebookPen, Share2, Type, X } from 'lucide-react';
import { TopBar, Page } from '@/components/layout/TopBar';
import { NotFoundBlock } from '@/components/blocks';
import { ListenButton, useActiveSegment } from '@/components/ListenButton';
import { ShareSheet } from '@/components/ShareSheet';
import { Sheet } from '@/components/ui/Sheet';
import { ToggleRow } from '@/components/ui/ToggleRow';
import { toast } from '@/components/ui/toast';
import { BOOKS, bookIndex, chapterCount, chapterName, getBook } from '@/lib/bible/books';
import { loadChapter, type ChapterData } from '@/lib/bible/loader';
import { formatRef, parsePassage, parseRef } from '@/lib/bible/reference';
import { useTitle, useTrackView } from '@/lib/hooks';
import { chapterSegments } from '@/lib/listen';
import { useUser, type HighlightColor } from '@/store/userStore';
import { PSALM_BY_NUMBER, STORIES } from '@/content';

const COLORS: { id: HighlightColor; label: string; swatch: string }[] = [
  { id: 'gold', label: 'Oro', swatch: '#e9c86a' },
  { id: 'sage', label: 'Salvia', swatch: '#8fbf9f' },
  { id: 'sky', label: 'Cielo', swatch: '#8fb4e3' },
  { id: 'rose', label: 'Rosa', swatch: '#e3a3a0' },
  { id: 'lilac', label: 'Lilla', swatch: '#b9a3e3' },
];

function parseTarget(v: string | null): { from: number; to: number } | null {
  if (!v) return null;
  const m = /^(\d{1,3})(?:-(\d{1,3}))?$/.exec(v);
  if (!m) return null;
  const from = Number(m[1]);
  return { from, to: m[2] ? Math.max(from, Number(m[2])) : from };
}

/** Raggruppa versetti in intervalli consecutivi: [1,2,3,7] → [[1,3],[7,7]] */
function groupsOf(nums: number[]): [number, number][] {
  const s = [...nums].sort((a, b) => a - b);
  const out: [number, number][] = [];
  for (const n of s) {
    const last = out[out.length - 1];
    if (last && n === last[1] + 1) last[1] = n;
    else out.push([n, n]);
  }
  return out;
}

function neighbour(bookId: string, chapter: number, dir: -1 | 1): { book: string; chapter: number; label: string } | null {
  const total = chapterCount(bookId);
  if (dir === -1 && chapter > 1) return { book: bookId, chapter: chapter - 1, label: `${chapterName(bookId)} ${chapter - 1}` };
  if (dir === 1 && chapter < total) return { book: bookId, chapter: chapter + 1, label: `${chapterName(bookId)} ${chapter + 1}` };
  const b = BOOKS[bookIndex(bookId) + dir];
  if (!b) return null;
  const ch = dir === 1 ? 1 : chapterCount(b.id);
  return { book: b.id, chapter: ch, label: `${chapterName(b.id)} ${ch}` };
}

export function Reader() {
  const { book: rawBook = '', chapter: rawCh = '' } = useParams();
  const [params] = useSearchParams();
  const bookId = rawBook.toUpperCase();
  const book = getBook(bookId);
  const chapter = Number(rawCh);
  const valid = !!book && Number.isInteger(chapter) && chapter >= 1 && chapter <= chapterCount(bookId);
  const target = parseTarget(params.get('v'));
  const title = valid ? `${chapterName(bookId)} ${chapter}` : 'Bibbia';
  useTitle(valid ? title : 'Bibbia');

  const [data, setData] = useState<ChapterData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const [selected, setSelected] = useState<number[]>([]);
  const [sheet, setSheet] = useState<'display' | 'chapters' | 'share' | null>(null);
  const [noteRef, setNoteRef] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');

  const settings = useUser((s) => s.settings);
  const highlights = useUser((s) => s.highlights);
  const notes = useUser((s) => s.notes);
  const favorites = useUser((s) => s.favorites);
  const bookmark = useUser((s) => s.bookmark);
  const { setHighlight, setNote, setBookmark, toggleFavorite, updateSettings } = useUser.getState();

  useTrackView(valid ? { key: `chapter:${bookId}:${chapter}`, type: 'chapter', title, href: `/bibbia/${bookId}/${chapter}` } : null, 'read');

  useEffect(() => {
    if (!valid) return;
    let alive = true;
    setData(null);
    setError(null);
    setSelected([]);
    loadChapter(bookId, chapter)
      .then((d) => {
        if (!alive) return;
        if (!d) setError('Capitolo non disponibile.');
        else setData(d);
      })
      .catch(() => alive && setError('Non è stato possibile caricare il capitolo.'));
    return () => {
      alive = false;
    };
  }, [bookId, chapter, valid, retry]);

  // segnalibro automatico: si riprende da qui
  useEffect(() => {
    if (!data || !valid) return;
    setBookmark({ book: bookId, chapter, verse: target?.from });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  // scorre fino ai versetti richiesti (?v=)
  useEffect(() => {
    if (!data || !target) return;
    const t = window.setTimeout(() => document.getElementById(`v${target.from}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 120);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, target?.from]);

  const sourceId = `chapter:${bookId}:${chapter}`;
  const activeSeg = useActiveSegment(sourceId);

  const prefix = `${bookId} ${chapter}:`;
  const notesByVerse = useMemo(() => {
    const m = new Map<number, string>();
    for (const key of Object.keys(notes)) {
      const p = parseRef(key);
      if (p && p.book === bookId && p.chapter === chapter) m.set(p.from, key);
    }
    return m;
  }, [notes, bookId, chapter]);

  const blocks = useMemo(() => {
    if (!data) return [];
    const out: { heading?: string; verses: number[] }[] = [];
    data.v.forEach((_, i) => {
      const n = i + 1;
      const h = settings.showHeadings ? data.h?.[String(n)] : undefined;
      if (h || !out.length) out.push({ heading: h, verses: [] });
      out[out.length - 1].verses.push(n);
    });
    return out;
  }, [data, settings.showHeadings]);

  if (!valid)
    return (
      <>
        <TopBar title="Bibbia" back="/bibbia" />
        <Page>
          <NotFoundBlock what="Capitolo" />
        </Page>
      </>
    );

  const poetic = !!data?.v.some((t) => t.includes('\n'));
  const groups = groupsOf(selected);
  const groupRefs = groups.map(([a, b]) => `${prefix}${a}${b !== a ? `-${b}` : ''}`);
  const selLabel = `${title}:${groups.map(([a, b]) => (a === b ? a : `${a}-${b}`)).join(', ')}`;
  const selText = data
    ? [...selected]
        .sort((a, b) => a - b)
        .map((n) => data.v[n - 1])
        .join(' ')
        .replace(/\s*\n\s*/g, ' ')
    : '';
  const allFav = groupRefs.length > 0 && groupRefs.every((r) => favorites.some((f) => f.key === `verse:${r}`));

  const toggle = (n: number) => setSelected((s) => (s.includes(n) ? s.filter((x) => x !== n) : [...s, n]));

  const applyHighlight = (c: HighlightColor | null) => {
    selected.forEach((n) => setHighlight(`${prefix}${n}`, c));
    toast(c ? 'Versetti evidenziati' : 'Evidenziazione rimossa', c ? 'ok' : 'info');
    setSelected([]);
  };

  const favSelection = () => {
    if (!data) return;
    let added = 0;
    for (const [i, r] of groupRefs.entries()) {
      const exists = favorites.some((f) => f.key === `verse:${r}`);
      if (allFav || !exists) {
        const [a, b] = groups[i];
        const text = data.v.slice(a - 1, b).join(' ').replace(/\s*\n\s*/g, ' ');
        if (toggleFavorite({ key: `verse:${r}`, type: 'verse', title: formatRef(r), subtitle: text.slice(0, 120), href: `/bibbia/${bookId}/${chapter}?v=${a}${b !== a ? `-${b}` : ''}` })) added++;
      }
    }
    toast(added ? 'Salvato nei preferiti' : 'Rimosso dai preferiti', added ? 'ok' : 'info');
  };

  const copySelection = async () => {
    const txt = `«${selText}»\n— ${selLabel} (Riveduta)`;
    try {
      await navigator.clipboard.writeText(txt);
      toast('Copiato negli appunti');
    } catch {
      toast('Copia non consentita da questo browser', 'info');
    }
  };

  const openNote = (ref: string) => {
    setNoteRef(ref);
    setNoteText(notes[ref]?.text ?? '');
  };

  const prev = neighbour(bookId, chapter, -1);
  const next = neighbour(bookId, chapter, 1);
  const psalm = bookId === 'PSA' ? PSALM_BY_NUMBER.get(chapter) : undefined;
  const stories = STORIES.filter((s) => {
    const p = parsePassage(s.passage);
    return p && p.book === bookId && chapter >= p.chapter && chapter <= (p.endChapter ?? p.chapter);
  });
  const isBookmarked = (n: number) => bookmark?.book === bookId && bookmark.chapter === chapter && bookmark.verse === n;

  return (
    <>
      <TopBar
        title={title}
        back={`/bibbia/${bookId}`}
        actions={
          <>
            <button onClick={() => setSheet('chapters')} className="rounded-full p-2 text-ink hover:bg-card-2" aria-label="Scegli capitolo">
              <LayoutGrid className="size-5" />
            </button>
            <button onClick={() => setSheet('display')} className="rounded-full p-2 text-ink hover:bg-card-2" aria-label="Impostazioni di lettura">
              <Type className="size-5" />
            </button>
          </>
        }
      />
      <Page className="pb-44">
        <div className="mb-5 flex items-end justify-between gap-3 px-1">
          <div>
            <p className="eyebrow">{book!.name}</p>
            <h1 className="title-display text-[2.4rem] leading-none">
              {bookId === 'PSA' ? 'Salmo' : 'Capitolo'} {chapter}
            </h1>
          </div>
          {data && (
            <ListenButton
              sourceId={sourceId}
              title={title}
              segments={chapterSegments(data.v)}
            />
          )}
        </div>

        {error && (
          <div className="card p-6 text-center">
            <p className="font-medium">{error}</p>
            <p className="mt-1 text-sm text-muted">
              Se sei offline, questo libro potrebbe non essere ancora salvato sul dispositivo. Puoi scaricare tutta la Bibbia da Profilo → Impostazioni.
            </p>
            <button className="btn-primary mt-4" onClick={() => setRetry((r) => r + 1)}>
              Riprova
            </button>
          </div>
        )}

        {!data && !error && (
          <div className="space-y-3" aria-label="Caricamento">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-4 animate-pulse rounded bg-card-2" style={{ width: `${70 + ((i * 37) % 30)}%` }} />
            ))}
          </div>
        )}

        {data && (
          <article className="scripture" style={{ whiteSpace: 'normal' }}>
            {data.s && <p className="mb-4 font-serif text-[0.95em] text-muted italic">{data.s}</p>}
            {blocks.map((b, bi) => (
              <div key={bi} className={bi ? 'mt-5' : ''}>
                {b.heading && <h2 className="mb-2 font-sans text-[0.8rem] font-semibold tracking-wide text-gold uppercase">{b.heading}</h2>}
                <p style={{ whiteSpace: 'pre-line' }}>
                  {b.verses.map((n) => {
                    const hl = highlights[`${prefix}${n}`];
                    const isTarget = !!target && n >= target.from && n <= target.to;
                    const isSel = selected.includes(n);
                    const isActive = activeSeg === n - 1;
                    const note = notesByVerse.get(n);
                    return (
                      <span
                        key={n}
                        id={`v${n}`}
                        role="button"
                        tabIndex={0}
                        aria-pressed={isSel}
                        onClick={() => toggle(n)}
                        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), toggle(n))}
                        className={`scroll-mt-24 cursor-pointer rounded-[0.3rem] transition-colors ${poetic ? 'mb-2 block' : ''} ${hl ? `hl-${hl}` : ''} ${
                          isTarget && !hl ? 'bg-gold-bg' : ''
                        } ${isSel ? 'underline decoration-gold decoration-2 underline-offset-[5px]' : ''} ${isActive ? 'tts-active' : ''}`}
                      >
                        {settings.showVerseNumbers && <sup className="mr-1 font-sans text-[0.62em] font-semibold text-gold select-none">{n}</sup>}
                        {data.v[n - 1]}
                        {note && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openNote(note);
                            }}
                            className="ml-1 inline-flex translate-y-0.5 text-gold"
                            aria-label={`Nota su ${formatRef(note)}`}
                          >
                            <NotebookPen className="size-4" />
                          </button>
                        )}
                        {isBookmarked(n) && <BookmarkCheck className="ml-1 inline size-4 translate-y-[-1px] text-gold" aria-label="Segnalibro" />}{' '}
                      </span>
                    );
                  })}
                </p>
              </div>
            ))}
          </article>
        )}

        {data && (
          <>
            <p className="mt-6 px-1 text-center text-xs text-muted">Tocca un versetto per evidenziarlo, salvarlo, annotarlo o condividerlo.</p>
            {(psalm || stories.length > 0) && (
              <div className="mt-6 grid gap-2">
                {psalm && (
                  <Link to={`/salmi/${psalm.number}`} className="btn-gold justify-start">
                    Spiegazione: Salmo {psalm.number} – {psalm.title}
                  </Link>
                )}
                {stories.map((s) => (
                  <Link key={s.id} to={`/storie/${s.id}`} className="btn-gold justify-start">
                    Racconto: {s.title}
                  </Link>
                ))}
              </div>
            )}
            <nav className="mt-8 grid grid-cols-2 gap-3" aria-label="Capitoli">
              {prev ? (
                <Link to={`/bibbia/${prev.book}/${prev.chapter}`} className="card flex items-center gap-2 p-3 text-sm hover:border-gold-soft">
                  <ChevronLeft className="size-4 shrink-0 text-gold" />
                  <span className="truncate">{prev.label}</span>
                </Link>
              ) : (
                <span />
              )}
              {next ? (
                <Link to={`/bibbia/${next.book}/${next.chapter}`} className="card flex items-center justify-end gap-2 p-3 text-right text-sm hover:border-gold-soft">
                  <span className="truncate">{next.label}</span>
                  <ChevronRight className="size-4 shrink-0 text-gold" />
                </Link>
              ) : (
                <span />
              )}
            </nav>
            <p className="mt-8 text-center text-[0.7rem] text-muted">La Sacra Bibbia, versione Riveduta (G. Luzzi, 1924) · pubblico dominio</p>
          </>
        )}
      </Page>

      {selected.length > 0 && data && (
        <div className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+4.1rem)] z-[55] px-3">
          <div className="mx-auto max-w-2xl animate-fade-up rounded-2xl border border-line bg-card p-3 shadow-soft">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="truncate font-display text-lg font-semibold">{selLabel}</p>
              <button onClick={() => setSelected([])} className="rounded-full p-1.5 text-muted hover:bg-card-2" aria-label="Annulla selezione">
                <X className="size-5" />
              </button>
            </div>
            <div className="flex items-center gap-2">
              {COLORS.map((c) => (
                <button key={c.id} onClick={() => applyHighlight(c.id)} className="size-8 rounded-full border-2 border-card ring-1 ring-line transition active:scale-90" style={{ background: c.swatch }} aria-label={`Evidenzia: ${c.label}`} />
              ))}
              <button onClick={() => applyHighlight(null)} className="grid size-8 place-items-center rounded-full ring-1 ring-line" aria-label="Rimuovi evidenziazione">
                <Eraser className="size-4 text-muted" />
              </button>
            </div>
            <div className="mt-3 grid grid-cols-5 gap-1 text-[0.7rem] font-medium text-ink-soft">
              <button onClick={() => openNote(groupRefs[0])} className="flex flex-col items-center gap-1 rounded-xl py-1.5 hover:bg-card-2">
                <NotebookPen className="size-5" />
                Nota
              </button>
              <button onClick={favSelection} className={`flex flex-col items-center gap-1 rounded-xl py-1.5 hover:bg-card-2 ${allFav ? 'text-gold' : ''}`}>
                {allFav ? <BookmarkCheck className="size-5" /> : <Bookmark className="size-5" />}
                {allFav ? 'Salvato' : 'Salva'}
              </button>
              <button onClick={() => setSheet('share')} className="flex flex-col items-center gap-1 rounded-xl py-1.5 hover:bg-card-2">
                <Share2 className="size-5" />
                Condividi
              </button>
              <button onClick={copySelection} className="flex flex-col items-center gap-1 rounded-xl py-1.5 hover:bg-card-2">
                <Copy className="size-5" />
                Copia
              </button>
              <button
                onClick={() => {
                  const first = Math.min(...selected);
                  setBookmark({ book: bookId, chapter, verse: first });
                  toast('Segnalibro salvato');
                  setSelected([]);
                }}
                className="flex flex-col items-center gap-1 rounded-xl py-1.5 hover:bg-card-2"
              >
                <BookmarkCheck className="size-5" />
                Segnalibro
              </button>
            </div>
          </div>
        </div>
      )}

      <ShareSheet open={sheet === 'share'} onClose={() => setSheet(null)} title={selLabel} text={`«${selText}»\n— ${selLabel} (Riveduta)`} verseImage={{ text: selText, reference: selLabel }} />

      <Sheet open={noteRef !== null} onClose={() => setNoteRef(null)} title={noteRef ? `Nota · ${formatRef(noteRef)}` : 'Nota'}>
        <p className="mb-2 text-sm text-muted">La nota resta solo su questo dispositivo. La trovi anche in Profilo → Note ed evidenziazioni.</p>
        <textarea className="input min-h-40 resize-y" value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Che cosa ti dice questo versetto oggi?" autoFocus />
        <div className="mt-4 flex gap-2">
          <button
            className="btn-primary flex-1"
            onClick={() => {
              if (noteRef) setNote(noteRef, noteText);
              toast(noteText.trim() ? 'Nota salvata' : 'Nota eliminata', noteText.trim() ? 'ok' : 'info');
              setNoteRef(null);
              setSelected([]);
            }}
          >
            Salva nota
          </button>
          {noteRef && notes[noteRef] && (
            <button
              className="btn-ghost"
              onClick={() => {
                setNote(noteRef, '');
                toast('Nota eliminata', 'info');
                setNoteRef(null);
              }}
            >
              Elimina
            </button>
          )}
        </div>
      </Sheet>

      <Sheet open={sheet === 'chapters'} onClose={() => setSheet(null)} title={book!.name}>
        <div className="grid grid-cols-6 gap-2">
          {Array.from({ length: chapterCount(bookId) }, (_, i) => i + 1).map((n) => (
            <Link
              key={n}
              to={`/bibbia/${bookId}/${n}`}
              onClick={() => setSheet(null)}
              className={`grid aspect-square place-items-center rounded-xl border text-sm font-medium ${n === chapter ? 'border-gold bg-gold-bg text-gold' : 'border-line bg-card'}`}
            >
              {n}
            </Link>
          ))}
        </div>
        <Link to="/bibbia" onClick={() => setSheet(null)} className="btn-ghost mt-4 w-full">
          Tutti i libri
        </Link>
      </Sheet>

      <Sheet open={sheet === 'display'} onClose={() => setSheet(null)} title="Lettura">
        <label className="block">
          <span className="text-sm font-medium">Dimensione del testo · {Math.round(settings.fontScale * 100)}%</span>
          <input
            type="range"
            min={0.85}
            max={1.5}
            step={0.05}
            value={settings.fontScale}
            onChange={(e) => updateSettings({ fontScale: Number(e.target.value) })}
            className="mt-2 w-full accent-[var(--gold)]"
          />
        </label>
        <div className="mt-4 space-y-2">
          <ToggleRow label="Numeri dei versetti" checked={settings.showVerseNumbers} onChange={(v) => updateSettings({ showVerseNumbers: v })} />
          <ToggleRow label="Titoletti dei paragrafi" checked={settings.showHeadings} onChange={(v) => updateSettings({ showHeadings: v })} />
        </div>
        <p className="mt-4 text-xs text-muted">I titoletti sono redazionali (aggiunti dall'edizione), non fanno parte del testo biblico.</p>
      </Sheet>
    </>
  );
}
