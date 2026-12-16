import { an, army, cloud, glow, haze, profile, rnd, sky3, stars, tent, vgrad, type Draw } from './sceneKit';

/**
 * Ambientazioni delle storie aggiunte (Natale, Risurrezione, Abramo e Isacco, Giacobbe allo Iabbok,
 * la manna, le braccia di Mosè, Samuele, Gerico, il paralitico, Tommaso, Pietro liberato) e la riva
 * del Mar Rosso prima del passaggio. Coordinate 400×220; i personaggi (Cast) vengono disegnati sopra.
 */

/** fuoco di bivacco con bagliore */
const campfire = (x: number, y: number, s = 1, d = 0) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx="0" cy="-6" r="26" fill="#ffb347" opacity="0.16" />
    <path d="M-8 0 L 8 -3 M -7 -3 L 8 0" stroke="#5a3a24" strokeWidth="2.4" strokeLinecap="round" />
    <g {...an('a-flicker', d)}>
      <path d="M0 -15 C -6 -8 -5 -2 0 1 C 5 -2 6 -8 0 -15 Z" fill="#ffb347" />
      <path d="M0 -9 C -3 -5 -2 -1 0 0.5 C 2 -1 3 -5 0 -9 Z" fill="#fff0b8" />
    </g>
  </g>
);

/** pecora accovacciata (per il campo dei pastori) */
const sheep = (x: number, y: number, s: number, flip = false, d = 0) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <g {...an('a-breathe', d)}>
      <ellipse cx="0" cy="-5" rx="10" ry="5.5" fill="#d9d4c8" />
      <ellipse cx="-3" cy="-8" rx="6" ry="3.4" fill="#ece8de" />
      <ellipse cx="10" cy="-6.6" rx="3.4" ry="2.6" fill="#3a302a" />
    </g>
  </g>
);

/** stella di Betlemme: quattro punte, raggio lungo verso il basso */
const star = (x: number, y: number, s = 1) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx="0" cy="0" r="22" fill="#fff6d8" opacity="0.18" />
    <g {...an('a-pulse')}>
      <path d="M0 -16 L 3 -3 L 14 0 L 3 3 L 0 22 L -3 3 L -14 0 L -3 -3 Z" fill="#fff8e0" />
      <path d="M0 -8 L 1.4 -1.4 L 7 0 L 1.4 1.4 L 0 10 L -1.4 1.4 L -7 0 L -1.4 -1.4 Z" fill="#ffffff" />
    </g>
  </g>
);

/** ulivo scuro in controluce (notte) */
const darkTree = (x: number, y: number, s: number, c: string) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-1 0 C 0 -10 -3 -18 -8 -24 M 1 0 C 2 -9 6 -16 12 -21" stroke={c} strokeWidth="3.4" fill="none" strokeLinecap="round" />
    <g {...an('a-sway-s', -x / 90)} fill={c}>
      <ellipse cx="-12" cy="-30" rx="15" ry="8" />
      <ellipse cx="10" cy="-28" rx="14" ry="7.5" />
      <ellipse cx="-1" cy="-36" rx="15" ry="8" />
    </g>
  </g>
);

export const STORY_SCENES = {
  /* ------------------------------------------------ Riva del Mar Rosso, di notte, prima del passaggio */
  redshore: (g) => (
    <>
      <defs>
        {vgrad(g, 'sea', [[0, '#3c5a86'], [1, '#14243e']])}
        {vgrad(g, 'sand', [[0, '#7a6a5a'], [1, '#3e3430']])}
      </defs>
      {sky3(g, '#090e28', '#1f2a58', '#4c4f7c', 0.62)}
      {stars(11, 28, '#fff6dc', 90)}
      {glow(g, 92, 46, 70, '#f3e7c4', 0.35, 'moon')}
      <circle cx="92" cy="46" r="11" fill="#f3ead0" />
      <path d="M-10 118 L 30 104 L 70 110 L 120 96 L 170 108 L 220 100 L 270 110 L 320 98 L 370 108 L 410 102 V 122 H -10 Z" fill="#1c2246" />
      {haze(g, 118, 14, '#6a74a8', 0.5)}
      <rect x="-10" y="120" width="420" height="60" fill={`url(#${g('sea')})`} />
      <g stroke="#cfe0ff" strokeLinecap="round" fill="none">
        {[[20, 132, 26], [90, 140, 34], [170, 130, 22], [240, 146, 40], [320, 136, 30], [60, 160, 44], [200, 166, 50], [330, 162, 36]].map(([x, y, w], i) => (
          <path key={i} {...an('a-shimmer', -i * 0.6)} d={`M${x} ${y} h ${w}`} strokeWidth={1 + (y - 120) / 50} opacity={0.35 + (y - 120) / 200} />
        ))}
      </g>
      <g fill="#f3ead0" opacity="0.6">
        {[0, 1, 2, 3, 4].map((k) => (
          <rect key={k} {...an('a-twinkle', -k * 0.5)} x={84 - k * 3} y={124 + k * 9} width={16 + k * 6} height="1.2" rx="0.6" />
        ))}
      </g>
      <path d="M-10 230 L -10 176 C 80 168 160 180 240 174 C 310 170 360 176 410 172 V 230 Z" fill={`url(#${g('sand')})`} />
      <path d="M-10 176 C 80 168 160 180 240 174 C 310 170 360 176 410 172" stroke="#e8eefc" strokeWidth="1.4" fill="none" opacity="0.45" />
      {tent(22, 186, 13, '#6a5a50', '#4a3e38')}
      {tent(58, 182, 10, '#5e5048', '#42362f')}
      {tent(352, 184, 12, '#6a5a50', '#4a3e38')}
      {tent(388, 188, 14, '#5e5048', '#42362f')}
      {campfire(84, 198, 0.9, -0.3)}
      {campfire(318, 200, 0.8, -1.1)}
      <path d="M-10 230 L -10 214 C 120 206 280 214 410 208 V 230 Z" fill="#2c2420" />
    </>
  ),

  /* ------------------------------------------------ La stalla di Betlemme */
  stable: (g, bare) => (
    <>
      <defs>
        {vgrad(g, 'rock', [[0, '#4a3e44'], [1, '#2a2226']])}
        <radialGradient id={g('warm')} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffd98e" stopOpacity="0.7" />
          <stop offset="0.5" stopColor="#ffc56a" stopOpacity="0.22" />
          <stop offset="1" stopColor="#ffc56a" stopOpacity="0" />
        </radialGradient>
        {vgrad(g, 'inside', [[0, '#5a4030'], [1, '#3a281c']])}
      </defs>
      {sky3(g, '#070b22', '#18204a', '#2e3466', 0.7)}
      {stars(4, 30, '#fff6dc', 110)}
      <g transform="translate(316 34)">{star(0, 0, 1.1)}</g>
      <path d="M316 58 L 300 150 L 332 150 Z" fill="#fff6d8" opacity="0.07" />
      <path d="M-10 150 C 40 132 90 138 140 146 C 200 136 260 140 300 150 C 340 144 380 140 410 146 V 230 H -10 Z" fill="#141a3a" />
      <g>
        {[[350, 140], [366, 136], [380, 142]].map(([x, y], i) => (
          <rect key={i} x={x} y={y - 8} width="12" height="8" fill="#10152e" />
        ))}
        <rect {...an('a-twinkle', -0.7)} x="356" y="134" width="2.4" height="2.4" fill="#ffd98a" />
        <rect {...an('a-twinkle', -1.9)} x="384" y="136" width="2.4" height="2.4" fill="#ffd98a" />
      </g>
      <path d="M-10 230 L -10 70 C 20 52 70 44 120 56 C 170 66 230 60 270 74 C 300 84 312 110 310 150 L 300 230 Z" fill={`url(#${g('rock')})`} />
      <path d="M60 200 V 112 C 60 92 80 82 160 82 C 240 82 262 92 262 112 V 200 Z" fill={`url(#${g('inside')})`} />
      <g {...an('a-glow')}>
        <circle cx="160" cy="160" r="130" fill={`url(#${g('warm')})`} />
      </g>
      <g stroke="#3a281a" strokeWidth="3" strokeLinecap="round">
        <path d="M60 112 V 200 M 262 112 V 200" />
        <path d="M54 110 C 100 100 220 100 268 110" strokeWidth="5" />
      </g>
      <path d="M48 112 C 100 96 220 96 274 112 L 270 104 C 220 88 100 88 52 104 Z" fill="#8a7a4a" />
      <g stroke="#a8945a" strokeWidth="1" opacity="0.7">
        {Array.from({ length: 22 }, (_, i) => (
          <path key={i} d={`M${54 + i * 10} 104 l ${(rnd(i, 2) * 4 - 2).toFixed(1)} 8`} />
        ))}
      </g>
      <g fill="#b89a5a" opacity="0.85">
        <path d="M60 200 C 70 190 90 188 104 196 C 112 186 132 190 136 200 Z" />
        <path d="M206 200 C 214 188 236 186 246 194 C 252 188 262 190 262 200 Z" />
      </g>
      <g transform="translate(92 178)" opacity="0.92">
        <g {...an('a-breathe', -1)}>
          <ellipse cx="0" cy="0" rx="20" ry="11" fill="#6a5040" />
          <path d="M-18 -4 C -26 -8 -30 -2 -28 4 C -24 8 -18 6 -16 2 Z" fill="#7a5c48" />
          <path d="M-24 -6 L -30 -12 M -22 -7 L -24 -14" stroke="#d9c9a8" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      </g>
      <g transform="translate(234 176)" opacity="0.92">
        <g {...an('a-breathe', -2.2)}>
          <ellipse cx="0" cy="0" rx="17" ry="10" fill="#7a7068" />
          <path d="M14 -4 C 22 -10 28 -6 27 2 C 24 6 18 4 16 1 Z" fill="#8a8078" />
          <path d="M22 -9 L 24 -20 L 26 -9 M 18 -8 L 18 -19 L 21 -9" fill="#6a6058" />
        </g>
      </g>
      {!bare && (
        <g transform="translate(160 200)">
          <circle cx="0" cy="-16" r="34" fill="#fff3c8" opacity="0.3" />
          <path d="M-22 -14 H 22 L 16 0 H -16 Z" fill="#7a5636" />
          <path d="M-20 -14 C -10 -22 10 -22 20 -14 Z" fill="#e8d6a0" />
          <ellipse cx="0" cy="-17" rx="8" ry="4.4" fill="#f7efe0" />
          <circle cx="7" cy="-18.4" r="3" fill="#e9b68a" />
          <path d="M-18 0 L -22 6 M 18 0 L 22 6" stroke="#5a3e26" strokeWidth="2.4" />
        </g>
      )}
      <path d="M-10 230 L -10 200 C 100 196 260 204 410 198 V 230 Z" fill="#2a2018" />
      <g {...an('a-flicker', -0.4)} transform="translate(250 118)">
        <path d="M0 -8 C -3 -4 -3 -1 0 1 C 3 -1 3 -4 0 -8 Z" fill="#ffcf6a" />
      </g>
      <rect x="246" y="118" width="8" height="5" rx="1" fill="#6a4a30" />
    </>
  ),

  /* ------------------------------------------------ I pastori nei campi, di notte */
  shepherds: (g) => (
    <>
      <defs>
        {vgrad(g, 'field', [[0, '#2a3450'], [1, '#141a2c']])}
      </defs>
      {sky3(g, '#060a1e', '#141c44', '#2a3464', 0.7)}
      {stars(6, 34, '#fff6dc', 120)}
      {stars(9, 16, '#dfe6ff', 70)}
      <path d="M-10 140 C 50 128 110 132 160 140 C 230 126 300 124 410 136 V 230 H -10 Z" fill="#1a2242" />
      <g>
        <path d="M268 134 C 290 118 330 116 352 132 Z" fill="#161d3a" />
        {[[286, 126], [298, 122], [312, 120], [326, 122], [338, 126]].map(([x, y], i) => (
          <rect key={i} x={x - 5} y={y - 7} width="10" height="7" fill="#121833" />
        ))}
        <rect {...an('a-twinkle', -0.4)} x="296" y="117" width="2.4" height="2.4" fill="#ffd98a" />
        <rect {...an('a-twinkle', -1.4)} x="322" y="117" width="2.4" height="2.4" fill="#ffd98a" />
        <rect {...an('a-twinkle', -2.1)} x="310" y="115" width="2" height="2" fill="#ffd98a" />
      </g>
      {haze(g, 146, 18, '#3a4a7a', 0.45)}
      <path d="M-10 230 L -10 160 C 90 150 200 158 300 152 C 350 150 380 152 410 154 V 230 Z" fill={`url(#${g('field')})`} />
      <g stroke="#4a5a7a" strokeWidth="1.6" fill="none" opacity="0.8">
        <path d="M-10 186 C 40 182 70 186 110 182" />
        <path d="M290 192 C 330 188 370 190 410 186" />
      </g>
      <g fill="#3a4260">
        {[[0, 186, 20, 6], [24, 184, 16, 5], [300, 190, 22, 6], [330, 189, 14, 5], [360, 187, 18, 6], [390, 186, 16, 5]].map(([x, y, w, h], i) => (
          <rect key={i} x={x} y={y - h} width={w} height={h} rx="2" />
        ))}
      </g>
      {sheep(60, 196, 0.9, false, -0.2)}
      {sheep(92, 202, 1, true, -1.1)}
      {sheep(128, 194, 0.8, false, -2)}
      {sheep(262, 198, 0.95, true, -0.7)}
      {sheep(298, 204, 1.05, false, -1.6)}
      {sheep(334, 196, 0.85, true, -2.4)}
      {campfire(200, 206, 1.1, -0.5)}
      {darkTree(372, 180, 1, '#0c1124')}
      <path d="M-10 230 L -10 216 C 120 210 280 216 410 212 V 230 Z" fill="#0e1322" />
    </>
  ),

  /* ------------------------------------------------ Il monte Moria: altare, cespuglio, luce dall'alto */
  moriah: (g, bare) => (
    <>
      <defs>
        {vgrad(g, 'rock', [[0, '#b49274'], [1, '#7a5c44']])}
      </defs>
      {sky3(g, '#7f9cc0', '#eec9a0', '#f8e6c8', 0.6)}
      {glow(g, 250, 40, 140, '#fff3d0', 0.9)}
      {cloud(90, 40, 1.1, '#fff6ea', '#e4cdb6', -7, 46)}
      {cloud(330, 60, 0.8, '#fff6ea', '#e4cdb6', -21, 52)}
      <path d="M-10 150 L 30 132 L 70 140 L 120 124 L 160 138 L 200 130 L 260 142 L 320 128 L 370 138 L 410 130 V 170 H -10 Z" fill="#c9b6a2" />
      {haze(g, 150, 34, '#f6e6cf', 0.8)}
      <path d="M-10 230 L -10 182 C 40 160 100 150 170 150 C 240 150 320 160 410 178 V 230 Z" fill={`url(#${g('rock')})`} />
      <g stroke="#6a4e3a" strokeWidth="1.2" opacity="0.45" fill="none" strokeLinecap="round">
        <path d="M40 186 C 70 176 100 174 130 172" />
        <path d="M250 170 C 290 172 320 178 350 186" />
        <path d="M120 200 C 160 194 220 194 260 200" />
      </g>
      <g transform="translate(330 186)">
        <path d="M-26 0 C -30 -14 -20 -24 -8 -22 C -2 -32 14 -30 18 -20 C 30 -20 34 -8 28 0 Z" fill="#5a6a3a" />
        <g stroke="#3e2a1a" strokeWidth="1.3" fill="none" strokeLinecap="round">
          <path d="M-20 -4 C -14 -14 -6 -12 0 -20 M 4 -2 C 6 -12 14 -14 20 -18 M -8 -2 C -6 -10 2 -8 6 -14" />
        </g>
        <path d="M-22 -10 C -14 -16 -4 -14 2 -18" stroke="#7a8a4a" strokeWidth="2" fill="none" opacity="0.6" />
      </g>
      {!bare && (
        <g transform="translate(200 196)">
          <path d="M-26 0 V -18 H 26 V 0 Z" fill="#8a7a6a" />
          <g fill="#a39282" stroke="#6a5a4a" strokeWidth="0.6">
            <rect x="-26" y="-18" width="17" height="9" rx="2" />
            <rect x="-9" y="-18" width="18" height="9" rx="2" />
            <rect x="9" y="-18" width="17" height="9" rx="2" />
            <rect x="-26" y="-9" width="13" height="9" rx="2" />
            <rect x="-13" y="-9" width="26" height="9" rx="2" />
            <rect x="13" y="-9" width="13" height="9" rx="2" />
          </g>
          <path d="M-22 -20 L 22 -24 M -20 -24 L 20 -20" stroke="#6a4a2c" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      <path d="M-10 230 L -10 212 C 120 204 280 212 410 206 V 230 Z" fill="#6a4e3a" />
    </>
  ),

  /* ------------------------------------------------ Il guado dello Iabbok, di notte */
  jabbok: (g) => (
    <>
      <defs>
        {vgrad(g, 'water', [[0, '#3a5484'], [1, '#1a2a4a']])}
        {vgrad(g, 'bank', [[0, '#2a3048'], [1, '#161a2a']])}
      </defs>
      {sky3(g, '#070b20', '#18214a', '#34406e', 0.66)}
      {stars(2, 30, '#fff6dc', 100)}
      {glow(g, 320, 40, 80, '#f3e7c4', 0.4, 'moon')}
      <circle cx="320" cy="40" r="14" fill="#f6ecca" />
      <path d="M-10 128 L 40 110 L 90 118 L 150 100 L 210 116 L 270 104 L 330 118 L 410 108 V 140 H -10 Z" fill="#1a2044" />
      {haze(g, 132, 18, '#4a5a90', 0.45)}
      <path d="M-10 140 C 60 134 120 136 170 140 C 230 136 330 134 410 138 V 230 H -10 Z" fill={`url(#${g('bank')})`} />
      {tent(300, 146, 7, '#3a3a50', '#2a2a3a')}
      {tent(324, 144, 6, '#34344a', '#26263a')}
      {tent(346, 147, 7, '#3a3a50', '#2a2a3a')}
      <path d="M150 230 C 170 200 200 176 250 156 C 290 144 340 142 410 144 V 158 C 350 156 300 160 270 170 C 230 186 214 206 214 230 Z" fill={`url(#${g('water')})`} />
      <g stroke="#cfe0ff" strokeLinecap="round" fill="none" opacity="0.55">
        <path {...an('a-shimmer')} d="M250 162 h 26" strokeWidth="1.2" />
        <path {...an('a-shimmer', -1)} d="M210 186 h 20" strokeWidth="1.4" />
        <path {...an('a-shimmer', -2)} d="M176 214 h 24" strokeWidth="1.6" />
        <path {...an('a-shimmer', -0.5)} d="M330 150 h 30" strokeWidth="1" />
      </g>
      <g fill="#5a6280">
        {[[190, 210, 6, 3], [210, 196, 5, 2.6], [232, 182, 5, 2.4], [256, 170, 4, 2], [282, 160, 4, 2]].map(([x, y, rx, ry], i) => (
          <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} />
        ))}
      </g>
      <g stroke="#3a4a5a" strokeWidth="1.6" strokeLinecap="round" fill="none">
        {[[120, 206], [132, 212], [236, 222], [252, 214], [372, 168], [386, 172]].map(([x, y], i) => (
          <path key={i} {...an('a-sway', -i * 0.7)} d={`M${x} ${y} c -1 -8 2 -14 0 -22 M ${x + 3} ${y} c 1 -6 4 -10 3 -16`} />
        ))}
      </g>
      {darkTree(40, 176, 1.2, '#0b0f20')}
      <path d="M-10 230 L -10 214 C 60 208 120 214 150 220 L 160 230 Z" fill="#10131f" />
    </>
  ),

  /* ------------------------------------------------ La manna attorno all'accampamento, al mattino */
  manna: (g) => (
    <>
      <defs>
        {vgrad(g, 'sand', [[0, '#e6c79a'], [1, '#c49a68']])}
      </defs>
      {sky3(g, '#9fb6d0', '#f3d6b4', '#fbecd4', 0.6)}
      {glow(g, 90, 120, 130, '#fff0cc', 1)}
      <circle cx="90" cy="124" r="16" fill="#fde2a2" />
      <path d="M180 140 L 230 96 L 252 108 L 282 80 L 318 116 L 346 104 L 380 132 L 410 140 Z" fill="#c4a894" />
      <path d="M282 80 L 290 92 L 284 94 L 296 104 L 318 116 Z" fill="#d8c0ac" />
      {haze(g, 138, 30, '#fbe8cc', 0.85)}
      <path d="M-10 230 L -10 146 C 100 138 260 146 410 140 V 230 Z" fill={`url(#${g('sand')})`} />
      {[[30, 152, 9], [62, 148, 8], [118, 150, 9], [170, 148, 7], [226, 150, 8], [270, 148, 7], [320, 152, 9], [366, 148, 8]].map(([x, y, w], i) => (
        <g key={i}>{tent(x, y, w, i % 2 ? '#e2d0b0' : '#d6c2a0', i % 2 ? '#b8a27e' : '#ad9672')}</g>
      ))}
      <g fill="#fffdf6">
        {Array.from({ length: 90 }, (_, i) => {
          const x = rnd(i, 3) * 410 - 5;
          const y = 158 + Math.pow(rnd(i, 5), 0.8) * 66;
          const r = 0.6 + (y - 158) / 60;
          return <circle key={i} {...(i % 4 === 0 ? an('a-twinkle', -((i * 0.31) % 2.2)) : {})} cx={x.toFixed(1)} cy={y.toFixed(1)} r={r.toFixed(2)} opacity={0.75} />;
        })}
      </g>
      <g fill="#f3ede0" opacity="0.35">
        <ellipse cx="120" cy="196" rx="60" ry="4" />
        <ellipse cx="300" cy="210" rx="70" ry="5" />
      </g>
    </>
  ),

  /* ------------------------------------------------ Refidim: il colle e la battaglia nella pianura */
  rephidim: (g) => {
    const P = (x: number) => 150 + Math.sin(x / 40) * 2;
    return (
      <>
        <defs>
          {vgrad(g, 'plain', [[0, '#d7b98e'], [1, '#b8946a']])}
          {vgrad(g, 'hill', [[0, '#a07e5e'], [1, '#6e5440']])}
        </defs>
        {sky3(g, '#8fa3c4', '#f0c79a', '#fbe3bc', 0.6)}
        {glow(g, 320, 90, 140, '#ffe9bc', 1)}
        <circle cx="320" cy="92" r="17" fill="#fbd98e" />
        {cloud(110, 40, 1, '#fff2e2', '#e8c8ac', -5, 44)}
        <path d="M-10 128 L 40 112 L 80 120 L 140 102 L 190 118 L 240 108 L 300 122 L 360 110 L 410 118 V 140 H -10 Z" fill="#c8ad98" />
        {haze(g, 132, 26, '#fbe6c8', 0.8)}
        <path d="M-10 136 C 100 132 300 136 410 134 V 230 H -10 Z" fill={`url(#${g('plain')})`} />
        <g {...an('a-drift', -3, { animationDuration: '9s' })}>
          {army({ f: P, x0: 150, x1: 238, gap: 5, body: '#4d3c2e', shield: '#93723f', rows: 2 })}
        </g>
        <g {...an('a-drift', -7.5, { animationDuration: '9s' })}>
          {army({ f: P, x0: 246, x1: 336, gap: 5, body: '#3b2d29', shield: '#a0762e', helm: '#8a6a3a', rows: 2, flip: true })}
        </g>
        <g fill="#efe2c8" opacity="0.5">
          {[[200, 150], [236, 148], [260, 152], [290, 146]].map(([x, y], i) => (
            <circle key={i} {...an('a-up', -i * 0.8)} cx={x} cy={y} r="5" />
          ))}
        </g>
        <path d={`M-10 230 L ${profile((x) => 150 + Math.pow(Math.max(0, x - 40) / 150, 1.6) * 80, -10, 210)} L 220 230 Z`} fill={`url(#${g('hill')})`} />
        <path d="M70 156 C 90 150 118 150 132 158 L 128 166 C 114 160 92 160 74 164 Z" fill="#8a7058" />
        <path d="M-10 230 L -10 214 C 60 206 140 210 200 224 L 210 230 Z" fill="#5a4434" />
      </>
    );
  },

  /* ------------------------------------------------ Il santuario di Silo, di notte: la lampada di Dio */
  sanctuary: (g) => (
    <>
      <defs>
        {vgrad(g, 'wall', [[0, '#2a2030'], [1, '#3a2c2c']])}
        {vgrad(g, 'veil', [[0, '#5a2a4a'], [0.5, '#6a3050'], [1, '#4a2238']])}
        <radialGradient id={g('lamp')} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffd88a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffd88a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="220" fill={`url(#${g('wall')})`} />
      <path d="M200 0 V 196" stroke="#1a1218" strokeWidth="1" opacity="0.5" />
      <path d="M100 10 H 300 V 196 H 100 Z" fill={`url(#${g('veil')})`} />
      <g stroke="#c9a24a" strokeWidth="1.2" fill="none" opacity="0.7">
        <path d="M100 10 H 300 M 100 196 H 300" strokeWidth="3" />
        {[0, 1, 2, 3].map((k) => (
          <path key={k} d={`M${120 + k * 50} 50 c -10 10 -10 24 0 34 c 10 -10 10 -24 0 -34 Z M ${120 + k * 50} 120 c -10 10 -10 24 0 34 c 10 -10 10 -24 0 -34 Z`} />
        ))}
      </g>
      <g stroke="#2a1a24" strokeWidth="1" opacity="0.6">
        {[120, 145, 170, 195, 220, 245, 270].map((x) => (
          <path key={x} d={`M${x} 12 C ${x + 3} 80 ${x - 3} 140 ${x} 194`} fill="none" />
        ))}
      </g>
      {[[70, 10], [316, 10]].map(([x, y]) => (
        <g key={x}>
          <rect x={x} y={y} width="14" height="186" fill="#6a4c34" />
          <rect x={x + 9} y={y} width="5" height="186" fill="#4a3424" />
          <rect x={x - 3} y="190" width="20" height="8" fill="#8a6a48" />
        </g>
      ))}
      <g {...an('a-glow')}>
        <circle cx="340" cy="120" r="120" fill={`url(#${g('lamp')})`} />
      </g>
      <g transform="translate(340 196)">
        <path d="M-12 0 H 12 L 6 -6 H -6 Z" fill="#c9a24a" />
        <path d="M0 -6 V -56" stroke="#d9b45a" strokeWidth="3" />
        {[-1, 1].map((s) => (
          <g key={s} fill="none" stroke="#d9b45a" strokeWidth="2.2">
            <path d={`M0 -20 C ${s * 8} -20 ${s * 20} -28 ${s * 20} -48`} />
            <path d={`M0 -26 C ${s * 6} -26 ${s * 13} -32 ${s * 13} -48`} />
            <path d={`M0 -32 C ${s * 4} -32 ${s * 7} -36 ${s * 7} -48`} />
          </g>
        ))}
        {[-20, -13, -7, 0, 7, 13, 20].map((x, i) => (
          <g key={x} transform={`translate(${x} -51)`}>
            <ellipse cx="0" cy="2" rx="2.6" ry="1.4" fill="#c9a24a" />
            <g {...an('a-flicker', -i * 0.27)}>
              <path d="M0 -6 C -2.4 -3 -2.2 -0.6 0 0.6 C 2.2 -0.6 2.4 -3 0 -6 Z" fill="#ffd36b" />
            </g>
          </g>
        ))}
      </g>
      <path d="M-10 230 V 196 H 410 V 230 Z" fill="#2a1e1a" />
      <path d="M-10 196 H 410" stroke="#5a4030" strokeWidth="1.4" opacity="0.6" />
      <ellipse cx="300" cy="204" rx="80" ry="7" fill="#ffd88a" opacity="0.12" />
    </>
  ),

  /* ------------------------------------------------ Gerico, la città delle palme (le mura sono della regia) */
  jericho: (g, bare) => (
    <>
      <defs>
        {vgrad(g, 'plain', [[0, '#d8bb8e'], [1, '#aa8a62']])}
        {vgrad(g, 'wall', [[0, '#c9a678'], [1, '#9a7a56']])}
      </defs>
      {sky3(g, '#8eaac8', '#f0d2a8', '#fae8cc', 0.6)}
      {glow(g, 90, 70, 120, '#fff0c8', 0.9)}
      {cloud(300, 40, 1, '#fff6ea', '#ead2ba', -8, 46)}
      <path d="M-10 120 L 40 100 L 90 108 L 150 90 L 200 104 L 260 92 L 320 106 L 370 96 L 410 104 V 136 H -10 Z" fill="#c8b4a0" />
      {haze(g, 124, 26, '#f9e6cc', 0.8)}
      <g>
        {[[96, 118, 26, 20], [124, 112, 22, 26], [150, 116, 30, 22], [186, 108, 24, 30], [214, 114, 28, 24], [246, 110, 22, 28], [272, 118, 30, 20], [304, 114, 24, 24]].map(([x, y, w, h], i) => (
          <g key={i}>
            <rect x={x} y={y} width={w} height={h} fill={i % 2 ? '#dcbf94' : '#e6cca4'} />
            <rect x={x + w * 0.64} y={y} width={w * 0.36} height={h} fill="#a9835c" opacity="0.5" />
            <rect x={x + w * 0.2} y={y + h * 0.3} width="3.4" height="4.4" fill="#5a4030" opacity="0.8" />
          </g>
        ))}
      </g>
      {[[70, 150], [338, 148], [360, 156]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <path d="M0 0 C 1 -14 3 -28 0 -42" stroke="#6b4f33" strokeWidth="2.6" fill="none" />
          <g {...an('a-sway-s', -i * 1.3)}>
            <path d="M0 -42 C -10 -46 -18 -42 -22 -35 M0 -42 C 10 -48 20 -45 24 -38 M0 -42 C -2 -50 -10 -54 -17 -53 M0 -42 C 5 -50 14 -54 21 -52" stroke="#5f7d4e" strokeWidth="3.4" fill="none" strokeLinecap="round" />
          </g>
        </g>
      ))}
      <path d="M-10 230 L -10 162 C 100 156 300 162 410 158 V 230 Z" fill={`url(#${g('plain')})`} />
      {!bare && (
        <g>
          <path d="M40 166 V 124 H 360 V 166 Z" fill={`url(#${g('wall')})`} />
          {Array.from({ length: 27 }, (_, i) => (
            <rect key={i} x={40 + i * 12} y="118" width="7" height="7" fill="#b8956a" />
          ))}
          <rect x="182" y="132" width="36" height="34" rx="2" fill="#4a3426" />
          <rect x="40" y="110" width="26" height="56" fill="#b8956a" />
          <rect x="334" y="110" width="26" height="56" fill="#b8956a" />
        </g>
      )}
      <path d="M-10 230 L -10 212 C 120 204 280 212 410 206 V 230 Z" fill="#8a6a4a" />
    </>
  ),

  /* ------------------------------------------------ Dentro la casa affollata: il tetto aperto */
  roof: (g) => (
    <>
      <defs>
        {vgrad(g, 'wall', [[0, '#7a5c44'], [1, '#4a3424']])}
        <linearGradient id={g('beam')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3d0" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff3d0" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="400" height="220" fill={`url(#${g('wall')})`} />
      <g stroke="#3a2818" strokeWidth="0.8" opacity="0.5" fill="none">
        <path d="M0 70 H 400 M 0 110 H 400 M 0 150 H 400" />
        <path d="M40 70 V 110 M 130 70 V 110 M 250 70 V 110 M 350 70 V 110 M 80 110 V 150 M 200 110 V 150 M 310 110 V 150" />
      </g>
      <path d="M0 0 H 400 V 36 H 0 Z" fill="#3a2a1c" />
      {[20, 70, 120, 280, 330, 380].map((x) => (
        <rect key={x} x={x - 5} y="0" width="10" height="38" fill="#5a3e28" />
      ))}
      <path d="M150 0 H 250 V 34 H 150 Z" fill="#a9c8e4" />
      <path d="M150 0 H 250 V 10 H 150 Z" fill="#c9dcec" />
      <g fill="#3a2a20">
        <circle cx="170" cy="10" r="6" />
        <path d="M162 18 C 162 12 178 12 178 18 Z" />
        <circle cx="230" cy="9" r="6" />
        <path d="M222 17 C 222 11 238 11 238 17 Z" />
      </g>
      <path d="M146 34 L 254 34 L 248 30 L 152 30 Z" fill="#7a5a3a" />
      <g stroke="#6a4a30" strokeWidth="1.4" strokeLinecap="round">
        <path d="M150 34 l -6 6 M 166 34 l -3 7 M 236 34 l 4 7 M 250 34 l 6 6" />
      </g>
      <path d="M150 34 L 250 34 L 300 220 L 100 220 Z" fill={`url(#${g('beam')})`} />
      <g fill="#fff6dc">
        {[[180, 70], [214, 96], [196, 130], [230, 150], [170, 160]].map(([x, y], i) => (
          <circle key={i} {...an('a-twinkle', -i * 0.5)} cx={x} cy={y} r="1" />
        ))}
      </g>
      <g fill="#8a6440" opacity="0.6">
        <rect x="20" y="120" width="10" height="70" rx="2" />
        <rect x="370" y="120" width="10" height="70" rx="2" />
      </g>
      <path d="M-10 230 V 196 H 410 V 230 Z" fill="#5a4030" />
      <ellipse cx="200" cy="206" rx="90" ry="8" fill="#fff3d0" opacity="0.22" />
    </>
  ),

  /* ------------------------------------------------ La stanza con le porte chiuse (Tommaso) */
  upperroom: (g) => (
    <>
      <defs>
        {vgrad(g, 'wall', [[0, '#4a3a34'], [1, '#2e2420']])}
        <radialGradient id={g('lamp')} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffd88a" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffd88a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="220" fill={`url(#${g('wall')})`} />
      <g stroke="#1e1612" strokeWidth="0.8" opacity="0.45">
        <path d="M0 50 H 400 M 0 100 H 400 M 0 150 H 400" />
        <path d="M60 0 V 50 M 180 0 V 50 M 300 0 V 50 M 120 50 V 100 M 240 50 V 100 M 360 50 V 100 M 60 100 V 150 M 300 100 V 150" />
      </g>
      <g>
        <rect x="26" y="78" width="62" height="118" rx="3" fill="#3a2618" />
        <rect x="30" y="82" width="54" height="114" fill="#5a3c26" />
        <g stroke="#3a2618" strokeWidth="1.2">
          <path d="M44 82 V 196 M 57 82 V 196 M 70 82 V 196" />
        </g>
        <rect x="22" y="128" width="70" height="7" rx="2" fill="#2a1c12" />
        <rect x="88" y="124" width="8" height="15" rx="2" fill="#2a1c12" />
      </g>
      <path d="M300 60 V 34 A 18 18 0 0 1 336 34 V 60 Z" fill="#1a1a30" />
      <g stroke="#2a1c14" strokeWidth="2">
        <path d="M318 16 V 60 M 300 38 H 336" />
      </g>
      <circle {...an('a-twinkle')} cx="309" cy="28" r="0.9" fill="#fff6dc" />
      <circle {...an('a-twinkle', -1)} cx="327" cy="48" r="1.1" fill="#fff6dc" />
      {[[150, 166], [262, 166]].map(([x, y], i) => (
        <g key={x}>
          <g {...an('a-glow', -i)}>
            <circle cx={x} cy={y - 14} r="80" fill={`url(#${g('lamp')})`} />
          </g>
          <path d={`M${x - 8} ${y} C ${x - 10} ${y - 4} ${x - 4} ${y - 6} ${x} ${y - 6} C ${x + 5} ${y - 6} ${x + 8} ${y - 6} ${x + 12} ${y - 9} L ${x + 12} ${y - 7} C ${x + 9} ${y - 3} ${x + 6} ${y} ${x + 3} ${y} Z`} fill="#b5835a" />
          <g {...an('a-flicker', -i * 0.6)} transform={`translate(${x + 12} ${y - 9})`}>
            <path d="M0 -9 C -3 -4 -3 -1 0 1 C 3 -1 3 -4 0 -9 Z" fill="#ffcf6a" />
          </g>
        </g>
      ))}
      <path d="M110 166 H 300 V 172 H 110 Z" fill="#5a3c26" />
      <path d="M120 172 V 196 M 290 172 V 196" stroke="#4a3020" strokeWidth="4" />
      <path d="M-10 230 V 196 H 410 V 230 Z" fill="#3a2a20" />
      <g fill="#7a4a3a">
        <rect x="100" y="190" width="30" height="8" rx="3" />
        <rect x="280" y="190" width="30" height="8" rx="3" />
      </g>
    </>
  ),
} satisfies Record<string, Draw>;

export type StorySceneName = keyof typeof STORY_SCENES;
