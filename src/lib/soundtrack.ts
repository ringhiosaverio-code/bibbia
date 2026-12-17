import { parseCast } from '@/components/Figures';
import { SCENE_LIGHT } from '@/components/sceneLight';
import { VIDEO_MUSIC } from '@/content/videoCamera';
import { castOf } from '@/lib/sceneCast';
import type { SceneName, VideoStory } from '@/types/content';

/**
 * Colonna sonora dei video-racconti: musica strumentale originale e suoni d'ambiente, generati dall'app
 * con il Web Audio API (nessun file da scaricare, nessuna licenza). Tutto è deterministico: dallo stesso
 * video e dagli stessi tempi nasce la stessa musica, nel lettore e nei file MP4.
 *
 * - Ogni scena ha un'atmosfera (pace, speranza, tensione, tristezza, vittoria, Parola, preghiera, notte,
 *   meraviglia) ricavata dal tipo di scena e da ciò che fanno i personaggi, o scritta a mano (VIDEO_MUSIC).
 * - Strumenti: tappeto d'archi (onde a dente di sega filtrate), basso, arpa, campane, battito grave
 *   (tensione), timpano (vittoria), riverbero.
 * - Ambiente secondo il luogo: vento, onde, pioggia con tuoni, fuoco, grilli, acqua che scorre.
 * - La musica si alza un poco nelle pause tra le scene e resta più bassa mentre la voce racconta.
 */

export type Mood = 'peace' | 'hope' | 'tension' | 'sorrow' | 'triumph' | 'sacred' | 'prayer' | 'night' | 'wonder';
export type Amb = 'wind' | 'waves' | 'rain' | 'fire' | 'night' | 'water';
export const AMBS: Amb[] = ['wind', 'waves', 'rain', 'fire', 'night', 'water'];

export interface Section {
  start: number;
  end: number;
  mood: Mood;
  amb: Partial<Record<Amb, number>>;
}
export type NoteKind = 'pad' | 'bass' | 'pluck' | 'bell' | 'pulse' | 'boom' | 'thunder';
export interface Note {
  t: number;
  d: number;
  kind: NoteKind;
  f: number;
  v: number;
  /** frequenza di taglio del filtro (tappeto) */
  cut?: number;
}
export interface Score {
  duration: number;
  sections: Section[];
  notes: Note[];
  /** momenti in cui la musica si alza (passaggi tra le scene) */
  swells: number[];
}

/* -------------------------------------------------------------- composizione */

interface MoodSpec {
  /** accordi (semitoni dalla tonica) */
  prog: number[][];
  /** secondi per accordo */
  chord: number;
  cut: number;
  pad: number;
  bass: number;
  /** arpa: secondi tra le note (0 = niente) */
  arp: number;
  /** campane: secondi tra le note (0 = niente) */
  bell: number;
  pulse?: boolean;
  boom?: boolean;
}

const MAJ = [0, 4, 7];
const MOODS: Record<Mood, MoodSpec> = {
  peace: { prog: [MAJ, [9, 12, 16], [5, 9, 12], [7, 11, 14]], chord: 6.4, cut: 900, pad: 0.8, bass: 0.6, arp: 1.6, bell: 0 },
  hope: { prog: [MAJ, [7, 11, 14], [9, 12, 16], [5, 9, 12]], chord: 5.2, cut: 1250, pad: 0.85, bass: 0.7, arp: 0.65, bell: 0 },
  tension: { prog: [[0, 3, 7], [8, 12, 15], [5, 8, 12], [7, 11, 14]], chord: 4.4, cut: 650, pad: 0.75, bass: 0.9, arp: 0, bell: 0, pulse: true },
  sorrow: { prog: [[0, 3, 7], [5, 8, 12], [10, 14, 17], [0, 3, 7]], chord: 7.2, cut: 700, pad: 0.7, bass: 0.5, arp: 2.4, bell: 0 },
  triumph: { prog: [MAJ, [5, 9, 12], [7, 11, 14], [0, 4, 7, 12]], chord: 4, cut: 1700, pad: 1, bass: 1, arp: 0.5, bell: 0, boom: true },
  sacred: { prog: [[0, 4, 7, 11], [5, 9, 12, 16], [0, 7, 12, 16], [7, 12, 14]], chord: 7.6, cut: 1100, pad: 0.75, bass: 0.45, arp: 0, bell: 2.6 },
  prayer: { prog: [MAJ, [5, 9, 12], [9, 12, 16], [5, 9, 12]], chord: 8.4, cut: 800, pad: 0.65, bass: 0.4, arp: 0, bell: 4.2 },
  night: { prog: [[0, 3, 7], [10, 14, 17], [8, 12, 15], [10, 14, 17]], chord: 8, cut: 600, pad: 0.6, bass: 0.5, arp: 3.2, bell: 0 },
  wonder: { prog: [MAJ, [10, 14, 17], [5, 9, 12], [0, 4, 7, 11]], chord: 6, cut: 1400, pad: 0.8, bass: 0.55, arp: 0.42, bell: 3.4, boom: true },
};

const TENSE = /^(fear|shout|fight|sink|swim)$/;
const SAD = /^(weep|kneelweep|sitweep|sad|beg|sitbeg|limp)$/;
const GLAD = /^(praise|dance|raise|kneelraise|sitraise|hug)$/;
const DIVINE = /^(luce|gloria|fuococielo|acque|calato)$/;

const TENSE_SETS: SceneName[] = ['storm', 'waves', 'deep', 'lions', 'furnace', 'prison', 'ashes', 'torches', 'courtyard'];

/** atmosfera di una scena (se non è scritta a mano) */
export function sceneMood(video: VideoStory, i: number): Mood {
  const manual = VIDEO_MUSIC[video.id]?.[i];
  if (manual) return manual as Mood;
  const sc = video.scenes[i];
  if (sc.kind === 'word') return 'sacred';
  if (sc.kind === 'prayer') return 'prayer';
  if (sc.kind === 'message') return 'hope';
  const mood = SCENE_LIGHT[sc.scene]?.mood;
  let items: ReturnType<typeof parseCast> = [];
  try {
    items = parseCast(castOf(video, i) ?? '');
  } catch {
    items = [];
  }
  const poses = items.flatMap((it) => [it.pose, it.pose2 ?? '']);
  if (poses.some((p) => TENSE.test(p)) || TENSE_SETS.includes(sc.scene) || mood === 'storm') return 'tension';
  if (poses.some((p) => SAD.test(p))) return 'sorrow';
  if (poses.some((p) => GLAD.test(p))) return 'triumph';
  if (items.some((it) => DIVINE.test(it.who)) || mood === 'holy') return 'wonder';
  if (mood === 'night' || mood === 'deep') return 'night';
  return 'peace';
}

const AMB_OF: Partial<Record<SceneName, Partial<Record<Amb, number>>>> = {
  valley: { wind: 0.9 },
  desert: { wind: 1 },
  mountain: { wind: 0.8 },
  path: { wind: 0.6 },
  broom: { wind: 0.8 },
  egypt: { wind: 0.6 },
  walls: { wind: 0.6 },
  bones: { wind: 1 },
  ruins: { wind: 0.7 },
  moriah: { wind: 0.8 },
  rephidim: { wind: 0.8 },
  jericho: { wind: 0.6 },
  field: { wind: 0.5 },
  flock: { wind: 0.45 },
  cross: { wind: 0.7 },
  tomb: { wind: 0.4 },
  dawn: { wind: 0.4 },
  bush: { wind: 0.5, fire: 0.5 },
  ashes: { wind: 0.7 },
  manna: { wind: 0.4 },
  winepress: { wind: 0.35 },
  sycamore: { wind: 0.35 },
  olive: { wind: 0.3 },
  garden: { wind: 0.25 },
  loaves: { wind: 0.35, waves: 0.3 },
  city: { wind: 0.3 },
  chariots: { wind: 1, fire: 0.7 },
  rainbow: { wind: 0.3 },
  sea: { waves: 0.8, wind: 0.3 },
  shore: { waves: 0.7 },
  waves: { waves: 1, wind: 0.8 },
  redsea: { waves: 1, wind: 0.9 },
  redshore: { waves: 0.5, fire: 0.4 },
  deep: { waves: 0.6 },
  storm: { waves: 1, rain: 1, wind: 0.8 },
  fire: { fire: 0.8 },
  furnace: { fire: 1 },
  torches: { fire: 0.6, night: 0.5 },
  courtyard: { fire: 0.7, night: 0.3 },
  tent: { fire: 0.5, night: 0.6 },
  night: { night: 0.8 },
  shepherds: { night: 0.8, wind: 0.2 },
  gethsemane: { night: 0.9 },
  jabbok: { night: 0.6, water: 0.7 },
  star: { night: 0.6 },
  river: { water: 0.8 },
  pool: { water: 0.6 },
  well: { wind: 0.3 },
  lamp: { fire: 0.15 },
};

// generatore pseudo-casuale con seme (sempre la stessa sequenza)
function rng(seed: number) {
  let s = seed % 2147483647 || 1;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}
const hashStr = (t: string) => {
  let h = 2166136261;
  for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619);
  return Math.abs(h);
};
const midi = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
const fold = (m: number, lo: number, hi: number) => {
  while (m < lo) m += 12;
  while (m > hi) m -= 12;
  return m;
};

/** compone la colonna sonora di un video sui tempi delle scene */
export function composeScore(video: VideoStory, starts: number[], duration: number): Score {
  const r = rng(hashStr(video.id));
  const roots = [50, 48, 51, 53, 55, 46];
  const root = roots[hashStr(video.id) % roots.length];
  const sections: Section[] = video.scenes.map((sc, i) => ({
    start: starts[i],
    end: i + 1 < starts.length ? starts[i + 1] : duration,
    mood: sceneMood(video, i),
    amb: AMB_OF[sc.scene] ?? {},
  }));
  const notes: Note[] = [];
  const step: Partial<Record<Mood, number>> = {};
  sections.forEach((sec, si) => {
    const M = MOODS[sec.mood];
    const prevMood = sections[si - 1]?.mood;
    const len = sec.end - sec.start;
    // gli accordi si dividono la scena in parti uguali, vicine alla durata ideale
    const n = Math.max(1, Math.round(len / M.chord));
    const cd = len / n;
    for (let c = 0; c < n; c++) {
      const k = step[sec.mood] ?? 0;
      step[sec.mood] = k + 1;
      const chord = M.prog[k % M.prog.length];
      const t = sec.start + c * cd;
      const last = si === sections.length - 1 && c === n - 1;
      const d = cd + (last ? 2.5 : 1.4);
      chord.forEach((iv) => notes.push({ t: t - 0.3, d, kind: 'pad', f: midi(fold(root + iv, 53, 70)), v: M.pad, cut: M.cut }));
      notes.push({ t: t - 0.2, d, kind: 'bass', f: midi(fold(root + chord[0], 36, 47)), v: M.bass });
      if (M.arp) {
        const tones = [...chord.map((iv) => fold(root + iv, 64, 76)), fold(root + chord[0], 64, 76) + 12].sort((a, b) => a - b);
        let a = 0;
        for (let x = t + 0.2; x < t + cd - 0.3; x += M.arp) {
          if (r() < 0.18) continue;
          const idx = sec.mood === 'sorrow' || sec.mood === 'night' ? tones.length - 1 - (a % tones.length) : a % tones.length;
          notes.push({ t: x + (r() - 0.5) * 0.04, d: 2.2, kind: 'pluck', f: midi(tones[idx]), v: 0.55 + r() * 0.3 });
          a++;
        }
      }
      if (M.bell) {
        for (let x = t + 0.8 + r() * 1.2; x < t + cd - 0.6; x += M.bell * (0.8 + r() * 0.4)) {
          const iv = chord[Math.floor(r() * chord.length)];
          notes.push({ t: x, d: 4, kind: 'bell', f: midi(fold(root + iv, 76, 88)), v: 0.45 + r() * 0.3 });
        }
      }
    }
    if (M.pulse) {
      for (let x = sec.start + 0.4; x < sec.end - 0.2; x += 0.92) {
        notes.push({ t: x, d: 0.5, kind: 'pulse', f: 58, v: 1 });
        notes.push({ t: x + 0.24, d: 0.5, kind: 'pulse', f: 52, v: 0.65 });
      }
    }
    if (M.boom && prevMood !== sec.mood) notes.push({ t: sec.start + 0.05, d: 2.4, kind: 'boom', f: 72, v: sec.mood === 'wonder' ? 0.55 : 1 });
    // tuoni: poco dopo i lampi della scena (CineFX: un lampo ogni 7,3 s, al 62% del ciclo)
    if (SCENE_LIGHT[video.scenes[si].scene]?.flash) {
      for (let x = sec.start + 7.3 * 0.62 + 1.1; x < sec.end + 2; x += 7.3) notes.push({ t: x, d: 4.5, kind: 'thunder', f: 0, v: 0.8 + r() * 0.2 });
    }
  });
  notes.sort((a, b) => a.t - b.t);
  return { duration, sections, notes, swells: starts.slice(1) };
}

/* ----------------------------------------------------------------- strumenti */

const SR_SEED = 9173;
const buffers = new WeakMap<BaseAudioContext, Record<string, AudioBuffer>>();

/** rumori di base (generati una volta per contesto audio, sempre uguali) */
function bufs(ctx: BaseAudioContext) {
  const hit = buffers.get(ctx);
  if (hit) return hit;
  const sr = ctx.sampleRate;
  const make = (sec: number, ch: number, fill: (data: Float32Array, c: number, r: () => number) => void) => {
    const b = ctx.createBuffer(ch, Math.round(sec * sr), sr);
    for (let c = 0; c < ch; c++) fill(b.getChannelData(c), c, rng(SR_SEED + c * 101 + Math.round(sec * 10)));
    return b;
  };
  const noise = make(4, 2, (d, _c, r) => {
    for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1;
  });
  // crepitio del fuoco: piccoli schiocchi casuali
  const crackle = make(3, 2, (d, _c, r) => {
    let i = 0;
    while (i < d.length) {
      i += Math.floor((r() * 0.06 + 0.004) * sr);
      const amp = Math.pow(r(), 2.2) * 0.9;
      const len = Math.floor((0.002 + r() * 0.01) * sr);
      for (let k = 0; k < len && i + k < d.length; k++) d[i + k] += (r() * 2 - 1) * amp * Math.exp(-k / (len * 0.25));
    }
  });
  // grilli: brevi trilli acuti
  const crickets = make(4.2, 2, (d, c, r) => {
    const f = c ? 4650 : 4320;
    for (let start = (c ? 0.35 : 0.05) + r() * 0.2; start < 4.1; start += 0.82 + r() * 0.3) {
      for (let p = 0; p < 3; p++) {
        const s0 = Math.floor((start + p * 0.055) * sr);
        const len = Math.floor(0.028 * sr);
        for (let k = 0; k < len && s0 + k < d.length; k++) d[s0 + k] += Math.sin((2 * Math.PI * f * k) / sr) * Math.sin((Math.PI * k) / len) * 0.5;
      }
    }
  });
  // riverbero: coda di rumore che si spegne (3 s)
  const ir = make(3, 2, (d, _c, r) => {
    for (let i = 0; i < d.length; i++) d[i] = (r() * 2 - 1) * Math.pow(1 - i / d.length, 2.6) * (i < sr * 0.012 ? i / (sr * 0.012) : 1);
  });
  const out = { noise, crackle, crickets, ir };
  buffers.set(ctx, out);
  return out;
}

/** collegamenti principali: musica (con riverbero), ambiente e livello generale */
export interface Mixer {
  ctx: BaseAudioContext;
  out: GainNode;
  music: GainNode;
  amb: GainNode;
  /** ingresso della musica (prima del riverbero) */
  musicIn: GainNode;
  /** alzate della musica tra le scene */
  swell: GainNode;
  nodes: AudioScheduledSourceNode[];
}

/** livelli di base: musica circa 16 dB sotto la voce, ambiente ancora più basso */
export const MUSIC_LEVEL = 0.26;
export const AMB_LEVEL = 0.5;

export function makeMixer(ctx: BaseAudioContext, dest: AudioNode): Mixer {
  const out = ctx.createGain();
  out.connect(dest);
  const music = ctx.createGain();
  music.connect(out);
  const amb = ctx.createGain();
  amb.connect(out);
  const swell = ctx.createGain();
  swell.connect(music);
  const musicIn = ctx.createGain();
  const dry = ctx.createGain();
  dry.gain.value = 0.78;
  const wet = ctx.createGain();
  wet.gain.value = 0.5;
  const verb = ctx.createConvolver();
  verb.buffer = bufs(ctx).ir;
  musicIn.connect(dry).connect(swell);
  musicIn.connect(verb).connect(wet).connect(swell);
  return { ctx, out, music, amb, musicIn, swell, nodes: [] };
}

function env(g: AudioParam, t: number, d: number, peak: number, a: number, r: number, from: number) {
  // `from` > 0: la nota era già iniziata (dopo un salto nel video): entra con una breve dissolvenza
  const start = t + from;
  if (from > 0) {
    g.setValueAtTime(0, start);
    g.linearRampToValueAtTime(peak, start + 0.35);
  } else {
    g.setValueAtTime(0, t);
    g.linearRampToValueAtTime(peak, t + a);
  }
  g.setValueAtTime(peak, Math.max(start + 0.36, t + d - r));
  g.linearRampToValueAtTime(0, t + d);
}

/** suona una nota della partitura al tempo `at` del contesto audio (`from` = secondi già trascorsi della nota) */
export function playNote(m: Mixer, n: Note, at: number, from = 0) {
  const { ctx } = m;
  const t = at - from;
  const end = t + n.d;
  const startAt = Math.max(at, t);
  const osc = (type: OscillatorType, f: number) => {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = f;
    m.nodes.push(o);
    return o;
  };
  const go = (o: AudioScheduledSourceNode) => {
    o.start(startAt);
    o.stop(end + 0.05);
  };
  switch (n.kind) {
    case 'pad': {
      const g = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = n.cut ?? 900;
      lp.Q.value = 0.4;
      env(g.gain, t, n.d, 0.034 * n.v, 1.7, 2.2, from);
      lp.connect(g).connect(m.musicIn);
      for (const cents of [-7, 6]) {
        const o = osc('sawtooth', n.f * Math.pow(2, cents / 1200));
        o.connect(lp);
        go(o);
      }
      break;
    }
    case 'bass': {
      const g = ctx.createGain();
      env(g.gain, t, n.d, 0.05 * n.v, 1.3, 2, from);
      g.connect(m.musicIn);
      const o = osc('sine', n.f);
      o.connect(g);
      go(o);
      const o2 = osc('triangle', n.f * 2);
      const g2 = ctx.createGain();
      g2.gain.value = 0.25;
      o2.connect(g2).connect(g);
      go(o2);
      break;
    }
    case 'pluck': {
      if (from > 0.05) return;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.05 * n.v, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0008, t + n.d);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 3200;
      lp.connect(g).connect(m.musicIn);
      const o = osc('triangle', n.f);
      o.connect(lp);
      go(o);
      const h = osc('sine', n.f * 2);
      const hg = ctx.createGain();
      hg.gain.setValueAtTime(0.35, t);
      hg.gain.exponentialRampToValueAtTime(0.001, t + n.d * 0.45);
      h.connect(hg).connect(lp);
      go(h);
      break;
    }
    case 'bell': {
      if (from > 0.05) return;
      [
        [1, 1, 1],
        [2.76, 0.38, 0.5],
        [5.4, 0.16, 0.26],
      ].forEach(([ratio, amp, dec]) => {
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.022 * n.v * amp, t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0005, t + n.d * dec);
        g.connect(m.musicIn);
        const o = osc('sine', n.f * ratio);
        o.connect(g);
        o.start(startAt);
        o.stop(t + n.d * dec + 0.05);
      });
      break;
    }
    case 'pulse': {
      if (from > 0.05) return;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.15 * n.v, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      g.connect(m.musicIn);
      const o = osc('sine', n.f);
      o.frequency.setValueAtTime(n.f * 1.5, t);
      o.frequency.exponentialRampToValueAtTime(n.f, t + 0.08);
      o.connect(g);
      go(o);
      break;
    }
    case 'boom': {
      if (from > 0.05) return;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.28 * n.v, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + n.d);
      g.connect(m.musicIn);
      const o = osc('sine', n.f);
      o.frequency.setValueAtTime(n.f, t);
      o.frequency.exponentialRampToValueAtTime(n.f * 0.55, t + 0.9);
      o.connect(g);
      go(o);
      const nz = ctx.createBufferSource();
      nz.buffer = bufs(ctx).noise;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 260;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.5 * n.v, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 1.1);
      nz.connect(lp).connect(ng).connect(m.musicIn);
      m.nodes.push(nz);
      go(nz);
      break;
    }
    case 'thunder': {
      if (from > 0.5) return;
      const nz = ctx.createBufferSource();
      nz.buffer = bufs(ctx).noise;
      nz.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(420, t);
      lp.frequency.exponentialRampToValueAtTime(120, t + n.d);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.9 * n.v, t + 0.25);
      g.gain.setValueAtTime(0.9 * n.v, t + 0.5);
      g.gain.linearRampToValueAtTime(0.45 * n.v, t + 0.9);
      g.gain.linearRampToValueAtTime(0.7 * n.v, t + 1.4);
      g.gain.exponentialRampToValueAtTime(0.001, t + n.d);
      nz.connect(lp).connect(g).connect(m.amb);
      m.nodes.push(nz);
      go(nz);
      break;
    }
  }
}

/** suoni d'ambiente continui: livello di ogni tipo automatizzato scena per scena */
export function startAmbient(m: Mixer, score: Score, t0: number, at: number) {
  const { ctx } = m;
  const B = bufs(ctx);
  const used = AMBS.filter((a) => score.sections.some((s) => (s.amb[a] ?? 0) > 0));
  const loop = (buf: AudioBuffer, offset = 0) => {
    const s = ctx.createBufferSource();
    s.buffer = buf;
    s.loop = true;
    s.start(at, offset % buf.duration);
    m.nodes.push(s);
    return s;
  };
  const lfo = (freq: number, depth: number, target: AudioParam) => {
    const o = ctx.createOscillator();
    o.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.value = depth;
    o.connect(g).connect(target);
    o.start(at);
    m.nodes.push(o);
  };
  const filt = (type: BiquadFilterType, f: number, q = 0.7) => {
    const b = ctx.createBiquadFilter();
    b.type = type;
    b.frequency.value = f;
    b.Q.value = q;
    return b;
  };
  for (const a of used) {
    const level = ctx.createGain();
    level.connect(m.amb);
    // livello per scena, con dissolvenze di 1,6 s ai passaggi
    const lv = (s: Section) => (s.amb[a] ?? 0) * AMB_GAIN[a];
    const cur = score.sections.find((s) => t0 >= s.start && t0 < s.end) ?? score.sections[0];
    level.gain.setValueAtTime(0, at);
    level.gain.linearRampToValueAtTime(lv(cur), at + 0.6);
    let prev = lv(cur);
    for (const s of score.sections) {
      if (s.start <= t0) continue;
      const v = lv(s);
      if (v === prev) continue;
      const when = at + (s.start - t0);
      level.gain.setValueAtTime(prev, Math.max(at + 0.61, when - 0.8));
      level.gain.linearRampToValueAtTime(v, Math.max(at + 0.62, when + 0.8));
      prev = v;
    }
    const off = (a.length * 0.37 + t0) % 3;
    switch (a) {
      case 'wind': {
        const bp = filt('bandpass', 420, 0.8);
        const g = ctx.createGain();
        g.gain.value = 0.6;
        loop(B.noise, off).connect(bp).connect(g).connect(level);
        lfo(0.07, 220, bp.frequency);
        lfo(0.11, 0.38, g.gain);
        break;
      }
      case 'waves': {
        const lp = filt('lowpass', 520);
        const g = ctx.createGain();
        g.gain.value = 0.55;
        loop(B.noise, off).connect(lp).connect(g).connect(level);
        lfo(0.12, 0.45, g.gain);
        const hp = filt('highpass', 2600);
        const g2 = ctx.createGain();
        g2.gain.value = 0.12;
        loop(B.noise, off + 1.3).connect(hp).connect(g2).connect(level);
        lfo(0.12, 0.1, g2.gain);
        break;
      }
      case 'rain': {
        const hp = filt('highpass', 1000);
        const lp = filt('lowpass', 7000);
        loop(B.noise, off + 0.7).connect(hp).connect(lp).connect(level);
        break;
      }
      case 'fire': {
        const hp = filt('highpass', 900);
        loop(B.crackle, off).connect(hp).connect(level);
        const lp = filt('lowpass', 170);
        const g = ctx.createGain();
        g.gain.value = 0.7;
        loop(B.noise, off + 2.1).connect(lp).connect(g).connect(level);
        lfo(0.6, 0.18, g.gain);
        break;
      }
      case 'night':
        loop(B.crickets, off).connect(level);
        break;
      case 'water': {
        const b1 = filt('bandpass', 700, 1.1);
        const b2 = filt('bandpass', 2100, 1.4);
        const g = ctx.createGain();
        g.gain.value = 0.8;
        loop(B.noise, off + 0.4).connect(b1).connect(g).connect(level);
        loop(B.noise, off + 2.6).connect(b2).connect(level);
        lfo(0.9, 0.25, g.gain);
        lfo(0.37, 300, b2.frequency);
        break;
      }
    }
  }
}

const AMB_GAIN: Record<Amb, number> = { wind: 0.5, waves: 0.55, rain: 0.32, fire: 0.5, night: 0.035, water: 0.32 };

/** la musica si alza un poco nei passaggi tra le scene, quando la voce tace */
export function scheduleSwells(m: Mixer, score: Score, t0: number, at: number) {
  const g = m.swell.gain;
  const base = 1;
  g.cancelScheduledValues(at);
  g.setValueAtTime(base * (t0 < 0.5 ? 1.5 : 1), at);
  if (t0 < 0.5) g.linearRampToValueAtTime(base, at + (0.9 - t0));
  for (const s of score.swells) {
    if (s - 1.2 <= t0) continue;
    const w = at + (s - t0);
    g.setValueAtTime(base, w - 1.2);
    g.linearRampToValueAtTime(base * 1.6, w - 0.35);
    g.linearRampToValueAtTime(base, w + 0.9);
  }
  // finale: la musica resta sul cartello conclusivo e poi sfuma
  const end = at + (score.duration - t0);
  if (score.duration - 3 > t0) {
    g.setValueAtTime(base, end - 3);
    g.linearRampToValueAtTime(base * 1.7, end - 1.6);
  }
  g.linearRampToValueAtTime(0, end + 1.5);
}

/* -------------------------------------------------- lettore (tempo reale) */

let shared: AudioContext | null = null;
/** contesto audio condiviso, creato al primo tocco su ▶ (i browser lo richiedono) */
export function audioContext(): AudioContext | null {
  if (shared) return shared;
  const AC = typeof window !== 'undefined' ? (window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext) : undefined;
  if (!AC) return null;
  try {
    // iPhone: la musica suona anche con l'interruttore silenzioso, come la voce (Safari 16.4+)
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    if (nav.audioSession) nav.audioSession.type = 'playback';
  } catch {
    /* non supportato */
  }
  shared = new AC({ latencyHint: 'playback' });
  return shared;
}

/**
 * Colonna sonora nel lettore: segue il tempo del video (quello della voce registrata).
 * play(t) programma la musica da t in avanti a piccoli blocchi; pause() la sfuma e la ferma.
 */
export class SoundtrackPlayer {
  private mixer: Mixer | null = null;
  private timer = 0;
  private next = 0;
  private t0 = 0;
  private at = 0;
  private volMusic = 1;
  private volAmb = 1;
  constructor(private score: Score) {}

  setVolumes(music: number, amb: number) {
    this.volMusic = music;
    this.volAmb = amb;
    if (this.mixer) {
      const now = this.mixer.ctx.currentTime;
      this.mixer.music.gain.setTargetAtTime(MUSIC_LEVEL * music, now, 0.05);
      this.mixer.amb.gain.setTargetAtTime(AMB_LEVEL * amb, now, 0.05);
    }
  }

  get running() {
    return !!this.mixer;
  }

  play(t: number) {
    this.stop(0.05);
    const ctx = audioContext();
    if (!ctx) return;
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    const m = makeMixer(ctx, ctx.destination);
    m.music.gain.value = MUSIC_LEVEL * this.volMusic;
    m.amb.gain.value = AMB_LEVEL * this.volAmb;
    this.mixer = m;
    this.t0 = t;
    this.at = ctx.currentTime + 0.08;
    this.next = t;
    m.out.gain.setValueAtTime(0, this.at);
    m.out.gain.linearRampToValueAtTime(1, this.at + 0.5);
    startAmbient(m, this.score, t, this.at);
    scheduleSwells(m, this.score, t, this.at);
    // note già iniziate prima di t (accordi lunghi): entrano con una breve dissolvenza
    for (const n of this.score.notes) if (n.t < t && n.t + n.d > t + 0.4) playNote(m, n, this.at, t - n.t);
    this.pump();
    this.timer = window.setInterval(() => this.pump(), 400);
  }

  /** programma le note dei prossimi secondi */
  private pump(ahead = 3) {
    const m = this.mixer;
    if (!m) return;
    const now = this.t0 + (m.ctx.currentTime - this.at);
    const until = now + ahead;
    for (const n of this.score.notes) {
      if (n.t < this.next || n.t >= until) continue;
      if (n.t < this.t0) continue;
      playNote(m, n, this.at + (n.t - this.t0));
    }
    this.next = Math.max(this.next, until);
  }

  /** se la pagina va in secondo piano (schermo bloccato) si programma subito tutto il resto */
  scheduleAll() {
    this.pump(this.score.duration + 5);
  }

  stop(fade = 0.25) {
    window.clearInterval(this.timer);
    const m = this.mixer;
    this.mixer = null;
    if (!m) return;
    const now = m.ctx.currentTime;
    m.out.gain.cancelScheduledValues(now);
    m.out.gain.setValueAtTime(m.out.gain.value, now);
    m.out.gain.linearRampToValueAtTime(0, now + fade);
    window.setTimeout(() => {
      for (const n of m.nodes) {
        try {
          n.stop();
        } catch {
          /* già fermo */
        }
      }
      m.out.disconnect();
    }, (fade + 0.1) * 1000);
  }
}

/* ------------------------------------------- registrazione (file MP4) */

/**
 * Mixa voce, musica e ambiente fuori tempo reale (OfflineAudioContext), con i livelli predefiniti del lettore.
 * Restituisce un file WAV (16 bit, stereo) da passare a ffmpeg.
 */
export async function renderMix(score: Score, voiceUrl: string | null, sampleRate = 32000): Promise<Blob> {
  const len = Math.ceil((score.duration + 0.5) * sampleRate);
  const ctx = new OfflineAudioContext(2, len, sampleRate);
  const m = makeMixer(ctx, ctx.destination);
  m.music.gain.value = MUSIC_LEVEL;
  m.amb.gain.value = AMB_LEVEL;
  startAmbient(m, score, 0, 0);
  scheduleSwells(m, score, 0, 0);
  for (const n of score.notes) playNote(m, n, n.t < 0 ? 0 : n.t, n.t < 0 ? -n.t : 0);
  if (voiceUrl) {
    const data = await (await fetch(voiceUrl)).arrayBuffer();
    const voice = await ctx.decodeAudioData(data);
    const src = ctx.createBufferSource();
    src.buffer = voice;
    src.connect(ctx.destination);
    src.start(0);
  }
  const out = await ctx.startRendering();
  return wav(out);
}

function wav(buf: AudioBuffer): Blob {
  const ch = buf.numberOfChannels;
  const n = buf.length;
  const data = new DataView(new ArrayBuffer(44 + n * ch * 2));
  const str = (o: number, s: string) => [...s].forEach((c, i) => data.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF');
  data.setUint32(4, 36 + n * ch * 2, true);
  str(8, 'WAVE');
  str(12, 'fmt ');
  data.setUint32(16, 16, true);
  data.setUint16(20, 1, true);
  data.setUint16(22, ch, true);
  data.setUint32(24, buf.sampleRate, true);
  data.setUint32(28, buf.sampleRate * ch * 2, true);
  data.setUint16(32, ch * 2, true);
  data.setUint16(34, 16, true);
  str(36, 'data');
  data.setUint32(40, n * ch * 2, true);
  const chans = Array.from({ length: ch }, (_, c) => buf.getChannelData(c));
  let o = 44;
  for (let i = 0; i < n; i++)
    for (let c = 0; c < ch; c++) {
      const v = Math.max(-1, Math.min(1, chans[c][i]));
      data.setInt16(o, v < 0 ? v * 0x8000 : v * 0x7fff, true);
      o += 2;
    }
  return new Blob([data.buffer], { type: 'audio/wav' });
}
