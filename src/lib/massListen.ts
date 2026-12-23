import { DEUTERO } from '@/content/liturgy/deutero';
import { resolveVerses, type VerseLine } from '@/lib/bible/quoted';
import { parseRef } from '@/lib/bible/reference';
import type { ListenSegment } from '@/lib/listen';
import type { MassBlock, MassReading, MassStep } from '@/types/liturgy';
import type { Ref } from '@/types/content';

/**
 * Testi della Messa da mostrare e da ascoltare. I paragrafi delle letture raccolgono più versetti,
 * fino alla fine di una frase: letti ad alta voce, i versetti spezzati a metà suonerebbero male.
 */

export type Verses = Record<Ref, VerseLine[]>;

const refsOfBlock = (b: MassBlock): Ref[] => (b.kind === 'lettura' ? b.reading.refs : b.kind === 'salmo' ? b.psalm.refs : b.kind === 'versetto' ? b.refs : []);

/** Tutti i versetti citati in una celebrazione. */
export const massRefs = (steps: MassStep[]): Ref[] => [...new Set(steps.flatMap((s) => s.blocks.flatMap(refsOfBlock)))];

export async function loadVerses(refs: Ref[]): Promise<Verses> {
  const list = await Promise.all(refs.map(async (r) => [r, (await resolveVerses(r)) ?? []] as const));
  return Object.fromEntries(list);
}

/** Righe di una lettura; "gap" segna i versetti saltati dal Lezionario. */
export type PassageLine = { n: number | string; text: string; gap?: boolean };

/** Numero del versetto in "2" o "2,23" (capitolo,versetto). */
const verseNumber = (n: string) => Number(n.split(',').pop());

export function passageLines(r: MassReading, verses: Verses): PassageLine[] {
  if (r.deutero) return (DEUTERO[r.deutero]?.verses ?? []).map(([n, text], i, all) => ({ n, text, gap: i > 0 && verseNumber(n) !== verseNumber(all[i - 1][0]) + 1 }));
  return r.refs.flatMap((ref, i) => {
    const chapter = parseRef(ref)?.chapter;
    const before = i > 0 ? parseRef(r.refs[i - 1])?.chapter : chapter;
    return (verses[ref] ?? []).map(([n, text], k) => {
      if (i === 0 || k > 0) return { n, text };
      // capitolo nuovo: si indica nel numero; il segno […] solo se si salta davvero qualcosa
      const follows = chapter === (before ?? 0) + 1 && n === 1 && r.refs[i - 1].endsWith(`-${lastVerse(verses, r.refs[i - 1])}`) && r.label.includes('–');
      return { n: chapter === before ? n : `${chapter},${n}`, text, gap: !follows };
    });
  });
}

const lastVerse = (verses: Verses, ref: Ref) => verses[ref]?.[verses[ref].length - 1]?.[0];

const ENDS = /[.!?]["»”’')]*$/;

/** Raggruppa i versetti in paragrafi di senso compiuto. */
export function passageParagraphs(lines: PassageLine[], min = 170): PassageLine[][] {
  const out: PassageLine[][] = [];
  let cur: PassageLine[] = [];
  let len = 0;
  const flush = () => {
    if (cur.length) out.push(cur);
    cur = [];
    len = 0;
  };
  for (const l of lines) {
    if (l.gap) flush();
    cur.push(l);
    len += l.text.length;
    if (len >= min && ENDS.test(l.text.trim())) flush();
  }
  flush();
  return out;
}

const flat = (s: string) => s.replace(/\s*\n\s*/g, ' ').trim();
const spokenLines = (l: PassageLine[]) => flat(l.map((x) => x.text).join(' '));

/** Strofe del salmo: ogni gruppo di versetti, al massimo tre per strofa. */
export function psalmStrophes(r: MassReading, verses: Verses): PassageLine[][] {
  const groups = r.deutero ? [passageLines(r, verses)] : r.refs.map((ref) => (verses[ref] ?? []).map(([n, text]) => ({ n, text })));
  return groups.flatMap((g) => {
    const size = g.length <= 3 ? g.length : g.length % 2 === 0 ? 2 : 3;
    const out: PassageLine[][] = [];
    for (let i = 0; i < g.length; ) {
      const rest = g.length - i;
      // non lascia mai un versetto da solo in fondo
      const take = rest === 4 ? 2 : Math.min(size, rest === size + 1 ? rest : size, 3);
      out.push(g.slice(i, i + take));
      i += take;
    }
    return out;
  });
}

const endDot = (s: string) => (/[.!?…:]$/.test(s.trim()) ? s.trim() : `${s.trim()}.`);

/** Pausa di preghiera durante l'ascolto: più breve del silenzio proposto a chi legge. */
export const listenPause = (seconds: number) => Math.min(20, Math.round(4 + seconds / 8));

/** Testi da leggere di un passo. L'identificatore "blocco:riga" serve a evidenziare il paragrafo. */
export function stepSegments(step: MassStep, verses: Verses): ListenSegment[] {
  const out: ListenSegment[] = [];
  const add = (id: string, text: string, extra?: Partial<ListenSegment>) => out.push({ id, text: flat(text), ...extra });
  if (step.id === 'riflessione') add('titolo', endDot(step.title));
  step.blocks.forEach((b, i) => {
    switch (b.kind) {
      case 'dialogo':
        b.lines.forEach((l, k) => add(`${i}:${k}`, l.text, l.who === 'tutti' ? { all: true } : undefined));
        break;
      case 'testo':
        b.paragraphs.forEach((p, k) => add(`${i}:${k}`, p, b.who === 'tutti' ? { all: true } : undefined));
        break;
      case 'nota':
        if (b.ascolto) add(`${i}:0`, b.text);
        break;
      case 'lettura':
        add(`${i}:intro`, endDot(b.intro.replace(' · ', '. ')));
        passageParagraphs(passageLines(b.reading, verses)).forEach((p, k) => add(`${i}:${k}`, spokenLines(p)));
        b.close.forEach((l, k) => add(`${i}:fine${k}`, l.text, l.who === 'tutti' ? { all: true } : undefined));
        break;
      case 'salmo': {
        const refrain = b.psalm.refrain;
        add(`${i}:r`, refrain);
        add(`${i}:r0`, refrain, { all: true });
        psalmStrophes(b.psalm, verses).forEach((st, k) => {
          add(`${i}:${k}`, spokenLines(st));
          add(`${i}:r${k + 1}`, refrain, { all: true });
        });
        break;
      }
      case 'versetto':
        add(`${i}:0`, b.refs.map((r) => spokenLines((verses[r] ?? []).map(([n, text]) => ({ n, text })))).join(' '));
        break;
      case 'silenzio':
        add(`${i}:0`, b.text, { pause: listenPause(b.seconds) });
        break;
      case 'intenzioni':
        add(`${i}:intro`, `Preghiamo insieme e diciamo: ${b.response}`);
        b.items.forEach((t, k) => {
          add(`${i}:${k}`, endDot(t));
          add(`${i}:r${k}`, b.response, { all: true });
        });
        break;
      case 'latino':
        break;
    }
  });
  return out.filter((s) => s.text);
}
