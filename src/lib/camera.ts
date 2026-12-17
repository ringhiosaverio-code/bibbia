import { GROUND, LOOKS, POSES, SELF_TIMED, THINGS, parseCast } from '@/components/Figures';
import { SCENE_LIGHT } from '@/components/sceneLight';
import { VIDEO_CAMERA } from '@/content/videoCamera';
import { castOf } from '@/lib/sceneCast';
import type { VideoStory } from '@/types/content';

/**
 * Regia dei video-racconti: per ogni scena un'inquadratura che si muove nel tempo (carrellata, avvicinamento,
 * panoramica dall'alto, inquadratura a due...), calcolata dalle posizioni dei personaggi della scena.
 *
 * Le scene sono disegni vettoriali 400×220: la "camera" sceglie quale parte del disegno mostrare (viewBox),
 * quindi anche i primi piani restano nitidi. Tutto è deterministico (stesso tempo → stessa inquadratura),
 * così il video nell'app e il file MP4 scaricabile sono identici.
 *
 * Regia scritta a mano (src/content/videoCamera.ts) oppure automatica:
 *  - "wide"                  campo lungo, lieve avvicinamento
 *  - "crane [chi…]"          dall'alto (cielo) verso la scena o i personaggi
 *  - "push chi full>medium"  avvicinamento (taglie: wide, full, medium, close)
 *  - "pull chi medium"       allontanamento fino al campo lungo
 *  - "track chi full"        carrellata che segue chi cammina o corre
 *  - "two a b"               inquadratura a due
 *  - "group [chi…]"          gruppo, con panoramica laterale lenta
 *  - "tilt chi"              dai piedi alla testa (statura, es. Golia)
 *  - "on chi medium"         inquadratura ferma (solo il lieve respiro della camera)
 *  - "light"                 verso la luce della scena
 *  - "pan l" / "pan r"       panoramica sul paesaggio
 * Più movimenti nella stessa scena: separati da virgola, ciascuno con la frazione della scena in cui finisce
 * ("track davide full @.45, push golia full>medium @.62, pull golia full"). Ogni movimento parte da dove
 * è finito il precedente.
 */

export type Size = 'wide' | 'full' | 'medium' | 'close';
export interface Frame {
  /** centro dell'inquadratura (unità del disegno) */
  x: number;
  y: number;
  /** ingrandimento: 1 = tutto il disegno */
  z: number;
}

export const SCENE_W = 400;
export const SCENE_H = 220;
/** larghezza visibile a ingrandimento 1 in un riquadro 16:9 */
export const VIEW_W = (SCENE_H * 16) / 9;
export const Z_MAX = 4.6;

type Ease = 'inout' | 'out' | 'linear';

interface Subject {
  who: string;
  pose: string;
  pose2?: string;
  at2?: number;
  x0: number;
  x1: number;
  /** frazioni della scena in cui inizia e finisce lo spostamento */
  m0: number;
  m1: number;
  ground: number;
  /** altezza e larghezza (unità del disegno, già in scala) */
  h: number;
  w: number;
  /** altezza della testa sopra i piedi */
  head: number;
  /** guarda verso destra */
  right: boolean;
  thing: boolean;
  /** frazioni della scena in cui compare e scompare (opzioni t e h della regia) */
  v0: number;
  v1: number;
}

interface Track {
  s: Subject;
  z: number;
  /** spazio davanti a chi si muove (unità del disegno) */
  lead: number;
  y: number;
}

interface Seg {
  end: number;
  from: Frame;
  to: Frame;
  ease: Ease;
  track?: Track;
}

export interface Plan {
  /** regia usata (per i test e per il debug) */
  spec: string;
  segs: Seg[];
  /** personaggio principale della scena, se c'è */
  hero?: string;
  size: Size;
}

/* ------------------------------------------------------------------ geometria */

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export function clampFrame(f: Frame): Frame {
  const z = clamp(f.z, 1, Z_MAX);
  const w = VIEW_W / z;
  const h = SCENE_H / z;
  return { z, x: clamp(f.x, w / 2, SCENE_W - w / 2), y: clamp(f.y, h / 2, SCENE_H - h / 2) };
}

/** viewBox SVG dell'inquadratura */
export function viewBoxOf(f: Frame): string {
  const w = VIEW_W / f.z;
  const h = SCENE_H / f.z;
  return `${(f.x - w / 2).toFixed(2)} ${(f.y - h / 2).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)}`;
}

/** posizione di un punto del disegno nel riquadro (0-1) */
export function project(f: Frame, x: number, y: number): [number, number] {
  return [(x - f.x) / (VIEW_W / f.z) + 0.5, (y - f.y) / (SCENE_H / f.z) + 0.5];
}

// curva "ease-in-out" dei CSS (0.42, 0, 0.58, 1), la stessa degli spostamenti dei personaggi
function cssEaseInOut(p: number): number {
  if (p <= 0) return 0;
  if (p >= 1) return 1;
  const bx = (t: number) => 3 * (1 - t) * (1 - t) * t * 0.42 + 3 * (1 - t) * t * t * 0.58 + t * t * t;
  const by = (t: number) => 3 * (1 - t) * t * t + t * t * t;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 26; i++) {
    const mid = (lo + hi) / 2;
    if (bx(mid) < p) lo = mid;
    else hi = mid;
  }
  return by((lo + hi) / 2);
}

const EASE: Record<Ease, (k: number) => number> = {
  inout: (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
  out: (k) => 1 - Math.pow(1 - k, 3),
  linear: (k) => k,
};

/* ------------------------------------------------------------- personaggi */

type Base = 'up' | 'kneel' | 'sit' | 'chair' | 'lie' | 'face' | 'bow';
const BASE_H: Record<Base, number> = { up: 64, kneel: 54, sit: 47, chair: 52, lie: 16, face: 14, bow: 36 };
const BASE_W: Record<Base, number> = { up: 24, kneel: 30, sit: 34, chair: 32, lie: 62, face: 62, bow: 40 };
const HEAD: Record<Base, number> = { up: 54, kneel: 47, sit: 40, chair: 46, lie: 8, face: 6, bow: 22 };
const ARMS_UP = /^(raise|praise|dance|kneelraise|sitraise|swim|sink|fear|bless|call)$/;
const MOVING = /^(walk|run|limp|carrywalk|holdwalk|march|swim)$/;
/** oggetti grandi che contano nell'inquadratura (gli altri oggetti sono dettagli) */
const BIG_THINGS: Record<string, [number, number]> = {
  barca: [70, 34],
  nave: [110, 70],
  arcanoe: [150, 74],
  carro: [56, 44],
  altare: [34, 22],
  mura: [140, 80],
  muro: [70, 50],
  porta: [40, 60],
  pietratomba: [34, 34],
  leone: [34, 22],
};

/** quanto di [a, b] un personaggio resta in scena */
const shownIn = (s: Subject, a: number, b: number) => Math.min(b, s.v1) - Math.max(a, s.v0);
/** i personaggi visibili almeno un poco tra le frazioni a e b */
const visibleIn = (subs: Subject[], a: number, b: number) => {
  const v = subs.filter((s) => shownIn(s, a, b) > 0.02);
  return v.length ? v : subs;
};

function subjectsOf(spec: string | undefined, ground: number): Subject[] {
  if (!spec) return [];
  const out: Subject[] = [];
  for (const it of parseCast(spec)) {
    const thing = it.who in THINGS;
    if (thing && !BIG_THINGS[it.who]) continue;
    const pose = POSES[it.pose];
    const base = (pose?.base ?? 'up') as Base;
    const lookS = LOOKS[it.who]?.s ?? 1;
    const S = it.s * (thing ? 1 : lookS);
    const moving = it.x2 !== undefined && it.x2 !== it.x;
    const late = !!it.pose2 && MOVING.test(it.pose2) && !MOVING.test(it.pose);
    const m1 = it.pose2 && it.at2 !== undefined && !late ? it.at2 : 1;
    const m0 = late ? it.at2! : (it.t ?? 0);
    let h = thing ? BIG_THINGS[it.who][1] * S : BASE_H[base] * S + (ARMS_UP.test(it.pose) ? 12 * S : 0);
    let w = thing ? BIG_THINGS[it.who][0] * S : BASE_W[base] * S;
    if (it.who === 'folla') {
      w = (it.n ?? 5) * 15 * S;
      h = BASE_H.up * S;
    }
    out.push({
      who: it.who,
      pose: it.pose,
      pose2: it.pose2,
      at2: it.at2,
      x0: it.x,
      x1: moving ? it.x2! : it.x,
      m0,
      m1: Math.max(m0 + 0.05, m1),
      ground: it.y ?? ground,
      h,
      w,
      head: thing ? h * 0.7 : HEAD[base] * S,
      right: moving ? it.x2! > it.x !== it.flip : !it.flip,
      thing,
      v0: it.t !== undefined && !SELF_TIMED.test(it.who) ? it.t : 0,
      v1: it.h ?? 1,
    });
  }
  return out;
}

/** posizione orizzontale di un personaggio alla frazione u della scena (come l'animazione CSS e-move) */
function xAt(s: Subject, u: number): number {
  if (s.x1 === s.x0) return s.x0;
  return lerp(s.x0, s.x1, cssEaseInOut((u - s.m0) / (s.m1 - s.m0)));
}

/** inquadratura di un riquadro: [x0, x1] × [top, bottom]; i piedi verso il basso del quadro */
function fitBox(x0: number, x1: number, top: number, bottom: number, fill = 0.7): Frame {
  const visW = Math.max((x1 - x0) / fill, 46);
  const visH = Math.max((bottom - top) / (fill * 0.92), 34);
  const z = clamp(Math.min(VIEW_W / visW, SCENE_H / visH), 1, Z_MAX);
  const h = SCENE_H / z;
  return clampFrame({ x: (x0 + x1) / 2, y: bottom - 0.26 * h, z });
}

function frameOn(s: Subject, size: Size, x = s.x0): Frame {
  if (size === 'wide') return clampFrame({ x: SCENE_W / 2, y: SCENE_H / 2, z: 1.04 });
  const top = s.ground - s.h;
  // spazio davanti allo sguardo: il personaggio sta un po' dalla parte opposta
  const look = s.right ? 1 : -1;
  if (size === 'full') {
    const f = fitBox(x - s.w / 2, x + s.w / 2, top, s.ground, 0.52);
    return clampFrame({ ...f, x: x + look * 0.12 * (VIEW_W / f.z) });
  }
  const visH = size === 'medium' ? s.h * 1.08 : s.h * 0.66;
  const z = clamp(SCENE_H / visH, 1, Z_MAX);
  const h = SCENE_H / z;
  const headAbs = s.ground - s.head;
  const y = headAbs + (size === 'medium' ? 0.2 : 0.1) * h;
  return clampFrame({ x: x + look * 0.14 * (VIEW_W / z), y, z });
}

function frameGroup(subs: Subject[], u0 = 0, u1 = 1): Frame {
  if (!subs.length) return clampFrame({ x: SCENE_W / 2, y: SCENE_H / 2, z: 1.06 });
  let x0 = Infinity;
  let x1 = -Infinity;
  let top = Infinity;
  let bottom = -Infinity;
  for (const s of subs) {
    for (const u of [u0, u1]) {
      const x = xAt(s, u);
      x0 = Math.min(x0, x - s.w / 2);
      x1 = Math.max(x1, x + s.w / 2);
    }
    top = Math.min(top, s.ground - s.h);
    bottom = Math.max(bottom, s.ground);
  }
  return fitBox(x0, x1, top, bottom, 0.74);
}

const zoomed = (f: Frame, k: number): Frame => clampFrame({ ...f, z: f.z * k });

/* ---------------------------------------------------------------- regia */

const ACTIVE =
  /^(talk|shout|call|point|stretch|reach|touch|give|bless|raise|praise|dance|pray|weep|fear|sling|throw|fight|run|walk|limp|carrywalk|holdwalk|beg|kneel|kneelraise|kneelweep|sad|sitweep|sitbeg|sitraise|sitpray|sittalk|thronetalk|thronepoint|tabletalk|pour|build|work|glean|thresh|swim|sink|bow|prostrate|fallen)$/;
const INTIMATE = /^(pray|weep|kneel|kneelweep|sad|sitweep|sitpray|beg|bow|prostrate|kneelraise|sitbeg)$/;
const EVENT = /^(fallen|kneel|kneelraise|kneelweep|bow|prostrate|praise|raise|weep|lie|sleep|sink|swim|sling|throw|pour|bless|hug|touch)$/;

const plain = (t: string) =>
  t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/** personaggio principale: il primo nominato nel testo della scena, altrimenti chi si muove o agisce */
function pickHero(subs: Subject[], text: string, prevHero?: string): Subject | undefined {
  const people = subs.filter((s) => !s.thing && s.who !== 'folla');
  if (!people.length) return subs.find((s) => !s.thing);
  const t = plain(text);
  let best: Subject | undefined;
  let bestAt = Infinity;
  for (const s of people) {
    const name = s.who.replace(/\d+$/, '');
    const m = new RegExp(`\\b${name}\\b`).exec(t);
    if (m && m.index < bestAt) {
      bestAt = m.index;
      best = s;
    }
  }
  if (best) return best;
  if (prevHero) {
    const same = people.find((s) => s.who === prevHero);
    if (same) return same;
  }
  return people.find((s) => s.x1 !== s.x0) ?? people.find((s) => ACTIVE.test(s.pose)) ?? people[0];
}

function lightFrame(scene: string, z: number): Frame {
  const L = SCENE_LIGHT[scene as keyof typeof SCENE_LIGHT];
  const lx = L ? L.x : SCENE_W / 2;
  const ly = L ? L.y : SCENE_H / 2;
  return clampFrame({ x: lerp(SCENE_W / 2, lx, 0.65), y: lerp(SCENE_H / 2, ly, 0.5), z });
}

/**
 * Il personaggio `who` da inquadrare tra le frazioni a e b: se nella regia compare più volte (per esempio
 * prima fermo e poi, da un certo momento, in corsa) si sceglie quello in scena più a lungo in quel tratto;
 * per le carrellate, quello che si muove.
 */
function find(subs: Subject[], who: string, a = 0, b = 1, moving = false): Subject | undefined {
  let best: Subject | undefined;
  let score = -Infinity;
  for (const s of subs) {
    if (s.who !== who) continue;
    const sc = shownIn(s, a, b) + (moving && s.x1 !== s.x0 && shownIn(s, a, b) > 0 ? 1 : 0);
    if (sc > score) {
      best = s;
      score = sc;
    }
  }
  return best;
}

/** regia automatica di una scena, scritta nella stessa forma di quella a mano */
export function autoSpec(video: VideoStory, i: number, prev?: { spec: string; hero?: string; size: Size }): string {
  const sc = video.scenes[i];
  const subs = subjectsOf(castOf(video, i), GROUND[sc.scene] ?? 198);
  const people = subs.filter((s) => !s.thing);
  const text = sc.text ?? '';
  const hero = pickHero(subs, text, prev?.hero);
  const alt = i % 2 ? 'l' : 'r';
  // inquadratura a due: due personaggi diversi (lo stesso nome può comparire due volte, prima e dopo un cambio)
  const names = [...new Set(people.map((s) => s.who))];
  const pair = names.length > 1 ? `${names[0]} ${names[1]}` : null;

  if (sc.kind === 'prayer' || (!people.length && (sc.kind === 'message' || sc.kind === 'word'))) return sc.kind === 'message' ? `pan ${alt}` : 'light';
  if (!people.length) return i === 0 ? 'crane' : `pan ${alt}`;
  const h = hero!;
  if (i === 0) return people.length > 1 ? 'crane' : `crane ${h.who}`;

  const mover = people.filter((s) => Math.abs(s.x1 - s.x0) > 50).sort((a, b) => Math.abs(b.x1 - b.x0) - Math.abs(a.x1 - a.x0))[0];
  const tall = people.find((s) => s.h > 90 && (s.pose === 'shout' || s.pose === 'stand' || s.pose === 'talk'));

  const heroMoves = Math.abs(h.x1 - h.x0) > 20;
  if ((sc.kind === 'word' || sc.kind === 'message') && heroMoves) return `track ${h.who} full`;
  if (sc.kind === 'word') {
    // la Parola: avvicinamento lento e calmo su chi ascolta o parla, o verso la luce
    if (subs.some((s) => s.who === 'luce') || INTIMATE.test(h.pose)) return `push ${h.who} full>medium`;
    return pair && (prev?.size === 'medium' || prev?.size === 'close') ? `two ${pair}` : `push ${h.who} full>medium`;
  }
  if (sc.kind === 'message') return `push ${h.who} full>medium`;

  // racconto
  if (mover) {
    const evt = mover.pose2 && EVENT.test(mover.pose2) && mover.at2 !== undefined;
    return evt ? `track ${mover.who} full @${(mover.m1 + 0.02).toFixed(2)}, push ${mover.who} full>medium` : `track ${mover.who} full`;
  }
  if (tall && tall !== h && people.length <= 4) return `tilt ${tall.who} @.55, group`;
  if (tall && tall === h) return 'tilt ' + h.who;
  if (h.pose2 && EVENT.test(h.pose2) && h.at2 !== undefined && h.at2 > 0.25 && h.at2 < 0.85) {
    return `push ${h.who} full>medium @${(h.at2 - 0.04).toFixed(2)}, pull ${h.who} medium`;
  }
  if (people.length === 1 || (INTIMATE.test(h.pose) && people.length <= 3)) {
    const fromSize = prev?.size === 'medium' ? 'full' : 'full';
    return INTIMATE.test(h.pose) ? `push ${h.who} ${fromSize}>close` : `push ${h.who} ${fromSize}>medium`;
  }
  if (people.length === 2) return prev?.spec.startsWith('two') || !pair ? `push ${h.who} full>medium` : `two ${pair}`;
  return prev?.spec.startsWith('group') ? `push ${h.who} full>medium` : 'group';
}

const SIZE_OF = (spec: string): Size => {
  const last = spec.split(',').pop()!.trim();
  if (/^(wide|crane|group|pan|light|pull)/.test(last)) return 'wide';
  const m = /(full|medium|close)\s*(?:@[\d.]+)?$/.exec(last);
  if (m) return m[1] as Size;
  return last.startsWith('two') ? 'full' : 'medium';
};

function parseSize(tok: string | undefined, def: Size): [Size, Size] {
  if (!tok) return [def, def];
  const [a, b] = tok.split('>');
  const ok = (v: string | undefined): v is Size => v === 'wide' || v === 'full' || v === 'medium' || v === 'close';
  if (!ok(a) || (b !== undefined && !ok(b))) throw new Error(`regia: taglia "${tok}" non valida`);
  return [a, b ?? a];
}

/** traduce la regia (scritta o automatica) in movimenti di camera */
export function buildPlan(spec: string, video: VideoStory, i: number, dur: number, heroHint?: string): Plan {
  const sc = video.scenes[i];
  const subs = subjectsOf(castOf(video, i), GROUND[sc.scene] ?? 198);
  const segs: Seg[] = [];
  const parts = spec.split(',').map((p) => p.trim()).filter(Boolean);
  let start = 0;
  let prevEnd: Frame | null = null;
  let hero: string | undefined = heroHint;
  parts.forEach((part, k) => {
    const m = /^(.*?)(?:\s*@\s*([\d.]+))?$/.exec(part)!;
    const toks = m[1].trim().split(/\s+/);
    const end = k === parts.length - 1 ? 1 : clamp(Number(m[2] ?? (start + 1) / 2), start + 0.05, 0.98);
    if (m[2] === undefined && k < parts.length - 1) throw new Error(`regia: manca "@fine" in "${part}"`);
    const verb = toks[0];
    const who = (n: number) => {
      const s = find(subs, toks[n], start, end, verb === 'track');
      if (!s) throw new Error(`regia: "${toks[n]}" non è nella scena ${i} di ${video.id}`);
      return s;
    };
    let from: Frame;
    let to: Frame;
    let ease: Ease = 'inout';
    let track: Track | undefined;
    switch (verb) {
      case 'wide':
        from = clampFrame({ x: SCENE_W / 2, y: SCENE_H / 2, z: 1.02 });
        to = clampFrame({ x: SCENE_W / 2, y: SCENE_H * 0.56, z: 1.12 });
        break;
      case 'crane': {
        const targets = toks.length > 1 ? toks.slice(1).map((_, n) => who(n + 1)) : visibleIn(subs, start, end).filter((s) => !s.thing);
        to = targets.length ? zoomed(frameGroup(targets), 0.9) : clampFrame({ x: SCENE_W / 2, y: SCENE_H, z: 1.12 });
        if (to.z < 1.12) to = clampFrame({ ...to, z: 1.12, y: SCENE_H });
        from = clampFrame({ x: lerp(SCENE_W / 2, to.x, 0.4), y: 0, z: Math.max(1.75, to.z * 1.2) });
        ease = 'inout';
        if (targets[0]) hero = targets[0].who;
        break;
      }
      case 'push':
      case 'on': {
        const s = who(1);
        const [a, b] = parseSize(toks[2], verb === 'on' ? 'medium' : 'full');
        from = frameOn(s, a, xAt(s, start));
        to = verb === 'on' ? zoomed(frameOn(s, a, xAt(s, end)), 1.03) : frameOn(s, verb === 'push' && toks[2] && !toks[2].includes('>') ? a : b, xAt(s, end));
        if (verb === 'push' && a === b) from = zoomed(to, 0.86);
        hero = s.who;
        break;
      }
      case 'pull': {
        const s = who(1);
        const [a] = parseSize(toks[2], 'medium');
        from = frameOn(s, a, xAt(s, start));
        const vis = visibleIn(subs, end - 0.01, end);
        to = frameGroup(vis.filter((x) => !x.thing).length ? vis : [s], end, end);
        to = zoomed(to, 0.82);
        hero = s.who;
        break;
      }
      case 'track': {
        const s = who(1);
        const [a] = parseSize(toks[2], 'full');
        const base = frameOn(s, a, xAt(s, start));
        const dir = s.x1 >= s.x0 ? 1 : -1;
        track = { s, z: base.z, lead: dir * 0.16 * (VIEW_W / base.z), y: base.y };
        from = clampFrame({ x: xAt(s, start) + track.lead, y: base.y, z: base.z });
        to = clampFrame({ x: xAt(s, end) + track.lead, y: base.y, z: base.z });
        hero = s.who;
        break;
      }
      case 'two': {
        const a = who(1);
        const b = who(2);
        const f = frameGroup([a, b], start, end);
        from = zoomed(f, 0.95);
        to = zoomed(f, 1.06);
        hero = hero ?? a.who;
        break;
      }
      case 'group': {
        const g = toks.length > 1 ? toks.slice(1).map((_, n) => who(n + 1)) : visibleIn(subs, start, end);
        const f = frameGroup(g, start, end);
        const w = VIEW_W / f.z;
        const dir = i % 2 ? -1 : 1;
        from = clampFrame({ ...f, x: f.x - dir * 0.07 * w, z: f.z * 1.04 });
        to = clampFrame({ ...f, x: f.x + dir * 0.07 * w, z: f.z * 1.04 });
        if (Math.abs(from.x - to.x) < 4) {
          from = zoomed(f, 0.96);
          to = zoomed(f, 1.05);
        }
        ease = 'linear';
        break;
      }
      case 'tilt': {
        const s = who(1);
        const z = clamp(SCENE_H / (s.h * 0.82), 1, Z_MAX);
        const h = SCENE_H / z;
        const x = s.x0 + (s.right ? 1 : -1) * 0.1 * (VIEW_W / z);
        from = clampFrame({ x, y: s.ground - 0.3 * h, z });
        to = clampFrame({ x, y: s.ground - s.head + 0.24 * h, z: z * 1.06 });
        hero = hero ?? s.who;
        break;
      }
      case 'light':
        from = lightFrame(sc.scene, 1.04);
        to = lightFrame(sc.scene, 1.34);
        break;
      case 'pan': {
        const dir = toks[1] === 'l' ? -1 : 1;
        const z = 1.22;
        const w = VIEW_W / z;
        from = clampFrame({ x: SCENE_W / 2 - dir * (SCENE_W - w) * 0.45, y: SCENE_H * 0.55, z });
        to = clampFrame({ x: SCENE_W / 2 + dir * (SCENE_W - w) * 0.45, y: SCENE_H * 0.55, z: z * 1.04 });
        ease = 'linear';
        break;
      }
      default:
        throw new Error(`regia: movimento "${verb}" sconosciuto in "${part}" (${video.id}, scena ${i})`);
    }
    // dal secondo movimento si parte da dove si era arrivati
    if (prevEnd && verb !== 'track') from = prevEnd;
    segs.push({ end, from, to, ease, track });
    prevEnd = track ? clampFrame({ x: xAt(track.s, end) + track.lead, y: track.y, z: track.z }) : to;
    start = end;
  });
  void dur;
  return { spec, segs, hero, size: SIZE_OF(spec) };
}

/** regia di tutte le scene di un video (memorizzata: si calcola una volta sola) */
const cache = new Map<string, Plan[]>();
export function videoPlans(video: VideoStory, durs: number[]): Plan[] {
  const key = `${video.id}|${durs.map((d) => d.toFixed(1)).join(',')}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const manual = VIDEO_CAMERA[video.id] ?? {};
  const plans: Plan[] = [];
  video.scenes.forEach((_, i) => {
    const prev = plans[i - 1];
    const spec = manual[i] ?? autoSpec(video, i, prev ? { spec: prev.spec, hero: prev.hero, size: prev.size } : undefined);
    plans.push(buildPlan(spec, video, i, durs[i] ?? 10, prev?.hero));
  });
  cache.set(key, plans);
  return plans;
}

/**
 * Inquadratura al tempo `sec` della scena (durata `dur`).
 * `soft`: movimenti ridotti (racconto illustrato); `still`: inquadratura ferma (movimento ridotto del sistema).
 */
export function frameAt(plan: Plan, sec: number, dur: number, style: 'cine' | 'soft' | 'still' = 'cine'): Frame {
  const u = clamp(dur > 0 ? sec / dur : 0, 0, 1);
  if (style === 'still') return middle(plan);
  let s0 = 0;
  let seg = plan.segs[plan.segs.length - 1];
  for (const s of plan.segs) {
    if (u <= s.end + 1e-9) {
      seg = s;
      break;
    }
    s0 = s.end;
  }
  const k = clamp((u - s0) / Math.max(1e-6, seg.end - s0), 0, 1);
  let f: Frame;
  if (seg.track) {
    const t = seg.track;
    const x = xAt(t.s, u) + t.lead;
    const tracked = { x, y: t.y, z: t.z };
    // all'inizio della carrellata la camera raggiunge con dolcezza chi si muove
    const blend = EASE.inout(clamp(k / 0.18, 0, 1));
    f = {
      x: lerp(seg.from.x, tracked.x, blend),
      y: lerp(seg.from.y, tracked.y, blend),
      z: lerp(seg.from.z, tracked.z, blend),
    };
  } else {
    const e = EASE[seg.ease](k);
    // lo zoom si interpola in scala logaritmica (velocità costante percepita)
    f = { x: lerp(seg.from.x, seg.to.x, e), y: lerp(seg.from.y, seg.to.y, e), z: Math.exp(lerp(Math.log(seg.from.z), Math.log(seg.to.z), e)) };
  }
  if (style === 'soft') {
    const m = middle(plan);
    f = { x: lerp(m.x, f.x, 0.35), y: lerp(m.y, f.y, 0.35), z: Math.exp(lerp(Math.log(m.z), Math.log(f.z), 0.35)) };
  }
  // respiro della camera (molto lieve, sempre uguale per lo stesso tempo)
  const w = VIEW_W / f.z;
  const h = SCENE_H / f.z;
  f = { x: f.x + Math.sin(sec * 0.83 + 1.3) * w * 0.004, y: f.y + Math.sin(sec * 0.61) * h * 0.004, z: f.z };
  return clampFrame(f);
}

function middle(plan: Plan): Frame {
  const seg = plan.segs[Math.floor((plan.segs.length - 1) / 2)];
  if (seg.track) return clampFrame({ x: (seg.from.x + seg.to.x) / 2, y: seg.track.y, z: seg.track.z });
  return clampFrame({ x: (seg.from.x + seg.to.x) / 2, y: (seg.from.y + seg.to.y) / 2, z: Math.sqrt(seg.from.z * seg.to.z) });
}

/** per i test: posizione di chi viene seguito in una carrellata */
export function trackedX(seg: Plan['segs'][number], u: number): number | null {
  return seg.track ? xAt(seg.track.s, u) : null;
}

/**
 * Per i test: i momenti importanti di una scena (cambio di posa, entrata in scena) con la posizione
 * di chi li compie, per controllare che la camera li inquadri.
 */
export function sceneEvents(video: VideoStory, i: number) {
  const out: { who: string; what: string; u: number; x: number; top: number; bottom: number }[] = [];
  for (const s of subjectsOf(castOf(video, i), GROUND[video.scenes[i].scene] ?? 198)) {
    const at = (u: number, what: string) => out.push({ who: s.who, what, u, x: xAt(s, u), top: s.ground - s.h, bottom: s.ground });
    if (s.pose2 && s.at2 !== undefined && s.at2 > s.v0 && s.at2 < s.v1) at(Math.min(s.v1 - 0.01, s.at2 + 0.03), `${s.pose}→${s.pose2}`);
    if (s.v0 > 0.02) at(Math.min(s.v1 - 0.01, s.v0 + 0.05), 'entra');
  }
  return out;
}
