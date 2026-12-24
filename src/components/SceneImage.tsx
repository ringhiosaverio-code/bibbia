import type { SceneName } from '@/types/content';

/** I paesaggi dell'app: fotogrammi creati con lo stesso motore 3D dei cartoni (studio/serie/sfondi.py). */
export const sceneSrc = (name: SceneName | `cielo-${SkyName}`) => `${import.meta.env.BASE_URL}scene/${name}.webp`;

export type SkyName = 'alba' | 'giorno' | 'tramonto' | 'notte' | 'natale';

/** Il cielo della Home segue l'ora; nelle notti di Natale c'è la stella. */
export function skyNow(d = new Date(), christmas = false): SkyName {
  const h = d.getHours() + d.getMinutes() / 60;
  if (h >= 5 && h < 9) return 'alba';
  if (h >= 9 && h < 16.5) return 'giorno';
  if (h >= 16.5 && h < 20) return 'tramonto';
  return christmas ? 'natale' : 'notte';
}

export function SceneImage({ scene, className = '', eager = false }: { scene: SceneName; className?: string; eager?: boolean }) {
  return <img src={sceneSrc(scene)} alt="" width={960} height={540} loading={eager ? 'eager' : 'lazy'} decoding="async" className={`bg-bg-soft object-cover ${className}`} />;
}
