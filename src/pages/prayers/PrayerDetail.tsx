import { Link, useParams } from 'react-router';
import { TopBar, Page } from '@/components/layout/TopBar';
import { IconHeader, NotFoundBlock, PrayerBlock } from '@/components/blocks';
import { VerseCard } from '@/components/VerseCard';
import { FavoriteButton } from '@/components/FavoriteButton';
import { ShareButton } from '@/components/ShareSheet';
import { ContentIcon } from '@/components/ContentIcon';
import { Section } from '@/components/ui/primitives';
import { MOMENTS, PRAYER_BY_ID, PRAYER_GROUPS } from '@/content';
import { FEELING_LABEL } from '@/content/prayerTags';
import { similarPrayers } from '@/lib/prayerMatch';
import { PrayerRow } from '@/components/PrayerRow';
import { useTitle, useTrackView } from '@/lib/hooks';

export function PrayerDetail() {
  const { id = '' } = useParams();
  const p = PRAYER_BY_ID.get(id);
  useTitle(p?.title ?? 'Preghiere');
  useTrackView(p ? { key: `prayer:${p.id}`, type: 'prayer', title: p.title, href: `/preghiere/${p.id}` } : null);
  if (!p)
    return (
      <>
        <TopBar title="Preghiere" back="/preghiere" />
        <Page>
          <NotFoundBlock what="Preghiera" />
        </Page>
      </>
    );
  const group = PRAYER_GROUPS.find((g) => g.id === p.group);
  const fav = { key: `prayer:${p.id}`, type: 'prayer' as const, title: p.title, subtitle: group?.title, href: `/preghiere/${p.id}` };
  const moments = MOMENTS.filter((m) => m.prayers.includes(p.id));
  const similar = similarPrayers(p);
  return (
    <>
      <TopBar title={p.title} back="/preghiere" actions={<FavoriteButton fav={fav} />} />
      <Page>
        <IconHeader icon={p.icon} eyebrow={group?.title} title={p.title} subtitle={p.intro} />

        <div className="mt-6">
          <PrayerBlock id={p.id} title={p.title} paragraphs={p.text} fav={fav} />
        </div>
        <div className="mt-3 flex justify-end">
          <ShareButton compact={false} title={p.title} text={`${p.title}\n\n${p.text.join('\n\n')}\n\n— Preghiera da «La Parola»`} />
        </div>

        {!!p.feelings?.length && (
          <Section title="Per quando senti">
            <div className="flex flex-wrap gap-2">
              {p.feelings.map((f) => (
                <Link key={f} to={`/preghiere?sento=${f}`} className="chip">
                  {FEELING_LABEL.get(f)}
                </Link>
              ))}
            </div>
          </Section>
        )}

        <Section title="La Parola che la ispira">
          <div className="grid gap-3">
            {p.verses.map((r) => (
              <VerseCard key={r} refId={r} />
            ))}
          </div>
        </Section>

        {moments.length > 0 && (
          <Section title="Momenti collegati">
            <div className="flex flex-wrap gap-2">
              {moments.map((m) => (
                <Link key={m.id} to={`/momenti/${m.id}`} className="chip">
                  <ContentIcon name={m.icon} className="size-3.5" />
                  {m.title}
                </Link>
              ))}
            </div>
          </Section>
        )}

        <Section title="Preghiere vicine a questa">
          <div className="card divide-y divide-line overflow-hidden">
            {similar.map((s) => (
              <PrayerRow key={s.id} prayer={s} />
            ))}
          </div>
        </Section>
      </Page>
    </>
  );
}
