import type { SceneName } from '@/types/content';

/**
 * Luce di ogni scena per gli effetti cinematografici del lettore (CineFX):
 * posizione della fonte di luce nel disegno (viewBox 400×220), atmosfera, raggi e particelle.
 */
export type Mood = 'dawn' | 'day' | 'golden' | 'dusk' | 'night' | 'storm' | 'interior' | 'fire' | 'holy' | 'deep';
export type Motes = 'dust' | 'embers' | 'rain' | 'bubbles' | 'sparkles' | 'spray';

export interface SceneLight {
  /** fonte di luce (unità del disegno 400×220) */
  x: number;
  y: number;
  mood: Mood;
  /** intensità dei raggi di luce 0–1 (0 = niente raggi) */
  rays?: number;
  motes?: Motes;
  /** lampi (tempesta) */
  flash?: boolean;
  /** colore della luce */
  color?: string;
}

const WARM = '255 236 196';
const GOLD = '255 214 150';
const FIRE = '255 170 80';
const MOON = '214 226 255';

export const SCENE_LIGHT: Record<SceneName, SceneLight> = {
  dawn: { x: 200, y: 150, mood: 'dawn', rays: 0.9, color: GOLD },
  night: { x: 304, y: 52, mood: 'night', color: MOON },
  sea: { x: 300, y: 90, mood: 'day', rays: 0.45, color: WARM },
  storm: { x: 230, y: 40, mood: 'storm', motes: 'rain', flash: true, color: MOON },
  mountain: { x: 90, y: 60, mood: 'day', rays: 0.5, color: WARM },
  path: { x: 210, y: 105, mood: 'golden', rays: 0.7, motes: 'dust', color: GOLD },
  olive: { x: 200, y: 110, mood: 'day', rays: 0.4, color: WARM },
  dove: { x: 200, y: 100, mood: 'holy', rays: 0.6, motes: 'sparkles', color: WARM },
  lamp: { x: 234, y: 110, mood: 'interior', motes: 'dust', color: GOLD },
  rainbow: { x: 330, y: 40, mood: 'day', rays: 0.5, color: WARM },
  desert: { x: 300, y: 66, mood: 'golden', rays: 0.5, motes: 'dust', color: GOLD },
  city: { x: 120, y: 96, mood: 'golden', rays: 0.6, color: GOLD },
  garden: { x: 110, y: 60, mood: 'day', rays: 0.5, motes: 'dust', color: WARM },
  well: { x: 320, y: 60, mood: 'golden', rays: 0.45, color: GOLD },
  cross: { x: 200, y: 80, mood: 'dusk', rays: 0.55, color: GOLD },
  tomb: { x: 300, y: 120, mood: 'dawn', rays: 1, motes: 'sparkles', color: GOLD },
  fire: { x: 200, y: 120, mood: 'fire', rays: 0.4, motes: 'embers', color: FIRE },
  field: { x: 90, y: 70, mood: 'golden', rays: 0.55, motes: 'dust', color: GOLD },
  star: { x: 250, y: 50, mood: 'night', rays: 0.8, motes: 'sparkles', color: WARM },
  river: { x: 300, y: 60, mood: 'day', rays: 0.45, color: WARM },
  cave: { x: 200, y: 176, mood: 'dusk', color: GOLD },
  broom: { x: 320, y: 60, mood: 'golden', rays: 0.5, motes: 'dust', color: GOLD },
  bush: { x: 200, y: 128, mood: 'fire', rays: 0.8, motes: 'embers', color: FIRE },
  flock: { x: 90, y: 56, mood: 'day', rays: 0.5, color: WARM },
  valley: { x: 200, y: 70, mood: 'day', rays: 0.6, motes: 'dust', color: WARM },
  prison: { x: 250, y: 60, mood: 'interior', rays: 0.7, motes: 'dust', color: WARM },
  egypt: { x: 110, y: 70, mood: 'golden', rays: 0.55, motes: 'dust', color: GOLD },
  winepress: { x: 320, y: 50, mood: 'day', rays: 0.4, color: WARM },
  torches: { x: 200, y: 150, mood: 'night', motes: 'embers', color: FIRE },
  walls: { x: 200, y: 92, mood: 'golden', rays: 0.7, motes: 'dust', color: GOLD },
  sycamore: { x: 100, y: 64, mood: 'day', rays: 0.5, color: WARM },
  palace: { x: 200, y: 130, mood: 'interior', color: GOLD },
  tent: { x: 150, y: 170, mood: 'night', motes: 'embers', color: FIRE },
  house: { x: 110, y: 124, mood: 'dusk', rays: 0.5, color: FIRE },
  ashes: { x: 200, y: 180, mood: 'storm', color: FIRE },
  shore: { x: 90, y: 112, mood: 'dawn', rays: 0.8, color: GOLD },
  courtyard: { x: 200, y: 170, mood: 'night', motes: 'embers', color: FIRE },
  ladder: { x: 306, y: 26, mood: 'holy', rays: 0.9, motes: 'sparkles', color: WARM },
  bones: { x: 200, y: 70, mood: 'day', rays: 0.6, motes: 'dust', color: WARM },
  pool: { x: 200, y: 60, mood: 'day', rays: 0.5, color: WARM },
  lions: { x: 200, y: 8, mood: 'interior', rays: 0.9, motes: 'dust', color: WARM },
  furnace: { x: 200, y: 160, mood: 'fire', rays: 0.5, motes: 'embers', color: FIRE },
  temple: { x: 200, y: 160, mood: 'interior', motes: 'dust', color: GOLD },
  ruins: { x: 300, y: 76, mood: 'golden', rays: 0.5, motes: 'dust', color: GOLD },
  gethsemane: { x: 322, y: 46, mood: 'night', rays: 0.3, color: MOON },
  touch: { x: 201, y: 143, mood: 'holy', rays: 0.6, motes: 'sparkles', color: WARM },
  waves: { x: 252, y: 128, mood: 'night', rays: 0.45, motes: 'spray', color: WARM },
  deep: { x: 200, y: 0, mood: 'deep', rays: 0.8, motes: 'bubbles', color: '210 240 255' },
  chariots: { x: 200, y: 96, mood: 'holy', rays: 1, motes: 'embers', color: FIRE },
  redsea: { x: 200, y: 92, mood: 'holy', rays: 0.9, motes: 'spray', color: WARM },
  loaves: { x: 320, y: 60, mood: 'golden', rays: 0.5, color: GOLD },
  jar: { x: 200, y: 160, mood: 'interior', motes: 'dust', color: GOLD },
  table: { x: 200, y: 120, mood: 'interior', motes: 'dust', color: GOLD },
  ark: { x: 300, y: 70, mood: 'day', rays: 0.7, color: WARM },
  redshore: { x: 92, y: 46, mood: 'night', motes: 'embers', color: MOON },
  stable: { x: 160, y: 170, mood: 'interior', rays: 0.5, motes: 'dust', color: GOLD },
  shepherds: { x: 200, y: 60, mood: 'night', color: MOON },
  moriah: { x: 250, y: 40, mood: 'holy', rays: 0.8, motes: 'dust', color: WARM },
  jabbok: { x: 320, y: 40, mood: 'night', color: MOON },
  manna: { x: 90, y: 124, mood: 'dawn', rays: 0.7, motes: 'sparkles', color: GOLD },
  rephidim: { x: 320, y: 92, mood: 'golden', rays: 0.6, motes: 'dust', color: FIRE },
  sanctuary: { x: 340, y: 140, mood: 'interior', rays: 0.3, motes: 'dust', color: GOLD },
  jericho: { x: 90, y: 70, mood: 'day', rays: 0.5, motes: 'dust', color: WARM },
  roof: { x: 200, y: 20, mood: 'interior', rays: 0.9, motes: 'dust', color: WARM },
  upperroom: { x: 200, y: 150, mood: 'interior', motes: 'dust', color: GOLD },
};
