import type { CSSProperties, ReactNode } from 'react';

/**
 * Strumenti comuni per disegnare le scene (SceneArt, SceneSets): cieli, luci, foschie, nuvole.
 * Coordinate 400×220. Le classi a-* / e-* sono animate solo dentro il lettore (.scene-anim, vedi index.css).
 */

/** g(n): id univoco per i gradienti di una scena; bare: senza le sagome fisse (la scena ha la sua regia) */
export type Draw = (g: (n: string) => string, bare?: boolean) => ReactNode;
export type G = (n: string) => string;

/** d sfasa l'elemento (secondi); vars aggiunge altre variabili CSS. */
export const an = (k: string, d = 0, vars: Record<string, string> = {}) => ({
  className: `a ${k}`,
  style: { '--d': `${d}s`, ...vars } as CSSProperties,
});

export const sky = (g: G, a: string, b: string) => (
  <>
    <defs>
      <linearGradient id={g('sky')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={a} />
        <stop offset="1" stopColor={b} />
      </linearGradient>
    </defs>
    <rect width="400" height="220" fill={`url(#${g('sky')})`} />
  </>
);

/** cielo a tre toni: zenit, fascia intermedia (a mid), orizzonte */
export const sky3 = (g: G, top: string, mid: string, low: string, at = 0.55) => (
  <>
    <defs>
      <linearGradient id={g('sky')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={top} />
        <stop offset={at} stopColor={mid} />
        <stop offset="1" stopColor={low} />
      </linearGradient>
    </defs>
    <rect width="400" height="220" fill={`url(#${g('sky')})`} />
  </>
);

export const glow = (g: G, cx: number, cy: number, r: number, color: string, op = 0.55, id = 'glow') => (
  <>
    <defs>
      <radialGradient id={g(id)} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor={color} stopOpacity={op} />
        <stop offset="0.35" stopColor={color} stopOpacity={op * 0.45} />
        <stop offset="1" stopColor={color} stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx={cx} cy={cy} r={r} fill={`url(#${g(id)})`} />
  </>
);

/** foschia orizzontale (prospettiva aerea): banda sfumata centrata in y */
export const haze = (g: G, y: number, h: number, color: string, op = 0.5, id = 'haze') => (
  <>
    <defs>
      <linearGradient id={g(id)} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={color} stopOpacity="0" />
        <stop offset="0.55" stopColor={color} stopOpacity={op} />
        <stop offset="1" stopColor={color} stopOpacity="0" />
      </linearGradient>
    </defs>
    <rect x="-10" y={y - h / 2} width="420" height={h} fill={`url(#${g(id)})`} />
  </>
);

/** gradiente verticale riutilizzabile (per colline, pareti, acqua) */
export const vgrad = (g: G, id: string, stops: [number, string, number?][]) => (
  <linearGradient id={g(id)} x1="0" y1="0" x2="0" y2="1">
    {stops.map(([o, c, op]) => (
      <stop key={o} offset={o} stopColor={c} stopOpacity={op ?? 1} />
    ))}
  </linearGradient>
);

export const stars = (seed: number, n = 26, color = '#fff6dc', maxY = 120) =>
  Array.from({ length: n }, (_, i) => {
    const x = (i * 97 + seed * 31) % 400;
    const y = (i * 53 + seed * 17) % maxY;
    const r = i % 5 === 0 ? 1.6 : 0.9;
    return (
      <g key={i} {...(i % 3 === 1 ? {} : an('a-twinkle', -((i * 0.37) % 2.2)))}>
        <circle cx={x} cy={y + 6} r={r} fill={color} opacity={0.5 + (i % 3) * 0.2} />
      </g>
    );
  });

/** nuvola dipinta: corpo chiaro, base in ombra. drift: secondi di sfasamento del movimento (null = ferma) */
export const cloud = (x: number, y: number, s: number, light: string, dark: string, drift: number | null = null, dur = 26) => {
  const body = (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-42 6 C -47 -5 -34 -13 -23 -8 C -21 -21 -2 -25 6 -14 C 13 -23 31 -21 33 -8 C 46 -11 52 2 44 8 Z" fill={light} />
      <path d="M-42 6 C -30 1 -15 7 0 3 C 15 7 31 1 44 8 C 37 12.5 -35 12.5 -42 6 Z" fill={dark} />
    </g>
  );
  return drift === null ? body : <g {...an('a-drift', drift, { animationDuration: `${dur}s` })}>{body}</g>;
};

/** pseudo-casuale deterministico (le scene restano identiche a ogni visione) */
export const rnd = (i: number, s = 1) => {
  const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** profilo (linea di cresta) campionato da una funzione: "x y x y ..." */
export const profile = (f: (x: number) => number, x0: number, x1: number, step = 8) => {
  const pts: string[] = [];
  for (let x = x0; x < x1; x += step) pts.push(`${x} ${f(x).toFixed(1)}`);
  pts.push(`${x1} ${f(x1).toFixed(1)}`);
  return pts.join(' L ');
};

/**
 * Un esercito schierato lungo una cresta: file di soldati piccoli (lontani) con lance e scudi.
 * f(x) = quota della cresta; i soldati stanno appena sotto.
 */
export function army({ f, x0, x1, gap = 7, body, shield, spear = '#2e241c', helm, rows = 2, flip = false }: { f: (x: number) => number; x0: number; x1: number; gap?: number; body: string; shield: string; spear?: string; helm?: string; rows?: number; flip?: boolean }) {
  const out: ReactNode[] = [];
  for (let r = rows - 1; r >= 0; r--) {
    const s = 1 - r * 0.14;
    for (let x = x0 + (r % 2) * (gap / 2); x <= x1; x += gap) {
      const y = f(x) + 1.5 + r * 5.5;
      const k = `${r}-${x}`;
      const sx = flip ? -1 : 1;
      out.push(
        <g key={k} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sx * s} ${s})`} opacity={r ? 0.82 : 1}>
          <line x1="2.6" y1="-17" x2="2.6" y2="0.5" stroke={spear} strokeWidth="0.8" />
          <path d="M2.6 -19.5 l -1.1 2.8 h 2.2 Z" fill="#e9e2cf" />
          <path d="M-2.4 0 L -1.7 -7.4 H 1.7 L 2.4 0 Z" fill={body} />
          <circle cx="0" cy="-9" r="1.8" fill={body} />
          {helm && <path d="M-1.9 -9.4 A 1.9 1.9 0 0 1 1.9 -9.4 Z" fill={helm} />}
          <ellipse cx="-1.4" cy="-4.2" rx="1.7" ry="2.6" fill={shield} />
        </g>,
      );
    }
  }
  return <g>{out}</g>;
}

/** stendardo su un'asta, con il drappo che ondeggia */
export const banner = (x: number, y: number, color: string, d = 0, flip = false) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
    <line x1="0" y1="0" x2="0" y2="-30" stroke="#3a2c22" strokeWidth="1" />
    <g {...an('a-sway-s', d)}>
      <path d="M0 -30 C 6 -31 10 -27 15 -29 L 15 -20 C 10 -18 6 -22 0 -21 Z" fill={color} />
    </g>
  </g>
);

/** tenda di un accampamento */
export const tent = (x: number, y: number, w: number, c: string, dark: string) => (
  <g>
    <path d={`M${x - w} ${y} L ${x} ${y - w * 0.9} L ${x + w} ${y} Z`} fill={c} />
    <path d={`M${x} ${y - w * 0.9} L ${x + w} ${y} L ${x + w * 0.35} ${y} Z`} fill={dark} />
    <path d={`M${x - w * 0.18} ${y} L ${x} ${y - w * 0.42} L ${x + w * 0.18} ${y} Z`} fill="#2a1e16" opacity="0.7" />
  </g>
);

/** albero di terebinto/ulivo dipinto: chioma a più toni */
export const tree = (x: number, y: number, s: number, leaf: string, dark: string, light: string, d = 0) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-3 0 C -2 -14 -5 -26 -10 -34 M 1 0 C 2 -12 6 -22 13 -30 M -1 -16 C -6 -20 -10 -21 -16 -20" stroke="#4a3626" strokeWidth="4" fill="none" strokeLinecap="round" />
    <g {...an('a-sway-s', d)}>
      <ellipse cx="-12" cy="-40" rx="20" ry="13" fill={dark} />
      <ellipse cx="12" cy="-38" rx="19" ry="12" fill={dark} />
      <ellipse cx="0" cy="-48" rx="22" ry="14" fill={leaf} />
      <ellipse cx="-16" cy="-34" rx="12" ry="8" fill={leaf} />
      <ellipse cx="16" cy="-33" rx="11" ry="7" fill={leaf} />
      <ellipse cx="4" cy="-54" rx="12" ry="7" fill={light} opacity="0.8" />
    </g>
  </g>
);

/** leone sdraiato, a riposo (rivolto a sinistra); breathe: respiro lento */
export const lion = (x: number, y: number, s: number, flip = false, d = 0, sleep = true) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <g {...an('a-breathe', d)}>
      <path d="M-6 -15 C 8 -21 34 -20 45 -11 C 51 -6 51 0 45 0 L -4 0 C -10 -2 -12 -11 -6 -15 Z" fill="#a27a48" />
      <path d="M2 -16 C 14 -19 30 -18 40 -12" stroke="#c49a5e" strokeWidth="2" fill="none" opacity="0.6" />
      <path d="M-15 -2.6 H 7 C 9.5 -2.6 9.5 1 7 1 H -15 C -17.5 1 -17.5 -2.6 -15 -2.6 Z" fill="#8c6638" />
      <path d="M-21 -32 C -8 -38 5 -31 7 -19 C 9 -8 0 0 -11 0 C -22 0 -30 -8 -30 -17 C -31 -26 -27 -30 -21 -32 Z" fill="#6a4524" />
      <path d="M-25 -21 C -23 -28.5 -12 -28.5 -10 -21 C -9 -14.5 -12.5 -8.5 -17.5 -8.5 C -22.5 -8.5 -26 -14 -25 -21 Z" fill="#b48650" />
      <ellipse cx="-23" cy="-12.6" rx="2.4" ry="1.5" fill="#3a2716" />
      {sleep ? (
        <path d="M-22.5 -18.5 h 2.6 M -15.6 -18.5 h 2.6" stroke="#2a1c10" strokeWidth="1" strokeLinecap="round" />
      ) : (
        <>
          <circle cx="-21" cy="-18.5" r="1" fill="#2a1c10" />
          <circle cx="-14.4" cy="-18.5" r="1" fill="#2a1c10" />
        </>
      )}
      <path d="M-17.5 -10.5 C -18.5 -9 -20 -9 -21 -10" stroke="#3a2716" strokeWidth="0.8" fill="none" />
      <g {...an('a-sway', d - 1)}>
        <path d="M45 -4 C 57 -6 61 2 55 6" stroke="#8c6638" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <circle cx="55" cy="6" r="2.8" fill="#5a3a1e" />
      </g>
    </g>
  </g>
);
