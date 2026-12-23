import { useId, type CSSProperties, type ReactNode } from 'react';
import type { Face, Look, Pose } from './Figures';

/**
 * Personaggi disegnati a cartone animato.
 *
 * Stesso scheletro e stesse pose di sempre (spalla, gomito, anca, testa: vedi POSES in Figures.tsx), ma disegnati come in un
 * cartone: testa grande con due occhi (iride, pupilla, riflesso), sopracciglia, naso e bocca che cambiano con
 * l'espressione, capelli, barbe e copricapi con volume, abiti con pieghe, bordi e cintura, mani con il pollice, sandali,
 * contorno a inchiostro e ombre a toni (cel shading). Il personaggio guarda a destra con i piedi in (0,0).
 */

export const INK = '#2d1b13';

const fa = (cls: string | undefined, vars?: Record<string, string>): { className?: string; style?: CSSProperties } => (cls ? { className: `fa ${cls}`, style: vars as CSSProperties } : {});

/* ------------------------------------------------------------------ colori */

function rgb(hex: string): [number, number, number] | null {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}
const h2 = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
export function mix(a: string, b: string, t: number): string {
  const x = rgb(a);
  const y = rgb(b);
  if (!x || !y) return a;
  return `#${h2(x[0] + (y[0] - x[0]) * t)}${h2(x[1] + (y[1] - x[1]) * t)}${h2(x[2] + (y[2] - x[2]) * t)}`;
}
/** ombra: verso un viola scuro e caldo (più bello del semplice nero) */
export const shade = (c: string, t = 0.3) => mix(c, '#2a1634', t);
/** luce: verso un crema chiaro */
export const tint = (c: string, t = 0.3) => mix(c, '#fff3d6', t);
const lum = (c: string) => {
  const x = rgb(c);
  return x ? (0.299 * x[0] + 0.587 * x[1] + 0.114 * x[2]) / 255 : 0.5;
};

const SKIN = '#c98f63';
const trimOf = (look: Look) => (lum(look.robe) > 0.72 ? shade(look.robe, 0.28) : tint(look.robe, 0.38));
const irisOf = (look: Look) => (look.glow ? '#5a9ad0' : lum(look.hair ?? '#3b2a1e') > 0.6 ? '#4f86b4' : '#5a3a22');

/* ------------------------------------------------------------------ volto */

/** sopracciglia: [naso→ esterno] per l'occhio vicino e per quello lontano */
const BROWS: Record<Face, [string, string]> = {
  calm: ['M0.6 -62.6 Q 2.8 -63.6 5.6 -62.8', 'M6.6 -62.8 Q 8.4 -63.4 10 -62.4'],
  talk: ['M0.6 -62.8 Q 2.8 -64 5.6 -63', 'M6.6 -63 Q 8.4 -63.6 10 -62.6'],
  shout: ['M0.6 -61.4 L 5.8 -63.6', 'M6.6 -63.6 L 10.2 -62'],
  fear: ['M0.4 -63.2 Q 2.8 -65.6 5.6 -64.2', 'M6.6 -64.2 Q 8.4 -65.4 10 -63.4'],
  sad: ['M0.4 -62.4 L 5.6 -64.4', 'M6.6 -64.2 L 10 -62.6'],
  weep: ['M0.4 -62.2 L 5.6 -64.6', 'M6.6 -64.4 L 10 -62.4'],
  joy: ['M0.6 -63 Q 3 -65.4 5.6 -63.6', 'M6.6 -63.6 Q 8.4 -65 10 -63'],
  focus: ['M0.6 -62 L 5.8 -63', 'M6.6 -63 L 10 -61.8'],
  closed: ['M0.6 -62.2 Q 2.8 -63 5.6 -62.4', 'M6.6 -62.4 Q 8.4 -63 10 -62'],
};

function Eyes({ face, look, brow }: { face: Face; look: Look; brow: string }) {
  const iris = irisOf(look);
  const female = !!look.dress;
  const arcUp = (x: number, w: number) => `M${x - w} -57.4 Q ${x} -60.6 ${x + w} -57.4`;
  const arcDown = (x: number, w: number) => `M${x - w} -58 Q ${x} -55.6 ${x + w} -58`;
  const happy = face === 'joy';
  const shut = face === 'closed';
  /** occhi un po' più piccoli per gli uomini adulti, più grandi per bambini e ragazzi */
  const k = look.dress ? 1 : (look.s ?? 1) < 0.9 ? 1.08 : look.beard ? 0.9 : 0.97;
  const eye = (cx: number, rx: number, ry: number, key: string) => {
    if (happy || shut)
      return <path key={key} d={happy ? arcUp(cx, rx) : arcDown(cx, rx)} stroke={INK} strokeWidth="1.15" strokeLinecap="round" fill="none" />;
    const fearful = face === 'fear';
    const sad = face === 'sad' || face === 'weep';
    const narrow = face === 'focus' || face === 'shout';
    const h = fearful ? ry * 1.14 : narrow ? ry * 0.78 : ry;
    const pr = fearful ? 0.62 : 0.86;
    return (
      <g key={key}>
        <g {...fa('f-blink')}>
          <ellipse cx={cx} cy={-57.6} rx={rx} ry={h} fill="#fffdf7" stroke={INK} strokeWidth="0.55" />
          <circle cx={cx + 0.5} cy={-57.2} r={rx * 0.62} fill={iris} />
          <circle cx={cx + 0.58} cy={-57.1} r={rx * 0.62 * pr} fill="#1c1210" />
          <circle cx={cx - 0.1} cy={-58.3} r={rx * 0.27} fill="#ffffff" />
          <circle cx={cx + 1.2} cy={-56.3} r={rx * 0.12} fill="#ffffff" opacity="0.85" />
        </g>
        {/* palpebra superiore */}
        <path
          d={`M${cx - rx - 0.15} ${-57.4 - (sad ? -0.2 : 0)} Q ${cx - 0.1} ${-57.6 - h * 1.72 + (narrow ? 0.9 : 0)} ${cx + rx + 0.1} ${-57.7 + (sad ? 0.9 : 0)}`}
          stroke={INK}
          strokeWidth={female ? 1.2 : 1}
          strokeLinecap="round"
          fill="none"
        />
        {female && <path d={`M${cx + rx + 0.1} ${-57.7} l 0.9 -0.9`} stroke={INK} strokeWidth="0.7" strokeLinecap="round" />}
      </g>
    );
  };
  return (
    <>
      {eye(3.5, 2.3 * k, 2.85 * k, 'n')}
      {eye(8, 1.85 * k, 2.55 * k, 'f')}
      <path d={brow} stroke={look.hair && lum(look.hair) > 0.8 ? '#b8b0a2' : shade(look.hair ?? '#3b2a1e', 0.1)} strokeWidth="1.25" strokeLinecap="round" fill="none" />
    </>
  );
}

function Mouth({ face, female }: { face: Face; female: boolean }) {
  const lip = female ? '#9a3a40' : '#7a2f26';
  switch (face) {
    case 'talk':
      return (
        <g {...fa('f-mouth')}>
          <ellipse cx="6.4" cy="-49.7" rx="1.9" ry="1.5" fill="#5a1d18" stroke={INK} strokeWidth="0.45" />
          <ellipse cx="6.4" cy="-48.9" rx="1.1" ry="0.6" fill="#d9707a" />
        </g>
      );
    case 'shout':
      return (
        <g>
          <path d="M3.7 -51.6 C 4.4 -46 8.6 -46.2 9.2 -51.6 Z" fill="#5a1d18" stroke={INK} strokeWidth="0.5" strokeLinejoin="round" />
          <path d="M4.2 -51.2 L 8.8 -51.2 L 8.7 -50.2 L 4.3 -50.2 Z" fill="#fffdf7" />
          <ellipse cx="6.4" cy="-47.6" rx="1.7" ry="0.9" fill="#d9707a" />
        </g>
      );
    case 'fear':
      return <ellipse cx="6.5" cy="-49.1" rx="1.45" ry="2.1" fill="#5a1d18" stroke={INK} strokeWidth="0.5" />;
    case 'joy':
      return (
        <g>
          <path d="M3.3 -51.2 Q 6.3 -45.4 9.3 -51.2 Z" fill="#5a1d18" stroke={INK} strokeWidth="0.5" strokeLinejoin="round" />
          <path d="M3.9 -50.9 Q 6.3 -49.7 8.7 -50.9 L 8.6 -51.1 L 4 -51.1 Z" fill="#fffdf7" />
          <ellipse cx="6.3" cy="-47.9" rx="1.6" ry="0.8" fill="#d9707a" />
        </g>
      );
    case 'sad':
    case 'weep':
      return <path d="M3.8 -48.6 Q 6.4 -51.3 9 -48.8" stroke={lip} strokeWidth="1.1" strokeLinecap="round" fill="none" />;
    case 'focus':
      return <path d="M4 -49.4 Q 6.4 -50.4 8.8 -49.6" stroke={lip} strokeWidth="1.15" strokeLinecap="round" fill="none" />;
    default:
      return <path d="M3.7 -50.2 Q 6.4 -47.8 9.2 -50.4" stroke={lip} strokeWidth="1.1" strokeLinecap="round" fill="none" />;
  }
}

/* ------------------------------------------------------------------- testa */

const HEAD_PATH =
  'M-9.2 -58.6 C -9.6 -66.8 -3.6 -69.2 1.4 -69 C 7.4 -68.8 10.8 -64.6 10.6 -58.8 C 10.5 -54.4 9.6 -50.6 6.6 -47.8 C 4.2 -45.6 0.6 -45.2 -2.4 -46.2 C -6.4 -47.6 -9 -52.4 -9.2 -58.6 Z';
/** calotta dei capelli corti: dalla nuca alla frangia */
const CAP = 'M-10.2 -57 C -11.6 -69.4 -2 -73 5.6 -70.6 C 10.6 -69 12.4 -64.8 11.4 -61 C 9 -64.2 5.6 -64.6 2.8 -63.4 C -0.4 -62.2 -3.6 -62.6 -6 -60 C -7.4 -58.6 -8 -57.8 -8.4 -55.2 Z';

function Hair({ look, part }: { look: Look; part: 'back' | 'front' }) {
  const hair = look.hair ?? '#3b2a1e';
  const hc = look.headc ?? '#e8dcc4';
  const dark = shade(hair, 0.25);
  const light = tint(hair, 0.4);
  const cap = (
    <g key="cap">
      <path d={CAP} fill={hair} stroke={INK} strokeWidth="0.85" strokeLinejoin="round" />
      <path d="M-6 -68.4 C -2 -71 3 -70.8 6.8 -69" stroke={light} strokeWidth="1.2" strokeLinecap="round" fill="none" opacity="0.65" />
      <path d="M2.8 -63.4 C 4.6 -65.4 7.6 -65.8 9.6 -64.4" stroke={dark} strokeWidth="0.7" strokeLinecap="round" fill="none" opacity="0.6" />
    </g>
  );
  const clothTop = (key: string, fill: string) => (
    <g key={key}>
      <path d="M-10.8 -57.6 C -12 -71 -1.8 -74.4 5.8 -71.6 C 11 -69.6 12.8 -65 12 -61.2 C 8.4 -64.6 3.6 -65.2 0 -63.8 C -3 -62.6 -6.4 -62.2 -8.2 -58.6 Z" fill={fill} stroke={INK} strokeWidth="0.85" strokeLinejoin="round" />
      <path d="M-6 -69.6 C -2 -72.2 3 -72 7 -70" stroke={tint(fill, 0.5)} strokeWidth="1.2" strokeLinecap="round" fill="none" opacity="0.7" />
    </g>
  );
  if (part === 'back') {
    switch (look.head) {
      case 'long':
        return (
          <g>
            <path d="M-9.8 -62 C -15.4 -54 -14.6 -40 -9.6 -32.4 L -2.6 -35.4 C -4.8 -42 -4.6 -50 -4.2 -58 Z" fill={hair} stroke={INK} strokeWidth="0.85" strokeLinejoin="round" />
            <path d="M-11.4 -52 C -12 -46 -11.4 -40 -9.6 -36" stroke={light} strokeWidth="1" fill="none" opacity="0.5" strokeLinecap="round" />
          </g>
        );
      case 'cloth':
        return (
          <g {...fa('f-sway')}>
            <path d="M-9.8 -62 C -15 -56 -15.6 -45 -13.2 -37 L -4.6 -39.6 L -5 -52 Z" fill={shade(hc, 0.14)} stroke={INK} strokeWidth="0.85" strokeLinejoin="round" />
            <path d="M-11.8 -52 C -12.6 -47 -12 -42.6 -10.8 -40" stroke={shade(hc, 0.3)} strokeWidth="0.8" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'veil':
      case 'tiara':
        return (
          <g {...fa('f-sway')}>
            <path d="M-9.8 -62 C -15.6 -55 -16.8 -42 -14.4 -31 L -4 -35.4 L -4.8 -52 Z" fill={look.head === 'tiara' ? shade(look.mantle ?? hc, 0.1) : shade(hc, 0.1)} stroke={INK} strokeWidth="0.85" strokeLinejoin="round" />
            <path d="M-12.4 -50 C -13.4 -44 -13 -38 -12 -34" stroke={shade(hc, 0.3)} strokeWidth="0.8" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'turban':
        return <path d="M-10.4 -61 C -15.4 -58 -16 -50 -13.4 -45 L -9 -48 L -8.4 -58 Z" fill={shade(hc, 0.16)} stroke={INK} strokeWidth="0.8" strokeLinejoin="round" />;
      case 'helmet':
        return null;
      case 'bald':
        return (
          <path d="M-9.8 -58.4 C -11 -54 -9.6 -49.4 -6.4 -47 L -6.2 -52.4 C -7.6 -54 -8.4 -56 -8.4 -58.6 Z" fill={hair} stroke={INK} strokeWidth="0.8" strokeLinejoin="round" />
        );
      default:
        return null;
    }
  }
  switch (look.head) {
    case 'hair':
    case 'long':
      return cap;
    case 'curly':
      return (
        <g>
          {cap}
          {[
            [-8, -63.4, 3.2],
            [-5.2, -67.8, 3.3],
            [-0.6, -70.4, 3.5],
            [4.6, -70.6, 3.3],
            [9, -67.4, 3],
            [11, -62.6, 2.4],
          ].map(([x, y, r]) => (
            <g key={`${x}`}>
              <circle cx={x} cy={y} r={r} fill={hair} stroke={INK} strokeWidth="0.8" />
              <path d={`M${x - r * 0.5} ${y - r * 0.4} Q ${x} ${y - r * 0.8} ${x + r * 0.5} ${y - r * 0.2}`} stroke={light} strokeWidth="0.7" fill="none" opacity="0.55" strokeLinecap="round" />
            </g>
          ))}
          <path d="M-8.4 -62 C -6.4 -61 -4 -61.6 -2.4 -63" fill="none" />
        </g>
      );
    case 'bald':
      return <ellipse cx="-0.6" cy="-66.4" rx="4.4" ry="1.7" fill="#fff6dc" opacity="0.3" transform="rotate(-8 -0.6 -66.4)" />;
    case 'cloth':
      return (
        <g>
          {clothTop('c', hc)}
          <path d="M-11 -60.6 C -5 -66.4 5 -66.6 12 -61.4" stroke={INK} strokeWidth="2.9" strokeLinecap="round" fill="none" />
          <path d="M-11 -60.6 C -5 -66.4 5 -66.6 12 -61.4" stroke={shade(hc, 0.55)} strokeWidth="1.7" strokeLinecap="round" fill="none" />
          <path d="M-4 -68.6 C -3 -66 -2.6 -64.6 -2.4 -63.6 M3 -69.6 C 4.4 -67 4.6 -65.6 4.4 -64.4" stroke={shade(hc, 0.2)} strokeWidth="0.7" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'veil':
      return (
        <g>
          {clothTop('v', hc)}
          <path d="M-9.4 -58.4 C -8.6 -61 -6.6 -62.4 -4 -62.8" stroke={shade(hair, 0.1)} strokeWidth="1.6" strokeLinecap="round" fill="none" />
          <path d="M-8.6 -69 C -7 -66.4 -6.8 -64.4 -7.2 -62.6" stroke={shade(hc, 0.2)} strokeWidth="0.7" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'crown':
    case 'tiara': {
      const gold = look.head === 'crown' && look.headc && look.headc !== '#e8dcc4' ? look.headc : '#e8b93e';
      const big = look.head === 'crown';
      return (
        <g>
          {look.head === 'tiara' ? clothTop('t', look.mantle ?? hc) : cap}
          <path
            d={big ? 'M-7.8 -67 L -8.8 -76.4 L -4.2 -72 L 0.4 -77.8 L 4.8 -72 L 9.4 -76.4 L 8.4 -67 Z' : 'M-5.6 -69.4 L -4.6 -74.6 L -0.6 -71.6 L 3.4 -74.6 L 4.6 -69.4 Z'}
            fill={gold}
            stroke={INK}
            strokeWidth="0.85"
            strokeLinejoin="round"
          />
          <path d={big ? 'M-7.6 -68.2 L 8.2 -68.2' : 'M-5.4 -70.2 L 4.4 -70.2'} stroke={shade(gold, 0.3)} strokeWidth="0.7" />
          {[big ? [0.4, -75.4] : [-0.6, -72.8], ...(big ? [[-6.2, -73.4], [7, -73.4]] : [])].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="0.9" fill={i === 0 ? '#c43a3a' : '#3a72c4'} stroke={INK} strokeWidth="0.4" />
          ))}
        </g>
      );
    }
    case 'helmet':
      return (
        <g>
          <path d="M-9.6 -50.4 L -8.6 -45.6 L -5.4 -47.6 L -5.8 -55 Z" fill={shade(hc, 0.12)} stroke={INK} strokeWidth="0.8" strokeLinejoin="round" />
          <path d="M-10.8 -62.4 C -12 -76.6 12.2 -76.8 12 -62.8 L 12.2 -60.4 L -10.8 -60.4 Z" fill={hc} stroke={INK} strokeWidth="0.9" strokeLinejoin="round" />
          <path d="M-8 -72.6 C -4 -76 2 -76.2 6 -73.6" stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0.5" />
          <path d="M-11 -61.8 L 12.2 -61.6" stroke={shade(hc, 0.4)} strokeWidth="1.5" />
          <path d="M-8.4 -74 C -3 -84 6 -84 10.8 -74.4" stroke={INK} strokeWidth="4.6" strokeLinecap="round" fill="none" />
          <path d="M-8.4 -74 C -3 -84 6 -84 10.8 -74.4" stroke="#c0392b" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M-6.4 -75.6 C -2 -81.6 4 -81.6 8 -75.8" stroke="#e8705c" strokeWidth="0.9" strokeLinecap="round" fill="none" opacity="0.7" />
        </g>
      );
    case 'turban':
      return (
        <g>
          <ellipse cx="0.6" cy="-67" rx="11.8" ry="6.6" fill={hc} stroke={INK} strokeWidth="0.9" />
          <path d="M-10 -66 C -5 -61.6 6 -61.8 11.8 -66.4" stroke={shade(hc, 0.3)} strokeWidth="1" fill="none" strokeLinecap="round" />
          <path d="M-8 -70.6 C -2 -67.2 5 -67.6 10 -71" stroke={shade(hc, 0.22)} strokeWidth="0.9" fill="none" strokeLinecap="round" />
          <path d="M-3 -73 C 1 -71.6 5 -72.4 7 -73.6" stroke={tint(hc, 0.5)} strokeWidth="1.1" fill="none" strokeLinecap="round" opacity="0.7" />
          <circle cx="8.4" cy="-65.8" r="1.1" fill="#d9a62e" stroke={INK} strokeWidth="0.4" />
        </g>
      );
    case 'mitre':
      return (
        <g>
          <path d="M-9.4 -63.4 C -10.2 -78 11 -78 10.4 -63.4 Z" fill={hc} stroke={INK} strokeWidth="0.9" strokeLinejoin="round" />
          <path d="M-9.4 -64 L 10.4 -64" stroke={INK} strokeWidth="3" />
          <path d="M-9.4 -64 L 10.4 -64" stroke="#3b6fb0" strokeWidth="1.9" />
          <rect x="-1.6" y="-66.2" width="4.4" height="3" rx="0.6" fill="#e8b93e" stroke={INK} strokeWidth="0.5" />
          <path d="M-5 -72 C -2 -75 4 -75 7 -72.6" stroke="#ffffff" strokeWidth="1.1" fill="none" opacity="0.5" strokeLinecap="round" />
        </g>
      );
    default:
      return null;
  }
}

function Beard({ look }: { look: Look }) {
  if (!look.beard) return null;
  const c = look.beardc ?? look.hair ?? '#3b2a1e';
  const dark = shade(c, 0.25);
  const light = tint(c, 0.4);
  const long = look.beard === 'long';
  const outer = long
    ? 'M-8.6 -55 C -11 -47 -9.4 -39 -3.6 -34 C 0.4 -31 6.4 -33.6 8.6 -40 C 10.4 -45 10.6 -49 10.2 -52.4 C 8.6 -51.6 7.6 -51.4 6.4 -51.8 L 3 -52 C 0 -51.6 -3 -52.4 -5.6 -54.4 Z'
    : 'M-8.8 -55 C -10 -49.4 -7 -44.6 -0.6 -44 C 5.6 -43.4 9.6 -46.6 10.2 -52.4 C 8.6 -51.6 7.6 -51.4 6.4 -51.8 L 3 -52 C 0 -51.6 -3 -52.4 -5.6 -54.4 Z';
  const hole = 'M2.6 -50.6 C 2.8 -53.4 9.8 -53.4 10 -50.4 C 10.4 -45.6 2.6 -45.8 2.6 -50.6 Z';
  return (
    <g>
      <path d={`${outer} ${hole}`} fillRule="evenodd" fill={c} stroke={INK} strokeWidth="0.85" strokeLinejoin="round" />
      <path d={long ? 'M-6 -49 C -6.6 -43 -4.6 -38 -1.6 -35.6 M0 -46.6 C -0.4 -41 1 -36.6 3.4 -34.4 M5.6 -46.4 C 6 -42 6.6 -38.4 7.4 -36.4' : 'M-6.6 -51.2 C -6.4 -48.6 -4.6 -46.6 -2 -46.2 M2 -46.4 C 4.4 -46.2 6.6 -47 8 -48.6'} stroke={dark} strokeWidth="0.7" fill="none" strokeLinecap="round" opacity="0.7" />
      <path d="M-6.4 -52 C -6 -49.8 -4.2 -48.6 -2.4 -48.4" stroke={light} strokeWidth="0.9" fill="none" strokeLinecap="round" opacity="0.5" />
      {/* baffi */}
      <path d="M2.4 -52.6 C 4.4 -54.4 8 -54.2 10.2 -52.4 C 8.4 -50.8 5 -50.6 2.4 -52.6 Z" fill={c} stroke={INK} strokeWidth="0.7" strokeLinejoin="round" />
    </g>
  );
}

function Head({ look, face = 'calm', renderProp }: { look: Look; face?: Face; renderProp?: never }) {
  void renderProp;
  const skin = look.skin ?? SKIN;
  const female = !!look.dress;
  const kid = (look.s ?? 1) < 0.9;
  const [b1, b2] = BROWS[face];
  const body = (
    <g>
      <Hair look={look} part="back" />
      {/* orecchio */}
      <ellipse cx="-7.4" cy="-56" rx="2" ry="2.7" fill={skin} stroke={INK} strokeWidth="0.7" />
      <path d="M-7.7 -57.4 Q -6.6 -56 -7.7 -54.6" stroke={shade(skin, 0.35)} strokeWidth="0.6" fill="none" strokeLinecap="round" />
      <path d={HEAD_PATH} fill={skin} stroke={INK} strokeWidth="0.95" strokeLinejoin="round" />
      {/* naso */}
      <path d="M10.3 -58.4 C 13 -56.8 12.8 -54 10.2 -53.4" fill={skin} stroke={INK} strokeWidth="0.85" strokeLinecap="round" strokeLinejoin="round" />
      {/* ombra e luce sul viso */}
      <path d="M-9.2 -58.6 C -9 -52.6 -6.6 -48.2 -2.4 -46.2 C -5 -49 -6.2 -53 -6 -58 C -5.8 -63 -4.4 -66.4 -1.6 -68.6 C -6.6 -67.4 -9.4 -63.6 -9.2 -58.6 Z" fill={shade(skin, 0.3)} opacity="0.4" />
      <ellipse cx="2.4" cy="-52.8" rx="2.3" ry="1.4" fill="#e8605a" opacity="0.3" />
      <ellipse cx="8" cy="-52.6" rx="1.7" ry="1.2" fill="#e8605a" opacity="0.26" />
      <Eyes face={face} look={look} brow={b1} />
      <path d={b2} stroke={look.hair && lum(look.hair) > 0.8 ? '#b8b0a2' : shade(look.hair ?? '#3b2a1e', 0.1)} strokeWidth="1.15" strokeLinecap="round" fill="none" />
      <Beard look={look} />
      <Mouth face={face} female={female} />
      {face === 'weep' && <path {...fa('f-tear')} d="M3.4 -55.2 C 2.4 -53.4 2.6 -52 3.6 -51.8 C 4.6 -52 4.6 -53.4 3.4 -55.2 Z" fill="#cfe6f5" stroke="#7fb2d8" strokeWidth="0.35" opacity="0.95" />}
      <Hair look={look} part="front" />
    </g>
  );
  return kid ? <g transform="translate(0 -47) scale(1.14) translate(0 47)">{body}</g> : body;
}

/* ------------------------------------------------------------------ corpo */

function Hand({ skin, y = 9.7 }: { skin: string; y?: number }) {
  return (
    <g>
      <ellipse cx="0" cy={y} rx="2.45" ry="2.7" fill={skin} stroke={INK} strokeWidth="0.75" />
      <ellipse cx="1.9" cy={y - 1.1} rx="1" ry="1.65" transform={`rotate(-28 1.9 ${y - 1.1})`} fill={skin} stroke={INK} strokeWidth="0.65" />
      <path d={`M-0.6 ${y - 1.4} L 0.6 ${y + 0.9}`} stroke={shade(skin, 0.35)} strokeWidth="0.45" strokeLinecap="round" opacity="0.7" />
    </g>
  );
}

/** un segmento tondo con contorno: prima il bordo scuro, poi il colore */
function Tube({ from = [0, 0], to, w, color, glow }: { from?: [number, number]; to: [number, number]; w: number; color: string; glow?: string }) {
  return (
    <g strokeLinecap="round">
      <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={INK} strokeWidth={w + 1.7} />
      <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={color} strokeWidth={w} />
      {glow && <line x1={from[0] + 1.1} y1={from[1] + 0.6} x2={to[0] + 0.9} y2={to[1] - 0.6} stroke={glow} strokeWidth={Math.max(0.7, w * 0.2)} opacity="0.55" />}
    </g>
  );
}

function Arm({ a, color, skin, trim, anim, fanim, prop, back, renderProp }: { a: [number, number]; color: string; skin: string; trim: string; anim?: string; fanim?: string; prop?: string; back?: boolean; renderProp?: (p: string) => ReactNode }) {
  const c = back ? shade(color, 0.3) : color;
  const g = back ? undefined : tint(color, 0.45);
  return (
    <g transform={`rotate(${-a[0]})`}>
      <g {...fa(anim)}>
        <Tube to={[0, 10]} w={5.2} color={c} glow={g} />
        <g transform={`translate(0 10) rotate(${-a[1]})`}>
          <g {...fa(fanim)}>
            <Tube to={[0, 8.2]} w={4.5} color={c} glow={g} />
            <circle r="2.3" fill={c} />
            {/* polsino */}
            <g strokeLinecap="butt">
              <line x1="0" y1="5.6" x2="0" y2="7.6" stroke={INK} strokeWidth="6" />
              <line x1="0" y1="5.7" x2="0" y2="7.5" stroke={back ? shade(trim, 0.3) : trim} strokeWidth="4.7" />
            </g>
            <Hand skin={back ? shade(skin, 0.18) : skin} />
            {prop && renderProp && <g transform={`translate(0 9.6) rotate(${a[0] + a[1]})`}>{renderProp(prop)}</g>}
          </g>
        </g>
        <circle r="2.7" fill={c} />
      </g>
    </g>
  );
}

function robeEdges(hem: number, w: number) {
  const L = `C -11.9 -31 ${(-w + 0.8).toFixed(1)} ${hem - 9} ${-w} ${hem}`;
  const R = `C ${(w - 0.8).toFixed(1)} ${hem - 9} 11.9 -31 11.4 -37`;
  return { L, R };
}

function Torso({ look, long, id }: { look: Look; long: boolean; id: string }) {
  const hem = long ? -2.6 : look.armor ? -19 : -9;
  const w = long ? 14.8 : look.armor ? 12.4 : 13.6;
  const { L, R } = robeEdges(hem, w);
  const robe = look.robe;
  const trim = trimOf(look);
  const outline = `M-7.2 -45.6 C -10.4 -45 -11.2 -41 -11.4 -37 ${L} Q 0 ${hem + 5.2} ${w} ${hem} ${R} C 11.2 -41 10.4 -45 7.2 -45.6 Q 0 -43.2 -7.2 -45.6 Z`;
  const waist = long ? -33 : -30;
  const sash = look.belt ?? shade(robe, 0.5);
  const skin = look.skin ?? SKIN;
  return (
    <g>
      <defs>
        <clipPath id={`${id}-t`}>
          <path d={outline} />
        </clipPath>
      </defs>
      {look.mantle && (
        <g {...fa('f-sway')}>
          <path d={`M-4.6 -46 C -12 -44.4 -16 -28 -16.6 ${hem + 2} L -13.4 ${hem + 4.4} Q -8 ${hem + 6} -3 ${hem + 2.4} L -3 -30 Z`} fill={shade(look.mantle, 0.12)} stroke={INK} strokeWidth="0.9" strokeLinejoin="round" />
          <path d={`M-9 -36 C -11.4 -26 -12.4 -16 -12.6 ${hem + 3}`} stroke={shade(look.mantle, 0.4)} strokeWidth="0.8" fill="none" strokeLinecap="round" />
        </g>
      )}
      <path d={outline} fill={robe} stroke={INK} strokeWidth="1" strokeLinejoin="round" />
      <g clipPath={`url(#${id}-t)`}>
        {/* ombra sul lato dietro, luce sul davanti */}
        <path d={`M-16 -48 L -4.6 -48 C -3.6 -36 -4.6 -20 -6.4 ${hem + 6} L -16 ${hem + 6} Z`} fill={shade(robe, 0.42)} opacity="0.5" />
        <path d={`M7.6 -48 L 16 -48 L 16 ${hem + 6} L 10.6 ${hem + 6} C 9.6 -20 9.4 -36 7.6 -48 Z`} fill={tint(robe, 0.5)} opacity="0.4" />
        {/* pieghe */}
        <path d={`M-2.4 ${waist} C -3.4 ${(waist + hem) / 2} -3.8 ${hem - 4} -4.6 ${hem + 3}`} stroke={shade(robe, 0.38)} strokeWidth="0.85" fill="none" strokeLinecap="round" opacity="0.7" />
        <path d={`M3.6 ${waist + 1} C 4.2 ${(waist + hem) / 2} 5 ${hem - 4} 6.2 ${hem + 3}`} stroke={shade(robe, 0.38)} strokeWidth="0.85" fill="none" strokeLinecap="round" opacity="0.7" />
        <path d={`M-8.4 ${waist + 2} C -9.4 ${(waist + hem) / 2} -10.2 ${hem - 4} -11.4 ${hem + 3}`} stroke={shade(robe, 0.38)} strokeWidth="0.8" fill="none" strokeLinecap="round" opacity="0.55" />
        {look.stripes?.map((c, i) => (
          <path key={c} d={`M-16 ${-12 - i * 7} L 16 ${-14.4 - i * 7}`} stroke={c} strokeWidth="3.4" />
        ))}
        {/* bordo dell'orlo */}
        <path d={`M-${w + 1} ${hem - 2.6} Q 0 ${hem + 2.8} ${w + 1} ${hem - 2.6} L ${w + 1} ${hem + 6} L -${w + 1} ${hem + 6} Z`} fill={trim} opacity="0.95" />
        <path d={`M-${w + 1} ${hem - 2.6} Q 0 ${hem + 2.8} ${w + 1} ${hem - 2.6}`} stroke={INK} strokeWidth="0.55" fill="none" opacity="0.7" />
      </g>
      {/* scollo */}
      <path d="M-4.6 -45.8 L 0 -40 L 4.6 -45.8 Z" fill={skin} stroke={INK} strokeWidth="0.6" strokeLinejoin="round" />
      <path d="M-6 -45.6 Q 0 -38.4 6 -45.6" stroke={INK} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M-6 -45.6 Q 0 -38.4 6 -45.6" stroke={trim} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      {look.armor && <Armor w={w} hem={hem} />}
      {/* cintura */}
      {!look.armor && (
        <g>
          <path d={`M-10.8 ${waist - 1.6} Q 0 ${waist + 0.8} 10.8 ${waist - 1.6} L 10.8 ${waist + 1.4} Q 0 ${waist + 3.6} -10.8 ${waist + 1.4} Z`} fill={sash} stroke={INK} strokeWidth="0.85" strokeLinejoin="round" />
          <path d={`M-9 ${waist - 0.6} Q 0 ${waist + 1.6} 9 ${waist - 0.6}`} stroke={tint(sash, 0.5)} strokeWidth="0.7" fill="none" opacity="0.6" strokeLinecap="round" />
          <path d={`M4.2 ${waist + 1.4} C 3.4 ${waist - 1.2} 7.4 ${waist - 1.4} 7.2 ${waist + 1.4} C 7 ${waist + 4.4} 5.4 ${waist + 6} 4.4 ${waist + 6.4} L 3.4 ${waist + 5} C 4 ${waist + 4} 4 ${waist + 2.6} 4.2 ${waist + 1.4} Z`} fill={sash} stroke={INK} strokeWidth="0.7" strokeLinejoin="round" />
        </g>
      )}
      {look.mantle && (
        <g>
          <path d="M5.6 -46.6 C 0.6 -42.6 -4.6 -35.4 -7.6 -25 L -2.6 -23.4 C -1 -30 3 -37 7.6 -42 Z" fill={look.mantle} stroke={INK} strokeWidth="0.9" strokeLinejoin="round" />
          <path d="M5.2 -44.6 C 1 -40.4 -3 -34.2 -5.4 -26.6" stroke={tint(look.mantle, 0.45)} strokeWidth="0.9" fill="none" strokeLinecap="round" opacity="0.6" />
          <path d="M-0.6 -37 C -2.4 -33.4 -3.6 -30 -4.4 -27" stroke={shade(look.mantle, 0.4)} strokeWidth="0.7" fill="none" strokeLinecap="round" opacity="0.7" />
        </g>
      )}
    </g>
  );
}

function Armor({ w, hem }: { w: number; hem: number }) {
  const metal = '#a9a290';
  return (
    <g>
      <path d="M-8.4 -44.6 L 8.4 -44.6 L 9.6 -29.6 L -9.6 -29.6 Z" fill={metal} stroke={INK} strokeWidth="0.9" strokeLinejoin="round" />
      <path d="M-8.4 -44.6 L 8.4 -44.6 L 8.6 -41 L -8.6 -41 Z" fill={tint(metal, 0.4)} opacity="0.55" />
      {[-37.4, -34.2, -31.4].map((y) => (
        <path key={y} d={`M-9.4 ${y} Q 0 ${y + 1.6} 9.4 ${y}`} stroke={shade(metal, 0.5)} strokeWidth="0.8" fill="none" opacity="0.8" />
      ))}
      <path d="M0 -43 L 0 -30" stroke={shade(metal, 0.4)} strokeWidth="0.7" opacity="0.6" />
      <path d="M-10 -29.6 Q 0 -27.4 10 -29.6 L 10 -26.6 Q 0 -24.4 -10 -26.6 Z" fill="#5a3a26" stroke={INK} strokeWidth="0.8" strokeLinejoin="round" />
      {/* strisce di cuoio sotto la corazza */}
      {[-9, -5.4, -1.8, 1.8, 5.4, 9].map((x, i) => (
        <path key={x} d={`M${x - 1.7} -26.4 L ${x + 1.7} -26.4 L ${x + 1.5} ${Math.max(hem, -19) + (i % 2)} L ${x - 1.5} ${Math.max(hem, -19) + (i % 2)} Z`} fill="#8a5a38" stroke={INK} strokeWidth="0.6" strokeLinejoin="round" />
      ))}
      <circle cx="-9.6" cy="-43" r="3.2" fill={metal} stroke={INK} strokeWidth="0.8" />
      <circle cx="9.6" cy="-43" r="3.2" fill={metal} stroke={INK} strokeWidth="0.8" />
      <rect x="-10" y="-29.5" width="0.1" height="0.1" fill="none" />
      <path d={`M${-w} ${hem} L ${w} ${hem}`} stroke="none" />
    </g>
  );
}

function Foot({ skin, back }: { skin: string; back?: boolean }) {
  const c = back ? shade(skin, 0.2) : skin;
  return (
    <g>
      <path d="M-2.4 18.2 C -1.4 16.8 3.2 16.8 5 18.6 C 6.1 19.6 6.2 20.6 5.4 21 L -2.2 21 Z" fill={c} stroke={INK} strokeWidth="0.8" strokeLinejoin="round" />
      <path d="M-2.8 20.9 L 5.8 20.9" stroke="#4a2f20" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M0.2 17.8 L 2.4 20.4 M2.6 17.8 L 4 19.8" stroke="#7a4a2a" strokeWidth="0.7" strokeLinecap="round" />
    </g>
  );
}

function Leg({ rot, anim, skin, x, back }: { rot: number; anim?: string; skin: string; x: number; back?: boolean }) {
  const c = back ? shade(skin, 0.22) : skin;
  return (
    <g transform={`translate(${x} -21)`}>
      <g transform={`rotate(${-rot})`}>
        <g {...fa(anim)}>
          <Tube to={[0, 17.6]} w={4.4} color={c} />
          <Foot skin={skin} back={back} />
        </g>
      </g>
    </g>
  );
}

/** una persona, con i piedi in (0,0), rivolta a destra */
export function ToonPerson({ look, pose, prop, face, renderProp }: { look: Look; pose: Pose; prop?: string; face?: Face; renderProp?: (p: string) => ReactNode }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const skin = look.skin ?? SKIN;
  const long = !!look.dress;
  const trim = trimOf(look);
  const a = pose.anim ?? {};
  const robe = look.robe;
  const frontBehind = pose.aF[0] >= 150;
  /** alzando il braccio la spalla si allarga: il braccio passa di lato alla testa invece di nascondersi dietro */
  const spread = (ang: number) => 1.5 + 10.5 * Math.max(0, Math.min(1, (ang - 70) / 90));
  const frontArm = (
    <g transform={`translate(${spread(pose.aF[0])} -43)`}>
      <Arm a={pose.aF} color={robe} skin={skin} trim={trim} anim={a.aF} fanim={a.fF} prop={prop} renderProp={renderProp} />
    </g>
  );
  const upper = (
    <>
      {look.wings && (
        <g {...fa('f-wings')}>
          <path d="M-3 -44 C -26 -62 -38 -42 -33 -20 C -24 -29 -12 -31 -3 -33 Z" fill="#fffaf0" stroke={INK} strokeWidth="0.9" strokeLinejoin="round" />
          <path d="M-1 -44 C -18 -70 -34 -64 -36 -50 C -26 -50 -12 -45 -1 -38 Z" fill="#ffffff" stroke={INK} strokeWidth="0.9" strokeLinejoin="round" />
          <path d="M-8 -40 C -20 -48 -28 -46 -31 -40 M-6 -34 C -16 -38 -24 -36 -29 -30" stroke="#e0d2b0" strokeWidth="0.8" fill="none" strokeLinecap="round" />
        </g>
      )}
      <g transform={`translate(${-spread(pose.aB[0])} -43)`}>
        <Arm a={pose.aB} color={robe} skin={skin} trim={trim} anim={a.aB} fanim={a.fB} back />
      </g>
      <Torso look={look} long={long && pose.base === 'up'} id={id} />
      {frontBehind && frontArm}
      <g transform={`rotate(${pose.head ?? 0} 0 -47)`}>
        <g {...fa(a.head, { transformOrigin: '0 -47px' } as unknown as Record<string, string>)}>
          <Head look={look} face={face} />
        </g>
      </g>
      {!frontBehind && frontArm}
    </>
  );
  const legs = (
    <>
      <Leg x={-2.4} rot={pose.lB ?? 0} anim={a.lB} skin={skin} back />
      <Leg x={2.6} rot={pose.lF ?? 0} anim={a.lF} skin={skin} />
    </>
  );
  const lean = pose.lean ? `rotate(${pose.lean} 0 -22)` : undefined;
  const mass = (d: string, folds: string[] = []) => (
    <g>
      <path d={d} fill={shade(robe, 0.14)} stroke={INK} strokeWidth="1" strokeLinejoin="round" />
      {folds.map((f, i) => (
        <path key={i} d={f} stroke={shade(robe, 0.45)} strokeWidth="0.8" fill="none" strokeLinecap="round" opacity="0.7" />
      ))}
    </g>
  );
  const sole = (x: number, y: number, back?: boolean) => (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="0" rx="4.2" ry="2" fill={back ? shade(skin, 0.2) : skin} stroke={INK} strokeWidth="0.8" />
      <path d="M-3.8 1.4 L 3.8 1.4" stroke="#4a2f20" strokeWidth="1.3" strokeLinecap="round" />
    </g>
  );
  let body: ReactNode;
  switch (pose.base) {
    case 'kneel':
      body = (
        <>
          {sole(-12, -2, true)}
          {mass('M-11 -2 C -12 -10 -8 -16 0 -16 L 12 -6 C 13 -3 12 0 9 0 L -11 0 Z', ['M-4 -14 C -3 -9 -3 -4 -4 -0.5', 'M3 -13 C 4 -9 6 -4 6.6 -0.5'])}
          <g transform="translate(0 6)">
            <g transform={lean}>{upper}</g>
          </g>
        </>
      );
      break;
    case 'bow':
      body = (
        <>
          {sole(-14, -2, true)}
          {mass('M-13 -1 C -14 -10 -8 -14 0 -14 L 10 -4 C 11 -1 10 0 8 0 L -13 0 Z', ['M-4 -12 C -3 -8 -3 -4 -4 -0.5'])}
          <g transform="translate(-2 4) rotate(62 0 -16)">{upper}</g>
        </>
      );
      break;
    case 'sit':
      body = (
        <>
          {mass('M-8 -1 C -10 -8 -4 -11 2 -11 L 15 -8 C 18 -7 19 -2 17 0 L -8 0 Z', ['M3 -10 C 4 -7 4.6 -4 4.4 -0.6', 'M9 -9 C 10 -6 10.6 -3 10.2 -0.6'])}
          {sole(19, -1.6)}
          <g transform="translate(0 14)">
            <g transform={lean}>{upper}</g>
          </g>
        </>
      );
      break;
    case 'chair':
      body = (
        <>
          <Tube from={[8, -12]} to={[8, -2.4]} w={4.4} color={shade(skin, 0.22)} />
          <Tube from={[12.4, -12]} to={[12.4, -2.4]} w={4.4} color={skin} />
          {sole(10.2, -0.8, true)}
          {sole(14.6, -0.8)}
          {mass('M-8 -12 C -9 -18 -4 -20 2 -20 L 14 -18 C 16 -17 16 -11 14 -10 L -8 -10 Z', ['M2 -19 C 3 -16 3.4 -13 3 -10.6'])}
          <g transform="translate(0 6)">
            <g transform={lean}>{upper}</g>
          </g>
        </>
      );
      break;
    case 'lie':
      body = (
        <g transform="translate(28 -6) rotate(-90)">
          {legs}
          {upper}
        </g>
      );
      break;
    case 'face':
      body = (
        <g transform="translate(-28 -6) rotate(90)">
          {legs}
          {upper}
        </g>
      );
      break;
    default:
      body = (
        <g transform={pose.dy ? `translate(0 ${pose.dy})` : undefined}>
          {legs}
          <g transform={lean}>{upper}</g>
        </g>
      );
  }
  return (
    <>
      {look.glow && <circle cx="0" cy="-34" r="42" fill="url(#cast-glow)" />}
      <g {...fa(a.all)}>{body}</g>
    </>
  );
}
