import { ContentIcon } from '@/components/ContentIcon';
import type { Queue, Track } from '@/lib/audiobook';

const TINTS: Record<string, [string, string]> = {
  tutto: ['#8a6a2f', '#2b2244'],
  preghiere: ['#51469a', '#1f2156'],
  racconti: ['#a0602c', '#3f2013'],
  bibbia: ['#31765f', '#10343a'],
};

/** colori della copertina (e dello sfondo del lettore) secondo la sezione */
export const tint = (section?: string) => TINTS[section ?? 'tutto'] ?? TINTS.tutto;

/** La copertina del brano: il fotogramma del cartone, altrimenti un colore con il simbolo della raccolta. */
export function Cover({ track, queue, small }: { track: Track; queue: Queue; small?: boolean }) {
  const box = small ? 'size-11 shrink-0 rounded-lg' : 'aspect-square w-full rounded-3xl shadow-2xl';
  if (track.cover) {
    const src = small ? track.cover.replace('/cartoni/', '/cartoni/mini/').replace('.jpg', '.webp') : track.cover;
    return <img src={src} alt="" draggable={false} className={`${box} object-cover`} />;
  }
  const [a, b] = tint(queue.section);
  return (
    <span aria-hidden className={`${box} relative grid place-items-center overflow-hidden`} style={{ background: `linear-gradient(150deg, ${a}, ${b})` }}>
      {small ? (
        <ContentIcon name={queue.icon ?? 'star'} className="size-5 text-white/90" />
      ) : (
        <>
          <span className="absolute -top-1/4 -right-1/4 size-3/4 rounded-full bg-white/10 blur-2xl" />
          <ContentIcon name={queue.icon ?? 'star'} className="size-2/5 text-white/90 drop-shadow-lg" />
          <span className="absolute inset-x-5 bottom-4 text-center font-display text-lg leading-tight text-white/85">{queue.title}</span>
        </>
      )}
    </span>
  );
}
