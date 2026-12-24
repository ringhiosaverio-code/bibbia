import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { BookOpen, ChevronDown } from 'lucide-react';
import { getQuoted, resolveVerses, type VerseLine } from '@/lib/bible/quoted';
import { formatRef, readerHref } from '@/lib/bible/reference';
import { FavoriteButton } from './FavoriteButton';
import { ShareButton } from './ShareSheet';
import { ListenButton } from './ListenButton';
import { SourceBadge } from './ui/primitives';
import { VERSE_BY_REF } from '@/content';
import { verseSegments } from '@/lib/listen';
import type { Ref } from '@/types/content';

export function useVerses(ref: Ref): VerseLine[] | undefined {
  const [lines, setLines] = useState<VerseLine[] | undefined>(() => getQuoted(ref));
  useEffect(() => {
    const q = getQuoted(ref);
    if (q) {
      setLines(q);
      return;
    }
    let alive = true;
    resolveVerses(ref).then((l) => alive && setLines(l));
    return () => {
      alive = false;
    };
  }, [ref]);
  return lines;
}

export function VerseText({ lines, className = 'scripture' }: { lines: VerseLine[]; className?: string }) {
  if (lines.length === 1) return <p className={className}>{lines[0][1]}</p>;
  return (
    <p className={className}>
      {lines.map(([n, t]) => (
        <span key={n}>
          <sup className="mr-1 font-sans text-[0.65em] font-semibold text-accent">{n}</sup>
          {t}{' '}
        </span>
      ))}
    </p>
  );
}

export function plainVerse(lines: VerseLine[] | undefined): string {
  return (lines ?? []).map((l) => l[1]).join(' ').replace(/\s*\n\s*/g, ' ');
}

/** Un versetto in una riga d'elenco: riferimento e testo, tocca per aprirlo nella Bibbia. */
export function VerseRow({ refId }: { refId: Ref }) {
  const lines = useVerses(refId);
  return (
    <Link to={readerHref(refId)} className="block px-5 py-4 transition hover:bg-card-2 active:bg-card-2">
      <span className="block text-[0.88rem] font-semibold text-accent">{formatRef(refId)}</span>
      {lines ? <span className="scripture mt-1 block">{plainVerse(lines)}</span> : <span className="mt-2 block h-4 w-full animate-pulse rounded bg-card-2" />}
    </Link>
  );
}

interface Props {
  refId: Ref;
  label?: string;
  variant?: 'hero' | 'card';
  actions?: boolean;
  children?: ReactNode;
  className?: string;
}

/** Versetto biblico con testo della Riveduta, riferimento e azioni (salva, condividi, ascolta, apri). */
export function VerseCard({ refId, label, variant = 'card', actions = true, children, className = '' }: Props) {
  const lines = useVerses(refId);
  const reference = formatRef(refId);
  const text = plainVerse(lines);
  const hero = variant === 'hero';
  return (
    <article className={`card relative overflow-hidden ${hero ? 'p-6' : 'p-5'} ${className}`}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        {label && <span className="eyebrow">{label}</span>}
        <SourceBadge kind="bibbia" />
      </div>
      {lines ? (
        <blockquote>
          <VerseText lines={lines} className={hero ? 'scripture text-[calc(1.5rem*var(--reading-scale))] leading-[1.42]!' : 'scripture'} />
        </blockquote>
      ) : (
        <div className="space-y-2">
          <div className="h-4 w-full animate-pulse rounded bg-card-2" />
          <div className="h-4 w-2/3 animate-pulse rounded bg-card-2" />
        </div>
      )}
      <div className="mt-3 flex items-center justify-between gap-2">
        <Link to={readerHref(refId)} className="font-semibold text-accent hover:underline">
          {reference}
        </Link>
        {actions && (
          <div className="-mr-2 flex items-center">
            <ListenButton compact sourceId={`verse:${refId}`} title={reference} segments={verseSegments(refId, text)} />
            <ShareButton title={reference} text={`«${text}»\n— ${reference} (Riveduta)`} verseImage={{ text, reference }} />
            <FavoriteButton fav={{ key: `verse:${refId}`, type: 'verse', title: reference, subtitle: text.slice(0, 120), href: readerHref(refId) }} />
          </div>
        )}
      </div>
      {children}
    </article>
  );
}

/** Versetto della libreria con spiegazione semplice e, a richiesta, significato e applicazione. */
export function ExplainedVerse({ refId, label, open: initialOpen = false, variant }: { refId: Ref; label?: string; open?: boolean; variant?: 'hero' | 'card' }) {
  const entry = VERSE_BY_REF.get(refId);
  const [open, setOpen] = useState(initialOpen);
  return (
    <VerseCard refId={refId} label={label} variant={variant}>
      {entry && (
        <div className="mt-4 border-t border-line pt-4">
          <div className="mb-2">
            <SourceBadge kind="interpretazione" />
          </div>
          <p className="reading">{entry.explanation}</p>
          {open ? (
            <div className="mt-4 space-y-4">
              <div>
                <h4 className="title-display mb-1 text-[1.02rem]">Significato spirituale</h4>
                <p className="reading">{entry.meaning}</p>
              </div>
              <div>
                <h4 className="title-display mb-1 text-[1.02rem]">Nella vita di ogni giorno</h4>
                <p className="reading">{entry.application}</p>
              </div>
            </div>
          ) : (
            <button onClick={() => setOpen(true)} className="-mb-1 mt-3 flex min-h-10 items-center gap-1 text-[0.93rem] font-semibold text-accent">
              Significato e applicazione <ChevronDown className="size-4" />
            </button>
          )}
        </div>
      )}
    </VerseCard>
  );
}

export function OpenInBible({ refOrPassage, label = 'Leggi nella Bibbia' }: { refOrPassage: string; label?: string }) {
  return (
    <Link to={readerHref(refOrPassage)} className="btn-ghost">
      <BookOpen className="size-4" />
      {label}
    </Link>
  );
}
