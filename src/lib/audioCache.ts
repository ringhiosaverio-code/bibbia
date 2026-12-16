/**
 * Voce registrata offline: il file salvato dal service worker viene letto dalla cache e dato al
 * lettore come blob (così funziona anche su Safari, che non riproduce bene l'audio servito dal
 * service worker). Restituisce null se il file non è ancora stato salvato.
 */
export async function cachedAudioUrl(src: string): Promise<string | null> {
  if (typeof caches === 'undefined') return null;
  try {
    const hit = await caches.match(new URL(src, window.location.href).href);
    if (!hit) return null;
    return URL.createObjectURL(await hit.blob());
  } catch {
    return null;
  }
}
