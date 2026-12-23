import type { CSSProperties, ReactNode } from 'react';

/**
 * Personaggi e oggetti animati dei video-racconti (SVG, disegni originali).
 *
 * Ogni scena ha una "regia" scritta in una riga (vedi src/content/videoCast.ts), per esempio:
 *   "davide run/sling.5 60>150 +sling; golia stand/fall.62 300 f; stone fly 160>290 t.55 h.64"
 * Un elemento per ogni ";":  <chi> <posa>[/<posa2>.<quando>] <x>[><x2>] [opzioni]
 *   chi     personaggio (LOOKS) o oggetto (THINGS)
 *   posa    vedi POSES; "/posa2.6" = cambia posa al 60% della scena;
 *           "/posa2@parola" = cambia posa quando la voce dice «parola» (anche "t@parola", "h@parola";
 *           "@2" = all'inizio della frase 2 della scena, contando da 0): vedi src/lib/sceneCast.ts
 *   x>x2    posizione (0-400); con x2 si sposta (fino al cambio di posa, o fino alla fine)
 *   f       guarda a sinistra (senza f guarda a destra; spostandosi guarda dove va)
 *   s1.3    scala    y180 suolo    t.3 compare al 30%    h.8 scompare all'80%
 *           (per gli oggetti di SELF_TIMED, come le mura o le catene, t è invece il momento del loro evento:
 *           sono in scena dall'inizio e al tempo t crollano, cadono, si aprono, si accendono…)
 *   n4      quanti (folla, pani, ceste, equipaggio)     +bastone  oggetto in mano
 */

/* ------------------------------------------------------------------ aspetto */

type Head = 'hair' | 'long' | 'cloth' | 'veil' | 'crown' | 'helmet' | 'turban' | 'bald' | 'curly' | 'tiara' | 'mitre';

export interface Look {
  robe: string;
  mantle?: string;
  skin?: string;
  hair?: string;
  head?: Head;
  headc?: string;
  beard?: 'short' | 'long';
  beardc?: string;
  s?: number;
  wings?: boolean;
  glow?: boolean;
  dress?: boolean;
  armor?: boolean;
  belt?: string;
  stripes?: string[];
}

const SK = { a: '#c98f63', b: '#b57b52', c: '#d9a77c', d: '#a86c47' };
const WHITE_HAIR = '#e9e4da';

const man = (robe: string, o: Partial<Look> = {}): Look => ({ robe, skin: SK.a, hair: '#3b2a1e', head: 'cloth', headc: '#e8dcc4', beard: 'short', ...o });
const woman = (robe: string, o: Partial<Look> = {}): Look => ({ robe, skin: SK.c, hair: '#3b2a1e', head: 'veil', headc: '#efe4cf', dress: true, ...o });
const old = (robe: string, o: Partial<Look> = {}): Look => man(robe, { hair: WHITE_HAIR, beard: 'long', beardc: WHITE_HAIR, ...o });
const youth = (robe: string, o: Partial<Look> = {}): Look => ({ robe, skin: SK.c, hair: '#4a3020', head: 'curly', s: 0.86, ...o });
const child = (robe: string, o: Partial<Look> = {}): Look => ({ robe, skin: SK.c, hair: '#3b2a1e', head: 'hair', s: 0.66, ...o });
const king = (robe: string, o: Partial<Look> = {}): Look => man(robe, { head: 'crown', mantle: '#7a2f45', ...o });
const soldier = (robe: string, o: Partial<Look> = {}): Look => man(robe, { head: 'helmet', headc: '#9a9aa2', armor: true, belt: '#4a3326', ...o });

export const LOOKS: Record<string, Look> = {
  // Gesù e gli angeli
  gesu: man('#f3efe6', { mantle: '#b5473a', head: 'long', hair: '#4a3020', skin: SK.b }),
  angelo: { robe: '#fbf8f1', mantle: '#f2d78a', skin: SK.c, hair: '#d9b25a', head: 'curly', wings: true, glow: true, dress: true },
  // profeti e uomini di Dio
  elia: old('#8a5a3c', { mantle: '#5c3b26', head: 'bald', beardc: '#d8d0c2' }),
  eliseo: man('#6d7d5a', { head: 'bald', beard: 'short' }),
  mose: old('#7a5c8a', { mantle: '#c49a52', head: 'cloth', headc: '#d8c7a6' }),
  aaronne: old('#3f5f8a', { head: 'turban', headc: '#f0e6d0' }),
  samuele: old('#5d4a7a', { head: 'cloth', headc: '#ddd0b8' }),
  ezechiele: man('#5a6f86', { mantle: '#8a6d4a' }),
  giona: man('#4f7a8c', { hair: '#2a1e16' }),
  neemia: man('#2f6f6a', { head: 'turban', headc: '#e8c873' }),
  daniele: man('#3b5d8f', { head: 'turban', headc: '#efe2c2', beard: 'short' }),
  paolo: man('#7c4a3a', { head: 'bald', beard: 'short', beardc: '#5a4030' }),
  sila: man('#556b4a', { head: 'hair' }),
  eli: old('#e6dcc6', { head: 'mitre', headc: '#f4efe3', mantle: '#3b5d8f' }),
  sacerdote: man('#efe8d8', { head: 'mitre', headc: '#f6f1e6', mantle: '#3b5d8f' }),
  levita: man('#e9e1cf', { head: 'turban', headc: '#f3ecdc' }),
  jahaziel: man('#d9cfb8', { head: 'turban', headc: '#f3ecdc', mantle: '#4a6a8a' }),
  // patriarchi
  abramo: old('#8a6a42', { mantle: '#b88d55' }),
  giacobbe: man('#7d5d3d', { mantle: '#a87b4a' }),
  giacobbevecchio: old('#7d5d3d', { mantle: '#a87b4a' }),
  esau: man('#9b4d2e', { hair: '#a0502a', beardc: '#a0502a', head: 'curly' }),
  isacco: old('#7a6a52', {}),
  noe: old('#6b5a45', { mantle: '#8f7650' }),
  giuseppe: youth('#e8e0cc', { stripes: ['#c4473a', '#e0a33a', '#3d78a8', '#6b9a4a'], head: 'hair', s: 0.92 }),
  giuseppere: man('#f4efe4', { head: 'turban', headc: '#e0b94a', mantle: '#3d78a8', beard: undefined, skin: SK.b }),
  fratello: man('#7a6040'),
  fratello2: man('#5f6a46', { headc: '#c9b994' }),
  fratello3: man('#8a5240', { head: 'hair' }),
  // re e potenti
  davide: youth('#b98f4f', { mantle: '#8a6a3a', hair: '#8a4a26', head: 'curly' }),
  davidere: king('#6b4a8a', { hair: '#8a4a26', beardc: '#8a4a26', head: 'crown' }),
  golia: soldier('#5d5d55', { s: 1.75, skin: SK.d, beard: 'long', beardc: '#2a1e16', headc: '#8a8a8a', mantle: '#4a4a44' }),
  saul: king('#4a5f7a', { armor: true }),
  faraone: { robe: '#f4efe4', mantle: '#3d78a8', skin: SK.d, head: 'crown', headc: '#e0b94a', belt: '#e0b94a' },
  re: king('#8a3f2f'),
  artaserse: king('#6f3f8a', { beard: 'long', beardc: '#2a1e16' }),
  assuero: king('#8a2f4a', { beard: 'long', beardc: '#2a1e16' }),
  dario: king('#3f5a8a', { beard: 'long', beardc: '#2a1e16' }),
  nebucadnetsar: king('#a0702a', { mantle: '#6a2a2a', beard: 'long', beardc: '#1e1612' }),
  giosafat: king('#3f6f5a'),
  haman: man('#2f2f3f', { head: 'turban', headc: '#7a2f45', mantle: '#5a2f3f', beardc: '#1a1210' }),
  potifar: man('#efe8d8', { head: 'turban', headc: '#c49a52', skin: SK.d, beard: undefined }),
  egiziano: man('#efe8d8', { head: 'hair', hair: '#1a1210', skin: SK.d, beard: undefined }),
  ufficiale: man('#efe8d8', { head: 'turban', headc: '#3d78a8', skin: SK.d, beard: undefined }),
  // donne
  rut: woman('#a05a6a', { headc: '#e7c9a8' }),
  naomi: woman('#6d5a7a', { headc: '#d9d2c4', hair: WHITE_HAIR }),
  orpa: woman('#5f7a8a', { headc: '#d8d2b4' }),
  agar: woman('#b0703a', { headc: '#e4cfae', skin: SK.d }),
  sara: woman('#7a5a8a', { headc: '#e8e0d0', hair: WHITE_HAIR }),
  anna: woman('#3f6a8a', { headc: '#e6dcc8' }),
  peninna: woman('#a04a4a', { headc: '#e8c873' }),
  samaritana: woman('#c0783a', { headc: '#e3cba0' }),
  maddalena: woman('#8a3f5a', { headc: '#e0d2c0' }),
  marta: woman('#5a7a4a', { headc: '#e6dcc0' }),
  maria: woman('#3f5a8a', { headc: '#e8e2d4' }),
  vedova: woman('#3a3a44', { headc: '#5a5a66' }),
  donna: woman('#8a6a9a', { headc: '#e8e0d0' }),
  balia: woman('#7a6a4a', { headc: '#e0d4b8' }),
  ester: woman('#8a2f5a', { head: 'tiara', headc: '#e0b94a', mantle: '#e0b94a' }),
  serva: woman('#9a8a6a', { headc: '#e0d6c0' }),
  izebel: woman('#5a1f3a', { head: 'tiara', headc: '#e0b94a' }),
  madre: woman('#6a5a8a', { headc: '#e8e0d0' }),
  // uomini
  servo: man('#9a8662', { head: 'hair', beard: undefined, s: 0.92 }),
  boaz: man('#5f7a3f', { mantle: '#a88a4a' }),
  elkana: man('#6a5a3f', { mantle: '#8f7a52' }),
  elimelec: man('#7a6a4a'),
  zaccheo: man('#7a3f6a', { mantle: '#c49a52', s: 0.8, head: 'turban', headc: '#e0c070' }),
  bartimeo: man('#8a7a62', { mantle: '#6a5a44', head: 'bald', beardc: '#5a4a3a' }),
  padre: old('#5a4a6a', { mantle: '#8a7aa0' }),
  figlio: youth('#8a6a4a', { s: 0.94, head: 'hair' }),
  figliostracci: youth('#8b7d66', { s: 0.94, head: 'hair', hair: '#3a2a1e' }),
  maggiore: man('#5a6a3f', { head: 'hair' }),
  giobbe: old('#7a6a5a', { mantle: '#9a8a6a' }),
  giobbemalato: old('#a89a86', { head: 'bald' }),
  amico: man('#5a4a6a', { head: 'turban', headc: '#c9b994' }),
  amico2: man('#6a4a3a', { head: 'turban', headc: '#9ab0c0' }),
  amico3: man('#3f5a4a', { head: 'turban', headc: '#e0c88a' }),
  pietro: man('#5b6f86', { mantle: '#a07a4a', head: 'curly', hair: '#5a4a3a', beardc: '#5a4a3a' }),
  giovanni: youth('#c06a3a', { head: 'hair', s: 0.95 }),
  giacomo: man('#6a7a3f', { head: 'hair' }),
  discepolo: man('#8a7a5a', { head: 'hair' }),
  discepolo2: man('#6a5a7a', { headc: '#d0c4a8' }),
  discepolo3: man('#5a7a6a', { head: 'curly' }),
  andrea: man('#7a8a5a', { head: 'curly', hair: '#6a4a2a', beardc: '#6a4a2a' }),
  filippo: man('#6a7aa0', { head: 'hair' }),
  cleopa: man('#7a5a3f', { mantle: '#a08060' }),
  giuda: man('#6a6a3a', { head: 'hair', mantle: '#4a4a2a' }),
  lebbroso: man('#a8a090', { head: 'cloth', headc: '#8a8274', skin: '#c8a888', mantle: '#7a7264' }),
  paralitico: man('#a8957a', { head: 'bald', beardc: '#6a5a4a' }),
  // storie aggiunte
  mariamadre: woman('#e9e2d2', { mantle: '#3d6a9e', headc: '#3d6a9e' }),
  giuseppesposo: man('#8a6a4a', { mantle: '#6a7a52', head: 'cloth', headc: '#d9ccb0' }),
  pastore: man('#8a7a5a', { mantle: '#d9cdb4', head: 'cloth', headc: '#c9b994' }),
  pastore2: old('#7a6448', { head: 'cloth', headc: '#e0d4bc' }),
  pastore3: youth('#9a8460', { head: 'hair' }),
  isaccogiovane: youth('#d9c8a4', { head: 'hair', s: 0.84 }),
  // Samuele ragazzo, con l'efod di lino (1 Samuele 2:18)
  samuelegiovane: youth('#ece6d6', { head: 'hair', s: 0.8 }),
  tommaso: man('#6a5a3e', { mantle: '#8a3a32', head: 'curly', hair: '#3a2a1e' }),
  cananea: woman('#8a4a5a', { headc: '#d9a84a', mantle: '#c99a3a' }),
  hur: old('#5a6a4a', { head: 'turban', headc: '#e0d6c0' }),
  erode: king('#6a2a4a', { mantle: '#c9a24a' }),
  rode: woman('#c9a07a', { headc: '#efe6d6', s: 0.86 }),
  lottatore: man('#d9d4c8', { mantle: '#b9b4a8', head: 'cloth', headc: '#c9c4b8', skin: '#c8a888' }),
  giacobbezoppo: man('#7d5d3d', { mantle: '#a87b4a' }),
  ragazzo: child('#c0a060', { s: 0.72 }),
  ragazza: child('#e8d0d0', { head: 'long', hair: '#3a2418', s: 0.72 }),
  bambino: child('#c8b070'),
  mefibosheth: man('#8a7a6a', { head: 'hair', beard: 'short' }),
  mefibambino: child('#d0b080', { s: 0.5 }),
  tsiba: man('#6a5a4a', { head: 'cloth' }),
  iairo: man('#3f4f7a', { head: 'turban', headc: '#e8e0d0', mantle: '#8a6a3a' }),
  emorroissa: woman('#7a6a62', { headc: '#a8a092' }),
  carceriere: soldier('#6a4a3a', { head: 'hair', armor: false }),
  centurione: soldier('#a8382f', { head: 'helmet', headc: '#c0a050' }),
  marinaio: man('#3f6a8a', { head: 'hair' }),
  marinaio2: man('#8a6a3f', { head: 'cloth', headc: '#c0b090' }),
  mardocheo: old('#3a3a5a', { head: 'turban', headc: '#d0c8b0' }),
  mardocheosacco: old('#6a5a44', { head: 'bald' }),
  isai: old('#6a5a3a', {}),
  eliab: man('#5a3f3a', { s: 1.12, head: 'hair' }),
  gedeone: man('#7a6a3f', { head: 'hair' }),
  purah: man('#5a5a3f', { head: 'cloth', s: 0.92 }),
  giosue: man('#6a4a3a', { armor: true, mantle: '#a8382f', head: 'hair' }),
  lazzaro: man('#f2efe8', { head: 'bald', skin: '#e8e2d6', beard: undefined }),
  mietitore: man('#a08a5a', { head: 'cloth' }),
  operaio: man('#8a6a4a', { head: 'cloth', headc: '#c8b88a' }),
  cantore: man('#efe8d8', { head: 'turban', headc: '#f3ecdc', mantle: '#4a7a6a' }),
  soldato: soldier('#7a4a3a'),
  siro: soldier('#4a5a7a'),
  filisteo: soldier('#7a3f2f', { headc: '#b08a3a' }),
  persona: man('#8a7a5a'),
  giovane: youth('#b08a5a', { head: 'hair' }),
  giovane2: youth('#5a8a7a', { head: 'hair' }),
  giovane3: youth('#8a5a7a', { head: 'hair' }),
  coppiere: man('#efe4c8', { head: 'turban', headc: '#c44a3a', skin: SK.d, beard: undefined }),
  mercante: man('#a0583a', { head: 'turban', headc: '#e8d8a8' }),
  nemico: man('#3a2f2a', { head: 'turban', headc: '#8a2f2f', mantle: '#5a2a2a' }),
  nemico2: man('#4a3a5a', { head: 'turban', headc: '#2f2f2f' }),
  davideuomo: man('#8a5a3a', { head: 'curly', hair: '#8a4a26', beardc: '#8a4a26', armor: true, mantle: '#5a3f2a' }),
  quarto: { robe: '#fff8e6', skin: '#f2dcc0', head: 'curly', hair: '#f2d28a', glow: true, dress: true },
  // personaggi del catalogo (src/content/characters.ts): lo stesso aspetto in ogni scena e in ogni stile
  adamo: man('#8a6a4a', { head: 'hair', beard: undefined, hair: '#4a3020', skin: SK.b }),
  eva: woman('#9a7a5a', { head: 'long', hair: '#4a3020', skin: SK.b }),
  caino: man('#8a5a3a', { head: 'hair', beard: undefined, hair: '#2a1e16' }),
  abele: youth('#e0d4b4', { head: 'hair', s: 0.92 }),
  lot: man('#7a6a52', { mantle: '#a08a62' }),
  rebecca: woman('#a0583a', { headc: '#ecdcc0' }),
  labano: man('#6a5a3f', { head: 'turban', headc: '#d9ccb0' }),
  miriam: woman('#3f7a7a', { headc: '#f0e2c8' }),
  rahab: woman('#b0563a', { headc: '#f0d8b0' }),
  sansone: man('#8a6a3f', { head: 'long', hair: '#3b2a1e', beard: 'short', s: 1.12 }),
  dalila: woman('#8a3f5a', { head: 'long', hair: '#2a1e16' }),
  gionata: youth('#5a6a8a', { head: 'hair', s: 0.96 }),
  salomone: king('#6a3f8a', { mantle: '#c9a24a', beard: undefined, hair: '#2a1e16' }),
  reginasceba: woman('#c9783a', { head: 'tiara', headc: '#e0b94a', mantle: '#d9a84a' }),
  hiram: king('#2f6a8a', { beard: 'long', beardc: '#2a1e16' }),
  acab: king('#5a3f2f', { mantle: '#8a2f2f' }),
  isaia: old('#6a5a4a', { head: 'cloth', headc: '#e0d6c0', mantle: '#8a7a5a' }),
  battista: man('#8a7a5a', { head: 'long', hair: '#4a3020', beard: 'long', beardc: '#4a3020', mantle: '#6a5a3f', skin: SK.b }),
  elisabetta: woman('#6a7a5a', { headc: '#e8e0d0', hair: WHITE_HAIR }),
  nicodemo: man('#3f4f6a', { head: 'turban', headc: '#e8e0cc', mantle: '#7a8aa0', hair: '#6a6a6a', beardc: '#8a8a8a' }),
  arimatea: old('#f0ead8', { mantle: '#7a5a8a', head: 'cloth', headc: '#efe6d0' }),
  pilato: man('#d9d0c0', { head: 'hair', beard: undefined, mantle: '#a8382f', belt: '#c0a050' }),
  barabba: man('#4a3a32', { head: 'hair', beard: 'long', beardc: '#2a1e16', skin: SK.d }),
  cirene: man('#7a6040', { head: 'cloth', headc: '#d8cdb0', skin: SK.d }),
  fariseo: man('#3a3a5a', { head: 'turban', headc: '#efe8d8', mantle: '#5a2f45', beardc: '#2a1e16' }),
  stefano: youth('#e8e0cc', { head: 'hair', mantle: '#b8923a', s: 0.95 }),
  anania: old('#6a7a6a', { head: 'cloth', headc: '#e4dccb' }),
  aristarco: man('#5a6a8a', { head: 'hair' }),
  candace: woman('#2f2f6a', { head: 'tiara', headc: '#e0b94a', mantle: '#e0b94a', skin: SK.d }),
  cieconato: man('#8a7a62', { head: 'cloth', headc: '#b8a888', beard: undefined, s: 0.95 }),
  giovanericco: youth('#7a4a8a', { head: 'curly', mantle: '#d9b25a', s: 0.98 }),
  buonsamaritano: man('#6a7a5a', { mantle: '#a0703a', head: 'cloth', headc: '#c9b994' }),
  seminatore: man('#8a7a52', { head: 'cloth', headc: '#d9c9a0' }),
  mago: man('#6a2f6f', { head: 'turban', headc: '#e0b94a', mantle: '#2f3f7a', beard: 'long', beardc: '#2a1e16' }),
  samaritanoguarito: man('#7a6a4a', { head: 'turban', headc: '#c0a878' }),
  centurione2: soldier('#2f5a8a', { head: 'helmet', headc: '#c0a050' }),
  malfattore: man('#7a6a5a', { head: 'hair', hair: '#2a1e16', skin: SK.b }),
  fariseo2: man('#2f3f4f', { head: 'turban', headc: '#f2ead8', mantle: '#7a5a3a', beardc: '#2a1e16' }),
  pubblicano: man('#6a5a4a', { head: 'cloth', headc: '#b0a080', beard: undefined, s: 0.96 }),
};

/** passanti per le folle */
const CROWD: Look[] = [
  man('#8a7a5a'),
  woman('#7a5a6a'),
  man('#5a6a7a', { head: 'hair' }),
  woman('#6a7a5a', { headc: '#d8cdb5' }),
  old('#6a5a4a'),
  man('#9a5a3f', { headc: '#c8bc9a' }),
  youth('#7a8a9a', { head: 'hair' }),
  woman('#a07a4a', { headc: '#e8d8c0' }),
];

/* ------------------------------------------------------------------- pose */

type Base = 'up' | 'kneel' | 'sit' | 'chair' | 'lie' | 'face' | 'bow';

interface Pose {
  base: Base;
  /** spalla, gomito (gradi in avanti) del braccio dietro e di quello davanti */
  aB: [number, number];
  aF: [number, number];
  lB?: number;
  lF?: number;
  head?: number;
  lean?: number;
  anim?: Partial<Record<'aB' | 'aF' | 'fB' | 'fF' | 'lB' | 'lF' | 'body' | 'head' | 'all', string>>;
  dy?: number;
}

const P = (base: Base, aB: [number, number], aF: [number, number], o: Partial<Pose> = {}): Pose => ({ base, aB, aF, ...o });

export const POSES: Record<string, Pose> = {
  stand: P('up', [6, 8], [-6, 12], { anim: { all: 'f-breathe' } }),
  idle: P('up', [6, 8], [-6, 12], { anim: { all: 'f-breathe' } }),
  walk: P('up', [0, 14], [0, 14], { anim: { aB: 'f-swing-a', aF: 'f-swing-b', lB: 'f-swing-b', lF: 'f-swing-a', all: 'f-bob' } }),
  limp: P('up', [10, 20], [30, 30], { lean: 8, anim: { lB: 'f-swing-b f-slow', lF: 'f-swing-a f-slow', all: 'f-limp' } }),
  run: P('up', [-30, 80], [40, 80], { lean: 12, anim: { aB: 'f-swing-a f-fast', aF: 'f-swing-b f-fast', lB: 'f-swing-b f-fast f-wide', lF: 'f-swing-a f-fast f-wide', all: 'f-bob f-fast' } }),
  talk: P('up', [6, 10], [30, 60], { anim: { fF: 'f-talk', head: 'f-nod', all: 'f-breathe' } }),
  call: P('up', [6, 10], [120, 30], { head: -10, anim: { aF: 'f-wave', all: 'f-breathe' } }),
  shout: P('up', [30, 100], [40, 110], { head: -12, anim: { all: 'f-shout' } }),
  point: P('up', [6, 10], [88, 0], { anim: { all: 'f-breathe' } }),
  stretch: P('up', [10, 10], [105, -5], { lean: 4, anim: { aF: 'f-press', all: 'f-breathe' } }),
  reach: P('up', [30, 20], [72, 0], { lean: 10, anim: { aF: 'f-press' } }),
  touch: P('up', [10, 15], [62, 6], { lean: 6, anim: { aF: 'f-touch' } }),
  give: P('up', [55, 25], [65, 20], { lean: 6, anim: { all: 'f-breathe' } }),
  bless: P('up', [10, 10], [130, -10], { anim: { aF: 'f-wave', all: 'f-breathe' } }),
  raise: P('up', [165, 10], [170, 10], { head: -10, anim: { aB: 'f-praise', aF: 'f-praise-b', all: 'f-breathe' } }),
  praise: P('up', [150, 20], [155, 20], { head: -12, anim: { aB: 'f-praise', aF: 'f-praise-b', all: 'f-hop' } }),
  dance: P('up', [140, 30], [120, 40], { anim: { aB: 'f-praise', aF: 'f-praise-b', all: 'f-hop', lF: 'f-swing-a f-fast' } }),
  pray: P('up', [40, 100], [44, 100], { head: 14, anim: { all: 'f-breathe' } }),
  weep: P('up', [28, 140], [32, 140], { head: 24, anim: { all: 'f-sob' } }),
  fear: P('up', [130, 120], [140, 110], { head: 10, lean: -6, anim: { all: 'f-tremble' } }),
  carry: P('up', [48, 50], [52, 46], { anim: { all: 'f-breathe' } }),
  carrywalk: P('up', [48, 50], [52, 46], { anim: { lB: 'f-swing-b', lF: 'f-swing-a', all: 'f-bob' } }),
  hold: P('up', [10, 10], [40, 20], { anim: { all: 'f-breathe' } }),
  holdwalk: P('up', [0, 14], [40, 20], { anim: { aB: 'f-swing-a', lB: 'f-swing-b', lF: 'f-swing-a', all: 'f-bob' } }),
  hug: P('up', [80, 40], [84, 36], { lean: 8, anim: { all: 'f-breathe' } }),
  sling: P('up', [20, 20], [150, 0], { anim: { aF: 'f-spin' } }),
  throw: P('up', [-20, 20], [100, 0], { lean: 14 }),
  fight: P('up', [30, 60], [70, 40], { anim: { aF: 'f-chop' } }),
  guard: P('up', [8, 10], [30, 70], { anim: { all: 'f-breathe' } }),
  march: P('up', [8, 10], [30, 70], { anim: { lB: 'f-swing-b', lF: 'f-swing-a', all: 'f-bob' } }),
  work: P('up', [60, 10], [70, 0], { lean: 34, head: 10, anim: { aF: 'f-work', aB: 'f-work-b' } }),
  build: P('up', [60, 40], [110, 30], { lean: 10, anim: { aF: 'f-chop' } }),
  glean: P('up', [70, 0], [80, 0], { lean: 48, head: 12, anim: { aF: 'f-work', aB: 'f-work-b' } }),
  thresh: P('up', [100, 30], [110, 30], { lean: 14, anim: { aF: 'f-chop', aB: 'f-chop' } }),
  pour: P('up', [40, 40], [80, 40], { lean: 10, anim: { aF: 'f-tilt' } }),
  blow: P('up', [70, 80], [78, 70], { head: -8, anim: { all: 'f-breathe' } }),
  swim: P('up', [150, 0], [130, 0], { dy: 18, anim: { aB: 'f-praise', aF: 'f-praise-b', all: 'f-bob f-slow' } }),
  sink: P('up', [170, 0], [110, 0], { dy: 22, head: -14, anim: { aF: 'f-press', all: 'f-sink' } }),
  kneel: P('kneel', [40, 100], [44, 100], { head: 16, anim: { all: 'f-breathe' } }),
  beg: P('kneel', [60, 10], [78, -6], { lean: 8, head: -6, anim: { all: 'f-breathe' } }),
  kneelraise: P('kneel', [160, 10], [165, 10], { head: -10, anim: { aB: 'f-praise', aF: 'f-praise-b' } }),
  kneelweep: P('kneel', [28, 140], [32, 140], { head: 26, anim: { all: 'f-sob' } }),
  kneelwork: P('kneel', [60, 10], [70, 10], { lean: 26, head: 8, anim: { aF: 'f-work', aB: 'f-work-b' } }),
  bow: P('bow', [80, 0], [86, 0], { anim: { all: 'f-breathe' } }),
  sit: P('sit', [30, 40], [40, 46], { anim: { all: 'f-breathe' } }),
  sittalk: P('sit', [20, 40], [40, 70], { anim: { fF: 'f-talk', head: 'f-nod' } }),
  sitbeg: P('sit', [20, 30], [70, -10], { head: -8, anim: { aF: 'f-press' } }),
  sad: P('sit', [56, 60], [60, 60], { head: 30, anim: { all: 'f-sob' } }),
  sitweep: P('sit', [28, 140], [32, 140], { head: 26, anim: { all: 'f-sob' } }),
  siteat: P('sit', [30, 40], [40, 120], { anim: { fF: 'f-eat' } }),
  sitraise: P('sit', [160, 10], [165, 10], { head: -10, anim: { aB: 'f-praise', aF: 'f-praise-b' } }),
  sitpray: P('sit', [40, 100], [44, 100], { head: 14, anim: { all: 'f-breathe' } }),
  row: P('sit', [70, 40], [75, 40], { lean: 10, anim: { aB: 'f-row', aF: 'f-row', all: 'f-rowbody' } }),
  throne: P('chair', [20, 50], [40, 50], { anim: { all: 'f-breathe' } }),
  thronetalk: P('chair', [20, 50], [60, 50], { anim: { fF: 'f-talk', head: 'f-nod' } }),
  thronepoint: P('chair', [20, 50], [95, 0], { anim: { aF: 'f-press' } }),
  tableeat: P('chair', [40, 60], [50, 120], { anim: { fF: 'f-eat' } }),
  tabletalk: P('chair', [40, 60], [40, 70], { anim: { fF: 'f-talk', head: 'f-nod' } }),
  sleep: P('lie', [6, 4], [4, 4], { anim: { all: 'f-sleep' } }),
  lie: P('lie', [6, 4], [4, 4]),
  fallen: P('face', [160, 0], [170, 0]),
  prostrate: P('bow', [100, 0], [104, 0], { head: 10 }),
};

/* ------------------------------------------------------------------- parser */

export interface CastItem {
  who: string;
  pose: string;
  pose2?: string;
  at2?: number;
  x: number;
  x2?: number;
  y?: number;
  s: number;
  flip: boolean;
  t?: number;
  h?: number;
  n?: number;
  prop?: string;
}

export function parseCast(spec: string): CastItem[] {
  return spec
    .split(';')
    .map((p) => p.trim())
    .filter(Boolean)
    .map((part) => {
      const [who, poseTok = 'stand', posTok = '200', ...rest] = part.split(/\s+/);
      const [pose, p2] = poseTok.split('/');
      const it: CastItem = { who, pose, x: 0, s: 1, flip: false };
      if (p2) {
        // posa/altra.45 = cambia posa al 45% della scena; posa/altra@parola = quando la voce dice «parola»
        // (gli agganci alle parole vengono tradotti in frazioni da src/lib/sceneCast.ts; qui valgono metà scena)
        const m = /^([a-z]+)(\.\d+|@[a-zàèéìòù0-9]+)?$/.exec(p2);
        if (!m) throw new Error(`regia: posa "${p2}" non valida in "${part}"`);
        it.pose2 = m[1];
        it.at2 = m[2]?.startsWith('.') ? Number(m[2]) : 0.5;
      }
      const [a, b] = posTok.split('>');
      it.x = Number(a);
      if (b !== undefined) it.x2 = Number(b);
      for (const r of rest) {
        if (r === 'f') it.flip = true;
        else if (r[0] === '+') it.prop = r.slice(1);
        else if (/^[th]@[a-zàèéìòù0-9]+$/.test(r)) {
          // momento agganciato a una parola non ancora tradotto (vedi src/lib/sceneCast.ts)
          if (r[0] === 't') it.t = 0.3;
          else it.h = 0.7;
        } else if (/^[sytnh]-?[\d.]+$/.test(r)) {
          const v = Number(r.slice(1));
          if (r[0] === 's') it.s = v;
          else if (r[0] === 'y') it.y = v;
          else if (r[0] === 't') it.t = v;
          else if (r[0] === 'h') it.h = v;
          else it.n = v;
        } else throw new Error(`regia: opzione "${r}" non valida in "${part}"`);
      }
      if (Number.isNaN(it.x) || (it.x2 !== undefined && Number.isNaN(it.x2))) throw new Error(`regia: posizione non valida in "${part}"`);
      return it;
    });
}

/** controlla che tutti i nomi esistano (usato dai test) */
export function castProblems(spec: string): string[] {
  const out: string[] = [];
  try {
    for (const it of parseCast(spec)) {
      const isThing = it.who in THINGS;
      if (!isThing && !(it.who in LOOKS) && it.who !== 'folla') out.push(`chi? ${it.who}`);
      if (!isThing && !POSES[it.pose]) out.push(`posa? ${it.pose}`);
      if (!isThing && it.pose2 && !POSES[it.pose2]) out.push(`posa? ${it.pose2}`);
      if (it.prop && !PROPS[it.prop] && !(isThing && LOOKS[it.prop]) && it.prop !== 'olivo' && it.prop !== 'fuoco' && it.prop !== 'nosail' && it.prop !== 'nomast')
        out.push(`oggetto in mano? ${it.prop}`);
    }
  } catch (e) {
    out.push(String(e));
  }
  return out;
}

/* ------------------------------------------------------------------ disegno */

const fa = (cls: string | undefined, vars?: Record<string, string>): { className?: string; style?: CSSProperties } => (cls ? { className: `fa ${cls}`, style: vars as CSSProperties } : {});

/** evento nel tempo della scena: frazione 0-1 di --dur */
const at = (f: number): Record<string, string> => ({ '--d': `calc(var(--dur, 12s) * ${f})` });

function Arm({ a, color, skin, anim, fanim, prop }: { a: [number, number]; color: string; skin: string; anim?: string; fanim?: string; prop?: string }) {
  return (
    <g transform={`rotate(${-a[0]})`}>
      <g {...fa(anim)}>
        <path d="M0 0 L0 10" stroke={color} strokeWidth="4.6" strokeLinecap="round" />
        <g transform={`translate(0 10) rotate(${-a[1]})`}>
          <g {...fa(fanim)}>
            <path d="M0 0 L0 8.5" stroke={color} strokeWidth="4" strokeLinecap="round" />
            <circle cx="0" cy="9.6" r="2.3" fill={skin} />
            {prop && <g transform={`translate(0 9.6) rotate(${a[0] + a[1]})`}>{PROPS[prop]?.()}</g>}
          </g>
        </g>
      </g>
    </g>
  );
}

/** espressione del volto (visibile nei primi piani della regia) */
export type Face = 'calm' | 'talk' | 'shout' | 'fear' | 'sad' | 'weep' | 'joy' | 'focus' | 'closed';

const FACE_OF: Record<string, Face> = {
  talk: 'talk', sittalk: 'talk', thronetalk: 'talk', tabletalk: 'talk', call: 'talk', bless: 'joy',
  shout: 'shout', fight: 'shout',
  fear: 'fear', sink: 'fear', swim: 'fear',
  sad: 'sad', beg: 'sad', sitbeg: 'sad', limp: 'sad',
  weep: 'weep', kneelweep: 'weep', sitweep: 'weep',
  raise: 'joy', praise: 'joy', dance: 'joy', kneelraise: 'joy', sitraise: 'joy', hug: 'joy', give: 'joy',
  sling: 'focus', throw: 'focus', run: 'focus', march: 'focus', guard: 'focus', work: 'focus', build: 'focus',
  glean: 'focus', thresh: 'focus', row: 'focus', reach: 'focus', stretch: 'focus', point: 'focus', touch: 'focus', pour: 'focus',
  pray: 'closed', kneel: 'closed', sitpray: 'closed', bow: 'closed', prostrate: 'closed', sleep: 'closed', lie: 'closed', fallen: 'closed',
};
export const faceOf = (pose: string): Face => FACE_OF[pose] ?? 'calm';

/** sopracciglio (dall'esterno verso il naso) e bocca per ogni espressione; il volto guarda a destra */
const BROW: Record<Face, string> = {
  calm: 'M3.1 -56.5 L 6.1 -56.9',
  talk: 'M3.1 -56.7 L 6.1 -57.1',
  shout: 'M3.1 -57.2 L 6.3 -55.7',
  fear: 'M3.1 -56.2 L 6 -57.9',
  sad: 'M3.1 -56.1 L 6 -57.5',
  weep: 'M3.1 -56 L 6 -57.6',
  joy: 'M3 -57.2 Q 4.6 -58.2 6.1 -57.4',
  focus: 'M3.1 -56.7 L 6.2 -56.1',
  closed: 'M3.1 -56.6 L 6.1 -56.8',
};

function FaceParts({ face, hair, skin }: { face: Face; hair: string; skin: string }) {
  const ink = '#2a1d16';
  const closed = face === 'closed';
  return (
    <g className="face">
      {/* orecchio */}
      <ellipse cx="-0.9" cy="-52.4" rx="1.25" ry="1.8" fill={shade(skin)} />
      {/* occhio: aperto (con battito delle palpebre) o chiuso */}
      {closed ? (
        <path d="M3.7 -54 Q 4.6 -53.1 5.5 -54" stroke={ink} strokeWidth="0.55" fill="none" strokeLinecap="round" />
      ) : (
        <g {...fa('f-blink')}>
          <ellipse cx="4.6" cy="-54.2" rx={face === 'fear' ? 1.05 : 0.85} ry={face === 'fear' ? 1.25 : 1.05} fill={ink} />
          <circle cx="4.95" cy="-54.6" r="0.28" fill="#fff8ea" opacity="0.85" />
        </g>
      )}
      <path d={BROW[face]} stroke={hair === '#e9e4da' ? '#b8b0a2' : hair} strokeWidth="0.75" strokeLinecap="round" fill="none" />
      {/* bocca */}
      {face === 'shout' ? (
        <ellipse cx="6.3" cy="-49.6" rx="1.05" ry="1.35" fill="#4a1e1a" />
      ) : face === 'fear' ? (
        <ellipse cx="6.4" cy="-49.5" rx="0.7" ry="0.95" fill="#4a1e1a" />
      ) : face === 'talk' ? (
        <ellipse {...fa('f-mouth')} cx="6.4" cy="-49.6" rx="0.9" ry="0.75" fill="#4a1e1a" />
      ) : face === 'joy' ? (
        <path d="M5 -50.3 Q 6.2 -48.9 7.4 -50.4" stroke="#5a2a22" strokeWidth="0.6" fill="none" strokeLinecap="round" />
      ) : face === 'sad' || face === 'weep' ? (
        <path d="M5.1 -49.2 Q 6.2 -50.2 7.3 -49.3" stroke="#5a2a22" strokeWidth="0.6" fill="none" strokeLinecap="round" />
      ) : (
        <path d="M5.3 -49.8 L 7.2 -50" stroke="#5a2a22" strokeWidth="0.55" strokeLinecap="round" />
      )}
      {/* lacrime */}
      {face === 'weep' && <path {...fa('f-tear')} d="M4.3 -52.6 C 3.8 -51.6 3.9 -50.9 4.4 -50.8 C 4.9 -50.9 5 -51.6 4.3 -52.6 Z" fill="#cfe6f5" opacity="0.9" />}
    </g>
  );
}

function HeadShape({ look, face = 'calm' }: { look: Look; face?: Face }) {
  const skin = look.skin ?? SK.a;
  const hc = look.headc ?? '#e8dcc4';
  const hair = look.hair ?? '#3b2a1e';
  const bc = look.beardc ?? hair;
  const back: ReactNode[] = [];
  const front: ReactNode[] = [];
  switch (look.head) {
    case 'long':
      back.push(<path key="h" d="M-7.4 -52 C -8 -62 6 -64 7.6 -55 L 5 -56 C 1 -57.5 -2 -56 -3 -52 L -5 -42 L -9 -43 Z" fill={hair} />);
      break;
    case 'hair':
      front.push(<path key="h" d="M-7.3 -52 C -8 -61.5 6 -63.5 7.6 -55.5 C 4 -57.5 0 -57.4 -2.4 -55 C -3.6 -52 -4.6 -49.5 -6.4 -48 Z" fill={hair} />);
      break;
    case 'curly':
      front.push(
        <g key="h" fill={hair}>
          <path d="M-7.3 -51 C -8.6 -61 6 -64.5 7.8 -55.8 C 4 -58 0 -57.6 -2.4 -55 C -3.6 -52 -4.6 -49.5 -6.4 -48 Z" />
          <circle cx="-6" cy="-57" r="2.6" />
          <circle cx="-2" cy="-60" r="2.8" />
          <circle cx="3" cy="-60.4" r="2.6" />
          <circle cx="-7.4" cy="-52.5" r="2.2" />
        </g>,
      );
      break;
    case 'cloth':
      back.push(<path key="b" d="M-8.5 -53 L -11 -41 L -4 -44 Z" fill={hc} />);
      front.push(
        <g key="c">
          <path d="M-8.6 -52 C -9 -63 7.6 -64.6 8.8 -54.6 L 6.4 -55.4 C 2 -58 -2.6 -57 -4.6 -53 L -6 -46 L -9 -47 Z" fill={hc} />
          <path d="M-8.2 -56.6 C -3 -60.6 4 -60.8 8.4 -57" stroke="#7a5a3a" strokeWidth="1.3" fill="none" />
        </g>,
      );
      break;
    case 'veil':
      back.push(<path key="b" d="M-8 -55 C -12 -46 -13 -36 -12 -28 L -4 -36 L -5 -46 Z" fill={hc} />);
      front.push(<path key="v" d="M-8.6 -51 C -9.4 -63 7 -65 8.6 -55 L 7.4 -53.6 C 6 -58 1 -58.6 -2.6 -56 C -4.6 -53 -5 -48 -4.8 -44 L -9 -44 Z" fill={hc} />);
      break;
    case 'crown':
    case 'tiara':
      front.push(<path key="h" d="M-7.3 -52 C -8 -61.5 6 -63.5 7.6 -55.5 C 4 -57.5 0 -57.4 -2.4 -55 C -3.6 -52 -4.6 -49.5 -6.4 -48 Z" fill={look.head === 'tiara' ? hair : hair} />);
      if (look.head === 'tiara') back.push(<path key="vb" d="M-7 -54 C -11 -46 -11 -38 -10 -32 L -4 -40 Z" fill={look.mantle ?? hc} opacity="0.85" />);
      front.push(
        <path
          key="c"
          d={look.head === 'crown' ? 'M-6.5 -58 L -7 -65 L -3.6 -61.4 L 0 -66.4 L 3.6 -61.4 L 7 -65 L 6.6 -58 Z' : 'M-5.5 -59 L -4 -63 L 0 -64.6 L 4 -63 L 5.5 -59 Z'}
          fill={look.headc && look.head === 'crown' && look.headc !== '#e8dcc4' ? look.headc : '#e0b94a'}
          stroke="#b08a2a"
          strokeWidth="0.6"
        />,
      );
      break;
    case 'helmet':
      front.push(
        <g key="h">
          <path d="M-8 -52 C -8 -63.6 8 -63.6 8 -53 L 8 -51 L -8 -51 Z" fill={hc} />
          <path d="M-7 -62 C -2 -68 4 -67 8 -62" stroke="#a8382f" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d="M-8 -51 L -8 -45 L -5.5 -47 Z" fill={hc} />
        </g>,
      );
      break;
    case 'turban':
      front.push(
        <g key="t" fill={hc}>
          <ellipse cx="0.4" cy="-58" rx="8.6" ry="5.4" />
          <path d="M-8 -58 C -3 -54.5 4 -55 8.8 -58" stroke="rgba(0,0,0,0.15)" strokeWidth="1.1" fill="none" />
        </g>,
      );
      break;
    case 'mitre':
      front.push(
        <g key="m">
          <path d="M-7 -57 C -7.6 -66 7.8 -66.6 7.8 -57 Z" fill={hc} />
          <path d="M-7 -57.6 L 7.8 -57.6" stroke="#3b5d8f" strokeWidth="1.4" />
        </g>,
      );
      break;
    default:
      front.push(<path key="h" d="M-7 -50 C -7.6 -55 -6.4 -57 -4.8 -57.6 C -6 -54 -6.4 -52 -6 -48.6 Z" fill={hair} />);
  }
  return (
    <>
      {back}
      <circle cx="0.8" cy="-53" r="7" fill={skin} />
      <path d="M7.4 -53 L 8.6 -51.4 L 7.2 -51" fill={skin} />
      {look.beard === 'short' && <path d="M-2.6 -50.6 C -1 -44.6 5.6 -44.2 7.8 -49.8 L 6.4 -50.2 C 4.6 -48.4 1.6 -48.4 0 -50.8 Z" fill={bc} />}
      {look.beard === 'long' && <path d="M-2.8 -51 C -2.6 -42 3 -37.6 5.4 -38.4 C 6.6 -42 8.2 -46 7.8 -50 L 6.4 -50.2 C 4.6 -48.4 1.6 -48.4 0 -51 Z" fill={bc} />}
      <FaceParts face={face} hair={hair} skin={skin} />
      {front}
    </>
  );
}

function Torso({ look, long }: { look: Look; long: boolean }) {
  const hem = long ? -1.5 : -8;
  const w = long ? 12.5 : 11;
  return (
    <>
      <path d={`M-6.4 -46.6 C -8.6 -34 -${w} -20 -${w} ${hem} L ${w} ${hem} C ${w - 1} -20 8.6 -34 6.4 -46.6 Z`} fill={look.robe} />
      {/* volume: lato in ombra (dietro) e luce sul davanti */}
      <path d={`M-6.4 -46.6 C -8.6 -34 -${w} -20 -${w} ${hem} L -${(w * 0.3).toFixed(1)} ${hem} C -3.6 -20 -3.4 -34 -2.4 -46.9 Z`} fill="#1a0e06" opacity="0.16" />
      <path d={`M6.4 -46.6 C 8.6 -34 ${w - 1} -20 ${w} ${hem} L ${(w - 2.6).toFixed(1)} ${hem} C ${(w - 3.8).toFixed(1)} -20 6.2 -34 4.6 -46.8 Z`} fill="#fff8ea" opacity="0.13" />
      <path d={`M-${w} ${hem} L ${w} ${hem}`} stroke="#1a0e06" strokeOpacity="0.18" strokeWidth="1.2" />
      {look.stripes?.map((c, i) => (
        <path key={c} d={`M-${w - 1} ${-14 - i * 7} L ${w - 1} ${-16 - i * 7}`} stroke={c} strokeWidth="3" />
      ))}
      {look.armor && <path d="M-7.4 -44 L 7.4 -44 L 8.4 -26 L -8.4 -26 Z" fill="#9a8a6a" stroke="#6a5a3a" strokeWidth="0.8" />}
      {look.mantle && <path d={`M5.6 -46 C 0 -38 -6 -26 -9.6 ${long ? -8 : -12} L -${w} ${long ? -4 : -10} C -9 -30 -6 -42 -4.4 -47 Z`} fill={look.mantle} />}
      {look.belt && <path d="M-8.6 -25 L 8.6 -25.6" stroke={look.belt} strokeWidth="2.6" />}
    </>
  );
}

/** una persona, con i piedi in (0,0), rivolta a destra */
export function Person({ look, pose, prop, face }: { look: Look; pose: Pose; prop?: string; face?: Face }) {
  const skin = look.skin ?? SK.a;
  const sleeve = look.robe;
  const long = !!look.dress;
  const a = pose.anim ?? {};
  const upper = (
    <>
      {look.wings && (
        <g {...fa('f-wings')}>
          <path d="M-3 -44 C -24 -58 -34 -40 -30 -22 C -22 -30 -12 -32 -3 -34 Z" fill="#fffaf0" stroke="#e8dcc0" strokeWidth="0.8" />
          <path d="M-1 -44 C -16 -66 -30 -60 -32 -48 C -22 -48 -12 -44 -1 -38 Z" fill="#fffdf6" stroke="#e8dcc0" strokeWidth="0.8" />
        </g>
      )}
      <g transform="translate(-1 -43)">
        <Arm a={pose.aB} color={shade(sleeve)} skin={skin} anim={a.aB} fanim={a.fB} />
      </g>
      <Torso look={look} long={long && pose.base === 'up'} />
      <g transform={`rotate(${pose.head ?? 0} 0 -47)`}>
        <g {...fa(a.head, { transformOrigin: '0 -47px' } as unknown as Record<string, string>)}>
          <HeadShape look={look} face={face} />
        </g>
      </g>
      <g transform="translate(1 -43)">
        <Arm a={pose.aF} color={sleeve} skin={skin} anim={a.aF} fanim={a.fF} prop={prop} />
      </g>
    </>
  );
  const legs = (
    <>
      <g transform="translate(-2 -20)">
        <g transform={`rotate(${-(pose.lB ?? 0)})`}>
          <g {...fa(a.lB)}>
            <path d="M0 0 L0 19" stroke={shade(skin)} strokeWidth="4.2" strokeLinecap="round" />
            <ellipse cx="2" cy="19.4" rx="3.6" ry="1.7" fill="#5a3f2c" />
          </g>
        </g>
      </g>
      <g transform="translate(2 -20)">
        <g transform={`rotate(${-(pose.lF ?? 0)})`}>
          <g {...fa(a.lF)}>
            <path d="M0 0 L0 19" stroke={skin} strokeWidth="4.2" strokeLinecap="round" />
            <ellipse cx="2" cy="19.4" rx="3.6" ry="1.7" fill="#6a4a34" />
          </g>
        </g>
      </g>
    </>
  );
  const lean = pose.lean ? `rotate(${pose.lean} 0 -22)` : undefined;
  let body: ReactNode;
  switch (pose.base) {
    case 'kneel':
      body = (
        <>
          <ellipse cx="-12" cy="-2" rx="4" ry="1.8" fill="#5a3f2c" />
          <path d="M-11 -2 C -12 -10 -8 -16 0 -16 L 12 -6 C 13 -3 12 0 9 0 L -11 0 Z" fill={shade(look.robe)} />
          <g transform="translate(0 6)">
            <g transform={lean}>{upper}</g>
          </g>
        </>
      );
      break;
    case 'bow':
      body = (
        <>
          <ellipse cx="-14" cy="-2" rx="4" ry="1.8" fill="#5a3f2c" />
          <path d="M-13 -1 C -14 -10 -8 -14 0 -14 L 10 -4 C 11 -1 10 0 8 0 L -13 0 Z" fill={shade(look.robe)} />
          <g transform="translate(-2 4) rotate(62 0 -16)">{upper}</g>
        </>
      );
      break;
    case 'sit':
      body = (
        <>
          <path d="M-8 -1 C -10 -8 -4 -11 2 -11 L 15 -8 C 18 -7 19 -2 17 0 L -8 0 Z" fill={shade(look.robe)} />
          <ellipse cx="19" cy="-1.6" rx="3.6" ry="1.8" fill="#5a3f2c" />
          <g transform="translate(0 14)">
            <g transform={lean}>{upper}</g>
          </g>
        </>
      );
      break;
    case 'chair':
      body = (
        <>
          <path d="M8 -12 L 8 -1" stroke={shade(skin)} strokeWidth="4.2" strokeLinecap="round" />
          <path d="M12 -12 L 12 -1" stroke={skin} strokeWidth="4.2" strokeLinecap="round" />
          <ellipse cx="10" cy="-0.6" rx="3.6" ry="1.7" fill="#5a3f2c" />
          <ellipse cx="14" cy="-0.6" rx="3.6" ry="1.7" fill="#6a4a34" />
          <path d="M-8 -12 C -9 -18 -4 -20 2 -20 L 14 -18 C 16 -17 16 -11 14 -10 L -8 -10 Z" fill={shade(look.robe)} />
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
      {look.glow && <circle cx="0" cy="-32" r="40" fill="url(#cast-glow)" />}
      <g {...fa(a.all)}>{body}</g>
    </>
  );
}

/** colore un po' più scuro (parti in ombra) */
function shade(hex: string): string {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const f = (v: number) => Math.max(0, Math.round(v * 0.8));
  return `#${[f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/* ------------------------------------------------------- oggetti in mano */

const PROPS: Record<string, () => ReactNode> = {
  bastone: () => <path d="M0 -26 L0 24" stroke="#7a5236" strokeWidth="2.4" strokeLinecap="round" />,
  verga: () => <path d="M0 -30 L0 22 M0 -30 C 4 -34 6 -30 3 -27" stroke="#6a4630" strokeWidth="2.4" strokeLinecap="round" fill="none" />,
  fionda: () => (
    <g>
      <path d="M0 0 L -2 12 L 2 12 Z" stroke="#5a3f2c" strokeWidth="1" fill="none" />
      <circle cx="0" cy="13" r="2.2" fill="#9a958a" />
    </g>
  ),
  lancia: () => (
    <g>
      <path d="M0 -40 L0 30" stroke="#6a4a34" strokeWidth="2.4" />
      <path d="M-2.8 -38 L 0 -48 L 2.8 -38 Z" fill="#b8b8c0" />
    </g>
  ),
  spada: () => (
    <g transform="rotate(-150)">
      <path d="M0 0 L0 22" stroke="#c8c8d0" strokeWidth="2.6" />
      <path d="M-4 1 L 4 1" stroke="#8a6a3a" strokeWidth="2" />
    </g>
  ),
  fiaccola: () => (
    <g>
      <path d="M0 -4 L0 10" stroke="#6a4a34" strokeWidth="2.4" />
      <path className="fa f-flame" d="M0 -16 C 5 -10 4 -5 0 -4 C -4 -5 -5 -10 0 -16 Z" fill="#ffb347" />
      <circle cx="0" cy="-8" r="9" fill="#ffd27a" opacity="0.25" />
    </g>
  ),
  tromba: () => <path d="M0 0 L 14 -8 L 17 -12 L 18 -6 Z" fill="#d9b25a" stroke="#a8822a" strokeWidth="0.6" />,
  brocca: () => <path d="M-4 -2 C -6 4 -5 9 -2 10 L 3 10 C 6 8 6 3 4 -2 Z" fill="#b8693e" />,
  pane: () => <ellipse cx="0" cy="1" rx="5" ry="3" fill="#d9a35a" stroke="#a8722a" strokeWidth="0.6" />,
  pani: () => (
    <g>
      <path d="M-11 -2 L 11 -2 L 8 6 L -8 6 Z" fill="#b8894a" />
      {[-7, -2, 3, 8].map((x) => (
        <ellipse key={x} cx={x} cy="-3" rx="3.2" ry="2.2" fill="#d9a35a" />
      ))}
      <ellipse cx="0" cy="-5.5" rx="3.2" ry="2.2" fill="#e0ad66" />
      <ellipse cx="-4" cy="-5" rx="3.6" ry="1.4" fill="#8aa6b8" />
      <ellipse cx="4.6" cy="-5.6" rx="3.6" ry="1.4" fill="#7a98ab" />
    </g>
  ),
  bimbo: () => (
    <g transform="translate(-2 -6)">
      <ellipse cx="0" cy="0" rx="8" ry="4.6" fill="#f2ead8" />
      <circle cx="7" cy="-2" r="3.4" fill="#e0b48a" />
    </g>
  ),
  rotolo: () => (
    <g>
      <rect x="-7" y="-3" width="14" height="8" fill="#f0e2c0" />
      <rect x="-8.5" y="-4" width="3" height="10" rx="1.4" fill="#b88a5a" />
      <rect x="5.5" y="-4" width="3" height="10" rx="1.4" fill="#b88a5a" />
    </g>
  ),
  lampada: () => (
    <g>
      <path d="M-6 0 C -4 4 4 4 7 0 L 9 -1 Z" fill="#c08850" />
      <path className="fa f-flame" d="M8 -2 C 11 -6 10 -9 8 -11 C 7 -8 6 -5 8 -2 Z" fill="#ffc35a" />
    </g>
  ),
  veste: () => <path d="M-8 -2 L 8 -2 L 10 8 L -10 8 Z" fill="#f2e2b8" stroke="#c8a860" strokeWidth="0.6" />,
  cesta: () => (
    <g>
      <path d="M-8 -2 L 8 -2 L 6 7 L -6 7 Z" fill="#b8894a" />
      <ellipse cx="0" cy="-3" rx="7" ry="2.4" fill="#d9a35a" />
    </g>
  ),
  scettro: () => (
    <g>
      <path d="M0 -14 L0 12" stroke="#d9b25a" strokeWidth="2.2" />
      <circle cx="0" cy="-15" r="2.6" fill="#f0c95a" />
    </g>
  ),
  arpa: () => <path d="M0 -14 C 10 -14 12 -2 8 8 L 0 8 Z M3 -10 V7 M6 -8 V7" stroke="#a8722a" strokeWidth="1.4" fill="none" />,
  sasso: () => <circle cx="0" cy="1" r="3" fill="#9a958a" />,
  secchia: () => <path d="M-5 -2 L 5 -2 L 4 8 L -4 8 Z" fill="#8a6a4a" stroke="#5a3f2c" strokeWidth="0.6" />,
  rete: () => <path d="M0 0 C 10 8 14 16 8 22 C 2 18 -4 12 0 0 Z M3 6 L 9 18 M6 4 L 4 16" stroke="#c8b89a" strokeWidth="1" fill="#c8b89a55" />,
  mattone: () => <rect x="-5" y="-3" width="10" height="6" fill="#c89a6a" stroke="#8a6a4a" strokeWidth="0.6" />,
  sacco: () => <path d="M-6 -4 C -8 4 -7 9 0 10 C 7 9 8 4 6 -4 Z" fill="#c8b48a" stroke="#8a7a5a" strokeWidth="0.6" />,
  coppa: () => <path d="M-4 -4 L 4 -4 C 4 0 2 2 0 2 C -2 2 -4 0 -4 -4 Z M0 2 V6 M-3 6 H3" stroke="#c8a040" strokeWidth="1.2" fill="#e0b94a" />,
  anello: () => <circle cx="0" cy="1" r="2" fill="none" stroke="#e0b94a" strokeWidth="1.2" />,
  monete: () => (
    <g fill="#d8d8e0" stroke="#9a9aa2" strokeWidth="0.5">
      <circle cx="-2" cy="1" r="2" />
      <circle cx="2" cy="2" r="2" />
    </g>
  ),
  focaccia: () => <ellipse cx="0" cy="1" rx="5.4" ry="2.4" fill="#e0b070" />,
  legna: () => <path d="M-9 -2 L 9 3 M-9 2 L 9 -3" stroke="#7a5236" strokeWidth="2.4" strokeLinecap="round" />,
  lettuccio: () => <rect x="-4" y="-12" width="8" height="22" rx="4" fill="#c8b08a" stroke="#8a7a5a" strokeWidth="0.6" />,
  olio: () => <path d="M-3 -6 L 3 -6 L 4 4 C 4 7 -4 7 -4 4 Z" fill="#a8783e" />,
};

/* ------------------------------------------------------------- oggetti */

type ThingDraw = (it: CastItem) => ReactNode;

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

export const THINGS: Record<string, ThingDraw> = {
  pecora: (it) => (
    <g {...fa(it.pose === 'walk' ? 'f-bob' : 'f-graze')}>
      <path d="M-9 -4 L -9 0 M-4 -4 L -4 0 M4 -4 L 4 0 M8 -4 L 8 0" stroke="#4a3a2e" strokeWidth="1.6" />
      <g fill="#f4efe4">
        <circle cx="-6" cy="-9" r="5" />
        <circle cx="0" cy="-10.5" r="5.6" />
        <circle cx="6" cy="-9" r="5" />
        <ellipse cx="0" cy="-7" rx="10" ry="4" />
      </g>
      <ellipse cx="12.5" cy="-10" rx="3.4" ry="2.6" fill="#4a3a2e" />
    </g>
  ),
  maiale: () => (
    <g {...fa('f-graze')}>
      <path d="M-7 -3 V0 M-3 -3 V0 M4 -3 V0 M7 -3 V0" stroke="#c88a7a" strokeWidth="1.8" />
      <ellipse cx="0" cy="-8" rx="10" ry="6" fill="#e8a898" />
      <ellipse cx="10.5" cy="-8" rx="3" ry="2.6" fill="#d89888" />
      <circle cx="7" cy="-10" r="0.8" fill="#4a3a2e" />
    </g>
  ),
  leone: (it) => (
    <g {...fa(it.pose === 'roar' ? 'f-roar' : it.pose === 'walk' ? 'f-bob' : 'f-breathe')}>
      {it.pose === 'sleep' ? (
        <>
          <ellipse cx="0" cy="-5" rx="17" ry="5.5" fill="#d9a35a" />
          <circle cx="14" cy="-7" r="7" fill="#a8682a" />
          <circle cx="16" cy="-6.6" r="4.4" fill="#d9a35a" />
          <path d="M18 -7 L 20 -7" stroke="#4a3a2e" strokeWidth="0.8" />
        </>
      ) : (
        <>
          <path d="M-12 -8 C -20 -10 -22 -18 -18 -20" stroke="#c08a42" strokeWidth="1.8" fill="none" />
          <path d="M-10 -6 V0 M-5 -6 V0 M7 -6 V0 M11 -6 V0" stroke="#c08a42" strokeWidth="3.2" strokeLinecap="round" />
          <ellipse cx="0" cy="-11" rx="14" ry="7" fill="#d9a35a" />
          <circle cx="13" cy="-16" r="8.6" fill="#a8682a" />
          <circle cx="15" cy="-15.5" r="5.4" fill="#d9a35a" />
          <circle cx="17" cy="-17" r="0.9" fill="#3a2a1e" />
          <ellipse cx="19.4" cy="-13.4" rx="2" ry="1.4" fill="#8a5a3a" />
        </>
      )}
    </g>
  ),
  colomba: (it) => (
    <g {...fa(it.pose === 'fly' ? 'f-flyby' : undefined, it.pose === 'fly' ? { '--dx': `${(it.x2 ?? it.x + 120) - it.x}px` } : undefined)}>
      <g {...fa('f-glide')}>
        <ellipse cx="0" cy="-30" rx="6" ry="3.2" fill="#fbfaf6" />
        <circle cx="5.6" cy="-32" r="2.4" fill="#fbfaf6" />
        <path d="M7.6 -32 L 10 -31.4 L 7.6 -30.8 Z" fill="#e0a040" />
        <path className="fa f-flap" d="M-2 -31 C -6 -40 -2 -44 3 -40 Z" fill="#eeebe2" />
        {it.prop === 'olivo' && <path d="M9 -31 L 14 -29 M11 -30 L 12 -33 M12.4 -29.6 L 14.6 -31.6" stroke="#5a7a3a" strokeWidth="1.2" />}
      </g>
    </g>
  ),
  gallo: () => (
    <g {...fa('f-crow')}>
      <path d="M-2 -4 V0 M2 -4 V0" stroke="#d0902a" strokeWidth="1.2" />
      <ellipse cx="0" cy="-8" rx="6" ry="4.6" fill="#8a3a2a" />
      <path d="M-5 -9 C -12 -16 -10 -4 -5 -6 Z" fill="#2a4a3a" />
      <circle cx="5" cy="-13" r="3" fill="#a84a2a" />
      <path d="M4 -16 L 5 -18 L 6 -16 L 7 -17.6 L 7.6 -15" fill="#d03030" />
      <path d="M8 -13 L 10.4 -12.4 L 8 -11.6 Z" fill="#e0a040" />
    </g>
  ),
  pesce: () => (
    <g {...fa('f-swimfish')}>
      <path d="M-8 -4 L -12 -8 L -12 0 Z" fill="#8aa6b8" />
      <ellipse cx="0" cy="-4" rx="8" ry="3.6" fill="#a8c0cc" />
      <circle cx="5" cy="-5" r="0.8" fill="#2a2a2a" />
    </g>
  ),
  pesci: (it) => (
    <g>
      {range(it.n ?? 6).map((i) => (
        <g key={i} transform={`translate(${(i % 4) * 10 - 15} ${-Math.floor(i / 4) * 6})`}>
          <g {...fa('f-flop', { '--d': `${-i * 0.23}s` })}>
            <path d="M-4 -2 L -7 -4 L -7 0 Z" fill="#8aa6b8" />
            <ellipse cx="0" cy="-2" rx="4.6" ry="2" fill="#b4ccd6" />
          </g>
        </g>
      ))}
    </g>
  ),
  pescegrande: () => (
    <g {...fa('f-whale')}>
      <path d="M-46 -22 L -64 -38 L -60 -18 L -66 -4 Z" fill="#3a5a6e" />
      <path d="M-50 -20 C -40 -44 20 -50 44 -30 C 54 -22 54 -14 44 -8 C 18 4 -36 4 -50 -20 Z" fill="#4a6a80" />
      <path d="M-40 -12 C -10 -2 26 -2 46 -12" stroke="#8aa8b8" strokeWidth="5" fill="none" opacity="0.6" />
      <circle cx="30" cy="-28" r="2.6" fill="#1a2a34" />
      <path d="M38 -16 C 44 -18 48 -18 52 -16" stroke="#1a2a34" strokeWidth="1.4" fill="none" />
    </g>
  ),
  pane: () => <ellipse cx="0" cy="-2" rx="6" ry="3" fill="#d9a35a" stroke="#a8722a" strokeWidth="0.6" />,
  focaccia: () => (
    <g>
      <ellipse cx="0" cy="-1.4" rx="9" ry="2.4" fill="#8a7a6a" />
      <ellipse cx="0" cy="-3" rx="6.6" ry="2.4" fill="#e0b070" />
    </g>
  ),
  pani: (it) => (
    <g>
      {range(it.n ?? 5).map((i) => (
        <ellipse key={i} cx={(i - ((it.n ?? 5) - 1) / 2) * 9} cy={-3 - (i % 2) * 2} rx="5" ry="3" fill="#d9a35a" stroke="#a8722a" strokeWidth="0.6" />
      ))}
    </g>
  ),
  ceste: (it) => (
    <g>
      {range(it.n ?? 12).map((i) => {
        const n = it.n ?? 12;
        const x = (i - (n - 1) / 2) * 13;
        return (
          <g key={i} transform={`translate(${x} 0)`}>
            <g {...fa('e-pop', at(0.15 + (i / n) * 0.6))}>
              <path d="M-6 -9 L 6 -9 L 5 0 L -5 0 Z" fill="#b8894a" />
              <path d="M-6 -6 L 6 -6 M-5.5 -3 L 5.5 -3" stroke="#8a6a3a" strokeWidth="0.6" />
              <ellipse cx="0" cy="-9.4" rx="6" ry="2" fill="#d9a35a" />
            </g>
          </g>
        );
      })}
    </g>
  ),
  vaso: (it) => (
    <g>
      <path d="M-7 -20 C -11 -12 -10 -4 -6 0 L 6 0 C 10 -4 11 -12 7 -20 Z" fill="#b8693e" />
      <ellipse cx="0" cy="-20" rx="6" ry="1.8" fill="#8a4a2a" />
      {it.pose === 'full' && <ellipse {...fa('f-glow')} cx="0" cy="-20.4" rx="5" ry="1.4" fill="#f4ecd8" />}
    </g>
  ),
  orcio: (it) => (
    <g>
      <path d="M-5 -15 C -9 -10 -8 -3 -5 0 L 5 0 C 8 -3 9 -10 5 -15 Z" fill="#9a7a4a" />
      <path d="M4 -12 C 9 -12 9 -6 5 -6" stroke="#7a5a3a" strokeWidth="1.2" fill="none" />
      {it.pose === 'full' && <ellipse {...fa('f-glow')} cx="0" cy="-15.2" rx="3.6" ry="1.2" fill="#e8c860" />}
    </g>
  ),
  brocca: () => <path d="M-4 -12 C -7 -6 -6 -1 -3 0 L 3 0 C 6 -1 7 -6 4 -12 Z" fill="#b8693e" />,
  legna: () => <path d="M-10 -2 L 10 -5 M-9 -5 L 11 -1 M-8 -3 L 10 -3" stroke="#7a5236" strokeWidth="2.4" strokeLinecap="round" />,
  sasso: () => <path d="M-8 0 C -9 -6 -4 -9 1 -8 C 6 -8 9 -5 8 0 Z" fill="#8a857a" />,
  pietre: (it) => (
    <g>
      {range(it.n ?? 12).map((i) => {
        const row = i < 5 ? 0 : i < 9 ? 1 : i < 11 ? 2 : 3;
        const inRow = [5, 4, 2, 1][row];
        const idx = i - [0, 5, 9, 11][row];
        return <rect key={i} x={(idx - (inRow - 1) / 2) * 11 - 5} y={-8 - row * 7} width="10" height="7" rx="2" fill={['#9a958a', '#8a857a', '#a8a296'][i % 3]} />;
      })}
    </g>
  ),
  fuoco: () => (
    <g>
      <circle cx="0" cy="-8" r="26" fill="url(#cast-fire)" />
      <path d="M-10 0 L 10 -3 M-9 -3 L 11 0" stroke="#5a3a26" strokeWidth="2.6" strokeLinecap="round" />
      <path className="fa f-flame" d="M0 -20 C 7 -12 7 -4 0 -2 C -7 -4 -7 -12 0 -20 Z" fill="#ff9a3a" />
      <path className="fa f-flame" style={{ '--d': '-0.4s' } as CSSProperties} d="M0 -13 C 4 -8 4 -4 0 -3 C -4 -4 -4 -8 0 -13 Z" fill="#ffd36a" />
    </g>
  ),
  brace: () => (
    <g>
      <ellipse cx="0" cy="-2" rx="12" ry="3" fill="#6a2a1a" />
      <ellipse {...fa('f-glow')} cx="0" cy="-3" rx="10" ry="2.2" fill="#ff8a3a" />
      <ellipse cx="-3" cy="-6" rx="4.6" ry="1.6" fill="#b4ccd6" />
      <ellipse cx="5" cy="-6" rx="3.6" ry="2.2" fill="#d9a35a" />
    </g>
  ),
  // l'altare: con la posa "fire" il fuoco si accende al tempo t, altrimenti è spento
  altare: (it) => (
    <g>
      {range(12).map((i) => (
        <rect key={i} x={(i % 4) * 9 - 18} y={-7 - Math.floor(i / 4) * 6} width="9" height="6" rx="1.6" fill={['#9a958a', '#8a857a', '#a8a296'][i % 3]} stroke="#6a655a" strokeWidth="0.4" />
      ))}
      {it.pose === 'fire' && (
      <g {...fa('e-show', at(it.t ?? 0.3))}>
        <circle cx="0" cy="-30" r="34" fill="url(#cast-fire)" />
        <path className="fa f-flame" d="M0 -48 C 12 -36 12 -24 0 -20 C -12 -24 -12 -36 0 -48 Z" fill="#ff9a3a" />
        <path className="fa f-flame" style={{ '--d': '-0.3s' } as CSSProperties} d="M0 -38 C 6 -32 6 -26 0 -22 C -6 -26 -6 -32 0 -38 Z" fill="#ffe08a" />
      </g>
      )}
    </g>
  ),
  fuococielo: (it) => (
    <g {...fa('e-strike', at(it.t ?? 0.25))}>
      <path d="M-6 -220 L 6 -220 L 12 -40 L -12 -40 Z" fill="#ffcf6a" opacity="0.85" />
      <path d="M-2 -220 L 2 -220 L 4 -40 L -4 -40 Z" fill="#fff4cc" />
    </g>
  ),
  luce: (it) => (
    <g {...fa('e-show', at(it.t ?? 0.1))}>
      <path {...fa('f-glow')} d={`M-18 -240 L 18 -240 L ${30 * it.s} 0 L ${-30 * it.s} 0 Z`} fill="url(#cast-beam)" />
    </g>
  ),
  stella: (it) => (
    <g {...fa('f-glow')}>
      {range(it.n ?? 30).map((i) => (
        <circle key={i} cx={((i * 83) % 360) - 180} cy={-120 - ((i * 47) % 90)} r={i % 4 === 0 ? 1.8 : 1.1} fill="#fff6d0" />
      ))}
    </g>
  ),
  stuoia: () => <path d="M-18 0 L 18 0 L 16 -3 L -16 -3 Z" fill="#b89a6a" stroke="#8a7a5a" strokeWidth="0.5" />,
  lettuccio: () => <path d="M-14 0 L 14 0 L 12 -3 L -12 -3 Z" fill="#c8b08a" stroke="#8a7a5a" strokeWidth="0.5" />,
  bara: () => (
    <g>
      <path d="M-26 -14 L 26 -14" stroke="#6a4a34" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M-20 -17 C -20 -21 18 -21 20 -17 Z" fill="#f2ede2" />
      <circle cx="17" cy="-18.6" r="3.4" fill="#e8e0d0" />
    </g>
  ),
  tavola: () => (
    <g>
      <rect x="-34" y="-17" width="68" height="4" rx="1.4" fill="#8a5a3a" />
      <path d="M-30 -13 V0 M30 -13 V0" stroke="#6a4430" strokeWidth="3" />
      <ellipse cx="-14" cy="-19" rx="5" ry="2.2" fill="#d9a35a" />
      <ellipse cx="4" cy="-19.4" rx="6" ry="2.4" fill="#c86a4a" />
      <path d="M18 -24 L 22 -24 L 21 -17 L 19 -17 Z" fill="#a84a5a" />
    </g>
  ),
  trono: () => (
    <g>
      <path d="M-14 -46 L -14 0 M-14 -14 L 14 -14 L 14 0" stroke="#b08a2a" strokeWidth="3.4" fill="none" />
      <rect x="-17" y="-50" width="7" height="8" rx="2" fill="#e0b94a" />
      <rect x="-14" y="-16" width="28" height="4" fill="#7a2f45" />
    </g>
  ),
  statua: () => (
    <g>
      <rect x="-14" y="-12" width="28" height="12" fill="#b08a2a" />
      <path d="M-9 -12 L -7 -78 L 7 -78 L 9 -12 Z" fill="#e0b94a" />
      <circle cx="0" cy="-86" r="9" fill="#e8c35a" />
      <path d="M-7 -72 L -16 -50 M7 -72 L 16 -50" stroke="#d4ab3a" strokeWidth="4.6" strokeLinecap="round" />
      <path d="M-9 -94 L -7 -100 L -3 -96 L 0 -102 L 3 -96 L 7 -100 L 9 -94 Z" fill="#f0d070" />
    </g>
  ),
  cisterna: () => (
    <g>
      <ellipse cx="0" cy="0" rx="24" ry="7" fill="#3a2c22" />
      <path d="M-24 0 C -24 -6 24 -6 24 0" stroke="#8a7a62" strokeWidth="4" fill="none" />
    </g>
  ),
  muro: (it) => (
    <g>
      {range(it.n ?? 4).map((r) =>
        range(6).map((c) => (
          <g key={`${r}-${c}`} {...(r === (it.n ?? 4) - 1 ? fa('e-pop', at(0.2 + c * 0.1)) : {})}>
            <rect x={c * 14 - 42 + (r % 2) * 7} y={-8 - r * 8} width="13" height="7.4" rx="1" fill={['#c8a878', '#b8976a', '#d0b286'][(r + c) % 3]} />
          </g>
        )),
      )}
    </g>
  ),
  barca: (it) => (
    <g {...fa(it.pose === 'storm' ? 'f-rockbig' : 'f-rock')}>
      {it.prop !== 'nomast' && (
        <>
          <path d="M8 -12 V -72" stroke="#5a3f2c" strokeWidth="2.4" />
          <path d="M-14 -66 L 30 -66" stroke="#5a3f2c" strokeWidth="1.6" />
          {it.prop !== 'nosail' &&
            (it.pose === 'storm' ? (
              <path d="M-12 -66 C -4 -60 22 -60 28 -66 L 26 -62 C 16 -56 -2 -56 -10 -62 Z" fill="#e6dcc8" />
            ) : (
              <>
                <path d="M-12 -66 L 28 -66 C 34 -50 32 -32 26 -18 L -6 -18 C -2 -34 -6 -50 -12 -66 Z" fill="#f2ebdc" />
                <path d="M8 -66 L 28 -66 C 34 -50 32 -32 26 -18 L 8 -18 Z" fill="#d9cfbc" />
              </>
            ))}
        </>
      )}
      {range(it.n ?? 0).map((i) => {
        const named = i === 0 && it.prop && LOOKS[it.prop];
        const look = named ? LOOKS[it.prop!] : [LOOKS.discepolo, LOOKS.pietro, LOOKS.discepolo2, LOOKS.andrea, LOOKS.discepolo3, LOOKS.giacomo][i % 6];
        const pose = named ? (it.pose === 'storm' && it.prop === 'gesu' ? 'sleep' : 'sittalk') : it.pose === 'storm' ? 'fear' : 'row';
        return (
          <g key={i} transform={`translate(${(i - ((it.n ?? 1) - 1) / 2) * 15} ${pose === 'sleep' ? -2 : -8})`}>
            <Person look={look} pose={POSES[pose]} />
          </g>
        );
      })}
      <path d="M-56 -16 C -40 -12 40 -12 56 -16 C 50 -4 40 4 30 5 L -30 5 C -40 4 -50 -4 -56 -16 Z" fill="#6b4b36" />
      <path d="M-52 -8 C -30 -4 30 -4 52 -8 M -44 -1 C -20 2 20 2 44 -1" stroke="#4e3424" strokeWidth="1" fill="none" />
      <path d="M-56 -16 C -40 -12 40 -12 56 -16" stroke="#9a7252" strokeWidth="2.6" fill="none" />
      <path d="M-56 -16 L -60 -22 M 56 -16 L 60 -22" stroke="#6b4b36" strokeWidth="3" strokeLinecap="round" />
      <path {...fa('a-wave')} d="M-80 2 C -60 -4 -40 6 -20 0 S 20 -4 40 2 S 70 4 90 0 V 16 H -80 Z" fill={it.pose === 'storm' ? '#203d57' : '#46708f'} opacity="0.92" />
    </g>
  ),
  nave: (it) => (
    <g {...fa(it.pose === 'storm' ? 'f-rockbig' : 'f-rock')}>
      <path d="M-80 -22 L 80 -22 L 64 6 L -64 6 Z" fill="#5a3f2e" />
      <path d="M-80 -22 L 80 -22" stroke="#8a6448" strokeWidth="3" />
      <path d="M-20 -22 V -110 M30 -22 V -96" stroke="#4a3426" strokeWidth="3" />
      {it.pose !== 'storm' && (
        <>
          <path d="M-18 -106 C 14 -90 16 -50 -18 -30 Z" fill="#efe6d4" />
          <path d="M32 -92 C 56 -80 58 -50 32 -34 Z" fill="#efe6d4" />
        </>
      )}
      {range(it.n ?? 0).map((i) => (
        <g key={i} transform={`translate(${(i - ((it.n ?? 1) - 1) / 2) * 16} -18)`}>
          <Person
            look={i === 0 && it.prop && LOOKS[it.prop] ? LOOKS[it.prop] : CROWD[i % CROWD.length]}
            pose={POSES[i === 0 && it.prop && LOOKS[it.prop] ? 'talk' : it.pose === 'storm' ? 'fear' : 'stand']}
          />
        </g>
      ))}
      <path {...fa('a-wave')} d="M-100 2 C -70 -6 -40 8 -10 0 S 50 -6 80 2 S 100 4 110 0 V 16 H -100 Z" fill="#33506b" opacity="0.92" />
    </g>
  ),
  // disegnato verso sinistra: lo specchio lo rivolge a destra come i personaggi
  carro: (it) => (
    <g transform="scale(-1 1)">
      <g {...fa(it.pose === 'run' ? 'f-bob f-fast' : undefined)}>
        <path d="M-30 -14 C -26 -26 -16 -30 -6 -26 L 0 -20 L -4 -8 L -24 -8 Z" fill={it.prop === 'fuoco' ? '#ff9a3a' : '#7a5a42'} />
        <circle cx="-12" cy="-2" r="2" fill="#3a2a1e" />
        <path d="M-6 -24 L 2 -34 L 6 -32 L 0 -20 Z" fill={it.prop === 'fuoco' ? '#ffb85a' : '#7a5a42'} />
        <path d="M-28 -8 L -30 0 M-10 -8 L -8 0" stroke={it.prop === 'fuoco' ? '#ff9a3a' : '#5a4232'} strokeWidth="2.6" />
        <path d="M0 -16 L 22 -16" stroke="#5a4232" strokeWidth="1.4" />
        <path d="M18 -24 L 38 -24 L 36 -10 L 18 -10 Z" fill={it.prop === 'fuoco' ? '#ffcf6a' : '#a8822a'} />
        <circle cx="28" cy="-8" r="8" fill="none" stroke={it.prop === 'fuoco' ? '#ffdf8a' : '#5a4232'} strokeWidth="2" />
        <g transform="translate(30 -24)">
          <Person look={it.prop === 'fuoco' ? LOOKS.angelo : LOOKS.soldato} pose={POSES.guard} />
        </g>
        {it.prop === 'fuoco' && <circle cx="10" cy="-26" r="36" fill="url(#cast-fire)" opacity="0.8" />}
      </g>
    </g>
  ),
  arca: () => (
    <g>
      <path d="M-30 -36 L 30 -36" stroke="#a8822a" strokeWidth="2" />
      <rect x="-14" y="-48" width="28" height="13" rx="1" fill="#e0b94a" />
      <path d="M-12 -48 C -10 -58 -4 -56 -2 -50 M12 -48 C 10 -58 4 -56 2 -50" stroke="#f0d070" strokeWidth="2" fill="none" />
    </g>
  ),
  nuvola: (it) => {
    const fire = it.pose === 'fire';
    return (
      <g {...fa('f-glow')}>
        {fire && <circle cx="0" cy="-80" r="90" fill="url(#cast-fire)" />}
        <path d="M-24 0 C -34 -40 -12 -80 -20 -150 C -4 -162 14 -162 22 -150 C 14 -80 34 -40 24 0 Z" fill={fire ? '#ff9f45' : '#d9d4c8'} opacity="0.9" />
        <path d="M-12 0 C -18 -40 -4 -84 -9 -146 C 0 -152 6 -152 10 -146 C 6 -84 18 -40 12 0 Z" fill={fire ? '#ffd27a' : '#efebe2'} opacity="0.95" />
        <path d="M-4 0 C -6 -40 0 -90 -2 -140 C 1 -142 3 -142 4 -140 C 4 -90 7 -40 4 0 Z" fill={fire ? '#fff3c8' : '#ffffff'} opacity="0.9" />
        {[-120, -86, -52, -20].map((y, i) => (
          <ellipse key={y} cx={i % 2 ? 6 : -6} cy={y} rx={22 - i} ry="9" fill={fire ? '#ffb55a' : '#e6e1d6'} opacity="0.55" />
        ))}
      </g>
    );
  },
  ceppi: () => <rect x="-14" y="-5" width="28" height="6" rx="1" fill="#6a4a34" stroke="#3a2a1e" strokeWidth="0.6" />,
  zzz: () => (
    <g {...fa('f-zzz')} fill="#ffffff" opacity="0.85" fontFamily="sans-serif" fontWeight="700">
      <text x="0" y="-6" fontSize="8">
        z
      </text>
      <text x="5" y="-12" fontSize="10">
        z
      </text>
    </g>
  ),
  lacrime: () => (
    <g fill="#9ad0f0">
      <path {...fa('f-drop')} d="M0 0 C 2 3 2 5 0 5 C -2 5 -2 3 0 0 Z" />
      <path {...fa('f-drop', { '--d': '-0.6s' })} d="M3 2 C 5 5 5 7 3 7 C 1 7 1 5 3 2 Z" />
    </g>
  ),
  cuore: () => <path {...fa('f-glow')} d="M0 -6 C -4 -12 -12 -8 0 2 C 12 -8 4 -12 0 -6 Z" fill="#e86a6a" />,
  sasso_volo: (it) => (
    <g {...fa('e-fly', { ...at(it.t ?? 0.5), '--dx': `${(it.x2 ?? it.x + 100) - it.x}px` })}>
      <g {...fa('e-arc', at(it.t ?? 0.5))}>
        <circle cx="0" cy="-48" r="2.6" fill="#8a857a" />
      </g>
    </g>
  ),
  lettere: (it) => (
    <g>
      {range(it.n ?? 3).map((i) => (
        <g key={i} {...fa('e-fly', { ...at(0.2 + i * 0.15), '--dx': `${(it.x2 ?? it.x + 160) - it.x}px` })}>
          <g transform={`translate(0 ${-30 - i * 8})`}>{PROPS.rotolo()}</g>
        </g>
      ))}
    </g>
  ),
  spighe: (it) => (
    <g>
      {range(it.n ?? 8).map((i) => (
        <g key={i} transform={`translate(${i * 9 - ((it.n ?? 8) * 9) / 2} 0)`}>
          <g {...fa('a-sway', { '--d': `${-i * 0.4}s` })}>
            <path d="M0 0 L 0 -24" stroke="#c8a04a" strokeWidth="1.4" />
            <ellipse cx="0" cy="-26" rx="1.8" ry="4.6" fill="#e0b850" />
          </g>
        </g>
      ))}
    </g>
  ),
  covone: () => (
    <g>
      <path d="M-8 0 L -2 -22 L 2 -22 L 8 0 Z" fill="#d9b25a" />
      <path d="M-4 -22 L -6 -28 M0 -22 L 0 -30 M4 -22 L 6 -28" stroke="#c8a04a" strokeWidth="2" />
      <path d="M-5 -10 L 5 -10" stroke="#a8822a" strokeWidth="1.6" />
    </g>
  ),
  ossa: (it) => (
    <g>
      {range(it.n ?? 4).map((i) => (
        <g key={i} transform={`translate(${i * 26 - ((it.n ?? 4) - 1) * 13} 0)`}>
          <g {...fa('e-hide', at(it.h ?? 0.45))}>
            <path d="M-10 -2 L 10 -2 M-6 -5 L -6 1 M-2 -5 L -2 1 M2 -5 L 2 1" stroke="#ece4d0" strokeWidth="2" strokeLinecap="round" />
            <circle cx="12" cy="-3" r="3" fill="#ece4d0" />
          </g>
        </g>
      ))}
    </g>
  ),
  vento: () => (
    <g stroke="#ffffff" strokeWidth="1.6" fill="none" opacity="0.7" strokeLinecap="round">
      {range(4).map((i) => (
        <path
          key={i}
          {...fa('f-windline', { '--d': `${-i * 0.7}s` })}
          d={`M-60 ${-20 - i * 18} C -30 ${-26 - i * 18} 0 ${-14 - i * 18} 30 ${-20 - i * 18} C 40 ${-22 - i * 18} 44 ${-30 - i * 18} 36 ${-32 - i * 18}`}
        />
      ))}
    </g>
  ),
  porta: (it) => (
    <g>
      <rect x="-14" y="-50" width="28" height="50" fill="#2a2420" />
      <g {...fa(it.pose === 'open' ? 'e-door' : undefined, at(it.t ?? 0.4))}>
        <rect x="-14" y="-50" width="28" height="50" fill="#6a4a34" stroke="#3a2a1e" strokeWidth="1" />
        <path d="M-14 -36 H14 M-14 -14 H14" stroke="#3a2a1e" strokeWidth="1.4" />
      </g>
    </g>
  ),
  stele: () => <path d="M-7 0 L -6 -30 C -5 -34 5 -34 6 -30 L 7 0 Z" fill="#9a958a" stroke="#6a655a" strokeWidth="0.8" />,
  arcanoe: (it) => (
    <g {...fa(it.pose === 'storm' ? 'f-rock' : undefined)}>
      <path d="M-104 -32 H 104 L 86 4 H -86 Z" fill="#5e3e28" />
      <g stroke="#3a2416" strokeWidth="1" opacity="0.8">
        <line x1="-100" y1="-22" x2="100" y2="-22" />
        <line x1="-96" y1="-13" x2="96" y2="-13" />
        <line x1="-92" y1="-4" x2="92" y2="-4" />
      </g>
      <path d="M-74 -32 V -62 H 74 V -32 Z" fill="#7a5638" />
      <path d="M-74 -52 H 74 M -74 -42 H 74" stroke="#5a3a26" strokeWidth="0.9" />
      <path d="M-82 -60 L 0 -80 L 82 -60 Z" fill="#4a3020" />
      <path d="M-82 -60 L 0 -80 L 0 -76 L -76 -58 Z" fill="#664530" />
      <rect x="-52" y="-58" width="10" height="7" fill="#ffe3a8" opacity="0.85" />
      <rect x="-10" y="-70" width="20" height="5" fill="#ffe3a8" opacity="0.85" />
      <rect x="42" y="-58" width="10" height="7" fill="#ffe3a8" opacity="0.85" />
      <path d="M-30 -32 V -46 H -14 V -32 Z" fill="#2e1c10" />
      <path {...fa('a-wave')} d="M-130 2 C -100 -8 -70 8 -40 0 S 20 -8 50 2 S 100 6 130 -2 V 18 H -130 Z" fill="#203d57" opacity="0.94" />
      <path {...fa('a-wave')} d="M-130 2 C -100 -8 -70 8 -40 0 S 20 -8 50 2 S 100 6 130 -2" stroke="#c3d6e0" strokeWidth="1.6" fill="none" opacity="0.7" />
    </g>
  ),
  // il mare sul corridoio della scena redsea: open = si ritira (si apre la strada), close = ritorna
  acque: (it) => (
    <g {...fa(it.pose === 'open' ? 'e-drain' : it.pose === 'close' ? 'e-flood' : undefined, at(it.t ?? 0.2))}>
      <path d="M-7 -100 H 7 L 124 36 H -124 Z" fill="url(#cast-sea)" />
      <g stroke="#bfe6f2" strokeLinecap="round" fill="none" opacity="0.5">
        <path d="M-14 -88 h 28 M -34 -66 h 60 M -56 -40 h 96 M -84 -8 h 150 M -104 18 h 196" strokeWidth="1.4" />
      </g>
      <path d="M-7 -100 H 7" stroke="#f2fdff" strokeWidth="3" />
    </g>
  ),
  mangiatoia: () => (
    <g>
      <circle cx="0" cy="-16" r="34" fill="url(#cast-glow)" />
      <path d="M-22 -14 H 22 L 16 0 H -16 Z" fill="#7a5636" />
      <path d="M-20 -14 C -10 -22 10 -22 20 -14 Z" fill="#e8d6a0" />
      <ellipse cx="0" cy="-17" rx="8.5" ry="4.6" fill="#f7efe0" />
      <circle cx="7.4" cy="-18.6" r="3.1" fill="#e9b68a" />
      <path d="M-18 0 L -22 6 M 18 0 L 22 6" stroke="#5a3e26" strokeWidth="2.4" />
    </g>
  ),
  // la gloria del Signore: luce che si accende (al tempo t) e pulsa
  gloria: (it) => (
    <g {...fa('e-show', at(it.t ?? 0.1))}>
      <circle cx="0" cy="-60" r={110 * it.s} fill="url(#cast-glow)" />
      <g {...fa('f-glow')}>
        {range(12).map((i) => (
          <path key={i} transform={`rotate(${i * 30} 0 -60)`} d="M-3 -60 L 0 -190 L 3 -60 Z" fill="#fff6d8" opacity="0.35" />
        ))}
      </g>
    </g>
  ),
  // l'ariete impigliato per le corna nel cespuglio (Genesi 22:13)
  montone: () => (
    <g {...fa('f-breathe')}>
      <path d="M-10 -4 L -10 0 M -5 -4 L -5 0 M 5 -4 L 5 0 M 9 -4 L 9 0" stroke="#3a2e24" strokeWidth="1.8" />
      <g fill="#cfc4ae">
        <circle cx="-6" cy="-10" r="5.6" />
        <circle cx="0" cy="-11.5" r="6.2" />
        <circle cx="6" cy="-10" r="5.6" />
        <ellipse cx="0" cy="-7.5" rx="11" ry="4.4" />
      </g>
      <ellipse cx="13" cy="-11" rx="3.8" ry="3" fill="#4a3a2e" />
      <path d="M11 -14 C 6 -20 16 -24 18 -16 C 18 -13 15 -13 14 -15" stroke="#8a7458" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    </g>
  ),
  // le mura di Gerico: stand = in piedi, fall = crollano al tempo t (Giosuè 6:20)
  mura: (it) => {
    const fall = it.pose === 'fall';
    const t = it.t ?? 0.5;
    return (
      <g>
        {range(8).map((i) => {
          const x = -160 + i * 40;
          return (
            <g key={i} {...fa(fall ? 'e-wallfall' : undefined, { ...at(t + (i % 4) * 0.012), '--tilt': `${i % 2 ? 9 : -7}deg` })}>
              <rect x={x} y="-42" width="40" height="42" fill={i % 2 ? '#c09a6c' : '#c9a678'} />
              <rect x={x} y="-42" width="40" height="3" fill="#d9bb8e" />
              {[0, 1, 2].map((k) => (
                <rect key={k} x={x + 4 + k * 13} y="-49" width="7" height="7" fill="#b8956a" />
              ))}
              <path d={`M${x} -28 H ${x + 40} M ${x} -14 H ${x + 40} M ${x + 20} -42 V -28 M ${x + 10} -28 V -14 M ${x + 30} -14 V 0`} stroke="#9a7a56" strokeWidth="0.8" />
            </g>
          );
        })}
        <g {...fa(fall ? 'e-wallfall' : undefined, { ...at(t), '--tilt': '0deg' })}>
          <rect x="-24" y="-34" width="48" height="34" rx="2" fill="#4a3426" />
        </g>
        {fall &&
          range(7).map((i) => (
            <circle key={i} {...fa('e-dust', at(t + 0.01 + i * 0.006))} cx={-150 + i * 50} cy="-18" r="30" fill="#e6d3b4" opacity="0" />
          ))}
      </g>
    );
  },
  // il lettuccio calato dal tetto con le funi (Marco 2:4), con il paralitico disteso
  calato: (it) => (
    <g {...fa('e-lower', at(it.t ?? 0.3))}>
      <path d="M-18 -4 L -14 -220 M 18 -4 L 14 -220" stroke="#8a7458" strokeWidth="1.2" />
      <g transform="translate(-2 -3) scale(0.9)">
        <Person look={LOOKS.paralitico} pose={POSES.lie} />
      </g>
      <path d="M-22 0 L 22 0 L 20 -3 L -20 -3 Z" fill="#b89a6a" stroke="#8a7a5a" strokeWidth="0.5" />
    </g>
  ),
  // le due catene che legano Pietro ai due soldati (Atti 12:6) e che gli cadono dalle mani (12:7)
  catene: (it) => (
    <g {...fa(it.pose === 'fall' ? 'e-chains' : undefined, at(it.t ?? 0.5))}>
      <g stroke="#9a9aa4" strokeWidth="2.4" strokeDasharray="3 1.6" fill="none" strokeLinecap="round">
        <path d="M-6 -6 C -20 4 -38 2 -50 -14" />
        <path d="M6 -6 C 20 4 38 2 50 -14" />
      </g>
      <g fill="none" stroke="#6a6a74" strokeWidth="1.8">
        <circle cx="-6" cy="-6" r="3" />
        <circle cx="6" cy="-6" r="3" />
        <circle cx="-50" cy="-14" r="3" />
        <circle cx="50" cy="-14" r="3" />
      </g>
    </g>
  ),
  pietratomba: (it) => (
    <g {...fa(it.pose === 'roll' ? 'e-rollaway' : undefined, at(it.t ?? 0.4))}>
      <circle cx="0" cy="-33" r="33" fill="#9b8670" />
      <path d="M-33 -33 A 33 33 0 0 0 33 -33 A 33 26 0 0 1 -33 -33 Z" fill="#7d6a56" opacity="0.55" />
      <circle cx="0" cy="-33" r="32" fill="none" stroke="#7d6a56" strokeWidth="2" />
      <circle cx="0" cy="-33" r="22" fill="none" stroke="#86725c" strokeWidth="2.4" />
      <path d="M-16 -55 C -8 -60 8 -60 18 -53" stroke="#c2ae96" strokeWidth="2" fill="none" />
      <circle cx="0" cy="-33" r="3" fill="#7d6a56" />
    </g>
  ),
};

/* --------------------------------------------------------------- scena */

/**
 * Oggetti per cui "t" non è il momento in cui compaiono ma quello del loro evento: partono (il sasso), si
 * accendono (il fuoco dal cielo, la luce, l'altare), crollano (le mura), cadono (le catene), si aprono (la porta,
 * le acque), rotolano (la pietra del sepolcro). Sono in scena fin dall'inizio (o compaiono da sé).
 */
export const SELF_TIMED = /^(sasso_volo|fuococielo|luce|altare|porta|acque|mura|catene|pietratomba)$/;

/** suolo di default (y) per scena */
export const GROUND: Record<string, number> = { egypt: 214 };

function Actor({ it, ground, idx }: { it: CastItem; ground: number; idx: number }) {
  const y = it.y ?? ground;
  const moving = it.x2 !== undefined && it.x2 !== it.x;
  const flip = moving ? it.x2! < it.x !== it.flip : it.flip;
  // si sposta durante la posa "in movimento": la prima, oppure la seconda se solo quella cammina
  const MOVING = /^(walk|run|limp|carrywalk|holdwalk|march|swim)$/;
  const late = !!it.pose2 && MOVING.test(it.pose2) && !MOVING.test(it.pose);
  const moveEnd = it.pose2 && it.at2 !== undefined && !late ? it.at2 : 1;
  const moveStart = late ? it.at2! : (it.t ?? 0);
  const thing: ThingDraw | undefined = it.who in THINGS ? THINGS[it.who] : undefined;

  const draw = (pose: string): ReactNode => {
    if (thing) return thing({ ...it, pose });
    if (it.who === 'folla') {
      const n = it.n ?? 5;
      return range(n).map((i) => {
        const look = CROWD[(i + idx) % CROWD.length];
        const ox = (i - (n - 1) / 2) * 15 + (i % 2) * 3;
        const sc = 0.88 + ((i * 7) % 5) * 0.03;
        return (
          <g key={i} transform={`translate(${ox} ${-(i % 3) * 2}) scale(${sc})`} style={{ '--d': `${-i * 0.37}s` } as CSSProperties}>
            <Person look={look} pose={POSES[pose] ?? POSES.stand} face={faceOf(pose)} />
          </g>
        );
      });
    }
    const look = LOOKS[it.who];
    if (!look) return null;
    return (
      <g transform={look.s ? `scale(${look.s})` : undefined}>
        <Person look={look} pose={POSES[pose] ?? POSES.stand} prop={it.prop} face={faceOf(pose)} />
      </g>
    );
  };

  // sfasamento dei movimenti continui (gli eventi qui sopra usano --d per il loro momento)
  const phase = { '--d': `${-((idx * 0.53) % 1.7)}s` } as CSSProperties;
  let inner: ReactNode;
  if (it.pose2 && !thing) {
    inner = (
      <>
        <g {...fa('e-hide-q', at(it.at2!))}>
          <g style={phase}>{draw(it.pose)}</g>
        </g>
        <g {...fa('e-show-q', at(it.at2!))}>
          <g style={phase}>{draw(it.pose2)}</g>
        </g>
      </>
    );
  } else inner = draw(it.pose);

  const lying = ['lie', 'face', 'sit', 'kneel', 'bow'].includes(POSES[it.pose]?.base ?? 'up');
  const shadowW = it.who === 'folla' ? ((it.n ?? 5) * 15) / 2 + 6 : lying ? 20 : 11;
  const shadow = !thing && (it.y === undefined || it.y >= ground - 2) && !(LOOKS[it.who]?.wings) ? (
    <ellipse cx={lying ? 4 : 1} cy="0.6" rx={shadowW} ry={lying ? 3.2 : 2.6} fill="#1a1008" opacity="0.2" />
  ) : null;
  const posed = (
    <g transform={`scale(${flip ? -it.s : it.s} ${it.s})`} style={phase}>
      {shadow}
      {inner}
    </g>
  );
  const moved =
    moving && !(thing && it.who.endsWith('_volo')) && it.who !== 'lettere' && it.who !== 'colomba' ? (
      <g
        className="fa e-move"
        style={
          {
            '--dx': `${it.x2! - it.x}px`,
            '--d': `calc(var(--dur, 12s) * ${moveStart})`,
            '--mdur': `calc(var(--dur, 12s) * ${Math.max(0.05, moveEnd - moveStart)})`,
          } as CSSProperties
        }
      >
        {posed}
      </g>
    ) : (
      posed
    );
  const shown = it.t !== undefined && !SELF_TIMED.test(it.who) ? <g {...fa('e-show', at(it.t))}>{moved}</g> : moved;
  const hidden = it.h !== undefined && it.who !== 'ossa' ? <g {...fa('e-hide', at(it.h))}>{shown}</g> : shown;
  return <g transform={`translate(${it.x} ${y})`}>{hidden}</g>;
}

export function Cast({ spec, ground = 196 }: { spec: string; ground?: number }) {
  const items = parseCast(spec);
  return (
    <g className="cast">
      <defs>
        <radialGradient id="cast-glow">
          <stop offset="0" stopColor="#fff6d8" stopOpacity="0.75" />
          <stop offset="1" stopColor="#fff6d8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="cast-fire">
          <stop offset="0" stopColor="#ffb347" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cast-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4fa3bf" />
          <stop offset="0.5" stopColor="#1f5f86" />
          <stop offset="1" stopColor="#0f3352" />
        </linearGradient>
        <linearGradient id="cast-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff6d8" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fff6d8" stopOpacity="0.05" />
        </linearGradient>
      </defs>
      {items.map((it, i) => (
        <Actor key={i} it={it} ground={ground} idx={i} />
      ))}
    </g>
  );
}
