import { use, useRef } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { ChevronRight, PenLine, Play } from 'lucide-react';
import { TopBar, Page } from '@/components/layout/TopBar';
import { Hero, Labeled, NotFoundBlock, PrayerBlock, StoryTile, Tile } from '@/components/blocks';
import { ContentIcon } from '@/components/ContentIcon';
import { FaceRow } from '@/components/Face';
import { ExplainedVerse, OpenInBible, VerseCard, VerseRow } from '@/components/VerseCard';
import { ListenButton, useActiveSegment } from '@/components/ListenButton';
import { FavoriteButton } from '@/components/FavoriteButton';
import { ShareButton } from '@/components/ShareSheet';
import { Bullets, Prose, Section, SeeAll, SourceBadge } from '@/components/ui/primitives';
import { MOMENTS, STORY_BY_ID, VIDEO_BY_STORY } from '@/content';
import { EMOTION_BY_ID } from '@/content/emotions';
import { loadStory } from '@/content/loadStory';
import { VideoCard } from '@/components/VideoCard';
import { formatPassage, formatRef, readerHref } from '@/lib/bible/reference';
import { getQuoted } from '@/lib/bible/quoted';
import { cartoonOf } from '@/lib/cartoons';
import { charactersOf } from '@/lib/characters';
import { useTitle, useTrackView } from '@/lib/hooks';
import { storySegments } from '@/lib/listen';
import { categoryOf } from '@/lib/storyFilters';
import { useUser } from '@/store/userStore';
import type { Story } from '@/types/content';

type Part = 'racconto' | 'significato' | 'per-te';
const PARTS: { id: Part; label: string }[] = [
  { id: 'racconto', label: 'Il racconto' },
  { id: 'significato', label: 'Il significato' },
  { id: 'per-te', label: 'Per te' },
];

export function StoryDetail() {
  const { id = '' } = useParams();
  if (!STORY_BY_ID.has(id))
    return (
      <>
        <TopBar title="Storie" back="/storie" />
        <Page>
          <NotFoundBlock what="Storia" />
        </Page>
      </>
    );
  return <StoryView story={use(loadStory(id))} />;
}

function StoryView({ story }: { story: Story }) {
  const { id } = story;
  useTitle(story.title);
  useTrackView({ key: `story:${story.id}`, type: 'story', title: story.title, subtitle: formatPassage(story.passage), href: `/storie/${story.id}` }, 'read');
  const sourceId = `story:${id}`;
  const active = useActiveSegment(sourceId);
  const seen = useUser((s) => s.seen);
  const [params, setParams] = useSearchParams();
  const tabs = useRef<HTMLDivElement>(null);

  const part = PARTS.find((p) => p.id === params.get('parte'))?.id ?? 'racconto';
  const openPart = (p: Part) => {
    setParams(p === 'racconto' ? {} : { parte: p }, { replace: true });
    // se si era già scesi nel testo, la nuova parte comincia dall'inizio
    const top = tabs.current?.getBoundingClientRect().top ?? 0;
    if (top < 60) window.scrollBy({ top: top - 60 });
  };
  const moments = MOMENTS.filter((m) => m.stories.includes(story.id));
  const videoStory = VIDEO_BY_STORY.get(story.id);
  const cartoon = videoStory && cartoonOf(videoStory);
  const segments = storySegments(story);
  const fav = { key: `story:${story.id}`, type: 'story' as const, title: story.title, subtitle: formatPassage(story.passage), href: `/storie/${story.id}` };
  const people = charactersOf(story);
  const category = categoryOf(story.id);
  const siblings = category ? category.items.map((i) => (typeof i === 'string' ? { id: i, as: undefined } : i)) : [];
  const at = siblings.findIndex((i) => i.id === story.id);
  // si riparte dall'episodio che segue: chi ha finito questo sa già dove andare
  const following = [...siblings.slice(at + 1), ...siblings.slice(0, Math.max(at, 0))];
  const emotions = (story.emotions ?? []).flatMap((e) => EMOTION_BY_ID.get(e) ?? []);

  return (
    <>
      <TopBar
        title={story.title}
        back
        actions={
          <>
            <ShareButton title={story.title} text={`${story.title} (${formatPassage(story.passage)})\n${story.summary}`} />
            <FavoriteButton fav={fav} />
          </>
        }
      />
      <Page>
        <Hero scene={story.scene} video={videoStory} story={story.id} eyebrow={category ? category.title : story.period} title={story.title}>
          <p className="mt-1.5 text-[0.9rem] leading-relaxed text-muted">
            <Link to={readerHref(story.passage)} className="font-semibold text-accent hover:underline">
              {formatPassage(story.passage)}
            </Link>
            {story.when && <> · {story.when}</>}
          </p>
          <p className="reading mt-3">{story.summary}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {videoStory && cartoon && (
              <Link to={`/video/${videoStory.id}`} className="btn btn-primary" aria-label="Guarda il cartone">
                <Play className="size-4 fill-current" /> Guarda
              </Link>
            )}
            <ListenButton sourceId={sourceId} title={story.title} segments={segments} label="Ascolta il racconto" />
            <OpenInBible refOrPassage={story.passage} />
          </div>
        </Hero>

        {people.length > 0 && (
          <Section title="Personaggi" className="mt-7">
            <FaceRow characters={people} />
          </Section>
        )}

        {story.simple && (
          <section className="mt-6 rounded-[var(--radius-card)] bg-accent-bg p-5" aria-labelledby="in-breve">
            <h2 id="in-breve" className="title-display text-[1.12rem]">
              In parole semplici
            </h2>
            {story.simple.map((p, i) => (
              <p key={i} className="reading mt-1.5">
                {p}
              </p>
            ))}
          </section>
        )}

        <div ref={tabs} className="sticky top-14 z-30 -mx-5 mt-7 bg-bg/90 px-5 py-2 backdrop-blur-xl">
          <div className="grid grid-cols-3 rounded-full bg-card-2 p-1" role="tablist" aria-label="Parti della scheda">
            {PARTS.map((p) => (
              <button
                key={p.id}
                role="tab"
                id={`scheda-${p.id}`}
                aria-selected={part === p.id}
                aria-controls="parte"
                onClick={() => openPart(p.id)}
                className={`min-h-11 rounded-full px-1 text-[0.9rem] font-semibold transition ${part === p.id ? 'bg-card text-ink shadow-soft' : 'text-muted'}`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div id="parte" role="tabpanel" aria-labelledby={`scheda-${part}`} className="[&>section:first-child]:mt-5">
          {part === 'racconto' && (
            <>
              <Section title="Prima di cominciare">
                <Labeled title="Il contesto">
                  <Prose paragraphs={story.context} />
                </Labeled>
              </Section>

              <Section title="Il racconto">
                <div className="card p-5">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <SourceBadge kind="parafrasi" />
                    <SourceBadge kind="bibbia" />
                  </div>
                  <p className="mb-4 text-[0.82rem] leading-relaxed text-muted">Racconto fedele, con parole di oggi. Nei riquadri dorati c'è il testo della Bibbia (Riveduta).</p>
                  <div className="reading">
                    {story.narrative.map((b, i) =>
                      typeof b === 'string' ? (
                        <p key={i} className={active === i + 1 ? 'tts-active' : ''}>
                          {b}
                        </p>
                      ) : (
                        <QuoteBlock key={i} refId={b.v} active={active === i + 1} />
                      ),
                    )}
                  </div>
                </div>
              </Section>

              {story.keyPassages.length > 0 && (
                <Section title="Passaggi chiave">
                  <div className="grid gap-3">
                    {story.keyPassages.map((k) => (
                      <VerseCard key={k.ref} refId={k.ref} label={k.title}>
                        <div className="mt-4 border-t border-line pt-3">
                          <div className="mb-1.5">
                            <SourceBadge kind="interpretazione" />
                          </div>
                          <p className="reading">{k.text}</p>
                        </div>
                      </VerseCard>
                    ))}
                  </div>
                </Section>
              )}
              <NextPart onClick={() => openPart('significato')} label="Che cosa significa" />
            </>
          )}

          {part === 'significato' && (
            <>
              <Section title="Versetto chiave">
                <ExplainedVerse refId={story.keyVerse} variant="hero" />
              </Section>

              <Section title="Significato spirituale">
                <Labeled title="Che cosa ci rivela">
                  <Prose paragraphs={story.meaning} />
                </Labeled>
              </Section>

              <Section title="Insegnamenti">
                <Labeled title="Che cosa impariamo">
                  <Bullets items={story.lessons} />
                </Labeled>
              </Section>

              {!!story.related?.length && (
                <Section title="Versetti collegati" action={<SourceBadge kind="bibbia" />}>
                  <div className="card divide-y divide-line overflow-hidden">
                    {story.related.map((r) => (
                      <VerseRow key={r} refId={r} />
                    ))}
                  </div>
                </Section>
              )}
              <NextPart onClick={() => openPart('per-te')} label="Che cosa dice a te" />
            </>
          )}

          {part === 'per-te' && (
            <>
              <Section title="Per la tua vita oggi">
                <Labeled title="Applicazione">
                  <Prose paragraphs={story.application} />
                </Labeled>
              </Section>

              {!!story.questions?.length && (
                <Section title="Domande per riflettere">
                  <ol className="card divide-y divide-line overflow-hidden">
                    {story.questions.map((q, i) => (
                      <li key={q} className="flex gap-4 px-5 py-4">
                        <span className="font-display text-[1.35rem] leading-tight font-bold text-accent tabular-nums" aria-hidden="true">
                          {i + 1}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[1.02rem] leading-relaxed">{q}</span>
                          <Link to={`/profilo/diario/nuovo?titolo=${encodeURIComponent(q)}&ref=${encodeURIComponent(story.keyVerse)}`} className="mt-1 inline-flex min-h-10 items-center gap-1.5 text-[0.88rem] font-semibold text-accent">
                            <PenLine className="size-4" /> Rispondi nel diario
                          </Link>
                        </span>
                      </li>
                    ))}
                  </ol>
                </Section>
              )}

              <Section title="Preghiera finale" className="scroll-mt-20">
                <PrayerBlock id={`story-${story.id}`} title={`Preghiera · ${story.title}`} paragraphs={story.prayer} />
              </Section>

              {emotions.length > 0 && (
                <Section title="Altre storie per quando provi">
                  <div className="flex flex-wrap gap-2">
                    {emotions.map((e) => (
                      <Link key={e.id} to={`/storie?emozione=${e.id}`} className="chip tinta-momenti">
                        <ContentIcon name={e.icon} className="size-4 text-tinta" />
                        {e.label}
                      </Link>
                    ))}
                  </div>
                </Section>
              )}

              {moments.length > 0 && (
                <Section title="Momenti collegati">
                  <div className="grid grid-cols-2 gap-3">
                    {moments.map((m) => (
                      <Tile key={m.id} to={`/momenti/${m.id}`} icon={m.icon} scene={m.scene} title={m.title} />
                    ))}
                  </div>
                </Section>
              )}
            </>
          )}
        </div>

        {videoStory && !cartoon && (
          <Section title="Racconto illustrato">
            <VideoCard video={videoStory} />
          </Section>
        )}

        {!!story.videos?.length && (
          <Section title="Video">
            <div className="grid gap-4">
              {story.videos.map((v) => (
                <figure key={v.youtubeId} className="card overflow-hidden">
                  <div className="aspect-video">
                    <iframe
                      className="h-full w-full"
                      src={`https://www.youtube-nocookie.com/embed/${v.youtubeId}`}
                      title={v.title}
                      loading="lazy"
                      allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                  <figcaption className="p-3 text-sm">
                    {v.title} · <span className="text-muted">{v.channel}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </Section>
        )}

        {category && following.length > 0 && (
          <Section title={at < siblings.length - 1 ? 'E poi che cosa succede?' : `Altre storie: ${category.title}`} action={<SeeAll to={`/storie?epoca=${category.id}`} label="Tutte" />}>
            <div className="fila pb-1">
              {following.map((i) => {
                const s = STORY_BY_ID.get(i.id);
                return s ? <StoryTile key={i.id} story={s} title={i.as} seen={!!seen[`story:${i.id}`]} className="w-[11.75rem] shrink-0" /> : null;
              })}
            </div>
          </Section>
        )}

        <p className="mt-8 text-[0.82rem] leading-relaxed text-muted">
          Vuoi vedere altri video? La Parola mostra solo quelli controllati uno per uno; fuori dall'app puoi{' '}
          <a href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${story.title} Bibbia racconto`)}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-accent">
            cercare questa storia su YouTube
          </a>
          , ma i risultati non sono verificati.
        </p>
      </Page>
    </>
  );
}

/** In fondo a ogni parte: il passo dopo, senza dover risalire. */
function NextPart({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button onClick={onClick} className="btn-soft mt-6 w-full justify-between! px-5">
      {label}
      <ChevronRight className="size-5" />
    </button>
  );
}

function QuoteBlock({ refId, active }: { refId: string; active: boolean }) {
  const lines = getQuoted(refId) ?? [];
  return (
    <blockquote className={`my-4 rounded-2xl border-l-4 border-accent bg-accent-bg/60 px-4 py-3 ${active ? 'tts-active' : ''}`}>
      <p className="scripture italic">
        {lines.length > 1
          ? lines.map(([n, t]) => (
              <span key={n}>
                <sup className="mr-1 font-sans text-[0.65em] font-semibold text-accent not-italic">{n}</sup>
                {t}{' '}
              </span>
            ))
          : lines[0]?.[1]}
      </p>
      <Link to={readerHref(refId)} className="mt-1 inline-block text-sm font-semibold text-accent not-italic hover:underline">
        {formatRef(refId)}
      </Link>
    </blockquote>
  );
}
