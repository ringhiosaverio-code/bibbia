/**
 * Cartoni salvati per rivederli senza rete: video, locandina e sottotitoli in una cache del telefono
 * che l'app non svuota da sola. Il lettore li usa come blob, come la voce registrata (così va anche su Safari).
 */
import { posterSet, type Cartoon } from './cartoons';

const CACHE = 'cartoni-offline-v1';
const full = (src: string) => new URL(src, window.location.href).href;
const pathOf = (src: string) => new URL(full(src)).pathname;

export const canSave = () => typeof caches !== 'undefined';

export type SavedState = 'no' | 'si' | 'vecchio';

/** «vecchio»: c'è la copia di una versione precedente dello stesso cartone. */
export async function savedState(c: Cartoon): Promise<SavedState> {
  if (!canSave()) return 'no';
  const cache = await caches.open(CACHE);
  if (await cache.match(full(c.src))) return 'si';
  return (await cache.match(full(c.src), { ignoreSearch: true })) ? 'vecchio' : 'no';
}

/** Gli identificativi dei cartoni salvati, dall'ultimo al primo. */
export async function savedIds(): Promise<string[]> {
  if (!canSave()) return [];
  const keys = await (await caches.open(CACHE)).keys();
  return keys.flatMap((r) => /\/([a-z0-9-]+)\.mp4$/.exec(new URL(r.url).pathname)?.[1] ?? []).reverse();
}

export async function removeCartoon(c: Cartoon): Promise<void> {
  const cache = await caches.open(CACHE);
  const paths = new Set([c.src, c.poster, c.subtitles].map(pathOf));
  await Promise.all((await cache.keys()).filter((r) => paths.has(new URL(r.url).pathname)).map((r) => cache.delete(r)));
}

/** Scarica il cartone (con l'avanzamento da 0 a 1) e lo tiene; la versione di prima, se c'era, va via. */
export async function saveCartoon(c: Cartoon, onProgress: (p: number) => void): Promise<void> {
  const r = await fetch(c.src);
  if (!r.ok || !r.body) throw new Error(String(r.status));
  const reader = r.body.getReader();
  const parts: Uint8Array<ArrayBuffer>[] = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    got += value.length;
    onProgress(Math.min(0.99, got / c.bytes));
  }
  // un video a metà non si salva
  if (got < c.bytes) throw new Error('incompleto');
  const extras = await Promise.all(
    [c.poster, c.subtitles].map(async (src) => {
      const x = await fetch(src);
      if (!x.ok) throw new Error(String(x.status));
      return [src, x] as const;
    }),
  );
  const cache = await caches.open(CACHE);
  await removeCartoon(c);
  for (const [src, x] of extras) await cache.put(full(src), x);
  await cache.put(full(c.src), new Response(new Blob(parts, { type: 'video/mp4' }), { headers: { 'content-type': 'video/mp4' } }));
  // la locandina piccola degli elenchi: la richiesta la fa entrare nella cache delle immagini
  void fetch(posterSet(c.poster).split(' ')[0]).catch(() => {});
  navigator.storage?.persist?.().catch(() => {});
  onProgress(1);
}

/** La copia sul telefono, pronta per il lettore. Senza rete va bene anche quella di una versione precedente. */
export async function savedCartoon(c: Cartoon): Promise<Cartoon | null> {
  if (!canSave()) return null;
  try {
    const cache = await caches.open(CACHE);
    const video = await cache.match(full(c.src), navigator.onLine ? undefined : { ignoreSearch: true });
    if (!video) return null;
    const url = async (src: string) => {
      const hit = await cache.match(full(src), { ignoreSearch: true });
      return hit ? URL.createObjectURL(await hit.blob()) : src;
    };
    return { ...c, src: URL.createObjectURL(await video.blob()), poster: await url(c.poster), subtitles: await url(c.subtitles) };
  } catch {
    return null;
  }
}

export function releaseCartoon(c: Cartoon) {
  for (const u of [c.src, c.poster, c.subtitles]) if (u.startsWith('blob:')) URL.revokeObjectURL(u);
}
