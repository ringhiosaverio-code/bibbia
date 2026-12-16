import type { SceneName } from '@/types/content';
import { useId, type CSSProperties, type ReactNode } from 'react';
import { Ambient } from './SceneMotion';
import { Cast, GROUND } from './Figures';

/**
 * Illustrazioni originali, minimaliste, disegnate in SVG per LA PAROLA.
 * Ogni scena evoca un'immagine biblica (alba, mare, monte, sentiero, colomba...).
 */
export function SceneArt({ scene, className = '', animated = false, style, cast }: { scene: SceneName; className?: string; animated?: boolean; style?: CSSProperties; cast?: string }) {
  const uid = useId().replace(/:/g, '');
  const g = (n: string) => `${uid}-${n}`;
  return (
    <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" className={`${className} ${animated ? 'scene-anim' : ''}`} style={style} aria-hidden="true" role="img">
      {SCENES[scene](g, !!cast)}
      {animated && <Ambient scene={scene} />}
      {cast && <Cast spec={cast} ground={GROUND[scene] ?? 198} />}
    </svg>
  );
}

/** bare: senza le sagome fisse dei personaggi (quando la scena ha la sua regia con personaggi animati) */
type Draw = (g: (n: string) => string, bare?: boolean) => ReactNode;

/**
 * Classi di animazione: hanno effetto solo dentro il lettore video (svg con classe .scene-anim, vedi index.css).
 * d sfasa l'elemento (secondi); vars aggiunge altre variabili CSS.
 */
const an = (k: string, d = 0, vars: Record<string, string> = {}) => ({
  className: `a ${k}`,
  style: { '--d': `${d}s`, ...vars } as CSSProperties,
});

const sky = (g: (n: string) => string, a: string, b: string) => (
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

const glow = (g: (n: string) => string, cx: number, cy: number, r: number, color: string, op = 0.55) => (
  <>
    <defs>
      <radialGradient id={g('glow')} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor={color} stopOpacity={op} />
        <stop offset="1" stopColor={color} stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx={cx} cy={cy} r={r} fill={`url(#${g('glow')})`} />
  </>
);

const stars = (seed: number, n = 26, color = '#fff6dc') =>
  Array.from({ length: n }, (_, i) => {
    const x = (i * 97 + seed * 31) % 400;
    const y = (i * 53 + seed * 17) % 120;
    const r = i % 5 === 0 ? 1.6 : 0.9;
    return (
      <g key={i} {...(i % 3 === 1 ? {} : an('a-twinkle', -((i * 0.37) % 2.2)))}>
        <circle cx={x} cy={y + 6} r={r} fill={color} opacity={0.5 + (i % 3) * 0.2} />
      </g>
    );
  });

const SCENES: Record<SceneName, Draw> = {
  dawn: (g) => (
    <>
      {sky(g, '#f3c9a1', '#fbf1e2')}
      <g {...an('e-sunrise')}>
        {glow(g, 200, 150, 150, '#fff1c9', 0.9)}
        <circle cx="200" cy="150" r="38" fill="#f6d27a" />
      </g>
      <path d="M0 150 C 80 120 150 135 220 150 S 340 130 400 140 V220 H0Z" fill="#d8b48a" />
      <path d="M0 175 C 90 150 170 165 250 178 S 360 160 400 168 V220 H0Z" fill="#b98e66" />
      <path d="M0 200 C 120 182 260 196 400 188 V220 H0Z" fill="#8f6b50" />
    </>
  ),
  night: (g) => (
    <>
      {sky(g, '#0e1430', '#2a3566')}
      {stars(3)}
      <g {...an('a-glow')}>{glow(g, 300, 55, 70, '#f3e7c4', 0.35)}</g>
      <circle cx="300" cy="55" r="20" fill="#f3e7c4" />
      <circle cx="309" cy="49" r="18" fill="#1a2247" />
      <path d="M0 170 C 70 150 130 160 200 172 S 330 150 400 160 V220 H0Z" fill="#141b3a" />
      <path d="M0 195 C 110 178 240 192 400 182 V220 H0Z" fill="#0b1026" />
    </>
  ),
  sea: (g) => (
    <>
      {sky(g, '#bcd5e6', '#f7efe1')}
      {glow(g, 300, 90, 80, '#fff3d0', 0.8)}
      <circle cx="300" cy="92" r="22" fill="#f5d98e" />
      <path d="M0 120 H400 V220 H0Z" fill="#7fa6bf" />
      <path {...an('a-wave', -1.4)} d="M0 140 C 40 132 80 148 120 140 S 200 132 240 140 S 320 148 400 138 V220 H0Z" fill="#5e88a6" />
      <g {...an('a-rock')}>
        <path d="M150 126 L190 126 L184 134 L156 134Z" fill="#6b4b36" />
        <path d="M170 126 V100 L184 122Z" fill="#fbf6ec" />
      </g>
      <path {...an('a-wave', -3)} d="M0 170 C 50 160 100 178 150 168 S 250 160 300 170 S 370 176 400 166 V220 H0Z" fill="#46708f" />
    </>
  ),
  storm: (g) => (
    <>
      {sky(g, '#3b4560', '#6d7a93')}
      <path {...an('a-bolt', -5)} d="M232 60 L214 98 L230 98 L212 138 L252 86 L234 86 L250 60Z" fill="#f4d77c" />
      <ellipse {...an('a-drift', -4, { animationDuration: '9s' })} cx="110" cy="50" rx="90" ry="28" fill="#2c3550" />
      <ellipse {...an('a-drift', -11, { animationDuration: '12s' })} cx="270" cy="40" rx="110" ry="32" fill="#283049" />
      <path {...an('a-wave', -1, { animationDuration: '1.9s' })} d="M0 140 C 40 118 80 156 130 130 S 210 110 250 138 S 340 150 400 124 V220 H0Z" fill="#33506b" />
      <g {...an('a-rock-big')}>
        <g transform="rotate(-12 160 140)">
          <path d="M130 138 L186 138 L178 150 L138 150Z" fill="#5a3f2e" />
          <path d="M156 138 V104 L176 134Z" fill="#e9e1d1" />
        </g>
      </g>
      <path {...an('a-wave', -2.2, { animationDuration: '1.6s' })} d="M0 172 C 60 150 110 186 170 160 S 280 150 330 172 S 380 178 400 166 V220 H0Z" fill="#253c54" />
    </>
  ),
  mountain: (g) => (
    <>
      {sky(g, '#cfe0ea', '#f8f1e4')}
      {glow(g, 90, 60, 70, '#fff2cc', 0.9)}
      <circle cx="90" cy="60" r="18" fill="#f3d38a" />
      <path d="M40 220 L170 60 L300 220Z" fill="#8b9bb0" />
      <path d="M150 85 L170 60 L192 88 L180 84 L170 94 L160 84Z" fill="#fbf7ef" />
      <path d="M160 220 L290 80 L420 220Z" fill="#6f8099" />
      <path d="M272 100 L290 80 L310 104 L298 99 L290 108 L282 99Z" fill="#fbf7ef" />
      <path d="M0 200 C 100 176 260 196 400 180 V220 H0Z" fill="#5d6e5c" />
    </>
  ),
  path: (g) => (
    <>
      {sky(g, '#f1d3b0', '#fbf4e8')}
      {glow(g, 210, 105, 110, '#fff3d4', 0.9)}
      <circle cx="210" cy="105" r="20" fill="#f4d27e" />
      <path d="M0 120 C 90 104 160 116 210 118 S 330 104 400 114 V220 H0Z" fill="#b9a27b" />
      <path d="M0 150 C 100 134 190 146 260 152 S 360 140 400 146 V220 H0Z" fill="#9a8460" />
      <path d="M206 118 C 212 140 180 150 196 170 S 250 196 230 220 L 150 220 C 180 196 150 180 170 160 S 204 140 202 118Z" fill="#efe2c6" />
    </>
  ),
  olive: (g) => (
    <>
      {sky(g, '#eef0e2', '#f9f5ea')}
      {glow(g, 200, 110, 160, '#ffffff', 0.7)}
      <path d="M60 190 C 140 150 220 110 350 40" stroke="#6b5a3a" strokeWidth="4" fill="none" strokeLinecap="round" />
      {[
        [100, 168, -30],
        [130, 150, 40],
        [160, 138, -35],
        [190, 120, 35],
        [220, 106, -40],
        [250, 90, 30],
        [280, 76, -35],
        [310, 62, 30],
      ].map(([x, y, r], i) => (
        <g key={i} {...an('a-sway', -i * 0.6)}>
          <ellipse cx={x} cy={y + (i % 2 ? -14 : 14)} rx="22" ry="7" fill={i % 2 ? '#7d9467' : '#93a97a'} transform={`rotate(${r} ${x} ${y + (i % 2 ? -14 : 14)})`} />
        </g>
      ))}
      <circle cx="175" cy="146" r="7" fill="#4d5a3a" />
      <circle cx="262" cy="104" r="7" fill="#4d5a3a" />
    </>
  ),
  dove: (g) => (
    <>
      {sky(g, '#cfe1ee', '#f8f3e8')}
      {glow(g, 200, 100, 140, '#fff6da', 0.9)}
      <g {...an('a-glide')}>
        <g fill="#fffdf8" stroke="#d9cdb4" strokeWidth="1.5">
          <path d="M150 120 C 175 100 210 98 235 110 C 250 100 262 98 272 104 C 262 108 256 114 252 122 C 240 140 205 150 175 142 L150 150 L160 134 Z" />
          <path {...an('a-wing-l')} d="M190 112 C 170 70 150 52 120 44 C 150 70 160 96 176 118Z" />
          <path {...an('a-wing-r')} d="M214 108 C 230 66 260 46 300 40 C 270 66 252 92 230 116Z" />
        </g>
        <circle cx="262" cy="107" r="2" fill="#1b2340" />
        <path d="M272 106 L284 104" stroke="#b8913a" strokeWidth="3" strokeLinecap="round" />
        <path d="M284 104 C 296 102 304 108 312 104" stroke="#6b5a3a" strokeWidth="2" fill="none" />
        <ellipse cx="300" cy="100" rx="7" ry="3" fill="#7d9467" transform="rotate(-20 300 100)" />
        <ellipse cx="308" cy="110" rx="7" ry="3" fill="#93a97a" transform="rotate(25 308 110)" />
      </g>
    </>
  ),
  lamp: (g) => (
    <>
      {sky(g, '#2a2130', '#4a3a3a')}
      <g {...an('a-glow')}>{glow(g, 200, 92, 120, '#ffd88a', 0.6)}</g>
      <g {...an('a-flicker')}>
        <path d="M200 60 C 190 76 192 90 200 98 C 208 90 210 76 200 60Z" fill="#ffd36b" />
        <path d="M200 72 C 196 80 197 88 200 92 C 203 88 204 80 200 72Z" fill="#fff3c4" />
      </g>
      <path d="M140 118 C 150 100 250 100 270 112 L300 104 C 290 120 272 128 252 132 C 230 144 170 144 150 134 C 140 130 136 124 140 118Z" fill="#b5835a" />
      <ellipse cx="196" cy="110" rx="26" ry="6" fill="#8d6243" />
      <path d="M0 170 H400 V220 H0Z" fill="#241b24" />
      <path d="M150 140 L250 140 L240 170 L160 170Z" fill="#7a573e" opacity="0.6" />
    </>
  ),
  rainbow: (g) => (
    <>
      {sky(g, '#d7e6ee', '#f8f3e8')}
      {['#e8a0a0', '#efc48d', '#ecdf98', '#a9cf9f', '#9cbfe0', '#b7a6db'].map((c, i) => (
        <g key={c} {...an('e-fade', 0.6 + i * 0.45)}>
          <path d={`M${40 + i * 10} 200 A ${160 - i * 10} ${150 - i * 10} 0 0 1 ${360 - i * 10} 200`} stroke={c} strokeWidth="10" fill="none" opacity="0.85" />
        </g>
      ))}
      <ellipse {...an('a-drift', -5)} cx="80" cy="60" rx="48" ry="16" fill="#fffdf8" />
      <ellipse {...an('a-drift', -14)} cx="320" cy="46" rx="56" ry="18" fill="#fffdf8" />
      <path d="M0 180 C 100 160 260 180 400 166 V220 H0Z" fill="#9cb38b" />
      <path d="M0 202 C 140 188 260 200 400 192 V220 H0Z" fill="#7f9870" />
    </>
  ),
  desert: (g) => (
    <>
      {sky(g, '#f2cfa2', '#fbf0dc')}
      {glow(g, 300, 70, 90, '#fff0c2', 0.9)}
      <circle cx="300" cy="70" r="26" fill="#f6cf72" />
      <path d="M0 150 C 80 120 150 150 230 140 S 350 118 400 130 V220 H0Z" fill="#e2b67a" />
      <path d="M0 182 C 120 156 220 186 300 172 S 380 160 400 166 V220 H0Z" fill="#c9965c" />
      <path d="M90 150 C 92 130 96 112 94 96" stroke="#6b4f33" strokeWidth="4" fill="none" />
      <path
        {...an('a-sway-s')}
        d="M94 96 C 80 90 70 96 64 104 M94 96 C 108 88 120 92 126 100 M94 96 C 90 84 80 80 72 82 M94 96 C 100 84 112 80 120 84"
        stroke="#5f7d4e"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
      />
    </>
  ),
  city: (g) => (
    <>
      {sky(g, '#e9b98f', '#f8ecda')}
      {glow(g, 200, 150, 160, '#fff0c8', 0.8)}
      <g fill="#8a6a52">
        <rect x="40" y="130" width="320" height="60" />
        <rect x="60" y="112" width="40" height="30" />
        <rect x="140" y="100" width="60" height="40" />
        <path d="M150 100 A 20 20 0 0 1 190 100Z" />
        <rect x="230" y="116" width="50" height="24" />
        <rect x="300" y="106" width="30" height="34" />
        {Array.from({ length: 16 }, (_, i) => (
          <rect key={i} x={40 + i * 20} y="124" width="10" height="8" />
        ))}
      </g>
      <path d="M0 186 C 120 172 280 190 400 178 V220 H0Z" fill="#6e5442" />
    </>
  ),
  garden: (g) => (
    <>
      {sky(g, '#d6e7dc', '#f8f4e9')}
      {glow(g, 110, 60, 80, '#fff6d6', 0.9)}
      <path d="M0 160 C 100 140 220 160 400 144 V220 H0Z" fill="#9bbd8c" />
      <path d="M0 190 C 120 176 280 196 400 182 V220 H0Z" fill="#7ea36f" />
      <rect x="262" y="96" width="10" height="70" fill="#7a5a3e" />
      <g {...an('a-sway-s')}>
        <circle cx="267" cy="86" r="38" fill="#6f9a63" />
        <circle cx="245" cy="100" r="24" fill="#7ea86f" />
        <circle cx="292" cy="98" r="26" fill="#86ad75" />
        <circle cx="255" cy="80" r="5" fill="#d9655a" />
        <circle cx="283" cy="92" r="5" fill="#d9655a" />
      </g>
      {[60, 90, 130, 170, 330, 360].map((x, i) => (
        <circle key={x} {...an('a-bob', -i * 0.5)} cx={x} cy={178 + (i % 2) * 8} r="4" fill={i % 2 ? '#f2d27a' : '#f4f0e6'} />
      ))}
    </>
  ),
  well: (g) => (
    <>
      {sky(g, '#f1d6ae', '#fbf3e4')}
      {glow(g, 320, 60, 70, '#fff2c8', 0.9)}
      <circle cx="320" cy="60" r="20" fill="#f4d07a" />
      <path d="M0 160 C 120 146 280 162 400 150 V220 H0Z" fill="#d8b98a" />
      <rect x="150" y="70" width="8" height="70" fill="#6b4f36" />
      <rect x="242" y="70" width="8" height="70" fill="#6b4f36" />
      <rect x="144" y="64" width="112" height="10" rx="3" fill="#7d5c40" />
      <line {...an('a-rope')} x1="200" y1="74" x2="200" y2="112" stroke="#5a4130" strokeWidth="2" />
      <rect {...an('a-bucket')} x="192" y="110" width="16" height="12" rx="2" fill="#8d6748" />
      <path d="M140 130 H260 V176 C 260 184 140 184 140 176Z" fill="#b89a74" />
      <path d="M140 140 H260 M140 154 H260 M140 168 H260" stroke="#a08260" strokeWidth="2" />
    </>
  ),
  cross: (g) => (
    <>
      {sky(g, '#e7c2a6', '#f9efe2')}
      <g {...an('a-glow')}>{glow(g, 200, 80, 150, '#fff0cc', 0.95)}</g>
      <path d="M0 180 C 100 150 160 120 200 118 C 240 120 300 150 400 180 V220 H0Z" fill="#a98a6d" />
      <rect x="194" y="40" width="12" height="84" fill="#5a4334" />
      <rect x="172" y="60" width="56" height="10" fill="#5a4334" />
      <path d="M0 204 C 120 190 280 206 400 196 V220 H0Z" fill="#8a6d55" />
    </>
  ),
  tomb: (g) => (
    <>
      {sky(g, '#f5cfa6', '#fbf2e3')}
      {glow(g, 300, 120, 140, '#fff3cf', 1)}
      <circle cx="300" cy="120" r="24" fill="#f6d382" />
      <path d="M60 190 C 60 120 100 80 170 80 C 240 80 270 120 270 190Z" fill="#b39a80" />
      <path d="M130 190 C 130 150 145 128 170 128 C 195 128 210 150 210 190Z" fill="#3c2f2a" />
      <g {...an('e-light')}>
        <path d="M138 190 C 138 156 150 136 170 136 C 190 136 202 156 202 190Z" fill="#fff1c6" opacity="0.35" />
      </g>
      <g {...an('e-roll')}>
        <circle cx="250" cy="168" r="30" fill="#9a8269" />
        <circle cx="250" cy="168" r="22" fill="none" stroke="#8a735c" strokeWidth="3" />
        <path d="M236 156 L264 180" stroke="#8a735c" strokeWidth="2" />
      </g>
      <path d="M0 186 C 120 176 280 192 400 182 V220 H0Z" fill="#8e9a6c" />
      <path {...an('a-sway')} d="M30 186 C 32 176 36 172 40 170 M44 188 C 46 178 50 174 54 174" stroke="#6f7f52" strokeWidth="3" fill="none" />
    </>
  ),
  fire: (g) => (
    <>
      {sky(g, '#2b1f2c', '#5a3532')}
      {glow(g, 200, 120, 150, '#ffb347', 0.55)}
      {[120, 200, 280].map((x, i) => (
        <g key={x} transform={`translate(${x} ${i === 1 ? 70 : 90})`}>
          <g {...an('a-flicker', -i * 0.4)}>
            <path d="M0 0 C -14 20 -18 36 -10 52 C -4 62 10 62 14 50 C 20 34 12 18 0 0Z" fill="#f59e42" />
            <path d="M0 20 C -6 30 -8 40 -3 48 C 1 54 8 52 9 44 C 10 36 6 28 0 20Z" fill="#ffd36b" />
          </g>
        </g>
      ))}
      <path d="M0 180 C 120 166 280 184 400 172 V220 H0Z" fill="#2a1d24" />
    </>
  ),
  field: (g) => (
    <>
      {sky(g, '#f4d9a8', '#fbf3e2')}
      {glow(g, 90, 70, 80, '#fff2c4', 0.9)}
      <circle cx="90" cy="70" r="22" fill="#f4cd6e" />
      <path d="M0 130 C 120 118 280 134 400 122 V220 H0Z" fill="#e2bd6a" />
      <path d="M0 160 C 120 148 280 164 400 152 V220 H0Z" fill="#d1a650" />
      {Array.from({ length: 18 }, (_, i) => {
        const x = 12 + i * 22;
        return (
          <g key={i} {...an('a-sway', -((i * 0.7) % 3.8))} stroke="#a77d2e" strokeWidth="2" fill="#c9973f">
            <line x1={x} y1="220" x2={x + 4} y2="170" />
            <ellipse cx={x + 5} cy="166" rx="4" ry="9" />
          </g>
        );
      })}
    </>
  ),
  star: (g) => (
    <>
      {sky(g, '#111832', '#34406e')}
      {stars(7, 30)}
      <g {...an('a-glow')}>{glow(g, 250, 50, 90, '#fff1c4', 0.5)}</g>
      <path {...an('a-pulse')} d="M250 22 L256 44 L278 50 L256 56 L250 78 L244 56 L222 50 L244 44Z" fill="#fff0c0" />
      <g {...an('a-glow', -1.5)}>
        <path d="M250 78 L250 150" stroke="#fff0c0" strokeWidth="1.5" opacity="0.5" />
      </g>
      <g fill="#0d1328">
        <path d="M0 190 V160 H40 V150 L55 140 L70 150 V170 H110 V156 H150 V176 H200 V150 L220 136 L240 150 V172 H300 V158 H340 V176 H400 V220 H0Z" />
      </g>
    </>
  ),
  river: (g) => (
    <>
      {sky(g, '#d3e5e3', '#f8f3e7')}
      {glow(g, 300, 60, 70, '#fff4d2', 0.9)}
      <path d="M0 120 C 100 104 260 122 400 108 V220 H0Z" fill="#a7bf8e" />
      <path d="M170 120 C 190 140 120 160 150 186 S 260 200 240 220 L 140 220 C 160 200 80 186 110 160 S 170 140 150 120Z" fill="#7fb0c6" />
      <path {...an('a-shimmer')} d="M150 150 C 160 148 170 152 176 150 M120 186 C 132 182 146 188 156 184" stroke="#e9f3f4" strokeWidth="2" fill="none" />
      <path {...an('a-shimmer', -1.7)} d="M176 200 C 186 197 196 201 204 199 M136 168 C 144 166 152 170 160 168" stroke="#e9f3f4" strokeWidth="1.6" fill="none" />
      {[40, 52, 64, 300, 312, 324].map((x, i) => (
        <line key={x} {...an('a-sway', -i * 0.7)} x1={x} y1="200" x2={x + 3} y2="160" stroke="#5f7d4e" strokeWidth="3" strokeLinecap="round" />
      ))}
    </>
  ),

  /* ---------- scene dei video-racconti ---------- */
  cave: (g) => (
    <>
      {sky(g, '#2c2a48', '#8a6a7a')}
      {stars(11, 14)}
      <path d="M-10 220 L120 40 L210 92 L300 30 L420 220Z" fill="#4a4258" />
      <path d="M-10 220 L120 40 L160 72 L90 220Z" fill="#5a5068" opacity="0.7" />
      <path d="M300 30 L420 220 H360Z" fill="#3e3850" />
      <path d="M150 220 C 150 160 170 128 200 128 C 230 128 250 160 250 220Z" fill="#1c1826" />
      <g {...an('a-glow')}>{glow(g, 200, 176, 64, '#ffd9a0', 0.4)}</g>
      <path d="M0 206 C 120 196 280 212 400 200 V220 H0Z" fill="#2e2838" />
    </>
  ),
  broom: (g) => (
    <>
      {sky(g, '#f0c99a', '#fbefdc')}
      {glow(g, 320, 60, 80, '#fff0c2', 0.9)}
      <circle cx="320" cy="60" r="22" fill="#f6cf72" />
      <path d="M0 150 C 90 132 170 150 250 142 S 360 128 400 136 V220 H0Z" fill="#e0b47a" />
      <path d="M0 184 C 110 166 230 190 320 176 S 390 170 400 172 V220 H0Z" fill="#c8955c" />
      <g {...an('a-sway-s')} stroke="#6f8a4e" strokeWidth="3" strokeLinecap="round" fill="none">
        {[-64, -48, -32, -16, 0, 16, 32, 48, 64].map((a) => (
          <path key={a} d={`M150 176 Q ${150 + a * 0.5} 132 ${150 + a * 1.25} ${96 + Math.abs(a) * 0.55}`} />
        ))}
      </g>
      <g {...an('a-sway-s')} fill="#f4f0e0">
        {[-58, -30, 4, 34, 62].map((a, i) => (
          <circle key={a} cx={150 + a * 1.2} cy={102 + Math.abs(a) * 0.5 + (i % 2) * 6} r="2.2" />
        ))}
      </g>
      <ellipse cx="188" cy="180" rx="12" ry="5" fill="#c08850" />
      <path d="M208 162 C 203 168 203 178 207 183 L 219 183 C 223 178 223 168 218 162 Z" fill="#a8704a" />
      <rect x="208" y="157" width="10" height="6" rx="2" fill="#94603e" />
    </>
  ),
  bush: (g) => (
    <>
      {sky(g, '#3a2c3c', '#a0645a')}
      <g {...an('a-glow')}>{glow(g, 200, 128, 130, '#ffb347', 0.6)}</g>
      <path d="M-10 220 L260 40 L420 160 V220Z" fill="#5c4a48" />
      <path d="M0 190 C 120 170 280 186 400 176 V220 H0Z" fill="#3e3236" />
      <g transform="translate(200 156)">
        <g {...an('a-flicker')}>
          <path d="M-20 4 C -30 -20 -16 -36 -8 -50 C -6 -30 4 -32 2 -56 C 18 -38 28 -18 18 4Z" fill="#f59e42" />
          <path d="M-10 0 C -16 -14 -8 -26 -2 -34 C 0 -22 8 -24 8 -38 C 16 -22 18 -8 12 0Z" fill="#ffd36b" />
        </g>
        <path d="M-38 26 C -44 6 -28 -8 -14 -2 C -12 -16 12 -16 14 -4 C 30 -10 46 6 38 26Z" fill="#4c5a3a" />
        <path d="M-22 26 C -24 14 -14 8 -6 12 M6 12 C 14 6 26 12 24 26" stroke="#3a4630" strokeWidth="2" fill="none" />
      </g>
    </>
  ),
  flock: (g) => (
    <>
      {sky(g, '#cfe3ea', '#f7f2e6')}
      {glow(g, 90, 56, 70, '#fff4d0', 0.9)}
      <circle cx="90" cy="56" r="18" fill="#f4d27e" />
      <path d="M0 140 C 90 112 190 130 270 120 S 370 110 400 118 V220 H0Z" fill="#a9c48e" />
      <path d="M0 176 C 120 156 240 180 400 162 V220 H0Z" fill="#8cae74" />
      {[
        [120, 150],
        [160, 158],
        [205, 148],
        [250, 160],
        [300, 150],
        [90, 186],
        [230, 192],
        [330, 188],
      ].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <line x1="-6" y1="5" x2="-6" y2="13" stroke="#4a3f36" strokeWidth="2" />
          <line x1="6" y1="5" x2="6" y2="13" stroke="#4a3f36" strokeWidth="2" />
          <ellipse {...an('a-breathe', -i * 0.4)} cx="0" cy="0" rx="13" ry="8" fill="#fbf8f0" />
          <g {...an('a-graze', -i * 1.3)}>
            <circle cx={i % 2 ? -14 : 14} cy="-3" r="4.5" fill="#4a3f36" />
          </g>
        </g>
      ))}
      <path d="M362 206 V124 C 362 110 378 110 378 122" stroke="#6b4f33" strokeWidth="4" fill="none" strokeLinecap="round" />
    </>
  ),
  valley: (g) => (
    <>
      {sky(g, '#e9d2b0', '#f9f1e3')}
      {glow(g, 200, 70, 90, '#fff3d0', 0.8)}
      <path d="M-10 220 L-10 90 C 40 80 110 100 170 160 L190 220Z" fill="#b59b78" />
      <path d="M410 220 L410 84 C 360 76 290 100 230 160 L210 220Z" fill="#a58a68" />
      <path d="M140 220 C 175 186 225 186 260 220Z" fill="#c9b08a" />
      <path d="M172 220 C 188 198 212 196 228 220Z" fill="#8fb4c4" />
      <path {...an('a-shimmer')} d="M186 214 C 192 211 198 213 204 211" stroke="#e9f3f4" strokeWidth="1.5" fill="none" />
      {[
        [188, 212],
        [199, 206],
        [211, 214],
        [203, 217],
        [193, 205],
      ].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="3" ry="2" fill="#efe7d6" />
      ))}
      {[
        [30, 96],
        [62, 102],
        [94, 114],
      ].map(([x, y], i) => (
        <path key={`l${i}`} d={`M${x - 12} ${y} L${x} ${y - 14} L${x + 12} ${y}Z`} fill="#7a5a3e" />
      ))}
      {[
        [312, 98],
        [346, 92],
        [380, 96],
      ].map(([x, y], i) => (
        <path key={`r${i}`} d={`M${x - 15} ${y} L${x} ${y - 19} L${x + 15} ${y}Z`} fill="#4c3a30" />
      ))}
      <line x1="284" y1="150" x2="296" y2="60" stroke="#3a2c24" strokeWidth="3" />
      <path d="M296 60 l-5 11 l9 1z" fill="#3a2c24" />
    </>
  ),
  prison: (g) => (
    <>
      {sky(g, '#3a3330', '#5a4e46')}
      {Array.from({ length: 7 }, (_, r) =>
        Array.from({ length: 10 }, (_, c) => <rect key={`${r}-${c}`} x={c * 46 - (r % 2 ? 23 : 0)} y={r * 32} width="44" height="30" rx="3" fill="#4a413b" opacity="0.7" />),
      )}
      <g {...an('a-glow')}>{glow(g, 250, 60, 100, '#ffe2a6', 0.5)}</g>
      <rect x="222" y="34" width="56" height="50" rx="4" fill="#f7e2b0" />
      {[234, 248, 262].map((x) => (
        <rect key={x} x={x} y="34" width="5" height="50" fill="#2e2724" />
      ))}
      <g {...an('a-glow', -1.2)}>
        <path d="M222 84 L278 84 L232 220 L118 220Z" fill="#ffe7b0" opacity="0.18" />
      </g>
      <path d="M0 202 H400 V220 H0Z" fill="#2e2724" />
    </>
  ),
  egypt: (g) => (
    <>
      {sky(g, '#f2c88f', '#fbefd8')}
      {glow(g, 110, 70, 80, '#fff0c0', 0.9)}
      <circle cx="110" cy="70" r="24" fill="#f6cf6e" />
      <path d="M230 142 L300 70 L370 142Z" fill="#d9ae6c" />
      <path d="M300 70 L370 142 L320 142Z" fill="#c49456" />
      <path d="M170 142 L215 98 L260 142Z" fill="#d2a564" />
      <path d="M0 138 C 120 130 280 142 400 134 V220 H0Z" fill="#e3c08a" />
      <path d="M0 168 C 100 158 220 176 400 162 V198 C 260 208 120 194 0 202Z" fill="#7fa9bd" />
      <path {...an('a-shimmer')} d="M40 180 C 60 176 80 182 96 178 M250 172 C 270 168 290 174 306 170" stroke="#d6e8ee" strokeWidth="2" fill="none" />
      <path d="M0 202 C 120 194 260 208 400 198 V220 H0Z" fill="#a8b878" />
      {[
        [60, 214],
        [352, 210],
      ].map(([x, y], i) => (
        <g key={i}>
          <path d={`M${x} ${y} C ${x + 2} ${y - 30} ${x + 6} ${y - 50} ${x + 4} ${y - 70}`} stroke="#7a5a3e" strokeWidth="5" fill="none" />
          <path
            {...an('a-sway-s', -i * 1.7)}
            d={`M${x + 4} ${y - 70} c -20 -6 -34 2 -40 12 M${x + 4} ${y - 70} c 20 -8 34 0 40 10 M${x + 4} ${y - 70} c -10 -14 -24 -16 -32 -12 M${x + 4} ${y - 70} c 12 -14 26 -14 32 -8`}
            stroke="#5f8a4e"
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      ))}
    </>
  ),
  winepress: (g) => (
    <>
      {sky(g, '#e6d7b8', '#f8f2e4')}
      {glow(g, 320, 50, 70, '#fff4d2', 0.8)}
      <path d="M0 150 C 100 138 260 154 400 142 V220 H0Z" fill="#b8a27a" />
      <path d="M96 164 C 100 132 98 112 92 92" stroke="#5e4630" strokeWidth="10" fill="none" />
      <g {...an('a-sway-s')}>
        <circle cx="90" cy="70" r="40" fill="#6f8a55" />
        <circle cx="60" cy="90" r="28" fill="#7c9862" />
        <circle cx="122" cy="88" r="30" fill="#7c9862" />
      </g>
      <path d="M170 198 C 170 168 186 160 240 160 C 294 160 310 168 310 198Z" fill="#9c8a72" />
      <path d="M186 198 C 186 177 200 172 240 172 C 280 172 294 177 294 198Z" fill="#6e604f" />
      {[204, 228, 254, 278].map((x) => (
        <g key={x} {...an('a-sway', -x / 60)} stroke="#d6a94e" strokeWidth="2" strokeLinecap="round">
          <line x1={x} y1="194" x2={x - 5} y2="176" />
          <line x1={x} y1="194" x2={x} y2="173" />
          <line x1={x} y1="194" x2={x + 5} y2="176" />
        </g>
      ))}
      <path d="M0 202 C 120 194 280 208 400 200 V220 H0Z" fill="#9a8460" />
    </>
  ),
  torches: (g) => (
    <>
      {sky(g, '#0f1530', '#2b2f52')}
      {stars(5, 22)}
      <path d="M0 150 C 100 118 300 118 400 150 V220 H0Z" fill="#1b2140" />
      {[150, 180, 210, 240, 270].map((x, i) => (
        <path key={x} d={`M${x - 14} 182 L${x} ${164 - (i % 2) * 5} L${x + 14} 182Z`} fill="#2c2c48" />
      ))}
      {glow(g, 200, 150, 190, '#ffb347', 0.18)}
      {Array.from({ length: 23 }, (_, i) => {
        const a = Math.PI * (i / 22);
        const x = 200 - Math.cos(a) * 182;
        const y = 162 - Math.sin(a) * 44 + (i % 3) * 3;
        return (
          <g key={i} {...an('a-flicker', -((i * 0.29) % 1.1))}>
            <circle cx={x} cy={y} r="7" fill="#ffb347" opacity="0.28" />
            <path d={`M${x} ${y - 6} C ${x - 3} ${y - 2} ${x - 3} ${y + 2} ${x} ${y + 3} C ${x + 3} ${y + 2} ${x + 3} ${y - 2} ${x} ${y - 6}Z`} fill="#ffd36b" />
          </g>
        );
      })}
      <path d="M0 198 C 120 188 280 202 400 192 V220 H0Z" fill="#0b1026" />
    </>
  ),
  walls: (g) => (
    <>
      {sky(g, '#f1c9a0', '#fbf1e2')}
      {glow(g, 200, 92, 140, '#fff0c8', 0.85)}
      <circle cx="200" cy="88" r="22" fill="#f6d27e" />
      <g fill="#a8825e">
        <rect x="60" y="112" width="280" height="72" />
        {Array.from({ length: 14 }, (_, i) => (
          <rect key={i} x={64 + i * 20} y="104" width="12" height="10" />
        ))}
        <rect x="40" y="90" width="44" height="94" />
        <rect x="316" y="90" width="44" height="94" />
        {[40, 57, 74, 316, 333, 350].map((x) => (
          <rect key={x} x={x} y="82" width="10" height="10" />
        ))}
      </g>
      <path d="M186 184 V152 A 14 14 0 0 1 214 152 V184Z" fill="#5c4332" />
      <path d="M0 182 C 120 172 280 188 400 178 V220 H0Z" fill="#b9a27b" />
      <path d="M0 204 C 140 194 260 208 400 198 V220 H0Z" fill="#9a8460" />
    </>
  ),
  sycamore: (g, bare) => (
    <>
      {sky(g, '#f2cfa0', '#fbf2e2')}
      {glow(g, 100, 64, 90, '#fff2c8', 0.9)}
      <circle cx="100" cy="64" r="20" fill="#f4d07a" />
      <path d="M0 150 C 100 138 260 152 400 140 V220 H0Z" fill="#d8b68a" />
      <path d="M0 182 C 120 172 280 186 400 176 V220 H0Z" fill="#c9a06e" />
      <path d="M274 184 C 278 160 272 140 262 122 L 276 118 C 286 138 290 152 292 166 C 296 150 306 136 320 128 L 328 136 C 312 148 304 166 302 184Z" fill="#7a5a40" />
      <ellipse {...an('a-sway-s')} cx="262" cy="106" rx="58" ry="28" fill="#6f8a4e" />
      <ellipse {...an('a-sway-s', -1.5)} cx="322" cy="114" rx="46" ry="24" fill="#6f8a4e" />
      <ellipse {...an('a-sway-s', -2.3)} cx="292" cy="88" rx="52" ry="26" fill="#7d9a58" />
      {!bare && (
        <>
          <g {...an('e-peek')}>
            <circle cx="304" cy="116" r="5" fill="#5a3e2c" />
            <path d="M298 130 C 298 122 310 122 310 130Z" fill="#5a3e2c" />
          </g>
          <g fill="#8a6a52">
            {[34, 58, 82, 106, 130, 154, 178, 202].map((x, i) => (
              <g key={x} transform={`translate(${x} ${i % 2 ? 4 : 0})`}>
                <g {...an('a-bob', -i * 0.45)}>
                  <circle cx="0" cy="164" r="6" />
                  <path d="M-9 190 C -9 174 9 174 9 190Z" />
                </g>
              </g>
            ))}
          </g>
        </>
      )}
    </>
  ),
  palace: (g) => (
    <>
      {sky(g, '#3a2d4a', '#b07a6a')}
      <g {...an('a-glow')}>{glow(g, 200, 130, 150, '#ffd98a', 0.55)}</g>
      <path d="M70 70 H330 L314 56 H86Z" fill="#d8b77e" />
      <rect x="70" y="70" width="260" height="12" fill="#c69e62" />
      <rect x="182" y="96" width="36" height="90" fill="#ffe7b0" opacity="0.35" />
      {[84, 124, 164, 224, 264, 304].map((x) => (
        <g key={x}>
          <rect x={x} y="82" width="12" height="104" fill="#e8d2a6" />
          <rect x={x - 4} y="82" width="20" height="6" fill="#d2b07a" />
          <rect x={x - 4} y="180" width="20" height="6" fill="#d2b07a" />
        </g>
      ))}
      <path d="M80 186 H320 V196 H80Z" fill="#c9a97a" />
      <path d="M60 196 H340 V206 H60Z" fill="#b8966a" />
      <g {...an('e-tilt')}>
        <g transform="rotate(-14 200 176)">
          <rect x="198" y="112" width="4" height="64" rx="2" fill="#f2c94c" />
          <circle cx="200" cy="110" r="7" fill="#ffd96b" />
        </g>
      </g>
      <path d="M0 206 H400 V220 H0Z" fill="#5a4238" />
    </>
  ),
  tent: (g) => (
    <>
      {sky(g, '#0f1531', '#38406c')}
      {stars(19, 64)}
      <g {...an('a-glow')}>{glow(g, 150, 170, 70, '#ffcf8a', 0.55)}</g>
      <path d="M0 176 C 100 164 280 180 400 168 V220 H0Z" fill="#1b2140" />
      <path d="M86 188 L150 116 L214 188Z" fill="#8a6a52" />
      <path d="M150 116 L214 188 H190Z" fill="#6e5442" />
      <path {...an('a-glow', -1)} d="M138 188 L150 148 L163 188Z" fill="#ffd38a" />
      <line x1="150" y1="116" x2="150" y2="104" stroke="#6e5442" strokeWidth="3" strokeLinecap="round" />
      <line x1="232" y1="190" x2="226" y2="140" stroke="#8a6a52" strokeWidth="3" strokeLinecap="round" />
      <path d="M0 200 C 120 190 280 206 400 194 V220 H0Z" fill="#11162e" />
    </>
  ),
  house: (g) => (
    <>
      {sky(g, '#e7a98a', '#f6dcc0')}
      <g {...an('a-glow')}>{glow(g, 255, 140, 110, '#ffe2a0', 0.75)}</g>
      <path d="M0 150 C 100 140 260 154 400 144 V220 H0Z" fill="#c9a27a" />
      <path d="M0 196 C 120 186 200 200 400 188 V220 H0Z" fill="#b08a64" />
      <rect x="210" y="104" width="90" height="62" fill="#a07a58" />
      <path d="M200 106 L255 72 L310 106Z" fill="#7a5a40" />
      <rect x="244" y="130" width="22" height="36" fill="#ffd98e" />
      <rect x="220" y="118" width="14" height="12" fill="#ffe3a8" />
      <rect x="276" y="118" width="14" height="12" fill="#ffe3a8" />
      <path d="M248 166 C 224 180 150 188 110 202 S 30 216 0 220 H 64 C 120 210 176 198 206 188 S 254 176 262 166Z" fill="#ecdab8" />
      <g {...an('e-home')}>
        <g {...an('a-bob', 0, { animationDuration: '0.5s' })}>
          <circle cx="160" cy="176" r="5" fill="#6e5442" />
          <path d="M153 196 C 153 182 167 182 167 196Z" fill="#6e5442" />
        </g>
      </g>
    </>
  ),
  ashes: (g, bare) => (
    <>
      {sky(g, '#5d5866', '#a89a96')}
      <path d="M0 160 C 100 150 260 166 400 154 V220 H0Z" fill="#7a7070" />
      {glow(g, 200, 180, 80, '#ffb070', 0.35)}
      <path d="M110 190 C 140 160 260 160 290 190Z" fill="#9b928c" />
      <path d="M140 190 C 160 174 240 174 260 190Z" fill="#b3aaa2" />
      {[170, 196, 222, 184, 210].map((x, i) => (
        <circle key={x} {...an('a-twinkle', -i * 0.6)} cx={x} cy={i < 3 ? 185 : 180} r="1.8" fill="#ff9a50" opacity="0.8" />
      ))}
      {[150, 180, 230, 260, 205].map((x, i) => (
        <circle
          key={x}
          {...an('a-up', -i * 1.3, {
            '--dy': '-50px',
            animationDuration: '6s',
          })}
          cx={x}
          cy={170 - i * 6}
          r="1.6"
          fill="#e8e2dc"
          opacity={0.5 - i * 0.07}
        />
      ))}
      {!bare && (
        <>
          <g {...an('a-breathe')}>
            <circle cx="206" cy="160" r="6" fill="#4e4646" />
            <path d="M192 182 C 190 170 198 164 208 166 C 218 168 222 176 222 182Z" fill="#4e4646" />
          </g>
        </>
      )}
      <path d="M306 198 C 310 188 326 186 334 194 L 326 200Z" fill="#a8704a" />
      <path d="M0 198 C 120 190 280 206 400 194 V220 H0Z" fill="#5e5656" />
    </>
  ),
  shore: (g) => (
    <>
      {sky(g, '#f3c3a6', '#dfe8ee')}
      {glow(g, 90, 112, 90, '#fff0c8', 0.9)}
      <circle cx="90" cy="114" r="18" fill="#f8d68a" />
      <path d="M0 120 H400 V220 H0Z" fill="#9db6c6" />
      <path {...an('a-wave', -2)} d="M0 136 C 60 130 120 142 180 136 S 300 130 400 138 V220 H0Z" fill="#7e9fb4" />
      <g {...an('a-rock')}>
        <path d="M56 134 L104 134 L98 143 L62 143Z" fill="#6b4b36" />
        <path d="M78 134 V110 L94 130Z" fill="#fbf6ec" />
      </g>
      <path d="M140 220 C 190 178 280 160 400 158 V220Z" fill="#d9c29a" />
      <path d="M200 220 C 240 196 320 184 400 182 V220Z" fill="#c8ae84" />
      <g transform="translate(300 180)">
        <path {...an('a-sway')} d="M2 -20 C -8 -32 10 -40 0 -56" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="3" fill="none" strokeLinecap="round" />
        <ellipse cx="0" cy="6" rx="22" ry="5" fill="#5a4034" />
        <g {...an('a-flicker')}>
          <path d="M-7 4 C -11 -6 -2 -12 0 -18 C 2 -10 11 -8 7 4Z" fill="#f59e42" />
          <path d="M-3 4 C -5 -2 0 -6 1 -10 C 2 -5 6 -3 3 4Z" fill="#ffd36b" />
        </g>
      </g>
    </>
  ),
  courtyard: (g) => (
    <>
      {sky(g, '#141a36', '#3b3456')}
      {stars(23, 18)}
      <rect x="0" y="96" width="400" height="124" fill="#2f2a40" />
      <path d="M50 220 V152 A 26 26 0 0 1 102 152 V220Z" fill="#191624" />
      <g {...an('a-glow')}>{glow(g, 200, 170, 120, '#ffb347', 0.5)}</g>
      <g transform="translate(336 96)" fill="#141020">
        <g {...an('a-graze', -2, { animationDuration: '5s' })}>
          <path d="M-12 0 C -16 -12 -6 -18 2 -16 C 2 -22 8 -26 12 -22 L 18 -20 L 13 -17 C 14 -10 11 -3 5 0Z" />
          <path d="M6 -27 L8 -31 L10 -27 L12 -30 L13 -25Z" />
        </g>
        <path d="M-12 -2 C -24 -8 -24 -22 -16 -26 C -18 -18 -14 -10 -8 -6Z" />
        <path d="M-2 0 V7 M4 0 V7" stroke="#141020" strokeWidth="2" />
      </g>
      {[150, 252].map((x) => (
        <g key={x} {...an('a-breathe', -x / 90)} fill="#1d1828">
          <circle cx={x} cy="168" r="8" />
          <path d={`M${x - 14} 204 C ${x - 14} 180 ${x + 14} 180 ${x + 14} 204Z`} />
        </g>
      ))}
      <g transform="translate(200 190)">
        <path d="M-28 10 L28 10 L22 4 L-22 4Z" fill="#4a3a30" />
        <g {...an('a-flicker')}>
          <path d="M-12 4 C -20 -14 -6 -24 0 -40 C 6 -24 20 -14 12 4Z" fill="#f59e42" />
          <path d="M-5 4 C -9 -6 -2 -12 0 -22 C 3 -12 9 -6 5 4Z" fill="#ffd36b" />
        </g>
      </g>
      <path d="M0 200 H400 V220 H0Z" fill="#221e30" />
    </>
  ),
  ladder: (g, bare) => (
    <>
      {sky(g, '#141a3a', '#3e4a7a')}
      {stars(31, 40)}
      <g {...an('a-glow')}>{glow(g, 306, 26, 110, '#fff0c0', 0.65)}</g>
      <g {...an('a-glow', -1.7)}>
        <path d="M152 196 L296 20 L322 20 L184 196Z" fill="#fff0c0" opacity="0.16" />
      </g>
      <g stroke="#f5e3b0" strokeWidth="2.5" strokeLinecap="round" opacity="0.85">
        <line x1="156" y1="194" x2="298" y2="24" />
        <line x1="178" y1="194" x2="318" y2="24" />
        {Array.from({ length: 12 }, (_, i) => {
          const t = (i + 0.5) / 12;
          return <line key={i} x1={156 + 142 * t} y1={194 - 170 * t} x2={178 + 140 * t} y2={194 - 170 * t} />;
        })}
      </g>
      {[0.1, 0.3, 0.5, 0.7].map((t, i) => (
        <circle
          key={t}
          {...an('a-climb', -i * 1.5, i % 2 ? { '--dx': '-56px', '--dy': '68px' } : { '--dx': '56px', '--dy': '-68px' })}
          cx={167 + 141 * (i % 2 ? t + 0.25 : t) + (i % 2 ? 4 : -4)}
          cy={186 - 170 * (i % 2 ? t + 0.25 : t)}
          r="3"
          fill="#fff6dc"
          opacity="0.9"
        />
      ))}
      <path d="M0 184 C 100 174 280 190 400 180 V220 H0Z" fill="#1c2244" />
      <ellipse cx="96" cy="198" rx="13" ry="7" fill="#5c5e74" />
      {!bare && (
        <>
          <g {...an('a-breathe')}>
            <circle cx="112" cy="192" r="6" fill="#3a3c58" />
            <path d="M118 202 C 124 188 176 188 190 198 L 190 204 L 118 204Z" fill="#3a3c58" />
          </g>
        </>
      )}
    </>
  ),
  bones: (g) => (
    <>
      {sky(g, '#d9c4a6', '#f3e8d6')}
      {glow(g, 200, 70, 120, '#fff4d8', 0.7)}
      <path d="M0 112 L60 72 L120 104 L180 62 L250 100 L320 66 L400 98 V220 H0Z" fill="#b89e7c" />
      <path d="M0 140 C 120 126 280 144 400 130 V220 H0Z" fill="#cdb28c" />
      <g fill="#f4efe4" stroke="#cfc2aa" strokeWidth="1">
        {[
          [60, 170, 20],
          [110, 186, -30],
          [160, 166, 60],
          [210, 190, 10],
          [260, 172, -50],
          [310, 188, 35],
          [352, 166, -15],
          [88, 206, 70],
          [190, 210, -20],
          [290, 208, 50],
          [30, 190, -40],
          [240, 152, 15],
        ].map(([x, y, a]) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${a})`}>
            <rect x="-12" y="-2" width="24" height="4" rx="2" />
            <circle cx="-12" cy="-2.5" r="3" />
            <circle cx="-12" cy="2.5" r="3" />
            <circle cx="12" cy="-2.5" r="3" />
            <circle cx="12" cy="2.5" r="3" />
          </g>
        ))}
      </g>
      <g stroke="#ffffff" strokeOpacity="0.7" strokeWidth="2" fill="none" strokeLinecap="round">
        <path {...an('a-shimmer', 0, { animationDuration: '2.2s' })} d="M30 52 C 70 40 100 64 140 50" />
        <path {...an('a-shimmer', -1.1, { animationDuration: '2.6s' })} d="M60 70 C 90 62 110 78 140 70" />
        <path {...an('a-shimmer', -0.6, { animationDuration: '2.4s' })} d="M250 40 C 290 28 320 52 362 38" />
      </g>
    </>
  ),
  pool: (g, bare) => (
    <>
      {sky(g, '#f0d2ae', '#fbf2e4')}
      {glow(g, 200, 60, 110, '#fff2cc', 0.8)}
      <rect x="10" y="68" width="150" height="10" fill="#c9a87c" />
      <rect x="240" y="68" width="150" height="10" fill="#c9a87c" />
      {[24, 72, 120, 280, 328, 376].map((x) => (
        <rect key={x} x={x - 5} y="78" width="10" height="84" fill="#e6d2ae" />
      ))}
      <rect x="0" y="160" width="400" height="60" fill="#d8bf98" />
      <path d="M112 168 H288 L312 206 H88Z" fill="#7fb0c6" />
      <path {...an('a-shimmer')} d="M140 186 C 150 182 160 190 170 186 M220 194 C 230 190 240 198 250 194" stroke="#e9f3f4" strokeWidth="2" fill="none" />
      <ellipse {...an('a-ripple')} cx="200" cy="186" rx="22" ry="6" fill="none" stroke="#e9f3f4" strokeWidth="1.5" />
      <ellipse {...an('a-ripple', -1.8)} cx="200" cy="186" rx="22" ry="6" fill="none" stroke="#e9f3f4" strokeWidth="1.5" />
      {!bare && (
        <>
          <rect x="28" y="178" width="56" height="8" rx="3" fill="#b5835a" />
          <g {...an('a-breathe')}>
            <circle cx="38" cy="173" r="5" fill="#6e5442" />
            <path d="M44 178 C 50 169 76 169 82 178Z" fill="#6e5442" />
          </g>
          <rect x="320" y="184" width="52" height="8" rx="3" fill="#b5835a" />
          <circle cx="364" cy="179" r="5" fill="#8a6a52" />
        </>
      )}
      <path d="M322 184 C 328 175 352 175 358 184Z" fill="#8a6a52" />
    </>
  ),
  lions: (g) => (
    <>
      {sky(g, '#2a2230', '#4a3a3a')}
      <ellipse cx="200" cy="8" rx="70" ry="22" fill="#f8e2a8" opacity="0.9" />
      <g {...an('a-glow')}>{glow(g, 200, 130, 150, '#ffe2a0', 0.35)}</g>
      <g {...an('a-glow', -1.6)}>
        <path d="M140 10 L96 220 H304 L260 10Z" fill="#ffe7b0" opacity="0.12" />
      </g>
      <path d="M0 0 H124 C 104 80 84 150 64 220 H0Z" fill="#231c24" />
      <path d="M400 0 H276 C 296 80 316 150 336 220 H400Z" fill="#231c24" />
      <path d="M0 198 C 120 190 280 206 400 194 V220 H0Z" fill="#1c161c" />
      <circle cx="200" cy="140" r="7" fill="#3a2e30" />
      <path d="M188 198 L192 152 C 196 147 204 147 208 152 L212 198Z" fill="#3a2e30" />
      {[
        [112, 190, 1],
        [292, 192, -1],
      ].map(([x, y, d]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${d} 1)`} fill="#5a4636">
          <ellipse {...an('a-breathe', -x / 100)} cx="0" cy="0" rx="30" ry="10" />
          <circle cx="-28" cy="-9" r="13" />
          <circle cx="-32" cy="-7" r="6" fill="#6e5844" />
          <path {...an('a-sway', -x / 70)} d="M28 -2 C 42 -8 48 2 40 6" stroke="#5a4636" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
      ))}
    </>
  ),
  furnace: (g, bare) => (
    <>
      {sky(g, '#3a1e1e', '#7a3a26')}
      <path d="M50 220 V92 Q 200 18 350 92 V220Z" fill="#5a3426" />
      {Array.from({ length: 5 }, (_, r) => (
        <line key={r} x1="50" x2="350" y1={110 + r * 22} y2={110 + r * 22} stroke="#4a2a20" strokeWidth="2" />
      ))}
      <g {...an('a-glow')}>{glow(g, 200, 160, 140, '#ffb347', 0.7)}</g>
      <path d="M118 220 V152 A 82 70 0 0 1 282 152 V220Z" fill="#ffcf6b" />
      {[134, 170, 206, 242].map((x, i) => (
        <g key={x} {...an('a-flicker', -i * 0.3)}>
          <path d={`M${x} 220 C ${x - 12} 196 ${x + 4} 176 ${x + 10} ${150 + (i % 2) * 12} C ${x + 18} 178 ${x + 34} 196 ${x + 24} 220Z`} fill="#f59e42" opacity="0.85" />
        </g>
      ))}
      {!bare && (
        <>
          {[164, 188, 212, 236].map((x, i) => (
            <g key={x} {...(i === 3 ? an('a-glow') : an('a-bob', -i * 0.6, { animationDuration: '3.4s' }))} fill={i === 3 ? '#fff6dc' : '#6a2a1a'}>
              <circle cx={x} cy="176" r="6" />
              <path d={`M${x - 8} 212 L${x - 5} 184 C ${x - 3} 181 ${x + 3} 181 ${x + 5} 184 L${x + 8} 212Z`} />
            </g>
          ))}
        </>
      )}
      <path d="M0 210 H400 V220 H0Z" fill="#2a1612" />
    </>
  ),
  temple: (g) => (
    <>
      {sky(g, '#2e2a48', '#8a6a7a')}
      {stars(41, 14)}
      <rect x="90" y="84" width="220" height="118" fill="#d9c39a" />
      <path d="M78 86 L200 44 L322 86Z" fill="#b9a07a" />
      <rect x="168" y="122" width="64" height="80" fill="#3a2a2a" />
      <g {...an('a-glow')}>{glow(g, 200, 160, 64, '#ffd27a', 0.75)}</g>
      <rect x="198" y="158" width="4" height="40" fill="#e8b84e" />
      <path {...an('a-flicker')} d="M200 146 C 196 152 196 157 200 158 C 204 157 204 152 200 146Z" fill="#ffd36b" />
      <rect x="150" y="112" width="12" height="90" fill="#efe0bf" />
      <rect x="238" y="112" width="12" height="90" fill="#efe0bf" />
      <path d="M136 202 H264 V210 H136Z" fill="#c4ab82" />
      <path d="M0 208 H400 V220 H0Z" fill="#3a3040" />
    </>
  ),
  ruins: (g) => (
    <>
      {sky(g, '#c9a08a', '#efdcc8')}
      {glow(g, 300, 76, 90, '#fff0cc', 0.7)}
      <circle cx="300" cy="76" r="18" fill="#f2c97a" />
      <g fill="#a08066">
        <path d="M14 192 V120 L34 110 L48 124 L62 108 L80 130 V192Z" />
        <path d="M104 192 V142 L120 132 L134 148 L148 138 V192Z" />
        <rect x="164" y="112" width="18" height="80" />
        <rect x="218" y="112" width="18" height="80" />
        <path d="M252 192 V128 L270 118 L284 134 L302 122 L318 140 V192Z" />
        <path d="M340 192 V152 L356 144 L372 158 L390 148 V192Z" />
      </g>
      <path d="M182 192 V138 A 18 18 0 0 1 218 138 V192Z" fill="#3a2a24" />
      <path {...an('a-sway')} d="M196 124 C 188 110 204 100 196 84" stroke="#6a5a54" strokeOpacity="0.5" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M0 186 C 120 178 280 194 400 182 V220 H0Z" fill="#8a6a52" />
      {[90, 98, 160, 240, 248, 330].map((x, i) => (
        <rect key={x} x={x} y={190 + (i % 2) * 6} width={10 + (i % 3) * 4} height="7" rx="2" fill="#a08066" />
      ))}
    </>
  ),
  gethsemane: (g, bare) => (
    <>
      {sky(g, '#10162e', '#2c3658')}
      {stars(47, 22)}
      <g {...an('a-glow')}>{glow(g, 322, 46, 70, '#f3e7c4', 0.4)}</g>
      <circle cx="322" cy="46" r="16" fill="#f3e7c4" />
      <path d="M0 172 C 100 158 280 174 400 162 V220 H0Z" fill="#18203c" />
      {[
        [76, 154],
        [312, 150],
      ].map(([x, y]) => (
        <g key={x}>
          <path d={`M${x - 5} ${y + 22} C ${x - 10} ${y} ${x + 8} ${y - 6} ${x} ${y - 26} L ${x + 7} ${y - 26} C ${x + 14} ${y - 4} ${x + 2} ${y + 4} ${x + 7} ${y + 22}Z`} fill="#2a2a34" />
          <g {...an('a-sway-s', -x / 80)}>
            <ellipse cx={x} cy={y - 38} rx="44" ry="22" fill="#2b3838" />
            <ellipse cx={x + 20} cy={y - 48} rx="26" ry="14" fill="#324242" />
          </g>
        </g>
      ))}
      <path d="M204 200 C 204 182 220 172 240 176 C 254 180 258 194 256 202Z" fill="#3a3c52" />
      {!bare && (
        <>
          <g {...an('a-breathe')}>
            <circle cx="198" cy="164" r="6" fill="#0f1428" />
            <path d="M184 200 L188 176 C 190 170 200 168 204 174 L 214 184 L 222 182 L 222 190 L 210 192 L 208 200Z" fill="#0f1428" />
          </g>
        </>
      )}
      <path d="M0 198 C 120 188 280 206 400 194 V220 H0Z" fill="#0e1428" />
    </>
  ),
  touch: (g, bare) => (
    <>
      {sky(g, '#efc29c', '#fbeee0')}
      <path d="M0 168 C 100 154 280 172 400 158 V220 H0Z" fill="#d9b48c" />
      <g {...an('a-glow')}>{glow(g, 201, 143, 70, '#fff4d2', 0.95)}</g>
      <path d="M0 196 C 120 188 280 202 400 192 V220 H0Z" fill="#b38c66" />
      {!bare && (
        <>
          <g fill="#6a4c3a">
            <circle cx="244" cy="94" r="10" />
            <path d="M232 108 C 228 130 226 160 222 196 H268 C 264 160 260 130 256 108 C 250 104 238 104 232 108Z" />
            <circle cx="176" cy="140" r="9" />
            <path d="M167 150 C 160 162 158 176 160 188 L 188 188 C 190 174 188 160 184 150 C 180 146 171 146 167 150Z" />
            <path d="M156 197 C 156 187 164 183 176 185 L 202 187 C 208 189 208 197 202 198Z" />
          </g>
          <g stroke="#6a4c3a" strokeLinecap="round" fill="none">
            <path d="M236 116 C 226 126 216 134 206 140" strokeWidth="7" />
            <path {...an('e-reach')} d="M181 156 C 188 152 192 148 196 145" strokeWidth="6" />
          </g>
        </>
      )}
    </>
  ),
  waves: (g, bare) => (
    <>
      {sky(g, '#121a36', '#3a4a72')}
      {stars(53, 14)}
      <ellipse {...an('a-drift', -3, { animationDuration: '10s' })} cx="96" cy="40" rx="120" ry="22" fill="#0e1430" opacity="0.7" />
      <ellipse {...an('a-drift', -9, { animationDuration: '13s' })} cx="330" cy="30" rx="110" ry="20" fill="#0e1430" opacity="0.6" />
      <g {...an('a-glow')}>{glow(g, 252, 128, 90, '#fff1c9', 0.55)}</g>
      <path {...an('a-wave', -1, { animationDuration: '2.4s' })} d="M0 150 C 50 138 90 156 140 146 S 230 136 280 150 S 360 140 400 146 V220 H0Z" fill="#2c4a6e" />
      <g {...an('a-rock-big', -0.6, { animationDuration: '2.3s' })}>
        <path d="M34 140 L82 140 L76 149 L40 149Z" fill="#1c1c28" />
        <path d="M56 140 V118 L70 136Z" fill="#c8cfdc" />
      </g>
      {!bare && (
        <>
          <g fill="#f4ead8">
            <circle cx="254" cy="106" r="8" />
            <path d="M245 117 C 242 134 240 150 238 166 H270 C 268 150 266 134 263 117 C 258 113 250 113 245 117Z" />
          </g>
          <path d="M248 126 C 240 136 230 144 220 150" stroke="#f4ead8" strokeWidth="6" strokeLinecap="round" fill="none" />
          <g {...an('a-bob', 0, { animationDuration: '1.3s' })}>
            <g fill="#141a2e">
              <circle cx="206" cy="160" r="7" />
              <path d="M196 176 C 196 168 202 166 208 168 C 214 170 216 176 216 180Z" />
            </g>
            <path d="M210 162 C 212 156 214 152 218 150" stroke="#141a2e" strokeWidth="5" strokeLinecap="round" fill="none" />
          </g>
        </>
      )}
      <path {...an('a-wave', -0.5, { animationDuration: '2s' })} d="M0 176 C 40 164 80 182 120 172 C 160 162 190 184 230 174 S 300 162 340 176 S 380 168 400 172 V220 H0Z" fill="#1f3a5c" />
      <path d="M0 196 C 60 184 120 202 180 192 S 300 184 400 194 V220 H0Z" fill="#16304e" />
      <path
        {...an('a-shimmer', 0, { animationDuration: '1.6s' })}
        d="M150 176 C 170 168 186 172 196 180 M268 170 C 286 162 304 166 314 174"
        stroke="#9fb8d4"
        strokeOpacity="0.5"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
    </>
  ),
  deep: (g) => (
    <>
      {sky(g, '#2c6f8c', '#0a1a2e')}
      {glow(g, 200, 0, 170, '#d8f0ff', 0.45)}
      <g {...an('a-glow')}>
        <g fill="#e8f6ff" opacity="0.08">
          <path d="M150 0 L176 0 L120 220 L70 220Z" />
          <path d="M206 0 L226 0 L250 220 L206 220Z" />
          <path d="M250 0 L268 0 L360 220 L320 220Z" />
        </g>
      </g>
      <g {...an('a-swim', 0, { animationDuration: '5s' })}>
        <path d="M86 122 C 120 82 226 80 276 112 C 296 124 296 136 276 148 C 226 178 120 168 86 134Z" fill="#173a52" />
        <path {...an('a-sway', 0, { animationDuration: '1.6s' })} d="M90 128 L 46 94 L 58 128 L 46 162Z" fill="#173a52" />
        <path d="M276 132 C 262 136 250 136 240 134" stroke="#0a1a2e" strokeWidth="2" fill="none" strokeLinecap="round" />
        <circle cx="256" cy="116" r="3.5" fill="#cfe6f2" />
        <path d="M150 104 C 170 98 200 98 220 104" stroke="#2a5674" strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>
      {[
        [300, 110, 3],
        [310, 92, 2.2],
        [304, 74, 1.6],
        [120, 70, 2],
        [128, 52, 1.4],
      ].map(([x, y, r], i) => (
        <circle
          key={`${x}-${y}`}
          {...an('a-up', -i * 0.9, {
            '--dy': '-70px',
            '--dx': '4px',
            animationDuration: '4.5s',
          })}
          cx={x}
          cy={y + 30}
          r={r}
          fill="none"
          stroke="#cfe6f2"
          strokeOpacity="0.6"
        />
      ))}
      <g fill="none" strokeLinecap="round" strokeWidth="5">
        <path {...an('a-sway')} d="M30 220 C 22 196 40 186 30 160 C 24 144 34 134 30 120" stroke="#2f6a4a" />
        <path {...an('a-sway', -1.3)} d="M54 220 C 62 200 48 190 58 170" stroke="#3a7a52" />
        <path {...an('a-sway', -2.1)} d="M340 220 C 330 196 352 184 340 156 C 334 140 346 128 342 112" stroke="#2f6a4a" />
        <path {...an('a-sway', -0.7)} d="M366 220 C 374 202 360 192 370 176" stroke="#3a7a52" />
      </g>
      <path d="M0 204 C 100 194 300 210 400 200 V220 H0Z" fill="#0a1626" />
    </>
  ),
  chariots: (g) => (
    <>
      {sky(g, '#3a2a4a', '#e59a6a')}
      <g {...an('a-glow')}>{glow(g, 200, 96, 200, '#ff9a3c', 0.45)}</g>
      <path d="M0 152 C 60 94 130 70 200 64 C 270 70 340 94 400 152 V220 H0Z" fill="#7a5a52" />
      {[
        [56, 124],
        [100, 98],
        [148, 80],
        [200, 72],
        [252, 80],
        [300, 98],
        [344, 124],
        [124, 122],
        [276, 122],
      ].map(([x, y], i) => (
        <g key={x + y * 1000} {...an('e-appear', 1.2 + [3, 1, 0, 4, 2, 5, 6, 7, 8][i] * 0.55)}>
          <g transform={`translate(${x} ${y})`}>
            <g {...an('a-flicker', -i * 0.27)}>
              <path d="M-9 0 C -11 -10 -2 -15 0 -24 C 2 -15 11 -10 9 0Z" fill="#ff8a2c" />
              <path d="M-4 0 C -5 -6 0 -9 1 -14 C 2 -8 6 -6 4 0Z" fill="#ffd36b" />
            </g>
            <circle cx="0" cy="5" r="6" fill="none" stroke="#ffcf6b" strokeWidth="2" />
            <path d="M-6 5 H6 M-3 0 L3 10 M3 0 L-3 10" stroke="#ffcf6b" strokeWidth="1.2" />
          </g>
        </g>
      ))}
      <path d="M110 220 C 140 182 260 182 290 220Z" fill="#4a3632" />
      <g fill="#6a4c40">
        <rect x="168" y="178" width="64" height="24" />
        <rect x="160" y="168" width="16" height="34" />
        <rect x="224" y="168" width="16" height="34" />
      </g>
      <rect x="194" y="186" width="12" height="16" fill="#2e2020" />
      <g fill="#2a1e1e">
        <circle cx="146" cy="196" r="4" />
        <path d="M140 210 C 140 200 152 200 152 210Z" />
        <circle cx="134" cy="199" r="3.5" />
        <path d="M129 211 C 129 203 139 203 139 211Z" />
      </g>
      <g stroke="#2a1e1e" strokeWidth="2" strokeLinecap="round">
        {[18, 34, 50, 66, 334, 350, 366, 382].map((x) => (
          <line key={x} x1={x} y1="214" x2={x + 4} y2="190" />
        ))}
      </g>
      <path d="M0 212 H400 V220 H0Z" fill="#2a1e1e" />
    </>
  ),
  redsea: (g, bare) => (
    <>
      {sky(g, '#e6c29a', '#f8ecdc')}
      {glow(g, 200, 92, 90, '#fff4d0', 0.9)}
      <path d="M196 92 H204 L250 220 H150Z" fill="#e2c99a" />
      <path d="M200 92 L 200 220" stroke="#d2b684" strokeWidth="2" strokeDasharray="4 8" />
      <g {...an('e-part-l')}>
        <path d="M0 40 C 40 34 80 52 120 50 C 150 50 176 70 196 92 L 150 220 H0Z" fill="#3f7394" />
        <path d="M0 40 C 40 34 80 52 120 50 C 150 50 176 70 196 92 L 190 108 C 170 86 146 70 118 68 C 80 68 40 54 0 60Z" fill="#7fb0cc" />
        <g stroke="#a9cde0" strokeOpacity="0.45" strokeWidth="2" fill="none" strokeLinecap="round">
          <path {...an('a-shimmer')} d="M20 110 C 60 104 100 116 140 112" />
          <path {...an('a-shimmer', -1.5)} d="M10 160 C 50 152 90 166 130 160" />
        </g>
      </g>
      <g {...an('e-part-r')}>
        <path d="M400 40 C 360 34 320 52 280 50 C 250 50 224 70 204 92 L 250 220 H400Z" fill="#3f7394" />
        <path d="M400 40 C 360 34 320 52 280 50 C 250 50 224 70 204 92 L 210 108 C 230 86 254 70 282 68 C 320 68 360 54 400 60Z" fill="#7fb0cc" />
        <g stroke="#a9cde0" strokeOpacity="0.45" strokeWidth="2" fill="none" strokeLinecap="round">
          <path {...an('a-shimmer', -0.8)} d="M380 110 C 340 104 300 116 260 112" />
          <path {...an('a-shimmer', -2.2)} d="M390 160 C 350 152 310 166 270 160" />
        </g>
      </g>
      {!bare && (
        <>
          <g fill="#6a4c3a">
            {[
              [198, 132, 2.4],
              [206, 150, 3],
              [192, 168, 3.6],
              [210, 192, 4.4],
            ].map(([x, y, r], i) => (
              <g key={y} {...an('e-cross-sea', (3 - i) * 0.6)}>
                <circle cx={x} cy={y} r={r} />
                <path d={`M${x - r * 1.4} ${y + r * 3.6} C ${x - r * 1.4} ${y + r} ${x + r * 1.4} ${y + r} ${x + r * 1.4} ${y + r * 3.6}Z`} />
              </g>
            ))}
          </g>
        </>
      )}
    </>
  ),
  loaves: (g) => (
    <>
      {sky(g, '#cfe3e8', '#f6efdd')}
      {glow(g, 320, 60, 70, '#fff3cf', 0.8)}
      <circle cx="320" cy="60" r="16" fill="#f5d98e" />
      <path d="M0 104 H400 V130 H0Z" fill="#8fb4c4" />
      <path {...an('a-shimmer')} d="M40 112 h26 M150 116 h18 M290 111 h24" stroke="#e9f3f4" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M0 124 C 100 108 260 112 400 118 V220 H0Z" fill="#9cbf7a" />
      <g fill="#6e7a52">
        {Array.from({ length: 34 }, (_, i) => (
          <circle key={i} {...(i % 3 ? {} : an('a-bob', -i * 0.3))} cx={20 + ((i * 37) % 360)} cy={128 + (i % 4) * 7} r="2.2" />
        ))}
      </g>
      <path d="M0 160 C 120 148 280 162 400 152 V220 H0Z" fill="#86ad66" />
      <ellipse cx="200" cy="168" rx="70" ry="14" fill="#c9a26a" />
      <path d="M130 168 C 134 200 150 210 200 210 C 250 210 266 200 270 168Z" fill="#a87a48" />
      <g stroke="#8a6238" strokeWidth="2" fill="none">
        <path d="M136 182 C 170 190 230 190 264 182" />
        <path d="M142 196 C 176 202 224 202 258 196" />
      </g>
      <g fill="#d9a35e">
        {[150, 172, 194, 216, 238].map((x, i) => (
          <ellipse key={x} {...an('e-appear', 1 + i * 0.7)} cx={x + 6} cy={162 - (i % 2) * 6} rx="15" ry="9" />
        ))}
      </g>
      <g fill="#b0bcc4">
        <path d="M170 150 C 186 140 210 140 224 150 C 210 158 186 158 170 150Z M224 150 L 236 142 L 236 158Z" />
        <path d="M184 140 C 198 132 218 132 230 140 C 218 148 198 148 184 140Z M230 140 L 242 133 L 242 147Z" />
      </g>
      <path d="M0 212 C 120 204 280 216 400 208 V220 H0Z" fill="#6e9452" />
    </>
  ),
  jar: (g) => (
    <>
      {sky(g, '#5a3c30', '#a8785a')}
      <path d="M276 190 V76 A 35 35 0 0 1 346 76 V190Z" fill="#ffe2a8" opacity="0.9" />
      <g {...an('a-glow')}>{glow(g, 200, 160, 150, '#ffcf8a', 0.55)}</g>
      <path d="M0 190 H400 V220 H0Z" fill="#6a4a3a" />
      <path d="M128 196 C 104 174 104 134 128 118 L 132 104 H 180 L 184 118 C 208 134 208 174 184 196Z" fill="#b4724a" />
      <rect x="126" y="98" width="60" height="9" rx="3" fill="#9a5e3a" />
      <path d="M114 150 C 136 158 176 158 198 150" stroke="#e0a070" strokeWidth="3" fill="none" />
      <path d="M118 168 C 140 176 172 176 194 168" stroke="#e0a070" strokeWidth="3" fill="none" />
      <path d="M232 196 C 218 184 218 158 236 150 L 236 134 H 252 L 252 150 C 270 158 270 184 256 196Z" fill="#c4885a" />
      <path d="M252 140 C 266 138 272 150 262 160" stroke="#c4885a" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M234 134 L 226 128 L 238 128Z" fill="#c4885a" />
      <path d="M232 172 C 240 176 250 176 256 172" stroke="#e6b07a" strokeWidth="2.5" fill="none" />
      <g stroke="#7a5236" strokeWidth="4" strokeLinecap="round">
        <line x1="62" y1="204" x2="112" y2="196" />
        <line x1="70" y1="194" x2="106" y2="206" />
      </g>
    </>
  ),
  table: (g) => (
    <>
      {sky(g, '#3a2c44', '#8a6060')}
      <g fill="#5e4656">
        {[40, 150, 260].map((x) => (
          <path key={x} d={`M${x} 160 V90 A 50 50 0 0 1 ${x + 100} 90 V160Z`} />
        ))}
      </g>
      <g {...an('a-glow')}>{glow(g, 200, 120, 160, '#ffd27a', 0.6)}</g>
      {[90, 200, 310].map((x, i) => (
        <g key={x}>
          <rect x={x - 2} y="68" width="4" height="14" fill="#e8b84e" />
          <path {...an('a-flicker', -i * 0.37)} d={`M${x} 58 C ${x - 4} 64 ${x - 4} 68 ${x} 69 C ${x + 4} 68 ${x + 4} 64 ${x} 58Z`} fill="#ffd36b" />
        </g>
      ))}
      <g fill="#2e2030">
        {[
          [110, 128, 'M92 170 C 92 146 128 146 128 170Z'],
          [290, 128, 'M272 170 C 272 146 308 146 308 170Z'],
          [200, 122, 'M182 166 C 182 140 218 140 218 166Z'],
        ].map(([x, y, d], i) => (
          <g key={x} {...an('a-breathe', -i * 1.1)}>
            <circle cx={x} cy={y} r="11" />
            <path d={d as string} />
          </g>
        ))}
      </g>
      <rect x="60" y="160" width="280" height="12" rx="3" fill="#efe2c4" />
      <path d="M66 172 H334 V196 H66Z" fill="#e0cfa8" />
      <g fill="#d9a35e">
        <ellipse cx="140" cy="156" rx="14" ry="7" />
        <ellipse cx="248" cy="156" rx="12" ry="6" />
      </g>
      <g fill="#e8b84e">
        <path d="M188 148 H204 C 204 156 200 160 196 160 C 192 160 188 156 188 148Z" />
        <rect x="194" y="160" width="4" height="0.1" />
      </g>
      <ellipse cx="196" cy="160" rx="6" ry="1.6" fill="#c99a3a" />
      <path d="M0 196 H400 V220 H0Z" fill="#3a2a30" />
    </>
  ),
  ark: (g) => (
    <>
      {sky(g, '#7d8ea6', '#e9e2d6')}
      {glow(g, 300, 70, 110, '#fff2cf', 0.75)}
      <ellipse {...an('a-drift', -4)} cx="110" cy="46" rx="120" ry="22" fill="#6a7890" opacity="0.6" />
      <ellipse {...an('a-drift', -13)} cx="60" cy="64" rx="90" ry="14" fill="#6a7890" opacity="0.45" />
      <path d="M300 150 L330 112 L348 126 L366 104 L400 150Z" fill="#7a8a7a" />
      <path d="M0 146 H400 V220 H0Z" fill="#6f8fa6" />
      <path {...an('a-wave', -1.2)} d="M0 162 C 60 154 120 168 180 160 S 300 152 400 162 V220 H0Z" fill="#5a7e98" />
      <g {...an('a-rock', 0, { animationDuration: '4.4s' })}>
        <path d="M70 148 H250 L232 176 H92Z" fill="#7a5236" />
        <path d="M70 148 H250 L246 154 H74Z" fill="#8f6444" />
        <path d="M100 148 V124 H220 V148Z" fill="#9a6e4c" />
        <path d="M92 126 L160 104 L228 126Z" fill="#6e4a30" />
        <rect x="150" y="130" width="20" height="10" fill="#ffe3a8" />
        <g stroke="#6a4630" strokeWidth="1.5">
          <line x1="92" y1="160" x2="228" y2="160" />
          <line x1="98" y1="168" x2="222" y2="168" />
        </g>
      </g>
      <path {...an('a-glide')} d="M262 92 C 268 86 274 88 278 92 C 282 88 288 86 294 92 C 286 92 282 96 278 98 C 274 96 270 92 262 92Z" fill="#fbf6ec" />
      <path {...an('a-wave', -2.6)} d="M0 190 C 100 180 300 196 400 186 V220 H0Z" fill="#4a6c86" />
    </>
  ),
};
