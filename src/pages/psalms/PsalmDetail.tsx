import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ChevronRight, Lightbulb } from 'lucide-react';
import { TopBar, Page } from '@/components/layout/TopBar';
import { IconHeader, Labeled, NotFoundBlock, PrayerBlock } from '@/components/blocks';
import { VerseCard } from '@/components/VerseCard';
import { ListenButton, useActiveSegment } from '@/components/ListenButton';
import { FavoriteButton } from '@/components/FavoriteButton';
import { Bullets, Prose, Section, SourceBadge } from '@/components/ui/primitives';
import { PSALMS, PSALM_BY_NUMBER, PSALM_GROUPS } from '@/content';
import { loadChapter, type ChapterData } from '@/lib/bible/loader';
import { useTitle, useTrackView } from '@/lib/hooks';
import { chapterSegments } from '@/lib/listen';

export function PsalmDetail() {
  const { number = '' } = useParams();
  const n = Number(number);
  const psalm = PSALM_BY_NUMBER.get(n);
  const group = PSALM_GROUPS.find((g) => g.id === psalm?.group);
  useTitle(psalm ? `Salmo ${n}` : 'Salmi');
  useTrackView(psalm ? { key: `psalm:${n}`, type: 'psalm', title: `Salmo ${n}`, subtitle: psalm.title, href: `/salmi/${n}` } : null, 'read');
  const [text, setText] = useState<ChapterData | null>(null);
  const [error, setError] = useState(false);
  const sourceId = `psalm:${n}`;
  const active = useActiveSegment(sourceId);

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

  if (!psalm || !group)
    return (
      <>
        <TopBar title="Salmi" back="/salmi" />
        <Page>
          <NotFoundBlock what="Salmo" />
          <p className="mt-4 text-center text-sm">
            <Link to={`/bibbia/PSA/${Number.isInteger(n) && n >= 1 && n <= 150 ? n : 1}`} className="text-gold">
              Leggi il testo nella Bibbia
            </Link>
          </p>
        </Page>
      </>
    );

  const fav = { key: `psalm:${n}`, type: 'psalm' as const, title: `Salmo ${n}`, subtitle: psalm.title, href: `/salmi/${n}` };
  const others = PSALMS.filter((p) => p.group === psalm.group && p.number !== n);

  return (
    <>
      <TopBar title={`Salmo ${n}`} back="/salmi" actions={<FavoriteButton fav={fav} />} />
      <Page>
        <IconHeader icon={group.icon} eyebrow={`Salmo ${n} · ${group.title}`} title={psalm.title} subtitle={psalm.summary} />

        {psalm.featured && (
          <Link to="/salmi/91/approfondimento" className="btn-gold mt-4">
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
                    <sup className="mr-1 font-sans text-[0.62em] font-semibold text-gold">{i + 1}</sup>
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
            <Link to={`/bibbia/PSA/${n}`} className="mt-3 inline-block text-sm font-medium text-gold">
              Apri nel lettore (evidenzia, annota, condividi)
            </Link>
          </div>
        </Section>

        <Section title="Versetto chiave">
          <VerseCard refId={psalm.keyVerse} variant="hero" />
        </Section>

        <Section title="Spiegazione">
          <Labeled title="Che cosa dice">
            <Prose paragraphs={psalm.explanation} />
          </Labeled>
        </Section>

        <Section title="Contesto e significato">
          <Labeled title="Contesto">
            <p className="reading">{psalm.context}</p>
          </Labeled>
        </Section>

        <Section title="Perché leggerlo">
          <Labeled title="Il suo valore">
            <p className="reading">{psalm.why}</p>
          </Labeled>
        </Section>

        <Section title="Quando può essere significativo">
          <Labeled title="Momenti della vita">
            <Bullets items={psalm.when} />
          </Labeled>
        </Section>

        <Section title="Riflessione">
          <div className="card flex gap-3 p-5">
            <Lightbulb className="mt-1 size-5 shrink-0 text-gold" />
            <Prose paragraphs={psalm.reflection} />
          </div>
        </Section>

        <Section title="Preghiera">
          <PrayerBlock id={`psalm-${n}`} title={`Preghiera con il Salmo ${n}`} paragraphs={psalm.prayer} />
        </Section>

        {others.length > 0 && (
          <Section title={`Altri salmi: ${group.title.toLowerCase()}`}>
            <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-2">
              {others.map((p) => (
                <Link key={p.number} to={`/salmi/${p.number}`} className="card w-44 shrink-0 p-4 transition hover:border-gold-soft">
                  <p className="font-display text-3xl font-semibold text-gold">{p.number}</p>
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
