/**
 * Raccolte scaricate per ascoltarle senza rete: gli MP3 in una cache del telefono che l'app non svuota da sola.
 * Il lettore li ritrova con caches.match (src/lib/audioCache.ts).
 */
const CACHE = 'ascolto-offline-v1';
const full = (src: string) => new URL(src, window.location.href).href;

export const canDownload = () => typeof caches !== 'undefined';

/** indirizzi già sul telefono */
export async function downloaded(): Promise<Set<string>> {
  if (!canDownload()) return new Set();
  const c = await caches.open(CACHE);
  return new Set((await c.keys()).map((r) => r.url));
}

export const isDownloaded = (keys: Set<string>, src: string) => keys.has(full(src));

/** Scarica ciò che manca, quattro alla volta. Restituisce quanti file non sono arrivati. */
export async function download(srcs: string[], onProgress: (done: number) => void): Promise<number> {
  const c = await caches.open(CACHE);
  // le registrazioni superate (stesso file, versione vecchia) si tolgono
  const paths = new Map(srcs.map((s) => [new URL(full(s)).pathname, full(s)]));
  const have = new Set<string>();
  for (const r of await c.keys()) {
    const want = paths.get(new URL(r.url).pathname);
    if (want && want !== r.url) await c.delete(r);
    else have.add(r.url);
  }
  const todo = srcs.filter((s) => !have.has(full(s)));
  let done = srcs.length - todo.length;
  let failed = 0;
  let i = 0;
  onProgress(done);
  const save = async (src: string) => {
    // «x-scarica»: il service worker lascia passare, non serve una seconda copia nella sua cache
    const r = await fetch(src, { headers: { 'x-scarica': '1' } });
    if (!r.ok) throw new Error(String(r.status));
    await c.put(full(src), r);
  };
  const worker = async () => {
    while (i < todo.length) {
      const src = todo[i++];
      try {
        // un intoppo di rete capita: si riprova una volta
        await save(src).catch(() => save(src));
        done++;
      } catch {
        failed++;
      }
      onProgress(done);
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  navigator.storage?.persist?.().catch(() => {});
  return failed;
}

export async function removeDownloads(srcs: string[]): Promise<void> {
  const c = await caches.open(CACHE);
  await Promise.all(srcs.map((s) => c.delete(full(s))));
}
