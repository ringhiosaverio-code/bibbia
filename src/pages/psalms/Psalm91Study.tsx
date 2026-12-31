import { Link } from 'react-router';
import { AlertCircle, BookOpen } from 'lucide-react';
import { TopBar, Page } from '@/components/layout/TopBar';
import { Hero, Labeled, PrayerBlock } from '@/components/blocks';
import { VerseCard } from '@/components/VerseCard';
import { FavoriteButton } from '@/components/FavoriteButton';
import { Bullets, Prose, Section } from '@/components/ui/primitives';
import { PSALM_91_STUDY as S } from '@/content/salmo91';
import { useTitle, useTrackView } from '@/lib/hooks';

export function Psalm91Study() {
  useTitle('Salmo 91 – Approfondimento');
  useTrackView({ key: 'psalm-study:91', type: 'psalm', title: 'Salmo 91 – Approfondimento', href: '/salmi/91/approfondimento' }, 'read');
  const fav = { key: 'psalm-study:91', type: 'psalm' as const, title: 'Salmo 91 – Approfondimento', subtitle: S.title, href: '/salmi/91/approfondimento' };
  return (
    <>
      <TopBar title="Salmo 91" back="/salmi" actions={<FavoriteButton fav={fav} />} />
      <Page>
        <Hero scene="night" eyebrow="Approfondimento" title={S.title}>
          <div className="mt-3">
            <Prose paragraphs={S.intro} />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to="/salmi/91" className="btn-ghost">
              <BookOpen className="size-4" />
              Testo integrale e spiegazione
            </Link>
          </div>
        </Hero>

        {S.sections.map((sec) => (
          <Section key={sec.title} title={sec.title}>
            <div className="grid gap-3">
              {sec.refs.map((r) => (
                <VerseCard key={r} refId={r} />
              ))}
              <Labeled title="Spiegazione">
                <Prose paragraphs={sec.text} />
              </Labeled>
            </div>
          </Section>
        ))}

        <Section title="Leggerlo con verità">
          <div className="grid gap-3">
            {S.cautions.map((c) => (
              <div key={c.title} className="card flex gap-3 p-5">
                <AlertCircle className="mt-1 size-5 shrink-0 text-accent" />
                <div>
                  <h3 className="font-display text-[1.05rem] font-semibold">{c.title}</h3>
                  <p className="reading mt-1">{c.text}</p>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Come pregarlo">
          <Labeled title="In pratica">
            <Bullets items={S.practice} />
          </Labeled>
        </Section>

        <Section title="Preghiera">
          <PrayerBlock id="psalm-91-study" title="Sotto le tue ali" paragraphs={S.prayer} />
        </Section>
      </Page>
    </>
  );
}
