import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ChevronRight, Lightbulb } from 'lucide-react';
import { TopBar, Page } from '@/components/layout/TopBar';
import { IconHeader, Labeled, NotFoundBlock, PrayerBlock } from '@/components/blocks';
import { VerseCard } from '@/components/VerseCard';
import { ListenButton, useActiveSegment } from '@/components/ListenButton';
import { FavoriteButton } from '@/components/FavoriteButton';
import { Bullets, Prose, Section, SourceBadge } from '@/components/ui/primitives';
import { PSALMS, PSALM_BY_NUMBER, PSALM_TOPICS } from '@/content';
import { loadChapter, type ChapterData } from '@/lib/bible/loader';
import { useTitle, useTrackView } from '@/lib/hooks';
import { chapterSegments } from '@/lib/listen';
import { psalmNumberingNote } from '@/lib/psalms';
import { loadPsalms } from '@/content/loadPsalm';
import type { Psalm } from '@/types/content';

export function PsalmDetail() {
  const { number = '' } = useParams();
  const n = Number(number);
  const psalm = PSALM_BY_NUMBER.get(n);
  const topic = PSALM_TOPICS.find((t) => t.id === psalm?.topics[0]);
  useTitle(psalm ? `Salmo ${n}` : 'Salmi');
  useTrackView(psalm ? { key: `psalm:${n}`, type: 'psalm', title: `Salmo ${n}`, subtitle: psalm.title, href: `/salmi/${n}` } : null, 'read');
  const [text, setText] = useState<ChapterData | null>(null);
  const [error, setError] = useState(false);
  const [card, setCard] = useState<Psalm | null>(null);
  const sourceId = `psalm:${n}`;
  const active = useActiveSegment(sourceId);

  useEffect(() => {
    let alive = true;
    setCard(null);
    loadPsalms().then((all) => alive && setCard(all.find((p) => p.number === n) ?? null)).catch(() => {});
    return () => {
      alive = false;
    };
  }, [n]);

  useEffect(() => {
    if (!psalm) return;
    let alive = true;
    setText(null);
    setError(false);
    loadChapter('PSA', n)
      .then((d) => alive && setText(d ?? null))
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, [n, psalm]);

  if (!psalm || !topic)
    return (
      <>
        <TopBar title="Salmi" back="/salmi" />
        <Page>
          <NotFoundBlock what="Salmo" />
          <p className="mt-4 text-center text-sm">
            <Link to={`/bibbia/PSA/${Number.isInteger(n) && n >= 1 && n <= 150 ? n : 1}`} className="text-accent">
              Leggi il testo nella Bibbia
            </Link>
          </p>
        </Page>
      </>
    );

  const fav = { key: `psalm:${n}`, type: 'psalm' as const, title: `Salmo ${n}`, subtitle: psalm.title, href: `/salmi/${n}` };
  const others = PSALMS.filter((p) => p.number !== n && p.topics[0] === psalm.topics[0]).slice(0, 14);

  return (
    <>
      <TopBar title={`Salmo ${n}`} back="/salmi" actions={<FavoriteButton fav={fav} />} />
      <Page>
        <IconHeader icon={topic.icon} eyebrow={`Salmo ${n} · ${topic.title}`} title={psalm.title} subtitle={psalm.summary} />
        <div className="mt-3 flex flex-wrap gap-2">
          {psalm.topics.map((t) => (
            <Link key={t} to={`/salmi?argomento=${t}`} className="chip">
              {PSALM_TOPICS.find((x) => x.id === t)?.title}
            </Link>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted">{psalmNumberingNote(n)}</p>

        {psalm.featured && (
          <Link to="/salmi/91/approfondimento" className="btn-soft mt-4">
            Approfondimento sul Salmo 91 <ChevronRight className="size-4" />
          </Link>
        )}

        <Section title="Il testo">
          <div className="card p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <SourceBadge kind="bibbia" />
              {text && (
                <ListenButton sourceId={sourceId} title={`Salmo ${n}`} segments={chapterSegments(text.v)} label="Ascolta il salmo" />
              )}
            </div>
            {text?.s && <p className="mb-3 font-serif text-sm text-muted italic">{text.s}</p>}
            {text ? (
              <div className="scripture">
                {text.v.map((t, i) => (
                  <p key={i} className={`mb-2 ${active === i ? 'tts-active' : ''}`}>
                    <sup className="mr-1 font-sans text-[0.62em] font-semibold text-accent">{i + 1}</sup>
                    {t}
                  </p>
                ))}
              </div>
            ) : error ? (
              <p className="text-sm text-muted">Non è stato possibile caricare il testo. Controlla la connessione e riprova.</p>
            ) : (
              <div className="space-y-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-4 animate-pulse rounded bg-card-2" />
                ))}
              </div>
            )}
            <Link to={`/bibbia/PSA/${n}`} className="mt-3 inline-block text-sm font-medium text-accent">
              Apri nel lettore (evidenzia, annota, condividi)
            </Link>
          </div>
        </Section>

        <Section title="Versetto chiave">
          <VerseCard refId={psalm.keyVerse} variant="hero" />
        </Section>

        <Section title="In parole semplici">
          <div className="card p-5">
            <div className="mb-3">
              <SourceBadge kind="interpretazione" />
            </div>
            <p className="reading">{psalm.summary}</p>
          </div>
        </Section>

        {card ? (
          <>
          <Section title="Approfondimento">
            <Labeled title="Che cosa dice, letto con calma">
              <div className="mb-3">
                <SourceBadge kind="interpretazione" />
              </div>
              <Prose paragraphs={card.explanation} />
            </Labeled>
          </Section>

          {card.context && (
            <Section title="Contesto">
              <Labeled title="Da dove viene">
                <p className="reading">{card.context}</p>
              </Labeled>
            </Section>
          )}

          {card.why && (
            <Section title="Perché leggerlo">
              <Labeled title="Il suo valore">
                <p className="reading">{card.why}</p>
              </Labeled>
            </Section>
          )}

          <Section title="Quando può essere significativo">
            <Labeled title="Momenti della vita">
              <Bullets items={card.when} />
            </Labeled>
          </Section>

          {card.reflection && card.reflection.length > 0 && (
            <Section title="Riflessione">
              <div className="card flex gap-3 p-5">
                <Lightbulb className="mt-1 size-5 shrink-0 text-accent" />
                <Prose paragraphs={card.reflection} />
              </div>
            </Section>
          )}

          <Section title="Preghiera ispirata dal salmo">
            <PrayerBlock id={`psalm-${n}`} title={`Preghiera con il Salmo ${n}`} paragraphs={card.prayer} />
          </Section>
          </>
        ) : (
          <div className="mt-6 space-y-2" aria-label="Sto caricando la spiegazione">
            {Array.from({ length: 5 }).map((_, k) => (
              <div key={k} className="h-4 animate-pulse rounded bg-card-2" />
            ))}
          </div>
        )}

        {others.length > 0 && (
          <Section title={`Altri salmi: ${topic.title.toLowerCase()}`}>
            <div className="fila pb-2">
              {others.map((p) => (
                <Link key={p.number} to={`/salmi/${p.number}`} className="card-tap w-44 shrink-0 p-4">
                  <p className="font-display text-2xl font-semibold text-accent">{p.number}</p>
                  <p className="mt-1 line-clamp-2 text-sm font-medium">{p.title}</p>
                </Link>
              ))}
            </div>
          </Section>
        )}
      </Page>
    </>
  );
}
