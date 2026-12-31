import MiniSearch from 'minisearch';
import { loadAllStories } from '@/content/loadStory';
import { loadVideos } from '@/content/loadVideos';
import { MOMENTS, PATHS, PRAYERS, PRAYER_GROUPS, THEMES, VERSES } from '@/content';
import { loadPsalms } from '@/content/loadPsalm';
import { EMOTION_BY_ID } from '@/content/emotions';
import { FEELING_LABEL } from '@/content/prayerTags';
import { LISTED_CHARACTERS, charactersOf, storiesOfCharacter } from '@/lib/characters';
import { sceneText } from '@/lib/video';
import { quotedText } from '@/lib/bible/quoted';
import { formatRef, readerHref } from '@/lib/bible/reference';
import { loadAllBooks } from '@/lib/bible/loader';
import { BOOKS } from '@/lib/bible/books';
import { normalize } from '@/lib/text';
import { liturgicalYear, readingsOf, upcomingCelebrations } from '@/lib/liturgy';
import { gospelInfo, massDate, TIME_NAME } from '@/lib/massInfo';

/** Ricerca globale: contenuti dell'app (indice locale) e testo completo della Bibbia. */

export type ResultType = 'character' | 'moment' | 'story' | 'video' | 'psalm' | 'prayer' | 'mass' | 'theme' | 'path' | 'verse';

export const RESULT_LABEL: Record<ResultType, string> = {
  character: 'Personaggi',
  moment: 'Momenti',
  story: 'Storie',
  video: 'Cartoni',
  psalm: 'Salmi',
  prayer: 'Preghiere',
  mass: 'Santa Messa',
  theme: 'Motivazione e fede',
  path: 'Percorsi',
  verse: 'Versetti spiegati',
};

interface Doc {
  id: string;
  type: ResultType;
  title: string;
  subtitle: string;
  href: string;
  tags: string;
  body: string;
}

export interface ContentResult {
  id: string;
  type: ResultType;
  title: string;
  subtitle: string;
  href: string;
  score: number;
}

const GROUP_TITLE = new Map(PRAYER_GROUPS.map((g) => [g.id, g.title]));

async function docs(): Promise<Doc[]> {
  const [stories, videos] = await Promise.all([loadAllStories(), loadVideos()]);
  const out: Doc[] = [];
  for (const c of LISTED_CHARACTERS)
    out.push({ id: `character:${c.id}`, type: 'character', title: c.name, subtitle: c.role, href: `/personaggi/${c.id}`, tags: ['personaggio', ...(c.aliases ?? [])].join(' '), body: `${c.role} ${storiesOfCharacter(c.id).map((s) => s.title).join(' ')}` });
  for (const m of MOMENTS)
    out.push({ id: `moment:${m.id}`, type: 'moment', title: m.title, subtitle: m.intro, href: `/momenti/${m.id}`, tags: m.keywords.join(' '), body: [m.intro, ...m.reflection, m.encouragement].join(' ') });
  for (const s of stories)
    out.push({
      id: `story:${s.id}`,
      type: 'story',
      title: s.title,
      subtitle: s.summary,
      href: `/storie/${s.id}`,
      tags: [...s.characters, ...charactersOf(s).map((c) => c.name), ...s.teachings, ...(s.emotions ?? []).map((e) => EMOTION_BY_ID.get(e)?.label ?? ''), s.period].join(' '),
      body: [s.summary, ...(s.simple ?? []), ...s.context, ...s.narrative.filter((b): b is string => typeof b === 'string'), ...s.meaning].join(' '),
    });
  for (const v of videos.values())
    out.push({
      id: `video:${v.id}`,
      type: 'video',
      title: v.title,
      subtitle: v.tagline,
      href: `/video/${v.id}`,
      tags: `video racconto ${v.theme} ${v.tagline}`,
      body: v.scenes.map(sceneText).join(' '),
    });
  for (const p of await loadPsalms())
    out.push({ id: `psalm:${p.number}`, type: 'psalm', title: `Salmo ${p.number}: ${p.title}`, subtitle: p.summary, href: `/salmi/${p.number}`, tags: `salmo ${p.number} ${p.when.join(' ')}`, body: [p.summary, ...p.explanation, p.context].join(' ') });
  for (const p of PRAYERS)
    out.push({ id: `prayer:${p.id}`, type: 'prayer', title: p.title, subtitle: p.intro, href: `/preghiere/${p.id}`, tags: ['preghiera', ...(p.feelings ?? []).map((f) => FEELING_LABEL.get(f) ?? ''), GROUP_TITLE.get(p.group) ?? ''].join(' '), body: [p.intro, ...p.text].join(' ') });
  for (const t of THEMES)
    out.push({ id: `theme:${t.id}`, type: 'theme', title: t.title, subtitle: t.intro, href: `/motivazione/${t.id}`, tags: '', body: [t.intro, ...t.explanation, t.realism].join(' ') });
  for (const p of PATHS)
    out.push({ id: `path:${p.id}`, type: 'path', title: p.title, subtitle: p.subtitle, href: `/percorsi/${p.id}`, tags: 'percorso', body: [p.description, ...p.days.map((d) => `${d.title} ${d.explanation}`)].join(' ') });
  for (const v of VERSES)
    out.push({ id: `verse:${v.ref}`, type: 'verse', title: formatRef(v.ref), subtitle: quotedText(v.ref) ?? '', href: readerHref(v.ref), tags: v.topics.join(' '), body: `${quotedText(v.ref) ?? ''} ${v.explanation}` });
  out.push({ id: 'mass:prossima', type: 'mass', title: 'Santa Messa della domenica', subtitle: 'Letture, salmo, Vangelo e preghiere della prossima celebrazione', href: '/messa', tags: 'santa messa liturgia letture del giorno domenica vangelo di oggi', body: 'celebrazione passo per passo, omelia, credo, comunione spirituale' });
  // le Messe dei prossimi dodici mesi: si trovano per nome, per Vangelo o per tempo liturgico
  for (const c of upcomingCelebrations(new Date(), 62)) {
    const r = readingsOf(c.id, c.year);
    const g = gospelInfo(c.id, c.year);
    out.push({
      id: `mass:${c.key}`,
      type: 'mass',
      title: `Messa: ${c.name}`,
      subtitle: `${massDate(c.date, true)} · ${g.title} (${r.gospel.label})`,
      href: `/messa/${c.key}`,
      tags: `santa messa domenica letture vangelo liturgia ${TIME_NAME[c.time]} ${g.title} ${c.detail ?? ''} anno ${liturgicalYear(c.date)}`,
      body: [r.first, r.psalm, r.second, r.gospel].map((x) => x.label).join(' '),
    });
  }
  return out;
}

const STOP = new Set('il lo la i gli le un uno una di a da in con su per tra fra e o ma che chi non mi ti si ci del della dei delle al alla ai nel nella sul sulla come piu'.split(' '));

let index: MiniSearch<Doc> | null = null;
let building: Promise<void> | null = null;

const newIndex = () =>
  new MiniSearch<Doc>({
    fields: ['title', 'tags', 'body'],
    storeFields: ['type', 'title', 'subtitle', 'href'],
    processTerm: (term) => {
      const t = normalize(term);
      return t.length > 1 && !STOP.has(t) ? t : null;
    },
    tokenize: (text) => normalize(text).split(' '),
    searchOptions: { boost: { title: 4, tags: 2 }, prefix: (t) => t.length > 2, fuzzy: (t) => (t.length > 5 ? 0.2 : false), combineWith: 'AND' },
  });

/** Prepara l'indice a piccoli passi: intanto la pagina risponde e si può già scrivere, anche su un telefono lento. */
export function prepareContentSearch(): Promise<void> {
  if (index) return Promise.resolve();
  building ??= (async () => {
    const ix = newIndex();
    await ix.addAllAsync(await docs(), { chunkSize: 10 });
    index ??= ix;
  })();
  return building;
}

export const contentSearchReady = () => index !== null;

export function searchContent(query: string, limit = 40): ContentResult[] {
  const q = query.trim();
  if (q.length < 2) return [];
  if (!index) return []; // prima si chiama prepareContentSearch
  let res = index.search(q);
  if (!res.length) res = index.search(q, { combineWith: 'OR' });
  return res.slice(0, limit).map((r) => ({ id: r.id as string, type: r.type as ResultType, title: r.title as string, subtitle: r.subtitle as string, href: r.href as string, score: r.score }));
}

// ——— Ricerca nel testo completo della Bibbia ———

export interface BibleHit {
  book: string;
  chapter: number;
  verse: number;
  text: string;
}

interface FlatVerse {
  book: string;
  chapter: number;
  verse: number;
  text: string;
  norm: string;
}
let flat: FlatVerse[] | null = null;

/** Carica (e mette in cache offline) tutti i libri, poi indicizza i versetti in memoria. */
export async function prepareBibleSearch(onProgress?: (done: number, total: number) => void): Promise<void> {
  if (flat) return;
  const books = await loadAllBooks(onProgress);
  const out: FlatVerse[] = [];
  for (const b of books)
    b.chapters.forEach((c, ci) =>
      c.v.forEach((t, vi) => {
        out.push({ book: b.id, chapter: ci + 1, verse: vi + 1, text: t, norm: ` ${normalize(t)} ` });
      }),
    );
  flat = out;
}

export function bibleSearchReady() {
  return flat !== null;
}

export interface BibleSearchOptions {
  testament?: 'AT' | 'NT' | 'all';
  /** parola intera (true) o anche parti di parola */
  wholeWord?: boolean;
  limit?: number;
}

/** Cerca tutte le parole (in qualsiasi ordine) o una frase tra virgolette. */
export function searchBible(query: string, opts: BibleSearchOptions = {}): { hits: BibleHit[]; total: number } {
  if (!flat) return { hits: [], total: 0 };
  const { testament = 'all', wholeWord = false, limit = 300 } = opts;
  const phrase = /^".+"$/.test(query.trim());
  const qn = normalize(query);
  if (qn.length < 2) return { hits: [], total: 0 };
  const terms = phrase ? [qn] : qn.split(' ').filter((t) => t.length > 1 && !STOP.has(t));
  if (!terms.length) return { hits: [], total: 0 };
  const needles = terms.map((t) => (wholeWord || phrase ? ` ${t} ` : t));
  const allowed = testament === 'all' ? null : new Set(BOOKS.filter((b) => b.t === testament).map((b) => b.id));
  const hits: BibleHit[] = [];
  let total = 0;
  for (const v of flat) {
    if (allowed && !allowed.has(v.book)) continue;
    if (needles.every((n) => v.norm.includes(n))) {
      total++;
      if (hits.length < limit) hits.push({ book: v.book, chapter: v.chapter, verse: v.verse, text: v.text });
    }
  }
  return { hits, total };
}

/** Evidenzia i termini cercati in un testo (restituisce segmenti). */
export function highlightTerms(text: string, query: string): { t: string; hit: boolean }[] {
  const terms = normalize(query.replace(/"/g, '')).split(' ').filter((t) => t.length > 1 && !STOP.has(t));
  if (!terms.length) return [{ t: text, hit: false }];
  // confronto carattere per carattere sul testo normalizzato senza cambiare la lunghezza
  const simple = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
  if (simple.length !== text.length) return [{ t: text, hit: false }];
  const marks = new Array(text.length).fill(false);
  for (const term of terms) {
    let i = simple.indexOf(term);
    while (i >= 0) {
      for (let k = i; k < i + term.length; k++) marks[k] = true;
      i = simple.indexOf(term, i + term.length);
    }
  }
  const out: { t: string; hit: boolean }[] = [];
  for (let i = 0; i < text.length; i++) {
    const last = out[out.length - 1];
    if (last && last.hit === marks[i]) last.t += text[i];
    else out.push({ t: text[i], hit: marks[i] });
  }
  return out;
}
