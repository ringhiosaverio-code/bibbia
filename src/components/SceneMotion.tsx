import type { CSSProperties, ReactNode } from 'react';
import type { SceneName } from '@/types/content';

/**
 * Movimenti "d'ambiente" disegnati sopra le scene nel lettore video: nuvole che passano, uccelli,
 * pioggia e lampi, scintille, bolle, pulviscolo nella luce, stelle cadenti, viandanti in cammino.
 * Sono elementi decorativi: non aggiungono fatti al racconto. Stesso sistema di coordinate (400×220)
 * di SceneArt; le animazioni sono definite in index.css (classi a-*, attive solo con .scene-anim).
 */

const v = (o: Record<string, string | number>) => o as CSSProperties;
/** Pseudo-casuale deterministico: le scene restano identiche a ogni visione. */
const rnd = (i: number, s = 1) => {
  const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

type P = [number, number];

function Clouds({ at, color = '#ffffff', op = 0.7 }: { at: [number, number, number][]; color?: string; op?: number }) {
  return (
    <g fill={color} opacity={op}>
      {at.map(([x, y, s], i) => (
        <g
          key={i}
          className="a a-drift"
          style={v({
            '--d': `${-i * 7 - 3}s`,
            animationDuration: `${18 + i * 7}s`,
          })}
        >
          <g transform={`translate(${x} ${y}) scale(${s})`}>
            <ellipse cx="0" cy="0" rx="28" ry="8" />
            <ellipse cx="-10" cy="-5" rx="13" ry="7" />
            <ellipse cx="9" cy="-6" rx="15" ry="8.5" />
          </g>
        </g>
      ))}
    </g>
  );
}

/** Uno stormo che attraversa il cielo. d sceglie il punto di partenza (in secondi sul ciclo di 26 s). */
function Birds({ y = 50, n = 3, color = '#5a4a40', d = -6, left = false, size = 1 }: { y?: number; n?: number; color?: string; d?: number; left?: boolean; size?: number }) {
  return (
    <g className={`a ${left ? 'a-cross-l' : 'a-cross'}`} style={v({ '--d': `${d}s` })}>
      <g stroke={color} strokeWidth={1.5 / size} fill="none" strokeLinecap="round">
        {Array.from({ length: n }, (_, i) => (
          <g key={i} transform={`translate(${left ? 400 + i * 13 : -i * 13} ${y + (i % 2) * 7 - i * 2}) scale(${size})`}>
            <path className="a a-flap" style={v({ '--d': `${-i * 0.13}s` })} d="M-6 0 Q -3 -4 0 0 Q 3 -4 6 0" />
          </g>
        ))}
      </g>
    </g>
  );
}

function Sparks({ x, y, n = 10, w = 30, h = 60, color = '#ffcf6b' }: { x: number; y: number; n?: number; w?: number; h?: number; color?: string }) {
  return (
    <g fill={color}>
      {Array.from({ length: n }, (_, i) => (
        <circle
          key={i}
          className="a a-up"
          cx={x + (rnd(i, 3) - 0.5) * w}
          cy={y}
          r={0.7 + rnd(i, 5) * 1.1}
          style={v({
            '--d': `${-rnd(i, 7) * 3.4}s`,
            '--dx': `${(rnd(i, 9) - 0.5) * 26}px`,
            '--dy': `${-h * (0.6 + rnd(i, 11) * 0.6)}px`,
            animationDuration: `${2.2 + rnd(i, 13) * 2}s`,
          })}
        />
      ))}
    </g>
  );
}

function Bubbles({ x, y, n = 8, w = 40 }: { x: number; y: number; n?: number; w?: number }) {
  return (
    <g fill="none" stroke="#d8f0ff" strokeOpacity="0.7">
      {Array.from({ length: n }, (_, i) => (
        <circle
          key={i}
          className="a a-up"
          cx={x + (rnd(i, 4) - 0.5) * w}
          cy={y}
          r={1.2 + rnd(i, 6) * 2.4}
          style={v({
            '--d': `${-rnd(i, 8) * 6}s`,
            '--dx': `${(rnd(i, 2) - 0.5) * 14}px`,
            '--dy': `${-90 - rnd(i, 3) * 60}px`,
            animationDuration: `${4.5 + rnd(i, 5) * 3}s`,
          })}
        />
      ))}
    </g>
  );
}

/** Pulviscolo che fluttua nella luce. */
function Motes({ box: [x, y, w, h], n = 12, color = '#fff3cf' }: { box: [number, number, number, number]; n?: number; color?: string }) {
  return (
    <g fill={color}>
      {Array.from({ length: n }, (_, i) => (
        <circle
          key={i}
          className="a a-float"
          cx={x + rnd(i, 21) * w}
          cy={y + rnd(i, 22) * h}
          r={0.6 + rnd(i, 23) * 0.9}
          style={v({
            '--d': `${-rnd(i, 24) * 7}s`,
            '--dx': `${(rnd(i, 25) - 0.5) * 30}px`,
            '--dy': `${-6 - rnd(i, 26) * 18}px`,
            animationDuration: `${6 + rnd(i, 27) * 4}s`,
          })}
        />
      ))}
    </g>
  );
}

function Rain({ n = 48, color = '#cfdaea', op = 0.45 }: { n?: number; color?: string; op?: number }) {
  return (
    <g stroke={color} strokeOpacity={op} strokeWidth="1.2" strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const x = rnd(i, 31) * 440;
        return (
          <line
            key={i}
            className="a a-rain"
            x1={x}
            y1="0"
            x2={x - 4}
            y2="13"
            style={v({
              '--d': `${-rnd(i, 32) * 0.75}s`,
              animationDuration: `${0.6 + rnd(i, 33) * 0.3}s`,
            })}
          />
        );
      })}
    </g>
  );
}

function Wind({ rows, color = '#ffffff', op = 0.35 }: { rows: number[]; color?: string; op?: number }) {
  return (
    <g stroke={color} strokeOpacity={op} strokeWidth="1.4" fill="none" strokeLinecap="round">
      {rows.map((y, i) => (
        <g
          key={i}
          className="a a-cross-l"
          style={v({
            '--d': `${-i * 0.9}s`,
            animationDuration: `${3.2 + (i % 3) * 0.8}s`,
          })}
        >
          <path d={`M${330 + (i % 2) * 40} ${y} q 14 -4 28 0 t 28 0`} />
        </g>
      ))}
    </g>
  );
}

function Shooting({ x, y, d = 0 }: { x: number; y: number; d?: number }) {
  return (
    <g className="a a-shoot" style={v({ '--d': `${d}s` })}>
      <line x1={x} y1={y} x2={x + 22} y2={y - 9} stroke="#fff6dc" strokeWidth="1.4" strokeLinecap="round" opacity="0.9" />
      <circle cx={x} cy={y} r="1.4" fill="#ffffff" />
    </g>
  );
}

/**
 * Un viandante stilizzato che cammina per tutta la durata della scena, da `from` a `to`,
 * cambiando grandezza (s0 → s1) per dare profondità.
 */
function Walker({ from, to, s0 = 1, s1 = s0, color = '#4a3a30', staff = false, d = 0 }: { from: P; to: P; s0?: number; s1?: number; color?: string; staff?: boolean; d?: number }) {
  const flip = to[0] < from[0];
  return (
    <g
      className="a a-walk-s"
      style={v({
        '--x0': `${from[0]}px`,
        '--y0': `${from[1]}px`,
        '--x1': `${to[0]}px`,
        '--y1': `${to[1]}px`,
        '--s0': s0,
        '--s1': s1,
        '--d': `${d}s`,
      })}
    >
      <g transform={flip ? 'scale(-1 1)' : undefined} fill={color}>
        <g className="a a-bob" style={v({ animationDuration: '0.42s', '--d': `${d}s` })}>
          <circle cx="0" cy="-13" r="3.6" />
          <path d="M-4 -8 C -6 -1 -6.5 5 -6 9 H6 C 6.5 5 6 -1 4 -8 C 2 -10 -2 -10 -4 -8Z" />
          {staff && <line x1="6" y1="-12" x2="8.5" y2="15" stroke={color} strokeWidth="1.3" strokeLinecap="round" />}
        </g>
        <g stroke={color} strokeWidth="2" strokeLinecap="round">
          <line className="a a-step" x1="-1.5" y1="7" x2="-1.5" y2="15" />
          <line className="a a-step" style={v({ '--d': '-0.45s' })} x1="1.5" y1="7" x2="1.5" y2="15" />
        </g>
      </g>
    </g>
  );
}

function Boat({ y, d = -12 }: { y: number; d?: number }) {
  return (
    <g className="a a-cross-l" style={v({ '--d': `${d}s`, animationDuration: '46s' })}>
      <g transform={`translate(400 ${y})`}>
        <g className="a a-rock" style={v({ animationDuration: '2.8s' })}>
          <path d="M-12 0 H12 L9 4 H-9Z" fill="#6b4b36" />
          <path d="M0 0 V-14 L9 -2Z" fill="#fbf6ec" />
        </g>
      </g>
    </g>
  );
}

function Rays({ x, y, color = '#fff6d8', op = 0.14, n = 7, len = 170, spread = 120 }: { x: number; y: number; color?: string; op?: number; n?: number; len?: number; spread?: number }) {
  return (
    <g className="a a-glow" style={v({ animationDuration: '4.4s' })}>
      <g fill={color} opacity={op}>
        {Array.from({ length: n }, (_, i) => {
          const a = ((-spread / 2 + (spread / (n - 1)) * i + 90) * Math.PI) / 180;
          const b = a + 0.05;
          return <path key={i} d={`M${x} ${y} L${x + Math.cos(a) * len} ${y + Math.sin(a) * len} L${x + Math.cos(b) * len} ${y + Math.sin(b) * len}Z`} />;
        })}
      </g>
    </g>
  );
}

const DAY: [number, number, number][] = [
  [70, 34, 1],
  [300, 26, 1.25],
];

const AMBIENT: Partial<Record<SceneName, () => ReactNode>> = {
  dawn: () => (
    <>
      <Clouds
        at={[
          [80, 52, 1.1],
          [320, 40, 1.3],
        ]}
        color="#fff6ea"
        op={0.6}
      />
      <Birds y={74} d={-5} color="#7a5a48" />
      <Birds y={56} n={2} d={-17} color="#8a6a58" size={0.8} />
    </>
  ),
  night: () => (
    <>
      <Shooting x={250} y={28} d={-6} />
      <Clouds at={[[110, 56, 1.6]]} color="#2a3566" op={0.7} />
    </>
  ),
  sea: () => (
    <>
      <Clouds at={DAY} op={0.75} />
      <Birds y={60} d={-8} color="#4a5a6a" />
    </>
  ),
  storm: () => (
    <>
      <Rain />
      <rect className="a a-flash" style={v({ '--d': '-5s' })} width="400" height="220" fill="#eef3ff" />
    </>
  ),
  mountain: () => (
    <>
      <Clouds
        at={[
          [150, 96, 1.6],
          [330, 70, 1.2],
        ]}
        op={0.65}
      />
      <Birds y={46} n={1} d={-9} color="#4a4a50" size={1.4} />
    </>
  ),
  path: () => (
    <>
      <Clouds at={DAY} op={0.6} color="#fffaf0" />
      <Walker from={[184, 208]} to={[203, 128]} s0={1.5} s1={0.45} staff />
      <Birds y={62} d={-10} color="#7a6450" />
    </>
  ),
  olive: () => <Motes box={[60, 40, 300, 150]} n={14} color="#ffffff" />,
  dove: () => (
    <Clouds
      at={[
        [70, 170, 1.3],
        [340, 160, 1],
      ]}
      op={0.8}
    />
  ),
  lamp: () => <Motes box={[130, 50, 140, 110]} n={14} color="#ffe6a8" />,
  rainbow: () => <Birds y={92} d={-7} color="#5a6a5a" />,
  desert: () => (
    <>
      <Walker from={[-20, 168]} to={[170, 160]} s0={0.95} s1={0.85} color="#5a4030" staff />
      <Birds y={50} n={2} d={-12} color="#6a5040" size={1.2} />
    </>
  ),
  city: () => (
    <>
      <Clouds
        at={[
          [90, 50, 1],
          [320, 64, 1.2],
        ]}
        color="#fff6ea"
        op={0.55}
      />
      <Walker from={[30, 200]} to={[170, 200]} s0={0.8} color="#4e3a2e" />
      <Walker from={[380, 204]} to={[250, 204]} s0={0.85} color="#5e4636" d={-2} />
      <Birds y={70} d={-4} color="#6a5040" />
    </>
  ),
  garden: () => (
    <>
      <Motes box={[30, 120, 340, 70]} n={10} color="#fffbe6" />
      <Birds y={50} d={-7} color="#4a5a48" />
    </>
  ),
  well: () => (
    <>
      <Clouds
        at={[
          [80, 44, 1.1],
          [230, 30, 0.9],
        ]}
        color="#fffaf0"
        op={0.6}
      />
      <Birds y={64} n={2} d={-11} color="#7a6450" />
    </>
  ),
  cross: () => (
    <>
      <Rays x={200} y={64} op={0.16} />
      <Motes box={[120, 40, 160, 100]} n={10} />
    </>
  ),
  tomb: () => (
    <>
      <Birds y={60} d={-6} color="#7a6450" />
      <Clouds at={[[90, 40, 1]]} color="#fffaf0" op={0.6} />
    </>
  ),
  fire: () => <Sparks x={200} y={130} n={16} w={180} h={90} />,
  field: () => (
    <>
      <Clouds at={DAY} color="#fffaf0" op={0.6} />
      <Birds y={60} d={-9} color="#7a5a38" />
    </>
  ),
  star: () => <Shooting x={120} y={40} d={-2} />,
  river: () => (
    <>
      <Clouds at={DAY} op={0.7} />
      <Birds y={70} d={-5} color="#4a5a48" />
    </>
  ),
  cave: () => <Wind rows={[60, 96, 130, 160]} color="#e8dcf0" op={0.4} />,
  broom: () => (
    <>
      <Motes box={[110, 80, 160, 100]} n={10} color="#fff8e0" />
      <Birds y={84} n={2} d={-14} color="#8a6a48" />
    </>
  ),
  bush: () => <Sparks x={200} y={120} n={12} w={40} h={70} />,
  flock: () => (
    <>
      <Clouds
        at={[
          [180, 36, 1],
          [330, 52, 1.3],
        ]}
        op={0.8}
      />
      <Birds y={40} d={-13} color="#5a6a5a" />
    </>
  ),
  valley: () => (
    <>
      <Walker from={[204, 214]} to={[196, 150]} s0={1.3} s1={0.6} color="#4a3a30" staff />
      <Birds y={54} d={-9} n={2} color="#5a4a40" />
    </>
  ),
  prison: () => <Motes box={[140, 90, 110, 120]} n={16} color="#fff0c8" />,
  egypt: () => (
    <>
      <Boat y={176} />
      <Birds y={60} d={-5} color="#6a5040" />
    </>
  ),
  winepress: () => (
    <>
      <Motes box={[180, 130, 120, 60]} n={12} color="#f2dc9a" />
      <Clouds at={[[260, 40, 1.1]]} op={0.7} />
    </>
  ),
  torches: () => <Sparks x={200} y={150} n={14} w={340} h={40} color="#ffcf6b" />,
  walls: () => (
    <>
      <Clouds at={[[70, 50, 1]]} color="#fffaf0" op={0.55} />
      <Walker from={[-10, 200]} to={[150, 198]} s0={0.75} color="#5a4030" />
      <Birds y={66} d={-8} color="#6a5040" />
    </>
  ),
  sycamore: () => <Birds y={46} d={-6} color="#6a5040" />,
  palace: () => <Motes box={[110, 80, 180, 110]} n={12} color="#ffe9b0" />,
  tent: () => <Shooting x={300} y={30} d={-4} />,
  house: () => <Birds y={60} d={-6} n={2} color="#7a5040" />,
  ashes: () => <Sparks x={200} y={186} n={8} w={70} h={40} color="#ff9a50" />,
  shore: () => (
    <>
      <Sparks x={300} y={176} n={8} w={16} h={40} />
      <Birds y={70} d={-7} color="#5a5a6a" />
    </>
  ),
  courtyard: () => <Sparks x={200} y={170} n={10} w={24} h={60} />,
  ladder: () => <Motes box={[160, 30, 150, 160]} n={14} color="#fff6dc" />,
  bones: () => <Wind rows={[90, 112, 140]} color="#ffffff" op={0.45} />,
  pool: () => <Birds y={40} n={2} d={-8} color="#6a5040" />,
  lions: () => <Motes box={[120, 30, 160, 170]} n={16} color="#fff0c8" />,
  furnace: () => <Sparks x={200} y={150} n={18} w={150} h={110} />,
  temple: () => <Motes box={[160, 120, 80, 80]} n={8} color="#ffe6a8" />,
  ruins: () => (
    <>
      <Birds y={56} d={-9} color="#5a4040" />
      <Walker from={[-10, 206]} to={[120, 204]} s0={0.8} color="#4a3a30" staff />
    </>
  ),
  gethsemane: () => <Clouds at={[[240, 40, 1.5]]} color="#1e2848" op={0.6} />,
  touch: () => <Motes box={[160, 110, 80, 60]} n={12} color="#fffbe8" />,
  waves: () => (
    <>
      <Wind rows={[70, 100, 124, 150]} color="#c8d8ef" op={0.4} />
      <Rain n={24} op={0.25} />
    </>
  ),
  deep: () => <Bubbles x={280} y={150} n={9} w={30} />,
  chariots: () => <Sparks x={200} y={130} n={18} w={320} h={70} />,
  redsea: () => <Wind rows={[60, 84, 110]} color="#ffffff" op={0.35} />,
  loaves: () => (
    <>
      <Birds y={60} d={-7} color="#5a6a6a" />
      <Clouds at={[[100, 40, 1]]} op={0.7} />
    </>
  ),
  jar: () => <Motes box={[270, 70, 80, 120]} n={12} color="#fff3cf" />,
  table: () => <Motes box={[60, 50, 280, 90]} n={12} color="#ffe6a8" />,
  ark: () => <Birds y={58} n={2} d={-9} color="#4a5060" />,
};

export function Ambient({ scene }: { scene: SceneName }) {
  const draw = AMBIENT[scene];
  return draw ? <g pointerEvents="none">{draw()}</g> : null;
}
