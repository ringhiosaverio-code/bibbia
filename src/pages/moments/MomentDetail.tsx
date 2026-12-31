import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { ChevronRight, HeartHandshake, MessageCircleHeart, Wind } from 'lucide-react';
import { TopBar, Page } from '@/components/layout/TopBar';
import { Hero, Labeled, NotFoundBlock, PrayerBlock, StoryCard } from '@/components/blocks';
import { ExplainedVerse } from '@/components/VerseCard';
import { FavoriteButton } from '@/components/FavoriteButton';
import { ContentIcon } from '@/components/ContentIcon';
import { VideoCard } from '@/components/VideoCard';
import { Prose, Section } from '@/components/ui/primitives';
import { MOMENTS, MOMENT_BY_ID, PRAYER_BY_ID, PSALM_BY_NUMBER, STORY_BY_ID, VIDEOS } from '@/content';
import { useTitle, useTrackView } from '@/lib/hooks';

export function MomentDetail() {
  const { id = '' } = useParams();
  const m = MOMENT_BY_ID.get(id);
  useTitle(m?.title ?? 'Momenti');
  useTrackView(m ? { key: `moment:${m.id}`, type: 'moment', title: m.title, href: `/momenti/${m.id}` } : null, 'read');
  if (!m)
    return (
      <>
        <TopBar title="Momenti" back="/momenti" />
        <Page>
          <NotFoundBlock what="Momento" />
        </Page>
      </>
    );
  const fav = { key: `moment:${m.id}`, type: 'moment' as const, title: m.title, subtitle: m.short, href: `/momenti/${m.id}` };
  const stories = m.stories.map((s) => STORY_BY_ID.get(s)).filter((s) => !!s);
  const psalms = m.psalms.map((n) => PSALM_BY_NUMBER.get(n)).filter((p) => !!p);
  const prayers = m.prayers.map((p) => PRAYER_BY_ID.get(p)).filter((p) => !!p);
  const others = MOMENTS.filter((x) => x.id !== m.id).slice(0, 40);

  return (
    <>
      <TopBar title={m.title} back="/momenti" actions={<FavoriteButton fav={fav} />} />
      <Page>
        <Hero scene={m.scene} eyebrow="Momenti" title={m.title}>
          <p className="reading mt-2">{m.intro}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={`#/momenti/${m.id}#preghiera`} onClick={(e) => (e.preventDefault(), document.getElementById('preghiera')?.scrollIntoView({ behavior: 'smooth' }))} className="btn-soft">
              Vai alla preghiera
            </a>
            <Link to={`/il-mio-momento?come=${m.id}`} className="btn-ghost">
              <Wind className="size-4" />
              5 minuti guidati
            </Link>
            <Link to={`/parla?momento=${m.id}`} className="btn-ghost">
              <MessageCircleHeart className="size-4" />
              Parlane
            </Link>
          </div>
        </Hero>

        <Section title="La Parola per te" eyebrow={`${m.verses.length} versetti`}>
          <div className="grid gap-4">
            {m.verses.map((r) => (
              <ExplainedVerse key={r} refId={r} />
            ))}
          </div>
        </Section>

        {stories.length > 0 && (
          <Section title="Storie che parlano di questo">
            <div className="grid gap-3">
              {stories.map((s) => (
                <StoryCard key={s.id} story={s} />
              ))}
            </div>
          </Section>
        )}

        <MomentVideos momentId={m.id} />

        <Section title="Riflessione">
          <Labeled title="Per fermarti a pensare">
            <Prose paragraphs={m.reflection} />
          </Labeled>
        </Section>

        <Section title="Incoraggiamento">
          <div className="card relative overflow-hidden bg-accent-bg/70 p-6">
            <HeartHandshake className="absolute top-5 right-5 size-6 text-accent/50" />
            <p className="pr-8 font-display text-[1.2rem] leading-snug text-ink">{m.encouragement}</p>
          </div>
        </Section>

        <Section title="Preghiera" className="scroll-mt-20">
          <div id="preghiera" className="scroll-mt-20">
            <PrayerBlock
              id={`moment-${m.id}`}
              title={`Preghiera · ${m.title}`}
              paragraphs={m.prayer}
              fav={{ key: `momentprayer:${m.id}`, type: 'prayer', title: `Preghiera · ${m.title}`, subtitle: m.short, href: `/momenti/${m.id}#preghiera` }}
            />
          </div>
        </Section>

        {(psalms.length > 0 || prayers.length > 0) && (
          <Section title="Per continuare">
            <div className="card divide-y divide-line overflow-hidden">
              {psalms.map((p) => (
                <Link key={p.number} to={`/salmi/${p.number}`} className="flex items-center gap-3 px-4 py-3 hover:bg-card-2">
                  <span className="grid size-10 place-items-center rounded-xl bg-accent-bg font-display text-base font-semibold text-accent">{p.number}</span>
                  <span className="flex-1">
                    <span className="block text-xs text-muted">Salmo</span>
                    <span className="font-medium">{p.title}</span>
                  </span>
                  <ChevronRight className="size-4 text-muted" />
                </Link>
              ))}
              {prayers.map((p) => (
                <Link key={p.id} to={`/preghiere/${p.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-card-2">
                  <span className="grid size-10 place-items-center rounded-xl bg-accent-bg text-accent">
                    <ContentIcon name={p.icon} />
                  </span>
                  <span className="flex-1">
                    <span className="block text-xs text-muted">Preghiera</span>
                    <span className="font-medium">{p.title}</span>
                  </span>
                  <ChevronRight className="size-4 text-muted" />
                </Link>
              ))}
            </div>
          </Section>
        )}

        <Section title="Altri momenti">
          <div className="fila pb-1">
            {others.map((o) => (
              <Link key={o.id} to={`/momenti/${o.id}`} className="chip shrink-0">
                <ContentIcon name={o.icon} className="size-3.5" />
                {o.short}
              </Link>
            ))}
          </div>
        </Section>
      </Page>
    </>
  );
}

/** Video-racconti per un momento: prima i più pertinenti (il momento è tra i primi del video), poi gli altri su richiesta. */
function MomentVideos({ momentId }: { momentId: string }) {
  const [all, setAll] = useState(false);
  const videos = VIDEOS.filter((v) => v.moments.includes(momentId))
    .map((v, i) => ({ v, rank: v.moments.indexOf(momentId) * 100 + i }))
    .sort((a, b) => a.rank - b.rank)
    .map((x) => x.v);
  if (!videos.length) return null;
  const shown = all ? videos : videos.slice(0, 3);
  return (
    <Section title="Guarda un video-racconto" eyebrow="Spiegato in modo semplice">
      <div className="grid gap-3">
        {shown.map((v) => (
          <VideoCard key={v.id} video={v} compact />
        ))}
      </div>
      {videos.length > shown.length && (
        <button onClick={() => setAll(true)} className="btn-ghost mt-3 w-full">
          Mostra tutti i {videos.length} video per questo momento
        </button>
      )}
    </Section>
  );
}
