import { Link } from 'react-router';
import { ChevronRight, Play } from 'lucide-react';
import { SceneArt } from './SceneArt';
import { videoMinutes } from '@/lib/video';
import { VIDEOS } from '@/content';
import type { VideoStory } from '@/types/content';

/**
 * Anteprima di un video-racconto: illustrazione, pulsante play, durata e titolo.
 * `compact`: riga orizzontale; `tile`: scheda piccola per le griglie a due colonne su telefono.
 */
export function VideoCard({ video, compact = false, tile = false }: { video: VideoStory; compact?: boolean; tile?: boolean }) {
  const minutes = videoMinutes(video);
  if (compact)
    return (
      <Link to={`/video/${video.id}`} className="card flex items-center gap-3 overflow-hidden p-2 pr-3 transition hover:border-gold-soft">
        <div className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-xl">
          <SceneArt scene={video.scenes[0].scene} className="absolute inset-0 h-full w-full" />
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid size-8 place-items-center rounded-full bg-white/90 text-night shadow">
              <Play className="ml-0.5 size-4 fill-current" />
            </span>
          </span>
        </div>
        <div className="min-w-0">
          <p className="text-[0.68rem] font-semibold tracking-wide text-gold uppercase">Video · circa {minutes} min</p>
          <p className="font-medium leading-snug">{video.title}</p>
          <p className="truncate text-sm text-muted">{video.tagline}</p>
        </div>
      </Link>
    );
  return (
    <Link to={`/video/${video.id}`} className="card group block overflow-hidden transition hover:border-gold-soft">
      <div className="relative aspect-video overflow-hidden">
        <SceneArt scene={video.scenes[0].scene} className="absolute inset-0 h-full w-full transition duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />
        <span
          className={`absolute top-1/2 left-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-night shadow-soft transition group-hover:scale-105 ${tile ? 'size-10 sm:size-14' : 'size-14'}`}
        >
          <Play className={`fill-current ${tile ? 'ml-0.5 size-4 sm:ml-1 sm:size-6' : 'ml-1 size-6'}`} />
        </span>
        <span className="absolute right-2 bottom-2 rounded-md bg-black/60 px-1.5 py-0.5 text-[0.72rem] font-medium text-white">circa {minutes} min</span>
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
        <SceneArt scene="cave" className="absolute inset-0 h-full w-full" />
        <span className="absolute inset-0 grid place-items-center">
          <span className="grid size-9 place-items-center rounded-full bg-white/90 text-night shadow">
            <Play className="ml-0.5 size-4 fill-current" />
          </span>
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="eyebrow">Video-racconti</p>
        <p className="font-display text-lg leading-tight font-semibold">Quando ti senti solo, senza forze o in difficoltà</p>
        <p className="text-sm text-muted">{VIDEOS.length} storie bibliche spiegate in modo semplice</p>
      </div>
      <ChevronRight className="size-5 shrink-0 text-muted" />
    </Link>
  );
}
