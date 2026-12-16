import { Link, useParams } from 'react-router';
import { ChevronLeft, ChevronRight, ExternalLink, Video } from 'lucide-react';
import { TopBar, Page } from '@/components/layout/TopBar';
import { Hero, Labeled, NotFoundBlock, PrayerBlock, Tile } from '@/components/blocks';
import { ExplainedVerse, OpenInBible, VerseCard } from '@/components/VerseCard';
import { ListenButton, useActiveSegment } from '@/components/ListenButton';
import { FavoriteButton } from '@/components/FavoriteButton';
import { ShareButton } from '@/components/ShareSheet';
import { Bullets, Prose, Section, SourceBadge } from '@/components/ui/primitives';
import { MOMENTS, STORIES, STORY_BY_ID, VIDEO_BY_STORY } from '@/content';
import { VideoCard } from '@/components/VideoCard';
import { formatPassage, formatRef, readerHref } from '@/lib/bible/reference';
import { getQuoted } from '@/lib/bible/quoted';
import { useTitle, useTrackView } from '@/lib/hooks';
import type { Story } from '@/types/content';

function blockText(b: Story['narrative'][number]): string {
  if (typeof b === 'string') return b;
  const lines = getQuoted(b.v) ?? [];
  return `${lines.map((l) => l[1]).join(' ').replace(/\s*\n\s*/g, ' ')} (${formatRef(b.v)}).`;
}

export function StoryDetail() {
  const { id = '' } = useParams();
  const story = STORY_BY_ID.get(id);
  useTitle(story?.title ?? 'Storia');
  useTrackView(story ? { key: `story:${story.id}`, type: 'story', title: story.title, subtitle: formatPassage(story.passage), href: `/storie/${story.id}` } : null, 'read');
  const sourceId = `story:${id}`;
  const active = useActiveSegment(sourceId);

  if (!story)
    return (
      <>
        <TopBar title="Storie" back="/storie" />
        <Page>
          <NotFoundBlock what="Storia" />
        </Page>
      </>
    );

  const idx = STORIES.findIndex((s) => s.id === story.id);
  const prev = STORIES[idx - 1];
  const next = STORIES[idx + 1];
  const moments = MOMENTS.filter((m) => m.stories.includes(story.id));
  const videoStory = VIDEO_BY_STORY.get(story.id);
  const segments = [{ id: 'title', text: `${story.title}. ${formatPassage(story.passage)}.` }, ...story.narrative.map((b, i) => ({ id: String(i), text: blockText(b) }))];
  const fav = { key: `story:${story.id}`, type: 'story' as const, title: story.title, subtitle: formatPassage(story.passage), href: `/storie/${story.id}` };

  return (
    <>
      <TopBar title={story.title} back="/storie" actions={<FavoriteButton fav={fav} />} />
      <Page>
        <Hero scene={story.scene} eyebrow={`${story.testament === 'AT' ? 'Antico Testamento' : 'Nuovo Testamento'} · ${story.period}`} title={story.title}>
          <Link to={readerHref(story.passage)} className="mt-1 inline-block font-display text-lg font-semibold text-gold hover:underline">
            {formatPassage(story.passage)}
          </Link>
          <p className="reading mt-3">{story.summary}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {story.characters.map((c) => (
              <Link key={c} to={`/storie?per=personaggio&val=${encodeURIComponent(c)}`} className="chip">
                {c}
              </Link>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <ListenButton sourceId={sourceId} title={story.title} segments={segments} label="Ascolta il racconto" />
            <OpenInBible refOrPassage={story.passage} />
            <ShareButton compact={false} title={story.title} text={`${story.title} (${formatPassage(story.passage)})\n${story.summary}`} />
          </div>
        </Hero>

        <Section title="Il contesto">
          <Labeled title="Storico e spirituale">
            <Prose paragraphs={story.context} />
          </Labeled>
        </Section>

        <Section title="Il racconto">
          <div className="card p-5">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <SourceBadge kind="parafrasi" />
              <SourceBadge kind="bibbia" />
            </div>
            <p className="mb-4 text-xs text-muted">
              Racconto in parafrasi fedele al testo biblico. Le parti nei riquadri dorati sono citazioni testuali dalla Riveduta. Durante l'ascolto il paragrafo letto viene evidenziato.
            </p>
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
                      <SourceBadge kind="riflessione" />
                    </div>
                    <p className="reading">{k.text}</p>
                  </div>
                </VerseCard>
              ))}
            </div>
          </Section>
        )}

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

        <Section title="Per la tua vita oggi">
          <Labeled title="Applicazione">
            <Prose paragraphs={story.application} />
          </Labeled>
        </Section>

        <Section title="Versetto chiave">
          <ExplainedVerse refId={story.keyVerse} variant="hero" />
        </Section>

        <Section title="Preghiera finale" className="scroll-mt-20">
          <PrayerBlock id={`story-${story.id}`} title={`Preghiera · ${story.title}`} paragraphs={story.prayer} />
        </Section>

        <Section title="Video e audio">
          {videoStory && (
            <div className="mb-4">
              <VideoCard video={videoStory} />
              <p className="mt-2 px-1 text-xs text-muted">Video-racconto animato di La Parola: la storia e il suo messaggio spiegati in modo semplice, con voce e sottotitoli.</p>
            </div>
          )}
          {story.videos?.length ? (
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
          ) : (
            <div className="card p-5">
              <div className="flex items-start gap-3">
                <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold-bg text-gold">
                  <Video className="size-5" />
                </div>
                <div>
                  <p className="font-medium">{videoStory ? 'Video esterni: nessuno verificato' : 'Nessun video verificato collegato'}</p>
                  <p className="mt-1 text-sm text-muted">
                    Per non inserire collegamenti inventati, La Parola mostra solo video controllati uno per uno. Intanto puoi ascoltare il racconto completo con la voce del dispositivo: il testo
                    qui sopra fa da trascrizione.
                  </p>
                  <a
                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${story.title} Bibbia racconto`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-gold"
                  >
                    Cerca su YouTube <ExternalLink className="size-3.5" />
                  </a>
                  <p className="mt-1 text-[0.7rem] text-muted">Ricerca esterna: i risultati non sono verificati da La Parola.</p>
                </div>
              </div>
            </div>
          )}
        </Section>

        {moments.length > 0 && (
          <Section title="Momenti collegati">
            <div className="grid grid-cols-2 gap-3">
              {moments.map((m) => (
                <Tile key={m.id} to={`/momenti/${m.id}`} icon={m.icon} scene={m.scene} title={m.title} />
              ))}
            </div>
          </Section>
        )}

        <nav className="mt-10 grid grid-cols-2 gap-3" aria-label="Altre storie">
          {prev ? (
            <Link to={`/storie/${prev.id}`} className="card flex items-center gap-2 p-3 text-sm hover:border-gold-soft">
              <ChevronLeft className="size-4 shrink-0 text-gold" />
              <span className="truncate">{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link to={`/storie/${next.id}`} className="card flex items-center justify-end gap-2 p-3 text-right text-sm hover:border-gold-soft">
              <span className="truncate">{next.title}</span>
              <ChevronRight className="size-4 shrink-0 text-gold" />
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </Page>
    </>
  );
}

function QuoteBlock({ refId, active }: { refId: string; active: boolean }) {
  const lines = getQuoted(refId) ?? [];
  return (
    <blockquote className={`my-4 rounded-2xl border-l-4 border-gold bg-gold-bg/60 px-4 py-3 ${active ? 'tts-active' : ''}`}>
      <p className="scripture italic">
        {lines.length > 1
          ? lines.map(([n, t]) => (
              <span key={n}>
                <sup className="mr-1 font-sans text-[0.65em] font-semibold text-gold not-italic">{n}</sup>
                {t}{' '}
              </span>
            ))
          : lines[0]?.[1]}
      </p>
      <Link to={readerHref(refId)} className="mt-1 inline-block text-sm font-semibold text-gold not-italic hover:underline">
        {formatRef(refId)}
      </Link>
    </blockquote>
  );
}
