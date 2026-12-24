import { Link } from 'react-router';
import { ChevronRight, Play } from 'lucide-react';
import { SceneImage } from './SceneImage';
import { videoLength } from '@/lib/videoAudio';
import { PUBLISHED_CARTOONS, cartoonOf, clock, posterOf } from '@/lib/cartoons';
import { VIDEOS } from '@/content';
import type { SceneName, VideoStory } from '@/types/content';

const HOW_MANY = new Map<SceneName, number>();
for (const v of VIDEOS) for (const s of new Set(v.scenes.map((x) => x.scene))) HOW_MANY.set(s, (HOW_MANY.get(s) ?? 0) + 1);

/** L'ambiente che più distingue una storia: quello che si vede in meno altre storie. */
function coverScene(video: VideoStory): SceneName {
  return [...new Set(video.scenes.map((s) => s.scene))].sort((a, b) => HOW_MANY.get(a)! - HOW_MANY.get(b)!)[0];
}

/** Immagine di copertina: la locandina del cartone (o il fotogramma della singola storia), oppure il paesaggio. */
export function Cover({ video, story, className = '', eager = false }: { video: VideoStory; story?: string; className?: string; eager?: boolean }) {
  const poster = posterOf(video, story);
  return poster ? (
    <img src={poster} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" width={960} height={540} className={`absolute inset-0 h-full w-full bg-night object-cover ${className}`} />
  ) : (
    <SceneImage scene={coverScene(video)} eager={eager} className={`absolute inset-0 h-full w-full ${className}`} />
  );
}

/**
 * Anteprima di una storia in video: copertina, durata e titolo.
 * `compact`: riga orizzontale; `tile`: per griglie e file che scorrono.
 */
export function VideoCard({ video, compact = false, tile = false, className = '' }: { video: VideoStory; compact?: boolean; tile?: boolean; className?: string }) {
  const cartoon = cartoonOf(video);
  const length = cartoon ? clock(cartoon.duration) : `${videoLength(video)} min`;
  const kind = cartoon ? 'Cartone animato' : 'Racconto illustrato';
  if (compact)
    return (
      <Link to={`/video/${video.id}`} className={`card-tap flex items-center gap-3.5 p-2.5 pr-4 ${className}`}>
        <span className="relative block aspect-video w-[7.5rem] shrink-0 overflow-hidden rounded-2xl">
          <Cover video={video} />
          <span className="absolute inset-0 grid place-items-center">
            <PlayDot small />
          </span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="tinta-cartoni block text-[0.76rem] font-semibold text-tinta">
            {cartoon ? 'Cartone' : 'Illustrato'} · {length}
          </span>
          <span className="mt-0.5 block text-[0.95rem] leading-snug font-semibold">{video.title}</span>
          <span className="mt-0.5 block truncate text-[0.83rem] text-muted">{video.tagline}</span>
        </span>
      </Link>
    );
  return (
    <Link to={`/video/${video.id}`} className={`group block transition active:scale-[0.98] ${className}`}>
      <span className="relative block aspect-video overflow-hidden rounded-[1.35rem] shadow-soft">
        <Cover video={video} className="transition duration-700 group-hover:scale-105" />
        <span className="absolute inset-0 bg-gradient-to-t from-night/45 to-transparent to-45%" />
        {cartoon && (
          <span className="absolute inset-0 grid place-items-center">
            <PlayDot small={tile} />
          </span>
        )}
        <span className="absolute right-2.5 bottom-2 text-[0.75rem] font-semibold text-white [text-shadow:0_1px_4px_rgb(0_0_0/0.7)]">{length}</span>
        {!cartoon && <span className="absolute top-2 left-2 rounded-full bg-night/65 px-2.5 py-1 text-[0.68rem] leading-none font-semibold text-white backdrop-blur-sm">In arrivo</span>}
      </span>
      <span className="mt-2.5 block px-1">
        <span className={`block leading-snug font-semibold ${tile ? 'text-[0.95rem]' : 'text-[1.1rem] tracking-tight'}`}>{video.title}</span>
        <span className="mt-0.5 line-clamp-2 text-[0.83rem] leading-snug text-muted">{tile ? video.tagline : `${kind} · ${video.tagline}`}</span>
      </span>
    </Link>
  );
}

export function PlayDot({ small = false }: { small?: boolean }) {
  return (
    <span className={`grid place-items-center rounded-full bg-white/95 text-night shadow-lift ${small ? 'size-9' : 'size-14'}`}>
      <Play className={`fill-current ${small ? 'ml-0.5 size-4' : 'ml-1 size-6'}`} />
    </span>
  );
}

/** Invito alla pagina dei cartoni (Momenti). */
export function VideosPromo({ className = '' }: { className?: string }) {
  const first = PUBLISHED_CARTOONS.at(-1) ?? VIDEOS[0];
  return (
    <Link to="/video" className={`card-tap flex items-center gap-3.5 p-2.5 pr-4 ${className}`}>
      <span className="relative block aspect-video w-[7.5rem] shrink-0 overflow-hidden rounded-2xl">
        <Cover video={first} />
        <span className="absolute inset-0 grid place-items-center">
          <PlayDot small />
        </span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[0.95rem] leading-snug font-semibold">Cartoni della Bibbia</span>
        <span className="mt-0.5 block text-[0.83rem] leading-snug text-muted">Storie da guardare quando ti senti giù o senza forze</span>
      </span>
      <ChevronRight className="size-5 shrink-0 text-muted" />
    </Link>
  );
}

/** Una storia al giorno, a rotazione fra i cartoni già pronti. */
export function videoOfDay(d = new Date()): VideoStory {
  const day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);
  const list = PUBLISHED_CARTOONS.length ? PUBLISHED_CARTOONS : VIDEOS;
  return list[day % list.length];
}

/** I cartoni nella Home: quello di oggi, poi gli altri, da scorrere con un dito. */
export function CartoonRow() {
  const today = videoOfDay();
  const others = [...[...PUBLISHED_CARTOONS].reverse(), ...VIDEOS.filter((v) => !cartoonOf(v))].filter((v) => v.id !== today.id).slice(0, 9);
  return (
    <div className="fila pb-1">
      {[today, ...others].map((v, i) => (
        <VideoCard key={v.id} video={v} tile={i > 0} className={i ? 'w-[13.5rem] shrink-0' : 'w-[19rem] max-w-[82vw] shrink-0'} />
      ))}
    </div>
  );
}
