import { VIDEO_CAST } from '@/content/videoCast';
import { sceneCues } from '@/lib/video';
import { videoAudio } from '@/lib/videoAudio';
import { estimatedTimeline, type Timeline } from '@/lib/videoTimeline';
import type { VideoStory } from '@/types/content';

/**
 * Regia sincronizzata con la voce. Nelle righe di src/content/videoCast.ts un gesto, un'entrata o un'uscita
 * possono essere agganciati a una parola del racconto invece che a una frazione fissa della scena:
 *   "samuele stand/pour@unse"   cambia posa quando la narratrice dice «unse»
 *   "rut stand 330 f t@orpa"    compare quando viene nominata Orpa      "h@parola"  scompare
 *   "davide walk/kneel@2"       all'inizio della frase 2 della scena (contando da 0)
 * La parola si cerca dall'inizio della scena, senza badare ad accenti e maiuscole, e basta il suo inizio
 * («@inginocch» trova «inginocchiò»). Qui gli agganci diventano frazioni della scena, calcolate sui tempi
 * della narrazione registrata (inizio di ogni frase, src/content/videoAudio.json) e, dentro la frase, sulla
 * posizione della parola: la voce legge a velocità quasi costante, quindi la stima cade entro pochi decimi
 * di secondo. Lettore, file MP4, regia di camera e musica usano tutti la stessa riga tradotta.
 */

type Tl = Pick<Timeline, 'duration' | 'starts' | 'cues'>;

/** lettere minuscole senza accenti, una per una (stessa lunghezza del testo, per ritrovare le posizioni) */
const fold = (t: string) => Array.from(t, (c) => c.normalize('NFD')[0].toLowerCase()).join('');

/** silenzio tra l'inizio segnato di una frase e la voce, e dopo la frase (vedi scripts/video-audio/build_audio.py) */
const LEAD = 0.17;
const TAIL = 0.45;
const SCENE_TAIL = 0.62;

const ANCHOR = /^(.*?)@([a-zàèéìòù0-9]+)$/;

/** Secondi dall'inizio della scena in cui la voce pronuncia `word` (o comincia la frase numero `word`). */
export function anchorTime(video: VideoStory, i: number, tl: Tl, word: string): number | null {
  const ct = tl.cues[i] ?? [];
  const s0 = tl.starts[i];
  const s1 = i + 1 < tl.starts.length ? tl.starts[i + 1] : tl.duration;
  if (/^\d+$/.test(word)) {
    const k = Number(word);
    return k < ct.length ? Math.max(0, ct[k] + LEAD - s0) : null;
  }
  const cues = sceneCues(video.scenes[i], video, i);
  const re = new RegExp(`(^|[^a-z0-9])${fold(word)}`);
  for (let k = 0; k < cues.length && k < ct.length; k++) {
    const say = cues[k].say;
    const m = re.exec(fold(say));
    if (!m) continue;
    const pos = m.index + m[1].length;
    const a = ct[k] + LEAD;
    const b = Math.max(a + 0.4, (k + 1 < ct.length ? ct[k + 1] - TAIL : s1 - SCENE_TAIL));
    return a + (pos / Math.max(1, say.length)) * (b - a) - s0;
  }
  return null;
}

const frac = (t: number, dur: number) => {
  const f = Math.max(0.01, Math.min(0.97, t / dur));
  return `.${String(Math.round(f * 1000)).padStart(3, '0')}`;
};

/** Traduce gli agganci di una riga di regia in frazioni della scena; `missing` raccoglie le parole non trovate. */
export function resolveCast(spec: string, video: VideoStory, i: number, tl: Tl, missing?: string[]): string {
  if (!spec.includes('@')) return spec;
  const s1 = i + 1 < tl.starts.length ? tl.starts[i + 1] : tl.duration;
  const dur = s1 - tl.starts[i];
  const fix = (tok: string, prefix: string, word: string) => {
    const t = anchorTime(video, i, tl, word);
    if (t === null) {
      missing?.push(`${video.id} scena ${i}: «${word}» non è nel racconto della scena`);
      return prefix === 't' ? 't.3' : prefix === 'h' ? 'h.7' : `${tok.slice(0, tok.indexOf('@'))}.5`;
    }
    return prefix === 't' || prefix === 'h' ? `${prefix}${frac(t, dur)}` : `${tok.slice(0, tok.indexOf('@'))}${frac(t, dur)}`;
  };
  return spec
    .split(';')
    .map((part) =>
      part
        .split(/(\s+)/)
        .map((tok) => {
          const m = ANCHOR.exec(tok);
          if (!m) return tok;
          if (m[1] === 't' || m[1] === 'h') return fix(tok, m[1], m[2]);
          if (m[1].includes('/')) return fix(tok, '', m[2]);
          return tok;
        })
        .join(''),
    )
    .join(';');
}

const cache = new Map<string, (string | undefined)[]>();

/** Regia della scena `i`, con i gesti agganciati alla voce della narrazione registrata (o ai tempi stimati). */
export function castOf(video: VideoStory, i: number): string | undefined {
  let list = cache.get(video.id);
  if (!list) {
    const tl = videoAudio(video) ?? estimatedTimeline(video);
    const raw = VIDEO_CAST[video.id] ?? {};
    list = video.scenes.map((_, k) => (raw[k] === undefined ? undefined : resolveCast(raw[k], video, k, tl)));
    cache.set(video.id, list);
  }
  return list[i];
}

/** Parole di aggancio che non compaiono nel racconto della loro scena (usato dai test). */
export function castAnchorProblems(video: VideoStory): string[] {
  const tl = videoAudio(video) ?? estimatedTimeline(video);
  const missing: string[] = [];
  for (const [k, spec] of Object.entries(VIDEO_CAST[video.id] ?? {})) {
    const i = Number(k);
    if (i >= video.scenes.length) missing.push(`${video.id}: la scena ${i} non esiste`);
    else resolveCast(spec, video, i, tl, missing);
  }
  return missing;
}
