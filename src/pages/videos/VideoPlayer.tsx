import { lazy, Suspense, use, useState } from 'react';
import { Link, useParams } from 'react-router';
import { BookOpen, ChevronRight, Info, LifeBuoy, ListVideo } from 'lucide-react';
import { TopBar, Page } from '@/components/layout/TopBar';
import { NotFoundBlock } from '@/components/blocks';
import { FavoriteButton } from '@/components/FavoriteButton';
import { ShareButton } from '@/components/ShareSheet';
import { VideoCard } from '@/components/VideoCard';
import { RowLink, Section, SourceBadge } from '@/components/ui/primitives';
import { MOMENT_BY_ID, STORY_BY_ID, VIDEOS, VIDEO_BY_ID } from '@/content';
import { loadVideos } from '@/content/loadVideos';
import { formatPassage, readerHref } from '@/lib/bible/reference';
import { useTitle, useTrackView } from '@/lib/hooks';
import { lowerFirst } from '@/lib/text';
import type { VideoLight } from '@/types/content';
import { VideoShare } from './VideoShare';
import { CartoonPlayer } from './CartoonPlayer';
import { CARTOON_CATEGORIES, CARTOON_STATUS_LABEL, cartoonInfo, cartoonOf, cartoonStatus, characterName, clock, relatedVideos } from '@/lib/cartoons';

const IllustratedPlayer = lazy(async () => ({ default: (await import('./IllustratedPlayer')).IllustratedPlayer }));

function Illustrated({ video }: { video: VideoLight }) {
  return (
    <Suspense fallback={<div className="skeleton aspect-video w-full rounded-3xl" />}>
      <IllustratedPlayer id={video.id} />
    </Suspense>
  );
}

/** La spiegazione a parole: le riflessioni che il video racconta, da rileggere con calma. */
function Spiegazione({ id, insegnamento }: { id: string; insegnamento?: string }) {
  const video = use(loadVideos()).get(id);
  const testi = video?.scenes.flatMap((s) => (s.kind === 'message' && s.text ? [s.text] : [])) ?? [];
  if (!testi.length && !insegnamento) return null;
  return (
    <section className="card mt-5 p-4" aria-label="La spiegazione">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="title-display text-[1.05rem]">La spiegazione</h2>
        <SourceBadge kind="riflessione" />
      </div>
      {testi.map((x) => (
        <p key={x} className="reading mt-2">
          {x}
        </p>
      ))}
      {insegnamento && <p className="mt-3 border-l-2 border-gold pl-3 text-[0.95rem] font-semibold">{insegnamento}</p>}
    </section>
  );
}

/** Il video-racconto disegnato resta a disposizione sotto al cartone; si prepara solo quando qualcuno lo apre. */
function IllustratedVersion({ video }: { video: VideoLight }) {
  const [open, setOpen] = useState(false);
  return (
    <Section title="Versione illustrata e solo audio">
      <details className="card overflow-hidden" onToggle={(e) => setOpen(e.currentTarget.open)} data-testid="versione-illustrata">
        <summary className="cursor-pointer px-4 py-3.5 text-sm text-ink-soft">La stessa storia con disegni animati e narrazione: si può ascoltare anche a schermo bloccato.</summary>
        <div className="px-3 pb-4">{open && <Illustrated video={video} />}</div>
      </details>
    </Section>
  );
}

export function VideoPage() {
  const { id = '' } = useParams();
  const video = VIDEO_BY_ID.get(id);
  useTitle(video?.title ?? 'Video-racconto');
  useTrackView(video ? { key: `video:${video.id}`, type: 'video', title: video.title, subtitle: video.tagline, href: `/video/${video.id}` } : null, 'read');

  if (!video)
    return (
      <>
        <TopBar title="Video-racconti" back="/video" />
        <Page>
          <NotFoundBlock what="Video" />
        </Page>
      </>
    );

  const story = video.storyId ? STORY_BY_ID.get(video.storyId) : undefined;
  const fav = { key: `video:${video.id}`, type: 'video' as const, title: video.title, subtitle: video.tagline, href: `/video/${video.id}` };
  const cartoon = cartoonOf(video);
  const info = cartoonInfo(video.id);
  const others = relatedVideos(video);
  // dopo un cartone si propone il cartone più vicino; se non ce n'è un altro pubblicato, nessun invito
  const next = others.find((v) => cartoonOf(v));
  const kind = cartoon ? 'Cartone animato' : 'Video-racconto';

  return (
    <>
      <TopBar
        title={kind}
        back="/video"
        actions={
          <>
            <ShareButton title={video.title} text={`${video.title}: ${lowerFirst(video.tagline)}.\nUn ${lowerFirst(kind)} da «La Parola» (${formatPassage(video.passage)})\n\n${window.location.href}`} />
            <FavoriteButton fav={fav} />
          </>
        }
      />
      <Page>
        <header className="mb-4">
          <p className="eyebrow mb-1">{video.tagline}</p>
          <h1 className="title-display text-[1.7rem] leading-[1.1]">{video.title}</h1>
          <p className="mt-1 text-sm text-muted">
            {cartoon ? `Cartone animato · ${clock(cartoon.duration)} min` : `Video-racconto animato · circa ${video.minutes} min`} · {formatPassage(video.passage)}
          </p>
        </header>

        {cartoon ? <CartoonPlayer key={`cartone-${video.id}`} video={video} cartoon={cartoon} next={next} /> : <Illustrated key={video.id} video={video} />}

        {info && (
          <div className="mt-4">
            <p className="reading">{info.about}</p>
            <h2 className="mt-4 text-[0.95rem] font-semibold">Personaggi</h2>
            <ul className="mt-1.5 flex flex-wrap gap-1.5">
              {info.characters.map((c) => (
                <li key={c} className="rounded-full bg-card-2 px-3 py-1 text-sm text-ink-soft">
                  {characterName(c)}
                </li>
              ))}
            </ul>
          </div>
        )}

        {video.care && (
          <aside className="card mt-5 flex gap-3 border-rose/40 p-4 text-sm">
            <LifeBuoy className="mt-0.5 size-5 shrink-0 text-rose" />
            <div>
              <p>{video.care}</p>
              <Link to="/info#aiuto" className="mt-1.5 inline-block font-medium text-rose">
                Numeri utili e aiuto
              </Link>
            </div>
          </aside>
        )}

        <Suspense fallback={<div className="skeleton mt-5 h-40 w-full rounded-3xl" />}>
          <Spiegazione key={video.id} id={video.id} insegnamento={info?.teaching} />
        </Suspense>

        <VideoShare video={video} />

        <Section title="Approfondisci">
          <div className="card divide-y divide-line overflow-hidden">
            {story && <RowLink to={`/storie/${story.id}`} icon={<BookOpen className="size-5" />} title="Leggi la storia completa" subtitle={story.title} />}
            <RowLink to={readerHref(video.passage)} icon={<BookOpen className="size-5" />} title="Leggi il testo nella Bibbia" subtitle={formatPassage(video.passage)} />
            <RowLink to="/video" icon={<ListVideo className="size-5" />} title="Tutti i cartoni" subtitle={`${VIDEOS.length} storie per i momenti della vita`} />
          </div>
        </Section>

        {cartoon && <IllustratedVersion key={`illustrata-${video.id}`} video={video} />}

        <aside className="card mt-5 flex gap-3 p-4 text-sm text-muted">
          <Info className="mt-0.5 size-5 shrink-0 text-accent" />
          {cartoon ? (
            <p>
              Cartone animato originale dell'app: personaggi, ambienti, animazioni e musica sono creati apposta; le voci sono sintetiche (non sono persone reali). Le frasi dette dai personaggi sono parole della Bibbia (Riveduta); il racconto della narratrice
              è una parafrasi, la riflessione e la preghiera sono originali. Volti, abiti e luoghi sono una ricostruzione: la Bibbia raramente li descrive.
            </p>
          ) : (
            <p>
              Video-racconto creato dall'app: disegni, animazioni e regia originali, musica e suoni d'ambiente composti dall'app, sottotitoli e narrazione registrata con una voce sintetica italiana (non è una persona reale). Solo le scene «Testo biblico
              · Riveduta» sono citazioni della Bibbia; il resto è racconto semplice, riflessione o preghiera. Le animazioni sono illustrative: i fatti sono quelli raccontati dalla voce. Il cartone animato di questa storia: {lowerFirst(CARTOON_STATUS_LABEL[cartoonStatus(video)])}.
            </p>
          )}
        </aside>

        <Section title="Per questi momenti">
          <div className="flex flex-wrap gap-2">
            {video.moments.map((m) => {
              const moment = MOMENT_BY_ID.get(m);
              return moment ? (
                <Link key={m} to={`/momenti/${m}`} className="chip">
                  {moment.title}
                </Link>
              ) : null;
            })}
            {info &&
              CARTOON_CATEGORIES.filter((c) => info.categories.includes(c.id)).map((c) => (
                <Link key={c.id} to={`/video?categoria=${c.id}`} className="chip">
                  {c.title}
                </Link>
              ))}
          </div>
        </Section>

        <Section title="Episodi collegati">
          <div className="grid gap-3">
            {others.map((v) => (
              <VideoCard key={v.id} video={v} compact />
            ))}
          </div>
          <Link to="/video" className="mt-3 inline-flex items-center gap-1 px-1 text-sm font-medium text-accent">
            Tutte le {VIDEOS.length} storie in video <ChevronRight className="size-4" />
          </Link>
        </Section>
      </Page>
    </>
  );
}
