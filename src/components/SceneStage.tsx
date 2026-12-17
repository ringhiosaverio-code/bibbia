import { useLayoutEffect, useRef, type CSSProperties, type Ref } from 'react';
import type { SceneName, VideoSceneKind } from '@/types/content';
import { frameAt, project, viewBoxOf, SCENE_H, SCENE_W, type Frame, type Plan } from '@/lib/camera';
import { SceneArt } from './SceneArt';
import { SceneLight } from './CineFX';
import { SCENE_LIGHT } from './sceneLight';

export type CamStyle = 'cine' | 'soft' | 'still';

/**
 * Una scena del video "a strati", mossa dalla regia (src/lib/camera.ts):
 *  - sfondo (disegno della scena e ambiente), sfocato nei primi piani (profondità di campo);
 *  - personaggi, sempre a fuoco;
 *  - primo piano (erba, sassi…) fuori fuoco, che scorre più veloce dello sfondo (parallasse);
 *  - luce della scena, che segue la posizione della fonte di luce nell'inquadratura.
 * L'inquadratura cambia a ogni fotogramma senza passare da React: `register` riceve la funzione che la
 * aggiorna al tempo della scena (secondi), chiamata dall'orologio del lettore o dalla registrazione MP4.
 */
export function SceneStage({
  scene,
  cast,
  kind,
  plan,
  dur,
  off,
  camStyle,
  depth,
  index,
  register,
}: {
  scene: SceneName;
  cast?: string;
  kind: VideoSceneKind;
  plan: Plan;
  dur: number;
  off: number;
  camStyle: CamStyle;
  /** profondità di campo e primo piano (video cinematografico) */
  depth: boolean;
  index: number;
  register: (index: number, apply: (sec: number) => void) => () => void;
}) {
  const setRef = useRef<SVGSVGElement>(null);
  const castRef = useRef<SVGSVGElement>(null);
  const fgRef = useRef<SVGSVGElement>(null);
  const lightRef = useRef<HTMLDivElement>(null);
  const terrain = depth ? TERRAIN[scene] : undefined;
  const f0 = frameAt(plan, off, dur, camStyle);

  useLayoutEffect(() => {
    const L = SCENE_LIGHT[scene];
    let lastBlur = -1;
    let lastFg = '';
    const apply = (sec: number) => {
      const f = frameAt(plan, sec, dur, camStyle);
      const vb = viewBoxOf(f);
      setRef.current?.setAttribute('viewBox', vb);
      castRef.current?.setAttribute('viewBox', vb);
      if (lightRef.current) {
        const [px, py] = project(f, L.x, L.y);
        lightRef.current.style.setProperty('--lx', `${(px * 100).toFixed(2)}%`);
        lightRef.current.style.setProperty('--ly', `${(py * 100).toFixed(2)}%`);
      }
      if (depth && setRef.current) {
        const b = dofBlur(f.z);
        if (Math.abs(b - lastBlur) > 0.004) {
          setRef.current.style.filter = b > 0.01 ? `blur(${b.toFixed(3)}cqw)` : '';
          lastBlur = b;
        }
      }
      if (fgRef.current) {
        const g = fgFrame(f);
        const op = Math.max(0, Math.min(1, (2.2 - f.z) / 0.6));
        fgRef.current.setAttribute('viewBox', viewBoxOf(g));
        const o = op.toFixed(2);
        if (o !== lastFg) {
          fgRef.current.style.opacity = o;
          lastFg = o;
        }
      }
    };
    apply(off);
    return register(index, apply);
  }, [plan, dur, camStyle, depth, scene, off, index, register]);

  const vb = viewBoxOf(f0);
  return (
    <>
      <SceneArt scene={scene} cast={cast} animated part="set" viewBox={vb} svgRef={setRef} className="absolute inset-0 block h-full w-full" />
      {cast && <SceneArt scene={scene} cast={cast} animated part="cast" viewBox={vb} svgRef={castRef} className="absolute inset-0 block h-full w-full" />}
      {terrain && <Foreground terrain={terrain} svgRef={fgRef} frame={f0} />}
      <SceneLight scene={scene} kind={kind} rootRef={lightRef} />
    </>
  );
}

/** sfocatura dello sfondo (in cqw, cioè % della larghezza del video) secondo l'ingrandimento */
export function dofBlur(z: number): number {
  return Math.max(0, Math.min(0.3, (z - 1.9) * 0.16));
}

/** il primo piano è più vicino: si sposta di più quando la camera si muove, ma cresce meno nello zoom */
function fgFrame(f: Frame): Frame {
  const z = 1 + (f.z - 1) * 0.45;
  return { x: SCENE_W / 2 + (f.x - SCENE_W / 2) * 1.6, y: SCENE_H / 2 + (f.y - SCENE_H / 2) * 1.15 + 6, z };
}

type Terrain = 'grass' | 'dry' | 'night' | 'sand';

const TERRAIN: Partial<Record<SceneName, Terrain>> = {
  mountain: 'grass',
  olive: 'grass',
  garden: 'grass',
  field: 'grass',
  river: 'grass',
  flock: 'grass',
  sycamore: 'grass',
  pool: 'grass',
  loaves: 'grass',
  well: 'grass',
  winepress: 'grass',
  rainbow: 'grass',
  manna: 'dry',
  path: 'dry',
  desert: 'dry',
  cross: 'dry',
  tomb: 'dry',
  broom: 'dry',
  valley: 'dry',
  egypt: 'dry',
  walls: 'dry',
  bones: 'dry',
  ruins: 'dry',
  moriah: 'dry',
  rephidim: 'dry',
  jericho: 'dry',
  bush: 'dry',
  dawn: 'dry',
  ashes: 'dry',
  night: 'night',
  star: 'night',
  shepherds: 'night',
  gethsemane: 'night',
  jabbok: 'night',
  tent: 'night',
  redshore: 'night',
  torches: 'night',
  shore: 'sand',
};

const COLORS: Record<Terrain, [string, string, string]> = {
  grass: ['#2f3d24', '#3d4d2c', '#4a3a28'],
  dry: ['#5a4630', '#6e5638', '#3e3022'],
  night: ['#0c1020', '#141a2c', '#0a0c16'],
  sand: ['#8a6a44', '#a07c50', '#6a5034'],
};

/** primo piano fuori fuoco: ciuffi d'erba, sassi e arbusti ai lati bassi dell'inquadratura */
function Foreground({ terrain, svgRef, frame }: { terrain: Terrain; svgRef: Ref<SVGSVGElement>; frame: Frame }) {
  const [a, b, rock] = COLORS[terrain];
  const tuft = (x: number, s: number, c: string, k: number) => (
    <path
      key={`t${k}`}
      d={`M${x} 232 C ${x - 3 * s} ${222 - 10 * s} ${x - 9 * s} ${214 - 18 * s} ${x - 14 * s} ${206 - 26 * s} C ${x - 6 * s} ${214 - 16 * s} ${x - 1 * s} ${222 - 8 * s} ${x + 2 * s} 232 Z M${x + 3 * s} 232 C ${x + 4 * s} ${220 - 14 * s} ${x + 7 * s} ${210 - 26 * s} ${x + 4 * s} ${198 - 34 * s} C ${x + 10 * s} ${210 - 24 * s} ${x + 9 * s} ${222 - 12 * s} ${x + 8 * s} 232 Z M${x + 9 * s} 232 C ${x + 13 * s} ${222 - 8 * s} ${x + 20 * s} ${214 - 14 * s} ${x + 27 * s} ${208 - 18 * s} C ${x + 19 * s} ${216 - 10 * s} ${x + 15 * s} ${224 - 4 * s} ${x + 13 * s} 232 Z`}
      fill={c}
    />
  );
  const shape = (x: number, s: number, k: number) =>
    terrain === 'sand' ? (
      <ellipse key={`r${k}`} cx={x} cy={234} rx={34 * s} ry={14 * s} fill={rock} />
    ) : (
      <path key={`r${k}`} d={`M${x - 30 * s} 236 C ${x - 26 * s} ${222 - 6 * s} ${x - 8 * s} ${214 - 8 * s} ${x + 6 * s} ${216 - 6 * s} C ${x + 22 * s} ${218 - 4 * s} ${x + 30 * s} ${228 - 2 * s} ${x + 32 * s} 236 Z`} fill={rock} />
    );
  const left = [shape(-6, 1.3, 0), tuft(-30, 1.5, a, 1), tuft(6, 1.15, b, 2), tuft(34, 0.8, a, 3)];
  const right = [shape(420, 1.1, 4), tuft(386, 1.2, b, 5), tuft(414, 1.5, a, 6), tuft(440, 1, b, 7)];
  return (
    <svg
      ref={svgRef}
      viewBox={viewBoxOf(fgFrame(frame))}
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 block h-full w-full"
      style={{ filter: 'blur(0.42cqw)', opacity: Math.max(0, Math.min(1, (2.2 - frame.z) / 0.6)) } as CSSProperties}
      aria-hidden="true"
    >
      <g opacity={terrain === 'night' ? 0.95 : 0.9}>
        {left}
        {right}
      </g>
    </svg>
  );
}
