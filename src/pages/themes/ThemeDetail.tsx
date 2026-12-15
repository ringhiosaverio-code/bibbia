import { Link, useParams } from 'react-router';
import { Footprints, Scale } from 'lucide-react';
import { TopBar, Page } from '@/components/layout/TopBar';
import { Hero, Labeled, NotFoundBlock, PrayerBlock, StoryCard } from '@/components/blocks';
import { ExplainedVerse } from '@/components/VerseCard';
import { FavoriteButton } from '@/components/FavoriteButton';
import { ContentIcon } from '@/components/ContentIcon';
import { Prose, Section } from '@/components/ui/primitives';
import { STORY_BY_ID, THEMES, THEME_BY_ID } from '@/content';
import { useTitle, useTrackView } from '@/lib/hooks';

export function ThemeDetail() {
  const { id = '' } = useParams();
  const t = THEME_BY_ID.get(id);
  useTitle(t?.title ?? 'Motivazione e fede');
  useTrackView(t ? { key: `theme:${t.id}`, type: 'theme', title: t.title, href: `/motivazione/${t.id}` } : null, 'read');
  if (!t)
    return (
      <>
        <TopBar title="Motivazione e fede" back="/motivazione" />
        <Page>
          <NotFoundBlock what="Tema" />
        </Page>
      </>
    );
  const fav = { key: `theme:${t.id}`, type: 'theme' as const, title: t.title, href: `/motivazione/${t.id}` };
  const stories = t.stories.map((s) => STORY_BY_ID.get(s)).filter((s) => !!s);
  return (
    <>
      <TopBar title={t.title} back="/motivazione" actions={<FavoriteButton fav={fav} />} />
      <Page>
        <Hero scene={t.scene} eyebrow="Motivazione e fede" title={t.title}>
          <p className="reading mt-2">{t.intro}</p>
        </Hero>

        <Section title="Che cosa dice la Bibbia">
          <Labeled title="Spiegazione">
            <Prose paragraphs={t.explanation} />
          </Labeled>
        </Section>

        <Section title="Versetti" eyebrow={`${t.verses.length} passi`}>
          <div className="grid gap-4">
            {t.verses.map((r) => (
              <ExplainedVerse key={r} refId={r} />
            ))}
          </div>
        </Section>

        {stories.length > 0 && (
          <Section title="Storie">
            <div className="grid gap-3">
              {stories.map((s) => (
                <StoryCard key={s.id} story={s} />
              ))}
            </div>
          </Section>
        )}

        <Section title="Riflessione">
          <Labeled title="Per te">
            <Prose paragraphs={t.reflection} />
          </Labeled>
        </Section>

        <Section title="Con realismo">
          <div className="card flex gap-3 p-5">
            <Scale className="mt-1 size-5 shrink-0 text-gold" />
            <p className="reading">{t.realism}</p>
          </div>
        </Section>

        <Section title="Un passo concreto">
          <div className="card flex gap-3 bg-gold-bg/60 p-5">
            <Footprints className="mt-1 size-5 shrink-0 text-gold" />
            <p className="reading">{t.practice}</p>
          </div>
        </Section>

        <Section title="Preghiera">
          <PrayerBlock id={`theme-${t.id}`} title={`Preghiera · ${t.title}`} paragraphs={t.prayer} />
        </Section>

        <Section title="Altri temi">
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
            {THEMES.filter((x) => x.id !== t.id).map((o) => (
              <Link key={o.id} to={`/motivazione/${o.id}`} className="chip shrink-0">
                <ContentIcon name={o.icon} className="size-3.5" />
                {o.title}
              </Link>
            ))}
          </div>
        </Section>
      </Page>
    </>
  );
}
