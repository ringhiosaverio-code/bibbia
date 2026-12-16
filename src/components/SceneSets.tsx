import type { ReactNode } from 'react';
import { an, army, banner, cloud, glow, haze, lion, profile, rnd, sky3, stars, tent, tree, vgrad, type Draw } from './sceneKit';
import { STORY_SCENES } from './SceneStories';

/**
 * Scene "di grande respiro" ridisegnate con più profondità: cieli a più toni, foschia, luce,
 * acqua in movimento, eserciti, interni di pietra. Sostituiscono le versioni semplici in SceneArt.
 * Coordinate 400×220; i personaggi della regia (Cast) vengono disegnati sopra.
 */

/** barca di pescatori sul lago (solo senza regia: con la regia la barca è un personaggio) */
const boat = (x: number, y: number, s: number, rock: string) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g {...an(rock)}>
      <path d="M-36 -10 L 36 -10 L 28 4 L -28 4 Z" fill="#5e4230" />
      <path d="M-36 -10 L 36 -10" stroke="#8a6448" strokeWidth="2.4" />
      <path d="M4 -10 V -52" stroke="#4a3424" strokeWidth="2" />
      <path d="M6 -50 C 26 -40 28 -24 6 -16 Z" fill="#f2ebdc" />
      <path d="M6 -50 C 14 -40 15 -26 6 -16 Z" fill="#d9cfbc" />
    </g>
  </g>
);

/** onda con cresta di schiuma: y = livello, a = ampiezza */
const wave = (y: number, a: number, fill: string, foam: string | null, d: number, dur: number, key: string) => (
  <g key={key} {...an('a-wave', d, { animationDuration: `${dur}s` })}>
    <path d={`M-30 ${y} C 0 ${y - a} 30 ${y + a * 0.6} 60 ${y - a * 0.2} S 120 ${y - a * 1.1} 150 ${y} S 210 ${y + a * 0.5} 240 ${y - a * 0.6} S 300 ${y - a} 330 ${y + a * 0.2} S 400 ${y - a * 0.8} 430 ${y} V 240 H -30 Z`} fill={fill} />
    {foam && (
      <path
        d={`M-30 ${y} C 0 ${y - a} 30 ${y + a * 0.6} 60 ${y - a * 0.2} S 120 ${y - a * 1.1} 150 ${y} S 210 ${y + a * 0.5} 240 ${y - a * 0.6} S 300 ${y - a} 330 ${y + a * 0.2} S 400 ${y - a * 0.8} 430 ${y}`}
        stroke={foam}
        strokeWidth="1.8"
        fill="none"
        strokeLinecap="round"
        opacity="0.7"
      />
    )}
    {foam && (
      <path
        transform="translate(0 -1.5)"
        d={`M-30 ${y} C 0 ${y - a} 30 ${y + a * 0.6} 60 ${y - a * 0.2} S 120 ${y - a * 1.1} 150 ${y} S 210 ${y + a * 0.5} 240 ${y - a * 0.6} S 300 ${y - a} 330 ${y + a * 0.2} S 400 ${y - a * 0.8} 430 ${y}`}
        stroke="#ffffff"
        strokeWidth="2.8"
        strokeDasharray="16 42 7 58 24 34"
        fill="none"
        strokeLinecap="round"
        opacity="0.55"
      />
    )}
  </g>
);

export const SETS = {
  ...STORY_SCENES,
  /* ------------------------------------------------ Mar Rosso: il corridoio tra due muri d'acqua */
  redsea: (g, bare) => {
    const streaks = [
      [16, 34], [44, 40], [72, 48], [104, 56], [132, 66], [158, 82], [30, 92], [66, 100],
      [100, 108], [130, 120], [20, 150], [56, 160], [92, 150], [40, 195], [74, 190],
    ];
    const wall = (
      <>
        <path d="M-8 8 C 62 12 140 50 192 89 L 197 98 L 90 230 H-8 Z" fill={`url(#${g('wall')})`} />
        <path d="M-8 8 C 62 12 140 50 192 89 L 197 98 L 90 230 H 50 L 166 98 C 128 66 64 30 -8 26 Z" fill={`url(#${g('lit')})`} />
        <g fill="none" stroke="#c4eef6" strokeLinecap="round">
          {[0, 1, 2, 3, 4].map((k) => (
            <path key={k} {...an('a-shimmer', -k * 0.7)} d={`M-8 ${46 + k * 34} C 62 ${54 + k * 30} 132 ${76 + k * 12} 195 ${95 + k}`} strokeOpacity={0.32 - k * 0.04} strokeWidth={2.4 - k * 0.3} />
          ))}
        </g>
        <g stroke="#e8fcff" strokeLinecap="round" strokeWidth="1.3">
          {streaks.map(([x, y], i) => (
            <path key={i} {...an('a-fall', -((i * 0.43) % 2.4))} d={`M${x} ${y} v 12`} strokeOpacity="0.55" />
          ))}
        </g>
        <path d="M-8 8 C 62 12 140 50 192 89" stroke="#f2fdff" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.92" />
        <path {...an('a-shimmer')} d="M-8 4 C 62 8 140 46 192 85" stroke="#ffffff" strokeWidth="2" strokeDasharray="7 10" fill="none" strokeLinecap="round" />
        <g fill="#ffffff">
          {[[8, 2, 1.8], [36, 4, 1.4], [66, 10, 2], [96, 22, 1.5], [124, 36, 1.8], [152, 52, 1.3], [178, 72, 1.6]].map(([x, y, r], i) => (
            <circle key={i} {...an('a-twinkle', -i * 0.5)} cx={x} cy={y} r={r} />
          ))}
        </g>
      </>
    );
    return (
      <>
        <defs>
          {vgrad(g, 'wall', [[0, '#a6e4ec', 0.96], [0.22, '#4fa6c2'], [0.62, '#1f5f86'], [1, '#0c2c48']])}
          <linearGradient id={g('lit')} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="1" stopColor="#fff2d0" stopOpacity="0.38" />
          </linearGradient>
          {vgrad(g, 'bed', [[0, '#fbedcc'], [0.3, '#dcc090'], [1, '#86643f']])}
        </defs>
        {sky3(g, '#1b2746', '#6e6987', '#f8deab', 0.62)}
        {stars(5, 12, '#fff6dc', 40)}
        {glow(g, 200, 96, 160, '#fff4d6', 1)}
        <circle {...an('a-glow')} cx="200" cy="96" r="9" fill="#fffaf0" opacity="0.9" />
        <path d="M194 97 H 206 L 322 230 H 78 Z" fill={`url(#${g('bed')})`} />
        <path d="M198.6 99 H 201.4 L 224 230 H 176 Z" fill="#fff3d6" opacity="0.24" />
        <g fill="#fff6e0" opacity="0.32">
          <ellipse cx="190" cy="140" rx="7" ry="1.4" />
          <ellipse cx="214" cy="168" rx="12" ry="2.2" />
          <ellipse cx="180" cy="200" rx="17" ry="3" />
        </g>
        <g fill="#6f5238" opacity="0.75">
          {[[188, 150, 2.2], [214, 136, 1.5], [174, 186, 3.2], [230, 178, 3], [158, 212, 4.2], [248, 206, 4], [205, 120, 1.2]].map(([x, y, r], i) => (
            <ellipse key={i} cx={x} cy={y} rx={r * 1.6} ry={r * 0.7} />
          ))}
        </g>
        <g stroke="#3d6a4a" strokeWidth="1.6" fill="none" strokeLinecap="round">
          {[[156, 152], [128, 186], [104, 214], [244, 152], [272, 186], [296, 214]].map(([x, y], i) => (
            <path key={i} {...an('a-sway', -i * 0.7)} d={`M${x} ${y} c -2 -6 1 -10 -1 -16 M ${x + 3} ${y} c 1 -5 4 -8 3 -13`} />
          ))}
        </g>
        {wall}
        <g transform="translate(400 0) scale(-1 1)">{wall}</g>
        {!bare && (
          <g fill="#4a3426">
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
        )}
      </>
    );
  },

  /* ------------------------------------------------ Valle di Ela: due eserciti schierati sui colli */
  valley: (g) => {
    const L = (x: number) => 86 + Math.pow(Math.max(0, x + 10) / 196, 1.7) * 56;
    const R = (x: number) => L(400 - x) - 3;
    return (
      <>
        <defs>
          {vgrad(g, 'hillL', [[0, '#bda078'], [1, '#7c6145']])}
          {vgrad(g, 'hillR', [[0, '#a98c68'], [1, '#6a523b']])}
          {vgrad(g, 'floor', [[0, '#d8c09a'], [1, '#a08463']])}
        </defs>
        {sky3(g, '#86a9c8', '#ead7b8', '#f7ead2', 0.6)}
        {glow(g, 250, 60, 120, '#fff3d0', 0.85)}
        {cloud(80, 36, 1.1, '#fffaf2', '#e4cfb6', -6, 40)}
        {cloud(318, 24, 0.75, '#fffaf2', '#e4cfb6', -19, 48)}
        {cloud(190, 54, 0.5, '#fffaf2', '#ead8c2', -30, 56)}
        <path d="M120 146 L 150 120 L 168 128 L 190 108 L 214 124 L 234 114 L 260 132 L 284 146 Z" fill="#c8b59e" />
        <path d="M190 108 L 198 116 L 193 118 L 203 124 L 214 124 Z" fill="#d9c9b4" />
        {haze(g, 138, 34, '#f6e8d0', 0.85)}
        <path d="M178 142 H 222 L 322 230 H 78 Z" fill={`url(#${g('floor')})`} />
        <path d="M198 142 C 193 156 207 166 199 180 C 190 196 208 210 194 230 H 222 C 232 212 212 198 220 182 C 228 166 206 156 203 142 Z" fill="#8bb5c6" />
        <path {...an('a-shimmer')} d="M200 150 C 197 158 205 164 201 172" stroke="#eef8fa" strokeWidth="1" fill="none" strokeLinecap="round" />
        <path {...an('a-shimmer', -1.4)} d="M204 190 C 199 198 211 206 205 216" stroke="#eef8fa" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        {[[194, 214, 3.2], [214, 222, 3.6], [204, 226, 2.8], [216, 206, 2.4], [190, 224, 2.6]].map(([x, y, r], i) => (
          <g key={i}>
            <ellipse cx={x} cy={y} rx={r * 1.3} ry={r * 0.8} fill="#efe8da" />
            <ellipse cx={x + r * 0.3} cy={y + r * 0.35} rx={r * 1.1} ry={r * 0.45} fill="#b7ad9c" />
          </g>
        ))}
        <path d={`M-10 230 L ${profile(L, -10, 186)} L 104 230 Z`} fill={`url(#${g('hillL')})`} />
        {tent(14, L(14) + 1, 9, '#e2d2b2', '#b9a37f')}
        {tent(42, L(42) + 1, 8, '#d8c6a4', '#b09a76')}
        {tent(70, L(70) + 1.5, 8.5, '#e2d2b2', '#b9a37f')}
        {army({ f: L, x0: 22, x1: 160, body: '#4d3c2e', shield: '#93723f', rows: 2 })}
        {banner(36, L(36) + 3, '#2f5d8a', -1)}
        {banner(126, L(126) + 3, '#efe6d0', -2.3)}
        <path d={`M296 230 L ${profile(R, 214, 410)} L 410 230 Z`} fill={`url(#${g('hillR')})`} />
        {tent(330, R(330) + 1.5, 9, '#7a5a48', '#5e4436')}
        {tent(360, R(360) + 1, 8, '#6e5040', '#543c30')}
        {tent(388, R(388) + 1, 9, '#7a5a48', '#5e4436')}
        {army({ f: R, x0: 240, x1: 380, body: '#3b2d29', shield: '#b48a3a', helm: '#c49a46', rows: 2, flip: true })}
        {banner(262, R(262) + 3, '#8a2a22', -0.6, true)}
        {banner(352, R(352) + 3, '#8a2a22', -1.9, true)}
        <path d="M-10 230 L -10 212 C 30 206 70 210 96 222 L 100 230 Z" fill="#6f5a40" />
        <path d="M410 230 L 410 210 C 370 206 330 210 304 222 L 300 230 Z" fill="#5e4a36" />
        {tree(2, 218, 1.25, '#74844c', '#56663a', '#98a86a', -1)}
        {tree(402, 220, 1.35, '#6c7c46', '#4f5f34', '#8fa062', -2.6)}
        <g stroke="#8a9a5a" strokeWidth="1.4" strokeLinecap="round" fill="none">
          {[[60, 216], [86, 222], [318, 220], [346, 214]].map(([x, y], i) => (
            <path key={i} {...an('a-sway', -i)} d={`M${x} ${y} l -2 -7 M ${x + 2} ${y} l 1 -8 M ${x + 4} ${y} l 3 -6`} />
          ))}
        </g>
      </>
    );
  },

  /* ------------------------------------------------ La fossa dei leoni: pietra, ombra, la luce che filtra */
  lions: (g) => {
    const blocks: ReactNode[] = [];
    const bend = (x: number) => Math.pow((x - 200) / 200, 2) * 22;
    for (let r = 0; r < 9; r++) {
      const y0 = 10 + r * 21;
      let x = -16 + (r % 2) * 18;
      let i = 0;
      while (x < 416) {
        const w = 30 + rnd(r * 31 + i, 3) * 28;
        const cx = x + w / 2;
        const cy = y0 + 10 + bend(cx) + (rnd(i, r + 2) - 0.5) * 3;
        const rx = w / 2 - 1.6;
        const ry = 9.4 + rnd(i * 3, r) * 1.8;
        const pts = Array.from({ length: 8 }, (_, k) => {
          const t = (k / 8) * Math.PI * 2 + (rnd(k + i * 7, r) - 0.5) * 0.4;
          const m = 0.86 + rnd(k * 5 + i, r + 9) * 0.14;
          return `${(cx + Math.cos(t) * rx * m).toFixed(1)} ${(cy + Math.sin(t) * ry * m).toFixed(1)}`;
        });
        const tone = ['#4a3a2f', '#544235', '#43352b', '#5a473a', '#4e3e32'][(r * 3 + i) % 5];
        blocks.push(
          <g key={`${r}-${i}`}>
            <path d={`M${pts.join(' L ')} Z`} fill={tone} />
            <path d={`M${(cx - rx * 0.7).toFixed(1)} ${(cy - ry * 0.45).toFixed(1)} Q ${cx.toFixed(1)} ${(cy - ry * 1.05).toFixed(1)} ${(cx + rx * 0.6).toFixed(1)} ${(cy - ry * 0.6).toFixed(1)}`} stroke="#7a6452" strokeWidth="1.2" fill="none" opacity="0.45" />
          </g>,
        );
        x += w;
        i++;
      }
    }
    return (
      <>
        <defs>
          <radialGradient id={g('dark')} cx="0.5" cy="0.05" r="0.95">
            <stop offset="0" stopColor="#000" stopOpacity="0" />
            <stop offset="0.45" stopColor="#000" stopOpacity="0.25" />
            <stop offset="1" stopColor="#000" stopOpacity="0.66" />
          </radialGradient>
          <radialGradient id={g('pool')} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#ffe7b0" stopOpacity="0.32" />
            <stop offset="1" stopColor="#ffe7b0" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="400" height="220" fill="#17110e" />
        {blocks}
        <path d="M-10 230 L -10 190 C 100 182 300 182 410 190 V 230 Z" fill="#2f251d" />
        <ellipse {...an('a-glow')} cx="200" cy="196" rx="150" ry="24" fill={`url(#${g('pool')})`} />
        <g stroke="#9c8458" strokeWidth="1" opacity="0.55" strokeLinecap="round">
          {Array.from({ length: 22 }, (_, i) => {
            const x = 20 + rnd(i, 7) * 360;
            const y = 194 + rnd(i, 9) * 24;
            return <path key={i} d={`M${x.toFixed(1)} ${y.toFixed(1)} l ${(rnd(i, 4) * 8 - 4).toFixed(1)} -2.4`} />;
          })}
        </g>
        <rect width="400" height="220" fill={`url(#${g('dark')})`} />
        {lion(70, 198, 0.74, false, -0.4)}
        {lion(336, 196, 0.7, true, -1.7)}
        <g opacity="0.8">{lion(272, 186, 0.48, true, -2.6)}</g>
        <ellipse cx="200" cy="2" rx="80" ry="21" fill="#0b0807" />
        <ellipse {...an('a-glow')} cx="200" cy="2" rx="73" ry="16.5" fill="#ffe9b8" />
        <ellipse cx="200" cy="-1" rx="68" ry="14" fill="#56483d" />
        <path d="M138 0 C 168 7 232 7 262 0" stroke="#75655a" strokeWidth="2" fill="none" />
        <circle cx="200" cy="9.5" r="3.2" fill="#8a2f2a" />
      </>
    );
  },

  /* ------------------------------------------------ Il sepolcro nel giardino, all'alba */
  tomb: (g, bare) => (
    <>
      <defs>
        {vgrad(g, 'rock', [[0, '#cdb69a'], [0.55, '#a88d72'], [1, '#7a634e']])}
        <radialGradient id={g('inside')} cx="0.5" cy="0.8" r="0.7">
          <stop offset="0" stopColor="#fff6dc" />
          <stop offset="0.45" stopColor="#f1d59a" />
          <stop offset="1" stopColor="#3a2c24" />
        </radialGradient>
        {vgrad(g, 'spill', [[0, '#fff1c8', 0.6], [1, '#fff1c8', 0]])}
        {vgrad(g, 'grass', [[0, '#9aa46e'], [1, '#6f7a4c']])}
      </defs>
      {sky3(g, '#53668f', '#e8ab8c', '#fce5bf', 0.58)}
      <g {...an('e-sunrise')}>
        {glow(g, 322, 122, 160, '#fff0c8', 1)}
        <circle cx="322" cy="122" r="19" fill="#fde3a4" />
      </g>
      {cloud(70, 38, 0.95, '#fadcc8', '#d7a39a', -4, 44)}
      {cloud(258, 50, 0.7, '#fce4d2', '#dcae9e', -17, 50)}
      {cloud(372, 30, 0.55, '#fce4d2', '#dcae9e', -27, 58)}
      <path d="M232 152 C 270 140 320 138 362 146 L 410 150 V 176 H 232 Z" fill="#b8a19a" />
      <path d="M262 147 h 12 v -9 h 4 v 9 h 10 v -6 h 4 v 6 h 14 v -11 h 5 v 11 h 16 v -6 h 4 v 6 h 14 V 158 H 262 Z" fill="#a48c86" />
      {haze(g, 152, 40, '#fce3c4', 0.7)}
      <path d="M26 198 C 24 140 52 96 110 82 C 162 70 226 78 258 114 C 280 138 286 170 284 198 Z" fill={`url(#${g('rock')})`} />
      <g stroke="#8a735c" strokeWidth="1.4" fill="none" opacity="0.45" strokeLinecap="round">
        <path d="M44 150 C 70 140 100 142 120 134" />
        <path d="M210 104 C 232 112 250 126 262 142" />
        <path d="M60 116 C 80 104 104 100 124 100" />
        <path d="M226 160 C 244 164 262 172 276 184" />
      </g>
      <g fill="#5d6b3e">
        <path d="M84 88 C 84 80 92 78 96 82 C 100 76 110 78 110 86 Z" />
        <path d="M120 80 C 121 74 128 73 131 77 C 135 74 141 77 140 82 Z" />
        <path d="M186 80 C 186 72 196 70 200 75 C 205 70 214 74 212 82 Z" />
        <path d="M230 98 C 231 92 238 91 241 95 C 245 92 250 96 249 101 Z" />
      </g>
      <path d="M130 194 C 130 154 142 132 164 132 C 186 132 198 154 198 194 Z" fill="#251c17" />
      <g {...an('a-glow')}>
        <path d="M136 194 C 136 160 146 140 164 140 C 182 140 192 160 192 194 Z" fill={`url(#${g('inside')})`} opacity="0.85" />
        <path d="M130 194 L 198 194 L 240 218 L 90 218 Z" fill={`url(#${g('spill')})`} />
      </g>
      <path d="M124 195 H 290" stroke="#6d5a48" strokeWidth="3" />
      {!bare && (
        <g>
          <circle cx="240" cy="162" r="33" fill="#9b8670" />
          <circle cx="240" cy="162" r="33" fill="none" stroke="#7d6a56" strokeWidth="2" />
          <circle cx="240" cy="162" r="22" fill="none" stroke="#8a765f" strokeWidth="2.4" />
          <path d="M224 144 C 232 140 248 140 258 147" stroke="#bfac94" strokeWidth="2" fill="none" />
        </g>
      )}
      <path d="M-10 230 L -10 194 C 100 188 300 198 410 190 V 230 Z" fill={`url(#${g('grass')})`} />
      {tree(16, 204, 1.1, '#7f8f5a', '#5f6f42', '#a3b278', -2)}
      <g {...an('a-sway-s', -1.5)}>
        <path d="M372 200 C 360 170 362 120 372 92 C 382 120 386 170 376 200 Z" fill="#3f5236" />
        <path d="M372 196 C 366 170 368 130 372 104 C 374 130 376 170 374 196 Z" fill="#56704a" />
      </g>
      <g>
        {[[58, 206], [84, 212], [300, 208], [328, 214], [110, 216]].map(([x, y], i) => (
          <g key={i} {...an('a-sway', -i * 0.8)}>
            <path d={`M${x} ${y} v -9`} stroke="#5f7040" strokeWidth="1.2" />
            <path d={`M${x} ${y - 9} l -2.6 -3.4 l 2.6 1.2 l 2.6 -1.2 Z`} fill="#fbf6ec" />
          </g>
        ))}
      </g>
    </>
  ),

  /* ------------------------------------------------ Tempesta sul mare: nubi basse, onde e schiuma */
  storm: (g, bare) => (
    <>
      <defs>
        {vgrad(g, 'deep', [[0, '#2f4c64'], [1, '#14263a']])}
      </defs>
      {sky3(g, '#161c2b', '#323c55', '#56627a', 0.6)}
      <path {...an('a-bolt', -5)} d="M270 52 L 258 76 L 266 77 L 250 104 L 259 105 L 244 132 L 272 96 L 263 95 L 278 72 L 270 71 L 282 52 Z" fill="#fff3c0" />
      {cloud(90, 40, 1.9, '#3a4560', '#232b40', -4, 11)}
      {cloud(300, 30, 2.1, '#343e58', '#1f2639', -9, 14)}
      {cloud(200, 66, 1.4, '#2b344b', '#1a2132', -2, 9)}
      {haze(g, 112, 30, '#7d8aa3', 0.45)}
      <rect x="-10" y="118" width="420" height="112" fill={`url(#${g('deep')})`} />
      {wave(126, 8, '#3a5a74', '#9fb8c8', -1, 2.6, 'w1')}
      {!bare && boat(170, 142, 1, 'a-rock-big')}
      {wave(150, 12, '#2c4b66', '#c3d6e0', -0.4, 2.1, 'w2')}
      {wave(182, 16, '#203d57', '#e6f0f4', -1.6, 1.8, 'w3')}
      <g fill="#eef6f8">
        {[[70, 168], [150, 140], [236, 160], [320, 150], [370, 176]].map(([x, y], i) => (
          <circle key={i} {...an('a-up', -i * 0.6)} cx={x} cy={y} r="1.6" />
        ))}
      </g>
    </>
  ),

  /* ------------------------------------------------ Mare calmo: riflessi, colline di Galilea */
  sea: (g, bare) => (
    <>
      <defs>
        {vgrad(g, 'water', [[0, '#a9c9d8'], [0.4, '#6f9fba'], [1, '#2f5f80']])}
      </defs>
      {sky3(g, '#8db5d3', '#d9e3e4', '#f8eedb', 0.6)}
      {glow(g, 300, 88, 110, '#fff3d0', 0.9)}
      <circle cx="300" cy="90" r="18" fill="#f9e0a0" />
      {cloud(90, 40, 0.9, '#ffffff', '#e2e8ee', -5, 46)}
      {cloud(220, 26, 0.6, '#ffffff', '#e2e8ee', -21, 54)}
      <path d="M-10 122 C 30 108 70 112 110 116 C 150 106 190 110 230 118 L 230 124 H -10 Z" fill="#9db0a8" />
      <path d="M330 124 C 350 114 380 112 410 118 V 124 Z" fill="#a9bab2" />
      {haze(g, 120, 16, '#f3efe2', 0.7)}
      <rect x="-10" y="122" width="420" height="108" fill={`url(#${g('water')})`} />
      <g fill="#fff6dc">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
          <rect key={k} {...an('a-twinkle', -k * 0.4)} x={300 - 10 - k * 3} y={128 + k * 11} width={20 + k * 6} height={1.4 + k * 0.25} rx="1" opacity={0.75 - k * 0.06} />
        ))}
      </g>
      <g stroke="#d4e6ee" strokeLinecap="round" fill="none" opacity="0.6">
        {[[40, 140, 40], [120, 156, 56], [60, 178, 70], [210, 190, 80], [150, 208, 90]].map(([x, y, w], i) => (
          <path key={i} {...an('a-shimmer', -i * 0.9)} d={`M${x} ${y} h ${w}`} strokeWidth={1 + i * 0.2} />
        ))}
      </g>
      {!bare && boat(160, 150, 0.9, 'a-rock')}
      <path {...an('a-swell', -1)} d="M-10 200 C 60 194 140 204 220 198 S 360 194 410 200 V 230 H -10 Z" fill="#2a5574" opacity="0.6" />
    </>
  ),

  /* ------------------------------------------------ L'arca sulle acque */
  ark: (g) => (
    <>
      <defs>
        {vgrad(g, 'water', [[0, '#8fa9bb'], [1, '#3e6078']])}
        {vgrad(g, 'hull', [[0, '#7a5236'], [1, '#4a3020']])}
      </defs>
      {sky3(g, '#6f8098', '#c9cdd0', '#f1e6d2', 0.6)}
      {glow(g, 300, 70, 120, '#fff2cf', 0.8)}
      {cloud(110, 44, 1.6, '#8592a6', '#66738a', -4, 30)}
      {cloud(40, 70, 1.1, '#7a879b', '#5f6c82', -13, 36)}
      {cloud(250, 30, 1, '#b8c0ca', '#98a2b0', -22, 40)}
      <path d="M296 150 L 322 112 L 338 124 L 356 98 L 380 130 L 410 150 Z" fill="#7d8b7f" />
      <path d="M356 98 L 364 110 L 358 112 L 368 124 L 380 130 Z" fill="#9aa79a" />
      {haze(g, 146, 26, '#e9e4d8', 0.6)}
      <rect x="-10" y="146" width="420" height="84" fill={`url(#${g('water')})`} />
      <g {...an('a-rock', 0, { animationDuration: '5s' })}>
        <path d="M56 150 H 264 L 246 180 H 76 Z" fill={`url(#${g('hull')})`} />
        <g stroke="#3e2818" strokeWidth="1" opacity="0.8">
          <line x1="62" y1="158" x2="258" y2="158" />
          <line x1="68" y1="166" x2="252" y2="166" />
          <line x1="72" y1="173" x2="248" y2="173" />
        </g>
        <path d="M86 150 V 120 H 234 V 150 Z" fill="#8a6244" />
        <g stroke="#6a4630" strokeWidth="0.9">
          <line x1="86" y1="130" x2="234" y2="130" />
          <line x1="86" y1="140" x2="234" y2="140" />
        </g>
        <path d="M78 122 L 160 100 L 242 122 Z" fill="#5a3c28" />
        <path d="M78 122 L 160 100 L 160 104 L 84 124 Z" fill="#74503a" />
        <rect x="108" y="124" width="10" height="7" fill="#ffe3a8" opacity="0.9" />
        <rect x="150" y="112" width="20" height="6" fill="#ffe3a8" opacity="0.9" />
        <rect x="202" y="124" width="10" height="7" fill="#ffe3a8" opacity="0.9" />
        <path d="M128 150 V 136 H 144 V 150 Z" fill="#3e2818" />
      </g>
      <path {...an('a-glide')} d="M262 88 C 268 82 274 84 278 88 C 282 84 288 82 294 88 C 286 88 282 92 278 94 C 274 92 270 88 262 88Z" fill="#fbf6ec" />
      <g stroke="#e6eef2" strokeLinecap="round" fill="none" opacity="0.55">
        <path {...an('a-shimmer')} d="M40 190 h 50" strokeWidth="1.4" />
        <path {...an('a-shimmer', -1.2)} d="M250 196 h 60" strokeWidth="1.4" />
        <path {...an('a-shimmer', -2.1)} d="M130 206 h 70" strokeWidth="1.6" />
      </g>
      <path {...an('a-wave', -2.6)} d="M-10 192 C 100 182 300 198 410 188 V 230 H -10 Z" fill="#34566e" opacity="0.85" />
    </>
  ),

  /* ------------------------------------------------ Dopo il diluvio: l'arcobaleno sui monti */
  rainbow: (g) => (
    <>
      <defs>
        {vgrad(g, 'hill', [[0, '#a7bb8e'], [1, '#6e8a60']])}
      </defs>
      {sky3(g, '#9ebfd6', '#dfe8e8', '#f9f1e1', 0.6)}
      {glow(g, 336, 40, 110, '#fff6d8', 0.9)}
      {cloud(70, 52, 1.2, '#7f8da0', '#67768a', -5, 44)}
      {cloud(320, 30, 1, '#ffffff', '#e4e8ec', -14, 50)}
      {['#e9a2a0', '#f0c690', '#ede19c', '#acd2a2', '#9fc2e2', '#baa9dd'].map((c, i) => (
        <g key={c} {...an('e-fade', 0.6 + i * 0.45)}>
          <path d={`M${36 + i * 8} 206 A ${164 - i * 8} ${156 - i * 8} 0 0 1 ${364 - i * 8} 206`} stroke={c} strokeWidth="8.5" fill="none" opacity="0.6" />
        </g>
      ))}
      <path d="M210 156 L 250 118 L 268 130 L 292 104 L 330 140 L 352 156 Z" fill="#8c9a8a" />
      <path d="M292 104 L 300 114 L 294 116 L 306 126 L 316 128 Z" fill="#a8b4a6" />
      <g transform="translate(276 118) scale(0.22)">
        <path d="M-90 -30 L 90 -30 L 76 4 L -76 4 Z" fill="#5a3e2c" />
        <rect x="-50" y="-58" width="100" height="28" fill="#6e4c34" />
        <path d="M-56 -58 L 0 -76 L 56 -58 Z" fill="#4a3222" />
      </g>
      {haze(g, 154, 30, '#f2efe2', 0.55)}
      <path d="M-10 230 L -10 176 C 80 158 180 172 260 166 S 360 160 410 168 V 230 Z" fill={`url(#${g('hill')})`} />
      <path d="M-10 230 L -10 204 C 120 190 260 202 410 194 V 230 Z" fill="#6a8158" />
      <g fill="#cfe2ec" opacity="0.7">
        <ellipse cx="120" cy="196" rx="26" ry="2.6" />
        <ellipse cx="300" cy="186" rx="20" ry="2" />
      </g>
      <g {...an('a-up', -1)}>
        <path d="M66 182 C 62 170 72 164 66 152 C 62 144 70 138 66 128" stroke="#e9e6e0" strokeWidth="3" fill="none" opacity="0.5" strokeLinecap="round" />
      </g>
      <path d="M56 186 h 20 v -6 h -20 Z" fill="#8a7a66" />
      <path d="M60 180 l 6 -6 l 6 6 Z" fill="#f3a04a" opacity="0.9" />
    </>
  ),

  /* ------------------------------------------------ Alba sulle colline (riflessioni) */
  dawn: (g) => (
    <>
      <defs>
        {vgrad(g, 'h1', [[0, '#d6a99a'], [1, '#c39a8c']])}
        {vgrad(g, 'h2', [[0, '#a8826f'], [1, '#8f6d5c']])}
        {vgrad(g, 'h3', [[0, '#7a5d4c'], [1, '#634b3e']])}
        {vgrad(g, 'h4', [[0, '#4f3c31'], [1, '#3d2f27']])}
      </defs>
      {sky3(g, '#7487ad', '#efb291', '#fde6bc', 0.62)}
      <g {...an('e-sunrise')}>
        {glow(g, 200, 150, 170, '#fff1c9', 1)}
        <circle cx="200" cy="150" r="24" fill="#fde7a6" />
        <circle cx="200" cy="150" r="18" fill="#fff4d0" />
      </g>
      <g fill="#ffd9b8" opacity="0.75">
        <g {...an('a-drift', -3, { animationDuration: '60s' })}>
          <path d="M20 70 C 60 64 120 66 170 72 C 120 74 70 74 20 70 Z" />
          <path d="M240 52 C 290 46 350 48 400 54 C 350 57 290 57 240 52 Z" />
        </g>
        <g {...an('a-drift', -21, { animationDuration: '70s' })} opacity="0.7">
          <path d="M80 96 C 120 91 180 92 230 98 C 180 100 120 100 80 96 Z" fill="#ffe6c8" />
          <path d="M270 88 C 300 84 340 85 370 90 C 340 92 300 92 270 88 Z" fill="#ffe6c8" />
        </g>
      </g>
      <path d="M-10 152 C 40 140 90 146 140 150 C 190 144 250 138 300 146 C 340 150 380 142 410 146 V 230 H -10 Z" fill={`url(#${g('h1')})`} />
      {haze(g, 156, 22, '#fde2c0', 0.8, 'mist1')}
      <path d="M-10 166 C 60 152 120 160 180 168 C 240 160 300 152 410 162 V 230 H -10 Z" fill={`url(#${g('h2')})`} />
      <path d="M-10 166 C 60 152 120 160 180 168 C 240 160 300 152 410 162" stroke="#ffd7a8" strokeWidth="1.2" fill="none" opacity="0.55" />
      {haze(g, 174, 18, '#f6d2b4', 0.55, 'mist2')}
      <path d="M-10 186 C 80 172 160 182 230 188 C 300 180 350 176 410 182 V 230 H -10 Z" fill={`url(#${g('h3')})`} />
      <path d="M-10 186 C 80 172 160 182 230 188 C 300 180 350 176 410 182" stroke="#f3c79a" strokeWidth="1" fill="none" opacity="0.45" />
      <path d="M-10 206 C 90 196 200 204 300 200 C 350 198 380 196 410 198 V 230 H -10 Z" fill={`url(#${g('h4')})`} />
      <g transform="translate(352 202) scale(0.9)">
        <path d="M-1 0 C 0 -10 -3 -18 -8 -24 M 1 0 C 2 -9 6 -16 12 -21" stroke="#2f241e" strokeWidth="3.4" fill="none" strokeLinecap="round" />
        <g {...an('a-sway-s', -2)} fill="#36302a">
          <ellipse cx="-12" cy="-30" rx="15" ry="8" />
          <ellipse cx="10" cy="-28" rx="14" ry="7.5" />
          <ellipse cx="-1" cy="-36" rx="15" ry="8" />
        </g>
      </g>
    </>
  ),

  /* ------------------------------------------------ La lampada della preghiera */
  lamp: (g) => (
    <>
      <defs>
        {vgrad(g, 'wall', [[0, '#2a1f24'], [0.6, '#3a2b28'], [1, '#2a1f1c']])}
        {vgrad(g, 'win', [[0, '#141c3c'], [1, '#2b3a6a']])}
        {vgrad(g, 'table', [[0, '#7a5236'], [1, '#4a3020']])}
        <radialGradient id={g('light')} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffd88a" stopOpacity="0.55" />
          <stop offset="0.4" stopColor="#ffc870" stopOpacity="0.2" />
          <stop offset="1" stopColor="#ffc870" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="220" fill={`url(#${g('wall')})`} />
      <g stroke="#1c1416" strokeWidth="1" opacity="0.6">
        <path d="M0 40 H 400 M0 80 H 400 M 0 120 H 400" />
        <path d="M60 0 V 40 M 160 0 V 40 M 280 0 V 40 M 110 40 V 80 M 230 40 V 80 M 350 40 V 80 M 40 80 V 120 M 300 80 V 120" />
      </g>
      <path d="M296 130 V 70 A 26 26 0 0 1 348 70 V 130 Z" fill="#1a1316" />
      <path d="M300 128 V 71 A 22 22 0 0 1 344 71 V 128 Z" fill={`url(#${g('win')})`} />
      <g fill="#fff6dc">
        <circle {...an('a-twinkle')} cx="312" cy="80" r="1" />
        <circle {...an('a-twinkle', -0.8)} cx="330" cy="96" r="1.3" />
        <circle {...an('a-twinkle', -1.6)} cx="318" cy="112" r="0.9" />
      </g>
      <circle cx="334" cy="76" r="5" fill="#f3e7c4" />
      <circle cx="336.5" cy="74" r="4.4" fill="#18213f" />
      <path d="M300 128 H 344" stroke="#4a3a34" strokeWidth="3" />
      <g {...an('a-glow')}>
        <circle cx="200" cy="96" r="170" fill={`url(#${g('light')})`} />
      </g>
      <path d="M-10 230 V 148 H 410 V 230 Z" fill={`url(#${g('table')})`} />
      <path d="M-10 148 H 410" stroke="#a37750" strokeWidth="2" opacity="0.6" />
      <g stroke="#3e2818" strokeWidth="0.8" opacity="0.45" fill="none">
        <path d="M-10 166 C 80 162 160 170 260 164 S 360 170 410 166" />
        <path d="M-10 188 C 70 184 180 192 280 186 S 370 192 410 188" />
      </g>
      <ellipse cx="204" cy="150" rx="70" ry="9" fill="#ffd88a" opacity="0.18" />
      <g transform="translate(92 150)">
        <path d="M-36 0 L 30 0 L 34 -4 L -32 -4 Z" fill="#e9dcc0" />
        <path d="M-36 0 C -40 -2 -40 -6 -36 -8 L -32 -4 Z" fill="#c9b48e" />
        <rect x="-40" y="-9" width="6" height="10" rx="3" fill="#8a6a4a" />
        <rect x="30" y="-9" width="6" height="10" rx="3" fill="#8a6a4a" />
        <g stroke="#9a8a70" strokeWidth="0.6" opacity="0.7">
          <path d="M-26 -2.4 H -6 M -26 -1 H -10 M 2 -2.4 H 22 M 2 -1 H 18" />
        </g>
      </g>
      <g transform="translate(310 150)">
        <path d="M-12 0 C -16 -10 -14 -22 -8 -26 L -8 -32 H 8 L 8 -26 C 14 -22 16 -10 12 0 Z" fill="#8a5a3a" />
        <path d="M-8 -32 H 8" stroke="#6a4028" strokeWidth="2" />
        <path d="M-10 -14 C -4 -12 4 -12 10 -14" stroke="#a87048" strokeWidth="1.2" fill="none" />
      </g>
      <g transform="translate(200 146)">
        <path d="M-26 0 C -30 -8 -18 -14 0 -14 C 14 -14 22 -12 34 -18 L 36 -15 C 30 -10 26 -4 18 0 Z" fill="#b5835a" />
        <ellipse cx="-4" cy="-13" rx="13" ry="3" fill="#6e4a30" />
        <path d="M-26 0 H 18" stroke="#8d6243" strokeWidth="2" />
      </g>
      <g transform="translate(234 126)">
        <g {...an('a-flicker')}>
          <path d="M0 -26 C -9 -12 -8 -2 0 4 C 8 -2 9 -12 0 -26 Z" fill="#ffc95e" />
          <path d="M0 -14 C -4 -7 -4 -1 0 2 C 4 -1 4 -7 0 -14 Z" fill="#fff3c4" />
        </g>
      </g>
    </>
  ),

  /* ------------------------------------------------ Il sentiero tra le colline */
  path: (g) => (
    <>
      <defs>
        {vgrad(g, 'f', [[0, '#b7a382'], [1, '#9d8866']])}
        {vgrad(g, 'm', [[0, '#a68f6a'], [1, '#8a7452']])}
        {vgrad(g, 'n', [[0, '#8f7a56'], [1, '#6f5c40']])}
        {vgrad(g, 'road', [[0, '#f6ead0'], [1, '#e2cfa8']])}
      </defs>
      {sky3(g, '#9db6cf', '#efd3b2', '#fbf0de', 0.6)}
      {glow(g, 212, 106, 130, '#fff3d4', 1)}
      <circle cx="212" cy="106" r="17" fill="#f8dc90" />
      {cloud(70, 44, 0.9, '#fffaf2', '#ecdac4', -6, 42)}
      {cloud(330, 36, 0.8, '#fffaf2', '#ecdac4', -22, 50)}
      <path d="M-10 124 L 30 112 L 60 118 L 100 104 L 150 116 L 190 110 L 240 118 L 290 104 L 330 114 L 370 106 L 410 116 V 140 H -10 Z" fill="#c7b9a6" />
      {haze(g, 126, 24, '#f7ead6', 0.8)}
      <path d="M-10 132 C 60 120 140 126 210 122 C 270 120 340 112 410 122 V 230 H -10 Z" fill={`url(#${g('f')})`} />
      <g fill="#7f8a5a" opacity="0.7">
        {[[40, 128], [62, 126], [270, 120], [300, 118], [356, 116]].map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx="5" ry="3.2" />
        ))}
      </g>
      <path d="M-10 156 C 90 140 180 150 260 154 S 360 142 410 148 V 230 H -10 Z" fill={`url(#${g('m')})`} />
      <path d="M-10 182 C 80 170 150 176 230 186 S 350 174 410 178 V 230 H -10 Z" fill={`url(#${g('n')})`} />
      <path d="M207 122 C 214 134 196 142 204 152 C 214 164 182 172 190 186 C 198 200 236 206 226 230 L 150 230 C 168 208 160 196 166 184 C 172 170 200 164 194 152 C 188 142 208 134 203 122 Z" fill={`url(#${g('road')})`} />
      <g fill="#a8946e" opacity="0.8">
        {[[160, 214, 2.4], [232, 222, 2.8], [170, 196, 1.8], [222, 206, 2], [198, 168, 1.4]].map(([x, y, r], i) => (
          <ellipse key={i} cx={x} cy={y} rx={r * 1.5} ry={r * 0.8} />
        ))}
      </g>
      {tree(96, 150, 0.55, '#7d8b56', '#5f6c40', '#9fad72', -1)}
      {tree(300, 150, 0.5, '#7d8b56', '#5f6c40', '#9fad72', -3)}
      {tree(46, 196, 0.95, '#74824e', '#56643a', '#96a46a', -2)}
      {tree(366, 200, 1.05, '#6f7d4a', '#526036', '#8f9e64', -4)}
      <g stroke="#7f8f52" strokeWidth="1.3" strokeLinecap="round" fill="none">
        {[[140, 222], [250, 214], [120, 206], [270, 226]].map(([x, y], i) => (
          <path key={i} {...an('a-sway', -i * 0.9)} d={`M${x} ${y} l -2 -7 M ${x + 2} ${y} l 1 -8 M ${x + 4} ${y} l 3 -6`} />
        ))}
      </g>
    </>
  ),

  /* ------------------------------------------------ La città sul colle, all'ora d'oro */
  city: (g) => {
    const houses: [number, number, number, number][] = [
      [70, 150, 26, 20], [96, 146, 22, 24], [118, 140, 30, 22], [150, 132, 24, 24], [176, 128, 20, 18],
      [242, 130, 24, 22], [266, 136, 30, 20], [296, 142, 24, 22], [320, 148, 28, 18], [88, 128, 20, 16],
      [138, 120, 22, 18], [280, 120, 22, 18], [306, 128, 18, 16],
    ];
    return (
      <>
        <defs>
          {vgrad(g, 'hill', [[0, '#b39070'], [1, '#7d6048']])}
          {vgrad(g, 'wallc', [[0, '#d2ad80'], [1, '#a9845e']])}
        </defs>
        {sky3(g, '#8aa5c4', '#efc39c', '#fbe6c8', 0.62)}
        {glow(g, 120, 96, 140, '#fff0c8', 0.9)}
        {cloud(300, 40, 1, '#fff6ea', '#ecd0b8', -8, 46)}
        {cloud(80, 30, 0.7, '#fff6ea', '#ecd0b8', -24, 52)}
        <path d="M-10 140 C 40 126 90 128 130 134 C 200 120 300 118 410 130 V 160 H -10 Z" fill="#c9ad98" />
        {haze(g, 142, 26, '#fbe6cc', 0.75)}
        <path d="M-10 230 L -10 176 C 60 160 120 140 200 132 C 280 140 340 160 410 176 V 230 Z" fill={`url(#${g('hill')})`} />
        {houses.map(([x, y, w, h], i) => (
          <g key={i}>
            <rect x={x} y={y} width={w} height={h} fill={i % 3 === 0 ? '#e2c49a' : i % 3 === 1 ? '#d6b68a' : '#e8cfa8'} />
            <rect x={x + w * 0.62} y={y} width={w * 0.38} height={h} fill="#a9835c" opacity="0.55" />
            <rect x={x - 1} y={y - 2} width={w + 2} height="2.4" fill="#b8936a" />
            <rect x={x + w * 0.22} y={y + h * 0.35} width="3.4" height="4.4" fill="#5a4030" opacity="0.8" />
          </g>
        ))}
        <g>
          <rect x="182" y="96" width="46" height="34" fill="#efdcb8" />
          <rect x="212" y="96" width="16" height="34" fill="#b9946a" opacity="0.6" />
          <path d="M178 96 H 232 L 226 88 H 184 Z" fill="#d9bd8e" />
          {[188, 196, 204].map((x) => (
            <rect key={x} x={x} y="102" width="3" height="28" fill="#c9a97a" />
          ))}
          <rect x="196" y="110" width="12" height="20" fill="#6a4a34" opacity="0.7" />
        </g>
        <path d="M30 230 V 170 H 46 V 160 H 62 V 170 H 150 V 162 H 166 V 170 H 234 V 162 H 250 V 170 H 338 V 160 H 354 V 170 H 370 V 230 Z" fill={`url(#${g('wallc')})`} />
        <g fill="#c09a6e">
          {Array.from({ length: 30 }, (_, i) => (
            <rect key={i} x={30 + i * 11.4} y="166" width="6" height="4" />
          ))}
        </g>
        <path d="M188 230 V 196 A 12 12 0 0 1 212 196 V 230 Z" fill="#4a3426" />
        <rect x="46" y="170" width="16" height="60" fill="#a9845e" opacity="0.5" />
        <rect x="338" y="170" width="16" height="60" fill="#a9845e" opacity="0.5" />
        <g {...an('a-sway-s', -1)}>
          <path d="M18 230 C 10 196 12 150 20 120 C 28 150 32 196 24 230 Z" fill="#3f5236" />
        </g>
        <g {...an('a-sway-s', -2.4)}>
          <path d="M384 230 C 376 200 378 160 386 132 C 394 160 398 200 390 230 Z" fill="#46593a" />
        </g>
        <path d="M-10 230 L -10 214 C 120 204 280 212 410 206 V 230 Z" fill="#6e5442" />
      </>
    );
  },

  /* ------------------------------------------------ Il deserto: dune, rocce, calore */
  desert: (g) => (
    <>
      <defs>
        {vgrad(g, 'd1', [[0, '#e9c48e'], [1, '#d8ab70']])}
        {vgrad(g, 'd2', [[0, '#e0b076'], [1, '#c48e54']])}
        {vgrad(g, 'd3', [[0, '#cf9a5c'], [1, '#a9733e']])}
      </defs>
      {sky3(g, '#8fb2cc', '#f1d4a6', '#f9e8c8', 0.6)}
      {glow(g, 300, 66, 140, '#fff0c2', 1)}
      <circle cx="300" cy="66" r="20" fill="#fbe3a0" />
      <path d="M-10 140 L 20 120 L 50 122 L 60 108 L 100 110 L 110 124 L 160 128 L 190 136 L 410 134 V 150 H -10 Z" fill="#d9b49c" />
      <path d="M60 108 L 100 110 L 104 116 L 64 114 Z" fill="#e8c8ae" />
      {haze(g, 138, 26, '#f9e6c6', 0.8)}
      <path d="M-10 160 C 60 138 140 156 210 146 C 280 136 350 140 410 136 V 230 H -10 Z" fill={`url(#${g('d1')})`} />
      <path d="M210 146 C 280 136 350 140 410 136 L 410 150 C 350 148 290 150 230 156 Z" fill="#f3d6a6" opacity="0.6" />
      <path d="M-10 182 C 70 160 150 186 240 172 C 310 162 360 160 410 166 V 230 H -10 Z" fill={`url(#${g('d2')})`} />
      <path d="M-10 182 C 70 160 150 186 240 172 L 230 180 C 150 192 70 172 -10 192 Z" fill="#b8824a" opacity="0.35" />
      <path d="M-10 208 C 100 192 220 208 320 198 C 360 194 390 194 410 196 V 230 H -10 Z" fill={`url(#${g('d3')})`} />
      <g stroke="#f6dcb0" strokeWidth="0.9" fill="none" opacity="0.5" strokeLinecap="round">
        <path d="M40 200 C 60 196 80 198 100 196" />
        <path d="M250 212 C 270 208 290 210 310 207" />
        <path d="M150 214 C 170 211 190 213 206 211" />
      </g>
      <g transform="translate(96 160)">
        <path d="M0 0 C 2 -20 6 -40 2 -62" stroke="#6b4f33" strokeWidth="3.6" fill="none" />
        <g {...an('a-sway-s')}>
          <path d="M2 -62 C -12 -68 -24 -62 -30 -52 M2 -62 C 16 -70 30 -66 36 -56 M2 -62 C -2 -74 -14 -80 -24 -78 M2 -62 C 8 -74 22 -80 32 -76 M2 -62 C 0 -70 4 -78 10 -82" stroke="#5f7d4e" strokeWidth="4.4" fill="none" strokeLinecap="round" />
        </g>
      </g>
      <g transform="translate(126 162)">
        <path d="M0 0 C 1 -12 3 -26 0 -40" stroke="#6b4f33" strokeWidth="2.8" fill="none" />
        <g {...an('a-sway-s', -1.3)}>
          <path d="M0 -40 C -10 -44 -18 -40 -22 -33 M0 -40 C 10 -46 20 -43 24 -36 M0 -40 C -2 -48 -10 -52 -17 -51 M0 -40 C 5 -48 14 -52 21 -50" stroke="#6a8a56" strokeWidth="3.4" fill="none" strokeLinecap="round" />
        </g>
      </g>
      <g fill="#8a6a4c">
        <path d="M300 200 C 304 190 318 188 324 196 C 328 200 326 204 320 204 H 302 Z" />
        <path d="M330 204 C 332 198 340 197 344 202 V 205 H 330 Z" />
      </g>
    </>
  ),

  /* ------------------------------------------------ Notte stellata sulle colline */
  night: (g) => (
    <>
      <defs>
        <linearGradient id={g('milky')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c8d2ff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#c8d2ff" stopOpacity="0.09" />
          <stop offset="1" stopColor="#c8d2ff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {sky3(g, '#060a1c', '#15204a', '#2c3c70', 0.7)}
      <path d="M-10 40 C 80 80 200 100 410 170 L 410 90 C 220 30 90 0 -10 -20 Z" fill={`url(#${g('milky')})`} />
      {stars(3, 30)}
      {stars(8, 24, '#dfe6ff', 140)}
      <g {...an('a-glow')}>{glow(g, 304, 52, 80, '#f3e7c4', 0.4, 'moon')}</g>
      <circle cx="304" cy="52" r="17" fill="#f6ecca" />
      <circle cx="312" cy="46" r="15.5" fill="#0f1736" />
      <path d="M-10 168 C 60 150 120 158 190 168 C 260 156 330 148 410 158 V 230 H -10 Z" fill="#1a2350" />
      {haze(g, 170, 20, '#3a4a80', 0.45)}
      <path d="M-10 186 C 80 172 170 180 240 190 C 300 182 360 178 410 182 V 230 H -10 Z" fill="#11183a" />
      <g>
        {[[250, 178, 14, 10], [266, 174, 12, 14], [280, 178, 16, 10], [298, 180, 10, 8]].map(([x, y, w, h], i) => (
          <rect key={i} x={x} y={y - h} width={w} height={h} fill="#0d1330" />
        ))}
        <rect {...an('a-twinkle', -0.5)} x="270" y="166" width="3" height="3" fill="#ffd98a" />
        <rect {...an('a-twinkle', -1.7)} x="285" y="172" width="2.6" height="2.6" fill="#ffd98a" />
      </g>
      <path d="M-10 206 C 100 196 220 206 410 198 V 230 H -10 Z" fill="#080c22" />
      <g transform="translate(60 206)">
        <path d="M-1 0 C 0 -10 -3 -18 -8 -24 M 1 0 C 2 -9 6 -16 12 -21" stroke="#060915" strokeWidth="3.4" fill="none" strokeLinecap="round" />
        <g {...an('a-sway-s', -2)} fill="#0a0f24">
          <ellipse cx="-12" cy="-30" rx="15" ry="8" />
          <ellipse cx="10" cy="-28" rx="14" ry="7.5" />
          <ellipse cx="-1" cy="-36" rx="15" ry="8" />
        </g>
      </g>
    </>
  ),

  /* ------------------------------------------------ La casa al tramonto (il ritorno) */
  house: (g, bare) => (
    <>
      <defs>
        {vgrad(g, 'hill', [[0, '#c9a27a'], [1, '#9e7a58']])}
        {vgrad(g, 'front', [[0, '#d9b98e'], [1, '#b8926a']])}
      </defs>
      {sky3(g, '#8f8fb0', '#eaa98a', '#f8dcbc', 0.6)}
      {glow(g, 110, 120, 140, '#ffe2a8', 0.9)}
      <circle cx="110" cy="124" r="16" fill="#fbd98e" />
      {cloud(300, 44, 1, '#fbd8c4', '#d9a69a', -9, 48)}
      <path d="M-10 140 C 50 130 110 134 160 138 C 230 128 320 126 410 134 V 160 H -10 Z" fill="#c4a08e" />
      {haze(g, 142, 22, '#f8d8bc', 0.7)}
      <path d="M-10 230 L -10 156 C 100 144 260 156 410 146 V 230 Z" fill={`url(#${g('hill')})`} />
      {tree(176, 160, 0.7, '#7d8b56', '#5f6c40', '#9fad72', -2)}
      <g>
        <rect x="214" y="110" width="86" height="56" fill={`url(#${g('front')})`} />
        <rect x="300" y="116" width="26" height="50" fill="#a07a58" />
        <path d="M210 110 H 304 V 104 H 210 Z" fill="#8a6446" />
        <path d="M300 116 H 330 V 111 H 300 Z" fill="#7a5a40" />
        <path d="M214 166 L 240 138 L 246 138 L 222 166 Z" fill="#a7835e" />
        <rect x="248" y="132" width="20" height="34" rx="1" fill="#ffd98e" />
        <rect x="226" y="120" width="12" height="10" fill="#ffe3a8" />
        <rect x="276" y="120" width="12" height="10" fill="#ffe3a8" />
        <path d="M204 166 V 150 H 214 M 326 166 V 154 H 344 V 166" stroke="#b38f68" strokeWidth="3" fill="none" />
      </g>
      <g {...an('a-glow')}>
        <path d="M248 166 L 268 166 L 290 190 L 230 190 Z" fill="#ffd98e" opacity="0.25" />
      </g>
      <path d="M-10 230 L -10 198 C 120 188 220 200 410 190 V 230 Z" fill="#9a7656" />
      <path d="M258 166 C 236 178 160 188 112 202 S 30 216 -10 222 V 230 H 70 C 124 214 180 200 212 192 S 256 178 264 166 Z" fill="#ecdab8" />
      {!bare && (
        <g {...an('e-home')}>
          <g {...an('a-bob', 0, { animationDuration: '0.5s' })}>
            <circle cx="160" cy="176" r="5" fill="#6e5442" />
            <path d="M153 196 C 153 182 167 182 167 196Z" fill="#6e5442" />
          </g>
        </g>
      )}
    </>
  ),
} satisfies Record<string, Draw>;

export type SetName = keyof typeof SETS;
