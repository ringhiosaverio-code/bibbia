import { Link } from 'react-router';
import { ChevronRight, MonitorPlay, Play } from 'lucide-react';
import { SceneArt } from './SceneArt';
import { videoLength } from '@/lib/videoAudio';
import { PUBLISHED_CARTOONS, cartoonOf, clock } from '@/lib/cartoons';
import { VIDEOS, VIDEO_THEMES } from '@/content';
import { Section, SeeAll } from '@/components/ui/primitives';
import type { SceneName, VideoStory, VideoTheme } from '@/types/content';

/** Immagine di copertina: la locandina del cartone, oppure l'illustrazione della prima scena. */
function Cover({ video, className = '' }: { video: VideoStory; className?: string }) {
  const c = cartoonOf(video);
  return c ? (
    <img src={c.poster} alt="" loading="lazy" decoding="async" width={960} height={540} className={`absolute inset-0 h-full w-full bg-night object-cover ${className}`} />
  ) : (
    <SceneArt scene={video.scenes[0].scene} className={`absolute inset-0 h-full w-full ${className}`} />
  );
}

/**
 * Anteprima di un video-racconto: illustrazione, pulsante play, durata e titolo.
 * `compact`: riga orizzontale; `tile`: scheda piccola per le griglie a due colonne su telefono.
 */
export function VideoCard({ video, compact = false, tile = false }: { video: VideoStory; compact?: boolean; tile?: boolean }) {
  const cartoon = cartoonOf(video);
  const length = cartoon ? clock(cartoon.duration) : `circa ${videoLength(video)} min`;
  if (compact)
    return (
      <Link to={`/video/${video.id}`} className="card flex items-center gap-3 overflow-hidden p-2 pr-3 transition hover:border-gold-soft">
        <div className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-xl">
          <Cover video={video} />
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid size-8 place-items-center rounded-full bg-white/90 text-night shadow">
              <Play className="ml-0.5 size-4 fill-current" />
            </span>
          </span>
        </div>
        <div className="min-w-0">
          <p className="text-[0.68rem] font-semibold tracking-wide text-gold uppercase">
            {cartoon ? 'Cartone' : 'Video'} · {length}
          </p>
          <p className="font-medium leading-snug">{video.title}</p>
          <p className="truncate text-sm text-muted">{video.tagline}</p>
        </div>
      </Link>
    );
  return (
    <Link to={`/video/${video.id}`} className="card group block overflow-hidden transition hover:border-gold-soft">
      <div className="relative aspect-video overflow-hidden">
        <Cover video={video} className="transition duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />
        <span
          className={`absolute top-1/2 left-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-night shadow-soft transition group-hover:scale-105 ${tile ? 'size-10 sm:size-14' : 'size-14'}`}
        >
          <Play className={`fill-current ${tile ? 'ml-0.5 size-4 sm:ml-1 sm:size-6' : 'ml-1 size-6'}`} />
        </span>
        <span className="absolute right-2 bottom-2 rounded-md bg-black/60 px-1.5 py-0.5 text-[0.72rem] font-medium text-white">{length}</span>
        {cartoon && <span className="absolute top-2 left-2 rounded-md bg-gold px-1.5 py-0.5 text-[0.68rem] font-semibold tracking-wide text-night uppercase">Cartone</span>}
      </div>
      {tile ? (
        <div className="p-3 sm:p-4">
          <p className="font-display text-[1.05rem] leading-tight font-semibold sm:text-xl">{video.title}</p>
          <p className="mt-1 text-[0.8rem] leading-snug text-muted sm:text-sm">{video.tagline}</p>
        </div>
      ) : (
        <div className="p-4">
          <p className="eyebrow mb-1">{video.tagline}</p>
          <p className="font-display text-xl leading-tight font-semibold">{video.title}</p>
        </div>
      )}
    </Link>
  );
}

/** Invito alla pagina dei video-racconti (Home, Momenti). */
export function VideosPromo({ className = '' }: { className?: string }) {
  return (
    <Link to="/video" className={`card flex items-center gap-3 overflow-hidden p-2 pr-3 transition hover:border-gold-soft ${className}`}>
      <div className="relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-2xl">
        {PUBLISHED_CARTOONS[0] ? <Cover video={PUBLISHED_CARTOONS[0]} /> : <SceneArt scene="cave" className="absolute inset-0 h-full w-full" />}
        <span className="absolute inset-0 grid place-items-center">
          <span className="grid size-9 place-items-center rounded-full bg-white/90 text-night shadow">
            <Play className="ml-0.5 size-4 fill-current" />
          </span>
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="eyebrow">Cartoni e video-racconti</p>
        <p className="font-display text-lg leading-tight font-semibold">Quando ti senti solo, senza forze o in difficoltà</p>
        <p className="text-sm text-muted">{VIDEOS.length} storie bibliche spiegate in modo semplice</p>
      </div>
      <ChevronRight className="size-5 shrink-0 text-muted" />
    </Link>
  );
}

/** Il video-racconto del giorno: cambia ogni giorno e li propone tutti, a rotazione. */
export function videoOfDay(d = new Date()) {
  const day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);
  return VIDEOS[day % VIDEOS.length];
}

const THEME_SCENE: Record<VideoTheme, SceneName> = { solitudine: 'broom', motivazione: 'shore', difficolta: 'redsea', insicurezza: 'chariots' };

/** Sezione dedicata ai video-racconti nella Home: video del giorno e i quattro gruppi. */
export function VideosSection({ className = '' }: { className?: string }) {
  const today = videoOfDay();
  return (
    <Section id="video-racconti" eyebrow={`Video-racconti · ${VIDEOS.length} storie`} title="Storie bibliche in video" action={<SeeAll to="/video" label="Tutti" />} className={className}>
      <p className="-mt-1 mb-3 px-1 text-sm text-muted">Le storie della Bibbia spiegate in modo semplice, per ritrovare fiducia quando ti senti solo, senza forze, in difficoltà o insicuro.</p>
      <p className="mb-2 flex items-center gap-1.5 px-1 text-sm font-medium text-ink-soft">
        <MonitorPlay className="size-4 text-gold" />
        Il video di oggi
      </p>
      <VideoCard video={today} />
      <div className="mt-3 grid grid-cols-2 gap-2.5">
        {VIDEO_THEMES.map((t) => (
          <Link key={t.id} to={`/video#tema-${t.id}`} className="card group relative block aspect-[16/10] overflow-hidden transition hover:border-gold-soft">
            <SceneArt scene={THEME_SCENE[t.id]} className="absolute inset-0 h-full w-full transition duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-3 text-white">
              <p className="text-[0.68rem] font-semibold tracking-wide uppercase opacity-85">{VIDEOS.filter((v) => v.theme === t.id).length} video</p>
              <p className="font-display text-[1.05rem] leading-tight font-semibold">{t.title}</p>
            </div>
          </Link>
        ))}
      </div>
      <Link to="/video" className="btn-gold mt-3 w-full">
        Guarda tutti i {VIDEOS.length} video-racconti
        <ChevronRight className="size-4" />
      </Link>
    </Section>
  );
}
