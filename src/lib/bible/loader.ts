import { BOOKS } from './books';

export interface ChapterData {
  /** testo dei versetti (indice 0 = versetto 1); "\n" = a capo poetico */
  v: string[];
  /** titoletti editoriali della Riveduta prima del versetto indicato */
  h?: Record<string, string>;
  /** soprascritta del Salmo */
  s?: string;
}
export interface BookData {
  id: string;
  chapters: ChapterData[];
}

export const BIBLE_CACHE = 'bibbia-riveduta-v1';
const memory = new Map<string, Promise<BookData>>();

export function bookUrl(id: string): string {
  return `${import.meta.env.BASE_URL}bible/${id}.json`;
}

export function loadBook(id: string): Promise<BookData> {
  let p = memory.get(id);
  if (!p) {
    p = fetch(bookUrl(id)).then((r) => {
      if (!r.ok) throw new Error(`Impossibile caricare il libro ${id} (${r.status})`);
      return r.json() as Promise<BookData>;
    });
    p.catch(() => memory.delete(id));
    memory.set(id, p);
  }
  return p;
}

export async function loadChapter(id: string, chapter: number): Promise<ChapterData | undefined> {
  const b = await loadBook(id);
  return b.chapters[chapter - 1];
}

/** Libri già disponibili offline nella cache del service worker. */
export async function cachedBookIds(): Promise<Set<string>> {
  const ids = new Set<string>();
  if (!('caches' in window)) return ids;
  try {
    const cache = await caches.open(BIBLE_CACHE);
    const keys = await cache.keys();
    for (const req of keys) {
      const m = /\/bible\/([0-9A-Z]{3})\.json$/.exec(new URL(req.url).pathname);
      if (m) ids.add(m[1]);
    }
  } catch {
    /* cache non disponibile (es. navigazione privata) */
  }
  return ids;
}

/** Scarica tutti i libri nella cache offline (la stessa usata dal service worker). */
export async function downloadWholeBible(onProgress: (done: number, total: number) => void): Promise<void> {
  if (!('caches' in window)) throw new Error('Questo browser non supporta il salvataggio offline.');
  const cache = await caches.open(BIBLE_CACHE);
  const already = await cachedBookIds();
  let done = 0;
  const total = BOOKS.length;
  const queue = [...BOOKS];
  async function worker() {
    while (queue.length) {
      const b = queue.shift()!;
      if (!already.has(b.id)) {
        const res = await fetch(bookUrl(b.id), { cache: 'no-cache' });
        if (!res.ok) throw new Error(`Download non riuscito per ${b.name}`);
        await cache.put(bookUrl(b.id), res.clone());
        memory.set(b.id, res.json() as Promise<BookData>);
      }
      done++;
      onProgress(done, total);
    }
  }
  await Promise.all([worker(), worker(), worker(), worker()]);
}

/** Carica tutta la Bibbia in memoria (per la ricerca nel testo). */
export async function loadAllBooks(onProgress?: (done: number, total: number) => void): Promise<BookData[]> {
  let done = 0;
  return Promise.all(
    BOOKS.map((b) =>
      loadBook(b.id).then((d) => {
        done++;
        onProgress?.(done, BOOKS.length);
        return d;
      }),
    ),
  );
}
